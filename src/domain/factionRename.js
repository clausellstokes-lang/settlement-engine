/**
 * factionRename.js — THE ONE ENTITY-RENAME WRITER (owner queue #14).
 *
 * IT OWNS TWO CASCADES, NOT ONE. The faction cascade landed first and named the
 * file; the NPC cascade (applyNpcRenameToSettlement, further down) joined it
 * because the two share the mechanism that makes either of them hard — a
 * character is stored at TWO homes whose alias JSON splits on reload (NPC_HOMES
 * below), and both cascades must heal both. Declaring the homes once and reusing
 * the same rewrite primitives is the whole reason the NPC cascade lives beside
 * the faction one instead of in a module of its own.
 *
 * WHY THIS MODULE EXISTS. Until this landed, a faction could be renamed by two
 * divergent lanes that were invisible to each other (atlas presentation-scene
 * gaps 1 / 1b / 2, power-faith gap 1):
 *
 *   • the STORE lane (settlementSlice.renameFaction) resolved the CANONICAL
 *     `powerStructure.factions` list and dual-wrote `.faction` + `.name` — but
 *     cascaded NOTHING, and had zero callers, so it was a dead op;
 *   • the LIBRARY lane (SettlementsPanel.applyRename) cascaded broadly
 *     (relationships, cross-save neighbour refs, ai_data) — but wrote only
 *     `.name` on `settlement.factions`, the "usually-empty legacy mirror",
 *     so on a GENERATED settlement it renamed nothing at all.
 *
 * The recorded convergence is the store lane's list resolution + dual-write AND
 * the library lane's cascade. Both lanes now call the functions below, so a
 * faction rename means the same thing everywhere and can only regress in one
 * place.
 *
 * FACTION-ACCESS LAW. A powerStructure faction record's canonical display name
 * is `.faction`, with `.name` a legacy alias (see nameOf in rulingPower.js).
 * Every read here goes through `nameOf`; every write sets BOTH spellings when
 * the record already carries them, so no downstream reader can see a half-
 * renamed record.
 *
 * NAMES ARE JOIN KEYS. That is the whole difficulty. Factions are referenced by
 * DISPLAY NAME from more than twenty stored fields across the save (and from the
 * neighbour saves that link to it). A rename that misses one does not merely
 * look wrong: it silently detaches NPCs from their faction, orphans the
 * governing seat, and breaks institution attribution. FACTION_RENAME_SURFACES
 * below is the enumerated denominator, and tests/domain/factionRename.test.js
 * pins that every surface in it actually moves on REAL pipeline data.
 *
 * THE DENOMINATOR IS NO LONGER SELF-ASSESSED (R-5 closing cure). The pin used to
 * measure this list against a hand-written probe map naming the same paths, so a
 * stored field this module had never heard of could not fail it. The pin now
 * walks the WHOLE settlement blob for strings carrying a roster faction name and
 * requires every path it finds to appear in FACTION_RENAME_SURFACES or in
 * NON_CASCADED_SURFACES. That walk found four reader-visible surfaces this
 * cascade had always missed (both NPC homes' affiliation links, and the tension
 * party roster the dossier renders as chips), plus a fifth defect of scope: the
 * faction BLURB was rewritten only on the renamed record, so every rival blurb
 * naming that faction went stale. All are cured below.
 *
 * DELIBERATELY NOT CASCADED (each a decision, not an oversight — see
 * NON_CASCADED_SURFACES for the machine-readable ledger):
 *   • `powerStructure.previousGovernments[]` — the regime LINEAGE. It records
 *     what the seat used to be; rewriting it would falsify recorded history.
 *   • the event log / chronicle / campaign wizardNews — recorded history, and
 *     unreachable anyway: renames are refused in canon phase, and a settlement
 *     that never canonized has none of these.
 *   • a faction's stored `id` (`faction.<slug>`, minted by the ADD_FACTION
 *     mutation) — the durable identity. Undo keys on it (createdByEventId), so
 *     a rename changes the LABEL, never the identity.
 *   • 3D scene labels — derived per compile from the roster, and the scene
 *     schema carries no district-to-faction identity at all
 *     (townScene/sceneSemantics.js: `factionRefs: []`), so they follow for free.
 *   • the ai_data narrative blob — cascaded by its own registered operation,
 *     `applyCosmeticRename` (aiSlice), which both lanes invoke after this one.
 *   • `simulationTrace[].causes[].reason` — the GENERATION RECEIPT. It records
 *     what the generator decided while the faction still bore its old name, so
 *     rewriting it would falsify the trace, exactly as with previousGovernments.
 *     It is not a live reference either: the fingerprint extractors read the
 *     trace's enums and drop its reason prose.
 *   • `economicState.safetyProfile.criminalInstitutions[]` and the criminal
 *     income row's `economicState.incomeSources[].source` — a criminal HOUSE's
 *     label and the label a fixed rule derives from those labels ("Thieves' Guild
 *     (Powerful)", "Thieves' Guild Revenue"), not the faction's (point 124e U2,
 *     the chair's ruling 124e-3: measured, 17 of 17 and 2 of 2 a live house's
 *     words). The faction reference on an institution is `factionSource`, which
 *     IS cascaded.
 *
 * THE CRISIS CAST (RUNG1B-F7, 2026-11-04). The crisis record's derived cast
 * (docs/DESIGN_CRISIS_TAB.md, written by generators/steps/resolveCrisisCast.js)
 * names factions by display name (a faction's cast id IS its name, stakes key on
 * `factionId` = the name) and people by display name (a role's `name`, a lever's
 * `holderName`). It lives on every stress entry at up to four homes
 * (CRISIS_CAST_HOMES: the container is an object for one crisis and an array for
 * several, and `stressors` is a separate copy on a reloaded save). Both cascades
 * below walk all four. The cast's reasons are a fixed vocabulary that names nobody,
 * and the entry's hook is a template filled from the cast where it is shown, so
 * neither carries a name to move.
 *
 * PURE. No store, no persistence, no React. Callers own the write-back.
 */

import { substituteWholeWord } from '../lib/narrativeMutations.js';
import { printedFormsOf, storedNamesOf } from './townRename.js';
import { edgeEndsOf, goalKeyedTo, personBareNameRewrite, personHoldsNameAlone, personNameRefusal, personNameRewrite, personNamesBefore, personRenameCollision } from './personRename.js'; // K12 (point 124d): the person's generated sentences, the town's one rule (K12-SIZE: its own lazy module)
import { bareNameOf, laterMentionWords, qualifiedPossessiveOf, secondMentions, SENTENCE_BREAK } from '../data/people/personMention.js'; // K12-S3: the generator's later mention
import { deepClone } from './clone.js';
import { factionIdFromName } from '../lib/entities.js';
import { factionDisplayNameOf } from './factionRefs.js'; // SERVER-VEIL 18: an earlier name read by the one rule
// 124e-12 (2): THE ONE MATCHER of a power's name in text, shared with the rename's door (`powerNameHeld.js`)
import { namesHolding, shortNamesMarked } from './shortNames.js';
import { substitutePowerName, powerNameHits, ordinaryOpeningOf, WORD_STARTS, WORD_ENDS, escapeForRegex } from './powerNameMatch.js';
import { governingFactionOf, nameOf } from './rulingPower.js';
import { kindFromName, GUILD_NAMED, THIEVES_GUILD_NAMED } from './facts/powerKind.js'; import { bornNameOf } from '../data/basePowerNames.js';
import { boughtHallOldNameOfCriminalRow } from '../data/boughtHallNames.js';
import { ruledByBodyOfLabel } from './facts/rulingBody.js';
import { categoryArchetypeOf, factionArchetype } from './factionArchetypes.js';
import { faceRowsOfName } from './people/stressPowerFaces.js';
import { officeKeysOfForm } from './facts/officeForms.js';
import { formVerdicts } from './seat/formVerdicts.js';
import { formSlotOf } from './seat/seatTable.js';
import { rewriteTransferForm } from './seat/holderOfSeat.js';
import { SOVEREIGN_WORDS } from './facts/sovereign.js';
import { isEdited, rekeyUserEdit, rekeyUserEditOriginal, walkUserEdits } from './userEdits.js'; // K12: isEdited, rekeyUserEditOriginal (the town's rule)
import { BACKS_PATH, CAST_EDIT_PATH, rekeyBacksLine, rekeyCastLine } from './userEditLines.js';

/**
 * A stored record as this module sees one: an object whose keys resolve to
 * `unknown`. Deliberately NOT `Record<string, any>` — the domain any-cast
 * ratchet gives a new file a budget of zero, and every read here is guarded by
 * a typeof check anyway, so `unknown` costs nothing and buys real checking.
 *
 * @typedef {{ [key: string]: unknown }} StoredRecord
 */
/** @typedef {import('./rulingPower.js').RulingFaction} RulingFaction */

/**
 * The settlement-level buckets the in-settlement cascade can reach. Used to
 * build a minimal clone for the immutable (library-lane) caller, so a rename
 * never deep-copies the whole settlement.
 */
const CASCADE_BUCKETS = Object.freeze([
  'powerStructure',
  'npcs',
  'institutions',
  'interSettlementRelationships',
  // ADDED 2026-08-01 for exactly TWO paths: `relationships[].npc1Role` and
  // `npc2Role`, the per-end TITLES on the in-settlement edge list, which carry the
  // faction token; a THIRD since point 124e U2, the edge's `tension` line. The bucket MUST be listed here and not merely walked: the
  // immutable (library-lane) caller spreads only the buckets named in this list, so
  // a walk over an unlisted bucket would write straight through into the caller's
  // own object. The edge list is otherwise untouched by the faction lane; the NAME
  // halves of each edge belong to the NPC cascade (NPC_CASCADE_BUCKETS below).
  'relationships',
  // `history` is listed for exactly ONE path: `currentTensions[].factions[]`,
  // the party roster the dossier renders as chips (tabs/HistoryTab.jsx) and the
  // PDF prints as tension parties (pdf/lib/viewModel.js). Nothing else under
  // `history` is read or written here — the timeline and the founding record
  // are recorded history and stay put. The whole bucket is cloned because the
  // immutable caller spreads TOP-LEVEL buckets, not sub-paths; history is small
  // beside the map and the economy tables this list still excludes.
  'history',
  // GS-2 (ODQ §934.101): a conflict's parties are POWER faction names now, so the
  // conflict list carries the faction token in its party keys, its sentence and its
  // hooks. Its `powerStructure` mirror is already inside the bucket above.
  'conflicts',
  // RUNG1B-F7: the crisis cast at both stress containers (CRISIS_CAST_HOMES), the
  // defence profile's copies of the institution records (their `factionSource`),
  // and the coherence notes the Overview and the PDF print (prose naming a faction).
  'stress',
  'stressors',
  'defenseProfile',
  'coherenceNotes',
  // A top-level STRING rather than a bucket. The generated pressure sentence
  // names the governing faction and is rendered on the summary tab, the map
  // quick-inspector, the PDF overview and the Foundry journal page.
  'pressureSentence',
]);

/**
 * The same minimal-clone contract for the NPC cascade. `relationships` is the
 * in-settlement edge list (a DIFFERENT bucket from the neighbour links), and it
 * is joined by display name even though every edge also carries its from/to ids.
 */
const NPC_CASCADE_BUCKETS = Object.freeze([
  'npcs',
  'relationships',
  'interSettlementRelationships',
  // RUNG1B-F7: the crisis cast names people (CRISIS_CAST_HOMES).
  'stress',
  'stressors',
  // K12 (point 124d): the person's generated sentences outside those buckets (PERSON_SENTENCE_HOMES), and the town's edit
  // ledger, whose ORIGINALS of the settlement-root homes (`pressureSentence`, `prominentRelationship.phrasing`) follow them.
  'prominentRelationship',
  'pressureSentence',
  '_userEdits',
]);

/**
 * THE PERSON's GENERATED SENTENCE HOMES (K12, point 124d; the owner left K12 to the chair by name, 02:04 UTC on 2026-11-30, and
 * the chair decided the TOWN's rule: `docs/chair/2026-11-28/twelfth/OWNER-ANSWERS-2026-11-30.md` on lane/chair-2026-11-08). By a
 * sweep of every birth of plan-C and plan-V (`docs/chair/2026-11-28/twelfth/rename-tail/K12-MEASURE.md`): every stored string
 * that names a person outside the name keys. Each is passed through `townRename.js :: personNameRewrite`, the town's shielded,
 * fail-closed whole-word rule (every other person's, house's and power's name and the town's shield it; nothing moves where
 * the old name IS another stored name), which knows the full name and the bracketed name's stripped possessive.
 */
const PERSON_SENTENCE_HOMES = Object.freeze({
  relationships: Object.freeze(['description', 'tension']),
  npcGoal: Object.freeze(['short', 'long']),
  npcSecret: Object.freeze(['what', 'stakes']),
  prominentRelationship: Object.freeze(['full', 'phrasing', 'tension']),
});

/**
 * THE HOMES OF THE CRISIS CAST (RUNG1B-F7). `resolveCrisisCast` writes `cast` on
 * every entry of the stress container, which is ONE entry object for a single
 * crisis and an ARRAY for several, and keeps the `stressors` alias in step; a saved
 * settlement is JSON, so on reload `stressors` is a separate copy. Declared once,
 * so the faction, NPC and institution ledgers (the last imports it) cannot drift.
 */
const CRISIS_CONTAINERS = Object.freeze(['stress', 'stressors']);
export const CRISIS_CAST_HOMES = Object.freeze(CRISIS_CONTAINERS.flatMap((key) => [`${key}.cast`, `${key}[].cast`]));

/**
 * The seven defence buckets, each holding copies of institution RECORDS. Declared
 * here, beside NPC_HOMES, because both ledgers address them: the institution
 * ledger by each record's `name`, the faction ledger by its `factionSource`.
 */
export const DEFENSE_CATEGORIES = Object.freeze([
  'garrison', 'magicDef', 'walls', 'watch', 'charter', 'mercenary', 'militia',
]);

// The two `powerStructure` path prefixes are composed rather than spelled
// inline for one specific reason: the FACTION-KEY no-fallback scan
// (tests/lint/factionNamePrecedenceScan.test.js) is a same-line text scan, and a
// literal `'powerStructure.factions[].name'` reads to it as a bare `.name`
// access off the roster. Composing keeps that guard sharp instead of teaching it
// an exception. Do NOT inline these back.
const ROSTER = 'powerStructure.factions[]';
// GS-2 (ODQ §934.101): the two homes of the conflict list, which since GS-2 holds power-faction
// names. Declared once so the surface ledger and the cascade walk cannot drift.
const CONFLICT_HOMES = Object.freeze(['conflicts[]', 'powerStructure.conflicts[]']);
const PAIRWISE = 'powerStructure.factionRelationships[]';

/**
 * THE ONE HOME OF ONE NPC (PEOPLE-5B, 2026-11-07, M-7: the grouping leaves the record). Until the
 * people car a character was stored TWICE — `settlement.npcs` and the grouping's member copy
 * `settlement.factions[].members[]` — and every cascade below walked both. A v2 record carries no
 * grouping (settlementMigrations.js drops it), so the card has one home and the second walk is
 * deleted. The history of the two-home bug, kept for the reader who meets an old save:
 *
 * A pipeline character was stored TWICE: once in
 * `settlement.npcs`, and once inside the NPC-grouping list as
 * `settlement.factions[].members[]`. At generation those are the SAME OBJECT —
 * power/factionGrouping.js pushes the very npc reference into `members` — so a
 * rename applied in memory appears to move both and every in-memory probe
 * agrees. A SAVED settlement is JSON, and JSON has no aliases: on reload the
 * two copies are independent objects. The cascade that walked only `npcs[]`
 * therefore looked correct on a live settlement and left every member copy
 * holding the dead name on every reloaded one.
 *
 * The cure is structural rather than a second hand-written loop: the fields are
 * declared ONCE here and applied at BOTH homes, so a field added for one can
 * never be forgotten at the other.
 */
export const NPC_HOMES = Object.freeze(['npcs[]']);

/**
 * Every faction-name-bearing field an NPC record carries. `list` marks a field
 * holding an ARRAY of names rather than one; `kind` is the declared surface kind
 * (exact-key rewrite vs whole-word prose substitution).
 *
 * A list-of-records field (`each`) always names its parent list; only a single field may sit on the
 * record itself (`parent: null`).
 * @type {ReadonlyArray<({ parent: string, each: true } | { parent: string | null, each?: false })
 *   & { key: string, kind: 'key' | 'prose', list?: boolean, when?: { key: string, equals: unknown }, why: string }>}
 */
const NPC_FACTION_FIELDS = Object.freeze([
  // 2026-11-07 PEOPLE-1 CAST (R-P3): the card's powers — `memberships[]` holds one record per power the
  // card's house backs, each naming the power by its display name; `each` marks a LIST OF RECORDS whose
  // `key` is rewritten on every entry (the shim's two affiliation fields below are derived from these).
  { parent: 'memberships', key: 'power', kind: 'key', each: true,
    why: 'the people car\'s memberships: every power a representative stands in, by the power\'s name, with its rank there' },
  // a MINTED face (the seat of R-P2, an `other` power's of R-P4) is the face of the POWER itself:
  // `institution.key` holds the power's name (`when` kind === 'power'; a house-kind card's key is the
  // house's roster name, owned by the institution ledger) and its title is built from the name.
  // ALLEGIANCE-CAR1 (2026-11-08): the hidden allegiance names the criminal power it answers to by the power's name
  { parent: 'allegiance', key: 'power', kind: 'key',
    why: 'the hidden allegiance: the criminal power a card secretly answers to (domain/people/allegiance.js)' },
  { parent: 'institution', key: 'key', kind: 'key', when: { key: 'kind', equals: 'power' },
    why: 'a minted face\'s institution is the power it stands for, keyed by the power\'s name' },
  { parent: 'institution', key: 'title', kind: 'prose',
    why: 'a minted face\'s title is built from the power\'s name (people/mintTitles.js headOf: "the head of <power>")' },
  { parent: null, key: 'title', kind: 'prose',
    why: 'the card\'s title, the same string as institution.title (M-1b: the role is the title too, and `role` is declared below)' },
  // PEOPLE-5B (M-7): `factionAffiliation`, `secondaryAffiliation`, `linkedFactionIds` and `factionGoal`
  // LEFT this list — a v2 card's ONE key row for its powers is `memberships[].power` above.
  { parent: null, key: 'handPlaces', list: true, kind: 'key',
    why: 'the powers in which the maker gave this person their place by hand (people/membership.js handPlacesOf)' },
  { parent: 'secret', key: 'what', kind: 'prose',
    why: 'the secret itself is faction-token prose (npcGenerator substitutes the faction token into it)' },
  { parent: 'secret', key: 'stakes', kind: 'prose',
    why: 'the stakes sentence names the faction that would pay to bury the secret' },
  // ADDED 2026-08-01. Both fields were always faction-token prose; they were simply
  // absent from every seed the denominator happened to sample until wave I1 translated
  // the town/city streams and two of the 25 denominator cases began generating them.
  // The staleness they caused is therefore LATENT AND PRE-EXISTING, not new: any world
  // that rolled a faction-named role or goal has been surviving renames with a dead
  // name in it for as long as both fields have existed. Cascading is repair under the
  // faction lane's ALREADY-RATIFIED prose policy (the same policy that moves
  // secret.what and secret.stakes on these very records); the owner gate recorded in
  // NPC_NON_CASCADED_SURFACES governs rewriting prose about a PERSON during a PERSON
  // rename, which is a different lane and is untouched here (K12 has since ruled that gate: NPC_SENTENCE_SURFACES).
  { parent: null, key: 'role', kind: 'prose',
    why: 'the character\'s title is faction-token prose ("Thieves\' Guild Master"); leaving it stale renders a member chip that still names the dissolved faction' },
  // ADDED 2026-09-30, the same latent class as role and the (retired) factionGoal above: npcGenerator's
  // succession-void goal ("Position themselves before {topFaction} moves first") has always
  // named a faction, and no denominator seed rolled it until the urban band's same-seed
  // shift (ODQ §934.86) did. Cascading it is repair under the same ratified prose policy.
  { parent: 'goal', key: 'short', kind: 'prose',
    why: 'the succession-void goal names the faction the character means to move before' },
  // ALLEGIANCE-CAR4 (2026-11-09): the goals rebuilt name the card's powers and their rivals in BOTH vantages (the RANK and
  // POWER families), so goal.long joins goal.short under the same ratified prose policy; and a goal that targets a POWER
  // stores the power's name as its keyed intent's target id (`kind === 'power'`), the simulation's join, so it is a KEY
  // (a target of another kind holds a card id, a house key or a chain id, owned by their own ledgers).
  { parent: 'goal', key: 'long', kind: 'prose',
    why: 'the goal families name the card\'s power and its rival in the long goal as in the short' },
  { parent: 'goal.intent.short.target', key: 'id', kind: 'key', when: { key: 'kind', equals: 'power' },
    why: 'the keyed short goal\'s target, when it is a power, is the power\'s name (generators/people/goals.js)' },
  { parent: 'goal.intent.long.target', key: 'id', kind: 'key', when: { key: 'kind', equals: 'power' },
    why: 'the keyed long goal\'s target, when it is a power, is the power\'s name (generators/people/goals.js)' },
]);

/**
 * The stored path of one NPC field under one of its two homes.
 * @param {string} home
 * @param {{ parent: string|null, key: string, list?: boolean, each?: boolean }} field
 */
function npcFieldPath(home, field) {
  const owner = field.parent ? `${home}.${field.parent}${field.each ? '[]' : ''}` : home;
  return `${owner}.${field.key}${field.list ? '[]' : ''}`;
}

/**
 * The affiliation keys the MEMBERSHIP PREDICATE accepts that this cascade does
 * NOT rewrite, with the reason each is excluded. npcInFaction
 * (worldPulse/npcLadderState.js, FPZ's under M-6) resolves an NPC's faction through
 * a family of single-name keys, first present wins; a v2 card names its powers in
 * `memberships[].power` alone (the cascade's one key row). The four below are
 * declared here so the divergence reads as a decision rather than an oversight.
 *
 * @type {ReadonlyArray<{ key: string, why: string }>}
 */
const NPC_HANDLE_KEYS_NOT_CASCADED = Object.freeze([
  { key: 'factionId', why: 'an identity, not a label: a rename changes the label only (the same ruling as the roster id); no writer for it exists in src' },
  { key: 'factionLink', why: 'derived read-model output (npcProfile.js mints it from the card\'s first power via factionIdFromName), not stored generator state, and it holds an id' },
  { key: 'organizationId', why: 'an identity the membership predicate accepts; no writer for it exists in src, and an id never follows a label' },
  { key: 'faction', why: 'a name-shaped alternate affiliation key the membership predicate accepts, written by no generator; widening the cascade to a key only imported or custom content could carry is a persistence-shape judgement, recorded as latent rather than taken here' },
]);

/**
 * The enumerated cascade denominator. Every entry is a stored field that holds
 * a faction DISPLAY NAME (or prose naming one) on a saved settlement. `kind`
 * separates exact-key rewrites from whole-word prose substitution, because the
 * two carry different risks: a key rewrite must match exactly or it corrupts a
 * join, while prose substitution must respect word boundaries or it mangles an
 * unrelated word.
 *
 * @type {ReadonlyArray<{ path: string, kind: 'key' | 'prose', why: string }>}
 */
export const FACTION_RENAME_SURFACES = Object.freeze([
  { path: `${ROSTER}.faction`, kind: 'key', why: 'the canonical display name' },
  { path: `${ROSTER}.name`, kind: 'key', why: 'the legacy alias every tolerant reader falls back to' },
  { path: 'powerStructure.governingName', kind: 'key', why: 'the exact name of the faction holding the governing seat' },
  { path: 'powerStructure.government', kind: 'key', why: 'the government\'s name: with a power\'s rename only where the record names no seat (SEAT_RENAME_SURFACES)' },
  { path: `${PAIRWISE}.pair[]`, kind: 'key', why: 'each pairwise relationship is keyed by the two faction names' },
  // The NPC family, declared once and mirrored across both homes a character is
  // stored in (see NPC_HOMES). Spread rather than hand-listed so the two homes
  // cannot drift — the drift IS the bug this replaced.
  ...NPC_HOMES.flatMap(home => NPC_FACTION_FIELDS.map(field => ({
    path: npcFieldPath(home, field),
    kind: field.kind,
    why: field.why,
  }))),
  { path: 'institutions[].factionSource', kind: 'key', why: 'the exact marker naming the faction that raised an institution' },
  // RUNG1B-F7 (walker over 120 soak records): the defence profile stores COPIES of the
  // institution records, so a house a faction raised carries the same marker there.
  ...DEFENSE_CATEGORIES.map((category) => ({
    path: `defenseProfile.institutions.${category}[].factionSource`, kind: /** @type {'key'} */ ('key'),
    why: `the ${category} defence copy of an institution record keeps the raising faction's exact marker` })),
  // RUNG1B-F7: a doubled-niche rival names the faction whose niche it contests (density law).
  { path: `${ROSTER}.contestsNiche`, kind: 'key', why: 'the exact name of the faction whose niche a doubled-niche rival contests; the contest layer finds the pair by it' },
  // The relationship edge list stores each end's TITLE alongside its name, and that
  // title carries the faction token exactly as the NPC-home `role` does. Declared here
  // rather than in NPC_FACTION_FIELDS because these live on the edge, not under either
  // NPC home. Same 2026-08-01 cause and same ratified prose policy as `role` above.
  { path: 'relationships[].npc1Role', kind: 'prose', why: 'the first end\'s title on a relationship edge, faction-token prose like the NPC-home role it copies' },
  { path: 'relationships[].npc2Role', kind: 'prose', why: 'the second end\'s title on that same edge; it moves if and only if its twin does' },
  // POINT 124e U2 (the thirteenth chair's ruling 124e-3; READER 124b's census): the edge's tension line names a power in prose
  { path: 'relationships[].tension', kind: 'prose', why: 'the tension line of a relationship edge can name a power through an end\'s title (the relationship card and the plot hooks print it); it follows only inside the edge\'s own end titles (124e-7 (c)); not a DM-editable field' },
  { path: 'townPlaces.unity[].power', kind: 'key', why: 'the points the unity of its people moved a power by, keyed by the power (people/unity.js)' },
  { path: 'townPlaces.seats[].power', kind: 'key', why: 'whose seat a change took, so that the same person rules when it comes back (townEdit/seatKept.js)' },
  { path: 'townPlaces.governments[].power', kind: 'key', why: 'whose government a maker changed, so that its ruler has their title again with the first one (townEdit/seatKept.js)' },
  { path: 'townPlaces.powers[].row.desc', kind: 'prose', why: 'what its maker wrote on a power that is away meanwhile (townEdit/makersNames.js) can name another power, as the row of one that stands' },
  { path: 'interSettlementRelationships[].factionName', kind: 'key', why: 'this settlement side of a neighbour link' },
  { path: 'interSettlementRelationships[].partnerFactionName', kind: 'key', why: 'the neighbour side of a link naming this faction' },
  { path: `${ROSTER}.desc`, kind: 'prose', why: 'the faction blurb names the faction' },
  { path: `${PAIRWISE}.narrative`, kind: 'prose', why: 'generated relationship prose names both factions' },
  { path: `${PAIRWISE}.dmNote`, kind: 'prose', why: 'the DM aside can name the faction' },
  { path: 'powerStructure.recentConflict', kind: 'prose', why: 'the recent-conflict line is faction-phrased prose' },
  { path: 'history.currentTensions[].factions[]', kind: 'prose', why: 'the tension PARTY roster: the dossier renders each entry as a faction chip and the PDF prints it as a tension party' },
  { path: 'pressureSentence', kind: 'prose', why: 'the generated pressure line names the governing faction on the summary tab, the map inspector, the PDF overview and the Foundry journal' },
  // RUNG1B-F7: the coherence notes name the crime faction and the governing faction.
  { path: 'coherenceNotes[].note', kind: 'prose', why: 'a coherence note names the faction it is about; the Overview and the PDF print it' },
  // RUNG1B-F7 (crisis3): the crisis cast, at each of its homes. A faction's cast id
  // IS its display name, and every stake keys on that name.
  ...CRISIS_CAST_HOMES.flatMap((home) => [
    { path: `${home}.stakes[].factionId`, kind: /** @type {'key'} */ ('key'), why: 'a crisis stake keys on the faction display name; a stale one orphans the stake from its faction on the Crisis tab' },
    { path: `${home}.roles[].id`, kind: /** @type {'key'} */ ('key'), why: 'a faction-kind cast row is identified by the faction display name (institution and NPC rows are left to their own ledgers)' },
    { path: `${home}.roles[].name`, kind: /** @type {'key'} */ ('key'), why: 'the faction-kind cast row prints the faction name beside its role' },
  ]),
  // GS-2 (ODQ §934.101): a conflict is fought between two POWER factions, so both homes of the
  // conflict list hold the faction's exact name as a party key and its token in the prose.
  ...CONFLICT_HOMES.flatMap(home => [
    { path: `${home}.parties[]`, kind: /** @type {'key'} */ ('key'), why: 'a conflict party, the exact name of a power faction the Power page, the PDF and the Foundry journal print' },
    { path: `${home}.desc`, kind: /** @type {'prose'} */ ('prose'), why: 'the conflict sentence names both parties' },
    { path: `${home}.plotHooks[]`, kind: /** @type {'prose'} */ ('prose'), why: 'a conflict hook can name a party' },
  ]),
]);

/**
 * The ledger of stored fields that DO hold a faction name and are deliberately
 * left alone. Kept beside the cascade so a future sweep reads a decision rather
 * than finding an apparent miss.
 *
 * THE ESTATE'S RULE FOR EVERY NON-CASCADED LEDGER, WRITTEN HERE BECAUSE THIS IS
 * THE FILE THE OTHERS COPY (EM-R6's Q5, ruled). "NEVER TOUCHED" MEANS NEVER
 * WRITTEN. A non-cascaded path may still be READ: a sweep that reports what it
 * could not heal has to look at the paths it is forbidden to rewrite, and that
 * is not a violation of the ruling, it is the ruling working. So a reader
 * DECLARES ITSELF ON THE ROW rather than reaching in silently, and a second
 * reader of any row is a decision the chair grants rather than a default.
 * The typed form of the rule lives in src/domain/institutionRename.js, whose
 * ledger carries a `readable` field per row with exactly one row true, and whose
 * removal RESOLVES that one path from the ledger instead of spelling it, so the
 * flag is load-bearing rather than decorative. This ledger states the rule in
 * prose and takes no new field: none of its own rows has a reader.
 *
 * @type {ReadonlyArray<{ path: string, why: string }>}
 */
export const NON_CASCADED_SURFACES = Object.freeze([
  { path: 'powerStructure.previousGovernments[].label', why: 'regime lineage is recorded history, not a live reference' },
  { path: `${ROSTER}.id`, why: 'the durable identity undo keys on; a rename changes the label only' },
  { path: 'campaignState.eventLog[].narrativeSummary', why: 'recorded history, and unreachable: renames are refused in canon phase' },
  { path: 'campaign.wizardNews.entries[]', why: 'campaign state this writer never holds, and a byte-identity golden surface: rewriting it would be a declared golden shift' },
  { path: 'townScene manifest labels', why: 'derived per compile from the roster; the scene schema carries no district-to-faction identity at all' },
  { path: 'aiData', why: 'cascaded by the registered applyCosmeticRename operation instead' },
  { path: 'townPlaces.powers[].forge', why: 'the forge\'s name for a power that is away, by which it is known again (townEdit/makersNames.js); a rename moves a power that stands' },
  { path: 'townPlaces.powers[].row.faction', why: 'the name its maker gave a power that is away meanwhile, never the name of one that stands' },
  // ALLEGIANCE-CAR1 (2026-11-08): the hidden allegiance's receipt names the criminal power it answers to
  { path: 'simulationTrace[].downstreamEffects[].target', why: 'the generation RECEIPT (domain/people/allegiance.js :: leaveAllegianceReceipts names the criminal power): a recorded statement of what the generator decided while the power still bore its old name, the same ruling as the institution ledger\'s receipt row and causes[].reason below' },
  { path: 'simulationTrace[].causes[].reason', why: 'the generation TRACE, a recorded statement of what the generator decided while the faction still bore its old name; rewriting it would falsify the receipt, the same ruling as previousGovernments. It is also not a live reference: the fingerprint extractors read the trace enums and drop the reason prose' },
  // RUNG1B-F7 (walker over 120 soak records): the governing body's faction is named after
  // the body for two forms ('Merchant oligarchy', 'Democratic assembly'), so the HOUSE of
  // that name carries the same string. These paths hold the INSTITUTION's name, owned by
  // the institution ledger (src/domain/institutionRename.js), which declares the mirror
  // rows; renaming the faction must not silently rename the house.
  { path: 'institutions[].name', why: 'the house record\'s own name, owned by the institution ledger: it equals a faction name only where the power layer names the governing faction after its body' },
  // 2026-11-07 PEOPLE-1 CAST: the card's catalogue FAMILY key (people/representatives.js) is the catalogue's
  // identity of the house's family, spelled as the family's first-tier name; it equals a faction name only
  // where the power layer names the governing faction after its body ('Merchant oligarchy'), as the row above.
  { path: 'npcs[].institution.family', why: 'the catalogue family key of the face\'s house, owned by the catalogue (src/data/institutionalCatalog.js), never a faction handle' },
  // the coherence battery's findings are the generation RECEIPT (design §22.3 item 1: history by path), as
  // simulationTrace[].causes[].reason above: "seat_unfilled: nobody holds the seat of <power>" is what the
  // battery judged at birth, under the name the power bore then.
  { path: 'generationCoherenceReceipt.judgments[].findings[].detail', why: 'the battery\'s finding, a recorded judgment of the birth record; rewriting it would falsify the receipt' },
  { path: 'generationCoherenceReceipt.judgments[].findings[].evidence', why: 'the generation RECEIPT quoting a stored line the battery read at birth, under the name the power bore then; a receipt is history, as the finding\'s detail above' },
  { path: 'generationCoherenceReceipt.checks[].findings[].evidence', why: 'the generation RECEIPT quoting a stored line the battery read at birth, under the name the power bore then; a receipt is history, as the finding\'s detail above' },
  { path: 'availableServices.legal[].institution', why: 'the house providing the service, owned by the institution ledger, for the reason the row above gives' },
  // RUNG1B-F7 unit 5 (the chair's ruling; soak1k-35 on the composed window db8ce5da): the same
  // collision on the crisis cast's levers, which the institution ledger cascades as a HOUSE handle.
  ...CRISIS_CAST_HOMES.map((home) => ({ path: `${home}.levers[].institution`,
    why: 'the house a crisis turns on, owned by the institution ledger, which cascades it; it equals a faction name only where the power layer names the governing faction after its body (\'Democratic assembly\')' })),
  // POINT 124e U2 (the thirteenth chair's ruling 124e-3, A; measured over 600 births, 2,246 renames: 17 of 17 and 2 of 2 a
  // live house's words): the two homes READER 124b's census named are a HOUSE's labels, never the power's. Rewriting either on a
  // power's rename would rename a house by a power's rename, break the Defense card's label-to-house join (`criminalOpMark`),
  // and (under the ledger-leak cure's serve-time rule) withhold the income row on every share whose power was renamed.
  { path: 'economicState.safetyProfile.criminalInstitutions[]', why: 'the criminal HOUSE\'s label: safetyProfile.js title-cases the house\'s native name through CRIMINAL_INST_LABELS (a house\'s name with its tier, title-cased); the institution ledger owns it and moves it on a house\'s rename; the Defense card joins it to its house by name (defenseDisplay.js :: criminalOpMark). A criminal power is born with its house\'s words, which is identity, not a reference' },
  { path: 'economicState.incomeSources[].source', why: 'the criminal income row\'s label (a fixed label naming the kind of house that earns it), derived by a fixed rule from the HOUSES\' labels above (economy/economicState.js), never from a power; a house\'s rename has no product road today (K7), and when that door opens this row is the institution ledger\'s (the ledger-leak ruling LL-7 (5), returned there by 124e-3)' },
  // THE MEMBERSHIP PREDICATE READS A WIDER KEY FAMILY THAN THIS LIST WRITES —
  // see NPC_HANDLE_KEYS_NOT_CASCADED above for the per-key reasons. Only one of
  // the four is an open question (`faction`); the rest hold identities, and an
  // identity never follows a label.
  // Spread across BOTH homes for the same reason NPC_FACTION_FIELDS is: a key
  // declared at one home and forgotten at the other IS the bug this module exists
  // to close, and that holds for a written ruling as much as for a rewrite.
  ...NPC_HOMES.flatMap(home => NPC_HANDLE_KEYS_NOT_CASCADED.map(field => ({
    path: `${home}.${field.key}`,
    why: field.why,
  }))),
]);

/**
 * The enumerated denominator for a PERSON rename. A character's display name is
 * a join key in fewer stored fields than a faction's, but it is stored at BOTH
 * homes (NPC_HOMES) and it keys the relationship edge list, so the same alias
 * split that hid the faction bug hides this one: a cascade that walked only
 * `npcs[]` looked complete on a live settlement and left every member copy
 * holding the dead name on every reloaded save. That member copy is what the
 * dossier renders as a faction member chip (tabs/RelationshipsTab.jsx).
 *
 * KEY SURFACES ONLY. Every entry is an exact-name join. The GENERATED prose that
 * names a character is its own declared list, NPC_SENTENCE_SURFACES (K12, point
 * 124d), and the prose still exempted is ruled out in writing below.
 *
 * @type {ReadonlyArray<{ path: string, kind: 'key' | 'prose', why: string }>}
 */
export const NPC_RENAME_SURFACES = Object.freeze([
  { path: `${NPC_HOMES[0]}.name`, kind: 'key', why: 'the character record\'s own display name at the canonical home' },
  { path: 'relationships[].npc1Name', kind: 'key', why: 'the first end of an NPC relationship edge, joined by display name' },
  { path: 'relationships[].npc2Name', kind: 'key', why: 'the second end of an NPC relationship edge, joined by display name' },
  { path: 'interSettlementRelationships[].npcName', kind: 'key', why: 'this settlement side of a neighbour NPC contact (the partner save holds the same person as partnerName)' },
  // RUNG1B-F7 (crisis3): the crisis cast names people by display name at each of its homes.
  // The NPC row's id is the character's durable id and is left alone, as every id is.
  ...CRISIS_CAST_HOMES.flatMap((home) => [
    { path: `${home}.roles[].name`, kind: /** @type {'key'} */ ('key'), why: 'an NPC-kind cast row prints the person by name beside the role (faction and institution rows are left to their own ledgers)' },
    { path: `${home}.levers[].holderName`, kind: /** @type {'key'} */ ('key'), why: 'the office-holder named beside the house a crisis turns on' },
  ]),
]);

/**
 * THE PERSON's GENERATED SENTENCES (K12, point 124d; OWNER-ANSWERS-2026-11-30.md: the town's rule). The denominator of the
 * person's rename beside its JOINS (NPC_RENAME_SURFACES, every one an exact-name join): the paths whose generated sentences
 * `applyNpcRenameToSettlement` rewrites by `townRename.js :: personNameRewrite` (the town's shielded, fail-closed rule: the
 * full name and the bracketed name's stripped possessive), and the prominent tie's two ends by equality.
 * THE DM's OWN WORDS ARE NEVER REWRITTEN, ON ANY PATH (the town's rule, K2-3 (A), `townRename.js :: renameTownInRecord`): a
 * home the DM EDITED (any path its entity's ledger holds, registered editable or not) keeps its field and its ledger `value`
 * as typed; only the ledger's `originalValue`, the ENGINE's sentence, follows (`rekeyUserEditOriginal`), so a revert prints
 * the generated sentence under the new name. The DM's notes, canon and chronicle are no home here, so nothing reaches them.
 * @type {ReadonlyArray<{ path: string, kind: 'key' | 'prose', why: string }>}
 */
export const NPC_SENTENCE_SURFACES = Object.freeze([
  { path: `${NPC_HOMES[0]}.secret.what`, kind: 'prose', why: 'the secret names the characters it implicates; a registered EDITABLE path: an edited home keeps the DM\'s words, its original follows' },
  { path: `${NPC_HOMES[0]}.secret.stakes`, kind: 'prose', why: 'the stakes sentence names who would pay to bury the secret' },
  { path: `${NPC_HOMES[0]}.goal.short`, kind: 'prose', why: 'the short goal names the people it binds (its durable join stays goal.intent.short.target.id); a registered EDITABLE path' },
  { path: `${NPC_HOMES[0]}.goal.long`, kind: 'prose', why: 'the long goal names the people it binds (its durable join stays goal.intent.long.target.id)' },
  { path: 'relationships[].description', kind: 'prose', why: 'the relationship paragraph names both ends' },
  { path: 'relationships[].tension', kind: 'prose', why: 'the tension line names both ends' },
  { path: 'prominentRelationship.npc1', kind: 'key', why: 'the first end of the prominent tie, by equality' },
  { path: 'prominentRelationship.npc2', kind: 'key', why: 'the second end of the prominent tie, by equality' },
  { path: 'prominentRelationship.full', kind: 'prose', why: 'the quoted relationship description' },
  { path: 'prominentRelationship.tension', kind: 'prose', why: 'the quoted tension line' },
  { path: 'prominentRelationship.phrasing', kind: 'prose', why: 'the overview line drawn from that record; a registered EDITABLE path: an edited home keeps the DM\'s words, its original follows' },
  { path: 'pressureSentence', kind: 'prose', why: 'the pressure line can name a character; a registered EDITABLE path: an edited home keeps the DM\'s words, its original follows' },
]);

/**
 * The ledger of stored fields that DO hold a character's name and are left
 * alone. Every one of them is PROSE.
 *
 *   THE HISTORY OF THIS LEDGER. No rename lane rewrote generated prose about a
 *   person: the faction cascade's prose policy was ratified for organizations
 *   only, and making a character rename rewrite the generated sentences about
 *   that character was NEW CAPABILITY, owner-gated and recorded here rather than
 *   taken silently (fourteen rows). K12 RULED IT: the owner left the question to
 *   the chair by name (02:04 UTC on 2026-11-30), and the chair decided the
 *   TOWN's rule (`docs/chair/2026-11-28/twelfth/OWNER-ANSWERS-2026-11-30.md` on
 *   lane/chair-2026-11-08): a person's rename moves the GENERATED sentences
 *   about that person, with the town's shields and do-nothing rule, and never
 *   the DM's own words. Point 124d moved twelve rows, by this ledger's own door,
 *   to NPC_SENTENCE_SURFACES. The two below stay: the contact sentence, and the
 *   generation receipt, which is history.
 *
 * @type {ReadonlyArray<{ path: string, why: string }>}
 */
export const NPC_NON_CASCADED_SURFACES = Object.freeze([
  { path: 'interSettlementRelationships[].description', why: 'the generated contact sentence names both people and the partner settlement; prose policy for people is owner-gated' },
  // K12 (point 124d; OWNER-ANSWERS-2026-11-30.md, the chair's decision on the owner's grant): twelve paths moved, by this
  // register's own door, to NPC_SENTENCE_SURFACES (the person's generated sentences and the prominent tie). Two stay: the
  // contact sentence (no birth carries it; PLAUSIBLE, READER 124c) and the receipt (history).
  // RUNG1B-F7: the eighth formal judgment (record_coherence_battery, b7a5f778) quotes the stored
  // strings its findings read, people's names among them.
  { path: 'generationCoherenceReceipt.judgments[].findings[].evidence', why: 'the generation RECEIPT quoting what the battery read while the character bore the old name; a receipt is history (the institution ledger classes generationCoherenceReceipt the same way), and the quote is prose about a person, which is owner-gated' },
]);

/**
 * @param {unknown} value
 * @returns {value is StoredRecord}
 */
function isRecord(value) { return !!value && typeof value === 'object' && !Array.isArray(value); }

/**
 * @param {unknown} value
 * @returns {unknown[] | null}
 */
function listOf(value) { return Array.isArray(value) ? value : null; }

/**
 * Every crisis cast the settlement stores, each with the home it was reached through
 * (CRISIS_CAST_HOMES). On a live settlement `stressors` may alias `stress`, and the
 * second walk is then a no-op; on a reloaded save it is the only thing that moves the
 * copy.
 *
 * @param {StoredRecord} settlement
 * @returns {Array<[string, StoredRecord]>}
 */
function castsOf(settlement) {
  return crisisEntriesOf(settlement)
    .filter(([, entry]) => isRecord(entry.cast))
    .map(([home, entry]) => /** @type {[string, StoredRecord]} */ ([`${home}.cast`, entry.cast]));
}

/**
 * Every crisis entry the settlement stores, each with its home (`stress`, `stress[]`,
 * `stressors`, `stressors[]`): the entry object for one crisis, each entry of the array
 * for several.
 *
 * @param {StoredRecord} settlement
 * @returns {Array<[string, StoredRecord]>}
 */
function crisisEntriesOf(settlement) {
  /** @type {Array<[string, StoredRecord]>} */
  const out = [];
  for (const key of CRISIS_CONTAINERS) {
    const container = settlement[key];
    const entries = listOf(container);
    if (entries) {
      for (const entry of entries) if (isRecord(entry)) out.push([`${key}[]`, entry]);
    } else if (isRecord(container)) {
      out.push([key, container]);
    }
  }
  return out;
}

/**
 * THE DM'S CAST EDIT FOLLOWS THE RENAME (RUNG1B-F8). The Crisis tab's edit
 * (`<entry>._userEdits.castRoles`, one line of `role=kind:id` parts) names a faction
 * or a house by its display name, the only identity the record gives either, and
 * the cast reader drops a part whose name the roster no longer answers to. So every
 * `<kind>:<oldName>` part is re-keyed, at every crisis entry of both containers, through
 * the edit layer's own writer (`rekeyUserEdit`: the DM's `editedAt` is kept, both homes
 * of the edit move). Kind-scoped, exactly as the cast rows are (`castRowsOfKind`).
 *
 * NOT A LEDGER ROW. FACTION_RENAME_SURFACES and its institution twin declare the paths a
 * GENERATED record carries a name at, and their walkers read generated records, which
 * never carry a DM edit. The surface is reported in `touched` as
 * `<home>._userEdits.castRoles`, so a receipt never understates what a rename moved.
 *
 * @param {StoredRecord} settlement
 * @param {'faction' | 'institution'} kind
 * @param {string} oldName
 * @param {string} newName
 * @returns {string[]} the homes whose edit moved, as touched-surface paths
 */
export function rekeyCastEditsOfKind(settlement, kind, oldName, newName) {
  /** @type {string[]} */
  const moved = [];
  for (const [home, entry] of crisisEntriesOf(settlement)) {
    const path = `${home}._userEdits.${CAST_EDIT_PATH}`;
    if (rekeyUserEdit(entry, CAST_EDIT_PATH, (value) => rekeyCastLine(value, kind, oldName, newName)) && !moved.includes(path)) moved.push(path);
  }
  return moved;
}

/**
 * The cast rows of one kind. A row's `id` and `name` are join keys for its own kind
 * only: a faction, a house and a person may share a display name ('Democratic
 * assembly' is both a faction and a house), and a rename of one must not move the
 * others' rows.
 *
 * @param {StoredRecord} cast
 * @param {'npc' | 'faction' | 'institution'} kind
 * @returns {StoredRecord[]}
 */
function castRowsOfKind(cast, kind) {
  return (listOf(cast.roles) || []).filter((row) => isRecord(row) && row.kind === kind).map((row) => /** @type {StoredRecord} */ (row));
}

/**
 * Exact-name comparison used by every key rewrite. Trimmed on both sides so a
 * stored value carrying incidental whitespace still joins, but NOT case-folded:
 * two factions may legitimately differ only in case, and folding would rename
 * the wrong one.
 *
 * @param {unknown} value
 * @param {string} oldName
 */
function isSameName(value, oldName) {
  return typeof value === 'string' && value.trim() === oldName;
}

/**
 * Rewrite one string field when it exactly names the renamed faction.
 * Returns whether anything moved, so callers can report an honest `changed`.
 *
 * @param {StoredRecord} target
 * @param {string} key
 * @param {string} oldName
 * @param {string} newName
 */
function rewriteKey(target, key, oldName, newName) {
  if (!isSameName(target?.[key], oldName)) return false;
  target[key] = newName;
  return true;
}

/**
 * Set a field the record ALREADY declares, without minting it when absent.
 * `in` rather than a truthiness test so an empty-string alias is still healed,
 * and because it reads correctly through an Immer draft proxy.
 *
 * @param {StoredRecord} target
 * @param {string} key
 * @param {string} newName
 */
function rewriteOwn(target, key, newName) {
  if (!(key in target) || target[key] === newName) return false;
  target[key] = newName;
  return true;
}

/**
 * Whole-word substitute inside one prose field (`substituteName` below), with the
 * SAME word boundary the ai_data cosmetic rename uses (`lib/wholeWord.js`), so
 * settlement prose and narrative prose never disagree about what a word is.
 *
 * @param {StoredRecord} target
 * @param {string} key
 * @param {string} oldName
 * @param {string} newName
 * @param {{ move: boolean, hold?: string[] }} [tokens]
 * @param {string} [opening] ordinary words the field opens with, no power's name there: they stay (a power's description, `ordinaryOpeningOf`)
 */
function rewriteProse(target, key, oldName, newName, tokens = HOLD_TOKENS, opening = '') {
  const current = target?.[key];
  if (typeof current !== 'string' || !current) return false;
  const next = opening + substituteName(current.slice(opening.length), oldName, newName, tokens);
  if (next === current) return false;
  target[key] = next;
  return true;
}

/**
 * THE NAME AND ITS PROSE FORM FOLLOW TOGETHER (POWERS-16; the chair's ruling (r2): a faction named in a sentence takes
 * its prose form, from one leaf, display/powerSentenceName.js). A sentence written through the leaf holds the power's
 * PROSE FORM, not its label ("The Guard" for "Military/Guard"), so a rename moves both: the label, and, where the leaf
 * gives the old name a form of its own, that form to the new name's ("Stop The Guard from ..." -> "Stop Military Party
 * from ...", the label close's twin where no guard stands). A name the leaf leaves as it is moves once.
 *
 * EACH FORM IS WRITTEN ONCE, IN ONE PASS (point 124e U1; READER 124d's T3, the thirteenth chair's ruling). The forms ran in
 * sequence over one text, each finding the old name inside what the last one wrote: "Elder Council" renamed "Old Elder
 * Council" wrote "the Old Old Elder Council"; "Military/Guard II" renamed back wrote "The Guard/Guard". They are now ONE
 * regular expression over the text as it stood, so nothing written is read again: at each place the form found first is
 * rewritten, in the order the passes ran (the article inside a sentence, the article at its head, the whole stored name,
 * the said form), save that the whole name goes before the head's article where it is the longer of two that start at one
 * place ("The Military/Guard" is not "The Military" + "/Guard"). No placeholder is needed, as nothing is masked (the town's
 * and the person's rules keep theirs, `townRename.js`). Where the old and the new name share their body ("Elder Council"
 * renamed "The Elder Council") the two article forms are written as they stand, never "the The Elder Council", so the
 * rename back finds what it wrote. A text that IS the old name (a name field, a label) takes the new name whole, as typed,
 * on every rename (ruling 124e-6). The forms are the one matcher's (`powerNameMatch.js :: substitutePowerName`), which the door asks too.
 * @param {string} text @param {string} oldName @param {string} newName @returns {string}
 */
function substituteName(text, oldName, newName, tokens = HOLD_TOKENS) {
  if (tokens.hold?.length) return withNamesAside(text, tokens.hold, (said) => substituteName(said, oldName, newName, { move: tokens.move }));
  if (!text.includes('\u27E6')) return substitutePowerName(text, oldName, newName);
  // THE NARRATIVE SERVER's ID TOKENS (the fourteenth chair's ruling 124e-8 (3)): held out of the prose rule; the power's own
  // (its id is `factionIdFromName(old)`, a key derived from the name) moves to the new name's id and the new name, as ONE
  // keyed move, unless another power of the town derives either id (`tokens.move` false: never pointed at another power)
  const idOld = factionIdFromName(oldName);
  return text.split(AI_TOKEN).map((part, k) => {
    if (k % 2 === 0) return substitutePowerName(part, oldName, newName);
    const token = /** @type {RegExpMatchArray} */ (part.match(/^\u27E6(entity|pronoun):([^|\u27E7]+)\|([^\u27E7]+)\u27E7$/u));
    // a POWER's name token that does not move keeps its id (never pointed at another power) and its shown name follows by the
    // prose rule, so where it resolves to no power a page prints the name the power now bears (ruling 124e-9 (2b))
    if (token[1] === 'entity' && token[2].startsWith('faction.') && (!tokens.move || token[2] !== idOld)) {
      return `\u27E6entity:${token[2]}|${substitutePowerName(token[3], oldName, newName)}\u27E7`;
    }
    if (!tokens.move || token[2] !== idOld) return part;
    // 124e-19 (3): a token whose shown words are NOT the power's own form, case kept, is not the power's to move: the server's
    // wrapper matches names case-insensitively, so a house's words ("Merchant guilds (3-8)") can hold the power's id; it keeps
    // its id and its words, and prints what the line prints
    if (token[1] === 'entity' && !powerNameHits(token[3], oldName)) return part;
    // the shown text: the new name where it showed the old; a form of it inside a sentence ("the Martial Alliance") by the prose
    // rule, so the rename back finds what it wrote; a pronoun keeps its word
    const shown = token[1] === 'pronoun' ? token[3] : token[3] === oldName ? newName : substitutePowerName(token[3], oldName, newName);
    return `\u27E6${token[1]}:${factionIdFromName(newName)}|${shown}\u27E7`;
  }).join('');
}

/**
 * THE AI COPY IS A SECOND TARGET OF THIS CASCADE (point 124e; the thirteenth chair's rulings 124e-2 and 124e-7, READER 124e's
 * F1, F2, F3). The copy is the record's deep clone with its prose refined in place (measured: every keyed home equal), so its
 * pass keeps no rule of its own; `aiSlice.js :: applyCosmeticRename` (`kind: 'power'`) hands it to its one call site,
 * `lib/narrativeMutations.js :: applyPowerRenameToAiData`.
 *   (a) The renamed power's own copy takes the record's cascade, on the copy's own keys, with the record's options
 *       (`applyFactionRenameToSettlement`); then the copy's OWN prose (a leaf that is not the record's: it differs from the
 *       record's leaf at the same place, or the record has none, as the thesis, the notes, the daily life) takes the record's
 *       prose rule (`substituteName`). A leaf equal to the record's IS the record's and stays as the record leaves it (a house
 *       that bears the power's name, a receipt, "Military supply"), and a home of either ledger is the cascade's alone. A list
 *       entry with an `id` is matched to the record's by it. The narrative server's id tokens (`⟦entity:<id>|…⟧`) take the
 *       record's own token rule (`substituteName`, ruling 124e-8 (3)): held out of the prose rule, the power's own moving to
 *       the new name's id, never where another power derives either id.
 *   (b) A NEIGHBOUR's copy (`opts.host`, the renamed power's own settlement) takes what the neighbour's record takes, its
 *       links' keyed fields (`applyFactionRenameToPartner`), and nothing else: no text of another settlement moves by a name.
 * @param {unknown} record the save's record, the copy's twin
 * @param {string} oldName @param {string} newName
 * @param {{ host?: string, storeKind?: boolean }} [opts] `storeKind`: the record's own lane wrote the kind (the store's)
 * @returns {(aiSettlement: unknown, aiDailyLife: unknown) => { aiSettlement: unknown, aiDailyLife: unknown, changed: boolean }}
 */
export function powerRenameOfAiCopy(record, oldName, newName, opts = {}) {
  return (aiSettlement, aiDailyLife) => {
    if (typeof opts.host === 'string') {
      const partner = applyFactionRenameToPartner(aiSettlement, opts.host, oldName, newName);
      return { aiSettlement: partner.settlement, aiDailyLife, changed: partner.changed };
    }
    const copy = isRecord(aiSettlement) ? /** @type {StoredRecord} */ (deepClone(aiSettlement)) : null;
    let changed = copy ? applyFactionRenameToSettlement(copy, oldName, newName, { storeKind: !!opts.storeKind }).changed : false;
    const tokens = tokenMoveOf(isRecord(aiSettlement) && isRecord(aiSettlement.powerStructure) ? aiSettlement.powerStructure : null, oldName, newName);
    /** the copy's own prose: the record's rule, its tokens moved as the record's are @param {string} text */
    const prose = (text) => substituteName(text, oldName, newName, tokens);
    /** @param {unknown} v @param {unknown} twin the record's value at the same place @param {string} path @returns {unknown} */
    const own = (v, twin, path) => {
      if (typeof v === 'string') {
        if (v === twin || COPY_HOMES.has(path)) return v;
        const next = prose(v);
        if (next !== v) changed = true;
        return next;
      }
      if (Array.isArray(v)) {
        const twins = Array.isArray(twin) ? twin : [];
        for (let i = 0; i < v.length; i += 1) {
          const id = isRecord(v[i]) ? v[i].id : undefined;
          const match = typeof id === 'string' && id ? twins.find((t) => isRecord(t) && t.id === id) : twins[i];
          v[i] = own(v[i], match, `${path}[]`);
        }
        return v;
      }
      if (isRecord(v)) {
        const t = isRecord(twin) ? twin : {};
        for (const [k, x] of Object.entries(v)) v[k] = own(x, t[k], path ? `${path}.${k}` : k);
      }
      return v;
    };
    if (copy) own(copy, record, '');
    const daily = aiDailyLife == null ? aiDailyLife : own(deepClone(aiDailyLife), undefined, '\u0000');
    return changed ? { aiSettlement: copy ?? aiSettlement, aiDailyLife: daily, changed } : { aiSettlement, aiDailyLife, changed };
  };
}

/** a token is held out of the prose rule and never moved @type {{ move: boolean, hold?: string[] }} */
const HOLD_TOKENS = Object.freeze({ move: false });
/**
 * 124e-8 (3) (iii): a power's own tokens move only where no OTHER power of the town derives the old name's id or the new
 * name's (by its name; a DM-added row's stored alias id is not read here, the ids point's): never a move that points a token at
 * another power.
 * @param {StoredRecord | null} power the `powerStructure` before the rename @param {string} oldName @param {string} newName
 * @returns {{ move: boolean, hold?: string[] }}
 */
function tokenMoveOf(power, oldName, newName) {
  const hold = [...new Set([...governmentNamesHeld(power, oldName), ...namesHolding((listOf(power?.factions) || []).filter(isRecord).map((r) => factionLabel(r)), oldName)])].sort((a, b) => b.length - a.length);
  return { ...tokensMove(power, oldName, newName), ...(hold.length ? { hold } : {}) };
}

/** @param {StoredRecord | null} power @param {string} oldName @param {string} newName @returns {{ move: boolean }} */
function tokensMove(power, oldName, newName) {
  const idOld = factionIdFromName(oldName);
  const idNew = factionIdFromName(newName);
  if (!idOld || !idNew) return HOLD_TOKENS;
  const others = (listOf(power?.factions) || []).filter((r) => isRecord(r) && factionLabel(r) !== oldName)
    .map((r) => factionIdFromName(factionLabel(/** @type {StoredRecord} */ (r))));
  return others.includes(idOld) || others.includes(idNew) ? HOLD_TOKENS : { move: true };
}
/** the narrative server's id tokens (`generate-narrative/entityRefWrapper.ts`), split out whole (a capture keeps them) */
const AI_TOKEN = /(\u27E6(?:entity|pronoun):[^|\u27E7]+\|[^\u27E7]+\u27E7)/u;
/** every home of the cascade and of its ledger: the copy's leaf there is the cascade's alone (124e-7 (a)) */
const COPY_HOMES = new Set([...FACTION_RENAME_SURFACES, ...SEAT_RENAME_SURFACES, ...NON_CASCADED_SURFACES].map((surface) => surface.path));

/**
 * THE TENSION FOLLOWS ONLY ON A RELATIONSHIP WHOSE OWN KEYS HOLD THE POWER (point 124e, the thirteenth chair's ruling 124e-7
 * (c); READER 124e's F7). A tie's tension is written from its two ends by name (`data/npcData.js`), and a power enters it only
 * through an end's TITLE, the edge's own `npc1Role` / `npc2Role` ("… among the head of Council of Syndics's assets"). So the
 * line moves only where the cascade moved one of those titles, and only inside the title as the line prints it (as written,
 * or capitalised at a sentence's head), never by the power's name: a power renamed to a person's name and back no longer
 * rewrites that person in the tension. One pass over the line as it stood, the longer title first.
 * @param {StoredRecord} relationship @param {unknown[]} before the end titles before the cascade @param {unknown[]} after
 */
function followTitles(relationship, before, after) {
  const text = relationship.tension;
  if (typeof text !== 'string' || !text) return false;
  /** @type {Map<string, string>} */ const moves = new Map();
  const cap = (/** @type {string} */ s) => s.charAt(0).toUpperCase() + s.slice(1);
  before.forEach((was, k) => {
    const now = after[k];
    if (typeof was !== 'string' || typeof now !== 'string' || !was || was === now) return;
    moves.set(was, now);
    if (!moves.has(cap(was))) moves.set(cap(was), cap(now));
  });
  if (!moves.size) return false;
  const forms = [...moves.keys()].sort((a, b) => b.length - a.length).map((s) => `${WORD_STARTS}${escapeForRegex(s)}${WORD_ENDS}`);
  const next = text.replace(new RegExp(forms.join('|'), 'gu'), (m) => /** @type {string} */ (moves.get(m)));
  if (next === text) return false;
  relationship.tension = next;
  return true;
}

/**
 * Rewrite every entry of a string ARRAY that exactly names the renamed faction.
 * Used for the name-keyed link lists. An entry holding a real slug id
 * (`faction.<slug>`) can never equal a display name, so a MIXED list heals only
 * its name-keyed half, which is precisely the half that dangles after a rename.
 *
 * @param {StoredRecord} target
 * @param {string} key
 * @param {string} oldName
 * @param {string} newName
 */
function rewriteNameList(target, key, oldName, newName) {
  const list = listOf(target?.[key]);
  if (!list) return false;
  let moved = false;
  for (let i = 0; i < list.length; i += 1) {
    if (!isSameName(list[i], oldName)) continue;
    list[i] = newName;
    moved = true;
  }
  return moved;
}

/**
 * Whole-word substitute inside every entry of a string ARRAY, using the same
 * substitution single-field prose gets. Entries here are roster names written
 * by a template substitution, so most are the bare name, but the substitution
 * can also land inside a longer party phrase; whole-word handles both and
 * cannot mangle a merely similar word.
 *
 * @param {StoredRecord} target
 * @param {string} key
 * @param {string} oldName
 * @param {string} newName
 */
function rewriteProseList(target, key, oldName, newName, tokens = HOLD_TOKENS) {
  const list = listOf(target?.[key]);
  if (!list) return false;
  let moved = false;
  for (let i = 0; i < list.length; i += 1) {
    const current = list[i];
    if (typeof current !== 'string' || !current) continue;
    const next = substituteName(current, oldName, newName, tokens);
    if (next === current) continue;
    list[i] = next;
    moved = true;
  }
  return moved;
}

/**
 * Rewrite every faction-name-bearing field on ONE NPC record. Both homes run
 * this same function over the same declared field list, so the roster copy and
 * the grouping copy of one character can never disagree about their faction.
 *
 * @param {unknown} npc
 * @param {string} home  which of NPC_HOMES this record was reached through
 * @param {string} oldName
 * @param {string} newName
 * @param {(surface: string, moved: boolean) => void} mark
 */
function renameNpcRecord(npc, home, oldName, newName, mark, tokens = HOLD_TOKENS) {
  if (!isRecord(npc)) return;
  for (const field of NPC_FACTION_FIELDS) {
    // A nested field's parent record must ALREADY exist; this module never
    // mints one, exactly as it never mints a missing name spelling.
    if (field.each) {
      // a list of records: the key is rewritten on every entry that carries the old name
      const entries = /** @type {unknown[] | null} */ (Array.isArray(npc[field.parent]) ? npc[field.parent] : null);
      if (!entries) continue;
      let movedAny = false;
      for (const entry of entries) if (isRecord(entry) && rewriteKey(entry, field.key, oldName, newName)) movedAny = true;
      mark(npcFieldPath(home, field), movedAny);
      continue;
    }
    // a dotted parent ('goal.intent.short.target') walks existing records only, as a single one does
    const owner = field.parent ? field.parent.split('.').reduce((/** @type {unknown} */ o, k) => (isRecord(o) ? o[k] : undefined), npc) : npc;
    if (!isRecord(owner)) continue;
    if (field.when && owner[field.when.key] !== field.when.equals) continue;
    const moved = field.list
      ? rewriteNameList(owner, field.key, oldName, newName)
      : field.kind === 'key'
        ? rewriteKey(owner, field.key, oldName, newName)
        : rewriteProse(owner, field.key, oldName, newName, tokens);
    mark(npcFieldPath(home, field), moved);
  }
}

/**
 * The canonical faction display name, through the ONE accessor
 * (FACTION-ACCESS LAW). The cast is the bridge from a loose stored record to
 * the accessor's declared shape: a NAMED cast, never `any`, written once so no
 * reader here is tempted to hand-roll the `.faction || .name` chain.
 *
 * @param {StoredRecord} record
 * @returns {string}
 */
function factionLabel(record) {
  return nameOf(/** @type {RulingFaction} */ (/** @type {unknown} */ (record)));
}

/**
 * Locate the faction record a rename addresses, using the STORE lane's
 * resolution: the canonical `powerStructure.factions` list — the ONLY faction roster
 * of a v2 record (PEOPLE-5B, M-7: the grouping fallback is deleted).
 *
 * @param {unknown} settlement
 * @param {number} factionIndex
 * @returns {{ list: unknown[], record: StoredRecord, currentName: string } | null}
 */
export function resolveFactionForRename(settlement, factionIndex) {
  if (!isRecord(settlement)) return null;
  const power = isRecord(settlement.powerStructure) ? settlement.powerStructure : null;
  const list = listOf(power?.factions);
  if (!list || !list.length) return null;
  const record = list[factionIndex];
  if (!isRecord(record)) return null;
  const currentName = factionLabel(record);
  if (!currentName) return null;
  return { list, record, currentName };
}

/**
 * Rename every supported settlement-reference field on ONE inter-settlement
 * relationship. Moved here from src/components/settlements/helpers.js so the
 * store lane and the library lane share one implementation; helpers.js
 * re-exports it for its existing importers.
 *
 * @param {StoredRecord} relationship
 * @param {string} oldName
 * @param {string} newName
 * @returns {StoredRecord}
 */
export function renameInterSettlementReference(relationship, oldName, newName) {
  /** @param {unknown} value */
  const rename = (value) => (value === oldName ? newName : value);
  return {
    ...relationship,
    partnerName: rename(relationship.partnerName),
    partnerFactionName: rename(relationship.partnerFactionName),
    npcName: rename(relationship.npcName),
    factionName: rename(relationship.factionName),
  };
}

/**
 * Rewrite ONLY the two faction-name fields on one relationship.
 *
 * Deliberately narrower than renameInterSettlementReference, which also rewrites
 * `partnerName` and `npcName`. Those are a SETTLEMENT name and a PERSON name: a
 * faction that happens to share a name with a neighbouring town or one of its
 * characters must not drag them along. The broad helper stays for the NPC and
 * settlement rename lanes that legitimately want it.
 *
 * @param {StoredRecord} relationship
 * @param {string} oldName
 * @param {string} newName
 * @returns {{ relationship: StoredRecord, changed: boolean }}
 */
function renameFactionFieldsOnLink(relationship, oldName, newName) {
  const factionMoved = isSameName(relationship.factionName, oldName);
  const partnerMoved = isSameName(relationship.partnerFactionName, oldName);
  if (!factionMoved && !partnerMoved) return { relationship, changed: false };
  return {
    relationship: {
      ...relationship,
      ...(factionMoved ? { factionName: newName } : {}),
      ...(partnerMoved ? { partnerFactionName: newName } : {}),
    },
    changed: true,
  };
}

/**
 * POINT 124b K3: the kind a roster record's OLD name reads as, each verdict from its own home: the ruler kind and the ruling
 * body off `label` (the government label for the governing power, which the ruler-kind home reads; else the name), the
 * families off the name, the crisis face's rows off the name, and the archetype only where the category does not decide it.
 * @param {Record<string, unknown>} record @param {unknown} label @param {string} oldName @param {boolean} governing
 * @returns {import('./facts/powerKind.js').PowerKind}
 */
function kindOfRecordBefore(record, label, oldName, governing) {
  return kindFromName(oldName, {
    governing, // K3-2 (7): ruler, body and office on the governing power alone
    label,
    body: typeof label === 'string' && label.trim() !== '' ? ruledByBodyOfLabel(label) : null,
    face: [...faceRowsOfName(oldName)],
    archetype: categoryArchetypeOf(record) ? null : factionArchetype(record),
    office: officeKeysOfForm(oldName), // K3-3: the office keys the old name held (officesOf reads them first)
    // R2 (20:17 and 20:35 UTC): the seat's form, as verdicts, by the one writer (the old form and its government label)
    form: formVerdicts(oldName, typeof label === 'string' && label.trim() !== '' ? label : oldName),
    sovereign: SOVEREIGN_WORDS.test(oldName), // R2 (20:17 UTC): the sovereign's words in the old name, per power
    // K3-2 (5)(6): the guild verdicts, by the ONE writer (READER 124b's stopper (1), the chair's ruling of 04:50 UTC on 2026-11-30)
    dmGuild: GUILD_NAMED.test(bornNameOf(oldName)) || ((/** @type {string | null} */ (hallOld) => hallOld !== null && GUILD_NAMED.test(hallOld))(boughtHallOldNameOfCriminalRow(record))),
    dmThievesGuild: THIEVES_GUILD_NAMED.test(oldName),
  });
}

/**
 * A POWER'S EARLIER NAMES (SERVER-VEIL 18; the chair's E-60 point 5 and E-69 point 2 (f)): the row's `formerNames` after a
 * rename from `oldName` to `newName`: the names it carried before, each read as a name is (the one rule,
 * factionDisplayNameOf), each once, in the order carried, the old name last; never the name it carries now, so a rename
 * back to an earlier name takes that name out. Bookkeeping of the veil's (217 (13)): no page prints it, no road serves it.
 * Written only by the maker's two renames, the store's and the library's (`opts.keepFormer`); never by the birth's own
 * rename at close, a neighbour's links or the narrated copy.
 * @param {Record<string, unknown>} record @param {string} oldName @param {string} newName
 */
function keepFormerName(record, oldName, newName) {
  const read = (/** @type {unknown} */ n) => factionDisplayNameOf({ faction: n });
  const now = read(newName);
  /** @type {string[]} */
  const kept = [];
  for (const n of [...(Array.isArray(record.formerNames) ? record.formerNames : []), oldName]) {
    const name = read(n);
    if (name && name !== now && !kept.includes(name)) kept.push(name);
  }
  if (kept.length) record.formerNames = kept;
  else delete record.formerNames;
}

/**
 * Apply a faction rename across every in-settlement surface in
 * FACTION_RENAME_SURFACES.
 *
 * MUTATES `settlement` IN PLACE. That is deliberate: both call sites already
 * hold a draft they own — the store lane inside an Immer producer, the library
 * lane on a structural clone it just made — and a pure copy here would either
 * fight Immer's proxy or force a second deep clone on every rename. The
 * function never reaches outside the object it is handed.
 *
 * THE STORED KIND (POINT 124b K3, the chair's ruling K3-2, A1 and A2): with `opts.storeKind`, each renamed record that
 * holds no kind is given the kind its OLD name read as (`facts/powerKind.js`), written before any of its words move, never a
 * name. Only the DM's action passes it (`store/settlementRenameHelpers.js :: renameFactionImpl`); the birth's own rename at
 * close (`generators/power/factionLabelClose.js`) does not, so births carry no kind.
 *
 * @param {unknown} settlement  the settlement draft to rewrite
 * @param {string} oldName  the faction's current display name
 * @param {string} newName  the new display name (already trimmed by the caller)
 * @param {{ storeKind?: boolean, keepFormer?: boolean }} [opts] `keepFormer`: the maker's rename keeps the old name in the
 *   row's `formerNames` (`keepFormerName`), not a surface of `touched`
 * @returns {{ changed: boolean, touched: string[] }} `touched` names the
 *   surfaces that actually moved, for receipts and for the cascade pin.
 */
export function applyFactionRenameToSettlement(settlement, oldName, newName, opts = {}) {
  /** @type {string[]} */
  const touched = [];
  if (!isRecord(settlement) || !oldName || !newName || oldName === newName) {
    return { changed: false, touched };
  }
  const mark = (/** @type {string} */ surface, /** @type {boolean} */ moved) => {
    if (moved && !touched.includes(surface)) touched.push(surface);
  }; const putTitlesBack = titlesHeld(settlement, oldName); // a government's name may be its ruler's title too: a person's stays

  const power = isRecord(settlement.powerStructure) ? settlement.powerStructure : null;
  // 124e-8 (3): whether the power's own entity tokens may move (no other power derives the old or the new name's id)
  const tokens = tokenMoveOf(power, oldName, newName);

  // 1-2. The canonical roster record itself. Every entry whose current name
  // matches is renamed, not just the addressed index: a duplicate-named record
  // is a data defect, and leaving one behind would silently split the join.
  const governing = opts.storeKind ? governingFactionOf(/** @type {Parameters<typeof governingFactionOf>[0]} */ (settlement)) : null;
  // THE TRANSFER's WORDINGS (POINT 124b; the chair's ruling of 22:39 UTC on 2026-11-29): the DM's rename re-writes the seat's form
  // inside the transfer's own sentences ({form} slot only), old and new each by the slot's one formatter (seatTable.js ::
  // formSlotOf): the old name as it was written (a table form, or an owner's name once renamed), the new as an owner's name
  const renamedRow = (listOf(power?.factions) || []).find((r) => isRecord(r) && factionLabel(r) === oldName);
  const formMove = opts.storeKind ? [formSlotOf(oldName, isRecord(renamedRow) && 'kind' in renamedRow), formSlotOf(newName, true)] : null;
  /** @param {Record<string, unknown>} holder @param {string} key @returns {boolean} */
  const moveForm = (holder, key) => {
    if (!formMove) return false;
    const next = rewriteTransferForm(holder[key], formMove[0], formMove[1]);
    if (next === holder[key]) return false;
    holder[key] = next;
    return true;
  };
  for (const record of listOf(power?.factions) || []) {
    if (!isRecord(record)) continue;
    // K3: the kind as the old name reads it, taken before the blurb below moves (the archetype's name fallback reads it)
    const kind = opts.storeKind && factionLabel(record) === oldName && !('kind' in record)
      // a record that names its seat keeps the government's verdicts there: the row's old name is the power's alone (GOVERNMENT ONE 8)
      ? kindOfRecordBefore(record, record === governing && !isRecord(power?.seat) ? power?.government : oldName, oldName, record === governing && !isRecord(power?.seat))
      : null;
    // THE BLURB IS REWRITTEN ON EVERY RECORD, not only the renamed one. A
    // rival's description routinely names the faction it is rival TO, and
    // scoping the prose to the matching record left every one of those stale on
    // the page. Whole-word substitution is name-scoped, so a record that never
    // mentions the old name is untouched. This runs BEFORE the label check
    // because the check reads the name the two lines below are about to change.
    mark(`${ROSTER}.desc`, rewriteProse(record, 'desc', oldName, newName, tokens, ordinaryOpeningOf(record.desc)));
    // A doubled-niche rival's tie to the faction it contests, on the RIVAL's record.
    mark(`${ROSTER}.contestsNiche`, rewriteKey(record, 'contestsNiche', oldName, newName));
    if (factionLabel(record) !== oldName) continue;
    // DUAL-WRITE, SHAPE-PRESERVING. Both spellings the record ALREADY carries
    // are set, so a divergent legacy record (`.faction` renamed long ago,
    // `.name` left stale) heals to the canonical name instead of keeping a
    // second answer alive. Neither spelling is MINTED: generator output carries
    // `.faction` only, and adding a redundant `.name` key to every renamed
    // faction would be a persistence-shape change for no reader's benefit.
    mark(`${ROSTER}.faction`, rewriteOwn(record, 'faction', newName));
    mark(`${ROSTER}.name`, rewriteOwn(record, 'name', newName));
    if (kind) record.kind = kind;
    // FORMER (SERVER-VEIL 18; the chair's E-60 point 5): the maker's rename keeps the name the power carried before, in its
    // own write (`opts.keepFormer`); the served veil hides each with the power and serves the field on no road
    if (opts.keepFormer) keepFormerName(record, oldName, newName);
  }

  // 3-4. The governing seat and the government TYPE. governingName must always
  // name the entry carrying isGoverning; `government` equals it at generation
  // and transferRulingPower keeps the two in step, so both follow the rename
  // only when they currently spell the old name.
  if (power) {
    mark('powerStructure.governingName', rewriteKey(power, 'governingName', oldName, newName));
    for (const path of renameSeatKeys(power, oldName, newName)) mark(path, true); // the government apart from the power (GOVERNMENT ONE 8)
    mark('powerStructure.recentConflict', moveForm(power, 'recentConflict'));
    mark('powerStructure.recentConflict', rewriteProse(power, 'recentConflict', oldName, newName, tokens));
  }

  // 5. Pairwise faction relationships: the `pair` tuple is the join key, the
  // narrative and DM note are prose that names both sides.
  for (const relationship of listOf(power?.factionRelationships) || []) {
    if (!isRecord(relationship)) continue;
    const pair = listOf(relationship.pair);
    if (pair) {
      let pairMoved = false;
      for (let i = 0; i < pair.length; i += 1) {
        if (!isSameName(pair[i], oldName)) continue;
        pair[i] = newName;
        pairMoved = true;
      }
      mark(`${PAIRWISE}.pair[]`, pairMoved);
    }
    mark(`${PAIRWISE}.narrative`, moveForm(relationship, 'narrative'));
    mark(`${PAIRWISE}.narrative`, rewriteProse(relationship, 'narrative', oldName, newName, tokens));
    mark(`${PAIRWISE}.dmNote`, rewriteProse(relationship, 'dmNote', oldName, newName, tokens));
  }

  // 6. Every pipeline NPC's faction links are display NAMES. Miss these and the
  // roster silently regroups under "Unaffiliated".
  for (const npc of listOf(settlement.npcs) || []) {
    renameNpcRecord(npc, NPC_HOMES[0], oldName, newName, mark, tokens);
  }

  // 6b. The in-settlement relationship edges carry each end's TITLE, and a title
  // spells the faction ("Thieves' Guild Master"). The NAME halves of the same edge
  // belong to the NPC cascade; the roles and (124e U2) the tension line hold a faction token.
  for (const relationship of listOf(settlement.relationships) || []) {
    if (!isRecord(relationship)) continue;
    const titles = [relationship.npc1Role, relationship.npc2Role];
    mark('relationships[].npc1Role', rewriteProse(relationship, 'npc1Role', oldName, newName, tokens));
    mark('relationships[].npc2Role', rewriteProse(relationship, 'npc2Role', oldName, newName, tokens));
    // 124e U2, keyed by 124e-7 (c): the tension follows only the edge's own end titles the two lines above moved
    mark('relationships[].tension', followTitles(relationship, titles, [relationship.npc1Role, relationship.npc2Role]));
  }

  // 7. Institutions raised BY this faction carry its exact name.
  for (const institution of listOf(settlement.institutions) || []) {
    if (!isRecord(institution)) continue;
    mark('institutions[].factionSource', rewriteKey(institution, 'factionSource', oldName, newName));
  }
  // 7b. The defence profile's copies of those records carry the same marker.
  const defense = isRecord(settlement.defenseProfile) && isRecord(settlement.defenseProfile.institutions)
    ? settlement.defenseProfile.institutions : null;
  for (const category of DEFENSE_CATEGORIES) {
    for (const institution of listOf(defense?.[category]) || []) {
      if (!isRecord(institution)) continue;
      mark(`defenseProfile.institutions.${category}[].factionSource`, rewriteKey(institution, 'factionSource', oldName, newName));
    }
  }

  // 7c. The points the unity of its people moved each power by (people/unity.js), and who held a seat or a government before a change
  // (townEdit/seatKept.js), keyed by the power.
  const kept = isRecord(settlement.townPlaces) ? settlement.townPlaces : {};
  for (const key of ['unity', 'seats', 'governments']) for (const row of listOf(kept[key]) || []) if (isRecord(row)) mark(`townPlaces.${key}[].power`, rewriteKey(row, 'power', oldName, newName));
  // what their maker wrote on a power that is away meanwhile names the others as they are called now
  for (const away of listOf(kept.powers) || []) if (isRecord(away) && isRecord(away.row)) mark('townPlaces.powers[].row.desc', rewriteProse(away.row, 'desc', oldName, newName, tokens, ordinaryOpeningOf(away.row.desc)));

  // 10-11. This save's own neighbour links.
  const links = listOf(settlement.interSettlementRelationships);
  if (links) {
    for (let i = 0; i < links.length; i += 1) {
      const before = links[i];
      if (!isRecord(before)) continue;
      const { relationship: after, changed } = renameFactionFieldsOnLink(before, oldName, newName);
      if (!changed) continue;
      links[i] = after;
      mark('interSettlementRelationships[].factionName', after.factionName !== before.factionName);
      mark('interSettlementRelationships[].partnerFactionName', after.partnerFactionName !== before.partnerFactionName);
    }
  }

  // 12. The tension PARTY roster. This is the ONLY path under `history` this
  // module touches (see CASCADE_BUCKETS): the timeline, the founding record and
  // the historical character are recorded history and are left exactly alone.
  const history = isRecord(settlement.history) ? settlement.history : null;
  for (const tension of listOf(history?.currentTensions) || []) {
    if (!isRecord(tension)) continue;
    mark(
      'history.currentTensions[].factions[]',
      rewriteProseList(tension, 'factions', oldName, newName, tokens),
    );
  }

  // 13. The generated pressure line, which names the governing faction.
  mark('pressureSentence', rewriteProse(settlement, 'pressureSentence', oldName, newName, tokens));
  // 13b. The coherence notes, which name the faction each is about.
  for (const note of listOf(settlement.coherenceNotes) || []) {
    if (!isRecord(note)) continue;
    mark('coherenceNotes[].note', rewriteProse(note, 'note', oldName, newName, tokens));
  }

  // 14. The conflicts, at both homes (GS-2): the parties are exact power-faction names, the
  // sentence and the hooks name them in prose. On a live settlement the two homes are separate
  // arrays of separate records once saved, so each is walked.
  /** @type {Array<[string, unknown[] | null]>} */
  const conflictHomes = [
    [CONFLICT_HOMES[0], listOf(settlement.conflicts)],
    [CONFLICT_HOMES[1], listOf(power?.conflicts)],
  ];
  for (const [home, conflicts] of conflictHomes) {
    for (const conflict of conflicts || []) {
      if (!isRecord(conflict)) continue;
      const parties = listOf(conflict.parties);
      if (parties) {
        let moved = false;
        for (let i = 0; i < parties.length; i += 1) {
          if (!isSameName(parties[i], oldName)) continue;
          parties[i] = newName;
          moved = true;
        }
        mark(`${home}.parties[]`, moved);
      }
      mark(`${home}.desc`, rewriteProse(conflict, 'desc', oldName, newName, tokens));
      mark(`${home}.plotHooks[]`, rewriteProseList(conflict, 'plotHooks', oldName, newName, tokens));
    }
  }

  // 15. The crisis cast (RUNG1B-F7), at every home: each stake's faction key, and the
  // faction-kind rows' id and name (a faction's cast id IS its display name).
  for (const [home, cast] of castsOf(settlement)) {
    for (const stake of listOf(cast.stakes) || []) {
      if (!isRecord(stake)) continue;
      mark(`${home}.stakes[].factionId`, rewriteKey(stake, 'factionId', oldName, newName));
    }
    for (const row of castRowsOfKind(cast, 'faction')) {
      mark(`${home}.roles[].id`, rewriteKey(row, 'id', oldName, newName));
      mark(`${home}.roles[].name`, rewriteKey(row, 'name', oldName, newName));
    }
  }

  // 16. The DM's cast edit (RUNG1B-F8): its faction parts follow the faction.
  for (const path of rekeyCastEditsOfKind(settlement, 'faction', oldName, newName)) mark(path, true);

  // 17. The DM's backing edit (RUNG1B-F8): a house the DM put behind this power still
  // stands behind it. Read through the settlement-level walk of the edit records (the one
  // read of `_userEdits` the observed-shape register banks), written through the edit
  // layer's re-key. A DM edit, not a generated path, so not a ledger row (step 16 says why).
  for (const edit of walkUserEdits(/** @type {import('./userEdits.js').EditableEntity} */ (settlement))) {
    if (edit.kind !== 'institution' || edit.path !== BACKS_PATH) continue;
    mark(`institutions[]._userEdits.${BACKS_PATH}`, rekeyUserEdit(edit.entity, BACKS_PATH, (value) => rekeyBacksLine(value, oldName, newName)));
  }

  putTitlesBack(); return { changed: touched.length > 0, touched };
}

/**
 * The IMMUTABLE form of the cascade, for callers that hold a saved row rather
 * than a draft (the gallery lane maps over React state).
 *
 * Returns only the top-level settlement buckets the cascade actually touched,
 * ready to spread over the existing settlement. Nothing outside CASCADE_BUCKETS
 * is cloned, so renaming a faction never copies the map, the chronicle, or the
 * economy tables.
 *
 * @param {unknown} settlement
 * @param {string} oldName
 * @param {string} newName
 * @returns {{ changed: boolean, touched: string[], changes: StoredRecord }}
 */
export function factionRenameChanges(settlement, oldName, newName) {
  if (!isRecord(settlement)) return { changed: false, touched: [], changes: {} };
  /** @type {StoredRecord} */
  const draft = {};
  for (const bucket of CASCADE_BUCKETS) {
    if (settlement[bucket] === undefined) continue;
    draft[bucket] = deepClone(settlement[bucket]);
  }
  // FORMER (SERVER-VEIL 18): the library's rename is the maker's, so it keeps the earlier name (`keepFormerName`)
  const { changed, touched } = applyFactionRenameToSettlement(draft, oldName, newName, { keepFormer: true });
  if (!changed) return { changed: false, touched: [], changes: {} };
  return { changed: true, touched, changes: draft };
}

/**
 * Cascade a faction rename into ONE neighbour save. A partner settlement never
 * holds the renamed faction's roster; it holds name-keyed links back to the
 * host settlement, and those links are what dangle after a rename.
 *
 * Returns a NEW settlement object (or the original reference when nothing
 * moved), because the library lane maps over immutable save rows here rather
 * than mutating a draft.
 *
 * @param {unknown} partnerSettlement  the neighbour save's settlement
 * @param {string} hostName        the renamed faction's OWN settlement name
 * @param {string} oldName
 * @param {string} newName
 * @returns {{ settlement: unknown, changed: boolean }}
 */
export function applyFactionRenameToPartner(partnerSettlement, hostName, oldName, newName) {
  const partner = isRecord(partnerSettlement) ? partnerSettlement : null;
  const links = partner ? listOf(partner.interSettlementRelationships) : null;
  if (!partner || !links || !hostName || !oldName || !newName || oldName === newName) {
    return { settlement: partnerSettlement, changed: false };
  }
  let changed = false;
  const next = links.map((relationship) => {
    // Scoped to links that point AT the host settlement. Two neighbours may
    // each have a faction of the same name; renaming one must not rewrite the
    // other's link.
    if (!isRecord(relationship) || relationship.partnerSettlement !== hostName) return relationship;
    const result = renameFactionFieldsOnLink(relationship, oldName, newName);
    if (!result.changed) return relationship;
    changed = true;
    return result.relationship;
  });
  if (!changed) return { settlement: partnerSettlement, changed: false };
  return {
    settlement: { ...partner, interSettlementRelationships: next },
    changed: true,
  };
}

/** the placeholder a later mention rides through the rule (K12-S3): no word character, outside the K2-9 mask's range */
const LATER = '\uF8FF';

/**
 * THE GENERATOR's LATER MENTION FOLLOWS THE RENAME (K12-S3, the thirteenth chair's ruling of 10:07 UTC on 2026-11-30; READER
 * 124d's F2). The generator names a person once in full and LATER in the same sentence by the surname or the given name
 * (`data/people/personMention.js :: secondMentions`): "Florentin Schneider needs Gregor Weber's seal on certain papers; Weber
 * needs the fence's silence ...". Sentence by sentence (the generator's own break, `SENTENCE_BREAK`), where a sentence names the
 * renamed person in full and later by a word `laterMentionWords` gives the old name, and expanding that word back to the full
 * name and running the generator's own `secondMentions` over the record's cards gives the stored sentence EXACTLY, the later
 * mention follows: the expanded sentence takes the rule, then `secondMentions` over the renamed cards writes the later mention
 * the generator writes for the NEW name (its surname, its given name, or the whole name where it has one word). FAIL CLOSED: a
 * sentence the gate does not reproduce, a word another stored name in that sentence holds, or a text that holds the placeholder
 * takes the rule alone, as before. A rename back restores it.
 * @param {((v: unknown) => unknown) | null} rule the person's rule (null: nothing moves) @param {StoredRecord} record the record
 *   before the rename (its cards) @param {string} oldName @param {string} newName
 * @returns {((v: unknown) => unknown) | null}
 */
function withLaterMentions(rule, record, oldName, newName) {
  if (!rule) return rule;
  const words = laterMentionWords(oldName);
  // the cards as the record holds them BEFORE the rename (a snapshot: the cascade renames the records it walks)
  const cards = (listOf(record.npcs) || []).filter(isRecord).filter((n) => typeof n.name === 'string' && n.name).map((n) => ({ name: String(n.name), gender: n.gender, role: n.role }));
  const renamed = cards.map((n) => (isSameName(n.name, oldName) ? { ...n, name: newName } : n));
  const held = storedNamesOf(record).filter((n) => n !== oldName);
  const whole = (/** @type {string} */ t) => new RegExp(`(?<![\\p{L}\\p{N}])${escapeForRegex(t)}(?![\\p{L}\\p{N}])`, 'gu');
  const free = (/** @type {string} */ w) => !held.some((h) => whole(w).test(h)); // a word no other stored name holds
  const ownPossessive = qualifiedPossessiveOf(oldName); // the person's own first mention may be its stripped possessive
  /** one sentence, its later mention followed where the gate holds @param {string} part @returns {string} */
  const one = (part) => {
    /** @type {Array<[number, number, string]>} the person's own mentions in full: [start, end, the form] */
    const own = [];
    for (const f of [oldName, ownPossessive]) { if (f) for (const m of part.matchAll(whole(f))) own.push([m.index, m.index + m[0].length, f]); }
    own.sort((x, y) => x[0] - y[0]);
    if (!own.length || part.includes(LATER)) return /** @type {string} */ (rule(part));
    const firstEnd = own[0][1];
    /** @type {Array<[number, number]>} every card's printed name in the sentence: the full name, the stripped possessive, a bracketed name's bare base */
    const named = [];
    for (const c of cards) for (const f of [c.name, qualifiedPossessiveOf(c.name), qualifiedPossessiveOf(c.name) && bareNameOf(c.name)]) { if (f) for (const m of part.matchAll(whole(f))) named.push([m.index, m.index + m[0].length]); }
    // the later word the generator gives the old name, or, for a name with none (one word) or a rung that gave none, the full name again
    for (const w of [...words, oldName]) {
      const at = w === oldName ? own.filter(([x, , f]) => f === oldName && x >= firstEnd).map(([x]) => x)
        : [...part.matchAll(whole(w))].map((m) => m.index).filter((x) => x >= firstEnd && !named.some(([p, q]) => x < q && x + w.length > p));
      if (!at.length) continue;
      if (held.some((h) => whole(w).test(h) && whole(h).test(part))) return /** @type {string} */ (rule(part)); // the word is another name's: fail closed
      // the generator's own composition: every own mention as the full name ("{name}'s" for the stripped possessive), the later one
      // too; and EVERY own mention rides the rule as the placeholder, so the generator (`secondMentions`) prints each of them anew
      /** @type {Array<[number, number, string, string]>} */
      const edits = [...at.filter((x) => !own.some(([p]) => p === x)).map((x) => /** @type {[number, number, string, string]} */ ([x, x + w.length, oldName, LATER])),
        ...own.map(([x, y, f]) => /** @type {[number, number, string, string]} */ (f === oldName ? [x, y, oldName, LATER] : [x, y, `${oldName}'s`, `${LATER}'s`]))];
      let full = part; let marked = part;
      for (const [x, y, f, m] of edits.sort((p, q) => q[0] - p[0])) { full = full.slice(0, x) + f + full.slice(y); marked = marked.slice(0, x) + m + marked.slice(y); }
      if (secondMentions(full, cards) !== part) continue; // not the generator's later mention of this person: fail closed
      return secondMentions(String(rule(marked)).split(LATER).join(newName), renamed);
    }
    return String(rule(shortNamesMarked(part, words.filter(free), firstEnd, named, LATER))).split(LATER).join(laterMentionWords(newName).find(free) || newName);
  };
  return (v) => (typeof v === 'string' && (whole(oldName).test(v) || (!!ownPossessive && whole(ownPossessive).test(v))) ? v.split(SENTENCE_BREAK).map((part, i) => (i % 2 === 1 ? part : one(part))).join('') : rule(v));
}

/**
 * Apply an NPC rename across every in-settlement surface in
 * NPC_RENAME_SURFACES — THE ONE NPC-RENAME WRITER.
 *
 * Both rename lanes call this. Before it, the store lane wrote exactly
 * `npcs[index].name` and the library lane wrote `npcs[].name` plus the
 * relationship and neighbour joins; NEITHER walked `factions[].members[]`, so
 * on every reloaded save the dossier's member chips kept the dead name.
 *
 * KEYED BY NAME, ALL MATCHING RECORDS. The caller addresses one character (by
 * index in the store lane, by id in the library lane) but the cascade rewrites
 * every record whose name matches, exactly as the faction roster walk does. Two
 * characters sharing a display name is a data defect, and the joins below CANNOT
 * tell them apart — `relationships[].npc1Name` is a name, not an id — so
 * renaming only one of them would silently split the join instead of healing it.
 * EXCEPT where the caller names the card (`selfId`, FINAL 6 (8)): a DM renaming
 * ONE twin away moves that card and every home that names it BY ID, and leaves
 * the twin and every home that names a person by name alone.
 *
 * MUTATES `settlement` IN PLACE, on the same reasoning as
 * applyFactionRenameToSettlement: both callers already hold a draft they own.
 *
 * @param {unknown} settlement  the settlement draft to rewrite
 * @param {string} oldName  the character's current display name
 * @param {string} newName  the new display name (already trimmed by the caller)
 * @param {unknown} [namesFrom]  the whole record whose OTHER stored names shield the sentence rule (K12, point 124d; default the draft)
 * @param {string | null} [selfId]  THE CARD the DM renames (FINAL 6 (8), K12-S33): where ANOTHER card holds the same exact name (twins
 *   an earlier line or the queue made), the rename is SCOPED TO THIS CARD BY ID: its name, the edges, goals and crisis rows that hold
 *   its id, and their sentences (the keyed rule, the twin not a holder) follow; the twin's card and every home that names a person
 *   by name alone (no id: the prominent tie, a neighbour's contact, unkeyed prose) stay as they stood, since nothing in them says
 *   which twin they mean. Without twins, `selfId` changes nothing.
 * @returns {{ changed: boolean, touched: string[] }} `touched` names the
 *   surfaces that actually moved, for receipts and for the cascade pin.
 */
export function applyNpcRenameToSettlement(settlement, oldName, newName, namesFrom = settlement, selfId = null) {
  /** @type {string[]} */
  const touched = [];
  if (!isRecord(settlement) || !oldName || !newName || oldName === newName) {
    return { changed: false, touched };
  }
  const mark = (/** @type {string} */ surface, /** @type {boolean} */ moved) => {
    if (moved && !touched.includes(surface)) touched.push(surface);
  };
  // FINAL 6 (8): twins, renamed apart by the card's id
  const cards0 = (listOf(settlement.npcs) || []).filter(isRecord);
  const twinScoped = typeof selfId === 'string' && !!selfId && cards0.some((n) => n.id === selfId && isSameName(n.name, oldName))
    && cards0.some((n) => n.id !== selfId && isSameName(n.name, oldName));
  /** is this id-bearing home the renamed card's? (every home, where no twin is scoped) @param {unknown} id */
  const ownsId = (id) => !twinScoped || id === selfId;
  // K12 (point 124d): the rule over the record's OTHER stored names, taken before any name key moves (`namesFrom`: the whole
  // record, where the caller hands in only its cascade buckets)
  const sentence = withLaterMentions(personNameRewrite(isRecord(namesFrom) ? namesFrom : settlement, oldName, newName), isRecord(namesFrom) ? namesFrom : settlement, oldName, newName);
  // THE BARE BASE IN A KEYED GOAL (the chair's ruling of 03:09 UTC on 2026-11-30: BUILD): a goal whose keyed intent targets the
  // renamed person BY ID names that person, so its bare base moves too: `personBareNameRewrite` is that goal's whole rule, the
  // bare base and the sentence rule's forms in ONE pass (K12-S1: never one rule over another's output, which wrote "Old Old
  // Minghao Ma"). The ids are taken before any name key moves; a goal keyed to another person never takes it.
  // FINAL 6 (8): a keyed home's rule reads the record without the twin (the twin is no holder of a text that names the card by id)
  const keyedFrom0 = isRecord(namesFrom) ? namesFrom : settlement;
  const keyedFrom = twinScoped ? { ...keyedFrom0, npcs: (listOf(keyedFrom0.npcs) || []).filter((n) => !(isRecord(n) && n.id !== selfId && isSameName(n.name, oldName))) } : keyedFrom0;
  // and a text that already holds the NEW name, or its stripped possessive, whole keeps it whole (an earlier line left it as born:
  // "Rong Xu (the lady)" beside her twin "Rong Xu"; put back, the old name inside it is no mention of her)
  /** @param {((v: unknown) => unknown) | null} rule @returns {((v: unknown) => unknown) | null} */
  const keepNew = (rule) => (!rule || !twinScoped ? rule : (v) => {
    if (typeof v !== 'string') return rule(v);
    const held = /** @type {string[]} */ ([qualifiedPossessiveOf(newName), newName].filter((x) => typeof x === 'string' && x));
    let t = v; held.forEach((h, i) => { t = substituteWholeWord(t, h, String.fromCharCode(0xF8F0 + i)); });
    let out = /** @type {string} */ (rule(t));
    held.forEach((h, i) => { out = out.split(String.fromCharCode(0xF8F0 + i)).join(h); });
    return out;
  });
  const keyedGoal = keepNew(withLaterMentions(personBareNameRewrite(keyedFrom, oldName, newName), keyedFrom, oldName, newName));
  /** @type {Set<string>} */
  const selfIds = twinScoped ? new Set([/** @type {string} */ (selfId)]) : new Set((listOf(settlement.npcs) || []).filter((n) => isRecord(n) && isSameName(n.name, oldName) && typeof n.id === 'string').map((n) => String(/** @type {StoredRecord} */ (n).id)));
  // K12-S6 (the thirteenth chair's ruling of 15:10 UTC): AN EDGE SAYS WHOM IT MEANS BY ITS OWN IDS. An edge whose `from` / `to` hold
  // the renamed person and NO namesake (another person one of whose printed forms IS the old name: after a bracket drop, "Masao
  // Deng" is also "Masao Deng (the brewer)"'s bare base) means that person, as a keyed goal does: its sentences take the rule as a
  // keyed text. An edge that also holds a namesake does nothing there (the limit, for the ids point). Only the edge's own ids; the
  // namesakes by the one printed-forms rule (`townRename.js :: printedFormsOf`), no new matcher by name.
  const namesFrom0 = isRecord(namesFrom) ? namesFrom : settlement;
  // K12-S7 (15:34 UTC): a namesake is also a person one of whose printed forms IS the NEW name (the drop's own act: "Masao Deng
  // (the warehouse factor)" to "Masao Deng" beside the brewer), so an edge holding both is left as born by the drop and the put-back.
  const namesakeIds = new Set((listOf(namesFrom0.npcs) || []).filter((n) => isRecord(n) && typeof n.id === 'string' && !isSameName(n.name, oldName)
    && printedFormsOf({ npcs: [n] }).people.some((f) => f === String(oldName).trim() || f === String(newName).trim())).map((n) => String(/** @type {StoredRecord} */ (n).id)));
  const edgeRule = keepNew(withLaterMentions(personNameRewrite(keyedFrom, oldName, newName, true), keyedFrom, oldName, newName));
  /** the rule of one edge: the keyed rule where its own ids hold the person and no namesake @param {StoredRecord} edge */
  const edgeRuleOf = (edge) => {
    const ends = edgeEndsOf(edge); // K12-S32: the one list of an edge's id keys (the line's `from` / `to`; production's `npc1Id` / `npc2Id`)
    return edgeRule && ends.some((id) => typeof id === 'string' && selfIds.has(id)) && !ends.some((id) => typeof id === 'string' && namesakeIds.has(id)) ? edgeRule : sentence;
  };
  /** the rule of one goal of `npc`: the keyed goal's one-pass rule (the bare base with the sentence forms) where the goal is keyed to the renamed person @param {StoredRecord} npc @param {string} which */
  const goalRuleOf = (npc, which) => {
    // the keyed intent at one vantage, read by its own key, never by a computed index (generators/people/goals.js :: the intent's convention)
    return keyedGoal && (which === 'short' || which === 'long') && goalKeyedTo(npc.goal, which, selfIds) ? keyedGoal : sentence; // K12-S32: the one list
  };
  // THE TOWN's RULE FOR A HOME THE DM EDITED (K2-3 (A); OWNER-ANSWERS-2026-11-30.md: "The DM's own words are never rewritten,
  // on every path"): the field and the ledger's `value` are the DM's words and stay as typed; the ledger's `originalValue`, the
  // engine's sentence, follows through the ledger's own writer (`rekeyUserEditOriginal`), so a revert prints it under the new
  // name. ANY path the owner's ledger holds is the DM's, registered editable or not. The edit record has one writer, userEdits.js.
  /** @param {unknown} host @param {readonly string[]} keys @param {string} surface the path of `host` (each key's surface is `<surface>.<key>`, or the key at the root)
   *  @param {unknown} owner the edit ledger's owner (`_userEdits`) @param {string} base `host`'s path on that owner ('' where it IS the owner)
   *  @param {(key: string) => ((v: unknown) => unknown) | null} [ruleOf] the rule of one key (default the sentence rule) */
  const rewriteSentences = (host, keys, surface, owner, base, ruleOf = () => sentence) => {
    if (!isRecord(host)) return;
    const ledgerOwner = /** @type {import('./userEdits.js').EditableEntity | null} */ (isRecord(owner) ? owner : null);
    for (const key of keys) {
      const path = base ? `${base}.${key}` : key;
      const rule = ruleOf(key) || sentence; // K12-S2 (2): a goal keyed to the person takes its own rule where the text rule does nothing
      if (!rule) continue;
      if (isEdited(ledgerOwner, path)) {
        mark(surface ? `${surface}.${key}` : key, rekeyUserEditOriginal(ledgerOwner, path, rule));
        continue;
      }
      const before = host[key];
      if (typeof before !== 'string') continue;
      const after = rule(before);
      if (after !== before) { host[key] = after; mark(surface ? `${surface}.${key}` : key, true); }
    }
  };

  // 1. The canonical home.
  for (const npc of listOf(settlement.npcs) || []) {
    if (!isRecord(npc)) continue;
    if (ownsId(npc.id)) mark(`${NPC_HOMES[0]}.name`, rewriteKey(npc, 'name', oldName, newName));
    rewriteSentences(npc.goal, PERSON_SENTENCE_HOMES.npcGoal, `${NPC_HOMES[0]}.goal`, npc, 'goal', (key) => goalRuleOf(npc, key)); // K12 (the card's ledger; a keyed goal's bare base)
    rewriteSentences(npc.secret, PERSON_SENTENCE_HOMES.npcSecret, `${NPC_HOMES[0]}.secret`, npc, 'secret'); // K12 (the card's ledger)
  }

  // 3. The in-settlement relationship edges. Both ends are display names: miss
  // one and the edge points at a character who no longer exists.
  for (const relationship of listOf(settlement.relationships) || []) {
    if (!isRecord(relationship)) continue;
    const ends = edgeEndsOf(relationship); // the one list (K12-S32): its first end is npc1's, its second npc2's, in either shape
    if (ownsId(ends[0])) mark('relationships[].npc1Name', rewriteKey(relationship, 'npc1Name', oldName, newName));
    if (ownsId(ends[1])) mark('relationships[].npc2Name', rewriteKey(relationship, 'npc2Name', oldName, newName));
    rewriteSentences(relationship, PERSON_SENTENCE_HOMES.relationships, 'relationships[]', relationship, '', () => edgeRuleOf(relationship)); // K12 (the edge's own ledger, where one is held); K12-S6: the edge's own ids
  }

  // K12: the town's one prominent tie (its two names by equality, its sentences by the rule) and its pressure sentence
  const prominent = settlement.prominentRelationship;
  if (isRecord(prominent) && !twinScoped) { // no id: which twin it names cannot be said (FINAL 6 (8))
    mark('prominentRelationship.npc1', rewriteKey(prominent, 'npc1', oldName, newName));
    mark('prominentRelationship.npc2', rewriteKey(prominent, 'npc2', oldName, newName));
    rewriteSentences(prominent, PERSON_SENTENCE_HOMES.prominentRelationship, 'prominentRelationship', settlement, 'prominentRelationship'); // the town's ledger (phrasing is editable)
  }
  rewriteSentences(settlement, ['pressureSentence'], '', settlement, ''); // the town's ledger (pressureSentence is editable)

  // 4. This save's own neighbour contacts. Scoped to links whose `npcName` IS
  // this character: on any save that field holds THAT save's own person, while
  // `partnerName` holds the neighbour's — so the broad reference rewrite is
  // correct for a link about this person and would rename a stranger on any
  // other link that happened to share the name.
  const links = listOf(settlement.interSettlementRelationships);
  if (links) {
    for (let i = 0; i < links.length; i += 1) {
      const before = links[i];
      if (!isRecord(before) || before.npcName !== oldName || (twinScoped && before.npcId !== selfId)) continue;
      links[i] = renameInterSettlementReference(before, oldName, newName);
      mark('interSettlementRelationships[].npcName', true);
    }
  }

  // 5. The crisis cast (RUNG1B-F7), at every home: the NPC-kind rows' name and each
  // lever's office-holder. The row's id is the durable character id and stays.
  for (const [home, cast] of castsOf(settlement)) {
    for (const row of castRowsOfKind(cast, 'npc')) {
      if (ownsId(row.id)) mark(`${home}.roles[].name`, rewriteKey(row, 'name', oldName, newName));
    }
    for (const lever of listOf(cast.levers) || []) {
      if (!isRecord(lever)) continue;
      if (ownsId(lever.holderId)) mark(`${home}.levers[].holderName`, rewriteKey(lever, 'holderName', oldName, newName));
    }
  }

  return { changed: touched.length > 0, touched };
}

/**
 * THE AI COPY IS A SECOND TARGET OF THE RECORD's OWN RULE SET (K12-S13, the thirteenth chair's ruling of 20:07 UTC on 2026-11-30,
 * replacing K12-S9's key pass, K12-S11's edge rule and K12-S12's patch). The copy (`aiData.aiSettlement`) is the record's deep clone
 * with prose refined in place: its ids, edges and keyed goal targets byte for byte. So the copy takes THIS cascade, with the copy as
 * its target and the record's names before the rename as its shields (`personRename.js :: personNamesBefore`): the card and every
 * key home by equality, the person's goals keyed by id, the edges by their own ids, each no-id home by the no-id rule, exactly as
 * the record. What the record does not hold (the copy's own prose) takes the record's no-id rule (`sentence`), every leaf that IS
 * the old name excepted (a name: only its own home moves it). The copy's NAME REFERENCES (K12-S14) are no prose: where no entity
 * the rename leaves in place held the old name (`referenceFollows`), a leaf there that IS the old name takes the new name, and a
 * leaf naming him beside another party takes the keyed rule (K12-S17), never where the new name already stands in it, so no
 * bracket is ever appended twice (K12-S14's addendum, V dp-city-5). The narrative server's id tokens (`⟦entity:<id>|Name⟧`) say by id
 * whom they mean: the person's takes the rule of a text keyed to the person (`keyed`), another entity's never moves.
 * `narrativeMutations.js :: applyPersonRenameToAiData` applies it and keeps no rule of its own.
 * @param {unknown} record the town's record (after the rename, or before it) @param {unknown} copy the AI copy before the rename
 * @param {string} oldName @param {string} newName
 * @returns {{ cascade: (copy: StoredRecord) => unknown, home: (path: string) => boolean, sentence: ((v: unknown) => unknown) | null, keyed: ((v: unknown) => unknown) | null, ids: string[], references: ReadonlySet<string>, referenceFollows: boolean }}
 */
export function personAiCopyPass(record, copy, oldName, newName, selfId = null) {
  const before = personNamesBefore(record, copy, oldName, newName);
  const namesFrom = isRecord(before) ? before : {};
  const named = (isRecord(copy) ? listOf(copy.npcs) || [] : []).filter((n) => isRecord(n) && isSameName(n.name, oldName))
    .map((n) => { const c = /** @type {StoredRecord} */ (n); return typeof c.id === 'string' && c.id ? c.id : typeof c.refId === 'string' ? c.refId : ''; }).filter(Boolean);
  // FINAL 6 (8): twins renamed apart: only the card's own id moves in the copy
  const ids = typeof selfId === 'string' && selfId && named.length > 1 && named.includes(selfId) ? [selfId] : named;
  return {
    cascade: (c) => applyNpcRenameToSettlement(c, oldName, newName, namesFrom, selfId),
    home: (path) => PERSON_COPY_HOMES.has(path) || /(?:^|[.\]])_userEdits(?:[.[]|$)/.test(path),
    sentence: withLaterMentions(personNameRewrite(namesFrom, oldName, newName), namesFrom, oldName, newName),
    keyed: personNameRewrite(namesFrom, oldName, newName, true), // a text that says by id whom it means, as the record's edge (K12-S6)
    ids,
    // K12-S14: a NAME REFERENCE of the copy moves only as a whole name (never walked as prose: K12-S14's addendum), and only where
    // no entity the rename leaves in place held the old name
    references: PERSON_COPY_NAME_REFERENCES,
    // FINAL 6 (8): where a twin still bears the old name after the act (a twin renamed apart), a reference by name alone names it
    referenceFollows: personHoldsNameAlone(namesFrom, oldName) && !(isRecord(record) ? listOf(record.npcs) || [] : []).some((n) => isRecord(n) && isSameName(n.name, oldName)),
  };
}

/**
 * THE AI COPY's NAME REFERENCES (K12-S14, a closed list, read from the narrative server's passes, not guessed): the copy-only leaves
 * meant to hold EXACTLY an entity's name. `supabase/functions/generate-narrative/prompts.ts :: REFINEMENT_PASSES.connectionsMap`
 * ("ONLY use names that appear in the provided NPCs / factions / institutions lists": `from`, `to`, and `via`, "<name or empty>")
 * and `.frictionPoints` (`who`, "<named party or parties>"; a leaf naming him beside another party takes the keyed rule, the
 * rule of a text that says whom it means: K12-S17). Every
 * other copy-only leaf the passes write is prose (`thesis`, `identityMarkers[]`, `frictionPoints[].what`, `connectionsMap[].nature`,
 * `dmCompass`, `narrativeNotes`, the daily life). A new name-reference field joins here, or it is frozen under the old name.
 */
export const PERSON_COPY_NAME_REFERENCES = Object.freeze(new Set(['connectionsMap[].from', 'connectionsMap[].to', 'connectionsMap[].via', 'frictionPoints[].who']));

/** the homes the person's cascade owns (its keys, its sentences, the two it leaves as they are), by path; the edit ledgers besides */
const PERSON_COPY_HOMES = new Set([...NPC_RENAME_SURFACES, ...NPC_SENTENCE_SURFACES, ...NPC_NON_CASCADED_SURFACES].map((s) => s.path));

/**
 * THE GUARD AT A PERSON's RENAME DOOR (CUT-3; K12-S21): `personRename.js :: personRenameCollision`, the rule's own null set for a
 * colliding new name. Both lanes a DM drives call it before the cascade: the store's `renameNpcImpl` (the card editor, a staged
 * 'rename-npc') and the library's `npcRenameChanges` below. The cascade itself (`applyNpcRenameToSettlement`) stays unguarded:
 * the AI copy takes it after the record has moved, and a record an earlier line left with a twin or a dropped bracket stays
 * loadable and editable.
 */
export { personNameRefusal, personRenameCollision };

/**
 * THE PERSON's RENAME AT A DM's DOOR, GUARDED (CUT-3): the guard (`personRenameCollision`), then, where it does not refuse, the
 * cascade (`applyNpcRenameToSettlement`). The store's `renameNpcImpl` calls this one name (first paint: the eager store names one
 * lazy export, never two). Mutates `settlement` in place where the rename goes on; a refused rename touches nothing.
 * @param {unknown} settlement @param {string} oldName @param {string} newName
 * @param {{ aiSettlement?: unknown, aiDailyLife?: unknown } | null} [copies] the save's AI copy (K12-S26: the town's text; the store hands its state)
 * @param {string | null} [selfId] the card the DM renames (twins renamed apart by id: `applyNpcRenameToSettlement`, FINAL 6 (8))
 * @returns {{ changed: boolean, touched: string[], refused?: NonNullable<ReturnType<typeof personNameRefusal>> }}
 */
export function applyPersonRename(settlement, oldName, newName, copies = null, selfId = null) {
  const refused = personNameRefusal(settlement, copies, oldName, newName);
  return refused ? { changed: false, touched: [], refused } : applyNpcRenameToSettlement(settlement, oldName, newName, settlement, selfId);
}

/**
 * The IMMUTABLE form of the NPC cascade, for the library lane's saved rows.
 * Returns only the top-level buckets the cascade touched, ready to spread over
 * the existing settlement. A rename the guard refuses (`personRenameCollision`) moves nothing and says why (`refused`).
 *
 * @param {unknown} settlement
 * @param {string} oldName
 * @param {string} newName
 * @param {{ aiSettlement?: unknown, aiDailyLife?: unknown } | null} [copies] the save's AI copy (K12-S26)
 * @returns {{ changed: boolean, touched: string[], changes: StoredRecord, refused?: NonNullable<ReturnType<typeof personNameRefusal>> }}
 */
export function npcRenameChanges(settlement, oldName, newName, copies = null) {
  if (!isRecord(settlement)) return { changed: false, touched: [], changes: {} };
  const refused = personNameRefusal(settlement, copies, oldName, newName);
  if (refused) return { changed: false, touched: [], changes: {}, refused };
  /** @type {StoredRecord} */
  const draft = {};
  for (const bucket of NPC_CASCADE_BUCKETS) {
    if (settlement[bucket] === undefined) continue;
    draft[bucket] = deepClone(settlement[bucket]);
  }
  const { changed, touched } = applyNpcRenameToSettlement(draft, oldName, newName, settlement); // K12: the shields from the whole record
  if (!changed) return { changed: false, touched: [], changes: {} };
  return { changed: true, touched, changes: draft };
}

/**
 * Cascade an NPC rename into ONE neighbour save. A partner settlement never
 * holds the renamed character's record; it holds contact links back to the host,
 * and on those links the host's person is `partnerName` (the partner's OWN
 * person is `npcName` — see buildInterSettlementNPCs and
 * crossSettlementConflicts, which build both sides from the same pair).
 *
 * Scoped twice over: to links pointing AT the host settlement, and to the field
 * that actually holds the host's person. Two neighbours may each have someone of
 * the same name, and renaming one must not rewrite the other's contact.
 *
 * Returns a NEW settlement object (or the original reference when nothing
 * moved), because the library lane maps over immutable save rows.
 *
 * @param {unknown} partnerSettlement  the neighbour save's settlement
 * @param {string} hostName  the renamed character's OWN settlement name
 * @param {string} oldName
 * @param {string} newName
 * @returns {{ settlement: unknown, changed: boolean }}
 */
export function applyNpcRenameToPartner(partnerSettlement, hostName, oldName, newName) {
  const partner = isRecord(partnerSettlement) ? partnerSettlement : null;
  const links = partner ? listOf(partner.interSettlementRelationships) : null;
  if (!partner || !links || !hostName || !oldName || !newName || oldName === newName) {
    return { settlement: partnerSettlement, changed: false };
  }
  let changed = false;
  const next = links.map((relationship) => {
    if (!isRecord(relationship)) return relationship;
    if (relationship.partnerSettlement !== hostName || relationship.partnerName !== oldName) return relationship;
    changed = true;
    return renameInterSettlementReference(relationship, oldName, newName);
  });
  if (!changed) return { settlement: partnerSettlement, changed: false };
  return {
    settlement: { ...partner, interSettlementRelationships: next },
    changed: true,
  };
}
import { governmentNamesHeld, renameSeatKeys, SEAT_RENAME_SURFACES, titlesHeld, withNamesAside } from './seat/governmentNameAside.js'; // GOVERNMENT ONE 8; at the end of the file, so no cited line moves
