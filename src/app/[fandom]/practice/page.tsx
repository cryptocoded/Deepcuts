import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Game } from "@/components/Game";
import { TierLegend } from "@/components/TierLegend";
import { PracticeGate } from "@/components/PracticeGate";
import { getPack } from "@/content/load";
import { adProvider } from "@/lib/ads";
import { getPracticeState } from "@/lib/game";
import { currentPlayer } from "@/lib/player";
import { tiersFor } from "@/lib/tiers";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ fandom: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pack = getPack((await params).fandom);
  return pack ? { title: `${pack.fandom.name} practice` } : {};
}

export default async function PracticePage({ params }: Props) {
  const pack = getPack((await params).fandom);
  if (!pack) notFound();
  const player = await currentPlayer();
  const state = await getPracticeState(pack, player);
  const { fandom } = pack;
  const tiers = tiersFor(fandom);

  return (
    <>
      <div className="page-head">
        <h1>{fandom.name} practice</h1>
        <p>
          <Link href={`/${fandom.slug}`}>Back to today&apos;s daily</Link> ·{" "}
          {state.remaining === "unlimited" ? "Unlimited (supporter)" : `${state.remaining} left today`}
        </p>
        <TierLegend tiers={tiers} />
      </div>

      {state.question ? (
        <Game
          key={state.question.id}
          fandom={{ slug: fandom.slug, name: fandom.name }}
          tiers={tiers}
          mode="practice"
          questions={[state.question]}
          initialResults={[]}
        />
      ) : state.blocked === "gate" ? (
        <PracticeGate rewardedAdsAvailable={adProvider() === "placeholder"} />
      ) : (
        <p className="card">You&apos;ve played every practice question we have for today. More are on the way.</p>
      )}

      <AdSlot placement="practice-footer" hidden={player?.isSupporter} />
    </>
  );
}
