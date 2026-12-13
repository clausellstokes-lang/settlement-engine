/**
 * domain/worldPulse/supplyCompleteness.js — Feature B primitive (NET-NEW, pure).
 *
 * `supplyCompleteness(snapshot, supplierId, commodity)` → 0..1: how completely
 * `supplierId` can supply `commodity` to a buyer. It is the trade war's
 * "supply-chain readiness" term — the §3.2 `w_sup` factor.
 *
 * Two halves, blended:
 *   1. PRODUCTION — does the supplier actually export/produce this good? A good
 *      it lists in `economicState.primaryExports` (or yields as an active chain
 *      output) earns the production credit; a supplier that does not make the
 *      good at all scores ~0 (it cannot be a credible primary supplier).
 *   2. CHAIN HEALTH — of the supplier's OWN supply chains that bear on this good
 *      (its activeChains whose outputs/inputs match K, plus the health of its
 *      INBOUND trade_dependency/trade_route channels carrying K's inputs), what
 *      fraction are healthy ("stable")? A supplier whose own feedstock is
 *      blockaded cannot reliably re-export — its completeness sags.
 *
 * DETERMINISM: pure. Reads only the pre-tick snapshot (settlement.economicState,
 * the regional graph's confirmed channels). No RNG, no Date, no Map/Set output
 * iteration — every scan is a reduce/filter over an array, order-independent.
 */

// ENGINE STEP 7 unit 2 (a2) (ii), N-12: a value carrying a good's own id is read at the door
import { keyedGoodId, catalogueGoodsOfEntry } from '../supply/listEntryGoods.js';
import { deriveAllSupplyChainStates } from '../supplyChainState.js';

// ── Per-snapshot memo (perf, determinism-preserving) ────────────────────────
// supplyCompleteness is called HUNDREDS of times per kernel tick — once per
// (buyer, edge-direction, imported commodity) by the trade-salience map AND per
// alternative supplier by the trade-war contest. Each call re-derived the
// supplier's FULL supply-chain state set (deriveAllSupplyChainStates, the single
// heaviest call in the war-layer hot path), so an everything-on world spent
// ~10s+ per tick here. The pre-tick snapshot is rebuilt fresh and immutable for
// the duration of a pass, so caching keyed on the snapshot object is pure:
// identical inputs map to identical outputs, only redundant recompute is skipped.
// A WeakMap lets the whole cache fall away with the tick's snapshot — nothing
// leaks across ticks (each snapshot rebuild gets its own entry).
/** @type {WeakMap<object, { chains: Map<string, any[]>, complete: Map<string, number> }>} */
const SNAPSHOT_MEMO = new WeakMap();

// The memo key separator, BUILT and never typed. It was a raw NUL byte until 2026-09-20,
// which made git classify this file as binary and print "Bin" instead of a diff for every
// change to it. The character is unchanged (String.fromCharCode(0) is the same string),
// only its spelling in source. tests/lint/controlBytes.test.js pins the rule tree-wide.
const CACHE_KEY_SEP = String.fromCharCode(0);

/** @param {any} snapshot */
function memoFor(snapshot) {
  if (!snapshot || typeof snapshot !== 'object') return null;
  let m = SNAPSHOT_MEMO.get(snapshot);
  if (!m) { m = { chains: new Map(), complete: new Map() }; SNAPSHOT_MEMO.set(snapshot, m); }
  return m;
}

/**
 * The supplier's derived supply-chain states, computed once per (snapshot,
 * supplier) and reused across every commodity probe in the same pass.
 * @param {any} snapshot @param {string} supplierId @param {any} settlement
 */
function chainsFor(snapshot, supplierId, settlement) {
  const m = memoFor(snapshot);
  if (!m) return deriveAllSupplyChainStates(settlement);
  const k = String(supplierId);
  const cached = m.chains.get(k);
  if (cached) return cached;
  const derived = deriveAllSupplyChainStates(settlement);
  m.chains.set(k, derived);
  return derived;
}

/** @param {any} value */
function clamp01(value) {
  const n = Number.isFinite(value) ? Number(value) : 0;
  return Math.max(0, Math.min(1, n));
}

/**
 * Canonical good id for a label/object, or a slug fallback — never throws.
 * @param {any} value
 */
function goodId(value) {
  return keyedGoodId(value); // ENGINE STEP 7 (a2) (ii), N-12: one reading at the door; a good's own id is never re-read by its label
}

/**
 * Does any label in `list` resolve to the same canonical good as `commodityId`?
 * @param {any} list
 * @param {string|null} commodityId
 */
function listMatchesCommodity(list, commodityId) {
  if (!commodityId) return false;
  for (const entry of list || []) {
    if (catalogueGoodsOfEntry(entry).some((g) => g.id === commodityId)) return true; // (a2) (i): the entry's goods, keyed
  }
  return false;
}

/**
 * The canonical good ids a chain touches (outputs ∪ rawInputs ∪ intermediates).
 * @param {any} chain
 */
function chainGoodIds(chain) {
  const out = new Set();
  /** @param {any} arr */
  const collect = (arr) => {
    for (const v of Array.isArray(arr) ? arr : []) {
      const id = goodId(v);
      if (id) out.add(id);
    }
  };
  collect(chain?.outputs);
  collect(chain?.rawInputs);
  collect(chain?.intermediateGoods);
  collect(chain?.dependencies);
  if (chain?.resource) { const id = goodId(chain.resource); if (id) out.add(id); }
  return out;
}

/**
 * Confirmed INBOUND trade channels that carry `commodityId` into `supplierId`
 * (the supplier's own feedstock for K). A channel with NO declared goods is a
 * general trade tie and counts as relevant only as a weak fallback.
 * @param {any} snapshot
 * @param {string} supplierId
 * @param {string|null} commodityId
 */
function inboundCommodityChannels(snapshot, supplierId, commodityId) {
  const id = String(supplierId);
  const channels = snapshot?.regionalGraph?.channels || snapshot?.channels || [];
  const carriers = ['trade_dependency', 'trade_route', 'export_market'];
  const out = [];
  for (const channel of channels) {
    if (String(channel?.to) !== id) continue;
    if (!carriers.includes(String(channel?.type))) continue;
    if (String(channel?.status || 'confirmed') !== 'confirmed') continue;
    const goods = Array.isArray(channel?.goods) ? channel.goods : [];
    const carriesK = goods.length === 0
      ? null // general tie — relevance unknown
      : goods.some(/** @param {any} g */ g => goodId(g) === commodityId);
    if (carriesK === false) continue; // explicitly carries OTHER goods, not K
    out.push({ channel, specific: carriesK === true });
  }
  return out;
}

/**
 * 0..1 supply completeness of `supplierId` for `commodity` to an arbitrary buyer.
 *
 * @param {any} snapshot      the SINGLE pre-tick world snapshot
 * @param {string} supplierId
 * @param {string|object} commodity  a good label, id, or normalized-good object
 * @returns {number} 0..1
 */
export function supplyCompleteness(snapshot, supplierId, commodity) {
  const commodityId = goodId(commodity);
  if (!commodityId) return 0;
  const entry = snapshot?.byId?.get?.(String(supplierId));
  const settlement = entry?.settlement;
  if (!settlement) return 0;

  // Memoized result for this (supplier, commodity) within the pass — see SNAPSHOT_MEMO.
  const memo = memoFor(snapshot);
  const cacheKey = `${String(supplierId)}${CACHE_KEY_SEP}${commodityId}`;
  if (memo && memo.complete.has(cacheKey)) return /** @type {number} */ (memo.complete.get(cacheKey));

  const eco = settlement.economicState || settlement.economy || {};
  const exportsList = eco.primaryExports || eco.exports || [];

  // ── Production credit: the supplier must actually make/export K. ───────────
  const chains = chainsFor(snapshot, supplierId, settlement);
  const producesK = listMatchesCommodity(exportsList, commodityId)
    || chains.some(/** @param {any} chain */ chain => chainGoodIds(chain).has(commodityId));
  if (!producesK) { if (memo) memo.complete.set(cacheKey, 0); return 0; } // not a credible primary supplier of K

  // ── Chain health: fraction of the supplier's K-relevant chains that are
  //    "stable" (healthy). A blockaded/collapsing feedstock sags completeness. ─
  const relevantChains = chains.filter(/** @param {any} chain */ chain => chainGoodIds(chain).has(commodityId));
  let chainScore = 1; // a producer with no modeled chains is treated as healthy
  if (relevantChains.length) {
    const healthy = relevantChains.filter(/** @param {any} chain */ chain => chain.status === 'stable').length;
    chainScore = healthy / relevantChains.length;
  }

  // ── Inbound feedstock: the supplier's OWN trade dependencies for K's inputs.
  //    A confirmed inbound carrier is a positive (the inputs flow); none is
  //    neutral (the supplier may be self-sufficient). Specific carriers (a
  //    channel whose goods include K) weigh full; general ties weigh half. ────
  const inbound = inboundCommodityChannels(snapshot, supplierId, commodityId);
  let inboundScore = 0.6; // self-sufficient baseline (no modeled inbound need)
  if (inbound.length) {
    let strengthSum = 0;
    let weightSum = 0;
    for (const { channel, specific } of inbound) {
      const w = specific ? 1 : 0.5;
      strengthSum += clamp01(channel.strength ?? channel.severity ?? 0.45) * w;
      weightSum += w;
    }
    inboundScore = weightSum > 0 ? clamp01(strengthSum / weightSum) : 0.6;
    // A present-but-weak feedstock pins completeness down; a strong one lifts it.
    inboundScore = clamp01(0.4 + inboundScore * 0.6);
  }

  // Blend: production is the gate (already passed → full base), chain health and
  // inbound feedstock modulate. Weighted so a producer with healthy chains and
  // sound feedstock approaches 1, a strained one drops toward ~0.4.
  const result = clamp01(0.4 + chainScore * 0.4 + inboundScore * 0.2);
  if (memo) memo.complete.set(cacheKey, result);
  return result;
}
