import type { Tier } from "@/engine";

/** Rarest tier first. */
export function TierLegend({ tiers }: { tiers: Tier[] }) {
  return (
    <ul className="tier-legend">
      {[...tiers].reverse().map((t) => (
        <li key={t.id} className={`tier tier-${t.id}`}>
          {t.emoji} {t.label}
        </li>
      ))}
    </ul>
  );
}
