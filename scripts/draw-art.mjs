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
  blue: "#7d9aa0",
};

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
  path(`M${x} ${y + h}V${y}h40v10`, "none", `stroke="${C.ink}" stroke-width="7" fill="none"`) +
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

const heroTall =
  sky(780, 1520) +
  lights(-20, 860, 800, 800, 80, 11) +
  shophouse(-70, 1380, 240, 2, "#b9a58c", C.sage, [1, 2]) +
  shophouse(170, 1380, 200, 1, "#d8c7a8", C.red, [0]) +
  shophouse(370, 1380, 220, 3, "#8fa08f", C.terra, [1, 4]) +
  shophouse(590, 1380, 250, 2, "#c9774f", C.sage, [0, 3]) +
  street(780, 1380, 140) +
  streetSign(46, 1178) +
  lamp(664, 1090, 296) +
  plant(250, 1352, 1.5) +
  plant(640, 1356, 1.3) +
  group(328, 1062, 1.82, postbox);

/** A guest room: wall, floor, window; `things` are placed on top. */
function room(wall, things) {
  return (
    rect(0, 0, 800, 600, wall, "") +
    rect(0, 440, 800, 160, "#b98a5e", "") +
    times(5, (i) => path(`M0 ${462 + i * 30}H800`, "none", `stroke="${C.wood}" stroke-width="2" opacity=".6"`)) +
    path("M0 440H800") +
    rect(70, 80, 190, 180, C.glow) +
    rect(84, 94, 162, 152, "#bcd0cc") +
    path("M165 94v152M84 170h162") +
    rect(54, 260, 222, 16, C.wood) +
    path("M70 80C110 130 100 210 56 262V80z", C.terra) +
    path("M260 80C220 130 230 210 274 262V80z", C.terra) +
    things
  );
}

const bed = (x, y, w, cover) =>
  rect(x, y - 96, w, 100, C.wood, line, 14) +
  rect(x + 16, y - 54, w - 32, 42, C.white, line, 14) +
  rect(x - 6, y - 16, w + 12, 74, C.white, line, 10) +
  rect(x - 6, y + 14, w + 12, 76, cover, line, 8) +
  path(`M${x - 6} ${y + 34}h${w + 12}`, "none", `stroke="${C.cream}" stroke-width="6"`) +
  rect(x + 4, y + 90, 16, 28, C.ink, "") +
  rect(x + w - 20, y + 90, 16, 28, C.ink, "");

const standFan = (x, y) =>
  group(
    x,
    y,
    1,
    rect(-6, 0, 12, 150, C.ink, "") +
      path("M-46 162C-30 142 30 142 46 162Z", C.sage) +
      circle(0, -40, 62, C.cream) +
      times(3, (i) => `<path transform="rotate(${i * 120} 0 -40)" d="M0 -40C-34 -66 -22 -98 4 -92C22 -82 16 -54 0 -40Z" fill="${C.sage}" ${line}/>`) +
      circle(0, -40, 12, C.amber) +
      circle(0, -40, 62, "none"),
  );

const ceilingFan = (x) =>
  rect(x - 5, 0, 10, 60, C.ink, "") +
  path(`M${x} 74c-60 -26 -140 -16 -150 6c40 20 110 10 150 -6Z`, C.wood) +
  path(`M${x} 74c60 -26 140 -16 150 6c-40 20 -110 10 -150 -6Z`, C.wood) +
  circle(x, 72, 22, C.amber);

const aircon = (x, y) =>
  rect(x, y, 210, 66, C.white, line, 14) +
  path(`M${x + 18} ${y + 46}h174`) +
  circle(x + 180, y + 20, 5, C.sage, "") +
  times(3, (i) =>
    path(`M${x + 40 + i * 62} ${y + 82}q14 16 0 32t0 32`, "none", `stroke="${C.blue}" stroke-width="5" fill="none" stroke-linecap="round"`),
  );

const bathDoor =
  rect(620, 130, 130, 312, C.wood) +
  rect(636, 146, 98, 130, C.white) +
  // shower
  path("M660 250v-78q22 -22 44 0") +
  path("M690 176h32l-6 14h-20z", C.blue) +
  times(3, (i) => path(`M${694 + i * 10} 200v26`, "none", `stroke="${C.blue}" stroke-width="4" stroke-linecap="round"`)) +
  circle(638, 310, 8, C.amber);

const sideTable = (x) =>
  rect(x, 420, 76, 80, C.wood, line, 6) +
  path(`M${x + 38} 420v-36`) +
  path(`M${x + 12} 384h52l-10 -40h-32z`, C.amber);

const rooms = {
  "room-single-fan": room(C.paper, bed(330, 400, 230, C.sage) + standFan(680, 330) + rect(330, 130, 120, 90, C.cream) + path("M344 204l30-36 22 24 18-16 22 28z", C.terra)),
  "room-twin-fan": room("#e9dcc6", bed(110, 400, 230, C.terra) + bed(470, 400, 230, C.sage) + ceilingFan(480) + sideTable(368)),
  "room-single-fan-private": room("#eadfce", bed(150, 400, 260, C.terra) + standFan(510, 330) + bathDoor),
  "room-double-ac": room("#dfe3d8", aircon(430, 90) + bed(240, 400, 360, C.sage) + sideTable(660)),
  "room-twin-ac": room("#e4e1d3", aircon(360, 80) + bed(100, 400, 250, C.sage) + bed(470, 400, 250, C.terra) + sideTable(372)),
  "room-double": room(C.paper, bed(250, 400, 440, C.clay) + rect(380, 110, 180, 110, C.cream) + circle(430, 150, 18, C.amber) + path("M396 204l54-44 30 24 24-20 40 40z", C.sage)),
};

const ball = (x, y, color) => circle(x, y, 15, color) + circle(x - 4, y - 5, 4, C.white, "");
const poolTable =
  rect(0, 0, 1200, 900, "#33281f", "") +
  path("M430 290L300 900H900L770 290Z", C.glow, `opacity=".12"`) +
  rect(596, 0, 8, 190, C.ink, "") +
  path("M430 290C440 160 760 160 770 290Z", C.sage) +
  rect(540, 290, 120, 18, C.glow) +
  path("M230 470H970L1090 700H110Z", C.wood) +
  path("M270 492H930L1024 672H176Z", "#3f7356") +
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
  path("M815 600L1150 760", "none", `stroke="#d9b07a" stroke-width="12" stroke-linecap="round" fill="none"`);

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
  path(`M${x} ${y}q-22 -6 -24 -30M${x + w} ${y}q22 -6 24 -30M${x + w / 2} ${y - h}q-4 -26 10 -40`, "none", `stroke="${C.amber}" stroke-width="7" fill="none" stroke-linecap="round"`);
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
  path(`M${x} ${y}q-18 -22 0 -44t0 -44`, "none", `stroke="${C.ink}" stroke-width="4" opacity=".45" fill="none" stroke-linecap="round"`);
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
  "hero-tall": svg(780, 1520, heroTall, "xMidYMax slice"),
  ...Object.fromEntries(Object.entries(rooms).map(([name, body]) => [name, svg(800, 600, body)])),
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
