// Renders the sharing pictures (1200x630) and PNG icons with a real browser, so that
// Thai is shaped correctly. The results are committed; the build does not need this.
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
const scene = `data:image/svg+xml;base64,${b64("public/images/hero.svg")}`;

const card = (lang, title, sub, place) => `<!doctype html><html lang="${lang}"><meta charset="utf-8"><style>
${fonts}
body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;color:#faf7f2;font-family:Body,BodyTh,sans-serif}
img{position:absolute;inset:0;width:1200px;height:630px;object-fit:cover;object-position:right bottom}
.shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(24,19,16,.9) 0,rgba(24,19,16,.72) 48%,rgba(24,19,16,0) 76%)}
.text{position:absolute;left:64px;top:70px;width:640px}
h1{font-family:Display,DisplayTh,serif;font-weight:400;font-size:${lang === "th" ? 60 : 66}px;line-height:${lang === "th" ? 1.45 : 1.18};margin:18px 0}
.name{font-size:30px;font-weight:700;color:#f4c67a}
p{font-size:28px;font-weight:600;margin:0}
.air{position:absolute;left:0;right:0;bottom:0;height:16px;background:repeating-linear-gradient(-45deg,#b63a27 0 30px,#faf7f2 30px 45px,#4f6d5a 45px 75px,#faf7f2 75px 90px)}
</style><img src="${scene}" alt=""><div class="shade"></div>
<div class="text"><div class="name">${title}</div><h1>${sub}</h1><p>${place}</p></div><div class="air"></div>`;

const cards = {
  en: card("en", "NAT 2 Guesthouse", "Your Quiet Corner Steps from Khaosan Road", "Soi Post Office · Phra Nakhon · Bangkok"),
  th: card("th", "ณัฐ 2 เกสเฮาส์", "ซอยเงียบใกล้ข้าวสาร<br>เดิน 3–4 นาทีถึง", "ซอยไปรษณีย์ราชดำเนิน · พระนคร · กรุงเทพฯ"),
};

mkdirSync("public/og", { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [lang, html] of Object.entries(cards)) {
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/og/og-${lang}.jpg`, type: "jpeg", quality: 86 });
}
const icon = `data:image/svg+xml;base64,${b64("public/icons/favicon.svg")}`;
for (const [file, size] of [["favicon-48", 48], ["apple-touch-icon", 180], ["icon-192", 192], ["icon-512", 512]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<body style="margin:0;background:#faf7f2"><img src="${icon}" style="width:${size}px;height:${size}px;display:block">`);
  await page.screenshot({ path: `public/icons/${file}.png` });
}
await browser.close();
console.log("made sharing pictures and icons");
