import { notFound } from "next/navigation";
import { readAllPacks } from "@/content/load";
import { lintQuestion } from "@/content/validate";
import { approveDraft, rejectDraft } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Draft review", robots: { index: false } };

/**
 * Local review queue for AI-drafted questions. Approving flips the file's
 * status; rejecting deletes it. Commit the result like any other change.
 */
export default function AdminPage() {
  if (process.env.NODE_ENV === "production") notFound();
  const packs = readAllPacks();
  const draftCount = packs.reduce((n, p) => n + p.all.length - p.approved.length, 0);

  return (
    <>
      <div className="page-head">
        <h1>Draft review</h1>
        <p>
          {draftCount} draft{draftCount === 1 ? "" : "s"} waiting. Check every answer against a source before
          approving. To fix a draft, edit its JSON file and reload.
        </p>
      </div>

      {packs.map((pack) =>
        pack.all
          .filter((q) => q.status === "draft")
          .map((q) => {
            const problems = lintQuestion(q);
            return (
              <section key={`${pack.fandom.slug}/${q.id}`} className="card admin-question">
                <span className="badge">
                  {pack.fandom.name} · {q.id}
                </span>
                <h2>{q.prompt}</h2>
                {q.notes ? <p>{q.notes}</p> : null}
                <table>
                  <thead>
                    <tr>
                      <th>Answer</th>
                      <th>Also accepted</th>
                      <th>Popularity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {q.answers.map((a) => (
                      <tr key={a.id}>
                        <td>{a.text}</td>
                        <td>{a.aliases.join(", ")}</td>
                        <td>{a.popularity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {problems.map((p) => (
                  <p key={p} className="error">
                    {p}
                  </p>
                ))}
                <form>
                  <input type="hidden" name="fandom" value={pack.fandom.slug} />
                  <input type="hidden" name="id" value={q.id} />
                  <button formAction={approveDraft} disabled={problems.length > 0}>
                    Approve
                  </button>
                  <button formAction={rejectDraft} className="secondary">
                    Reject and delete
                  </button>
                </form>
              </section>
            );
          }),
      )}
    </>
  );
}
