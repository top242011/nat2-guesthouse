import { getMessages, type Lang } from "@/lib/i18n";
import { picture, type ImageName } from "@/lib/images";

type Props = {
  name: ImageName;
  lang: Lang;
  /** How wide the picture is shown, so the browser can pick a file. */
  sizes: string;
  className?: string;
  /** Only for the first picture on a page. */
  priority?: boolean;
};

/**
 * A photo comes in AVIF, WebP and JPEG at several widths. A drawing is labelled
 * as an illustration so that nobody takes it for the real place.
 */
export function Picture({ name, lang, sizes, className = "", priority = false }: Props) {
  const image = picture(name, lang);
  const loading = priority ? { loading: "eager" as const, fetchPriority: "high" as const } : { loading: "lazy" as const };
  /* eslint-disable @next/next/no-img-element -- static export: sizes are made by scripts/make-images.mjs */
  if (!image.isPhoto)
    return (
      <figure className={`art ${className}`}>
        <img src={image.src} alt={image.alt} width={800} height={600} {...loading} />
        <figcaption>{getMessages(lang).illustration}</figcaption>
      </figure>
    );
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={image.avif} sizes={sizes} />
      <source type="image/webp" srcSet={image.webp} sizes={sizes} />
      <img src={image.src} srcSet={image.jpg} sizes={sizes} alt={image.alt} width={image.width} height={image.height} {...loading} />
    </picture>
  );
}
