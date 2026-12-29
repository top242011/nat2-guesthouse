/** Room types. Prices live in src/config/property.ts (roomPrices). */
export type Cooling = "fan" | "ac" | "unconfirmed";
export type Bathroom = "shared" | "private" | "unconfirmed";
export type BedKind = "single" | "twin" | "double" | "unconfirmed";

export type Room = {
  id: string;
  cooling: Cooling;
  bathroom: Bathroom;
  bed: BedKind;
  minGuests: number | null;
  maxGuests: number;
  sizeSqm: number | null;
  /** public/images/<image>.jpg replaces the drawing */
  image: string;
};

export const rooms: Room[] = [
  { id: "single-fan-shared", cooling: "fan", bathroom: "shared", bed: "single", minGuests: 1, maxGuests: 1, sizeSqm: null, image: "room-single-fan" },
  { id: "twin-fan-shared", cooling: "fan", bathroom: "shared", bed: "twin", minGuests: 2, maxGuests: 2, sizeSqm: null, image: "room-twin-fan" },
  { id: "single-fan-private", cooling: "fan", bathroom: "private", bed: "unconfirmed", minGuests: 1, maxGuests: 2, sizeSqm: null, image: "room-single-fan-private" },
  { id: "double-ac-private", cooling: "ac", bathroom: "private", bed: "double", minGuests: 2, maxGuests: 2, sizeSqm: 12, image: "room-double-ac" },
  { id: "twin-ac-private", cooling: "ac", bathroom: "private", bed: "twin", minGuests: 2, maxGuests: 3, sizeSqm: null, image: "room-twin-ac" },
  { id: "double-23", cooling: "unconfirmed", bathroom: "unconfirmed", bed: "double", minGuests: null, maxGuests: 3, sizeSqm: 23, image: "room-double" },
];
