/**
 * generators/economy/criminalPower.js: THE ROAD, THE BRAKES AND THE READING, AS PURE RULES (CRIME 2; the design the
 * owner approved, the chair's record AB-5 point 4, as the chair's rulings R1 and R2 change it; the owner's words of
 * 2026-12-21, 07:02 UTC: "Rather than subtract make it a multiplier by percentages of what crime power remains.").
 * The road is laid on the record by `weightPass.js :: layCriminalPower` (step (iii)); the brakes and the reading are read
 * by nothing yet.
 *
 * The fixed order: the capture (`criminalCapture.js`) buys points on the road; the watch and the faith each leave a
 * share of them; what remains is read on the nought to 100 scale; that reading cuts order by a share.
 *
 * EVERY NUMBER IS HANDED IN (`t`), each the owner's to strike; this file holds none. They will stand in one file of
 * named constants (the chair's ruling R3).
 *
 * Pure: no draw, no store, no write.
 */
import { detExp } from '../../kernel/detMath.js';
import { CRIMINAL_POWER_TUNING } from '../../data/criminalPowerTuning.js';
import { prosperityRank } from '../../data/constants.js';
import { criminalCaptureOf } from './criminalCapture.js';
import { criminalTakeOf } from './incomeShares.js';
import { defenceWillHoldOf } from '../defenseGenerator.js';
import { getPriorities } from '../priorityHelpers.js';
import { houseBacksOf } from '../../domain/dossier/powerSupport.js';
import { liveInstitutions } from '../../domain/institutions/institutionRoster.js';
import { isDefenceOrOrder } from '../../domain/townEdit/weightWorking.js';
import { isCriminalInstitution } from '../../domain/corruption.js';

/**
 * @typedef {{ dial: number, ceilBase: number, ceilStep: number, watchFloor: number, watchSpan: number, brokenChain: number,
 *   faithFloor: number, faithSpan: number, K: number, S: number, orderCut: number, floor: number }} CriminalPowerNumbers
 */

/**
 * THE ROAD: the points of the hundred the capture buys. Par or less at the first point and less at each point after;
 * never above the ceiling; wealth (the prosperity rung) raises the ceiling only.
 * @param {number} capture points of the town's income the criminal power commands
 * @param {number} rank the prosperity rung, nought upward
 * @param {CriminalPowerNumbers} t
 */
export function crimePointsBoughtOf(capture, rank, t) {
  const ceiling = t.ceilBase + t.ceilStep * Math.max(0, Number(rank) || 0);
  const money = Math.max(0, Number(capture) || 0);
  return ceiling * (1 - detExp((-t.dial * money) / ceiling));
}

/**
 * THE WATCH'S BRAKE: the share of crime the watch leaves, read on the order score before crime. Never above the whole
 * (the watch never lifts crime), never below its floor. The part of the guard that backs the criminal power does not
 * cut; a broken chain of the watch halves the cut.
 * @param {number} order the order score before crime
 * @param {CriminalPowerNumbers} t
 * @param {{ corrupt?: number, chainBroken?: boolean }} [at]
 */
export function watchLeavesOf(order, t, at = {}) {
  const honest = 1 - Math.min(1, Math.max(0, Number(at.corrupt) || 0));
  let leaves = Math.min(1, Math.max(t.watchFloor, 1 - (Math.max(0, Number(order) || 0) * honest) / t.watchSpan));
  if (at.chainBroken) leaves = 1 - (1 - leaves) * t.brokenChain;
  return leaves;
}

/**
 * THE FAITH'S BRAKE: the share of crime the faith leaves, between its floor and the whole, never more.
 * @param {number} religion the maker's religion dial
 * @param {CriminalPowerNumbers} t
 */
export function faithLeavesOf(religion, t) {
  return Math.min(1, Math.max(t.faithFloor, 1 - ((Number(religion) || 0) - 50) / t.faithSpan));
}

/**
 * THE READING (nought to 100) defence and the safety word hold. No hard top: a curve that nears 100. The maker's crime
 * dial keeps its force IN EVERY TOWN (the chair's ruling of 09:15 UTC on 2026-12-21): the greater of the curve and S
 * times the dial through the brakes, so a town with a criminal house never reads less crime than the same town without
 * one. Never below the floor.
 * @param {{ points: number, working: boolean, dial: number, watch: number, faith: number }} town `points`: what remains
 *   after the brakes; `working`: a criminal house works (no longer read; kept for the callers to come); `dial`: the maker's crime dial; `watch`, `faith`: what each leaves
 * @param {CriminalPowerNumbers} t
 */
export function crimeReadingOf(town, t) {
  let reading = 100 * (1 - detExp(-Math.max(0, Number(town.points) || 0) / t.K));
  reading = Math.max(reading, t.S * (Number(town.dial) || 0) * town.watch * town.faith);
  return Math.max(t.floor, reading);
}

/**
 * CRIME AGAINST ORDER: what remains of crime cuts order by a share; no points are taken.
 * @param {number} order the order score before crime
 * @param {number} crime the reading, nought to 100
 * @param {CriminalPowerNumbers} t
 */
export function orderAfterCrimeOf(order, crime, t) {
  return order * (1 - (t.orderCut * crime) / 100);
}

/**
 * THE ROAD ON A SETTLED RECORD (CRIME 3, step (iii); the chair's ruling R6: a reader of the settled record). The capture
 * (the take the working criminal houses earn, whether or not a line prints, and the lawful houses' backed part) buys
 * points of the hundred on the road, the ceiling raised by the prosperity rung alone. A crisis alone lifts nothing.
 * @param {any} town @param {import('./criminalPower.js').CriminalPowerNumbers} [t]
 * @returns {{ capture: number, own: number, backed: number, points: number, power: string | null }}
 */
export function criminalRoadOf(town, t = CRIMINAL_POWER_TUNING) {
  const c = criminalCaptureOf(town, { take: criminalTakeOf(town) });
  const rank = Math.max(0, prosperityRank(town?.economicState?.prosperity));
  return { capture: c.capture, own: c.own, backed: c.backed, points: crimePointsBoughtOf(c.capture, rank, t), power: c.power };
}

/**
 * THE BRAKES ON A SETTLED RECORD (CRIME 3, step (iv) a; the design of AB-5 point 4 (f), (g)). A reader, no write, in the
 * one fixed order: order before crime (the existing order score without its crime part); the watch's share, read on it,
 * the part of the guard's weight that backs the criminal power not cutting, a broken chain of the watch (the garrison's)
 * halving the cut; the faith's share; the points that remain; the reading (R1, R2); order after crime by a share.
 * R5 (the chair's ruling, held): with `{ part: 'own' }` the capture is the criminal houses' own part alone (what a
 * reader's order and safety word are reckoned from); the lawful houses' backed part reaches the maker's eyes only.
 * @param {any} town @param {{ part?: 'all' | 'own' }} [opts] @param {CriminalPowerNumbers} [t]
 */
export function criminalBrakesOf(town, opts = {}, t = CRIMINAL_POWER_TUNING) {
  const road = criminalRoadOf(town, t);
  const capture = opts.part === 'own' ? road.own : road.capture;
  const rank = Math.max(0, prosperityRank(town?.economicState?.prosperity));
  const bought = crimePointsBoughtOf(capture, rank, t);
  const parts = defenceWillHoldOf(town).parts;
  const orderBefore = Math.min(100, Math.max(0, parts.filter((p) => p.id !== 'crime').reduce((a, p) => a + (p.dims.int || 0), 0)));
  const backs = houseBacksOf(town);
  const toCrime = (/** @type {string} */ name) => (road.power ? (backs.get(name) || []).filter((b) => String(b.faction) === road.power).reduce((a, b) => a + (Number(b.share) || 0), 0) : 0);
  const guards = liveInstitutions(town).filter((i) => isDefenceOrOrder(String(i?.name)) && !isCriminalInstitution(/** @type {any} */ (i)));
  const weightOf = (/** @type {any} */ i) => Number((backs.get(String(i.name)) || [])[0]?.weight) || 0;
  const gw = guards.reduce((a, i) => a + weightOf(i), 0);
  const corrupt = gw > 0 ? guards.reduce((a, i) => a + weightOf(i) * toCrime(String(i.name)), 0) / gw : 0;
  const chain = /** @type {any[]} */ (town?.economicState?.activeChains || []).find((c) => c?.chainId === 'garrison');
  const chainBroken = !!chain && (chain.status === 'impaired' || chain.status === 'broken');
  const watch = watchLeavesOf(orderBefore, t, { corrupt, chainBroken });
  const pri = getPriorities(town?.config || {});
  const faith = faithLeavesOf(pri.religion, t);
  const points = bought * watch * faith;
  const dial = Number(pri.criminal) || 0;
  const crime = crimeReadingOf({ points, working: true, dial, watch, faith }, t);
  return { capture, own: road.own, backed: road.backed, bought, orderBefore, corrupt, chainBroken, watch, faith, points, dial, crime, orderAfter: orderAfterCrimeOf(orderBefore, crime, t), power: road.power };
}
