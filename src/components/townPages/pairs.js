/**
 * townPages/pairs.js: WHAT STANDS BETWEEN TWO OF THE SETTLEMENT'S OWN, a tie between two NPCs (R115) and a conflict between two powers (R121; the
 * owner's words of about 18:10 UTC on 2026-12-22: "Can you apply that tie design to active conflicts between powers where appropriate?"). One
 * page for both: what differs between them stands here, by the word of the change that deletes such a card (domain/townEdit/removalStep.js).
 *
 *   card, thing      the veil's word for the card, and the door's for the thing
 *   change, key      the door's word for the choice, and the field of it that says the kind; `keys`: every field a choice may name
 *   list             the lister of what a maker may choose, by the engine's own rules: it comes with the first such page
 *   isIt             whether a line of the door's delta tells of the card itself, so that "What changes" is not told of it
 *   between          the two as the card in a record has them, and the page's heading; `entity`: what the settlement's index of names calls such
 *   inItsPlace       the new one's name where the old one's stood in the maker's own words (domain/editKit/namesExchanged.js)
 *   ends             the settlement's own that may stand there, by the key a choice names, as their page prints them
 *   words            the page's words; `kindShown`: a kind's name as it is printed
 */
import { factionIdFromName } from '../../lib/entities.js';
import { tieKindShown } from '../../domain/relationships/cardTies.js';
import { curly } from '../../domain/display/townText.js';
import { nameOf } from '../../domain/rulingPower.js';
import { personInItsPlace, powerInItsPlace } from '../../domain/editKit/namesExchanged.js';
import { TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';

/** @typedef {{ id: string, name: string }} End  one of the two: its id in the settlement's index of names, and its name as it is stored */
/** @typedef {{ ends: [End, End], heading: string }} Between */
/** @typedef {{ from: string, to: string, first: string[], second: string[], kinds: Array<{ key: string, label: string, fits: boolean }> } & Record<string, any>} Choices */
/** @typedef {typeof PAIRS[keyof typeof PAIRS]} Pair */

const rows = (/** @type {any} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
/** @param {string} group @param {ReadonlyArray<{ key: string, name: string }>} all */
const byKey = (group, all) => new Map(all.map(({ key, name }) => [key, { key, name: curly(name), group }]));

export const PAIRS = Object.freeze({
  'remove-tie': Object.freeze({
    card: 'relationship', thing: 'tie', change: 'set-tie', key: 'tie', keys: Object.freeze(['from', 'to', 'tie']),
    list: () => import('../../domain/townEdit/setTie.js').then((m) => m.tieChoices),
    isIt: (/** @type {any} */ line, /** @type {string[]} */ ids) => line.thing?.kind === 'tie' && ids.includes(line.thing.id),
    entity: 'npc',
    between: (/** @type {any} */ tie) => ({ ends: [{ id: String(tie.from), name: String(tie.npc1Name) }, { id: String(tie.to), name: String(tie.npc2Name) }], heading: `${tie.npc1Name} and ${tie.npc2Name}` }),
    inItsPlace: personInItsPlace,
    ends: (/** @type {any} */ record) => byKey(W.rumourPeople, rows(record?.npcs).filter((p) => p.id != null).map((p) => ({ key: String(p.id), name: String(p.name || '') }))),
    kindShown: (/** @type {string} */ label) => curly(tieKindShown(label)),
    words: Object.freeze({ two: W.rumourPeople, first: W.tieFirst, second: W.tieSecond, hint: W.typePerson, kind: W.tieKind }),
  }),
  'remove-quarrel': Object.freeze({
    card: 'conflict', thing: 'quarrel', change: 'set-quarrel', key: 'about', keys: Object.freeze(['from', 'to', 'about', 'take']),
    list: () => import('../../domain/townEdit/setQuarrel.js').then((m) => m.quarrelChoices),
    isIt: (/** @type {any} */ line, /** @type {string[]} */ ids) => (line.thing?.kind === 'quarrel' ? ids.includes(line.thing.id)
      : line.thing?.kind === 'part' && (line.thing.name === 'conflicts' || (line.thing.name === 'powerStructure' && line.field === 'conflicts'))),
    entity: 'faction',
    between: (/** @type {any} */ quarrel) => {
      const [a, b] = [0, 1].map((i) => String(quarrel.parties?.[i] ?? ''));
      return { ends: [{ id: String(factionIdFromName(a)), name: a }, { id: String(factionIdFromName(b)), name: b }], heading: curly(`${a} against ${b}`) };
    },
    inItsPlace: powerInItsPlace,
    ends: (/** @type {any} */ record) => byKey(W.powersLabel, rows(record?.powerStructure?.factions).map((f) => { const name = String(nameOf(f) || ''); return { key: name, name }; })),
    kindShown: (/** @type {string} */ label) => label,
    words: Object.freeze({ two: W.powersLabel, first: W.conflictFirst, second: W.conflictSecond, hint: W.typePower, kind: W.conflictKind }),
  }),
});

/** The pair a removal's word names, or null. @param {string | null | undefined} step @returns {Pair | null} */
export const pairOf = (step) => (step && Object.hasOwn(PAIRS, step) ? PAIRS[/** @type {keyof typeof PAIRS} */ (step)] : null);
