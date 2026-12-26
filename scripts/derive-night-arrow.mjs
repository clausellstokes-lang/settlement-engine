#!/usr/bin/env node
/**
 * scripts/derive-night-arrow.mjs: THE ARROW BY NIGHT, WORKED OUT FROM THE ARROW BY DAY
 * (the owner, 2026-12-26: "In dark mode could you make the wood of the arrow ebony and the lettering
 * gold? ... And the twine a blue?").
 *
 * NOTHING IS PAINTED ANEW, and no picture model is asked. Every pixel of the two night files comes from
 * the same pixel of the day's painting (public/brand/arrow/), so the knots, the turns of the twine, the
 * chased rims of the plates and the shape of every letter are the painting's own:
 *   the wood      its light, row by row over the round of the shaft, and its grain, on a ramp of ebony;
 *   the letters   what is ink by day is gilt by night, lit from above, on the wood and on the name's plate;
 *   the twine     its light on a ramp of woad, the blue of the time's dyers;
 *   the plates    their rims, scrolls and rivets stay brass, a little dimmer; their fields are blackened,
 *                 since gold letters do not read on brass and "Sign in" stands in a dark slip there anyway.
 * The seal, the feather and the arrowhead are the day's, and so is every pixel's alpha: the header's
 * geometry (src/components/nav/arrowGeometry.js) holds for both, and the filler's tones too (SLOT_TONE).
 *
 * WHERE THINGS STAND is arrowGeometry's word (the bindings, the runs of plain wood and the words between
 * them); the outlines of the two plates and of their fields are read off the day's strip, enlarged.
 *
 * Usage:  node scripts/derive-night-arrow.mjs [--out <dir>]
 *   writes arrow-strip-night.webp and arrow-filler-night.webp beside the day's files, or under <dir>.
 *
 * @enforced-by tests/build/nightArrow.test.js
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { BINDINGS, SLOT_TONE, WOOD_RUNS } from '../src/components/nav/arrowGeometry.js';
import { buildXmpPacket, injectWebpXmp } from './inject-ai-provenance.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** The two pictures: the day's file and the night's. */
export const PAIRS = Object.freeze({
  strip: { day: 'public/brand/arrow/arrow-strip.webp', night: 'public/brand/arrow/arrow-strip-night.webp' },
  filler: { day: 'public/brand/arrow/arrow-filler.webp', night: 'public/brand/arrow/arrow-filler-night.webp' },
});

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => a.map((v, k) => mix(v, b[k], t));
const smooth = (lo, hi, v) => { const t = clamp((v - lo) / (hi - lo)); return t * t * (3 - 2 * t); };
const lum = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** A colour on a ramp of [where, [r, g, b]] stops, for a light of 0 to 1. */
const ramp = (stops) => (v) => {
  const t = clamp(v);
  let i = 0;
  while (i < stops.length - 2 && t > stops[i + 1][0]) i += 1;
  const [[a, from], [b, to]] = [stops[i], stops[i + 1]];
  return blend(from, to, clamp((t - a) / (b - a)));
};
const EBONY = ramp([[0, [8, 6, 5]], [0.22, [21, 16, 14]], [0.45, [38, 29, 25]], [0.7, [72, 56, 47]], [1, [138, 115, 98]]]);
const WOAD = ramp([[0, [5, 8, 14]], [0.2, [15, 26, 43]], [0.45, [35, 58, 88]], [0.7, [73, 103, 139]], [1, [158, 182, 204]]]);
const GILT = ramp([[0, [138, 92, 30]], [0.35, [194, 142, 58]], [0.7, [228, 183, 96]], [1, [250, 222, 154]]]);
const BLACKENED = ramp([[0, [10, 7, 4]], [0.5, [30, 22, 13]], [0.8, [48, 37, 22]], [1, [74, 58, 35]]]);
const DIMMED = [0.93, 0.9, 0.84];

/* THE TWO PLATES, read off the day's strip enlarged eleven times: the outer edge of the bright rim, and the field inside the rim's inner line. */
const NAME_PLATE = {
  from: 124, to: 510,
  rim: [[127.5, 32.5], [134, 28.5], [140, 25], [144, 21], [149, 19], [151, 15.5], [152.5, 12], [156, 10], [161, 9.5], [164, 8], [165.5, 5], [169, 4], [230, 3.5],
    [262, 3], [280, 2.5], [283, 0], [338, 0], [341, 2], [400, 2], [472, 2.5], [473, 6.5], [477, 7], [481, 8.5], [485, 9.5], [488, 13], [489, 17.5], [492, 19.5],
    [497, 24.5], [501, 28], [506, 30.5], [504, 33], [498, 36], [494, 40], [490, 43.5], [488, 49], [485, 53], [477, 54], [474, 55.5], [473, 60], [470, 60.5],
    [400, 58.5], [345, 60], [330, 63], [275, 62], [262, 60], [230, 61], [172, 62], [167, 62.5], [165, 57], [160, 56.5], [154, 55], [151, 51.5], [150, 47.5],
    [145, 45], [139, 41], [134, 36.5], [128.5, 34]],
  field: [[172.5, 9.5], [230, 8.5], [340, 7.5], [400, 7], [467, 7], [467, 10], [468, 15], [470.5, 17.5], [479, 18.5], [480, 22], [483, 26.5], [487, 28.5],
    [487, 31.5], [482, 33], [480, 38], [480, 43], [476, 44.5], [470, 46], [467.5, 50], [467.5, 55], [400, 55], [345, 53.5], [300, 54], [250, 55], [230, 56.5],
    [172.5, 57.5], [171.5, 50], [168, 46.5], [160, 46.5], [157.5, 42], [156, 37], [153, 33.5], [152, 31.5], [156, 28], [158.5, 23], [160, 20.5], [167, 20.5],
    [171, 17], [172, 13]],
  rivets: [[169, 32.5, 6.4], [468, 30.5, 6]],
};
const BLANK_PLATE = {
  from: 1624, to: 1880,
  rim: [[1628, 31], [1634, 28], [1640, 25], [1643, 20.5], [1648, 19], [1650, 16], [1651.5, 12], [1655, 8.5], [1660, 7.5], [1664.5, 7.5], [1665, 3], [1668, 2],
    [1700, 2], [1740, 1.5], [1838, 2], [1839, 6], [1841.5, 8.5], [1845, 7.5], [1849, 8], [1852, 10.5], [1854.5, 15], [1857, 17.5], [1860, 19], [1864, 23.5],
    [1870, 27], [1876.5, 30], [1876, 33.5], [1871, 37], [1864, 41], [1860, 43.5], [1857, 46], [1855.5, 50.5], [1852, 54], [1845, 55], [1840.5, 55.5],
    [1839, 59.5], [1834, 60], [1800, 59.5], [1790, 60.5], [1760, 61.5], [1740, 61.5], [1715, 61], [1705, 60], [1690, 60], [1667, 60.5], [1664, 60], [1664, 55],
    [1658, 54.5], [1652, 52.5], [1650, 47], [1647, 44.5], [1641, 41], [1636, 36.5], [1630, 33]],
  field: [[1672, 8.5], [1700, 9], [1720, 11], [1750, 11], [1790, 11], [1800, 9.5], [1833, 8], [1834, 14], [1836, 17], [1840, 18.5], [1846, 19.5], [1848, 24],
    [1850, 29], [1850.5, 31], [1849, 36], [1848, 43], [1845, 44.5], [1839, 45], [1835.5, 48], [1834, 54.5], [1800, 53.5], [1770, 51.5], [1730, 52], [1700, 54],
    [1672, 55], [1671.5, 49], [1668, 45], [1662, 43.5], [1659, 38], [1656, 33], [1655, 30], [1658, 25], [1659.5, 20], [1662, 19], [1669, 17.5], [1671.5, 13]],
  rivets: [[1671, 30.5, 6], [1835, 31, 5.6]],
};
/** The seal in the name's plate, the name's letters on both sides of it, and the rows its letters and the words' take. */
const SEAL = { x: 387, y: 31.5, core: 21, r: 25.5 };
const NAME = { parts: [[188, 369], [406, 458]], rows: [12, 53] };
const WORD_ROWS = [13, 54];
/** The twine round the nock, which arrowGeometry does not list (no cut comes near it), and the last column of the shaft. */
const NOCK_TWINE = { x0: 84, x1: 122, from: 79, to: 128 };
const SHAFT_END = 1960;
/** The words stand between two runs of plain wood with no twine between them. */
export const WORDS = Object.freeze(WOOD_RUNS.slice(0, -1).map((run, i) => [run.x1, WOOD_RUNS[i + 1].x0])
  .filter(([a, b]) => !BINDINGS.some((q) => q.x0 >= a - 1 && q.x1 <= b + 1)));

const inside = (outline, x, y) => {
  let odd = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i, i += 1) {
    const [[xi, yi], [xj, yj]] = [outline[i], outline[j]];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) odd = !odd;
  }
  return odd;
};
/** How much of a pixel an outline covers, 0 to 1, by sixteen points of it. */
const cover = (outline, x, y) => {
  let n = 0;
  for (let k = 0; k < 16; k += 1) if (inside(outline, x + ((k % 4) + 0.5) / 4, y + ((k >> 2) + 0.5) / 4)) n += 1;
  return n / 16;
};

const TONES = Object.entries(SLOT_TONE).map(([x, t]) => [Number(x), t]).sort((a, b) => a[0] - b[0]);
/** The shaft darkens toward the arrowhead (SLOT_TONE): the night's does as much, so the filler's tones fit it as they stand. */
const toneAt = (x) => {
  const i = TONES.findIndex(([at]) => x <= at);
  if (i === 0) return TONES[0][1];
  if (i < 0) return TONES[TONES.length - 1][1];
  const [[a, from], [b, to]] = [TONES[i - 1], TONES[i]];
  return mix(from, to, (x - a) / (b - a));
};

/** @typedef {{ data: Uint8Array | Buffer, width: number, height: number }} Pixels  raw RGBA */
const at = (img, x, y) => (y * img.width + x) * 4;
const lightAt = (img, x, y) => { const i = at(img, x, y); return lum(img.data[i], img.data[i + 1], img.data[i + 2]); };

/** The light of the plain shaft in each row: the filler's middle value, which has one tone all along. */
function rowLights(filler) {
  return Array.from({ length: filler.height }, (_, y) => {
    const row = [];
    for (let x = 0; x < filler.width; x += 1) if (filler.data[at(filler, x, y) + 3] > 250) row.push(lightAt(filler, x, y));
    row.sort((a, b) => a - b);
    return row.length ? row[row.length >> 1] : 0;
  });
}
/** Ebony for a row's light and a pixel's grain (1 = as light as its row): a narrow sheen on the round of the shaft, the grain a shade over or under it. */
const ebony = (row, grain, tone) => {
  const g = clamp(grain, 0.35, 1.6) - 1;
  return EBONY(0.12 + 0.64 * (row / 194) ** 2.3 + 0.34 * Math.max(g, -0.5)).map((v) => v * (1 + 0.35 * g) * tone);
};

/**
 * The night's strip and filler from the day's.
 * @param {Pixels} strip
 * @param {Pixels} filler
 * @returns {{ strip: Buffer, filler: Buffer }}
 */
export function nightOf(strip, filler) {
  const { width: W, height: H } = strip;
  const lights = rowLights(filler);
  const rowAt = (y) => lights[Math.min(y, 64)];
  const cell = (x, y) => y * W + x;

  // the grain: a pixel's light beside its row's and its column's; then without the soft light the day keeps behind its words
  const grain = new Float64Array(W * 74);
  for (let y = 0; y < 74; y += 1) for (let x = 0; x < W; x += 1) grain[cell(x, y)] = lightAt(strip, x, y) / Math.max(rowAt(y) * toneAt(x), 1);
  const around = new Float64Array(W * 74).fill(1);
  for (let y = 0; y < 74; y += 1) {
    for (let x = 0; x < W; x += 1) {
      let sum = 0;
      let n = 0;
      for (let q = Math.max(0, x - 9); q <= Math.min(W - 1, x + 9); q += 1) { const v = grain[cell(q, y)]; if (v > 0.72 && v < 2.2) { sum += v; n += 1; } }
      if (n) around[cell(x, y)] = sum / n;
    }
  }

  // the words' ink: what is much darker than the wood round it and hangs together as a letter does (a fleck of the grain is no letter)
  const ink = new Float64Array(W * H);
  const dark = (x, y) => clamp((0.82 - grain[cell(x, y)] / around[cell(x, y)]) / 0.6);
  for (const [from, to] of WORDS) {
    const met = new Set();
    for (let y = WORD_ROWS[0]; y < WORD_ROWS[1]; y += 1) {
      for (let x = from - 3; x < to + 3; x += 1) {
        if (met.has(cell(x, y)) || dark(x, y) < 0.25) continue;
        const letter = [];
        const open = [[x, y]];
        met.add(cell(x, y));
        while (open.length) {
          const [u, v] = open.pop();
          letter.push([u, v]);
          for (let k = 0; k < 9; k += 1) {
            const [X, Y] = [u + (k % 3) - 1, v + Math.floor(k / 3) - 1];
            if (Y < WORD_ROWS[0] || Y >= WORD_ROWS[1] || X < from - 3 || X >= to + 3 || met.has(cell(X, Y)) || dark(X, Y) < 0.25) continue;
            met.add(cell(X, Y));
            open.push([X, Y]);
          }
        }
        if (letter.length < 20 || Math.max(...letter.map(([u, v]) => dark(u, v))) < 0.6) continue;
        for (const [u, v] of letter) for (let k = 0; k < 9; k += 1) { const [X, Y] = [u + (k % 3) - 1, v + Math.floor(k / 3) - 1]; ink[cell(X, Y)] = dark(X, Y); }
      }
    }
  }
  // the brass between the name's letters, row by row
  const brassLight = Array.from({ length: 74 }, (_, y) => {
    const row = [];
    for (let x = 176; x < 460; x += 1) if (Math.hypot(x - SEAL.x, y - SEAL.y) > 30) row.push(lightAt(strip, x, y));
    row.sort((a, b) => a - b);
    return row[Math.floor(row.length * 0.7)];
  });

  const out = Buffer.from(strip.data);
  for (let y = 0; y < 74; y += 1) {
    for (let x = 0; x < SHAFT_END; x += 1) {
      const i = at(strip, x, y);
      if (!strip.data[i + 3]) continue;
      const day = [strip.data[i], strip.data[i + 1], strip.data[i + 2]];
      const light = lum(...day);
      const red = day[0] ? (day[0] - Math.max(day[1], day[2])) / day[0] : 0;
      const twine = BINDINGS.find((q) => x >= q.x0 - 4 && x < q.x1 + 4) ?? (x >= NOCK_TWINE.from && x < NOCK_TWINE.to ? NOCK_TWINE : null);
      const word = WORDS.some(([a, b]) => x >= a - 3 && x < b + 3);
      const tone = toneAt(x);

      // the wood, and the gold in it; the nock's cut faces by their own light
      let wood;
      if (x < NOCK_TWINE.to) wood = EBONY(0.08 + 0.66 * (light / 200) ** 1.7);
      else {
        const own = grain[cell(x, y)];
        wood = ebony(rowAt(y), twine || x < 512 ? own : own / mix(1, around[cell(x, y)], word ? 1 : 0.6), tone);
      }
      const m = word ? ink[cell(x, y)] : 0;
      if (m > 0) wood = blend(m > 0.03 ? ebony(rowAt(y), 1, tone) : wood, GILT(0.98 - 0.62 * ((y - 15) / 36) + 0.05 * Math.sin(x * 0.7 + y * 0.31)), m);
      // under the first part of the shaft the feather begins, and it stays: it is grey where the wood is brown
      let night = blend(day, wood, x < 480 && y >= 61 ? smooth(1.22, 1.5, day[0] / Math.max(day[1], 1)) : 1);

      // the twine, whole between its two sides, and the threads that stray past them
      if (twine) {
        const share = x >= twine.x0 && x < twine.x1 ? (light < 24 || red > 0.35 ? 1 : smooth(0.2, 0.45, red)) : smooth(0.45, 0.66, red);
        night = blend(night, WOAD(0.09 + 1.2 * (day[0] / 255)), share);
      }

      // the plates
      const plate = [NAME_PLATE, BLANK_PLATE].find((q) => x > q.from && x < q.to);
      const over = plate ? cover(plate.rim, x, y) : 0;
      if (over) {
        let metal = day.map((v, k) => v * DIMMED[k]);
        const from = Math.hypot(x + 0.5 - SEAL.x, y + 0.5 - SEAL.y);
        const field = plate.rivets.some(([a, b, r]) => Math.hypot(x + 0.5 - a, y + 0.5 - b) < r) ? 0 : cover(plate.field, x, y);
        if (field) {
          let black = BLACKENED(0.08 + 0.72 * (light / 205) ** 1.5);
          if (y >= NAME.rows[0] && y < NAME.rows[1] && from > 27 && NAME.parts.some(([a, b]) => x >= a - 2 && x < b + 2)) {
            const n = clamp((0.8 - light / brassLight[y]) / 0.56);
            black = blend(n > 0.03 ? BLACKENED(0.08 + 0.72 * (brassLight[y] / 205) ** 1.5) : black, GILT(1 - 0.6 * ((y - 13) / 38)), n);
          }
          const wax = from < SEAL.core ? 1 : from < SEAL.r + 2 && day[0] > 40 ? smooth(0.42, 0.62, red) : 0;
          metal = blend(metal, black, field * (1 - wax));
        }
        if (from < SEAL.core) metal = day;
        night = blend(night, metal, over);
      }
      for (let k = 0; k < 3; k += 1) out[i + k] = Math.round(clamp(night[k], 0, 255));
    }
  }

  const tile = Buffer.from(filler.data);
  for (let y = 0; y < filler.height; y += 1) {
    for (let x = 0; x < filler.width; x += 1) {
      const i = at(filler, x, y);
      if (!filler.data[i + 3]) continue;
      const wood = ebony(rowAt(y), lightAt(filler, x, y) / Math.max(rowAt(y), 1), 1);
      for (let k = 0; k < 3; k += 1) tile[i + k] = Math.round(clamp(wood[k], 0, 255));
    }
  }
  return { strip: out, filler: tile };
}

/** @param {string} rel @param {typeof import('sharp')} sharp @returns {Promise<Pixels>} */
export async function pixelsOf(rel, sharp) {
  const { data, info } = await sharp(join(ROOT, rel)).keepMetadata().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { default: sharp } = await import('sharp');
  const flag = process.argv.indexOf('--out');
  const base = flag > 0 ? resolve(process.argv[flag + 1]) : ROOT;
  const register = JSON.parse(readFileSync(join(ROOT, 'scripts/ai-media-provenance.json'), 'utf8'));
  const day = { strip: await pixelsOf(PAIRS.strip.day, sharp), filler: await pixelsOf(PAIRS.filler.day, sharp) };
  const night = nightOf(day.strip, day.filler);
  for (const [part, { night: rel }] of Object.entries(PAIRS)) {
    const { width, height } = day[part];
    const webp = await sharp(night[part], { raw: { width, height, channels: 4 } }).keepMetadata().webp({ quality: 90, alphaQuality: 100, effort: 6 }).toBuffer();
    const credited = injectWebpXmp(webp, buildXmpPacket(rel, register.assets[rel]));
    mkdirSync(dirname(join(base, rel)), { recursive: true });
    writeFileSync(join(base, rel), credited);
    process.stdout.write(`${rel} ${credited.length} B\n`);
  }
}
