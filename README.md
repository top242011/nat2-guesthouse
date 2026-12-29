# NAT 2 Guesthouse website

## First: search engines are switched OFF

Every page carries `noindex` because some facts are not confirmed yet. When the
owner has confirmed them, change one line in `src/config/property.ts`:

```ts
indexable: true,
```

## What the owner still has to fill in

All of it is in `src/config/property.ts`. A button with an empty value is not shown.

| Setting | Now | Effect until filled in |
| --- | --- | --- |
| `contact.whatsapp` | empty | no WhatsApp button |
| `contact.lineId` | empty | no LINE button |
| `bookingSites.agoda`, `.bookingCom`, `.expedia` | empty | no booking-site buttons |
| `roomPrices` | empty | rooms show "From ฿___ / night", no price told to search engines |
| `policies.pets` | unconfirmed | "please ask us before you book" |
| `policies.lift` | unconfirmed | same |
| `policies.nightReception` | unconfirmed | same |
| `policies.receptionHours` | unconfirmed | same |
| `policies.cardPayment` | unconfirmed | same |
| `policies.mainPhone` | unconfirmed | both numbers shown as equals |
| `public/images/*.jpg` | none | drawings are shown |

Please also confirm:

- **S1 airport bus hours.** The site says about 05:00–21:45 with "check before you
  travel". Suvarnabhumi Airport's own page listed 06:00–17:00.
- That the Facebook page accepts Messenger messages (`https://m.me/Nat2GH`). This
  button, phone and "copy message" are on from the first day.

## Photos

Put a `.jpg` with one of these names in `public/images/`, then commit. No code changes.
Use your own photos, about 1600 px wide and under 300 KB.

`hero` · `room-single-fan` · `room-twin-fan` · `room-single-fan-private` ·
`room-double-ac` · `room-twin-ac` · `room-double` · `pool-table` · `area-khaosan` ·
`area-democracy` · `area-grand-palace` · `area-food`

## Where things are

- Business settings: `src/config/property.ts`
- Room types: `src/data/rooms.ts` · walking distances: `src/data/places.ts`
- All wording: `messages/en.json` and `messages/th.json` (same keys in both)
- Pages: `src/app/[lang]/`

## Run it

Node 22.18 or newer.

```bash
npm ci
```

```bash
npm run build && npm run check:seo && npm run preview
```

`check:seo` reads the built `out/` folder and fails on a missing title, description,
canonical or language pair, a second H1, structured data that is invalid or differs
from the visible text, or a broken link or picture.

`npm run art` redraws the stand-in pictures. `node scripts/make-og.mjs` remakes the
sharing pictures and icons (needs Playwright with Chromium); run it if the name or
headline changes.

## Publishing

Every push to `main` lints, builds, checks and publishes to GitHub Pages.

**Own domain:** in `src/config/property.ts` set `origin` to the new address and
`basePath` to `""`, then add the domain under Settings → Pages on GitHub.

**Until then:** crawlers only read `robots.txt` from the root of a host, so on
`top242011.github.io/nat2-guesthouse/` they do not see this one, and tools that look
for `/llms.txt` will not find it either. Both start working on an own domain. Once
`indexable` is on, submit `sitemap.xml` in Google Search Console and Bing Webmaster
Tools.
