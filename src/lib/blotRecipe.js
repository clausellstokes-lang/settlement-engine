/**
 * lib/blotRecipe.js: THE INK BLOTS' RECIPE, ONE MODULE FOR THE GENERATOR AND THE PAGE (BLOT EACH 1, (B2); the owner's words of
 * 2026-12-19: "The same thing with the ink blot buttons, every single one is unique to each other"; the twenty-third chair's
 * Z-14 point 3 (e) and (g)).
 *
 * The recipe is written ahead of time; each blot feeds its own number into it. `scripts/generate-blot-outlines.mjs` draws the
 * generated set (the fallback, byte for byte as before) from it, and `lib/blotDeal.js` draws each blot's own outline from it
 * in the page. The image is the paper's own recipe with no box (the `svg(p)` of scripts/generate-wash-outlines.mjs, which a
 * case holds equal to this one for every number dealt): an image sized 100% whose bands are in the drawn size's own px, its
 * alpha 1 over the core and falling to nothing across a noisy band at each side, the head and the foot, eased after the
 * clamp. It is an image the browser draws once for a size: no live filter on any element.
 *
 * TWO SETTINGS OF ONE RECIPE (the chair's B5, the values of the sketch the owner saw):
 *   calm   side 24..30, head 15..18, foot 16..19, slope 0.7, amplitude 1, base frequency 0.024, two octaves; it reaches 17 px
 *          past the button's box at each side and 10 px above and below.
 *   tight  side 15..19, head 13..16, foot 14..17, base frequency 0.030, the rest the same; 8 px at the sides, 9 above and below.
 * A NUMBER (32 bits) seeds xorshift32, which draws the bands and the two frequencies; the noise's seed is the number's last
 * five digits. THE WORDS LIE IN FULL INK (G1): a number whose bands would lay the small button's words in the fade
 * (`coversWords`) is dealt again by a fixed rule (`deal`).
 */

export const WORDS_INSET = Object.freeze({ x: 9, y: 8 });
const BASE = { slope: 0.7, amp: 1, oct: 2 };
export const FAMILIES = Object.freeze({
  calm: Object.freeze({ ...BASE, side: [24, 30], head: [15, 18], foot: [16, 19], f: 0.024, reach: Object.freeze({ x: 17, y: 10 }) }),
  tight: Object.freeze({ ...BASE, side: [15, 19], head: [13, 16], foot: [14, 17], f: 0.030, reach: Object.freeze({ x: 8, y: 9 }) }),
});

/** FNV-1a, 32 bits (the paper's own). */
export function fnv(s) { let h = 0x811c9dc5; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
function rng(seed) { let x = seed || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

const smoother = (t) => t * t * t * (t * (6 * t - 15) + 10);
const easeAt = (slope, v) => {
  const lo = Math.max(0, 0.5 - slope / 2), hi = Math.min(1, 0.5 + slope / 2);
  return smoother(Math.min(1, Math.max(0, (v - lo) / (hi - lo))));
};
/** The ease after the clamp, the paper's own table (33 points). */
export const ease = (slope) => Array.from({ length: 33 }, (_, i) => +easeAt(slope, i / 32).toFixed(4)).join(' ');

/** The parameters a number draws in a family (the recipe's `svg` reads these names). */
export function paramsOf(family, n) {
  const c = FAMILIES[family];
  const r = rng(n);
  const pick = ([a, b]) => Math.round(a + (b - a) * r());
  return {
    seed: n % 100000,
    dl: pick(c.side), dr: pick(c.side), dt: pick(c.head), db: pick(c.foot),
    fx: +(c.f * (0.85 + 0.3 * r())).toFixed(5), fy: +(c.f * (0.85 + 0.3 * r())).toFixed(5),
    slope: c.slope, amp: c.amp, oct: c.oct,
  };
}

/** True when the mask is full over the small button's words: the band less the reach is within the words' inset. */
export function coversWords(family, p) {
  const { reach } = FAMILIES[family];
  return p.dl - reach.x <= WORDS_INSET.x && p.dr - reach.x <= WORDS_INSET.x
    && p.dt - reach.y <= WORDS_INSET.y && p.db - reach.y <= WORDS_INSET.y;
}

/** The outline's last step: the mask in white, the paper's own. */
const MASK = '<feFlood flood-color="#fff"/><feComposite in2="m" operator="in"/>';

/**
 * The outline's SVG: the paper's recipe with no box and no dark, character for character. `end` is its last step alone.
 * @param {Pick<ReturnType<typeof paramsOf>, 'seed'|'dl'|'dr'|'dt'|'db'|'fx'|'fy'|'slope'|'amp'|'oct'>} p
 * @param {string} [end]
 */
export function svg(p, end = MASK) {
  const k2 = p.slope, k3 = 2 * p.amp * p.slope, k4 = p.slope * (-0.5 - p.amp) + 0.5;
  const g = (id, x1, y1, x2, y2) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0"/><stop offset="1" stop-opacity="0"/></linearGradient>`;
  const noise = `<feTurbulence type="fractalNoise" baseFrequency="${p.fx} ${p.fy}" numOctaves="${p.oct}" seed="${p.seed}" result="n"/>`;
  const shape = '<g mask="url(#y)"><rect width="100%" height="100%" fill="#fff" mask="url(#x)"/></g>';
  const filter = `<filter id="f" filterUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">`
    + noise
    + '<feComposite in="SourceGraphic" in2="SourceGraphic" operator="arithmetic" k1="-4" k2="4" k3="0" k4="0" result="e"/>'
    + '<feComposite in="e" in2="n" operator="arithmetic" k1="1" k2="-0.5" k3="0" k4="0.5" result="q"/>'
    + `<feComposite in="SourceGraphic" in2="q" operator="arithmetic" k1="0" k2="${k2.toFixed(4)}" k3="${k3.toFixed(4)}" k4="${k4.toFixed(4)}" result="m0"/>`
    + `<feComponentTransfer in="m0" result="m"><feFuncA type="table" tableValues="${ease(p.slope)}"/></feComponentTransfer>`
    + `${end}</filter>`;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><defs>'
    + g('l', 0, 0, p.dl, 0) + g('r', 0, 0, -p.dr, 0) + g('t', 0, 0, 0, p.dt) + g('b', 0, 0, 0, -p.db)
    + '<mask id="x" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="#fff"/>'
    + `<rect width="${p.dl}" height="100%" fill="url(#l)"/><svg x="100%" overflow="visible"><rect x="-${p.dr}" width="${p.dr}" height="100%" fill="url(#r)"/></svg></mask>`
    + '<mask id="y" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="#fff"/>'
    + `<rect width="100%" height="${p.dt}" fill="url(#t)"/><svg y="100%" overflow="visible"><rect y="-${p.db}" width="100%" height="${p.db}" fill="url(#b)"/></svg></mask>`
    + filter
    + `</defs><g filter="url(#f)">${shape}</g></svg>`;
}

/**
 * THE FAINT BLOT, A WASH THAT HAS DRIED (the owner, 2026-12-23, after two example pictures: behind every choice that is not
 * chosen, so that whoever looks for a button finds its shape and whoever reads does not notice it). The strengths of the
 * picture the owner approved: the inside darkens the paper by about 1 part in 100, the thin rim by about 2.
 *   ink          the chosen blot's own black (`--oc-btn-blotchosen`), as an image must write it
 *   fill, rim    how much of it lies inside, and how much more on the rim
 *   rimMore      the rim where more contrast is asked for (prefers-contrast: more)
 *   level        the outline is cut at one level of its alpha: a steep line of this slope and intercept
 *   inset        how far inside its image the line always stays, in px, whatever the noise (measured over 400 numbers at 5
 *                sizes; e2e/blot-faint.spec.js holds the overlap): two images may
 *                overlap by twice this and their rims never cross
 * @typedef {{ readonly ink: string, readonly fill: number, readonly rim: number, readonly rimMore: number, readonly level: readonly number[], readonly inset: number }} FaintWash
 * @type {FaintWash}
 */
export const FAINT = Object.freeze({ ink: '#1B1408', fill: 0.008, rim: 0.028, rimMore: 0.056, level: Object.freeze([9, -3.1]), inset: 2 });
/** BY NIGHT (styles/night.css) the paper is dark, so the wash that has dried is a breath LIGHTER than it (the owner, 2026-12-25: "an
 *  Appropriate dark mode light background ink blot counterpart the invisible unless looked for kind"): its ink is the night's own
 *  chosen blot (lib/blotDeal.js reads it off the page), its amounts are set so that the inside and the rim stand off the dark paper by
 *  the same step to the eye as by day (e2e/blot-faint.spec.js measures both).
 *  @type {FaintWash} */
export const FAINT_NIGHT = Object.freeze({ ...FAINT, fill: 0.012, rim: 0.025, rimMore: 0.052 });

/**
 * The faint blot of an outline's own parameters: the same outline as `svg(p)` draws, dried.
 * @param {ReturnType<typeof paramsOf>} p
 * @param {number} [rim]
 * @param {FaintWash} [wash] the day's or the night's, its ink with it
 */
export function faintSvg(p, rim, wash = FAINT) {
  const [slope, intercept] = wash.level;
  const ink = [1, 3, 5].map((i) => `0 0 0 0 ${+(parseInt(wash.ink.slice(i, i + 2), 16) / 255).toFixed(3)}`).join(' ');
  const lay = (from, amount, to) => `<feColorMatrix in="${from}" values="${ink} 0 0 0 ${amount} 0" result="${to}"/>`;
  return svg(p, `<feComponentTransfer in="m"><feFuncA type="linear" slope="${slope}" intercept="${intercept}"/></feComponentTransfer>`
    + '<feGaussianBlur stdDeviation=".35" result="s"/><feMorphology operator="erode" radius=".9"/><feGaussianBlur stdDeviation=".9" result="i"/>'
    + '<feComposite in="s" in2="i" operator="out" result="r"/>'
    + `${lay('s', wash.fill, 'a')}${lay('r', rim ?? wash.rim, 'b')}<feMerge><feMergeNode in="a"/><feMergeNode in="b"/></feMerge>`);
}

/** The image as a CSS url: the SVG, its quotes turned single and the few characters a url() cannot hold escaped. */
export const urlOf = (s) => `url("data:image/svg+xml,${s.replace(/"/g, '\'').replace(/[<>#%{}]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase())}")`;

/**
 * NUMBERS PASSED OVER (the chair, 2026-12-25): at the width its words give the button, the noise of such a number rises toward the end as fast
 * as the band falls, and the ink ends in an upright cut with a pale strip beside it. The outline cannot know its width when it is dealt, so a
 * number found so stands here by its noise seed and is dealt again by the fixed rule. Found by measuring both ends of every painted blot on
 * the site's pages at 1440 and 402 px, at the size each is drawn. @type {Readonly<Record<string, readonly number[]>>}
 */
export const PASSED = Object.freeze({
  calm: Object.freeze([1238 /* "Forge your first settlement" */, 7228 /* "Forge a settlement" */, 6158 /* "Dark" */, 88450 /* "Request a chair" */]),
  tight: Object.freeze([]),
});

/**
 * Deals a family's outline for a key: the number is FNV-1a of the key; a number whose bands would lay the words in the fade,
 * that is passed over, or whose noise seed is in `taken`, is dealt again from `<key>#<i>` for i = 1, 2, ... (a fixed rule, so the same key always
 * gets the same outline). Returns the number, its parameters and the image's url.
 * @param {'calm'|'tight'} family
 * @param {string} key
 * @param {Set<number>} [taken] noise seeds already worn on the page
 */
export function deal(family, key, taken) {
  for (let i = 0; i < 1000; i++) {
    const n = fnv(i === 0 ? key : `${key}#${i}`);
    const p = paramsOf(family, n);
    if (!coversWords(family, p) || PASSED[family].includes(p.seed) || (taken && taken.has(p.seed))) continue;
    if (taken) taken.add(p.seed);
    return { n, p, url: urlOf(svg(p)) };
  }
  throw new Error(`blot outlines: no number of ${family} covers the words for ${key}`);
}
