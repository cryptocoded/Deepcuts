import { describe, expect, it } from "vitest";
import { fandomSchema } from "@/content/schema";
import { TIERS } from "@/engine";
import { tiersFor } from "./tiers";

const show = (v: unknown) => JSON.stringify(v);
const same = (what: string, actual: unknown, expected: unknown) =>
  expect(actual, `${what}: expected ${show(expected)}, actual ${show(actual)}`).toEqual(expected);

const own = {
  "radio-hit": { label: "Bronze", emoji: "🥉" },
  single: { label: "Gold", emoji: "🥇" },
  "album-track": { label: "Diamond", emoji: "💠" },
  "b-side": { label: "Master", emoji: "🔮" },
  "deep-cut": { label: "Challenger", emoji: "👑" },
};

const base = {
  slug: "test",
  name: "Test",
  tagline: "A test fandom.",
  accent: "#fff",
  launchDate: "2026-12-01",
  rightsHolder: "Nobody",
};

describe("tiersFor", () => {
  it("returns the defaults when the fandom defines no tiers", () => {
    same("no fandom", tiersFor(), TIERS);
    same("fandom without tiers", tiersFor({}), TIERS);
  });

  it("uses card rarity names as the defaults", () => {
    same("default labels", tiersFor().map((t) => t.label), ["Common", "Uncommon", "Rare", "Ultra Rare", "Deep Cut"]);
  });

  it("applies the fandom's labels and emoji", () => {
    const tiers = tiersFor({ tiers: own });
    same("labels", tiers.map((t) => t.label), ["Bronze", "Gold", "Diamond", "Master", "Challenger"]);
    same("emoji", tiers.map((t) => t.emoji), ["🥉", "🥇", "💠", "🔮", "👑"]);
  });

  it("keeps ids, order and minShare unchanged", () => {
    const tiers = tiersFor({ tiers: own });
    same("ids", tiers.map((t) => t.id), TIERS.map((t) => t.id));
    same("minShare", tiers.map((t) => t.minShare), TIERS.map((t) => t.minShare));
  });

  it("does not mutate the engine defaults", () => {
    const before = show(TIERS);
    tiersFor({ tiers: own })[0]!.label = "Changed";
    tiersFor()[0]!.label = "Changed";
    same("TIERS after calls", show(TIERS), before);
  });
});

describe("fandomSchema tiers", () => {
  const ok = (input: unknown) => fandomSchema.safeParse(input).success;

  it("accepts a fandom with no tiers and one with all five", () => {
    same("no tiers", ok(base), true);
    same("all five", ok({ ...base, tiers: own }), true);
  });

  it("rejects a partial set, an empty emoji and a label over 20 characters", () => {
    const { "deep-cut": _dropped, ...four } = own;
    same("four of five", ok({ ...base, tiers: four }), false);
    same("empty emoji", ok({ ...base, tiers: { ...own, single: { label: "Gold", emoji: "" } } }), false);
    same("long label", ok({ ...base, tiers: { ...own, single: { label: "x".repeat(21), emoji: "🥇" } } }), false);
  });
});
