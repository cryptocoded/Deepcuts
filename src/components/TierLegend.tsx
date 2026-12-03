import type { Tier } from "@/engine";
import { RarityMark } from "./RarityMark";

/** Rarest tier first. */
export function TierLegend({ tiers }: { tiers: Tier[] }) {
  return (
    <ul className="tier-legend">
      {tiers
        .map((t, i) => (
          <li key={t.id} className={`tier tier-${t.id} finish-${i + 1}`}>
            <RarityMark level={i + 1} /> {t.label}
          </li>
        ))
        .reverse()}
    </ul>
  );
}
