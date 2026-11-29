import type { Question, Tier } from "./types";

/**
 * Number of imaginary players the editor's popularity estimates are worth.
 * Real answers gradually drown them out.
 */
export const PRIOR_WEIGHT = 30;

export const MIN_POINTS = 10;
export const MAX_POINTS = 100;

export const TIERS: Tier[] = [
  { id: "radio-hit", label: "Radio Hit", emoji: "📻", minShare: 0.4 },
  { id: "single", label: "Single", emoji: "💿", minShare: 0.2 },
  { id: "album-track", label: "Album Track", emoji: "🎵", minShare: 0.08 },
  { id: "b-side", label: "B-Side", emoji: "📼", minShare: 0.02 },
  { id: "deep-cut", label: "Deep Cut", emoji: "💎", minShare: 0 },
];

export const MISS = { label: "Skip", emoji: "⬛" } as const;

export type Counts = Readonly<Record<string, number>>;

/**
 * Share of correct players who gave each answer, blending real counts with the
 * popularity prior. Shares sum to 1 across the question's answers.
 */
export function answerShares(question: Question, counts: Counts): Record<string, number> {
  const popularityTotal = question.answers.reduce((sum, a) => sum + a.popularity, 0);
  const realTotal = question.answers.reduce((sum, a) => sum + (counts[a.id] ?? 0), 0);
  const shares: Record<string, number> = {};
  for (const a of question.answers) {
    const prior = (PRIOR_WEIGHT * a.popularity) / popularityTotal;
    shares[a.id] = ((counts[a.id] ?? 0) + prior) / (realTotal + PRIOR_WEIGHT);
  }
  return shares;
}

/** Rarer answers score more; the curve rewards going well off the beaten path. */
export function pointsForShare(share: number): number {
  const raw = Math.round(MAX_POINTS * (1 - share) ** 2);
  return Math.max(MIN_POINTS, Math.min(MAX_POINTS, raw));
}

export function tierForShare(share: number): Tier {
  return TIERS.find((t) => share >= t.minShare) ?? TIERS[TIERS.length - 1]!;
}
