/**
 * Streak helpers. Dates are 'YYYY-MM-DD' strings in the player's timezone.
 * The server (complete_level in SQL) is the source of truth; these mirror its
 * rules so the UI can show the right state without another request.
 */

export function deviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export function localDateString(date: Date = new Date(), timeZone?: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
    return `${get('year')}-${get('month')}-${get('day')}`;
  } catch {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
}

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** What the streak becomes after completing a level today. Mirrors the SQL. */
export function nextStreak(current: number, lastActive: string | null, today: string): number {
  if (!lastActive) return 1;
  const gap = daysBetween(lastActive, today);
  if (gap <= 0) return Math.max(current, 1);
  if (gap === 1) return current + 1;
  return 1;
}

export type StreakStatus = {
  /** The streak to display (0 if it has already been broken). */
  streak: number;
  doneToday: boolean;
  /** Played yesterday but not yet today: play now or lose it. */
  atRisk: boolean;
};

export function getStreakStatus(current: number, lastActive: string | null, today: string): StreakStatus {
  if (!lastActive) return { streak: 0, doneToday: false, atRisk: false };
  const gap = daysBetween(lastActive, today);
  if (gap <= 0) return { streak: current, doneToday: true, atRisk: false };
  if (gap === 1) return { streak: current, doneToday: false, atRisk: current > 0 };
  return { streak: 0, doneToday: false, atRisk: false };
}

/** The last n days ending today, oldest first. */
export function lastNDays(today: string, n: number): string[] {
  return Array.from({ length: n }, (_, i) => addDays(today, i - (n - 1)));
}

export function weekdayLetter(day: string): string {
  return ['S', 'M', 'T', 'W', 'T', 'F', 'S'][new Date(`${day}T00:00:00Z`).getUTCDay()];
}
