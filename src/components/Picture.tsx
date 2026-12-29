import Image from "next/image";
import { picture, type ImageName } from "@/lib/images";
import type { Lang } from "@/lib/i18n";

type Props = {
  name: ImageName;
  lang: Lang;
  width?: number;
  height?: number;
  className?: string;
};

export function Picture({ name, lang, width = 800, height = 600, className = "" }: Props) {
  const { src, alt } = picture(name, lang);
  return <Image src={src} alt={alt} width={width} height={height} className={className} />;
}
