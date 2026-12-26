import type { Topic } from '@/content/types';
import {
  computeTopicStates,
  groupStars,
  isLevelUnlocked,
  playerLevelFromXp,
  starsForMistakes,
} from '../progression';

const level = { title: 'L', challenges: [] };
const topics: Topic[] = [
  { id: 'a', title: 'A', tagline: '', icon: 'grid', color: '#fff', levels: [level, level] },
  { id: 'b', title: 'B', tagline: '', icon: 'grid', color: '#fff', levels: [level, level] },
  { id: 'c', title: 'C', tagline: '', icon: 'grid', color: '#fff', levels: [], comingSoon: true },
];

describe('computeTopicStates', () => {
  it('only unlocks the first topic for a new player', () => {
    const [a, b, c] = computeTopicStates(topics, {});
    expect(a.unlocked).toBe(true);
    expect(b.unlocked).toBe(false);
    expect(c.unlocked).toBe(false);
    expect(a.nextLevelIndex).toBe(0);
  });

  it('needs 2+ stars on every level to master and unlock the next topic', () => {
    const almost = computeTopicStates(topics, groupStars([
      { topic_id: 'a', level_index: 0, best_stars: 3 },
      { topic_id: 'a', level_index: 1, best_stars: 1 },
    ]));
    expect(almost[0].mastered).toBe(false);
    expect(almost[0].nextLevelIndex).toBe(1); // replay to get more stars
    expect(almost[1].unlocked).toBe(false);

    const done = computeTopicStates(topics, groupStars([
      { topic_id: 'a', level_index: 0, best_stars: 3 },
      { topic_id: 'a', level_index: 1, best_stars: 2 },
    ]));
    expect(done[0].mastered).toBe(true);
    expect(done[1].unlocked).toBe(true);
  });

  it('locks a level until the previous one is finished', () => {
    const [a] = computeTopicStates(topics, {});
    expect(isLevelUnlocked(a, 0)).toBe(true);
    expect(isLevelUnlocked(a, 1)).toBe(false);
  });
});

describe('scoring', () => {
  it('turns mistakes into stars', () => {
    expect(starsForMistakes(0)).toBe(3);
    expect(starsForMistakes(1)).toBe(2);
    expect(starsForMistakes(5)).toBe(1);
  });
  it('computes player level from XP', () => {
    expect(playerLevelFromXp(0).level).toBe(1);
    expect(playerLevelFromXp(100).level).toBe(2);
    expect(playerLevelFromXp(249).level).toBe(2);
    expect(playerLevelFromXp(250).level).toBe(3);
  });
});
