import type { Topic } from '@/content/types';

/** Stars needed on EVERY level of a topic to master it. Keep in sync with SQL. */
export const MASTERY_STARS = 2;
export const MAX_STARS = 3;

export type ProgressRow = { topic_id: string; level_index: number; best_stars: number };
export type StarsByTopic = Record<string, number[]>;

export type TopicState = {
  topic: Topic;
  unlocked: boolean;
  mastered: boolean;
  levelStars: number[];
  starsEarned: number;
  starsTotal: number;
  /** Where "Continue" should take the player, or null if nothing is left here. */
  nextLevelIndex: number | null;
};

export function groupStars(rows: ProgressRow[]): StarsByTopic {
  const out: StarsByTopic = {};
  for (const r of rows) {
    (out[r.topic_id] ??= [])[r.level_index] = r.best_stars;
  }
  return out;
}

/** Topics unlock one at a time: each needs the previous topic mastered. */
export function computeTopicStates(topics: Topic[], stars: StarsByTopic): TopicState[] {
  let previousMastered = true;
  return topics.map((topic) => {
    const levelStars = topic.levels.map((_, i) => stars[topic.id]?.[i] ?? 0);
    const playable = !topic.comingSoon && topic.levels.length > 0;
    const unlocked = playable && previousMastered;
    const mastered = playable && levelStars.every((s) => s >= MASTERY_STARS);
    previousMastered = mastered;

    const firstUnplayed = levelStars.findIndex((s) => s === 0);
    const firstUnmastered = levelStars.findIndex((s) => s < MASTERY_STARS);
    const nextLevelIndex = !unlocked
      ? null
      : firstUnplayed !== -1
        ? firstUnplayed
        : firstUnmastered !== -1
          ? firstUnmastered
          : null;

    return {
      topic,
      unlocked,
      mastered,
      levelStars,
      starsEarned: levelStars.reduce((a, b) => a + b, 0),
      starsTotal: levelStars.length * MAX_STARS,
      nextLevelIndex,
    };
  });
}

/** Levels inside a topic unlock in order: finish level i to open level i + 1. */
export function isLevelUnlocked(state: TopicState, levelIndex: number): boolean {
  if (!state.unlocked || levelIndex < 0 || levelIndex >= state.levelStars.length) return false;
  return levelIndex === 0 || state.levelStars[levelIndex - 1] >= 1;
}

/** The topic the player is currently working on. */
export function currentTopic(states: TopicState[]): TopicState | null {
  return states.find((s) => s.unlocked && !s.mastered) ?? null;
}

/** 0 mistakes = 3 stars, 1 mistake = 2 stars, 2 or more = 1 star. */
export function starsForMistakes(mistakes: number): number {
  if (mistakes <= 0) return 3;
  if (mistakes === 1) return 2;
  return 1;
}

// ---- Player level (from XP) ----------------------------------------------

/** XP needed to go from `level` to `level + 1`. Gets a bit harder each time. */
export function xpToNext(level: number): number {
  return 100 + (level - 1) * 50;
}

export function playerLevelFromXp(xp: number) {
  let level = 1;
  let remaining = Math.max(0, xp);
  while (remaining >= xpToNext(level)) {
    remaining -= xpToNext(level);
    level++;
  }
  const needed = xpToNext(level);
  return { level, xpIntoLevel: remaining, xpNeeded: needed, progress: remaining / needed };
}
