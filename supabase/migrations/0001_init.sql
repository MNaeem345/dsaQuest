-- =====================================================================
-- DSA Quest: initial schema
-- Run with the Supabase CLI (`supabase db push`) or paste into
-- Dashboard -> SQL Editor -> Run.
--
-- Design:
--   * Clients can READ their own rows but cannot write XP, streaks or
--     stars directly. All progress goes through complete_level(), which
--     runs on the server, checks unlock rules and uses the server clock.
-- =====================================================================

-- ---------- Tables ----------------------------------------------------

create table public.topics (
  id          text primary key,
  position    int  not null unique check (position > 0),
  title       text not null,
  level_count int  not null check (level_count > 0)
);

create table public.profiles (
  id               uuid primary key references auth.users (id) on delete cascade,
  username         text check (username is null or char_length(username) between 2 and 24),
  xp               int  not null default 0 check (xp >= 0),
  current_streak   int  not null default 0 check (current_streak >= 0),
  longest_streak   int  not null default 0 check (longest_streak >= 0),
  last_active_date date,
  timezone         text not null default 'UTC',
  created_at       timestamptz not null default now()
);

create table public.level_progress (
  user_id            uuid not null references auth.users (id) on delete cascade,
  topic_id           text not null references public.topics (id) on delete cascade,
  level_index        int  not null check (level_index >= 0),
  best_stars         int  not null default 0 check (best_stars between 0 and 3),
  attempts           int  not null default 0,
  first_completed_at timestamptz,
  updated_at         timestamptz not null default now(),
  primary key (user_id, topic_id, level_index)
);

-- One row per day the user played: powers the weekly streak calendar.
create table public.activity_days (
  user_id          uuid not null references auth.users (id) on delete cascade,
  day              date not null,
  xp_earned        int  not null default 0,
  levels_completed int  not null default 0,
  primary key (user_id, day)
);

-- ---------- Row Level Security ----------------------------------------

alter table public.topics         enable row level security;
alter table public.profiles       enable row level security;
alter table public.level_progress enable row level security;
alter table public.activity_days  enable row level security;

revoke all on public.topics, public.profiles, public.level_progress, public.activity_days
  from anon, authenticated;

grant select on public.topics to anon, authenticated;
grant select on public.profiles, public.level_progress, public.activity_days to authenticated;
-- Users may only change these two profile columns. XP and streaks are server-owned.
grant update (username, timezone) on public.profiles to authenticated;

create policy "topics are public"
  on public.topics for select using (true);

create policy "read own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "update own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "read own level progress"
  on public.level_progress for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "read own activity"
  on public.activity_days for select to authenticated
  using ((select auth.uid()) = user_id);

-- ---------- New user -> profile ---------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := left(nullif(btrim(new.raw_user_meta_data ->> 'username'), ''), 24);
begin
  if v_name is null or char_length(v_name) < 2 then
    v_name := 'Player' || substr(replace(new.id::text, '-', ''), 1, 4);
  end if;
  insert into public.profiles (id, username) values (new.id, v_name);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Mastery ---------------------------------------------------
-- A topic is mastered when EVERY level has at least 2 stars.
-- Keep MASTERY_STARS in src/logic/progression.ts in sync with this.

create or replace function public.is_topic_mastered(p_user_id uuid, p_topic_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select count(*) = (select level_count from public.topics where id = p_topic_id)
  from public.level_progress
  where user_id = p_user_id
    and topic_id = p_topic_id
    and best_stars >= 2;
$$;

revoke execute on function public.is_topic_mastered(uuid, text) from public, anon, authenticated;

-- ---------- complete_level: the only way progress is written ----------

create or replace function public.complete_level(
  p_topic_id    text,
  p_level_index int,
  p_stars       int
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid           uuid := auth.uid();
  v_topic         public.topics%rowtype;
  v_prev_topic_id text;
  v_profile       public.profiles%rowtype;
  v_today         date;
  v_prev_best     int;
  v_was_mastered  boolean;
  v_now_mastered  boolean;
  v_xp            int;
  v_streak        int;
  v_first_today   boolean := false;
begin
  if v_uid is null then
    raise exception 'Not signed in';
  end if;
  if p_stars is null or p_stars not between 0 and 3 then
    raise exception 'Stars must be between 0 and 3';
  end if;

  select * into v_topic from public.topics where id = p_topic_id;
  if not found then
    raise exception 'Unknown topic %', p_topic_id;
  end if;
  if p_level_index < 0 or p_level_index >= v_topic.level_count then
    raise exception 'Invalid level %', p_level_index;
  end if;

  -- Topic unlock rule: the previous topic must be mastered.
  if v_topic.position > 1 then
    select id into v_prev_topic_id from public.topics where position = v_topic.position - 1;
    if v_prev_topic_id is not null and not public.is_topic_mastered(v_uid, v_prev_topic_id) then
      raise exception 'Topic is locked. Master the previous topic first.';
    end if;
  end if;

  -- Level unlock rule: the previous level in this topic must be completed.
  if p_level_index > 0 and not exists (
    select 1 from public.level_progress
    where user_id = v_uid and topic_id = p_topic_id
      and level_index = p_level_index - 1 and best_stars >= 1
  ) then
    raise exception 'Level is locked. Finish the previous level first.';
  end if;

  select * into v_profile from public.profiles where id = v_uid for update;

  -- "Today" in the player's own timezone, using the SERVER clock.
  begin
    v_today := (now() at time zone v_profile.timezone)::date;
  exception when others then
    v_today := (now() at time zone 'UTC')::date;
  end;

  select best_stars into v_prev_best
  from public.level_progress
  where user_id = v_uid and topic_id = p_topic_id and level_index = p_level_index;
  v_prev_best := coalesce(v_prev_best, 0);

  v_was_mastered := public.is_topic_mastered(v_uid, p_topic_id);

  insert into public.level_progress as lp
    (user_id, topic_id, level_index, best_stars, attempts, first_completed_at)
  values
    (v_uid, p_topic_id, p_level_index, p_stars, 1, case when p_stars >= 1 then now() end)
  on conflict (user_id, topic_id, level_index) do update
    set best_stars         = greatest(lp.best_stars, excluded.best_stars),
        attempts           = lp.attempts + 1,
        first_completed_at = coalesce(lp.first_completed_at, excluded.first_completed_at),
        updated_at         = now();

  v_now_mastered := public.is_topic_mastered(v_uid, p_topic_id);

  -- XP: 5 for playing + 10 for each NEW star + 50 bonus the first time a topic is mastered.
  v_xp := 5 + 10 * greatest(p_stars - v_prev_best, 0)
            + case when v_now_mastered and not v_was_mastered then 50 else 0 end;

  -- Streak rules (mirrored in src/logic/streak.ts -> nextStreak):
  --   played already today -> unchanged
  --   last played yesterday -> +1
  --   otherwise             -> restart at 1
  v_streak := v_profile.current_streak;
  if p_stars >= 1 then
    if v_profile.last_active_date is null then
      v_streak := 1;
      v_first_today := true;
    elsif v_today <= v_profile.last_active_date then
      v_streak := greatest(v_profile.current_streak, 1);
    elsif v_today = v_profile.last_active_date + 1 then
      v_streak := v_profile.current_streak + 1;
      v_first_today := true;
    else
      v_streak := 1;
      v_first_today := true;
    end if;
  end if;

  update public.profiles
  set xp               = xp + v_xp,
      current_streak   = v_streak,
      longest_streak   = greatest(longest_streak, v_streak),
      last_active_date = case when p_stars >= 1 then greatest(coalesce(last_active_date, v_today), v_today)
                              else last_active_date end
  where id = v_uid
  returning * into v_profile;

  insert into public.activity_days as ad (user_id, day, xp_earned, levels_completed)
  values (v_uid, v_today, v_xp, case when p_stars >= 1 then 1 else 0 end)
  on conflict (user_id, day) do update
    set xp_earned        = ad.xp_earned + excluded.xp_earned,
        levels_completed = ad.levels_completed + excluded.levels_completed;

  return jsonb_build_object(
    'xp_gained',      v_xp,
    'total_xp',       v_profile.xp,
    'current_streak', v_profile.current_streak,
    'longest_streak', v_profile.longest_streak,
    'first_today',    v_first_today,
    'best_stars',     greatest(v_prev_best, p_stars),
    'topic_mastered', v_now_mastered,
    'newly_mastered', v_now_mastered and not v_was_mastered
  );
end;
$$;

revoke execute on function public.complete_level(text, int, int) from public, anon;
grant  execute on function public.complete_level(text, int, int) to authenticated;

-- ---------- Seed: topics (must match src/content/curriculum.ts) -------

insert into public.topics (id, position, title, level_count) values
  ('arrays',        1, 'Arrays',        3),
  ('stacks',        2, 'Stacks',        3),
  ('queues',        3, 'Queues',        3),
  ('binary-search', 4, 'Binary Search', 3)
on conflict (id) do update
  set position = excluded.position, title = excluded.title, level_count = excluded.level_count;
