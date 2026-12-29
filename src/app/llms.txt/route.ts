import { contact, hours, policies, roomPrices, totalRooms } from "@/config/property";
import { mrtSamYot, sights } from "@/data/places";
import { rooms } from "@/data/rooms";
import { addressLine, guestsLabel, orderedPhones, roomName } from "@/lib/facts";
import { getMessages, langs, range } from "@/lib/i18n";
import { pageKeys, pageUrl } from "@/lib/urls";

export const dynamic = "force-static";

export function GET() {
  const t = getMessages("en");
  const walk = (id: string) => {
    const p = sights.find((s) => s.id === id)!;
    return `${range(p.metres)} m, ${range(p.minutes)} minutes on foot`;
  };
  const unconfirmed = [
    policies.pets === "unconfirmed" && "pets",
    policies.lift === "unconfirmed" && "lift",
    policies.nightReception === "unconfirmed" && "night front desk",
    policies.cardPayment === "unconfirmed" && "card payment",
    policies.mainPhone === "unconfirmed" && "which phone number is the main one",
    Object.values(roomPrices).some((price) => !price) && "prices",
  ].filter(Boolean);
  const text = `# NAT 2 Guesthouse (ณัฐ 2 เกสเฮาส์)

> ${t.hero.lead}

## Facts
- Address: ${addressLine("en")}
- Thai address: ${addressLine("th")}
- Phone: ${orderedPhones.map((p) => p.display).join(" or ")}
- Facebook: ${contact.facebookUrl}
- Rooms: ${totalRooms}
- Check-in: ${hours.checkIn.from}–${hours.checkIn.to}
- Check-out: ${hours.checkOut.from}–${hours.checkOut.to}
- Quiet hours: ${hours.quiet.from}–${hours.quiet.to}
- Parking: none on site
- Beds: firm, traditional Thai mattresses
${policies.pets === "unconfirmed" ? "" : `- Pets: ${policies.pets === "yes" ? "allowed" : "not allowed"}\n`}${policies.lift === "unconfirmed" ? "" : `- Lift: ${policies.lift}\n`}- Khaosan Road: ${walk("khaosan")}
- Grand Palace and Wat Phra Kaew: ${walk("grandPalace")}
- MRT Sam Yot: ${range(mrtSamYot.metres)} m, about ${range(mrtSamYot.minutes)} minutes on foot
${unconfirmed.length ? `- Not confirmed (ask the guesthouse before booking): ${unconfirmed.join(", ")}\n` : ""}
## Room types
${rooms
  .map(
    (r) =>
      `- ${roomName(r, "en")}: ${t.rooms.cooling[r.cooling]}; ${t.rooms.bathroom[r.bathroom]}; guests ${guestsLabel(r, "en")}`,
  )
  .join("\n")}

## Pages
${langs
  .flatMap((lang) =>
    pageKeys.map((page) => `- [${getMessages(lang).meta[page].title}](${pageUrl(lang, page)}) (${lang})`),
  )
  .join("\n")}
`;
  return new Response(text, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
