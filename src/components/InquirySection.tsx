import { bookingSites, contact, hours } from "@/config/property";
import { rooms } from "@/data/rooms";
import { orderedPhones, roomName } from "@/lib/facts";
import { getMessages, type Lang } from "@/lib/i18n";
import { InquiryForm } from "./InquiryForm";

export function InquirySection({ lang }: { lang: Lang }) {
  const t = getMessages(lang).inquire;
  const sites = [
    { label: "Agoda", url: bookingSites.agoda },
    { label: "Booking.com", url: bookingSites.bookingCom },
    { label: "Expedia", url: bookingSites.expedia },
  ].filter((s) => s.url);
  return (
    <section id="inquire" className="section section-ink" aria-labelledby="inquire-h">
      <div className="wrap">
        <h2 id="inquire-h">{t.h2}</h2>
        <p className="section-intro">{t.intro}</p>
        <InquiryForm
          lang={lang}
          t={t}
          rooms={rooms.map((r) => ({ id: r.id, name: roomName(r, lang) }))}
          phones={orderedPhones}
          whatsapp={contact.whatsapp}
          lineId={contact.lineId}
          messengerUrl={contact.messengerUrl}
          checkInHours={hours.checkIn}
        />
        {sites.length > 0 && (
          <div className="ota">
            <h3>{t.bookingH3}</h3>
            <ul>
              {sites.map((s) => (
                <li key={s.label}>
                  <a className="btn btn-outline" href={s.url} target="_blank" rel="noopener">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="hint">{t.notBooked}</p>
      </div>
    </section>
  );
}
