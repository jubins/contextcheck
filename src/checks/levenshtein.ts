/**
 * Classic Levenshtein edit distance. Small inputs (task names), so the simple
 * two-row dynamic program is more than fast enough.
 */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  let prev = new Array<number>(b.length + 1);
  let curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j]! + 1, // deletion
        curr[j - 1]! + 1, // insertion
        prev[j - 1]! + cost, // substitution
      );
    }
    [prev, curr] = [curr, prev];
  }
  return prev[b.length]!;
}

/**
 * Find the closest candidate to `target` within `maxDistance` edits. Returns
 * the best match, or undefined if nothing is close enough.
 *
 * The budget is additionally capped at half the target's length: three edits
 * on a four-letter word rewrites most of it, which is how `test` used to
 * suggest `dev`. Real typos are within one or two edits of their intent.
 */
export function closestMatch(
  target: string,
  candidates: Iterable<string>,
  maxDistance = 3,
): string | undefined {
  const budget = Math.min(maxDistance, Math.floor(target.length / 2));
  let best: string | undefined;
  let bestDist = budget + 1;
  for (const candidate of candidates) {
    const d = levenshtein(target, candidate);
    if (d < bestDist) {
      bestDist = d;
      best = candidate;
    }
  }
  return bestDist <= budget ? best : undefined;
}
