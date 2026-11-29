import { NextResponse } from "next/server";
import { z } from "zod";
import { GameError, submitGuess } from "@/lib/game";
import { ensurePlayer } from "@/lib/player";

const body = z.object({
  fandom: z.string().max(80),
  questionId: z.string().max(120),
  guess: z.string().max(500),
  mode: z.enum(["daily", "practice"]),
});

export async function POST(request: Request) {
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Bad request." }, { status: 400 });
  try {
    const player = await ensurePlayer();
    return NextResponse.json(await submitGuess({ player, ...parsed.data }));
  } catch (err) {
    if (err instanceof GameError) return NextResponse.json({ error: err.message }, { status: err.status });
    throw err;
  }
}
