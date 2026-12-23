/**
 * forge-sample/bins.mjs: the fixed bins of every figure, at most forty, so that blocks add up. A whole figure of narrow bins has one value to a
 * bin; what lies beyond the last bin is counted in it.
 */
/** @type {Record<string, [number, number]>} where the first bin begins, and how wide each is */
const BINS = {
  institutions: [0, 4], people: [0, 4], prosperity: [0, 1], 'economy output': [0, 2.5], 'food in hand': [0, 0.05], 'safety ratio': [0, 0.3], exports: [0, 2], imports: [0, 1],
  'houses of the economy': [0, 1], 'houses of arms': [0, 1], 'houses of magic': [0, 1], 'houses of religion': [0, 1], 'houses of crime': [0, 1], services: [0, 7], crises: [0, 1], powers: [0, 1],
  ties: [0, 4], quarrels: [0, 1], age: [0, 50], events: [0, 1], tensions: [0, 1], 'last power': [0, 1], 'head count in its range': [0, 0.05], 'women named': [0, 2], 'women first in a power': [0, 1], 'a woman in the seat': [0, 1],
  'roles that stand twice': [0, 1], 'members of a power': [0, 1], 'ties of a person': [0, 1], 'quarrels of a person': [0, 1],
};
const MOST = 40; const HUNDRED = /** @type {[number, number]} */ ([0, 2.5]);
/** Half a doubling to a bin: five people and half a million on one line. */
const doubling = (/** @type {string} */ figure) => figure === 'population';
const rowOf = (/** @type {string} */ figure) => BINS[figure] ?? (figure.startsWith('members of ') ? /** @type {[number, number]} */ ([0, 1]) : HUNDRED);
/** @param {string} figure @param {number} v */
export const binOf = (figure, v) => { const [lo, wide] = rowOf(figure); return Math.max(0, Math.min(MOST - 1, Math.floor(doubling(figure) ? 2 * Math.log2(Math.max(1, v)) : (v - lo) / wide + 1e-9))); };
/** The value a part of the way through a bin; a figure of whole bins is its own value. @param {string} figure @param {number} b @param {number} part */
export const edgeOf = (figure, b, part) => { const [lo, wide] = rowOf(figure); return doubling(figure) ? 2 ** ((b + part) / 2) : wide === 1 ? lo + b : lo + (b + part) * wide; };
export const legend = () => ({ 'every other figure': HUNDRED, population: 'bin b begins at 2 to the power of b/2', ...BINS });
