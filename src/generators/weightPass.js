/**
 * generators/weightPass.js: THE RULE OF WEIGHT IN THE SIMULATOR'S OWN RUN (TOWN WEIGHT 2; the chair's word of 11:26 UTC
 * on 2026-12-19 and its ruling (B) of 11:49 UTC). Called once, on the final record, in `generateSettlementPipeline.js`
 * beside `keepOneDominant`: not a registered step, so it draws no row on the run's rail and holds no row of the fork
 * register. It asks `weighTown` (`src/domain/townEdit/townWeight.js`, its defaults as ruled) of the forged town and
 * writes what it returns: each power's share, a power of an institution's own (two sizes or more too big) as the rule
 * returns it, the income lines (a line the simulator makes keeps its other fields), and the prosperity. Where the rule
 * moves nothing, nothing is written, so the record is the one forged before this pass letter for letter.
 *
 * THE PROSPERITY STEP is counted from the town without its forced institutions. Only where a forced institution weighs,
 * the caller's second run forges that town (the same config with every forced toggle taken out, the same seed), once:
 * that town holds no forced institution, so the pass inside it never runs a second run again. Its record gives the
 * prosperity figure and nothing else.
 * A HELD POWER STRUCTURE (a re-derive under pins that hold it) keeps its powers as held, so weight never counts twice;
 * the incomes and the prosperity are weighed. Draws nothing; reads no clock, store, browser or network.
 *
 * HOW LARGE EACH INCOME LINE IS (INCOME SHARES, unit 3; the owner's "Build it." of 2026-12-20 and the chair's ruling of
 * 16:04 UTC): last, after the powers and the weigher's income rows are laid, the reckoner
 * (`economy/incomeShares.js :: reckonIncomeShares`) reads the record and answers each row's share and the order; a line
 * whose houses stand and none works goes. Each row keeps its other fields (its stored `weight` among them): only the
 * share and the order are written, so laying it twice equals laying it once. It writes no power, no legitimacy and no
 * prosperity; an institution's own line keeps the weigher's share and the criminal row is held. No pin of a run holds the
 * economy's rows, so the reckoner lays them under every pin.
 */
import { weighTown } from '../domain/townEdit/townWeight.js';
import { reckonIncomeShares } from './economy/incomeShares.js';
import { TITHES_RENTS_LINE, TITHES_RENTS_PLAIN_LINE } from './economy/incomeLineSiblings.js';
import { COMPLEXITY_MARKET_WORDS, deriveEconomicComplexity } from './economy/prosperity.js';
import { isCriminalSeat } from '../domain/crimeSignal.js';
import { settleTheocraticFlag } from './safetyLineTruth.js';
import { chooseOrPin } from './pipeline.js';
import { criminalBrakesOf } from './economy/criminalPower.js';
import { CRIME_READER_FROM_OWN_PART } from '../data/criminalPowerTuning.js';
import { withHallCapture } from './narrativeGenerator.js';
import { generateDefenseProfile } from './defenseGenerator.js';
import { keepOfRecord } from '../domain/facts/keep.js';
import { markIsThePower, ownWeightOf, weighedRows, withOwnMoved } from '../domain/seat/governmentRecord.js'; // GOVERNMENT ONE 11

import { layUnity } from './people/unity.js';

const NOT_HELD = Symbol('weightPass:not-held');
/** @param {unknown} a @param {unknown} b */
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * The config with every forced institution toggle taken out (its `require` set false, its other settings kept).
 * @param {any} config
 */
export function withoutForcedToggles(config) {
  const toggles = config?._institutionToggles;
  if (!toggles || typeof toggles !== 'object') return config;
  return {
    ...config,
    _institutionToggles: Object.fromEntries(Object.entries(toggles)
      .map(([key, t]) => [key, t && typeof t === 'object' && t.require ? { ...t, require: false } : t])),
  };
}

/**
 * The prosperity a run of the pipeline holds after the rule of weight, from what its steps have made: the one figure
 * the second forge is asked for (FORGE SPEED; `weighFinalRecord`, `forgeWithoutForced`). Pure in the context.
 * @param {any} ctx the pipeline's context, its town not yet assembled @returns {any}
 */
export function weighedProsperityOf(ctx) {
  const { tier, institutions, economicState, powerStructure, stress, resourceAnalysis, effectiveConfig: config } = ctx;
  return weighTown({ tier, institutions, economicState, powerStructure, stress, resourceAnalysis, config }).prosperity.after;
}

/**
 * Lays the rule of weight onto the final record, in place.
 * @param {any} settlement the final record
 * @param {() => any} forgeWithoutForced the second run: the same town forged without its forced institutions
 * @param {?Record<string, unknown>} [pins] the run's pins
 * @returns {any} the record
 */
export function weighFinalRecord(settlement, forgeWithoutForced, pins = null) {
  if (!settlement || typeof settlement !== 'object') return settlement;
  const first = weighTown(settlement);
  const heavy = new Set(first.institutions.filter((r) => r.powerWeight > 0).map((r) => r.name));
  const forcedWeighs = (settlement.institutions || []).some((/** @type {any} */ i) => i?.forcedByToggle === true && heavy.has(String(i.name)));
  const w = forcedWeighs
    ? weighTown(settlement, {}, { prosperityWithout: forgeWithoutForced()?.economicState?.prosperity ?? null })
    : first;

  const ps = settlement.powerStructure;
  const old = /** @type {any[]} */ (ps?.factions || []);
  const held = chooseOrPin(pins, 'powerStructure', () => NOT_HELD) !== NOT_HELD;
  if (!held && !same(old.map((f) => [f.faction, f.power]), w.powers.map((p) => [p.faction, p.power]))) {
    const share = new Map(w.powers.map((p) => [String(p.faction), p.power]));
    const kept = old.map((f) => (share.has(String(f.faction)) ? { ...f, power: share.get(String(f.faction)) } : f));
    const own = w.powers.filter((p) => p.own).map((p) => ({ faction: p.faction, power: p.power, own: true, institution: p.institution, person: p.person }));
    const factions = [...kept, ...own];
    if (!same(old, factions)) settlement.powerStructure = { ...ps, factions };
  }

  const eco = settlement.economicState;
  if (!eco) return settlement;
  const lines = /** @type {any[]} */ (eco.incomeSources || []);
  const incomesMove = !same(lines.map((l) => [l.source, l.percentage]), w.incomes.map((l) => [l.source, l.percentage]));
  const prosperityMoves = w.prosperity.after !== w.prosperity.before;
  if (incomesMove || prosperityMoves) {
    const next = { ...eco };
    if (incomesMove) {
      next.incomeSources = w.incomes.map((/** @type {any} */ l) => {
        const kept = lines.find((o) => String(o.source) === l.source && !o.institution);
        return kept && !l.institution ? { ...kept, percentage: l.percentage } : { ...l };
      });
    }
    if (prosperityMoves) next.prosperity = w.prosperity.after;
    settlement.economicState = next;
  }
  const entry = settlement.economicState.incomeSources;
  layIncomeShares(settlement);
  if (!held) layCriminalPower(settlement); // CRIME 3, step (iii): the road, after the income lines it reads
  if (!held) layUnity(settlement); // the unity of a power's people, last on its figure (people/unity.js); the seat is settled and stays
  if (settlement.economicState.incomeSources !== entry) {
    settleTithesLine(settlement);
    settleComplexityLabel(settlement, entry);
    const theocratic = settleTheocraticFlag(settlement.economicState, weighedRows(settlement)); // the third settler: one way, true to false alone
    if (theocratic !== settlement.economicState) settlement.economicState = theocratic;
  }
  layDefenceAndRungs(settlement, held);
  return settlement;
}

/**
 * DEFENCE AND THE RUNGS, LAID AGAIN OVER A SETTLED RECORD, in place (CRIME 4, steps (iv) c and (vi); moved here whole by
 * CRIME 5, step (vii), so the making and the town editor's step's end lay them by one function).
 * @param {any} settlement @param {boolean} held the power structure is held (its pin): the rungs are not derived again
 */
export function layDefenceAndRungs(settlement, held) {
  // CRIME 4, step (iv) c (R6): defence's crime part reads the crime reading from the settled record (the income rows, the
  // powers, prosperity), so the profile is laid again over the weighed record by its one writer; where nothing moves,
  // nothing is written
  if (settlement.defenseProfile) {
    const dp = generateDefenseProfile(settlement, keepOfRecord(settlement.economicState));
    if (JSON.stringify(dp) !== JSON.stringify(settlement.defenseProfile)) settlement.defenseProfile = dp;
  }
  // CRIME 4, step (vi): the rungs last, in the one fixed order: the hall's capture state derived again by its ONE writer
  // over the weighed record (the rungs read the new crime reading, which the income rows and defence can move without
  // moving the powers); not under a held power structure; where nothing moves, nothing is written
  if (!held && settlement.powerStructure) {
    const hall = withHallCapture(settlement, /** @type {any[]} */ (settlement.npcs || []), { rederive: true });
    if (JSON.stringify(hall) !== JSON.stringify(settlement.powerStructure)) settlement.powerStructure = hall;
  }
  return settlement;
}

/**
 * THE TITHES LINE'S SENTENCE, SETTLED ON THE FINAL ROWS (INCOME SHARES, the first settler; the chair's ruling of 16:04
 * UTC): the church's tithes-and-rents row says it dominates the economy only where it is the first row, as the making's
 * own `trueIncomeDesc` words it (`top`); elsewhere its plain twin. Only the two sentences are read and written; any
 * other sentence is left as it stands. Draw-free; where nothing moves, nothing is written.
 * @param {any} settlement
 */
export function settleTithesLine(settlement) {
  const eco = settlement?.economicState;
  const rows = /** @type {any[]} */ (eco?.incomeSources || []);
  let moved = false;
  const next = rows.map((r, i) => {
    if (r?.desc !== TITHES_RENTS_LINE && r?.desc !== TITHES_RENTS_PLAIN_LINE) return r;
    const want = i === 0 ? TITHES_RENTS_LINE : TITHES_RENTS_PLAIN_LINE;
    if (r.desc === want) return r;
    moved = true;
    return { ...r, desc: want };
  });
  if (moved) settlement.economicState = { ...eco, incomeSources: next };
  return settlement;
}

/**
 * THE COMPLEXITY LABEL, SETTLED ON THE FINAL ROWS (INCOME SHARES, the second settler): `deriveEconomicComplexity` asked
 * again with the final rows, its other inputs read from the record (the tier, the exports' count, a market house on the
 * roster, the food record). It is written only where the same inputs with the rows the reckoner was handed give the
 * stored label back: a label the record cannot reproduce is left as made. Draw-free; where nothing moves, nothing is
 * written.
 * @param {any} settlement @param {ReadonlyArray<any>} entryRows the rows the reckoner was handed
 */
export function settleComplexityLabel(settlement, entryRows) {
  const eco = settlement?.economicState;
  if (!eco || typeof eco.economicComplexity !== 'string') return settlement;
  const names = /** @type {any[]} */ (settlement.institutions || []).map((i) => String(i?.name ?? '').toLowerCase());
  const market = COMPLEXITY_MARKET_WORDS.some((k) => names.some((n) => n.includes(k)));
  const exportsCount = Array.isArray(eco.primaryExports) ? eco.primaryExports.length : 0;
  const label = (/** @type {ReadonlyArray<any>} */ rows) => deriveEconomicComplexity(String(settlement.tier ?? eco.tier ?? ''), rows.length, exportsCount, market, eco.foodSecurity?.foodRecord ?? null, rows);
  if (label(entryRows) !== eco.economicComplexity) return settlement;
  const now = label(eco.incomeSources || []);
  if (now !== eco.economicComplexity) settlement.economicState = { ...eco, economicComplexity: now };
  return settlement;
}

/**
 * Lays the reckoner's shares and order onto the record's income rows, in place; where nothing moves, nothing is written.
 * @param {any} settlement
 */
export function layIncomeShares(settlement) {
  const eco = settlement?.economicState;
  const now = /** @type {any[]} */ (eco?.incomeSources || []);
  if (!now.length) return settlement;
  const { rows } = reckonIncomeShares(settlement);
  if (same(now.map((l) => [l.source, l.percentage]), rows.map((r) => [r.source, r.percentage]))) return settlement;
  const at = new Map(rows.map((r, i) => [r.source, [r.percentage, i]]));
  const laid = now.filter((l) => at.has(String(l.source)))
    .map((l) => ({ ...l, percentage: /** @type {[number, number]} */ (at.get(String(l.source)))[0] }))
    .sort((a, b) => /** @type {[number, number]} */ (at.get(String(a.source)))[1] - /** @type {[number, number]} */ (at.get(String(b.source)))[1]);
  settlement.economicState = { ...eco, incomeSources: laid };
  return settlement;
}

/**
 * THE ROAD ON THE HUNDRED (CRIME 3, steps (iii) and (iv) b; the design of AB-5 point 4 (b), (d)): the criminal power
 * that does not hold the seat holds the points its money buys that remain after the brakes (`criminalBrakesOf`, the
 * criminal houses' own part by R5's switch), in whole points; the other powers that stand openly
 * share the rest of what they held in their own proportions (largest remainder, ties by their order), so the hundred
 * stays whole and nothing is counted twice. A hidden power keeps its figure. Where nothing moves, nothing is written.
 * @param {any} settlement
 */
export function layCriminalPower(settlement) {
  const ps = settlement?.powerStructure;
  // GOVERNMENT ONE 11: a criminal power in the seat holds its points on its OWN part of its row; the office's and a crisis's parts are
  // no money's work, so they stand aside from the shares and are put back on the row
  const crimeSeated = markIsThePower(ps) && ps.seat.kind === 'criminal';
  const row = crimeSeated ? ps.factions.find((/** @type {any} */ f) => f?.isGoverning === true) : null;
  const ownPart = row ? ownWeightOf(ps) : 0;
  const beside = row ? (Number(row.power) || 0) - Math.round(ownPart) : 0;
  const factions = /** @type {any[]} */ (ps?.factions || []).map((/** @type {any} */ f) => (row && f === row ? { ...f, power: Math.round(ownPart) } : f));
  // CRIME 3, step (iv) b: the points that remain after the brakes, from the criminal houses' own part (R5's switch)
  const road = criminalBrakesOf(settlement, { part: CRIME_READER_FROM_OWN_PART ? 'own' : 'all' });
  if (road.power == null) return settlement;
  // every criminal power that does not hold the seat and stands openly shares the points, in its present proportion
  // (a gap of the order closed with the smallest thing: the design names one criminal power; FOR STRIKING)
  const isCrim = (/** @type {any} */ f) => (f?.isGoverning !== true || row !== null) && f?.hidden !== true && (isCriminalSeat(f) || String(f?.faction) === road.power);
  const crims = factions.map((f, i) => ({ f, i })).filter(({ f }) => isCrim(f));
  if (!crims.length) return settlement;
  const open = factions.map((f, i) => ({ f, i })).filter(({ f }) => !isCrim(f) && f?.hidden !== true);
  if (!open.length) return settlement; // no other power stands to take what the brakes leave: the shares keep their hundred
  const sumOf = (/** @type {Array<{ f: any }>} */ list) => list.reduce((a, { f }) => a + (Number(f.power) || 0), 0);
  const pool = sumOf(open) + sumOf(crims);
  // under the governments' own law a power on the list holds a point at least (the owner, 2026-12-23: a power is listed where something here
  // contributes to it): what the brakes leave of the money may be less than one, and the houses that back it still stand
  const power = Math.min(pool, Math.max(ps.seat ? crims.length : 0, Math.round(road.points)));
  /** whole shares of `total` in the proportions of `list`'s powers (largest remainder, ties by their order) */
  const shareOut = (/** @type {Array<{ f: any }>} */ list, /** @type {number} */ total) => {
    const olds = sumOf(list);
    const raw = list.map(({ f }) => (olds > 0 ? ((Number(f.power) || 0) * total) / olds : total / list.length));
    const whole = raw.map(Math.floor);
    let left = total - whole.reduce((a, v) => a + v, 0);
    const order = raw.map((v, k) => ({ k, r: v - whole[k] })).sort((a, b) => b.r - a.r || a.k - b.k);
    for (const { k } of order) { if (left <= 0) break; whole[k] += 1; left -= 1; }
    if (ps.seat) list.forEach(({ f }, k) => { if (whole[k] < 1 && Number(f.power) >= 1) { whole[whole.indexOf(Math.max(...whole))] -= 1; whole[k] = 1; } });
    return whole;
  };
  const next = factions.slice();
  shareOut(crims, power).forEach((v, k) => { next[crims[k].i] = { ...crims[k].f, power: v }; });
  shareOut(open, pool - power).forEach((v, k) => { next[open[k].i] = { ...open[k].f, power: v }; });
  if (same(factions.map((f) => f.power), next.map((f) => f.power))) return settlement;
  settlement.powerStructure = { ...ps, factions: next };
  if (row) {
    const at = factions.findIndex((/** @type {any} */ f) => f?.isGoverning === true);
    settlement.powerStructure = withOwnMoved(ps, next[at].power - ownPart);
    settlement.powerStructure.factions = next.map((f, i) => (i === at ? { ...f, power: next[at].power + beside } : f));
  }
  // the rungs last, in the one fixed order (R6): the hall's capture state derived again over the laid powers by its ONE
  // writer, as the section regeneration derives it (`withHallCapture`, `rederive`)
  settlement.powerStructure = withHallCapture(settlement, /** @type {any[]} */ (settlement.npcs || []), { rederive: true });
  return settlement;
}
