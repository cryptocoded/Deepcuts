"use server";

import fs from "node:fs";
import { revalidatePath } from "next/cache";
import { questionPath, readPack } from "@/content/load";
import { lintQuestion } from "@/content/validate";

/** The review tool edits files in the working tree, so it only exists in development. */
function assertDev() {
  if (process.env.NODE_ENV === "production") throw new Error("Admin is disabled in production.");
}

function findDraft(fandom: string, id: string) {
  const question = readPack(fandom).all.find((q) => q.id === id && q.status === "draft");
  if (!question) throw new Error(`No draft "${id}" in ${fandom}.`);
  return question;
}

export async function approveDraft(formData: FormData) {
  assertDev();
  const fandom = String(formData.get("fandom"));
  const question = findDraft(fandom, String(formData.get("id")));
  const problems = lintQuestion(question);
  if (problems.length) throw new Error(`Fix before approving: ${problems.join("; ")}`);
  fs.writeFileSync(questionPath(fandom, question.id), JSON.stringify({ ...question, status: "approved" }, null, 2) + "\n");
  revalidatePath("/admin");
}

export async function rejectDraft(formData: FormData) {
  assertDev();
  const fandom = String(formData.get("fandom"));
  const question = findDraft(fandom, String(formData.get("id")));
  fs.rmSync(questionPath(fandom, question.id));
  revalidatePath("/admin");
}
