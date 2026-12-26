/**
 * domain/supply/goodsTownInputs.js: A SETTLEMENT AS THE ACCOUNT OF GOODS READS IT, and the plan the account works.
 *
 *   goodsTownOf(record, quietFood)   the record, read as it stands after every change: size, institutions at work, resources,
 *                                    roads, food, crises. Never the birth: what a maker moves reaches the account from here.
 *   goodsPlanOf(town, { calm })      what people use, what each institution makes and asks for, what the land gives and what
 *                                    the road can bring; `calm` leaves the crises out and takes the quiet food record.
 *
 * A ware the maker took off the imports (`config.customTradeGoods`: `removed` holds the label, `removedImports` says from which list) no longer comes: no
 * road, river, ship, spell or smuggler brings it, in calm times or in a crisis. One taken off the exports (`removedExports`) is no longer carried away.
 * Where the settings name no list, the account says it: what the place sells it doesn't buy, so a line of which it has something to sell left the exports
 * (goodsAccount.js :: sidesOf). A ware that the maker put on the imports under another name comes all the same, and a place that gives up its luxuries goes
 * on buying the cloth it wears.
 *
 * Institutions stand sorted by their catalogue id, so their order in the record moves nothing. One that isn't at work, that
 * the catalogue doesn't know, or that is a maker's own counts for nothing here. What an institution offers is found by its
 * catalogue id, never by a name a maker gave it.
 *
 * A record with no food record, or whose people need nothing, has its grain at the usual price; an unknown size reads as a
 * village, an unknown road as an open one.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/supply/goodsAccount.test.js
 */
import { catalogIdForName, institutionalCatalog, INSTITUTION_TIERS } from '../../data/institutionalCatalog.js';
import { detPow } from '../../kernel/detPow.js';
import { TIER_ORDER } from '../../data/constants.js';
import { INSTITUTION_SERVICES } from '../../data/institutionServices.js';
import { SUPPLY_RECIPES, SUPPLY_GROUNDS } from '../../data/supplyRecipes.js';
import { SERVICE_KINDS, serviceKindOf } from '../../data/serviceKinds.js';
import { crisisActOnKind } from '../../data/crisisServices.js';
import { CRISIS_GOODS, DUG_GROUNDS, GOODS_NUMBERS as NUM, GOODS_TABLE, MAGIC_TRADE, SMUGGLERS } from '../../data/goodsTable.js';
import { SERVICE_GOODS, SERVICE_INPUTS, SERVICE_INPUTS_BESIDES, SERVICE_SHARES } from '../../data/serviceInputs.js';
import { resolveServiceCatalogKey } from '../../data/serviceCatalogKey.js';
import { nativeResourceConditionRecords } from '../resourceSemantics.js';
import { resourceStateOf } from './resourceState.js';
import { isTradeRouteDisconnected } from '../tradeRouteSemantics.js';
import { minorRoutesReach } from '../facts/tradeReach.js';
import { tradeRouteOf } from '../facts/terrain.js';
import { effectiveStatus, STATUS_ACTIVE } from '../entities/status.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { migrationDirectionOfConfig } from '../migrationDirection.js';
import { offersFoodSurplus } from '../foodSurplus.js';
import { groundHeldByMagic } from '../magicReliance.js';
import { SUPPLY_FACTION_WANTS } from '../../data/supplyGoods.js';
import { goodsOfListName } from './listNameGoods.js';

/**
 * @typedef {'sound' | 'rich' | 'half' | 'spent'} GroundState
 * @typedef {keyof typeof NUM.roads} Road
 * @typedef {{ need: number, grown: number, carried: number, magic: number, surplus: boolean, cut?: number, stored?: number }} TownFood in any one unit; `cut`: what was carried before the maker took grain off
 * `stored`: the grain laid by, as a part of a year's need, where the account is the finished one (settlePrices.js)
 * A house's `name` is the catalogue's; `shown` is the one it has on the roster.
 * @typedef {{ size: number, houses: Array<{ id: string, name: string, shown?: string }>, grounds: Record<string, GroundState>, road: Road, siegeRoad: Road,
 *   food: TownFood, quietFood: TownFood, crises: string[], direction: string | null, struck?: StruckLine[], named?: string[] }} GoodsTown
 * `struck`: what the maker took off the trade lists, line by line; `named`: where anything was, the wares that the lines still on the imports bring
 * @typedef {{ wares: string[], side: 'imports' | 'exports' | null }} StruckLine the wares a label names, and the list it left; null: the settings don't say
 * @typedef {{ any: ReadonlyArray<string>, amount: number, first?: boolean, house: string }} Ask first: before every other use of these wares
 * @typedef {{ local: number, brought: number, over: number }} GrainShare parts of the need for grain
 * @typedef {Record<string, number>} Points a ware to its points
 * `home`: what small places make for themselves; `homeWhole`: the same in a year whose harvest is enough
 * @typedef {{ size: number, crises: string[], direction: string | null, open: number, carriage: number, people: Points, home: Points, homeWhole: Points, usual: Points,
 *   asks: Ask[], makes: Points, toOrder: Points, makers: Record<string, Array<{ house: string, points: number }>>, land: Points, thin: Points,
 *   grain: GrainShare, surplus: boolean, mostWork: (ware: string, need: number) => number, grainFor: (ware: string) => number, arrives: (ware: string) => number,
 *   smuggled: number, store: number, kinds: Points, offRoad?: boolean, barred?: ReadonlySet<string>, stays?: ReadonlySet<string>, absent?: ReadonlySet<string>, unmade?: ReadonlySet<string> }} GoodsPlan
 * `offRoad`: no great road leads here; `barred`: what nothing brings any more; `stays`: what nobody carries away any more; `absent`: what no
 * line names and nothing here gives, asked only as a stand-in for what is barred (goodsAccount.js :: sidesOf; `serving`); `unmade`: what no household makes any more, for want of the stuff
 */

/** The wares, from raw to finished. */
export const WARES = Object.freeze(Object.keys(GOODS_TABLE));
/** A good of supplyGoods.js -> the ware that counts it. @type {ReadonlyMap<string, string>} */
export const WARE_OF_GOOD = new Map(WARES.flatMap((w) => [[w, w], ...(GOODS_TABLE[w].also || []).map((good) => /** @type {[string, string]} */ ([good, w]))]));
/** The fuels: any of them warms a house. */
export const FUELS = Object.freeze(WARES.filter((w) => GOODS_TABLE[w].fuel));

/** @param {unknown} v @returns {any[]} */
const arr = (v) => (Array.isArray(v) ? v : []);
/** @param {string} x @param {string} y */
const byCode = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
/** @param {Points} to @param {string} ware @param {number} points */
const add = (to, ware, points) => { to[ware] = (to[ware] || 0) + points; };
/** The wares these goods count as, each once. @param {Iterable<string>} goods @returns {string[]} */
const waresOf = (goods) => [...new Set([...goods].flatMap((good) => WARE_OF_GOOD.get(good) ?? []))];
/** What an institution makes of other wares, what it makes beside, what of it takes a ware only once that is cut, and the lines it needs. @type {(id: string) => { worked: string[], beside: string[], pressed: string[], needs: string[][] }} */
export const makesOf = (id) => {
  const { makes = [], needs = [] } = SUPPLY_RECIPES[id] || {};
  const made = waresOf(makes);
  return { worked: made.filter((w) => GOODS_TABLE[w].of), beside: made.filter((w) => !GOODS_TABLE[w].of), pressed: made.filter((w) => GOODS_TABLE[w].ofCut), needs: needs.map(waresOf).filter((any) => any.length) };
};
/** What a place with coin to spare buys, beside what it lacks: the words a city's own list has for it (generators/computeActiveChains.js). */
export const LUXURIES = 'Luxury textiles and exotic goods';
/** The lines that bring what the finest shops sell from afar. */
const FROM_AFAR = new Set([LUXURIES, 'Luxury goods']);
/** The wares a line of a trade list names; none: it is a service, or its words name no ware. @param {string} label @returns {string[]} */
export const waresOfLabel = (label) => waresOf(goodsOfListName(label) || []);
/** The words of a filed need (data/economicData.js) and of an import that name no ware of the table, and the wares they stand for. @type {Readonly<Record<string, ReadonlyArray<string>>>} */
const NEED_WARES = Object.freeze({
  'paper materials': Object.freeze(['paper']), 'metal ore': Object.freeze(['iron_ore']), metals: Object.freeze(['bar_iron', 'precious_metals']), fuel: FUELS, gems: Object.freeze(['gems']),
  'grapes and must': Object.freeze(['grapes']), 'bulk grain': Object.freeze(['grain']), 'grain and produce': Object.freeze(['grain']), fishing: Object.freeze(['fish']), supplies: Object.freeze(['herbal_remedies', 'linen']), 'coal and fuel': FUELS,
});
/** @param {string} label @returns {ReadonlyArray<string>} */
const wantedAs = (label) => (Object.hasOwn(SUPPLY_FACTION_WANTS, label) ? SUPPLY_FACTION_WANTS[label] : []);
/** @param {string} words @returns {ReadonlyArray<string>} */
const neededAs = (words) => (Object.hasOwn(NEED_WARES, words) ? NEED_WARES[words] : []);
/**
 * The wares a line of the imports brings, a culture's own label read as the want it stands for (data/supplyGoods.js :: SUPPLY_FACTION_WANTS): "Salt slabs" is
 * salt. Read where a line is taken off, and where a page asks what comes in; never by the account at large.
 * @param {string} label @returns {string[]}
 */
export function waresBroughtBy(label) {
  const own = waresOfLabel(label);
  return own.length ? own : [...new Set([...neededAs(label.replace(/\s*\([^)]*\)\s*$/, '').toLowerCase()), ...waresOf(wantedAs(label))])];
}
/**
 * The labels that name no ware of the table though goods stand behind them, and what is missing once their maker takes them off. Read there alone: at a birth, and
 * on every page, such a line brings nothing anybody counts. @type {Readonly<Record<string, ReadonlyArray<string>>>}
 */
const STRUCK_WARES = Object.freeze({
  'luxury materials': Object.freeze(['gems']), 'preserved provisions': Object.freeze(['salted_fish']), 'spices and rare aromatics': Object.freeze(['incense']),
  copper: Object.freeze(['copper']), 'lead and tin': Object.freeze(['copper']), 'tin and lead': Object.freeze(['copper']), 'tin and copper ingots': Object.freeze(['copper']),
  'tin from western mines': Object.freeze(['copper']), 'bronze casting materials': Object.freeze(['copper']),
});
/** What is missing where this line of the imports is taken off. @param {string} label @returns {ReadonlyArray<string>} */
const missedOf = (label) => {
  const bare = label.replace(/\s*\([^)]*\)\s*$/, '').toLowerCase();
  return Object.hasOwn(STRUCK_WARES, bare) ? STRUCK_WARES[bare] : waresBroughtBy(label);
};
/** A label that joins several goods names every one of them: "Millet and dried fish" is grain and fish. */
const NAMES_SEVERAL = /,|\band\b/i;
/** The metals of bronze: one ware under several labels, of which any brings it. */
const BRONZE_METALS = 'copper';
/**
 * What a line that stands brings, asked where another was taken off. Words that name no ware excuse no real one: "Luxury materials" bring nobody the gemstones that
 * were taken off. @param {string} label @returns {ReadonlyArray<string>}
 */
export const broughtBeside = (label) => (missedOf(label).includes(BRONZE_METALS) ? [BRONZE_METALS] : waresBroughtBy(label));
/** What is made of a ware in one step and serves whoever asks for it. Tools do not serve a smith who asks for iron. @type {Readonly<Record<string, string>>} */
const SERVES_AS = Object.freeze({ grain: 'flour', stone: 'cut_stone', timber: 'sawn_timber' });
/** The one cloth whose name says what it is of: it brings the wool that weavers ask for. */
const WOOLLEN = /\bwool cloth\b/i;
/**
 * Whether an import brings what a part of a filed need asks for: a ware of the need, or only what is made of it in one step. No word is matched: "stone" is not
 * in "Gemstones", nor iron in "Shield-boards and iron rims".
 * A smith who takes iron or its ore, whichever there is, is served by the ore too.
 * @param {string} need "iron", "wool / flax" @param {string} imported a line of the imports @param {string} house whose need it is, by its catalogue name
 * @returns {boolean | null} null: the need names no ware
 */
export function bringsWareOf(need, imported, house) {
  const words = neededAs(need.trim().toLowerCase());
  const own = words.length ? words : waresOfLabel(need);
  if (!own.length) return null;
  const asked = own.includes('bar_iron') && takesOre(catalogIdForName(house) ?? '') ? [...own, 'iron_ore'] : own;
  const wares = waresBroughtBy(imported);
  return wares.some((w) => asked.includes(w)) || (wares.length > 0 && wares.every((w) => asked.some((from) => SERVES_AS[from] === w))) || (asked.includes('wool') && WOOLLEN.test(imported));
}
/** Whether a line names wares, and all of them are among these; the line of luxuries names none that somebody lacks. @param {string} label @param {ReadonlySet<string> | undefined} among */
export function namesOnly(label, among) {
  const wares = among?.size && label !== LUXURIES ? waresOfLabel(label) : [];
  return wares.length > 0 && wares.every((w) => among?.has(w));
}
/** A number by size; `none` where the row is missing or holds 0. @param {ReadonlyArray<number> | undefined} row @param {number} size @param {number} none */
const bySize = (row, size, none) => row?.[size] || none;
/** @template T @param {(key: string) => T} work @returns {(key: string) => T} the same, each key worked once */
const once = (work) => {
  /** @type {Map<string, T>} */
  const kept = new Map();
  return (key) => {
    if (!kept.has(key)) kept.set(key, work(key));
    return /** @type {T} */ (kept.get(key));
  };
};

/** The sizes the catalogue writes an institution for, and the first name it gives it. @type {Map<string, { sizes: Set<number>, name: string }>} */
const CATALOGUE = new Map();
for (const tier of INSTITUTION_TIERS) {
  for (const rows of Object.values(/** @type {Record<string, Record<string, object>>} */ (/** @type {any} */ (institutionalCatalog)[tier] || {}))) {
    for (const name of Object.keys(rows)) {
      const id = catalogIdForName(name);
      if (!id) continue;
      if (!CATALOGUE.has(id)) CATALOGUE.set(id, { sizes: new Set(), name });
      CATALOGUE.get(id)?.sizes.add(TIER_ORDER.indexOf(tier));
    }
  }
}

/** How much an institution counts at this size: 1 where the catalogue writes it for the size. @param {string} id @param {number} size */
export function houseWeight(id, size) {
  const sizes = CATALOGUE.get(id)?.sizes;
  if (!sizes || sizes.has(size)) return 1;
  const biggest = Math.max(...sizes);
  return biggest < size ? detPow(NUM.outgrown, size - biggest) : NUM.oversized;
}

/** The kinds of service an institution offers that somebody pays for, by its catalogue name. */
export const kindsOfferedBy = once((name) => {
  const key = resolveServiceCatalogKey(name);
  /** @type {Set<string>} */
  const kinds = new Set();
  for (const entry of Object.keys((key && /** @type {Record<string, object>} */ (INSTITUTION_SERVICES)[key]) || {})) {
    const row = serviceKindOf(entry, name);
    if (row && row.kind !== 'goods' && SERVICE_KINDS[row.kind].priced && row.entry.priced !== false) kinds.add(row.kind);
  }
  return [...kinds];
});

/** The wares that services of a kind use. */
const waresOfKind = once((kind) => {
  const { shares, always, besides } = SERVICE_SHARES[kind] || {};
  return new Set(Object.keys({ ...shares, ...always, ...besides }).flatMap((good) => {
    const word = good in SERVICE_GOODS ? SERVICE_GOODS[good] : good;
    if (word === 'warmth') return FUELS;
    if (word === 'fire') return ['charcoal', 'coal'];
    return word === null ? [] : WARE_OF_GOOD.get(word) ?? [];
  }));
});

/**
 * What an institution asks for besides what its own wares are made of: lines of wares, any one of which serves. Food isn't
 * asked here (the food record counts it with the people's), nor a ware the institution makes itself, nor one an earlier line asks.
 */
export const linesAskedBy = once((id) => {
  const recipe = SUPPLY_RECIPES[id];
  /** @type {string[][]} */
  const lines = [];
  if (!recipe) return lines;
  const made = waresOf([...recipe.makes, ...(recipe.toOrder || [])]);
  const intoMade = new Set(made.flatMap((w) => (GOODS_TABLE[w].of || []).flatMap((input) => input.any)));
  const own = SERVICE_INPUTS[id];
  const written = own && (own.needs || own.wants)
    ? [...(own.needs || []), ...(own.wants || [])]
    : [...recipe.needs, ...(recipe.wants || []), ...(recipe.uses || []), ...(SERVICE_INPUTS_BESIDES[id] || [])];
  for (const line of written) {
    const all = waresOf(line);
    const any = all.filter((w) => !GOODS_TABLE[w].food);
    if (!any.length || (any.length < all.length && !any.includes('animal_feed'))) continue;
    if (any.some((w) => intoMade.has(w) || made.includes(w) || lines.some((earlier) => earlier.includes(w)))) continue;
    lines.push(any);
  }
  return lines;
});

/** The roads of a place that no great road reaches. @type {ReadonlyArray<Road>} */
const OFF_ROAD = Object.freeze(/** @type {Road[]} */ (['none', 'minor', 'magic']));

/** Can this institution smelt the ore itself? */
const takesOre = once((id) => !!SUPPLY_RECIPES[id]?.needs.some((line) => line.includes('iron_ore') && line.includes('bar_iron')));

/**
 * What a whole place of a size uses in a year, people, institutions and makers together. Only a yardstick for how much a maker or a
 * ground gives. @type {ReadonlyArray<Readonly<Points>>}
 */
export const YEARS_USE = Object.freeze(TIER_ORDER.map((_, size) => {
  /** @type {Points} */
  const use = {};
  for (const w of WARES) {
    const { use: own, from, home, fuel, asked } = GOODS_TABLE[w];
    const people = (size >= sizeFrom(from) ? own : 0) + (fuel ? NUM.warmth : 0);
    use[w] = people * (1 - (home ? NUM.home[size] : 0)) + (asked || 0);
  }
  for (const w of [...WARES].reverse()) for (const { any, share } of GOODS_TABLE[w].of || []) for (const input of any) use[input] += use[w] * share;
  return Object.freeze(use);
}));

/** @param {string | undefined} from the smallest size of a ware's use @returns {number} */
function sizeFrom(from) { return from ? TIER_ORDER.indexOf(from) : 0; }

/** @param {any} security a food security record (`foodGenerator.js :: generateFoodSecurity`) @returns {TownFood} */
function townFood(security) {
  const need = Number(security?.dailyNeed);
  if (!(need > 0)) return { need: 1, grown: 1, carried: 0, magic: 0, surplus: false };
  const of = (/** @type {unknown} */ v) => Math.max(0, Number(v) || 0);
  return {
    need, grown: of(security.dailyProduction), carried: of(security.importCoverage), magic: of(security.magicOffset),
    surplus: !!security.foodRecord && offersFoodSurplus(security.foodRecord), ...(security.importCut === undefined ? {} : { cut: of(security.importCut) }),
  };
}

/** @param {any} record @param {any} config @returns {Record<string, GroundState>} */
function townGrounds(record, config) {
  const lines = arr(record?.economicState?.activeChains);
  /** @type {Record<string, GroundState>} */
  const grounds = {};
  for (const { key } of nativeResourceConditionRecords(config)) {
    const state = resourceStateOf(config, key);
    if (state !== 'depleted') { grounds[key] = state === 'abundant' ? 'rich' : 'sound'; continue; }
    const held = groundHeldByMagic(lines, key);
    grounds[key] = held === 'whole' ? 'sound' : held ? 'half' : 'spent';
  }
  return grounds;
}

/**
 * The lines the maker took off the trade lists, without the wares of the imports the maker put there, nor of those that another line of the imports still
 * names under a culture's own word: "Salt" taken off while "Salt slabs" stays moves nothing. Such a word taken off is the first ware it is wanted for, or every one where it names several. With grain
 * goes the fodder that came as grain, unless a line of its own brings it.
 * @param {{ customTradeGoods?: Record<string, unknown> | null, _importsHeld?: unknown } | null | undefined} config @param {unknown} [imports] the imports as they stand;
 *   a working of the maker's change hands the lists the record holds (townEdit/houseWorking.js), which go before them @returns {StruckLine[]}
 */
export const struckLines = (config, imports) => struckByLabel(config, imports).flatMap(({ wares, side }) => (wares.length ? [{ wares, side }] : []));

/** What the maker of the settlement changed on its lists of goods. @param {Parameters<typeof struckLines>[0]} config @returns {Record<string, unknown>} */
const tradeEditsOf = (config) => config?.customTradeGoods || {};

/** The lines of the imports without those their maker took off. @param {Parameters<typeof struckLines>[0]} config @param {unknown} imports @returns {string[]} */
function importsThatStand(config, imports) {
  const { removed, removedImports, removedExports } = tradeEditsOf(config);
  const holds = (/** @type {unknown} */ labels, /** @type {string} */ label) => arr(labels).some((l) => typeof l === 'string' && l.toLowerCase() === label.toLowerCase());
  return arr(config?._importsHeld ?? imports).filter((label) => typeof label === 'string' && (!holds(removed, label) || (holds(removedExports, label) && !holds(removedImports, label))));
}

/**
 * Of the wares any of which serves, those that do where one of them was taken off the imports: a stand-in counts only where the settlement has it (`absent`).
 * @param {GoodsPlan} plan @param {ReadonlyArray<string>} any @returns {ReadonlyArray<string>}
 */
export const serving = ({ barred, absent }, any) => (barred?.size && absent?.size && any.some((w) => barred.has(w)) ? any.filter((w) => barred.has(w) || !absent.has(w)) : any);

/**
 * The same with each label, also one that cuts nothing: its words name no ware, or another line still brings it.
 * @param {Parameters<typeof struckLines>[0]} config @param {unknown} [imports] @returns {Array<StruckLine & { label: string }>}
 */
export function struckByLabel(config, imports) {
  const { removed, removedImports, removedExports, imports: added } = tradeEditsOf(config);
  const named = (/** @type {unknown} */ labels) => arr(labels).filter((label) => typeof label === 'string');
  const holds = (/** @type {unknown} */ labels, /** @type {string} */ label) => named(labels).some((l) => l.toLowerCase() === label.toLowerCase());
  const asked = new Set(named(added).filter((label) => label !== LUXURIES).flatMap(waresOfLabel));
  const stays = new Set(importsThatStand(config, imports).flatMap((label) => (FROM_AFAR.has(label) ? ['foreign_luxuries'] : broughtBeside(label))));
  return named(removed).map((label) => {
    const side = holds(removedImports, label) ? 'imports' : holds(removedExports, label) ? 'exports' : null;
    const afar = FROM_AFAR.has(label);
    const own = afar ? (side === 'imports' ? ['foreign_luxuries'] : []) : waresOfLabel(label);
    const brings = afar || own.length || side === 'exports' ? own : waresBroughtBy(label).length ? waresBroughtBy(label).slice(0, NAMES_SEVERAL.test(label) ? undefined : 1) : [...missedOf(label)];
    const wares = (side === 'imports' && brings.includes('grain') && !asked.has('grain') && !stays.has('grain') && !brings.includes('animal_feed') ? [...brings, 'animal_feed'] : brings).filter((w) => !asked.has(w) && (side === 'exports' || !stays.has(w))).sort(byCode);
    return { label, wares, side: /** @type {StruckLine['side']} */ (side) };
  });
}

/**
 * Whether words that name goods ("Bulk grain and flour", "Trade access + grain", "livestock or game") name one the maker took off the imports, so that no
 * line says that it is brought in. @param {string} words @param {Parameters<typeof struckLines>[0]} config @param {unknown} [imports] @returns {boolean}
 */
export function namesTakenOff(words, config, imports) {
  if (!config?.customTradeGoods) return false;
  const off = new Set(struckLines(config, imports).flatMap(({ side, wares }) => (side === 'exports' ? [] : wares)));
  const whole = String(words).replace(/\([^)]*\)/g, '').trim();
  // a label is asked whole first: "Rare spices and exotic dyes" names a good that neither of its halves does
  return off.size > 0 && [whole, ...whole.split(/\s*[+/,]\s*|\s+(?:and|or)\s+/)].filter(Boolean).some((good) => missedOf(good.trim()).some((w) => off.has(w)));
}

/**
 * Whether the maker took grain off the imports, so that no food is brought in (generators/foodGenerator.js): what the place grows itself stays.
 * @param {Parameters<typeof struckLines>[0]} config @returns {boolean}
 */
export const grainTakenOff = (config) => !!config?.customTradeGoods && struckLines(config).some(({ side, wares }) => side === 'imports' && wares.includes('grain'));

/**
 * A settlement as the account reads it.
 * @param {any} record the finished record, or a settlement in the making in its shape
 * @param {any} quietFood the food security of the same place in calm times
 * @returns {GoodsTown}
 */
export function goodsTownOf(record, quietFood) {
  const config = record?.config && typeof record.config === 'object' ? record.config : {};
  const size = TIER_ORDER.includes(record?.tier) ? TIER_ORDER.indexOf(record.tier) : TIER_ORDER.indexOf('village');
  /** @type {GoodsTown['houses']} */
  const houses = [];
  for (const row of liveInstitutions(record)) {
    if (row.custom || effectiveStatus(row) !== STATUS_ACTIVE) continue;
    const shown = String(row.name ?? '');
    const byName = catalogIdForName(shown);
    const id = (typeof row.catalogId === 'string' && row.catalogId) || byName;
    if (id) houses.push({ id, name: byName === id ? shown : CATALOGUE.get(id)?.name ?? shown, shown });
  }
  houses.sort((x, y) => byCode(x.id, y.id) || byCode(x.name, y.name));

  const route = tradeRouteOf(record);
  const magic = config.magicExists !== false && houses.some((h) => h.id in MAGIC_TRADE);
  /** @type {Road} */
  let road = 'open';
  if (isTradeRouteDisconnected(route)) road = magic ? 'magic' : minorRoutesReach({ route, tier: TIER_ORDER[size] }) ? 'minor' : 'none';
  else if (route === 'mountain_pass') road = 'mountain_pass';
  const struck = struckLines(config, record?.economicState?.primaryImports);
  return {
    size, houses, grounds: townGrounds(record, config), road, siegeRoad: route === 'port' ? 'siege_sea' : magic ? 'siege_magic' : 'none',
    food: townFood(record?.economicState?.foodSecurity), quietFood: townFood(quietFood),
    crises: [...new Set([...arr(config.stressTypes), ...arr(config.intendedStressTypes)].filter((c) => typeof c === 'string'))].sort(byCode),
    direction: migrationDirectionOfConfig(config), struck,
    ...(struck.length ? { named: [...new Set([...arr(tradeEditsOf(config).imports), ...importsThatStand(config, record?.economicState?.primaryImports)].filter((l) => typeof l === 'string').flatMap(broughtBeside))] } : {}),
  };
}

/** What the crises of a place do to its wares together. @param {string[]} crises @param {string | null} direction */
function crisisGoods(crises, direction) {
  // Where people leave there is nobody new to feed and keep warm.
  const rows = crises.filter((c) => Object.hasOwn(CRISIS_GOODS, c) && !(c === 'mass_migration' && direction === 'departures')).map((c) => CRISIS_GOODS[c]);
  /** @param {(row: import('../../data/goodsTable.js').CrisisGoods) => number | undefined} read */
  const times = (read) => rows.reduce((all, row) => all * (read(row) ?? 1), 1);
  return {
    land: times((r) => r.land),
    household: times((r) => r.household),
    makes: (/** @type {string} */ w) => times((r) => r.makes?.[w]),
    people: (/** @type {string} */ w) => times((r) => r.people?.[w]),
    army: (/** @type {string} */ w) => rows.reduce((sum, r) => sum + (r.army?.[w] || 0), 0),
    arrives: (/** @type {string} */ w) => times((r) => r.arrivesAll) * times((r) => r.arrives?.[w]),
  };
}

/** The wares a crisis makes dearer than their shortage alone: one word up, or only never as cheap as in quiet times. @param {GoodsTown} town */
export function dearerInCrisis({ crises, direction }) {
  const rows = crises.filter((c) => Object.hasOwn(CRISIS_GOODS, c) && !(c === 'mass_migration' && direction === 'departures')).map((c) => /** @type {const} */ ([c, CRISIS_GOODS[c]]));
  /** @param {'wordUp' | 'aboveQuiet'} list @returns {Map<string, string>} a ware to the first crisis that names it */
  const named = (list) => new Map([...rows].reverse().flatMap(([crisis, row]) => (row[list] || []).map((w) => /** @type {[string, string]} */ ([w, crisis]))));
  return { wordUp: named('wordUp'), aboveQuiet: named('aboveQuiet') };
}

/**
 * How much more of a line an institution asks for because a crisis sends people to the services that use it.
 * @param {string[]} kinds @param {ReadonlyArray<string>} any @param {string[]} crises @param {string | null} direction
 */
function wantedMore(kinds, any, crises, direction) {
  const wants = kinds.filter((kind) => any.some((w) => waresOfKind(kind).has(w))).map((kind) => crises.reduce((all, crisis) => {
    const act = crisisActOnKind(crisis, kind, direction);
    return act ? all * (act.stops ? 0 : act.want) : all;
  }, 1));
  return wants.length ? Math.max(...wants) : 1;
}

/** @param {TownFood} food @param {number} size @returns {GrainShare} */
function grainOf(food, size) {
  const carts = Math.min(food.carried, food.need * NUM.carts[size]);
  const local = Math.min(1, (food.grown + carts + food.magic) / food.need);
  return { local, brought: Math.min(1 - local, Math.max(0, food.carried - carts) / food.need), over: food.surplus ? Math.max(0, food.grown / food.need - 1) : 0 };
}

/**
 * The plan the account works.
 * @param {GoodsTown} town @param {{ calm?: boolean }} [how]
 * @returns {GoodsPlan}
 */
export function goodsPlanOf(town, { calm = false } = {}) {
  const { size, direction } = town;
  const crises = calm ? [] : town.crises;
  const siege = crises.includes('under_siege');
  const does = crisisGoods(crises, direction);
  const road = NUM.roads[siege ? town.siegeRoad : town.road];
  const use = YEARS_USE[size];
  // In a siege the road's own number already says that no cart comes through.
  const carters = crises.reduce((all, crisis) => all * (crisis === 'under_siege' ? 1 : crisisActOnKind(crisis, 'freight', direction)?.hands ?? 1), 1);

  /** @type {Points} */ const people = {};
  /** @type {Points} */ const home = {};
  /** The part a middle place of the size buys. @type {Points} */ const usual = {};
  for (const w of WARES) {
    const ware = GOODS_TABLE[w];
    const own = size >= sizeFrom(ware.from) ? ware.use : 0;
    people[w] = own * does.people(w) * does.household + does.army(w) * use[w];
    // What small places make at home; in every one of them people gather their own firewood.
    home[w] = ware.home ? own * NUM.home[size] : 0;
    if (w === 'firewood') home[w] += NUM.warmth * NUM.home[size];
    usual[w] = bySize(ware.bought, size, 0);
  }

  /** @type {Ask[]} */ const asks = [{ any: FUELS, amount: NUM.warmth * does.household, first: true, house: '' }];
  /** @type {Points} */ const makes = {};
  /** @type {Points} */ const toOrder = {};
  /** @type {GoodsPlan['makers']} */ const makers = {};
  /** @type {Points} */ const working = {};
  /** @type {Points} */ const kinds = {};
  let smuggled = 0;
  /** @param {Points} to @param {string} ware @param {string} house @param {number} points */
  const make = (to, ware, house, points) => { add(to, ware, points); (makers[ware] ||= []).push({ house, points }); };
  /** @param {string} w @param {number} weight */
  const givesOf = (w, weight) => weight * use[w] * NUM.makersMake * does.makes(w) / bySize(GOODS_TABLE[w].makers, size, 1);
  for (const { id, name } of town.houses) {
    const recipe = SUPPLY_RECIPES[id];
    const weight = houseWeight(id, size);
    const offered = kindsOfferedBy(name);
    for (const kind of offered) add(kinds, kind, weight);
    if (id in SMUGGLERS && offered.includes('smuggling')) smuggled += NUM.smuggled * weight;
    if (!recipe) continue;
    const made = waresOf(recipe.makes);
    for (const w of made) make(makes, w, id, givesOf(w, weight));
    for (const w of waresOf(recipe.toOrder || [])) if (!made.includes(w)) make(toOrder, w, id, givesOf(w, weight));
    for (const ground of recipe.wins || []) if (ground in town.grounds) add(working, ground, weight);
    for (const any of linesAskedBy(id)) {
      const [first] = any;
      const amount = (GOODS_TABLE[first].asked || NUM.askedElse) * weight * wantedMore(offered, any, crises, direction) / bySize(GOODS_TABLE[first].askers, size, 1);
      asks.push({ any, amount, house: id });
    }
  }
  // Where ore lies and nobody smelts, a smith who can take ore smelts what is needed here.
  if (!makes.bar_iron && town.grounds.iron_deposits) {
    for (const { id } of town.houses) if (takesOre(id)) make(toOrder, 'bar_iron', id, houseWeight(id, size) * use.bar_iron * NUM.makersMake);
  }

  /** @type {Points} */ const land = {};
  /** @type {Points} */ const thin = {};
  for (const ground of Object.keys(town.grounds).sort(byCode)) {
    const state = town.grounds[ground];
    const gives = waresOf(SUPPLY_GROUNDS[ground]?.gives || []).filter((w) => w !== 'grain'); // the food record counts the grain
    const at = working[ground] || 0;
    for (const w of gives) {
      let points = ground in DUG_GROUNDS ? at * NUM.dug[size] / gives.length
        : use[w] * (GOODS_TABLE[w].rare ? NUM.rareGround * Math.max(1, at) : at ? at * NUM.worked : NUM.unworked);
      points *= does.land * does.makes(w) * NUM.yields[state];
      // Ground that is worked out gives a part of what a place its size uses and no more, whatever grows or lies in it and also where magic
      // helps it: nobody lives in plenty from it, and nothing of it is left to sell. What magic holds up whole counts as sound (townGrounds).
      if (state === 'spent' || state === 'half') { points = Math.min(NUM.yields[state] * use[w], points); add(thin, w, points); }
      add(land, w, points);
    }
  }

  const food = calm ? town.quietFood : town.food;
  const grain = grainOf(food, size);
  // A siege leaves the grain in store: it is there while it lasts, counted as every ware that can wait is, by the part of a year's use it covers.
  if (siege) grain.local = Math.min(1 - grain.brought, grain.local + (food.stored || 0));
  const there = Math.min(1, grain.local + grain.brought);
  const eaten = 1 - NUM.brewed;
  const milled = Math.min(1, there / eaten);
  const brewed = Math.min(1, Math.max(0, there - eaten) / NUM.brewed);
  // Who grinds and brews at home needs the grain for it too.
  const homeWhole = { ...home };
  home.flour *= milled;
  home.ale *= brewed;
  /** The part of the grain asked for it that a ware of the harvest gets. @param {string} w */
  const grainFor = (w) => (w === 'ale' || w === 'malt' ? brewed : milled);
  const push = food.surplus ? Math.min(NUM.harvestPush, Math.max(1, food.grown / food.need)) : 1;
  return {
    size, crises, direction, open: road.fills, carriage: road.carriage, offRoad: OFF_ROAD.includes(town.road), people, home, homeWhole, usual, asks, makes, toOrder, makers, land, thin, grain, surplus: food.surplus,
    mostWork: (w, need) => (GOODS_TABLE[w].crop ? need * push * grainFor(w) : Infinity), grainFor,
    arrives: (w) => Math.min(does.arrives(w), carters),
    smuggled: Math.min(NUM.smuggledMost, smuggled), store: siege ? NUM.siegeStore : 0, kinds,
  };
}
