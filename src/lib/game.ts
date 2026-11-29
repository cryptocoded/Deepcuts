import { getPack, type FandomPack } from "@/content/load";
import type { ContentQuestion } from "@/content/schema";
import { getDb } from "@/db/client";
import {
  answerShares,
  dayNumber,
  hash,
  matchAnswer,
  pickDaily,
  pointsForShare,
  tierForShare,
  utcDay,
  type TierId,
} from "@/engine";
import { FREE_PRACTICE_PER_DAY, PRACTICE_PER_REWARD } from "./config";
import type { Player } from "./player";

export type Mode = "daily" | "practice";

/** What the browser is allowed to know before answering: never the answers. */
export interface PublicQuestion {
  id: string;
  prompt: string;
  answerCount: number;
  sponsor?: { name: string; url: string };
}

export interface RevealedAnswer {
  text: string;
  share: number;
  points: number;
  tier: TierId;
  yours: boolean;
}

export interface QuestionResult {
  questionId: string;
  guess: string;
  correct: boolean;
  answerText: string | null;
  /** Rarity and points locked in when the player answered. */
  share: number | null;
  points: number;
  tier: TierId | null;
  /** Every accepted answer with its current rarity, most common first. */
  answers: RevealedAnswer[];
}

export class GameError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

function toPublic(q: ContentQuestion): PublicQuestion {
  return { id: q.id, prompt: q.prompt, answerCount: q.answers.length, sponsor: q.sponsor };
}

export interface DailyInfo {
  day: string;
  /** 1-based puzzle number shown to players. */
  number: number;
  questions: ContentQuestion[];
}

export function dailyFor(pack: FandomPack, day: string = utcDay()): DailyInfo {
  const n = dayNumber(pack.fandom.launchDate, day);
  const byId = new Map(pack.approved.map((q) => [q.id, q]));
  const ids = pickDaily([...byId.keys()], pack.fandom.slug, n, pack.fandom.questionsPerDay);
  return { day, number: n + 1, questions: ids.map((id) => byId.get(id)!) };
}

async function loadCounts(fandom: string, questionId: string): Promise<Record<string, number>> {
  const db = await getDb();
  const rows = await db.query<{ answer_id: string; count: number }>(
    "SELECT answer_id, count FROM answer_counts WHERE fandom = $1 AND question_id = $2",
    [fandom, questionId],
  );
  return Object.fromEntries(rows.map((r) => [r.answer_id, r.count]));
}

interface SubmissionRow {
  question_id: string;
  guess: string;
  answer_id: string | null;
  share: number | null;
  points: number;
}

async function toResult(fandom: string, q: ContentQuestion, row: SubmissionRow): Promise<QuestionResult> {
  const shares = answerShares(q, await loadCounts(fandom, q.id));
  const answer = q.answers.find((a) => a.id === row.answer_id) ?? null;
  return {
    questionId: q.id,
    guess: row.guess,
    correct: answer !== null,
    answerText: answer?.text ?? null,
    share: row.share,
    points: row.points,
    tier: row.share === null ? null : tierForShare(row.share).id,
    answers: q.answers
      .map((a) => ({
        text: a.text,
        share: shares[a.id]!,
        points: pointsForShare(shares[a.id]!),
        tier: tierForShare(shares[a.id]!).id,
        yours: a.id === row.answer_id,
      }))
      .sort((a, b) => b.share - a.share),
  };
}

async function loadSubmissions(playerId: string, fandom: string, mode: Mode, day: string): Promise<SubmissionRow[]> {
  const db = await getDb();
  return db.query<SubmissionRow>(
    `SELECT question_id, guess, answer_id, share, points FROM submissions
     WHERE player_id = $1 AND fandom = $2 AND mode = $3 AND day = $4 ORDER BY created_at`,
    [playerId, fandom, mode, day],
  );
}

export interface DailyState {
  day: string;
  number: number;
  questions: PublicQuestion[];
  results: QuestionResult[];
}

export async function getDailyState(pack: FandomPack, player: Player | null): Promise<DailyState> {
  const daily = dailyFor(pack);
  const rows = player ? await loadSubmissions(player.id, pack.fandom.slug, "daily", daily.day) : [];
  const results: QuestionResult[] = [];
  for (const q of daily.questions) {
    const row = rows.find((r) => r.question_id === q.id);
    if (row) results.push(await toResult(pack.fandom.slug, q, row));
  }
  return { day: daily.day, number: daily.number, questions: daily.questions.map(toPublic), results };
}

export interface PracticeState {
  /** Next question to play, or null when gated or the pool is exhausted. */
  question: PublicQuestion | null;
  /** Why there is no question. */
  blocked: "gate" | "exhausted" | null;
  playedToday: number;
  remaining: number | "unlimited";
  results: QuestionResult[];
}

async function practiceAllowance(player: Player | null, day: string): Promise<number | "unlimited"> {
  if (player?.isSupporter) return "unlimited";
  if (!player) return FREE_PRACTICE_PER_DAY;
  const db = await getDb();
  const rows = await db.query<{ extra: number }>(
    "SELECT extra FROM practice_grants WHERE player_id = $1 AND day = $2",
    [player.id, day],
  );
  return FREE_PRACTICE_PER_DAY + (rows[0]?.extra ?? 0);
}

export async function getPracticeState(pack: FandomPack, player: Player | null): Promise<PracticeState> {
  const daily = dailyFor(pack);
  const slug = pack.fandom.slug;
  const rows = player ? await loadSubmissions(player.id, slug, "practice", daily.day) : [];
  const allowance = await practiceAllowance(player, daily.day);
  const remaining = allowance === "unlimited" ? allowance : Math.max(0, allowance - rows.length);

  // Practice never spoils today's daily and never repeats within a day.
  const excluded = new Set([...daily.questions.map((q) => q.id), ...rows.map((r) => r.question_id)]);
  const pool = pack.approved
    .filter((q) => !excluded.has(q.id))
    .sort((a, b) => hash(`${player?.id}:${daily.day}:${a.id}`) - hash(`${player?.id}:${daily.day}:${b.id}`));

  const results: QuestionResult[] = [];
  for (const row of rows) {
    const q = pack.approved.find((x) => x.id === row.question_id);
    if (q) results.push(await toResult(slug, q, row));
  }

  const blocked = pool.length === 0 ? "exhausted" : remaining === 0 ? "gate" : null;
  return {
    question: blocked ? null : toPublic(pool[0]!),
    blocked,
    playedToday: rows.length,
    remaining,
    results,
  };
}

/** Records a rewarded unlock. Callers must have verified the reward first. */
export async function grantPractice(player: Player): Promise<void> {
  const db = await getDb();
  await db.query(
    `INSERT INTO practice_grants (player_id, day, extra) VALUES ($1, $2, $3)
     ON CONFLICT (player_id, day) DO UPDATE SET extra = practice_grants.extra + EXCLUDED.extra`,
    [player.id, utcDay(), PRACTICE_PER_REWARD],
  );
}

export async function submitGuess(input: {
  player: Player;
  fandom: string;
  questionId: string;
  guess: string;
  mode: Mode;
}): Promise<QuestionResult> {
  const { player, fandom, questionId, mode } = input;
  const guess = input.guess.trim().slice(0, 120);
  if (!guess) throw new GameError("Type an answer first.", 400);

  const pack = getPack(fandom);
  if (!pack) throw new GameError("Unknown fandom.", 404);
  const daily = dailyFor(pack);

  let question: ContentQuestion | undefined;
  if (mode === "daily") {
    question = daily.questions.find((q) => q.id === questionId);
  } else {
    // Only the question the server offered can be answered, which also enforces the gate.
    const state = await getPracticeState(pack, player);
    if (state.blocked === "gate") throw new GameError("Out of practice questions for today.", 402);
    if (state.question?.id === questionId) question = pack.approved.find((q) => q.id === questionId);
  }
  if (!question) throw new GameError("That question isn't in play right now.", 409);

  const answer = matchAnswer(question, guess);
  const db = await getDb();

  let share: number | null = null;
  let points = 0;
  if (answer) {
    const counts = await loadCounts(fandom, question.id);
    // Count this player's answer too, so the very first player isn't scored against an empty room.
    if (mode === "daily") counts[answer.id] = (counts[answer.id] ?? 0) + 1;
    share = answerShares(question, counts)[answer.id]!;
    points = pointsForShare(share);
  }

  const inserted = await db.query(
    `INSERT INTO submissions (player_id, fandom, question_id, mode, day, guess, answer_id, share, points)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     ON CONFLICT DO NOTHING RETURNING question_id`,
    [player.id, fandom, question.id, mode, daily.day, guess, answer?.id ?? null, share, points],
  );

  // Only daily play moves rarity: practice answers are given after seeing reveals.
  if (inserted.length > 0 && answer && mode === "daily") {
    await db.query(
      `INSERT INTO answer_counts (fandom, question_id, answer_id, count) VALUES ($1, $2, $3, 1)
       ON CONFLICT (fandom, question_id, answer_id) DO UPDATE SET count = answer_counts.count + 1`,
      [fandom, question.id, answer.id],
    );
  }

  // Re-read so a double submit returns the answer that actually counted.
  const rows = await loadSubmissions(player.id, fandom, mode, daily.day);
  return toResult(fandom, question, rows.find((r) => r.question_id === question.id)!);
}
