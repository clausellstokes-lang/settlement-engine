/**
 * scripts/lib/nightWax.mjs: THE WAX OF THE SEAL BY NIGHT (the owner, 2026-12-26: "turn the darkmode crimson seal into the blue for both the card
 * and the site ... that also includes the animation and logo in darkmode for the site and the plaque").
 *
 * The painting's own seal in another wax: every pixel keeps its light and its place, and only its hue is turned, from crimson to the blue of
 * the night arrow's twine, fuller and a little lighter than the twine is. The turn is made in OKLCH, where a colour's light, its fullness and
 * its hue stand apart, so the pressed sign, the lip and the gloss read as they do by day. The gloss is nearly white and stays so.
 *
 * No picture model draws anything here. Pure ESM, no imports.
 */

/** The hue of the painted wax, the hue it is turned to, how much of the painting's own play between two hues is kept, how full and how light it is. */
export const NIGHT_WAX = Object.freeze({ from: 25, to: 258, play: 0.4, full: 0.6, lift: 1.07 });

const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const coded = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

/** @param {number[]} rgb 0 to 255 @returns {[number, number, number]} light, fullness, hue in degrees */
export const toLch = ([r, g, b]) => {
  const [R, G, B] = [r, g, b].map((v) => linear(v / 255));
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const Bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, Bb), (Math.atan2(Bb, A) * 180) / Math.PI];
};

/** @param {number} L @param {number} C @param {number} h @returns {number[]} linear light, may leave 0 to 1 */
const fromLch = (L, C, h) => {
  const a = C * Math.cos((h * Math.PI) / 180), b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
};

/**
 * A pixel of the red wax in blue wax.
 * @param {number[]} rgb 0 to 255
 * @param {{ from: number, to: number, play: number, full: number, lift: number }} [turn] the wax's own turn, or another red thing's
 * @returns {number[]} 0 to 255
 */
export const nightWax = (rgb, turn = NIGHT_WAX) => {
  const { from, to, play, full, lift } = turn;
  const [L, C, h] = toLch(rgb);
  const off = ((h - from + 540) % 360) - 180;
  const hue = to - Math.max(-60, Math.min(60, off)) * play;
  let c = C * full;
  let out = fromLch(Math.min(1, L * lift), c, hue);
  // a colour no screen has gives up fullness, never light
  for (let step = 0; step < 24 && out.some((v) => v < -0.0005 || v > 1.0005); step += 1) { c *= 0.92; out = fromLch(Math.min(1, L * lift), c, hue); }
  return out.map((v) => 255 * coded(Math.max(0, Math.min(1, v))));
};
