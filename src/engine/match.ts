import { editDistance, normalize, typoBudget } from "./normalize";
import type { Answer, Question } from "./types";

/**
 * Finds the accepted answer a guess refers to, or null.
 * Exact matches on the normalised text or any alias win. Otherwise a typo is
 * forgiven only when exactly one answer is within budget, so "Kid" never
 * becomes "Kidd"-or-"Kin" by accident.
 */
export function matchAnswer(question: Question, guess: string): Answer | null {
  const g = normalize(guess);
  if (!g) return null;

  let best: { answer: Answer; distance: number } | null = null;
  let tie = false;

  for (const answer of question.answers) {
    for (const form of [answer.text, ...answer.aliases]) {
      const target = normalize(form);
      if (target === g) return answer;
      const budget = Math.min(typoBudget(target.length), typoBudget(g.length));
      if (budget === 0 || Math.abs(target.length - g.length) > budget) continue;
      const distance = editDistance(g, target);
      if (distance > budget) continue;
      if (!best || distance < best.distance) {
        best = { answer, distance };
        tie = false;
      } else if (distance === best.distance && best.answer.id !== answer.id) {
        tie = true;
      }
    }
  }
  return best && !tie ? best.answer : null;
}
