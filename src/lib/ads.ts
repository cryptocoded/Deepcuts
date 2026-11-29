export type AdProvider = "none" | "placeholder" | "adsense";

/** Every place an ad can appear. Add a placement here before using it in a page. */
export const AD_PLACEMENTS = {
  "hub-footer": { label: "Hub footer banner", minHeight: 100 },
  "game-top": { label: "Game top banner", minHeight: 90 },
  "results": { label: "Results rectangle", minHeight: 250 },
  "practice-footer": { label: "Practice footer banner", minHeight: 100 },
} as const;

export type AdPlacement = keyof typeof AD_PLACEMENTS;

export function adProvider(): AdProvider {
  const v = process.env.NEXT_PUBLIC_AD_PROVIDER;
  return v === "adsense" || v === "placeholder" ? v : "none";
}

export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "";
