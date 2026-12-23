/**
 * power/crisisFigures.js: WHAT A CRISIS DOES TO THE POWERS' FIGURES UNDER THE GRID'S LAW (the owner, 2026-12-23: "during a siege military
 * gets bolstered, what we are actually saying is that temporarily some or all of the institutions ... take their contributions from
 * someplace else and give it to the military").
 *
 * A crisis adds nothing and takes nothing. Each power keeps the figure it has without the crisis, less the part its own houses turned
 * away; the power they turned to gains it, by those houses' part of all that the houses of the place weigh. What the crisis step still
 * multiplies counts in an older place alone, and here in the office's word at the contest (`seatedRoster.js`).
 *
 * Pure and draw-free.
 */
import { backingRowFor } from '../../data/institutionBacking.js';
import { crisisMovesOf } from '../../domain/institutions/crisisAnswers.js';
import { sharesAfterMove } from '../../domain/institutions/crisisMoves.js';
import { tradePartnersOf } from '../../domain/institutions/houseTrade.js';
import { isCriminalInstitution } from '../../domain/corruption.js';

/** @typedef {{ left: (kind: string) => number, given: (to: string, crisis?: string) => number }} Figures  left: the part of a kind's houses still behind it, 0 to 1; given: a power's gain as a part of all the houses weigh, 0 to 1 (`own` with its crisis) */

/** What every house's answer makes of the powers. @param {ReadonlyArray<any>} institutions @param {ReadonlyMap<string, import('../../domain/institutions/crisisMoves.js').HouseMove>} moves @returns {Figures} */
function figuresOf(institutions, moves) {
  /** @type {Map<string, number>} */ const had = new Map();
  /** @type {Map<string, number>} */ const away = new Map();
  /** @type {Map<string, number>} */ const gained = new Map();
  let all = 0;
  const add = (/** @type {Map<string, number>} */ map, /** @type {string} */ key, /** @type {number} */ v) => map.set(key, (map.get(key) || 0) + v);
  for (const house of institutions) {
    const name = String(house?.name || '');
    const row = name ? backingRowFor(name) : null;
    if (!row || !(row.weight > 0) || isCriminalInstitution(house)) continue;
    all += row.weight;
    const move = moves.get(name);
    const after = move ? sharesAfterMove(row.shares, move) : null;
    for (const [kind, v] of Object.entries(row.shares)) {
      add(had, kind, v * row.weight);
      if (after) add(away, kind, (v - after.shares[kind]) * row.weight);
    }
    if (move && after && after.given > 0) add(gained, move.to === 'own' ? `own ${move.crisis}` : move.to, after.given * row.weight);
  }
  return {
    left: (kind) => ((had.get(kind) || 0) > 0 ? 1 - (away.get(kind) || 0) / /** @type {number} */ (had.get(kind)) : 1),
    given: (to, crisis = '') => (all > 0 ? (gained.get(to === 'own' ? `own ${crisis}` : to) || 0) / all : 0),
  };
}

/**
 * @param {ReadonlyArray<any>} institutions the native roster
 * @param {ReadonlyArray<{ type: string }>} crises
 * @param {{ seed: unknown, raised: (type: string) => boolean, place: { trust: number, unity: number }, enough: (type: string, figures: Figures) => boolean }} at the settlement's seed; raised: the crisis's own power stands on the list;
 *   place: how it stands when the crisis comes (`standingOfPlace`); enough: the power the crisis calls for has its floor
 * @returns {Figures & { moves: Map<string, import('../../domain/institutions/crisisMoves.js').HouseMove> }} moves: every house's answer
 */
export function crisisFigures(institutions, crises, { seed, raised, place, enough }) {
  const moves = crisisMovesOf(institutions, crises, { seed, raised, ...place, partners: tradePartnersOf(institutions), enough: (type, asked) => enough(type, figuresOf(institutions, asked)) });
  return { moves, ...figuresOf(institutions, moves) };
}
