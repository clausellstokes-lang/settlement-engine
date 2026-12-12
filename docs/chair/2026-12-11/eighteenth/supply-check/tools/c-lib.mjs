/**
 * c-lib.mjs (SUPPLY CHECK 1): the one reader of the run's file, shared by the measures. Changes nothing.
 */
import { readFileSync, writeFileSync } from 'node:fs';

/** @param {string} path @returns {{ head: any, towns: any[] }} */
export function load(path) {
  const rows = readFileSync(path, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const head = rows.find((r) => r.head) || null;
  return { head, towns: rows.filter((r) => !r.head) };
}
export const TIERS = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
/** The median as a3-run takes it (the lower middle). @param {number[]} xs */
export const median = (xs) => { const v = [...xs].sort((x, y) => x - y); return v.length ? v[Math.floor((v.length - 1) / 2)] : 0; };
/** @param {Map<string, number>} m @param {string} k @param {number} [n] */
export const inc = (m, k, n = 1) => m.set(k, (m.get(k) || 0) + n);
/** @param {Map<string, number>} m */
export const desc = (m) => [...m].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0));
/** The tables' commits, known by the recipes' sha256 (the goods are the same in both). */
const TABLES_BY_RECIPES_SHA = Object.freeze({ af9cb068dc4d: 'K-tables 1 `d95705a9df6a38209f0befee842b344c7c4a4a05`', ba186bfc2089: 'K-tables 2 `da24980bda8f0e0f69debd063aa45bc35de958d9`' });
/** A pinned table file: the head names the tables' sha and the tool. */
export function pin(out, title, head, tool, body) {
  const t = head?.tables || {};
  const which = TABLES_BY_RECIPES_SHA[String(t['src/data/supplyRecipes.js']).slice(0, 12)] || 'tables of an unnamed sha';
  const lines = [`# ${title}`, '', `By \`tools/${tool}\` over the one run's file (the census's 720 births), on ${which} in the worktree (sha256 goods ${String(t['src/data/supplyGoods.js']).slice(0, 12)}, recipes ${String(t['src/data/supplyRecipes.js']).slice(0, 12)}); the run at ${head?.at ?? '?'}.`, '', ...body];
  writeFileSync(out, lines.join('\n') + '\n');
  return lines.length;
}
