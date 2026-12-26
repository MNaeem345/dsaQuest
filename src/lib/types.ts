// Hand-written row types. Once your project is live you can generate exact ones:
//   npx supabase gen types typescript --project-id <ref> > src/lib/database.types.ts

export type Profile = {
  id: string;
  username: string | null;
  xp: number;
  current_streak: number;
  longest_streak: number;
  last_active_date: string | null; // 'YYYY-MM-DD'
  timezone: string;
  preferred_language: string; 
  created_at: string;
};

export type LevelProgressRow = {
  language: string;  
  topic_id: string;
  level_index: number;
  best_stars: number;
  attempts: number;
};

export type ActivityDayRow = {
  day: string;
  xp_earned: number;
};

export type CompleteLevelResult = {
  xp_gained: number;
  total_xp: number;
  current_streak: number;
  longest_streak: number;
  first_today: boolean;
  best_stars: number;
  topic_mastered: boolean;
  newly_mastered: boolean;
};

export function messageOf(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (e && typeof e === 'object' && 'message' in e) return String((e as { message: unknown }).message);
  return 'Something went wrong. Please try again.';
}
