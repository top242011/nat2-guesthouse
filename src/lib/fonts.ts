import localFont from "next/font/local";

/* The Thai faces come first in the CSS stack and only cover Thai letters, so
   Latin text falls through to the Latin face and its size-matched fallback. */
export const bodyThai = localFont({
  src: "../../node_modules/@fontsource-variable/noto-sans-thai/files/noto-sans-thai-thai-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-body-thai",
  declarations: [{ prop: "unicode-range", value: "U+02D7, U+0303, U+0331, U+0E01-0E5B, U+200C-200D, U+25CC" }],
  adjustFontFallback: false,
});

export const bodyLatin = localFont({
  src: "../../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  weight: "100 1000",
  variable: "--font-body-latin",
});

export const displayThai = localFont({
  src: "../../node_modules/@fontsource/chonburi/files/chonburi-thai-400-normal.woff2",
  weight: "400",
  variable: "--font-display-thai",
  declarations: [{ prop: "unicode-range", value: "U+02D7, U+0303, U+0331, U+0E01-0E5B, U+200C-200D, U+25CC" }],
  adjustFontFallback: false,
});

export const displayLatin = localFont({
  src: "../../node_modules/@fontsource/chonburi/files/chonburi-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-display-latin",
  adjustFontFallback: "Times New Roman",
});

export const fontVariables = [bodyThai, bodyLatin, displayThai, displayLatin]
  .map((f) => f.variable)
  .join(" ");
