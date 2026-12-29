import { execFileSync } from "node:child_process";
import type { MetadataRoute } from "next";
import { langs } from "@/lib/i18n";
import { pageKeys, pageUrl, slugs, type PageKey } from "@/lib/urls";

export const dynamic = "force-static";

/** What each page is made from, so lastmod is the date its content last changed. */
const sources: Record<PageKey, string[]> = {
  home: ["src/data", "public/images"],
  rooms: ["src/data/rooms.ts", "public/images"],
  neighborhood: ["src/data/places.ts", "public/images"],
  gettingHere: ["src/data/places.ts"],
  faq: ["src/data/places.ts"],
};

function lastChanged(paths: string[]) {
  try {
    const date = execFileSync("git", ["log", "-1", "--format=%cI", "--", ...paths], { encoding: "utf8" }).trim();
    return date || undefined;
  } catch {
    return undefined;
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  return pageKeys.flatMap((page) =>
    langs.map((lang) => ({
      url: pageUrl(lang, page),
      lastModified: lastChanged([
        `src/app/[lang]/${slugs[page]}page.tsx`,
        `messages/${lang}.json`,
        "src/config/property.ts",
        ...sources[page],
      ]),
      alternates: {
        languages: { en: pageUrl("en", page), th: pageUrl("th", page), "x-default": pageUrl("en", page) },
      },
    })),
  );
}
