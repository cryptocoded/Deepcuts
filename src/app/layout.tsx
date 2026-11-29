import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ADSENSE_CLIENT, adProvider } from "@/lib/ads";
import { SITE_NAME } from "@/lib/config";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${SITE_NAME} · daily trivia for fandoms`, template: `%s · ${SITE_NAME}` },
  description: "Daily fandom trivia where the obvious answer scores least. Dig for the deep cut.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#14110f" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link href="/" className="brand">
            <span className="brand-disc" aria-hidden />
            {SITE_NAME}
          </Link>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          {SITE_NAME} is an unofficial fan project. All series, characters and names belong to their respective owners.
        </footer>
        {adProvider() === "adsense" && ADSENSE_CLIENT ? (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
            crossOrigin="anonymous"
          />
        ) : null}
      </body>
    </html>
  );
}
