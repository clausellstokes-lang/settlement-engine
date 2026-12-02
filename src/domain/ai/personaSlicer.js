/**
 * domain/ai/personaSlicer.js — the CLIENT persona slicer for THE PARLEY (Surveyor S3,
 * DESIGN_AI_CONTROL_SURFACE §2d + THE TOTAL-GROUNDING LAW).
 *
 * Mirroring S1's retrieval architecture (the client builds the grounding and POSTs it), this
 * builds the entity's PERSONA SLICE from belief-scoped read-models and posts it to the parley
 * edge. Two structural guarantees:
 *
 *   1. EPISTEMIC FIDELITY BY CONSTRUCTION: every facet is drawn from what the ENTITY knows —
 *      its own traits/goals, its settlement's self-knowledge (economy, season, deity, its
 *      own web), and FOGGED reads (the hegemony it BELIEVES in, its reframe stance on the
 *      asker). It never reaches into another entity's ground truth. The edge then enforces
 *      that the persona speaks ONLY from this slice (parleyCore, the citation law).
 *   2. TOTAL-GROUNDING COVERAGE: it emits EVERY required manifest key (groundingManifest.js) —
 *      so the persona slice is a superset of the entity's engine-consumer census. A dormant
 *      read degrades to a muted facet (the character "knows little there"), never a gap.
 *
 * PURE, lazy-only (rides the parley panel chunk), zero eager bytes.
 */

import { requiredManifestKeys, PERSON_FACET_KEYS } from './groundingManifest.js';
import { nameOf } from '../rulingPower.js';
import { firstPowerOf, powerOrderOf } from '../people/cardPowers.js';
import { derivedAlignment } from '../npc/characterConsumers.js';

/**
 * Structural slices of the store/world shapes THIS module reads (typed narrowly so the
 * slicer carries zero any-holes — the domain ratchet — while accepting the real objects).
 * @typedef {{ type?: string, glueType?: string, glue?: Array<{ type?: string }>, strain?: number }} BlocLite
 * @typedef {{ dominant?: string, alignment?: string, temperament?: string }} PersonalityLite
 * @typedef {{ id?: string|number, name?: string, settlementId?: string|number,
 *            alignment?: string, temperament?: string, role?: string,
 *            personality?: PersonalityLite, goal?: { short?: string }|string,
 *            factionAffiliation?: unknown, factionLink?: unknown, factionArchetype?: unknown,
 *            blocs?: BlocLite[] }} EntityLite
 * @typedef {{ from?: string|number, to?: string|number, type?: string }} RelationshipLite
 * @typedef {{ prosperity?: unknown, foodSecurity?: unknown,
 *            primaryExports?: unknown[], primaryImports?: unknown[] }} EconomyLite
 * @typedef {{ id?: string|number, name?: string, _seed?: number,
 *            npcs?: EntityLite[], relationships?: RelationshipLite[],
 *            economicState?: EconomyLite, economy?: EconomyLite, prosperity?: unknown,
 *            config?: { primaryDeitySnapshot?: unknown, cultDeitySnapshots?: unknown[] },
 *            primaryDeity?: unknown,
 *            powerStructure?: { factions?: Array<string|{ faction?: string, name?: string }> },
 *            factions?: Array<string|{ faction?: string, name?: string }>,
 *            appliedDecrees?: unknown[], decrees?: unknown[],
 *            politicsLedgers?: Record<string, { blocs?: BlocLite[] }>,
 *            blocs?: BlocLite[] }} HomeLite
 * @typedef {{ alignment?: string, role?: string, shortGoal?: string, rivalryTargets?: unknown[] }} NpcStateLite
 * @typedef {{ clock?: unknown, npcStates?: Record<string, NpcStateLite> }} WorldStateLite
 */

/** Guard a read-model call: degrade to `fallback` on any throw (dormant/partial worldState).
 *  @template T @param {() => T} fn @param {T|null} [fallback] @returns {T|null} */
function safe(fn, fallback = null) {
  try { const v = fn(); return v == null ? fallback : v; } catch { return fallback; }
}

/** @param {string} manifestKey @param {string} entityId @param {string} [label] @param {unknown} [data] */
function facet(manifestKey, entityId, label, data) {
  return { id: `${manifestKey}:${entityId}`, manifestKey, label, data: data ?? {} };
}

/** Resolve the collective voice for a settlement/faction from its dominant bloc glue (an NPC
 *  is always 'self'). Patronage (people-held, personal loyalty) ⇒ patron; anything else, or
 *  no live bloc, ⇒ the governing seat.
 *  @param {string} entityClass @param {EntityLite|HomeLite} entity @param {HomeLite|null} settlement @returns {string} */
function resolveVoice(entityClass, entity, settlement) {
  if (entityClass === 'npc') return 'self';
  const blocs = safe(() => (settlement?.politicsLedgers?.[String(settlement?.id)]?.blocs) || entity?.blocs || settlement?.blocs, []) || [];
  const dominant = Array.isArray(blocs) && blocs.length
    ? blocs.slice().sort((a, b) => (b?.strain ?? 0) - (a?.strain ?? 0))[0] : null;
  const glueType = dominant && Array.isArray(dominant.glue) && dominant.glue[0] ? dominant.glue[0].type : dominant?.glueType;
  return glueType === 'patronage' ? 'patron' : 'seat';
}

/** The person facets (NPC only) — alignment / temperament / role / goal from the NPC's own
 *  fields + live sim state (never another NPC's). Always emits all four keys (parity).
 *
 *  ⭐ W-LIVES L5 — THE PERSONA RE-ROUTE, AND IT SITS AT THE HEAD OF THE CHAIN.
 *  R7 makes alignment a READING of the soul, never a stored fact, so the derived read
 *  is consulted FIRST and the existing chain is its fallback. It is consulted through
 *  `derivedAlignment`, which returns `claim:false` — and therefore `null` here —
 *  whenever the lens carries no per-axis plane column, which is every caller today.
 *  A `??` chain whose head is null is the chain without it, so this moves no byte.
 *
 *  ⚠ AND WHY IT MUST BE `claim`, NOT A WORD: a reading with nothing to read returns
 *  no word at all. Had it returned `true_neutral` for "I cannot see", every NPC in
 *  every campaign would have re-banded to the middle the day a lens was bound.
 *  @param {EntityLite} entity @param {NpcStateLite|null|undefined} npcState @param {string} entityId
 *  @param {import('../npc/characterConsumers.js').CharacterLens|null} [lens] */
function personFacets(entity, npcState, entityId, lens) {
  const p = entity?.personality || {};
  const goal = entity?.goal;
  const derived = derivedAlignment({ npc: entity, lens });
  /** @type {Record<string, unknown>} */
  const values = {
    alignment: derived.word ?? entity?.alignment ?? npcState?.alignment ?? p.alignment ?? null,
    temperament: p.dominant ?? entity?.temperament ?? p.temperament ?? null,
    role: (entity ? officeAsHeld(entity) : undefined) ?? npcState?.role ?? null, // 127-34: the AI persona reads the office as printed
    goal: (typeof goal === 'object' && goal ? goal.short : undefined) ?? npcState?.shortGoal ?? goal ?? null,
  };
  return PERSON_FACET_KEYS.map((k) => facet(k, entityId, k, { [k]: values[k] }));
}

/**
 * Build the persona slice payload the client POSTs to the parley edge. Belief-scoped,
 * manifest-complete. Pure (the read-model calls are all pure + guarded).
 *
 * @param {{
 *   entity?: EntityLite|HomeLite|null, entityClass?: 'npc'|'settlement'|'faction',
 *   settlement?: HomeLite|null, worldState?: WorldStateLite|null, settlements?: unknown[],
 *   tick?: number, askerId?: string|null, personaLabel?: string,
 *   deps?: { hegemonyFear?: Function, season?: Function, reframe?: Function },
 *   lens?: import('../npc/characterConsumers.js').CharacterLens|null,
 * }} [args]
 * @returns {{ entityId: string, entityClass: string, voice: string, personaLabel: string,
 *            facets: Array<{ id: string, manifestKey: string, label?: string, data: unknown }> }}
 */
export function buildPersonaSlice({
  entity, entityClass, settlement = null, worldState = null, settlements = [],
  tick = 0, askerId = null, personaLabel = '', deps = {}, lens = null,
} = {}) {
  const e = /** @type {EntityLite & HomeLite} */ (entity && typeof entity === 'object' ? entity : {});
  const cls = entityClass === 'settlement' || entityClass === 'faction' ? entityClass : 'npc';
  const entityId = String(e.id ?? (cls === 'settlement' ? settlement?.id : '') ?? 'entity');
  /** @type {HomeLite|null} */
  const home = settlement || (cls === 'settlement' ? e : null);
  const observerId = String((cls === 'settlement' ? (home?.id ?? entityId) : (e.settlementId ?? home?.id ?? entityId)));
  const npcState = safe(() => worldState?.npcStates?.[entityId], null);
  const voice = resolveVoice(cls, e, home);

  const facets = [];

  // person facets (NPC only)
  if (cls === 'npc') facets.push(...personFacets(e, npcState, entityId, lens));

  // (a) faction / archetype / stance — the entity's own affiliation + the home roster
  //
  // THE FACTION-KEY LAW. The roster name routes through the canonical rulingPower.nameOf
  // (`.faction || .name`) — never a hand-rolled accessor. Real powerStructure.factions
  // records carry the display name in `.faction` and carry NO `.name` at all (executed
  // generateSettlementPipeline probe: keys [faction, modifier, power, desc, isGoverning,
  // category, rawPower, powerLabel, modifiers, legitimacyCrisis, crisisNote] over 361
  // records across all six tiers). An earlier cut read `.name`, so every record mapped to
  // undefined, `.filter(Boolean)` dropped them all, and this roster was ALWAYS empty —
  // silently, because an empty roster is indistinguishable from a settlement that has none.
  // Same defect class and same cure as the npcLadder faction key (composite 25749ae5 /
  // dc0b6e2b) and the ChroniclePanel snapshot rows.
  //
  // ONE SHAPE REACHES THIS LINE since the people car (PEOPLE-5A, M-2): the powers,
  // `powerStructure.factions` (`.faction`). The NPC grouping (top-level `.factions`) is no
  // longer read, and a neighbour's own powers live on its `powerStructure` like any place.
  // The `typeof f === 'string'` arm stays for a hand-built roster of bare names: nameOf
  // reads properties, so it returns '' for a bare string and `.filter(Boolean)` would drop it.
  // The entity's AFFILIATION is its FIRST-RANK power (its memberships, M-1b), never the
  // shim's derived `factionAffiliation`; a world entity with no memberships keeps its link.
  // @enforced-by tests/domain/personaSlicerFactionRoster.test.js
  facets.push(facet('faction', entityId, 'Faction', safe(() => ({
    affiliation: firstPowerOf(e, powerOrderOf(home)) ?? e.factionLink ?? null,
    archetype: e.factionArchetype ?? null,
    roster: (home?.powerStructure?.factions || []).map((f) => (typeof f === 'string' ? f : nameOf(f))).filter(Boolean).slice(0, 8),
  }))));

  // (b) HEGEMONY through the entity's FOG — she ranks powers as her BELIEFS rank them
  facets.push(facet('hegemony', entityId, 'Believed spheres', safe(() => {
    const hf = deps.hegemonyFear ? deps.hegemonyFear({ worldState }) : null;
    return hf && typeof hf.believedSpheresFor === 'function' ? hf.believedSpheresFor(observerId) : {};
  }, {})));

  // (c) standing rulings/decrees touching the settlement (felt through the reframe layer)
  facets.push(facet('rulings', entityId, 'Standing rulings', safe(() => ({
    decrees: (home?.appliedDecrees || home?.decrees || []).slice(0, 6),
  }))));

  // (d) deity + doctrine + imposed cult/heresy
  facets.push(facet('deity_doctrine', entityId, 'Faith', safe(() => ({
    patron: home?.config?.primaryDeitySnapshot ?? home?.primaryDeity ?? null,
    cults: (home?.config?.cultDeitySnapshots || []).slice(0, 4),
  }))));

  // (e) economy — prosperity, food security, trade dependencies (self-knowledge)
  facets.push(facet('economy', entityId, 'Livelihood', safe(() => {
    const econ = home?.economicState || home?.economy || {};
    return {
      prosperity: econ.prosperity ?? home?.prosperity ?? null,
      foodSecurity: econ.foodSecurity ?? null,
      exports: (econ.primaryExports || []).slice(0, 4),
      imports: (econ.primaryImports || []).slice(0, 4),
    };
  })));

  // (f) SEASON + its pressures (the character feels the season)
  facets.push(facet('season', entityId, 'Season', safe(() => {
    const s = deps.season ? deps.season({ rngSeed: home?._seed, clock: worldState?.clock, settlement: home, settlementId: observerId }) : null;
    return s ? { season: s.season, weekOfYear: s.weekOfYear, year: s.year } : {};
  }, {})));

  // (g) the NPC web — the entity's own patron/rival/kin/bloc edges (people-held travel here)
  facets.push(facet('npc_web', entityId, 'Ties', safe(() => ({
    ties: (home?.relationships || [])
      // PEOPLE-4 TIES (R-P7): directed — the entity's own tie, then the ties naming it.
      // TODO(PEOPLE-5): a v1 save's `npc1Id`/`npc2Id` pair is read as `from`/`to` by the migration.
      .filter((r) => r && (String(r.from) === entityId || String(r.to) === entityId))
      .sort((a, b) => Number(String(b.from) === entityId) - Number(String(a.from) === entityId))
      .map((r) => ({ type: r.type, with: String(r.from) === entityId ? r.to : r.from }))
      .slice(0, 10),
    rivalries: (npcState?.rivalryTargets || []).slice(0, 6),
  }))));

  // (h) reframes — the entity's current READING of the asker (the curdled gift colors it)
  facets.push(facet('reframes', entityId, 'Stance on the asker', safe(() => {
    if (!askerId || !deps.reframe) return {};
    /** @type {Record<string, unknown>} */
    const readings = {};
    for (const actClass of ['aid', 'tribute', 'trade_dependence', 'kinship']) {
      const r = deps.reframe(worldState, observerId, String(askerId), actClass);
      if (r) readings[actClass] = r.reading ?? r;
    }
    return { readings };
  }, {})));

  return {
    entityId,
    entityClass: cls,
    voice,
    personaLabel: personaLabel || e.name || (cls === 'settlement' ? home?.name : '') || `a ${cls}`,
    facets,
  };
}

/** The manifest keys the built slice covers (for the client-side parity self-check).
 *  @param {{ facets?: Array<{ manifestKey: string }> }|null|undefined} slice @returns {string[]} */
export function sliceManifestKeys(slice) {
  return [...new Set((slice?.facets || []).map((f) => f.manifestKey))];
}

/** True iff the built slice covers every required manifest key for its entity class.
 *  @param {{ facets?: Array<{ manifestKey: string }>, entityClass?: string }|null|undefined} slice @returns {boolean} */
export function sliceCoversManifest(slice) {
  const have = new Set(sliceManifestKeys(slice));
  return requiredManifestKeys(slice?.entityClass || 'npc').every((k) => have.has(k));
}
import { officeAsHeld } from '../../data/officeHolderForms.js'; // CULTURE-TRUE 127 (127-34): the one print door of a person's office; at the end of the file, so no cited line moves
