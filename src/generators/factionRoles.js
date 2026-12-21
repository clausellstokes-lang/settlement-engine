/**
 * generators/factionRoles.js — Faction archetype → structural NPC roles.
 *
 * Closes the plan's "faction-to-NPC coupling at generation time" gap:
 * when a faction is generated, the structural NPCs it implies (high
 * priestess, watch captain, guildmaster) should also exist by default.
 * Without this, KILL_NPC events on pillar roles produce institutional
 * vacuums against NPCs that don't exist yet, and the SuccessorPrompt
 * has nothing to suggest.
 *
 * Each entry produces 1-3 structural NPCs per faction. The pipeline
 * step (`assembleSettlement.js`) walks the faction list, maps each to
 * its archetype via name pattern, and synthesizes the implied NPCs if
 * they don't already exist in the generated NPC list.
 *
 * Pure data + helper. No React, no store.
 */

import { factionArchetype, FACTION_ARCHETYPES as FA } from '../domain/factionArchetypes.js';
import {
  nativeSemanticName,
} from '../domain/content/customContentSemanticAuthority.js';
import { factionDisplayNameOf, factionRefOf } from '../domain/factionRefs.js'; import { birthKeyOf } from '../data/basePowerNames.js';
import { resolveGenerationWorldLaw } from './generationContext.js';
import { firstRankMembershipOf } from '../domain/people/membership.js';
import { rollsRegisterVii } from '../domain/density/densityLaw.js'; import { factsOf } from '../domain/facts/factsOf.js'; import { declarationAdmits, declarationOf } from '../domain/facts/factVocabulary.js'; // COHERENCE-PRESUME: one line, so no cited line moves

// inferImportance is not used directly here yet — kept on the import
// graph for future expansion where archetype rules read existing NPC
// importance to decide whether to skip generation.

/**
 * Per-archetype role definitions. Each role becomes a generated NPC
 * with the given importance + linkage if the faction is detected.
 *
 *   role        — display title
 *   importance  — 'pillar' for solo role-holders, 'key' for senior staff
 *   linkToInst  — optional name pattern; if matched in the institution
 *                 list, the NPC's linkedInstitutionIds gets that inst's id
 */
export const FACTION_ROLES = {
  temple: [
    { role: 'High Priestess', importance: 'pillar', linkToInst: /temple|cathedral|shrine|monastery/ },
  ],
  watch: [
    { role: 'Watch Captain',  importance: 'key',    linkToInst: /watch|garrison|barracks|militia/, needs: ['watch'], twin: 'Veteran Soldier' }, // COHERENCE-PRESUME (2026-11-11, class c): the title declares the watch; where none stands the office falls to its twin
  ],
  merchant: [
    { role: 'Guildmaster',    importance: 'key',    linkToInst: /market|exchange|trade hall|guild/ },
    { role: 'Senior Trader',  importance: 'notable' },
  ],
  thieves: [
    { role: 'Kingpin',        importance: 'pillar' },
    { role: 'Lieutenant',     importance: 'key' },
  ],
  noble: [
    { role: 'Lord Mayor',     importance: 'pillar', linkToInst: /council|court|government|\b(?:town|city)\s?halls?\b/ },
  ],
  arcane: [
    { role: 'Archmagister',   importance: 'pillar', linkToInst: /tower|academy|college|magisterium/ },
  ],
};
import { cultureTrueFaceOfRole } from '../data/holderTitleForms.js'; // CULTURE-TRUE 127 (U3 (i))

// ── THE LORD MAYOR'S CIVIC-HALL NARROWING, 2026-08-11 (owner-approved, ────────
// OWNER_DECISION_QUEUE §17.1) ────────────────────────────────────────────────
// The noble pattern's bare `hall` alternative matched ANY institution whose name
// merely ends in "hall", so the Lord Mayor — the settlement's civic head — was
// linked to gambling dens and mercenary hiring halls. Declared as a known
// imperfection when the institution-link repair landed (GOLDEN_SHIFT_LEDGER_MAIN
// SHIFT-2, 0f85ced0), which measured 4 wrong links of 20 across a 120-seed probe:
// 'Gambling halls' x2, 'Free company hall', "Adventurers' charter hall".
//
// DERIVED FROM THE CLOSED CORPUS, NOT FROM GUESSWORK. Institution names are never
// templated: every push site copies a literal key out of `data/institutionalCatalog`
// (276 unique names over 6 tiers), and `nativeSemanticName` returns '' for
// custom/DM content, so the set of strings this pattern can ever see is closed and
// enumerable. Enumerated at HEAD e7774ff2, the OLD pattern matched 15 of the 276;
// the new one matches 10 — a STRICT SUBSET (zero names newly matched). The five it
// drops are the entire non-civic-hall class, not just the three the probe named:
//     "Adventurers' charter hall"  (Magic / Adventuring)   ← probe-named
//     'Free company hall'          (Defense)               ← probe-named
//     'Gambling halls'             (Entertainment)         ← probe-named
//     'Hireling hall'              (Adventuring)           ← same class, unhit by the probe
//     "Carriers' hiring hall"      (Economy)               ← same class, unhit by the probe
// The ten that survive are every governmental/civic name in the catalog:
//     'Town hall'  'City hall'  'Courthouse'  'Multiple courthouses'
//     'Multiple court buildings'  'Mayor and council'  'Town council'
//     'Elder Grove Council'  'City-state government'  'Palace/government complex'
//
// `council`, `court` and `government` are DELIBERATELY LEFT BARE: they have zero
// false friends in the closed corpus, and narrowing them would be unmeasured
// same-seed movement bought for no defect. `court` must stay un-anchored — a
// `\bcourt\b` would stop matching 'Courthouse' and 'Multiple courthouses'.
// No speculative civic-hall spellings ('moot hall', 'village hall', 'guildhall')
// were added: the corpus is closed, so an alternative matching nothing in it is
// unfalsifiable pattern surface. A future civic hall added to the catalog must be
// added here too — the same maintenance the merchant row's 'trade hall' carries.
//
// ⚠ DECLARED SHIFT: a settlement whose only `hall` was a non-civic one now links
// nothing (or falls through to a real civic seat later in the roster). No RNG is
// drawn at the match site, so no downstream draw moves.

// Canonical archetype → factionRoles' structural-role key. Only these six imply
// structural NPCs; every other canonical archetype → null (no synthesis), as before.
// craft → merchant preserves the legacy behavior (a "craft guild" matched merchant
// via its 'guild' token and got the merchant role-holders).
const CANONICAL_TO_ROLE = Object.freeze({
  [FA.CRIMINAL]: 'thieves',
  [FA.RELIGIOUS]: 'temple',
  [FA.MILITARY]: 'watch',
  [FA.MERCHANT]: 'merchant',
  [FA.CRAFT]:    'merchant',
  [FA.NOBLE]:    'noble',
  [FA.ARCANE]:   'arcane',
});

// OFFICE-EQUIVALENCE: realized NPC role (whitespace/punct-insensitive, see
// normalizeRoleKey) → the structural role-key that role FILLS. This is the
// office-coverage fallback: when an existing NPC's factionAffiliation does not
// resolve to a power-seat (custom content, partial data), a clear leadership
// title still marks the office held so a placeholder is NOT duplicated beside it
// (the probe: a realized 'Guard Captain' covers the 'watch' office that a
// 'Watch Captain' placeholder would otherwise duplicate). Validated against the
// generator's real role vocabulary; only UNAMBIGUOUS leadership titles are listed
// — ambiguous roles (Miller, Blacksmith, Healer, Lieutenant) are deliberately
// omitted so they never mis-cover an office. Coverage-only: an entry can suppress
// a duplicate, never force a synthesis.
const ROLE_KEY_SYNONYMS = Object.freeze({
  // watch (military leadership)
  guardcaptain: 'watch', watchcaptain: 'watch', captainofthewatch: 'watch',
  sheriff: 'watch', constable: 'watch', marshal: 'watch', commander: 'watch',
  knightdame: 'watch', warden: 'watch', sergeantatarms: 'watch',
  // temple (religious leadership)
  highpriest: 'temple', highpriestess: 'temple', archpriest: 'temple',
  // ⛔ A RENAMED ROLE ADDS ITS NEW SPELLING AND KEEPS THE OLD ONE. These keys are
  // matched against `npc.role` as it stands on the record, and a settlement SAVED
  // before a rename still carries the old string forever. `deaconcurate` and
  // `parishpriest` therefore stay beside the spellings that replaced them: a
  // persisted world must not quietly lose an office-holder because the catalog
  // was reworded after it was written.
  //
  // ⚠ `juniorcleric` IS THE ONE EXCEPTION, AND IT IS RECORDED RATHER THAN LEFT TO
  // LOOK LIKE A SLIP AGAINST THE RULE ABOVE. That spelling never left this lane: it
  // was written and replaced within the same unmerged branch, is on no master commit,
  // and was never generated into a save - so there is no record anywhere that can
  // carry it, and keeping it would bank a key for a world that cannot exist. The rule
  // protects SHIPPED spellings; this one never was one.
  deaconcurate: 'temple', underchaplain: 'temple',
  // ⛔ `priest` WAS MISSING AND THAT WAS A LIVE REGRESSION, not a tidy-up. The hamlet's
  // role was renamed 'Parish Priest' -> 'Priest' for the setting-agnostic law, and this
  // table kept only the old spelling - so on the fallback path a realized Priest stopped
  // covering the temple office and ensureFactionStructuralNpcs appended a second seat
  // beside him. Probed at the rename: 'Parish Priest' -> npcs 1, 'Priest' -> npcs 2.
  // It moved NO golden row, and that is the instructive part rather than a reprieve:
  // the generated pipeline reaches this office through ROLE_FACTION_MAP and the power
  // seat, so the corpus never takes the fallback, and the defect was reachable only by
  // the custom, imported and partial records the fallback exists for. A dead synonym is
  // invisible to every instrument that only ever walks the happy path.
  priest: 'temple',
  parishpriest: 'temple', chaplain: 'temple',
  bishop: 'temple', abbot: 'temple', abbess: 'temple', prelate: 'temple',
  patriarch: 'temple', matriarch: 'temple',
  // merchant (trade / craft leadership)
  guildmaster: 'merchant', grainfactor: 'merchant', factor: 'merchant',
  mastercraftsman: 'merchant', marketoverseer: 'merchant', caravanmaster: 'merchant',
  mastertanner: 'merchant', masterweaver: 'merchant', headbrewer: 'merchant',
  seniortrader: 'merchant', trademaster: 'merchant',
  // thieves (criminal leadership)
  kingpin: 'thieves', crimelord: 'thieves', shadowmaster: 'thieves',
  fence: 'thieves', localfence: 'thieves',
  // noble
  lordmayor: 'noble', lordladyofthemanor: 'noble', lordofthemanor: 'noble',
  nobleheir: 'noble', baron: 'noble', baroness: 'noble', headofhouse: 'noble',
  // arcane
  archmagister: 'arcane', archmage: 'arcane', magister: 'arcane',
  courtwizard: 'arcane', highsorcerer: 'arcane', mastermage: 'arcane',
});

/**
 * Map a faction to its structural-role archetype via the shared canonical detector,
 * so the structural-NPC coupling classifies factions the same way the response,
 * profile, and competition layers do. Returns null for archetypes with no roles.
 *
 * @param {Object} faction
 * @returns {keyof typeof FACTION_ROLES | null}
 */
export function matchFactionArchetype(faction) {
  return CANONICAL_TO_ROLE[factionArchetype(faction)] || null;
}

/**
 * Generate structural NPCs for a faction. Returns an array of NPC
 * records ready to merge into the settlement's `npcs` list. The
 * caller is responsible for de-duplication.
 *
 * @param {Object} faction
 * @param {Object[]} institutions   for resolving linkToInst
 * @param {unknown} generationContext
 * @returns {Object[]} structural NPCs
 */
export function generateFactionStructuralNpcs(
  faction,
  institutions = [],
  generationContext = null, tier = null,
) {
  const arch = matchFactionArchetype(faction);
  if (!arch) return [];
  const worldLaw = resolveGenerationWorldLaw(generationContext);
  const defs = (FACTION_ROLES[arch] || []).filter(worldLaw.allowsRole);
  // The placeholder's power is its membership, named by the seat's display name (PEOPLE-LAND, M-2).
  const factionName = factionDisplayNameOf(faction) || 'Unnamed power';
  /** @type {object | undefined} */ let facts;
  return defs.map((def, i) => {
    // a declared title the roster refuses takes its twin (the roster here is the settled one)
    const role = def.twin && !declarationAdmits(declarationOf(def), /** @type {any} */ (facts ??= factsOf({ institutions }))).admitted ? def.twin : def.role;
    // ── ONE-TIME CORRECTION, 2026-08-11 (owner-approved) ────────────────────
    // The bare `?.id` read the WRONG IDENTITY: a generated institution carries no
    // `id` property at all (measured at HEAD 4a9b6cf4 — 3632 institutions across
    // 120 seeded generations, ZERO with an `id`), so this expression was
    // unconditionally `undefined` and `linkedInstitutionIds` was unconditionally
    // EMPTY for every faction structural NPC ever generated. That silently broke
    // pillar-NPC ripple (entities/npcs.killNpc), impairment propagation
    // (entities/propagate), successor ranking (entities/successors), and the
    // SuccessorPrompt institution dropdown.
    //
    // The fix is to read the identity the CONSUMERS actually join on, not to mint
    // a new one: `domain/entities/propagate.js` defines the join as
    // `instId = (i) => i?.id || i?.name`, so an institution's identity is its id
    // when it has one and its NAME otherwise. `id ||` is kept rather than
    // simplified to `name` so an id-bearing institution is never downgraded to a
    // rename-sensitive label — the same precedence the rest of the domain uses
    // (counterfactual.js, contradictions.js, dailyLife.js, districtProfile.js).
    // NOT `catalogId`: no consumer of `linkedInstitutionIds` joins on it, and
    // custom/DM institutions carry none.
    //
    // ⚠ DECLARED SHIFT: structural NPCs whose `linkToInst` pattern matches a
    // present institution now carry one institution id where they carried an empty
    // array before. No RNG is drawn here, so no downstream draw moves; the change
    // is confined to this one field. A settlement regenerated from the same seed
    // across this date boundary is expected to differ in exactly that way.
    const linkedInst = def.linkToInst
      ? institutions.find(inst => def.linkToInst.test(
        nativeSemanticName(inst).toLowerCase(),
      ))
      : null;
    const linkedInstId = linkedInst ? (linkedInst.id || linkedInst.name) : null;
    return {
      id: `npc.${slug(birthKeyOf(factionName, tier))}_${slug(def.role)}_${i}`, // the office's identity stays its declared title's, whichever title it falls to
      name: nameTemplateFor(role),
      role,
      importance: def.importance,
      status: 'active',
      // PEOPLE-LAND (M-2, the shim out): the synthesized leader belongs to its seat by a
      // MEMBERSHIP, first in that power (the card's standing, domain/people/membership.js),
      // which this module's own office-coverage reads, so a second
      // ensureFactionStructuralNpcs pass stays idempotent. The retired `factionAffiliation`
      // and `linkedFactionIds` are no longer written.
      memberships: [{ power: factionName, rank: 1, share: 1 }],
      linkedInstitutionIds: linkedInstId ? [linkedInstId] : [],
      // Defaults for the structural fields the impairment engine reads.
      // Influence is a BAND STRING everywhere it is consumed (npcComponents,
      // campaign PDF filter `influence === 'high'`) — the prior numeric 75/50/25
      // silently failed every consumer comparison.
      influence: def.importance === 'pillar' ? 'high' : def.importance === 'key' ? 'moderate' : 'low',
      legitimacyContribution: def.importance === 'pillar' ? 30 : 10,
      stabilityContribution:  def.importance === 'pillar' ? 25 : 8,
      generatedAs: 'faction_structural',  // marker for migration / debugging
    };
  });
}

/**
 * Walk a settlement's power-seats and synthesize a structural leader ONLY for an
 * office (temple/watch/merchant/thieves/noble/arcane) that NO realized NPC already
 * holds. Idempotent, and — critically — office-EQUIVALENT: a 'Watch Captain'
 * placeholder is NOT added beside a realized 'Guard Captain', because coverage is
 * keyed on the ROLE-KEY (archetype), not the exact role string.
 *
 * THE BUG THIS FIXES (generators-domain-2): the prior implementation walked
 * `settlement.factions` — the NPC-GROUPING list ("The Commercial Circle") whose
 * names frequently classify as 'other', so most offices were silently dropped;
 * and its dedup matched on exact role string + faction id, neither of which lines
 * up with a realized seat-holder (role names differ — 'Watch Captain' vs 'Guard
 * Captain'; the grouping's id is not the seat-holder's factionAffiliation). Net
 * result: it synthesized DUPLICATES beside realized leaders AND missed genuinely
 * unled offices. The fix reads the authoritative `powerStructure.factions` seats
 * (which carry a classifying `category`) and dedups by office-equivalence.
 *
 * @param {Object} settlement
 * @param {unknown} generationContext
 * @returns {Object} new settlement with structural NPCs appended
 */
export function ensureFactionStructuralNpcs(
  settlement,
  generationContext = null,
) {
  if (!settlement) return settlement;
  // ── ODQ §817-Q1: UNDER THE REGISTER VII DENSITY LAW THIS APPENDER IS OFF ────
  // Not disabled as cleanup — SUPERSEDED. §810.2's two-stage roll gives every
  // seated faction ≥1 member (R17's atomic mint) and rolls one of them its head,
  // so office coverage has become a CONSTRAINT ON THE ROLL. A post-roll appender
  // cannot coexist with §810.2b's hard mass band: R-DENSITY-CENSUS §4 #6
  // measured this function pushing 15 of 60 thorps ABOVE the candidate band by
  // construction, while their *pipeline* mass was 60/60 inside it. The band did
  // not move; the coverage did.
  //
  // A world whose own config carries no density-law marker takes the pre-law
  // path below, unchanged — this is a version gate, not a deletion, and every
  // existing world keeps its structural office-holders verbatim.
  if (rollsRegisterVii(settlement.config || settlement._config || {})) return settlement;
  const worldLaw = resolveGenerationWorldLaw(
    generationContext,
    settlement.config || settlement._config || {},
  );
  // Office source: the powerStructure power-seats are the authoritative faction
  // list — each carries a `category` that classifies reliably. Fall back to the
  // grouping list only when no powerStructure exists (bare-faction test inputs).
  // PEOPLE-LAND (M-2): the NPC grouping fallback is gone with the grouping; the powers alone.
  const seats = settlement.powerStructure?.factions || [];
  if (!seats.length) return settlement;

  const existingNpcs = settlement.npcs || [];

  // Index seats by display name so a realized NPC's factionAffiliation resolves to
  // its seat's canonical archetype (→ role-key).
  const seatByName = new Map();
  for (const seat of seats) {
    const nm = factionDisplayNameOf(seat).toLowerCase();
    if (nm) seatByName.set(nm, seat);
  }

  // OFFICE COVERAGE by role-key. An office is "already held" if any existing NPC
  // resolves to that role-key — via its affiliation's archetype (primary) or a
  // leadership role-synonym (fallback). Synthesized placeholders from a prior pass
  // count as coverage too (they carry factionAffiliation), so re-running is a no-op.
  const coveredRoleKeys = new Set();
  for (const npc of existingNpcs) {
    const affil = String(firstRankMembershipOf(npc)?.power || '').toLowerCase(); // the card's first power (M-2)
    const seat = affil ? seatByName.get(affil) : null;
    const byAffiliation = seat
      ? matchFactionArchetype(seat)
      : (affil ? matchFactionArchetype({ name: affil }) : null);
    if (byAffiliation) coveredRoleKeys.add(byAffiliation);
    // ⛔ `Object.hasOwn`, NEVER A BARE LOOKUP. `npc.role` is user-derived (custom and
    // imported records carry whatever their author wrote), and a plain-object read of it
    // returns Object.prototype's members for a role named `constructor`, `toString` or
    // `valueOf` - each TRUTHY, so a FUNCTION entered the covered-office set as if it were
    // a role key. Nothing downstream compares it successfully, which is exactly why this
    // would have sat here unnoticed.
    const roleKeyOf = normalizeRoleKey(cultureTrueFaceOfRole(npc)); // CULTURE-TRUE 127 (U3 (i), the thirteenth chair's 127-3): a face's printed words are its holder's FORM; a matcher reads the FACE KEY (cultureTrueFaceOfRole/cultureTrueFaceOfTitle, TAIL-TITLES K-C's law), today's answers kept
    const byRole = Object.hasOwn(ROLE_KEY_SYNONYMS, roleKeyOf) ? ROLE_KEY_SYNONYMS[roleKeyOf] : undefined;
    if (byRole) coveredRoleKeys.add(byRole);
  }

  const additions = [];
  for (const seat of seats) {
    // A DM-MINTED SEAT IS THE DM'S ROW, NEVER AN OFFICE TO FILL (EM-E8 B5). A faction the DM added
    // reaches this list through the held roster at re-derivation and wears the layer's own `dm:`
    // id. Seating placeholder office-holders for it would write NPCs the DM never asked for, so
    // the record would gain three rows for one card. The engine leaves the DM's faction as the DM
    // made it. Generated seats are untouched, so a world with no DM layer is byte-identical.
    // The namespace's home is src/domain/edit/dmLayer.js :: DM_ID_NS; it is spelled here rather
    // than imported because that editor module must stay out of the first-paint closure.
    if (factionRefOf(seat).startsWith('dm:')) continue;
    const roleKey = matchFactionArchetype(seat);
    if (!roleKey) continue;                     // archetype with no structural roles (government/civic/labor/…)
    if (coveredRoleKeys.has(roleKey)) continue; // office already held (realized or already-synthesized)
    const structural = generateFactionStructuralNpcs(
      seat,
      settlement.institutions || [],
      worldLaw, settlement.tier,
    );
    if (!structural.length) continue;
    additions.push(...structural);
    coveredRoleKeys.add(roleKey);               // one office per role-key: a 2nd economy seat won't re-synthesize
  }
  if (!additions.length) return settlement;
  return { ...settlement, npcs: [...existingNpcs, ...additions] };
}

// ── Helpers ────────────────────────────────────────────────────────────────

function slug(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

// Collapse role strings to a comparison key insensitive to whitespace and
// punctuation so 'Guild Master' and 'Guildmaster' dedup as the same role.
function normalizeRoleKey(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Placeholder name template per role. The pipeline's NPC name generator
 * could substitute culturally-appropriate names later; for now we
 * produce a recognizable placeholder so the entity exists and can be
 * killed/replaced by events without breaking lookups.
 */
function nameTemplateFor(role) {
  return `The ${role}`;
}
