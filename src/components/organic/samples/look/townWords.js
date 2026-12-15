/**
 * samples/look/townWords.js — reading the frozen sample towns' printed words (the LOOK SAMPLES seat, 2026-12-05).
 *
 * A look sample typesets the words the live page prints, not new ones. The two towns
 * (samples/towns/{city,thorp}.town.json, written by tests/design/organicSampleTowns.test.jsx) keep each tab's printed
 * runs: flat ([text, flags]) for Economics, History and the Notes, and as an outline for Overview, Institutions and People
 * (a node is { k, bl?, w?, c }; see that tool's treeOf). These helpers find one entry's words in either form.
 */
import city from '../towns/city.town.json';
import thorp from '../towns/thorp.town.json';

export const TOWNS = Object.freeze({ city, thorp });

const isRun = (x) => Array.isArray(x);

/** Every node (deep, in reading order) whose key is `key` (or passes `key` when it is a function). */
export function nodesOf(tree, key) {
  const want = typeof key === 'function' ? key : (k) => k === key;
  const out = [];
  const visit = (list) => {
    for (const x of list || []) {
      if (isRun(x)) continue;
      if (want(x.k)) out.push(x);
      visit(x.c);
    }
  };
  visit(Array.isArray(tree) ? tree : [tree]);
  return out;
}

export const nodeOf = (tree, key) => nodesOf(tree, key)[0] || null;

/** The runs under a node or a list, flattened in reading order. */
export function runsOf(tree) {
  const out = [];
  const visit = (list) => { for (const x of list || []) { if (isRun(x)) out.push(x); else visit(x.c); } };
  visit(Array.isArray(tree) ? tree : [tree]);
  return out;
}

/** The node's own runs (its direct children that are runs, not those of its child nodes). */
export const ownRuns = (node) => (node?.c || []).filter(isRun);

/** The text of a node or a list, its runs joined by a space. */
export const wordsOf = (tree) => runsOf(tree).map((r) => r[0]).join(' ');

export const hasFlag = (run, f) => (run[1] || '').includes(f);

/** Split a flat run list into sections at each heading run (flag h, other than the fold glyphs and the "?" pill). */
export function sectionsOf(runs, glyphs = ['▲', '▼', '?']) {
  const out = [{ head: null, runs: [] }];
  for (const r of runs) {
    if (hasFlag(r, 'h') && !glyphs.includes(r[0])) out.push({ head: r[0], runs: [] });
    else if (!(hasFlag(r, 'h') && glyphs.includes(r[0]))) out[out.length - 1].runs.push(r);
  }
  return out;
}

/** Deterministic thousands separator (no toLocaleString: the golden must not read the host's locale). */
export const commas = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/**
 * Whole-number shares of the rows a page prints, summing to 100 (largest remainder). The live helper is another lane's
 * (the FIGURES lane); this one exists only so the players' sample prints shares its own rows give.
 */
export function wholeShares(values) {
  const total = values.reduce((a, b) => a + b, 0);
  if (!total) return values.map(() => 0);
  const raw = values.map((v) => (v * 100) / total);
  const floor = raw.map(Math.floor);
  let left = 100 - floor.reduce((a, b) => a + b, 0);
  const order = raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (const [, i] of order) { if (left <= 0) break; floor[i] += 1; left -= 1; }
  return floor;
}
