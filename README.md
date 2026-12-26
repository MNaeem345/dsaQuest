# DSA Quest

A phone game that teaches data structures and algorithms through tap-based puzzles.
Built with **Expo (React Native) + Expo Router + Reanimated + Supabase**.

- **Streaks**: finish at least one level a day to keep your flame alive. The streak is counted on the server, in the player's own timezone.
- **Mastery**: each topic has 3 levels. Get **2+ stars on every level** to master the topic and unlock the next one.
- **XP and player level**: 5 XP per attempt, 10 XP per new star, and a 50 XP bonus for mastering a topic.
- **Four touch challenge types**: multiple choice, tap the box, fill the blank, and put code lines in order.

## 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste in `supabase/migrations/0001_init.sql`, and run it.
   (Or use the CLI: `npx supabase link --project-ref <ref>` then `npx supabase db push`.)
3. Go to **Authentication → Sign In / Providers**:
   - Leave **Email** on. For quick testing you can turn off "Confirm email".
   - Turn on **Allow anonymous sign-ins** to use the "Play as guest" button.

## 2. Add your keys

```bash
cp .env.example .env     # a starter .env is already included
```

Fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` from **Project Settings → API**.

`.env` is in `.gitignore`. After `git init`, run `git status` and make sure `.env` is **not** listed.

> **Important:** anything starting with `EXPO_PUBLIC_` is built into the app, so anyone who
> downloads it can read it. That is fine for the Supabase anon key, because the Row Level
> Security rules in the migration control what each user can read or change.
> **Never put the service role key in an `EXPO_PUBLIC_` variable or in app code.** It bypasses all security.

## 3. Run it on your phone

```bash
npm install
npx expo install --fix   # matches package versions to your Expo SDK
npx expo start -c
```

Scan the QR code with **Expo Go** (Android) or the Camera app (iPhone).

## 4. Test the game logic

```bash
npm test
```

## Project layout

```
app/                        Screens (Expo Router: each file is a route)
  _layout.tsx               Fonts, providers, signed-in / signed-out routing
  sign-in.tsx               Email, password and guest sign-in
  (tabs)/_layout.tsx        Tabs with the custom animated tab bar
  (tabs)/index.tsx          Home: streak, weekly calendar, XP, continue button
  (tabs)/map.tsx            World map of topics and levels with lock states
  (tabs)/profile.tsx        Stats, edit name, sign out
  lesson/[topicId]/[level]  Plays one level, then shows stars and rewards
src/
  content/curriculum.ts     All topics, levels and challenges (edit this to add content)
  logic/streak.ts           Streak and date rules (+ tests)
  logic/progression.ts      Unlocking, mastery, stars, player level (+ tests)
  providers/                Auth session and player progress (talks to Supabase)
  components/               Tab bar, buttons, flame, progress bar, challenge views
  lib/                      Supabase client, environment variables, types
  theme/theme.ts            Colours, fonts, spacing
supabase/migrations/        Database tables, security rules, complete_level()
```

## How progress is saved

The app can **read** a player's rows but can't write XP, stars or streaks directly.
When a level ends, it calls the database function `complete_level(topic, level, stars)`.
That function checks the topic and level are unlocked, saves the best stars, adds XP, and
updates the streak using the server's clock.

## Adding a topic

1. Add levels to a topic in `src/content/curriculum.ts` and remove `comingSoon`.
2. Add a matching row to `public.topics` with the same `id`, the next `position` and its `level_count`.

## Known limitations of this draft

- Stars are worked out on the phone, so a determined player could fake them. To prevent
  that, move answer checking into a Supabase Edge Function.
- There's no streak freeze, leaderboard, sound effects or offline queue yet.
- EAS cloud builds don't upload your git-ignored `.env`. Add the same variables in the
  EAS dashboard (or with `eas env:create`) for the `preview` and `production` environments.
