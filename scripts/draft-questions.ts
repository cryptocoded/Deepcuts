/**
 * Drafts new questions for a fandom with Claude and writes them to disk as
 * drafts. Nothing drafted here reaches players until a human approves it at
 * /admin (or by editing "status" in the file).
 *
 *   npm run content:draft -- one-piece 10
 *   npm run content:draft -- league-of-legends 5 "esports history"
 */
import fs from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { questionPath, readPack } from "../src/content/load";
import { questionSchema } from "../src/content/schema";
import { lintQuestion } from "../src/content/validate";

const [slug, countArg = "5", theme] = process.argv.slice(2);
if (!slug) {
  console.error("usage: npm run content:draft -- <fandom-slug> [count] [theme]");
  process.exit(1);
}
const count = Number(countArg);
const pack = readPack(slug);

// Kept free of numeric bounds so it works as a structured-output schema;
// the stricter content schema is applied to each question afterwards.
const draftSchema = z.object({
  questions: z.array(
    z.object({
      id: z.string(),
      prompt: z.string(),
      notes: z.string(),
      answers: z.array(
        z.object({ id: z.string(), text: z.string(), aliases: z.array(z.string()), popularity: z.number() }),
      ),
    }),
  ),
});

const system = `You write questions for Deep Cuts, a daily trivia game for fandoms.

How the game works: each question has a closed list of correct answers. A player types one answer from memory. The fewer other players who gave the same answer, the more points it earns, so a good question has a few answers every fan knows and a long tail only devoted fans remember.

What makes a question usable:
- The answer list is complete and checkable against the source material. If fans could reasonably argue about whether something belongs, the question is not usable; pick a different one or word the prompt so the boundary is unambiguous (for example by naming the era, arc, or official list).
- Between 6 and 20 answers. Fewer leaves no room for rarity; more becomes a guessing game.
- Every answer is something a player would type as a short name or title, not a sentence.
- The prompt asks for exactly one answer ("Name a ...") and does not hint at any particular answer.

For each answer give:
- "text": the most common full name.
- "aliases": every other form a fan might type: short names, nicknames, epithets, alternate romanisations and localised names. Players are matched on these, so being generous here prevents correct answers from being rejected. Do not include an alias that could also refer to a different answer in the same question.
- "popularity": an integer from 1 to 100 estimating how many fans out of 100 would give this answer first. These seed the rarity scores until real play data replaces them, so spread them realistically: the obvious answers should dominate.
- "id": a lowercase slug of the text using only letters, digits and dashes.

For each question, "id" is a short lowercase dash-separated slug describing it, and "notes" tells the human reviewer where the list can be verified and flags anything you are less than sure about. A reviewer checks every question before it is published, and accuracy matters more than volume: return fewer questions rather than include one you are unsure of.`;

const existing = pack.all.map((q) => `- ${q.prompt}`).join("\n") || "(none yet)";
const request = `Fandom: ${pack.fandom.name}
${theme ? `Focus on this theme: ${theme}\n` : ""}Write ${count} new questions.

Questions that already exist, which you should not repeat or closely overlap:
${existing}`;

const client = new Anthropic();
const response = await client.messages.parse({
  model: "claude-opus-5-5",
  max_tokens: 16000,
  thinking: { type: "adaptive" },
  output_config: { effort: "high", format: zodOutputFormat(draftSchema) },
  system,
  messages: [{ role: "user", content: request }],
});

if (response.stop_reason === "refusal" || !response.parsed_output) {
  console.error(`No drafts produced (stop reason: ${response.stop_reason}).`);
  process.exit(1);
}

const taken = new Set(pack.all.map((q) => q.id));
let written = 0;
for (const raw of response.parsed_output.questions) {
  const parsed = questionSchema.safeParse({ ...raw, status: "draft" });
  if (!parsed.success) {
    console.warn(`skipped "${raw.id}": ${parsed.error.issues.map((i) => i.message).join("; ")}`);
    continue;
  }
  const question = parsed.data;
  if (taken.has(question.id)) {
    console.warn(`skipped "${question.id}": id already exists`);
    continue;
  }
  const problems = lintQuestion(question);
  fs.mkdirSync(questionPath(slug, "x").replace(/x\.json$/, ""), { recursive: true });
  fs.writeFileSync(questionPath(slug, question.id), JSON.stringify(question, null, 2) + "\n");
  taken.add(question.id);
  written++;
  console.log(`drafted ${question.id} (${question.answers.length} answers)${problems.length ? ` — needs fixes: ${problems.join("; ")}` : ""}`);
}
console.log(`\n${written} draft(s) written. Review them at http://localhost:3000/admin (npm run dev).`);
