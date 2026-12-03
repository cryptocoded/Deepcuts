import Link from "next/link";
import type { CSSProperties } from "react";
import { AdSlot } from "@/components/AdSlot";
import { TierLegend } from "@/components/TierLegend";
import { getPacks } from "@/content/load";
import { currentPlayer } from "@/lib/player";
import { tiersFor } from "@/lib/tiers";

export const dynamic = "force-dynamic";

export default async function Hub() {
  const packs = [...getPacks().values()].filter((p) => p.approved.length >= p.fandom.questionsPerDay);
  const player = await currentPlayer();

  return (
    <>
      <section className="hero">
        <h1>Everyone knows the hit. Find the deep cut.</h1>
        <p>
          Every question has many right answers. The fewer fans who give yours, the more it scores. A handful of
          questions per fandom, new every day.
        </p>
        <TierLegend tiers={tiersFor()} />
      </section>

      <section className="fandom-grid">
        {packs.map(({ fandom, approved }) => (
          <Link
            key={fandom.slug}
            href={`/${fandom.slug}`}
            className="fandom-card"
            style={{ "--accent": fandom.accent } as CSSProperties}
          >
            <h2>{fandom.name}</h2>
            <p>{fandom.tagline}</p>
            <span className="fandom-meta">
              {fandom.questionsPerDay} questions today · {approved.length} in the crate
            </span>
          </Link>
        ))}
      </section>

      <AdSlot placement="hub-footer" hidden={player?.isSupporter} />
    </>
  );
}
