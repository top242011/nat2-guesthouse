import type { Metadata } from "next";
import { InquirySection } from "@/components/InquirySection";
import { PageHead } from "@/components/PageHead";
import { PageShell } from "@/components/PageShell";
import { RoomList } from "@/components/RoomList";
import { rooms } from "@/data/rooms";
import { guestsLabel, roomName } from "@/lib/facts";
import { fill, getMessages, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { hotelRooms } from "@/lib/schema";
import { href } from "@/lib/urls";

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata((await params).lang, "rooms");
}

export default async function Rooms({ params }: Props) {
  const { lang } = await params;
  const t = getMessages(lang).rooms;
  return (
    <PageShell lang={lang} page="rooms" schema={hotelRooms(lang)}>
      <PageHead title={t.h1} lead={t.lead} />

      <section className="wrap section-tight" aria-labelledby="types-h">
        <h2 id="types-h" className="sr-only">
          {t.listLabel}
        </h2>
        <RoomList lang={lang} full />
      </section>

      <section className="section section-paper" aria-labelledby="compare-h">
        <div className="wrap">
          <h2 id="compare-h">{t.compareH2}</h2>
          <div className="scroll" role="region" aria-label={t.compareCaption} tabIndex={0}>
            <table className="table table-wide">
              <caption>{t.compareCaption}</caption>
              <thead>
                <tr>
                  <th scope="col">{t.compareRoom}</th>
                  <th scope="col">{t.coolingLabel}</th>
                  <th scope="col">{t.bathroomLabel}</th>
                  <th scope="col">{t.guestsLabel}</th>
                  <th scope="col">{t.sizeLabel}</th>
                </tr>
              </thead>
              <tbody>
                {rooms.map((room) => (
                  <tr key={room.id}>
                    <th scope="row">{roomName(room, lang)}</th>
                    <td>{t.cooling[room.cooling]}</td>
                    <td>{t.bathroom[room.bathroom]}</td>
                    <td>{guestsLabel(room, lang)}</td>
                    <td>{room.sizeSqm ? fill(t.size, { size: String(room.sizeSqm) }) : t.bed.unconfirmed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="before-h">
        <div className="wrap">
          <h2 id="before-h">{t.beforeH2}</h2>
          <ul className="ticks">
            {t.before.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p>
            {t.moreHere}{" "}
            <a className="more" href={href(lang, "faq")}>
              {t.moreLink}
            </a>
          </p>
        </div>
      </section>

      <InquirySection lang={lang} />
    </PageShell>
  );
}
