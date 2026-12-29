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
| `cafeName` | unconfirmed | "our on-site cafe and restaurant", no name told to search engines |
| `public/images/*.jpg` | 5 photos | drawings, labelled "Illustration", stand in for the rest |

Please also confirm:

- **The name of the cafe and restaurant.** The sign in the photos says "2:4 Haus
  Cafe'", the brief says "NAT2".

- **S1 airport bus hours.** The site says about 05:00–21:45 with "check before you
  travel". Suvarnabhumi Airport's own page listed 06:00–17:00.
- That the Facebook page accepts Messenger messages (`https://m.me/Nat2GH`). This
  button, phone and "copy message" are on from the first day.

## Photos

**Change the main picture after the festive season.** The front-of-cafe photo shows
seasonal decoration. Add the photo of the lane as `public/images/hero.jpg` and it
takes over the top of the home page and the sharing pictures, with no code changes.
The other four photos show the decoration too: replace each under its own file name.

To replace or add a picture, put a `.jpg` with that name in `public/images/` and
commit. Every build makes the smaller AVIF, WebP and JPEG copies, removes camera
data and labels only drawings as "Illustration". Describe a changed photo in
`images.<name>.photo` in `messages/en.json` and `messages/th.json`.

In use now: `cafe-front` · `pool-table` · `dining-room` · `dining-window` ·
`cafe-interior`.

**Edited photos:** bottles and a drinks brand sign visible behind the glass in
`cafe-front.jpg`, and reflected bottles in `dining-window.jpg`, are blurred, because
Thai rules restrict alcohol advertising. Keep bottles and brand signs out of new
photos.

### Photos to ask the guesthouse for

Format for all: JPG, landscape (4:3), at least 1600 px wide, taken in daylight, no
people who have not agreed, no bottles or alcohol signs, no seasonal decoration.
Your own photos only, not ones from booking sites or Google.

| File name | What it should show |
| --- | --- |
| `hero.jpg` | The lane (Soi Post Office) with the guesthouse entrance, sign readable |
| `room-single-fan.jpg` | Single room with fan, shared bathroom: the whole bed and the fan |
| `room-twin-fan.jpg` | Twin room with fan, shared bathroom: both beds and the fan |
| `room-single-fan-private.jpg` | Single room with fan and own bathroom: bed, fan and the bathroom door open |
| `room-double-ac.jpg` | Air-con double with own bathroom: the double bed, the air-conditioner, the bathroom door |
| `room-twin-ac.jpg` | Air-con twin with own bathroom: both beds, the air-conditioner, the bathroom door |
| `room-double.jpg` | The 23 sqm double bed room: the whole room. Also tell us: fan or air-con, own or shared bathroom |
| `area-khaosan.jpg` | Khaosan Road in daytime |
| `area-democracy.jpg` | Democracy Monument |
| `area-grand-palace.jpg` | Grand Palace or Wat Phra Kaew from outside |
| `area-food.jpg` | Food stalls in Banglamphu |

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

`npm run art` redraws the stand-in pictures. The sharing pictures are made at every
build from the hero photo and the words in `assets/`; `node scripts/make-og.mjs`
remakes the words and icons (needs Playwright with Chromium) if the name or headline
changes.

## Publishing

Every push to `main` lints, builds, checks and publishes to GitHub Pages.

**Own domain:** in `src/config/property.ts` set `origin` to the new address and
`basePath` to `""`, then add the domain under Settings → Pages on GitHub.

**Until then:** crawlers only read `robots.txt` from the root of a host, so on
`top242011.github.io/nat2-guesthouse/` they do not see this one, and tools that look
for `/llms.txt` will not find it either. Both start working on an own domain. Once
`indexable` is on, submit `sitemap.xml` in Google Search Console and Bing Webmaster
Tools.
