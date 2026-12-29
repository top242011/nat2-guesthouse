import type { Metadata } from "next";
import { name, site, type Lang } from "@/config/property";
import { getMessages } from "./i18n";
import { picture } from "./images";
import { absolute, asset, pageUrl, type PageKey } from "./urls";

export const robots: Metadata["robots"] = site.indexable
  ? { index: true, follow: true }
  : { index: false, follow: false };

export const icons: Metadata["icons"] = {
  icon: [
    { url: asset("/icons/favicon.svg"), type: "image/svg+xml" },
    { url: asset("/icons/favicon-48.png"), type: "image/png", sizes: "48x48" },
  ],
  apple: asset("/icons/apple-touch-icon.png"),
};

export function social(lang: Lang, url: string, title: string, description: string): Metadata {
  const image = {
    url: absolute(asset(`/og/og-${lang}.jpg`)),
    width: 1200,
    height: 630,
    alt: picture("hero", lang).alt,
  };
  return {
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: name[lang],
      locale: lang === "en" ? "en_US" : "th_TH",
      alternateLocale: lang === "en" ? "th_TH" : "en_US",
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export function pageMetadata(lang: Lang, page: PageKey): Metadata {
  const { title, description } = getMessages(lang).meta[page];
  const url = pageUrl(lang, page);
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        en: pageUrl("en", page),
        th: pageUrl("th", page),
        "x-default": pageUrl("en", page),
      },
    },
    robots,
    icons,
    manifest: asset("/manifest.webmanifest"),
    ...social(lang, url, title, description),
  };
}
