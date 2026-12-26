/**
 * og-image/card.js: THE CARD OF A SHARED SETTLEMENT, ITS PLACES AND ITS ARITHMETIC (the owner, 2026-12-26).
 *
 * A page of the site made small: across the head the arrow, with the settlement's size, people and age on its wood; its name in the
 * middle of the card, on a patch of vellum; across the foot the ribbon with the site's name and the maker's. What is the same for every
 * settlement is laid beforehand by scripts/lib/settlementCards.mjs: a ground for each painting and look, and a sheet for each look, the
 * paper's band over the ribbon's. This file says where everything stands and puts the pieces together.
 *
 * NO TWO SETTLEMENTS HAVE THE SAME FADES (the owner, the same day): how far the paper reaches, how softly it ends and where its edge
 * wanders, and how the ribbon's head is torn, are drawn by the settlement's own link. The same link always gives the same card, by day
 * and by night.
 *
 * Plain numbers and no import, so that Node and Deno read the same file. All lengths are the card's own pixels.
 *
 * @enforced-by tests/build/settlementCards.test.js
 */

export const CARD = Object.freeze({ w: 1200, h: 630 });

/** The painting of a size: the pairing of the Gallery's own pictures (src/domain/display/tierStockImage.js). */
export const SCENE = Object.freeze({
  thorp: 'thorpe', thorpe: 'thorpe', hamlet: 'thorpe', village: 'village', town: 'village', city: 'city', metropolis: 'city', capital: 'city',
});

/** The three free lengths of the arrow's wood: their middles, the room on each, and the letters of the site's own card. */
export const WOOD = Object.freeze({ middles: Object.freeze([238, 551, 872]), room: 264, size: 33, baseline: 36, day: '#1E0801', night: '#E4B760' });

/** The name, in the middle of the card both ways: on one line, or on two where one alone would be smaller than `small`. `capital`: how high a capital of the site's letters is. */
export const NAME = Object.freeze({ x: 600, y: 315, room: 900, size: 104, small: 66, two: 80, step: 0.98, capital: 0.7, day: '#1B1408', night: '#ECE0C6' });

/** The maker, at the right end of the ribbon, in the italic, leaning `lean` degrees more than it does by itself. */
export const MAKER = Object.freeze({ right: 1168, room: 640, size: 33, baseline: 604, lean: 10, colour: '#D9B566' });

/** The two bands of a sheet, one under the other in the picture: the first row of each on the card, and its height. */
export const BANDS = Object.freeze({ paper: Object.freeze({ top: 140, height: 350 }), ribbon: Object.freeze({ top: 520, height: 110 }) });

/** Where the pieces lie on the site. */
export const FILES = Object.freeze({
  ground: (/** @type {string} */ scene, /** @type {boolean} */ night) => `/cards/${scene}${night ? '-night' : ''}.jpg`,
  sheet: (/** @type {boolean} */ night) => `/cards/sheet${night ? '-night' : ''}.jpg`,
});

const within = (/** @type {number} */ v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const eased = (/** @type {number} */ v) => v * v * v * (v * (6 * v - 15) + 10);

/** Numbers in [0, 1), the same for the same word. @param {string} word */
function dice(word) {
  let a = 0x811c9dc5;
  for (let i = 0; i < word.length; i += 1) a = Math.imul(a ^ word.charCodeAt(i), 0x01000193) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A slow unevenness: forty-eight waves between `lo` and `hi` px long, the longer the stronger. Its mean is 0, its spread 1. */
function uneven(/** @type {() => number} */ roll, /** @type {number} */ lo, /** @type {number} */ hi) {
  const waves = Array.from({ length: 48 }, () => {
    const f = 2 * Math.PI * (hi ** -0.4 + roll() * (lo ** -0.4 - hi ** -0.4)) ** 2.5, way = 2 * Math.PI * roll();
    return [f * Math.cos(way), f * Math.sin(way), 2 * Math.PI * roll()];
  });
  return (/** @type {number} */ x, /** @type {number} */ y) => waves.reduce((sum, [a, b, from]) => sum + Math.cos(a * x + b * y + from), 0) / Math.sqrt(24);
}

/**
 * How strong the paper and the ribbon are at a point of the card, from 0 to 1: a settlement's own fades.
 * @param {string} link the settlement's link @param {{ wide: number, high: number }} name the box its letters fill
 */
export function fadesOf(link, name) {
  const roll = dice(link), some = (/** @type {number} */ lo, /** @type {number} */ hi) => lo + (hi - lo) * roll();
  // the paper: where it is half gone on each side, how long it takes to go there, and the waves that move its edge
  const edge = {
    left: NAME.x - name.wide / 2 - some(50, 120), right: NAME.x + name.wide / 2 + some(50, 120),
    top: NAME.y - name.high / 2 - some(26, 50), bottom: NAME.y + name.high / 2 + some(26, 50),
  };
  const fade = { left: some(110, 230), right: some(110, 230), top: some(66, 116), bottom: some(66, 116) };
  const moved = uneven(roll, 120, 520), wild = some(0.5, 0.8);
  // the ribbon: how it slopes, its long swell, its torn head and how softly it ends
  const slope = some(-7, 7), swell = uneven(roll, 260, 900), torn = uneven(roll, 34, 150), deep = some(4, 8), rough = some(4, 8), soft = some(12, 26);
  return {
    paper: (/** @type {number} */ x, /** @type {number} */ y) => {
      const f = Math.min(within((x - edge.left) / fade.left + 0.5), within((edge.right - x) / fade.right + 0.5))
        * Math.min(within((y - edge.top) / fade.top + 0.5), within((edge.bottom - y) / fade.bottom + 0.5));
      // the point of the name's box that lies nearest: outward from it a wave is long, so the edge wanders and no piece of paper stands apart
      const nearX = within(x, NAME.x - name.wide / 2, NAME.x + name.wide / 2), nearY = within(y, NAME.y - name.high / 2, NAME.y + name.high / 2);
      const wave = within(moved(nearX + 0.3 * (x - nearX), nearY + 0.3 * (y - nearY)), -2.2, 2.2);
      // the waves may eat into the paper, but never from under the letters
      return eased(Math.max(within(f + 4 * f * (1 - f) * wild * 0.42 * wave), 0.68 * within(1 - Math.hypot(x - nearX, y - nearY) / 48)));
    },
    ribbon: (/** @type {number} */ x, /** @type {number} */ y) => {
      const off = (slope * (x - NAME.x)) / NAME.x + deep * swell(x, y) + rough * torn(x, y);
      return eased(within((y - 548 - 11 * Math.tanh(off / 11)) / soft + 0.5));
    },
  };
}

/**
 * The card's pixels: the ground; on it, by the settlement's own fades, the paper and the ribbon; on them its letters.
 * @param {Uint8Array} ground the card's size, four channels @param {Uint8Array} sheet BANDS one under the other, four channels
 * @param {Uint8Array} letters the card's size, four channels, each colour already weighed by its strength
 * @param {ReturnType<typeof fadesOf>} fades @returns {Uint8Array}
 */
export function layCard(ground, sheet, letters, fades) {
  const out = new Uint8Array(ground), step = 4, across = CARD.w / step + 1;
  let row = 0;
  for (const [part, { top, height }] of /** @type {const} */ ([['paper', BANDS.paper], ['ribbon', BANDS.ribbon]])) {
    // a fade is slow: it is asked at every fourth pixel and drawn evenly between
    const down = Math.ceil(height / step) + 1, asked = new Float32Array(across * down);
    for (let j = 0; j < down; j += 1) for (let i = 0; i < across; i += 1) asked[j * across + i] = fades[part](i * step, top + j * step);
    for (let y = 0; y < height; y += 1, row += 1) {
      const j = Math.floor(y / step), v = (y % step) / step;
      for (let x = 0; x < CARD.w; x += 1) {
        const at = j * across + Math.floor(x / step), u = (x % step) / step;
        const strong = (asked[at] * (1 - u) + asked[at + 1] * u) * (1 - v) + (asked[at + across] * (1 - u) + asked[at + across + 1] * u) * v;
        if (!strong) continue;
        const to = ((top + y) * CARD.w + x) * 4, from = (row * CARD.w + x) * 4;
        for (let c = 0; c < 3; c += 1) out[to + c] = Math.round(out[to + c] * (1 - strong) + sheet[from + c] * strong);
      }
    }
  }
  for (let i = 0; i < out.length; i += 4) {
    const clear = 1 - letters[i + 3] / 255;
    if (clear < 1) for (let c = 0; c < 3; c += 1) out[i + c] = Math.min(255, Math.round(letters[i + c] + out[i + c] * clear));
  }
  return out;
}
