import type { Place } from "@/data/places";
import { fill, getMessages, range, type Lang } from "./i18n";

export function distanceLabel(place: Place, lang: Lang) {
  const t = getMessages(lang).neighborhood;
  return place.metres[0] >= 1000
    ? fill(t.km, { km: range([place.metres[0] / 1000, place.metres[1] / 1000]) })
    : fill(t.metres, { m: range(place.metres) });
}

export function minutesLabel(place: Place, lang: Lang) {
  const t = getMessages(lang).neighborhood;
  return fill(place.estimated || place.id === "grandPalace" || place.id === "samYot" ? t.minutes : t.minutesExact, {
    min: range(place.minutes),
  });
}
