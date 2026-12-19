/**
 * domain/townEdit/tradeGoodsHeld.js: THE TOWN'S TRADE GOODS, EACH WITH ITS SOURCE (TOWN FIT 2, unit F7, as the chair
 * ruled at 22:27 UTC on 2026-12-18).
 *
 * Every export and every import the saved record holds (`economicState.primaryExports`, `primaryImports`), each with every
 * source the record shows for it, the first being the one a page names. Read from the record alone and from the
 * simulator's own draw-free writers asked again (`finishedGoodsDemand.js`), never by a draw. The goods catalogue's folding
 * (`goodsCatalog.js :: subsumeTradeGoods`) renames a label to another of the same catalogue good, so a source is matched
 * by its words or by its catalogue good (the folding read backwards). A good whose source cannot be found is returned
 * with the source `unknown`, never dropped. Draws nothing and changes nothing.
 */
import { RESOURCE_DATA } from '../../data/goods/identity.js';
import { UPSTREAM_IMPORT_LABELS } from '../../data/supplyLineTables.js';
import { computeFinishedGoodsDemand } from '../../generators/economy/finishedGoodsDemand.js';
import { GRAIN_TOP_UP } from '../../generators/economy/primaryTradeLists.js';
import { resourceShortageImport } from '../resourceSemantics.js';
import { exactGoodId } from '../region/goodsCatalog.js';
import { IMPORT_WORD } from '../facts/houseKinds.js';
import { exportWriterInputs } from './goodFit.js';

/**
 * @typedef {{ label: string, sources: string[] }} HeldGood
 */

/** The sources of an export, in the order they are tried. */
export const EXPORT_SOURCES = Object.freeze(['maker', 'transit', 'land', 'chain', 'service', 'military', 'house-demand', 'unknown']);
/** The sources of an import, in the order they are tried. */
export const IMPORT_SOURCES = Object.freeze([
  'maker', 'necessity', 'missing-resource', 'feeder-line', 'powers-want', 'house-demand', 'house-input', 'spent-land', 'size-lines',
  'unknown',
]);

// The size's structural imports, as `computeActiveChains.js :: deriveImportsFromChains` writes them (its step 4); that
// function keeps them inline, so their words are read here as written there.
const SIZE_LINES = Object.freeze(['Bulk grain and foodstuffs', 'Luxury textiles and exotic goods', 'Bulk raw materials and agricultural goods']);
// The military services export of `economicState.js` (Stage 5), whose labels begin so.
const MILITARY = /^(military|mercenary) services\b/i;

const MARK = /\s*\((transit|naval route only|taxed by occupation)\)$/i;
const fold = (/** @type {unknown} */ s) => String(s ?? '').toLowerCase().replace(MARK, '').trim();
/** @param {string} s the label without a trailing bracket, for the catalogue's exact match */
const bare = (s) => String(s).replace(/\s*\([^)]*\)$/, '');

/**
 * A set of labels that a held label matches by its words or by its catalogue good.
 * @param {Iterable<string>} labels
 */
function matcher(labels) {
  const words = new Set();
  const goods = new Set();
  for (const l of labels) {
    if (!l) continue;
    words.add(fold(l));
    const id = exactGoodId(bare(l));
    if (id) goods.add(id);
  }
  return (/** @type {string} */ held) => words.has(fold(held)) || (() => { const id = exactGoodId(bare(held)); return !!id && goods.has(id); })();
}

/**
 * THE TOWN'S TRADE GOODS, EACH WITH ITS SOURCES.
 * @param {Record<string, any>} town a saved town record (read, never changed)
 * @returns {{ exports: HeldGood[], imports: HeldGood[] }}
 */
export function tradeGoodsHeld(town) {
  const w = exportWriterInputs(town);
  const eco = (town && typeof town.economicState === 'object' && town.economicState) || {};
  const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.map(String) : []);
  const forced = Object.entries(w.toggles || {}).filter(([, v]) => v && v.force).map(([k]) => k.replace(/^.*?_(good|import)_/, ''));
  const demand = computeFinishedGoodsDemand(w.tier, w.tradeRoute, w.institutions, w.nearbyResources, [], []);

  /** @type {Record<string, (label: string) => boolean>} */
  const exportTests = {
    maker: matcher(forced),
    transit: (l) => /\(transit\)$/i.test(l),
    land: matcher(w.nearbyResources.flatMap((rk) => /** @type {Record<string, { tradeGoods?: string[] }>} */ (/** @type {unknown} */ (RESOURCE_DATA))[rk]?.tradeGoods || [])),
    chain: matcher(w.activeChains.flatMap((c) => list(c.outputs))),
    service: matcher(list((eco.institutionalServices || []).map((/** @type {any} */ s) => s?.exportLabel).filter(Boolean))),
    military: (l) => MILITARY.test(l),
    'house-demand': matcher(demand.nativeExportsAdded),
  };
  /** @type {Record<string, (label: string) => boolean>} */
  const importTests = {
    maker: matcher(forced),
    necessity: matcher([...list(eco.necessityImports), GRAIN_TOP_UP]),
    'missing-resource': matcher(list((eco.tradeDependencies || []).map((/** @type {any} */ d) => String(d?.resource || '').split(/\s*[+/]\s*/)[0]))),
    'feeder-line': matcher(Object.values(UPSTREAM_IMPORT_LABELS)),
    'powers-want': matcher(list(eco.factionWants)),
    'house-demand': matcher(demand.nativeImportsAdded),
    // A house whose material is brought in (`resourceGenerator.js`, in the list's own words `houseKinds.js :: IMPORT_WORD`).
    'house-input': matcher(Object.values(IMPORT_WORD)),
    'spent-land': matcher(/** @type {string[]} */ (w.depletedResources.map((r) => resourceShortageImport(r)).filter(Boolean))),
    'size-lines': matcher(SIZE_LINES),
  };
  const sourcesOf = (/** @type {Record<string, (label: string) => boolean>} */ tests, /** @type {string} */ label) => {
    const found = Object.entries(tests).filter(([, test]) => test(label)).map(([code]) => code);
    return found.length ? found : ['unknown'];
  };
  return {
    exports: list(eco.primaryExports).map((label) => ({ label, sources: sourcesOf(exportTests, label) })),
    imports: list(eco.primaryImports).map((label) => ({ label, sources: sourcesOf(importTests, label) })),
  };
}
