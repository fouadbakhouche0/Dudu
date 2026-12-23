/**
 * ============================================================
 *  FONT SETTINGS — change the site's fonts from this one file
 * ============================================================
 *  Swap any family below for another Google font (keep the `variable` names).
 *  - latinDisplay : elegant serif for Latin headings
 *  - arabicDisplay: refined Naskh serif for Arabic headings (also fallback for Latin)
 *  - body         : clean, highly readable Arabic + Latin sans for text
 *  - script       : calligraphic face used only for the text-wordmark fallback
 */
import { Amiri, Cormorant_Garamond, Great_Vibes, Tajawal } from "next/font/google";

const latinDisplay = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
  variable: "--font-latin-display",
  display: "swap",
});

const arabicDisplay = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-arabic-display",
  display: "swap",
});

const body = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-body",
  display: "swap",
});

const script = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script",
  display: "swap",
});

export const fontClassNames = [
  latinDisplay.variable,
  arabicDisplay.variable,
  body.variable,
  script.variable,
].join(" ");
