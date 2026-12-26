#!/usr/bin/env node
/**
 * scripts/gen-vellum.mjs: THE SITE'S SKIN (the owner's orders of 2026-12-26: "apply that ground and grain to every page", another piece of
 * it from page to page, "try full strenght on the site", and then "can you try the full vellum grain in dark mode?"). It takes the place of the parchment tiles of 2026-12-19, which were so
 * faint that nobody saw them.
 *
 * Every paper of the site is a sheet of vellum: calf skin, scraped and stretched, as strong as the sheets of the printed dossier. Five
 * tiles lie over each other on the skin's own colour (src/styles/siteWash.css says how), each seamless, each of another size, so that
 * together they repeat nowhere a reader could see:
 *   vellum-tone    the skin's slow, uneven colour and its swell, where the light falls on it; 1,152 px on the page
 *   vellum-hair    the hair side: the hair's own marks in drifting rows, fine hairs, pale veins, a few spots of age; 704 px
 *   vellum-flesh   the flesh side: smoother, hardly a mark; 704 px. A page lies on the one side or on the other
 *   vellum-tooth   the fine tooth of the surface, where the light from the upper left catches it; 256 px
 *   vellum-edge-l, vellum-edge-r   the dirt of the years on the sheet's two sides, easing to nothing before the words; 1,152 px along
 * and each again as `-night`: the same skin by candlelight, as strong as by day, its marks turned to the dark paper's own light and shade.
 *
 * MADE BY ARITHMETIC ALONE (scripts/lib/skinNoise.mjs), ahead of time: never a filter in the browser, never from or over a painting.
 * EVERY TILE KEEPS THE SKIN'S COLOUR: what it darkens in one place it lightens in another, so a flat patch of that colour beside it shows no
 * step. Run: node scripts/gen-vellum.mjs (the same files every time). Held by tests/build/paperEdge.test.js: their weight, that they are
 * seamless, that they keep the colour, and that the faintest text keeps its contrast on the darkest spot.
 */
import sharp from 'sharp';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dice, field, hairs, lit, step } from './lib/skinNoise.mjs';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'textures');
/** By the paper it lies on: the ink of a darker spot and of a lighter one, and how many levels of green each takes the skin at its full strength. */
const LIGHTS = {
  day: { dark: [[146, 100, 6], 133], pale: [[255, 253, 237], 18], strength: 1 },
  night: { dark: [[10, 7, 2], 27], pale: [[236, 212, 158], 178], strength: 1 },
};

/** A tile of w by h; `at(i, x, y)` says by how many levels of 255 a spot is darker (below 0) or lighter (above 0) than the skin; strengths are kept in steps of `by` levels. */
function tile(w, h, by, light, at) {
  const buf = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, level = Math.round(at(i, x, y) * light.strength / by) * by; if (!level) continue;
    const [ink, reach] = level < 0 ? light.dark : light.pale;
    buf.set([...ink, Math.min(255, Math.round(255 * Math.abs(level) / reach))], i * 4);
  }
  return { buf, w, h };
}
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;

function tone(light) {
  const N = 256, slow = field('skin:tone', N, N, { beta: 2.6, lo: 16, hi: 160 }), quick = field('skin:tone:quick', N, N, { beta: 1.4, lo: 2.4, hi: 14 });
  const swell = lit(field('skin:tone:swell', N, N, { beta: 4.2, lo: 34, hi: 135 }), N, N);
  return tile(N, N, 1, light, (i) => Math.max(-11, -2.5 * slow[i] - 1.6 * quick[i] + 1.6 * swell[i])); // never so dark that the faintest text is lost on it
}

function side(name, light, { pores, spots }) {
  const N = 1024;
  const point = field(`skin:${name}:pores`, N, N, { beta: 0, lo: 5.4, hi: 9.3, flat: 1.7 }), where = field(`skin:${name}:where`, N, N, { beta: 3, lo: 186, hi: 815 });
  const vein = field(`skin:${name}:veins`, N, N, { beta: 3.4, lo: 70, hi: 490 }), here = field(`skin:${name}:veins:where`, N, N, { beta: 3, lo: 230, hi: 930 });
  const fine = hairs(`skin:${name}:hairs`, N, N, { count: 840, from: 6, to: 27, wide: 0.8 }), v = new Float64Array(N * N);
  for (let i = 0; i < v.length; i++) {
    v[i] = -(Math.max(0, Math.min(1.4, point[i] - 1.2)) + 0.3) * step(where[i], -0.4, 1.2) * pores
      + Math.exp(-((vein[i] / 0.045) ** 2)) * step(here[i], 0.1, 1.4) * 2.2 - fine[i] * 5;
  }
  const r = dice(`skin:${name}:spots`), R = 36;
  for (let k = 0; k < spots; k++) {
    const cx = Math.floor(r() * N), cy = Math.floor(r() * N), wide = 1.2 + r() * 3, deep = 3.5 + r() * 4.5;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const d = Math.hypot(dx, dy) / wide;
      v[((cy + dy + N) % N) * N + (cx + dx + N) % N] -= deep * Math.exp(-(d ** 2)) + 2 * Math.exp(-((d / 3.4) ** 2));
    }
  }
  const even = mean(v); return tile(N, N, 2, light, (i) => v[i] - even);
}

function tooth(light) {
  const N = 256, leans = lit(field('skin:tooth', N, N, { beta: 1, lo: 2.6, hi: 9.6 }), N, N), dust = field('skin:tooth:dust', N, N, { beta: 0, lo: 1.9, hi: 4 });
  return tile(N, N, 2, light, (i) => 2.25 * leans[i] + 0.9 * dust[i]);
}

function edge(hand, light) {
  const W = 128, H = 256, dirt = field(`skin:edge:${hand}`, H, H, { beta: 2.4, lo: 12, hi: 200 }), reach = field(`skin:edge:${hand}:reach`, H, H, { beta: 3, lo: 40, hi: 250 });
  return tile(W, H, 0.5, light, (_, x, y) => {
    const t = (hand === 'l' ? x : W - 1 - x) / (W - 1), end = 0.72 + 0.12 * Math.max(-1.6, Math.min(1.6, reach[y * H + 9]));
    return -17 * step(t, 0, 0.3) * (1 - step(t, 0.3, end)) * Math.max(0.3, Math.min(1.5, 0.9 + 0.32 * dirt[y * H + x]));
  });
}

const line = [];
for (const [when, light] of Object.entries(LIGHTS)) {
  const all = {
    tone: tone(light), hair: side('hair', light, { pores: 9.5, spots: 6 }), flesh: side('flesh', light, { pores: 2.6, spots: 4 }),
    tooth: tooth(light), 'edge-l': edge('l', light), 'edge-r': edge('r', light),
  };
  for (const [name, { buf, w, h }] of Object.entries(all)) {
    const file = `vellum-${name}${when === 'night' ? '-night' : ''}.png`;
    const { size } = await sharp(buf, { raw: { width: w, height: h, channels: 4 } }).png({ palette: true, compressionLevel: 9, effort: 10, dither: 0 }).toFile(join(OUT, file));
    line.push(`${file} ${size} B`);
  }
}
console.log(`[gen-vellum] ${line.join(', ')}`);
