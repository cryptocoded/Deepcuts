/** Ad networks require /ads.txt; its lines come from the ADS_TXT env var. */
export function GET() {
  return new Response((process.env.ADS_TXT ?? "").replace(/\\n/g, "\n") + "\n", {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
