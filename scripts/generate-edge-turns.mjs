#!/usr/bin/env node
// scripts/generate-edge-turns.mjs: THE TWELVE EDGES OF EACH KIND, KEPT AND MEASURED (EDGES 1; the owner's order of 2026-12-25; what turns them
// is src/lib/edgeTurn.js).
//
//   node scripts/generate-edge-turns.mjs            writes src/design/paperRooms.js and src/design/edgeSalts.js from the choices below
//   node scripts/generate-edge-turns.mjs --check    writes nothing, opens no browser; exits 1 when one of the two files is not this script's own,
//                                                   when an image is no longer the one that was measured, or when a deal of any address of the
//                                                   site, at any turn from 1 to 11, at any width of a sheet, falls on a straight stretch, or when
//                                                   two of an address's twelve heads (or feet) lie closer than the set distance
//   node scripts/generate-edge-turns.mjs --measure  opens a browser (Playwright's Chromium, or the one EDGE_BROWSER names), measures every image
//                                                   anew and writes the record scripts/edge-turns.record.json; exits 1 when a chosen edge reads
//                                                   straight
//
// THE MEASURE is the paper lanes' own (e2e/paper-edge-straightness.spec.js): the contour of an edge at 15, 50 and 85 per cent of its strength;
// its longest run, in px, inside a band 4 px wide. A run of 200 px or more reads as a straight line.
//
// WHAT WAS FOUND, and why the rooms are what they are. A page's paper is cut by four strips of 2,048 px, each laid from an offset. Measured at
// every depth a sheet draws them and at every offset: the two side strips read straight nowhere; the head strip in one stretch (699 to 1,146 px)
// and the foot strip in one (395 to 619), at some depths alone. So no address needs a table: each side is dealt inside the room of its strip that
// keeps such a stretch out of the sheet's middle at every width. On a phone and at most desks' depths the head's room is two thirds of the strip;
// the Compendium and the Guide, whose heads are 59 px deep at a desk, have the smaller one.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WASH_NAMES } from '../src/config/pageBackgrounds.js';
import { STRIP_LENGTH } from '../src/design/paperNumber.js';
import { outline, params, svg, fogSvg, SETTINGS } from './generate-wash-outlines.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const ROOMS_FILE = join(ROOT, 'src/design/paperRooms.js');
export const SALTS_FILE = join(ROOT, 'src/design/edgeSalts.js');
export const RECORD_FILE = join(ROOT, 'scripts/edge-turns.record.json');

/** A run this long reads as a straight line; a stretch is kept in the record from NEAR on, so that a deal keeps a little off it. */
export const STRAIGHT = 200;
const NEAR = 190;
/** The bands of a pop-up on paper (src/styles/paperPop.css); the account menu's are thinner, and it keeps its first edge. */
const POP = 80;
export const TURNS = 12;
/** How far apart, px along the strip, the heads (and the feet) of one address stand at the least: two turned ones, and a turned one and the first. */
export const APART = Object.freeze({ turned: 34, first: 16 });

/** THE ROOMS: from and to along the strip, px; a room in two pieces names the second's from and to as well. */
export const ROOMS = Object.freeze({
  HEAD: [868, 2235], HEAD_SHALLOW: [801, 1196], FOOT: [342, 1932],
  // a settlement's sides: where its paper is 33 px or more wider than its card over the 150 rows its dark band can be tall, for the band's own
  // ends reach that far and no dark may lie past the paper (e2e/dossier-sheet-head.spec.js (b))
  BAND_LEFT: [1199, 1522, 1681, 1971], BAND_RIGHT: [450, 1484],
});
/** The addresses whose head is so shallow that it takes the smaller room. */
export const SHALLOW = /^\/(compendium|about\/guide)/;

/** THE SEEDS' MOVES, one a turn, 0 the image as it stands. Each was picked among some thousands for its straightness AND for its difference from
 *  the others already picked (a dark head that never reads straight at the old two waves a tile is one and the same picture every time). */
export const SALTS = Object.freeze({
  // a dark band: [its head's, its foot's and two ends'], at a desk and on a phone; the thirteenth is what a reader gets where the first would come
  // up, for the first keeps a bare notch in its foot (src/lib/edgeTurn.js :: sheetTurn)
  DARK_SALTS: [0, [15905, 377], [6641, 4177], [8785, 3077], [11281, 4914], [6657, 4017], [24641, 209], [65, 3173], [12953, 4849], [16385, 5685], [20353, 3473], [10369, 2725], [23186, 5153]],
  DARK_PHONE_SALTS: [0, [6981, 3537], [22337, 5793], [6933, 4017], [16657, 3156], [10437, 3809], [20737, 5477], [10305, 909], [27361, 961], [18533, 129], [6609, 569], [17841, 2689], [4151, 518]],
  HOME_SALTS: {
    forge: [0, 1, 7, 15, 28, 78, 82, 83, 88, 92, 93, 107],
    voice: [0, 26, 46, 49, 55, 75, 76, 117, 120, 138, 152, 157],
    realm: [0, 3, 17, 20, 21, 23, 28, 29, 31, 51, 57, 63],
    commons: [0, 1, 8, 18, 19, 32, 35, 37, 39, 42, 45, 55],
  },
  FORGING_SALTS: [0, 47, 11, 49, 16, 25, 28, 23, 37, 35, 41, 29],
  // the home page's fog, one number for all its images. Fog is long waves and no paper: its first edge keeps runs of 307 px, and no turn's is
  // as long (e2e/landing-fog.spec.js reads its wander). (Moved along its noise, as the ribbon is, its bands were seven times as wide to paint.)
  FOG_SALTS: [0, 76, 23, 43, 72, 55, 7, 5, 108, 35, 102, 39],
});
/** What parts a turned dark band from the first one (src/lib/edgeSeeds.js, turnBand, says why): its head's waves along the tile, times this
 *  (three a tile at a desk, two on a phone: of one alone the browser stitches no tile, and a step stands at every joint); the px at each side of the tile that turn the foot inward, which go to the band's corners; and how far, px, its two sides are let wander outward. */
export const DARK = Object.freeze({ DARK_WAVES: 1.9, DARK_ENDS: SETTINGS.dossier.darkFoot.ends, DARK_OUT: 16 });
/** What a turned dark band must keep: no bare notch of its foot wider than `bare` px; each side wanders `side` px over the bar's height, and no run
 *  of it is longer than half the bar; and from one column to the next its head moves by `step` px at the most, or two tiles do not meet. Read at
 *  the heights a bar has: 55.6 px as a settlement's page draws it, and taller, for the picture is scaled by its bar and a head's runs with it. */
export const BAND = Object.freeze({ bars: [55.6, 62, 70], bare: 16, side: 6, step: 2 });
/** The fog's images by their names in Home's file (`--fog-<name>`): each scene's edges, the bank and its wisps. */
const FOG_EDGES = Object.entries(SETTINGS['home-fog'].fog.scenes).flatMap(([scene, edges]) => edges.flatMap((e) => [`${scene}-${e}`, `${scene}-${e}-wisp`]));
const FOG_STRAIGHT = 307;
/** The ribbon's head moves by this many px a turn (src/lib/edgeTurn.js :: RIBBON_STEP): the last turn in a window of 3,840 px ends before the
 *  first straight stretch of its noise. */
export const RIBBON_STEP = 390;

const list = (v) => JSON.stringify(v).replace(/,/g, ', ');
export const roomsFile = () => `// GENERATED by scripts/generate-edge-turns.mjs, never typed (\`--check\`; tests/build/edgeTurns.test.js): the rooms of the four strips in which a
// turned edge is dealt, px along each strip, measured; src/design/paperNumber.js reads them.
export const SHALLOW = ${SHALLOW};
${Object.entries(ROOMS).map(([k, v]) => `export const ${k} = ${list(v)};`).join('\n')}
`;
export const saltsFile = () => `// GENERATED by scripts/generate-edge-turns.mjs, never typed (\`--check\`; tests/build/edgeTurns.test.js): what turns the images that carry a seed,
// one number a turn, measured; src/lib/edgeSeeds.js lays them. A dark band's are [its head's, its foot's and ends'].
${Object.entries(SALTS).map(([k, v]) => (Array.isArray(v) ? `export const ${k} = ${list(v)};` : `export const ${k} = {\n${Object.entries(v).map(([n, s]) => `  ${n}: ${list(s)},`).join('\n')}\n};`)).join('\n')}
export const FOG_EDGES = ${list(FOG_EDGES)};
${Object.entries(DARK).map(([k, v]) => `export const ${k} = ${v};`).join('\n')}
`;

// ── WHAT IS MEASURED ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);
const homeCss = () => outline('home').css;
const prop = (css, name) => decodeURIComponent(new RegExp(`--${name}: url\\("data:image/svg\\+xml,([^"]*)"\\)`).exec(css)[1]);
/** Every image that turns, by the text the browser draws: what the record was measured on. */
export function images() {
  const out = {};
  for (const side of SETTINGS['paper-strips'].strips) out[`strip:${side}`] = prop(homeCss(), `paper-strip-${side}`);
  out.ribbon = svg(params('strip'));
  const dossier = outline('dossier').css, at = dossier.indexOf('@media');
  out['dark:desk'] = prop(dossier.slice(0, at), 'wash-dark'); out['dark:phone'] = prop(dossier.slice(at), 'wash-dark');
  for (const s of SETTINGS['home-paper'].sheets) out[`home:${s}`] = prop(homeCss(), `paper-${s}`);
  const forging = outline('forging').css, cut = forging.indexOf('@media');
  out['forging:desk'] = prop(forging.slice(0, cut), 'wash-mask'); out['forging:phone'] = prop(forging.slice(cut), 'wash-mask');
  const { fog } = SETTINGS['home-fog'];
  for (const [scene, edges] of Object.entries(fog.scenes)) for (const e of edges) out[`fog:${scene}:${e}`] = fogSvg(`home:fog:${scene}:${e}:bank`, e === 'foot' ? fog.foot : fog.bank, e === 'head');
  return out;
}
/** Every depth a sheet draws the head and the foot strips at: each outline's own, at a desk and on a phone, and the Forge's deeper head. */
export function depths() {
  const t = new Set(), b = new Set();
  for (const name of WASH_NAMES) {
    if (name === 'dossier' || name === 'forging') continue;
    const { params: p, phone } = outline(name);
    t.add(p.dt).add(phone.dt).add(p.dt + 40); b.add(p.db).add(phone.db);
  }
  const d = outline('dossier'); b.add(d.params.db).add(d.phone.db);
  t.add(POP); b.add(POP);
  return { t: [...t].sort((x, y) => x - y), b: [...b].sort((x, y) => x - y) };
}

/** A sheet's middle along its head or foot, in the strip's px from the page's offset: [from, to] for each width of a sheet, at a desk (its side
 *  bands up to 160 px wider than the outline's) and on a phone (its sides past the window's edges). */
function middles(bands) {
  const out = [];
  for (let w = 320; w <= 600; w += 20) out.push({ phone: true, from: bands.dl, to: bands.dl + w });
  for (let vw = 601; vw <= 3840; vw += 29) {
    const frame = Math.min(1480, Math.max(1040, 0.64 * vw)), w = Math.min(frame, vw - 48);
    const more = Math.min(160, Math.max(0, (vw - frame) / 2 - bands.dl - 24));
    out.push({ phone: false, from: bands.dl + more, to: bands.dl + more + w });
  }
  return out;
}
/** How much of a stretch lies in the sheet's middle, the strip repeating every 2,048 px. */
function within([from, length], start, end) {
  let most = 0;
  for (let k = 0; k <= 3; k++) { const a = from + k * STRIP_LENGTH; most = Math.max(most, Math.min(a + length, end) - Math.max(a, start)); }
  return most;
}
/** Every deal of an address that falls on a straight stretch, as sentences. */
export function straightDeals(address, wash, paperOffsets, record) {
  const out = [], { params: p, phone } = outline(wash);
  for (let turn = 1; turn < TURNS; turn++) {
    const o = paperOffsets(address, turn);
    for (const m of middles(p)) {
      for (const [side, depth] of [['t', m.phone ? phone.dt : p.dt + (wash === 'create' ? 40 : 0)], ['b', m.phone ? phone.db : p.db]]) {
        for (const stretch of record.strips[side][depth] || []) {
          const px = within(stretch, o[side] + m.from, o[side] + m.to);
          if (px >= STRAIGHT) out.push(`${address} turn ${turn} ${side} at ${Math.round(m.to - m.from)} px: ${px} px straight`);
        }
      }
    }
  }
  return out;
}

/** Every two turns of an address whose heads, or whose feet, lie closer than APART, as sentences. */
export function closeDeals(address, paperOffsets) {
  const out = [], all = Array.from({ length: TURNS }, (_, turn) => paperOffsets(address, turn));
  for (const [side, name] of [['t', 'heads'], ['b', 'feet']]) for (let a = 0; a < TURNS; a++) for (let b = a + 1; b < TURNS; b++) {
    const d = Math.abs(all[a][side] - all[b][side]) % STRIP_LENGTH, px = Math.min(d, STRIP_LENGTH - d);
    if (px < (a ? APART.turned : APART.first)) out.push(`${address}: the ${name} of turns ${a} and ${b} lie ${px} px apart`);
  }
  return out;
}

/** The addresses of the site that stand on a paper of the pages' kind, each with its outline's name. */
export async function addresses() {
  const { ROUTES } = await import('../src/lib/routes.js');
  const { resolveViewBackground } = await import('../src/config/pageBackgrounds.js');
  const out = [];
  for (const { view, path } of ROUTES) {
    if (typeof path !== 'string' || path.includes(':')) continue;
    const g = resolveViewBackground({ view, params: {}, search: '' });
    if (g.ground === 'wash') out.push([path, g.washName]);
  }
  // the Compendium's sections and entries, and the Gallery's hubs: the pages the site map lists
  const map = readFileSync(join(ROOT, 'public/sitemap.xml'), 'utf8');
  for (const [, path] of map.matchAll(/<loc>https?:\/\/[^/<]+(\/[^<]*)<\/loc>/g)) {
    const wash = path.startsWith('/compendium/') ? 'compendium' : path.startsWith('/gallery/') ? 'gallery' : null;
    if (wash) out.push([path, wash]);
  }
  return [...new Map(out)];
}

/** Every fault of the kept record, as sentences; [] when none. */
export async function drift() {
  const out = [];
  if (!existsSync(ROOMS_FILE) || readFileSync(ROOMS_FILE, 'utf8') !== roomsFile()) out.push("not the generator's own: src/design/paperRooms.js");
  if (!existsSync(SALTS_FILE) || readFileSync(SALTS_FILE, 'utf8') !== saltsFile()) out.push("not the generator's own: src/design/edgeSalts.js");
  if (!existsSync(RECORD_FILE)) return [...out, 'missing: scripts/edge-turns.record.json (run --measure)'];
  const record = JSON.parse(readFileSync(RECORD_FILE, 'utf8'));
  for (const [name, text] of Object.entries(images())) if (record.images[name] !== sha(text)) out.push(`the image ${name} is not the one that was measured (run --measure)`);
  if (JSON.stringify(record.chosen) !== JSON.stringify({ SALTS, DARK, RIBBON_STEP })) out.push('the seeds chosen are not the ones that were measured (run --measure)');
  const d = depths();
  for (const side of ['t', 'b']) for (const depth of d[side]) if (!record.strips[side][depth]) out.push(`the strip ${side} was not measured at ${depth} px (run --measure)`);
  const { paperOffsets } = await import('../src/design/paperNumber.js');
  for (const [address, wash] of await addresses()) out.push(...straightDeals(address, wash, paperOffsets, record), ...closeDeals(address, paperOffsets));
  for (const [name, figures] of Object.entries(record.runs)) {
    const most = name.startsWith('fog:') ? FOG_STRAIGHT : STRAIGHT;
    // (turn 0 is the edge as it was, and is only read)
    if (name.endsWith(':wander')) { figures.forEach((px, turn) => { if (turn && px < BAND.side) out.push(`${name} turn ${turn}: a side wanders ${px} px`); }); continue; }
    const over = name.endsWith(':bare') ? BAND.bare + 1 : name.endsWith(':step') ? BAND.step + 1 : name.endsWith(':side') ? 51 : most;
    figures.forEach((run, turn) => { if (turn && run >= over) out.push(`${name} turn ${turn}: ${run} px straight`); });
  }
  return out;
}

async function measure() {
  const { chromium } = await import('@playwright/test');
  const { default: sharp } = await import('sharp');
  const { turnSeeds, turnBand } = await import('../src/lib/edgeSeeds.js');
  const browser = await chromium.launch(process.env.EDGE_BROWSER ? { executablePath: process.env.EDGE_BROWSER } : {});
  /** Paints `css` on a box w by h, black on white, on a page of the browser, and gives its strength at a pixel. */
  const painter = (page) => async (css, w, h) => {
    await page.setViewportSize({ width: w, height: h });
    await page.setContent(`<body style="margin:0;background:#fff"><div id="s" style="width:${w}px;height:${h}px;background:#000"></div>`);
    await page.evaluate((c) => { document.getElementById('s').style.cssText += c; }, css);
    await page.waitForTimeout(60);
    const { data, info } = await sharp(await page.screenshot()).keepMetadata().raw().toBuffer({ resolveWithObject: true });
    return (x, y) => 1 - data[(y * info.width + x) * info.channels] / 255;
  };
  const url = (text) => `url("data:image/svg+xml,${encodeURIComponent(text)}")`;
  const LEVELS = [0.15, 0.5, 0.85];
  /** Stretches of a contour inside 4 px, from `min` px on: [from, length]; `round`: the contour goes round. */
  const stretches = (c, min, round) => {
    const out = [], n = c.length; let last = -1;
    for (let i = 0; i < n; i++) {
      let lo = c[i], hi = c[i], j = i;
      while (j + 1 < (round ? i + n : n)) { const v = c[(j + 1) % n]; if (Math.max(hi, v) - Math.min(lo, v) > 4) break; lo = Math.min(lo, v); hi = Math.max(hi, v); j++; }
      if (j + 1 > last && j - i + 1 >= min) out.push([i, j - i + 1]);
      last = Math.max(last, j + 1);
    }
    return out;
  };
  const longest = (c) => Math.max(0, ...stretches(c, 1, false).map(([, n]) => n));
  /** The contour at a level: along `n` px, how deep from the outer edge the strength is first reached. */
  const contour = (n, depth, level, strength) => Array.from({ length: n }, (_, i) => { for (let d = 0; d < depth; d++) if (strength(i, d) >= level) return d; return depth; });

  const all = images(), d = depths(), L = STRIP_LENGTH;
  const record = { images: Object.fromEntries(Object.entries(all).map(([k, v]) => [k, sha(v)])), chosen: { SALTS, DARK, RIBBON_STEP }, strips: { l: {}, r: {}, t: {}, b: {} }, runs: {} };
  /** The pieces of the measure, four at a time, each on a page of its own. @type {((paint: any, page: any) => Promise<void>)[]} */
  const jobs = [];
  // the strips carry the paper's MISSING strength: the paper is what is left
  for (const side of ['l', 'r', 't', 'b']) jobs.push(async (paint) => {
    const across = side === 'l' || side === 'r';
    for (const depth of across ? [POP, 88, 92, 96, 100, 104, 120, 140, 160, 180, 200, 220, 240, 262] : d[side]) {
      const s = await paint(`;mask:linear-gradient(#000,#000), ${url(all[`strip:${side}`])} 0 0 / 100% 100%;mask-composite:subtract`, across ? depth : L, across ? L : depth);
      const at = { l: (i, k) => s(k, i), r: (i, k) => s(depth - 1 - k, i), t: (i, k) => s(i, k), b: (i, k) => s(i, depth - 1 - k) }[side];
      record.strips[side][depth] = LEVELS.flatMap((v) => stretches(contour(L, depth, v, at), NEAR, true));
    }
  });
  const ribbon = params('strip').dt + 1;
  record.runs.ribbon = [];
  jobs.push(async (paint) => {
    const wide = 11 * RIBBON_STEP + 3840, s = await paint(`;mask:${url(all.ribbon)} 0 0 / 100% 100%`, wide, ribbon);
    const c = LEVELS.map((v) => contour(wide, ribbon, v, s));
    record.runs.ribbon = Array.from({ length: TURNS }, (_, t) => Math.max(...c.map((k) => longest(k.slice(t * RIBBON_STEP, t * RIBBON_STEP + 3840)))));
  });
  // the home page's sheets, at the sizes their words give them at 1,440, 1,920, 2,560 and 820 px, each thinned at its foot over its scene's tail as
  // the page thins it (src/styles/siteLate.css, THE SHEET'S PAPER IN THE TAIL); the corners' 12 per cent left out
  const TAIL = 84;
  const SIZES = { forge: [[992, 792], [1229, 793], [1480, 795], [772, 915]], voice: [[992, 451], [1229, 443], [1480, 458], [772, 541]], realm: [[992, 1187], [1229, 1224], [1480, 1245], [772, 1289]], commons: [[992, 697], [1229, 711], [1480, 728], [772, 1379]] };
  const turned = (text, salt) => (salt ? decodeURIComponent(turnSeeds(encodeURIComponent(text), salt)) : text);
  const sides = (s, w, h, [x0, x1, y0, y1]) => Math.max(...LEVELS.flatMap((v) => [
    longest(contour(x1 - x0, h >> 1, v, (i, k) => s(x0 + i, k))), longest(contour(x1 - x0, h >> 1, v, (i, k) => s(x0 + i, h - 1 - k))),
    longest(contour(y1 - y0, w >> 1, v, (i, k) => s(k, y0 + i))), longest(contour(y1 - y0, w >> 1, v, (i, k) => s(w - 1 - k, y0 + i)))]));
  const hp = outline('home').params;
  for (const [scene, salts] of Object.entries(SALTS.HOME_SALTS)) {
    record.runs[`home:${scene}`] = [];
    jobs.push(async (paint) => { for (const salt of salts) {
      let most = 0;
      for (const [w0, h0] of SIZES[scene]) {
        const w = w0 + hp.dl + hp.dr, h = h0 + hp.dt + hp.db, s = await paint(`;mask:${url(turned(all[`home:${scene}`], salt))} 0 0 / 100% 100%, linear-gradient(#000 calc(100% - ${hp.db}px), transparent calc(100% - ${hp.db - TAIL}px));mask-composite:intersect`, w, h);
        most = Math.max(most, sides(s, w, h, [Math.round(w * 0.12), Math.round(w * 0.88), Math.round(h * 0.12), Math.round(h * 0.88)]));
      }
      record.runs[`home:${scene}`].push(most);
    } });
  }
  const forging = outline('forging');
  for (const [kind, p, w0] of [['desk', forging.params, 420], ['phone', forging.phone, 322]]) {
    record.runs[`forging:${kind}`] = [];
    jobs.push(async (paint) => { for (const salt of SALTS.FORGING_SALTS) {
      const w = w0 + p.dl + p.dr, h = 380 + p.dt + p.db, s = await paint(`;mask:${url(turned(all[`forging:${kind}`], salt))} 0 0 / 100% 100%`, w, h);
      record.runs[`forging:${kind}`].push(sides(s, w, h, [p.dl, w - p.dr, p.dt, h - p.db]));
    } });
  }
  for (const name of Object.keys(all).filter((k) => k.startsWith('fog:'))) {
    const foot = name.endsWith(':foot'), runs = record.runs[name] = [];
    jobs.push(async (paint) => { for (const salt of SALTS.FOG_SALTS) {
      let most = 0;
      for (const [vh, vw] of [[900, 1440], [1080, 1920]]) {
        const h = Math.round(vh * 0.15) + (name.includes('closer') ? 56 : 0) + (foot ? 60 : 0), s = await paint(`;mask:${url(turned(all[name], salt))} 0 0 / 100% 100%`, vw, h);
        most = Math.max(most, ...LEVELS.map((v) => longest(contour(vw, h, v, foot ? (i, k) => s(i, h - 1 - k) : s))));
      }
      runs.push(most);
    } });
  }
  // a dark band, drawn as its bar draws it (src/styles/siteWash.css, section 6): the bar at its three heights, the card as wide as at 1,440 and 1,920 px and on
  // two phones, those in a window with room beside the card, for a phone's glass cuts its sides and the edge itself is measured. Its head and foot,
  // 8 px of each corner left out; the head's largest step from one column to the next; the widest stretch of its foot that stands bare 5 px or more above the bar's own foot; and its two sides over
  // the bar's height: the shorter wander of the two, and the longer run in hundredths of the bar
  const css = outline('dossier').css;
  for (const [kind, salts, cards] of [['desk', SALTS.DARK_SALTS, [[1440, 992], [1920, 1230]]], ['phone', SALTS.DARK_PHONE_SALTS, [[500, 366], [500, 378]]]]) {
    const out = Object.fromEntries(['head', 'step', 'foot', 'bare', 'side', 'wander'].map((k) => [k, record.runs[`dark:${kind}:${k}`] = []]));
    jobs.push(async (_paint, page) => { for (const salt of salts) {
      let head = 0, step = 0, foot = 0, bare = 0, side = 0, wander = Infinity;
      for (const bar of BAND.bars) for (const [vw, card] of cards) {
        const T = 60, B = Math.round(T + bar), L = (vw - card) / 2, own = salt ? '-in' : '';
        await page.setViewportSize({ width: vw, height: 200 });
        await page.setContent(`<style>${css} body { margin: 0; background: #fff; } #b { position: absolute; left: ${L}px; top: ${T}px; width: ${card}px; height: ${bar}px; }
          #b::before { content: ''; position: absolute; inset: 0 0 calc(0px - var(--wash-dark-below)); border: 0 solid transparent; border-image: var(--dark-turned) var(--wash-dark-slice${own}) / var(--wash-dark-band${own}) / var(--wash-dark-reach) round; }</style>
          <div class="page-wash" data-wash="dossier"><div id="b"></div></div>`);
        const text = await page.evaluate(() => getComputedStyle(document.getElementById('b')).getPropertyValue('--wash-dark').trim());
        await page.evaluate((t) => document.getElementById('b').style.setProperty('--dark-turned', t), salt ? turnBand(text, salt) : text);
        await page.waitForTimeout(60);
        const { data, info } = await sharp(await page.screenshot()).keepMetadata().raw().toBuffer({ resolveWithObject: true });
        const full = 255 - data[(90 * info.width + (vw >> 1)) * info.channels], s = (x, y) => (255 - data[(y * info.width + x) * info.channels]) / full;
        const x0 = L + 8, n = card - 16;
        for (const v of LEVELS) { head = Math.max(head, longest(contour(n, 60, v, (i, k) => s(x0 + i, 8 + k)))); foot = Math.max(foot, longest(contour(n, 40, v, (i, k) => s(x0 + i, B + 28 - k)))); }
        contour(n, 60, 0.5, (i, k) => s(x0 + i, 8 + k)).forEach((v, i, c) => { if (i) step = Math.max(step, Math.abs(v - c[i - 1])); });
        // (12 px above the bar's foot all is dark between the two sides)
        for (let x = 0, wide = 0; x < vw; x++) { let y = B - 12; while (y < B - 4 && s(x, y) >= 0.5) y++; wide = s(x, B - 16) >= 0.5 && y < B - 4 ? wide + 1 : 0; bare = Math.max(bare, wide); }
        for (const from of [(i, k) => s(k, T + 4 + i), (i, k) => s(vw - 1 - k, T + 4 + i)]) {
          const c = contour(B - T - 13, L + 60, 0.5, from);
          side = Math.max(side, Math.ceil(100 * longest(c) / (B - T))); wander = Math.min(wander, Math.max(...c) - Math.min(...c));
        }
      }
      for (const [k, v] of Object.entries({ head, step, foot, bare, side, wander })) out[k].push(v);
    } });
  }
  await Promise.all([1, 2, 3, 4].map(async () => {
    const page = await browser.newPage({ viewport: { width: 2048, height: 400 }, deviceScaleFactor: 1 });
    for (let job = jobs.shift(); job; job = jobs.shift()) await job(painter(page), page);
  }));
  await browser.close();
  writeFileSync(RECORD_FILE, `${JSON.stringify(record).replace(/("(?:images|chosen|strips|runs|[a-z]+:[a-z:]+|ribbon|[lrtb])":)/g, '\n$1')}\n`);
  return record;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (!process.argv.includes('--check')) { writeFileSync(ROOMS_FILE, roomsFile()); writeFileSync(SALTS_FILE, saltsFile()); console.log('wrote src/design/paperRooms.js and src/design/edgeSalts.js'); }
  if (process.argv.includes('--measure')) {
    const { runs } = await measure();
    for (const [name, figures] of Object.entries(runs)) console.log(`${name}: ${figures.join(' ')}`);
    console.log('wrote scripts/edge-turns.record.json');
  }
  if (process.argv.includes('--check') || process.argv.includes('--measure')) {
    const faults = await drift();
    if (faults.length) { console.error(`[edge turns] ${faults.length} fault(s):\n  ${faults.slice(0, 40).join('\n  ')}`); process.exit(1); }
    console.log(`[edge turns] OK: ${TURNS} edges of each kind, ${(await addresses()).length} addresses measured at every turn and width`);
  }
}
