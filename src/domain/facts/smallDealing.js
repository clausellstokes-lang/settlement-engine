/**
 * domain/facts/smallDealing.js: IS THE CRIME HERE A FEW PEOPLE'S SMALL DEALING, AND WHAT DO THEY DO (round 1 of the readings, defence, class 2)? Moved letter for letter
 * out of `display/defenceTruths.js`, which hands it on: the ties between the powers ask it too (`seat/tieGround.js`), and they are read on the first paint, where the
 * rest of that file has no place. Pure.
 * @enforced-by tests/domain/coherence/round1Defence.test.js, tests/domain/seat/tieGround.test.js, tests/build/engineChunkLazy.test.js
 */
import { isCriminalInstitution, rivalRingsOf } from '../corruption.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { weighedRecord } from '../seat/governmentRecord.js';
import { criminalStructureKeyOf, decidesOnCrime } from './criminalStructureKey.js';

/** @typedef {any} Rec a settlement as a page is handed it */

/** The stored names of what stands here. @param {Rec} r @returns {string[]} */
const standing = (r) => liveInstitutions(r).map((i) => String(/** @type {{ name?: unknown } | null} */ (i)?.name ?? '')).filter(Boolean);

/** A house of a gang or a guild of thieves, by its stored name; and one of smugglers, who work routes and hold no streets. */
const GANG = /\bgangs?\b|thieves|criminal factions|underground(?! network)|syndicate/i;
const SMUGGLERS = /smuggl|underground network/i;
/**
 * Whether the loose crime here is nobody's gang: the structure reads "semi-organized", no gang or guild stands, no two rings are rivals, and no
 * criminal power is strong enough to decide what crime goes on.
 * @param {Rec} r @returns {boolean}
 */
export function noGangHere(r) {
  if (criminalStructureKeyOf(r) !== 'semi-organized') return false;
  const seats = weighedRecord(r)?.powerStructure?.factions || [];
  return !standing(r).some((n) => GANG.test(n)) && !rivalRingsOf(seats, liveInstitutions(r)) && !seats.some(decidesOnCrime);
}
/** No gang, and smugglers. @param {Rec} r @returns {boolean} */
export const smugglersOnly = (r) => standing(r).some((n) => SMUGGLERS.test(n)) && noGangHere(r);
/** No gang and no smugglers: a few people's small dealing. @param {Rec} r @returns {boolean} */
export const smallDealingOnly = (r) => !standing(r).some((n) => SMUGGLERS.test(n)) && noGangHere(r);

/** A house, or a tie, that deals in goods. A smuggling house works routes (`SMUGGLERS`), so it is none of these. */
const DEALS_IN_GOODS = /\bfence\b|pawnbroker|bandit|black market/i;
const GAMBLING = /gambl/i;
/**
 * What the few people of a small dealing (`noGangHere`) do: they smuggle, they deal in goods, they live by gambling, or neither is all of it (houses of
 * several kinds, or of another kind, or none by name). @param {Rec} r @returns {'routes' | 'goods' | 'gambling' | 'other'}
 */
export function smallDealingKind(r) {
  if (standing(r).some((n) => SMUGGLERS.test(n))) return 'routes';
  const houses = liveInstitutions(r).map((i) => ({ name: String(i?.name ?? ''), crime: isCriminalInstitution(i) }))
    .filter(({ name, crime }) => crime || DEALS_IN_GOODS.test(name) || GAMBLING.test(name));
  if (!houses.length) return 'other';
  return houses.every(({ name }) => DEALS_IN_GOODS.test(name)) ? 'goods' : houses.every(({ name }) => GAMBLING.test(name)) ? 'gambling' : 'other';
}
