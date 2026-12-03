import { Big_Shoulders, Fraunces, Instrument_Sans } from "next/font/google";

// Style tile: both display candidates are loaded so they can be flipped in the
// browser. Drop the loser once Will has picked. Google Fonts now publishes
// Big Shoulders Display as "Big Shoulders" (one family with an optical-size axis).
export const shoulders = Big_Shoulders({ subsets: ["latin"], variable: "--font-shoulders", display: "swap" });
export const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
export const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-text", display: "swap" });

export const fontVariables = `${shoulders.variable} ${fraunces.variable} ${instrument.variable}`;
