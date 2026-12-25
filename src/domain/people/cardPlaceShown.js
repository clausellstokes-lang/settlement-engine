/**
 * domain/people/cardPlaceShown.js: A CARD'S PLACE IN THE ORDER, BESIDE WHAT ELSE THE SETTLEMENT SAYS (SLIPS POWER, 2026-12-25).
 *
 * The line (`npcs[].structuralPosition`) is chosen while the people are dealt, before the powers' shares, the ties and the ruler's
 * place have settled; so it may deny what another page prints. Asked again here, on the record as it stands:
 *   - "a smaller house behind the leading one", of the person who stands first of the Artisans or the Merchants;
 *   - "its word counts for little beyond the trade", of the head of one of the two strongest powers, or of one near the ruler;
 *   - "leaves judging to the court", of a ruler whom a tie has appointed to judge.
 * Another line of the same table, or one of those below, takes its place, always the same one for a person. No draw.
 *
 * ONE READER for the birth's last word (`npcStructure.js :: settleCardPlacesToRecord`) and, through `display/npcInteriorityRead.js ::
 * npcOnImportsOf`, for every page of a settlement saved before.
 * What a maker wrote stays. Pure.
 * @enforced-by tests/domain/people/cardPlaceShown.test.js
 */
import { pickVariantMixed } from '../../kernel/proseHash.js';
import { pickKeyOf } from '../display/pickKey.js';
import { sharesOf } from '../seat/seatState.js';
import { lineSaidAnew } from '../display/linesSaidAnew.js';
import { lineOfTheForce } from './linesOfVolunteers.js';

/** @typedef {{ power?: unknown, rank?: unknown }} Membership */
/** @typedef {{ id?: unknown, name?: unknown, structuralPosition?: unknown, memberships?: unknown, _userEdits?: Record<string, unknown> | null }} PlacedCard */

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
  'Heads the leading house in the trade, though its word counts for little beyond the trade.': 'Heads the leading house in the trade, and business is steady.',
  'Heads the casters, whose spells are in demand but whose word counts for little beyond them.': 'Heads the casters, with ordinary charms and wards to make.',
}));
const LEAVES_JUDGING = 'Holds the seat, and leaves judging to the court.';
const JUDGES_TOO = 'Holds the seat, and deals with whatever comes to its door.';
const SMALLER_HOUSE = /\bsmaller houses?\b/;
/** From this part of the seat's share a power is told as near it (`display/cardStandingRead.js`). */
const NEAR_THE_SEAT = 0.85;

/** The power a person stands first of, or ''. @param {PlacedCard} card */
const firstOf = (card) => String((Array.isArray(card.memberships) ? /** @type {Membership[]} */ (card.memberships) : []).find((m) => m?.rank === 1)?.power ?? '');

/** @param {any} settlement @param {string} power */
function weighs(settlement, power) {
  const { seat, others } = sharesOf(settlement);
  const all = [...(seat ? [seat] : []), ...others];
  const mine = all.find((r) => r.name === power);
  return !!mine && (all.filter((r) => r.share > mine.share).length < 2 || (!!seat && mine.share >= seat.share * NEAR_THE_SEAT));
}

/**
 * @param {unknown} card a person of the settlement @param {unknown} settlement
 * @param {ReadonlySet<unknown>} [taken] the lines other cards have: none of them is said again while another is free
 * @returns {string} the line of the card's place, as it is so beside the rest of the record; '' where it has none
 */
export function cardPlaceShown(card, settlement, taken = new Set()) {
  const c = /** @type {PlacedCard} */ (card && typeof card === 'object' ? card : {});
  const line = typeof c.structuralPosition === 'string' ? c.structuralPosition : '';
  if (!line || (c._userEdits && Object.hasOwn(c._userEdits, 'structuralPosition'))) return line;
  const said = lineOfTheForce(lineSaidAnew(line), settlement); // ROUND 2, force (8): a commander of volunteers is short of no pay
  const power = firstOf(c);
  if (power && SMALLER_HOUSE.test(said)) {
    // a trade's head bears one id in most places, so the settlement's own key tells the places apart
    const key = String(pickKeyOf(settlement, /** @type {{ _seed?: unknown } | null} */ (settlement)?._seed ?? ''));
    const free = FIRST_OF_A_TRADE_LINES.filter((x) => !taken.has(x));
    return pickVariantMixed(free.length ? free : FIRST_OF_A_TRADE_LINES, `${key}::cardPlace::${String(c.id ?? c.name ?? '')}`) ?? FIRST_OF_A_TRADE_LINES[0];
  }
  if (power && Object.hasOwn(OF_LITTLE_WORD, said) && weighs(settlement, power)) return OF_LITTLE_WORD[said];
  if (said.startsWith(LEAVES_JUDGING)) {
    const ties = /** @type {{ relationships?: unknown }} */ (settlement)?.relationships;
    const judges = (Array.isArray(ties) ? ties : []).some((t) => typeof t?.tension === 'string' && t.tension.startsWith(`${String(c.name)} has been appointed to judge a case `));
    if (judges) return said.replace(LEAVES_JUDGING, () => JUDGES_TOO);
  }
  return said;
}
