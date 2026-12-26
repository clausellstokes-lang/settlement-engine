/**
 * scripts/lib/cardPaint.mjs: WHAT EVERY CARD OF A LINK IS PAINTED WITH.
 *
 * The site's own card (scripts/derive-brand-marks.mjs) and a shared settlement's (lib/settlementCards.mjs) are pages of the site made
 * small: one skin of vellum under everything, the arrow whole across the head. Both are laid here, by day and by night.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { bareArrow } from './bareArrow.mjs';

/** @param {string} hex @returns {number[]} */
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** A picture's own pixels, four channels. @param {any} sharp @param {string} file */
export async function pixels(sharp, file) {
  const { data, info } = await sharp(readFileSync(file)).ensureAlpha().keepMetadata().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/**
 * The skin over a whole card, and its slow clouds alone; the grain is what the blur of `blur` pixels takes away. The tiles lie on a sheet of
 * two of the largest, since a tile may not be larger than what it is laid on.
 * @param {any} sharp @param {string} root @param {{ tone: string, tiles: readonly (readonly [string, number])[] }} look @param {{ w: number, h: number }} card @param {number} blur
 */
export async function skinOf(sharp, root, { tone, tiles }, { w, h }, blur) {
  const across = 2 * tiles[0][1], tall = tiles[0][1], laying = [];
  for (const [file, size] of tiles) {
    laying.push({ input: await sharp(readFileSync(join(root, file))).resize(size, size, { kernel: 'lanczos3' }).keepMetadata().png().toBuffer(), tile: true, top: 0, left: 0 });
  }
  const laid = await sharp({ create: { width: across, height: tall, channels: 4, background: tone } }).composite(laying).keepMetadata().png().toBuffer();
  const cut = { left: 0, top: 0, width: w, height: h };
  const skin = await sharp(laid).extract(cut).removeAlpha().keepMetadata().raw().toBuffer();
  const blurred = await sharp(laid).blur(blur).keepMetadata().png().toBuffer();
  return { skin, clouds: await sharp(blurred).extract(cut).removeAlpha().keepMetadata().raw().toBuffer() };
}

/**
 * The bare arrow (lib/bareArrow.mjs), whole across a card `w` wide, and where its three free lengths of wood lie on it.
 * @param {any} sharp @param {string} root @param {{ strip: string, filler: string }} look @param {number} long its length in the painting's pixels @param {number} w
 */
export async function arrowOf(sharp, root, { strip, filler }, long, w) {
  const bare = bareArrow(await pixels(sharp, join(root, strip)), await pixels(sharp, join(root, filler)), long), small = w / long;
  const png = await sharp(bare.data, { raw: { width: bare.width, height: bare.height, channels: 4 } })
    .resize(w, Math.round(bare.height * small), { kernel: 'lanczos3', fit: 'fill' }).keepMetadata().png().toBuffer();
  return { png, fields: bare.fields.map(([a, b]) => [a * small, b * small]) };
}

/**
 * One channel of a flat colour with the skin over it. `cloud`, `grain`: how strong the skin's clouds and its grain are there.
 * @param {number} flat @param {number} tone the skin's own tone @param {number} skin @param {number} clouds @param {number} cloud @param {number} grain
 */
export const onSkin = (flat, tone, skin, clouds, cloud, grain) => Math.max(0, Math.min(255, Math.round(flat * (1 + (clouds / tone - 1) * cloud + ((skin - clouds) / tone) * grain))));
