import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { Postbox } from "@/components/Postbox";
import { getMessages } from "@/lib/i18n";
import { icons, robots, social } from "@/lib/metadata";
import { website } from "@/lib/schema";
import { asset, href, pageUrl, rootUrl } from "@/lib/urls";

const meta = getMessages("en").meta.root;

export const metadata: Metadata = {
  title: meta.title,
  description: meta.description,
  alternates: {
    canonical: pageUrl("en"),
    languages: { en: pageUrl("en"), th: pageUrl("th"), "x-default": pageUrl("en") },
  },
  robots,
  icons,
  manifest: asset("/manifest.webmanifest"),
  ...social("en", rootUrl, meta.title, meta.description),
};

export default function Root() {
  const en = getMessages("en").root;
  const th = getMessages("th").root;
  return (
    <main className="root">
      <meta httpEquiv="refresh" content={`0; url=${href("en")}`} />
      <Postbox className="h-16 w-12" />
      <h1>{en.h1}</h1>
      <p>{en.text}</p>
      <p>
        <a className="btn btn-primary" href={href("en")}>
          {en.en}
        </a>
      </p>
      <p>
        <a className="btn btn-outline" href={href("th")} lang="th" hrefLang="th">
          {th.th}
        </a>
      </p>
      <JsonLd data={website("en")} />
    </main>
  );
}
