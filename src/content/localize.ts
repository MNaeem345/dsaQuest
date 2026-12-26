import { CODE_VARIANTS } from './codeVariants';
import type { LanguageId } from './languages';
import type { Challenge } from './types';

// Cached so the same challenge object comes back on every render
// (otherwise the shuffled tiles would reshuffle while you play).
const cache = new Map<string, Challenge>();

export function localizeChallenge(challenge: Challenge, language: LanguageId): Challenge {
  if (language === 'javascript') return challenge;
  const override = CODE_VARIANTS[challenge.id]?.[language];
  if (!override) return challenge;

  const key = `${challenge.id}:${language}`;
  let localized = cache.get(key);
  if (!localized) {
    localized = { ...challenge, ...override } as Challenge;
    cache.set(key, localized);
  }
  return localized;
}