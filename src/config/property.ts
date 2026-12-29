/**
 * NAT 2 Guesthouse: every business setting the owner may want to change.
 *
 * Edit this file, commit, push. The visible pages, the data for search engines
 * (JSON-LD), llms.txt and the sitemap are all built from it, so they cannot
 * disagree with each other.
 *
 * "unconfirmed" means: the page asks guests to check with us before booking,
 * and nothing about it is told to search engines.
 */

export const site = {
  /** false = every page carries "noindex". Change to true once the facts are confirmed. */
  indexable: false as boolean,
  /** Where the site lives, without a trailing slash. For an own domain: "https://www.example.com" */
  origin: "https://top242011.github.io",
  /** Folder under the origin. For an own domain set this to "" */
  basePath: "/nat2-guesthouse",
};

export type Lang = "en" | "th";

export const name = { en: "NAT 2 Guesthouse", th: "ณัฐ 2 เกสเฮาส์" };

export const address = {
  en: {
    street: "91–95 Soi Post Office, Ratchadamnoen Klang Rd., Bowon Nivet, Phra Nakhon",
    city: "Bangkok",
    postalCode: "10200",
  },
  th: {
    street: "91-95 ซอยไปรษณีย์ราชดำเนิน ถนนราชดำเนินกลาง แขวงบวรนิเวศ เขตพระนคร",
    city: "กรุงเทพฯ",
    postalCode: "10200",
  },
};

/** The line guests copy and show to a taxi driver. */
export const taxiAddressTh =
  "91-95 ซอยไปรษณีย์ราชดำเนิน ถนนราชดำเนินกลาง แขวงบวรนิเวศ เขตพระนคร กรุงเทพฯ 10200";

export const phones = [
  { display: "+66 2 629 4324", tel: "+6626294324" },
  { display: "+66 2 282 0211", tel: "+6622820211" },
];

/** Contact buttons. A button with an empty value is not shown on the site. */
export const contact = {
  /** WhatsApp number, digits only with country code, e.g. "66812345678" */
  whatsapp: "",
  /** LINE ID. Official account: "@nat2gh". Personal ID: "nat2gh" */
  lineId: "",
  facebookUrl: "https://m.facebook.com/Nat2GH/",
  messengerUrl: "https://m.me/Nat2GH",
};

/** Full links to the guesthouse's page on each booking site. Empty = no button. */
export const bookingSites = {
  agoda: "",
  bookingCom: "",
  expedia: "",
};

export const hours = {
  checkIn: { from: "13:30", to: "23:30" },
  checkOut: { from: "06:00", to: "12:00" },
  quiet: { from: "22:00", to: "08:00" },
};

/**
 * The sign says "2:4 Haus Cafe'", the owner's brief calls the restaurant "NAT2".
 * Until the owner decides, the site says "our on-site cafe and restaurant".
 * Put the decided name here to show it as the heading on the home page.
 */
export const cafeName = "unconfirmed" as string;

export const totalRooms = 40;
export const officialStarClass = 2;

/** Nightly price in Thai baht for each room type. null = "From ฿___ / night". */
export const roomPrices: Record<string, number | null> = {
  "single-fan-shared": null,
  "twin-fan-shared": null,
  "single-fan-private": null,
  "double-ac-private": null,
  "twin-ac-private": null,
  "double-23": null,
};

type YesNo = "unconfirmed" | "yes" | "no";

/** Sources disagree on the first four. Change only after the owner has confirmed. */
export const policies = {
  pets: "unconfirmed" as YesNo,
  lift: "unconfirmed" as YesNo,
  /** Is somebody at the front desk all night? */
  nightReception: "unconfirmed" as YesNo,
  /** Which number above is the main one: 0 (first), 1 (second) or "unconfirmed". */
  mainPhone: "unconfirmed" as "unconfirmed" | 0 | 1,
  /** Front desk opening hours, e.g. "07:00–23:30", or "unconfirmed". */
  receptionHours: "unconfirmed" as string,
  /** Do you accept bank cards? */
  cardPayment: "unconfirmed" as YesNo,
};

/** S1 airport bus, as shown on the Getting Here page. */
export const s1Bus = {
  fareTHB: 60,
  from: "05:00",
  to: "21:45",
  minutes: "60–90",
};
