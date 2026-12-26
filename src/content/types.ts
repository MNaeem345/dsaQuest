import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

export type IconName = ComponentProps<typeof Ionicons>['name'];

type ChallengeBase = {
  id: string;
  prompt: string;
  /** Shown after a correct answer. */
  explain: string;
  /** Shown after a wrong answer. */
  hint?: string;
};

/** Pick one answer. */
export type ChoiceChallenge = ChallengeBase & {
  kind: 'choice';
  code?: string;
  options: string[];
  answer: number;
};

/** Tap the right box in an array / stack / queue. */
export type TapCellChallenge = ChallengeBase & {
  kind: 'tapCell';
  cells: (string | number)[];
  answer: number;
  showIndices?: boolean;
};

/** Fill the `___` in a code snippet. */
export type FillChallenge = ChallengeBase & {
  kind: 'fill';
  code: string;
  options: string[];
  answer: string;
};

/** Tap scrambled lines into the right order. `lines` is the correct order. */
export type OrderChallenge = ChallengeBase & {
  kind: 'order';
  lines: string[];
};

export type Challenge = ChoiceChallenge | TapCellChallenge | FillChallenge | OrderChallenge;

export type Level = {
  title: string;
  challenges: Challenge[];
};

export type Topic = {
  id: string;
  title: string;
  tagline: string;
  icon: IconName;
  color: string;
  levels: Level[];
  /** Shown on the map but not playable yet (not in the database). */
  comingSoon?: boolean;
};
