import fs from "node:fs";
import path from "node:path";
import { getMessages, type Lang } from "./i18n";
import { asset } from "./urls";

export type ImageName = keyof ReturnType<typeof getMessages>["images"];

/** Sizes made by scripts/make-images.mjs for every .jpg in public/images. */
type Made = Record<string, { width: number; height: number; widths: number[] }>;
const made: Made = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "images", "gen", "sizes.json"), "utf8"));

/** The hero uses the lane photo (hero.jpg) once there is one, until then the cafe front. */
const stands: Partial<Record<ImageName, ImageName[]>> = { hero: ["hero", "cafe-front"] };

/** The owner's photo when public/images/<name>.jpg exists, otherwise the drawing. */
export function picture(name: ImageName, lang: Lang) {
  const file = (stands[name] ?? [name]).find((candidate) => made[candidate]);
  const texts = getMessages(lang).images;
  if (!file) return { isPhoto: false as const, src: asset(`/images/${name}.svg`), alt: texts[name].drawing };

  const { width, height, widths } = made[file];
  const srcSet = (type: string) => widths.map((w) => `${asset(`/images/gen/${file}-${w}.${type}`)} ${w}w`).join(", ");
  return {
    isPhoto: true as const,
    src: asset(`/images/gen/${file}-${widths[widths.length - 1]}.jpg`),
    alt: texts[file as ImageName].photo,
    width,
    height,
    avif: srcSet("avif"),
    webp: srcSet("webp"),
    jpg: srcSet("jpg"),
  };
}
