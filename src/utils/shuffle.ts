export function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Shuffle, but never hand back the original order (when that's possible). */
export function shuffleUnsorted<T>(items: readonly T[], same: (a: T[], b: readonly T[]) => boolean): T[] {
  if (items.length < 2) return [...items];
  let out = shuffle(items);
  for (let tries = 0; tries < 10 && same(out, items); tries++) out = shuffle(items);
  return out;
}
