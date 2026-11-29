import { ADSENSE_CLIENT, AD_PLACEMENTS, adProvider, type AdPlacement } from "@/lib/ads";

/**
 * A reserved ad position. Renders nothing for supporters or when ads are off,
 * and always reserves its height so the page doesn't jump when an ad loads.
 */
export function AdSlot({ placement, hidden }: { placement: AdPlacement; hidden?: boolean }) {
  const provider = adProvider();
  if (hidden || provider === "none") return null;
  const { label, minHeight } = AD_PLACEMENTS[placement];

  if (provider === "adsense" && ADSENSE_CLIENT) {
    return (
      <aside className="ad" style={{ minHeight }} aria-label="Advertisement">
        <ins
          className="adsbygoogle"
          style={{ display: "block", minHeight }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={placement}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
        <script dangerouslySetInnerHTML={{ __html: "(window.adsbygoogle = window.adsbygoogle || []).push({});" }} />
      </aside>
    );
  }

  return (
    <aside className="ad ad-placeholder" style={{ minHeight }} aria-label="Advertisement">
      Ad · {label}
    </aside>
  );
}
