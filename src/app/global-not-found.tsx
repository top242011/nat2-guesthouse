import type { Metadata } from "next";
import { Postbox } from "@/components/Postbox";
import { fontVariables } from "@/lib/fonts";
import { getMessages, langs } from "@/lib/i18n";
import { href } from "@/lib/urls";
import "./globals.css";

export const metadata: Metadata = { title: getMessages("en").notFound.title };

export default function NotFound() {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <main className="root">
          <Postbox className="h-16 w-12" />
          <h1>{getMessages("en").notFound.h1}</h1>
          {langs.map((lang) => {
            const t = getMessages(lang).notFound;
            return (
              <p key={lang} lang={lang}>
                {t.text}{" "}
                <a className="more" href={href(lang)}>
                  {t.home}
                </a>
              </p>
            );
          })}
        </main>
      </body>
    </html>
  );
}
