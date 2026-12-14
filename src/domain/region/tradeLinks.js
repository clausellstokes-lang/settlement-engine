/**
 * tradeLinks — good-level cross-settlement trade reconciliation (§14 Phase 3b).
 *
 * At generation a settlement may be created with an imported NEIGHBOUR. This
 * resolves the actual trade between them at the level of individual goods, using
 * the canonical goods normalizer so variant spellings / categories line up
 * (e.g. our "Raw dragonbone" import matches the neighbour's "Dragonbone" export):
 *
 *   - We IMPORT a good the neighbour EXPORTS  → inbound link (sourced from them)
 *   - We EXPORT a good the neighbour IMPORTS  → outbound link (sold to them)
 *
 * Pure + deterministic; no rng, no store. Empty when there's no neighbour, the
 * relationship is hostile/suppressed, or there's no overlap — so it never
 * perturbs a settlement generated without a neighbour.
 */
// ENGINE STEP 6 unit 2 (a), the chair's principle (E-141 point 5 (a)): an entry that names a good is read as its goods, keyed
import { catalogueGoodsIntersect } from '../supply/listEntryGoods.js';
import { finishedGoodsCategoryOf } from '../../data/finishedGoodsCategory.js';

// Relationships under which the settlements don't openly trade goods.
// (Typed to accept `string | undefined` so a profile with no relationshipType
// can be probed directly — `.has(undefined)` is simply false.)
// Exported as the single source of the hostile-no-trade rule so the discovery
// layer honors the same predicate generation-time trade uses, rather than a
// divergent floor. [domain-events-region-6]
/** @type {Set<string | undefined>} */
export const NO_TRADE_RELATIONSHIPS = new Set(['hostile']);

/** @typedef {{good: string, goodId: string, direction: string, partner: string, viaNeighbour: boolean, viaCategory?: boolean}} TradeLink */

/**
 * Good-level cross-settlement trade with the imported neighbour. Two matchers:
 *   1. canonical good id (goodsCatalog) — same good on both sides;
 *   2. CATEGORY bridge — a finished-goods demand category (military/etc.) we
 *      supply matches one the neighbour trades, so a specific custom good
 *      (Dragonbone Greatswords, satisfies:military) fills a neighbour's generic
 *      "Advanced weapons and armour" demand. Our side's category comes from
 *      opts.satisfiesOf (a custom good's declared `satisfies`) falling back to
 *      the label's own category; the neighbour's from its labels.
 * @param {string[]} exportsList - this settlement's primaryExports
 * @param {string[]} importsList - this settlement's primaryImports
 * @param {{name?:string, relationshipType?:string, primaryExports?:string[], primaryImports?:string[], dynamics?:{economyMode?:string}}} neighbourProfile
 * @param {{satisfiesOf?:(label:string)=>(string|null)}} [opts]
 * @returns {Array<{good:string, goodId:string, direction:string, partner:string, viaNeighbour:boolean, viaCategory?:boolean}>}
 */
export function deriveTradeLinks(exportsList, importsList, neighbourProfile, opts = {}) {
  const np = neighbourProfile;
  if (!np || !np.name) return [];
  if (NO_TRADE_RELATIONSHIPS.has(np.relationshipType) || np.dynamics?.economyMode === 'suppress') return [];

  /** @type {TradeLink[]} */
  const links = [];
  const seen = new Set(); // `${direction}:${goodLabelLower}` so the two matchers don't duplicate

  /** @type {(good: string, goodId: string, direction: string, viaCategory: boolean) => void} */
  const push = (good, goodId, direction, viaCategory) => {
    const key = `${direction}:${String(good).toLowerCase()}`;
    if (seen.has(key)) return;
    seen.add(key);
    links.push({ good, goodId, direction, partner: /** @type {string} */ (np.name), viaNeighbour: true, ...(viaCategory ? { viaCategory: true } : {}) });
  };

  // 1) canonical good id — same good traded both ways.
  for (const m of catalogueGoodsIntersect(importsList || [], np.primaryExports || [])) push(m.sourceLabel, m.id, 'import', false);
  for (const m of catalogueGoodsIntersect(exportsList || [], np.primaryImports || [])) push(m.sourceLabel, m.id, 'export', false);

  // 2) category bridge — one link per category per direction.
  // IT READS THE LABEL, BY RULING (ENGINE STEP 15, (a5); the chair's ruling of 19:45 UTC on 2026-12-13, N-76): the
  // category is the demand a list's line words, not a fact of the good, so it is never re-keyed by the good's printed
  // name. Measured over the 720, the two read apart for 27 entries, some by a short name's spelling alone ("Timber"
  // held by a maritime label). Held by tests/domain/region/tradeLinks.test.js ("THE BRIDGE READS THE LABEL").
  const ourCat = (/** @type {string} */ label) => (opts.satisfiesOf && opts.satisfiesOf(label)) || finishedGoodsCategoryOf(label);
  const neighExportCats = new Set((np.primaryExports || []).map(finishedGoodsCategoryOf).filter(Boolean));
  const neighImportCats = new Set((np.primaryImports || []).map(finishedGoodsCategoryOf).filter(Boolean));
  const usedCat = new Set(); // `${direction}:${cat}` — one bridged link per category/direction
  for (const g of (importsList || [])) {
    const c = ourCat(g);
    if (c && neighExportCats.has(c) && !usedCat.has(`import:${c}`)) { usedCat.add(`import:${c}`); push(g, `category.${c}`, 'import', true); }
  }
  for (const g of (exportsList || [])) {
    const c = ourCat(g);
    if (c && neighImportCats.has(c) && !usedCat.has(`export:${c}`)) { usedCat.add(`export:${c}`); push(g, `category.${c}`, 'export', true); }
  }

  return links;
}

export default deriveTradeLinks;
