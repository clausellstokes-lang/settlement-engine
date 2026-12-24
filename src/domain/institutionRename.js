/**
 * institutionRename.js — THE ONE INSTITUTION-RENAME WRITER (design §22.1 ruling 7).
 *
 * WHY THIS MODULE EXISTS. An institution's NAME is its join key. Before this
 * landed, no institution rename or removal writer existed anywhere in `src`, and
 * renaming the worst-case house of each generated settlement left 4,034 stored
 * handles pointing at a name nothing answered to, across 33 observed paths, on
 * 525 corpus rows. Nothing threw and nothing was logged; four of those surfaces
 * are ones a DM reads on the page.
 *
 * COPIED FROM factionRename.js, AND DELIBERATELY SIMPLER IN THREE WAYS, each
 * measured rather than assumed:
 *   1. AN INSTITUTION HAS ONE NAME SPELLING. 17,361 of 17,361 generated records
 *      carry `name`; none carries `id` or `localUid`. So there is no dual-write,
 *      no accessor, and the FACTION-ACCESS LAW has no counterpart here.
 *   2. NOT ONE CASCADE ROW IS PROSE. Every declared row is a stored key join,
 *      exact or case-folded, so `substituteWholeWord` is never imported and the
 *      word-boundary hazard class the faction cascade carries does not exist.
 *   3. THE ONLY RUNTIME IMPORTS ARE `deepClone` AND `NPC_HOMES`.
 *
 * ⛔ EVERY SURFACE IS RESOLVED FROM A DECLARED STRING PATH, never spelled as a
 * property access. That is a contract, not a style: `tests/lint/
 * ruinFilterRoster.walker.test.js` pins its `src/domain` discovery set EXACT, and
 * a roster read written as executable code would enrol this leaf and red it. The
 * declarative form is also what keeps the rows a ledger rather than a program.
 *
 * ⛔ NO EM DASH AND NO EXCLAMATION POINT IN ANY STRING LITERAL HERE. The Tier 2
 * voice walker holds a file with no baseline row at ZERO; the replacement
 * separator is a colon or a comma.
 *
 * PURE. No store, no persistence, no React. Callers own the write-back.
 */

import { deepClone } from './clone.js';
import { CRISIS_CAST_HOMES, DEFENSE_CATEGORIES, NPC_HOMES as INSTITUTION_HOMES, rekeyCastEditsOfKind } from './factionRename.js';

/**
 * A stored record as this module sees one. Deliberately `unknown`-valued rather
 * than `any`: every read below is typeof-guarded anyway, so the precision is free.
 * @typedef {{ [key: string]: unknown }} StoredRecord
 */
/** @typedef {'chain-lost-its-last-processor'|'chain-label-names-a-removed-house'} OrphanKind */
/** @typedef {{ kind: OrphanKind, path: string, chainId: string|null }} OrphanNote */
/** ⛔ A CLOSED VOCABULARY OF TWO, in `OrphanKind`'s exact shape. @typedef {'verbatim'|'lower'} LabelRewrite */
/** @typedef {{ owner: StoredRecord, key: string, isList: boolean, holder: unknown[]|null, index: number, via: { owner: StoredRecord, key: string }|null }} Site */
/** A row's record filter: the leaf's owner must carry `key` equal to `equals` (the crisis cast's `kind`). @typedef {{ key: string, equals: string }} SiteFilter */
/** One declared row of the cascade list. `rewrite` is present only on a `label` row; `where` only on a row whose owner record is shared by several kinds of name. @typedef {{ path: string, match: 'exact'|'label', rewrite?: LabelRewrite, where?: SiteFilter, removal: string, why: string }} SurfaceRow */
/** One institution-name-bearing field an NPC record carries, before it is spread across the two homes. @typedef {{ parent: string|null, key: string, list: boolean, removal: string, where?: SiteFilter, why: string }} HandleField */
/** One row of the NON_CASCADED ledger. @typedef {{ path: string, kind: string, readable: boolean, why: string }} LedgerRow */

/** The settlement buckets the cascade can reach, for the immutable form's minimal clone. */
const CASCADE_BUCKETS = Object.freeze([
  'institutions', 'availableServices', 'economicState', 'resourceAnalysis',
  'defenseProfile', 'spatialLayout', 'npcs',
  // RUNG1B-F7: the crisis cast at both stress containers (CRISIS_CAST_HOMES).
  'stress', 'stressors',
  // R128: what every house decided in the crises that stand (institutions/crisisMoves.js :: writtenMoves).
  'powerStructure', 'crisisHolds',
]);

/** The eleven service categories `servicesGenerator` writes, each entry keyed by its own `institution`. */
const SERVICE_CATEGORIES = Object.freeze([
  'equipment', 'legal', 'healing', 'employment', 'entertainment', 'food',
  'lodging', 'magic', 'information', 'transport', 'criminal',
]);

// The seven defense buckets, each holding institution RECORDS keyed by `name`, are
// DEFENSE_CATEGORIES, declared beside NPC_HOMES in factionRename.js since RUNG1B-F7:
// the faction ledger addresses the same records by their `factionSource`.

/**
 * ⭐ THE CRISIS CAST'S HOUSE ROWS (RUNG1B-F7, cause crisis3). A cast row's `id` and
 * `name` are join keys for its OWN kind only: a faction, a house and a person may share
 * a display name ('Democratic assembly' is a faction and a house), so the two role rows
 * carry `where` and move only on a `kind: 'institution'` row. A removal drops the row
 * (the house is gone, so the role it held is too), and the lever with it.
 * @type {SiteFilter}
 */
const HOUSE_ROW = Object.freeze({ key: 'kind', equals: 'institution' });

/**
 * ⭐ FIX-D5, RULED IN. `availableServices.*[].institution` may hold a parenthetical
 * PROVENANCE WORD instead of a house: a stress flag or a crime type for a service
 * with no building behind it. The dangle denominator excludes a sentinel BY THIS
 * DECLARED LIST, never by a `startsWith` shape guess, so the exclusion is
 * falsifiable. These are the eleven literals `src/generators/servicesGenerator.js`
 * actually writes as `addCrimeService`'s third argument, three of them live.
 * @type {ReadonlyArray<string>}
 */
export const SERVICE_PROVENANCE_SENTINELS = Object.freeze([
  '(arcane underground)', '(commercial crime)', '(covert)', '(criminal governance)',
  '(informal)', '(lawless)', '(religious fraud)', '(smuggling)', '(state apparatus)',
  '(street gang)', '(thieves guild)',
]);

/**
 * ⛔ THE REWRITE FORMS, FROZEN, AND THE VOCABULARY IS THIS MAP'S OWN KEY SET.
 * A `label` row declares which form its path takes; the cascade reads the form OFF
 * THE ROW and never spells one at a call site. A third form entering this map reds
 * A1 (vi) the day it is added rather than the day a DM reads a mangled label.
 * @type {Readonly<Record<LabelRewrite, (name: string) => string>>}
 */
export const LABEL_REWRITE = Object.freeze({
  verbatim: (name) => name,
  lower: (name) => name.toLowerCase(),
});

/**
 * Every institution-name-bearing field an NPC record carries, declared ONCE and
 * applied at BOTH homes. A character is stored twice (see `NPC_HOMES`), the alias
 * splits on reload, and a field added for one home can never be forgotten at the
 * other while the list lives here.
 * @type {ReadonlyArray<HandleField>}
 */
const INSTITUTION_HANDLE_FIELDS = Object.freeze([
  // 2026-11-07 PEOPLE-1 CAST (R-P2): `institution` is a RECORD `{ kind, key, family, title }` on every card; the
  // house's name is its `key` (a `kind: 'house'` card) — a removal deletes the key and the face keeps its title.
  { parent: 'institution', key: 'key', list: false, removal: 'delete-key', where: Object.freeze({ key: 'kind', equals: 'house' }),
    why: 'the house a representative is the face of, by the house\'s roster name (people/representatives.js); a `kind: \'power\'` card\'s key is a POWER name, the faction ledger\'s' },
  // ALLEGIANCE-CAR1 (2026-11-08): the retired `corruptTies.thievesGuild` / `.criminalInstitution` rows are the
  // hidden allegiance's `house` now (domain/people/allegiance.js; the v2 -> v3 migration moves a save's).
  { parent: 'allegiance', key: 'house', list: false, removal: 'delete-key',
    why: 'the hidden allegiance names the criminal house it answers to by the house\'s roster name' },
  // ALLEGIANCE-CAR4 (2026-11-09): a goal that targets a HOUSE stores the house's roster name as its keyed intent's
  // target id (`kind === 'house'`, generators/people/goals.js); a target of another kind is another ledger's.
  { parent: 'goal.intent.short.target', key: 'id', list: false, removal: 'delete-key', where: Object.freeze({ key: 'kind', equals: 'house' }),
    why: 'the keyed short goal\'s target, when it is a house, by the house\'s roster name (generators/people/goals.js)' },
  { parent: 'goal.intent.long.target', key: 'id', list: false, removal: 'delete-key', where: Object.freeze({ key: 'kind', equals: 'house' }),
    why: 'the keyed long goal\'s target, when it is a house, by the house\'s roster name (generators/people/goals.js)' },
  { parent: null, key: 'linkedInstitutionIds', list: true, removal: 'drop-item',
    why: 'a generated institution has no id, so factionRoles stores the NAME here and calls the branch rename-sensitive; a mixed id and name list heals only its name half' },
]);

/**
 * The stored path of one handle field under one of the two homes.
 * @param {string} home @param {HandleField} field @returns {string}
 */
function handlePath(home, field) {
  const owner = field.parent ? `${home}.${field.parent}` : home;
  return `${owner}.${field.key}${field.list ? '[]' : ''}`;
}

/**
 * ⭐ THE ENUMERATED CASCADE DENOMINATOR: 48 declared rows (36, then the crisis
 * cast's twelve at RUNG1B-F7). `match` is `exact` on 46 rows (trimmed both
 * sides, NOT case-folded, because two houses may legitimately differ only in
 * case) and `label` on the two DERIVED DISPLAY LABELS, whose producers write a
 * case-variant of the house's own name by construction. `removal` is the rule the
 * sweep applies, taken from the record's own measured ABSENCE shape rather than
 * from a null write.
 * @type {ReadonlyArray<SurfaceRow>}
 */
export const INSTITUTION_RENAME_SURFACES = Object.freeze([
  { path: 'institutions[].name', match: 'exact', removal: 'drop-record',
    why: 'the house record itself: the name IS the identity, so a removal drops the row' },
  ...SERVICE_CATEGORIES.map((category) => ({
    path: `availableServices.${category}[].institution`, match: /** @type {'exact'} */ ('exact'), removal: 'drop-entry',
    why: `the house that provides this ${category} service: present on every generated entry, so a removal drops the entry rather than minting an absence` })),
  { path: 'economicState.tradeDependencies[].institution', match: 'exact', removal: 'drop-entry',
    why: 'the house whose supply the dependency row is about' },
  { path: 'economicState.offerSteps[].institution', match: 'exact', removal: 'drop-entry',
    why: 'the house whose derived entry has this price (domain/supply/settlePrices.js): with the house gone the row prices nothing' },
  { path: 'economicState.supplyMarks[].house', match: 'exact', removal: 'drop-entry',
    why: 'the house that lacks a ware (domain/supply/supplyMarks.js): the page joins the row to its house by this name' },
  { path: 'resourceAnalysis.gaps[].institution', match: 'exact', removal: 'delete-key',
    why: 'the processing house a gap row names, already absent on most rows, so a removal returns the row to a shape it carries' },
  { path: 'economicState.activeChains[].dependency.institution', match: 'exact', removal: 'delete-dependency-object',
    why: 'the chain dependency block is about ONE house: with the house gone the block states nothing, and it is already absent on most chains' },
  ...DEFENSE_CATEGORIES.map((category) => ({
    path: `defenseProfile.institutions.${category}[].name`, match: /** @type {'exact'} */ ('exact'), removal: 'drop-entry',
    why: `the ${category} entry IS the institution, so a removal drops it` })),
  { path: 'spatialLayout.quarters[].landmarks[]', match: 'exact', removal: 'drop-item',
    why: 'districtProfile joins a house to a quarter through this landmark haystack, so a stale landmark silently un-homes a renamed house' },
  { path: 'economicState.activeChains[].label', match: 'exact', removal: 'report-only',
    why: 'the chain label is present on every chain, so deleting it would mint a new shape: a removal REPORTS the loss and leaves the label standing' },
  { path: 'economicState.safetyProfile.criminalInstitutions[]', match: 'label', rewrite: 'verbatim', removal: 'drop-item',
    why: 'a DERIVED DISPLAY LABEL: safetyProfile Title-Cases the matched house through its frozen CRIMINAL_INST_LABELS table, so the stored value is a case-variant and never the exact name' },
  { path: 'economicState.institutionalServices[].institutions[]', match: 'label', rewrite: 'lower', removal: 'drop-item',
    why: 'the second DERIVED DISPLAY LABEL, rendered on Economics under a Via label: deriveInstitutionalServices stores the lowercased name, so the rewrite is lowercased too or the producer invariant breaks' },
  ...INSTITUTION_HOMES.flatMap((home) => INSTITUTION_HANDLE_FIELDS.map((field) => ({
    path: handlePath(home, field), match: /** @type {'exact'} */ ('exact'), removal: field.removal, why: field.why,
    ...(field.where ? { where: field.where } : {}),
  }))),
  ...CRISIS_CAST_HOMES.flatMap((home) => [
    { path: `${home}.levers[].institution`, match: /** @type {'exact'} */ ('exact'), removal: 'drop-entry',
      why: 'the house a crisis turns on, beside its office-holder: the lever IS the house, so a removal drops it' },
    { path: `${home}.roles[].id`, match: /** @type {'exact'} */ ('exact'), where: HOUSE_ROW, removal: 'drop-entry',
      why: 'a house-kind cast row is identified by the house name; faction and person rows are left to their own ledgers' },
    { path: `${home}.roles[].name`, match: /** @type {'exact'} */ ('exact'), where: HOUSE_ROW, removal: 'drop-entry',
      why: 'the house-kind cast row prints the house name beside its role' },
  ]),
  { path: 'powerStructure.crisisMoves[].house', match: 'exact', removal: 'drop-entry',
    why: 'the house whose own answer to a crisis the row is (R128): the powers\' backing and the Power page join it by this name, and a house that is gone moves nothing' },
  { path: 'crisisHolds[].house', match: 'exact', removal: 'drop-entry',
    why: 'the house that holds back in a crisis for its people\'s ties or its power\'s quarrel (R131), joined and printed by this name' },
]);

/**
 * ⭐ THE LEDGER OF PATHS THAT DO HOLD AN INSTITUTION NAME AND ARE DELIBERATELY
 * LEFT ALONE, each with the KIND that rules it and a written reason.
 *
 * ⛔ THE ESTATE RULE THIS LEDGER CARRIES: "never touched" means never WRITTEN. A
 * non-cascaded path may still be READ, and `readable` says which. EXACTLY ONE row
 * is readable, and the removal RESOLVES that path from this ledger rather than
 * spelling it, so flipping the flag throws at import instead of reading on.
 * @type {ReadonlyArray<LedgerRow>}
 */
export const NON_CASCADED_SURFACES = Object.freeze([
  // PEOPLE-5B (2026-11-07, M-7): the grouping (`factions[]`, its member copies, `powerFactionName`) and the
  // per-card `factionAffiliation`/`secondaryAffiliation` LEFT a v2 record; their rows left this ledger with them.
  // A card's powers are `npcs[].memberships[].power` (below), the faction ledger's one key row.
  // 2026-11-07 PEOPLE-1 CAST: the card's fields (people/representatives.js, people/castPowers.js).
  { path: 'npcs[].institution.family', kind: 'catalogue', readable: false,
    why: 'the CATALOGUE FAMILY KEY of the face\'s house (src/data/institutionalCatalog.js :: familyOfInstitution), spelled as the family\'s first-tier name: the catalogue\'s identity, not the roster\'s name, and the backing catalogue and the face table are keyed by it' },
  { path: 'npcs[].memberships[].power', kind: 'label', readable: true,
    why: 'a POWER name (the faction ledger\'s, src/domain/factionRename.js): it equals a house name only where the power layer names the governing faction after its body, the reason powerStructure.factions[].faction gives below' },
  { path: 'townPlaces.unity[].power', kind: 'label', readable: false,
    why: 'a POWER name (the faction ledger\'s) in what the settlement remembers of its own (src/generators/people/unity.js): it equals a house name only where a power is named after its house, and every step lays the row anew' },
  { path: 'simulationTrace[].downstreamEffects[].target', kind: 'receipt', readable: false,
    why: 'the generation RECEIPT: it records what the generator decided while the house still bore its old name, so rewriting it would falsify the trace' },
  { path: 'generationCoherenceReceipt.repairs[].subject', kind: 'receipt', readable: false,
    why: 'design §22.3 item 1 classes the generation receipt BY PATH as HISTORY, and lived history is immutable' },
  { path: 'availableServices.equipment[].name', kind: 'label', readable: false,
    why: 'the service label, not a handle: where it names a roster house it names a DIFFERENT house from the entry own institution field, which is the real handle (the Weekly market service a Market square provides, beside a Weekly market house). The row followed that service from legal to equipment when the service re-map filed it under Goods and Crafts (RS-1, ODQ §934.101); legal[].name holds no roster name since' },
  { path: 'resourceAnalysis.resourceConditions[].label', kind: 'label', readable: false,
    why: 'a fixed condition word: the same literal appears both matching and non-matching a roster name' },
  { path: 'economicState.activeChains[].resource', kind: 'label', readable: false,
    why: 'the resource display label, keyed by its own resourceKey: the key is the identity' },
  { path: 'economicState.activeChains[].processingInstitutions[]', kind: 'matched-pattern', readable: true,
    why: 'computeActiveChains stores the static PATTERN that matched, joined catalogId-first with a prefix fallback, and every stored value still matches a present house: a by-name cascade would split one chain Via line into renamed and un-renamed halves. NON_CASCADED until the owner signs FIX-D3, and READ (never written) by the removal orphan report' },
  { path: 'resourceAnalysis.resourceChains[].processingInstitutions[]', kind: 'catalogue', readable: false,
    why: 'a CATALOGUE VOCABULARY: byte-identical to the static RESOURCE_CHAINS row on every array, and the roster is not an input to its producer' },
  { path: 'resourceAnalysis.exploitation.fullyExploited[].processingInstitutions[]', kind: 'catalogue', readable: false,
    why: 'the same chain objects bucketed: the three exploitation arms PARTITION the parent, so rewriting one home would make a record disagree with itself' },
  { path: 'resourceAnalysis.exploitation.partiallyExploited[].processingInstitutions[]', kind: 'catalogue', readable: false,
    why: 'the second arm of that partition' },
  { path: 'resourceAnalysis.exploitation.unexploited[].processingInstitutions[]', kind: 'catalogue', readable: false,
    why: 'the third arm, and the one place the catalogue list reaches a reader: ResourcesTab prints it as a Needs line, where naming absent houses is CORRECT' },
  { path: 'resourceAnalysis.gaps[].missing[]', kind: 'catalogue', readable: false,
    why: 'what a chain needs and the town lacks: an authored vocabulary with zero exact matches, invisible to an exact-name walk' },
  { path: 'economicState.activeChains[].upstreamMissing[]', kind: 'catalogue', readable: false,
    why: 'the same needs-vocabulary on the economy chains' },
  { path: 'structuralSuggestions[].suggested[]', kind: 'catalogue', readable: false,
    why: 'the structural validator AUTHORED advice, rendered as a Consider line: a statement about what the town should build, never a reference to what it has' },
  // UPKEEP-9 (2026-11-14, at the capacity merge c448bb3a0): the defence profile's force entries are the roster's own
  // institution objects, so they carry the house's catalogue id. Once the professional city watch left the garrison
  // bucket (UPKEEP-CAPACITY C2, the chair's G1), most garrison entries are a house named "Garrison" whose id is
  // "garrison", and the walk's normalised arm reads the id as the name: a CATALOGUE-SHAPE crossing (the test's sentence
  // (a)), not a missing cascade. A rename changes the house's name, never its catalogue id.
  { path: 'defenseProfile.institutions.garrison[].catalogId', kind: 'catalogue', readable: false,
    why: 'the house\'s CATALOGUE ID (src/data/institutionalCatalog.js :: catalogIdForName), copied with the roster object into the defence bucket: the catalogue\'s identity, not the roster\'s name; it equals a name only where the house still bears its catalogue name' },
  { path: 'economicState.compound.inst.names[]', kind: 'frozen-stamp', readable: false,
    why: 'the LOWERCASED roster stamped once beside the booleans it produced and never recomputed on advance, owner-gated: rewriting the names would make them disagree with their own flags inside a frozen structure nothing reads' },
  // The faction ledger's other homes for that same name (src/domain/factionRename.js
  // FACTION_RENAME_SURFACES declares each one). rulingStructure.js names the governing
  // faction after the body for two forms ('Democratic assembly'; 'Merchant oligarchy' below
  // metropolis) and keys its own logic on those spellings, so the label is the power
  // layer's design, not a stamp of the institution.
  { path: 'powerStructure.governingName', kind: 'label', readable: false,
    why: 'the governing FACTION\'s name, owned by the faction rename ledger (src/domain/factionRename.js); it equals the institution name only for the two forms the power layer names after their body (\'Democratic assembly\', observable since the urban band\'s weighted government seat of 2026-09-30, ODQ §934.86), and renaming the institution must not silently rename a faction the DM may have renamed on its own' },
  { path: 'powerStructure.government', kind: 'label', readable: false,
    why: 'the government type, which at generation equals the governing faction\'s name and moves with it under the faction ledger' },
  { path: 'powerStructure.factions[].faction', kind: 'label', readable: false,
    why: 'the power roster\'s faction name, the faction ledger\'s canonical display key' },
  { path: 'powerStructure.factionRelationships[].pair[]', kind: 'label', readable: false,
    why: 'each pairwise relationship is keyed by the two faction names, and the faction ledger rewrites the pair' },
  // GS-2 (ODQ §934.101): the grouping list and the conflicts are named by the POWER factions now, so the
  // governing body's faction name ('Democratic assembly') reaches them too; the faction ledger owns all three.
  { path: 'conflicts[].parties[]', kind: 'label', readable: false,
    why: 'a conflict party is a power faction\'s exact name since GS-2; the faction ledger rewrites it at both conflict homes' },
  { path: 'powerStructure.conflicts[].parties[]', kind: 'label', readable: false,
    why: 'the conflict mirror\'s party key, the same faction name, rewritten by the faction ledger with its twin above' },
  // RUNG1B-F7 (the walker over 120 soak records): three more homes of a FACTION name that
  // equals a house name for the governing-body forms, an office title, and a service label.
  ...CRISIS_CAST_HOMES.map((home) => ({ path: `${home}.stakes[].factionId`, kind: 'label', readable: false,
    why: 'a crisis stake keys on the FACTION name, owned by the faction rename ledger; it equals a house name only for the forms the power layer names after their body, for the reason the governingName row gives' })),
  { path: 'history.currentTensions[].factions[]', kind: 'label', readable: false,
    why: 'the tension party roster holds FACTION names, rewritten by the faction ledger; the same governing-body collision' },
  { path: 'availableServices.criminal[].name', kind: 'label', readable: false,
    why: 'the service label, not a handle, the equipment row\'s class: where it names a roster house it names a DIFFERENT house from the entry own institution field (the Black market bazaar service the Underground city provides, beside a Black market bazaar house; 10 of 10 roster-named entries over 240 soak records, RUNG1B-F7)' },
  ...INSTITUTION_HOMES.map((home) => ({ path: `${home}.role`, kind: 'label', readable: false,
    why: 'a character\'s office title, which can equal a house name (a Midwife beside a Midwife house); the handle is the institution field' })),
  { path: 'relationships[].npc1Role', kind: 'label', readable: false,
    why: 'the first end\'s office title on a relationship edge, copied from the character\'s role' },
  { path: 'relationships[].npc2Role', kind: 'label', readable: false,
    why: 'the second end\'s office title on that same edge' },
  { path: 'economicState.safetyProfile.compound.inst.names[]', kind: 'frozen-stamp', readable: false,
    why: 'the SECOND independent stamp, not an alias: economicState and safetyProfile each call getInstFlags, so the two arrays are never the same object. Aliased or duplicated stamps DECLARE ONCE PER PATH by design, because the walk addresses by path and a reloaded save has already split any alias' },
]);

/** @param {unknown} value @returns {value is StoredRecord} */
function isRecord(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

/** @param {unknown} value @returns {unknown[]|null} */
function listOf(value) {
  return Array.isArray(value) ? value : null;
}

/**
 * Resolve a DECLARED string path against a stored record, returning one SITE per
 * leaf it addresses. A site carries enough of its own lineage for either arm to
 * act: `owner`/`key` for a rewrite or a key delete, `holder`/`index` for a drop,
 * and `via` for the one row whose removal deletes the leaf's PARENT object.
 * @param {unknown} root @param {string} path @returns {Site[]}
 */
function resolveSites(root, path) {
  const segments = path.split('.');
  let frames = [{ node: root, holder: /** @type {unknown[]|null} */ (null), index: -1, via: /** @type {{ owner: StoredRecord, key: string }|null} */ (null) }];
  for (let step = 0; step < segments.length - 1; step += 1) {
    const segment = segments[step];
    const spread = segment.endsWith('[]');
    const key = spread ? segment.slice(0, -2) : segment;
    const next = [];
    for (const frame of frames) {
      if (!isRecord(frame.node)) continue;
      const value = frame.node[key];
      if (spread) {
        const rows = listOf(value);
        if (!rows) continue;
        for (let i = 0; i < rows.length; i += 1) next.push({ node: rows[i], holder: rows, index: i, via: null });
      } else if (value !== undefined && value !== null) {
        next.push({ node: value, holder: frame.holder, index: frame.index, via: { owner: frame.node, key } });
      }
    }
    frames = next;
  }
  const last = segments[segments.length - 1];
  const isList = last.endsWith('[]');
  const key = isList ? last.slice(0, -2) : last;
  const sites = [];
  for (const frame of frames) {
    if (!isRecord(frame.node)) continue;
    sites.push({ owner: frame.node, key, isList, holder: frame.holder, index: frame.index, via: frame.via });
  }
  return sites;
}

/**
 * The sites a DECLARED ROW addresses: its path's sites, kept only where the owner record
 * passes the row's `where` filter. Both the rename and the removal resolve a row through
 * this, so a filtered row can never be swept wider than it is renamed.
 * @param {unknown} root @param {SurfaceRow} row @returns {Site[]}
 */
function sitesOf(root, row) {
  const sites = resolveSites(root, row.path);
  const where = row.where;
  return where ? sites.filter((site) => site.owner[where.key] === where.equals) : sites;
}

/**
 * The row's DECLARED match. `exact` is trimmed on both sides and NOT case-folded:
 * a power-structure FACTION handle can be a case-variant of a house name, and
 * folding would rewrite it on an institution rename, which is a live bug.
 * @param {unknown} value @param {'exact'|'label'} match @param {string} oldName
 */
function matchesName(value, match, oldName) {
  if (typeof value !== 'string') return false;
  const held = value.trim();
  return match === 'label' ? held.toLowerCase() === oldName.toLowerCase() : held === oldName;
}

/**
 * The replacement this row writes, through the frozen form the row DECLARES.
 * An `exact` row carries no `rewrite` field at all, so the fallback is the only
 * place `verbatim` is ever named outside the map itself.
 * @param {SurfaceRow} row @param {string} newName @returns {string}
 */
function rewrittenName(row, newName) {
  return LABEL_REWRITE[row.rewrite || 'verbatim'](newName);
}

/**
 * Apply an institution rename across every surface in
 * `INSTITUTION_RENAME_SURFACES`. MUTATES the settlement it is HANDED, which the
 * caller already owns as a draft, and never reaches outside it.
 * @param {unknown} settlement @param {string} oldName @param {string} newName
 * @returns {{ changed: boolean, touched: string[] }}
 */
export function applyInstitutionRenameToSettlement(settlement, oldName, newName) {
  /** @type {string[]} */
  const touched = [];
  if (!isRecord(settlement) || !oldName || !newName || oldName === newName) return { changed: false, touched };
  for (const row of INSTITUTION_RENAME_SURFACES) {
    let moved = false;
    for (const site of sitesOf(settlement, row)) {
      if (site.isList) {
        const list = listOf(site.owner[site.key]);
        if (!list) continue;
        for (let i = 0; i < list.length; i += 1) {
          if (!matchesName(list[i], row.match, oldName)) continue;
          list[i] = rewrittenName(row, newName);
          moved = true;
        }
      } else if (matchesName(site.owner[site.key], row.match, oldName)) {
        site.owner[site.key] = rewrittenName(row, newName);
        moved = true;
      }
    }
    if (moved && !touched.includes(row.path)) touched.push(row.path);
  }
  // RUNG1B-F8: the DM's cast edit names a house by its name (`institution:` parts). It is a
  // DM edit, not a generated path, so it is walked by the edit layer's re-key rather than
  // declared as a row (factionRename.js :: rekeyCastEditsOfKind says why).
  for (const path of rekeyCastEditsOfKind(settlement, 'institution', oldName, newName)) if (!touched.includes(path)) touched.push(path);
  return { changed: touched.length > 0, touched };
}

/**
 * Build the minimal clone both immutable forms spread: only the top-level buckets
 * the settlement actually carries, so a rename never deep-copies the whole record.
 * @param {StoredRecord} settlement @returns {StoredRecord}
 */
export function cascadeDraftOf(settlement) {
  /** @type {StoredRecord} */
  const draft = {};
  for (const bucket of CASCADE_BUCKETS) {
    if (settlement[bucket] === undefined) continue;
    draft[bucket] = deepClone(settlement[bucket]);
  }
  return draft;
}

/**
 * The IMMUTABLE form: the touched buckets, deep-cloned, ready to spread.
 * @param {unknown} settlement @param {string} oldName @param {string} newName
 * @returns {{ changed: boolean, touched: string[], changes: StoredRecord, orphaned: OrphanNote[] }}
 */
export function institutionRenameChanges(settlement, oldName, newName) {
  if (!isRecord(settlement)) return { changed: false, touched: [], changes: {}, orphaned: [] };
  const draft = cascadeDraftOf(settlement);
  const { changed, touched } = applyInstitutionRenameToSettlement(draft, oldName, newName);
  if (!changed) return { changed: false, touched: [], changes: {}, orphaned: [] };
  return { changed: true, touched, changes: draft, orphaned: [] };
}

export { INSTITUTION_HOMES, isRecord, listOf, resolveSites, sitesOf, matchesName };
