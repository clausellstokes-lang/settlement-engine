/**
 * domain/summary/tonightPressing.js: WHAT PRESSES ON A SETTLEMENT BESIDE ITS CRISES, AND WHOM THE RECORD TIES TO IT, for the
 * one Tonight sheet (`tonightSheet.js :: composeTonightSheet`, the maker's own page).
 *
 *   tensionsShownOf(settlement)     every tension the Overview prints, in its order, in its words, with its sides: the
 *                                   sentence through the Overview's own reader (`display/tensionDescriptionShown.js`).
 *   sidePeopleOf(settlement, ...)   for each side that names a power, the first person of that power.
 *   namedPeopleOf(settlement, ...)  whoever the pressure sentence itself names, printed just above them on the page.
 *   tiedPeopleOf(settlement, ...)   whoever a want, a secret, a tie or a hook ties to one of those people, their house or
 *                                   their power IN SO MANY WORDS.
 *
 * WHICH POWER A SIDE NAMES. A side that is a power's own name is that power. A side in the table's words is a power only
 * where `data/tensionSideMeanings.js` opens the door to a name (`named`) or says the generator wrote the words for one
 * (`standsFor`), and only where the settlement holds exactly one power of that kind (the table's rule 0). "The criminal
 * network" is the criminals: written where the roster holds no criminal power, so its first person is the strongest of the
 * criminal people themselves. The force that keeps order ("The watch") is a house: its first person is the one whose office
 * or house bears its name. Every other side is a crowd or a camp, and names nobody.
 *
 * NOTHING IS GUESSED: a name is matched whole and in its own letters (a power's name with a capital, so "the merchants" of a
 * sentence are never the power "Merchants"), and a longer name that holds a shorter one is read as itself.
 *
 * ONE REASON SENTENCE A KIND, all in TONIGHT_REASONS; a tie whose own sentence in the record names the person it ties to is
 * its own reason, and is not announced first. A want about the person's own power is told by what they are to it. Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/tonightPressing.test.js
 */
import { TENSION_SIDE_MEANINGS } from '../../data/tensionSideMeanings.js';
import { powerNameAfterArticle, powerNameWithArticle } from '../../data/people/powerSentenceName.js';
import { tensionDescriptionShown } from '../display/tensionDescriptionShown.js';
import { isNameOnlyCard, nameOnlyOf } from '../display/nameOnlyCard.js';
import { TENSION_NAMES, tensionNameOf } from '../display/historyKindNames.js';
import { churchLineShown, houseNameShownIn } from '../display/churchLinesElsewhere.js';
import { thorpePrinted } from '../display/thorpePrinted.js';
import { sideShown } from '../display/sideShown.js';
import { withStop } from '../display/townText.js';
import { factionArchetype, FACTION_ARCHETYPES } from '../factionArchetypes.js';
import { powerKindOf } from '../facts/powerKind.js';
import { isCriminalSeat } from '../crimeSignal.js';
import { CRISIS_NOUN } from '../crisis/crisisNoun.js';
import { houseInProse } from '../crisis/crisisHooks.js';
import { governmentNamesOf } from '../dossier/governmentNames.js';
import { powerOfRow, rowNameOf } from '../seat/majorPowers.js';
import { bornToTheTitle } from '../seat/rulerTitleShown.js';
import { cardInstitutionOf, powerNameOf, powersOf } from '../people/cardPowers.js';
import { membersByRank, rankIn } from '../people/membership.js';

/**
 * WHY A PERSON STANDS ON THE PAGE: one plain sentence a kind, and no other sentence anywhere. `{x}` is the person, the house
 * or the power the reason names; `{it}` the crisis or the tension.
 */
export const TONIGHT_REASONS = Object.freeze({
  brunt: 'Takes the worst of {it}.',
  lever: 'Holds the key to {it}.',
  exploiter: 'Stands to gain from {it}.',
  instigator: 'Is behind {it}.',
  target: '{it} is aimed at them.',
  defender: 'Leads the defence in {it}.',
  treater: 'Would come to terms to end {it}.',
  face: "Passes on the occupier's orders.",
  profiteer: 'Profits from {it}.',
  collaborator: 'Works with those behind {it}.',
  scapegoat: 'Is blamed for {it}.',
  waverer: 'Could take either side in {it}.',
  voice: 'Has a say in {it}.',
  leads: 'Leads {x}, one side in {it}.',
  belongs: 'Belongs to {x}, one side in {it}.',
  stands: 'Stands with {x}, one side in {it}.',
  keeper: 'Is hiding something about {it}.',
  want: 'Has plans that involve {x}.',
  life: 'Has hopes that involve {x}.',
  secret: 'Has a secret to do with {x}.',
  tie: 'Has ties to {x}.',
  hook: 'Has a plot hook to do with {x}.',
  seat: 'Holds the seat.',
  cleric: 'Is the senior cleric.',
});

/** @param {keyof typeof TONIGHT_REASONS} kind @param {{ x?: string, it?: string }} [fill] @returns {string} */
export function reasonOf(kind, { x = '', it = '' } = {}) {
  const said = TONIGHT_REASONS[kind].replace('{x}', x).replace('{it}', it);
  return said.charAt(0).toUpperCase() + said.slice(1);
}

/** @typedef {import('./tonightSheet.js').TonightNpc} Person */
/** @typedef {{ npc: Person, index: number }} PersonRow */
/** @typedef {{ name: string, text: string, sides: string[] }} TonightTension one tension: its name, its sentence, its sides */
/** @typedef {{ kind: 'person' | 'house' | 'power', forms: string[], said: string, name?: string, it?: string }} Anchor what a record's words may name: every form it goes by, and the one the reason says; a power's own name, and the tension it is a side in */

/** @param {unknown} v @returns {string} */
const clean = (v) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '');
/** @param {unknown} v @returns {Record<string, unknown>} */
const recordOf = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Record<string, unknown>} */ (v) : {});
/** @param {unknown} v @returns {unknown[]} */
const listOf = (v) => (Array.isArray(v) ? v : []);

/** The crisis in a sentence: "the famine"; one of no known kind, "the crisis". @param {string} kind @returns {string} */
export const crisisInSentence = (kind) => `the ${Object.hasOwn(CRISIS_NOUN, kind) ? CRISIS_NOUN[kind] : 'crisis'}`;

/** The tension kinds, by the place their sides stand in (`data/tensionSideMeanings.js`): the names a sentence may say. */
const KNOWN_TENSIONS = new Set([...Object.keys(TENSION_NAMES), ...Object.values(TENSION_SIDE_MEANINGS).flatMap((row) => row.at.map((p) => p.kind))]);
/** A tension's name that says another thing in a sentence: one side of a quarrel over heresy is no side "of the heresy". @type {Readonly<Record<string, string>>} */
const TENSION_IN_SENTENCE = Object.freeze({ heresy_trial: 'the quarrel over heresy' });

/** The tension in a sentence: "the crime wave"; one of no known kind, "the tension". @param {unknown} type @returns {string} */
export function tensionInSentence(type) {
  const kind = String(type ?? '');
  if (Object.hasOwn(TENSION_IN_SENTENCE, kind)) return TENSION_IN_SENTENCE[kind];
  return KNOWN_TENSIONS.has(kind) ? `the ${tensionNameOf(kind).toLowerCase()}` : 'the tension';
}

/** @param {unknown} settlement @returns {unknown[]} the tensions as the record holds them, in the Overview's order */
const tensionRowsOf = (settlement) => listOf(recordOf(recordOf(settlement).history).currentTensions);

/**
 * Every tension the Overview prints, as it prints it.
 * @param {unknown} settlement @returns {TonightTension[]}
 */
export function tensionsShownOf(settlement) {
  return tensionRowsOf(settlement).map((t) => {
    if (typeof t === 'string') return { name: '', text: thorpePrinted(withStop(t)), sides: [] };
    if (isNameOnlyCard('tension', t)) return { name: '', text: nameOnlyOf('tension', t), sides: [] };
    const row = recordOf(t);
    return {
      name: tensionNameOf(row.type),
      text: thorpePrinted(clean(tensionDescriptionShown(settlement, t))),
      sides: listOf(row.factions).map(clean).filter(Boolean).map((side) => sideShown(thorpePrinted(side))),
    };
  }).filter((t) => t.text || t.sides.length);
}

/** The force that keeps order, by the side that names it. @type {Readonly<Record<string, string>>} */
const FORCES = Object.freeze({ 'The garrison': 'garrison', 'The watch': 'watch', 'The militia': 'militia' });
/** Is this person of that force: found in its house, or its officer by their office ("the watch captain"; never "the watch-maker")? @param {Person} npc @param {string} force @returns {boolean} */
const isOfForce = (npc, force) => new RegExp(`\\b${force}s?\\b(?!-)`, 'i').test(cardInstitutionOf(npc)?.name || '')
  || [npc.title, npc.role].some((office) => new RegExp(`\\b${force}\\s+(captain|commander|sergeant|marshal|warden|lieutenant|officer|master)\\b|\\bof the ${force}\\b`, 'i').test(clean(office)));

/**
 * The people a side stands for where no power of its kind is on the roster: only one whose card is held whole, with its office
 * or house and its own secret. The mark alone names nobody.
 * @type {Readonly<Record<string, (npc: Person) => boolean>>} */
const PEOPLE_OF_NO_POWER = Object.freeze({ 'criminal power': (npc) => isCriminalSeat(npc) && !!(clean(npc.title) || clean(npc.role) || cardInstitutionOf(npc)) && !!clean(typeof npc.secret === 'object' ? npc.secret?.what : npc.secret) });

/** A power's born name, by its own name or one it bore before (the powers' one reader); its own where it is none of the major ones. @param {Record<string, unknown>} power @returns {string} */
const bornPowerOf = (power) => { const kind = powerOfRow(/** @type {never} */ (power)); return kind ? rowNameOf(kind, 'city') : powerNameOf(power); };

/** The one power of a kind the settlement holds, or null (none, two or more: nobody is named). @param {unknown} settlement @param {string} means @returns {Record<string, unknown> | null} */
function solePowerOf(settlement, means) {
  const powers = powersOf(settlement);
  if (means === 'ruler') return powers.find((p) => p.isGoverning === true) || null;
  /** @param {Record<string, unknown>} p @returns {boolean} */
  const craft = (p) => powerKindOf(p)?.craftPower ?? factionArchetype(bornPowerOf(p)) === FACTION_ARCHETYPES.CRAFT; // a power the maker renamed keeps its kind
  /** @type {Record<string, (p: Record<string, unknown>) => boolean>} */
  const KIND = {
    'craft power': craft,
    'merchant power': (p) => p.category === 'economy' && !craft(p),
    'faith power': (p) => p.category === 'religious',
    'military power': (p) => p.category === 'military',
    'criminal power': isCriminalSeat,
  };
  const hits = KIND[means] ? powers.filter(KIND[means]) : [];
  return hits.length === 1 ? hits[0] : null;
}

/**
 * The table's row for a side; a side that holds a renamed power's new name is read by its former one, as the table wrote it.
 * @param {unknown} settlement @param {string} side
 */
function meaningOf(settlement, side) {
  const born = powersOf(settlement).map((p) => side.replace(powerNameOf(p), bornPowerOf(p)));
  const words = [side, ...born].find((s) => Object.hasOwn(TENSION_SIDE_MEANINGS, s));
  return words === undefined ? null : TENSION_SIDE_MEANINGS[words];
}

/**
 * The people of the powers the tensions' sides name: the first person of each, in the tensions' order, then the sides'.
 * @param {unknown} settlement @param {PersonRow[]} people the people who may stand on the page, the strongest first
 * @returns {Array<{ row: PersonRow, reason: string, power: Anchor | null }>}
 */
export function sidePeopleOf(settlement, people) {
  /** @type {Array<{ row: PersonRow, reason: string, power: Anchor | null }>} */
  const out = [];
  for (const t of tensionRowsOf(settlement)) {
    const tension = recordOf(t);
    const it = tensionInSentence(tension.type);
    for (const side of listOf(tension.factions).map(clean).filter(Boolean)) {
      const own = powersOf(settlement).find((p) => powerNameOf(p) === side);
      const row = meaningOf(settlement, side);
      const power = own || (row && (row.named || row.standsFor) ? solePowerOf(settlement, row.means) : null);
      if (power) {
        const name = powerNameOf(power);
        const cards = membersByRank(people.map((p) => p.npc), name);
        const first = people.find((p) => p.npc === cards[0]);
        if (first) out.push({ row: first, reason: reasonOf(rankIn(first.npc, name) === 1 ? 'leads' : 'belongs', { x: powerNameWithArticle(name), it }), power: powerAnchorOf(settlement, power, it) });
        continue;
      }
      const force = Object.hasOwn(FORCES, side) ? FORCES[side] : '';
      const theirs = row?.standsFor && Object.hasOwn(PEOPLE_OF_NO_POWER, row.means) ? PEOPLE_OF_NO_POWER[row.means] : null;
      const first = theirs ? people.find((p) => theirs(p.npc))
        : force ? people.find((p) => isOfForce(p.npc, force)) : undefined;
      if (first) out.push({ row: first, reason: reasonOf('stands', { x: side.replace(/^The /, 'the '), it }), power: null });
    }
  }
  return out;
}

/** A power's forms in the record's words: its name, its name in a sentence, and the seat's government by its names. @param {unknown} settlement @param {Record<string, unknown>} power @param {string} it the tension it is a side in @returns {Anchor} */
function powerAnchorOf(settlement, power, it) {
  const name = powerNameOf(power);
  const forms = [name, powerNameAfterArticle(name), ...(power.isGoverning === true ? governmentNamesOf(settlement) : [])];
  return { kind: 'power', forms: [...new Set(forms.map(clean).filter(Boolean))], said: powerNameWithArticle(name), name, it };
}

/**
 * The house a person is found in, as the People page prints it; '' for one born to the title or of no house.
 * @param {unknown} settlement @param {Person} npc @returns {string}
 */
export function housePrintedOf(settlement, npc) {
  const inst = bornToTheTitle(settlement, npc) ? null : cardInstitutionOf(npc);
  return inst ? houseNameShownIn(inst.name, /** @type {Parameters<typeof houseNameShownIn>[1]} */ (settlement)) : '';
}

/** @param {unknown} settlement @param {PersonRow} row @returns {Anchor[]} the person, then the house they are found in */
function personAnchorsOf(settlement, { npc }) {
  const name = clean(npc.name);
  const inst = cardInstitutionOf(npc);
  const house = inst && inst.kind === 'house' ? clean(houseInProse(inst.name, settlement)) : '';
  return [{ kind: 'person', forms: [name], said: name }, ...(house ? [/** @type {Anchor} */ ({ kind: 'house', forms: [house], said: `the ${house.replace(/^the /i, '')}` })] : [])];
}

/** @param {string} text @returns {string} the straight apostrophe, so a name matches in either */
const plain = (text) => text.replace(/\u2019/g, "'");
/** @param {string} name @returns {RegExp} the name whole, in its own letters */
const wholeName = (name) => new RegExp(`(?<![\\p{L}\\p{N}])${plain(name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'gu');

/**
 * The form by which these words name this, '' where they do not. Whole and in its own letters; a longer name of the
 * settlement's that holds this one is taken out first, so the short name is never read inside it. NOTHING IS GUESSED of a name
 * that is a common word too: one word at the head of a sentence, whose capital proves nothing ("Hope is all they have"), a word
 * after "a" or "the" ("a Rose") and one before another capital ("Rose Hill") are no name of theirs.
 * @param {string} text @param {Anchor} anchor @param {ReadonlyArray<string>} names every person's and power's name
 * @param {boolean} [headCounts] true where the sentence is one that opens on people's names (the pressure sentence)
 * @returns {string}
 */
export function namedIn(text, anchor, names, headCounts = false) {
  if (!text) return '';
  return anchor.forms.find((form) => {
    let said = plain(text);
    for (const longer of names) if (longer.length > form.length && longer.includes(form) && !anchor.forms.includes(longer)) said = said.replace(wholeName(longer), ' ');
    return [...said.matchAll(wholeName(form))].some((hit) => {
      const before = said.slice(0, hit.index);
      if (/^\s+\p{Lu}/u.test(said.slice(hit.index + hit[0].length))) return false;
      if (anchor.kind === 'person' && /(?<![\p{L}\p{N}])(?:an?|the)\s+$/iu.test(before)) return false;
      return headCounts || /\s|^\P{Lu}/u.test(form) || !/(?:^|[.!?:]\s+)$/.test(before);
    });
  }) || '';
}

/** The mark these words are written with: a name in the reason takes the apostrophe of the line under it. @param {string} text @param {string} name @returns {string} */
const asWritten = (text, name) => (text.includes('\u2019') ? name : plain(name));

/** What the reason says of an anchor: a person and a house by their name; a power as these words call it, so the reason and the words agree ("the Noble Governorship" of a want about the seat). @param {string} text @param {Anchor} anchor @param {string} form @returns {string} */
const saidOf = (text, anchor, form) => (anchor.kind !== 'power' ? anchor.said : /^the /i.test(form) || !wholeName(`the ${form}`).test(plain(text)) ? form : `the ${form}`);

/** @param {unknown} settlement @returns {string[]} every person's and power's name, whoever may stand on the page */
const namesOf = (settlement) => [...listOf(recordOf(settlement).npcs).map((n) => clean(recordOf(n).name)), ...powersOf(settlement).map((p) => clean(powerNameOf(p)))].filter(Boolean).map(plain);

/**
 * Whoever the pressure sentence names, the strongest first. @param {unknown} settlement @param {PersonRow[]} people @returns {PersonRow[]}
 */
export function namedPeopleOf(settlement, people) {
  const said = clean(recordOf(settlement).pressureSentence);
  const names = namesOf(settlement);
  return people.filter((row) => namedIn(said, { kind: 'person', forms: [clean(row.npc.name)], said: '' }, names, true));
}

/**
 * The tie of each of these people to another of them, else to one who stands on the page: the tie's own sentence, once; the
 * second of a pair says whom they are tied to. '' where the record holds no tie between them.
 * @param {unknown} settlement @param {PersonRow[]} named @param {PersonRow[]} standing @returns {Map<PersonRow, { reason: string, tie: string }>}
 */
export function namedTiesOf(settlement, named, standing) {
  const ties = listOf(recordOf(settlement).relationships).map(recordOf);
  const names = namesOf(settlement);
  /** @type {Map<PersonRow, { reason: string, tie: string }>} */
  const out = new Map();
  const said = new Set();
  for (const row of named) {
    for (const other of [...named, ...standing]) {
      if (other.npc === row.npc) continue;
      const anchor = personAnchorsOf(settlement, other)[0];
      const words = tieWordsOf(settlement, ties, row.npc, anchor, [{ row: other }]);
      if (!words) continue;
      const own = said.has(words) ? '' : words;
      said.add(words);
      const reason = own ? tieReasonOf(row.npc, 'tie', anchor, own, names) : reasonOf('tie', { x: anchor.said });
      out.set(row, { reason, tie: own && reason !== withStop(own) ? own : '' });
      break;
    }
  }
  return out;
}

/** @typedef {'want' | 'secret' | 'life' | 'tie' | 'hook'} TieKind */
/** How near a tie stands: a person or a house before a power alone; then by what holds the tie. @type {ReadonlyArray<TieKind>} */
const TIE_ORDER = Object.freeze(/** @type {TieKind[]} */ (['want', 'secret', 'life', 'tie', 'hook']));

/** @typedef {Record<Exclude<TieKind, 'tie'>, string[]>} TieWords */
/** @typedef {{ row: PersonRow, kind: TieKind, reason: string, words: string }} TiedPerson `words`: the record's own words that hold the tie */

/**
 * Whoever the record ties to what presses, the nearest first: each person once, by their nearest tie.
 * @param {unknown} settlement @param {PersonRow[]} people the people who may stand on the page, the strongest first
 * @param {Array<{ row: PersonRow, power?: Anchor | null }>} pressing those who stand for what presses, in the page's order
 * @param {(npc: Person) => TieWords} wordsOf the words of a person's card that may hold a tie, as the page reads them
 * @returns {TiedPerson[]}
 */
export function tiedPeopleOf(settlement, people, pressing, wordsOf) {
  if (!pressing.length) return [];
  const held = new Set(pressing.map((p) => p.row.npc));
  const near = pressing.flatMap((p) => personAnchorsOf(settlement, p.row));
  const far = pressing.flatMap((p) => (p.power ? [p.power] : []));
  const names = namesOf(settlement);
  const ties = listOf(recordOf(settlement).relationships).map(recordOf);
  /** @type {Array<TiedPerson & { at: number }>} */
  const out = [];
  people.forEach((row, place) => {
    if (held.has(row.npc)) return;
    const { npc } = row;
    const words = wordsOf(npc);
    [near, far].forEach((anchors, tier) => TIE_ORDER.forEach((kind, k) => anchors.forEach((anchor, a) => {
      const at = ((tier * TIE_ORDER.length + k) * 1000 + a) * 10000 + place;
      const holding = kind === 'tie' ? tieWordsOf(settlement, ties, npc, anchor, pressing) : words[kind].find((text) => namedIn(text, anchor, names)) || '';
      if (holding) out.push({ row, kind, reason: tieReasonOf(npc, kind, anchor, holding, names), words: holding, at });
    })));
  });
  out.sort((a, b) => a.at - b.at);
  return out.filter((t, i) => out.findIndex((o) => o.row === t.row) === i).map(({ row, kind, reason, words }) => ({ row, kind, reason, words }));
}

/**
 * Why a tied person stands on the page. A tie's own sentence, where it names the other; what they are to the power, where they
 * want something of their own; else the kind's sentence.
 * @param {Person} npc @param {TieKind} kind @param {Anchor} anchor @param {string} holding the record's words that hold the tie @param {ReadonlyArray<string>} names @returns {string}
 */
function tieReasonOf(npc, kind, anchor, holding, names) {
  if (kind === 'tie') return namedIn(holding, anchor, names, true) ? withStop(holding) : reasonOf('tie', { x: anchor.said });
  const own = anchor.name && (kind === 'want' || kind === 'life') ? rankIn(npc, anchor.name) : undefined;
  if (own !== undefined) return reasonOf(own === 1 ? 'leads' : 'belongs', { x: anchor.said, it: anchor.it });
  return reasonOf(kind, { x: asWritten(holding, saidOf(holding, anchor, namedIn(holding, anchor, names))) });
}

/**
 * The tie between this person and the anchor, in the record's own sentence; '' where there is none.
 * @param {unknown} settlement @param {Array<Record<string, unknown>>} ties @param {Person} npc @param {Anchor} anchor
 * @param {Array<{ row: PersonRow }>} pressing @returns {string}
 */
function tieWordsOf(settlement, ties, npc, anchor, pressing) {
  if (anchor.kind !== 'person') return '';
  const other = pressing.find((p) => clean(p.row.npc.name) === anchor.said)?.row.npc;
  if (!other || !npc.id || !other.id) return '';
  const tie = ties.find((r) => (r.from === npc.id && r.to === other.id) || (r.from === other.id && r.to === npc.id));
  return tie ? clean(churchLineShown(tie.description, /** @type {never} */ (settlement))) : '';
}

