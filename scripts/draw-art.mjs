// Draws the stand-in pictures used until real photos are added.
// Run `npm run art` after changing it. A .jpg with the same name replaces a drawing on the site.
import { mkdirSync, writeFileSync } from "node:fs";

const C = {
  cream: "#faf7f2",
  paper: "#efe6d8",
  ink: "#1f1b18",
  terra: "#c85a32",
  clay: "#a4441f",
  sage: "#4f6d5a",
  leaf: "#6e8f74",
  amber: "#e2a448",
  glow: "#f4c67a",
  red: "#b63a27",
  dusk: "#241c19",
  wood: "#7a4a2e",
  white: "#fffdf8",
};
const BLUE = "#2486c8";

const line = `stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"`;
const rect = (x, y, w, h, fill, extra = line, rx = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
const circle = (cx, cy, r, fill, extra = line) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
const path = (d, fill = "none", extra = line) => `<path d="${d}" fill="${fill}" ${extra}/>`;
const group = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");

function svg(w, h, body, fit = "xMidYMid slice") {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="${fit}">${body}</svg>\n`;
}

// ---- pieces of the lane -------------------------------------------------

/** The red postbox, 100 wide and 180 tall, feet at y=180. */
const postbox = [
  path("M10 52C10 -8 90 -8 90 52Z", "#8f2c1e"),
  rect(4, 46, 92, 14, C.red, line, 4),
  rect(12, 60, 76, 100, C.red),
  rect(26, 74, 48, 12, C.ink, "", 6),
  rect(30, 100, 40, 30, C.cream, line, 3),
  path("M30 102l20 16 20-16"),
  rect(6, 160, 88, 20, C.ink, "", 3),
].join("");

/** A shophouse with shutters, `floors` upper floors and an awning. */
function shophouse(x, ground, w, floors, wall, awning, lit = []) {
  const fh = 96;
  const top = ground - 120 - floors * fh;
  let out = rect(x, top, w, ground - top, wall);
  out += rect(x - 6, top - 14, w + 12, 18, C.wood);
  out += times(floors, (f) => {
    const y = top + 20 + f * fh;
    return times(2, (i) => {
      const wx = x + w * (i ? 0.56 : 0.14);
      const ww = w * 0.3;
      const on = lit.includes(f * 2 + i);
      return (
        rect(wx, y, ww, 58, on ? C.glow : C.sage) +
        path(`M${wx + ww / 2} ${y}v58`) +
        (on ? path(`M${wx} ${y + 24}h${ww}`) : times(4, (k) => path(`M${wx + 6} ${y + 12 + k * 11}h${ww - 12}`))) +
        rect(wx - 5, y + 58, ww + 10, 7, C.cream)
      );
    });
  });
  const ay = ground - 118;
  out += rect(x + 12, ay + 26, w - 24, 92, C.dusk);
  out += rect(x + w * 0.52, ay + 40, w * 0.32, 78, C.glow, "");
  out += path(`M${x - 4} ${ay}h${w + 8}l12 30h${-(w + 32)}z`, awning);
  out += times(Math.floor((w + 32) / 24), (i) => circle(x - 4 + i * 24, ay + 30, 8, awning, ""));
  return out;
}

const plant = (x, y, s = 1) =>
  group(
    x,
    y,
    s,
    path("M0 0C-42 -8 -46 -46 -40 -62C-12 -52 -4 -30 0 0Z", C.leaf) +
      path("M0 0C42 -8 50 -40 46 -58C18 -52 4 -30 0 0Z", C.sage) +
      path("M0 0C-18 -30 -14 -72 2 -88C20 -66 18 -30 0 0Z", C.leaf) +
      path("M-22 0h44l-8 34h-28z", C.terra),
  );

/** A wire from pole to pole with little bulbs. */
function lights(x1, y1, x2, y2, sag, n) {
  const mx = (x1 + x2) / 2;
  const my = Math.max(y1, y2) + sag;
  const at = (t) => [
    (1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t ** 2 * x2,
    (1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t ** 2 * y2,
  ];
  return (
    `<path d="M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="${C.cream}" stroke-opacity=".35" stroke-width="2"/>` +
    times(n, (i) => {
      const [x, y] = at((i + 1) / (n + 1));
      return `<circle cx="${x}" cy="${y + 9}" r="14" fill="${C.glow}" opacity=".18"/><circle cx="${x}" cy="${y + 9}" r="6" fill="${C.glow}"/>`;
    })
  );
}

const streetSign = (x, y) =>
  group(
    x,
    y,
    1,
    rect(84, 58, 8, 150, C.ink, "") +
      rect(0, 0, 176, 62, "#274a78", `stroke="${C.cream}" stroke-width="4"`, 8) +
      `<g font-family="'Noto Sans Thai',Tahoma,sans-serif" font-weight="700" fill="${C.cream}" text-anchor="middle">` +
      `<text x="88" y="27" font-size="19" textLength="150" lengthAdjust="spacingAndGlyphs">ซอยไปรษณีย์</text>` +
      `<text x="88" y="50" font-size="14" textLength="140" lengthAdjust="spacingAndGlyphs">SOI POST OFFICE</text></g>`,
  );

const lamp = (x, y, h) =>
  `<circle cx="${x + 40}" cy="${y + 22}" r="84" fill="${C.glow}" opacity=".13"/><circle cx="${x + 40}" cy="${y + 22}" r="44" fill="${C.glow}" opacity=".2"/>` +
  path(`M${x} ${y + h}V${y}h40v10`, "none", `stroke="${C.ink}" stroke-width="7"`) +
  path(`M${x + 20} ${y + 10}h40l-10 26h-20z`, C.glow);

function sky(w, h) {
  return (
    `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.dusk}"/><stop offset=".62" stop-color="#4a2f27"/><stop offset="1" stop-color="#8a4a30"/></linearGradient></defs>` +
    `<rect width="${w}" height="${h}" fill="url(#s)"/>` +
    times(26, (i) => `<circle cx="${(i * 191) % w}" cy="${(i * 83) % Math.round(h * 0.42)}" r="${1 + (i % 3) * 0.6}" fill="${C.cream}" opacity=".5"/>`)
  );
}

const street = (w, y, h) =>
  rect(-10, y, w + 20, h, "#3a302b", "") +
  rect(-10, y, w + 20, 16, "#8b7d70") +
  times(Math.ceil(w / 110), (i) => rect(i * 110 + 30, y + 46, 46, 7, "#8b7d70", "", 3));

// ---- scenes -------------------------------------------------------------

const heroWide =
  sky(1600, 900) +
  lights(560, 250, 1620, 190, 90, 17) +
  shophouse(-20, 800, 190, 2, "#b9a58c", C.sage, [1]) +
  shophouse(170, 800, 180, 1, "#c9774f", C.red, [0]) +
  shophouse(350, 800, 200, 1, "#d8c7a8", C.sage) +
  shophouse(550, 800, 200, 2, "#8fa08f", C.terra, [2, 3]) +
  shophouse(750, 800, 230, 3, "#e4d5b7", C.red, [1, 4]) +
  shophouse(980, 800, 210, 2, "#c9774f", C.sage, [0, 3]) +
  shophouse(1190, 800, 230, 3, "#8fa08f", C.terra, [2, 5]) +
  shophouse(1420, 800, 200, 2, "#d8c7a8", C.red, [1]) +
  street(1600, 800, 100) +
  streetSign(830, 598) +
  lamp(1130, 520, 286) +
  plant(1330, 772, 1.5) +
  plant(770, 778, 1.1) +
  group(1010, 552, 1.45, postbox);

// Room pictures show only what differs between room types: how many beds and how
// wide, fan or air-conditioner, and whether the shower is inside the room.
// The colours are the house's: white walls, dark beams, red-brown wood, blue cloth.

const beam = rect(-10, -10, 820, 52, "#33241d", "") + rect(-10, 42, 820, 8, "#4a342a", "");
const floor = (x, w) =>
  rect(x, 440, w, 160, "#8c4a32", "") +
  times(4, (i) => path(`M${x} ${470 + i * 34}h${w}`, "none", `stroke="#5e2f20" stroke-width="3"`)) +
  path(`M${x} 440h${w}`);

/** One bed seen from the foot; `pillows` is 1 for a single, 2 for a double. */
const bed = (x, w, pillows = 1) => {
  const y = 392;
  const pw = (w - 30 - (pillows - 1) * 12) / pillows;
  return (
    rect(x, y - 110, w, 120, C.wood, line, 14) +
    times(pillows, (i) => rect(x + 15 + i * (pw + 12), y - 58, pw, 46, C.white, line, 14)) +
    rect(x - 8, y - 18, w + 16, 78, C.white, line, 10) +
    rect(x - 8, y + 16, w + 16, 82, BLUE, line, 8) +
    path(`M${x - 8} ${y + 38}h${w + 16}`, "none", `stroke="${C.cream}" stroke-width="6"`) +
    rect(x + 4, y + 98, 16, 30, C.ink, "") +
    rect(x + w - 20, y + 98, 16, 30, C.ink, "")
  );
};

const wallFan = (x, y) =>
  rect(x - 7, y - 90, 14, 40, C.ink, "") +
  circle(x, y, 68, C.cream) +
  times(3, (i) => `<path transform="rotate(${i * 120} ${x} ${y})" d="M${x} ${y}c-36 -28 -24 -66 4 -60c20 10 14 48 -4 60Z" fill="${BLUE}" ${line}/>`) +
  circle(x, y, 13, C.amber) +
  circle(x, y, 68, "none") +
  circle(x, y, 46, "none", `stroke="${C.ink}" stroke-width="2" opacity=".5"`);

const aircon = (x, y) =>
  rect(x, y, 220, 70, C.white, line, 14) +
  path(`M${x + 18} ${y + 50}h184`) +
  circle(x + 190, y + 20, 5, C.sage, "") +
  times(3, (i) =>
    path(`M${x + 44 + i * 64} ${y + 86}q14 16 0 32t0 32`, "none", `stroke="${BLUE}" stroke-width="7" stroke-linecap="round"`),
  );

const shower = (x, y) =>
  path(`M${x} ${y + 150}V${y}q34 -30 66 0`, "none", `stroke="${C.ink}" stroke-width="7"`) +
  path(`M${x + 50} ${y}h36l-6 18h-24z`, BLUE) +
  times(3, (i) => path(`M${x + 56 + i * 12} ${y + 28}v34`, "none", `stroke="${BLUE}" stroke-width="6" stroke-linecap="round"`));

const toilet = (x, y) =>
  rect(x + 48, y - 70, 36, 74, C.white, line, 8) +
  path(`M${x} ${y}h84c0 34 -18 48 -40 48s-44 -14 -44 -48Z`, C.white) +
  rect(x + 26, y + 46, 34, 24, C.white);

/** The shower and toilet are part of the room: tiles, no wall between. */
const ownBathroom =
  rect(556, 50, 244, 390, "#cfe3e6", "") +
  times(5, (i) => path(`M${596 + i * 48} 50v390`, "none", `stroke="#fff" stroke-width="3"`)) +
  times(8, (i) => path(`M556 ${90 + i * 48}h244`, "none", `stroke="#fff" stroke-width="3"`)) +
  rect(556, 440, 244, 160, "#9fb4b8", "") +
  path("M556 440h244M556 50v550", "none", `stroke="${C.ink}" stroke-width="5"`) +
  shower(590, 140) +
  toilet(668, 420);

const person = (x, y) => circle(x, y, 13, C.cream, "") + path(`M${x - 18} ${y + 46}q0 -30 18 -30t18 30Z`, C.cream, "");

/** A thick wall, then the corridor with the door everyone uses. */
const sharedBathroom =
  rect(540, 50, 260, 390, "#b8ada0", "") +
  rect(540, 440, 260, 160, "#8b8178", "") +
  path("M540 440h260") +
  rect(524, 40, 28, 560, "#33241d", "") +
  rect(602, 176, 150, 264, C.wood) +
  circle(622, 318, 8, C.amber) +
  rect(622, 202, 110, 86, C.sage, line, 8) +
  person(655, 222) +
  person(699, 222) +
  path("M566 530h150m-30 -22l30 22l-30 22", "none", `stroke="${C.cream}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"`);

const question = (x, y) =>
  circle(x, y, 56, C.cream, `stroke="${C.ink}" stroke-width="3" stroke-dasharray="10 9"`) +
  path(`M${x - 18} ${y - 14}c0 -30 40 -28 38 -2c-2 18 -20 14 -20 34`, "none", `stroke="${C.clay}" stroke-width="11" stroke-linecap="round"`) +
  circle(x, y + 36, 7, C.clay, "");

const room = (things, bathroom) => rect(0, 0, 800, 600, "#f6f3ec", "") + floor(0, 800) + bathroom + things + beam;

const rooms = {
  "room-single-fan": room(bed(180, 170) + wallFan(430, 180), sharedBathroom),
  "room-twin-fan": room(bed(50, 170) + bed(300, 170) + wallFan(260, 160), sharedBathroom),
  "room-single-fan-private": room(bed(130, 220) + wallFan(440, 180), ownBathroom),
  "room-double-ac": room(bed(110, 340, 2) + aircon(170, 90), ownBathroom),
  "room-twin-ac": room(bed(60, 190) + bed(320, 190) + aircon(175, 90), ownBathroom),
  "room-double": room(bed(110, 340, 2) + question(280, 160), question(668, 260)),
};

// ---- the cafe and dining room -------------------------------------------

/** The round "Hello!" window, the house's own shape. */
const roundWindow = (x, y, r) =>
  circle(x, y, r + 14, C.white) +
  circle(x, y, r, "#24313a") +
  `<text x="${x}" y="${y + r * 0.14}" font-family="Verdana,sans-serif" font-weight="700" font-size="${r * 0.42}" fill="${C.cream}" text-anchor="middle" textLength="${r * 1.45}" lengthAdjust="spacingAndGlyphs">Hello!</text>`;

const chair = (x, y, seat) =>
  path(`M${x} ${y}v170M${x + 70} ${y + 90}v80`, "none", `stroke="${C.ink}" stroke-width="9"`) +
  rect(x - 6, y - 4, 40, 58, seat, line, 8) +
  rect(x - 6, y + 86, 88, 20, seat, line, 6);

const table = (x, y, w) => rect(x + w / 2 - 6, y, 12, 130, C.ink, "") + rect(x, y - 8, w, 24, C.wood, line, 4) + rect(x + w / 2 - 40, y + 124, 80, 12, C.ink, "", 4);

const dining = (wall) =>
  rect(0, 0, 800, 600, wall, "") + rect(0, 460, 800, 140, "#b9b4ac", "") + path("M0 460h800") + beam;

const cafeRooms = {
  "dining-window": dining("#f6f3ec") + roundWindow(400, 270, 180) + plant(110, 440, 1.3) + plant(690, 440, 1.3) + chair(170, 370, C.clay) + table(280, 440, 240),
  "dining-room": dining("#f6f3ec") + roundWindow(400, 150, 110) + chair(90, 340, C.clay) + table(190, 410, 180) + chair(440, 340, C.clay) + table(540, 410, 180) + plant(740, 440, 1.1),
  "cafe-interior": dining("#3a3836") + roundWindow(220, 240, 140) + chair(400, 350, "#111") + table(500, 420, 220),
};

const ball = (x, y, color) => circle(x, y, 15, color) + circle(x - 4, y - 5, 4, C.white, "");
const poolTable =
  rect(0, 0, 1200, 900, "#33281f", "") +
  path("M430 290L300 900H900L770 290Z", C.glow, `opacity=".12"`) +
  rect(596, 0, 8, 190, C.ink, "") +
  path("M430 290C440 160 760 160 770 290Z", C.sage) +
  rect(540, 290, 120, 18, C.glow) +
  path("M230 470H970L1090 700H110Z", C.wood) +
  path("M270 492H930L1024 672H176Z", BLUE) +
  [
    [272, 494],
    [600, 494],
    [928, 494],
    [182, 668],
    [600, 668],
    [1018, 668],
  ]
    .map(([x, y]) => circle(x, y, 20, C.ink, ""))
    .join("") +
  rect(110, 700, 980, 56, "#5e371f") +
  rect(160, 756, 56, 144, "#5e371f") +
  rect(984, 756, 56, 144, "#5e371f") +
  ball(520, 580, C.amber) +
  ball(548, 556, C.red) +
  ball(554, 596, "#274a78") +
  ball(578, 574, C.ink) +
  ball(586, 538, C.clay) +
  ball(590, 610, C.terra) +
  ball(790, 590, C.white) +
  path("M815 600L1150 760", "none", `stroke="#d9b07a" stroke-width="12" stroke-linecap="round"`);

const daySky = (color = "#f3d9ae") => rect(0, 0, 800, 600, color, "") + circle(660, 110, 46, C.amber, "");

const khaosan =
  sky(800, 600) +
  shophouse(-40, 500, 220, 2, "#c9774f", C.sage, [0, 3]) +
  shophouse(180, 500, 200, 3, "#8fa08f", C.red, [1, 2, 5]) +
  shophouse(420, 500, 190, 2, "#d8c7a8", C.terra, [1, 2]) +
  shophouse(610, 500, 230, 3, "#b9a58c", C.sage, [0, 4]) +
  rect(150, 190, 70, 130, C.red) +
  circle(185, 222, 14, C.cream, "") +
  rect(172, 248, 26, 52, C.cream, "", 4) +
  rect(575, 230, 90, 60, C.amber, line, 8) +
  path("M590 260h60M590 274h40") +
  lights(-10, 130, 810, 100, 90, 14) +
  lights(-10, 240, 810, 270, 60, 12) +
  street(800, 500, 100);

const column = (x, y, h) => path(`M${x} ${y}c8 -40 26 -44 30 -${h}c16 40 22 80 12 ${h}z`, "#e8c79a");
const democracy =
  daySky("#cfe0dc") +
  rect(0, 420, 800, 180, "#7b6f66", "") +
  path("M0 420H800") +
  column(190, 420, 230) +
  column(286, 420, 250) +
  path("M525 420c-8 -40 -30 -40 -30 -230c-16 40 -26 90 -12 230z", "#e8c79a") +
  path("M625 420c-8 -40 -30 -40 -30 -215c-16 40 -26 80 -12 215z", "#e8c79a") +
  rect(350, 330, 110, 90, "#e8c79a") +
  rect(372, 292, 66, 40, "#f1ddbb") +
  path("M382 292c0 -20 46 -20 46 0z", C.amber) +
  path("M394 274h22l-4 -22h-14z", C.ink) +
  `<ellipse cx="405" cy="470" rx="290" ry="56" fill="${C.sage}" ${line}/>` +
  times(9, (i) => circle(180 + i * 56, 484, 9, i % 2 ? C.terra : C.amber, "")) +
  plant(72, 396, 1.2) +
  plant(736, 396, 1.2);

const roof = (x, y, w, h) =>
  path(`M${x} ${y}L${x + w / 2} ${y - h}L${x + w} ${y}Z`, C.clay) +
  path(`M${x + 22} ${y - 6}L${x + w / 2} ${y - h + 24}L${x + w - 22} ${y - 6}Z`, C.sage) +
  path(`M${x} ${y}q-22 -6 -24 -30M${x + w} ${y}q22 -6 24 -30M${x + w / 2} ${y - h}q-4 -26 10 -40`, "none", `stroke="${C.amber}" stroke-width="7" stroke-linecap="round"`);
const palace =
  daySky("#bfd8da") +
  roof(90, 330, 300, 150) +
  roof(150, 250, 180, 110) +
  rect(120, 328, 240, 92, C.white) +
  path("M540 420q0 -90 46 -100q-20 -20 -6 -40q-8 -12 6 -22l12 -110l12 110q14 10 6 22q14 20 -6 40q46 10 46 100z", C.amber) +
  roof(400, 360, 110, 90) +
  rect(0, 400, 800, 110, C.white) +
  times(12, (i) => path(`M${i * 70 + 10} 400v-22q14 -24 28 0v22z`, C.white)) +
  rect(350, 430, 90, 80, C.wood) +
  path("M395 430v80") +
  rect(0, 510, 800, 90, "#9b8f83", "") +
  path("M0 510H800");

const steam = (x, y) =>
  path(`M${x} ${y}q-18 -22 0 -44t0 -44`, "none", `stroke="${C.ink}" stroke-width="4" opacity=".45" stroke-linecap="round"`);
const foodCart =
  rect(0, 0, 800, 600, "#f1e3c8", "") +
  rect(0, 490, 800, 110, "#8b7d70", "") +
  path("M0 490H800") +
  rect(186, 150, 12, 220, C.ink, "") +
  rect(602, 150, 12, 220, C.ink, "") +
  path("M140 160C200 60 600 60 660 160Z", C.red) +
  times(9, (i) => circle(169 + i * 58, 162, 29, i % 2 ? C.cream : C.red)) +
  rect(160, 350, 480, 120, C.sage, line, 10) +
  rect(148, 336, 504, 24, C.wood, line, 6) +
  rect(240, 270, 120, 68, "#c7c1b8", line, 10) +
  rect(228, 258, 144, 16, "#a39c92", line, 6) +
  steam(280, 244) +
  steam(324, 244) +
  path("M440 300h140c-6 30 -30 38 -70 38s-64 -8 -70 -38z", C.ink) +
  path("M580 306l44 -16") +
  steam(510, 280) +
  circle(240, 480, 46, C.ink) +
  circle(240, 480, 16, C.cream) +
  circle(560, 480, 46, C.ink) +
  circle(560, 480, 16, C.cream) +
  path("M700 470h60M720 470v30M745 470v30") +
  path("M70 470h60M82 470v30M118 470v30");

mkdirSync("public/images", { recursive: true });
mkdirSync("public/icons", { recursive: true });
const out = {
  hero: svg(1600, 900, heroWide, "xMaxYMax slice"),
  ...Object.fromEntries(Object.entries(rooms).map(([name, body]) => [name, svg(800, 600, body)])),
  ...Object.fromEntries(Object.entries(cafeRooms).map(([name, body]) => [name, svg(800, 600, body)])),
  "pool-table": svg(1200, 900, poolTable),
  "area-khaosan": svg(800, 600, khaosan),
  "area-democracy": svg(800, 600, democracy),
  "area-grand-palace": svg(800, 600, palace),
  "area-food": svg(800, 600, foodCart),
};
for (const [name, body] of Object.entries(out)) writeFileSync(`public/images/${name}.svg`, body);

writeFileSync(
  "public/icons/favicon.svg",
  svg(48, 48, rect(0, 0, 48, 48, C.cream, "", 10) + group(12, 4, 0.23, postbox).replaceAll('stroke-width="3"', 'stroke-width="7"')),
);
console.log(`drew ${Object.keys(out).length} pictures and the favicon`);
