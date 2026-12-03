import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Game } from "@/components/Game";
import { TierLegend } from "@/components/TierLegend";
import { getPack } from "@/content/load";
import { getDailyState } from "@/lib/game";
import { currentPlayer } from "@/lib/player";
import { tiersFor } from "@/lib/tiers";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ fandom: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pack = getPack((await params).fandom);
  if (!pack) return {};
  return { title: `${pack.fandom.name} daily trivia`, description: pack.fandom.tagline };
}

export default async function DailyPage({ params }: Props) {
  const pack = getPack((await params).fandom);
  if (!pack) notFound();
  const player = await currentPlayer();
  const state = await getDailyState(pack, player);
  const { fandom } = pack;
  const tiers = tiersFor(fandom);

  return (
    <>
      <div className="page-head">
        <h1>{fandom.name}</h1>
        <p>
          Daily #{state.number} · <Link href={`/${fandom.slug}/practice`}>Practice mode</Link>
        </p>
        <TierLegend tiers={tiers} />
      </div>
      <AdSlot placement="game-top" hidden={player?.isSupporter} />
      <Game
        fandom={{ slug: fandom.slug, name: fandom.name }}
        tiers={tiers}
        mode="daily"
        number={state.number}
        questions={state.questions}
        initialResults={state.results}
        resultsAd={<AdSlot placement="results" hidden={player?.isSupporter} />}
      />
    </>
  );
}
