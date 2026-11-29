/** Validates every content pack. Run in CI so a bad question can't ship. */
import { readAllPacks } from "../src/content/load";
import { lintQuestion } from "../src/content/validate";

let failed = false;
const packs = readAllPacks();
for (const pack of packs) {
  for (const q of pack.all) {
    for (const problem of lintQuestion(q)) {
      failed = true;
      console.error(`✗ ${pack.fandom.slug}/${q.id}: ${problem}`);
    }
  }
  const drafts = pack.all.length - pack.approved.length;
  const days = Math.floor(pack.approved.length / pack.fandom.questionsPerDay);
  console.log(
    `${pack.fandom.name}: ${pack.approved.length} approved, ${drafts} draft; ` +
      `${days} day(s) of dailies before questions repeat`,
  );
  if (pack.approved.length < pack.fandom.questionsPerDay) {
    failed = true;
    console.error(`✗ ${pack.fandom.slug}: fewer approved questions than questionsPerDay`);
  }
}
if (packs.length === 0) {
  failed = true;
  console.error("✗ no fandom packs found");
}
process.exit(failed ? 1 : 0);
