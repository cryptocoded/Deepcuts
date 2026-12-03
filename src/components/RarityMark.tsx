/**
 * Rough rarity mark for the style tile: one slanted cut per rarity step, 1 (commonest)
 * to 5 (rarest). Level 0 is the miss mark, an empty slot. Coloured by `currentColor`.
 * Decorative: the tier label next to it carries the meaning.
 */
export function RarityMark({ level }: { level: number }) {
  const cuts = Math.max(0, Math.min(5, level));
  const width = cuts === 0 ? 12 : 6 + cuts * 5;
  return (
    <svg className="rarity-mark" viewBox={`0 0 ${width} 14`} width={width} height={14} aria-hidden focusable="false">
      {cuts === 0 ? (
        <rect x="1.5" y="1.5" width="9" height="11" rx="2" fill="none" stroke="currentColor" strokeDasharray="2.5 2" />
      ) : (
        Array.from({ length: cuts }, (_, i) => (
          <path key={i} d={`M${i * 5 + 5} 1h4l-4 12h-4z`} fill="currentColor" />
        ))
      )}
    </svg>
  );
}
