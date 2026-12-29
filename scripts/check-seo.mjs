// Reads the built site in out/ and fails when search engines or assistants
// would get something missing, broken or different from what a visitor sees.
//   npm run build && npm run check:seo
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { parse } from "node-html-parser";
import { roomPrices, site } from "../src/config/property.ts";

const OUT = "out";
const BASE = site.basePath;
const ROOT_URL = `${site.origin}${BASE}/`;
const PAGES = ["", "rooms/", "neighborhood/", "getting-here/", "faq/"];
const LANGS = ["en", "th"];

const problems = [];
let where = "";
const bad = (message) => problems.push(`${where}: ${message}`);
const expect = (ok, message) => ok || bad(message);
const squash = (text) => text.replace(/\s+/g, " ").trim();

if (!existsSync(OUT)) {
  console.error("No out/ folder. Run `npm run build` first.");
  process.exit(1);
}

const htmlFiles = (dir) =>
  readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) return entry.startsWith("_") || entry === "404" ? [] : htmlFiles(full);
    return entry.endsWith(".html") && entry !== "404.html" ? [full] : [];
  });

const docs = new Map();
const load = (file) => {
  if (!docs.has(file)) docs.set(file, parse(readFileSync(file, "utf8")));
  return docs.get(file);
};

/** A picture that exists but does not decode still shows as broken. */
function checkPicture(file) {
  if (file.endsWith(".webp") || file.endsWith(".avif")) {
    const head = readFileSync(file).subarray(0, 12).toString("latin1");
    expect(file.endsWith(".webp") ? head.startsWith("RIFF") : head.slice(4, 8) === "ftyp", `not a real picture: ${file}`);
    return;
  }
  if (file.endsWith(".jpg") || file.endsWith(".png")) {
    const magic = readFileSync(file).subarray(0, 4).toString("hex");
    expect(file.endsWith(".jpg") ? magic.startsWith("ffd8") : magic === "89504e47", `not a real picture: ${file}`);
    return;
  }
  if (!file.endsWith(".svg")) return;
  const open = [];
  const source = readFileSync(file, "utf8");
  for (const [tag, closing, name, attributes, selfClosing] of source.matchAll(/<(\/?)([\w:-]+)((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>/g)) {
    const names = [...attributes.matchAll(/([\w:-]+)\s*=\s*(?:"[^"]*"|'[^']*')/g)].map((m) => m[1]);
    if (new Set(names).size !== names.length) return bad(`broken SVG ${file}: attribute twice in ${tag.slice(0, 60)}`);
    if (closing) {
      if (open.pop() !== name) return bad(`broken SVG ${file}: </${name}> does not match`);
    } else if (!selfClosing) open.push(name);
  }
  expect(open.length === 0 && source.startsWith("<svg") && !/&(?!\w+;|#)/.test(source), `broken SVG ${file}`);
}

/** Follows an address that points into this site to the file it serves. */
function checkTarget(raw, fromFile, label) {
  if (!raw || /^(tel:|mailto:|data:)/.test(raw)) return;
  let url = raw;
  if (url.startsWith(site.origin)) url = url.slice(site.origin.length);
  else if (/^[a-z]+:|^\/\//i.test(url)) return; // somewhere else on the web
  const [pathname, fragment] = url.split("#");
  let file = fromFile;
  if (pathname) {
    const clean = decodeURIComponent(pathname.split("?")[0]);
    if (!clean.startsWith(`${BASE}/`)) return bad(`${label} "${raw}" is outside the base path or relative`);
    file = path.join(OUT, clean.slice(BASE.length));
    if (clean.endsWith("/")) file = path.join(file, "index.html");
    if (!existsSync(file) || !statSync(file).isFile()) return bad(`broken ${label}: ${raw}`);
    checkPicture(file);
  }
  if (fragment && file.endsWith(".html")) {
    expect(load(file).querySelector(`[id="${fragment}"]`), `${label} "${raw}" points to a missing anchor`);
  }
}

const expected = [
  { file: path.join(OUT, "index.html"), lang: "en", page: "", isRoot: true },
  ...LANGS.flatMap((lang) =>
    PAGES.map((page) => ({ file: path.join(OUT, lang, page, "index.html"), lang, page, isRoot: false })),
  ),
];

where = "out/";
for (const file of htmlFiles(OUT))
  expect(expected.some((e) => e.file === file), `unexpected page ${file}: add it to this check and the sitemap`);

const seenTitles = new Map();
const seenDescriptions = new Map();

for (const { file, lang, page, isRoot } of expected) {
  where = file;
  if (!existsSync(file)) {
    bad("page is missing");
    continue;
  }
  const doc = load(file);
  const all = (selector) => doc.querySelectorAll(selector);

  expect(doc.querySelector("html")?.getAttribute("lang") === lang, `<html lang> should be ${lang}`);

  const unique = (value, seen, what) => {
    expect(value, `no ${what}`);
    if (value && seen.has(value)) bad(`same ${what} as ${seen.get(value)}`);
    seen.set(value, file);
  };
  expect(all("head title").length === 1, "needs exactly one <title>");
  unique(squash(doc.querySelector("head title")?.text ?? ""), seenTitles, "title");
  expect(all('meta[name="description"]').length === 1, "needs exactly one meta description");
  unique(doc.querySelector('meta[name="description"]')?.getAttribute("content") ?? "", seenDescriptions, "description");

  const urlFor = (l) => `${ROOT_URL}${l}/${page}`;
  const canonical = all('link[rel="canonical"]');
  expect(canonical.length === 1 && canonical[0].getAttribute("href") === urlFor(lang), `canonical should be ${urlFor(lang)}`);
  for (const [code, target] of [["en", urlFor("en")], ["th", urlFor("th")], ["x-default", urlFor("en")]]) {
    const link = all('link[rel="alternate"]').find((l) => (l.getAttribute("hrefLang") ?? l.getAttribute("hreflang")) === code);
    expect(link?.getAttribute("href") === target, `hreflang ${code} should be ${target}`);
    checkTarget(target, file, `hreflang ${code}`);
  }

  const robots = doc.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "";
  expect(/noindex/.test(robots) === !site.indexable, `robots "${robots}" does not match indexable: ${site.indexable}`);
  expect(all("h1").length === 1, `has ${all("h1").length} <h1> elements`);

  for (const [selector, attr] of [["a", "href"], ["link", "href"], ["img", "src"], ["script", "src"]])
    for (const el of all(selector)) checkTarget(el.getAttribute(attr), file, `${selector} ${attr}`);
  for (const el of all("img, source"))
    for (const candidate of (el.getAttribute("srcset") ?? el.getAttribute("srcSet") ?? "").split(",").filter(Boolean))
      checkTarget(candidate.trim().split(" ")[0], file, "picture size");
  for (const el of all('meta[property="og:image"], meta[name="twitter:image"]'))
    checkTarget(el.getAttribute("content"), file, "sharing picture");
  let eager = 0;
  for (const img of all("img")) {
    const src = img.getAttribute("src");
    expect((img.getAttribute("alt") ?? "").trim(), `picture without alt: ${src}`);
    expect(img.getAttribute("width") && img.getAttribute("height"), `picture without width and height: ${src}`);
    if (img.getAttribute("loading") !== "lazy") eager++;
    if (src?.endsWith(".svg"))
      expect(img.parentNode.querySelector("figcaption"), `drawing not labelled as an illustration: ${src}`);
  }
  expect(eager <= 1, `${eager} pictures load at once, only the first one should`);

  // ---- structured data -------------------------------------------------
  const data = [];
  for (const script of all('script[type="application/ld+json"]')) {
    try {
      const item = JSON.parse(script.rawText);
      expect(item["@context"] === "https://schema.org" && item["@type"], "JSON-LD without @context or @type");
      data.push(item);
    } catch (error) {
      bad(`JSON-LD does not parse: ${error.message}`);
    }
  }
  expect(data.length > 0, "no JSON-LD");

  const body = parse(doc.querySelector("body").toString());
  body.querySelectorAll("script, style, template").forEach((el) => el.remove());
  const visible = squash(body.text);
  const shows = (value, what, scope = visible) =>
    expect(scope.includes(squash(String(value))), `schema ${what} "${value}" is not in the visible text`);

  const walk = (node, found = []) => {
    if (node && typeof node === "object") {
      for (const [key, value] of Object.entries(node)) {
        found.push(key);
        walk(value, found);
      }
    }
    return found;
  };
  const keys = walk(data);
  for (const forbidden of ["aggregateRating", "review", "starRating", "geo", "priceRange"])
    expect(!keys.includes(forbidden), `schema must not contain ${forbidden}`);
  const prices = Object.values(roomPrices).filter(Boolean);
  expect(prices.length > 0 || !keys.includes("price"), "schema has a price although none is filled in");

  for (const item of data) {
    switch (item["@type"]) {
      case "LodgingBusiness": {
        shows(item.name, "name");
        for (const key of ["streetAddress", "addressLocality", "postalCode"]) shows(item.address?.[key], key);
        for (const phone of [item.telephone].flat()) shows(phone, "telephone");
        shows(item.checkinTime, "checkinTime");
        shows(item.checkoutTime, "checkoutTime");
        expect(new RegExp(`(^|\\D)${item.numberOfRooms}(\\s*rooms| ห้อง)`).test(visible), "numberOfRooms is not visible");
        for (const feature of item.amenityFeature ?? []) shows(feature.name, "amenity");
        if ("petsAllowed" in item) shows(lang === "th" ? "รับสัตว์เลี้ยง" : "Pets allowed", "petsAllowed");
        for (const link of item.sameAs ?? [])
          expect(body.querySelector(`a[href="${link}"]`), `sameAs ${link} is not linked on the page`);
        for (const offer of item.makesOffer ?? [])
          shows(`฿${offer.priceSpecification.price.toLocaleString("en-US")}`, "price");
        break;
      }
      case "HotelRoom": {
        const card = body.querySelector(`[id="${item["@id"].split("#")[1]}"]`);
        if (!card) {
          bad(`no visible card for HotelRoom ${item.name}`);
          break;
        }
        const text = squash(card.text);
        shows(item.name, "room name", text);
        shows(item.description, "room description", text);
        if (item.bed) shows(item.bed.typeOfBed, "bed", text);
        if (item.floorSize) shows(item.floorSize.value, "floor size", text);
        shows(item.occupancy.maxValue, "occupancy", squash(card.querySelector("dl").text));
        for (const feature of item.amenityFeature ?? []) shows(feature.name, "room amenity", text);
        break;
      }
      case "FAQPage": {
        const shown = body
          .querySelectorAll(".faq details")
          .map((d) => [squash(d.querySelector("summary").text), squash(d.querySelector("p").text)]);
        const told = item.mainEntity.map((q) => [squash(q.name), squash(q.acceptedAnswer.text)]);
        expect(JSON.stringify(shown) === JSON.stringify(told), "FAQPage questions or answers differ from the visible ones");
        break;
      }
      case "BreadcrumbList": {
        const shown = body.querySelectorAll(".crumbs li").map((li) => squash(li.text));
        const told = item.itemListElement.map((e) => e.name);
        expect(JSON.stringify(shown) === JSON.stringify(told), "breadcrumbs differ from the visible ones");
        for (const element of item.itemListElement) checkTarget(element.item, file, "breadcrumb");
        break;
      }
      case "WebSite":
        shows(item.name, "site name");
        break;
      default:
        bad(`unchecked JSON-LD type ${item["@type"]}`);
    }
  }

  const types = data.map((item) => item["@type"]);
  if (!isRoot) {
    if (page === "") expect(types.includes("LodgingBusiness"), "home needs LodgingBusiness");
    if (page === "rooms/") expect(types.includes("HotelRoom"), "rooms needs HotelRoom");
    if (page === "faq/") expect(types.includes("FAQPage"), "faq needs FAQPage");
    if (page !== "") expect(types.includes("BreadcrumbList"), "needs BreadcrumbList");
    const lead = squash(body.querySelector("main [data-lead]")?.text ?? "");
    const words =
      lang === "th"
        ? [...new Intl.Segmenter("th", { granularity: "word" }).segment(lead)].filter((s) => s.isWordLike).length
        : lead.split(" ").filter(Boolean).length;
    expect(words >= 40 && words <= 60, `first paragraph has ${words} words, wanted 40–60`);
  }
}

// ---- files for crawlers ---------------------------------------------------
where = "out/sitemap.xml";
const sitemap = existsSync(where) ? readFileSync(where, "utf8") : "";
const entries = sitemap.split("<url>").slice(1);
expect(entries.length === LANGS.length * PAGES.length, `lists ${entries.length} pages`);
for (const lang of LANGS)
  for (const page of PAGES) {
    const url = `${ROOT_URL}${lang}/${page}`;
    const entry = entries.find((e) => e.includes(`<loc>${url}</loc>`));
    expect(entry, `missing ${url}`);
    if (!entry) continue;
    for (const code of ["en", "th", "x-default"]) expect(entry.includes(`hreflang="${code}"`), `${url} lacks ${code}`);
    expect(/<lastmod>\d{4}-\d{2}-\d{2}/.test(entry), `${url} has no lastmod (is everything committed?)`);
    checkTarget(url, where, "sitemap entry");
  }

where = "out/robots.txt";
const robotsTxt = existsSync(where) ? readFileSync(where, "utf8") : "";
expect(robotsTxt.includes(`Sitemap: ${ROOT_URL}sitemap.xml`), "no Sitemap line");
expect(!/Disallow:\s*\/\s*$/m.test(robotsTxt), "blocks crawlers");

where = "out/llms.txt";
const llms = existsSync(where) ? readFileSync(where, "utf8") : "";
expect(llms.startsWith("# "), "missing");
for (const [, url] of llms.matchAll(/\]\((https?:[^)]+)\)/g)) checkTarget(url, where, "link");

where = "out/manifest.webmanifest";
if (existsSync(where)) {
  for (const icon of JSON.parse(readFileSync(where, "utf8")).icons) checkTarget(icon.src, where, "icon");
} else bad("missing");

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\ncheck:seo failed with ${problems.length} problem(s).`);
  process.exit(1);
}
console.log(`check:seo passed: ${expected.length} pages, sitemap, robots.txt, llms.txt, manifest (indexable: ${site.indexable}).`);
