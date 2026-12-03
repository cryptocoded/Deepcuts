"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { MISS, type Tier } from "@/engine";
import type { Mode, PublicQuestion, QuestionResult } from "@/lib/game";
import { RarityMark } from "./RarityMark";

const percent = (share: number) => (share < 0.01 ? "<1%" : `${Math.round(share * 100)}%`);

interface Props {
  fandom: { slug: string; name: string };
  /** The fandom's five tiers, from `tiersFor`: names for the pulled card, emoji for the share text. */
  tiers: Tier[];
  mode: Mode;
  /** Daily puzzle number, used in the share text. */
  number?: number;
  questions: PublicQuestion[];
  initialResults: QuestionResult[];
  /** Rendered on the daily summary. */
  resultsAd?: ReactNode;
}

export function Game({ fandom, tiers, mode, number, questions, initialResults, resultsAd }: Props) {
  const router = useRouter();
  const [results, setResults] = useState(() => new Map(initialResults.map((r) => [r.questionId, r])));
  const [guess, setGuess] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const activeIndex = questions.findIndex((q) => !results.has(q.id));
  const finished = activeIndex === -1;
  const total = [...results.values()].reduce((sum, r) => sum + r.points, 0);

  async function submit(event: FormEvent, question: PublicQuestion) {
    event.preventDefault();
    if (busy || !guess.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/guess", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ fandom: fandom.slug, questionId: question.id, guess, mode }),
      });
      // A server crash returns an empty or non-JSON body; don't surface a parse error.
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) throw new Error(data?.error ?? "Something went wrong. Try again.");
      setResults((prev) => new Map(prev).set(question.id, data as QuestionResult));
      setGuess("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    const marks = questions.map((q) => {
      const r = results.get(q.id);
      return tiers.find((t) => t.id === r?.tier)?.emoji ?? MISS.emoji;
    });
    const text = `Deep Cuts · ${fandom.name} #${number}\n${marks.join("")} ${total} pts\n${location.origin}/${fandom.slug}`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Share sheet dismissed or clipboard blocked: nothing to do.
    }
  }

  return (
    <div className="game">
      {questions.map((q, i) => {
        const result = results.get(q.id);
        if (!result && i !== activeIndex) return null;
        return (
          <section key={q.id} className="card question">
            <p className="question-count">
              {mode === "daily" ? `Question ${i + 1} of ${questions.length}` : "Practice"} · {q.answerCount} accepted
              answers
              {q.sponsor ? (
                <>
                  {" "}
                  · Presented by{" "}
                  <a href={q.sponsor.url} rel="sponsored noopener" target="_blank">
                    {q.sponsor.name}
                  </a>
                </>
              ) : null}
            </p>
            <h2>{q.prompt}</h2>

            {result ? (
              <Result result={result} tiers={tiers} />
            ) : (
              <form onSubmit={(e) => submit(e, q)}>
                <input
                  value={guess}
                  onChange={(e) => setGuess(e.target.value)}
                  placeholder="One answer. Make it count."
                  aria-label="Your answer"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  maxLength={120}
                  autoFocus
                />
                <button type="submit" disabled={busy || !guess.trim()}>
                  {busy ? "Checking…" : "Lock in"}
                </button>
                {error ? (
                  <p className="error" role="alert">
                    {error}
                  </p>
                ) : null}
              </form>
            )}
          </section>
        );
      })}

      {finished && mode === "daily" ? (
        <section className="card summary">
          <p className="summary-score">{total}</p>
          <p>points on today&apos;s {fandom.name} daily. New questions at midnight UTC.</p>
          <div className="actions">
            <button type="button" onClick={share}>
              {copied ? "Copied" : "Share result"}
            </button>
            <Link className="button secondary" href={`/${fandom.slug}/practice`}>
              Open more packs in practice
            </Link>
          </div>
          {resultsAd}
        </section>
      ) : null}

      {finished && mode === "practice" ? (
        <div className="actions">
          <button type="button" onClick={() => router.refresh()}>
            Next question
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Result({ result, tiers }: { result: QuestionResult; tiers: Tier[] }) {
  const level = tiers.findIndex((x) => x.id === result.tier) + 1;
  const t = level > 0 ? tiers[level - 1] : null;
  return (
    <div className="result">
      {t && result.share !== null ? (
        <div className={`pull tier tier-${t.id} finish-${level}`}>
          <p className="pull-rarity">
            <RarityMark level={level} /> {t.label} <strong>+{result.points}</strong>
          </p>
          <p className="pull-name">{result.answerText}</p>
          <p className="pull-rate">Pulled by {percent(result.share)} of players</p>
        </div>
      ) : (
        <div className="pull miss">
          <p className="pull-rarity">
            <RarityMark level={0} /> Not on the list <strong>+0</strong>
          </p>
          <p className="pull-name">“{result.guess}”</p>
        </div>
      )}
      <details>
        <summary>See all {result.answers.length} answers</summary>
        <ol className="answers">
          {result.answers.map((a) => (
            <li key={a.text} className={a.yours ? "yours" : undefined}>
              <span className="bar" style={{ width: `${Math.max(2, a.share * 100)}%` }} />
              <span className="answer-text">{a.text}</span>
              <span className="answer-meta">
                {percent(a.share)} · {a.points}
              </span>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}
