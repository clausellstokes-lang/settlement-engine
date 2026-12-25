/**
 * domain/display/supplyLack.js: THE GROUND OF `supplyShown.js`, below the crisis marks: the words of a lack (`said`), and what an institution
 * or a filed need lacks before a crisis is asked. No page reads this file; every page asks `supplyShown.js`.
 *
 * A settlement that keeps an account of goods stores the answer (`storedLack`). One saved before is read by the facts it was saved with: the
 * input that reaches the institution by no road (`housesShortOfInput`), the needs filed for it, the grounds it has used up.
 *
 * Pure: no draw, no clock, no write.
 */
import { INPUT, INPUT_GAP_HELD_EVERYWHERE, SPENT_GROUND_YIELD, SURPLUS_HOUSES, houseDependenceOf } from '../../data/crisisDependence.js';
import { catalogIdForName } from '../../data/institutionalCatalog.js';
import { NOT_CARRIED_NEEDS } from '../../data/supplyLineTables.js';
import { crisisOf } from '../facts/crisisKind.js';
import { housesOnSpentGround, housesShortOf, housesWantingTradeInput, ventureHouseOf } from '../facts/houseInputAtHand.js';
import { STORY_OF_RECORD, sourceStoryOf, ventureMarkText } from '../facts/supplyStory.js';
import { hasGoodsAccount } from '../fortune/fortuneLaw.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { resourceShortageImport } from '../resourceSemantics.js';
import { wareBroughtIn } from '../supply/broughtIn.js';
import { entryMeetsName } from '../supply/listEntryGoods.js';
import { hasTradeRouteConnection } from '../tradeRouteSemantics.js';
import { carriersOf } from './foodCarrier.js';
import { foodRowShown } from './foodRowShown.js';
import { SOURCE_GROUNDS } from '../facts/houseKinds.js';
import { gapNounOf, sourceGround } from './houseLack.js';
import { wareNameOf } from './wareNames.js';

/** @typedef {'stopped' | 'short' | 'bought'} SupplyState */
/** @typedef {{ state: SupplyState, words: string, mark: string | null, pill: string | null, oneWord: string | null, nouns: string[] }} Supply */
/** @typedef {{ state: SupplyState, nouns: string[] }} Lack */
/** @typedef {Record<string, any>} Rec */

/** At most three goods stand in one mark, as a settlement stores them. */
const NOUNS_NAMED = 3;
/** What a chain or an institution is short of where its record names no good. */
const NO_NOUN = 'supplies';
/** The state words that name no good. */
export const SUPPLY_WORDS = Object.freeze({
  bought: 'Trade dependent', running: 'Running', entrepot: 'Transit', operational: 'Running', magically_sustained: 'Magically sustained',
});
/** The one word of a state, after a name with no line of its own and in a head's count. @type {Readonly<Record<SupplyState, string>>} */
export const ONE_WORDS = Object.freeze({ bought: 'trade dependent', short: 'short', stopped: 'stopped' });

/** @param {unknown} v @returns {any[]} */
const arr = (v) => (Array.isArray(v) ? v : []);
/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' ? /** @type {Rec} */ (v) : {});
/** @param {Rec} row */
const isCustom = (row) => row.custom === true || row.source === 'custom' || row.isCustom === true;
/** @param {ReadonlyArray<string>} nouns @returns {string} "iron", "iron and charcoal", "iron, charcoal and leather" */
const spoken = (nouns) => (nouns.length < 2 ? nouns.join('') : `${nouns.slice(0, -1).join(', ')}${nouns.some((n) => n.includes(' and ')) ? ',' : ''} and ${nouns[nouns.length - 1]}`);

/** @param {Lack | null} lack @returns {Supply | null} */
export function said(lack) {
  if (!lack) return null;
  const { state } = lack;
  if (state === 'bought') return { state, words: SUPPLY_WORDS.bought, mark: null, pill: SUPPLY_WORDS.bought, oneWord: null, nouns: lack.nouns };
  const nouns = [...new Set(lack.nouns.filter(Boolean))].slice(0, NOUNS_NAMED);
  const words = `${state === 'stopped' ? 'Stopped for lack of' : 'Short of'} ${spoken(nouns.length ? nouns : [NO_NOUN])}`;
  return { state, words, mark: `${words}.`, pill: null, oneWord: ONE_WORDS[state], nouns };
}

/** A stored answer: `{ state, wares }`. @param {unknown} stored @returns {Lack | null} */
export function storedLack(stored) {
  const { state, wares } = rec(stored);
  if (state !== 'stopped' && state !== 'short' && state !== 'bought') return null;
  return { state, nouns: arr(wares).map(wareNameOf).filter((noun) => noun !== null) };
}

/**
 * A stored answer as a page may say it: "from outside" stands only where the list of imports names a ware of it, or the ware it is made of. The
 * account knows that a cobbler's leather comes from outside; a page whose list of imports has no leather and no hides can't say on what the
 * cobbler depends. @param {Rec} s @param {unknown} stored @returns {Lack | null}
 */
export function storedLackSaid(s, stored) {
  const lack = storedLack(stored), wares = arr(rec(stored).wares);
  return lack?.state === 'bought' && wares.length > 0 && !wares.some((ware) => wareBroughtIn(s, ware)) ? null : lack;
}

// ── A SETTLEMENT SAVED BEFORE: THE NEEDS FILED FOR IT ──

/** What each filed need is a need of, by the label it is filed under. @type {Readonly<Record<string, ReadonlyArray<string>>>} */
const NEED_NOUNS = Object.freeze({
  'Capital + trade access': ['trade'], Farmland: ['farmland'], 'Fishing + timber': ['fish', 'timber'], Grain: ['grain'],
  'Grain + water power': ['grain'], 'Grazing land': ['pasture'], 'Herbs + metals': ['herbs', 'metals'], Iron: ['iron'],
  'Iron + fuel': ['iron', 'charcoal'], 'Iron + grain': ['iron', 'grain'], 'Iron + grain + fuel': ['iron', 'grain', 'charcoal'],
  'Livestock / game': ['livestock'], 'Luxury materials': ['luxury goods'], 'Medicinal herbs': ['herbs'], 'Medicinal herbs + supplies': ['herbs'],
  'Metal ore + fuel': ['iron ore', 'charcoal'], 'Metal ore + gems': ['iron ore', 'gemstones'], 'Paper + knowledge sources': ['paper', 'books'],
  'Paper materials': ['paper'], 'Precious metals': ['precious metals'], Stone: ['stone'], 'Stone + iron': ['stone', 'iron'],
  'Stone + iron + grain': ['stone', 'iron', 'grain'], Timber: ['timber'], 'Timber + iron': ['timber', 'iron'], 'Timber/rags (paper)': ['paper'],
  'Trade access': ['trade'], 'Trade access + commodities': ['trade'], 'Trade access + grain': ['grain'], 'Trade access + harbour': ['trade'],
  'Wool / flax': ['wool'],
});
/** A need no road brings (`NOT_CARRIED_NEEDS`), in one noun. */
const NOT_CARRIED_NOUN = 'magic';
/** A need met through magical trade infrastructure is met (the generator's own words for it). */
const MAGIC_BRINGS_IT = /magical trade infrastructure/i;

/** @param {Rec} need @returns {ReadonlyArray<string>} */
export const nounsOfNeed = (need) => (NOT_CARRIED_NEEDS.has(need.resource) ? [NOT_CARRIED_NOUN] : NEED_NOUNS[String(need.resource)] ?? [NO_NOUN]);

/** @param {Rec} s @returns {string[]} the settlement's own import list */
export const importsOf = (s) => arr(s.economicState?.primaryImports).map((x) => String(typeof x === 'string' ? x : x?.name ?? '')).filter(Boolean);
/** @param {ReadonlyArray<string>} imports @param {string} noun */
const brought = (imports, noun) => (noun === 'trade' ? imports.length > 0
  : imports.some((imp) => entryMeetsName(imp, noun) === true || imp.toLowerCase().includes(noun.split(' ')[0])));
/** Nothing comes in: a siege in force, or no road. @param {Rec} s */
export const cutOff = (s) => crisisOf(s).has('under_siege') || s.config?.tradeRouteAccess === 'isolated';

/** What a set of filed needs comes to: short where one is not met, else from outside. @param {Rec} s @param {Rec[]} needs @returns {Lack | null} */
export function lackOfNeeds(s, needs) {
  if (needs.length === 0 || needs.some((n) => MAGIC_BRINGS_IT.test(String(n.impact ?? '')))) return null;
  const imports = importsOf(s);
  const missing = needs.flatMap((need) => {
    const nouns = nounsOfNeed(need);
    if (NOT_CARRIED_NEEDS.has(need.resource) || cutOff(s)) return nouns;
    return need.severity === 'critical' || need.severity === 'high' ? nouns.filter((noun) => !brought(imports, noun)) : [];
  });
  return missing.length ? { state: 'short', nouns: missing } : { state: 'bought', nouns: [] };
}

/** An institution whose own ground is used up, and whose good comes in by the settlement's import list. @param {Rec} s @param {Rec} house */
function onBoughtGround(s, house) {
  if (sourceStoryOf(/** @type {any} */ (s), house, resourceShortageImport)?.story === 'bought') return true;
  const spent = arr(s.config?.nearbyResourcesDepleted);
  const own = arr(s.economicState?.activeChains).filter((c) => typeof c?.resourceKey === 'string' && c.resourceKey && arr(c.processingInstitutions).includes(house.name));
  if (own.length === 0 || !own.every((c) => spent.includes(c.resourceKey) && c.status !== 'magically_sustained')) return false;
  const good = /** @type {Record<string, string>} */ (SPENT_GROUND_YIELD)[own[0].resourceKey];
  return !!good && !cutOff(s) && brought(importsOf(s), good);
}

/** The input an institution of an older settlement is short of, with the gate its own mark has always had. @param {Rec} s @param {Rec} house @returns {string | null} */
function inputShortOf(s, house) {
  if (!serviceDepends(houseDependenceOf(house)) && !supplyToldShort(s, house.name)) return null;
  return housesShortOfInput(s).get(house.name) ?? null;
}

/** @param {Rec} s @param {Rec} house @returns {Lack | null} */
function olderLackOfHouse(s, house) {
  const input = inputShortOf(s, house);
  if (input) return { state: 'short', nouns: [input.split(/\s+/).length <= 2 ? input : 'its materials'] };
  const byNeed = lackOfNeeds(s, arr(s.economicState?.tradeDependencies).filter((d) => d && d.institution === house.name));
  return byNeed ?? (onBoughtGround(s, house) ? { state: 'bought', nouns: [] } : null);
}

// ── THE INSTITUTION ──

/** The houses the page says no input reaches, by roster name -> the input as the line names it; read once a record. @type {WeakMap<object, ReadonlyMap<string, string>>} */
const SHORT_HOUSES = new WeakMap();

/**
 * The houses of this place short of their input, BY THE PAGE'S OWN GAP LINE: each house's gaps read alone through
 * `resourceGapLines`, so a house is short exactly where that reading of its own gaps says "No … reaches the …" of it (the
 * general gap line; the Resources tab may print the house's supply-story line in its place, and this mark reads the
 * general line whatever the tab prints).
 * @param {object | null | undefined} settlement
 * @returns {ReadonlyMap<string, string>} house name -> the input ("grapes", "clay", "glass sand")
 */
export function housesShortOfInput(settlement) {
  if (!settlement || typeof settlement !== 'object') return new Map();
  const cached = SHORT_HOUSES.get(settlement);
  if (cached) return cached;
  const s = /** @type {{ resourceAnalysis?: { gaps?: unknown } | null }} */ (settlement);
  const gaps = Array.isArray(s.resourceAnalysis?.gaps) ? /** @type {Array<{ institution?: unknown }>} */ (s.resourceAnalysis.gaps) : [];
  /** @type {Map<string, string>} */
  const out = new Map();
  const houses = [...new Set(gaps.map((g) => (g && typeof g.institution === 'string' ? g.institution : '')).filter(Boolean))];
  for (const house of houses) {
    if (Object.prototype.hasOwnProperty.call(INPUT_GAP_HELD_EVERYWHERE, house)) continue; // S7: the record's fault, not the town's state
    const own = gaps.filter((g) => g?.institution === house);
    const noun = gapNounOf(/** @type {Parameters<typeof gapNounOf>[0]} */ ({ ...settlement, resourceAnalysis: { ...s.resourceAnalysis, gaps: own }, [STORY_OF_RECORD]: settlement }), house, own); // BIRTH-3 (BR8): the story is the whole record's
    if (noun) out.set(house, noun);
  }
  // SV6: a house on a spent ground, by the page's own Depleted list (`SPENT_GROUND_YIELD`'s header)
  for (const [house, ground] of housesOnSpentGround(settlement)) if (!out.has(house)) out.set(house, ground);
  // BAR6-MARKS (8a.input, fact (a) and (e)): a house whose trade is a good no gap of its own speaks of, where that good is
  // not had (`houseInputAtHand.js :: housesWantingTradeInput`, the one fact `housesShortOf` (iii) reads too)
  for (const [house, want] of housesWantingTradeInput(settlement)) if (want.reach === 'missing' && !out.has(house)) out.set(house, want.noun);
  // BIRTH-3 (BR8 (2)): the failed venture's stored row is read by the one fact (`housesShortOf` (i)) where no chain asks its
  // house and so no gap line names it (a cobbler's guild, a mine): the page reads it as the fact does
  const venture = ventureHouseOf(/** @type {Parameters<typeof ventureHouseOf>[0]} */ (settlement));
  if (venture && !out.has(venture.name)) { const fact = housesShortOf(settlement).get(venture.name); if (fact) out.set(venture.name, fact); }
  // LEFT-MARKS item 4 (L16, rule 8i.surplus; the auditor's cure): A HOUSE THAT WORKS ONLY A SURPLUS (`SURPLUS_HOUSES`: the
  // maltster, "Requires grain surplus.") is short where the page's food line is short ("Short: N lbs/day", the Economics
  // tab's row: `foodRowShown` with the carriers the tab reads), in a crisis or not: "Short of grain.". Read off the public
  // fields the shared page keeps (the food record, the route, the roster: N4); the gate is `rowShortOf`'s (its INPUT). NOT IN
  // A CALM TOWN ON A CONNECTED ROAD: there BIRTH-1's law holds a buyer (the maltster is one, `houseKinds.js ::
  // BUYS_AND_WORKS`) unmarked, its material brought in (tests/domain/birthKindsLaw.test.js arm 1); left by name to the chair
  if (foodLineShort(settlement) && !calmOnRoad(settlement)) for (const inst of liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (settlement))) {
    const name = inst && typeof inst.name === 'string' ? inst.name : '';
    if (!name || isCustom(inst) || out.has(name)) continue;
    const id = String((typeof inst.catalogId === 'string' && inst.catalogId) || catalogIdForName(name) || '');
    if (Object.prototype.hasOwnProperty.call(SURPLUS_HOUSES, id)) out.set(name, SURPLUS_HOUSES[id]);
  }
  SHORT_HOUSES.set(settlement, out);
  return out;
}

/**
 * LEFT-MARKS item 4: whether the page's food line is short (the Economics tab's "Short: N lbs/day": `foodRowShown` handed
 * the carriers the tab reads, `foodCarrier.js :: carriersOf`). @param {object} settlement @returns {boolean}
 */
function foodLineShort(settlement) {
  const s = /** @type {Parameters<typeof foodRowShown>[0] & Parameters<typeof carriersOf>[0]} */ (settlement);
  const row = foodRowShown(s, !!carriersOf(s, /** @type {Parameters<typeof carriersOf>[1]} */ (s?.economicState)));
  return !!row && row.fb.deficit > 0;
}

/** LEFT-MARKS item 4: a town with no crisis on a connected road (BIRTH-1's law's own reading). @param {object} settlement */
function calmOnRoad(settlement) {
  const config = /** @type {{ config?: { stressTypes?: unknown, tradeRouteAccess?: unknown } }} */ (settlement).config;
  return (Array.isArray(config?.stressTypes) ? config.stressTypes : []).length === 0 && hasTradeRouteConnection(String(config?.tradeRouteAccess ?? ''));
}

/**
 * BIRTH-3 (AMENDMENT 2 (B)): whether the supply rule itself tells this house short: the failed venture, or a source house its
 * story leaves idle on a used-up ground (`supplyStory.js :: sourceStoryOf`, read off the stored record).
 * @param {object} settlement @param {string} house
 */
export function supplyToldShort(settlement, house) {
  if (ventureHouseOf(/** @type {Parameters<typeof ventureHouseOf>[0]} */ (settlement))?.name === house) return true;
  const inst = liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (settlement)).find((i) => i?.name === house);
  const story = inst && !isCustom(inst) ? sourceStoryOf(/** @type {Parameters<typeof sourceStoryOf>[0]} */ (settlement), inst, resourceShortageImport) : null;
  return story?.story === 'idle' && !!story.ground;
}

/** @param {ReadonlyArray<string>} deps */
export const serviceDepends = (deps) => deps.includes(INPUT);

/** The failed venture's mark where this is the venture's institution, else null. @param {Rec} s @param {unknown} name @returns {string | null} */
export function ventureOf(s, name) {
  const venture = ventureHouseOf(/** @type {any} */ (s));
  return venture && venture.name === name ? ventureMarkText(venture) : null;
}

/** The institutions that only dig: with their ground worked out they have nothing to sell. */
const DIGGINGS = new Set(['mine', 'mine_open_cast', 'stone_quarry', 'peat_cutter']);
/** What a digging house whose every ground is worked out used to dig, or null. @param {Rec} s @param {Rec} house @returns {string | null} */
function diggingsSpent(s, house) {
  const id = String((typeof house.catalogId === 'string' && house.catalogId) || catalogIdForName(house.name) || '');
  if (!DIGGINGS.has(id) || isCustom(house) || !sourceGround(/** @type {any} */ (s), house)) return null;
  const ground = arr(s.config?.nearbyResourcesDepleted).find((key) => SOURCE_GROUNDS[id]?.includes(key));
  return /** @type {Record<string, string>} */ (SPENT_GROUND_YIELD)[ground] ?? 'ore';
}

/** Whether this institution only digs, and there is nothing left to dig. @param {unknown} town @param {string} name @returns {boolean} */
export function isDugOut(town, name) {
  const house = liveInstitutions(/** @type {any} */ (town)).find((h) => h?.name === name);
  return !!house && diggingsSpent(/** @type {Rec} */ (town), house) !== null;
}

/** @param {Rec} s @param {string} name @returns {Supply | null} what it lacks, before a crisis is asked */
export function lackOfHouse(s, name) {
  const house = liveInstitutions(/** @type {any} */ (s)).find((h) => h?.name === name);
  if (!house || ventureOf(s, name)) return null;
  if (hasGoodsAccount(/** @type {any} */ (s))) {
    const lack = storedLackSaid(s, arr(s.economicState?.supplyMarks).find((m) => m?.house === name));
    // the Resources page says "The mine is worked out." of it: it digs nothing, whatever the account finds elsewhere
    const spent = lack?.state === 'stopped' ? null : diggingsSpent(s, house);
    return said(spent ? { state: 'stopped', nouns: [spent] } : lack);
  }
  return isCustom(house) ? null : said(olderLackOfHouse(s, house));
}
