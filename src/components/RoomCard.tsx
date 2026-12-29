import { BedDouble, Bath, Fan, Snowflake, Users, Ruler, CircleHelp } from "lucide-react";
import type { Room } from "@/data/rooms";
import { guestsLabel, priceLabel, roomBlurb, roomName } from "@/lib/facts";
import { fill, getMessages, type Lang } from "@/lib/i18n";
import type { ImageName } from "@/lib/images";
import { Picture } from "./Picture";

type Props = { room: Room; lang: Lang; full?: boolean };

export function RoomCard({ room, lang, full = false }: Props) {
  const t = getMessages(lang).rooms;
  const cooling = room.cooling === "ac" ? Snowflake : room.cooling === "fan" ? Fan : CircleHelp;
  const rows = [
    { icon: cooling, label: t.coolingLabel, value: t.cooling[room.cooling], tag: room.cooling },
    { icon: Bath, label: t.bathroomLabel, value: t.bathroom[room.bathroom], tag: room.bathroom },
    { icon: BedDouble, label: t.bedLabel, value: t.bed[room.bed] },
    { icon: Users, label: t.guestsLabel, value: guestsLabel(room, lang) },
    ...(room.sizeSqm
      ? [{ icon: Ruler, label: t.sizeLabel, value: fill(t.size, { size: String(room.sizeSqm) }) }]
      : []),
  ];
  return (
    <li className="room card" id={full ? room.id : undefined} data-cool={room.cooling} data-bath={room.bathroom}>
      {full && <Picture name={room.image as ImageName} lang={lang} sizes="(min-width: 48rem) 22rem, 100vw" className="room-img" />}
      <div className="room-body">
        <h3>{roomName(room, lang)}</h3>
        {full && <p>{roomBlurb(room, lang)}</p>}
        <dl className={full ? "specs" : "specs specs-compact"}>
          {rows.map(({ icon: Icon, label, value, tag }) => (
            <div key={label} className={tag ? "spec spec-tag" : "spec"}>
              <dt>
                <Icon size={18} aria-hidden="true" />
                <span className="sr-only">{label}</span>
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="price">
          <strong>{priceLabel(room, lang)}</strong>
          <span>{t.priceAsk}</span>
        </p>
        <a href="#inquire" data-room={room.id} className="btn btn-outline">
          {t.ask}
          <span className="sr-only">: {roomName(room, lang)}</span>
        </a>
      </div>
    </li>
  );
}
