/**
 * domain/display/galleryVeil.js — THE GALLERY VEIL (RULINGS-CROSS X-21, X-21b, X-21c, X-21d).
 *
 * The owner: "The DM can choose exactly which sentences or boxes or grouping are hidden
 * explicitly." This module is the veil's FOUNDATION, pure and headless: the address
 * grammar, the one default set, the resolver, and the projection. The curate UI that
 * writes deltas is a later lane (W2-VEIL-B); nothing here renders.
 *
 * NOT the civility veil. publicSafe.js `veilPublicPayload` masks flagged words in text;
 * this module REMOVES addressed facts from a public projection. Two different seams.
 *
 * ── THE ADDRESS GRAMMAR (the unit of hiding is an address, never text) ─────────────
 *   tab:<tabId>                    a grouping: a dossier tab (`tab:plot_hooks`)
 *   block:<position>               a grouping: a registered block/mount position
 *                                  (`block:defense.criminalStructure`)
 *   card:<kind>:<id>               a box. EXISTENCE IS PUBLIC (X-21b): a card is never
 *                                  hidden whole. A card-level DELTA is read as "every
 *                                  depth field of this card" and expands into field
 *                                  addresses; the card address itself never enters the
 *                                  hidden set, and the card's identity fields stay.
 *                                  ONE EXCEPTION, below (X-21e).
 *   field:<kind>:<id>:<field>      a sentence: one depth fact at its one home
 *   class:<kind>:<field>           a field-class master switch ("Secrets: hidden for
 *                                  everyone"); per-card field eyes are its exceptions
 *
 * ── THE IDENTITY FLOOR (never hidden; asserted, not hoped) ──────────────────────────
 * The settlement's own name, tier, population, config (culture, terrain: what the
 * place passage is composed from) and every card's identity fields (CARD_KINDS[k].floor)
 * have no address. `isHideable` refuses them, `resolveVeil` drops them, and `applyVeil`
 * never deletes them even if a malformed set names them.
 *
 * ── X-21e, THE ONE EXCEPTION TO THE EXISTENCE FLOOR (the chair, 2026-10-30) ──────────
 * A CRIMINAL OR CLANDESTINE HOUSE may be hidden WHOLE: an institution whose classifier
 * category is `criminal`, whose record declares a clandestine/hidden flag (the facets read
 * through facetOf), or which the catalog marks an illegal brokerage. For that class only,
 * `card:institution:<id>` is admitted (`isHideable(address, settlement)` checks the data;
 * `applyVeil` re-checks it), and it is hidden BY DEFAULT. Hiding it removes the card, its
 * service rows in every category, and every NPC's reference to it (the card's house,
 * `institution` — the people car's `{ kind: 'house', key }` or a legacy string — and
 * `linkedInstitutionIds` naming it; PEOPLE-5A: the two affiliation fields name powers, never a
 * house, since corruptionPass stopped writing a criminal house into `secondaryAffiliation`):
 * the floor yields for those references and nowhere else. A card delta on any
 * other house (and on every other kind) still reads as its depth, never the card.
 *
 * ── THE SECOND EXCEPTION TO THE EXISTENCE FLOOR (the owner's word of 2026-12-14, N-121 point 1 (a)) ──
 * A TIE OF DEBT OR OF LEVERAGE may be hidden WHOLE, and is BY DEFAULT: for that class only (`isHideableTie`),
 * `card:relationship:<id>` is admitted (`isHideable(address, settlement)` checks the data; `applyVeil` re-checks it).
 * Hiding it removes the tie, and the relationship the page leads with where the lead is that tie. EVERY TIE'S LINE OF
 * TENSION is hidden by default (`class:relationship:tension`). Each comes back whole when the maker lifts it, tie by
 * tie. A card delta on any other tie still reads as its depth, never the card.
 *
 * ── THE VEIL ONLY REMOVES (X-21 (d)) ────────────────────────────────────────────────
 * `applyVeil` takes an ALREADY-PROJECTED public settlement (toPublicSafe's output) and
 * only deletes from it. It never reads a source record, so no veil entry, delta or
 * "shown" eye can put back a field the projection did not already carry. The existing
 * "Reveal DM content" switch (gallery_share_dm, and its per-member form revealDm) stays
 * the one door to DM-only content.
 *
 * ── STORAGE (U3; migrations are the owner's hand) ───────────────────────────────────
 * A share's veil is a DELTA LIST against `defaultVeilFor`, stored inside the existing
 * `gallery_member_overrides` jsonb object under the reserved key VEIL_OVERRIDE_KEY. The
 * column's only constraint is "is an object" (migration 092), and the server reader
 * (093 `_gallery_apply_member_overrides`) only ever reads `overrides -> <npc key>`, so the
 * reserved key is inert server-side. The existing per-NPC overrides fold in as card-level
 * deltas: `revealDm:false` reads as a card-level hide of that NPC, and a card-level hide
 * of an NPC is written back as `revealDm:false` (one mechanism, read both ways), so the
 * DM-depth half of it is ALREADY enforced by the server today.
 *
 * Pure; never mutates its inputs.
 */

import { TEXT_EYE_REMOVERS } from '../editKit/textEyes.js'; import { dropCrisisParts, galleryMemberKey, pruneUserEdits, toPublicSafe } from './publicSafe.js';
import { deriveDefenseVulnerabilities } from './defenseDisplay.js';
import { entityIdFor, eventIdFor, slugifyEntity } from '../dossier/entityLinks.js';
import { deepClone } from '../clone.js'; import { GOVERNMENT_CARD, SEAT_HOME, dropCrisisDescription } from './governmentCard.js';
import { factionIdFromName } from '../../lib/entities.js';
import { cardHouseOf } from '../people/cardPowers.js';
import { brokerageLegalityOf } from '../../data/informationBrokerageTuning.js';
import { isCriminalInstitution, isClandestineInstitution, isHideableHouse } from '../people/cardVeil.js';
import { houseWorksProcessor, namesAnyOf, withholdComposedFields, withholdHiddenHousesInEconomy, withholdRolesAndLevers } from './veilWithheld.js';

/** @typedef {Record<string, unknown>} Rec */
/** @typedef {{ address: string, hidden: boolean }} VeilDelta */
/** @typedef {{ address: string, cls: string, reason: string }} VeilDefault */
/**
 * @typedef {{
 *   lists: ReadonlyArray<ReadonlyArray<string>>,
 *   idOf: (card: Rec) => string,
 *   floor: ReadonlyArray<string>,
 *   fields: Readonly<Record<string, ReadonlyArray<string>>>,
 * }} CardKind
 */

/** The reserved key inside gallery_member_overrides that carries the veil's deltas. */
export const VEIL_OVERRIDE_KEY = '$veil';
/**
 * The stored shape's version and the write-path bounds (a hand-crafted payload cannot
 * bloat the row). One frozen record, not tuning: a schema version and two storage caps.
 */
export const VEIL_LIMITS = Object.freeze({
  version: 1, maxDeltas: 2000, addressMax: 300,
  // X-24 (a): the frozen public copy a snapshot share stores. The thousand's largest
  // projection is 304,925 characters (full DM view; 187,792 closed); three times that.
  snapshotMaxChars: 1000000,
  // LL-8: the shortest removed text the veil looks for inside a composed sentence (a phrase,
  // never a single word: a personality trait is not a copy of anything).
  hiddenTextMin: 12,
});
export const VEIL_VERSION = VEIL_LIMITS.version;
export const VEIL_MAX_DELTAS = VEIL_LIMITS.maxDeltas;
const ADDRESS_MAX = VEIL_LIMITS.addressMax;

/** @param {unknown} v @returns {v is Rec} */
function isRec(v) {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

/** @param {unknown} v @returns {Rec[]} */
function recs(v) {
  return Array.isArray(v) ? v.filter(isRec) : [];
}

/** @param {unknown} v @returns {string} */
function str(v) {
  return typeof v === 'string' ? v : '';
}

/** The card's house: the people car's `institution: { kind: 'house', key }`, else a legacy string. */
function npcHouseOf(/** @type {Record<string, unknown>} */ npc) {
  return cardHouseOf(npc) || str(npc.institution);
}

/**
 * Read a dotted path to an array of records.
 * @param {Rec} root @param {ReadonlyArray<string>} path @returns {Rec[]}
 */
function listAt(root, path) {
  /** @type {unknown} */
  let cur = root;
  for (const seg of path) {
    if (!isRec(cur)) return [];
    cur = cur[seg];
  }
  return recs(cur);
}

/** @param {Rec} card @param {string} prefix @param {...unknown} parts @returns {string} */
function ownIdOr(card, prefix, ...parts) {
  const own = str(card.id);
  if (own) return own;
  return `${prefix}.${slugifyEntity(parts.map(p => (Array.isArray(p) ? p.join('-') : str(p))).filter(Boolean).join('-'))}`;
}

// ── THE CARD KINDS ────────────────────────────────────────────────────────────────
// Where each kind's cards live in a settlement, the id the veil addresses them by (the
// entity index's own convention wherever the index has one), the IDENTITY FLOOR (no
// eye, X-21b), and the DEPTH EYES (X-21b's ladder) mapped to the data keys they remove.
// A field address whose eye is not in the table removes the literal key of that name,
// unless the key is on the floor. Virtual eyes (`services`, `people`) are handled in
// applyVeil because their rows live outside the card.

/** @type {Readonly<Record<string, CardKind>>} */
export const CARD_KINDS = Object.freeze({
  npc: {
    // npcs[] plus the faction-roster copies (factionGrouping embeds the same records).
    lists: [['npcs'], ['powerStructure', 'factions', '*', 'members'], ['factions', '*', 'members']],
    // The gallery member-override key, so a card delta and a revealDm override agree.
    idOf: (card) => galleryMemberKey(card),
    // PEOPLE-5A (M-1b, M-2): the card's standing in the powers (`memberships`, ranked) is on the
    // floor where its two derived names were; the card's house (`institution`) stays a tie.
    floor: ['id', 'name', 'role', 'title', 'category', 'gender', 'presentation',
      'memberships', 'influence'],
    fields: {
      personality: ['personality'],
      physical: ['physical'],
      goals: ['goal', 'goals'],
      constraint: ['activeConstraint'],
      whereabouts: ['whereabouts', 'location', 'currentLocation'],
      secret: ['secret'],
      ties: ['relationships', 'institution', 'linkedInstitutionIds'],
      hooks: ['plotHooks'],
      // ALLEGIANCE-CAR1 (2026-11-08, design §8): + `allegiance`, the hidden allegiance; the retired mark's three keys
      // stay listed so a save the v2 -> v3 migration could not map (it keeps them, reported) is still veiled.
      corruption: ['allegiance', 'corrupt', 'corruptionVector', 'corruptTies'],
    },
  },
  institution: {
    // institutions[] plus the defence profile's copies of the same houses, filed by bucket
    // (`defenseProfile.institutions.<walls|garrison|…>[]`, LL-5): an eye that closes a
    // house's description closes it in both homes. A trailing '*' walks a record's lists.
    lists: [['institutions'], ['defenseProfile', 'institutions', '*']],
    idOf: (card) => entityIdFor('institution', card),
    floor: ['id', 'name', 'category', 'priorityCategory', 'catalogId', 'tier'],
    fields: {
      description: ['desc', 'description'],
      // What the house does, as the catalog declares it: its tags, facets and brokerage
      // service keys. A clandestine house's front is its name; this is its function.
      function: ['tags', 'facets', 'serviceKeys'],
      services: [],
      people: [],
    },
  },
  faction: {
    lists: [['powerStructure', 'factions'], ['factions']],
    idOf: (card) => factionIdFromName(str(card.faction) || str(card.name)) || ownIdOr(card, 'faction', card.name),
    floor: ['id', 'faction', 'name', 'category', 'power', 'rawPower', 'powerLabel', 'isGoverning'],
    fields: {
      description: ['desc', 'description', 'crisisNote'],
      goals: ['goals', 'goal', 'agenda'],
      conflicts: ['conflicts'],
      members: ['members'],
      capture: ['captureState'],
    },
  },
  government: GOVERNMENT_CARD, event: { // ONE 4: the government is a card kind of its own (governmentCard.js)
    lists: [['history', 'historicalEvents'], ['history', 'eventsTimeline']],
    idOf: (card) => eventIdFor(card) || ownIdOr(card, 'event', card.name),
    floor: ['id', 'name', 'title', 'type', 'templateType', 'yearsAgo', 'year', 'era', 'severity'],
    fields: {
      description: ['description', 'desc'],
      lastingEffects: ['lastingEffects'],
      hooks: ['plotHooks'],
    },
  },
  tension: {
    lists: [['history', 'currentTensions']],
    idOf: (card) => ownIdOr(card, 'tension', card.name || card.title || card.type),
    floor: ['id', 'name', 'title', 'type', 'factions', 'severity'],
    fields: {
      description: ['description', 'desc'],
      lastingEffects: ['lastingEffects'],
      hooks: ['plotHooks'],
    },
  },
  conflict: {
    lists: [['conflicts'], ['powerStructure', 'conflicts']],
    idOf: (card) => ownIdOr(card, 'conflict', card.parties, card.issue),
    floor: ['id', 'parties', 'issue', 'intensity'],
    fields: {
      stakes: ['stakes'],
      description: ['desc', 'description'],
      hooks: ['plotHooks'],
    },
  },
  relationship: {
    lists: [['relationships']],
    // PEOPLE-4 TIES (R-P7): the tie's ends are `from`/`to` (directed); the names keep their fields.
    idOf: (card) => ownIdOr(card, 'relationship', card.from || card.npc1Name, card.to || card.npc2Name, card.type),
    floor: ['id', 'type', 'typeName', 'strength', 'from', 'to', 'npc1Name', 'npc2Name', 'npc1Role', 'npc2Role'],
    fields: {
      tension: ['tension'],
      description: ['description'],
      hooks: ['plotHooks'],
    },
  },
});

/** Every identity-floor key of every card kind (never a hidden word, LL-8). */
const ANY_FLOOR_KEY = new Set(Object.values(CARD_KINDS).flatMap(k => k.floor));

/** The settlement's own identity floor (X-21b): never hidden, by any address. */
export const SETTLEMENT_FLOOR = Object.freeze(['id', 'name', 'tier', 'population', 'config']);

/**
 * Every card of a kind in a settlement (all its lists; faction-roster copies included).
 * @param {Rec} s @param {string} kind @returns {Rec[]}
 */
function cardsOf(s, kind) {
  const k = CARD_KINDS[kind];
  if (!k) return [];
  /** @type {Rec[]} */
  const out = [];
  for (const path of k.lists) {
    const star = path.indexOf('*');
    if (star < 0) { out.push(...(path === SEAT_HOME ? recs([recAt(s, 'powerStructure')?.seat]) : listAt(s, path))); continue; }
    if (star === path.length - 1) { out.push(...bucketsAt(s, path.slice(0, star)).flat()); continue; }
    for (const owner of listAt(s, path.slice(0, star))) out.push(...listAt(owner, path.slice(star + 1)));
  }
  return out; }

/**
 * The record lists held under a record's keys (the defence profile's buckets).
 * @param {Rec} root @param {ReadonlyArray<string>} path @returns {Rec[][]}
 */
function bucketsAt(root, path) {
  /** @type {unknown} */
  let cur = root;
  for (const seg of path) {
    if (!isRec(cur)) return [];
    cur = cur[seg];
  }
  return isRec(cur) ? Object.values(cur).map(recs) : [];
}

// ── THE GROUPINGS ─────────────────────────────────────────────────────────────────
// Each registered tab/block names the data it removes. A grouping whose display is
// DERIVED from identity facts (Defense's criminal-structure label reads institution
// names; the first-survey label reads nothing) cannot be made absent by deletion
// alone, so the projection also records the effective grouping list for the renderers —
// BESIDE the settlement (`VEILED_GROUPINGS`, read through `isVeiled` / `veilGroupingsOf`),
// never as a key on it: the generator writes no such key, and the observed-shape register
// refuses a reader of a key no producer writes. Grouping DEFAULTS are emitted STATICALLY, never from the
// data: the list a visitor can read names only what every share hides, plus the DM's
// own choices, and never betrays that a town had a thieves' guild.

/** Every key, at any depth, that carries hook text (the PRIVATE_KEY_RE `hook` token). */
const HOOK_KEY_RE = /hook/i;

/** @param {unknown} v @returns {unknown} */
function dropHookKeys(v) {
  if (Array.isArray(v)) return v.map(dropHookKeys);
  if (!isRec(v)) return v;
  /** @type {Rec} */
  const out = {};
  for (const [k, c] of Object.entries(v)) {
    if (HOOK_KEY_RE.test(k)) continue;
    out[k] = dropHookKeys(c);
  }
  return out; }

/** @param {Rec} s @param {string} key @returns {Rec|null} */
function recAt(s, key) {
  const v = s[key];
  return isRec(v) ? v : null;
}

/** @type {Readonly<Record<string, (s: Rec) => void>>} */
export const GROUPING_REMOVERS = Object.freeze({
  // X-21d: every plot hook. The tab's content IS the hook fields, wherever they sit.
  'tab:plot_hooks': (s) => {
    for (const k of Object.keys(s)) {
      if (SETTLEMENT_FLOOR.includes(k)) continue;
      if (HOOK_KEY_RE.test(k)) { delete s[k]; continue; }
      s[k] = dropHookKeys(s[k]);
    } dropCrisisParts(s); // a crisis's parts are kept back with the plot hooks (233's twin)
  },
  // X-21c: the criminal services category (classifier category `criminal`).
  'block:services.criminal': (s) => {
    const av = recAt(s, 'availableServices');
    if (av) delete av.criminal;
  },
  // X-21c: Defense's criminal architecture (DefenseTab CRIMINAL_MOUNT and the section's
  // safety-profile reads: criminalInstitutions, crimeTypes).
  'block:defense.criminalStructure': (s) => {
    const sp = recAt(recAt(s, 'economicState') || {}, 'safetyProfile');
    if (sp) { delete sp.criminalInstitutions; delete sp.crimeTypes; }
  },
  // X-21c: Power's capture reading (PowerTab UNDERSIDE_MOUNT: criminalCaptureState, the
  // per-faction and per-pair capture states, the black-market capture share).
  // 6i (LL-12 completed, the thirteenth chair): EVERY criminal income row (`isCriminal`, any
  // label, the generic ones too) belongs to this block: its sentence quotes the capture share
  // ("An estimated N% of economic activity flows through unofficial channels", and its weight
  // is that share), so it leaves with the share, here, by the same test. The block opened, the
  // house rule (veilWithheld.js) decides the house-labelled rows and the generic row is served.
  // No other row moves and no percentage is recomputed.
  'block:power.criminalUnderside': (s) => {
    const ps = recAt(s, 'powerStructure');
    if (ps) {
      delete ps.criminalCaptureState;
      for (const f of recs(ps.factions)) delete f.captureState;
      for (const p of recs(ps.factionRelationships)) delete p.captureState;
    }
    const es = recAt(s, 'economicState');
    const sp = recAt(es || {}, 'safetyProfile');
    if (sp) delete sp.blackMarketCapture;
    if (es && Array.isArray(es.incomeSources)) es.incomeSources = es.incomeSources.filter(r => !(isRec(r) && r.isCriminal === true));
  },
  // X-21c: defense vulnerabilities (DefenseTab's Vulnerabilities section reads exactly
  // the rows deriveDefenseVulnerabilities selects; the same predicate removes them).
  'block:defense.vulnerabilities': (s) => {
    if (!Array.isArray(s.structuralViolations)) return;
    const vuln = new Set(deriveDefenseVulnerabilities({ structuralViolations: recs(s.structuralViolations) }));
    s.structuralViolations = s.structuralViolations.filter(r => !vuln.has(/** @type {Rec} */ (r)));
  },
  // X-21c: rumors' DM truth and war truth-vs-belief. Both are campaign-ledger reads gated
  // off public/player renders (RumorsTab/WarTab includeGroundTruth); the campaign is not
  // on the public allowlist, so there is no settlement data to remove. Marker only.
  'block:rumors.dmTruth': () => {},
  'block:war.truthVsBelief': () => {},
  // X-21c: engine housekeeping.
  'block:housekeeping.structuralIssues': (s) => { delete s.structuralViolations; delete s.structuralSuggestions; },
  'block:housekeeping.coherenceNotes': (s) => { delete s.coherenceNotes; },
  'block:housekeeping.firstSurvey': () => {},
  'block:housekeeping.receipt': (s) => { delete s.generationCoherenceReceipt; },
  'block:housekeeping.decrees': (s) => { delete s.decrees; delete s.dmLayer; },
  // THE EYES OF THE SINGLE TEXTS (QUILLS 1, (f)): each text whole, at its one place in the record (domain/editKit/textEyes.js); in no default set
  ...TEXT_EYE_REMOVERS });

// ── THE HOUSE CLASSES (the defaults read them; X-21e admits their cards) ──────────

// FIX-PUBLIC-VEIL (2026-11-07, the chair's ruling, shape (a): one source for the fact): the three house
// predicates — isCriminalInstitution, isClandestineInstitution, isHideableHouse — moved byte for byte to
// src/domain/people/cardVeil.js, the module every writer of a card's `institution` stamps its veil bit from.

// ── ADDRESSES ─────────────────────────────────────────────────────────────────────

/**
 * Parse an address. Returns null for anything outside the grammar.
 * @param {unknown} address
 * @returns {{ type: 'tab'|'block', id: string }
 *   | { type: 'card', kind: string, id: string }
 *   | { type: 'field', kind: string, id: string, field: string }
 *   | { type: 'class', kind: string, field: string } | null}
 */
export function parseVeilAddress(address) {
  if (typeof address !== 'string' || !address || address.length > ADDRESS_MAX) return null;
  const i = address.indexOf(':');
  if (i <= 0) return null;
  const head = address.slice(0, i);
  const rest = address.slice(i + 1);
  if (!rest) return null;
  if (head === 'tab' || head === 'block') return { type: head, id: rest };
  if (head === 'class') {
    const j = rest.indexOf(':');
    if (j <= 0 || j === rest.length - 1) return null;
    return { type: 'class', kind: rest.slice(0, j), field: rest.slice(j + 1) };
  }
  if (head === 'card' || head === 'field') {
    const j = rest.indexOf(':');
    if (j <= 0) return null;
    const kind = rest.slice(0, j);
    const tail = rest.slice(j + 1);
    if (!tail) return null;
    if (head === 'card') return { type: 'card', kind, id: tail };
    // The id may itself contain ':' — the field is the LAST segment.
    const k = tail.lastIndexOf(':');
    if (k <= 0 || k === tail.length - 1) return null;
    return { type: 'field', kind, id: tail.slice(0, k), field: tail.slice(k + 1) };
  }
  return null; }

/**
 * May this address enter the hidden set? Groupings must be registered; card addresses
 * never (existence is public: a card-level DELTA expands to fields instead), EXCEPT a
 * criminal or clandestine institution's card (X-21e): with a settlement, the named house
 * must qualify; without one the grammar admits `card:institution:*` and `applyVeil`
 * enforces the class against the data. Field and class addresses must name a known kind
 * and a field off its identity floor.
 * @param {unknown} address
 * @param {unknown} [settlement]
 * @returns {boolean}
 */
export function isHideable(address, settlement) {
  const p = parseVeilAddress(address);
  if (!p) return false;
  if (p.type === 'field' || p.type === 'class') {
    if (p.kind === 'settlement') return false;
    const kind = CARD_KINDS[p.kind];
    if (!kind) return false;
    if (kind.floor.includes(p.field)) return false;
    const keys = kind.fields[p.field];
    if (keys && keys.some(k => kind.floor.includes(k))) return false;
    return true;
  }
  if (p.type === 'card') {
    if (p.kind === 'relationship') return settlement === undefined || cardsOf(isRec(settlement) ? settlement : {}, 'relationship').some(t => CARD_KINDS.relationship.idOf(t) === p.id && isHideableTie(t)); // N-121 (1)(a)
    if (p.kind !== 'institution') return false;
    if (settlement === undefined) return true;
    const s = isRec(settlement) ? settlement : {};
    return cardsOf(s, 'institution').some(i => CARD_KINDS.institution.idOf(i) === p.id && isHideableHouse(i));
  }
  return typeof address === 'string' && Object.prototype.hasOwnProperty.call(GROUPING_REMOVERS, address);
}

/**
 * THE SECOND EXCEPTION TO THE EXISTENCE FLOOR (N-121 point 1 (a)): a tie of debt or of leverage.
 * @param {unknown} tie @returns {boolean}
 */
export const isHideableTie = (/** @type {unknown} */ tie) => isRec(tie) && (tie.type === 'debtor_creditor' || tie.type === 'political');

/** @param {string} kind @param {string} id @returns {string[]} */
function cardDepthAddresses(kind, id) {
  const k = CARD_KINDS[kind];
  if (!k) return [];
  return Object.keys(k.fields).map(f => `field:${kind}:${id}:${f}`);
}

// ── THE ONE DEFAULT SET (X-21c as corrected by X-21d) ───────────────────────────────

/** The grouping addresses the default set always carries (static, data-independent). */
const STATIC_DEFAULT_GROUPINGS = Object.freeze([
  ['tab:plot_hooks', 'plot-hooks', 'X-21d: every plot hook is hidden by default'],
  ['block:services.criminal', 'criminal-services', 'X-21c: the criminal services category'],
  ['block:defense.criminalStructure', 'defense-criminal-architecture', "X-21c: Defense's criminal architecture"],
  ['block:power.criminalUnderside', 'power-capture', "X-21c: Power's capture reading"],
  ['block:defense.vulnerabilities', 'defense-vulnerabilities', 'X-21c: defense vulnerabilities and watch gaps'],
  ['block:rumors.dmTruth', 'rumor-truth', "X-21c: rumors' DM truth"],
  ['block:war.truthVsBelief', 'war-truth', 'X-21c: war truth versus belief'],
  ['block:housekeeping.structuralIssues', 'housekeeping', 'X-21c: engine housekeeping (structural issues)'],
  ['block:housekeeping.coherenceNotes', 'housekeeping', 'X-21c: engine housekeeping (coherence notes)'],
  ['block:housekeeping.firstSurvey', 'housekeeping', 'X-21c: engine housekeeping (first-survey warnings)'],
  ['block:housekeeping.receipt', 'housekeeping', 'X-21c: engine housekeeping (the generation receipt)'],
  ['block:housekeeping.decrees', 'housekeeping', 'X-21c: engine housekeeping (pending decrees)'],
]);


/**
 * One table, one row per default class. Each row derives its addresses from the DATA
 * (classifier category, declared facets, catalog service keys, present fields), never
 * from a label. Grouping rows are static (see GROUPING_REMOVERS). Order matters only for
 * the reason a shared address reports: the most specific class comes first (a whisper
 * market is reported as a covert brokerage, an underground network as clandestine, before
 * the general criminal row that also covers them).
 * @type {ReadonlyArray<{ cls: string, reason: string, select: (s: Rec) => string[] }>}
 */
export const DEFAULT_VEIL_RULES = Object.freeze([
  {
    cls: 'covert-brokerage',
    reason: 'X-21c: a covert information brokerage (the catalog marks it illegal: brokerage service keys plus the criminal tag)',
    select: (s) => recs(s.institutions).filter(i => brokerageLegalityOf(i) === 'illegal')
      .flatMap(i => [`card:institution:${CARD_KINDS.institution.idOf(i)}`,
        ...['description', 'function', 'services'].map(f => `field:institution:${CARD_KINDS.institution.idOf(i)}:${f}`)]),
  },
  {
    cls: 'clandestine-institution',
    reason: 'X-21c/X-21e: a clandestine or underground institution, hidden whole',
    select: (s) => recs(s.institutions).filter(isClandestineInstitution)
      .flatMap(i => [`card:institution:${CARD_KINDS.institution.idOf(i)}`,
        ...['description', 'function', 'services'].map(f => `field:institution:${CARD_KINDS.institution.idOf(i)}:${f}`)]),
  },
  {
    cls: 'criminal-institution',
    reason: "X-21c/X-21e: a criminal institution, hidden whole with its services and its people's membership (every part an eye)",
    select: (s) => recs(s.institutions).filter(isCriminalInstitution)
      .flatMap(i => [`card:institution:${CARD_KINDS.institution.idOf(i)}`,
        ...['description', 'function', 'services', 'people'].map(f => `field:institution:${CARD_KINDS.institution.idOf(i)}:${f}`)]),
  },
  {
    cls: 'criminal-faction',
    reason: "X-21c: a criminal faction's depth (members, goals, conflicts, description)",
    select: (s) => {
      const out = new Set();
      for (const path of CARD_KINDS.faction.lists) {
        for (const f of listAt(s, path)) {
          if (str(f.category).toLowerCase() !== 'criminal') continue;
          for (const field of ['members', 'goals', 'conflicts', 'description']) out.add(`field:faction:${CARD_KINDS.faction.idOf(f)}:${field}`);
        }
      }
      return [...out];
    },
  },
  {
    cls: 'npc-secret',
    reason: 'X-21c: NPC secrets',
    select: (s) => (recs(s.npcs).some(n => n.secret != null) ? ['class:npc:secret'] : []),
  },
  {
    cls: 'npc-corruption',
    reason: 'X-21c: NPC corruption and compromise flags',
    select: (s) => (recs(s.npcs).some(n => n.allegiance != null || n.corrupt != null || n.corruptionVector != null || n.corruptTies != null)
      ? ['class:npc:corruption'] : []),
  },
  {
    cls: 'plot-hooks',
    reason: 'X-21d: every hook field on a card',
    select: (s) => Object.keys(CARD_KINDS)
      .filter(kind => CARD_KINDS[kind].fields.hooks && cardsOf(s, kind).some(c => c.plotHooks != null))
      .map(kind => `class:${kind}:hooks`),
  },
  { cls: 'tie-debt-leverage', reason: 'N-121 (1)(a): a tie of debt or of leverage, hidden whole', select: (s) => cardsOf(s, 'relationship').filter(isHideableTie).map(t => `card:relationship:${CARD_KINDS.relationship.idOf(t)}`) },
  { cls: 'tie-tension', reason: 'N-121 (1)(a): every tie\'s line of tension', select: (s) => (cardsOf(s, 'relationship').some(t => t.tension != null) ? ['class:relationship:tension'] : []) },
]);

/**
 * The one default veil for a settlement (X-21d: no profiles). Static groupings plus the
 * data-derived class and field rows, deduplicated, each with its class and reason so the
 * curate preview can mark "hidden by default" apart from "hidden by you". Every default
 * is an eye, never a lock: a delta may flip any of them.
 * @param {unknown} settlement
 * @returns {VeilDefault[]}
 */
export function defaultVeilFor(settlement) {
  const s = isRec(settlement) ? settlement : {};
  /** @type {Map<string, VeilDefault>} */
  const out = new Map();
  for (const [address, cls, reason] of STATIC_DEFAULT_GROUPINGS) out.set(address, { address, cls, reason });
  for (const rule of DEFAULT_VEIL_RULES) {
    for (const address of rule.select(s)) {
      if (!out.has(address) && isHideable(address, s)) out.set(address, { address, cls: rule.cls, reason: rule.reason });
    }
  }
  return [...out.values()];
}

// ── RESOLVE ───────────────────────────────────────────────────────────────────────

/**
 * The prefix of a per-card EXCEPTION to a field-class master switch ("Secrets: hidden for
 * everyone", but this one card's secret shown). An exception only ever cancels a class
 * removal on one card; it can restore nothing the projection did not carry.
 */
export const VEIL_EXCEPTION_PREFIX = 'except:';

/**
 * The effective hidden set: the defaults, then each delta in order (hidden:true adds,
 * hidden:false removes). A card-level delta expands to that card's depth fields (the card
 * itself is never hidden). A field delta with hidden:false also records a per-card
 * exception (`except:field:…`) so it overrides a class switch on that card. Anything not
 * hideable (floor fields, unknown groupings, bad grammar) is dropped.
 * @param {ReadonlyArray<VeilDefault|string>|null|undefined} defaults
 * @param {ReadonlyArray<VeilDelta>|null|undefined} shareDeltas
 * @returns {Set<string>}
 */
export function resolveVeil(defaults, shareDeltas) {
  /** @type {Set<string>} */
  const hidden = new Set();
  for (const d of defaults || []) {
    const a = typeof d === 'string' ? d : d && d.address;
    if (isHideable(a)) hidden.add(/** @type {string} */ (a));
  }
  for (const delta of shareDeltas || []) {
    if (!delta || typeof delta.hidden !== 'boolean') continue;
    const p = parseVeilAddress(delta.address);
    if (!p) continue;
    // X-21e: an institution card stays a card address (applyVeil checks its class);
    // every other card delta reads as the card's depth.
    const targets = p.type === 'card' && p.kind !== 'institution' && p.kind !== 'relationship' ? cardDepthAddresses(p.kind, p.id) : [delta.address];
    for (const t of targets) {
      if (!isHideable(t)) continue;
      const isField = t.startsWith('field:');
      if (delta.hidden) {
        hidden.add(t);
        if (isField) hidden.delete(VEIL_EXCEPTION_PREFIX + t);
      } else {
        hidden.delete(t);
        if (isField) hidden.add(VEIL_EXCEPTION_PREFIX + t);
      }
    }
  }
  return hidden;
}

// ── APPLY ─────────────────────────────────────────────────────────────────────────

/**
 * The words a removed value states (LL-8 looks for them in the composed fields): its strings,
 * a list's strings, a record's own words. Never an identity: a record held in a removed list
 * (a faction's member copies) is another card, and no floor key of any kind is a hidden word.
 * @param {unknown} v @param {string[]} out
 */
function textsOf(v, out) {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) { for (const x of v) if (!isRec(x)) textsOf(x, out); }
  else if (isRec(v)) {
    for (const [k, x] of Object.entries(v)) if (!ANY_FLOOR_KEY.has(k)) textsOf(x, out);
  }
}

/**
 * @param {Rec} card @param {CardKind} kind @param {string} field
 * @param {string[]} [removed] collects the words the drop removes (LL-8 looks for them)
 */
function dropField(card, kind, field, removed) {
  const keys = kind.fields[field] || [field];
  for (const key of keys) {
    if (kind.floor.includes(key)) continue;
    if (removed && Object.prototype.hasOwnProperty.call(card, key)) textsOf(card[key], removed);
    delete card[key];
  }
}

/**
 * Project a public settlement through a veil: every hidden fact is ABSENT (deleted, not
 * blanked). Removal only; the identity floor and every card survive.
 *
 * The result carries `galleryVeil: { v, hidden }` listing the effective GROUPING
 * addresses (tabs and blocks) so renderers can drop a grouping whose display is derived
 * from identity facts. Field and class addresses are never listed: they act by absence,
 * and listing them would name what was there.
 *
 * @param {unknown} publicSettlement  toPublicSafe's output (never a raw record)
 * @param {Iterable<string>|null|undefined} veil  resolveVeil's output
 * @returns {Rec}
 */
export function applyVeil(publicSettlement, veil) {
  const s = /** @type {Rec} */ (deepClone(isRec(publicSettlement) ? publicSettlement : {}));
  const entries = [...(veil || [])];
  const hidden = entries.filter(a => isHideable(a));
  /** @type {Set<string>} field addresses a class switch must spare */
  const exceptions = new Set(entries
    .filter(a => typeof a === 'string' && a.startsWith(VEIL_EXCEPTION_PREFIX))
    .map(a => a.slice(VEIL_EXCEPTION_PREFIX.length))
    .filter(a => isHideable(a)));
  /** @type {Set<string>} institution ids named by a card address (X-21e) */
  const cardHides = new Set();
  /** @type {Set<string>} tie ids named by a card address (N-121 (1)(a)) */
  const tieHides = new Set();
  /** @type {string[]} */
  const groupings = [];
  /** @type {Map<string, Set<string>>} kind -> fields hidden on every card */
  const classes = new Map();
  /** @type {Map<string, Map<string, Set<string>>>} kind -> id -> fields */
  const fields = new Map();
  for (const a of hidden) {
    const p = parseVeilAddress(a);
    if (!p) continue;
    if (p.type === 'tab' || p.type === 'block') { groupings.push(a); continue; }
    if (p.type === 'card') { (p.kind === 'relationship' ? tieHides : cardHides).add(p.id); continue; }
    if (p.type === 'class') {
      if (!classes.has(p.kind)) classes.set(p.kind, new Set());
      /** @type {Set<string>} */ (classes.get(p.kind)).add(p.field);
      continue; }
    if (p.type === 'field') {
      if (!fields.has(p.kind)) fields.set(p.kind, new Map());
      const byId = /** @type {Map<string, Set<string>>} */ (fields.get(p.kind));
      if (!byId.has(p.id)) byId.set(p.id, new Set());
      /** @type {Set<string>} */ (byId.get(p.id)).add(p.field);
    }
  }

  // X-21e: a card-hidden house goes whole only when the data puts it in the class; any
  // other house named by a card address falls back to its depth eyes.
  const instKind = CARD_KINDS.institution;
  /** @type {Set<string>} names of houses removed whole */
  const goneHouses = new Set();
  /** @type {Set<string>} ids of houses removed whole */
  const goneIds = new Set();
  // LL-13 (6g): the records that go whole, decided ONCE here, before any eye acts. The
  // removal below and `hiddenHouses` read this set alone: the default set also closes such a
  // house's `function` eye, which deletes the very tags and facets a declared clandestine
  // house is recognised by, so asking `isHideableHouse` again after the eyes kept it served.
  /** @type {Set<Rec>} */
  const goneRecs = new Set();
  if (cardHides.size) {
    for (const inst of cardsOf(s, 'institution')) {
      const id = instKind.idOf(inst);
      if (!cardHides.has(id)) continue;
      if (isHideableHouse(inst)) {
        goneIds.add(id);
        goneRecs.add(inst);
        if (str(inst.name)) goneHouses.add(str(inst.name));
        continue;
      }
      if (!fields.has('institution')) fields.set('institution', new Map());
      const byId = /** @type {Map<string, Set<string>>} */ (fields.get('institution'));
      if (!byId.has(id)) byId.set(id, new Set());
      for (const f of Object.keys(instKind.fields)) /** @type {Set<string>} */ (byId.get(id)).add(f);
    }
  }

  // N-121 (1)(a): a card-hidden tie goes whole only when the data puts it in the class; any other tie, its depth.
  /** @type {Set<Rec>} */
  const goneTies = new Set();
  for (const tie of tieHides.size ? cardsOf(s, 'relationship') : []) {
    const id = CARD_KINDS.relationship.idOf(tie);
    if (!tieHides.has(id)) continue;
    if (isHideableTie(tie)) { goneTies.add(tie); continue; }
    const byId = /** @type {Map<string, Set<string>>} */ (fields.get('relationship') || fields.set('relationship', new Map()).get('relationship'));
    byId.set(id, new Set([...(byId.get(id) || []), ...Object.keys(CARD_KINDS.relationship.fields)]));
  }

  // Virtual institution eyes, read BEFORE any card is touched (ids derive from names).
  /** @type {Set<string>} */
  const servicesOf = new Set(goneHouses);
  /** @type {Set<string>} */
  const peopleOf = new Set();
  for (const inst of cardsOf(s, 'institution')) {
    const id = instKind.idOf(inst);
    const name = str(inst.name);
    const f = fields.get('institution')?.get(id);
    const cls = classes.get('institution');
    /** @param {string} eye @returns {boolean} */
    const veiled = (eye) => !!(f?.has(eye) || (cls?.has(eye) && !exceptions.has(`field:institution:${id}:${eye}`)));
    if (name && veiled('services')) servicesOf.add(name);
    if (name && veiled('people')) peopleOf.add(name);
  }

  // Cards: class switches, then per-card eyes. The words they remove are kept for LL-8.
  /** @type {string[]} */
  const removedTexts = [];
  for (const kindName of Object.keys(CARD_KINDS)) {
    const kind = CARD_KINDS[kindName];
    const cls = classes.get(kindName);
    const byId = fields.get(kindName);
    if (!cls && !byId) continue;
    for (const card of cardsOf(s, kindName)) {
      const id = kind.idOf(card);
      const own = byId?.get(id);
      for (const f of cls || []) {
        if (!exceptions.has(`field:${kindName}:${id}:${f}`)) dropField(card, kind, f, removedTexts);
      }
      for (const f of own || []) dropField(card, kind, f, removedTexts); if (kindName === 'government' && !('desc' in card)) dropCrisisDescription(card);
    }
  }

  // An institution's services: the rows in availableServices it offers.
  const av = recAt(s, 'availableServices');
  if (av && servicesOf.size) {
    for (const [cat, rows] of Object.entries(av)) {
      if (Array.isArray(rows)) av[cat] = rows.filter(r => !(isRec(r) && servicesOf.has(str(r.institution))));
    }
  }
  // An institution's people: the NPCs' links to it (the NPC cards themselves stay).
  if (peopleOf.size) {
    for (const npc of cardsOf(s, 'npc')) {
      if (peopleOf.has(npcHouseOf(npc))) delete npc.institution;
    }
  }
  // X-21e: a house removed whole takes its card and every membership reference to it.
  /** @type {Rec[]} the roster houses hidden whole for this audience (LL-7, LL-11) */
  const hiddenHouses = recs(s.institutions).filter(i => goneRecs.has(i));
  for (const h of hiddenHouses) for (const key of instKind.fields.description) textsOf(h[key], removedTexts);
  if (goneHouses.size || goneIds.size) {
    /** @param {unknown} i */
    const gone = (i) => isRec(i) && goneRecs.has(i);
    if (Array.isArray(s.institutions)) s.institutions = s.institutions.filter(i => !gone(i));
    // …and its copies in the defence profile's buckets (LL-5's second home).
    const buckets = recAt(recAt(s, 'defenseProfile') || {}, 'institutions');
    if (buckets) {
      for (const [b, rows] of Object.entries(buckets)) if (Array.isArray(rows)) buckets[b] = rows.filter(i => !gone(i));
    }
    for (const npc of cardsOf(s, 'npc')) {
      if (goneHouses.has(npcHouseOf(npc))) delete npc.institution;
      // A pre-car save names a criminal house in a string field of the card (the corruption tie the
      // old corruptionPass wrote): every string field naming a gone house goes with it, whatever its
      // key — the veil hides what it hid (PEOPLE-5A), the identity's id and name aside.
      for (const key of Object.keys(npc)) {
        if (key !== 'id' && key !== 'name' && typeof npc[key] === 'string' && goneHouses.has(npc[key])) delete npc[key];
      }
      if (Array.isArray(npc.linkedInstitutionIds)) {
        npc.linkedInstitutionIds = npc.linkedInstitutionIds.filter(v => !(goneIds.has(str(v)) || goneHouses.has(str(v))));
      }
    }
  }

  // N-121 (1)(a): a tie hidden whole leaves, and the lead where the lead is that tie (its names in order and its kind word)
  if (goneTies.size) {
    for (const tie of goneTies) for (const key of Object.values(CARD_KINDS.relationship.fields).flat()) textsOf(tie[key], removedTexts);
    const lead = recAt(s, 'prominentRelationship');
    if (lead && str(lead.npc1) && [...goneTies].some(t => str(t.npc1Name) === str(lead.npc1) && str(t.npc2Name) === str(lead.npc2) && str(t.typeName) === str(lead.type))) delete s.prominentRelationship;
    if (Array.isArray(s.relationships)) s.relationships = s.relationships.filter(t => !goneTies.has(/** @type {Rec} */ (t)));
  }

  // What the record ALSO states of what was just hidden (LL-8, LL-7, LL-11; veilWithheld.js).
  withholdComposedFields(s, removedTexts, VEIL_LIMITS.hiddenTextMin);
  // 6c: a chain a hidden house works (by the product's join) and no shown house works goes too.
  withholdHiddenHousesInEconomy(s, hiddenHouses, recs(s.institutions), { worksProcessor: houseWorksProcessor });
  withholdRolesAndLevers(s, hiddenHouses, cardsOf(s, 'npc'));

  // Groupings last (a tab remover sees the cards already trimmed).
  for (const g of groupings) GROUPING_REMOVERS[g](s);
  // THE VEIL ON STRINGS (STYLE-RULINGS-2 B10(a), SW-B7b item 2): a block hidden here drops the
  // rungs the owner's save shipped for it as TEXT, so the owner's later toggle needs no re-save.
  dropVeiledPublicProse(s, groupings, hiddenHouses);

  // VEIL-CURE: a string that names a house hidden whole, in any form the product prints for it, is withheld whole, whatever
  // wrote it (veilWithheld.js :: withholdStringsNamingHiddenHouses); before LL-2, so an edit entry of a withheld field leaves.
  withholdStringsNamingHiddenHouses(s, hiddenHouses.flatMap(houseFormsOf), recs(s.institutions).flatMap(houseFormsOf));

  // LL-2: an edit entry whose field the veil removed leaves with it (and the card's
  // `_authored` mark where no entry remains). The entries left are not touched here.
  pruneUserEdits(s);

  markVeiled(s, [...groupings].sort());
  VEILED_HOUSES.set(s, Object.freeze(hiddenHouses.flatMap(h => [str(h.name), str(h.id)]).filter(Boolean))); VEILED_HOUSE_FORMS.set(s, Object.freeze(hiddenHouses.flatMap(chronicleFormsOf)));
  return s; }

/**
 * Each hideable BLOCK whose display the public prose projection (`data.publicProse`, see
 * `publicProse.js`) also ships as text, mapped to the site and the rung keys it covers; `null`
 * keys drop the whole site. The block address IS the mount position the rungs draw at
 * (`defense.criminalStructure` is DefenseTab's CRIMINAL_MOUNT, `power.criminalUnderside` is
 * PowerTab's UNDERSIDE_MOUNT). The other hideable blocks ship no rung: the criminal services
 * category, the vulnerabilities and the housekeeping rows are data, and the rumor and war truths
 * are campaign-only reads that never reach the save's projection.
 * @type {Readonly<Record<string, Readonly<Record<string, readonly string[]|null>>>>}
 */
export const VEILED_PUBLIC_PROSE = Object.freeze({
  'block:defense.criminalStructure': Object.freeze({ 'defense:criminal': null }),
  'block:power.criminalUnderside': Object.freeze({
    'power:desk': Object.freeze(['legitimacyReading', 'captureReading', 'operationReading', 'gmAdvisory']),
  }),
});

/**
 * Drop the shipped rungs of every hidden block (in place, on applyVeil's own clone). A rung
 * another site aliased (`{'@': site}`) resolves to null once its target is gone, which is the
 * same text hidden; an alias held BY a hidden rung is dropped with it.
 * @param {Rec} s @param {readonly string[]} groupings @param {readonly Rec[]} [heldHouses] the houses held back whole ((TW), below)
 */
function dropVeiledPublicProse(s, groupings, heldHouses = []) {
  const blocks = recAt(recAt(s, 'publicProse') || {}, 'blocks');
  if (!blocks) return;
  dropHeldHouseLines(s, blocks, heldHouses, houseFormsOf); // (TW): the page twin, veilHeldHouseLines.js
  // an account shipped before the recent conflict left it (QUILLS 1) may hold that sentence: it leaves whole, until the next save ships it apart
  if (groupings.includes('block:power.conflict') && recAt(blocks, 'power:governance')?.conflict === undefined) delete blocks['power:governance']; for (const g of groupings) {
    for (const [site, keys] of Object.entries(VEILED_PUBLIC_PROSE[g] || {})) {
      if (!(site in blocks)) continue;
      if (keys === null) { delete blocks[site]; continue; }
      const rungs = recAt(blocks, site);
      if (rungs) for (const key of keys) delete rungs[key];
    }
  }
}

/**
 * The effective grouping list of every projected settlement, held beside the object
 * (a projection re-runs on every load, so the register lives exactly as long as the copy).
 * @type {WeakMap<object, readonly string[]>}
 */
const VEILED_GROUPINGS = new WeakMap();

/**
 * Record the groupings a projection removed. Exported so a server-projected payload
 * (the migration twin) can install its list on the client copy it arrives with.
 * @param {unknown} settlement @param {readonly string[]} hidden
 */
export function markVeiled(settlement, hidden) {
  if (!isRec(settlement) || !Array.isArray(hidden)) return;
  VEILED_GROUPINGS.set(settlement, Object.freeze(hidden.filter(h => typeof h === 'string')));
}

/**
 * The groupings veiled on this projected settlement (empty for an unveiled copy).
 * @param {unknown} settlement @returns {readonly string[]}
 */
export function veilGroupingsOf(settlement) {
  return (isRec(settlement) && VEILED_GROUPINGS.get(settlement)) || Object.freeze([]);
}

/**
 * LL-15 (6n): the names (and ids) of the houses this projection hid whole, held beside the
 * object as the groupings are (applyVeil writes it; `veilChronicle` reads it).
 * @type {WeakMap<object, readonly string[]>}
 */
const VEILED_HOUSES = new WeakMap();

/**
 * A house as the event registry PRINTS it in a chronicle line: `registry.js :: labelOf(targetId)`
 * (everything after the LAST full stop, first letter raised, underscores to spaces), the target
 * being the house's id or else its name (`affordanceManifest.js :: buildTargetOptions`). Mirrored,
 * not imported: registry.js is an edge-bundle input; pinned equal by the product's own line in
 * tests/security/ledgerLeakChronicle.test.js ("a hidden house whose name holds a full stop").
 * @param {string} target @returns {string}
 */
const printedAsTarget = (target) => (target.split('.').pop() || '').replace(/^[a-z]/, c => c.toUpperCase()).replace(/_/g, ' ').trim();

/**
 * A chronicle line's time (LL-18): `appliedAt`, else `timestamp` (a flavour line, or a replayed
 * event whose `appliedAt` is null); NaN when it has neither.
 * @param {Rec} e @returns {number}
 */
function chronicleTimeOf(e) {
  for (const v of [e.appliedAt, e.timestamp]) {
    const at = typeof v === 'string' ? Date.parse(v) : typeof v === 'number' ? v : NaN;
    if (Number.isFinite(at)) return at;
  }
  return NaN; }

/**
 * LL-15 (6n): THE PUBLIC CHRONICLE as the page may print it. The server answers the LIVE event
 * log beside the record (`chronicle`, migration 032), which the veil never read. (a) A line that
 * names a house this projection hid whole is withheld: LL-7's own matcher (`namesAnyOf`: whole
 * words, any case) over applyVeil's own `hiddenHouses`, tried on the line AS PRINTED (the roster
 * name, and the house as the registry prints it: `printedAsTarget`). (b) A frozen page drops every
 * line applied AFTER its copy was taken (`snapshotAt`, the share's own time), and (LL-18) every
 * line with no time at all (neither `appliedAt` nor `timestamp`: nothing says it is not later); a
 * live page keeps it. A frozen share with no time of its own drops nothing. Only houses: a person's
 * or a power's card closed for the audience keeps its floor (its name), so no line is withheld for
 * naming one. Nothing hidden and no freeze: the same entries, in order.
 * @template {object} E
 * @param {unknown} projected  the page's settlement (projectShareVeil's output)
 * @param {ReadonlyArray<E>} chronicle  the allowlisted entries
 * @param {string | null} [snapshotAt]
 * @returns {E[]}
 */
export function veilChronicle(projected, chronicle, snapshotAt = null) {
  const hidden = (isRec(projected) && VEILED_HOUSES.get(projected)) || [];
  const names = namesAnyOf([...hidden, ...hidden.map(printedAsTarget), ...((isRec(projected) && VEILED_HOUSE_FORMS.get(projected)) || [])]); // (FORMS): 227's two
  const cut = typeof snapshotAt === 'string' ? Date.parse(snapshotAt) : NaN;
  return chronicle.filter((entry) => {
    const e = /** @type {Rec} */ (entry);
    if (names(e.narrativeSummary)) return false;
    if (!Number.isFinite(cut)) return true;
    const at = chronicleTimeOf(e);
    return Number.isFinite(at) && at <= cut;
  });
}

/**
 * Is a grouping veiled on this projected settlement? (For renderers of derived blocks.)
 * @param {unknown} settlement @param {string} address @returns {boolean}
 */
export function isVeiled(settlement, address) {
  return veilGroupingsOf(settlement).includes(address);
}

// ── STORAGE (inside gallery_member_overrides) ───────────────────────────────────────

/**
 * Clamp a raw delta list: grammar-valid addresses, boolean hidden, bounded, last write
 * per address wins (order kept).
 * @param {unknown} raw
 * @returns {VeilDelta[]}
 */
export function clampVeilDeltas(raw) {
  if (!Array.isArray(raw)) return [];
  /** @type {Map<string, boolean>} */
  const byAddress = new Map();
  for (const d of raw) {
    if (!isRec(d) || typeof d.hidden !== 'boolean') continue;
    if (!parseVeilAddress(d.address)) continue;
    const a = /** @type {string} */ (d.address);
    byAddress.delete(a);
    byAddress.set(a, d.hidden);
  }
  return [...byAddress].slice(-VEIL_MAX_DELTAS).map(([address, hidden]) => ({ address, hidden }));
}

/**
 * Read a share's veil from its gallery_member_overrides object. `marked` is false for a
 * share exported before the veil existed: such a share is projected exactly as before
 * (no defaults are imposed on a page the owner already published). For a marked share the
 * deltas are the stored list plus each `revealDm:false` member read as a card-level hide.
 * @param {unknown} memberOverrides
 * @returns {{ marked: boolean, deltas: VeilDelta[] }}
 */
export function readShareVeil(memberOverrides) {
  if (!isRec(memberOverrides)) return { marked: false, deltas: [] };
  const stored = memberOverrides[VEIL_OVERRIDE_KEY];
  if (!isRec(stored)) return { marked: false, deltas: [] };
  /** @type {VeilDelta[]} */
  const cardDeltas = [];
  for (const [key, ov] of Object.entries(memberOverrides)) {
    if (key === VEIL_OVERRIDE_KEY || !isRec(ov)) continue;
    if (ov.revealDm === false) cardDeltas.push({ address: `card:npc:${key}`, hidden: true });
  }
  return { marked: true, deltas: [...cardDeltas, ...clampVeilDeltas(stored.deltas)] };
}

/**
 * Write a delta list into a gallery_member_overrides object (a new object; the input is
 * not mutated). NPC card-level deltas go to the member's `revealDm` (hidden:true writes
 * revealDm:false, which the server's 093 splice already enforces; hidden:false clears a
 * revealDm:false), everything else into the reserved key. Writing marks the share.
 * The share's mode record (X-24: mode, the publish time, the snapshot copy) is carried
 * forward from the input unless `mode` names a change; `snapshot: null` drops the copy.
 * @param {unknown} memberOverrides
 * @param {ReadonlyArray<VeilDelta>} deltas
 * @param {{ mode?: string, at?: string, snapshot?: Rec|null }} [mode]
 * @returns {Rec}
 */
export function writeShareVeil(memberOverrides, deltas, mode = {}) {
  /** @type {Rec} */
  const out = {};
  if (isRec(memberOverrides)) {
    for (const [k, v] of Object.entries(memberOverrides)) {
      if (k !== VEIL_OVERRIDE_KEY && isRec(v)) out[k] = { ...v };
    }
  }
  /** @type {VeilDelta[]} */
  const rest = [];
  for (const d of clampVeilDeltas(deltas)) {
    const p = parseVeilAddress(d.address);
    if (p && p.type === 'card' && p.kind === 'npc') {
      const entry = isRec(out[p.id]) ? { .../** @type {Rec} */ (out[p.id]) } : {};
      if (d.hidden) entry.revealDm = false;
      else if (entry.revealDm === false) delete entry.revealDm;
      if (Object.keys(entry).length) out[p.id] = entry; else delete out[p.id];
      continue;
    }
    rest.push(d);
  }
  const prior = readShareMode(memberOverrides);
  const next = clampShareMode({
    mode: mode.mode !== undefined ? mode.mode : prior.mode,
    at: mode.at !== undefined ? mode.at : prior.at,
    snapshot: mode.snapshot !== undefined ? mode.snapshot : prior.snapshot,
  });
  out[VEIL_OVERRIDE_KEY] = { v: VEIL_VERSION, deltas: rest, ...next };
  return out; }

// ── SNAPSHOT OR LIVE (X-24) ─────────────────────────────────────────────────────────
// SNAPSHOT (the default) freezes the public copy at export, with its time; the reader
// renders that copy until the DM refreshes it. LIVE renders the saved row, which every
// save and every advance already rewrites (saves.js :: supabaseUpdate writes `data`; the
// campaign advance persists each member through campaignSliceShared's savesService.update),
// so the reader is the republish and needs no second write. Both run the same projection
// and the same veil; only the source differs. The record rides the reserved key until the
// owner's migration gives it columns (the SQL draft).

/** The two modes, the first the default. */
export const VEIL_MODES = Object.freeze(['snapshot', 'live']);

/**
 * Clamp a share's mode record: a known mode, an ISO-shaped time, a bounded snapshot copy
 * (dropped whole when over VEIL_LIMITS.snapshotMaxChars, never truncated). Keys with no
 * valid value are omitted.
 * @param {unknown} raw
 * @returns {{ mode?: string, at?: string, snapshot?: Rec }}
 */
export function clampShareMode(raw) {
  /** @type {{ mode?: string, at?: string, snapshot?: Rec }} */
  const out = {};
  if (!isRec(raw)) return out;
  if (typeof raw.mode === 'string' && VEIL_MODES.includes(raw.mode)) out.mode = raw.mode;
  if (typeof raw.at === 'string' && raw.at.length <= 40 && !Number.isNaN(Date.parse(raw.at))) out.at = raw.at;
  if (out.mode === 'snapshot' && isRec(raw.snapshot)) {
    let size = Infinity;
    try { size = JSON.stringify(raw.snapshot).length; } catch { /* unserialisable: dropped */ }
    if (size <= VEIL_LIMITS.snapshotMaxChars) out.snapshot = raw.snapshot;
  }
  return out; }

/**
 * Read a share's mode record. `mode` is null for a share exported before X-24 (the reader
 * then renders the saved row, as it always has).
 * @param {unknown} memberOverrides
 * @returns {{ mode: string|null, at: string|null, snapshot: Rec|null }}
 */
export function readShareMode(memberOverrides) {
  const stored = isRec(memberOverrides) ? memberOverrides[VEIL_OVERRIDE_KEY] : null;
  const m = clampShareMode(stored);
  return { mode: m.mode || null, at: m.at || null, snapshot: m.snapshot || null };
}

/**
 * The public copy a share publishes: the SAME projection the gallery reader runs on the
 * saved row (toPublicSafe with the DM door and the per-member overrides), before the veil.
 * A snapshot freezes exactly this; the reader veils it at view time, so the DM's eyes keep
 * working on a frozen copy and an un-hidden fact comes back without a refresh.
 * @param {unknown} settlement  the raw saved settlement
 * @param {{ shareDm?: boolean, memberOverrides?: unknown }} [opts]
 * @returns {Rec}
 */
export function galleryPayloadFor(settlement, { shareDm = false, memberOverrides = null } = {}) {
  return /** @type {Rec} */ (toPublicSafe(settlement, {
    full: shareDm === true,
    memberOverrides: isRec(memberOverrides)
      ? /** @type {Record<string, { revealDm?: boolean, allowImport?: boolean }>} */ (memberOverrides) : null,
  }));
}

/**
 * LL-6 (as amended): THE HELD COPY CLAMPED TO THE SWITCH. A snapshot frozen while "Reveal
 * DM-private content" was on is the whole DM view; once the switch is off, the copy the row
 * keeps must be no wider than a public freeze. With the switch off this returns the
 * overrides with the HELD snapshot passed through its own public projection
 * (`galleryPayloadFor(held, { shareDm: false, memberOverrides })`): the frozen moment, `at`,
 * the mode, the deltas and every member entry are kept; the copy is NEVER re-taken from the
 * town of today. A copy already no wider comes back as the very same overrides object.
 * With the switch on, the overrides are returned as held (as master writes them).
 * The server's read (`_gallery_public_member_overrides`, migration 204) is the twin.
 * @param {unknown} memberOverrides  the share's gallery_member_overrides
 * @param {boolean} shareDm  the row's gallery_share_dm as it will be saved
 * @returns {unknown}
 */
export function clampHeldSnapshot(memberOverrides, shareDm) {
  if (shareDm === true || !isRec(memberOverrides)) return memberOverrides;
  const stored = memberOverrides[VEIL_OVERRIDE_KEY];
  if (!isRec(stored) || !isRec(stored.snapshot)) return memberOverrides;
  const clamped = galleryPayloadFor(stored.snapshot, { shareDm: false, memberOverrides });
  if (JSON.stringify(clamped) === JSON.stringify(stored.snapshot)) return memberOverrides;
  return { ...memberOverrides, [VEIL_OVERRIDE_KEY]: { ...stored, snapshot: clamped } };
}

// ── CURATE (X-21 (e), X-21b): the model the curate screen draws ───────────────────────

/**
 * The curate screen's sections in the dossier's tab order (TAB_GROUPS, X-17; the search's
 * SEARCH_TAB_ORDER follows the same order, X-25c), engine housekeeping last. Each names the
 * groupings it owns, its FIELD-CLASS MASTER SWITCHES (X-21b: "Secrets: hidden for
 * everyone", per-card eyes the exceptions), and the card kinds whose boxes it lists.
 * @type {ReadonlyArray<{ id: string, label: string, groupings: ReadonlyArray<readonly [string, string]>, switches: ReadonlyArray<readonly [string, string]>, kinds: ReadonlyArray<string> }>}
 */
export const CURATE_SECTIONS = Object.freeze([ { id: 'overview', label: 'Overview', kinds: [], switches: [], groupings: [['block:overview.arrival', 'The arrival scene'], ['block:overview.pressure', 'The pressure line'], ['block:overview.origin', 'Settlement origin']] },
  { id: 'plot_hooks', label: 'Plot Hooks', kinds: [],
    groupings: [['tab:plot_hooks', 'The Plot Hooks tab']],
    switches: [['class:npc:hooks', 'Hooks on people'], ['class:event:hooks', 'Hooks on events'], ['class:tension:hooks', 'Hooks on tensions'],
      ['class:conflict:hooks', 'Hooks on conflicts'], ['class:relationship:hooks', 'Hooks on ties']] },
  // THE OWNER, 2026-11-01 (ODQ §934.103): Institutions first, then Services, as the strip runs.
  { id: 'institutions', label: 'Institutions', kinds: ['institution'], groupings: [],
    switches: [['class:institution:description', 'Descriptions'], ['class:institution:services', 'Services offered'], ['class:institution:people', 'People']] },
  { id: 'services', label: 'Services', kinds: [], switches: [],
    groupings: [['block:services.criminal', 'Criminal services']] },
  { id: 'power', label: 'Power', kinds: ['faction', 'conflict'],
    groupings: [['block:power.criminalUnderside', 'The capture reading'], ['block:power.conflict', 'The recent conflict'], ['block:power.ties', 'Ties between the powers']],
    switches: [['class:faction:goals', 'Powers\' goals'], ['class:faction:conflicts', 'Powers\' quarrels'], ['class:faction:members', 'Powers\' members'],
      ['class:conflict:stakes', 'Conflict stakes']] },
  { id: 'defense', label: 'Defense', kinds: [], switches: [],
    groupings: [['block:defense.criminalStructure', 'Criminal architecture'], ['block:defense.vulnerabilities', 'Vulnerabilities and watch gaps'], ['block:defense.guard', 'Guard assessment'], ['block:defense.order', 'Public order']] },
  { id: 'npcs', label: 'NPCs', kinds: ['npc'], groupings: [],
    switches: [['class:npc:personality', 'Personalities'], ['class:npc:goals', 'Goals'], ['class:npc:constraint', 'Constraints'],
      ['class:npc:whereabouts', 'Whereabouts'], ['class:npc:secret', 'Secrets'], ['class:npc:corruption', 'Corruption'], ['class:npc:ties', 'Ties']] },
  { id: 'relationships', label: 'Relationships', kinds: ['relationship'], groupings: [],
    switches: [['class:relationship:tension', 'Tension lines']] },
  { id: 'history', label: 'History', kinds: ['event', 'tension'], groupings: [['block:history.founding', 'Founding'], ['block:history.character', 'The line in quotes']],
    switches: [['class:event:description', 'Event descriptions'], ['class:event:lastingEffects', 'Lasting effects'], ['class:tension:description', 'Tension descriptions']] },
  { id: 'rumors', label: 'Rumors & News', kinds: [], switches: [],
    groupings: [['block:rumors.dmTruth', 'What the DM knows to be true']] },
  { id: 'war', label: 'War', kinds: [], switches: [],
    groupings: [['block:war.truthVsBelief', 'Truth versus belief']] },
  { id: 'housekeeping', label: 'Checks and records', kinds: [], switches: [],
    groupings: [['block:housekeeping.structuralIssues', 'Structural issues'], ['block:housekeeping.coherenceNotes', 'Coherence notes'],
      ['block:housekeeping.firstSurvey', 'First-survey warnings'], ['block:housekeeping.receipt', 'Generation receipt'],
      ['block:housekeeping.decrees', 'Pending decrees']] },
]);

/** The words an eye carries for each depth field (X-21b's ladder). @type {Readonly<Record<string, string>>} */
const FIELD_LABELS = Object.freeze({
  personality: 'Personality', physical: 'Appearance', goals: 'Goals', constraint: 'Constraint', whereabouts: 'Whereabouts',
  secret: 'Secret', ties: 'Ties', hooks: 'Hooks', corruption: 'Corruption', description: 'Description', function: 'Function',
  services: 'Services', people: 'People', conflicts: 'Conflicts', members: 'Members', capture: 'Capture',
  lastingEffects: 'Lasting effects', stakes: 'Stakes', tension: 'Tension',
});

/**
 * Depth fields a grouping already removes on every card (Power's capture reading deletes
 * each faction's captureState): the grouping's eye speaks for them, so no card eye is drawn.
 */
const GROUPING_OWNED_FIELDS = Object.freeze(new Set(['faction:capture']));

/** @param {Rec} card @param {string} kind @returns {string} */
function cardName(card, kind) {
  if (kind === 'faction') return str(card.faction) || str(card.name);
  if (kind === 'conflict') return [Array.isArray(card.parties) ? card.parties.map(str).filter(Boolean).join(' and ') : '', str(card.issue)].filter(Boolean).join(': ');
  if (kind === 'relationship') return [str(card.npc1Name), str(card.npc2Name)].filter(Boolean).join(' and ') || str(card.typeName) || str(card.type);
  return str(card.name) || str(card.title) || str(card.type);
}

/** @param {unknown} v @returns {string} */
function excerptOf(v) {
  /** @type {string} */
  let text;
  if (typeof v === 'string') text = v;
  else if (typeof v === 'number' || typeof v === 'boolean') text = String(v);
  else if (Array.isArray(v)) {
    const words = v.map(x => (typeof x === 'string' ? x : isRec(x) ? str(x.name) || str(x.text) || str(x.what) : '')).filter(Boolean);
    text = words.length ? words.join(' · ') : `${v.length}`;
  } else if (isRec(v)) text = Object.values(v).filter(x => typeof x === 'string').join(' · ');
  else text = '';
  return text.length > 140 ? `${text.slice(0, 139).trimEnd()}…` : text;
}

/**
 * Is an address hidden under an effective set? A field reads its own address, then its
 * class switch unless the card holds an exception.
 * @param {Set<string>} hidden @param {string} address @returns {boolean}
 */
export function isAddressHidden(hidden, address) {
  if (hidden.has(address)) return true;
  const p = parseVeilAddress(address);
  if (!p || p.type !== 'field') return false;
  return hidden.has(`class:${p.kind}:${p.field}`) && !hidden.has(VEIL_EXCEPTION_PREFIX + address);
}

/**
 * Flip one eye. The address's delta is replaced; when the flipped state is what the
 * defaults (and the other deltas) already give, the delta is dropped, so a list returned to
 * the defaults is empty again ("changes nothing until touched").
 * @param {ReadonlyArray<VeilDelta>|null|undefined} deltas
 * @param {string} address
 * @param {ReadonlyArray<VeilDefault|string>} defaults
 * @returns {VeilDelta[]}
 */
export function toggleVeilDelta(deltas, address, defaults) {
  const all = clampVeilDeltas(deltas);
  const rest = all.filter(d => d.address !== address);
  const want = !isAddressHidden(resolveVeil(defaults, all), address);
  const baseline = isAddressHidden(resolveVeil(defaults, rest), address);
  return baseline === want ? rest : [...rest, { address, hidden: want }];
}

/**
 * The curate screen's model: every section in tab order with its grouping eyes, its master
 * switches (only for a field some card carries), and its boxes with their depth eyes (only
 * for a field the visitor's copy carries: the veil only removes, so an eye on an absent
 * field would be noise). Identity fields carry no eye; a criminal or clandestine house
 * carries a card eye (X-21e). Each eye reports `hidden` and `defaultHidden`, so the screen
 * marks "hidden by default" apart from "hidden by you". `lines` is the hidden-items list
 * (plain lines; a field hidden by its class switch or its card is said once, by the switch
 * or the card) and its length is the counter.
 * @param {unknown} publicSettlement  galleryPayloadFor's output (before the veil)
 * @param {ReadonlyArray<VeilDelta>|null|undefined} deltas
 */
export function curateModelFor(publicSettlement, deltas) {
  const s = isRec(publicSettlement) ? publicSettlement : {};
  const defaults = defaultVeilFor(s);
  const now = resolveVeil(defaults, deltas);
  const base = resolveVeil(defaults, []);
  /** @param {string} address */
  const eye = (address) => ({ address, hidden: isAddressHidden(now, address), defaultHidden: isAddressHidden(base, address) });
  /** @type {Array<{ address: string, text: string, byDefault: boolean }>} */
  const lines = [];
  /** @param {{ address: string, hidden: boolean, defaultHidden: boolean }} e @param {string} text */
  const note = (e, text) => { if (e.hidden) lines.push({ address: e.address, text, byDefault: e.defaultHidden }); };

  const services = recAt(s, 'availableServices') || {};
  const offered = new Set(Object.values(services).flatMap(rows => recs(rows).map(r => str(r.institution))).filter(Boolean));
  const staffed = new Set(recs(s.npcs).map(n => str(n.institution)).filter(Boolean));
  /** @param {Rec} card @param {string} kind @param {string} field @returns {unknown} */
  const valueOf = (card, kind, field) => {
    if (kind === 'institution' && field === 'services') return offered.has(str(card.name)) ? 'Its rows on the Services tab' : undefined;
    if (kind === 'institution' && field === 'people') return staffed.has(str(card.name)) ? 'Its people on their cards' : undefined;
    for (const key of CARD_KINDS[kind].fields[field] || []) {
      const v = card[key];
      if (v != null && !(Array.isArray(v) && !v.length) && v !== '') return v;
    }
    return undefined;
  };

  const sections = CURATE_SECTIONS.map((sec) => {
    const groupings = sec.groupings.map(([address, label]) => {
      const e = { ...eye(address), label };
      note(e, label);
      return e;
    });
    /** @type {Set<string>} switch addresses some card can use */
    const usable = new Set();
    const cards = sec.kinds.flatMap((kind) => {
      const k = CARD_KINDS[kind];
      /** @type {Set<string>} */
      const seen = new Set();
      return listAt(s, k.lists[0]).flatMap((card) => {
        const id = k.idOf(card);
        if (!id || seen.has(id)) return [];
        seen.add(id);
        const name = cardName(card, kind) || id;
        const whole = kind === 'institution' && isHideableHouse(card) ? eye(`card:institution:${id}`)
          : kind === 'relationship' && isHideableTie(card) ? eye(`card:relationship:${id}`) : null; // N-121 (1)(a)
        const eyes = Object.keys(k.fields).flatMap((field) => {
          if (GROUPING_OWNED_FIELDS.has(`${kind}:${field}`)) return [];
          const v = valueOf(card, kind, field);
          if (v === undefined) return [];
          usable.add(`class:${kind}:${field}`);
          return [{ ...eye(`field:${kind}:${id}:${field}`), field, label: FIELD_LABELS[field] || field, text: excerptOf(v) }];
        });
        if (!whole && !eyes.length) return [];
        return [{ kind, id, name, whole, eyes }];
      }); });
    const switches = sec.switches.filter(([address]) => usable.has(address)).map(([address, label]) => {
      const e = { ...eye(address), label };
      note(e, `${label}: hidden for everyone`);
      return e;
    });
    for (const c of cards) {
      if (c.whole?.hidden) { note(c.whole, `${c.name}: hidden whole`); continue; }
      for (const e of c.eyes) {
        if (!e.hidden) continue;
        if (now.has(`class:${c.kind}:${e.field}`) && !now.has(e.address)) continue;
        note(e, `${c.name}: ${e.label.toLowerCase()}`);
      }
    }
    return { id: sec.id, label: sec.label, groupings, switches, cards };
  });
  return { sections, lines, count: lines.length, defaults };
}

/**
 * The share's projected settlement: defaults derived from the projection itself, the
 * stored deltas, applied. An unmarked (pre-veil) share is returned unchanged.
 * @param {Rec} publicSettlement  toPublicSafe's output
 * @param {unknown} memberOverrides  the share row's gallery_member_overrides
 * @param {{ pressed?: boolean, full?: boolean }} [opts] B2: the read's `pressed` and the switch at No (the page's `full`)
 * @returns {Rec}
 */
export function projectShareVeil(publicSettlement, memberOverrides, { pressed = false, full = false } = {}) {
  const { marked, deltas } = readShareVeil(memberOverrides);
  if (!marked) return withVeilMarksOf(publicSettlement, withoutPowersWants(withPrintedFigures(publicSettlement))); // FIGURES: every share a players' page prints is a share of its rows; JOIN CURES 3: no powers' wants
  // B2 (EDIT MODE 10): on a copy pressed under the new rules with the switch at No, the default rows that hold back what the switch
  // governs give way (isSwitchGovernedDefault); every other default row stands; a written hide still hides. Else, as it stands.
  const defaults = pressed && full ? defaultVeilFor(publicSettlement).filter((d) => !isSwitchGovernedDefault(d.address)) : defaultVeilFor(publicSettlement);
  const cut = closedPeopleCut(applyVeil(publicSettlement, resolveVeil(defaults, deltas)), memberOverrides); const veiled = withVeilMarksOf(cut, seatCut(cut, deltas)); return withVeilMarksOf(veiled, withoutPowersWants(withPrintedFigures(veiled)));
}

/**
 * B2 (EDIT MODE 10): the default rows that hold back what the secrets switch governs, and no other: people's secrets
 * (`class:npc:secret`), their corruption (`class:npc:corruption`), the hooks of every kind (`class:<kind>:hooks`) and the plot
 * hooks' tab (`tab:plot_hooks`). @param {string} address @returns {boolean}
 */
export function isSwitchGovernedDefault(address) {
  return address === 'class:npc:secret' || address === 'class:npc:corruption' || address === 'tab:plot_hooks'
    || /^class:[a-z]+:hooks$/.test(String(address));
}
import { seatCut } from '../seat/readerFace.js'; import { withPrintedFigures } from './printedFigures.js'; // ONE 4; FIGURES: the players' projection's end; at the end, so no cited line moves

/**
 * THE VEIL'S MARKS GO WITH THE PAGE (FIGURES): what the veil hid is recorded against the record it returned (the groupings,
 * and the houses a chronicle withholds), so a copy made after it carries the same marks. @template T
 * @param {unknown} from the record the veil returned @param {T} to the page's record @returns {T}
 */
function withVeilMarksOf(from, to) {
  if (to === from || !isRec(from) || !isRec(to)) return to;
  const groupings = VEILED_GROUPINGS.get(from);
  if (groupings) VEILED_GROUPINGS.set(to, groupings);
  const houses = VEILED_HOUSES.get(from);
  if (houses) VEILED_HOUSES.set(to, houses); const forms = VEILED_HOUSE_FORMS.get(from); if (forms) VEILED_HOUSE_FORMS.set(to, forms);
  return to; }
export { withVeilMarksOf }; import { withholdStringsNamingHiddenHouses } from './veilWithheld.js'; // VEIL-CURE: at the end, so no cited line moves
import { institutionHouseLabel } from './institutionDisplayName.js'; import { houseNameFormsOf } from './churchLinesElsewhere.js'; // VEIL-CURE, likewise; THE DOOR'S GUARANTEE
import { dropHeldHouseLines } from './veilHeldHouseLines.js'; import { closedPeopleCut } from './closedPeopleCut.js'; import { VEILED_HOUSE_FORMS, chronicleFormsOf } from './chronicleHouseForms.js'; // (TW): at the end, so no cited line moves; a closed person's card, likewise; (FORMS) 227's two, likewise

/**
 * VEIL-CURE: every form the product prints for a house: its stored name, its label (the display seam), and the label the
 * event registry prints for its id (`printedAsTarget`, the registry's own rule, mirrored above). The seam's display name
 * needs no entry of its own: the label is that name less a trailing bracket (so it stands whole inside it), or a plural
 * that only the stored name itself carries.
 * @param {Rec} h @returns {string[]}
 */
function houseFormsOf(h) {
  return [str(h.name), institutionHouseLabel(h), printedAsTarget(str(h.id) || str(h.name)), ...houseNameFormsOf(h)].filter(Boolean);
}

/**
 * NO READER'S RECORD CARRIES THE POWERS' WANTS (JOIN CURES 3, unit 3; the chair's ruling of 2026-12-14): the maker's
 * `economicState.factionWants` stays on the maker's own record and the stored one; every record this projection hands a
 * reader goes without it, on both branches, Reveal DM content included. A copy: the record given is not changed. At the
 * end of the file, so no cited line moves. Its guard: tests/security/readerRecordCarriesNoPowersWants.test.jsx.
 * @param {Rec} record @returns {Rec}
 */
function withoutPowersWants(record) {
  const es = isRec(record) ? record.economicState : null;
  if (!isRec(es) || !Object.prototype.hasOwnProperty.call(es, 'factionWants')) return record;
  const kept = { .../** @type {Record<string, unknown>} */ (es) };
  delete kept.factionWants;
  return { ...record, economicState: kept };
}
