import type { Fandom } from "@/content/schema";
import { TIERS, type Tier } from "@/engine";

/**
 * The five engine tiers with the fandom's own label and emoji laid over the
 * defaults. Ids, order and thresholds never vary. Every display site calls
 * this; call it with no fandom for the site's own (default) names.
 */
export function tiersFor(fandom?: Pick<Fandom, "tiers">): Tier[] {
  return TIERS.map((t) => {
    const own = fandom?.tiers?.[t.id];
    return own ? { ...t, label: own.label, emoji: own.emoji } : { ...t };
  });
}
