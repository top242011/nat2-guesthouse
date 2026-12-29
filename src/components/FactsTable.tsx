import { hours, policies } from "@/config/property";
import { mrtSamYot, sights } from "@/data/places";
import { policyText } from "@/lib/facts";
import { fill, getMessages, type Lang } from "@/lib/i18n";
import { distanceLabel, minutesLabel } from "@/lib/walks";

export function FactsTable({ lang }: { lang: Lang }) {
  const messages = getMessages(lang);
  const t = messages.facts;
  const walk = (id: string) => {
    const place = id === "samYot" ? mrtSamYot : sights.find((p) => p.id === id)!;
    return fill(t.walk, { distance: distanceLabel(place, lang), time: minutesLabel(place, lang) });
  };
  const rows: [string, string][] = [
    [t.checkIn, `${hours.checkIn.from}–${hours.checkIn.to}`],
    [t.checkOut, `${hours.checkOut.from}–${hours.checkOut.to}`],
    [t.quiet, `${hours.quiet.from}–${hours.quiet.to}`],
    [t.cooling, t.coolingValue],
    [t.bathroom, t.bathroomValue],
    [t.rooms, t.roomsValue],
    [t.mattress, t.mattressValue],
    [t.parking, t.parkingValue],
    [t.reception, policies.receptionHours === "unconfirmed" ? messages.policy.ask : policies.receptionHours],
    [t.payment, policyText(policies.cardPayment, lang)],
    [t.toKhaosan, walk("khaosan")],
    [t.toDemocracy, walk("democracy")],
    [t.toPalace, walk("grandPalace")],
    [t.toMrt, walk("samYot")],
  ];
  return (
    <table className="table facts">
      <caption>{t.caption}</caption>
      <thead>
        <tr>
          <th scope="col">{t.topic}</th>
          <th scope="col">{t.detail}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([topic, detail]) => (
          <tr key={topic}>
            <th scope="row">{topic}</th>
            <td>{detail}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
