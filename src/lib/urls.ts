import { site, type Lang } from "@/config/property";

export type PageKey = "home" | "rooms" | "neighborhood" | "gettingHere" | "faq";

export const slugs: Record<PageKey, string> = {
  home: "",
  rooms: "rooms/",
  neighborhood: "neighborhood/",
  gettingHere: "getting-here/",
  faq: "faq/",
};
export const pageKeys = Object.keys(slugs) as PageKey[];

/** Path on this host, with the base path: "/nat2-guesthouse/en/rooms/" */
export const href = (lang: Lang, page: PageKey = "home", hash = "") =>
  `${site.basePath}/${lang}/${slugs[page]}${hash}`;

/** A file from public/, with the base path. */
export const asset = (path: string) => `${site.basePath}${path}`;

/** Full address for canonical links, structured data and the sitemap. */
export const absolute = (path: string) => `${site.origin}${path}`;
export const pageUrl = (lang: Lang, page: PageKey = "home") => absolute(href(lang, page));
export const rootUrl = absolute(`${site.basePath}/`);
