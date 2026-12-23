/**
 * forge-sample/counts.mjs: what a block of rows leaves behind: counts by their names, faults with their first ten rows, the slowest rows and
 * the sentences seen most. Two of them are added to one, so a million rows need no more room than a thousand.
 */
import { binOf, edgeOf } from './bins.mjs';

const SENTENCES = 6000; const SLOWEST = 20; const FIRST = 10;

export const empty = () => ({ rows: 0, counts: /** @type {Record<string, number>} */ ({}), faults: /** @type {Record<string, any>} */ ({}), slow: /** @type {any[]} */ ([]), sentences: /** @type {Record<string, any>} */ ({}), spreads: /** @type {Record<string, Record<string, any>>} */ ({}), same: /** @type {Record<string, Record<string, number>>} */ ({}) });
/** @typedef {ReturnType<typeof empty>} Counts */

/** @param {Counts} c */
export function counter(c) {
  const add = (/** @type {string} */ name, n = 1) => { c.counts[name] = (c.counts[name] || 0) + n; };
  return {
    add,
    /** A figure whose mean is wanted: its sum and how many. */
    mean: (/** @type {string} */ name, /** @type {any} */ v) => { if (Number.isFinite(v)) { add(`${name}|sum`, v); add(`${name}|n`); } },
    /** One value of a figure in a group: how many, their sum, the sum of their squares, and how many in each bin. @param {string} group @param {string} figure @param {any} v */
    spread: (group, figure, v) => {
      if (!Number.isFinite(v)) return;
      const s = (c.spreads[group] ??= {})[figure] ??= [0, 0, 0, {}]; const b = binOf(figure, v);
      s[0] += 1; s[1] += v; s[2] += v * v; s[3][b] = (s[3][b] || 0) + 1;
    },
    /** One settlement's answer to a question whose answers are to be compared between settlements. @param {string} what @param {string} answer */
    same: (what, answer) => { const s = c.same[what] ??= {}; s[answer] = (s[answer] || 0) + 1; },
    /** One row's faults of one step, each kind once for the row. @param {Array<[string, string]>} found @param {{ row: number, size: string, sample: string, step: string }} at */
    faults: (found, { row, size, sample, step }) => {
      const kinds = new Map();
      for (const [kind, words] of found) { const k = kinds.get(kind); if (k) k.n += 1; else kinds.set(kind, { n: 1, words }); }
      for (const [kind, { n, words }] of kinds) {
        const f = c.faults[kind] ??= { times: 0, rows: 0, sizes: {}, samples: {}, steps: {}, first: [] };
        f.times += n; f.steps[step] = (f.steps[step] || 0) + n;
        if (f.last !== row) { f.last = row; f.rows += 1; f.sizes[size] = (f.sizes[size] || 0) + 1; f.samples[sample] = (f.samples[sample] || 0) + 1; }
        if (f.first.length < FIRST && !f.first.some((/** @type {any} */ x) => x.row === row)) f.first.push({ row, step, words });
      }
    },
    slow: (/** @type {any} */ row) => { c.slow.push(row); if (c.slow.length > SLOWEST * 4) c.slow = c.slow.sort((a, b) => b.ms - a.ms).slice(0, SLOWEST); },
    /** The sentences one settlement prints, each once. @param {Map<string, string>} seen the sentence and the chapter */
    sentences: (seen) => {
      for (const [text, from] of seen) { const s = c.sentences[text]; if (s) s.n += 1; else c.sentences[text] = { n: 1, from }; }
    },
  };
}
/** The sentences seen least are let go: those left were seen at least as often as any let go. @param {Record<string, any>} s @param {number} room */
function trimmed(s, room) {
  const rows = Object.entries(s); if (rows.length <= room) return s;
  return Object.fromEntries(rows.sort((a, b) => b[1].n - a[1].n || (a[0] < b[0] ? -1 : 1)).slice(0, room));
}
/** How often two settlements answer alike, and the answers given most. @param {Counts} c */
export const variety = (c) => Object.fromEntries(Object.entries(c.same).map(([what, answers]) => {
  const rows = Object.entries(answers); const given = rows.reduce((n, [, m]) => n + m, 0);
  return [what, { given, different: rows.length, 'pairs alike': rows.reduce((n, [, m]) => n + (m * (m - 1)) / 2, 0), most: rows.filter(([, m]) => m > 1).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 50) }];
}));
/** Read off the bins: the value a share of the settlements lies under, even within a bin. @param {string} figure @param {any} s @param {number} part */
function under(figure, [n, , , bins], part) {
  let left = n * part;
  for (const b of Object.keys(bins).map(Number).sort((x, y) => x - y)) { if (left <= bins[b]) return edgeOf(figure, b, left / bins[b]); left -= bins[b]; }
  return NaN;
}
/** The figures of every group as they are read. @param {Counts} c */
export const read = (c) => Object.fromEntries(Object.entries(c.spreads).map(([g, figures]) => [g, Object.fromEntries(Object.entries(figures).map(([k, s]) => {
  const mean = s[1] / s[0]; return [k, [s[0], mean, Math.sqrt(Math.max(0, s[2] / s[0] - mean * mean)), ...[0.01, 0.1, 0.5, 0.9, 0.99].map((p) => under(k, s, p))].map((x) => Number(x.toPrecision(4)))];
}))]));
/** @param {Counts} c @returns {Counts} as it is written down */
export const finished = (c) => ({ ...c, slow: c.slow.sort((a, b) => b.ms - a.ms).slice(0, SLOWEST), sentences: trimmed(c.sentences, SENTENCES), faults: Object.fromEntries(Object.entries(c.faults).map(([k, { last: _last, ...f }]) => [k, f])) });

/** `b` added into `a`. @param {Counts} a @param {Counts} b */
export function addUp(a, b) {
  a.rows += b.rows;
  for (const [k, n] of Object.entries(b.counts)) a.counts[k] = (a.counts[k] || 0) + n;
  for (const [k, f] of Object.entries(b.faults)) {
    const to = a.faults[k] ??= { times: 0, rows: 0, sizes: {}, samples: {}, steps: {}, first: [] };
    to.times += f.times; to.rows += f.rows;
    for (const bag of /** @type {const} */ (['sizes', 'samples', 'steps'])) for (const [x, n] of Object.entries(f[bag])) to[bag][x] = (to[bag][x] || 0) + /** @type {number} */ (n);
    to.first = [...to.first, ...f.first].sort((x, y) => x.row - y.row).slice(0, FIRST);
  }
  for (const [g, figures] of Object.entries(b.spreads ?? {})) for (const [k, [n, sum, sq, bins]] of Object.entries(figures)) {
    const to = (a.spreads[g] ??= {})[k] ??= [0, 0, 0, {}]; to[0] += n; to[1] += sum; to[2] += sq; for (const [x, m] of Object.entries(bins)) to[3][x] = (to[3][x] || 0) + /** @type {number} */ (m);
  }
  for (const [what, answers] of Object.entries(b.same ?? {})) { const to = a.same[what] ??= {}; for (const [x, n] of Object.entries(answers)) to[x] = (to[x] || 0) + n; }
  a.slow = [...a.slow, ...b.slow].sort((x, y) => y.ms - x.ms).slice(0, SLOWEST);
  for (const [text, s] of Object.entries(b.sentences)) { const to = a.sentences[text]; if (to) to.n += s.n; else a.sentences[text] = { ...s }; }
  if (Object.keys(a.sentences).length > SENTENCES * 4) a.sentences = trimmed(a.sentences, SENTENCES * 2);
  return a;
}
