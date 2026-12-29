import fs from "node:fs";
import path from "node:path";
import { getMessages, type Lang } from "./i18n";
import { asset } from "./urls";

export type ImageName = keyof ReturnType<typeof getMessages>["images"];

/** The owner's photo when public/images/<name>.jpg exists, otherwise the drawing. */
export function picture(name: ImageName, lang: Lang) {
  const isPhoto = fs.existsSync(path.join(process.cwd(), "public", "images", `${name}.jpg`));
  const alt = getMessages(lang).images[name];
  return {
    isPhoto,
    src: asset(`/images/${name}.${isPhoto ? "jpg" : "svg"}`),
    alt: isPhoto ? alt.photo : alt.drawing,
  };
}
