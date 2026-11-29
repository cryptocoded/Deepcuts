import { describe, expect, it } from "vitest";
import {
  answerShares,
  dayNumber,
  matchAnswer,
  normalize,
  pickDaily,
  pointsForShare,
  tierForShare,
  type Question,
} from "./index";

const q: Question = {
  id: "q",
  prompt: "Name a Void champion",
  answers: [
    { id: "khazix", text: "Kha'Zix", aliases: ["Kha Zix"], popularity: 40 },
    { id: "kaisa", text: "Kai'Sa", aliases: [], popularity: 40 },
    { id: "kassadin", text: "Kassadin", aliases: [], popularity: 15 },
    { id: "kid", text: "Eustass Kid", aliases: ["Kid", "Kidd"], popularity: 5 },
  ],
};

describe("normalize", () => {
  it("strips case, punctuation, accents and leading articles", () => {
    expect(normalize("  Kha'Zix ")).toBe("khazix");
    expect(normalize("Monkey D. Luffy")).toBe("monkey d luffy");
    expect(normalize("The Void")).toBe("void");
    expect(normalize("Pokémon")).toBe("pokemon");
  });
});

describe("matchAnswer", () => {
  it("matches text and aliases regardless of formatting", () => {
    expect(matchAnswer(q, "khazix")?.id).toBe("khazix");
    expect(matchAnswer(q, "KAI SA")?.id).toBe("kaisa");
    expect(matchAnswer(q, "kaisa")?.id).toBe("kaisa");
    expect(matchAnswer(q, "kidd")?.id).toBe("kid");
  });
  it("forgives a typo in longer answers", () => {
    expect(matchAnswer(q, "kasadin")?.id).toBe("kassadin");
    expect(matchAnswer(q, "eustas kidd")?.id).toBe("kid");
  });
  it("does not forgive typos in short answers or guess wildly", () => {
    expect(matchAnswer(q, "kip")).toBeNull();
    expect(matchAnswer(q, "teemo")).toBeNull();
    expect(matchAnswer(q, "   ")).toBeNull();
  });
});

describe("scoring", () => {
  it("uses the popularity prior when nobody has played", () => {
    const shares = answerShares(q, {});
    expect(shares.khazix).toBeCloseTo(0.4);
    expect(Object.values(shares).reduce((a, b) => a + b, 0)).toBeCloseTo(1);
  });
  it("lets real answers outweigh the prior", () => {
    const shares = answerShares(q, { kassadin: 970 });
    expect(shares.kassadin!).toBeGreaterThan(0.9);
    expect(shares.khazix!).toBeLessThan(0.02);
  });
  it("pays more for rarer answers, within bounds", () => {
    expect(pointsForShare(0.01)).toBeGreaterThan(pointsForShare(0.3));
    expect(pointsForShare(1)).toBe(10);
    expect(pointsForShare(0)).toBe(100);
    expect(tierForShare(0.5).id).toBe("radio-hit");
    expect(tierForShare(0.01).id).toBe("deep-cut");
  });
});

describe("daily", () => {
  const ids = ["a", "b", "c", "d", "e", "f", "g"];
  it("is deterministic", () => {
    expect(pickDaily(ids, "s", 3, 3)).toEqual(pickDaily([...ids].reverse(), "s", 3, 3));
  });
  it("plays the whole pool before repeating", () => {
    const seen = new Set([...pickDaily(ids, "s", 0, 3), ...pickDaily(ids, "s", 1, 3)]);
    expect(seen.size).toBe(6);
  });
  it("never returns duplicates when the pool is small", () => {
    expect(pickDaily(["a", "b"], "s", 5, 4).sort()).toEqual(["a", "b"]);
  });
  it("counts days from launch", () => {
    expect(dayNumber("2026-12-01", "2026-12-01")).toBe(0);
    expect(dayNumber("2026-12-01", "2027-01-01")).toBe(31);
  });
});
