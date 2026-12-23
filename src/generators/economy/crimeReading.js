/**
 * generators/economy/crimeReading.js: THE ROAD, THE BRAKES AND THE READING, AS PURE RULES (CRIME 2 and CRIME 3, moved
 * here whole from `criminalPower.js` by CRIME 4 at step (iv) c; the chair's ruling R6: a pure reader of the settled
 * record in a module defence may import). It imports nothing of defence, so defence reads the reading from the record
 * wherever its profile is derived again; `criminalPower.js` re-exports every rule here and holds the brakes that read
 * defence's order before crime.
 *
 * The fixed order: the capture (`criminalCapture.js`) buys points on the road; the watch and the faith each leave a
 * share of them; what remains is read on the nought to 100 scale; that reading cuts order by a share.
 *
 * EVERY NUMBER IS HANDED IN (`t`); they stand in one file of named constants (`src/data/criminalPowerTuning.js`, R3).
 *
 * Pure: no draw, no store, no write.
 */
import { detExp } from '../../kernel/detMath.js';
import { CRIMINAL_POWER_TUNING, WATCH_SUPPLY_CHAIN } from '../../data/criminalPowerTuning.js';
import { prosperityRank } from '../../data/constants.js';
import { criminalCaptureOf } from './criminalCapture.js';
import { criminalTakeOf } from './incomeShares.js';
import { getPriorities } from '../priorityHelpers.js';
import { houseBacksOf } from '../../domain/dossier/powerSupport.js';
import { liveInstitutions } from '../../domain/institutions/institutionRoster.js';
import { isDefenceOrOrder } from '../../domain/townEdit/weightWorking.js';
import { isCriminalInstitution } from '../../domain/corruption.js';
import { weighedRecord } from '../../domain/seat/governmentRecord.js'; import { withoutLesserRungs } from '../../domain/institutions/houseScale.js'; // GOVERNMENT ONE 11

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
 * @param {{ backsCrime?: number, chainBroken?: boolean }} [at] `backsCrime`: the share of the guard that backs the criminal power
 */
export function watchLeavesOf(order, t, at = {}) {
  const honest = 1 - Math.min(1, Math.max(0, Number(at.backsCrime) || 0));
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
 * @param {any} town @param {CriminalPowerNumbers} [t] @param {ReturnType<typeof houseBacksOf>} [backs] the town's backings, where the caller has read them
 * @returns {{ capture: number, own: number, backed: number, points: number, power: string | null }}
 */
export function criminalRoadOf(town, t = CRIMINAL_POWER_TUNING, backs) {
  const c = criminalCaptureOf(town, { take: criminalTakeOf(town), backs });
  const rank = Math.max(0, prosperityRank(town?.economicState?.prosperity));
  return { capture: c.capture, own: c.own, backed: c.backed, points: crimePointsBoughtOf(c.capture, rank, t), power: c.power };
}

/**
 * THE READING ON A SETTLED RECORD, GIVEN ORDER BEFORE CRIME (CRIME 4, step (iv) c; the chair's ruling R6: a pure reader
 * of the settled record in a module defence may import). The brakes of step (iv) a in their one fixed order, with order
 * before crime handed in: defence reads it while it derives its own parts (`defenseGenerator.js`), and
 * `criminalPower.js :: criminalBrakesOf` hands in defence's. R5: with `{ part: 'own' }` the capture is the criminal
 * houses' own part alone.
 * @param {any} town @param {number} orderBefore the order score before crime, nought to 100
 * @param {{ part?: 'all' | 'own' }} [opts] @param {CriminalPowerNumbers} [t]
 */
export function crimeReadingAt(town, orderBefore, opts = {}, t = CRIMINAL_POWER_TUNING) {
  const backs = houseBacksOf(weighedRecord(town)); const road = criminalRoadOf(town, t, backs);
  const capture = opts.part === 'own' ? road.own : road.capture;
  const rank = Math.max(0, prosperityRank(town?.economicState?.prosperity));
  const bought = crimePointsBoughtOf(capture, rank, t);
  const toCrime = (/** @type {string} */ name) => (road.power ? (backs.get(name) || []).filter((b) => String(b.faction) === road.power).reduce((a, b) => a + (Number(b.share) || 0), 0) : 0);
  const guards = withoutLesserRungs(liveInstitutions(town).filter((i) => isDefenceOrOrder(String(i?.name)) && !isCriminalInstitution(/** @type {any} */ (i)))); // the greatest house of each ladder: a lesser one beside it says nothing more
  const weightOf = (/** @type {any} */ i) => Number((backs.get(String(i.name)) || [])[0]?.weight) || 0;
  const gw = guards.reduce((a, i) => a + weightOf(i), 0);
  const corrupt = gw > 0 ? guards.reduce((a, i) => a + weightOf(i) * toCrime(String(i.name)), 0) / gw : 0;
  const chain = /** @type {any[]} */ (town?.economicState?.activeChains || []).find((c) => c?.chainId === WATCH_SUPPLY_CHAIN);
  const chainBroken = !!chain && (chain.status === 'impaired' || chain.status === 'broken');
  const watch = watchLeavesOf(orderBefore, t, { backsCrime: corrupt, chainBroken });
  const pri = getPriorities(town?.config || {});
  const faith = faithLeavesOf(pri.religion, t);
  const points = bought * watch * faith;
  const dial = Number(pri.criminal) || 0;
  const crime = crimeReadingOf({ points, working: true, dial, watch, faith }, t);
  return { capture, own: road.own, backed: road.backed, bought, orderBefore, corrupt, chainBroken, watch, faith, points, dial, crime, orderAfter: orderAfterCrimeOf(orderBefore, crime, t), power: road.power };
}
