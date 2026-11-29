import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "@/db/client";
import { PLAYER_COOKIE } from "./config";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export interface Player {
  id: string;
  isSupporter: boolean;
}

/** The visitor's player, if they have played before. Safe in server components. */
export async function currentPlayer(): Promise<Player | null> {
  const id = (await cookies()).get(PLAYER_COOKIE)?.value;
  if (!id || !UUID.test(id)) return null;
  const db = await getDb();
  const rows = await db.query<{ supporter: boolean }>(
    "SELECT coalesce(supporter_until > now(), false) AS supporter FROM players WHERE id = $1",
    [id],
  );
  return rows[0] ? { id, isSupporter: rows[0].supporter } : null;
}

/**
 * Returns the visitor's player, creating an anonymous one on first play.
 * Sets a cookie, so only call from route handlers or server actions.
 */
export async function ensurePlayer(): Promise<Player> {
  const existing = await currentPlayer();
  if (existing) return existing;
  const id = randomUUID();
  const db = await getDb();
  await db.query("INSERT INTO players (id) VALUES ($1)", [id]);
  (await cookies()).set(PLAYER_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 400,
    path: "/",
  });
  return { id, isSupporter: false };
}
