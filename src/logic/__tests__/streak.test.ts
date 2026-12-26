import { addDays, daysBetween, getStreakStatus, lastNDays, nextStreak } from '../streak';

describe('nextStreak', () => {
  it('starts at 1 for a brand-new player', () => {
    expect(nextStreak(0, null, '2026-12-25')).toBe(1);
  });
  it('does not change when you play twice in one day', () => {
    expect(nextStreak(4, '2026-12-25', '2026-12-25')).toBe(4);
  });
  it('grows when you played yesterday', () => {
    expect(nextStreak(4, '2026-12-24', '2026-12-25')).toBe(5);
  });
  it('restarts after a missed day', () => {
    expect(nextStreak(9, '2026-12-22', '2026-12-25')).toBe(1);
  });
  it('handles month and year boundaries', () => {
    expect(nextStreak(2, '2026-12-31', '2027-01-01')).toBe(3);
  });
});

describe('getStreakStatus', () => {
  it('is done for today after playing', () => {
    expect(getStreakStatus(3, '2026-12-25', '2026-12-25')).toEqual({ streak: 3, doneToday: true, atRisk: false });
  });
  it('is at risk the day after', () => {
    expect(getStreakStatus(3, '2026-12-24', '2026-12-25')).toEqual({ streak: 3, doneToday: false, atRisk: true });
  });
  it('shows 0 once broken', () => {
    expect(getStreakStatus(3, '2026-12-20', '2026-12-25').streak).toBe(0);
  });
});

describe('date helpers', () => {
  it('adds and diffs days', () => {
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
    expect(daysBetween('2026-12-01', '2026-12-25')).toBe(24);
  });
  it('lists the last 7 days, oldest first', () => {
    const days = lastNDays('2026-12-25', 7);
    expect(days).toHaveLength(7);
    expect(days[0]).toBe('2026-12-19');
    expect(days[6]).toBe('2026-12-25');
  });
});
