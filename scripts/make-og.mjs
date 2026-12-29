// Renders the words of the sharing pictures (transparent, 1200x630) and the PNG icons
// with a real browser, so that Thai is shaped correctly. The results are committed;
// every build lays the words over the current hero photo (scripts/make-images.mjs).
// Run from the project folder, with Playwright and Chromium available:
//   node scripts/make-og.mjs
import { readFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");

const b64 = (file) => readFileSync(file).toString("base64");
const font = (family, file) =>
  `@font-face{font-family:${family};src:url(data:font/woff2;base64,${b64(`node_modules/${file}`)}) format("woff2")}`;
const fonts = [
  font("Display", "@fontsource/chonburi/files/chonburi-latin-400-normal.woff2"),
  font("DisplayTh", "@fontsource/chonburi/files/chonburi-thai-400-normal.woff2"),
  font("Body", "@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2"),
  font("BodyTh", "@fontsource-variable/noto-sans-thai/files/noto-sans-thai-thai-wght-normal.woff2"),
].join("");
const card = (lang, title, sub, place) => `<!doctype html><html lang="${lang}"><meta charset="utf-8"><style>
${fonts}
html,body{background:transparent}
body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;color:#faf7f2;font-family:Body,BodyTh,sans-serif}
.shade{position:absolute;inset:0;background:linear-gradient(0deg,rgba(24,19,16,.95) 0,rgba(24,19,16,.78) 27%,rgba(24,19,16,0) 42%)}
.text{position:absolute;left:56px;right:56px;bottom:34px}
h1{font-family:Display,DisplayTh,serif;font-weight:400;font-size:${lang === "th" ? 46 : 42}px;line-height:1.35;margin:0}
.name{font-size:26px;font-weight:700;color:#f4c67a}
p{font-size:22px;font-weight:600;margin:0}
.air{position:absolute;left:0;right:0;bottom:0;height:16px;background:repeating-linear-gradient(-45deg,#b63a27 0 30px,#faf7f2 30px 45px,#4f6d5a 45px 75px,#faf7f2 75px 90px)}
</style><div class="shade"></div>
<div class="text"><div class="name">${title}</div><h1>${sub}</h1><p>${place}</p></div><div class="air"></div>`;

const cards = {
  en: card("en", "NAT 2 Guesthouse", "Your Quiet Corner Steps from Khaosan Road", "Soi Post Office · Phra Nakhon · Bangkok"),
  th: card("th", "ณัฐ 2 เกสเฮาส์", "ซอยเงียบใกล้ข้าวสาร เดิน 3–4 นาทีถึง", "ซอยไปรษณีย์ราชดำเนิน · พระนคร · กรุงเทพฯ"),
};

mkdirSync("assets", { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [lang, html] of Object.entries(cards)) {
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `assets/og-text-${lang}.png`, omitBackground: true });
}
const icon = `data:image/svg+xml;base64,${b64("public/icons/favicon.svg")}`;
for (const [file, size] of [["favicon-48", 48], ["apple-touch-icon", 180], ["icon-192", 192], ["icon-512", 512]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<body style="margin:0;background:#faf7f2"><img src="${icon}" style="width:${size}px;height:${size}px;display:block">`);
  await page.screenshot({ path: `public/icons/${file}.png` });
}
await browser.close();
console.log("made sharing picture words and icons");
