/**
 * domain/seat/crisisCurb.js: WHAT WHOEVER RULES CANNOT DECIDE ALONE WHILE A CRISIS LASTS (R131; the owner, 2026-12-23: "not necessarily that they take
 * the seat? Though they could. But define it a jump in power enough to compete and curb rules at least").
 *
 * The power a crisis calls for always comes to throw weight (`crisisMoves.js :: hasItsFloor`). Where it does not hold the seat, one sentence says what it has to
 * be asked about: the walls and the watch in a siege, the food in a famine. Nothing is stored: the line is read off the powers as they stand, and
 * with the crisis, or with the weight behind that power, it is gone. With several crises the strongest such power has the line.
 *
 * The maker's own page and print alone. Pure.
 */
import { CRISIS_CURB_LINES } from '../../data/governmentWhyLines.js';
import { powerNameWithArticle, powerVerb } from '../../data/people/powerSentenceName.js';
import { activeCrisisTypes } from '../facts/crisisKind.js';
import { hasItsFloor, powerOfCrisis, risingKinds } from '../institutions/crisisMoves.js';
import { openLeadersOf } from '../institutions/houseBonds.js';
import { governingFactionOf, nameOf } from '../rulingPower.js';
import { seatWayOf } from './seatState.js';

/** R1 CRISIS, class 5: the same of an empty seat that nobody inherits. VETOABLE wording. */
export const CURB_WHERE_NOBODY_INHERITS = 'Until the seat is filled, nothing about it is decided without {rival}.';

/**
 * The power that whoever rules cannot decide without, and the crisis that gives it that say; null where nobody curbs the ruler.
 * @param {any} settlement @returns {{ line: string, name: string, crisis: string } | null}
 */
export function curbOf(settlement) {
  if (settlement?.powerStructure?.seat?.from !== 'born') return null;
  const ruler = governingFactionOf(settlement);
  const rows = (Array.isArray(settlement.powerStructure.factions) ? settlement.powerStructure.factions : []).filter((/** @type {any} */ f) => f && f.hidden !== true);
  if (!ruler || !rows.length) return null;
  const share = (/** @type {any} */ f) => Number(f.power) || 0;
  const leader = openLeadersOf(settlement);
  const found = activeCrisisTypes(settlement).flatMap((/** @type {string} */ type) => {
    const own = powerOfCrisis(rows, type);
    const line = type === 'succession_void' && !['', 'crown'].includes(seatWayOf(settlement)) ? CURB_WHERE_NOBODY_INHERITS : CRISIS_CURB_LINES[type];
    return line ? risingKinds(type, Boolean(own)).map((kind) => ({ line, crisis: type, row: kind === 'own' ? own : rows.find((/** @type {any} */ f) => nameOf(f) === leader(kind)) })) : [];
  }).filter((/** @type {any} */ { row }) => row && row !== ruler && hasItsFloor(share(row), share(ruler), rows.map(share)))
    .sort((/** @type {any} */ x, /** @type {any} */ y) => share(y.row) - share(x.row))[0];
  return found ? { line: found.line, name: String(nameOf(found.row)), crisis: found.crisis } : null;
}

/** @param {any} settlement @returns {string} '' where nobody curbs the ruler */
export function curbLineOf(settlement) {
  const found = curbOf(settlement);
  if (!found) return '';
  const { name } = found;
  const words = /** @type {Record<string, string>} */ ({ rival: powerNameWithArticle(name), hold: powerVerb(name, 'holds', 'hold'), accept: powerVerb(name, 'accepts', 'accept') });
  return found.line.replace(/\{(\w+)\}/g, (/** @type {string} */ whole, /** @type {string} */ key) => words[key] ?? whole);
}
