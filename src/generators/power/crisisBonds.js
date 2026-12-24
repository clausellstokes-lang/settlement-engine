/**
 * power/crisisBonds.js: THE HOUSES' ANSWERS ONCE THE PLACE HAS ITS PEOPLE (R129). The power step asks every house by its work and its trade
 * (`crisisFigures.js`), and the seat is decided on that. The people, their ties and the powers' quarrels are made after it; here each house
 * is asked again with them, by the same dice, and the powers' shares move by the difference in what the houses give, point for point as a
 * maker's slider moves them (`domain/townEdit/backsFeed.js`). Who holds the seat does not change: a ruler may stand weaker for it. The end of
 * every change asks the same, once everybody has their place (`domain/townEdit/placesAnew.js`).
 *
 * Draw-free. Under the grid's law alone; the settlement handed in is never changed.
 */
import { sameJson } from '../../kernel/sameJson.js';
import { houseBacksOf } from '../../domain/dossier/powerSupport.js';
import { crisisMovesOf, standingOfPlace } from '../../domain/institutions/crisisAnswers.js';
import { hasItsFloor, powerOfCrisis, risingKinds, standingCrises, writtenMoves, writtenMovesOf } from '../../domain/institutions/crisisMoves.js';
import { houseBondsOf, openLeadersOf } from '../../domain/institutions/houseBonds.js';
import { tradePartnersOf } from '../../domain/institutions/houseTrade.js';
import { isMaterializedCustomContent } from '../../domain/content/customContentSemanticAuthority.js';
import { nameOf } from '../../domain/rulingPower.js';
import { renormalizeFactionPower } from './renormalizeFactionPower.js';

/** Each power's part of all that the houses give, in points of a hundred. @param {any} settlement @returns {Map<string, number>} */
function supportOf(settlement) {
  /** @type {Map<string, number>} */
  const sums = new Map();
  for (const backs of houseBacksOf(settlement).values()) for (const b of backs) sums.set(b.faction, (sums.get(b.faction) || 0) + b.share * b.weight);
  const all = [...sums.values()].reduce((x, y) => x + y, 0);
  return new Map([...sums].map(([name, v]) => [name, all > 0 ? (v / all) * 100 : 0]));
}

/** What the rounding of two stored figures can take from a power against the ruler's, or give it. */
const ROUNDED_AWAY = 2;

/**
 * @template T @param {T} record
 * @param {{ again?: boolean }} [opts] again: the record's answers and figures were settled before, and its figures are whole numbers since. The
 *   calls begin where the record has them (`crisisAnswers.js`), and one is made or taken back only where a floor is missed, or held without it,
 *   by more than the rounding: else a step that moved nothing would call every institution out once more, or send them home.
 * @returns {T}
 */
export function settleCrisisMoves(record, { again = false } = {}) {
  const settlement = /** @type {any} */ (record);
  const powers = settlement?.powerStructure;
  const crises = standingCrises(settlement?.stress);
  if (powers?.seat?.from !== 'born' || !crises.length || !Array.isArray(powers.factions)) return record;
  const houses = (settlement.institutions || []).filter((/** @type {any} */ i) => !isMaterializedCustomContent(i));
  const bondOf = houseBondsOf(settlement);
  const leader = openLeadersOf(settlement);
  const { crisisMoves: _was, ...rest } = powers;
  const before = supportOf(settlement);
  /** The powers' shares with these answers in place of the ones the power step had. @param {ReadonlyArray<import('../../domain/institutions/crisisMoves.js').WrittenMove>} crisisMoves */
  const sharesWith = (crisisMoves) => {
    const after = supportOf({ ...settlement, powerStructure: { ...rest, crisisMoves } });
    return powers.factions.map((/** @type {any} */ f) => {
      const name = String(nameOf(f));
      return f.hidden === true ? { ...f } : { ...f, power: Math.max(1, (Number(f.power) || 0) + (after.get(name) || 0) - (before.get(name) || 0)) };
    });
  };
  const raised = (/** @type {string} */ type) => Boolean(powerOfCrisis(powers.factions, type));
  const { crisisMoves, crisisHolds } = writtenMoves(crisisMovesOf(houses, crises, {
    seed: settlement.config?._seed ?? settlement._seed, partners: tradePartnersOf(houses), ...standingOfPlace(settlement),
    raised, stands: (kind) => Boolean(leader(kind)), bond: (house, to, crisis) => bondOf(house, to, crisis)?.value ?? 0,
    were: again ? writtenMovesOf(powers) : null,
    enough: (type, asked, leave = 0) => {
      const kinds = risingKinds(type, raised(type));
      const factions = kinds.length ? sharesWith(writtenMoves(asked).crisisMoves) : [];
      const ruler = factions.find((/** @type {any} */ f) => f.isGoverning === true);
      const rising = kinds.map((kind) => (kind === 'own' ? powerOfCrisis(factions, type) : factions.find((/** @type {any} */ f) => String(nameOf(f)) === leader(kind)))).filter(Boolean);
      const others = (/** @type {any} */ row) => factions.filter((/** @type {any} */ f) => f !== row && f.hidden !== true).map((/** @type {any} */ f) => f.power);
      return !ruler || !rising.length || rising.some((f) => f === ruler || hasItsFloor(f.power + leave * ROUNDED_AWAY, ruler.power, others(f)));
    },
  }));
  const { crisisHolds: heldBack, ...bare } = settlement;
  const held = crisisHolds.length ? { ...bare, crisisHolds } : heldBack === undefined ? settlement : bare;
  if (sameJson(crisisMoves, powers.crisisMoves || [])) return held;
  return { ...held, powerStructure: { ...rest, ...(crisisMoves.length ? { crisisMoves } : {}), factions: renormalizeFactionPower(sharesWith(crisisMoves)) } };
}
