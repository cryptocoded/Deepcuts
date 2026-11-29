import { NextResponse } from "next/server";
import { adProvider } from "@/lib/ads";
import { grantPractice } from "@/lib/game";
import { ensurePlayer } from "@/lib/player";

/**
 * Grants extra practice questions after a rewarded ad.
 *
 * Only the placeholder provider is wired up, and it trusts the browser. A real
 * rewarded-ad network must confirm the view server-side (its reward callback
 * should call grantPractice) before this is opened up in production.
 */
export async function POST() {
  if (adProvider() !== "placeholder") {
    return NextResponse.json({ error: "Rewarded ads aren't available yet." }, { status: 501 });
  }
  await grantPractice(await ensurePlayer());
  return NextResponse.json({ ok: true });
}
