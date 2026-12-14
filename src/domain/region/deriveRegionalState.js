/**
 * domain/region/deriveRegionalState.js
 *
 * Read-only regional projection of a settlement. This is the adapter between
 * the local simulator's rich but local output and campaign-level propagation.
 */

import { deriveAllActiveConditions } from '../activeConditions.js';
import { deriveCausalState, compareCausalState } from '../causalState.js';
import { deriveAllSupplyChainStates } from '../supplyChainState.js';
import {
  nativeSemanticDepletedResourceKeys,
  nativeSemanticResourceKeys,
} from '../content/customContentSemanticAuthority.js';
import { normalizeGood, normalizeGoodsList } from './goodsCatalog.js';
// ENGINE STEP 7 unit 2 (a2) (i), N-7: a trade list's entry is read as its goods, keyed
import { catalogueGoodsOfList } from '../supply/listEntryGoods.js';
import { TIER_ORDER } from '../../data/constants.js';

const UNHEALTHY_CHAIN_STATUSES = new Set(['strained', 'scarce', 'blocked', 'captured', 'substituted', 'collapsing']);

/** @typedef {import('./goodsCatalog.js').CatalogEntry} RegionGood */
/** @typedef {import('./goodsCatalog.js').GoodInput} RegionGoodInput */
/** @typedef {import('../supplyChainState.js').DerivedSupplyChainState} RegionChain */

/**
 * @typedef {Object} RegionEconomic
 * @property {RegionGoodInput[]} [primaryExports]
 * @property {RegionGoodInput[]} [exports]
 * @property {RegionGoodInput[]} [transit]
 * @property {RegionGoodInput[]} [primaryImports]
 * @property {RegionGoodInput[]} [imports]
 * @property {RegionGoodInput[]} [necessityImports]
 * @property {RegionGoodInput[]} [localProduction]
 * @property {string} [tradeAccess]
 */
/**
 * @typedef {Object} RegionConfig
 * @property {unknown[]} [_cutRoutes]
 * @property {string} [tradeRouteAccess]
 * @property {string[]} [nearbyResources]
 * @property {string[]} [nearbyResourcesNative]
 * @property {string[]} [nearbyResourcesCustom]
 * @property {string[]} [nearbyResourcesDepleted]
 * @property {string[]} [nearbyResourcesNativeDepleted]
 * @property {Record<string, string>} [nearbyResourcesState]
 */
/**
 * @typedef {Object} RegionSettlement
 * @property {string} [id]
 * @property {string} [name]
 * @property {string} [tier]
 * @property {number} [population]
 * @property {RegionEconomic} [economicState]
 * @property {RegionEconomic} [economy]
 * @property {RegionConfig} [config]
 * @property {string} [tradeRouteAccess]
 */
/**
 * A save record or a bare settlement — the projection accepts either.
 * @typedef {RegionSettlement & { settlement?: RegionSettlement, config?: RegionConfig }} RegionInput
 */
/**
 * @typedef {Object} RegionEvent
 * @property {string} [type]
 * @property {string} [id]
 * @property {{ severity?: unknown, size?: unknown, candidateType?: unknown, outcomeType?: unknown }} [payload]
 */
/**
 * @typedef {Object} RegionDeltaCause
 * @property {RegionEvent} [event]
 * @property {string} [reason]
 */
/**
 * @typedef {Object} RegionalState
 * @property {(string|null)} id
 * @property {(string|null)} [settlementId]
 * @property {(string|null)} name
 * @property {(string|null)} tier
 * @property {number} population
 * @property {Array<RegionGood & { sourceLabel: string }>} exports
 * @property {Array<RegionGood & { sourceLabel: string }>} imports
 * @property {Array<RegionGood & { sourceLabel: string }>} localProduction
 * @property {RegionChain[]} activeChains
 * @property {{ access: string, open: boolean, cut: boolean, cutRoutes: unknown[], conditionCuts: unknown[] }} route
 * @property {RegionGood[]} depletedGoods
 */

/**
 * @param {RegionInput | null | undefined} input
 * @returns {RegionSettlement | null}
 */
export function settlementFromSave(input) {
  if (!input) return null;
  return input.settlement || input;
}

/**
 * @param {RegionInput | null | undefined} input
 * @param {RegionSettlement | null | undefined} settlement
 * @returns {string | null}
 */
function saveIdOf(input, settlement) {
  return input?.id || settlement?.id || null;
}

/**
 * @template {{ id?: unknown }} T
 * @param {T[] | null | undefined} items
 * @returns {T[]}
 */
function uniqueById(items) {
  const out = [];
  const seen = new Set();
  for (const item of items || []) {
    if (!item?.id || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

/**
 * @param {RegionSettlement | null | undefined} settlement
 * @returns {RegionEconomic}
 */
function economicOf(settlement) {
  return settlement?.economicState || settlement?.economy || {};
}

/**
 * @param {RegionSettlement | null | undefined} settlement
 * @param {RegionInput | null | undefined} save
 * @returns {RegionConfig}
 */
function configOf(settlement, save) {
  return settlement?.config || save?.config || {};
}

/**
 * @param {RegionSettlement | null | undefined} settlement
 */
function routeCutSignals(settlement) {
  const config = settlement?.config || {};
  const cutRoutes = Array.isArray(config._cutRoutes) ? config._cutRoutes : [];
  const conditions = deriveAllActiveConditions(settlement);
  const conditionCuts = conditions.filter((/** @type {{ archetype?: string }} */ c) =>
    c.archetype === 'trade_route_cut' || c.archetype === 'regional_route_disruption'
  );
  return { cutRoutes, conditionCuts };
}

/**
 * @param {RegionSettlement | null | undefined} settlement
 * @param {RegionInput | null | undefined} save
 */
function tradeRouteState(settlement, save) {
  const cfg = configOf(settlement, save);
  const access = cfg.tradeRouteAccess || economicOf(settlement).tradeAccess || settlement?.tradeRouteAccess || 'none';
  const { cutRoutes, conditionCuts } = routeCutSignals(settlement);
  const cut = cutRoutes.length > 0 || conditionCuts.length > 0;
  const isolated = access === 'isolated' || access === 'none';
  return {
    access,
    open: !cut && !isolated,
    cut,
    cutRoutes,
    conditionCuts,
  };
}

/** @param {RegionSettlement | null | undefined} settlement @returns {RegionGoodInput[]} */
function exportLabels(settlement) {
  const econ = economicOf(settlement);
  return [
    ...(econ.primaryExports || []),
    ...(econ.exports || []),
    ...(econ.transit || []),
  ];
}

/** @param {RegionSettlement | null | undefined} settlement @returns {RegionGoodInput[]} */
function importLabels(settlement) {
  const econ = economicOf(settlement);
  return [
    ...(econ.primaryImports || []),
    ...(econ.imports || []),
    ...(econ.necessityImports || []),
  ];
}

/** @param {RegionSettlement | null | undefined} settlement @returns {RegionGoodInput[]} */
function localProductionLabels(settlement) {
  const econ = economicOf(settlement);
  const nativeResources = nativeSemanticResourceKeys(
    /** @type {Record<string, unknown>} */ (settlement?.config || {}),
  );
  return [
    ...(econ.localProduction || []),
    ...nativeResources.map(resource => ({ id: resource, label: resource })),
  ];
}

/** @param {RegionSettlement | null | undefined} settlement @returns {RegionGood[]} */
function resourceDepletionState(settlement) {
  const config = settlement?.config || {};
  const state = config.nearbyResourcesState || {};
  const nativeResources = nativeSemanticResourceKeys(
    /** @type {Record<string, unknown>} */ (config),
    Array.isArray(config.nearbyResources)
      ? config.nearbyResources
      : (
          Array.isArray(config.nearbyResourcesNative)
            ? config.nearbyResourcesNative
            : Object.keys(state)
        ),
  );
  const nativeByKey = new Map(
    nativeResources.map(resource => [
      String(resource).toLowerCase(),
      String(resource),
    ]),
  );
  const depletedByKey = new Map(
    nativeSemanticDepletedResourceKeys(
      /** @type {Record<string, unknown>} */ (config),
    ).map(resource => [
      String(resource).toLowerCase(),
      String(resource),
    ]),
  );
  // State-map reconciliation is a legacy compatibility path only. In current
  // saves its mixed display row may be depleted solely because an exact custom
  // namesake is depleted; the native-depletion sidecar is authoritative.
  if (!Array.isArray(config.nearbyResourcesNativeDepleted)) {
    for (const [label, status] of Object.entries(state)) {
      const key = String(label).toLowerCase();
      if (!nativeByKey.has(key)) continue;
      if (status === 'depleted') {
        const nativeLabel = nativeByKey.get(key);
        if (nativeLabel) depletedByKey.set(key, nativeLabel);
      } else {
        depletedByKey.delete(key);
      }
    }
  }
  /** @type {RegionGood[]} */
  const depleted = [];
  for (const label of depletedByKey.values()) {
    const good = normalizeGood(label);
    if (good) depleted.push(good);
  }
  return uniqueById(depleted);
}

/**
 * Derive a compact, stable regional read model from a settlement or save.
 *
 * R4/H18 projection diet: the former `services`, `unhealthyChains`,
 * `activeConditions`, `causal`, and `systemState` fields had ZERO consumers
 * (deriveLocalDelta diffs `activeChains` directly and diffCausal re-derives
 * causal state from the raw settlements; discovery reads exports/imports/
 * route; graph nodes read id/name/tier; world-pulse readers consume
 * buildWorldSnapshot items, not this projection) — and they were embedded
 * twice per event-log record. Dropped; re-add only with a real reader.
 * @param {RegionInput | null | undefined} input
 * @returns {RegionalState}
 */
export function deriveRegionalState(input) {
  const settlement = settlementFromSave(input);
  if (!settlement) {
    return {
      id: null,
      name: null,
      tier: null,
      population: 0,
      exports: [],
      imports: [],
      localProduction: [],
      activeChains: [],
      route: { access: 'none', open: false, cut: false, cutRoutes: [], conditionCuts: [] },
      depletedGoods: [],
    };
  }

  return {
    id: saveIdOf(input, settlement),
    settlementId: settlement.id || saveIdOf(input, settlement),
    name: settlement.name || input?.name || null,
    tier: settlement.tier || input?.tier || null,
    population: Math.max(0, Math.round(Number(settlement.population) || 0)),
    exports: catalogueGoodsOfList(exportLabels(settlement)),
    imports: catalogueGoodsOfList(importLabels(settlement)),
    localProduction: normalizeGoodsList(localProductionLabels(settlement)),
    activeChains: deriveAllSupplyChainStates(/** @type {import('../supplyChainState.js').ChainsSettlementSource} */ (settlement)),
    route: tradeRouteState(settlement, input),
    depletedGoods: resourceDepletionState(settlement),
  };
}

/**
 * @template {{ id?: unknown }} T
 * @param {T[] | null | undefined} items
 * @returns {Map<unknown, T>}
 */
function byId(items) {
  return new Map((items || []).map(item => [item.id, item]));
}

/**
 * @param {string} kind
 * @param {RegionGood[]} beforeGoods
 * @param {RegionGood[]} afterGoods
 * @param {string} source
 */
function diffGoods(kind, beforeGoods, afterGoods, source) {
  const out = [];
  const before = byId(beforeGoods);
  const after = byId(afterGoods);

  for (const [id, good] of before) {
    if (!after.has(id)) {
      out.push({
        kind: `${kind}_lost`,
        good,
        magnitude: good.criticality ?? 0.35,
        source,
      });
    }
  }
  for (const [id, good] of after) {
    if (!before.has(id)) {
      out.push({
        kind: `${kind}_gained`,
        good,
        magnitude: Math.max(0.15, (good.criticality ?? 0.35) * 0.5),
        source,
      });
    }
  }
  return out;
}

/**
 * @param {RegionalState} beforeState
 * @param {RegionalState} afterState
 */
function diffChains(beforeState, afterState) {
  const out = [];
  const before = byId(beforeState.activeChains);
  const after = byId(afterState.activeChains);
  for (const [id, afterChain] of after) {
    const beforeChain = before.get(id);
    if (!beforeChain) continue;
    const wasHealthy = !UNHEALTHY_CHAIN_STATUSES.has(beforeChain.status);
    const nowUnhealthy = UNHEALTHY_CHAIN_STATUSES.has(afterChain.status);
    if (wasHealthy && nowUnhealthy) {
      out.push({
        kind: 'chain_degraded',
        chain: afterChain,
        magnitude: severityForChainStatus(afterChain.status),
        source: 'supply_chain',
      });
    }
  }
  return out;
}

/** @param {string} status @returns {number} */
function severityForChainStatus(status) {
  switch (status) {
    case 'collapsing': return 0.95;
    case 'blocked': return 0.85;
    case 'captured': return 0.7;
    case 'scarce': return 0.65;
    case 'strained': return 0.45;
    case 'substituted': return 0.35;
    default: return 0.25;
  }
}

/**
 * @param {RegionalState} beforeState
 * @param {RegionalState} afterState
 * @param {RegionEvent} [event]
 */
function diffRoute(beforeState, afterState, event) {
  if (event?.type === 'CUT_TRADE_ROUTE') {
    return [{
      kind: 'route_cut',
      routeAccess: afterState.route.access,
      magnitude: 0.75,
      source: 'event',
    }];
  }
  if (beforeState.route.open && !afterState.route.open) {
    return [{
      kind: 'route_cut',
      routeAccess: afterState.route.access,
      magnitude: 0.65,
      source: 'route',
    }];
  }
  if (!beforeState.route.open && afterState.route.open) {
    return [{
      kind: 'route_restored',
      routeAccess: afterState.route.access,
      magnitude: 0.45,
      source: 'route',
    }];
  }
  return [];
}

/** @param {string} tier @returns {number} */
function tierRank(tier) {
  const index = TIER_ORDER.indexOf(tier);
  return index >= 0 ? index : -1;
}

/**
 * @param {RegionalState} beforeState
 * @param {RegionalState} afterState
 */
function diffTier(beforeState, afterState) {
  if (!beforeState.tier || !afterState.tier || beforeState.tier === afterState.tier) return [];
  const beforeRank = tierRank(beforeState.tier);
  const afterRank = tierRank(afterState.tier);
  const distance = beforeRank >= 0 && afterRank >= 0 ? Math.max(1, Math.abs(afterRank - beforeRank)) : 1;
  return [{
    kind: afterRank > beforeRank ? 'tier_promotion' : 'tier_demotion',
    fromTier: beforeState.tier,
    toTier: afterState.tier,
    magnitude: Math.min(1, 0.45 + distance * 0.18),
    source: 'settlement_tier',
  }];
}

/**
 * @param {number} beforePopulation
 * @param {number} afterPopulation
 * @param {RegionEvent} [event]
 */
function populationKind(beforePopulation, afterPopulation, event) {
  const candidateType = String(event?.payload?.candidateType || event?.payload?.outcomeType || '').toLowerCase();
  if (/migration|emigration|refugee/.test(candidateType) || event?.type === 'REFUGEE_WAVE') return 'migration_wave';
  return afterPopulation > beforePopulation ? 'population_growth' : 'population_loss';
}

/**
 * @param {RegionalState} beforeState
 * @param {RegionalState} afterState
 * @param {RegionEvent} [event]
 */
function diffPopulation(beforeState, afterState, event) {
  const beforePopulation = Math.max(0, Number(beforeState.population) || 0);
  const afterPopulation = Math.max(0, Number(afterState.population) || 0);
  const delta = Math.round(afterPopulation - beforePopulation);
  if (!delta) return [];
  const threshold = Math.max(10, Math.round(Math.max(1, beforePopulation) * 0.01));
  if (Math.abs(delta) < threshold) return [];
  return [{
    kind: populationKind(beforePopulation, afterPopulation, event),
    before: beforePopulation,
    after: afterPopulation,
    delta,
    magnitude: Math.min(1, Math.abs(delta) / Math.max(1, beforePopulation * 0.12)),
    source: 'population',
  }];
}

/**
 * @param {RegionSettlement | null | undefined} beforeSettlement
 * @param {RegionSettlement | null | undefined} afterSettlement
 */
function diffCausal(beforeSettlement, afterSettlement) {
  try {
    const before = deriveCausalState(/** @type {any} */ (beforeSettlement));
    const after = deriveCausalState(/** @type {any} */ (afterSettlement));
    return compareCausalState(before, after)
      .filter(d => Math.abs(d.change || 0) >= 8)
      .map(d => ({
        kind: 'causal_shift',
        variable: d.variable,
        before: d.before,
        after: d.after,
        change: d.change,
        magnitude: Math.min(1, Math.abs(d.change || 0) / 35),
        source: 'causal_state',
      }));
  } catch {
    return [];
  }
}

/**
 * @param {RegionEvent | null | undefined} event
 * @param {number} [fallback]
 * @returns {number}
 */
function eventMagnitude(event, fallback = 0.55) {
  const severity = event?.payload?.severity;
  if (typeof severity === 'number' && Number.isFinite(severity)) {
    return Math.max(0.1, Math.min(1, severity));
  }
  const size = String(event?.payload?.size || '').toLowerCase();
  if (size === 'massive' || size === 'large') return 0.8;
  if (size === 'small') return 0.35;
  return fallback;
}

/** @param {RegionEvent | null | undefined} event */
function eventRegionalChanges(event) {
  if (!event?.type) return [];
  switch (event.type) {
    case 'KILL_LEADER':
      return [{
        kind: 'authority_shock',
        magnitude: eventMagnitude(event, 0.7),
        source: 'event',
        variable: 'political_authority',
      }];
    case 'EXPOSE_CORRUPTION':
      return [{
        kind: 'legitimacy_shock',
        magnitude: eventMagnitude(event, 0.65),
        source: 'event',
        variable: 'public_legitimacy',
      }];
    case 'RAID_OR_MONSTER_ATTACK':
      return [{
        kind: 'security_shock',
        magnitude: eventMagnitude(event, 0.65),
        source: 'event',
        variable: 'defense_readiness',
      }];
    case 'REFUGEE_WAVE':
      return [{
        kind: 'migration_wave',
        magnitude: eventMagnitude(event, 0.55),
        source: 'event',
        variable: 'migration_pressure',
      }];
    case 'PLAGUE':
      return [{
        kind: 'health_shock',
        magnitude: eventMagnitude(event, 0.6),
        source: 'event',
        variable: 'healing_capacity',
      }];
    default:
      return [];
  }
}

/**
 * Derive the regional significance of a local before/after settlement change.
 * @param {RegionInput | null | undefined} beforeInput
 * @param {RegionInput | null | undefined} afterInput
 * @param {RegionDeltaCause} [cause]
 */
export function deriveLocalDelta(beforeInput, afterInput, cause = {}) {
  const beforeSettlement = settlementFromSave(beforeInput);
  const afterSettlement = settlementFromSave(afterInput);
  const beforeState = deriveRegionalState(beforeInput);
  const afterState = deriveRegionalState(afterInput);

  const changes = [
    ...diffGoods('export', beforeState.exports, afterState.exports, 'exports'),
    ...diffGoods('import', beforeState.imports, afterState.imports, 'imports'),
    ...diffGoods('local_production', beforeState.localProduction, afterState.localProduction, 'local_production'),
    ...diffGoods('depleted_good', beforeState.depletedGoods, afterState.depletedGoods, 'depletion'),
    ...diffTier(beforeState, afterState),
    ...diffPopulation(beforeState, afterState, cause.event),
    ...diffChains(beforeState, afterState),
    ...diffRoute(beforeState, afterState, cause.event),
    ...diffCausal(beforeSettlement, afterSettlement),
    ...eventRegionalChanges(cause.event),
  ];

  const sourceSettlementId = afterState.id || beforeState.id;
  const causeId = cause.event?.id || cause.event?.type || cause.reason || 'manual';
  // Wave 8 (producer/consumer manifest): the former `hasRegionalSignal`
  // boolean was write-only — every consumer thresholds `changes` magnitudes
  // itself. Removed as a dead write; tombstoned in fieldManifest.js so it
  // cannot quietly return without a reader.
  return {
    id: `local_delta.${sourceSettlementId || 'unknown'}.${String(causeId).replace(/[^a-zA-Z0-9_.-]+/g, '_')}`,
    sourceSettlementId,
    sourceSettlementName: afterState.name || beforeState.name || null,
    cause,
    before: beforeState,
    after: afterState,
    changes,
  };
}
