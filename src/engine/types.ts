export interface Answer {
  /** Stable within the question; used as the key for play counts. */
  id: string;
  /** Display text. */
  text: string;
  /** Other accepted spellings, nicknames, epithets. */
  aliases: string[];
  /**
   * Editor's estimate, 1-100, of how many fans out of 100 would give this
   * answer. Only used to seed rarity until real play data outweighs it.
   */
  popularity: number;
}

export interface Question {
  id: string;
  prompt: string;
  answers: Answer[];
}

export type TierId = "radio-hit" | "single" | "album-track" | "b-side" | "deep-cut";

export interface Tier {
  id: TierId;
  label: string;
  emoji: string;
  /** Answers with a share at or above this fall in the tier. */
  minShare: number;
}
