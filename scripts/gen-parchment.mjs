#!/usr/bin/env node
/**
 * scripts/gen-parchment.mjs: pre-bake THE PARCHMENT TRIAL's tiles (PAPER 1, unit P3; the owner's word of 2026-12-19,
 * "give each paper... appropriate medieval texture", and the twenty-third chair's Z-14 point 3 (h): parchment, not paper
 * grain; uneven tone in soft clouds, tiny hair specks in patches; made ahead of time by a script, never a filter in the
 * browser, never from or over a painting).
 *
 * Four seamless alpha tiles land in public/textures/:
 *   parchment-clouds.png  the skin's uneven tone: soft clouds of a warm brown, drawn scaled up (the sheet sizes it), so
 *                         they read as clouds and not as grain
 *   parchment-hair.png    tiny hair specks, gathered in patches where a slow noise lets them fall
 *   parchment-margin-l.png, parchment-margin-r.png  (PAPER 2, P3b) stronger clouds for the paper's margins, each easing to
 *                         nothing along a wandering line before the words' column (128 by 256, seamless along)
 * The tiles' ceiling is the material law's own (tests/design/organicMaterial.test.js, 4,200 bytes a tile): not raised.
 *
 * DETERMINISM: FNV-1a-driven periodic value noise, as scripts/gen-paper-grain.mjs makes it; no Math.random, no clock.
 * Run: node scripts/gen-parchment.mjs (idempotent). Guarded by tests/build/paperEdge.test.js (existence and ceiling).
 */
import sharp from 'sharp';
import { mkdirSync, writeFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'textures');
const SIZE = 256;
const HAIR = 512; // the hairs' tile is larger, so their patches do not repeat within a screen
const SEED = 'settlementforge-parchment-1';
const MARGIN_PEAK = 60; // the margins' clouds at most 24 per cent of a warm umber (the clouds under words: at most 9 of 255 as made)
const MARGIN_INK = { r: 140, g: 96, b: 36 };

function fnv1a32(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const frac = (slot) => fnv1a32(`${SEED}::${slot}`) / 0x100000000;
const smooth = (t) => t * t * (3 - 2 * t);
function valueNoise(px, py, cell, tag, size = SIZE, f = frac) {
  const period = size / cell, gx = px / cell, gy = py / cell, x0 = Math.floor(gx), y0 = Math.floor(gy);
  const v = (cx, cy) => f(`${tag}:${((cx % period) + period) % period}:${((cy % period) + period) % period}`);
  const tx = smooth(gx - x0), ty = smooth(gy - y0);
  const a = v(x0, y0) + (v(x0 + 1, y0) - v(x0, y0)) * tx, b = v(x0, y0 + 1) + (v(x0 + 1, y0 + 1) - v(x0, y0 + 1)) * tx;
  return a + (b - a) * ty;
}

/* The clouds' and the margins' noise mixes its hash once more (a murmur finaliser): FNV-1a alone barely moves its high bits for a change
   in the slot's last character, so a noise read along y would hardly vary and the clouds ran in upright streaks
   (PAPER 2, P3b: re-made by this hash at the same strength; the hairs keep their bytes). */
const mixed = (slot) => { let h = fnv1a32(`${SEED}::${slot}`); h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16; return (h >>> 0) / 0x100000000; };
/** The clouds: warm brown, alpha from three octaves of slow noise, only its upper part laid down, at most `peak`. */
function clouds({ ink, peak }) {
  const buf = Buffer.alloc(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const n = valueNoise(x, y, 128, 'c1', SIZE, mixed) * 0.55 + valueNoise(x, y, 64, 'c2', SIZE, mixed) * 0.3 + valueNoise(x, y, 32, 'c3', SIZE, mixed) * 0.15;
    const a = Math.round(Math.max(0, Math.min(1, (n - 0.38) / 0.5)) * peak);
    const i = (y * SIZE + x) * 4;
    buf[i] = ink.r; buf[i + 1] = ink.g; buf[i + 2] = ink.b; buf[i + 3] = a;
  }
  return buf;
}

/** The hairs: short, slightly bent strokes one pixel wide, each `alpha`, falling only where a slow noise opens a patch. */
function hairs({ ink, alpha, count }) {
  const S = HAIR, buf = Buffer.alloc(S * S * 4);
  for (let i = 0; i < S * S; i++) { buf[i * 4] = ink.r; buf[i * 4 + 1] = ink.g; buf[i * 4 + 2] = ink.b; }
  const put = (x, y) => { const i = ((((y % S) + S) % S) * S + (((x % S) + S) % S)) * 4; buf[i + 3] = Math.max(buf[i + 3], alpha); };
  let placed = 0;
  for (let k = 0; placed < count && k < count * 40; k++) {
    const x = frac(`h:x:${k}`) * HAIR, y = frac(`h:y:${k}`) * HAIR;
    if (valueNoise(x, y, 128, 'patch', HAIR) < 0.6) continue;
    const len = 3 + Math.floor(frac(`h:l:${k}`) * 6), ang = frac(`h:a:${k}`) * Math.PI, bend = (frac(`h:b:${k}`) - 0.5) * 0.5;
    let px = x, py = y, a = ang;
    for (let s = 0; s < len; s++) { put(Math.round(px), Math.round(py)); px += Math.cos(a); py += Math.sin(a); a += bend / len; }
    placed++;
  }
  return buf;
}

/** THE MARGINS (PAPER 2, unit P3b; the chair's ruling of 05:45 UTC on 2026-12-19: the parchment SEEN outside the words'
 *  column, as faint as before under words). One side's strip, MW across and MH along (seamless along), of stronger clouds
 *  whose strength runs full on the strip's outer side and eases to exactly nothing before its inner side, along a line that
 *  wanders with a slow noise of its own, so the clouds' end is never a straight line. `outer` is the side the paper's
 *  edge stands on ('l' or 'r'). The sheet sizes the strip so that its inner side stops short of the words' column. */
const MW = 128, MH = 256;
const noiseM = (x, y, cell, tag) => valueNoise(x, y, cell, tag, MH, mixed);
const ease5 = (t) => { const u = Math.max(0, Math.min(1, t)); return u * u * u * (u * (u * 6 - 15) + 10); };
function margin({ ink, peak, outer }) {
  const buf = Buffer.alloc(MW * MH * 4), tag = `m${outer}`;
  for (let y = 0; y < MH; y++) {
    const wander = noiseM(0, y, 64, `${tag}e1`) * 0.65 + noiseM(0, y, 32, `${tag}e2`) * 0.35;
    const edge = 0.26 + wander * 0.5, feather = 0.12; // the clouds' end lies between 0.26 and 0.76; nothing past 0.88
    for (let x = 0; x < MW; x++) {
      const across = (outer === 'l' ? x : MW - 1 - x) / (MW - 1); // 0 at the paper's edge, 1 at the words' side
      const keep = 1 - ease5((across - (edge - feather)) / (2 * feather));
      const n = noiseM(x, y, 32, `${tag}c1`) * 0.5 + noiseM(x, y, 16, `${tag}c2`) * 0.32 + noiseM(x, y, 8, `${tag}c3`) * 0.18;
      const a = Math.round(Math.max(0, Math.min(1, (n - 0.4) / 0.3)) * peak * keep / 5) * 5; // in steps of 5, under the ceiling
      const i = (y * MW + x) * 4;
      buf[i] = ink.r; buf[i + 1] = ink.g; buf[i + 2] = ink.b; buf[i + 3] = a;
    }
  }
  return buf;
}

async function emit(name, tile, size = SIZE, height = size) {
  const png = await sharp(tile, { raw: { width: size, height, channels: 4 } }).png({ palette: true, compressionLevel: 9, effort: 10 }).toBuffer();
  const out = join(OUT_DIR, `${name}.png`);
  writeFileSync(out, png);
  return statSync(out).size;
}

mkdirSync(OUT_DIR, { recursive: true });
const cb = await emit('parchment-clouds', clouds({ ink: { r: 122, g: 86, b: 38 }, peak: 18 }));
const hb = await emit('parchment-hair', hairs({ ink: { r: 74, g: 54, b: 30 }, alpha: 22, count: 110 }), HAIR);
const ml = await emit('parchment-margin-l', margin({ ink: MARGIN_INK, peak: MARGIN_PEAK, outer: 'l' }), MW, MH);
const mr = await emit('parchment-margin-r', margin({ ink: MARGIN_INK, peak: MARGIN_PEAK, outer: 'r' }), MW, MH);
console.log(`[gen-parchment] parchment-clouds.png ${cb} B, parchment-hair.png ${hb} B, parchment-margin-l.png ${ml} B, parchment-margin-r.png ${mr} B`);
