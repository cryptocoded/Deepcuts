import Link from "next/link";
import type { CSSProperties } from "react";
import { AdSlot } from "@/components/AdSlot";
import { TierLegend } from "@/components/TierLegend";
import { getPacks } from "@/content/load";
import { currentPlayer } from "@/lib/player";
import { tiersFor } from "@/lib/tiers";

export const dynamic = "force-dynamic";

// Style tile only: one cover image, copied by hand into public/. Step 3 of
// docs/plan-visual-style-and-assets.md replaces this with the fandom `art` field.
const TILE_ART: Record<string, string> = { "league-of-legends": "/style-tile/jinx-splash.jpg" };

export default async function Hub() {
  const packs = [...getPacks().values()].filter((p) => p.approved.length >= p.fandom.questionsPerDay);
  const player = await currentPlayer();

  return (
    <>
      <section className="hero">
        <h1>Everyone pulls the common. Find the deep cut.</h1>
        <p>
          Every question has many right answers. The fewer fans who give yours, the more it scores. A handful of
          questions per fandom, new every day.
        </p>
        <TierLegend tiers={tiersFor()} />
      </section>

      <section className="fandom-grid">
        {packs.map(({ fandom, approved }) => {
          const art = TILE_ART[fandom.slug];
          return (
            <Link
              key={fandom.slug}
              href={`/${fandom.slug}`}
              className={art ? "fandom-card has-art" : "fandom-card"}
              style={{ "--accent": fandom.accent, ...(art ? { "--art": `url(${art})` } : {}) } as CSSProperties}
            >
              <div className="set-plate">
                <h2>{fandom.name}</h2>
                <p>{fandom.tagline}</p>
                <span className="fandom-meta">
                  {fandom.questionsPerDay} questions today · {approved.length} in the set
                </span>
              </div>
            </Link>
          );
        })}
      </section>

      <AdSlot placement="hub-footer" hidden={player?.isSupporter} />
    </>
  );
}
