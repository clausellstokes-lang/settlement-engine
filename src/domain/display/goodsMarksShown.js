/**
 * domain/display/goodsMarksShown.js: THE MARKS ON GOODS, FOR EVERY SURFACE (2026-12-26). The Economics tab marks a good
 * that is brought in and sold on, a good the land gives too little of and a good the settlement cannot do without. The
 * tests behind the marks stood beside the tab (`components/new/tabs/economicsView.js`, which hands them on to its
 * readers); the printed dossier says the same marks and may read nothing of src/components, so they stand here.
 *
 *   isTransit(line)                  an export that was brought in and is sold on
 *   isTerrainCritical(line, list)    an import the land gives too little of; `list` is `terrainCriticalsShown`
 *   isNecessity(line, economy)       an import the settlement cannot do without
 *   terrainCriticalsShown(s, trade)  THE LIST THE TAB READS, whole: the land's own critical needs, and a raw good that
 *                                    is both won here and brought in. `terrainCriticalsOf` alone misses the second half.
 *   shownCriticalsOf(list, imports)  those of the list that an import on the page meets: the key's line stands where one is
 *
 * On the tab a good the land gives too little of takes that mark, and "cannot do without" stands only on a good without it.
 *
 * Display only: the record's lists do not change. Pure: no randomness, no clock, no write.
 */
import { rawGoodsWonHereToo } from '../supply/broughtIn.js';

/** Whether one name holds the other, in any case of letters. @param {string} a @param {string} b */
const meets = (a, b) => a.toLowerCase().includes(b.toLowerCase()) || b.toLowerCase().includes(a.toLowerCase());

/** @param {string} e an export as the page's list holds it @returns {boolean} */
export const isTransit = (e) => e.includes('(transit)');

/**
 * The land's critical needs as the record holds them.
 * @param {{ resourceAnalysis?: unknown } | null | undefined} s the record @returns {string[]}
 */
export function terrainCriticalsOf(s) {
  const res = /** @type {{ imports?: string[] | { critical?: string[] } | null } | null | undefined} */ (s?.resourceAnalysis);
  if (!res || Array.isArray(res.imports)) return [];
  return res.imports?.critical || [];
}

/**
 * The goods the land gives too little of: its critical needs, and a raw good on both lists.
 * @param {{ resourceAnalysis?: unknown } | null | undefined} s the record
 * @param {{ arriving: ReadonlyArray<string>, local: ReadonlyArray<string> }} trade `tradeListDisplay.js :: tradeListsAsPrinted`
 * @returns {string[]}
 */
export function terrainCriticalsShown(s, { arriving, local }) {
  return [...terrainCriticalsOf(s), ...rawGoodsWonHereToo(arriving, local)];
}

/** @param {ReadonlyArray<string>} terrainCriticals @param {ReadonlyArray<string>} shownImports @returns {string[]} */
export function shownCriticalsOf(terrainCriticals, shownImports) {
  return terrainCriticals.filter((tc) => shownImports.some((imp) => meets(imp, tc)));
}

/** @param {string} imp @param {ReadonlyArray<string>} terrainCriticals @returns {boolean} */
export const isTerrainCritical = (imp, terrainCriticals) => terrainCriticals.some((tc) => meets(imp, tc));

/** @param {string} imp @param {{ necessityImports?: ReadonlyArray<string> | null } | null | undefined} eco @returns {boolean} */
export const isNecessity = (imp, eco) => !!eco?.necessityImports?.some((x) => imp.toLowerCase().includes(x.toLowerCase()));
