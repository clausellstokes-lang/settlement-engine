/**
 * domain/townEdit/houseWorking.js: THE PAIRED WORKING of an institution's change (TOWN HOUSE 1, unit H1; the chair's
 * ruling of 22:24 UTC on 2026-12-18).
 *
 * A change of the roster takes from the simulator only what the change moves:
 *   1. `workTown(settlement, roster)` works the town over BY THE SIMULATOR'S OWN FUNCTIONS, in their order, on their
 *      own streams, starting from the STORED RECORD: its settings (`config`), its land (`config.nearbyResources...`),
 *      its crises (the container and their types, as the record's settings hold them), its isolation, its people and ties, and the roster handed in. The forge's run is called with the
 *      record's own settings and a watcher that only sets the held parts back after each step that would draw them
 *      again; the streams are rooted in the record's `_seed` (or its id), a field the record holds. Which wares pass through is
 *      drawn on the `_seed` alone: a record without one keeps those it holds as passing (facts/passingHere.js :: passingRootOf).
 *   2. The town is worked twice: once over the roster as the record holds it (the first working) and once over the
 *      roster after the change (the second). The institution the change names stands LAST in both (an added one last
 *      in the second; a removed one moved to last in the first), so every other institution draws at the same place.
 *   3. `takeUnits(stored, first, second)`: what the two workings agree on stays as the record holds it, letter for
 *      letter; what they differ on is taken from the second working BY UNITS (`UNIT_RULES` below names them part by
 *      part). A unit that also differs between the stored record and the first working is marked with a second cause,
 *      `counted_late` (the simulator had not counted an institution it placed after the economy).
 *
 * THE SEAM OF WEIGHT (`weightSeam`) is a plain pass-through today: nothing of TOWN WEIGHT 1's rule enters any figure
 * until the owner's word (Z-10 point 4). The reasons an institution does not fit are TOWN FIT 1's and are neither
 * computed nor checked here.
 *
 * Nothing here reads the store, the browser, the network or a clock.
 */
import { settingsStanding } from '../facts/groundsStanding.js';
import { sameJson } from '../../kernel/sameJson.js';
import { generateSettlementPipeline } from '../../generators/generateSettlementPipeline.js';
import { isMaterializedCustomContent } from '../content/customContentSemanticAuthority.js';
import { foldSeat } from '../seat/foldSeat.js';
import { ruledByTheGrid } from '../seat/seatLaw.js';
import { heldSeatOf, holdTheSeat, keepTheSeat, seatDiffers } from './heldSeat.js';
import { CARD_KINDS } from '../display/cardKinds.js';
import { passingRootOf } from '../facts/passingHere.js';
import { issueAsNow } from '../../data/readyLines/quarrels.js';
import { decisionUnderForgeNames, makersNamesOf, namesAway, standsAgain, underForgeNames, underMakersGovernment, underMakersNames } from './makersNames.js';

/** @typedef {Record<string, unknown>} Rec */

/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {boolean} */
const isPlain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
/** @template T @param {T} v @returns {T} */
const copy = (v) => (v === undefined ? v : structuredClone(v));

/**
 * Does the town hold custom content? The working runs with no custom content (`customContent: {}`), so a kind that
 * stands on it refuses such a town (`custom_content_held`, the chair's word on (H1) of 23:04 UTC). Read from the
 * record's own marks: the provenance of its custom content (`customContentProvenance`) where it names a materialized
 * custom definition (the app's forge stamps every town with its content environment, the vanilla one for a plain town,
 * and `settlementContentProvenance.js :: buildSettlementContentProvenance` lists in `materializedDefinitions` every
 * custom definition the town materialized: a stamp that names none is not custom content; TOWN HOUSE 5, the town
 * chair's word of 06:09 UTC on 2026-12-19), the custom land of its
 * settings (`config.nearbyResourcesCustom`), and any object of the record a custom definition materialized
 * (`isMaterializedCustomContent`: an institution, a service line, a trade good's endpoint, a resource's definition, a
 * power, a crisis). The trace is not read.
 * @param {Rec} settlement
 * @returns {boolean}
 */
export function holdsCustomContent(settlement) {
  const provenance = rec(settlement.customContentProvenance);
  if (Array.isArray(provenance.materializedDefinitions) && provenance.materializedDefinitions.length) return true;
  const land = rec(settlement.config).nearbyResourcesCustom;
  if (Array.isArray(land) && land.length) return true;
  const walk = (/** @type {unknown} */ v) => {
    if (Array.isArray(v)) return v.some(walk);
    if (!v || typeof v !== 'object') return false;
    if (isMaterializedCustomContent(v)) return true;
    return Object.values(v).some(walk);
  };
  return Object.entries(settlement).some(([key, value]) => key !== 'simulationTrace' && walk(value));
}

/** The steps that would set the roster again; after each, the held roster is put back. */
const ROSTER_STEPS = Object.freeze(['assembleInstitutions', 'subsumptionPass', 'cascadePass', 'isolationPass',
  'factionCorrelationPass', 'coherenceRepairPass']);
/** The land the record holds, by the context key and the key of the record's settings that holds it. */
const LAND = Object.freeze([
  ['nearbyResources', 'nearbyResources'], ['nearbyResourcesNative', 'nearbyResources'],
  ['nearbyResourcesDepleted', 'nearbyResourcesDepleted'], ['nearbyResourcesNativeDepleted', 'nearbyResourcesNativeDepleted'],
  ['nearbyResourcesCustom', 'nearbyResourcesCustom'], ['nearbyResourceDefinitions', 'nearbyResourceDefinitions'],
  ['nearbyResourceDefinitionsDepleted', 'nearbyResourceDefinitionsDepleted'],
]);
/** What the simulator settles in the settings from the size, the road and the land. */
export const SETTLED_KEYS = Object.freeze(['_isolationSupport', '_magicTradeOnly']);
/** The last step before the one that decides who holds the seat (steps/powerEconomyReconcilePass.js). */
const SEAT_STEP = 'economyReconcilePass';
/** The steps that would draw the crises again. */
const CRISIS_STEPS = Object.freeze(['resolveStress', 'isolationPass', 'stressConfirmPass']);

/**
 * THE PARTS A WORKING MAY MOVE: the parts the simulator works out from the roster, by (H0)'s table. Every other part
 * of the record (the people, the ties, the history, the crises, the receipt, the names) is held as stored.
 */
export const WORKED_PARTS = Object.freeze(['economicState', 'powerStructure', 'availableServices', 'spatialLayout',
  'structuralViolations', 'structuralSuggestions', 'resourceAnalysis', 'economicViability', 'settlementReason',
  'defenseProfile', 'conflicts', 'crisisHolds']);

/**
 * The streams' root: the record's own `_seed`, else its id.
 * @param {Rec} settlement
 */
function streamRoot(settlement) {
  const seed = settlement._seed ?? settlement.id;
  return seed == null || seed === '' ? null : String(seed);
}

/** Where a record holds the powers' quarrels, and what each holds. @param {unknown} s @returns {Array<{ home: Rec, quarrels: unknown }>} */
const homesOfQuarrels = (s) => [rec(s), rec(rec(s).powerStructure)].filter((home) => Array.isArray(home.conflicts)).map((home) => ({ home, quarrels: home.conflicts }));

/**
 * Work the town over by the simulator's own functions, from the stored record, over `roster`.
 * THE TRADE LISTS HELD (the goods kinds, TC-1 point 6 (b), K-2): with `holdTradeLists`, the export and import lists
 * are set back after the narratives step to what they were before it, so that a good the settings take out is not
 * put back by a later writer of the forge (the narratives step puts imports back after the last re-apply). Handed two lists instead, that step
 * reads the lists the record holds, and after it the two handed in stand there, less what the account of the working says is no longer sold or
 * bought (goodsAtSeam.js :: heldListsAtSeam).
 * @param {Rec} settlement the stored record (read, never changed)
 * @param {unknown[]} roster the roster to hold
 * THE CRISES OF A CRISIS CHANGE (TOWN HOUSE 4): with `crisisAdd`, the crises are held as the record holds them and the
 * entry the simulator's own crisis step writes for the named type joins them; with `crisisDrop`, the named type is
 * taken out of the held crises.
 * THE WEIGHT LEFT TO THE SEAM (TOWN SECOND 1; the chair's ruling of 05:25 UTC on 2026-12-20): with `unweighed`, the
 * simulator's pass of weight is not run on the working, so the seam (weightSeam.js) asks the rule of the simulator's own
 * figures and lays it once. Passed only by the institution kinds' paired working and by the seam itself.
 * THE NUMBER OF PEOPLE HELD (round 2, class 5): the working reads the number the record holds and its page prints, never one drawn again within
 * the size's bounds; a settlement whose number nobody changed holds the very number its settings draw.
 * THE STORES OF A FAMINE HELD (class 6): where a famine ran before the change and still runs, the months in store are those of the record.
 * THE SEAT HELD (REMOVING 1): with `holdSeat`, the seat is not asked for anew: the decision handed (heldSeat.js) is laid on the
 * working's powers before the pass that would decide.
 * @param {{ holdTradeLists?: boolean | { primaryExports: string[], primaryImports: string[] }, crisisAdd?: string, crisisDrop?: string, unweighed?: boolean, holdSeat?: import('../seat/governmentRecord.js').SeatDecision | null }} [opts]
 * @returns {Rec} the working: a whole record, of which only WORKED_PARTS and what the caller names in `reads` are read
 */
function workedAnew(settlement, roster, opts = {}) {
  const names = makersNamesOf(settlement);
  const away = namesAway(settlement);
  if (names.length || away.length) { // the powers go in by the forge's names and come back by their maker's (makersNames.js), one that was away likewise
    const all = [...names, ...away];
    const bare = underForgeNames({ ...settlement, institutions: roster }, all);
    const worked = workedAnew(bare, /** @type {unknown[]} */ (bare.institutions), { ...opts, ...(opts.holdSeat ? { holdSeat: decisionUnderForgeNames(opts.holdSeat, all) } : {}) });
    for (const name of away) standsAgain(worked, name);
    return underMakersNames(worked, names);
  }
  const config = rec(settlement.config);
  const land = settingsStanding(config);
  const receipt = rec(settlement.generationCoherenceReceipt);
  const pins = { npcs: copy(settlement.npcs ?? []), relationships: copy(settlement.relationships ?? []), name: settlement.name };
  /** @type {Rec | null} */
  let tradeLists = null;
  /** @type {unknown} */
  let crisisMade = null;
  /** The quarrels as this working made them, at each of their homes. @type {ReturnType<typeof homesOfQuarrels>} */
  let made = [];
  /** @param {string} name @param {Rec} ctx */
  const hold = (name, ctx) => {
    if (opts.holdTradeLists && isPlain(ctx.economicState)) {
      const eco = /** @type {Rec} */ (ctx.economicState);
      if (typeof opts.holdTradeLists === 'object') {
        // the narratives read the record's own lists: a good taken off is no story of how the place began, and frees no place on a list
        if (name === SEAT_STEP) for (const key of ['primaryExports', 'primaryImports']) eco[key] = copy(rec(settlement.economicState)[key] ?? []);
        if (name === 'generateNarratives') heldListsAtSeam(ctx, copy(opts.holdTradeLists));
      } else if (name === 'generateNarratives' && tradeLists) Object.assign(eco, copy(tradeLists));
      else tradeLists = { primaryExports: copy(eco.primaryExports), primaryImports: copy(eco.primaryImports) };
    }
    // the land is the record's in both its homes of the working, less the grounds that today's road and land do not allow: most readers take it from the working's own settings
    if (name === 'resolveResources') for (const [key, from] of LAND) if (land[from] !== undefined) { ctx[key] = copy(land[from]); rec(ctx.effectiveConfig)[key] = copy(land[key] ?? land[from]); }
    if (CRISIS_STEPS.includes(name) && (opts.crisisAdd || opts.crisisDrop)) {
      const base = Array.isArray(settlement.stress) ? settlement.stress : settlement.stress ? [settlement.stress] : [];
      const type = opts.crisisAdd || opts.crisisDrop;
      /** @type {unknown[]} */
      let held = copy(base).filter((/** @type {any} */ e) => e?.type !== type);
      if (opts.crisisAdd) {
        if (name === 'resolveStress') {
          const made = (Array.isArray(ctx.stress) ? ctx.stress : ctx.stress ? [ctx.stress] : []).find((/** @type {any} */ e) => e?.type === type);
          crisisMade = made ? copy(made) : null;
        }
        if (crisisMade) held = [...held, copy(crisisMade)];
      }
      ctx.stress = held.length === 0 ? null : held.length === 1 ? held[0] : held;
    } else if (CRISIS_STEPS.includes(name) && settlement.stress !== undefined) ctx.stress = copy(settlement.stress);
    // the crises as the record holds them (the chair, 00:39 UTC on 2026-12-19): the types read from the record's own
    // settings, so that a crisis the forge drew and its confirm pass dropped is not drawn again into the working
    if (CRISIS_STEPS.includes(name)) {
      const effective = rec(ctx.effectiveConfig);
      const types = Array.isArray(config.stressTypes) ? copy(config.stressTypes) : [];
      ctx.stressTypes = types;
      effective.stressTypes = copy(types);
      effective.stressType = config.stressType ?? null;
      if (config.migrationDirection !== undefined) effective.migrationDirection = copy(config.migrationDirection);
      else delete effective.migrationDirection;
    }
    if (name === 'isolationPass' || name === 'coherenceRepairPass') {
      if (settlement.isolationSupport !== undefined) ctx.isolationSupport = copy(settlement.isolationSupport);
      ctx.generationRepairs = copy(Array.isArray(receipt.repairs) ? receipt.repairs : []);
    }
    if (ROSTER_STEPS.includes(name)) ctx.institutions = copy(roster);
    // the institutions are asked with the quarrels the record holds; what this working made of them is handed out as it was made (UNIT_RULES)
    if (name === 'assembleSettlement' && isPlain(ctx.settlement) && Array.isArray(settlement.conflicts)) {
      made = homesOfQuarrels(ctx.settlement);
      for (const at of made) at.home.conflicts = copy(settlement.conflicts);
    }
    if (name === SEAT_STEP) ctx._housesAreTheRecords = true; // the government a change brings about swaps no house of the settlement
    if (name === SEAT_STEP && opts.holdSeat && ruledByTheGrid(config)) holdTheSeat(ctx, opts.holdSeat, !!(opts.crisisDrop || opts.crisisAdd), rec(settlement.powerStructure).criminalCaptureState);
  };
  // a famine that ran before the change and runs after it has eaten what it has eaten: the granary is not drawn on for its year again
  const faminesStores = opts.crisisDrop !== 'famine' && [settlement.stress].flat().some((e) => rec(e).type === 'famine') ? Number(rec(rec(settlement.economicState).foodSecurity).storageMonths ?? NaN) : null;
  const options = { seed: streamRoot(settlement) ?? 'town-edit', customContent: {}, pins, onStep: hold, held: { people: /** @type {number} */ (settlement.population), ...(faminesStores !== null ? { stores: faminesStores } : {}) }, passing: passingRootOf(settlement), ...(opts.unweighed === true ? { unweighed: true } : {}) };
  // GOVERNMENT ONE 3: the town worked out again has the shape of the record it is laid beside, and the same power in its seat
  // which wares a good taken off still leaves coming in is asked of the imports the record holds, not of the list this working draws (supply/goodsTownInputs.js :: struckLines)
  const lists = typeof opts.holdTradeLists === 'object' ? opts.holdTradeLists : rec(settlement.economicState);
  const settings = Array.isArray(rec(config.customTradeGoods).removed) ? { ...config, _importsHeld: lists.primaryImports ?? [] } : config;
  const again = rec(generateSettlementPipeline(copy(settings), undefined, /** @type {Parameters<typeof generateSettlementPipeline>[2]} */ (options)));
  for (const [i, { home }] of homesOfQuarrels(again).entries()) if (made[i]) home.conflicts = made[i].quarrels;
  const worked = rec(settlement.powerStructure).seat ? foldSeat(again, { twin: settlement }) : again;
  return opts.holdSeat ? keepTheSeat(worked, opts.holdSeat) : underMakersGovernment(worked, settlement);
}

/**
 * THE SEAM OF WEIGHT: TOWN WEIGHT 1's rule joins here on the owner's word. A plain pass-through today.
 * @param {Rec} working @returns {Rec}
 */
export function weightSeam(working) {
  return working;
}

/**
 * A quarrel's key: its two parties, unordered; '' where it names no two (two such make the list one unit).
 * @param {Rec} item @returns {string}
 */
export function quarrelKey(item) {
  const parties = item.parties;
  return Array.isArray(parties) && parties.length === 2 ? parties.map(String).sort().join('\u0000') : '';
}

/**
 * A trade good's key: its label, case aside (the forge's own `applyCustomTradeGoodsConfig` matches so). The lists hold
 * plain labels, so this key reads the item itself.
 * @param {unknown} item @returns {string}
 */
export function labelKey(item) {
  return String(typeof item === 'string' ? item : rec(item).label ?? '').toLowerCase();
}

/**
 * THE UNITS, part by part. A path (dots between keys; `[]` for a list's items) names how a list is matched:
 *   - `whole`: the list is ONE unit, taken whole (its figures add up, or its items carry no key);
 *   - a key function: the list's items are matched by that key, each item one unit.
 * A plain object is walked key by key; a string, a number or a list with no rule is one unit.
 * THE LIMIT ON QUARRELS (the chair, 01:24 UTC on 2026-12-19): a quarrel is keyed by its two `parties`, unordered (as
 * the simulator's `power/conflicts.js` pairs them), so a quarrel the working cannot draw, which neither working
 * holds, stays as the record holds it through every change, also when the change moves another quarrel. A quarrel the
 * maker changed stays likewise (`makersQuarrelsAside`), and one the maker wrote words on (`wordedQuarrelsStay`).
 * @type {Readonly<Record<string, 'whole' | ((item: Rec) => string)>>}
 */
export const UNIT_RULES = Object.freeze({
  conflicts: quarrelKey,
  'powerStructure.conflicts': quarrelKey,
  'powerStructure.factions': 'whole',
  'powerStructure.factionRelationships': 'whole',
  'powerStructure.crisisMoves': 'whole',
  crisisHolds: 'whole',
  // two people, what binds them and the words on it: one tie
  prominentRelationship: 'whole',
  'economicState.incomeSources': 'whole',
  'economicState.activeChains': 'whole',
  // one working's prices, together (domain/supply/settlePrices.js)
  'economicState.priceSteps': 'whole',
  'economicState.offerSteps': 'whole', 'economicState.supplyMarks': 'whole',
  // three whose figures add up among themselves (REMOVING 1): a figure of the record beside one of the working is no sum
  'powerStructure.publicLegitimacy': 'whole',
  'economicState.foodSecurity': 'whole',
  'economicViability.metrics.foodBalance': 'whole',
  'availableServices.*': (item) => `${String(item.institution ?? '')}|${String(item.name ?? '')}`,
  'defenseProfile.institutions.*': (item) => String(item.name ?? ''),
  'economicState.tradeDependencies': (item) => `${String(item.institution ?? '')}|${String(item.good ?? item.resource ?? item.name ?? '')}`,
  'resourceAnalysis.gaps': (item) => `${String(item.institution ?? '')}|${String(item.resource ?? item.name ?? '')}`,
  activeConditions: (item) => String(item.id ?? ''),
  'economicState.primaryExports': labelKey,
  'economicState.primaryImports': labelKey,
});

/** @param {string[]} path */
function ruleFor(path) {
  const exact = path.join('.');
  if (Object.hasOwn(UNIT_RULES, exact)) return UNIT_RULES[exact];
  const starred = [...path.slice(0, -1), '*'].join('.');
  return Object.hasOwn(UNIT_RULES, starred) ? UNIT_RULES[starred] : undefined;
}

/**
 * One unit taken from the second working.
 * @typedef {{ path: string[], key?: string, op: 'add' | 'change' | 'remove', late: boolean, institution: string | null }} TakenUnit
 */

/**
 * Take one value by units. `s` stored, `a` first working, `b` second working, `l` the working a unit's `late` mark is
 * read against (the first working, or a working over the roster in its stored order).
 * @param {unknown} s @param {unknown} a @param {unknown} b @param {unknown} l @param {string[]} path @param {TakenUnit[]} out
 * @returns {unknown}
 */
function takeValue(s, a, b, l, path, out) {
  if (sameJson(a, b)) return s;
  const rule = ruleFor(path);
  if (typeof rule === 'function' && Array.isArray(a) && Array.isArray(b)) {
    const keyed = takeKeyed(s, a, b, l, path, rule, out);
    if (keyed !== undefined) return keyed;
  }
  if (rule !== 'whole' && isPlain(a) && isPlain(b)) {
    const so = rec(s);
    const ao = /** @type {Rec} */ (a);
    const bo = /** @type {Rec} */ (b);
    const lo = rec(l);
    /** @type {Rec} */
    const next = {};
    for (const key of Object.keys(isPlain(s) ? so : bo)) {
      if (Object.hasOwn(bo, key)) next[key] = takeValue(so[key], ao[key], bo[key], lo[key], [...path, key], out);
      else if (Object.hasOwn(ao, key)) out.push({ path: [...path, key], op: 'remove', late: !sameJson(so[key], lo[key]), institution: null });
      else next[key] = so[key];
    }
    for (const key of Object.keys(bo)) {
      if (Object.hasOwn(next, key) || (isPlain(s) && Object.hasOwn(so, key))) continue;
      if (sameJson(ao[key], bo[key])) continue;
      out.push({ path: [...path, key], op: Object.hasOwn(ao, key) ? 'change' : 'add', late: !sameJson(so[key], lo[key]), institution: null });
      next[key] = copy(bo[key]);
    }
    return next;
  }
  out.push({ path, op: 'change', late: !sameJson(s, l), institution: null });
  return copy(b);
}

/**
 * A keyed list taken item by item; undefined where a key repeats (the list is then one unit).
 * @param {unknown} s @param {unknown[]} a @param {unknown[]} b @param {unknown} l @param {string[]} path
 * @param {(item: Rec) => string} rawKey @param {TakenUnit[]} out
 */
function takeKeyed(s, a, b, l, path, rawKey, out) {
  const sl = Array.isArray(s) ? s : [];
  const keyOf = rawKey === labelKey ? labelKey : (/** @type {unknown} */ item) => rawKey(rec(item));
  const index = (/** @type {unknown[]} */ l) => {
    /** @type {Map<string, unknown>} */
    const m = new Map();
    for (const item of l) {
      const k = keyOf(item);
      if (m.has(k)) return null;
      m.set(k, item);
    }
    return m;
  };
  const sm = index(sl);
  const am = index(a);
  const bm = index(b);
  const lm = index(Array.isArray(l) ? l : []) || new Map();
  if (!sm || !am || !bm) return undefined;
  const institutionOf = (/** @type {unknown} */ item) => {
    const r = rec(item);
    return typeof r.institution === 'string' ? r.institution : typeof r.name === 'string' && path[0] === 'defenseProfile' ? r.name : null;
  };
  /** @type {unknown[]} */
  const next = [];
  for (const item of sl) {
    const k = keyOf(item);
    if (bm.has(k)) {
      const bItem = bm.get(k);
      const aItem = am.get(k);
      if (am.has(k) && sameJson(aItem, bItem)) { next.push(item); continue; }
      const repriced = path[0] === 'availableServices' && am.has(k) ? priceAlone(item, aItem, bItem) : null;
      if (repriced) {
        const field = rec(aItem).price === rec(bItem).price ? 'why' : 'price'; // the reason alone may change
        out.push({ path: [...path, field], key: k, op: 'change', late: rec(item)[field] !== rec(lm.get(k))[field], institution: null });
        next.push(repriced);
        continue;
      }
      out.push({ path, key: k, op: 'change', late: !sameJson(item, lm.get(k)), institution: institutionOf(bItem) });
      next.push(copy(bItem));
    } else if (am.has(k)) {
      out.push({ path, key: k, op: 'remove', late: !sameJson(item, lm.get(k)), institution: institutionOf(item) });
    } else {
      next.push(item);
    }
  }
  // the second working's new items, each after the item before it in the second working
  let at = -1;
  for (const item of b) {
    const k = keyOf(item);
    const placed = next.findIndex((x) => keyOf(x) === k);
    if (placed >= 0) { at = placed; continue; }
    if (am.has(k) && sameJson(am.get(k), item)) continue;
    out.push({ path, key: k, op: am.has(k) ? 'change' : 'add', late: lm.has(k), institution: institutionOf(item) });
    next.splice(at + 1, 0, copy(item));
    at += 1;
  }
  return next;
}

/**
 * A stored service whose price alone the two workings differ on: its own row with the new price and its reason, so that whatever else it holds stays.
 * @param {unknown} stored @param {unknown} first @param {unknown} second @returns {Rec | null} null: they differ on more
 */
function priceAlone(stored, first, second) {
  const [{ price: _stored, why: _storedWhy, ...item }, { price: _first, why: _firstWhy, ...a }, { price, why, ...b }] = [rec(stored), rec(first), rec(second)];
  if (!sameJson(a, b)) return null;
  return price === undefined ? item : { ...item, price, ...(why === undefined ? {} : { why }) };
}

/** A record's two homes of conflicts, where it has them. @param {Rec} s @returns {Array<Rec[] | null>} */
const quarrelHomes = (s) => [s.conflicts, rec(s.powerStructure).conflicts].map((home) => (Array.isArray(home) ? home.map(rec) : null));
/** Each of the two homes laid anew by `lay`, where the record has it. @param {Rec} s @param {(home: Rec[], at: number) => Rec[]} lay @returns {Rec} */
function withQuarrelHomes(s, lay) {
  const [own, powers] = quarrelHomes(s);
  return { ...s, ...(own ? { conflicts: lay(own, 0) } : {}), ...(powers ? { powerStructure: { ...rec(s.powerStructure), conflicts: lay(powers, 1) } } : {}) };
}
/** Every conflict of a record, from both homes. @param {Rec} s @returns {Rec[]} */
const quarrelsOf = (s) => quarrelHomes(s).flatMap((home) => home ?? []);
/**
 * Whether a conflict OF ITS MAKER'S (chosen by hand, or with their words on it) goes with a power that leaves: for the reader's face, and where a crisis ends and takes its powers along.
 * With every other power that leaves it stays, that power by its name alone; one that is not the maker's ends at the step's end (peaceEnds.js).
 * @param {Rec} quarrel @param {Rec} before @param {Rec} after
 */
function goesWithItsPower(quarrel, before, after) {
  const [had, has] = [before, after].map((s) => { const rows = rec(s.powerStructure).factions; return new Map((Array.isArray(rows) ? rows.map(rec) : []).map((f) => [String(f.faction ?? ''), f])); });
  const [were, are] = [before, after].map((s) => { const types = rec(s.config).stressTypes; return Array.isArray(types) ? types : []; });
  const ended = were.some((type) => !are.includes(type));
  return Array.isArray(quarrel.parties) && quarrel.parties.map(String).some((name) => had.has(name) && !has.has(name) && (ended || had.get(name)?.hidden === true));
}

/**
 * A CONFLICT ITS MAKER CHANGED STAYS AS THEY MADE IT (R121): a stored one that no working over the stored roster writes (other powers, or
 * the same two over another thing) is no conflict of the simulator's to move, so its pair is set aside in every working, and the limit on
 * quarrels holds it.
 * @param {Rec} stored @param {Rec} first @param {Rec} second @param {Rec} lateRef @returns {Rec[]} the three workings
 */
function makersQuarrelsAside(stored, first, second, lateRef) {
  const drawn = new Set([first, lateRef].flatMap(quarrelsOf).map((c) => JSON.stringify([c.parties, issueAsNow(c.issue)])));
  const theirs = new Set(quarrelsOf(stored).filter((c) => !drawn.has(JSON.stringify([c.parties, issueAsNow(c.issue)])) && !goesWithItsPower(c, stored, second)).map(quarrelKey));
  return theirs.size ? [first, second, lateRef].map((w) => withQuarrelHomes(w, (home) => home.filter((c) => !theirs.has(quarrelKey(c))))) : [first, second, lateRef];
}

/**
 * A CONFLICT ITS MAKER WROTE WORDS ON STAYS: the words are kept on the saved row under the conflict's address, so a conflict that a working
 * moved from under them is laid back where it stood.
 * @param {Rec} row the saved row @param {Rec} before the record before the change @param {Rec} after the record after it
 * @returns {Rec} the record after it, the same object where nothing is laid back
 */
export function wordedQuarrelsStay({ dossier_edits: edits }, before, after) {
  const address = (/** @type {Rec} */ c) => `card:conflict:${CARD_KINDS.conflict.idOf(c)}`;
  const written = new Set((Array.isArray(edits) ? edits : []).map((entry) => String(rec(entry).part ?? '')));
  const gone = (/** @type {Rec} */ c, /** @type {Rec[]} */ now) => written.has(address(c)) && !now.some((x) => address(x) === address(c)) && !goesWithItsPower(c, before, after);
  if (!quarrelsOf(before).some((c) => gone(c, quarrelsOf(after)))) return after;
  return withQuarrelHomes(after, (home, which) => {
    const next = [...home];
    (quarrelHomes(before)[which] ?? []).forEach((c, i) => {
      if (!gone(c, home)) return;
      const at = next.findIndex((x) => quarrelKey(x) === quarrelKey(c));
      next.splice(at < 0 ? i : at, at < 0 ? 0 : 1, copy(c));
    });
    return next;
  });
}

/**
 * THE TAKE: the stored record's worked parts, with every unit the two workings differ on taken from the second.
 * @param {Rec} stored @param {Rec} first @param {Rec} second
 * @param {Rec} [lateRef] the working a unit's `late` mark is read against (default: the first working)
 * @param {readonly string[]} [partList] the parts taken (default: WORKED_PARTS)
 * @returns {{ parts: Rec, units: TakenUnit[] }} `parts`: the worked parts that changed, as they now stand
 */
export function takeUnits(stored, first, second, lateRef = first, partList = WORKED_PARTS) {
  [first, second, lateRef] = makersQuarrelsAside(stored, first, second, lateRef);
  /** @type {TakenUnit[]} */
  const units = [];
  /** @type {Rec} */
  const parts = {};
  for (const part of partList) {
    if (sameJson(first[part], second[part])) continue;
    const before = units.length;
    const next = takeValue(stored[part], first[part], second[part], lateRef[part], [part], units);
    if (units.length > before && !sameJson(next, stored[part])) parts[part] = part === 'powerStructure' ? withMakersWords(rec(stored[part]), rec(next)) : next;
  }
  return { parts, units };
}

/**
 * WHAT A MAKER WROTE ON A POWER'S OWN ROW STAYS (userEdits.js): the list of powers is taken whole from a working, which knows no such words, so
 * each edited field is laid back on the power of that name, with its mark.
 * @template {Rec} T @param {Rec} stored the powers' part as the record holds it @param {T} taken as a working gives it @returns {T}
 */
export function withMakersWords(stored, taken) {
  const rows = (/** @type {Rec} */ ps) => (Array.isArray(ps.factions) ? ps.factions.map(rec) : []);
  const written = new Map(rows(stored).filter((f) => Object.keys(rec(f._userEdits)).length).map((f) => [String(f.faction ?? ''), f]));
  if (!written.size || !rows(taken).some((f) => written.has(String(f.faction ?? '')) && !f._userEdits)) return taken;
  return { ...taken, factions: rows(taken).map((f) => {
    const own = f._userEdits ? undefined : written.get(String(f.faction ?? ''));
    if (!own) return f;
    const fields = new Set(['_userEdits', '_authored', ...Object.keys(rec(own._userEdits)).map((path) => path.split('.')[0])]);
    return { ...f, ...Object.fromEntries([...fields].filter((key) => own[key] !== undefined).map((key) => [key, copy(own[key])])) };
  }) };
}

/** The institutions the simulator placed after it worked the economy (H0): their names. @param {Rec} settlement */
export function lateInstitutions(settlement) {
  const roster = Array.isArray(settlement.institutions) ? settlement.institutions : [];
  return roster.map(rec).filter((i) => i.source === 'coherence_repair' || i.source === 'faction_boost').map((i) => String(i.name ?? ''));
}

/**
 * The paired working of one change of the roster.
 * @param {Rec} settlement the stored record (read)
 * @param {unknown[]} firstRoster the roster as held, the named institution last where it stands there
 * @param {unknown[]} secondRoster the roster after the change, the named institution last where it stands there
 * @param {unknown[]} [lateRoster] where the first roster is not the stored order (a removal moves the named
 *   institution last), the stored roster, over which a third working is made for the `late` mark alone
 */
export function pairedWorking(settlement, firstRoster, secondRoster, lateRoster, holds = !!lateRoster) {
  // a removal (it hands its late roster) and the way back from one hold the seat in every working; an add holds it only where the record's seat
  // is not the simulator's own (a maker chose it, or a removal kept it), else the powers of one ruler would stand beside another's government
  const seat = heldSeatOf(settlement);
  const unheld = holds ? null : weightSeam(workTown(settlement, firstRoster, { unweighed: true }));
  const holdSeat = seat && (!unheld || seatDiffers(unheld, settlement)) ? seat : null;
  const first = unheld && !holdSeat ? unheld : weightSeam(workTown(settlement, firstRoster, { unweighed: true, holdSeat }));
  const second = weightSeam(workTown(settlement, secondRoster, { unweighed: true, holdSeat }));
  const lateRef = lateRoster ? weightSeam(workTown(settlement, lateRoster, { unweighed: true, holdSeat })) : first;
  return takeUnits(settlement, first, second, lateRef);
}

/**
 * THE BOOK OF WORKINGS (EDIT SERVICE, 2026-12-23). One change works the town over up to five times, and three more for
 * each smaller institution an added one takes in (`houseAdd.js`), and the engine service keeps no
 * request at that for longer than a forging takes. So the workings of one synchronous call of the door may be laid in a book: a
 * request that must stop hands the book back, and the next one, handed the same change and that book, answers what is in it and goes on.
 * The door asks for its workings in the same order every time (it is pure), so a working's number in the order of the calls names it.
 * @typedef {{ answers: Rec[], mayWork: () => boolean, at: number, short: boolean }} Book
 */
/** @type {Book | null} */
let book = null;

/**
 * The town worked over (`workedAnew`): with no book, exactly that. With a book: a working it holds is answered from it, as a copy; one it
 * does not hold is made while `mayWork` says yes, kept with the parts its caller reads alone, put into the book as a copy, and answered
 * from; else the book is short, and from then on every call throws, whatever the door makes of the throw.
 * @param {Rec} settlement @param {unknown[]} roster
 * @param {Parameters<typeof workedAnew>[2] & { reads?: readonly string[] }} [opts] `reads`: the parts the caller reads beside WORKED_PARTS
 * @returns {Rec}
 */
export function workTown(settlement, roster, { reads = [], ...opts } = {}) {
  if (!book) return withoutUnity(workedAnew(settlement, roster, opts)); // a step works on figures without the unity of the powers (placesAnew.js)
  const held = book;
  if (!held.short && held.at < held.answers.length) return copy(held.answers[held.at++]);
  if (held.short || !held.mayWork()) {
    held.short = true;
    throw new Error('the book of workings is short');
  }
  const worked = withoutUnity(workedAnew(settlement, roster, opts));
  /** @type {Rec} */
  const kept = {};
  for (const part of new Set([...WORKED_PARTS, ...reads])) if (worked[part] !== undefined) kept[part] = worked[part];
  // whether a crisis ended is read off a working (`goesWithItsPower`), and what a changed place settles of its settings (placeChange.js)
  kept.config = Object.fromEntries(['stressTypes', ...SETTLED_KEYS].map((key) => [key, rec(worked.config)[key]]).filter(([, value]) => value !== undefined));
  held.answers.push(copy(kept));
  held.at += 1;
  return kept;
}

/**
 * Lay a book of workings round one synchronous call of the door, and always take it away again.
 * @template T
 * @param {ReadonlyArray<Rec>} answers the workings already made, in the order of the calls (read, never changed)
 * @param {() => boolean} mayWork whether one more may be made now, asked before each that the book does not hold
 * @param {() => T} run the call
 * @returns {{ answer: T, short: boolean, workings: Rec[] }} `short`: the answer is none, for a working was missing; `workings`: the book
 */
export function withWorkings(answers, mayWork, run) {
  const was = book;
  /** @type {Book} */
  const mine = { answers: [...answers], mayWork, at: 0, short: false };
  book = mine;
  try {
    return { answer: run(), short: mine.short, workings: mine.answers };
  } catch (fault) { // a working missing at the step's end, which no kind's refusal takes up (placesAnew.js)
    if (!mine.short) throw fault;
    return { answer: /** @type {any} */ (null), short: true, workings: mine.answers };
  } finally { book = was; }
}

// CHANGE PLACE (2026-12-24): a trouble's hooks on the finished record, and what the forge draws for the land alone
export { dealTroubleHooks } from '../../generators/generateSettlementPipeline.js';
/** Every list of the land in the worked settings. */
export const LAND_LISTS = Object.freeze(['nearbyResources', 'nearbyResourcesNative', 'nearbyResourcesDepleted', 'nearbyResourcesNativeDepleted',
  'nearbyResourcesCustom', 'nearbyResourceDefinitions', 'nearbyResourceDefinitionsDepleted']);
const DRAWN = Symbol('the resources are drawn');
/**
 * What the forge draws for these settings on this settlement's seed: its own first steps, up to the one that settles the resources.
 * @param {Record<string, any>} settlement @param {Record<string, any>} settings @returns {Record<string, any>} the lists of the land
 */
export function landDrawn(settlement, settings) {
  /** @type {Record<string, any>} */
  let lists = {};
  try {
    generateSettlementPipeline(structuredClone(settings), undefined, /** @type {any} */ ({
      seed: String(settlement._seed ?? settlement.id), customContent: {},
      onStep: (/** @type {string} */ name, /** @type {Record<string, any>} */ ctx) => {
        if (name !== 'resolveResources') return;
        lists = structuredClone(Object.fromEntries(LAND_LISTS.map((key) => [key, ctx[key] ?? []])));
        throw DRAWN;
      },
    }));
  } catch (stop) {
    if (stop !== DRAWN) throw stop;
  }
  return lists;
}
import { withoutUnity } from '../../generators/people/unity.js';
import { heldListsAtSeam } from '../../generators/economy/goodsAtSeam.js';
