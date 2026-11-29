"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PRACTICE_PER_REWARD } from "@/lib/config";

const AD_SECONDS = 5;

/**
 * Shown when a free player has used up today's practice questions.
 * The "ad" here is a stand-in countdown; swap it for a rewarded-ad SDK call.
 */
export function PracticeGate({ rewardedAdsAvailable }: { rewardedAdsAvailable: boolean }) {
  const router = useRouter();
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (secondsLeft === null) return;
    if (secondsLeft > 0) {
      const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
    fetch("/api/practice/unlock", { method: "POST" })
      .then((res) => (res.ok ? router.refresh() : setError("Couldn't unlock more questions.")))
      .catch(() => setError("Couldn't unlock more questions."))
      .finally(() => setSecondsLeft(null));
  }, [secondsLeft, router]);

  return (
    <section className="card gate">
      <h2>That&apos;s today&apos;s free practice</h2>
      <p>Come back tomorrow for more, or keep going now.</p>
      <div className="actions">
        {rewardedAdsAvailable ? (
          <button type="button" disabled={secondsLeft !== null} onClick={() => setSecondsLeft(AD_SECONDS)}>
            {secondsLeft === null
              ? `Watch an ad for ${PRACTICE_PER_REWARD} more`
              : `Placeholder ad… ${secondsLeft}s`}
          </button>
        ) : null}
        <button type="button" className="secondary" disabled title="Supporter subscriptions aren't open yet">
          Become a supporter (soon)
        </button>
      </div>
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
