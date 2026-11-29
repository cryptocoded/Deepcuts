import fs from "node:fs";
import path from "node:path";
import { fandomSchema, questionSchema, type ContentQuestion, type Fandom } from "./schema";

/**
 * Content lives on disk so every question is reviewable in a pull request:
 *   content/fandoms/<slug>/fandom.json
 *   content/fandoms/<slug>/questions/<question-id>.json
 */
export const CONTENT_DIR = path.join(process.cwd(), "content", "fandoms");

export interface FandomPack {
  fandom: Fandom;
  /** Every question on disk, drafts included. */
  all: ContentQuestion[];
  /** What players can be served. */
  approved: ContentQuestion[];
}

function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

export function questionPath(fandomSlug: string, questionId: string): string {
  return path.join(CONTENT_DIR, fandomSlug, "questions", `${questionId}.json`);
}

export function readPack(slug: string): FandomPack {
  const dir = path.join(CONTENT_DIR, slug);
  const fandom = fandomSchema.parse(readJson(path.join(dir, "fandom.json")));
  if (fandom.slug !== slug) throw new Error(`${slug}/fandom.json has slug "${fandom.slug}"`);

  const qDir = path.join(dir, "questions");
  const files = fs.existsSync(qDir) ? fs.readdirSync(qDir).filter((f) => f.endsWith(".json")).sort() : [];
  const all = files.map((file) => {
    const parsed = questionSchema.safeParse(readJson(path.join(qDir, file)));
    if (!parsed.success) throw new Error(`${slug}/questions/${file}: ${parsed.error.message}`);
    if (`${parsed.data.id}.json` !== file) throw new Error(`${slug}/questions/${file}: id must match file name`);
    return parsed.data;
  });
  return { fandom, all, approved: all.filter((q) => q.status === "approved") };
}

export function readAllPacks(): FandomPack[] {
  if (!fs.existsSync(CONTENT_DIR)) return [];
  return fs
    .readdirSync(CONTENT_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => readPack(d.name))
    .sort((a, b) => a.fandom.name.localeCompare(b.fandom.name));
}

let cache: Map<string, FandomPack> | null = null;

/** Packs keyed by slug. Cached in production; re-read on every call in dev so edits show up. */
export function getPacks(): Map<string, FandomPack> {
  if (cache && process.env.NODE_ENV === "production") return cache;
  cache = new Map(readAllPacks().map((p) => [p.fandom.slug, p]));
  return cache;
}

export function getPack(slug: string): FandomPack | undefined {
  return getPacks().get(slug);
}
