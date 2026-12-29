import { contact, hours, name } from "@/config/property";
import { addressLine, mapsUrl, orderedPhones } from "@/lib/facts";
import { fill, getMessages, type Lang } from "@/lib/i18n";
import { href, pageKeys } from "@/lib/urls";
import { Postbox } from "./Postbox";

export function Footer({ lang }: { lang: Lang }) {
  const messages = getMessages(lang);
  const t = messages.footer;
  return (
    <footer className="footer">
      <div className="airmail" aria-hidden="true" />
      <div className="wrap footer-grid">
        <div>
          <p className="footer-brand">
            <Postbox className="h-9 w-7" />
            {name[lang]}
          </p>
          <h2 className="footer-h">{t.address}</h2>
          <address>{addressLine(lang)}</address>
          <a className="footer-link" href={mapsUrl} rel="noopener">
            {messages.getting.map}
          </a>
        </div>
        <div>
          <h2 className="footer-h">{t.phone}</h2>
          <ul>
            {orderedPhones.map((phone) => (
              <li key={phone.tel}>
                <a className="footer-link" href={`tel:${phone.tel}`}>
                  {phone.display}
                </a>
              </li>
            ))}
            <li>
              <a className="footer-link" href={contact.facebookUrl} rel="noopener">
                {t.facebook}
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="footer-h">{t.hours}</h2>
          <ul className="footer-hours">
            <li>{fill(t.checkIn, hours.checkIn)}</li>
            <li>{fill(t.checkOut, hours.checkOut)}</li>
            <li>{fill(t.quiet, hours.quiet)}</li>
          </ul>
        </div>
        <nav aria-label={t.pages}>
          <h2 className="footer-h">{t.pages}</h2>
          <ul>
            {pageKeys.map((key) => (
              <li key={key}>
                <a className="footer-link" href={href(lang, key)}>
                  {messages.nav[key]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
