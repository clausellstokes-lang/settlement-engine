/**
 * domain/townEdit/weightSeam.js: THE SEAM OF WEIGHT (TOWN PAGES 3; the twenty-third chair's order of 09:52 UTC on
 * 2026-12-19). When the institutions' change adds or removes an institution, the rule of weight (`townWeight.js ::
 * weighTown`, TOWN WEIGHT 1 at 5781ffbb, its defaults as ruled) is asked of the town the change leaves, and the powers,
 * the incomes and the prosperity it returns are laid onto the record the change hands the door. THE WORKING COPY ONLY:
 * this runs inside the two institution kinds (houseAdd.js, houseRemove.js), never in a forge; it changes no writer,
 * table or draw of the simulator.
 *
 * FROM THE SIMULATOR'S OWN FIGURES, NEVER FROM LAID WEIGHT: the rule is asked of the town with its powers' shares, its
 * income lines and its prosperity as the simulator's working gives them for the roster the change leaves
 * (houseWorking.js :: workTown), and with no power the rule laid before; so weight never counts twice across changes,
 * and taking a too-big institution out puts every figure back. The one step of prosperity is counted from the town
 * worked without its too-big institutions.
 *
 * WHAT IT WRITES: each of the town's powers' `power`; a power of an institution's own (two sizes or more too big) as
 * the rule returns it (`own: true`, its institution and its person), and none it laid before that no longer weighs;
 * `economicState.incomeSources` (a line the simulator makes keeps its other fields); `economicState.prosperity`. Each
 * part it changes is listed in the delta (`weighed`); a power of its own added or taken out, by its name. LEFT (the
 * twenty-third chair's two drafts): `not_fit` (where: the count) where two or more institutions are too big for the
 * town; `larger_hold_most` where the institutions' own powers hold more than half of the town's power.
 * Draws nothing; reads no store, browser, network or clock.
 */
import { weighTown } from './townWeight.js';
import { workTown } from './houseWorking.js';
import { heldSeatOf } from './heldSeat.js';
import { layIncomeShares } from '../../generators/weightPass.js'; // INCOME SHARES 3, unit 4: the reckoner, laid as the making lays it

/** @typedef {Record<string, any>} Rec */

/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.map(rec) : []);
const same = (/** @type {unknown} */ a, /** @type {unknown} */ b) => JSON.stringify(a) === JSON.stringify(b);
/** A power the rule laid: an institution's own. @param {Rec} f */
const laid = (f) => f.own === true && typeof f.institution === 'string';
/** The name its maker gave an institution's own power, with what a rename keeps beside it; nothing where nobody renamed it. @param {Rec[]} rows @param {unknown} institution @returns {Rec} */
function makersWordsOf(rows, institution) {
  const row = rows.find((f) => laid(f) && f.institution === institution && Array.isArray(f.formerNames));
  return row ? Object.fromEntries(['faction', 'name', 'kind', 'formerNames'].filter((key) => key in row).map((key) => [key, row[key]])) : {};
}

/**
 * The town the rule is asked of: the record the change leaves, its powers' shares, its income lines and its prosperity
 * as the simulator's working gives them for its roster, with no power the rule laid before.
 * @param {Rec} settlement
 */
export function simulatorsFigures(settlement) {
  const worked = rec(workTown(settlement, list(settlement.institutions), { unweighed: true, holdSeat: heldSeatOf(settlement) })); // TOWN SECOND 1: the simulator's own figures, its pass of weight not run
  const workedPower = new Map(list(rec(worked.powerStructure).factions).map((f) => [String(f.faction), f.power]));
  const own = list(rec(settlement.powerStructure).factions).filter((f) => !laid(f));
  const figured = own.map((f) => (workedPower.has(String(f.faction)) ? { ...f, power: workedPower.get(String(f.faction)) } : f));
  // a list that does not add up to the working's holds a power the working has no figure for (a maker seated the Elders beside the Manor), or
  // lacks one the working raised under the held seat (a second group of a kind that no longer rules):
  // two figures of two lists are never mixed, and the town keeps its own
  const sum = (/** @type {Rec[]} */ rows) => rows.reduce((n, f) => n + (Number(f.power) || 0), 0);
  const factions = Math.round(sum(figured)) === Math.round(sum(list(rec(worked.powerStructure).factions))) ? figured : own;
  const eco = rec(worked.economicState);
  return {
    ...settlement,
    powerStructure: { ...rec(settlement.powerStructure), factions },
    economicState: { ...rec(settlement.economicState), incomeSources: list(eco.incomeSources), prosperity: eco.prosperity ?? rec(settlement.economicState).prosperity },
  };
}

/**
 * THE SEAM: lays the rule of weight onto an institution kind's result.
 * @template {{ ok: boolean, settlement?: Rec, delta?: any[], left?: any[] }} R
 * @param {R} result a kind's result
 * @param {unknown} [wasFactions] the powers the record held before the change (the kind's wrapper hands them): a power the
 *   rule laid before, which the kind's working does not hold, is listed against what the record held
 * @returns {R}
 */
export function weightSeam(result, wasFactions = []) {
  if (!result || !result.ok || !result.settlement) return result;
  const settlement = /** @type {Rec} */ (result.settlement);
  const base = simulatorsFigures(settlement);
  const first = weighTown(base);
  const heavy = first.institutions.filter((r) => r.powerWeight > 0).map((r) => r.name);
  // the one step of prosperity from the town worked without its too-big institutions
  const without = heavy.length
    ? rec(rec(workTown(settlement, list(settlement.institutions).filter((i) => !heavy.includes(String(i.name))), { unweighed: true })).economicState).prosperity ?? null
    : null;
  const w = heavy.length ? weighTown(base, {}, { prosperityWithout: without }) : first;

  const ps = rec(settlement.powerStructure);
  const oldFactions = list(ps.factions);
  const share = new Map(w.powers.map((p) => [String(p.faction), p]));
  const kept = oldFactions.filter((f) => !laid(f)).map((f) => (share.has(String(f.faction)) ? { ...f, power: share.get(String(f.faction))?.power } : f));
  const own = w.powers.filter((p) => p.own).map((p) => ({ faction: p.faction, power: p.power, own: true, institution: p.institution, person: p.person }));
  const factions = [...kept, ...own.map((f) => ({ ...f, ...makersWordsOf([...oldFactions, ...list(wasFactions)], f.institution) }))];
  const eco = rec(settlement.economicState);
  const oldLines = list(eco.incomeSources);
  const weighed = w.incomes.map((/** @type {Rec} */ l) => {
    const held = oldLines.find((o) => String(o.source) === l.source && !o.institution);
    return held && !l.institution ? { ...held, percentage: l.percentage } : { ...l };
  });
  const prosperity = w.prosperity.after ?? eco.prosperity;
  // INCOME SHARES 3, unit 4: last, as the making does (weightPass.js), the reckoner lays each row's share and the order over the
  // weigher's rows, on the town with its powers as laid here; a row's other fields (its weight) kept
  const incomeSources = /** @type {Rec[]} */ (layIncomeShares({ ...settlement, powerStructure: { ...ps, factions }, economicState: { ...eco, incomeSources: weighed, prosperity } }).economicState.incomeSources);

  // one change, one list: a line the change lists twice word for word (an absorbing add's removal and the add both writing the
  // toggles) is listed once
  /** @type {any[]} */
  const delta = (result.delta || []).filter((l, i, all) => all.findIndex((x) => same(x, l)) === i);
  const thingKey = (/** @type {any} */ t) => `${t?.kind}|${t?.name ?? t?.id ?? t?.label ?? t?.type ?? ''}`;
  // no line listed twice: a line the change already lists for the same thing, op and field stands for the seam's
  const add = (/** @type {any} */ l) => { if (!delta.some((d) => d.op === l.op && thingKey(d.thing) === thingKey(l.thing) && d.field === l.field)) delta.push(l); };
  const left = [...(result.left || [])];
  if (!same(oldFactions, factions)) {
    settlement.powerStructure = { ...ps, factions };
    // each power as the kinds list one (houseLines.js :: unitLines): a change by its field, an add, a removal, the order
    const key = (/** @type {Rec} */ f) => String(f.faction ?? '');
    const heldBefore = [...oldFactions, ...list(wasFactions).filter((f) => laid(f) && !oldFactions.some((o) => key(o) === key(f)))];
    const bm = new Map(heldBefore.map((f) => [key(f), f]));
    const am = new Map(factions.map((f) => [key(f), f]));
    for (const [k, f] of bm) {
      if (!am.has(k)) { add({ op: 'remove', thing: { kind: 'power', name: k }, cause: 'weighed' }); continue; }
      const g = rec(am.get(k));
      for (const field of new Set([...Object.keys(f), ...Object.keys(g)])) {
        if (!same(f[field], g[field])) add({ op: 'change', thing: { kind: 'power', name: k }, field, cause: 'weighed' });
      }
    }
    for (const k of am.keys()) if (!bm.has(k)) add({ op: 'add', thing: { kind: 'power', name: k }, cause: 'weighed' });
    for (let i = delta.length - 1; i >= 0; i -= 1) {
      const l = delta[i];
      if (l.op === 'remove' && l.thing?.kind === 'power' && am.has(String(l.thing.name)) && bm.has(String(l.thing.name))) delta.splice(i, 1);
    }
    if (!same([...bm.keys()].filter((k) => am.has(k)), [...am.keys()].filter((k) => bm.has(k)))) {
      add({ op: 'change', thing: { kind: 'part', name: 'powerStructure.factions' }, field: 'order', cause: 'weighed' });
    }
  }
  const nextEco = { ...eco, incomeSources, prosperity };
  if (!same(oldLines, incomeSources) || !same(eco.prosperity, prosperity)) {
    settlement.economicState = nextEco;
    if (!same(oldLines, incomeSources)) add({ op: 'change', thing: { kind: 'part', name: 'economicState' }, field: 'incomeSources', cause: 'weighed' });
    if (!same(eco.prosperity, prosperity)) add({ op: 'change', thing: { kind: 'part', name: 'economicState' }, field: 'prosperity', cause: 'weighed' });
  }
  const tooBig = first.institutions.filter((r) => r.sizeWeight > 0 && !r.countedApart).length;
  if (tooBig >= 2) left.push({ thing: { kind: 'part', name: 'institutions' }, cause: 'not_fit', where: String(tooBig) });
  if (own.reduce((n, f) => n + (Number(f.power) || 0), 0) > 50) left.push({ thing: { kind: 'part', name: 'powerStructure' }, cause: 'larger_hold_most' });
  return { ...result, settlement, delta, left };
}
