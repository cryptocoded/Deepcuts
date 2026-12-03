import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ADSENSE_CLIENT, adProvider } from "@/lib/ads";
import { SITE_NAME } from "@/lib/config";
import { FaceSwitch } from "@/components/FaceSwitch";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${SITE_NAME} · daily trivia for fandoms`, template: `%s · ${SITE_NAME}` },
  description: "Daily fandom trivia where the obvious answer scores least. Pull the deep cut.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#14110f" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <header className="site-header">
          <Link href="/" className="brand">
            {/* Rough cut-deck mark: the bottom half of a deck, and the top half lifted off it. */}
            <svg className="brand-mark" viewBox="0 0 28 28" aria-hidden focusable="false">
              <g transform="rotate(-10 14 14)">
                <rect x="3" y="12" width="14" height="13" rx="2" fill="currentColor" opacity="0.45" />
                <rect x="3" y="9.5" width="14" height="13" rx="2" fill="currentColor" />
                <rect x="11" y="3" width="14" height="13" rx="2" fill="var(--accent)" stroke="var(--bg)" strokeWidth="1.5" />
              </g>
            </svg>
            {SITE_NAME}
          </Link>
          <FaceSwitch />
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
