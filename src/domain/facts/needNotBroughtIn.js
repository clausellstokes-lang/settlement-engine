/**
 * domain/facts/needNotBroughtIn.js — WHAT THE PAGE'S OWN NEED LIST SAYS (FAULTS-NEED item 1, THE ATOM; the sixth chair's
 * BRIEF-FAULTS ruling FR2 of 2026-11-18: "one fact the eager core cannot read today: what the page's own need list says
 * ('Needed, and not brought in: …')". NEW VOCABULARY, on the owner's veto list).
 *
 *   needListOf(record)            the need list, label by label, as the Economics tab, the journal and the PDF print it after
 *                                 "Needed, and not brought in:" (`tradeListDisplay.js :: importsAsPrinted(record).needed`): the
 *                                 raw items, in the record's order. [] where the record holds no resource analysis.
 *   needNotBroughtInOf(record)    `need not brought in: <key>`, a presence keyed by material family (`NEED_KEYS`): for each
 *                                 key, whether a need of the list is of that family. undefined where the record holds no
 *                                 resource analysis.
 *   goodNeededNotBroughtIn(record, good)  whether a good (a trade dependency's resource, "Iron ore", "Raw wool") is one the
 *                                 list says the town needs and does not get: a need of the list it names or meets by family.
 *
 * "Secure a steady supply of livestock for the dairy …" beside "Needed, and not brought in: livestock." (11e.wantBuy); "Regional
 * merchants. Luxury goods available." beside "Needed, and not brought in: luxury goods." (FR3); "{settlement} covers what it
 * must … Every essential is accounted for" beside "Needed, and not brought in: salt." (12d, r2r-hamlet-21). Each line presumes a
 * supply the page itself says the town does not get.
 *
 * WHY A SECOND HOME, AND HOW IT STAYS ONE FACT (the precedents `catchStopped.js`, `criticalImportBroughtIn.js`): the page's
 * reading is `importsAsPrinted`, which reads `factsOf` (the luxury class's band) and modules pinned lazy (EG1: the trade
 * declarations, the input fact `houseInputAtHand.js`, the crisis table); `factsOf` reads this leaf and the generators reach it
 * through the eager core, so none of those can be imported here. This leaf states the page's verdict in the record's own words
 * (each of the page's filters below, by name) and the guard `tests/generators/faultsNeed.test.js` holds it EQUAL to the page's
 * list, label by label, on every town it births and on a constructed record for each branch of the page's reader, so the two
 * cannot drift: a change to either reds it. The trade declarations' two tables are imported from their home (it imports
 * nothing: the chair's FR13 (a)); the copied rows below are held equal to their homes by the guard. The family words and the
 * matcher are `criticalImportBroughtIn.js`'s (no third copy).
 *
 * Layer 4 (over the resource analysis and the economy, stored at layer 3, and the roster and the services beside them). Pure:
 * no randomness, no clock, no write.
 * @enforced-by tests/generators/faultsNeed.test.js
 */
import { groundsStandingOf, landOf } from './groundsStanding.js'; // and no other leaf for the land: that one rides with factsOf.js, and the built site would not start
import { accountMarksOf, goodsMarked } from './accountMarks.js';
import { FAMILY_WORDS, LUXURY_NEED, familiesOf, meets, wordsOf } from './criticalImportBroughtIn.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { idOfHouse, impliedGroundsOf, ventureOnPage } from './supplyStory.js'; // NEED-ATOM: two more of its names (no new module)
import { chainPrintName } from '../display/chainPrintName.js';
import { CAMELS_WANTED, LUXURY_CLASS, NOT_A_GOOD } from '../../data/tradeListDeclarations.js'; // their home (imports nothing; FR13 (a))
import { RESOURCE_DISPLAY_LABELS } from '../display/resourceDisplayName.js'; // RULING-R (R8 luxury): the Resources tab's own labels
import { filterDeclared, lineText } from './drawDeclared.js'; // the kernel's door the luxury pool is read through (FR15)

/**
 * THE STATUSES OF A WORKING CHAIN, a COPY of `facts/chainWorking.js :: WORKING_CHAIN_STATUSES` (that module is rostered lazy in
 * `goods.schema.js`'s goods roster: an import from this eager leaf would make it eager), held equal to it by the guard.
 * @type {ReadonlyArray<string>}
 */
export const WORKING_CHAIN_STATUSES_COPY = Object.freeze(['running', 'operational', 'entrepot', 'vulnerable', 'magically_sustained']);

/** @typedef {{ resourceAnalysis?: unknown, economicState?: unknown, institutions?: unknown, availableServices?: unknown, tier?: unknown, config?: unknown }} NeedRecord */

/** @param {unknown} v @returns {unknown[]} */
const arr = (v) => (Array.isArray(v) ? v : []);
/** @param {unknown} v @returns {string[]} */
const strings = (v) => arr(v).filter((x) => typeof x === 'string').map(String);
/** @param {unknown} v @returns {string} */
const fold = (v) => String(v ?? '').trim().toLowerCase();
/**
 * The page's trade marks, a COPY of `tradeListDisplay.js :: MARKS`'s patterns (that module is not importable here: see the
 * header), held equal to it by the guard.
 * @type {ReadonlyArray<RegExp>}
 */
export const MARK_RES = Object.freeze([/\s*\(transit\)\s*$/i, /\s*\(naval route only\)\s*$/i, /\s*\(taxed by occupation\)\s*$/i]);
/** A label with the page's trade marks struck (`tradeListDisplay.js :: tradeMarkOf(raw).label`). @param {string} raw */
const labelOf = (raw) => { let l = raw; for (let c = true; c;) { c = false; for (const re of MARK_RES) if (re.test(l)) { l = l.replace(re, ''); c = true; } } return l; };

const NOT_A_GOOD_SET = new Set(NOT_A_GOOD.map(fold));
/** The luxury class's row for a label, or undefined (a lookup: the row keeps its declaration). @param {string} label folded */
const luxuryRowOf = (label) => LUXURY_CLASS.find((row) => fold(row.text) === label);

/**
 * `displayTradeList(list, record, { side: 'imports', exports })`, in the record's words: a category error leaves, an export
 * wins, and every item goes through the kernel's door (`drawDeclared.js :: filterDeclared`) as the page sends it: a luxury
 * with its row's own declaration, every other item a bare line, read against the facts that declaration reads (the
 * record's tier, in the door's facts shape; FR15: the pool is drawn through its door, never unwrapped).
 * @param {string[]} list @param {NeedRecord} record @param {unknown} exports
 */
function keptOnImports(list, record, exports) {
  const exported = new Set(strings(exports).map((x) => fold(labelOf(x))));
  const kept = list.filter((raw) => raw.trim()).filter((raw) => {
    const label = fold(labelOf(raw));
    return !NOT_A_GOOD_SET.has(label) && !exported.has(label);
  });
  const declared = kept.map((raw) => { const label = fold(labelOf(raw)); if (label === CAMELS_WANTED.text) return { ...CAMELS_WANTED, text: raw }; const row = luxuryRowOf(label); return row ? { text: raw, needs: row.needs } : raw; });
  const tier = typeof record.tier === 'string' ? record.tier : undefined;
  return filterDeclared(declared, { facts: () => ({ tier, terrain: landOf(/** @type {{ config?: Record<string, unknown> | null }} */ (record).config) }), poolId: 'trade-list:imports', surface: 'economics', drawKind: 'A' })
    .map((line) => String(lineText(line)));
}

/**
 * THE GOODS MADE HERE (`tradeListDisplay.js :: madeHere`): the exports, and what each working chain names (its printed
 * resource, its outputs, its printed name). The page's third source, "Produced locally" as printed, meets no need of the
 * populations the guard reads (it is held there, need by need).
 * @param {NeedRecord} record @param {Record<string, unknown>} eco
 */
function madeHere(record, eco) {
  const chains = /** @type {Array<{ status?: unknown, outputs?: unknown, supply?: { state?: unknown } }>} */ (arr(eco.activeChains).filter((c) => c && typeof c === 'object'));
  return [
    ...strings(eco.primaryExports),
    ...chains.filter((c) => WORKING_CHAIN_STATUSES_COPY.includes(String(c.status)) || (c.status === 'impaired' && c.supply?.state === 'short')).flatMap((c) => {
      const p = chainPrintName(/** @type {Parameters<typeof chainPrintName>[0]} */ (c), /** @type {Parameters<typeof chainPrintName>[1]} */ (record));
      return [p.resource, ...arr(c.outputs), p.label];
    }),
  ].filter((x) => typeof x === 'string' && x.trim() !== '').map(String);
}

/** THE GOODS THE GAP ROWS SAY ARE BOUGHT IN (`tradeListDisplay.js :: importedByGapRow`). @param {unknown[]} gaps */
const importedByGapRow = (gaps) => /** @type {Array<{ kind?: unknown, chain?: unknown, institution?: unknown }>} */ (gaps)
  .filter((g) => g && g.kind === 'imported' && typeof g.chain === 'string' && g.chain.trim() && typeof g.institution === 'string' && g.institution)
  .map((g) => String(g.chain));

/** The service rows that deal in a good (`tradeListDisplay.js :: NEED_DEALT_ROWS`, a copy held equal by the guard). */
export const NEED_DEALT_ROWS_COPY = Object.freeze(/** @type {ReadonlyArray<readonly [string, RegExp]>} */ ([
  ['livestock', /^livestock (?:auctions?|management)$/i],
  ['preserved provisions', /^(?:preserved|salt(?:ed)?|smoked|dried|cured) (?:fish|meats?|foods?)$/i],
]));

/**
 * THE HOUSES WHOSE STOCK IS A GOOD A ROW DEALS IN, a COPY of the rows of `crisisDependence.js :: HOUSE_NEED_INPUT` whose good
 * a row of `NEED_DEALT_ROWS_COPY` deals in (catalogue id -> the good): the butchers' stock is livestock. Each is a house whose
 * dependence holds INPUT (`rowShortOf`'s gate). That table is pinned lazy with its module (EG1); the guard holds this copy
 * equal to its rows, the gate and `HOUSE_TRADE_INPUT` (none of whose goods a row deals in) included.
 * @type {Readonly<Record<string, string>>}
 */
export const HOUSE_STOCK_COPY = Object.freeze({ butchers_3_8: 'livestock' });

/**
 * HOW THE ONE READER OF AN INPUT FINDS A STOCK GOOD HAD (`houseInputAtHand.js :: inputAtHandCore` for the good's chain, which
 * is pinned lazy): a COPY, good by good, of what answers it: `grounds` the ground keys whose key or catalogued goods name it
 * (`RESOURCE_DATA`, a native ground not used up, or a ground a house implies there), `made` the words of the town's own
 * production that name the raw good, `bought` the import words that bring it to a house whose stock it is (its chain's
 * names, the trade's stock word "game", the catalogue's one good "animal products"), `food` the food record's sources. The
 * guard holds each to the reader itself, ground by ground and word by word.
 * @type {Readonly<Record<string, Readonly<{ grounds: ReadonlyArray<string>, made: ReadonlyArray<string>, bought: ReadonlyArray<string>, food: ReadonlyArray<string> }>>>}
 */
export const GOOD_HAD_COPY = Object.freeze({
  livestock: Object.freeze({
    grounds: Object.freeze(['fertile_floodplain', 'grazing_land', 'camel_herds', 'alpine_pasture']),
    made: Object.freeze(['livestock']),
    bought: Object.freeze(['livestock', 'game', 'animal products']),
    food: Object.freeze(['livestock']),
  }),
});

/** The words of a worked good, as the one reader of an input reads an import (`houseInputAtHand.js :: WORKED_GOOD`, a copy held by the guard). */
const WORKED_INPUT = /\b(?:tools?|arms|armou?r|weapons?|fittings?|components?|torcs?|jewel(?:le)?ry|candles?|supplies|equipment|vessels?|rigging|cordage|work|carved|carvings?)\b/i;
/** `houseInputAtHand.js`'s matcher of a whole name: one spacing, singular words, one names the other. @param {string} x */
const normed = (x) => ` ${x.toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[_/\-,.]+/g, ' ').replace(/\s+/g, ' ').trim()} `.replace(/([a-z]{3,}[^su\s])s(?= )/g, '$1');
/** @param {string} a @param {string} b */
const wholeTokens = (a, b) => { const x = normed(a), y = normed(b); return x.trim() !== '' && y.trim() !== '' && (x.includes(y) || y.includes(x)); };
/** A row a user authored (custom content). @param {{ custom?: unknown, source?: unknown, isCustom?: unknown } | null | undefined} row */
const isCustom = (row) => row?.custom === true || row?.source === 'custom' || row?.isCustom === true;

/**
 * Whether a stock good is had (`inputAtHandCore` is not 'missing' for a house of `HOUSE_STOCK_COPY`), in the record's words:
 * a native ground not used up, or a ground a house implies there, gives it; the town's production names it; an import that
 * is no worked good brings it; the food record names it a source.
 * @param {NeedRecord} record @param {Record<string, unknown>} eco @param {string} good
 */
function stockHad(record, eco, good) {
  const had = GOOD_HAD_COPY[good];
  if (!had) return true;
  const c = /** @type {Record<string, unknown>} */ (record.config && typeof record.config === 'object' ? record.config : {});
  const low = (/** @type {unknown} */ v) => String(v).trim().toLowerCase();
  // `customContentSemanticAuthority.js :: nativeSemanticResourceKeys` and `resourceSemantics.js :: availableNativeResourceKeys`
  const nativeOf = (/** @type {unknown} */ values) => {
    if (Array.isArray(c.nearbyResourcesNative)) { const keys = new Set(c.nearbyResourcesNative.map(low)); return strings(values).filter((v) => keys.has(low(v))); }
    const custom = new Set(arr(c.nearbyResourcesCustom).map(low)); return strings(values).filter((v) => !custom.has(low(v)));
  };
  const spent = new Set(nativeOf(Array.isArray(c.nearbyResourcesNativeDepleted) ? c.nearbyResourcesNativeDepleted : c.nearbyResourcesDepleted));
  // (a legacy save's `nearbyResourcesState`, which no generator writes, is not read: the observed-shape law)
  const live = nativeOf(groundsStandingOf(c)).filter((k) => !spent.has(k));
  const implied = [...impliedGroundsOf(/** @type {Parameters<typeof impliedGroundsOf>[0]} */ (record)).states].filter(([, st]) => st === 'there').map(([g]) => g);
  if ([...live, ...implied].some((g) => had.grounds.includes(g))) return true;
  if (strings(eco.localProduction).some((e) => had.made.some((n) => wholeTokens(e, n)))) return true;
  if (strings(eco.primaryImports).some((imp) => !WORKED_INPUT.test(imp.replace(/\([^)]*\)/g, ' ')) && had.bought.some((n) => wholeTokens(imp, n)))) return true;
  const food = /** @type {{ foodSecurity?: { foodRecord?: { foodSources?: unknown } | null } | null }} */ (eco).foodSecurity?.foodRecord?.foodSources;
  return strings(food).some((x) => had.food.includes(x));
}

/**
 * THE GOODS A LIVE HOUSE ON THE PAGE DEALS IN (`tradeListDisplay.js :: dealtInHere`): a live house's printed service row that
 * deals in the good, save the failed venture's own material and a good a live house of the town is marked short of
 * (FAULTS-NEED item 0). The page reads the mark (`crisisStoppedRow.js :: rowShortOf`'s gate over `houseInputAtHand.js ::
 * housesShortOf`); here, in the record's words: the gap row of a live house that is not bought in and names the good
 * (`housesShortOf` (i)), and (NEED-ATOM, CLOSE-8's cure 3b: r2r-town-54's Butchers, a house that stands, marked short of
 * livestock with no gap row) a standing house whose stock is the good (`HOUSE_STOCK_COPY`) with no gap row of its own, where
 * the record's own need list names the good and the good is not had (`housesShortOf` (iii), `housesWantingTradeInput`).
 * @param {NeedRecord} record @param {unknown[]} gaps @param {string[]} critical @param {Record<string, unknown>} eco
 */
function dealtInHere(record, gaps, critical, eco) {
  const av = record.availableServices;
  const rows = Array.isArray(av) ? av : av && typeof av === 'object' ? Object.values(av).flat() : [];
  if (!rows.length) return [];
  const live = new Set(liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (record)).map((i) => String(i?.name ?? '')).filter(Boolean));
  const venture = ventureOnPage(/** @type {Parameters<typeof ventureOnPage>[0]} */ (record));
  const ventureFamily = fold(venture?.family);
  const told = goodsMarked(record, ['stopped', 'short'], venture?.name); // where an account of goods is kept, its marks are the houses that are short, and a failed venture's own row
  const short = /** @type {Array<{ kind?: unknown, chain?: unknown, institution?: unknown }>} */ (gaps)
    .filter((g) => g && g.kind !== 'imported' && typeof g.chain === 'string' && live.has(String(g.institution ?? '')) && (!told || g.institution === venture?.name))
    .map((g) => String(g.chain).replace(/_/g, ' '));
  if (told) short.push(...told);
  const gapped = new Set(gaps.map((g) => String(/** @type {{ institution?: unknown } | null} */ (g)?.institution ?? '')).filter(Boolean));
  for (const inst of liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (record))) {
    const name = typeof inst?.name === 'string' ? inst.name : '';
    if (told || !name || isCustom(inst) || gapped.has(name)) continue;
    const id = idOfHouse(inst);
    const good = Object.prototype.hasOwnProperty.call(HOUSE_STOCK_COPY, id) ? HOUSE_STOCK_COPY[id] : '';
    if (good && critical.some((c) => wholeTokens(c, good)) && !stockHad(record, eco, good)) short.push(good);
  }
  /** @type {string[]} */
  const out = [];
  for (const [good, re] of NEED_DEALT_ROWS_COPY) {
    if (ventureFamily === good) continue;
    if (short.some((noun) => meets(good, noun) || fold(noun) === good)) continue;
    if (rows.some((r) => r && typeof r === 'object' && re.test(String(/** @type {{ name?: unknown }} */ (r).name ?? '').trim())
      && live.has(String(/** @type {{ institution?: unknown }} */ (r).institution ?? '')))) out.push(good);
  }
  return out;
}

/**
 * RULING-R (the eleventh chair, 2026-11-27), R8 luxury: THE FAILED FOOD, a COPY of `commoditiesShown.js`'s reading (its
 * `FAILED_GOODS`, and `facts/tradeAtWork.js :: FOOD_SOURCE_GROUND` as `chainStateShown.js :: failedGroundsOf` reads it; those
 * modules reach the lazy `chainWorking.js`, so they are not imported here): under a famine in force, the grounds and the
 * goods of the failed source. Held equal to its homes by the guard.
 * @type {Readonly<Record<string, Readonly<{ grounds: ReadonlyArray<string>, goods: ReadonlyArray<string> }>>>}
 */
export const FAILED_FOOD_COPY = Object.freeze({
  grain: Object.freeze({ grounds: Object.freeze(['grain_fields', 'fertile_floodplain']), goods: Object.freeze(['grain', 'flour']) }),
  livestock: Object.freeze({ grounds: Object.freeze(['grazing_land', 'alpine_pasture']), goods: Object.freeze(['livestock', 'dairy']) }),
  fish: Object.freeze({ grounds: Object.freeze(['fishing_grounds', 'river_fish']), goods: Object.freeze(['fish', 'seafood', 'catch']) }),
  mill: Object.freeze({ grounds: Object.freeze(['river_mills']), goods: Object.freeze(['flour']) }),
  game: Object.freeze({ grounds: Object.freeze(['hunting_grounds']), goods: Object.freeze(['game meat']) }),
});

/**
 * FIX-123 (the eleventh chair's ruling 123-J-1, STOP 1): THE FAMINE IN FORCE, in the record's own words. Its home is
 * `facts/crisisKind.js :: crisisOf(record).has('famine')`, as `chainStateShown.js :: failedGroundsOf` reads it; that module is
 * pinned lazy (coherence-lazy, `vite.config.js`), so an import from this eager leaf closed the chunk cycle engine-core ->
 * coherence-lazy -> engine-core and the shell did not boot. `has('famine')` is the kind alone (no family is named famine, and
 * the active conditions are reported, never folded): the stress container as `canonicalAccessors.js :: canonStressors` reads
 * it (`stressors`, then `stress`, then `stresses`, the first array wins, a bare object is one entry), an entry whose type is the
 * kind `famine` or its pulse type (`stressorPicker.js :: GEN_TO_PULSE_TYPE.famine`, the same word). The guard holds this reader
 * EQUAL to `crisisOf`'s answer on every town it births and on a constructed record for each crisis kind and for none.
 * @param {unknown} record @returns {boolean}
 */
export const famineInForceOf = (record) => inForce(record, 'famine');
/** Whether a siege holds the settlement. @param {unknown} record @returns {boolean} */
export const siegeInForceOf = (record) => inForce(record, 'under_siege');
/** A kind of crisis in force, by the stress container alone. @param {unknown} record @param {'famine' | 'under_siege'} kind @returns {boolean} */
function inForce(record, kind) {
  const s = /** @type {{ stressors?: unknown, stress?: unknown, stresses?: unknown }} */ (record || {});
  const container = Array.isArray(s.stressors) ? s.stressors : Array.isArray(s.stress) ? s.stress : Array.isArray(s.stresses) ? s.stresses
    : s.stressors && typeof s.stressors === 'object' ? [s.stressors] : s.stress && typeof s.stress === 'object' ? [s.stress] : [];
  return arr(container).some((e) => !!e && typeof e === 'object' && /** @type {{ type?: unknown }} */ (e).type === kind);
}

/**
 * THE PLACE'S OWN COMMODITIES (`tradeListDisplay.js :: ownCommodities`): the Resources tab's list (`commoditiesShown`), each
 * label the tab's own, the failed food left out (`FAILED_FOOD_COPY`).
 * @param {NeedRecord} record @param {Record<string, unknown>} eco @returns {string[]}
 */
function ownCommodities(record, eco) {
  const res = /** @type {{ availableResources?: unknown } | null | undefined} */ (record.resourceAnalysis);
  const source = /** @type {{ foodSecurity?: { foodRecord?: { failedSource?: unknown } | null } | null }} */ (eco).foodSecurity?.foodRecord?.failedSource;
  const failed = famineInForceOf(record) && typeof source === 'string' && Object.hasOwn(FAILED_FOOD_COPY, source) ? FAILED_FOOD_COPY[source] : null;
  return strings(res?.availableResources).filter((k) => k && !(failed && (failed.grounds.includes(k) || failed.goods.includes(k.toLowerCase().replace(/_/g, ' ')))))
    .map((k) => (Object.hasOwn(RESOURCE_DISPLAY_LABELS, k) ? RESOURCE_DISPLAY_LABELS[/** @type {keyof typeof RESOURCE_DISPLAY_LABELS} */ (k)] : k.replace(/_/g, ' ')));
}

/**
 * THE NEED LIST, label by label (`importsAsPrinted(record).needed`).
 * @param {unknown} record the settlement record
 * @param {ReturnType<typeof landNeedsRead>} [read] the land's part, where the caller has worked it out already
 * @returns {string[]} the raw items, in the record's order
 */
export function needListOf(record, read) {
  const { land, arriving } = read ?? landNeedsRead(record);
  return withHouseWants(houseWantsOf(record, arriving), land);
}

/** The land's own part of the list: what a place like this lacks, whoever works here. The people's goals are drawn on it (`generators/people/goals.js`), and
 * what is brought in beside it. @param {unknown} record @returns {{ land: string[], arriving: string[] }} */
export function landNeedsRead(record) {
  if (!record || typeof record !== 'object') return { land: [], arriving: [] };
  const r = /** @type {NeedRecord} */ (record);
  const res = /** @type {{ imports?: unknown, gaps?: unknown } | null | undefined} */ (r.resourceAnalysis);
  const imports = /** @type {{ critical?: unknown } | unknown[] | null | undefined} */ (res?.imports);
  const critical = !res || Array.isArray(imports) ? [] : strings(/** @type {{ critical?: unknown }} */ (imports)?.critical);
  const eco = /** @type {Record<string, unknown>} */ (r.economicState && typeof r.economicState === 'object' ? r.economicState : {});
  const primary = strings(eco.primaryImports);
  const fromTrade = new Set(primary);
  const terrain = critical.filter((tc) => !primary.some((imp) => imp.toLowerCase().includes(tc.toLowerCase())));
  const arriving = keptOnImports(primary, r, eco.primaryExports);
  const made = madeHere(r, eco);
  const gaps = arr(res?.gaps);
  const gapGoods = goodsMarked(r, ['bought']) ?? importedByGapRow(gaps);
  const dealt = dealtInHere(r, gaps, critical, eco);
  const own = ownCommodities(r, eco);
  const land = keptOnImports(terrain, r, eco.primaryExports).filter((x) => !fromTrade.has(x)
    && !arriving.some((imp) => meets(x, imp)) && !made.some((m) => meets(x, m))
    && !gapGoods.some((g) => meets(x, g)) && !dealt.some((g) => meets(x, g)) && !own.some((c) => meets(x, c)));
  return { land, arriving };
}

/**
 * WHAT THE INSTITUTIONS THAT STAND ARE SHORT OF, AND NOTHING BRINGS IN (ROUND 2, wealth): the goods their marks name (`accountMarks.js`, short or
 * stopped), those that most of them lack first. A good that an import brings, however little of it, is not among them, nor one that is sold here or that
 * a chain at work makes; where a siege stops the trade, nothing arrives. Both readers of the need list (this leaf and `tradeListDisplay.js`) ask it here.
 * @param {unknown} record @param {ReadonlyArray<string>} arriving the record's imports as both readers keep them @returns {string[]}
 */
export function houseWantsOf(record, arriving) {
  if (!record || typeof record !== 'object') return [];
  const r = /** @type {NeedRecord} */ (record);
  /** @type {Map<string, number>} */ const by = new Map();
  for (const { state, nouns } of accountMarksOf(record) ?? []) if (state !== 'bought') for (const noun of nouns) by.set(noun, (by.get(noun) ?? 0) + 1);
  if (!by.size) return [];
  const eco = /** @type {Record<string, unknown>} */ (r.economicState && typeof r.economicState === 'object' ? r.economicState : {});
  const chains = /** @type {Array<{ status?: unknown, outputs?: unknown, entrepot?: unknown }>} */ (arr(eco.activeChains).filter((c) => c && typeof c === 'object'));
  const had = [...(inForce(record, 'under_siege') ? [] : arriving), ...strings(eco.primaryExports).filter((x) => !/\(transit\)/i.test(x)),
    ...chains.filter((c) => WORKING_CHAIN_STATUSES_COPY.includes(String(c.status)) && !c.entrepot).flatMap((c) => strings(c.outputs))];
  // the staple stands on the page's imports where a twentieth of the food comes from outside, whatever the record's list says (`tradeListDisplay.js`)
  const food = /** @type {{ importCoverage?: unknown, dailyNeed?: unknown } | undefined} */ (eco.foodSecurity);
  if (!inForce(record, 'under_siege') && ![...arriving, ...takenOffImports(record)].some((x) => /\b(?:grain|flour|rice|maize)\b/i.test(x)) && 20 * Number(food?.importCoverage) >= Number(food?.dailyNeed) && Number(food?.dailyNeed) > 0) had.push('grain');
  const names = (/** @type {string} */ label, /** @type {string} */ noun) => { const words = wordsOf(label); return wordsOf(noun).every((w) => words.includes(w)) && (!words.includes('ore') || wordsOf(noun).includes('ore')); };
  return [...by].sort((a, b) => b[1] - a[1]).map(([noun]) => noun).filter((noun) => !had.some((label) => names(label, noun)));
}

/** The lines the maker took off the imports (`passingHere.js :: struckFrom`, whose tables stay off the first page). @param {unknown} record @returns {string[]} */
function takenOffImports(record) {
  const own = /** @type {{ config?: { customTradeGoods?: Record<string, unknown> | null } | null }} */ (record).config?.customTradeGoods ?? {};
  const [sold, bought] = [strings(own.removedExports).map(fold), strings(own.removedImports).map(fold)];
  return strings(own.removed).filter((x) => bought.includes(fold(x)) || !sold.includes(fold(x)));
}

/** The wants of the institutions first, then the land's, each good once. @param {ReadonlyArray<string>} wants @param {ReadonlyArray<string>} land @returns {string[]} */
export const withHouseWants = (wants, land) => [...wants, ...land.filter((x) => !wants.some((w) => fold(w) === fold(x).replace(/_/g, ' ') || (meets(x, w) && !LUXURY_NEED.some((l) => wordsOf(x).includes(l)))))];

/**
 * THE KEYS of `need not brought in` (the families the lines of this round declare; FR2): the luxuries and the quarter's goods
 * (FR3: a luxury of the page's own class or of the family words; the silk, the spice, the precious things the quarter's line
 * names), the three essentials of 12d (salt, fuel, livestock), and `any` (the chair's amendment to item 4, 2026-11-18 06:55
 * UTC: a good the page lists under "Needed, and not brought in" is not accounted for, so DS-ECO-8 POOR v1 refuses any need).
 */
export const NEED_KEYS = Object.freeze(['luxury', 'spice', 'silk', 'precious', 'salt', 'fuel', 'livestock', 'any']);

/** @param {string} key @param {string} need */
function needOfKey(key, need) {
  if (key === 'any') return true;
  if (key === 'silk') return wordsOf(need).includes('silk');
  if (key === 'luxury') return !!luxuryRowOf(fold(labelOf(need))) || familiesOf(wordsOf(need)).has('luxury');
  return Object.prototype.hasOwnProperty.call(FAMILY_WORDS, key) && familiesOf(wordsOf(need)).has(key);
}

/**
 * THE ONE READER of `need not brought in: <key>`: each key of `NEED_KEYS`, whether a need of the list is of that family.
 * @param {unknown} record the settlement record
 * @returns {Readonly<Record<string, boolean>> | undefined} undefined where the record holds no resource analysis
 */
export function needNotBroughtInOf(record) {
  const res = /** @type {{ resourceAnalysis?: unknown } | null | undefined} */ (record)?.resourceAnalysis;
  if (!res || typeof res !== 'object') return undefined;
  const list = needListOf(record);
  return Object.freeze(Object.fromEntries(NEED_KEYS.map((key) => [key, list.some((need) => needOfKey(key, need))])));
}

/**
 * Whether a good is one the need list says the town needs and does not get (11e.wantBuy): a need of the list that the good's
 * label names, or whose family a word of the good's label is of (`meets(need, good)`, the page's matcher read as the page
 * reads an import against a need: "Stone + iron + grain" beside the need "stone"; "Precious metals" beside "gold/silver
 * ore"). A wide word of the good ("Metal ore") asks nothing of a need: the smith's metal is had where iron comes in, though
 * copper does not.
 * @param {unknown} record @param {unknown} good
 * @param {string[]} [list] the record's need list where the caller holds it, else it is worked out here
 * @returns {boolean}
 */
export function goodNeededNotBroughtIn(record, good, list) {
  return goodsNeededNotBroughtIn(record, good, list).length > 0;
}

/** A good worked further than the raw one: who lives on grain does not want flour, nor the tanner leather (ROUND 2, wealth). */
const WORKED_FURTHER = Object.freeze(['flour', 'leather', 'cloth', 'linen']);

/**
 * THE GOODS OF A DEPENDENCY THAT ARE BROUGHT IN (ROUND 2, trade 16). A house's dependency is stored as one label for several goods ("Stone + iron + grain");
 * a want that speaks of their supplier names only those the imports bring, each asked as a need is (`meets`). A label of one good answers with that good,
 * but where the place raises or makes it itself and none is brought in. [] where none is left.
 * @param {unknown} record @param {unknown} label the dependency's own @returns {string[]}
 */
export function goodsOfNeedBroughtIn(record, label) {
  const goods = String(label ?? '').replace(/\s*\([^)]*\)\s*/g, ' ').split(/\s*[+/]\s*/).map((good) => good.trim()).filter(Boolean);
  const eco = /** @type {{ economicState?: { primaryImports?: unknown, localProduction?: unknown } | null } | null | undefined} */ (record)?.economicState;
  const lines = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').map((x) => x.replace(/_/g, ' ')) : []);
  // a line that lists several goods brings each of them: "Game and hides", "Wool, dairy, and livestock (local alpine pasture depleted)"
  const each = (/** @type {string} */ line) => line.replace(/\([^)]*\)/g, '').split(/,|\band\b/).map((part) => fold(part.trim())).filter(Boolean);
  const same = (/** @type {string} */ part, /** @type {string} */ good) => part === good || part === `${good.replace(/s$/, '')}stones`;
  const named = (/** @type {string} */ good, /** @type {string[]} */ list) => list.some((line) => fold(line) === fold(good) || meets(good, line) || each(line).some((part) => same(part, fold(good))));
  const imports = lines(eco?.primaryImports);
  const brought = goods.filter((good) => named(good, imports));
  return brought.length > 0 || goods.length !== 1 || named(goods[0], lines(eco?.localProduction)) ? brought : goods;
}

/**
 * LAST-VARIETY (the chair's ruling LR6 (5), 2026-11-18): THE GOODS themselves, the needs of the list a good names or meets,
 * in the list's order and words, so a line that says what a house lacks names what the page prints under "Needed, and not
 * brought in", never the dependency's whole compound ("stone + iron + grain" where only the iron is wanting). [] where none.
 * @param {unknown} record @param {unknown} good
 * @param {string[]} [list] the record's need list where the caller holds it, else it is worked out here
 * @returns {string[]}
 */
export function goodsNeededNotBroughtIn(record, good, list) {
  const g = typeof good === 'string' ? good.trim() : '';
  if (!g) return [];
  const words = wordsOf(g);
  return (list ?? needListOf(record)).filter((need) => fold(need) === fold(g) || (meets(need, g) && !WORKED_FURTHER.some((w) => wordsOf(need).includes(w) && !words.includes(w))));
}
