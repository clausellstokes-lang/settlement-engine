/**
 * domain/townEdit/heldSeat.js: A REMOVAL NEVER MOVES THE SEAT (REMOVING 1, (d) and (e); the owner's order of 2026-12-22).
 *
 * The town editor works a town over by the simulator's own functions (houseWorking.js :: workTown), and under the grid's law the
 * simulator asks anew who holds the seat. A removal must not ask: the power that rules keeps the seat, with its government and its
 * way of ruling. What leaves with a crisis is the crisis's own: its council or its regent, the Occupiers (the power that ruled before
 * them has the seat back), and the words it said of whoever governs. No roll in any of it.
 *
 * `heldSeatOf(settlement, dropped)` is the decision a working lays; `holdTheSeat(ctx, decision, dropped)` lays it on the working's
 * powers just before the pass that would decide, which then replays the seat it finds (`power/economyReconciliation.js`: a structure that
 * carries its `seat` is replayed with that seat held). `keepTheSeat` does the same to a working of an older law, which folds its
 * government after the making. Pure of any store, browser, network and clock.
 * @enforced-by tests/domain/townEdit/removalKeepsTheSeat.test.js
 */
import { decisionOf, layGovernment, seatPowerOf } from '../seat/governmentRecord.js';
import { plainHolderOf, seatAfterCrisis, withCrisesRead } from '../seat/changeOfRuler.js';
import { GOVERNMENT_BOXES, governmentOfCrisis } from '../../data/governmentGrid.js';
import { projectPowerGenerationIntent } from '../../generators/power/economyReconciliation.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {import('../seat/governmentRecord.js').SeatDecision} SeatDecision */

/** @param {unknown} v @returns {Rec[]} the crises of a container: none, one, or a list */
const entriesOf = (v) => (Array.isArray(v) ? v : v ? [v] : []).filter((e) => !!e && typeof e === 'object');

/**
 * The seat as the record holds it, less what a dropped crisis brought to it; null where the record names no seat.
 * @param {Rec} settlement @param {string | null} [dropped] the type of the crisis that leaves @returns {SeatDecision | null}
 */
export function heldSeatOf(settlement, dropped = null) {
  const ps = settlement?.powerStructure;
  if (!ps?.seat || typeof ps.seat !== 'object') return null;
  if (!dropped) return decisionOf(ps);
  const stand = entriesOf(settlement.stress).map((e) => String(e.type ?? '')).filter((type) => type && type !== dropped);
  const decision = decisionOf(seatAfterCrisis(ps, [dropped], stand));
  // another crisis that stands may bring a council of its own, where it is the holder's to raise, once the first one's has left
  if (!decision || decision.crisis || decision.standing || decision.from !== 'born') return decision;
  const now = governmentOfCrisis(stand, /** @type {any} */ (decision), decision.kind);
  return now ? { ...decision, crisis: { kind: now.kind, part: 0, government: now.government } } : decision;
}

/**
 * The seat as the record holds it, under the crises that stand once a maker adds one: the same power by the same way (R89), with the government
 * the crises give it where one of them is its own to raise. Null where the record names no seat, and where the Occupiers take it.
 * @param {Rec} settlement @param {string} added the type of the crisis that comes @returns {SeatDecision | null}
 */
export function heldSeatUnder(settlement, added) {
  const ps = settlement?.powerStructure;
  if (added === 'occupied' || !ps?.seat || typeof ps.seat !== 'object') return null;
  return decisionOf(withCrisesRead(ps, [...entriesOf(settlement.stress).map((e) => String(e.type ?? '')), added]));
}

/** A government's words with what the crises that stand say of whoever governs, in place of what was said. @param {Rec} government @param {{ modifiers: string[], tail: string }} said */
function saidAnew(government, said) {
  const box = GOVERNMENT_BOXES.find((b) => b.key === government.box && String(government.desc ?? '').startsWith(b.line));
  return { ...government, desc: box ? [box.line, said.tail].filter(Boolean).join(' ') : government.desc, modifiers: [...said.modifiers] };
}

/**
 * Lay the held seat on the powers of a working under the grid's law, in place, before the pass that would decide.
 * @param {Rec} ctx the working's context @param {SeatDecision} held @param {boolean} anew read the crises' words about whoever governs again
 * @param {unknown} [hall] how much of the hall the criminals had on the record: a seat that says the same has it from there, and the working says it anew (hallCapture.js)
 */
export function holdTheSeat(ctx, held, anew, hall = null) {
  /** @type {Rec} */
  let decision = hall && /** @type {Rec} */ (held).captureState === hall ? { ...held, captureState: null } : held;
  if (anew) {
    /** @type {any} */ let told = null;
    projectPowerGenerationIntent(ctx.powerIntent, ctx.economicState, { told: (/** @type {any} */ t) => { told = t; } });
    // a seat that a maker filled is not empty again because the void still stands
    const modifiers = /** @type {string[]} */ (told?.said.modifiers ?? []).filter((m) => m !== 'vacant' || held.vacant);
    const said = { modifiers, tail: String(told?.said.tail ?? '') };
    decision = { ...saidAnew(decision, said), folk: saidAnew(held.folk, said), vacant: held.vacant && modifiers.includes('vacant') };
  }
  // the Elders or the Officials stand on the list while they hold the seat, and only then; so does a lord whom the office alone put there
  const plain = plainHolderOf(ctx.tier);
  const factions = ctx.powerStructure.factions.filter((/** @type {Rec} */ row) => row.faction === held.power || (row.faction !== plain && !(row.isGoverning === true && row.rawPower === 0)));
  ctx.powerStructure = layGovernment({ ...ctx.powerStructure, factions }, /** @type {SeatDecision} */ (decision));
}

/** The seat kept on a finished working whose own reading gave it to another power. @template {Rec} T @param {T} working @param {SeatDecision} held @returns {T} */
export function keepTheSeat(working, held) {
  return seatPowerOf(/** @type {any} */ (working)) === held.power ? working : { ...working, powerStructure: layGovernment(working.powerStructure, held) };
}

/** Is the seat of a working another than the record's: another power's, or a government of another name? @param {Rec} working @param {Rec} settlement @returns {boolean} */
export function seatDiffers(working, settlement) {
  const [a, b] = [working, settlement].map((s) => s?.powerStructure?.seat);
  return !!a && !!b && (seatPowerOf(/** @type {any} */ (working)) !== seatPowerOf(/** @type {any} */ (settlement)) || a.name !== b.name);
}
