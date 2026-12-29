import { sights } from "@/data/places";
import { getMessages, type Lang } from "@/lib/i18n";
import { distanceLabel, minutesLabel } from "@/lib/walks";

export function DistanceTable({ lang }: { lang: Lang }) {
  const messages = getMessages(lang);
  const t = messages.neighborhood;
  return (
    <table className="table">
      <caption>{t.tableCaption}</caption>
      <thead>
        <tr>
          <th scope="col">{t.place}</th>
          <th scope="col">{t.distance}</th>
          <th scope="col">{t.time}</th>
        </tr>
      </thead>
      <tbody>
        {sights.map((place) => (
          <tr key={place.id}>
            <th scope="row">{messages.places[place.id as keyof typeof messages.places].name}</th>
            <td>{distanceLabel(place, lang)}</td>
            <td>{minutesLabel(place, lang)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
