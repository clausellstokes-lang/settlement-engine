/**
 * domain/townEdit/goodFit.js: THE TRADE GOODS A MAKER PICKS FROM, AND WHETHER A GOOD FITS A TOWN AS AN EXPORT (TOWN FIT 2,
 * unit F7, as the chair ruled at 22:27 UTC on 2026-12-18).
 *
 * THE UNIVERSE is the goods the simulator's export writers can send out: the land's goods (`RESOURCE_DATA[r].tradeGoods`)
 * and the chains' outputs (`SUPPLY_CHAIN_NEEDS`), 248 labels, grouped by the chain's need as the dossier's flow cards
 * group them. A good is placed in the need of the first chain that makes it; a good of the land alone, in the need of
 * the first chain that takes its resource, else with the raw materials.
 *
 * THE FIT ASKS THE DRAW-FREE WRITER AGAIN (`computeActiveChains.js :: deriveExportsFromChains`) on the saved record, one
 * source at a time so that the cap of twelve never hides a good, and reads no state of the town a second time. A reason
 * is a rule that stops the good; THE CAP AND THE FOLDING ARE FACTS, NOT REASONS (the chair's point 3): a good the maker
 * adds always stands, beyond the cap and marked as the maker's. Draws nothing and changes nothing.
 */
import { foldNameMarks } from '../display/nameMarks.js';
import { RESOURCE_DATA } from '../../data/goods/identity.js';
import { SUPPLY_CHAIN_NEEDS } from '../../data/goods/chains.js';
import { deriveExportsFromChains } from '../../generators/computeActiveChains.js';
import { resolveGenerationWorldLaw } from '../../generators/generationContext.js';
import { resolveNativeEconomicInputs } from '../../generators/economy/nativeEconomicInputs.js';
import { computeFinishedGoodsDemand } from '../../generators/economy/finishedGoodsDemand.js';
import { exactGoodId } from '../region/goodsCatalog.js';
import { goodsHeldByFoodRecord, ownFoodGoodsHeldByFoodRecord, isFoodSurplusGood, isProcessedFoodGood } from '../foodSurplus.js';
import { ALL_CATALOG_NAMES } from '../institutions/institutionCategory.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';

/** The needs and the resources, indexed by a key read at run time. */
const NEEDS = /** @type {Record<string, { label?: string, chains?: Array<Record<string, any>> }>} */ (/** @type {unknown} */ (SUPPLY_CHAIN_NEEDS));
const RESOURCES = /** @type {Record<string, { label?: string, tradeGoods?: string[] }>} */ (/** @type {unknown} */ (RESOURCE_DATA));

/**
 * @typedef {{ code: string } & Record<string, unknown>} GoodReason
 * @typedef {{ chainId: string, label: string, need: string, houses: string[], resource: string }} GoodChain
 * @typedef {{ label: string, group: string, groupLabel: string, chains: GoodChain[], resources: string[] }} GoodEntry
 * @typedef {{ label: string, fits: boolean, reasons: GoodReason[], facts: GoodReason[] }} GoodFit
 */

/** The reason codes of an export's fit, in the order a fit lists them. */
export const GOOD_REASON_CODES = Object.freeze([
  'not-in-universe', 'already-held', 'isolated-small', 'under-siege', 'theme', 'no-resource', 'resource-spent',
  'no-house-digs', 'no-house-finishes', 'eats-what-it-grows', 'chain-not-at-work', 'chain-sends-two',
]);
/** The codes of the facts a fit names that never stop an add. */
export const GOOD_FACT_CODES = Object.freeze(['cap', 'folded', 'by-sea-only', 'occupied']);
/** The most goods the export writer sends out (`deriveExportsFromChains`, its last line). */
export const MOST_EXPORTS = 12;

const fold = (/** @type {unknown} */ s) => String(s ?? '').toLowerCase();
/** The words of a search, either apostrophe read as one (row 1243). */
const searchFold = (/** @type {unknown} */ s) => foldNameMarks(fold(s));
/** Whether a good is food, as the food record's own rules hold it. @param {string} label */
const isFood = (label) => isFoodSurplusGood(label) || isProcessedFoodGood(label);

/** @type {GoodEntry[] | null} */
let universeMemo = null;
/**
 * THE UNIVERSE, in the flow cards' order: the needs in `SUPPLY_CHAIN_NEEDS` order, the goods of a need in the order its
 * chains make them, then the land's goods placed by their resource.
 * @returns {GoodEntry[]}
 */
export function goodsUniverse() {
  if (universeMemo) return universeMemo;
  /** @type {Map<string, GoodEntry>} */
  const byLabel = new Map();
  /** @type {GoodChain[]} */
  const chains = [];
  for (const [need, data] of Object.entries(SUPPLY_CHAIN_NEEDS)) {
    for (const chain of data.chains || []) {
      chains.push({ chainId: chain.id, label: chain.label, need, houses: [...(chain.processingInstitutions || [])], resource: String(chain.resource || '') });
    }
  }
  const groupLabel = (/** @type {string} */ need) => String(NEEDS[need]?.label || need);
  for (const [need, data] of Object.entries(SUPPLY_CHAIN_NEEDS)) {
    for (const chain of data.chains || []) {
      for (const out of chain.outputs || []) {
        if (!byLabel.has(out)) byLabel.set(out, { label: out, group: need, groupLabel: groupLabel(need), chains: [], resources: [] });
      }
    }
  }
  for (const [rk, res] of Object.entries(RESOURCE_DATA)) {
    for (const good of res.tradeGoods || []) {
      if (!byLabel.has(good)) {
        const byRes = chains.find((c) => fold(c.resource) === fold(res.label));
        const need = byRes ? byRes.need : 'raw_extraction';
        byLabel.set(good, { label: good, group: need, groupLabel: groupLabel(need), chains: [], resources: [] });
      }
      byLabel.get(good)?.resources.push(rk);
    }
  }
  for (const [need, data] of Object.entries(SUPPLY_CHAIN_NEEDS)) {
    for (const chain of data.chains || []) {
      const entry = chains.find((c) => c.chainId === chain.id && c.need === need);
      for (const out of chain.outputs || []) if (entry) byLabel.get(out)?.chains.push(entry);
    }
  }
  const order = Object.keys(SUPPLY_CHAIN_NEEDS);
  universeMemo = [...byLabel.values()].sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
  return universeMemo;
}

/**
 * The inputs the export writer read when the town was forged, read again from the saved record.
 * @param {Record<string, any>} town a saved town record
 */
export function exportWriterInputs(town) {
  const config = (town && typeof town.config === 'object' && town.config) || {};
  const institutions = liveInstitutions(town); // a ruined house does not count (CURES AFTER 20, R6)
  const tradeRoute = String(config.tradeRouteAccess || 'road');
  const { nearbyResources, depletedResources } = resolveNativeEconomicInputs(config, institutions);
  const eco = (town && typeof town.economicState === 'object' && town.economicState) || {};
  return {
    config,
    tier: String(town?.tier || config.tier || ''),
    tradeRoute,
    institutions,
    nearbyResources: /** @type {string[]} */ (nearbyResources || []),
    depletedResources: /** @type {string[]} */ (depletedResources || []),
    stress: [...(config.stressTypes || []), ...(config.intendedStressTypes || [])],
    toggles: config._goodsToggles || {},
    worldLaw: resolveGenerationWorldLaw(null, config, { tradeRoute }),
    activeChains: /** @type {Array<Record<string, any>>} */ (Array.isArray(eco.activeChains) ? eco.activeChains : []),
    foodRecord: eco.foodSecurity?.foodRecord ?? null,
    exports: /** @type {string[]} */ (Array.isArray(eco.primaryExports) ? eco.primaryExports : []),
  };
}

/**
 * Ask the export writer again, with the town's own inputs but the sources and the state given.
 * @param {ReturnType<typeof exportWriterInputs>} w
 * @param {{ chains?: Array<Record<string, any>>, resources?: string[], institutions?: Array<Record<string, any>>, stress?: string[], foodRecord?: unknown, route?: string }} over
 * @returns {string[]}
 */
function ask(w, over) {
  return deriveExportsFromChains(
    over.chains ?? [], over.resources ?? [], w.tier, over.route ?? w.tradeRoute, over.stress ?? [], {},
    w.depletedResources, over.institutions ?? w.institutions, w.worldLaw, over.foodRecord === undefined ? w.foodRecord : over.foodRecord,
  );
}

/** Every catalogue house, as a roster the writer reads (to ask whether a house is what is missing). */
const EVERY_HOUSE = Object.freeze([...ALL_CATALOG_NAMES].map((name) => Object.freeze({ name })));

/**
 * Could the simulator send this good out from this town by its rules? Draws nothing.
 * @param {Record<string, any>} town a saved town record (read, never changed)
 * @param {string} label a good of the universe (`goodsUniverse`)
 * @param {{ rng?: unknown }} [_options] a source of chance is accepted and never asked
 * @returns {GoodFit}
 */
export function goodFit(town, label, _options = {}) {
  const key = String(label ?? '');
  const entry = goodsUniverse().find((g) => g.label === key);
  if (!entry) return { label: key, fits: false, reasons: [{ code: 'not-in-universe' }], facts: [] };
  const w = exportWriterInputs(town);
  /** @type {GoodReason[]} */
  const reasons = [];
  /** @type {GoodReason[]} */
  const facts = [];
  const plain = (/** @type {string} */ s) => fold(s).replace(/\s*\((transit|naval route only|taxed by occupation)\)$/, '');
  if (w.exports.some((e) => plain(e) === fold(key))) reasons.push({ code: 'already-held' });

  // The town's whole state, as the writer reads it: nothing at all leaves an isolated small town; a siege sends three
  // by sea or none; an occupation sends five.
  const small = ['thorp', 'hamlet', 'village'].includes(w.tier);
  if (w.tradeRoute === 'isolated' && small) reasons.push({ code: 'isolated-small', townSize: w.tier });
  const sieged = w.stress.includes('under_siege');
  if (sieged) {
    const bySea = w.worldLaw?.supportsMaritime?.() ?? w.tradeRoute === 'port';
    if (bySea) facts.push({ code: 'by-sea-only', most: 3 }); else reasons.push({ code: 'under-siege' });
  } else if (w.stress.includes('occupied')) facts.push({ code: 'occupied', most: 5 });
  if (!w.worldLaw.allowsGeneratedContent(key)) reasons.push({ code: 'theme' });

  // Each source alone, in a calm state on a road, so that neither the cap nor the state hides the answer.
  const calm = { route: w.tradeRoute === 'isolated' && small ? 'road' : w.tradeRoute, stress: [] };
  const sent = (/** @type {string[]} */ out) => out.some((o) => plain(o) === fold(key));
  /** @type {GoodReason[]} */
  const sourceReasons = [];
  let sourceFits = false;
  if (entry.resources.length) {
    const spent = entry.resources.filter((rk) => w.depletedResources.includes(rk));
    const held = entry.resources.filter((rk) => w.nearbyResources.includes(rk) && !spent.includes(rk));
    if (!held.length) {
      sourceReasons.push(spent.length ? { code: 'resource-spent', resources: spent } : { code: 'no-resource', resources: [...entry.resources] });
    }
    for (const rk of held) {
      if (sent(ask(w, { ...calm, resources: [rk] }))) { sourceFits = true; break; }
      const food = goodsHeldByFoodRecord([key], w.foodRecord).length === 0 || ownFoodGoodsHeldByFoodRecord([key], rk, w.foodRecord).length === 0;
      if (food) { sourceReasons.push({ code: 'eats-what-it-grows', food: isFood(key) }); continue; }
      // A house is missing: where the resource sends nothing at all here, but would with every house, it is the house
      // that digs it; where it sends other goods, the house that finishes this one.
      const any = ask(w, { ...calm, resources: [rk] }).length > 0;
      const withAll = sent(ask(w, { ...calm, resources: [rk], institutions: [...w.institutions, ...EVERY_HOUSE] }));
      if (withAll) sourceReasons.push({ code: any ? 'no-house-finishes' : 'no-house-digs', resource: rk });
    }
  }
  if (!sourceFits && entry.chains.length) {
    const atWork = w.activeChains.filter((c) => entry.chains.some((e) => e.chainId === c.chainId));
    if (!atWork.length) sourceReasons.push({ code: 'chain-not-at-work', chains: entry.chains.map((c) => c.chainId) });
    for (const chain of atWork) {
      if (sent(ask(w, { ...calm, chains: [chain], resources: w.nearbyResources }))) { sourceFits = true; break; }
      if (!chain.exportable) { sourceReasons.push({ code: 'chain-not-at-work', chains: [chain.chainId] }); continue; }
      const held = ownFoodGoodsHeldByFoodRecord(goodsHeldByFoodRecord(chain.outputs || [], w.foodRecord), chain.chainId, w.foodRecord);
      if (!held.includes(key)) { sourceReasons.push({ code: 'eats-what-it-grows', food: isFood(key) }); continue; }
      if (held.indexOf(key) >= 2) { sourceReasons.push({ code: 'chain-sends-two', chain: chain.chainId }); continue; }
      const withAll = sent(ask(w, { ...calm, chains: [chain], resources: w.nearbyResources, institutions: [...w.institutions, ...EVERY_HOUSE] }));
      sourceReasons.push(withAll ? { code: 'no-house-finishes', chain: chain.chainId } : { code: 'chain-not-at-work', chains: [chain.chainId] });
    }
  }
  // A house's demand (`finishedGoodsDemand.js`, draw-free) sends some finished goods out beside the chains.
  if (!sourceFits && computeFinishedGoodsDemand(w.tier, calm.route, w.institutions, w.nearbyResources, [], []).nativeExportsAdded.some((o) => plain(o) === fold(key))) sourceFits = true;
  if (!sourceFits) {
    const seen = new Set();
    for (const r of sourceReasons) if (!seen.has(r.code)) { seen.add(r.code); reasons.push(r); }
    if (!sourceReasons.length) reasons.push({ code: 'chain-not-at-work', chains: entry.chains.map((c) => c.chainId) });
  }

  // THE FACTS: the cap of what the simulator writes, and the folding of the goods catalogue.
  const written = ask(w, { chains: w.activeChains, resources: w.nearbyResources, stress: w.stress });
  if (written.length >= MOST_EXPORTS) facts.push({ code: 'cap', count: written.length, most: MOST_EXPORTS });
  // The folding (`goodsCatalog.js :: subsumeTradeGoods`) keeps one label a catalogue good: where the town already sends
  // out another label of the same good, this one is counted under it.
  const id = exactGoodId(key);
  const under = id ? w.exports.find((e) => plain(e) !== fold(key) && exactGoodId(e.replace(/\s*\([^)]*\)$/, '')) === id) : null;
  if (under) facts.push({ code: 'folded', under });

  const order = (/** @type {GoodReason} */ r) => GOOD_REASON_CODES.indexOf(r.code);
  reasons.sort((a, b) => order(a) - order(b));
  return { label: key, fits: reasons.length === 0, reasons, facts };
}

/**
 * THE GOODS A MAKER PICKS FROM: every good of the universe the town does not send out, NOTHING LEFT OUT FOR NOT FITTING,
 * grouped by the chain's need in the flow cards' order, each with its facts (its chains with their houses and the
 * resource each needs, and the land's resources that give it) and its fit.
 * @param {Record<string, any>} town a saved town record (read, never changed)
 * @param {{ search?: string, group?: string | null }} [options] `search`: a good is kept where its name, a chain's name,
 *   a house or a resource holds the typed words (trimmed, case folded); `group`: one need's key, or all
 * @returns {{ count: number, groups: Array<{ group: string, groupLabel: string, rows: Array<GoodEntry & { fit: GoodFit }> }> }}
 */
export function goodChoices(town, options = {}) {
  const w = exportWriterInputs(town);
  const held = new Set(w.exports.map((e) => fold(e).replace(/\s*\((transit|naval route only|taxed by occupation)\)$/, '')));
  const q = searchFold(options.search || '').trim();
  /** @type {Map<string, { group: string, groupLabel: string, rows: Array<GoodEntry & { fit: GoodFit }> }>} */
  const groups = new Map();
  for (const entry of goodsUniverse()) {
    if (held.has(fold(entry.label))) continue;
    if (options.group && entry.group !== options.group) continue;
    const words = [entry.label, ...entry.chains.flatMap((c) => [c.label, c.resource, ...c.houses]), ...entry.resources.map((rk) => RESOURCES[rk]?.label || rk)];
    if (q && !words.some((t) => searchFold(t).includes(q))) continue;
    const g = groups.get(entry.group) || groups.set(entry.group, { group: entry.group, groupLabel: entry.groupLabel, rows: [] }).get(entry.group);
    g?.rows.push({ ...entry, fit: goodFit(town, entry.label) });
  }
  const list = [...groups.values()];
  return { count: list.reduce((n, g) => n + g.rows.length, 0), groups: list };
}
