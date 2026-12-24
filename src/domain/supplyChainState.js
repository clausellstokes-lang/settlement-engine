/**
 * domain/supplyChainState.js — Stateful supply-chain derivation.
 *
 * Tier 4.3 of the roadmap. Today's chain object lives on
 * `settlement.economicState.activeChains[]` with shape:
 *
 *   {
 *     needKey, needLabel, needIcon, needColor,
 *     chainId, label, upstreamChains,
 *     processingInstitutions, outputs, services, resource,
 *     exportable, entrepot, activatedByResource,
 *     substituteActive, resourceDepleted, dependency?,
 *     status: 'operational' | 'running' | 'entrepot' | 'vulnerable' | 'impaired'
 *           | 'magically_sustained' | 'unexploited',
 *     magicNote?, magicRecovery?, upstreamNote?,
 *   }
 *
 * The roadmap target carries a richer state envelope:
 *
 *   {
 *     id, name,
 *     status: 'stable' | 'strained' | 'scarce' | 'blocked' | 'captured' | 'substituted' | 'collapsing',
 *     controller,
 *     dependencies[],
 *     failureConsequences,
 *     substitutes[],
 *     beneficiaries[],
 *     victims[],
 *   }
 *
 * This file is the adapter. Pure read-only derivation; the generator
 * stays unchanged. Consumers (PDF, AI overlay, the visible-chain UI,
 * "Why did flour prices rise?" surfaces) call `deriveSupplyChainState`
 * and get the canonical shape.
 *
 * No imports from src/lib — the domain tsconfig include stays
 * self-contained, same constraint Phase 9 honored.
 */

import { deriveAllActiveConditions } from './activeConditions.js';
import { chainPrintName } from './display/chainPrintName.js';

// ── Local typedefs ────────────────────────────────────────────────────────

/** @typedef {import('./settlement.schema.js').SupplyChainStatus} SupplyChainStatus */

/**
 * Legacy active-chain entry as computeActiveChains.js emits it (plus the
 * canonical fields a re-derived chain already carries — idempotent input).
 * @typedef {Object} LegacyChain
 * @property {string} [id]
 * @property {string} [name]
 * @property {string} [needKey]
 * @property {string} [needLabel]
 * @property {string} [chainId]
 * @property {string} [label]
 * @property {string} [status]
 * @property {string} [legacyStatus]
 * @property {string[]} [upstreamChains]
 * @property {string[]} [processingInstitutions]
 * @property {string[]} [outputs]
 * @property {string[]} [services]
 * @property {string} [resource]
 * @property {string|null} [resourceKey]
 * @property {'available'|'depleted'|'absent'} [resourceCondition]
 * @property {string|null} [resourceInputKey]
 * @property {'available'|'depleted'|'absent'} [resourceInputCondition]
 * @property {boolean} [resourceInputAvailable]
 * @property {boolean} [exportable]
 * @property {boolean} [entrepot]
 * @property {boolean|string} [activatedByResource]
 * @property {boolean} [substituteActive]
 * @property {boolean} [resourceDepleted]
 * @property {{institution?: string, resource?: string, severity?: string, impact?: string, affectedServices?: string[]}} [dependency]
 * @property {string} [magicNote]
 * @property {number} [magicRecovery]
 * @property {string} [upstreamNote]
 */

/**
 * Active condition as this module reads it (enriched shape from
 * activeConditions.js#deriveAllActiveConditions).
 * @typedef {Object} ConditionLike
 * @property {string} id
 * @property {string} archetype
 * @property {string} label
 * @property {string} [description]
 * @property {number} severity
 * @property {string} status
 * @property {string[]} [affectedSystems]
 * @property {Array<{reason?: string, effect?: string, source?: string}>} [causes]
 */

/**
 * Regional pressure annotation attached to a derived chain.
 * @typedef {Object} RegionalPressure
 * @property {string} id
 * @property {string} archetype
 * @property {string} label
 * @property {number} severity
 * @property {string} status
 * @property {string[]} affectedSystems
 */

/**
 * Canonical derived chain state (schema SupplyChainState plus the legacy
 * fields carried forward losslessly).
 * @typedef {Object} DerivedSupplyChainState
 * @property {string} id
 * @property {string} name
 * @property {string|undefined} needKey
 * @property {string|undefined} needLabel
 * @property {SupplyChainStatus} status
 * @property {string|undefined} legacyStatus
 * @property {string} controller
 * @property {string[]} dependencies
 * @property {string[]} substitutes
 * @property {string[]} beneficiaries
 * @property {string[]} victims
 * @property {string} failureConsequences
 * @property {RegionalPressure[]} regionalPressures
 * @property {string[]|undefined} outputs
 * @property {string[]|undefined} services
 * @property {string|undefined} resource
 * @property {string|null|undefined} resourceKey
 * @property {'available'|'depleted'|'absent'|undefined} resourceCondition
 * @property {string|null|undefined} resourceInputKey
 * @property {'available'|'depleted'|'absent'|undefined} resourceInputCondition
 * @property {boolean|undefined} resourceInputAvailable
 * @property {boolean|undefined} exportable
 * @property {boolean|undefined} entrepot
 * @property {boolean|string|undefined} activatedByResource
 * @property {boolean|undefined} substituteActive
 * @property {boolean|undefined} resourceDepleted
 * @property {{institution?: string, resource?: string, severity?: string, impact?: string, affectedServices?: string[]}|undefined} dependency
 * @property {string|undefined} magicNote
 * @property {number|undefined} magicRecovery
 * @property {string|undefined} upstreamNote
 * @property {string[]} processingInstitutions
 */

/**
 * Settlement fields this module reads.
 * @typedef {Object} ChainsSettlementSource
 * @property {{activeChains?: LegacyChain[]}} [economicState]
 * @property {{activeChains?: LegacyChain[]}} [economy]
 * @property {LegacyChain[]} [supplyChains]
 */

// ── Status remap ──────────────────────────────────────────────────────────
// Legacy vocabulary → canonical vocabulary per the roadmap. The status
// fields encode different intensities:
//
//   stable      — chain runs normally with all inputs available
//   strained    — chain runs but with stress (e.g. substituted inputs)
//   scarce      — chain is producing below normal output
//   blocked     — chain is offline due to a hard upstream failure
//   captured    — chain is controlled by a single faction taking rents
//   substituted — chain runs via an alternative path (e.g. magic substitute)
//   collapsing  — chain is failing under multiple compounding pressures
//
// The current generator only emits a subset of these states; the
// remaining states (`captured`, `collapsing`) become reachable when
// Tier 4.2 event-driven faction logic and Tier 2.3 active conditions
// land.
//
// Magic-as-supplement is load-bearing (Cohesion Wave 5 #1): a druid-
// propped depleted chain used to canonicalize to 'stable' via the
// unknown-status fallthrough — fully healthy to sim, AI, and receipts —
// while the purpose-built 'substituted' status had no producer. Same
// for 'unexploited' (the isolated-subsistence trade shutdown), which
// scored as 'stable' instead of 'blocked'.

/** @type {Readonly<Record<string, SupplyChainStatus>>} */
const LEGACY_TO_CANONICAL = Object.freeze({
  operational:         'stable',
  running:             'stable',
  entrepot:            'stable',     // pass-through trade is its own stable state
  vulnerable:          'strained',
  impaired:            'scarce',
  magically_sustained: 'substituted', // chain runs on magical supplement, not health
  unexploited:         'blocked',     // trade chain shut off (no route to exploit it)
});

/** @type {ReadonlySet<string>} */
const CANONICAL_STATUSES = new Set([
  'stable', 'strained', 'scarce', 'blocked',
  'captured', 'substituted', 'collapsing',
]);

/**
 * Map a legacy status string to the canonical vocabulary. Already-
 * canonical values pass through. Unknown values default to 'stable'
 * (the most-conservative reading — keeps the engine running).
 *
 * @param {unknown} legacyStatus
 * @returns {SupplyChainStatus}
 */
export function canonicalSupplyChainStatus(legacyStatus) {
  if (typeof legacyStatus !== 'string') return 'stable';
  // @ts-ignore -- Set membership guarantees the union at runtime; Set.has() does not narrow string literals.
  if (CANONICAL_STATUSES.has(legacyStatus)) return legacyStatus;
  return LEGACY_TO_CANONICAL[legacyStatus] || 'stable';
}

// ── Chain id helper ──────────────────────────────────────────────────────
// Stable id format: 'chain.<needKey>.<chainId>' — matches the legacy
// composite id construction in computeActiveChains.js. Consumers
// querying traces by id from either path see the same shape.

/**
 * @param {unknown} s
 * @returns {string}
 */
function snakeCase(s) {
  return String(s)
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
}

/**
 * @param {LegacyChain | null | undefined} chain
 * @returns {string | null}
 */
function chainIdFromShape(chain) {
  if (!chain) return null;
  if (typeof chain.id === 'string' && chain.id.startsWith('chain.')) return chain.id;
  const need = snakeCase(chain.needKey || 'unknown');
  const inner = snakeCase(chain.chainId || chain.label || 'unnamed');
  return `chain.${need}.${inner}`;
}

// ── Beneficiary / victim inference ────────────────────────────────────────
// Pure heuristic over the chain's need category. The roadmap calls for
// these as first-class fields; we provide reasonable defaults so the
// scaffolding is usable today. Custom user content + Tier 4.2 event
// consequences can override per chain in future iterations.
//
// Keys mirror the SUPPLY_CHAIN_NEEDS groups in data/supplyChainData.js
// 1:1 — the only vocabulary chain.needKey ever carries. The table once
// keyed 'trade'/'arcane'/'energy' (no such groups), so 8 of 11 groups
// fell through to the generic ['settlement residents'] default. The
// joins harness (tests/joins/chains.test.js) pins the alignment in
// both directions.

/** @type {Readonly<Record<string, {beneficiaries: string[], victims: string[], failureConsequence: string}>>} */
export const NEED_HEURISTICS = Object.freeze({
  food_security: {
    beneficiaries: ['common population', 'grain merchants', 'temple relief'],
    victims:       ['the poor', 'casual labour', 'children'],
    failureConsequence: 'bread prices climb; relief queues lengthen; legitimacy strains.',
  },
  raw_extraction: {
    beneficiaries: ['mine owners', 'craft buyers'],
    victims:       ['miners and quarry workers', 'downstream manufacturers'],
    failureConsequence: 'raw inputs run short; downstream chains feel the squeeze first.',
  },
  manufacturing: {
    beneficiaries: ['craft guilds', 'merchants'],
    victims:       ['unaffiliated craftsmen', 'consumers reliant on local goods'],
    failureConsequence: 'craft prices rise; export revenue drops; guild authority weakens.',
  },
  trade_entrepot: {
    beneficiaries: ['merchants', 'tax base', 'cosmopolitan residents'],
    victims:       ['the isolated', 'speciality-good consumers'],
    failureConsequence: 'imports vanish; smuggling rises; merchant influence shifts.',
  },
  defense_security: {
    beneficiaries: ['the garrison', 'merchants under escort', 'property owners'],
    victims:       ['outlying farmsteads', 'unescorted travellers', 'the undefended poor'],
    failureConsequence: 'patrols thin; raids go unanswered; protection money changes hands.',
  },
  healing_medicine: {
    beneficiaries: ['the sick and injured', 'midwives and healers', 'temple infirmaries'],
    victims:       ['plague-struck households', 'the old and the very young', 'labourers who cannot afford lost days'],
    failureConsequence: 'wounds fester; remedies run short; outbreaks spread unchecked.',
  },
  knowledge_information: {
    beneficiaries: ['scribes and clerks', 'merchant houses', 'scholars and students'],
    victims:       ['litigants without records', 'apprentices mid-training', 'anyone awaiting news'],
    failureConsequence: 'records lapse; contracts go undrafted; rumour replaces news.',
  },
  arcane_magical: {
    beneficiaries: ['arcane orders', 'wealthy clients'],
    victims:       ['those dependent on magical services'],
    failureConsequence: 'magical services lapse; alchemical supplies dry up.',
  },
  religion_civic: {
    beneficiaries: ['the faithful', 'temple charities', 'the civic order'],
    victims:       ['the poor who rely on alms', 'those awaiting rites and burials'],
    failureConsequence: 'rites go unperformed; alms dry up; legitimacy loses its blessing.',
  },
  entertainment_culture: {
    beneficiaries: ['taverners and performers', 'festival traders', 'common morale'],
    victims:       ['performers without patronage', 'inns reliant on travellers'],
    failureConsequence: 'festivals lapse; taverns empty; tempers shorten without release.',
  },
  criminal_economy: {
    beneficiaries: ['fences and smugglers', 'buyers outside the law', 'officials on the take'],
    victims:       ['honest traders undercut', 'debtors in deep', "the watch's credibility"],
    failureConsequence: 'rackets fragment; rivals fight over the remains; violence spills into the streets.',
  },
});

/**
 * @param {LegacyChain} chain
 * @returns {string[]}
 */
function inferBeneficiaries(chain) {
  // @ts-ignore -- an undefined needKey simply misses the table (yields undefined); the fallback branch below handles it.
  const h = NEED_HEURISTICS[chain.needKey];
  return h ? [...h.beneficiaries] : ['settlement residents'];
}

/**
 * @param {LegacyChain} chain
 * @returns {string[]}
 */
function inferVictims(chain) {
  // @ts-ignore -- an undefined needKey simply misses the table (yields undefined); the fallback branch below handles it.
  const h = NEED_HEURISTICS[chain.needKey];
  return h ? [...h.victims] : ['settlement residents'];
}

/**
 * What follows when the chain fails. A sentence that states a price is said over on the stored prices where it is printed (explanation.js,
 * summary/tonightAtTheTable.js): this file is on the first page, the price lines and the vocabulary they are chosen by are not.
 * @param {LegacyChain} chain
 * @returns {string}
 */
function inferFailureConsequence(chain) {
  // @ts-ignore -- an undefined needKey simply misses the table (yields undefined); the fallback branch below handles it.
  const h = NEED_HEURISTICS[chain.needKey];
  if (!h) return 'The settlement adapts; specifics depend on context.';
  // If we already have a strained or scarce status, soften the language.
  return h.failureConsequence;
}

// ── Regional pressure inference ─────────────────────────────────────────
// The regional engine materializes impacts as active conditions. Supply
// chains read those conditions as additional pressure, preserving the
// generator's base chain output while letting campaign-canon causality
// explain why a normally stable chain has become fragile.

const REGIONAL_CHAIN_ARCHETYPES = new Set([
  'regional_import_shortage',
  'regional_export_market_loss',
  'regional_route_disruption',
  'regional_service_disruption',
  'regional_conflict_pressure',
  'regional_protection_gap',
  'regional_tax_revenue_disruption',
]);

/**
 * @param {LegacyChain | null | undefined} chain
 * @returns {string}
 */
function searchableChainText(chain) {
  return [
    chain?.name,
    chain?.label,
    chain?.chainId,
    chain?.needKey,
    chain?.needLabel,
    chain?.resource,
    ...(Array.isArray(chain?.outputs) ? chain.outputs : []),
    ...(Array.isArray(chain?.services) ? chain.services : []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

/**
 * @param {ConditionLike | null | undefined} condition
 * @param {LegacyChain | null | undefined} chain
 * @param {string} haystack
 * @returns {boolean}
 */
function conditionMatchesChain(condition, chain, haystack) {
  if (!condition || !chain) return false;
  const systems = Array.isArray(condition.affectedSystems) ? condition.affectedSystems : [];
  // @ts-ignore -- an undefined needKey never matches any entry; includes() is safe with it at runtime.
  if (systems.includes(chain.needKey)) return true;
  if (chain.exportable && systems.some(s => ['trade_connectivity', 'merchant_wealth'].includes(s))) return true;
  if (chain.entrepot && systems.includes('trade_connectivity')) return true;
  const conditionText = [
    condition.label,
    condition.description,
    ...(Array.isArray(condition.causes) ? condition.causes.map(c => c.reason || c.effect || c.source) : []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return haystack
    .split(/[^a-z0-9]+/)
    .filter(token => token.length >= 4)
    .some(token => conditionText.includes(token));
}

/**
 * @param {LegacyChain} chain
 * @param {object | null | undefined} settlement
 * @returns {RegionalPressure[]}
 */
function inferRegionalPressures(chain, settlement) {
  if (!settlement) return [];
  const haystack = searchableChainText(chain);
  return deriveAllActiveConditions(settlement)
    // @ts-ignore -- deriveAllActiveConditions (activeConditions.js, owned elsewhere) is still untyped; inert once it returns ConditionLike[].
    .filter(condition => REGIONAL_CHAIN_ARCHETYPES.has(condition.archetype))
    // @ts-ignore -- same untyped upstream (activeConditions.js).
    .filter(condition => conditionMatchesChain(condition, chain, haystack))
    // @ts-ignore -- same untyped upstream (activeConditions.js).
    .map(condition => ({
      id: condition.id,
      archetype: condition.archetype,
      label: condition.label,
      severity: condition.severity,
      status: condition.status,
      affectedSystems: Array.isArray(condition.affectedSystems) ? [...condition.affectedSystems] : [],
    }))
    // @ts-ignore -- same untyped upstream (activeConditions.js).
    .sort((a, b) => (b.severity || 0) - (a.severity || 0));
}

/**
 * @param {SupplyChainStatus} baseStatus
 * @param {RegionalPressure[]} regionalPressures
 * @returns {SupplyChainStatus}
 */
function applyRegionalPressureToStatus(baseStatus, regionalPressures) {
  if (!regionalPressures.length) return baseStatus;
  const maxSeverity = Math.max(...regionalPressures.map(p => p.severity || 0));
  const severeCount = regionalPressures.filter(p => (p.severity || 0) >= 0.55).length;

  // 'blocked' and 'substituted' gained real producers in Wave 5 #1
  // (unexploited / magically_sustained). Judgment call: a blocked chain
  // is already offline, so pressure cannot make it scarcer — it only
  // compounds into 'collapsing', same as captured/collapsing; a
  // substituted chain holds on its magical prop until pressure is
  // severe (>= 0.75), past which the supplement stops covering and the
  // chain reads 'scarce'.
  if (baseStatus === 'blocked' || baseStatus === 'captured' || baseStatus === 'collapsing') {
    return severeCount >= 2 ? 'collapsing' : baseStatus;
  }
  if (baseStatus === 'scarce') {
    return severeCount >= 2 || maxSeverity >= 0.8 ? 'collapsing' : 'scarce';
  }
  if (baseStatus === 'strained') {
    return maxSeverity >= 0.65 ? 'scarce' : 'strained';
  }
  if (baseStatus === 'substituted') {
    return maxSeverity >= 0.75 ? 'scarce' : 'substituted';
  }
  if (maxSeverity >= 0.65) return 'scarce';
  if (maxSeverity >= 0.25) return 'strained';
  return baseStatus;
}

/**
 * @param {string} base
 * @param {RegionalPressure[]} regionalPressures
 * @returns {string}
 */
function appendRegionalFailureContext(base, regionalPressures) {
  if (!regionalPressures.length) return base;
  const labels = regionalPressures.slice(0, 2).map(p => p.label).join('; ');
  return `${base} Regional pressure: ${labels}.`;
}

// ── Controller inference ──────────────────────────────────────────────────
// Tier 4.3 wants every chain to declare a controller — usually a
// faction or institution that takes a rent on the chain's output. We
// derive from the dependency.institution when present (the most
// reliable signal), falling back to the first processing institution.
// If neither is present, the controller is 'unattributed'.

/**
 * @param {LegacyChain | null | undefined} chain
 * @returns {string}
 */
function inferController(chain) {
  if (chain?.dependency?.institution) return chain.dependency.institution;
  const first = Array.isArray(chain?.processingInstitutions) ? chain.processingInstitutions[0] : null;
  if (first) return first;
  return 'unattributed';
}

// ── Dependencies ─────────────────────────────────────────────────────────
// A chain's dependencies are: its required resource (if any), its
// upstream chains, and any processing institution it needs. The
// resulting list is a flat strings array suitable for "what does this
// chain need?" displays.

/**
 * @param {LegacyChain | null | undefined} chain
 * @param {unknown} [printedResource] the source the page gives the chain (`chainPrintName`)
 * @returns {string[]}
 */
function inferDependencies(chain, printedResource = chain?.resource) {
  /** @type {string[]} */
  const out = [];
  if (chain?.resource) out.push(`resource: ${printedResource}`);
  if (Array.isArray(chain?.upstreamChains)) {
    for (const u of chain.upstreamChains) out.push(`upstream: ${u}`);
  }
  if (Array.isArray(chain?.processingInstitutions) && chain.processingInstitutions.length) {
    out.push(`processor: ${chain.processingInstitutions[0]}`);
  }
  return out;
}

// ── Substitutes ──────────────────────────────────────────────────────────
// chain.substituteActive flags whether the chain is *currently* running
// via a substitute. The list of *possible* substitutes lives in the
// catalog rather than on the chain instance, so we report only what
// the current shape supports: a one-entry list when a substitute is
// active, empty otherwise. Tier 4.16 (custom content as causal objects)
// will expand this; for now it's a faithful read of available data.

/**
 * @param {LegacyChain | null | undefined} chain
 * @returns {string[]}
 */
function inferSubstitutes(chain) {
  if (chain?.substituteActive) return ['active magical / alternative substitute in use'];
  return [];
}

// ── Composer ─────────────────────────────────────────────────────────────

/**
 * Build a structured supply-chain state for a single chain.
 *
 * Pure; idempotent; lossless on legacy fields. Returns null for
 * nullish input.
 *
 * @param {LegacyChain | null | undefined} chain      Active chain entry from
 *                            settlement.economicState.activeChains[].
 * @param {object | null} [settlement] Optional context — reserved for
 *                            controller-by-faction-archetype derivation
 *                            in future iterations.
 * @returns {DerivedSupplyChainState|null}
 */
export function deriveSupplyChainState(chain, settlement) {
  if (!chain || typeof chain !== 'object') return null;

  const baseStatus = canonicalSupplyChainStatus(chain.status);
  const regionalPressures = inferRegionalPressures(chain, settlement);
  const status = applyRegionalPressureToStatus(baseStatus, regionalPressures);
  // The derived name and the dependency line are PRINTED words (the explanation rail, the causal views, the
  // capacity and causal-state contributors, the counterfactual's labels): they are the name and source the page
  // gives the chain (`chainPrintName`: the toll's by the town's access). `resource`, `resourceKey` and the id stay
  // the record's (logic keys: the regional propagation and the goods matchers read them).
  const shown = settlement
    ? chainPrintName(chain, /** @type {{ config?: { tradeRouteAccess?: unknown } }} */ (settlement))
    : { label: chain.label, resource: chain.resource };

  return {
    // @ts-ignore -- chain is non-null here (guarded above), so chainIdFromShape's null branch is unreachable.
    id: chainIdFromShape(chain),
    // Honor canonical `name` first so re-deriving a previously-derived
    // chain produces the same shape (idempotent contract). Falls back
    // to the legacy label / chainId on first-pass derivation.
    name: chain.name || /** @type {string | undefined} */ (shown.label) || chain.chainId || 'Unnamed chain',
    needKey: chain.needKey,
    needLabel: chain.needLabel,

    status,
    // Preserve any prior legacyStatus on re-derivation; on first pass
    // capture the raw status string from the legacy shape.
    legacyStatus: chain.legacyStatus || chain.status,

    controller:          inferController(chain),
    dependencies:        inferDependencies(chain, shown.resource),
    substitutes:         inferSubstitutes(chain),
    beneficiaries:       inferBeneficiaries(chain),
    victims:             inferVictims(chain),
    failureConsequences: appendRegionalFailureContext(inferFailureConsequence(chain), regionalPressures),
    regionalPressures,

    // Carry forward common legacy fields so consumers reading the
    // legacy shape via this derivation keep working.
    outputs:                chain.outputs,
    services:               chain.services,
    resource:               chain.resource,
    resourceKey:            chain.resourceKey,
    resourceCondition:      chain.resourceCondition,
    resourceInputKey:       chain.resourceInputKey,
    resourceInputCondition: chain.resourceInputCondition,
    resourceInputAvailable: chain.resourceInputAvailable,
    exportable:             chain.exportable,
    entrepot:               chain.entrepot,
    activatedByResource:    chain.activatedByResource,
    substituteActive:       chain.substituteActive,
    resourceDepleted:       chain.resourceDepleted,
    dependency:             chain.dependency,
    // Wave 5 #1: the magic-substitution and upstream-dependency passes
    // explain WHY a chain is substituted/strained (chainMagicSubstitution.js
    // writes magicNote, computeActiveChains.js writes upstreamNote). The
    // derivation used to drop both, so the canonical surface asserted a
    // status with no receipt. Wave 8 carries magicRecovery too (the W1
    // deferred note): the substitution MAGNITUDE rides with its note, so a
    // 25% prop and a 70% rescue stop being indistinguishable downstream.
    magicNote:              chain.magicNote,
    magicRecovery:          chain.magicRecovery,
    upstreamNote:           chain.upstreamNote,
    // Phase 19: preserve processingInstitutions so the explanation
    // module can match institutions to the chains that use them as
    // processors. Earlier derivation code did not carry it forward.
    processingInstitutions: Array.isArray(chain.processingInstitutions)
      ? [...chain.processingInstitutions]
      : [],
  };
}

/**
 * Enrich every active chain on a settlement. Returns []. for missing data.
 * @param {ChainsSettlementSource | null | undefined} settlement
 * @returns {DerivedSupplyChainState[]}
 */
export function deriveAllSupplyChainStates(settlement) {
  if (!settlement) return [];
  const chains = settlement.economicState?.activeChains
              || settlement.economy?.activeChains
              || settlement.supplyChains
              || [];
  // @ts-ignore -- filter(Boolean) removes the nulls at runtime; TS does not narrow through BooleanConstructor here.
  return chains.map(c => deriveSupplyChainState(c, settlement)).filter(Boolean);
}

// ── Diagnostic helpers ────────────────────────────────────────────────────
// Cheap counters used by the simulation spine, distribution tests, and
// future Tier 4.10 "if nothing changes" forecasts.

/**
 * Count chains by canonical status. Returns { stable, strained,
 * scarce, blocked, captured, substituted, collapsing } with zeros.
 * @param {ChainsSettlementSource | null | undefined} settlement
 * @returns {Record<SupplyChainStatus, number>}
 */
export function supplyChainStatusBreakdown(settlement) {
  /** @type {Record<SupplyChainStatus, number>} */
  const out = {
    stable: 0, strained: 0, scarce: 0, blocked: 0,
    captured: 0, substituted: 0, collapsing: 0,
  };
  for (const c of deriveAllSupplyChainStates(settlement)) {
    if (out[c.status] !== undefined) out[c.status] += 1;
  }
  return out;
}

/**
 * True when any chain is in a non-stable state.
 * @param {ChainsSettlementSource | null | undefined} settlement
 * @returns {boolean}
 */
export function hasDisruptedChains(settlement) {
  for (const c of deriveAllSupplyChainStates(settlement)) {
    if (c.status !== 'stable') return true;
  }
  return false;
}
