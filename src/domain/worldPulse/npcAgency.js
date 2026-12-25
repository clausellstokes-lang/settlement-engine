import { withoutCrownTitles } from '../facts/titleIsNotAClass.js'; import { titleWordKey } from '../../data/holderTitleForms.js'; import { clamp01 } from '../../kernel/math.js';
import { stablePart } from './worldState.js';
import { relationshipRoles } from './relationshipEvolution.js';
import {
  readCorruptionClimate, npcCorruptibleFlaw, corruptibility, corruptionVectorForFlaw, spawnCorruptionChance,
  onsetHazard, exposureChance, demoteDotRank, CORRUPTION_TUNING, guildEffectiveSecurity,
  npcHomeInstitution, PATRONAGE_TUNING,
  hasCorruptingDeity, npcDeityDisfavor } from '../corruption.js';
// THE RESOLVER CHOKEPOINT (§1) rides a LAZY leaf, NOT eager corruption.js — see
// corruptionLeash.js's first-paint note. npcAgency is the lazy engine chunk, so
// this import adds nothing to first paint.
import { resolveLeash, isWilledLeash, corruptMarkOf, patronageSecurityDrag } from '../corruptionLeash.js';
import { allegianceOf } from '../people/allegiance.js';
import { firstRankMembershipOf, powerOrderOf } from '../people/membership.js';
// Phase 4 W-F3 site #7 — the corruption-plane amplifier over the onset (flaw-expression)
// pressure channel. Reads the settlement's TICK-START faithProfile.piety + patron plane
// position; 1.0 (byte-identical) for a deity-free / legacy 3-axis / non-devout settlement.
import { corruptionPlaneMultOf, skimPressureMultFor } from './piety.js';
// H17: per-advance indices replacing evaluateNpcRules' O(states × (settlements + edges)) rescan.
import { settlementByIdIndex, edgeAdjacencyIndex } from './tickIndices.js';
import { NPC_GOAL_NEWS, NPC_ROLE_MEANS, npcCandidateReasons, pickLine, plainTrait } from './eventProse.js';
import { branchedGoalsFor } from './npcGoalBranches.js';
import { NPC_AIMS, NPC_AIM_FRAMES, TARGETED_NPC_DEEDS, UNTARGETED_NPC_DEEDS } from './heraldDeeds.js';

export const NPC_ROLE_ARCHETYPES = Object.freeze({
  ruler: {
    labels: ['ruler', 'lord', 'lady', 'mayor', 'governor', 'reeve', 'chief', 'prince', 'duke', 'baron'],
    influenceBasis: ['legal_authority', 'public_legitimacy', 'tax_revenue'],
    preferredActions: ['suppress', 'reform', 'mobilize', 'bargain'],
  },
  heir: {
    labels: ['heir', 'claimant', 'scion', 'successor'],
    influenceBasis: ['blood_claim', 'elite_support', 'public_legitimacy'],
    preferredActions: ['seek_promotion', 'undermine_rival', 'bargain', 'expose'],
  },
  military: {
    labels: ['captain', 'marshal', 'general', 'guard', 'commander', 'knight', 'sheriff'],
    influenceBasis: ['manpower', 'defense_readiness', 'security'],
    preferredActions: ['mobilize', 'suppress', 'protect', 'sabotage'],
  },
  merchant: {
    labels: ['merchant', 'guild', 'factor', 'trader', 'banker', 'caravan', 'broker'],
    influenceBasis: ['wealth', 'trade_connectivity', 'debt'],
    preferredActions: ['bargain', 'hoard', 'exploit', 'seek_promotion'],
  },
  religious: {
    labels: ['priest', 'cleric', 'bishop', 'abbot', 'oracle', 'cult', 'temple'],
    influenceBasis: ['religious_authority', 'healing_capacity', 'moral_legitimacy'],
    preferredActions: ['protect', 'reform', 'expose', 'suppress'],
  },
  criminal: {
    labels: ['thief', 'gang', 'smuggler', 'crime', 'bandit', 'fence', 'assassin'],
    influenceBasis: ['criminal_opportunity', 'blackmail', 'contraband'],
    preferredActions: ['exploit', 'sabotage', 'defect', 'hoard'],
  },
  arcane: {
    labels: ['mage', 'wizard', 'sage', 'arcanist', 'witch', 'alchemist'],
    influenceBasis: ['arcane_authority', 'knowledge', 'specialist_services'],
    preferredActions: ['reform', 'bargain', 'expose', 'protect'],
  },
  civic: {
    labels: ['judge', 'clerk', 'elder', 'steward', 'council', 'scribe'],
    influenceBasis: ['bureaucracy', 'law_order', 'public_services'],
    preferredActions: ['reform', 'bargain', 'expose', 'protect'],
  },
  healer: {
    labels: ['healer', 'doctor', 'surgeon', 'midwife', 'apothecary'],
    influenceBasis: ['healing_capacity', 'public_trust', 'service_dependency'],
    preferredActions: ['protect', 'reform', 'bargain', 'hoard'],
  },
  labor_resource: {
    labels: ['miner', 'farmer', 'forester', 'labor', 'teamster', 'dock', 'mill'],
    influenceBasis: ['labor_capacity', 'resource_access', 'food_security'],
    preferredActions: ['mobilize', 'bargain', 'defect', 'protect'],
  },
  diplomat_outsider: {
    labels: ['envoy', 'ambassador', 'emissary', 'outsider', 'foreign', 'legate'],
    influenceBasis: ['external_patronage', 'diplomacy', 'trade_route'],
    preferredActions: ['bargain', 'defect', 'expose', 'seek_promotion'],
  },
  dissident: {
    labels: ['rebel', 'agitator', 'dissident', 'reformer', 'radical', 'prophet'],
    influenceBasis: ['public_grievance', 'ideology', 'crowd_support'],
    preferredActions: ['mobilize', 'expose', 'sabotage', 'undermine_rival'],
  },
});

export const NPC_ACTION_FAMILIES = Object.freeze({
  protect: {
    pressureKinds: ['food', 'disease', 'conflict'],
    severityBias: 0.12,
    proposalAt: 0.82,
    patch: { loyalty: 0.03, momentum: 0.08 },
  },
  exploit: {
    pressureKinds: ['trade', 'crime', 'food'],
    severityBias: 0.16,
    proposalAt: 0.7,
    patch: { momentum: 0.1, corruptionHeat: 0.08, loyalty: -0.02 },
  },
  reform: {
    pressureKinds: ['legitimacy', 'disease', 'trade'],
    severityBias: 0.1,
    proposalAt: 0.76,
    patch: { momentum: 0.08, loyalty: 0.02 },
  },
  suppress: {
    pressureKinds: ['legitimacy', 'crime', 'conflict'],
    severityBias: 0.18,
    proposalAt: 0.7,
    patch: { momentum: 0.09, loyalty: -0.03, resentmentGenerated: 0.08 },
  },
  bargain: {
    pressureKinds: ['trade', 'food', 'legitimacy'],
    severityBias: 0.08,
    proposalAt: 0.82,
    patch: { momentum: 0.07, leverage: 0.06 },
  },
  defect: {
    pressureKinds: ['legitimacy', 'conflict'],
    severityBias: 0.2,
    proposalAt: 0.62,
    patch: { momentum: -0.05, loyalty: -0.12 },
  },
  expose: {
    pressureKinds: ['legitimacy', 'crime'],
    severityBias: 0.15,
    proposalAt: 0.68,
    patch: { momentum: 0.08, leverage: 0.04 },
  },
  hoard: {
    pressureKinds: ['food', 'trade'],
    severityBias: 0.14,
    proposalAt: 0.74,
    patch: { momentum: 0.08, corruptionHeat: 0.06 },
  },
  mobilize: {
    pressureKinds: ['conflict', 'legitimacy', 'food'],
    severityBias: 0.16,
    proposalAt: 0.72,
    patch: { momentum: 0.1, loyalty: 0.01 },
  },
  sabotage: {
    pressureKinds: ['crime', 'conflict', 'trade'],
    severityBias: 0.22,
    proposalAt: 0.62,
    patch: { momentum: 0.1, corruptionHeat: 0.1, loyalty: -0.04 },
  },
  seek_promotion: {
    pressureKinds: ['legitimacy', 'trade', 'conflict'],
    severityBias: 0.18,
    proposalAt: 0.62,
    patch: { momentum: 0.12, ambitionHeat: 0.08 },
  },
  undermine_rival: {
    pressureKinds: ['legitimacy', 'crime', 'trade'],
    severityBias: 0.2,
    proposalAt: 0.64,
    patch: { momentum: 0.1, corruptionHeat: 0.08 },
  },
});

const ALIGNMENTS = [
  'lawful_good',
  'neutral_good',
  'lawful_neutral',
  'true_neutral',
  'chaotic_neutral',
  'lawful_evil',
  'neutral_evil',
  'chaotic_evil',
];
const IDEALS = ['order', 'mercy', 'prosperity', 'tradition', 'security', 'freedom', 'knowledge', 'glory', 'faith', 'justice'];
const BONDS = ['family_house', 'faction_patron', 'public_oath', 'old_debt', 'sacred_place', 'merchant_route', 'military_unit', 'forbidden_secret'];
const FLAWS = ['pride', 'greed', 'cowardice', 'vengeance', 'naivete', 'paranoia', 'zealotry', 'indulgence'];
const WEAKNESSES = ['debt', 'blackmail', 'sick_relative', 'old_crime', 'vanity', 'fear_of_exile', 'forbidden_love', 'succession_claim'];
const GOALS = [
  'secure_office',
  'protect_followers',
  'expand_influence',
  'settle_rivalry',
  'restore_order',
  'profit_from_change',
  'control_institution',
  'win_public_legitimacy',
  'bind_external_patron',
  'survive_crisis',
];

/** @param {any} value */

/**
 * @param {any} saveId
 * @param {import('../settlement.schema.js').SimNpc} npc
 * @param {any} index
 */
export function npcId(saveId, npc, index) {
  return `${saveId}:${npc?.id || stablePart(npc?.name || npc?.label || `npc_${index}`)}`;
}

/**
 * Mirror tick-evolved corruption from worldState.npcStates back onto a
 * settlement's NPCs, so the dossier reflects corruption acquired (or
 * shed) during world-pulse ticks — not just at generation. Pure + deterministic
 * (no rng/Date); returns the same settlement reference when nothing changed.
 */
/**
 * @param {import('../settlement.schema.js').SimSettlement} settlement
 * @param {any} npcStates
 * @param {any} settlementId
 */
export function mirrorCorruptionOntoSettlement(settlement, npcStates, settlementId) {
  const npcs = settlement?.npcs;
  if (!Array.isArray(npcs) || !npcStates) return settlement;
  let changed = false;
  const nextNpcs = npcs.map((npc, index) => {
    const st = npcStates[npcId(settlementId, npc, index)];
    if (!st) return npc;
    const corrupt = !!st.corruption;
    const vector = st.corruptionProfile?.vector || null;
    const ousted = !!st.ousted;
    const timesExposed = st.timesExposed || 0;
    // W-DOCTRINE-3b — the foreign LEASH rides the SAME sync (the dual-write mirror
    // discipline: the leash sits beside `corrupt` on BOTH sides of the settlement.npcs ↔
    // npcStates seam). npcStates.corruptionLeash is written ONLY by the gated corruptionWeb
    // mint — absent in every legacy world ⇒ this branch is inert ⇒ byte-identical. It carries
    // onto corruptTies.leash so resolveLeash reads a minted asset exactly like a DM-composed one.
    const leash = corrupt && st.corruptionLeash && typeof st.corruptionLeash === 'object' ? st.corruptionLeash : null;
    const leashChanged = !!leash && JSON.stringify(npc.corruptTies?.leash ?? null) !== JSON.stringify(leash);
    if (npc.corrupt === corrupt && npc.corruptionVector === vector && !!npc.ousted === ousted && (npc.timesExposed || 0) === timesExposed && !leashChanged) return npc;
    changed = true;
    return {
      ...npc, corrupt, corruptionVector: vector, timesExposed, ...(ousted ? oustedMark(npc) : {}),
      // whoever is ousted is marked, and holds no rank in any power (people/oustedPlace.js); the keys in the order they always had
      ...(leashChanged ? { corruptTies: { ...(npc.corruptTies || {}), leash } } : {}),
    };
  });
  return changed ? { ...settlement, npcs: nextNpcs } : settlement;
}

/**
 * @param {any} rng
 * @param {any} arr
 */
function pick(rng, arr) {
  return arr[Math.floor(rng.random() * arr.length)] || arr[0];
}

// ⚠ THREE RUNGS WERE DELETED HERE, NOT DISABLED (2026-08-11) — the same three,
// for the same reason, as disposition.importanceWeight, whose comment carries the
// full census. This function and that one are DELIBERATE MIRRORS ("mirrors
// npcAgency.notability so the agency layer and the disposition read the same
// authored-importance ladder"), so they are repaired together or they drift.
// `npc.notability` and `npc.dots` have no writer anywhere in this repo; the
// `importance` arms short-circuit above them, so the deletion cannot change an
// answer for any shape the estate produces.
/** @param {import('../settlement.schema.js').SimNpc} npc */
function notability(npc = {}) {
  if (npc.importance === 'pillar') return 1;
  if (npc.importance === 'key') return 0.82;
  if (npc.importance === 'notable') return 0.62;
  return 0.38;
}

/** @param {import('../settlement.schema.js').SimNpc} npc */
function dotRankFor(npc = {}) {
  const score = notability(npc);
  if (score >= 0.82) return 3;
  if (score >= 0.6) return 2;
  return 1;
}

/**
 * The NPC's simulation archetype, read from its own text: name, label, role, title and
 * description, first match over NPC_ROLE_ARCHETYPES' insertion order, `civic` by default.
 *
 * ⚠ EXPORTED SO A PIN CAN DRIVE THE SHIPPED FUNCTION, not a copy of it. A role label is
 * display copy that FIVE classifiers read as a substring, and this is the one that lives
 * furthest from the catalog - a rename proved inert on the other four still moved an NPC's
 * influenceBasis here (tests/generators/roleCategory.test.js). No behaviour change.
 *
 * @param {import('../settlement.schema.js').SimNpc} npc
 */
export function inferRoleArchetype(npc = {}) {
  const text = titleWordKey(`${npc.name || ''} ${npc.label || ''} ${withoutCrownTitles(npc.role)} ${withoutCrownTitles(npc.title)} ${withoutCrownTitles(npc.description)}`).toLowerCase(); // CULTURE-TRUE 127 (127-17): a rule reads 127's printed forms as their faces (the title door)
  for (const [role, def] of Object.entries(NPC_ROLE_ARCHETYPES)) {
    if ((def.labels || []).some(label => text.includes(label))) return role;
  }
  return 'civic';
}

/**
 * @param {import('../settlement.schema.js').SimNpc} [npc]
 * @param {any} [item]
 * @param {number} [index]
 */
function factionIdFor(npc = {}, item, index) {
  // The card's FIRST-RANK MEMBERSHIP is the generator's canonical faction handle (the people car writes
  // `memberships: [{ power, rank }]`; people/membership.js :: firstRankMembershipOf, tie-broken by the powers'
  // order, the seat first); read it so an NPC seats into its named power instead of the positional-index
  // fallback below. stablePart(power) lines up with seatNpcsIntoFactions' stablePart(faction.name) because both
  // derive from the power's `faction` field.
  // ⛔ RE-POINTED (GREEN-TIP, 2026-11-10): this slot read `factionAffiliation`, which the people car retired from
  // every card (15207301f), so on a current record every NPC fell through to 'unaffiliated' and
  // seatNpcsIntoFactions seated nobody (60/60 soak births). The retired read kept beside it while the pulse's own
  // writers still wrote that field LEFT with them (the chair's ruling 4): no writer writes it now.
  const membershipPower = firstRankMembershipOf(npc, powerOrderOf(item?.settlement))?.power;
  const direct = npc.factionId || npc.faction || npc.affiliation || membershipPower || npc.organizationId || npc.organization;
  if (direct) return stablePart(direct);
  const factions = item.settlement?.factions || item.settlement?.powerFactions || item.settlement?.politics?.factions || [];
  const faction = factions[(/** @type {any} */ (index)) % Math.max(1, factions.length)];
  return faction ? stablePart(faction.id || faction.name || faction.label) : 'unaffiliated';
}

/**
 * @param {any} pressureIdx
 * @param {any} settlementId
 * @param {any[]} [kinds]
 */
function pressureScore(pressureIdx, settlementId, kinds = []) {
  return kinds
    .map((/** @type {any} */ kind) => pressureIdx.get?.(settlementId, kind)?.score || 0)
    .reduce((/** @type {any} */ max, /** @type {any} */ score) => Math.max(max, score), 0);
}

/**
 * @param {any} snapshot
 * @param {any} state
 */
function settlementForState(snapshot, state) {
  // H17: O(1) id lookup (FIRST-wins, matching the prior linear .find) instead of an O(settlements)
  // rescan per NPC state.
  return settlementByIdIndex(snapshot).get(String(state.settlementId)) || null;
}

/**
 * @param {any} snapshot
 * @param {any} settlementId
 */
function dominantRelationshipContext(snapshot, settlementId) {
  const states = snapshot?.worldState?.relationshipStates || {};
  const sid = String(settlementId);
  // H17: iterate only the edges TOUCHING sid (edge-order preserved) instead of the whole graph per
  // NPC state. The index keys on the normalized from/to the snapshot always carries, so every edge
  // here satisfies the old `from === sid || to === sid` guard — it is dropped as a proven no-op.
  for (const edge of edgeAdjacencyIndex(snapshot?.regionalGraph).get(sid) || []) {
    const from = String(edge.from || edge.source || '');
    const to = String(edge.to || edge.target || '');
    const key = edge.id || `rel.${from}.${to}`;
    const rel = states[key]?.relationshipType || edge.relationshipType || edge.type || 'neutral';
    if (rel === 'vassal') {
      // A pulse-driven subjugation may have crowned the authored 'to'
      // side as overlord — resolve roles state-first, never raw orientation,
      // or the conqueror's NPCs plot to break their own vassalage.
      const { juniorId } = relationshipRoles(edge, states[key]);
      return juniorId === sid ? 'vassal' : 'overlord';
    }
    if (rel === 'hostile' || rel === 'cold_war') return rel;
    if (rel === 'allied') return 'allied';
  }
  return 'local';
}

// Crisis classification is by archetype id ONLY (the activeConditions.js
// catalog) — label prose must never branch goals: 'siege_lifted' is recovery,
// not siege, and a DM label like 'War festival' is not war. DM-authored
// custom_crisis conditions carry catalog affectedSystems instead of a mapped
// archetype, so they signal crisis through those systems.
const CRISIS_ARCHETYPES = new Set(['famine', 'plague', 'war_pressure', 'rebellion']);
const CRISIS_SYSTEMS = ['food_security', 'healing_capacity', 'defense_readiness'];

/** @param {any} c */
function isCrisisCondition(c) {
  if (!c) return false;
  if (CRISIS_ARCHETYPES.has(c.archetype)) return true;
  return c.archetype === 'custom_crisis'
    && (c.affectedSystems || []).some((/** @type {any} */ s) => CRISIS_SYSTEMS.includes(s));
}

/**
 * @param {any} snapshot
 * @param {any} state
 */
function contextForNpc(snapshot, state) {
  const item = settlementForState(snapshot, state);
  const tier = item?.settlement?.tier || 'village';
  const active = item?.activeConditions || [];
  // The signature carries archetype ids only — a condition without an
  // archetype is dropped rather than falling back to label, so a cosmetic
  // label edit can never re-trigger a goal rebranch.
  const conditions = active
    .map((/** @type {any} */ c) => (typeof c?.archetype === 'string' ? c.archetype : ''))
    .filter(Boolean)
    .sort()
    .slice(0, 3);
  const relationship = dominantRelationshipContext(snapshot, state.settlementId);
  return {
    tier,
    conditions,
    crisis: active.some(isCrisisCondition),
    relationship,
    signature: `${tier}|${relationship}|${conditions.join(',')}`,
  };
}

/**
 * ⭐ W-LIVES L5 (F15) — THE RULE TREE MOVED OUT, AND IT IS A TABLE NOW.
 *
 * Eleven nested `if`s lived here and their behaviour was FIRST MATCH WINS. F15
 * priced the conversion to a weighted branch table as this car's sub-task, and the
 * table's weights make the old behaviour a theorem rather than a test result: with
 * no character tilt supplied — which is every caller in this file — the highest
 * priority eligible rule has the strictly highest score, always.
 *
 * The tree left with its own `tierDirection`, which had no other reader here. Its
 * home is now `src/domain/worldPulse/npcGoalBranches.js`.
 * @param {any} state
 * @param {any} context
 */
function branchedGoals(state, context) {
  return branchedGoalsFor({ state, context });
}

/** The faction seat a dot-rank carries. EXPORTED for ENC-2's willed-leash DISCOVERY end:
 *  a demotion writes `dotRank` and `factionSeat` together, and the corruption web — the
 *  ONE writer of a leash, and therefore the only lawful home for severing one — must
 *  demote with the same table this lane does rather than a second copy of it.
 *  @param {any} dotRank */
export function roleSeatFor(dotRank) {
  if (dotRank >= 3) return 'leader_champion';
  if (dotRank === 2) return 'lieutenant_operator';
  return 'agent_protege';
}

/**
 * @param {any} worldState
 * @param {any} snapshot
 * @param {any} rng
 */
export function ensureNpcStates(worldState, snapshot, rng) {
  const npcStates = { ...(worldState.npcStates || {}) };
  for (const item of snapshot.settlements) {
    const npcs = item.settlement?.npcs || [];
    // Per-settlement corruption climate (criminal presence / crime / security /
    // prosperity), used as the fallback rule for legacy saves whose NPCs predate
    // generation-time corruption (no npc.corrupt set).
    const climate = readCorruptionClimate(item.settlement);
    npcs.forEach((/** @type {any} */ npc, /** @type {any} */ index) => {
      const id = npcId(item.id, npc, index);
      if (npcStates[id]) {
        let st = npcStates[id];
        // Adopt DM/event-driven corruption changes from the settlement NPC
        // (authoritative between ticks): EXPOSE_CORRUPTION and
        // criminal-institution removal clear npc.corrupt + bump timesExposed, so
        // they must stick here instead of being re-mirrored from stale npcState.
        const mark = corruptMarkOf(npc, item.settlement);
        if (typeof mark === 'boolean'
            && (mark !== st.corruption || (npc.timesExposed || 0) !== (st.timesExposed || 0))) {
          st = {
            ...st,
            corruption: mark,
            corruptionProfile: mark ? st.corruptionProfile : { corrupted: false, vector: null },
            corruptionHeat: mark ? st.corruptionHeat : 0,
            timesExposed: Math.max(npc.timesExposed || 0, st.timesExposed || 0),
            ousted: npc.ousted || st.ousted || false,
          };
        }
        // Editor roster wave — adopt a DM/event-driven importance change
        // (PROMOTE_NPC / DEMOTE_NPC swap npc.importance) into dotRank +
        // factionSeat, same "authoritative between ticks" posture as the
        // corruption adoption above. Guarded by the adoptedImportance marker:
        // adoption fires only when the SETTLEMENT side changed, so a sim-side
        // seek_promotion's raised dotRank is not clobbered back every tick by
        // an unchanged npc.importance.
        if (typeof npc.importance === 'string' && st.adoptedImportance === undefined) {
          // Legacy npcState predating the marker: seed it WITHOUT adopting —
          // re-deriving dotRank here would clobber a sim-evolved promotion
          // (seek_promotion) once on every pre-existing save at upgrade time.
          st = { ...st, adoptedImportance: npc.importance };
        } else if (typeof npc.importance === 'string' && npc.importance !== st.adoptedImportance) {
          const dotRank = dotRankFor(npc);
          st = { ...st, dotRank, factionSeat: roleSeatFor(dotRank), adoptedImportance: npc.importance };
        }
        if (!st.contextSignature) {
          const context = contextForNpc(snapshot, { settlementId: item.id });
          st = { ...st, contextSignature: context.signature, contextTier: context.tier };
        } else {
          // Keep contextSignature current even when the context shift produces NO
          // branched goals. evaluateNpcRules only advances the signature through a
          // goal_rebranch candidate, so a non-branching transition (e.g. a hostile
          // edge cooling to neutral for a role with no neutral branch) used to
          // leave the signature permanently stale — re-classifying every tick with
          // no effect and mis-labelling a LATER branching transition's "from"
          // context. When the live context still branches we leave the signature
          // alone so evaluateNpcRules can fire the rebranch; only the no-branch
          // case is reconciled silently here (no candidate, no news).
          const context = contextForNpc(snapshot, { settlementId: st.settlementId });
          if (context.signature !== st.contextSignature && !branchedGoals(st, context)) {
            st = { ...st, contextSignature: context.signature, contextTier: context.tier };
          }
        }
        npcStates[id] = st;
        return;
      }
      const local = rng.fork(`npc:${id}`);
      // Corruption is decided at generation (corruptionPass sets npc.corrupt +
      // vector); the world-pulse mirrors it. One rng draw is kept here so a legacy
      // save's downstream NPC-trait draws keep their positions. No criminal
      // institution → no corruption (the rule), regardless of personality.
      // J-19: drawn for every card so no stream shifts; a v3 card ignores it (corruptMarkOf decides).
      const corruptRoll = local.random();
      const genFlaw = npcCorruptibleFlaw(npc);
      let corrupt;
      let corruptVector;
      const mark = corruptMarkOf(npc, item.settlement);
      if (typeof mark === 'boolean') {
        corrupt = mark;
        corruptVector = corrupt ? (npc.corruptionVector || allegianceOf(npc)?.vector || corruptionVectorForFlaw(genFlaw)) : null;
      } else if (climate.hasCriminalInst && genFlaw) {
        corrupt = corruptRoll < spawnCorruptionChance(climate);
        corruptVector = corrupt ? corruptionVectorForFlaw(genFlaw) : null;
      } else {
        corrupt = false;
        corruptVector = null;
      }
      const roleArchetype = inferRoleArchetype(npc);
      const roleDef = (/** @type {any} */ (NPC_ROLE_ARCHETYPES))[roleArchetype] || NPC_ROLE_ARCHETYPES.civic;
      const dotRank = dotRankFor(npc);
      npcStates[id] = {
        npcId: id,
        settlementId: item.id,
        name: npc.name || npc.label || `NPC ${index + 1}`,
        roleArchetype,
        factionId: factionIdFor(npc, item, index),
        factionSeat: roleSeatFor(dotRank),
        dotRank,
        // Marker for the editor promote/demote adoption above: dotRank was
        // seeded from THIS importance, so only a later change re-adopts.
        adoptedImportance: typeof npc.importance === 'string' ? npc.importance : null,
        influenceBasis: [...roleDef.influenceBasis],
        alignment: corrupt ? `corrupted_${pick(local, ALIGNMENTS)}` : pick(local, ALIGNMENTS),
        ideal: corrupt ? `corrupted_${pick(local, IDEALS)}` : pick(local, IDEALS),
        bond: corrupt && local.random() < 0.45 ? `corrupted_${pick(local, BONDS)}` : pick(local, BONDS),
        flaw: corrupt ? `corrupted_${pick(local, FLAWS)}` : pick(local, FLAWS),
        weakness: corrupt && local.random() < 0.4 ? `corrupted_${pick(local, WEAKNESSES)}` : pick(local, WEAKNESSES),
        shortGoal: pick(local, GOALS),
        longGoal: pick(local, GOALS),
        ambition: Math.min(1, Math.max(0.15, notability(npc) + local.random() * 0.18)),
        loyalty: Math.max(0.1, 0.75 - (corrupt ? 0.25 : 0) - local.random() * 0.25),
        corruptionProfile: { corrupted: corrupt, vector: corruptVector },
        goalProgress: { short: 0, long: 0 },
        rivalryTargets: [],
        momentum: 0,
        leverage: 0,
        corruptionHeat: corrupt ? 0.2 : 0,
        ambitionHeat: 0,
        lastActedTick: null,
        lastAction: null,
        corruption: corrupt,
        timesExposed: npc.timesExposed || 0,
        contextSignature: contextForNpc(snapshot, { settlementId: item.id }).signature,
        contextTier: item.settlement?.tier || 'village',
      };
    });
  }
  return { ...worldState, npcStates };
}

// Grace window before a roster-absent NPC state is pruned. Mirrors
// FACTION_STATE_PRUNE_GRACE_TICKS: long enough to survive a transient roster
// hiccup (a save that briefly fails to surface its NPCs), short enough that a
// renamed/removed NPC ghost doesn't haunt the per-tick npcStates loops and the
// persisted save for a season.
export const NPC_STATE_PRUNE_GRACE_TICKS = 3;

/**
 * Prune NPC states whose NPC no longer exists on any live settlement roster.
 * npcId is name/id-keyed (npcId()), so editing the roster, renaming an NPC, or
 * removing a settlement strands a permanent ghost: ensureNpcStates never deletes
 * it, evaluateNpcRules / seatNpcsIntoFactions / rivalryTargetFor still iterate
 * it, and it serializes forever. Mirrors pruneFactionStates:
 *  • a grace window (missingSinceTick, NPC_STATE_PRUNE_GRACE_TICKS) so a
 *    transient absence doesn't amnesia NPC history;
 *  • pruned ids are stripped from surviving rivalryTargets[] lists.
 * Note: the ousted-and-replaced cleanup in
 * advanceCampaignWorld deletes ousted ids immediately (their replacement carries
 * a new id); this is the general roster-reconciliation pass for every other way
 * an NPC leaves. Identity no-op when nothing changes. Deterministic — derived
 * purely from the snapshot.
 *
 * @param {any} worldState
 * @param {any} snapshot
 * @param {{ tick?: number, graceTicks?: number }} [opts]
 * @returns {any}
 */
export function pruneNpcStates(worldState, snapshot, { tick = 0, graceTicks = NPC_STATE_PRUNE_GRACE_TICKS } = {}) {
  /** @type {Record<string, any>} */
  const states = worldState?.npcStates || {};
  const ids = Object.keys(states);
  if (!ids.length) return worldState;

  /** @type {Set<string>} */
  const liveNpcIds = new Set();
  for (const item of snapshot?.settlements || []) {
    const npcs = item.settlement?.npcs || [];
    npcs.forEach((/** @type {any} */ npc, /** @type {number} */ index) => {
      liveNpcIds.add(npcId(item.id, npc, index));
    });
  }

  let changed = false;
  /** @type {Set<string>} */
  const prunedIds = new Set();
  /** @type {Record<string, any>} */
  const next = {};
  for (const [id, state] of Object.entries(states)) {
    if (liveNpcIds.has(id)) {
      // Back on (or still on) the roster: clear any absence stamp.
      if (state.missingSinceTick != null) {
        const { missingSinceTick: _gone, ...rest } = state;
        next[id] = rest;
        changed = true;
      } else {
        next[id] = state;
      }
      continue;
    }
    const since = Number.isFinite(state.missingSinceTick) ? state.missingSinceTick : tick;
    if (tick - since >= graceTicks) {
      prunedIds.add(id);
      changed = true;
      continue;
    }
    if (state.missingSinceTick === since) {
      next[id] = state;
    } else {
      next[id] = { ...state, missingSinceTick: since };
      changed = true;
    }
  }

  if (prunedIds.size) {
    for (const [id, state] of Object.entries(next)) {
      const targets = state.rivalryTargets || [];
      const kept = targets.filter((/** @type {any} */ rid) => !prunedIds.has(rid));
      if (kept.length !== targets.length) next[id] = { ...state, rivalryTargets: kept };
    }
  }

  if (!changed) return worldState;
  return { ...worldState, npcStates: next };
}

// Per-tick mean-reversion: momentum/heat/leverage decay toward zero on quiet
// ticks so a long campaign doesn't ratchet every NPC to permanent high-heat.
// Corruption heat lingers (corrupt NPCs stay hot) but cools for the rest.
const NPC_RELAX = Object.freeze({ momentum: 0.82, ambitionHeat: 0.85, leverage: 0.9, corruptionHeat: 0.92 });

/** @param {any} worldState */
export function relaxNpcStates(worldState) {
  const npcStates = { ...(worldState.npcStates || {}) };
  for (const [id, s] of Object.entries(npcStates)) {
    npcStates[id] = {
      ...s,
      momentum: clamp01((s.momentum || 0) * NPC_RELAX.momentum),
      ambitionHeat: clamp01((s.ambitionHeat || 0) * NPC_RELAX.ambitionHeat),
      leverage: clamp01((s.leverage || 0) * NPC_RELAX.leverage),
      corruptionHeat: s.corruption ? clamp01(s.corruptionHeat || 0) : clamp01((s.corruptionHeat || 0) * NPC_RELAX.corruptionHeat),
    };
  }
  return { ...worldState, npcStates };
}

/**
 * Per-tick onset + organic exposure over worldState.npcStates.
 *
 *  • Onset: a clean, eligible NPC (corruptible flaw) in a settlement with a
 *    criminal institution turns corrupt at the climate-scaled `onsetHazard`.
 *  • Organic exposure (no DM): a corrupt NPC is exposed at `exposureChance`
 *    (rises with security + prosperity + their visibility, falls with guild
 *    strength) — demoting their standing (dotRank → seat) and cooling their heat.
 *    Once eroded to the lowest seat, a low `outReplaceAtNotable` roll OUSTS them
 *    (corruption cleared, flagged `ousted`). Each exposure records an event
 *    naming the tied criminal + home institutions for the impairment pass (1b-ii).
 *
 * Pure transform: reads the snapshot for per-settlement climate + NPC eligibility,
 * returns a new worldState (updated npcStates) + the exposure events. rng is
 * forked per (npc, tick) so replays are deterministic. No criminal institution →
 * no onset/exposure pressure (the rule).
 *
 * When `religionActive` (the caller's deity-presence isSubsystemActive gate — a
 * LOCAL faith effect, gated by deity presence ALONE post W-F1, not by any rule
 * flag) AND a settlement carries an embedded EVIL deity, the onset gate is RELAXED
 * (`hasCriminalInst || hasCorruptingDeity`) so the evil deity can corrupt the
 * faithful even in a crime-free town. A per-NPC, bounded, centered-on-1.0
 * `deityDisfavor` then modulates the chosen knob (evil → onset, good → exposure)
 * by the NPC's AUTHORED alignment. `religionActive` false (deity-free) ⇒
 * deityDisfavor 1.0, gate unrelaxed ⇒ byte-identical.
 *
 * @param {any} worldState
 * @param {any} snapshot
 * @param {{ fork: (k:string)=>{ random: ()=>number } }} rng
 * @param {{ tick?: number, guildStrengthBy?: Map<string, number>|null, religionActive?: boolean }} [opts]
 * @returns {{ worldState: object, exposures: Array<{npcId:string,settlementId:any,name:string,kind:string,criminalInstitution?:any,homeInstitution?:any}> }}
 */
export function advanceNpcCorruption(worldState, snapshot, rng, { tick = 0, guildStrengthBy = null, religionActive = false } = {}) {
  const npcStates = { ...(worldState.npcStates || {}) };
  /** @type {Array<{npcId:string,settlementId:any,name:string,kind:string,criminalInstitution?:any,homeInstitution?:any}>} */
  const exposures = [];
  for (const item of (snapshot?.settlements || [])) {
    const climate = readCorruptionClimate(item.settlement);
    // The embedded deity snapshot (only consulted when the religion layer is
    // ACTIVE — the deity-presence isSubsystemActive gate; a LOCAL faith effect).
    // null ⇒ deityDisfavor stays 1.0 and the gate is unrelaxed ⇒ byte-identical.
    const deity = religionActive ? (item.settlement?.config?.primaryDeitySnapshot || null) : null;
    const corruptingDeity = religionActive && hasCorruptingDeity(item.settlement);
    // ONSET requires criminal infrastructure (the rule) — but EXPOSURE must
    // run regardless: betrayal-seeded conspirators (whose patron is a foreign
    // sponsor, not a local guild) would otherwise be permanently immune to
    // discovery in any settlement without a criminal institution, and each
    // betrayal re-ignition would monotonically corrupt one more NPC.
    // An embedded EVIL deity RELAXES this gate, enabling onset in
    // a crime-free town ("the faithful are corrupted from within"). Additive
    // and 0 when no deity ⇒ a deity-free town is byte-identical.
    const onsetEnabled = climate.hasCriminalInst || corruptingDeity;
    // W-F3 site #7: the corruption-plane amplifier over the onset rate — a devout
    // chaotic-evil patron makes the rot spread faster, a lawful-good one starves it.
    // 1.0 for a deity-free / legacy 3-axis / non-devout settlement ⇒ byte-identical.
    const planePressureMult = (deity ? corruptionPlaneMultOf(item.settlement, deity) : 1) * skimPressureMultFor(item, worldState);
    // Real thieves-guild strength (if threaded) drags effective security down
    // (the feedback loop); falls back to the crime proxy.
    const gs = guildStrengthBy ? guildStrengthBy.get(String(item.id)) : undefined;
    const guildStr = gs != null ? gs : climate.crime;
    const effSecurity = gs != null ? guildEffectiveSecurity(climate.security, gs) : climate.security;
    // Patronage drag (onset side only): a compromised watch/court shields NEW
    // recruits. Exposure deliberately reads RAW
    // security instead: the guild's shielding is already priced into
    // exposureChance's -guildStrength term, and a strong watch keeps catching
    // people even while parts of it are bought.
    const patronage = patronageSecurityDrag(item.settlement);
    const onsetSecurity = clamp01(effSecurity * (1 - patronage.drag));
    const exposureSecurity = climate.security;
    const npcs = item.settlement?.npcs || [];
    npcs.forEach((/** @type {any} */ npc, /** @type {any} */ index) => {
      const id = npcId(item.id, npc, index);
      const s = npcStates[id];
      if (!s) return;
      const local = rng.fork(`corr:${id}:${tick}`);
      const flaw = npcCorruptibleFlaw(npc);
      // Per-NPC steadiness for the onset hazard: 0 for a no-flaw NPC (the `&& flaw`
      // guard below is the hard skip), 1 for flaw-only, and the temperament factor
      // (< 1) for flaw + steady temperament — a real, strictly-lower-but-positive
      // chance. Reads the AUTHORED personality only — NO rng draw, NO extra fork,
      // so the deterministic stream position is unchanged (a post-sum multiplier
      // moves the threshold, not the draw), exactly like deityDisfavor.
      const steadiness = corruptibility(npc);

      const priorExposures = s.timesExposed || 0;

      // The per-NPC, bounded, centered-on-1.0 deity-disfavor
      // multipliers (at most ONE knob ≠ 1.0). Reads the AUTHORED personality
      // only — NO rng draw, NO extra fork, so the deterministic stream position
      // is unchanged (an additive-after-sum term moves the threshold, not the
      // draw). Both 1.0 when no deity ⇒ byte-identical.
      const disfavor = npcDeityDisfavor(deity, npc);

      if (!s.corruption) {
        // Onset — only eligible NPCs, only the corruptible ones turn, and only
        // where criminal infrastructure exists (RELAXED for an evil deity).
        // A prior exposure (organic or DM) makes re-corruption progressively
        // harder. An evil deity's onset disfavor rides here.
        if (onsetEnabled && flaw && local.random() < onsetHazard({ crime: climate.crime, security: onsetSecurity, prosperity: climate.prosperity, priorExposures, deityDisfavor: disfavor.onset, steadiness, pressureMult: planePressureMult })) {
          npcStates[id] = {
            ...s,
            corruption: true,
            corruptionProfile: { corrupted: true, vector: corruptionVectorForFlaw(flaw) },
            corruptionHeat: Math.max(0.2, s.corruptionHeat || 0),
          };
        }
        return;
      }

      // Organic exposure of an already-corrupt NPC. A repeat offender (prior
      // exposures) draws more scrutiny once they relapse → easier to re-expose.
      // Proximity: an NPC homed in a PUBLICLY corrupt institution (corruption
      // impairment on record) sits where the investigators are already circling.
      const home = npcHomeInstitution(npc);
      const proximity = home && patronage.revealed.some(name => {
        const a = String(name).toLowerCase();
        const b = String(home).toLowerCase();
        return a === b || a.includes(b) || b.includes(a);
      }) ? PATRONAGE_TUNING.proximityVisibilityBonus : 0;
      const visibility = Math.min(1, (s.dotRank || 1) / 3 + proximity);
      // A good deity's repression rides the EXPOSURE side (which runs regardless
      // of a criminal institution): a misaligned/corrupt NPC is outed faster.
      // D6 THE UNDERWAYS (coupling 3 — exposure discount) SEAM (deferred, documented): a
      // clandestine settlement should discount this exposure roll (multiply the result by
      // UNDERWAYS_TUNING.EXPOSURE_DISCOUNT when settlementHasUnderways(item.settlement)). NOT
      // wired for two compounding reasons: npcAgency.js sits at its max-lines baseline ceiling
      // (the clandestineFacet import would exceed it), AND exposureChance lives in the EAGER
      // corruption.js first-paint chunk, so a covertShelter param there costs eager bytes for a
      // dark path (the ratchet forbids that). Lands with a size-baseline refresh (owner-gated).
      // ⛔ ENC-2 FENCE 1 — THE WILLED-LEASH SKIP (owner row 5b; STATE, NEVER FATE).
      // A leash a CHANCE MEETING produced never enters this lane. Left in it, the organic
      // chain runs to its end: this loop demotes or, at the bottom rank, sets `ousted`;
      // an ousting mints `corruption_exposed` and `replaceOustedNpcs` REPLACES the named
      // person with a generated successor; and the verdict table reads a foreign leash as
      // `rival_power`, making TURNCOAT eligible. So the honest envoy's charm would end
      // with the good magistrate ousted, replaced and sentenced a turncoat — the exact
      // fate §881.11 closed. The `leash` const is HOISTED from eleven lines below (a pure
      // call, behaviour-neutral to move) so the guard costs ONE effective line in the
      // tightest file in the train.
      // ⚠ THE STREAM CONSEQUENCE, STATED RATHER THAN HIDDEN: returning before
      // `local.random()` means a willed leash does not consume the exposure draw, so a LIT
      // world's local stream differs from a hypothetical lit world without this guard. That
      // sits INSIDE the flag's declared shift — a willed leash cannot exist while
      // chanceEncountersEnabled is dark — and the dark arm is byte-identical by FENCE 1 of
      // the dormancy fence. The alternative (consume the draw, then skip) was refused: it
      // preserves the first draw but not the second, so it buys partial stream neutrality
      // for a second guard and a reader who must ask why a roll is thrown away.
      // ⚠ THE SKIP IS NOT AN AMNESTY. The web's own pass gives a willed leash the two typed
      // ends the estate's leash lacks — DISCOVERY (severs it, demotes ONE rank, never ousts,
      // never sentences) and LAPSE. This removes the FATE, not the consequence.
      // Plant P6 convicts: revert this and a willed magistrate is ousted and a `turncoat`
      // verdict appears in a seed family.
      const leash = resolveLeash(npc, item.settlement);
      if (isWilledLeash(leash)) return;
      const exposeP = exposureChance({ security: exposureSecurity, prosperity: climate.prosperity, guildStrength: guildStr, visibility, priorExposures, deityDisfavor: disfavor.exposure });
      if (local.random() >= exposeP) return;

      // GREEN-TIP (2026-11-10): the exposure path's one home reader (corruption.js :: npcHomeInstitution, imported
      // above; PULSE-SITES' site) in place of the same three handles read inline, the first of them retired.
      const homeInstitution = npcHomeInstitution(npc);
      // Attribution is DELIBERATE through the resolver (§4). A LOCAL/cutout leash
      // keeps today's read — the tied org, falling back to the climate's first
      // criminal org — BYTE-IDENTICAL. A FOREIGN leash blames NO local org (the
      // innocent-guild fix: a foreign conspirator's exposure never impairs the
      // local guild); the foreign-consequence lane rides the leash instead.
      // (`leash` is resolved once, above FENCE 1, and read here — the same pure value.)
      const criminalInstitution = leash.foreign ? null : (leash.criminalInstitution || climate.criminalInstitutions[0] || null);
      const atBottom = (s.dotRank || 1) <= 1;
      // W-DOCTRINE-3b §4 — annotate a FOREIGN exposure with its resolved patron endpoint +
      // the asset's importance, captured HERE where the leash + NPC are in hand (an ousting
      // replaces the NPC downstream, so re-resolving later would miss it). Byte-neutral: the
      // persisted corruptionEvents projection picks only 5 named fields, never these; the
      // BLOWBACK they feed is gated behind corruptionWebActive (applyForeignExposureBlowback).
      const foreignFields = leash.foreign
        ? { foreign: true, patronId: leash.settlementId, patronKind: leash.kind, patronFactionName: leash.factionName, importance: npc.importance }
        : null;

      if (atBottom && local.random() < CORRUPTION_TUNING.outReplaceAtNotable) {
        npcStates[id] = {
          ...s,
          corruption: false,
          corruptionProfile: { corrupted: false, vector: null },
          corruptionHeat: 0,
          ousted: true,
          timesExposed: priorExposures + 1,
        };
        exposures.push({ npcId: id, settlementId: item.id, name: s.name, kind: 'ousted', criminalInstitution, homeInstitution, ...foreignFields });
      } else {
        const nextRank = demoteDotRank(s.dotRank);
        npcStates[id] = {
          ...s,
          dotRank: nextRank,
          factionSeat: roleSeatFor(nextRank),
          corruptionHeat: clamp01((s.corruptionHeat || 0) * 0.7),
          timesExposed: priorExposures + 1,
        };
        exposures.push({ npcId: id, settlementId: item.id, name: s.name, kind: 'demoted', criminalInstitution, homeInstitution, ...foreignFields });
      }
    });
  }
  return { worldState: { ...worldState, npcStates }, exposures };
}

// The deed forms (under way / done) and the aims live in the Herald's deed register,
// ./heraldDeeds.js — one authored form per deed (THE HERALD SPEAKS IN DEEDS, the owner, 2026-10-02).

/**
 * @param {any} state
 * @param {any} actionFamily
 * @param {any} pressure
 * @param {any} tick
 * @param {any} [rivalTarget]
 */
function candidateForAction(state, actionFamily, pressure, tick, rivalTarget = null) {
  const action = (/** @type {any} */ (NPC_ACTION_FAMILIES))[actionFamily];
  // A move-against-a-named-rival action with a resolved subject. Drives both the
  // subject in the headline/summary and the setback applied to that subject.
  const targetPhrasing = /** @type {{ underway: (n: string) => string, done: (n: string) => string, noun: (n: string) => string } | undefined} */ (
    TARGETED_NPC_DEEDS[actionFamily]
  );
  const subject = (targetPhrasing && rivalTarget?.name) ? rivalTarget : null;
  const plainDeed = UNTARGETED_NPC_DEEDS[actionFamily]
    || { underway: `is moving to ${actionFamily.replace(/_/g, ' ')}`, done: `moves to ${actionFamily.replace(/_/g, ' ')}`, noun: `moving to ${actionFamily.replace(/_/g, ' ')}` };
  const deed = (subject && targetPhrasing)
    ? { underway: targetPhrasing.underway(subject.name), done: targetPhrasing.done(subject.name), noun: targetPhrasing.noun(subject.name) }
    : plainDeed;
  const aim = NPC_AIMS[state.shortGoal] || String(state.shortGoal || '').replace(/_/g, ' ');
  const severity = clamp01(
    pressure * 0.5
    + state.ambition * 0.24
    + (state.momentum || 0) * 0.12
    + (state.corruption ? 0.08 : 0)
    + action.severityBias,
  );
  const proposal = severity >= action.proposalAt || ['defect', 'sabotage', 'seek_promotion', 'undermine_rival'].includes(actionFamily);
  // A repeated automatic, non-targeted action advances gauges but expresses no new
  // choice. Proposals and moves against named rivals remain public events.
  const nextRank = actionFamily === 'seek_promotion' ? Math.min(3, (state.dotRank || 1) + 1) : state.dotRank;

  return {
    id: `candidate.npc.${stablePart(actionFamily)}.${stablePart(state.npcId)}.${tick}`,
    type: 'npc',
    candidateType: `npc_${actionFamily}`,
    ruleId: `npc_${state.roleArchetype}_${actionFamily}`,
    ruleFamily: 'npc',
    targetSaveId: state.settlementId,
    npcId: state.npcId,
    factionId: state.factionId,
    severity,
    probability: Math.min(0.48, 0.06 + severity * 0.36 + state.ambition * 0.08),
    applyMode: proposal ? 'proposal' : 'auto', ...(!proposal && !subject && state.lastAction === actionFamily ? { recordMode: 'state_only' } : {}),
    headline: `${state.name} ${deed.underway}`,
    appliedHeadline: `${state.name} ${deed.done}`,
    summary: pickLine(NPC_AIM_FRAMES, `aim-frame|${state.npcId}|${tick}`, { name: state.name, aim, deed: deed.noun }),
    reasons: npcCandidateReasons(state, pressure, actionFamily),
    npcPatch: {
      momentum: clamp01((state.momentum || 0) + (action.patch.momentum || 0)),
      loyalty: clamp01((state.loyalty ?? 0.5) + (action.patch.loyalty || 0)),
      leverage: clamp01((state.leverage || 0) + (action.patch.leverage || 0)),
      corruptionHeat: clamp01((state.corruptionHeat || 0) + (action.patch.corruptionHeat || 0)),
      ambitionHeat: clamp01((state.ambitionHeat || 0) + (action.patch.ambitionHeat || 0)),
      dotRank: nextRank,
      factionSeat: roleSeatFor(nextRank),
      goalProgress: {
        short: clamp01((state.goalProgress?.short || 0) + severity * 0.12),
        long: clamp01((state.goalProgress?.long || 0) + severity * 0.06),
      },
      rivalryTargets: rivalTarget ? [...new Set([...(state.rivalryTargets || []), rivalTarget.npcId])] : state.rivalryTargets || [],
      lastActedTick: tick,
      lastAction: actionFamily,
    },
    // Consequence to the subject of a move-against action (#6): being exposed,
    // suppressed, undermined, or sabotaged is a setback. We dampen the subject's
    // momentum + leverage (both feed action severity → a lower probability the next
    // tick, so their OWN next move lands weaker) and cool their ambition heat —
    // computed from the subject's snapshot, mirroring how the actor's npcPatch is.
    // applyNpcPatch applies this to rivalNpcId. Null for non-targeted actions and
    // for seek_promotion (a self-advancement that doesn't strike at the rival).
    rivalNpcId: subject?.npcId || null,
    rivalPatch: subject
      ? {
          momentum: clamp01((subject.momentum || 0) - 0.12),
          leverage: clamp01((subject.leverage || 0) - 0.08),
          ambitionHeat: clamp01((subject.ambitionHeat || 0) - 0.06),
          lastTargetedTick: tick,
          lastTargetedBy: state.npcId,
        }
      : null,
    proposalPayload: proposal
      ? {
          kind: 'npc_action',
          npcId: state.npcId,
          actionFamily,
          roleArchetype: state.roleArchetype,
          rivalNpcId: rivalTarget?.npcId || null,
          dotRankBefore: state.dotRank,
          dotRankAfter: nextRank,
        }
      : null,
    metadata: {
      roleArchetype: state.roleArchetype,
      actionFamily,
      dotRank: state.dotRank,
      factionSeat: state.factionSeat,
      influenceBasis: state.influenceBasis,
      rivalNpcId: rivalTarget?.npcId || null,
    },
    conflictTags: [
      `npc:${state.npcId}`,
      proposal ? `proposal:npc:${state.settlementId}` : `drift:npc:${state.settlementId}`,
      rivalTarget ? `npc:${rivalTarget.npcId}` : null,
    ].filter(Boolean),
  };
}

// Group npcStates by settlementId ONCE per pass (insertion order preserved, so
// the stable dotRank sort below is byte-identical to the previous full-list
// filter). Avoids the per-NPC O(N) rescan that made rivalry lookup O(N^2).
/** @param {any[]} states @returns {Map<string, any[]>} */
function npcStatesBySettlement(states) {
  /** @type {Map<string, any[]>} */
  const bySettlement = new Map();
  for (const state of states) {
    const sid = String(state.settlementId);
    let list = bySettlement.get(sid);
    if (!list) { list = []; bySettlement.set(sid, list); }
    list.push(state);
  }
  return bySettlement;
}

/** @param {any} state @param {Map<string, any[]>} bySettlement */
function rivalryTargetFor(state, bySettlement) {
  const peers = bySettlement.get(String(state.settlementId)) || [];
  const rivals = peers
    .filter((/** @type {any} */ other) => other.npcId !== state.npcId)
    .sort((/** @type {any} */ a, /** @type {any} */ b) => (b.dotRank || 1) - (a.dotRank || 1));
  return rivals.find((/** @type {any} */ other) => other.factionId !== state.factionId) || rivals[0] || null;
}

// Goal culmination — a long-burning ambition finally pays off. Fires when an
// NPC's long-goal progress crosses the threshold, somewhat independent of this
// tick's pressure: it turns reactive drift into setup → payoff stories. The
// patch resets goalProgress (so it doesn't re-fire) and advances the NPC's
// rank; the condition shifts the local power balance and propagates regionally.
const GOAL_CULMINATION_THRESHOLD = 0.8;

/**
 * @param {any} state
 * @param {any} tick
 */
function npcGoalCulmination(state, tick) {
  const nextRank = Math.min(3, (state.dotRank || 1) + 1);
  const goal = String(state.longGoal || 'expand_influence').replace(/_/g, ' ');
  const aim = NPC_AIMS[state.longGoal || 'expand_influence'] || goal;
  return {
    id: `candidate.npc.goal_culmination.${stablePart(state.npcId)}.${tick}`,
    type: 'npc',
    candidateType: 'npc_goal_culmination',
    ruleId: `npc_${state.roleArchetype}_goal_culmination`,
    ruleFamily: 'npc',
    targetSaveId: state.settlementId,
    npcId: state.npcId,
    factionId: state.factionId,
    severity: 0.85,
    probability: 0.9,
    applyMode: 'auto',
    headline: pickLine(NPC_GOAL_NEWS.culmination.headline, `${state.npcId}:${tick}:culmination:headline`, { name: state.name, goal, aim }),
    summary: pickLine(NPC_GOAL_NEWS.culmination.summary, `${state.npcId}:${tick}:culmination:summary`, { name: state.name, goal, aim }),
    reasons: [
      pickLine(NPC_GOAL_NEWS.culmination.progressReason, `${state.npcId}:${tick}:culmination:progress`, { name: state.name, goal, aim }),
      pickLine(NPC_GOAL_NEWS.culmination.roleReason, `${state.npcId}:${tick}:culmination:role`, { name: state.name, goal, aim, means: NPC_ROLE_MEANS[state.roleArchetype] || NPC_ROLE_MEANS.civic }),
    ],
    npcPatch: {
      goalProgress: { short: 0, long: 0 },
      dotRank: nextRank,
      factionSeat: roleSeatFor(nextRank),
      momentum: clamp01((state.momentum || 0) + 0.2),
      lastActedTick: tick,
      lastAction: 'goal_culmination',
    },
    condition: {
      archetype: 'faction_challenge',
      label: `${state.name}'s ascendance`,
      description: pickLine(NPC_GOAL_NEWS.culmination.conditionDescription, `${state.npcId}:${tick}:culmination:condition`, { name: state.name }),
      severity: 0.55,
      status: 'stable',
      triggeredAt: { tick, sourceEventType: 'WORLD_PULSE_GOAL_CULMINATION', sourceEventTargetId: state.npcId },
      affectedSystems: ['public_legitimacy', 'faction_power', 'social_trust'],
      causes: [{ source: state.npcId, effect: 'goal_culmination', reason: pickLine(NPC_GOAL_NEWS.culmination.causeReason, `${state.npcId}:${tick}:culmination:cause`) }],
    },
    metadata: { roleArchetype: state.roleArchetype, longGoal: state.longGoal, dotRankBefore: state.dotRank, dotRankAfter: nextRank },
    conflictTags: [`npc:${state.npcId}`, `settlement:${state.settlementId}:goal_culmination`],
  };
}

/**
 * @param {any} state
 * @param {any} context
 * @param {any} tick
 */
function npcGoalRebranch(state, context, tick) {
  const goals = branchedGoals(state, context);
  if (!goals) return null;
  const turned = goals.longGoal !== state.longGoal ? 'longGoal' : 'shortGoal';
  const aimOf = (/** @type {unknown} */ g) => NPC_AIMS[/** @type {keyof typeof NPC_AIMS} */ (String(g))] || String(g || '').replace(/_/g, ' ');
  return {
    id: `candidate.npc.goal_rebranch.${stablePart(state.npcId)}.${tick}`,
    type: 'npc',
    candidateType: 'npc_goal_rebranch',
    ruleId: `npc_${state.roleArchetype}_goal_rebranch`,
    ruleFamily: 'npc',
    targetSaveId: state.settlementId,
    npcId: state.npcId,
    factionId: state.factionId,
    severity: 0.44,
    probability: 1,
    applyMode: 'auto', ...(goals.shortGoal === state.shortGoal && goals.longGoal === state.longGoal ? { recordMode: 'state_only' } : {}),
    // A context signature/reset is still applied and audited, but only an actual
    // change of short/long intent earns a Chronicle beat.
    headline: pickLine(NPC_GOAL_NEWS.rebranch.headline, `${state.npcId}:${tick}:rebranch:headline`, { name: state.name }),
    summary: pickLine(NPC_GOAL_NEWS.rebranch.summary, `${state.npcId}:${tick}:rebranch:summary`, { name: state.name, aim: aimOf(goals[turned]), oldAim: aimOf(state[turned]) }),
    reasons: [
      pickLine(NPC_GOAL_NEWS.rebranch.contextReason, `${state.npcId}:${tick}:rebranch:context`, { name: state.name, previous: state.contextSignature || 'unknown', next: context.signature }),
      pickLine(NPC_GOAL_NEWS.rebranch.personalityReason, `${state.npcId}:${tick}:rebranch:personality`, { name: state.name, ideal: plainTrait(state.ideal), flaw: plainTrait(state.flaw) }),
    ],
    npcPatch: {
      ...goals,
      goalProgress: { short: 0, long: 0 },
      contextSignature: context.signature,
      contextTier: context.tier,
      momentum: clamp01((state.momentum || 0) + 0.08),
      lastActedTick: tick,
      lastAction: 'goal_rebranch',
    },
    metadata: {
      roleArchetype: state.roleArchetype,
      previousContext: state.contextSignature || null,
      nextContext: context.signature,
    },
    conflictTags: [`npc:${state.npcId}`, `settlement:${state.settlementId}:npc_goal_rebranch`],
  };
}

/**
 * @param {any} snapshot
 * @param {any} pressureIdx
 * @param {any} [options]
 */
export function evaluateNpcRules(snapshot, pressureIdx, options = {}) {
  const tick = options.tick ?? snapshot.worldState.tick + 1;
  const states = Object.values(snapshot.worldState.npcStates || {});
  // Group NPC states by settlement ONCE so rivalry lookup is O(degree) per NPC
  // instead of an O(N) rescan (the whole pass was O(N^2)).
  const bySettlement = npcStatesBySettlement(states);
  const out = [];

  for (const state of states) {
    // A party-removed NPC (killed / exiled / captured) leaves no agency behind —
    // skip its state so no 'X may protect/undermine…' headline fires for a corpse.
    // The roster drop (partyImpact remove_npc) makes pruneNpcStates clear this
    // state on a later advance; this guard covers the interim. [worldpulse-core-2]
    if (state.removed) continue;
    const context = contextForNpc(snapshot, state);
    if (state.contextSignature && state.contextSignature !== context.signature) {
      const rebranch = npcGoalRebranch(state, context, tick);
      if (rebranch) {
        out.push(rebranch);
        continue;
      }
    }
    // A long ambition that has built up finally pays off — independent of this
    // tick's pressure.
    if ((state.goalProgress?.long || 0) >= GOAL_CULMINATION_THRESHOLD) {
      out.push(npcGoalCulmination(state, tick));
      continue;
    }
    const cooldown = state.lastActedTick != null && tick - state.lastActedTick < 2;
    if (cooldown) continue;

    const roleDef = (/** @type {any} */ (NPC_ROLE_ARCHETYPES))[state.roleArchetype] || NPC_ROLE_ARCHETYPES.civic;
    const actionScores = roleDef.preferredActions.map((/** @type {any} */ actionFamily) => {
      const action = (/** @type {any} */ (NPC_ACTION_FAMILIES))[actionFamily];
      const pressure = pressureScore(pressureIdx, state.settlementId, action.pressureKinds);
      const ambitionBoost = actionFamily === 'seek_promotion' ? state.ambition * 0.16 + (state.ambitionHeat || 0) * 0.2 : 0;
      const corruptionBoost = state.corruption && ['exploit', 'sabotage', 'hoard', 'undermine_rival'].includes(actionFamily) ? 0.12 : 0;
      return { actionFamily, pressure: clamp01(pressure + ambitionBoost + corruptionBoost) };
    });

    const best = actionScores.sort((/** @type {any} */ a, /** @type {any} */ b) => b.pressure - a.pressure)[0];
    const minimum = state.dotRank >= 3 ? 0.34 : 0.42;
    if (!best || best.pressure < minimum || state.ambition < 0.42) continue;

    const rivalTarget = ['seek_promotion', 'undermine_rival', 'sabotage', 'expose', 'suppress'].includes(best.actionFamily)
      ? rivalryTargetFor(state, bySettlement)
      : null;
    out.push(candidateForAction(state, best.actionFamily, best.pressure, tick, rivalTarget));
  }

  return out;
}

/**
 * @param {any} snapshot
 * @param {any} pressureIdx
 * @param {any} [options]
 */
export function deriveNpcCandidates(snapshot, pressureIdx, options = {}) {
  return evaluateNpcRules(snapshot, pressureIdx, options);
}

/**
 * @param {any} worldState
 * @param {any} outcome
 */
export function applyNpcPatch(worldState, outcome) {
  if (!outcome?.npcId) return worldState;
  const npcStates = { ...(worldState.npcStates || {}) };
  const current = npcStates[outcome.npcId] || {};
  const patch = outcome.npcPatch || {};
  const goalChanged = (patch.shortGoal && patch.shortGoal !== current.shortGoal)
    || (patch.longGoal && patch.longGoal !== current.longGoal);
  const goalHistory = goalChanged
    ? [
        ...(Array.isArray(current.goalHistory) ? current.goalHistory.slice(-11) : []),
        {
          tick: worldState.tick ?? null,
          outcomeId: outcome.id || null,
          candidateType: outcome.candidateType || null,
          fromShortGoal: current.shortGoal || null,
          toShortGoal: patch.shortGoal || current.shortGoal || null,
          fromLongGoal: current.longGoal || null,
          toLongGoal: patch.longGoal || current.longGoal || null,
          previousContext: current.contextSignature || outcome.metadata?.previousContext || null,
          nextContext: patch.contextSignature || outcome.metadata?.nextContext || null,
        },
      ]
    : current.goalHistory || [];
  npcStates[outcome.npcId] = {
    ...current,
    ...patch,
    goalProgress: {
      ...(current.goalProgress || {}),
      ...(patch.goalProgress || {}),
    },
    rivalryTargets: patch.rivalryTargets || current.rivalryTargets || [],
    goalHistory,
  };
  // #6: a move-against action sets its subject back. Apply the rival consequence
  // to the targeted NPC's state (guarded — null/absent for non-targeted actions,
  // so every existing outcome is byte-unchanged). Skip if the rival has no state
  // row yet (nothing to dampen).
  if (outcome.rivalNpcId && outcome.rivalPatch && npcStates[outcome.rivalNpcId]) {
    npcStates[outcome.rivalNpcId] = { ...npcStates[outcome.rivalNpcId], ...outcome.rivalPatch };
  }
  return { ...worldState, npcStates };
}
import { oustedMark } from '../people/oustedPlace.js'; // whoever is ousted holds no rank; at the end, so no cited line moves
