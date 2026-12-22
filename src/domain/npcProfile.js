/**
 * domain/npcProfile.js — Structured NPC profiles + removal consequences.
 *
 * Tier 4.5 of the roadmap. Today's NPC entries are already rich:
 *
 *   { id, name, role, category, factionAffiliation,
 *     structuralPosition, structuralRank, influence, power,
 *     personality, physical, goal, secret, plotHooks, … }
 *
 * The roadmap target promotes them into causal nodes with:
 *
 *   { institutionLink, factionLink, publicReputation, privateAgenda,
 *     leverage[], vulnerabilities[], offerToPlayers, wantsFromPlayers,
 *     consequenceIfRemoved }
 *
 * Pure read-only derivation. The legacy NPC shape is preserved
 * everywhere; the canonical structured profile is layered on top via
 * `deriveNpcProfile`. Consumers (PDF, AI overlay, "Why is this NPC
 * powerful?" UI) call the derivation and get the structured shape
 * without anyone migrating the generator.
 *
 * No imports from src/lib — domain tsconfig include stays
 * self-contained, same constraint Phases 9-12 honored.
 */

import { institutionMatchesRegex } from './institutionClassify.js';
import { ARCANE_INST_TAGS, TRADE_INST_TAGS } from './arcaneInstitutionVocabulary.js';
import { cardHouseOf, firstPowerOf, powerOrderOf } from './people/cardPowers.js';
import { allegianceOf } from './people/allegiance.js'; // ALLEGIANCE-CAR1: the hidden allegiance's one reader (J-1)

// ── Category → archetype mapping ────────────────────────────────────────
// The generator's `category` field already aligns reasonably well with
// the faction archetype vocabulary established in Phase 9. We map them
// to the canonical archetypes so the leverage / vulnerability / removal
// templates can be shared across both surfaces.

/** @type {Record<string, string>} */
const CATEGORY_TO_ARCHETYPE = Object.freeze({
  military:   'military',
  government: 'government',
  religious:  'religious',
  economy:    'merchant',
  craft:      'craft',
  criminal:   'criminal',
  arcane:     'arcane',
  occupation: 'occupation',
  other:      'other',
  // The vocabulary npcGenerator ACTUALLY emits — without these aliases every
  // crafts/magic/noble NPC fell to the generic 'other' templates, so a Guild
  // Archmage read as "almost no structural ripple" (the magicLevel-scores-0 bug
  // class, on the NPC surface).
  crafts:     'craft',
  magic:      'arcane',
  noble:      'government',
  nobility:   'government',
});

/**
 * @param {unknown} category
 * @returns {import('./settlement.schema.js').FactionArchetype}
 */
function archetypeFromCategory(category) {
  if (!category) return 'other';
  // Every CATEGORY_TO_ARCHETYPE value is a valid FactionArchetype; Object.freeze
  // widens them to string, so narrow the dynamic-key lookup back to the union.
  return /** @type {import('./settlement.schema.js').FactionArchetype} */ (
    CATEGORY_TO_ARCHETYPE[String(category).toLowerCase()] || 'other');
}

// ── Per-archetype leverage / vulnerability templates ─────────────────────
// Similar shape to the faction-archetype templates from Phase 9. The
// templates here are NPC-specific: what an individual at the top of
// this archetype controls, and what hangs over their head. Each entry
// is a fresh clone on every call so consumers can mutate safely.

/** @type {Record<string, { leverage: string[], vulnerabilities: string[] }>} */
const NPC_TEMPLATES = Object.freeze({
  military: {
    leverage:        ['barracks loyalty', 'weapon stockpiles', 'who walks the night patrol routes'],
    vulnerabilities: ['unpaid soldiers', 'a single weapons-cache scandal could break command'],
  },
  government: {
    leverage:        ['signature authority on civic acts', 'access to tax rolls', 'the watch reports to them'],
    vulnerabilities: ['unpopular decrees', 'patronage debts that came with the office'],
  },
  religious: {
    leverage:        ['birth/death records', 'public trust', 'control of relief distribution'],
    vulnerabilities: ['theological scandal', 'reliance on lay donations'],
  },
  merchant: {
    leverage:        ['debt held over rivals', 'warehouse keys', 'caravan timing'],
    vulnerabilities: ['inspection of the ledgers', 'a competitor pricing them out'],
  },
  craft: {
    leverage:        ['guild standards enforcement', 'apprentice pipelines'],
    vulnerabilities: ['guild infighting', 'a single rogue practitioner undercutting prices'],
  },
  criminal: {
    leverage:        ['routes through the watch', 'fear', 'corrupt favors in pocket'],
    vulnerabilities: ['informants', 'a rival gang ready to move'],
  },
  arcane: {
    leverage:        ['rare reagents', 'arcane research no one else can interpret'],
    vulnerabilities: ['public superstition', 'a magical accident waiting to surface'],
  },
  occupation: {
    leverage:        ['external arms', 'foreign coin', 'the homeland\'s backing'],
    vulnerabilities: ['no local legitimacy', 'recall risk from the homeland'],
  },
  other: {
    leverage:        ['institutional position'],
    vulnerabilities: ['outside the structural protections others enjoy'],
  },
});

/** @param {import('./settlement.schema.js').FactionArchetype} archetype */
function templateForArchetype(archetype) {
  const t = NPC_TEMPLATES[archetype] || NPC_TEMPLATES.other;
  return {
    leverage:        [...t.leverage],
    vulnerabilities: [...t.vulnerabilities],
  };
}

// ── Consequence-if-removed templates ─────────────────────────────────────
// The headline Tier 4.5 feature: each NPC carries a structured forecast
// for what happens if they're killed, exiled, retired, or co-opted.
// Severity scales with `structuralRank`; the consequence palette comes from
// the archetype. The generator's getRank (npcStructure.js) emits
// 'dominant' | 'subordinate'; normalizeNpcRank maps that onto the palette
// vocabulary ('secondary'), so the mid tier is keyed 'secondary' to match
// (ported master fix — keying it 'secondary' left every non-dominant NPC
// falling through to 'minor'). 'minor' is retained for legacy/explicit-minor.

/** @type {Record<string, Record<string, string[]>>} */
const REMOVAL_CONSEQUENCES = Object.freeze({
  military: {
    dominant: [
      'Watch staffing destabilizes; patrol routes get inconsistent.',
      'The merchant guild pushes private guards into the gap.',
      'Public order strains within weeks; criminal activity rises.',
      'A succession dispute opens among the surviving captains.',
    ],
    secondary: [
      'A unit captain loses their reporting line briefly.',
      'A subordinate moves up; the new face takes time to settle.',
    ],
    minor: [
      'A guard or two notice; the rest of the watch carries on.',
    ],
  },
  government: {
    dominant: [
      'Tax collection slows; the watch loses paid authority.',
      'A succession contender steps forward: possibly a rival faction.',
      'Public legitimacy of the governing body drops several bands.',
      'Quiet courtiers and clients realign overnight.',
    ],
    secondary: [
      'A clerk or under-official scrambles to backfill paperwork.',
      'The governing body absorbs the role temporarily.',
    ],
    minor: [
      'Routine civic functions wobble for a week, then recover.',
    ],
  },
  religious: {
    dominant: [
      'Temple relief authority weakens; food queues lengthen.',
      'A sectarian successor emerges: possibly with a harder line.',
      'Public mourning becomes a political moment.',
      'The governing faction loses a major source of moral cover.',
    ],
    secondary: [
      'A novice or under-priest steps up unprepared.',
      'Donations dip until a new face earns trust.',
    ],
    minor: [
      'A few parishioners notice; the temple carries on.',
    ],
  },
  merchant: {
    dominant: [
      'Trade chains lose a major anchor; prices wobble.',
      'Smuggling networks rush in to fill the gap.',
      'A rival guildmaster consolidates the routes.',
      'Tax revenue drops as the books reshuffle.',
    ],
    secondary: [
      'A specific contract goes unfulfilled; clients seek alternatives.',
      'Guild succession becomes the dinner-table topic.',
    ],
    minor: [
      'A stall on the docks goes quiet for a season.',
    ],
  },
  craft: {
    dominant: [
      'Guild standards enforcement collapses temporarily.',
      'Cheap imports flow in unchecked; quality drops.',
      'Apprentices scatter to other masters.',
    ],
    secondary: [
      'A workshop closes or transfers ownership.',
    ],
    minor: [
      'One product line goes out of stock briefly.',
    ],
  },
  criminal: {
    dominant: [
      'The territory opens up; rival gangs move in within days.',
      'Smuggling routes get rerouted, then locked down by whoever wins.',
      'A corruption network collapses; protected favors become vulnerable.',
      'The watch claims a public victory whether or not it caused this.',
    ],
    secondary: [
      'A lieutenant takes over; old favors get reaccounted.',
    ],
    minor: [
      'A few jobs go to the next-tier hand.',
    ],
  },
  arcane: {
    dominant: [
      'Specialized magical services lapse; the wealthy seek substitutes.',
      'A rival school courts the now-leaderless apprentices.',
      'Arcane research projects stall or move elsewhere.',
      'Public superstition resurges without the moderating expert.',
    ],
    secondary: [
      'A research line is paused; reagents get reassigned.',
    ],
    minor: [
      'A regular customer finds another caster.',
    ],
  },
  occupation: {
    dominant: [
      'The homeland recalls or replaces. The replacement is an unknown quantity.',
      'Local cells of resistance test the new chain of command.',
      'Tribute schedules slip while the transition settles.',
    ],
    secondary: [
      'A junior officer takes a temporary command.',
    ],
    minor: [
      'A roster change few notice.',
    ],
  },
  other: {
    dominant: [
      'A noticeable absence in civic life that the settlement adapts around.',
    ],
    secondary: [
      'A small role goes unfilled briefly.',
    ],
    minor: [
      'Almost no structural ripple.',
    ],
  },
});

// [domain-top-state-4] The generator (npcStructure.getRank) speaks its own rank
// vocabulary — 'dominant' / 'subordinate' — while the profile surface and the
// REMOVAL_CONSEQUENCES palette speak the NpcRank vocabulary 'dominant' / 'secondary'
// / 'minor'. Nothing translated between them, so every non-dominant NPC fell through
// to the 'minor' palette and the 'secondary' tier was dead; a legacy NUMERIC
// structuralRank would also crash `.toLowerCase()`. Translate in ONE place: map
// 'subordinate' → 'secondary', String()-coerce the input, and collapse anything
// unrecognized (including numbers and absent ranks) to 'minor'.
const NPC_RANK_ALIASES = Object.freeze({ subordinate: 'secondary', head: 'dominant', inner_circle: 'secondary' }); // + the people car's standings (PEOPLE-2, 2026-11-07): head = rank 1, inner_circle = ranks 2–3
/**
 * @param {unknown} rank
 * @returns {import('./settlement.schema.js').NpcRank}
 */
export function normalizeNpcRank(rank) {
  const low = String(rank ?? '').toLowerCase();
  const mapped = /** @type {Record<string,string>} */ (NPC_RANK_ALIASES)[low] || low;
  return mapped === 'dominant' || mapped === 'secondary' ? mapped : 'minor';
}

/**
 * @param {import('./settlement.schema.js').FactionArchetype} archetype
 * @param {unknown} rank
 */
function consequencesForRemoval(archetype, rank) {
  const archetypeMap = REMOVAL_CONSEQUENCES[archetype] || REMOVAL_CONSEQUENCES.other;
  // normalizeNpcRank subsumes the ported master fix (String-coerce first — a legacy
  // numeric structuralRank must not crash .toLowerCase()) and collapses aliases.
  const consequences = archetypeMap[normalizeNpcRank(rank)] || archetypeMap.minor || [];
  return [...consequences];
}

// ── Helpers ─────────────────────────────────────────────────────────────

/** @param {...unknown} candidates */
function firstNonEmpty(...candidates) {
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim()) return c.trim();
  }
  return null;
}

/** @param {unknown} s */
function snakeCase(s) {
  return String(s)
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
}

/** @param {unknown} name */
function factionIdFromName(name) {
  if (!name) return null;
  return `faction.${snakeCase(name)}`;
}

// ── Institution link inference ──────────────────────────────────────────
// Match the NPC's category / role to the first settlement institution
// with overlapping tags or name patterns. Best-effort — returns null
// when no clear link exists.

// Keyed by the canonical ARCHETYPE vocabulary (archetypeFromCategory), not by
// raw npc.category — the generator emits categories like 'crafts'/'magic'/
// 'noble' that only reach these hints through the normalizer. (Keying by raw
// category silently dropped every institutionLink for those NPCs.)
/** @type {Record<string, RegExp>} */
const CATEGORY_INSTITUTION_HINTS = Object.freeze({
  military:   /watch|garrison|militia|guard|barracks|patrol/i,
  government: /council|hall|government|courthouse|reeve|mayor|chamber|seat/i,
  religious:  /temple|shrine|church|abbey|cathedral|monastery|chapel/i,
  merchant:   /market|guild|hall|broker|exchange|warehouse|bank|docks/i,
  craft:      /smithy|forge|workshop|carpenter|tannery|brewery/i,
  criminal:   /\btaverns?\b|\bdens?\b|\bgangs?\b|\bblack\s+markets?\b/i, // WORD-ANCHORED, and TWINNED with the criminal row in the other hint table: bare `den` matched Resi-den-t / War-den-s. Both copies are pinned byte-equal in tests/domain/npcProfile.test.js.
  arcane:     /mage|wizard|college|alchemist|library|laboratory|tower|sanctum/i,
});

/**
 * @param {import('./settlement.schema.js').SimNpc} npc
 * @param {import('./settlement.schema.js').SimSettlement|undefined} settlement
 */
function inferInstitutionLink(npc, settlement) {
  if (!npc || !settlement) return null;
  const institutions = Array.isArray(settlement.institutions) ? settlement.institutions : [];
  if (institutions.length === 0) return null;

  // The card's own house first (PEOPLE-5A: a representative IS its institution's face).
  const house = cardHouseOf(npc);
  const own = house ? institutions.find((inst) => inst && inst.name === house) : null;
  if (own) return `institution.${snakeCase(own.name)}`;

  const hint = CATEGORY_INSTITUTION_HINTS[archetypeFromCategory(npc.category)];
  if (!hint) return null;

  const match = institutions.find((inst) =>
    inst && typeof inst.name === 'string' && hint.test(inst.name)
  );
  return match ? `institution.${snakeCase(match.name)}` : null;
}

// ── Power-tab institutional footprint (UI-only) ─────────────────────────────
// The Power tab needs a power's FULL institutional footprint, keyed by the
// power's DOMAIN category (military/religious/economy/…). This is a separate,
// UI-only vocabulary from the archetype-keyed CATEGORY_INSTITUTION_HINTS above
// (which drives the golden-adjacent inferInstitutionLink and must not shift):
//   - keyed by the power DOMAIN word ('economy', not the 'merchant' archetype);
//   - the craft name hint also accepts guild/hall (a cooper's guild hall IS a
//     craft institution);
//   - and a TAG affinity table, the PRIMARY signal, since a "Local fence" or
//     "Smuggling ring" carries the `criminal` tag but no criminal NAME keyword.
// Pure, UI-only (not consumed by the generator), so it evolves without a
// golden-master regen.
/** @type {Readonly<Record<string, RegExp>>} */
const POWER_DOMAIN_HINTS = Object.freeze({
  military:   /watch|garrison|militia|guard|barracks|patrol/i,
  government: /council|hall|government|courthouse|reeve|mayor|chamber|seat/i,
  religious:  /temple|shrine|church|abbey|cathedral|monastery|chapel/i,
  economy:    /market|guild|hall|broker|exchange|warehouse|bank|docks/i,
  craft:      /smithy|forge|workshop|carpenter|tannery|brewery|guild|hall/i,
  criminal:   /\btaverns?\b|\bdens?\b|\bgangs?\b|\bblack\s+markets?\b/i, // WORD-ANCHORED, and TWINNED with the criminal row in the other hint table: bare `den` matched Resi-den-t / War-den-s. Both copies are pinned byte-equal in tests/domain/npcProfile.test.js.
  arcane:     /mage|wizard|college|alchemist|library|laboratory|tower|sanctum/i,
});

// The generator emits magic/crafts/noble (not arcane/craft/government); map them
// so the hint/tag lookup lands on a real domain rather than falling through.
/** @type {Readonly<Record<string, string>>} */
const POWER_DOMAIN_ALIASES = Object.freeze({
  crafts: 'craft',
  magic:  'arcane',
  noble:  'government',
});

// Domain -> institution TAG affinity. Tag matching is the PRIMARY signal: every
// catalog institution is tagged, and tags don't suffer the misses/false-positives
// of name matching. Tags overlap by design (a guild hall is ['guild','market']),
// so one institution can belong to several powers at once. The generic `trade`
// tag is excluded — it is "participates in commerce", not "is an economic org".
/** @type {Readonly<Record<string, string[]>>} */
const POWER_DOMAIN_TAGS = Object.freeze({
  military:   ['military', 'defense', 'fortification', 'law_enforcement'],
  government: ['civic', 'legal', 'law_enforcement'],
  religious:  ['religious', 'church', 'monastery', 'divine'],
  economy:    ['market', 'banking', 'guild', 'port', 'warehouse', 'economy'],
  craft:      ['guild', 'metalwork', 'textile', 'leather', 'timber'],
  criminal:   ['criminal', 'smuggling', 'underground'],
  // POWER-DOMAIN AFFINITY IS A THIRD QUESTION, so this row is the UNION of the
  // two authored lists, not either one of them. `ARCANE_INST_TAGS` asks "does
  // this need magic to exist?" and `TRADE_INST_TAGS` asks "what craft is
  // practised here?"; this row asks "which power does this institution belong
  // to?", and an alchemist genuinely belongs to the arcane power whether or not
  // alchemy is magic. It used to hand-type all four members — a fifth typing of
  // a list whose leaf exists precisely to stop that drift (TE-CH-5, ODQ §541).
  // Order is irrelevant here: the consumer below is `tags.includes(t)`.
  arcane:     [...ARCANE_INST_TAGS, ...TRADE_INST_TAGS],
});

/** @param {string | null | undefined} category @returns {string | null} */
function resolvePowerDomain(category) {
  const raw = typeof category === 'string' ? category.toLowerCase() : category;
  if (!raw) return null;
  return POWER_DOMAIN_ALIASES[raw] || raw;
}

/**
 * All settlement institutions whose name fits a DOMAIN category's hint — the
 * power-tab counterpart to inferInstitutionLink. That answers "which institution
 * is THIS npc tied to" (first match, one result); this answers "which
 * institutions does a power of this CATEGORY touch" (every match). A power row
 * uses it so it shows its institutional footprint even with no sub-faction
 * members to infer from (e.g. Religious Authorities surfacing the temple/shrine).
 *
 * Returns DISPLAY NAMES (deduped, source order); the caller resolves rename-safe
 * ids via the entity index.
 *
 * @param {string} category  a faction/power domain (military/religious/economy/…)
 * @param {{ institutions?: Array<{ name?: string }> } | null | undefined} settlement
 * @returns {string[]} matching institution display names (deduped, source order)
 */
export function institutionsForCategory(category, settlement) {
  const institutions = Array.isArray(settlement?.institutions) ? settlement.institutions : [];
  if (institutions.length === 0) return [];
  const resolved = resolvePowerDomain(category);
  const hint = resolved ? POWER_DOMAIN_HINTS[resolved] : undefined;
  if (!hint) return [];
  const seen = new Set();
  /** @type {string[]} */
  const out = [];
  for (const inst of institutions) {
    if (!inst || typeof inst.name !== 'string' || !institutionMatchesRegex(inst, hint)) continue;
    if (seen.has(inst.name)) continue;
    seen.add(inst.name);
    out.push(inst.name);
  }
  return out;
}

/**
 * A power's full institutional footprint — every institution that LOGICALLY
 * belongs to this power (faction). Three signals, unioned:
 *   1. TAGS — the institution carries a tag in this power's domain affinity
 *      (primary; see POWER_DOMAIN_TAGS).
 *   2. NAME — the institution name fits the domain hint (fallback for untagged
 *      entries; same hints institutionsForCategory uses).
 *   3. EXPLICIT — the institution was pulled into existence BY this faction at
 *      generation (`factionSource` === the power's name).
 * Because tags overlap, an institution can belong to several powers at once.
 *
 * Returns DISPLAY NAMES (deduped, source order). Pure, UI-only.
 *
 * @param {{ faction?: string, category?: string } | null | undefined} faction  a power-structure faction
 * @param {{ institutions?: Array<{ name?: string, tags?: string[], factionSource?: string }> } | null | undefined} settlement
 * @returns {string[]} matching institution display names
 */
export function institutionsForPower(faction, settlement) {
  const institutions = Array.isArray(settlement?.institutions) ? settlement.institutions : [];
  if (institutions.length === 0 || !faction) return [];
  const resolved = resolvePowerDomain(faction.category);
  const hint = resolved ? POWER_DOMAIN_HINTS[resolved] : undefined;
  const tags = resolved ? POWER_DOMAIN_TAGS[resolved] : undefined;
  const factionName = typeof faction.faction === 'string' ? faction.faction : null;
  const seen = new Set();
  /** @type {string[]} */
  const out = [];
  for (const inst of institutions) {
    if (!inst || typeof inst.name !== 'string' || seen.has(inst.name)) continue;
    const instTags = Array.isArray(inst.tags) ? inst.tags : [];
    const byTag     = !!tags && instTags.some(t => tags.includes(t));
    const byName    = !!hint && hint.test(inst.name);
    const byFaction = !!factionName && inst.factionSource === factionName;
    if (byTag || byName || byFaction) {
      seen.add(inst.name);
      out.push(inst.name);
    }
  }
  return out;
}

// ── Relationship-triangle inference ─────────────────────────────────────
// For Tier 4.5 V1, we surface a single primary relationship: the
// strongest ally or rival the NPC has, sourced from
// settlement.relationships. Triangles (three-way structures) are a
// follow-up — the data is there, but the surface needs careful UX.

/**
 * @param {import('./settlement.schema.js').SimNpc} npc
 * @param {import('./settlement.schema.js').SimSettlement|undefined} settlement
 */
function inferPrimaryRelationship(npc, settlement) {
  const rels = Array.isArray(settlement?.relationships) ? settlement.relationships : [];
  if (!npc?.id || rels.length === 0) return null;

  // Find any relationship involving this NPC: its OWN directed tie first, then the ties naming
  // it (PEOPLE-4 TIES, R-P7). TODO(PEOPLE-5): a v1 save's `npc1Id`/`npc2Id` pair is read as
  // `from`/`to` by the migration.
  // (One `filter` and `find`s, never a spread: the writer-reach resolver follows the tie's shape
  // through these and credits every surface that prints this profile.)
  const candidates = rels.filter((r) => r.from === npc.id || r.to === npc.id);
  if (candidates.length === 0) return null;

  // Prefer relationships with explicit tension over plain alliances —
  // these are the more campaign-actionable connections — the card's own tie before a caller's.
  const tense = (/** @type {typeof candidates[number]} */ r) => typeof r.tension === 'string' && r.tension;
  const chosen = candidates.find((r) => r.from === npc.id && tense(r))
    || candidates.find((r) => tense(r))
    || candidates.find((r) => r.from === npc.id)
    || candidates[0];

  const otherId = chosen.from === npc.id ? chosen.to : chosen.from;
  const otherName = chosen.from === npc.id
    ? (chosen.npc2Name || otherId)
    : (chosen.npc1Name || otherId);

  return {
    otherId,
    otherName,
    type: chosen.type || 'connected',
    typeName: chosen.typeName || null,
    description: chosen.description || null,
    tension: chosen.tension || null,
  };
}

// ── Composer ────────────────────────────────────────────────────────────

/**
 * Build a structured NPC profile.
 *
 * Pure; idempotent; lossless on legacy fields (id, name, role,
 * personality, etc. are preserved on the returned object).
 *
 * @param {any} npc       The legacy NPC entry. Stays `any`: SimNpc types
 *   `influence` as (string|number) while this function's own return type,
 *   NpcProfile, types it `string|null`. The two schema typedefs contradict
 *   each other and reconciling them is a schema decision, not a typing chore.
 * @param {any} [settlement] Optional context — also stays `any`: explanation.js
 *   calls this with its OWN ExplainSettlement typedef, which is not assignable
 *   to SimSettlement, so tightening here reds a CONSUMER at allowance zero.
 *   (The private helpers below DO take SimSettlement; they are only ever called
 *   from inside this file.) Optional context for institution-link +
 *                              relationship-triangle derivation.
 * @returns {import('./settlement.schema.js').NpcProfile|null}
 */
export function deriveNpcProfile(npc, settlement) {
  if (!npc || typeof npc !== 'object') return null;

  const archetype = archetypeFromCategory(npc.category);
  const template = templateForArchetype(archetype);
  // [domain-top-state-4] Surface + score the NpcRank-vocabulary rank (maps the
  // generator's 'subordinate' → 'secondary'), so profile.rank stays inside the
  // NpcRank union and the removal forecast reads the real per-tier palette.
  const rank = normalizeNpcRank(npc.structuralRank);

  return {
    id:   npc.id || `npc.${snakeCase(npc.name || 'unnamed')}`,
    name: npc.name || 'Unnamed NPC',
    role: npc.role || null,
    category:  npc.category || null,
    archetype,
    rank,
    power:     npc.power     ?? null,
    influence: npc.influence ?? null,

    // Linkages
    institutionLink: inferInstitutionLink(npc, settlement),
    factionLink:     factionIdFromName(firstPowerOf(npc, powerOrderOf(settlement))),

    // Public-facing markers
    publicReputation: firstNonEmpty(
      npc.structuralPosition,
      npc.presentation,
      npc.role ? `Known locally as ${officeAsHeld(personShownOf(settlement, npc))}.` : null, // 127-34: the one print door
    ),
    privateAgenda: firstNonEmpty(
      npc.goal?.long,
      npc.goal?.short,
    ),

    // Corruption truth — the hidden allegiance (ALLEGIANCE-CAR1, 2026-11-08: the card's `allegiance`, read
    // through its one reader, domain/people/allegiance.js :: allegianceOf; the retired `corrupt` mark leaves the
    // birth record, J-1, J-2). The structured profile must tell the same story as the card instead of
    // presenting an agent or an ousted NPC as a clean incumbent: `corrupt` is true for an agent and false
    // otherwise, `corruptionVector` the allegiance's vector, `allegiance` the record itself (DM-only, covert).
    corrupt:          allegianceOf(npc) !== null,
    corruptionVector: allegianceOf(npc)?.vector || null,
    allegiance:       allegianceOf(npc),
    timesExposed:     npc.timesExposed || 0,
    ousted:           npc.ousted === true,

    // W-C5 cause-resolution lifecycle: the RAW worldPulse-attributed stamp
    // ({causeClass, family, stage, situation, role, tick stamps, ageBand}) — carries
    // the conjunction key W2 keys off. Null for a compromise the pulse never touched
    // (never-advanced settlement). Kept RAW here (no display-vocabulary import) so the
    // structured model stays first-paint-inert; the lazy dossier card runs it through
    // the generic content floor (describeCompromiseLifecycle) at render.
    compromiseLifecycle: npc.compromiseLifecycle || null,

    // Tier 4.5 structured fields — leverage / vulnerability from template,
    // augmented with the NPC's own secret stakes / plot hooks.
    leverage:        [...template.leverage],
    vulnerabilities: (() => {
      const out = [...template.vulnerabilities];
      const secretStakes = firstNonEmpty(npc.secret?.stakes);
      if (secretStakes) out.push(`Secret-driven exposure: ${secretStakes}`);
      return out;
    })(),

    // Player-facing — derived from existing hooks. We intentionally
    // present the same hook prose without paraphrasing; the structured
    // wrapping is what's new.
    offerToPlayers:    Array.isArray(npc.plotHooks) ? npc.plotHooks.slice(0, 2) : [],
    wantsFromPlayers:  firstNonEmpty(npc.goal?.short),

    // The headline Tier 4.5 contribution: structured forecast of what
    // happens if this NPC is removed from play.
    consequenceIfRemoved: {
      severity: rank,
      consequences: consequencesForRemoval(archetype, rank),
    },

    // V1 triangle: single primary relationship. Full three-way
    // triangles are a follow-up.
    primaryRelationship: inferPrimaryRelationship(npc, settlement),
  };
}

/** Enrich every NPC on a settlement. Returns []. for missing data. */
export function deriveAllNpcProfiles(/** @type {any} */ settlement) {
  if (!settlement) return [];
  const npcs = Array.isArray(settlement.npcs) ? settlement.npcs : [];
  return npcs.map((/** @type {any} */ n) => deriveNpcProfile(n, settlement)).filter(Boolean);
}

// ── Diagnostic helpers ──────────────────────────────────────────────────

/**
 * Count NPCs by archetype. Useful for distribution tests + future
 * faction-roster surfaces.
 */
export function npcArchetypeBreakdown(/** @type {import('./settlement.schema.js').SimSettlement} */ settlement) {
  /** @type {Record<string, number>} */
  const out = {
    government: 0, military: 0, religious: 0, merchant: 0,
    craft: 0, criminal: 0, arcane: 0, occupation: 0, other: 0,
  };
  for (const p of deriveAllNpcProfiles(settlement)) {
    if (out[p.archetype] !== undefined) out[p.archetype] += 1;
  }
  return out;
}

/**
 * Forecast the cumulative impact of removing all 'dominant'-rank NPCs.
 * Returns a flat list of consequences — useful for the future
 * "If the players burn through the leadership" forecasting UI.
 */
export function dominantNpcRemovalImpact(/** @type {import('./settlement.schema.js').SimSettlement} */ settlement) {
  const dominant = deriveAllNpcProfiles(settlement)
    .filter((/** @type {any} */ p) => p.rank === 'dominant');
  const out = [];
  for (const p of dominant) {
    for (const c of p.consequenceIfRemoved.consequences) {
      out.push({ npcId: p.id, npcName: p.name, archetype: p.archetype, consequence: c });
    }
  }
  return out;
}
import { officeAsHeld } from '../data/officeHolderForms.js'; // CULTURE-TRUE 127 (127-34): the one print door of a person's office; at the end of the file, so no cited line moves
import { personShownOf } from '../domain/seat/rulerTitleShown.js'; // R90: the ruler by the official title, never by the trade
