/**
 * Structured data (JSON-LD), built from the same config and copy as the visible
 * pages. Anything unknown or unconfirmed is left out: no ratings, no reviews,
 * no stars, no map coordinates, and no price until roomPrices has one.
 */
import {
  address,
  bookingSites,
  contact,
  hours,
  name,
  policies,
  roomPrices,
  totalRooms,
} from "@/config/property";
import { rooms } from "@/data/rooms";
import { faqItems, orderedPhones, roomBlurb, roomName } from "./facts";
import { getMessages, otherLang, type Lang } from "./i18n";
import { absolute, asset, pageUrl, rootUrl, type PageKey } from "./urls";

const lodgingId = `${rootUrl}#lodging`;
const roomId = (lang: Lang, id: string) => `${pageUrl(lang, "rooms")}#${id}`;
const feature = (featureName: string, value = true) => ({
  "@type": "LocationFeatureSpecification",
  name: featureName,
  value,
});

export const amenityKeys = [
  "wifi",
  "restaurant",
  "pool",
  "sports",
  "garden",
  "lounge",
  "luggage",
  "lockers",
  "laundry",
] as const;

export function website(lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${rootUrl}#website`,
    url: rootUrl,
    name: name[lang],
    alternateName: name[otherLang(lang)],
    inLanguage: ["en", "th"],
  };
}

export function lodging(lang: Lang) {
  const t = getMessages(lang);
  const offers = rooms.filter((r) => roomPrices[r.id]);
  return {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    "@id": lodgingId,
    name: name[lang],
    alternateName: name[otherLang(lang)],
    url: pageUrl(lang),
    image: absolute(asset(`/og/og-${lang}.jpg`)),
    address: {
      "@type": "PostalAddress",
      streetAddress: address[lang].street,
      addressLocality: address[lang].city,
      postalCode: address[lang].postalCode,
      addressCountry: "TH",
    },
    telephone: orderedPhones.map((p) => p.display),
    checkinTime: hours.checkIn.from,
    checkoutTime: hours.checkOut.to,
    numberOfRooms: totalRooms,
    amenityFeature: [
      ...amenityKeys.map((key) => feature(t.amenities[key])),
      feature(t.amenities.parking, false),
      ...(policies.lift === "unconfirmed" ? [] : [feature(t.amenities.lift, policies.lift === "yes")]),
    ],
    ...(policies.pets === "unconfirmed" ? {} : { petsAllowed: policies.pets === "yes" }),
    sameAs: [contact.facebookUrl, ...Object.values(bookingSites).filter(Boolean)],
    ...(offers.length
      ? {
          makesOffer: offers.map((room) => ({
            "@type": "Offer",
            itemOffered: { "@type": "HotelRoom", "@id": roomId(lang, room.id), name: roomName(room, lang) },
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price: roomPrices[room.id],
              priceCurrency: "THB",
              unitCode: "DAY",
            },
          })),
        }
      : {}),
  };
}

export function hotelRooms(lang: Lang) {
  const t = getMessages(lang).rooms;
  return rooms.map((room) => {
    const features = [
      ...(room.cooling === "unconfirmed" ? [] : [feature(t.cooling[room.cooling])]),
      ...(room.bathroom === "unconfirmed" ? [] : [feature(t.bathroom[room.bathroom])]),
    ];
    return {
      "@context": "https://schema.org",
      "@type": "HotelRoom",
      "@id": roomId(lang, room.id),
      name: roomName(room, lang),
      description: roomBlurb(room, lang),
      ...(room.bed === "unconfirmed"
        ? {}
        : {
            bed: {
              "@type": "BedDetails",
              typeOfBed: t.bed[room.bed],
              numberOfBeds: room.bed === "twin" ? 2 : 1,
            },
          }),
      occupancy: {
        "@type": "QuantitativeValue",
        ...(room.minGuests === null ? {} : { minValue: room.minGuests }),
        maxValue: room.maxGuests,
      },
      ...(room.sizeSqm
        ? { floorSize: { "@type": "QuantitativeValue", value: room.sizeSqm, unitCode: "MTK" } }
        : {}),
      ...(features.length ? { amenityFeature: features } : {}),
      containedInPlace: { "@type": "LodgingBusiness", "@id": lodgingId, name: name[lang] },
    };
  });
}

export function faqPage(lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${pageUrl(lang, "faq")}#faq`,
    inLanguage: lang,
    mainEntity: faqItems(lang).map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export function breadcrumbList(lang: Lang, page: PageKey) {
  const nav = getMessages(lang).nav;
  const crumbs: PageKey[] = ["home", page];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((key, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: nav[key],
      item: pageUrl(lang, key),
    })),
  };
}
