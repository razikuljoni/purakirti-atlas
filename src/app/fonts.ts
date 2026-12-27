import {
  Fraunces,
  Hind_Siliguri,
  IBM_Plex_Mono,
  Noto_Serif_Bengali,
} from "next/font/google";

/**
 * Heritage-cartography type stack (all OFL, self-hosted at build time by
 * next/font — no runtime request to Google):
 * - Noto Serif Bengali: Bangla display / site names.
 * - Fraunces: Latin serif display (old-style, printed-atlas feel).
 * - Hind Siliguri: UI text, Bangla + Latin.
 * - IBM Plex Mono: coordinates, counts, cartographic labels.
 */
export const serifBengali = Noto_Serif_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif-bengali",
  display: "swap",
});

export const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

export const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

export const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});
