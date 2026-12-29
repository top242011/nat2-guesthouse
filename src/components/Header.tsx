import { Menu, Languages } from "lucide-react";
import { name } from "@/config/property";
import { getMessages, otherLang, type Lang } from "@/lib/i18n";
import { href, type PageKey } from "@/lib/urls";
import { MenuCloser } from "./MenuCloser";
import { Postbox } from "./Postbox";

export function Header({ lang, page }: { lang: Lang; page: PageKey }) {
  const t = getMessages(lang).nav;
  const other = otherLang(lang);
  const hasForm = page === "home" || page === "rooms";
  const links: { label: string; to: string; key?: PageKey }[] = [
    { label: t.rooms, to: href(lang, "rooms"), key: "rooms" },
    { label: t.food, to: page === "home" ? "#food" : href(lang, "home", "#food") },
    { label: t.neighborhood, to: href(lang, "neighborhood"), key: "neighborhood" },
    { label: t.gettingHere, to: href(lang, "gettingHere"), key: "gettingHere" },
    { label: t.faq, to: href(lang, "faq"), key: "faq" },
  ];
  const items = links.map((link) => (
    <li key={link.to}>
      <a href={link.to} aria-current={link.key === page ? "page" : undefined} className="navlink">
        {link.label}
      </a>
    </li>
  ));

  return (
    <header className="header">
      <div className="wrap header-row">
        <a href={href(lang)} className="brand" aria-label={t.brandHome} aria-current={page === "home" ? "page" : undefined}>
          <Postbox className="h-8 w-6 shrink-0" />
          <span>
            <span className="brand-name">NAT 2</span>
            <span className="brand-sub">{name[lang].replace(/^(NAT 2|ณัฐ 2)\s*/, "")}</span>
          </span>
        </a>

        <nav aria-label={t.label} className="nav-wide">
          <ul>{items}</ul>
        </nav>

        <div className="header-actions">
          <a href={href(other, page)} hrefLang={other} lang={other} className="lang" aria-label={t.switchAria}>
            <Languages size={18} aria-hidden="true" />
            {t.switchTo}
          </a>
          <a href={hasForm ? "#inquire" : href(lang, "home", "#inquire")} className="btn btn-primary btn-small">
            <span className="hidden sm:inline">{t.book}</span>
            <span className="sm:hidden">{t.bookShort}</span>
          </a>
          <details className="menu" id="site-menu">
            <summary aria-label={t.menu}>
              <Menu size={22} aria-hidden="true" />
            </summary>
            <nav aria-label={t.label}>
              <ul>{items}</ul>
            </nav>
          </details>
        </div>
      </div>
      <div className="airmail" aria-hidden="true" />
      <MenuCloser />
    </header>
  );
}
