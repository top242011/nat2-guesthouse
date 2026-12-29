import type { MetadataRoute } from "next";
import { absolute, asset } from "@/lib/urls";

export const dynamic = "force-static";

/** Search engines and AI assistants are all welcome. */
const crawlers = [
  "Googlebot",
  "Bingbot",
  "Applebot",
  "DuckDuckBot",
  "Google-Extended",
  "Applebot-Extended",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "CCBot",
  "meta-externalagent",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: crawlers, allow: "/" },
    ],
    sitemap: absolute(asset("/sitemap.xml")),
  };
}
