/**
 * domain/display/priceReasons.js: WHY A PRICE IS NOT THE USUAL ONE, IN ONE SHORT SENTENCE. The one place that says it.
 *
 * A settlement stores the reason beside the step (`priceWords.js`), as a key that `supply/priceReasons.js` lists; it is worked there and
 * only said here. A key this file does not know says nothing. The nouns of the goods are `wareNames.js`'s, the crises' are
 * `crisisStoppedRow.js :: crisisNamedOf`'s, and those of the kinds of service stand below.
 *
 * Pure words.
 * @enforced-by tests/domain/display/priceReasons.test.js
 */
import { crisisNamedOf } from './crisisStoppedRow.js';
import { plainlyHad } from '../facts/plainlyHad.js';
import { wareIsCounted, wareNameOf } from './wareNames.js';
import { GOODS_TABLE } from '../../data/goodsTable.js';
import { serviceKindOf } from '../../data/serviceKinds.js';
import { crisisActOnKind } from '../../data/crisisServices.js';
import { wareBroughtIn } from '../supply/broughtIn.js';
import { waresSold } from '../supply/waresSold.js';

/** Who or what offers a kind of service (`data/serviceKinds.js`), as in "Short of healers." @type {Readonly<Record<string, string>>} */
export const KIND_NOUNS = Object.freeze({
  permits: 'clerks', news: 'sources of news', guides: 'guides and mapmakers', healing: 'healers', storage: 'storage', freight: 'carriers',
  shows: 'performers', rooms: 'beds', stabling: 'room for animals', games: 'gaming houses', auctions: 'auctioneers and appraisers',
  smuggling: 'smugglers', passage: 'vessels', mending: 'menders', scribes: 'scribes', teaching: 'teachers', day_labor: 'labourers',
  shipwork: 'berths and boatyards', spells: 'spellcasters', building: 'builders', messages: 'messengers', thieves: 'thieves and fences',
  secrets: 'sellers of secrets', fighters: 'mercenaries', seers: 'seers', meals: 'places to eat and drink', made_to_order: 'skilled makers',
  escorts: 'armed escorts', horses: 'animals for hire', exchange: 'assayers and money changers', mediation: 'mediators', monsters: 'monster hunters',
  guards: 'guards for hire', credit_letters: 'bankers', trading: 'traders', law: 'notaries', safe_houses: 'safe houses',
  smith_repairs: 'smiths and bowyers', rackets: 'hired muscle', training: 'trainers', wards: 'enchanters', skilled_hire: 'specialists for hire',
  magic_travel: 'teleportation circles', magic_items: 'dealers in magic', birth: 'midwives', pilgrimage: 'places of pilgrimage', loans: 'lenders',
  keeping: 'bankers', burial: 'gravediggers', baths: 'baths', company: 'companions for hire', printing: 'printers', pawn: 'pawnbrokers',
  killers: 'assassins', secret_messages: 'ways to send secret messages', minds: 'dream parlours',
  forged_papers: 'forgers', animals: 'animal handlers', insurance: 'insurers', interpreters: 'interpreters', slave_trade: 'slavers',
});
/** The noun of a kind that has none of its own. */
const HANDS = 'hands';
const handsOf = (/** @type {string} */ kind) => (Object.hasOwn(KIND_NOUNS, kind) ? KIND_NOUNS[kind] : HANDS);

/** The cause that takes no `of`, or takes a ware. @type {Readonly<Record<string, { alone: string, ware?: (noun: string, counted: boolean) => string }>>} */
const CAUSES = Object.freeze({
  short: { alone: 'There is too little of it', ware: (noun) => `Short of ${noun}` },
  makers: { alone: 'Too few hands to make it' },
  much: { alone: 'More of it than needed', ware: (noun) => `More ${noun} than needed` },
  outside: { alone: 'Some of it has to come from outside', ware: (noun) => `Needs ${noun} from outside` },
  little: { alone: 'There is too little of it', ware: (noun, counted) => `Too ${counted ? 'few' : 'little'} ${noun} here` }, // said, never stored: `reasonOnPage`
});
/** What a crisis does: its noun, and whether the verb after it takes an s. @type {Readonly<Record<string, (noun: string, s: string) => string>>} */
const CRISIS_CAUSES = Object.freeze({
  want: (noun, s) => `${noun} raise${s} demand`,
  idle: (noun, s) => `${noun} lower${s} demand`,
  fewer: (noun, s) => `${noun} leave${s} fewer hands`,
  more: (noun, s) => `${noun} bring${s} more hands`,
});
const capital = (/** @type {string} */ text) => text.charAt(0).toUpperCase() + text.slice(1);

/** The reason, without its full stop; null for a key this file does not know. @param {unknown} why @returns {string | null} */
function wordsOf(why) {
  if (typeof why !== 'string') return null;
  const [cause, of, ware, ...rest] = why.split(':');
  if (rest.length) return null;
  if (cause === 'few' || cause === 'many') return ware !== undefined ? null : cause === 'few' ? `Short of ${handsOf(of)}` : `More ${handsOf(of)} than needed`;
  if (Object.hasOwn(CAUSES, cause)) {
    if (of === undefined) return CAUSES[cause].alone;
    const noun = ware === undefined ? wareNameOf(of) : null;
    return noun && CAUSES[cause].ware ? CAUSES[cause].ware(noun, wareIsCounted(of)) : null;
  }
  const crisis = Object.hasOwn(CRISIS_CAUSES, cause) ? crisisNamedOf(of) : null;
  if (!crisis) return null;
  const { noun, many } = cause === 'more' && crisis.people ? { noun: crisis.people, many: true } : crisis;
  const said = capital(CRISIS_CAUSES[cause](noun, many ? '' : 's'));
  if (ware === undefined) return said;
  const good = cause === 'want' ? wareNameOf(ware) : null;
  return good && `${said} for ${good}`;
}

/** An entry that is itself one sort of a ware is never told short of what the other sort is made of. @type {Readonly<Record<string, string>>} */
const NOT_MADE_OF = Object.freeze({ 'Beeswax candles': 'tallow', 'Tallow candles': 'beeswax' });

/**
 * A stored reason as this settlement's pages may say it of this entry:
 *  - "from outside" names a ware the list of imports has, the ware itself or what it is made of; where the list has neither, the page says only that
 *    there is too little of it here. The same for an entry that is itself the ware, whose stored reason names none: boots that are bought in, or whose
 *    leather is;
 *  - beeswax candles are short of candles and never of tallow;
 *  - food is never told as the reason for a room (ROUND 2, trade 12): the account names what else pushes its price, and an older reason that names bread is
 *    not said;
 *  - leave to build is not dearer because more people want it, in a crisis that has less built.
 * @param {unknown} why @param {unknown} settlement @param {{ name?: unknown, institution?: unknown }} [row] the entry @returns {unknown}
 */
export function reasonOnPage(why, settlement, row = {}) {
  if (typeof why !== 'string') return why;
  const [cause, ware, ...rest] = why.split(':');
  // R1 CRISIS, class 19: a crisis that has less built does not raise the demand for leave to build; the price stands, and gives no reason
  if (cause === 'want' && ware && row.name === 'Building permits' && (crisisActOnKind(ware, 'building')?.want ?? 1) < 1) return null;
  if (why === 'outside') return ownWareFromOutside(settlement, row);
  if (!ware || rest.length || (cause !== 'outside' && cause !== 'short')) return why;
  if (NOT_MADE_OF[String(row.name ?? '')] === ware) return 'short';
  if (Object.hasOwn(GOODS_TABLE, ware) && GOODS_TABLE[ware].food && serviceKindOf(String(row.name ?? ''), String(row.institution ?? ''))?.kind === 'rooms') return null;
  if (cause === 'short' && plainlyHad(settlement).has(ware)) { // R2-5: the ground gives it; what is short is the iron itself, and of the meat there is nothing to say
    const known = serviceKindOf(String(row.name ?? ''), String(row.institution ?? ''));
    return ware !== 'iron_ore' ? null : known?.kind === 'goods' && waresSold(known.entry).includes('bar_iron') ? 'short' : 'short:bar_iron';
  }
  if (cause === 'short') return why;
  const brought = wareBroughtIn(settlement, ware);
  return brought ? `outside:${brought}` : `little:${ware}`;
}

/** The bare "from outside" of an entry that is itself a good. @param {unknown} settlement @param {{ name?: unknown, institution?: unknown }} row @returns {string} */
function ownWareFromOutside(settlement, row) {
  const known = serviceKindOf(String(row.name ?? ''), String(row.institution ?? ''));
  const wares = known?.kind === 'goods' ? waresSold(known.entry) : [];
  if (wares.length === 0) return 'outside'; // a maker's own, or no good: nothing here to ask the imports about
  const brought = wares.map((ware) => wareBroughtIn(settlement, ware));
  const itself = wares.some((ware, i) => brought[i] === ware), from = brought.find((ware) => ware !== null);
  return itself ? 'outside' : from ? `outside:${from}` : 'short';
}

/** As a page says it after the price: "Short of iron." @param {unknown} why @returns {string | null} */
export const priceReasonLine = (why) => { const words = wordsOf(why); return words && `${words}.`; };

/** As the prints say it inside brackets: "short of iron". @param {unknown} why @returns {string | null} */
export const priceReasonInPrint = (why) => { const words = wordsOf(why); return words && words.charAt(0).toLowerCase() + words.slice(1); };

/** The noun of the ware a reason says is short, or has to come from outside; else null. @param {unknown} why @returns {string | null} */
export const wareCalledShort = (why) => { const [cause, of] = typeof why === 'string' ? why.split(':') : []; return of && (cause === 'short' || cause === 'outside' || cause === 'little') ? wareNameOf(of) : null; };
