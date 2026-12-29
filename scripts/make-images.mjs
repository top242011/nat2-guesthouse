// Runs before every build. From each .jpg in public/images it makes AVIF, WebP and
// JPEG copies at several widths (turned upright, camera data removed), and it lays
// the sharing-picture words over the current hero photo.
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const SOURCE = "public/images";
const OUT = `${SOURCE}/gen`;
const WIDTHS = [480, 800, 1200, 1600];

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const sizes = {};
for (const file of readdirSync(SOURCE).filter((f) => f.endsWith(".jpg"))) {
  const name = file.slice(0, -4);
  const upright = await sharp(`${SOURCE}/${file}`).rotate().toBuffer({ resolveWithObject: true });
  const largest = Math.min(upright.info.width, WIDTHS.at(-1));
  const widths = [...WIDTHS.filter((w) => w < largest * 0.9), largest];
  await Promise.all(
    widths.flatMap((width) => {
      const resized = () => sharp(upright.data).resize({ width });
      return [
        resized().avif({ quality: 48 }).toFile(`${OUT}/${name}-${width}.avif`),
        resized().webp({ quality: 70 }).toFile(`${OUT}/${name}-${width}.webp`),
        resized().jpeg({ quality: 76, mozjpeg: true }).toFile(`${OUT}/${name}-${width}.jpg`),
      ];
    }),
  );
  sizes[name] = { width: largest, height: Math.round((largest * upright.info.height) / upright.info.width), widths };
}
writeFileSync(`${OUT}/sizes.json`, JSON.stringify(sizes));

const hero = [`${SOURCE}/hero.jpg`, `${SOURCE}/cafe-front.jpg`, `${SOURCE}/hero.svg`].find((f) => existsSync(f));
mkdirSync("public/og", { recursive: true });
// Scale to the width and cut mostly from the bottom, where the words go.
const scaled = await sharp(hero).rotate().resize(1200, 630, { fit: "outside" }).toBuffer({ resolveWithObject: true });
const photo = await sharp(scaled.data)
  .extract({
    left: Math.round((scaled.info.width - 1200) / 2),
    top: Math.round((scaled.info.height - 630) * 0.3),
    width: 1200,
    height: 630,
  })
  .toBuffer();
for (const lang of ["en", "th"]) {
  await sharp(photo)
    .composite([{ input: `assets/og-text-${lang}.png` }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(`public/og/og-${lang}.jpg`);
}
console.log(`pictures: ${Object.keys(sizes).length} photos resized, sharing pictures made from ${hero}`);
