/**
 * domain/display/cardKinds.js: THE CARD KINDS THE VEIL ADDRESSES, a leaf of its own: the reader's face and the ids' rule read the table and
 * do not draw the veil after it. `galleryVeil.js` hands both names on, so whoever reads the table there reads this one.
 */
import { entityIdFor, eventIdFor, slugifyEntity } from '../dossier/entityLinks.js';
import { factionIdFromName } from '../../lib/entities.js';
import { galleryMemberKey } from './galleryMemberKey.js';
import { GOVERNMENT_CARD } from './governmentCard.js';

/** @typedef {Record<string, unknown>} Rec */
/**
 * @typedef {{
 *   lists: ReadonlyArray<ReadonlyArray<string>>,
 *   idOf: (card: Rec) => string,
 *   floor: ReadonlyArray<string>,
 *   fields: Readonly<Record<string, ReadonlyArray<string>>>,
 * }} CardKind
 */

/** @param {unknown} v @returns {v is Rec} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v : '');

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

/**
 * THE SECOND EXCEPTION TO THE EXISTENCE FLOOR (N-121 point 1 (a)): a tie of debt or of leverage.
 * @param {unknown} tie @returns {boolean}
 */
export const isHideableTie = (/** @type {unknown} */ tie) => isRec(tie) && (tie.type === 'debtor_creditor' || tie.type === 'political');
