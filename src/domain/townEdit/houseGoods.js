/**
 * domain/townEdit/houseGoods.js: THE GOODS KINDS (TOWN HOUSE 4; the town chair's TC-1 point 6 (a) to (c), its word of
 * 02:59 UTC on 2026-12-19).
 *
 * THE CHANGES: `{ kind: 'add-export', label }`, `{ kind: 'remove-export', label }`, `{ kind: 'add-import', label }`,
 * `{ kind: 'remove-import', label }`. A label is a trade good's words as a list of the town holds them. Refused with
 * `bad_good` (no words, more than 80 characters, or words the simulator does not hold: THE SIMULATOR'S OWN WORDS ONLY,
 * the town chair's ruling of 03:26 UTC: an export is a label of the fit's goods universe, `goodFit.js ::
 * goodsUniverse`, the list `goodChoices` offers; an import is a label of that universe or one the catalogue of goods
 * names, `goodsCatalog.js :: exactGoodId`; `importChoices` below lists the import side for the page; an add that puts
 * back a good the settings' `removed` holds takes it as written there), `good_held` (an add whose list already holds the label, case
 * aside) or `good_not_held` (a removal whose list does not), and with the door's own codes. NEVER for not fitting: the
 * fit's reasons are the page's (TOWN FIT's `goodFit`, `importFit`).
 *
 * WHAT IT DOES:
 *   1. writes the change where the forge reads a maker's good, the settings' `customTradeGoods`
 *      (`{ exports, imports, transit, removed }` of labels, read by the forge's `applyCustomTradeGoodsConfig`), in
 *      both homes the record holds (`config` and `_config`), as the toggles are written: an add first takes the label
 *      out of `removed` where a removal put it, else writes it into its list; a removal first takes the label out of
 *      its list where an add put it, else writes it into `removed`; an emptied object is taken out, so an add and its
 *      removal leave the settings letter for letter (lines: change part `config` / `_config` field `customTradeGoods`,
 *      cause `maker_good`);
 *   2. works the town over twice by the simulator's own functions (houseWorking.js :: workTown), over the SAME roster,
 *      once from the record's settings and once from the changed settings, the two lists set back after the
 *      narratives step in both (`holdTradeLists`), and takes only the units the two workings differ on
 *      (houseWorking.js :: takeUnits), the arrival scene among them (the present, worked);
 *   3. where the working cannot see a good the record holds (a good the record's narratives step put there, set back
 *      in both workings), a removal takes it out of the list itself;
 *   4. holds the history: a stored line of the history that names a removed good is listed, not rewritten.
 * Things in the delta: `export` and `import`, each by its label, so one label in both lists is two things.
 *
 * LEFT (codes; thing first), one line at most for an added good: `folded_under` where the working's list holds a label of
 * the same catalogue good in its place; else `beyond_cap` where Economics does not print it (tradeListsAsPrinted); else, for
 * an export, `not_in_income` (a place no road reaches earns nothing by it); remove-export:
 * part `economicState` `income_still_names` (where: the label) where an income row's words still name it; both
 * removals: part `history` `history_names_removed` (where: the label) where the stored history names it.
 * No id is minted. Nothing here reads the store, the browser, the network or a clock.
 */
import { workTown, takeUnits, WORKED_PARTS, holdsCustomContent } from './houseWorking.js';
import { unitLines } from './houseLines.js';
import { heldSeatOf } from './heldSeat.js';
import { exactGoodId, GOOD_CATALOG } from '../region/goodsCatalog.js';
import { goodsUniverse } from './goodFit.js'; import { tradeListsAsPrinted, tradeMarkOf } from '../display/tradeListDisplay.js';

/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */
/** @typedef {Record<string, unknown>} Rec */

/** The settings' key of a maker's goods, and the record's two homes of the settings. */
export const GOODS = 'customTradeGoods';
const SETTINGS_HOMES = Object.freeze(['config', '_config']);
const CTG_LISTS = Object.freeze(['exports', 'imports', 'transit', 'removed']);
/** The longest label taken. */
export const LABEL_MAX = 80;
/** The parts a goods working may move: the institutions' worked parts and the arrival scene. */
export const GOODS_PARTS = Object.freeze([...WORKED_PARTS, 'arrivalScene']);

/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {string[]} */
const labels = (v) => (Array.isArray(v) ? v.map((x) => String(x)) : []);
const low = (/** @type {unknown} */ s) => String(s ?? '').toLowerCase();

/**
 * @typedef {{ word: string, add: boolean, thing: 'export' | 'import', list: 'primaryExports' | 'primaryImports', ctg: 'exports' | 'imports' }} GoodsSpec
 */
/** @type {Readonly<Record<string, GoodsSpec>>} */
const SPECS = Object.freeze({
  'add-export': { word: 'add-export', add: true, thing: 'export', list: 'primaryExports', ctg: 'exports' },
  'remove-export': { word: 'remove-export', add: false, thing: 'export', list: 'primaryExports', ctg: 'exports' },
  'add-import': { word: 'add-import', add: true, thing: 'import', list: 'primaryImports', ctg: 'imports' },
  'remove-import': { word: 'remove-import', add: false, thing: 'import', list: 'primaryImports', ctg: 'imports' },
});

/**
 * THE SETTINGS of a goods change, in both homes. Changes the record in place.
 * @param {Rec} settlement @param {GoodsSpec} spec @param {string} label
 * @returns {DeltaLine[]}
 */
export function writeGoods(settlement, spec, label) {
  /** @type {DeltaLine[]} */
  const lines = [];
  const key = low(label);
  for (const home of SETTINGS_HOMES) {
    const settings = settlement[home];
    if (!settings || typeof settings !== 'object' || Array.isArray(settings)) continue;
    const s = /** @type {Rec} */ (settings);
    const ctg = rec(s[GOODS]);
    /** @type {Record<string, string[]>} */
    const next = {};
    for (const l of CTG_LISTS) if (Array.isArray(ctg[l])) next[l] = labels(ctg[l]);
    const [undoList, doList] = spec.add ? ['removed', spec.ctg] : [spec.ctg, 'removed'];
    const undone = (next[undoList] || []).filter((x) => low(x) !== key);
    if (next[undoList] && undone.length !== next[undoList].length) next[undoList] = undone;
    else next[doList] = [...(next[doList] || []), label];
    for (const l of CTG_LISTS) if (next[l] && !next[l].length && !Array.isArray(ctg[l])) delete next[l];
    settlement[home] = { ...s };
    const emptied = CTG_LISTS.every((l) => !next[l] || !next[l].length);
    if (emptied) delete /** @type {Rec} */ (settlement[home])[GOODS];
    else /** @type {Rec} */ (settlement[home])[GOODS] = { ...ctg, ...next };
    lines.push({ op: 'change', thing: { kind: 'part', name: home }, field: GOODS, cause: 'maker_good' });
  }
  return lines;
}

/** The fit's universe by folded label: the label as the universe spells it. @returns {Map<string, string>} */
function universeByKey() {
  return new Map(goodsUniverse().map((e) => [low(e.label), e.label]));
}

/**
 * WHAT ADD-IMPORT TAKES, for the page (beside the fit's own `goodChoices` for exports): the fit's goods universe, then
 * every good of the catalogue of goods by its own label that the universe does not already hold. Any other words a
 * catalogue alias names are taken too (`exactGoodId`).
 * @returns {string[]}
 */
export function importChoices() {
  const byKey = universeByKey();
  const out = [...byKey.values()];
  for (const entry of Object.values(GOOD_CATALOG)) {
    const e = /** @type {{ kind?: string, label?: string }} */ (entry);
    if (e.kind === 'good' && e.label && !byKey.has(low(e.label))) out.push(e.label);
  }
  return out;
}

/**
 * The label an add takes, as the simulator spells it, or null where the simulator does not hold the words.
 * @param {GoodsSpec} spec @param {string} label
 * @returns {string | null}
 */
export function simulatorLabel(spec, label) {
  const known = universeByKey().get(low(label));
  if (known) return known;
  if (spec.thing !== 'import') return null;
  // a catalogue good is written by the catalogue's own label for it, never as typed
  const id = exactGoodId(label);
  const entry = id ? Object.values(GOOD_CATALOG).find((e) => /** @type {{ id?: string }} */ (e).id === id) : null;
  const own = /** @type {{ kind?: string, label?: string } | null | undefined} */ (entry);
  return own && own.kind === 'good' && own.label ? own.label : null;
}

/** Does `held` name the same catalogue good as `label` (the folding's sibling)? @param {string} label @param {string[]} held */
function foldedUnder(label, held) {
  const bare = (/** @type {string} */ s) => s.replace(/\s*\([^)]*\)$/, '');
  const id = exactGoodId(bare(label));
  return !!id && held.some((h) => low(h) !== low(label) && exactGoodId(bare(h)) === id);
}

/** @param {unknown} v @param {string} key a lowercase label */
const namesIt = (v, key) => low(JSON.stringify(v ?? '')).includes(key);

/**
 * @param {GoodsSpec} spec @param {Rec} settlement @param {Rec} change
 * @returns {{ ok: true, settlement: Rec, delta: DeltaLine[], left: LeftLine[] } | { ok: false, code: string }}
 */
function applyGood(spec, settlement, change) {
  const typed = typeof change.label === 'string' ? change.label.trim() : '';
  if (!typed || typed.length > LABEL_MAX) return { ok: false, code: 'bad_good' };
  // an add that puts back a good the settings' removals hold takes the words the simulator gave it
  const removed = labels(rec(rec(settlement.config)[GOODS]).removed).find((l) => low(l) === low(typed));
  const label = spec.add ? (removed ?? simulatorLabel(spec, typed)) : typed;
  if (!label) return { ok: false, code: 'bad_good' };
  if (holdsCustomContent(settlement)) return { ok: false, code: 'custom_content_held' };
  const key = low(label);
  const eco = rec(settlement.economicState);
  const held = labels(eco[spec.list]).some((l) => low(l) === key);
  if (spec.add && held) return { ok: false, code: 'good_held' };
  if (!spec.add && !held) return { ok: false, code: 'good_not_held' };

  const changed = { ...settlement };
  const settingsDelta = writeGoods(changed, spec, label);
  const roster = Array.isArray(settlement.institutions) ? settlement.institutions : [];
  const holdSeat = heldSeatOf(settlement); // a good never moves the seat
  const first = workTown(settlement, roster, { holdTradeLists: true, holdSeat, reads: GOODS_PARTS });
  const second = workTown(changed, roster, { holdTradeLists: true, holdSeat, reads: GOODS_PARTS });
  const { parts, units } = takeUnits(settlement, first, second, first, GOODS_PARTS);

  const before = structuredClone(eco);
  /** @type {Rec} */
  const storedParts = { economicState: before };
  for (const [part, value] of Object.entries(parts)) { if (part !== 'economicState') storedParts[part] = settlement[part]; settlement[part] = value; }
  for (const home of SETTINGS_HOMES) if (Object.hasOwn(changed, home)) settlement[home] = changed[home];
  const after = rec(settlement.economicState);
  // a good the working cannot see (set back in both workings) is taken out by the removal itself
  if (!spec.add && labels(after[spec.list]).some((l) => low(l) === key)) {
    settlement.economicState = { ...after, [spec.list]: labels(after[spec.list]).filter((l) => low(l) !== key) };
    parts.economicState = settlement.economicState;
  }
  const cause = spec.add ? 'added_by_maker' : 'removed_by_maker';
  /** @type {DeltaLine[]} */
  const delta = [...unitLines(storedParts, parts, units, cause, []), ...settingsDelta];
  /** @type {LeftLine[]} */
  const left = [];
  const now = labels(rec(settlement.economicState)[spec.list]);
  const thing = { kind: spec.thing, label };
  // an added good the page does not print is told so, in place of the line on income
  const folded = !now.some((l) => low(l) === key) && !!foldedUnder(label, now);
  const printed = rec(tradeListsAsPrinted(settlement, { audience: 'owner' }));
  const shown = labels(spec.thing === 'export' ? printed.exports : [...labels(printed.imports), ...labels(printed.needed)]).some((l) => low(tradeMarkOf(l).label) === key);
  if (spec.add && folded) left.push({ thing, cause: 'folded_under' });
  else if (spec.add && !shown) left.push({ thing, cause: 'beyond_cap' });
  else if (spec.add && spec.thing === 'export' && !namesIt(rec(settlement.economicState).incomeSources, key)) left.push({ thing, cause: 'not_in_income' });
  if (!spec.add && spec.thing === 'export' && namesIt(rec(settlement.economicState).incomeSources, key)) {
    left.push({ thing: { kind: 'part', name: 'economicState' }, cause: 'income_still_names', where: label });
  }
  if (!spec.add && namesIt(settlement.history, key)) left.push({ thing: { kind: 'part', name: 'history' }, cause: 'history_names_removed', where: label });
  return { ok: true, settlement, delta, left };
}

/** @param {GoodsSpec} spec */
const kindOf = (spec) => ({ kind: spec.word, apply: (/** @type {Rec} */ s, /** @type {Rec} */ c) => applyGood(spec, s, c) });

export const addExport = kindOf(SPECS['add-export']);
export const removeExport = kindOf(SPECS['remove-export']);
export const addImport = kindOf(SPECS['add-import']);
export const removeImport = kindOf(SPECS['remove-import']);
