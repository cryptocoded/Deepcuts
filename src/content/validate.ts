import { normalize } from "@/engine";
import type { ContentQuestion } from "./schema";

/**
 * Problems zod can't see: two answers that a player's guess could not tell
 * apart, or duplicate ids. Returns human-readable messages; empty means fine.
 */
export function lintQuestion(q: ContentQuestion): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  const forms = new Map<string, string>();
  for (const a of q.answers) {
    if (ids.has(a.id)) problems.push(`duplicate answer id "${a.id}"`);
    ids.add(a.id);
    for (const form of [a.text, ...a.aliases]) {
      const n = normalize(form);
      if (!n) problems.push(`answer "${a.id}" has an empty form "${form}"`);
      const owner = forms.get(n);
      if (owner && owner !== a.id) problems.push(`"${form}" is accepted for both "${owner}" and "${a.id}"`);
      forms.set(n, a.id);
    }
  }
  return problems;
}
