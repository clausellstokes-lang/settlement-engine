/**
 * domain/people/cardPlaceShown.js: A CARD'S PLACE IN THE ORDER, BESIDE WHAT ELSE THE SETTLEMENT SAYS (SLIPS POWER, 2026-12-25).
 *
 * The line (`npcs[].structuralPosition`) is chosen while the people are dealt, before the powers' shares, the ties and the ruler's
 * place have settled; so it may deny what another page prints. Asked again here, on the record as it stands:
 *   - "a smaller house behind the leading one", of the person who stands first of the Artisans or the Merchants. THE ROW GOES TOGETHER: the
 *     limit and the want that were dealt with that line speak of the bigger houses too, so they give way with it (`cardRowShown`);
 *   - "its word counts for little beyond the trade", of the head of one of the two strongest powers, or of one near the ruler;
 *   - "leads the faith across a large place", of anybody but the keeper of the faith's largest house;
 *   - "those who keep order", beside the head of a crew where nobody does;
 *   - "leaves judging to the court", of a ruler whom a tie has appointed to judge.
 * Another line of the same table, or one of those below, takes its place, always the same one for a person. No draw.
 *
 * ONE READER for the birth's last word (`npcStructure.js :: settleCardPlacesToRecord`) and, through `display/npcInteriorityRead.js ::
 * npcOnImportsOf`, for every page of a settlement saved before.
 * What a maker wrote stays. Pure.
 * @enforced-by tests/domain/people/cardPlaceShown.test.js
 */
import { pickVariantMixed } from '../../kernel/proseHash.js';
import { backingRowFor } from '../../data/institutionBacking.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { pickKeyOf } from '../display/pickKey.js';
import { sharesOf } from '../seat/seatState.js';
import { isLimitOfASmallerHouse, isPlaceOfASmallerHouse, isWantOfASmallerHouse } from '../../data/people/linesOfASmallerHouse.js';
import { lineSaidAnew } from '../display/linesSaidAnew.js';
import { isMakersWords } from '../display/makersWords.js';
import { somebodyPatrols } from '../facts/patrols.js';
import { lineOfTheForce } from './linesOfVolunteers.js';

/** @typedef {{ power?: unknown, rank?: unknown }} Membership */
/** @typedef {{ id?: unknown, name?: unknown, structuralPosition?: unknown, activeConstraint?: unknown, goal?: unknown, institution?: unknown, memberships?: unknown, _userEdits?: Record<string, unknown> | null }} PlacedCard */

/** What the first of a trade's own power is said to do; none claims a calm, and none names the power, which a maker may rename. */
export const FIRST_OF_A_TRADE_LINES = Object.freeze([
  'Speaks for the whole trade, and still has a house to run.',
  'Speaks for the trade when those who govern want an answer.',
  'Is the one the others in the trade turn to when something must be decided.',
  'Runs one house in the trade, and the others ask its opinion first.',
  'Answers for the trade when somebody in it has done wrong.',
  'Settles most of the arguments in the trade.',
  'Knows every house in the trade, and what each of them owes.',
  'Speaks first when the trade meets.',
  'Takes the complaints of the trade to those who govern.',
]);
/** The heads whose word counts for little, each with the line of its table that says nothing of its weight. */
const OF_LITTLE_WORD = Object.freeze(/** @type {Record<string, string>} */ ({
  'Heads the leading house in the trade, though its word counts for little beyond the trade.': 'Heads the leading house in the trade, and has a hand in most of the business done.',
  'Heads the casters, whose spells are in demand but whose word counts for little beyond them.': 'Heads the casters, with ordinary charms and wards to make.',
}));
const LEAVES_JUDGING = 'Holds the seat, and leaves judging to the court.';
const JUDGES_TOO = 'Holds the seat, and deals with whatever comes to its door.';
/** The head of the faith in a large place: the keeper of the faith's largest house, and nobody else. */
const FAITH_OF_A_LARGE_PLACE = 'Leads the faith across a large place, where its people are too many for one priest to know.';
const FAITH_OF_A_HOUSE = 'Leads the faith, and sees to its weddings, feast days and burials.';
/** The heads of a crew told beside those who keep order, each with the line for a place where nobody does. */
const WITHOUT_ORDER = Object.freeze(/** @type {Record<string, string>} */ ({
  'Heads the crew that has bought some of those who keep order.': 'Heads the crew that has bought some of those who might speak against it.',
  'Heads the crew while those who keep order are busy with the doubts about the seat.': 'Heads the crew while everyone is busy with the doubts about the seat.',
  'Heads the crew, which works only where those who keep order choose not to look.': 'Heads the crew, which works in a place where nobody keeps watch.',
}));
/** What limits the first of a trade's own power, whatever stands here. */
export const LIMITS_OF_THE_FIRST = Object.freeze([
  'Every complaint about the trade is brought to them first.',
  'Cannot promise anything for the trade until the others in it agree.',
  'What one house in the trade does badly is blamed on all of them.',
  'Must keep the others in the trade content, or lose the right to speak for them.',
]);
/** What the first of a trade's own power wants. */
export const WANTS_OF_THE_FIRST = Object.freeze([
  'Settle the two worst quarrels in the trade before they spread.',
  'Find out which house in the trade has been giving short measure.',
  'Get every house in the trade to put its name to the same rules.',
  'Have the trade speak with one voice when prices are next argued over.',
]);
/** From this part of the seat's share a power is told as near it (`display/cardStandingRead.js`). */
const NEAR_THE_SEAT = 0.85;

/** Is it a trade's own power, and no bloc that leans on one? @param {any} settlement @param {string} power */
const isATrade = (settlement, power) => (Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [])
  .some((/** @type {any} */ f) => (f?.faction ?? f?.name) === power && !f.of && (f.category === 'economy' || f.category === 'crafts'));
/** One of these lines, always the same one for a person: a trade's head bears one id in most places, so the settlement's own key tells the places apart. @param {readonly string[]} lines @param {PlacedCard} c @param {any} settlement @param {string} what */
const pickedFor = (lines, c, settlement, what) => pickVariantMixed(lines, `${String(pickKeyOf(settlement, settlement?._seed ?? ''))}::${what}::${String(c.id ?? c.name ?? '')}`) ?? lines[0];
/** Did a maker write or choose this field, or a whole that it is part of (the card's own ledger of edits), or is its line among the maker's words laid in this record? What a maker
 * typed on the person's page may carry no mark at all, so the forge's own lines are known whole, never by a word or two of theirs. @param {PlacedCard} c @param {string} field @param {any} settlement @param {unknown} line */
const written = (c, field, settlement, line) => (!!c._userEdits && field.split('.').some((_, i, keys) => Object.hasOwn(/** @type {object} */ (c._userEdits), keys.slice(0, i + 1).join('.')))) || isMakersWords(settlement, line);
/** Does the person stand first of a trade while the line was dealt for a smaller house? A settlement saved between has the new line already. @param {PlacedCard} c @param {any} settlement @param {string} said */
const firstOfATrade = (c, settlement, said) => (isPlaceOfASmallerHouse(said) || FIRST_OF_A_TRADE_LINES.includes(said)) && isATrade(settlement, firstOf(c));

/** The power a person stands first of, or ''. @param {PlacedCard} card */
const firstOf = (card) => String((Array.isArray(card.memberships) ? /** @type {Membership[]} */ (card.memberships) : []).find((m) => m?.rank === 1)?.power ?? '');

/** @param {any} settlement @param {string} power */
function weighs(settlement, power) {
  const { seat, others } = sharesOf(settlement);
  const all = [...(seat ? [seat] : []), ...others];
  const mine = all.find((r) => r.name === power);
  return !!mine && (all.filter((r) => r.share > mine.share).length < 2 || (!!seat && mine.share >= seat.share * NEAR_THE_SEAT));
}

/** Does this person keep the faith's largest house, by the weight each house has in the place? A card that names no house is not asked. @param {PlacedCard} c @param {any} settlement */
function keepsTheLargest(c, settlement) {
  const own = /** @type {{ kind?: unknown, key?: unknown } | null | undefined} */ (c.institution);
  if (!own || own.kind !== 'house') return true;
  const weight = (/** @type {unknown} */ name) => Number(backingRowFor(String(name))?.weight) || 0;
  return liveInstitutions(settlement).filter((/** @type {any} */ i) => i?.category === 'Religious').every((/** @type {any} */ i) => weight(i.name) <= weight(own.key));
}

/**
 * @param {unknown} card a person of the settlement @param {unknown} settlement
 * @param {ReadonlySet<unknown>} [taken] the lines other cards have: none of them is said again while another is free
 * @returns {string} the line of the card's place, as it is so beside the rest of the record; '' where it has none
 */
export function cardPlaceShown(card, settlement, taken = new Set()) {
  const c = /** @type {PlacedCard} */ (card && typeof card === 'object' ? card : {});
  const line = typeof c.structuralPosition === 'string' ? c.structuralPosition : '';
  if (!line || written(c, 'structuralPosition', settlement, line)) return line;
  const said = lineOfTheForce(lineSaidAnew(line), settlement); // ROUND 2, force (8): a commander of volunteers is short of no pay
  const power = firstOf(c);
  if (isPlaceOfASmallerHouse(said) && firstOfATrade(c, settlement, said)) {
    const free = FIRST_OF_A_TRADE_LINES.filter((x) => !taken.has(x));
    return pickedFor(free.length ? free : FIRST_OF_A_TRADE_LINES, c, settlement, 'cardPlace');
  }
  if (power && Object.hasOwn(OF_LITTLE_WORD, said) && weighs(settlement, power)) return OF_LITTLE_WORD[said];
  if (said === FAITH_OF_A_LARGE_PLACE && !keepsTheLargest(c, settlement)) return FAITH_OF_A_HOUSE;
  if (Object.hasOwn(WITHOUT_ORDER, said) && !somebodyPatrols(settlement)) return WITHOUT_ORDER[said];
  if (said.startsWith(LEAVES_JUDGING)) {
    const ties = /** @type {{ relationships?: unknown }} */ (settlement)?.relationships;
    const judges = (Array.isArray(ties) ? ties : []).some((t) => typeof t?.tension === 'string' && t.tension.startsWith(`${String(c.name)} has been appointed to judge a case `));
    if (judges) return said.replace(LEAVES_JUDGING, () => JUDGES_TOO);
  }
  return said;
}

/**
 * THE WHOLE ROW: the place, and with it the limit and the want that were dealt in the same row. What a maker wrote stays, field by field.
 * @param {unknown} card @param {unknown} settlement @param {ReadonlySet<unknown>} [taken] the places other cards have @returns {{ place: string, limit: unknown, want: unknown }} the limit and the want as stored where they hold
 */
export function cardRowShown(card, settlement, taken = new Set()) {
  const c = /** @type {PlacedCard} */ (card && typeof card === 'object' ? card : {});
  const place = cardPlaceShown(c, settlement, taken);
  const want = /** @type {{ short?: unknown } | null | undefined} */ (c.goal)?.short;
  const first = !!place && !written(c, 'structuralPosition', settlement, c.structuralPosition) && firstOfATrade(c, settlement, place);
  return {
    place,
    limit: written(c, 'activeConstraint', settlement, c.activeConstraint) ? c.activeConstraint : first && isLimitOfASmallerHouse(c.activeConstraint) ? pickedFor(LIMITS_OF_THE_FIRST, c, settlement, 'cardLimit') : lineOfTheForce(c.activeConstraint, settlement), // ROUND 2, force (8): by who bears the arms, as the place
    want: written(c, 'goal.short', settlement, want) ? want : first && isWantOfASmallerHouse(want) ? pickedFor(WANTS_OF_THE_FIRST, c, settlement, 'cardWant') : lineOfTheForce(want, settlement),
  };
}
/** The limits that may stand on a card: the first of a trade takes none of a smaller house. @param {string[]} lines @param {unknown} card @param {unknown} settlement @returns {string[]} */
export function limitsThatHold(lines, card, settlement) {
  const c = /** @type {PlacedCard} */ (card && typeof card === 'object' ? card : {});
  if (!lines.some((line) => isLimitOfASmallerHouse(line)) || !firstOfATrade(c, settlement, cardPlaceShown(c, settlement))) return lines;
  return [...LIMITS_OF_THE_FIRST, ...lines.filter((line) => !isLimitOfASmallerHouse(line))];
}
