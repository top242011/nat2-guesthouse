import type { MetadataRoute } from "next";
import { name } from "@/config/property";
import { getMessages } from "@/lib/i18n";
import { asset, href } from "@/lib/urls";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: name.en,
    short_name: "NAT 2",
    description: getMessages("en").meta.home.description,
    start_url: href("en"),
    scope: asset("/"),
    display: "browser",
    background_color: "#faf7f2",
    theme_color: "#faf7f2",
    icons: [
      { src: asset("/icons/icon-192.png"), sizes: "192x192", type: "image/png" },
      { src: asset("/icons/icon-512.png"), sizes: "512x512", type: "image/png" },
    ],
  };
}
