/**
 * nightArrow.test.js: THE ARROW BY NIGHT (the owner, 2026-12-26: "In dark mode could you make the wood of the arrow ebony and the lettering
 * gold? ... And the twine a blue?", and then of the seal: "turn the darkmode crimson seal into the blue"). Two files stand beside the day's,
 * worked out from them by scripts/derive-night-arrow.mjs, never by hand.
 *
 * What this file holds, read off the shipped pixels: they are what the script makes of today's painting; their outline is the day's to the
 * last pixel, so src/components/nav/arrowGeometry.js is true of both; the letters can be read; the wood is dark, the twine and the wax of the
 * seal blue; and what the orders do not name (the feather, the arrowhead) is the day's.
 */
import { statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { beforeAll, describe, expect, it } from 'vitest';
import { PAIRS, WORDS, nightOf, pixelsOf } from '../../scripts/derive-night-arrow.mjs';
import {
  ARROW_FILLER_NIGHT_SRC, ARROW_FILLER_SRC, ARROW_STRIP_NIGHT_SRC, ARROW_STRIP_SRC, BINDINGS, CUTS, PLATE_SHIFT, SLOT_TONE, WOOD_RUNS,
} from '../../src/components/nav/arrowGeometry.js';

const ROOT = resolve(import.meta.dirname, '../..');
let day;
let night;
let made;
const at = (img, x, y) => (y * img.width + x) * 4;
const rgb = (img, x, y) => [0, 1, 2].map((k) => img.data[at(img, x, y) + k]);
const linear = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const luminance = (c) => 0.2126 * linear(c[0]) + 0.7152 * linear(c[1]) + 0.0722 * linear(c[2]);
const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const middle = (list) => [...list].sort((a, b) => a - b)[list.length >> 1];
/** Every pixel of a box, as f(x, y). */
const each = ([x0, x1, y0, y1], f) => { for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) f(x, y); };
/** How far two pictures stand apart in a box: the mean step of a colour, in levels of 255. */
function apart(a, b, box) {
  let sum = 0;
  let n = 0;
  each(box, (x, y) => { if (a.data[at(a, x, y) + 3] > 250) { const [p, q] = [rgb(a, x, y), rgb(b, x, y)]; for (let k = 0; k < 3; k += 1) sum += Math.abs(p[k] - q[k]); n += 3; } });
  return sum / n;
}

beforeAll(async () => {
  day = { strip: await pixelsOf(PAIRS.strip.day, sharp), filler: await pixelsOf(PAIRS.filler.day, sharp) };
  night = { strip: await pixelsOf(PAIRS.strip.night, sharp), filler: await pixelsOf(PAIRS.filler.night, sharp) };
  const raw = nightOf(day.strip, day.filler);
  made = { strip: { ...day.strip, data: raw.strip }, filler: { ...day.filler, data: raw.filler } };
}, 60_000);

describe('the two files', () => {
  it('stand where the header looks for them, each beside its own by day and no heavier', () => {
    expect([ARROW_STRIP_NIGHT_SRC, ARROW_FILLER_NIGHT_SRC].map((src) => `public${src}`)).toEqual([PAIRS.strip.night, PAIRS.filler.night]);
    expect([ARROW_STRIP_SRC, ARROW_FILLER_SRC].map((src) => `public${src}`)).toEqual([PAIRS.strip.day, PAIRS.filler.day]);
    for (const { day: by, night: at_ } of Object.values(PAIRS)) expect(statSync(join(ROOT, at_)).size, at_).toBeLessThan(statSync(join(ROOT, by)).size);
  });

  it('are what the script makes of the arrow by day', () => {
    for (const part of ['strip', 'filler']) {
      const whole = [0, day[part].width, 0, day[part].height];
      expect(apart(made[part], night[part], whole), `${part}: change the painting or the script, then run it again`).toBeLessThan(2.5);
      expect(apart(made[part], day[part], whole), `CONTROL ${part}: the measure tells the two apart`).toBeGreaterThan(20);
    }
  });

  it('have the outline of the arrow by day, pixel for pixel', () => {
    for (const part of ['strip', 'filler']) {
      let moved = 0;
      for (let i = 3; i < day[part].data.length; i += 4) if (day[part].data[i] !== night[part].data[i]) moved += 1;
      expect(moved, part).toBe(0);
    }
  });
});

describe('what they show', () => {
  const ROWS = [16, 50];
  /** The lightest the plain wood gets over the rows the words take. */
  const woodAt = () => {
    const rows = [];
    for (let y = ROWS[0]; y < ROWS[1]; y += 1) { const row = []; for (const run of WOOD_RUNS) for (let x = run.x0; x < run.x1; x += 1) row.push(luminance(rgb(night.strip, x, y))); rows.push(middle(row)); }
    return Math.max(...rows);
  };
  /** The letters: the pixels that are ink by day. */
  const inkOf = ([a, b]) => { const list = []; each([a, b, ...ROWS], (x, y) => { if (luminance(rgb(day.strip, x, y)) < 0.012) list.push(rgb(night.strip, x, y)); }); return list; };

  it('every painted word is gold and reads on the ebony at 4.5 to 1', () => {
    expect(WORDS).toHaveLength(6);
    const wood = woodAt();
    for (const word of WORDS) {
      const ink = inkOf(word);
      expect(ink.length, `ink at ${word}`).toBeGreaterThan(150);
      const [r, g, b] = [0, 1, 2].map((k) => middle(ink.map((c) => c[k])));
      expect(r > g && g > b && r - b > 70, `gold at ${word}: ${r}, ${g}, ${b}`).toBe(true);
      expect(contrast(luminance([r, g, b]), wood), `the word at ${word}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('the name is gold on a blackened plate, at 4.5 to 1, whole to its last serif beside the seal', () => {
    const field = [];
    each([176, 186, 14, 50], (x, y) => field.push(luminance(rgb(night.strip, x, y))));
    for (const part of [[191, 366], [410, 454]]) {
      const ink = inkOf(part);
      const [r, g, b] = [0, 1, 2].map((k) => middle(ink.map((c) => c[k])));
      expect(r > g && g > b && r - b > 70, `gold at ${part}: ${r}, ${g}, ${b}`).toBe(true);
      expect(contrast(luminance([r, g, b]), middle(field)), `the name at ${part}`).toBeGreaterThanOrEqual(4.5);
    }
    // the F's two arms end at columns 365 and 362, right beside the wax: their tips are gold too (the owner: "missing some pieces on the tongs")
    for (const tip of [[362, 366, 17, 22], [361, 363, 25, 33]]) {
      each(tip, (x, y) => {
        if (luminance(rgb(day.strip, x, y)) >= 0.012) return;
        const [r, g, b] = rgb(night.strip, x, y);
        expect(r > 120 && r > g && g > b, `the F at ${x}, ${y}: ${r}, ${g}, ${b}`).toBe(true);
      });
    }
  });

  it('the seal in the name is blue wax, as light and dark as the red one, and throws no red on the brass', () => {
    const box = [370, 405, 12, 47];
    const wax = (img) => { const px = []; each(box, (x, y) => px.push(rgb(img, x, y))); return px; };
    const [red, blue] = [wax(day.strip), wax(night.strip)];
    expect(red.filter(([r, g, b]) => r > g && r > b).length / red.length, 'red by day').toBeGreaterThan(0.97);
    expect(blue.filter(([r, g, b]) => b > g && b > r).length / blue.length, 'blue by night').toBeGreaterThan(0.97);
    const light = (px) => px.map((c) => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722);
    const order = (list) => { const at = list.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]); const rank = []; at.forEach(([, i], n) => { rank[i] = n; }); return rank; };
    const [a, b] = [order(light(red)), order(light(blue))];
    const drift = a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length / a.length;
    expect(drift, 'the sign is pressed as it was: light stays light and dark stays dark').toBeLessThan(0.12);
  });

  it('the wood is dark and warm, and every binding of the twine is blue', () => {
    for (const run of WOOD_RUNS) {
      const px = [];
      each([run.x0, run.x1, 6, 60], (x, y) => px.push(rgb(night.strip, x, y)));
      const [r, g, b] = [0, 1, 2].map((k) => middle(px.map((c) => c[k])));
      expect(luminance([r, g, b]), `wood at ${run.x0}`).toBeLessThan(0.03);
      expect(r >= g && g >= b, `warm at ${run.x0}: ${r}, ${g}, ${b}`).toBe(true);
    }
    for (const cord of [...BINDINGS, { x0: 86, x1: 118 }]) {
      const px = [];
      each([cord.x0 + 2, cord.x1 - 2, 6, 60], (x, y) => px.push(rgb(night.strip, x, y)));
      const [r, g, b] = [0, 1, 2].map((k) => middle(px.map((c) => c[k])));
      expect(b > g && g > r && b - r > 20, `blue at ${cord.x0}: ${r}, ${g}, ${b}`).toBe(true);
    }
  });

  it('the feather and the arrowhead are the same as by day', () => {
    expect(apart(day.strip, night.strip, [40, 440, 76, 170]), 'the feather').toBeLessThan(3);
    expect(apart(day.strip, night.strip, [1990, 2100, 4, 60]), 'the head').toBeLessThan(3);
  });

  it('the filler meets the wood on both sides of every cut in the tone the header gives it', () => {
    const lightOf = (img, [x0, x1]) => { const list = []; each([x0, x1, 6, 60], (x, y) => list.push(rgb(img, x, y).reduce((s, v) => s + v, 0) / 3)); return list.reduce((s, v) => s + v, 0) / list.length; };
    const tile = lightOf(night.filler, [0, night.filler.width]);
    for (const cut of CUTS) {
      for (const x of cut.drop ? [cut.x, cut.x + PLATE_SHIFT] : [cut.x]) {
        const run = WOOD_RUNS.find((r) => x >= r.x0 && x < r.x1);
        if (!run) continue; // the gap before the last binding, eight columns wide
        expect(Math.abs(lightOf(night.strip, [run.x0, run.x1]) - tile * SLOT_TONE[x]), `the cut at ${x}, in levels of 255`).toBeLessThan(5);
      }
    }
  });
});
