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
 * aside) or `good_not_held` (a removal of what neither its list nor, for an export, the page holds), and with the door's own codes. NEVER for not fitting: the
 * fit's reasons are the page's (TOWN FIT's `goodFit`, `importFit`).
 *
 * WHAT IT DOES:
 *   1. writes the change where the forge reads a maker's good, the settings' `customTradeGoods`
 *      (`{ exports, imports, transit, removed }` of labels, read by the forge's `applyCustomTradeGoodsConfig`), in
 *      both homes the record holds (`config` and `_config`), as the toggles are written: an add first takes the label
 *      out of `removed` where a removal put it, else writes it into its list; a removal first takes the label out of
 *      its list where an add put it, else writes it into `removed`, and beside it into `removedExports` or `removedImports`,
 *      which say from which list it was taken, as one line can name what a place sells and what it buys; an emptied object is taken out, so an add and its
 *      removal leave the settings letter for letter (lines: change part `config` / `_config` field `customTradeGoods`,
 *      cause `maker_good`);
 *   2. works the town over twice by the simulator's own functions (houseWorking.js :: workTown), over the SAME roster,
 *      once from the record's settings and once from the changed settings, the two lists set back after the
 *      narratives step in both (`holdTradeLists`), and takes only the units the two workings differ on
 *      (houseWorking.js :: takeUnits), the arrival scene among them (the present, worked). The account of goods lets a
 *      ware that was taken off come in no more (supply/goodsAccount.js :: sidesOf), so whoever needs it is short of
 *      it by the same rules as in a siege;
 *   3. moves the two lists line by line (`listsAfter`): a good taken off leaves, and with it a line of the exports the
 *      account no longer has anything of to sell, and an import that names nothing but wares that no longer come; nothing
 *      joins, and no row of the page that leaves out what the imports name takes the good up in its place. A good put back stands again where it stood, and the exports that left with it come back once there is
 *      something of them to sell;
 *   4. holds the history: a stored line of the history that names a removed good is listed, not rewritten;
 *   5. keeps the way back beside the settings (`_config.goodsWas`, firstPlace.js): changed back to the goods it had before
 *      the first of these changes, with no other change in between, the settlement is as it was, letter for letter. The
 *      lines that left are remembered there too, for the way back after another change (`went`). One of several put back, again with no other change in
 *      between, gives the settlement with only the others off: it is worked from the first settlement anew (`othersStillOff`).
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
import { asAtFirst, GOODS_WAS, linesBetween, withoutMemory, withTheWayBack } from './firstPlace.js';
import { namesOnly, struckByLabel, struckLines } from '../supply/goodsTownInputs.js';
import { sameJson } from '../../kernel/sameJson.js';
import { exactGoodId, GOOD_CATALOG } from '../region/goodsCatalog.js';
import { goodsUniverse } from './goodFit.js'; import { exportsAsPrinted, tradeListsAsPrinted, tradeMarkOf } from '../display/tradeListDisplay.js';

/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */
/** @typedef {Record<string, unknown>} Rec */

/** The settings' key of a maker's goods, and the record's two homes of the settings. */
export const GOODS = 'customTradeGoods';
const SETTINGS_HOMES = Object.freeze(['config', '_config']);
const CTG_LISTS = Object.freeze(['exports', 'imports', 'transit', 'removed', 'removedExports', 'removedImports']);
/** From which list a removed label was taken. */
const LEFT_BY = Object.freeze(/** @type {const} */ ({ exports: 'removedExports', imports: 'removedImports' }));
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
    const without = (/** @type {string} */ list) => (next[list] || []).filter((x) => low(x) !== key);
    const undone = without(undoList);
    if (next[undoList] && undone.length !== next[undoList].length) {
      next[undoList] = undone;
      if (spec.add) for (const list of Object.values(LEFT_BY)) if (next[list]) next[list] = without(list);
    } else {
      next[doList] = [...without(doList), label];
      if (!spec.add) {
        next[LEFT_BY[spec.ctg]] = [...without(LEFT_BY[spec.ctg]), label]; // each list the good was taken off stays named
      }
    }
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

/** The settings' goods as one value, whatever is empty left out. @param {Rec} s */
const goodsOf = (s) => Object.fromEntries(Object.entries(rec(rec(s._config)[GOODS])).filter(([, v]) => !Array.isArray(v) || v.length));

/** The two lists, what the ground's reading says is needed (`resourceAnalysis.imports.critical`), and what is made here (`localProduction`). @typedef {'primaryExports' | 'primaryImports' | 'needs' | 'local'} ListName */
/** A line that left a list with a good that was taken off, and where it stood. @typedef {{ list: ListName, label: string, at: number }} Went */
/** @typedef {{ primaryExports: string[], primaryImports: string[] }} Lists */
/** The memory of the lines that left. @param {Rec} settlement @returns {Went[]} */
const wentOf = (settlement) => /** @type {Went[]} */ (rec(rec(settlement._config)[GOODS_WAS]).went ?? []);
/** @param {unknown} v @returns {Lists} */
const listsOf = (v) => ({ primaryExports: labels(rec(v).primaryExports), primaryImports: labels(rec(v).primaryImports) });

/** The lists with these lines where they once stood, but for those that stand in one already. @param {Lists} lists @param {Went[]} went @returns {Lists} */
function withLines(lists, went) {
  const out = structuredClone(lists);
  const stands = new Set(Object.values(lists).flat().map(low));
  for (const { list, label, at } of [...went].sort((x, y) => x.at - y.at)) if ((list === 'primaryExports' || list === 'primaryImports') && !stands.has(low(label))) out[list].splice(Math.min(at, out[list].length), 0, label);
  return out;
}

/**
 * The two lists after a removal, or after a good is put back: nothing joins but the good itself and what had left with it.
 * @param {Lists} held as the record holds them @param {Lists} offered as they were handed to the second working
 * @param {Lists} first @param {Lists} second as the two workings settled them @param {Set<string>} barred the wares that no longer come
 * @param {{ list: 'primaryExports' | 'primaryImports', key: string, add: boolean }} good @returns {Lists}
 */
function listsAfter(held, offered, first, second, barred, good) {
  const out = /** @type {Lists} */ ({});
  for (const list of /** @type {const} */ (['primaryExports', 'primaryImports'])) {
    const [stood, was, now] = [held, first, second].map((lists) => new Set(lists[list].map(low)));
    out[list] = offered[list].filter((label) => {
      const key = low(label);
      if (list === good.list && key === good.key) return good.add;
      if (!stood.has(key)) return now.has(key);
      return !was.has(key) || now.has(key) || (list === 'primaryImports' && !namesOnly(label, barred));
    });
  }
  return out;
}

/** The two rows of the page that leave out what the imports name, each with the list it is read from and that list laid anew. */
const LEFT_OUT = Object.freeze(/** @type {const} */ ({
  needs: { row: 'needed', of: (/** @type {Rec} */ s) => labels(rec(rec(s.resourceAnalysis).imports).critical),
    laid: (/** @type {Rec} */ s, /** @type {string[]} */ list) => ({ ...s, resourceAnalysis: { ...rec(s.resourceAnalysis), imports: { ...rec(rec(s.resourceAnalysis).imports), critical: list } } }) },
  local: { row: 'local', of: (/** @type {Rec} */ s) => labels(rec(s.economicState).localProduction),
    laid: (/** @type {Rec} */ s, /** @type {string[]} */ list) => ({ ...s, economicState: { ...rec(s.economicState), localProduction: list } }) },
}));

/**
 * One of these lists after the change, less what the page would now print as a new line in the place of the good: the institutions that lack the ware
 * are marked, and no line joins for it. What left so comes back with the good. Null where nothing of it moves.
 * @param {'needs' | 'local'} name @param {Rec} before the record before the change @param {Rec} after the record after it @param {Went[]} went @returns {string[] | null}
 */
function withoutNewLines(name, before, after, went) {
  const { row, of, laid } = LEFT_OUT[name];
  const printed = (/** @type {Rec} */ s) => labels(rec(tradeListsAsPrinted(s, { audience: 'owner' }))[row]);
  const stood = of(after);
  const whole = [...stood];
  for (const { list, label, at } of [...went].sort((x, y) => x.at - y.at)) if (list === name && !stood.includes(label)) whole.splice(Math.min(at, whole.length), 0, label);
  if (!whole.length) return null;
  const known = new Set(printed(before));
  const anew = new Set(printed(laid(after, whole)).filter((line) => !known.has(line)));
  const kept = whole.filter((line) => !anew.has(line));
  return sameJson(kept, stood) ? null : kept;
}

/**
 * The goods that are still off once a change took an earlier one back, as changes from the first settlement; null where the change takes none back, or where
 * goods were put on the lists besides.
 * @param {Rec} was the settings before it @param {Rec} now after it @param {Rec} memory @returns {Array<{ kind: string, label: string }> | null}
 */
function othersStillOff(was, now, memory) {
  if (!memory.goods) return null;
  const [before, after, first] = [rec(was[GOODS]), rec(now[GOODS]), rec(memory.goods)];
  const count = (/** @type {Rec} */ g) => ['exports', 'imports', 'transit', 'removed'].reduce((sum, list) => sum + labels(g[list]).length, 0);
  if (count(after) >= count(before) || ['exports', 'imports', 'transit'].some((list) => !sameJson(labels(after[list]), labels(first[list])))) return null;
  const [off, stood] = [labels(after.removed), new Set(labels(first.removed).map(low))];
  if (labels(first.removed).some((l) => !off.some((x) => low(x) === low(l)))) return null;
  const sold = new Set(labels(after.removedExports).map(low));
  return off.filter((l) => !stood.has(low(l))).map((l) => ({ kind: sold.has(low(l)) ? 'remove-export' : 'remove-import', label: l }));
}

/** @param {unknown} v @param {string} key a lowercase label */
const namesIt = (v, key) => low(JSON.stringify(v ?? '')).includes(key);

/**
 * @param {GoodsSpec} spec @param {Rec} settlement @param {Rec} change
 * @param {Rec} [saved] the record as it was saved, the unity of the powers' people included
 * @param {boolean} [byItself] the change is worked on the record as it stands
 * @returns {{ ok: true, settlement: Rec, delta: DeltaLine[], left: LeftLine[], asItWas?: boolean } | { ok: false, code: string } | import('./door.js').WorkedAnew}
 */
function applyGood(spec, settlement, change, saved = settlement, byItself = false) {
  const typed = typeof change.label === 'string' ? change.label.trim() : '';
  if (!typed || typed.length > LABEL_MAX) return { ok: false, code: 'bad_good' };
  // an add that puts back a good the settings' removals hold takes the words the simulator gave it
  const removed = labels(rec(rec(settlement.config)[GOODS]).removed).find((l) => low(l) === low(typed));
  const label = spec.add ? (removed ?? simulatorLabel(spec, typed)) : typed;
  if (!label) return { ok: false, code: 'bad_good' };
  if (holdsCustomContent(settlement)) return { ok: false, code: 'custom_content_held' };
  const key = low(label);
  const eco = rec(settlement.economicState);
  const held = listsOf(eco);
  // a ware that began to pass since the lists were written stands on the page alone, and the page's own label takes it off
  const stands = held[spec.list].some((l) => low(l) === key) || (spec.word === 'remove-export' && exportsAsPrinted(settlement, { audience: 'owner' }).some((l) => low(l) === key));
  if (spec.add && stands) return { ok: false, code: 'good_held' };
  if (!spec.add && !stands) return { ok: false, code: 'good_not_held' };

  const changed = { ...settlement };
  const settingsDelta = writeGoods(changed, spec, label);
  const roster = Array.isArray(settlement.institutions) ? settlement.institutions : [];
  const cause = spec.add ? 'added_by_maker' : 'removed_by_maker';
  const memory = rec(rec(saved._config)[GOODS_WAS]);
  const asItWas = memory.goods && sameJson(goodsOf(changed), memory.goods) ? asAtFirst(saved, GOODS_WAS) : null;
  if (asItWas) {
    if (memory.went0) asItWas._config = { ...rec(asItWas._config), [GOODS_WAS]: { went: memory.went0 } };
    const delta = linesBetween(saved, asItWas, (part) => (SETTINGS_HOMES.includes(part) ? 'maker_good' : cause));
    return { ok: true, settlement: asItWas, delta, left: leftAfter(spec, asItWas, label), asItWas: true };
  }
  const others = byItself ? null : othersStillOff(rec(settlement._config), rec(changed._config), memory);
  const from = others && asAtFirst(saved, GOODS_WAS);
  if (others && from) {
    if (memory.went0) from._config = { ...rec(from._config), [GOODS_WAS]: { went: memory.went0 } };
    const told = (/** @type {Rec} */ after) => ({ delta: linesBetween(saved, after, (part) => (SETTINGS_HOMES.includes(part) ? 'maker_good' : cause)), left: leftAfter(spec, after, label) });
    return { ok: true, anew: { from, changes: others, told, otherwise: () => /** @type {import('./door.js').KindResult} */ (applyGood(spec, settlement, change, saved, true)) } };
  }
  const holdSeat = heldSeatOf(settlement); // a good never moves the seat
  // a removal and a good put back move the record's own two lists; a new good joins the working's
  const moves = !spec.add || removed !== undefined;
  const struck = new Set(labels(rec(rec(changed.config)[GOODS]).removed).map(low));
  const back = !spec.add ? [] : [...wentOf(settlement).filter((l) => low(l.label) !== key && !struck.has(low(l.label))), wentOf(settlement).find((l) => l.list === spec.list && low(l.label) === key) ?? { list: spec.list, label, at: held[spec.list].length }];
  const offered = withLines(held, back);
  // The good itself stands in no list of the second working, or the shares of income, which count the lines, would follow which of several was taken off last.
  // But a line that cut nothing (another still brings its ware, or it names none) is counted in both workings: taking it off moves nothing.
  const gone = [...wentOf(settlement), ...held.primaryImports.map((l, at) => ({ list: /** @type {const} */ ('primaryImports'), label: l, at }))];
  const counted = (/** @type {Lists} */ lists, /** @type {Rec} */ of) => {
    const still = new Set(struckByLabel(rec(of.config), lists.primaryImports).filter(({ side, wares }) => side === 'imports' && !wares.length).map(({ label: l }) => low(l)));
    return withLines(lists, gone.filter((l, i) => l.list === 'primaryImports' && still.has(low(l.label)) && gone.findIndex((x) => x.list === l.list && low(x.label) === low(l.label)) === i));
  };
  const without = spec.add ? offered : { ...offered, [spec.list]: offered[spec.list].filter((l) => low(l) !== key) };
  const first = workTown(settlement, roster, { holdTradeLists: moves ? counted(held, settlement) : true, holdSeat, reads: GOODS_PARTS });
  const second = workTown(changed, roster, { holdTradeLists: moves ? counted(without, changed) : true, holdSeat, reads: GOODS_PARTS });
  const barred = new Set(struckLines(rec(changed.config), offered.primaryImports).filter(({ side }) => side !== 'exports').flatMap(({ wares }) => wares));
  const lists = moves ? listsAfter(held, offered, listsOf(first.economicState), listsOf(second.economicState), barred, { list: spec.list, key, add: spec.add }) : null;
  const { parts, units } = takeUnits(settlement, first, second, first, GOODS_PARTS);

  const before = structuredClone(eco);
  /** @type {Rec} */
  const storedParts = { economicState: before };
  for (const [part, value] of Object.entries(parts)) { if (part !== 'economicState') storedParts[part] = settlement[part]; settlement[part] = value; }
  for (const home of SETTINGS_HOMES) if (Object.hasOwn(changed, home)) settlement[home] = changed[home];
  if (lists) parts.economicState = settlement.economicState = { ...rec(settlement.economicState), ...lists };
  if (moves) for (const name of /** @type {const} */ (['needs', 'local'])) {
    const list = withoutNewLines(name, saved, settlement, spec.add ? wentOf(saved) : []);
    if (!list) continue;
    const [part, field] = name === 'needs' ? ['resourceAnalysis', 'imports'] : ['economicState', 'localProduction'];
    if (!parts[part]) storedParts[part] = settlement[part];
    parts[part] = settlement[part] = /** @type {Rec} */ (LEFT_OUT[name].laid(settlement, list))[part];
    if (!units.some((unit) => sameJson(unit.path, [part, field]))) units.push({ path: [part, field], op: 'change', late: false, institution: null });
  }
  // the way back is laid at the step's end (`atTheEnd`), so its home is made here
  const remembers = !!settlement._config;
  if (remembers) settlement._config = { ...rec(settlement._config), [GOODS_WAS]: rememberedGoods(saved, settlement) };
  /** @type {DeltaLine[]} */
  const delta = [...unitLines(storedParts, parts, units, cause, []), ...settingsDelta,
    ...(remembers ? [/** @type {DeltaLine} */ ({ op: 'change', thing: { kind: 'part', name: '_config' }, field: GOODS_WAS, cause: 'maker_good' })] : [])];
  return { ok: true, settlement, delta, left: leftAfter(spec, settlement, label) };
}

/**
 * The memory of the goods at a change's end: what the maker's goods were before the first of them, and every line that has left since.
 * Where another change came in between, it begins anew, and what had left before that is kept beside it (`went0`).
 * @param {Rec} saved @param {Rec} settlement the record after the change @returns {Rec}
 */
function rememberedGoods(saved, settlement) {
  const { goods, went0 } = rec(rec(saved._config)[GOODS_WAS]);
  const whole = goods && asAtFirst(saved, GOODS_WAS);
  const [was, now] = [saved, settlement].map((s) => ({ ...listsOf(s.economicState), needs: LEFT_OUT.needs.of(s), local: LEFT_OUT.local.of(s) }));
  const stands = (/** @type {ListName} */ list, /** @type {string} */ label) => now[list].some((l) => low(l) === low(label));
  const leaves = /** @type {const} */ (['primaryExports', 'primaryImports', 'needs', 'local']).flatMap((list) => was[list].flatMap((label, at) => (stands(list, label) ? [] : [{ list, label, at }])));
  const went = [...wentOf(saved).filter((l) => !stands(l.list, l.label)), ...leaves];
  const earlier = whole ? went0 : wentOf(saved).length ? wentOf(saved) : undefined;
  return { goods: whole ? goods : goodsOf(saved), ...(went.length ? { went } : {}), ...(earlier ? { went0: earlier } : {}) };
}

/** What the change leaves. @param {GoodsSpec} spec @param {Rec} settlement the record after it @param {string} label @returns {LeftLine[]} */
function leftAfter(spec, settlement, label) {
  const key = low(label);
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
  return left;
}

/** @param {GoodsSpec} spec */
const kindOf = (spec) => ({ kind: spec.word, apply: (/** @type {Rec} */ s, /** @type {Rec} */ c, /** @type {Rec} */ saved) => applyGood(spec, s, c, saved), atTheEnd });

/** The way back laid on the finished record; it begins anew where another change broke it. A record handed back as it was holds none of this change. @param {Rec} before @param {Rec} after @returns {Rec} */
function atTheEnd(before, after) {
  if (!rec(rec(after._config)[GOODS_WAS]).goods) return after;
  return withTheWayBack(asAtFirst(before, GOODS_WAS) ? before : withoutMemory(before, GOODS_WAS), after, GOODS_WAS);
}

export const addExport = kindOf(SPECS['add-export']);
export const removeExport = kindOf(SPECS['remove-export']);
export const addImport = kindOf(SPECS['add-import']);
export const removeImport = kindOf(SPECS['remove-import']);
