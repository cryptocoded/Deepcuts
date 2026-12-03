import { Big_Shoulders, Instrument_Sans } from "next/font/google";

// Display face chosen by Will, 2026-12-03. Google Fonts now publishes Big Shoulders
// Display as "Big Shoulders" (one family with an optical-size axis).
export const shoulders = Big_Shoulders({ subsets: ["latin"], variable: "--font-shoulders", display: "swap" });
export const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-text", display: "swap" });

export const fontVariables = `${shoulders.variable} ${instrument.variable}`;
