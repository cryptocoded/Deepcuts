/** FNV-1a, enough to order questions pseudo-randomly but reproducibly. */
export function hash(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** UTC calendar day as YYYY-MM-DD. Everyone worldwide gets the same puzzle. */
export function utcDay(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

/** Whole days from `launch` to `day` (both YYYY-MM-DD); 0 on launch day. */
export function dayNumber(launch: string, day: string): number {
  const ms = Date.parse(`${day}T00:00:00Z`) - Date.parse(`${launch}T00:00:00Z`);
  return Math.max(0, Math.round(ms / 86_400_000));
}

/**
 * Picks the question ids for a given day. The pool is put in a fixed shuffled
 * order (seeded by `seed`) and consumed `perDay` at a time, wrapping when it
 * runs out, so no question repeats until the whole pool has been played.
 */
export function pickDaily(ids: readonly string[], seed: string, day: number, perDay: number): string[] {
  if (ids.length === 0) return [];
  const order = [...ids].sort((a, b) => hash(`${seed}:${a}`) - hash(`${seed}:${b}`) || a.localeCompare(b));
  const count = Math.min(perDay, order.length);
  const start = (day * perDay) % order.length;
  return Array.from({ length: count }, (_, i) => order[(start + i) % order.length]!);
}
