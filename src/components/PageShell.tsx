import { breadcrumbList, website } from "@/lib/schema";
import { getMessages, type Lang } from "@/lib/i18n";
import { href, type PageKey } from "@/lib/urls";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { JsonLd } from "./JsonLd";

type Props = { lang: Lang; page: PageKey; children: React.ReactNode; schema?: object[] };

export function PageShell({ lang, page, children, schema = [] }: Props) {
  const t = getMessages(lang).nav;
  return (
    <>
      <a href="#main" className="skip">
        {t.skip}
      </a>
      <Header lang={lang} page={page} />
      <main id="main" tabIndex={-1}>
        {page !== "home" && (
          <nav aria-label={t.breadcrumbs} className="wrap crumbs">
            <ol>
              <li>
                <a href={href(lang)}>{t.home}</a>
              </li>
              <li aria-current="page">{t[page]}</li>
            </ol>
          </nav>
        )}
        {children}
      </main>
      <Footer lang={lang} />
      <JsonLd data={[website(lang), ...(page === "home" ? [] : [breadcrumbList(lang, page)]), ...schema]} />
    </>
  );
}
