/**
 * generators/people/unity.js: THE UNITY OF A POWER (the owner's word of 2026-12-24): a power gains or loses up to a tenth by how its people
 * stand with one another. Its sum is over the ties between two of its members, each worth its kind's sign times its strength's rung
 * (standing.js :: tieWorth), half as much again where one of the two is its first, a quarter more where the better of the two is its
 * second; against its number of members, three at least. A power of one member, or with no tie among its members, stands as it is.
 *
 * Laid once on the powers' finished figures, which are then brought back to the total they held in whole points, no figure moved by more
 * than a tenth of itself. It never moves the seat, and a power the page does not list keeps its figure. Nothing about it is printed: the
 * points it moved are kept in `townPlaces.unity`, so that a change of the settlement works on the figures without them and lays it again.
 * Draws nothing.
 * @enforced-by tests/generators/people/unity.test.js
 */
import { nameOf } from '../../domain/rulingPower.js';
import { withOwnMoved } from '../../domain/seat/governmentRecord.js';
import { tieWorth } from './standing.js';

/** @typedef {Record<string, any>} Rec */

/** THE DIALS: the most a power moves, as a part of itself; how much more a tie of its first and of its second counts; the fewest members it is read against. */
export const UNITY_TUNING = Object.freeze({ most: 1 / 10, first: 1.5, second: 1.25, fewest: 3 });

const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const placeIn = (/** @type {Rec} */ card, /** @type {string} */ power) => list(card.memberships).find((m) => m.power === power);

/**
 * What a power's people make of it: one, up to a tenth more or less.
 * @param {string} power @param {ReadonlyArray<Rec>} people @param {ReadonlyArray<Rec>} ties @returns {number}
 */
export function unityOf(power, people, ties) {
  const ranks = new Map(people.filter((card) => card && !card.ousted && placeIn(card, power)).map((card) => [String(card.id), placeIn(card, power)?.rank ?? null]));
  if (ranks.size < 2) return 1;
  let sum = 0;
  for (const tie of ties) {
    const [one, two] = [String(tie?.from), String(tie?.to)];
    if (one === two || !ranks.has(one) || !ranks.has(two)) continue;
    const best = Math.min(ranks.get(one) ?? Infinity, ranks.get(two) ?? Infinity);
    sum += tieWorth(tie) * (best === 1 ? UNITY_TUNING.first : best === 2 ? UNITY_TUNING.second : 1);
  }
  return 1 + UNITY_TUNING.most * Math.max(-1, Math.min(1, sum / Math.max(UNITY_TUNING.fewest, ranks.size)));
}

/**
 * Figures brought to the total they held, in whole points, each within a tenth of what it was.
 * @param {ReadonlyArray<number>} figures @param {ReadonlyArray<number>} parts what each is multiplied by @returns {number[]}
 */
export function figuresByUnity(figures, parts) {
  const total = figures.reduce((sum, v) => sum + v, 0);
  const weighed = figures.map((v, i) => v * parts[i]);
  const all = weighed.reduce((sum, v) => sum + v, 0);
  if (!(all > 0) || figures.some((v) => !Number.isInteger(v) || v < 0)) return [...figures];
  const most = figures.map((v) => Math.floor(v * UNITY_TUNING.most + 1e-9));
  const want = weighed.map((v) => (v / all) * total);
  const next = want.map((v, i) => Math.max(figures[i] - most[i], Math.min(figures[i] + most[i], Math.floor(v))));
  let left = total - next.reduce((sum, v) => sum + v, 0);
  while (left !== 0) {
    const step = Math.sign(left);
    const open = next.map((v, i) => i).filter((i) => Math.abs(next[i] + step - figures[i]) <= most[i]);
    if (!open.length) return [...figures];
    const at = open.reduce((best, i) => (step * (want[i] - next[i]) > step * (want[best] - next[best]) ? i : best));
    next[at] += step;
    left -= step;
  }
  return next;
}

/** A power's figure moved by some points; the seat's own part of an older record moves with it. @param {Rec} ps @param {number} at @param {number} by @returns {Rec} */
function movedAt(ps, at, by) {
  const row = ps.factions[at];
  const seated = row.isGoverning === true ? withOwnMoved(/** @type {any} */ (ps), by) : ps;
  return { ...ps, ...(seated.seat ? { seat: seated.seat } : {}), factions: ps.factions.map((/** @type {Rec} */ f) => (f === row ? { ...f, power: Number(f.power) + by } : f)) };
}
/** @param {Rec} settlement @param {Array<{ power: string, by: number }>} rows */
function keepMoved(settlement, rows) {
  const { unity: _was, ...rest } = settlement.townPlaces ?? {};
  const next = { ...rest, ...(rows.length ? { unity: rows } : {}) };
  if (Object.keys(next).length) settlement.townPlaces = next;
  else delete settlement.townPlaces;
}

/**
 * The record with the figures as they were before the unity of the powers was laid: a copy, or the same object where none was.
 * @template {Rec} T @param {T} settlement @returns {T}
 */
export function withoutUnity(settlement) {
  const rows = list(settlement?.townPlaces?.unity);
  if (!rows.length) return settlement;
  const next = { ...settlement };
  let ps = settlement.powerStructure;
  for (const { power, by } of rows) {
    const at = list(ps?.factions).length === ps?.factions?.length ? ps.factions.findIndex((/** @type {Rec} */ f) => nameOf(/** @type {any} */ (f)) === power) : -1;
    if (at >= 0 && Number.isFinite(Number(ps.factions[at].power))) ps = movedAt(ps, at, -Number(by));
  }
  /** @type {Rec} */ (next).powerStructure = ps;
  keepMoved(next, []);
  return next;
}

/** Lays the unity of its people on each power's figure, in place. The words are the caller's. @param {Rec} settlement figures without it @returns {Rec} */
export function layUnity(settlement) {
  const factions = list(settlement?.powerStructure?.factions);
  const open = factions.map((f, at) => ({ f, at, power: String(nameOf(/** @type {any} */ (f)) || '') })).filter(({ f }) => f.hidden !== true && Number.isFinite(f.power));
  const [people, ties] = [list(settlement?.npcs), list(settlement?.relationships)];
  const parts = open.map(({ power }) => unityOf(power, people, ties));
  const figures = open.map(({ f }) => Number(f.power));
  const next = parts.every((part) => part === 1) ? figures : figuresByUnity(figures, parts);
  /** @type {Array<{ power: string, by: number }>} */
  const moved = [];
  open.forEach(({ at, power }, i) => {
    const by = next[i] - figures[i];
    if (!by) return;
    settlement.powerStructure = movedAt(settlement.powerStructure, at, by);
    moved.push({ power, by });
  });
  keepMoved(settlement, moved);
  return settlement;
}
