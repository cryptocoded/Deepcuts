import { z } from "zod";

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase letters, digits and dashes");

export const sponsorSchema = z.object({
  name: z.string().min(1),
  url: z.url(),
});

export const answerSchema = z.object({
  id: slug,
  text: z.string().min(1),
  aliases: z.array(z.string().min(1)).default([]),
  popularity: z.number().int().min(1).max(100),
});

export const questionSchema = z.object({
  id: slug,
  prompt: z.string().min(5),
  /** Only approved questions are ever served to players. */
  status: z.enum(["draft", "approved"]),
  answers: z.array(answerSchema).min(4),
  /** Where the answer list can be verified; shown to reviewers only. */
  notes: z.string().optional(),
  sponsor: sponsorSchema.optional(),
});

const tierNameSchema = z.object({
  label: z.string().min(1).max(20),
  emoji: z.string().min(1),
});

/** Display names for the five rarity tiers, keyed by engine tier id. All five or none. */
export const fandomTiersSchema = z.object({
  "radio-hit": tierNameSchema,
  single: tierNameSchema,
  "album-track": tierNameSchema,
  "b-side": tierNameSchema,
  "deep-cut": tierNameSchema,
});

export const fandomSchema = z.object({
  slug,
  name: z.string().min(1),
  tagline: z.string().min(1),
  /** Accent colour for the fandom's pages, any CSS colour. */
  accent: z.string().min(1),
  /** First day of play, YYYY-MM-DD (UTC). Puzzle numbers count from here. */
  launchDate: z.iso.date(),
  questionsPerDay: z.number().int().min(1).max(10).default(4),
  /** Rights holder named in the "not affiliated with" notice. */
  rightsHolder: z.string().min(1),
  sponsor: sponsorSchema.optional(),
  /** The fandom's own tier names and emoji; the defaults show when absent. */
  tiers: fandomTiersSchema.optional(),
});

export type Sponsor = z.infer<typeof sponsorSchema>;
export type ContentQuestion = z.infer<typeof questionSchema>;
export type Fandom = z.infer<typeof fandomSchema>;
