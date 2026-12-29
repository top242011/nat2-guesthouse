import en from "@messages/en.json";
import th from "@messages/th.json";
import { hours, officialStarClass, phones, s1Bus, totalRooms, type Lang } from "@/config/property";
import { mrtSamYot, sights, type Place } from "@/data/places";

export type { Lang };
export type Messages = typeof en;
export const langs: Lang[] = ["en", "th"];
export const otherLang = (lang: Lang): Lang => (lang === "en" ? "th" : "en");

/** The type check fails if th.json is missing a key that en.json has. */
const messages: Record<Lang, Messages> = { en, th };

export const range = ([a, b]: [number, number]) =>
  a === b ? a.toLocaleString("en-US") : `${a.toLocaleString("en-US")}–${b.toLocaleString("en-US")}`;
const km = (p: Place) => range([p.metres[0] / 1000, p.metres[1] / 1000]);
const sight = (id: string) => sights.find((p) => p.id === id)!;

const vars: Record<string, string> = {
  rooms: String(totalRooms),
  stars: String(officialStarClass),
  checkInFrom: hours.checkIn.from,
  checkInTo: hours.checkIn.to,
  checkOutFrom: hours.checkOut.from,
  checkOutTo: hours.checkOut.to,
  quietFrom: hours.quiet.from,
  quietTo: hours.quiet.to,
  phone1: phones[0].display,
  phone2: phones[1].display,
  s1Fare: String(s1Bus.fareTHB),
  s1From: s1Bus.from,
  s1To: s1Bus.to,
  s1Minutes: s1Bus.minutes,
  dmkKm: "21–25",
  khaosanM: range(sight("khaosan").metres),
  khaosanMin: range(sight("khaosan").minutes),
  democracyMin: range(sight("democracy").minutes),
  palaceMin: range(sight("grandPalace").minutes),
  watBowonM: range(sight("watBowon").metres),
  samYotKm: km(mrtSamYot),
  samYotMin: range(mrtSamYot.minutes),
};

/** Replaces {name} with the value; unknown names are left as they are. */
export const fill = (text: string, extra: Record<string, string> = {}) =>
  text.replace(/\{(\w+)\}/g, (all, key: string) => extra[key] ?? vars[key] ?? all);

function fillAll<T>(value: T): T {
  if (typeof value === "string") return fill(value) as T;
  if (Array.isArray(value)) return value.map(fillAll) as T;
  if (value && typeof value === "object")
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fillAll(v)])) as T;
  return value;
}

const filled: Record<Lang, Messages> = { en: fillAll(messages.en), th: fillAll(messages.th) };

/** All copy of one language, with the facts from the config already filled in. */
export const getMessages = (lang: Lang) => filled[lang];
