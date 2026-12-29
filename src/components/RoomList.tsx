import { rooms } from "@/data/rooms";
import { getMessages, type Lang } from "@/lib/i18n";
import { FilterGroup } from "./FilterGroup";
import { RoomCard } from "./RoomCard";

export function RoomList({ lang, full = false }: { lang: Lang; full?: boolean }) {
  const t = getMessages(lang).rooms;
  const counts = {
    all: rooms.length,
    private: rooms.filter((r) => r.bathroom === "private").length,
    shared: rooms.filter((r) => r.bathroom === "shared").length,
    ac: rooms.filter((r) => r.cooling === "ac").length,
    fan: rooms.filter((r) => r.cooling === "fan").length,
  };
  return (
    <FilterGroup
      label={t.filtersLabel}
      status={{ template: t.shown, counts }}
      options={[
        { value: "all", label: t.filterAll },
        { value: "private", label: t.filterPrivate },
        { value: "shared", label: t.filterShared },
        { value: "ac", label: t.filterAc },
        { value: "fan", label: t.filterFan },
      ]}
    >
      <ul className={full ? "room-grid" : "room-grid room-grid-compact"} aria-label={t.listLabel}>
        {rooms.map((room) => (
          <RoomCard key={room.id} room={room} lang={lang} full={full} />
        ))}
      </ul>
      <p className="unknown-note">{t.unknownNote}</p>
    </FilterGroup>
  );
}
