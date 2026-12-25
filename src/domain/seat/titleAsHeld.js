/**
 * domain/seat/titleAsHeld.js: THE SEAT'S TITLE IN THE FORM OF THE ONE WHO HOLDS IT (COHERENCE, 2026-12-24).
 *
 * A birth decides the government before anybody is born, and rolls the ruler's sex with it only where the government's own name has two
 * forms (a Merchant King, a Merchant Queen). Where the title alone has two (many peoples' words for a chieftain, a steward, an elder), it
 * is laid in the older form, and waits here for the person: asked as soon as the seat is taken, before a sentence calls them by it; after
 * a reroll of the people; and after every change that may have put another in the seat (domain/townEdit/placesAnew.js).
 *
 * Only a title the grid itself gave is touched, and only where it stands in the other form. The one who bears it as their work bears the
 * same form. No roll.
 * @enforced-by tests/domain/seat/titleAsHeld.test.js
 */
import { GOVERNMENT_BOXES } from '../../data/governmentGrid.js';
import { seatTitleOf } from '../../data/seatTitles.js';
import { peopleKeyOf } from '../../generators/people/peopleKeyOf.js';
import { resolveSettlementCulture } from '../resolveCulture.js';
import { seatPowerOf } from './governmentRecord.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {import('../../data/governmentGrid.js').GovernmentBox} GovernmentBox */

/** The box a government has: by its name; where a maker named it, by its line, or as the one box of its key. @param {Rec} government @param {ReadonlyArray<Readonly<GovernmentBox>>} [among] */
export function boxOfSeat(government, among = GOVERNMENT_BOXES) {
  const own = among.filter((b) => b.key === government.box);
  return own.find((b) => b.name === government.name || b.femaleName === government.name)
    ?? own.find((b) => String(government.desc ?? '').startsWith(b.line)) ?? (own.length === 1 ? own[0] : null);
}

/** The one who sits in the seat: the first of the power in it. @param {Rec} town @param {Rec[]} people @returns {Rec | undefined} */
const holderOf = (town, people, power = seatPowerOf(town)) => people.find((p) => !p?.ousted && Array.isArray(p?.memberships)
  && p.memberships.some((/** @type {Rec} */ m) => m?.power === power && m?.rank === 1));

/**
 * The titles of the seat, and of the folk's government beside it, as the one in the seat bears them; and the words of their card that say it.
 * @param {Rec} town its `powerStructure` is replaced, never written @param {Rec[]} [people] who lives there; the holder's card is written
 * @returns {boolean} did a title change?
 */
export function titleAsHeld(town, people = town?.npcs) {
  const seat = town?.powerStructure?.seat;
  const holder = seat && Array.isArray(people) ? holderOf(town, people) : null;
  const sex = holder?.gender;
  if (!holder || (sex !== 'male' && sex !== 'female')) return false;
  const culture = resolveSettlementCulture(town);
  const at = { tier: String(town.tier ?? '').toLowerCase(), culture, people: peopleKeyOf(culture, town._seed ?? town.id) };
  /** @param {Rec | null | undefined} government @returns {[string, string, string] | null} where the title stands, as it is and as it is held */
  const moved = (government) => {
    const box = government?.box ? boxOfSeat(government) : null;
    if (!government || !box) return null;
    const [held, other] = [sex, sex === 'male' ? 'female' : 'male'].map((of) => seatTitleOf(box, { ...at, sex: of }));
    const key = held === other ? undefined : ['title', 'first'].find((k) => government[k] === other);
    return key ? [key, other, held] : null;
  };
  const [own, folk] = [moved(seat), moved(seat.folk)];
  if (!own && !folk) return false;
  town.powerStructure = { ...town.powerStructure, seat: { ...seat, ...(own ? { [own[0]]: own[2] } : {}), ...(folk ? { folk: { ...seat.folk, [folk[0]]: folk[2] } } : {}) } };
  if (own) {
    const [, was, is] = own;
    const word = (/** @type {unknown} */ said) => (said === was ? is : said === `the ${was.toLowerCase()}` ? `the ${is.toLowerCase()}` : said);
    for (const key of ['role', 'title']) if (word(holder[key]) !== holder[key]) holder[key] = word(holder[key]);
    if (holder.institution && word(holder.institution.title) !== holder.institution.title) holder.institution = { ...holder.institution, title: word(holder.institution.title) };
  }
  return true;
}
