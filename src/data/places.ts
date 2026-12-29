/**
 * Walking distances from the guesthouse. metres / minutes are [from, to].
 * Minutes marked estimated are worked out at about 100 m a minute, the same
 * pace as the owner's own "Khaosan 3–4 min" and "Grand Palace about 10 min".
 */
export type Place = {
  id: string;
  metres: [number, number];
  minutes: [number, number];
  estimated: boolean;
};

export const sights: Place[] = [
  { id: "watBowon", metres: [290, 290], minutes: [3, 3], estimated: true },
  { id: "khaosan", metres: [340, 408], minutes: [3, 4], estimated: false },
  { id: "democracy", metres: [500, 500], minutes: [5, 5], estimated: false },
  { id: "giantSwing", metres: [509, 509], minutes: [5, 5], estimated: true },
  { id: "sanamLuang", metres: [602, 800], minutes: [6, 8], estimated: true },
  { id: "grandPalace", metres: [800, 1100], minutes: [10, 10], estimated: false },
  { id: "watPho", metres: [1470, 1470], minutes: [15, 15], estimated: true },
];

export const mrtSamYot: Place = { id: "samYot", metres: [1240, 1600], minutes: [18, 18], estimated: false };

export const food = ["streetFood", "methavalai", "kruaApsorn", "thipsamai", "ratNa", "ethos"] as const;
