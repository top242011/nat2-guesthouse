// Writes public/index.html: the light page at the site root that links and sends
// visitors to /en/. No scripts, styles or fonts to download. Runs before every build.
import { readFileSync, writeFileSync } from "node:fs";
import { name, site } from "../src/config/property.ts";

const read = (lang) => JSON.parse(readFileSync(`messages/${lang}.json`, "utf8"));
const en = read("en");
const th = read("th");
const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const base = site.basePath;
const root = `${site.origin}${base}/`;
const url = (lang) => `${root}${lang}/`;
const image = `${site.origin}${base}/og/og-en.jpg`;
const meta = en.meta.root;
const data = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${root}#website`,
  url: root,
  name: name.en,
  alternateName: name.th,
  inLanguage: ["en", "th"],
};

writeFileSync(
  "public/index.html",
  `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<meta name="robots" content="${site.indexable ? "index, follow" : "noindex, nofollow"}">
<meta http-equiv="refresh" content="0; url=${base}/en/">
<link rel="canonical" href="${url("en")}">
<link rel="alternate" hreflang="en" href="${url("en")}">
<link rel="alternate" hreflang="th" href="${url("th")}">
<link rel="alternate" hreflang="x-default" href="${url("en")}">
<link rel="icon" href="${base}/icons/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${base}/icons/apple-touch-icon.png">
<link rel="manifest" href="${base}/manifest.webmanifest">
<meta property="og:type" content="website">
<meta property="og:url" content="${root}">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${image}">
<style>
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;text-align:center;background:#faf7f2;color:#1f1b18;font:1.0625rem/1.6 system-ui,sans-serif;padding:1.5rem;box-sizing:border-box}
a{display:inline-block;min-height:44px;line-height:44px;padding:0 1.25rem;color:#a4441f;font-weight:700}
</style>
<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
</head>
<body>
<main>
<h1>${esc(en.root.h1)}</h1>
<p>${esc(en.root.text)}</p>
<p><a href="${base}/en/">${esc(en.root.en)}</a></p>
<p><a href="${base}/th/" lang="th" hreflang="th">${esc(th.root.th)}</a></p>
</main>
</body>
</html>
`,
);
