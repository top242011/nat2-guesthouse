import { address, phones, policies, roomPrices, type Lang } from "@/config/property";
import type { Room } from "@/data/rooms";
import { fill, getMessages } from "./i18n";

export const addressLine = (lang: Lang) =>
  `${address[lang].street}, ${address[lang].city} ${address[lang].postalCode}`;

export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `NAT 2 Guesthouse, ${addressLine("en")}`,
)}`;

export function guestsLabel(room: Room, lang: Lang) {
  const t = getMessages(lang).rooms;
  const vars = { min: String(room.minGuests), max: String(room.maxGuests) };
  if (room.minGuests === null) return fill(t.guestsMax, vars);
  return fill(room.minGuests === room.maxGuests ? t.guestsExact : t.guestsRange, vars);
}

export function priceLabel(room: Room, lang: Lang) {
  const t = getMessages(lang).rooms;
  const price = roomPrices[room.id];
  return price ? fill(t.priceFrom, { price: price.toLocaleString("en-US") }) : t.priceBlank;
}

export const roomName = (room: Room, lang: Lang) =>
  (getMessages(lang).rooms.names as Record<string, string>)[room.id];

export const roomBlurb = (room: Room, lang: Lang) =>
  (getMessages(lang).rooms.blurbs as Record<string, string>)[room.id];

/** Text for a yes / no / unconfirmed policy in the facts table. */
export function policyText(value: "unconfirmed" | "yes" | "no", lang: Lang) {
  const t = getMessages(lang).policy;
  return value === "unconfirmed" ? t.ask : t[value];
}

export type Faq = { id: string; q: string; a: string };

type PolicyAnswer = { q: string; unconfirmed: string; yes: string; no: string };

export function faqItems(lang: Lang): Faq[] {
  const items = getMessages(lang).faq.items;
  const byPolicy = (id: string, item: PolicyAnswer, value: "unconfirmed" | "yes" | "no"): Faq => ({
    id,
    q: item.q,
    a: item[value],
  });
  const plain = (id: keyof typeof items): Faq => ({ id, ...(items[id] as { q: string; a: string }) });
  const main = policies.mainPhone;
  const phone: Faq = {
    id: "phone",
    q: items.phone.q,
    a:
      main === "unconfirmed"
        ? items.phone.unconfirmed
        : fill(items.phone.set, {
            mainPhone: phones[main].display,
            otherPhone: phones[main === 0 ? 1 : 0].display,
          }),
  };
  return [
    plain("checkIn"),
    plain("checkOut"),
    plain("late"),
    byPolicy("night", items.night, policies.nightReception),
    plain("luggage"),
    plain("khaosan"),
    plain("quiet"),
    plain("cooling"),
    plain("bathroom"),
    plain("mattress"),
    plain("wifi"),
    plain("food"),
    plain("laundry"),
    plain("parking"),
    byPolicy("payment", items.payment, policies.cardPayment),
    plain("bkk"),
    plain("dmk"),
    plain("mrt"),
    byPolicy("pets", items.pets, policies.pets),
    byPolicy("lift", items.lift, policies.lift),
    phone,
    plain("book"),
  ];
}

/** The phone numbers, main one first once the owner has said which it is. */
export const orderedPhones =
  policies.mainPhone === 1 ? [phones[1], phones[0]] : [phones[0], phones[1]];
