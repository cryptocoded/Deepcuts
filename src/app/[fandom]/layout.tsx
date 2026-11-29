import { notFound } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { getPack } from "@/content/load";

export default async function FandomLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ fandom: string }>;
}) {
  const pack = getPack((await params).fandom);
  if (!pack) notFound();
  const { fandom } = pack;

  return (
    <div style={{ "--accent": fandom.accent } as CSSProperties}>
      {children}
      <p className="disclaimer">
        Not affiliated with or endorsed by {fandom.rightsHolder}.
        {fandom.sponsor ? (
          <>
            {" "}
            {fandom.name} on Deep Cuts is presented by{" "}
            <a href={fandom.sponsor.url} rel="sponsored noopener" target="_blank">
              {fandom.sponsor.name}
            </a>
            .
          </>
        ) : null}
      </p>
    </div>
  );
}
