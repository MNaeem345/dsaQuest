-- =====================================================================
-- DSA Quest: separate progress for each programming language
-- Run once, after 0001_init.sql (SQL Editor -> New query -> Run).
-- Existing progress was made in JavaScript, so it is kept as JavaScript.
-- =====================================================================

-- ---------- level_progress gets a language column --------------------

alter table public.level_progress
  add column language text not null default 'javascript';

alter table public.level_progress
  add constraint level_progress_language_check
  check (language in ('python', 'javascript', 'java', 'cpp', 'csharp'));

alter table public.level_progress drop constraint level_progress_pkey;
alter table public.level_progress add primary key (user_id, language, topic_id, level_index);
alter table public.level_progress alter column language drop default;

-- ---------- profiles remember the language last picked ----------------

alter table public.profiles
  add column preferred_language text not null default 'python'
  check (preferred_language in ('python', 'javascript', 'java', 'cpp', 'csharp'));

-- Players who already have progress were playing in JavaScript.
update public.profiles
set preferred_language = 'javascript'
where id in (select distinct user_id from public.level_progress);

grant update (username, timezone, preferred_language) on public.profiles to authenticated;

-- ---------- Replace the functions with language-aware versions --------

drop function if exists public.complete_level(text, int, int);
drop function if exists public.is_topic_mastered(uuid, text);

create function public.is_topic_mastered(p_user_id uuid, p_language text, p_topic_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select count(*) = (select level_count from public.topics where id = p_topic_id)
  from public.level_progress
  where user_id = p_user_id
    and language = p_language
    and topic_id = p_topic_id
    and best_stars >= 2;
$$;

revoke execute on function public.is_topic_mastered(uuid, text, text) from public, anon, authenticated;

create function public.complete_level(
  p_topic_id    text,
  p_level_index int,
  p_stars       int,
  p_language    text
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
  if p_language is null or p_language not in ('python', 'javascript', 'java', 'cpp', 'csharp') then
    raise exception 'Unknown language %', p_language;
  end if;

  select * into v_topic from public.topics where id = p_topic_id;
  if not found then
    raise exception 'Unknown topic %', p_topic_id;
  end if;
  if p_level_index < 0 or p_level_index >= v_topic.level_count then
    raise exception 'Invalid level %', p_level_index;
  end if;

  -- Unlock rules are checked inside the chosen language only.
  if v_topic.position > 1 then
    select id into v_prev_topic_id from public.topics where position = v_topic.position - 1;
    if v_prev_topic_id is not null
       and not public.is_topic_mastered(v_uid, p_language, v_prev_topic_id) then
      raise exception 'Topic is locked. Master the previous topic first.';
    end if;
  end if;

  if p_level_index > 0 and not exists (
    select 1 from public.level_progress
    where user_id = v_uid and language = p_language and topic_id = p_topic_id
      and level_index = p_level_index - 1 and best_stars >= 1
  ) then
    raise exception 'Level is locked. Finish the previous level first.';
  end if;

  select * into v_profile from public.profiles where id = v_uid for update;

  begin
    v_today := (now() at time zone v_profile.timezone)::date;
  exception when others then
    v_today := (now() at time zone 'UTC')::date;
  end;

  select best_stars into v_prev_best
  from public.level_progress
  where user_id = v_uid and language = p_language
    and topic_id = p_topic_id and level_index = p_level_index;
  v_prev_best := coalesce(v_prev_best, 0);

  v_was_mastered := public.is_topic_mastered(v_uid, p_language, p_topic_id);

  insert into public.level_progress as lp
    (user_id, language, topic_id, level_index, best_stars, attempts, first_completed_at)
  values
    (v_uid, p_language, p_topic_id, p_level_index, p_stars, 1, case when p_stars >= 1 then now() end)
  on conflict (user_id, language, topic_id, level_index) do update
    set best_stars         = greatest(lp.best_stars, excluded.best_stars),
        attempts           = lp.attempts + 1,
        first_completed_at = coalesce(lp.first_completed_at, excluded.first_completed_at),
        updated_at         = now();

  v_now_mastered := public.is_topic_mastered(v_uid, p_language, p_topic_id);

  v_xp := 5 + 10 * greatest(p_stars - v_prev_best, 0)
            + case when v_now_mastered and not v_was_mastered then 50 else 0 end;

  -- The daily streak counts practice in ANY language.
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

revoke execute on function public.complete_level(text, int, int, text) from public, anon;
grant  execute on function public.complete_level(text, int, int, text) to authenticated;

notify pgrst, 'reload schema';