/**
 * generators/economy/incomeShares.js: HOW LARGE EACH INCOME LINE IS (INCOME SHARES 1, unit 2; the owner's order of
 * 2026-12-20, "Build it.", and the chair's ruling of 16:04 UTC with its correction of 16:08). READ BY NOTHING YET.
 *
 * Every bucket is kept, and today's set figure of a line (its stored `weight`) is its FULL STRENGTH: what the line
 * weighs when its houses fit the town's size, work in full and its chain is whole. From there, four factors:
 * (1) THE POOL: the live houses that make the line, each counted by its size against the town and by how far it works
 *     (`houseStateFactor`, the one built rule), bent by one curve so each further house adds less;
 * (2) THE CHAIN, for a goods line: four steps from the chain record the making holds (raw, worked, whole, whole and sold
 *     away); a link filled by import keeps the chain at a lower worth and gives the rest to the trade lines;
 * (3) TRADE: what passes (the goods sold away and brought in) against the size's middle town; a town cut off (a siege,
 *     a road the making reads as disconnected) keeps a part, the lower of that and its houses' working: cut once;
 * (4) THE LEAN, the smallest: the power a line's working houses back most (`houseBacksOf`, the one reading of whom a
 *     house backs), among the powers that stand openly (`countsOpenly`, the place leaf's); it holds the seat: a lift;
 *     it is the strongest power that does not hold it: a smaller lift.
 * A LINE GOES where its houses stand and none of them works (found first, so laying the rule twice equals once). A line
 * no house makes and no chain feeds keeps its figure. Floors and ceilings are laid on the weights. The criminal row is
 * HELD at the take (`criminalTakeOf`, never above the opening; CRIME 3) and goes where there is none; an institution's
 * own line (the rule of weight's) keeps its share.
 * The rows are shared by the making's own `shareIncomeRows`, unchanged.
 *
 * Pure: no draw, no store, no write. It answers each row's share and the order; it never writes `weight`.
 */
import { INCOME_LINE_HOUSES } from '../../domain/townEdit/weightIncomeLines.js';
import { sizesFromTown } from '../../domain/townEdit/weightSizes.js';
import { conditionsOf, workingOf } from '../../domain/townEdit/weightWorking.js';
import { WEIGHT_SETTINGS } from '../../domain/townEdit/townWeight.js';
import { houseStateFactor } from '../../domain/institutions/houseState.js';
import { liveInstitutions } from '../../domain/institutions/institutionRoster.js';
import { catalogIdForName } from '../../data/institutionalCatalog.js';
import { houseBacksOf } from '../../domain/dossier/powerSupport.js';
import { countsOpenly } from '../../domain/factions/rulerPlace.js';
import { isCriminalInstitution } from '../../domain/corruption.js';
import { namesSmugglingHouse } from '../../domain/crimeSignal.js';
import { shareIncomeRows } from './incomeLineSiblings.js';
import { detLn } from '../../kernel/detMath.js';
import { detPow } from '../../kernel/detPow.js';
import { weighedRecord } from '../../domain/seat/governmentRecord.js'; // GOVERNMENT ONE 11
import { withoutPassingWares } from '../../domain/facts/passingHere.js';
import { SMUGGLING_TUNING } from '../../data/criminalPowerTuning.js';

/** A row lifted to the floor is laid this much above it, so that the rounding does not take it under again. */
const ABOVE_FLOOR = 1.02;

/** THE ONE TABLE OF SETTINGS, each the owner's to change by a word (the chair's ruling of 16:04 UTC, point 1). */
export const INCOME_SHARE_SETTINGS = Object.freeze({
  /** a house below the town by k sizes counts `belowStep` to the k */
  belowStep: 0.5,
  /** a house that fits counts 1; above the town by 1, 2, 3 or more sizes it counts 2, 3, 4 */
  aboveCount: Object.freeze([1, 2, 3, 4]),
  /** the pool's one curve: a count up to 1 is itself; past 1, 1 + poolBend * ln(count) */
  poolBend: 0.2,
  /** the four steps of a goods line's chain */
  chainSteps: Object.freeze({ raw: 0.55, worked: 0.8, whole: 1.0, sold: 1.2 }),
  /** a link filled by import keeps this much of the chain's worth; the rest goes to the trade lines */
  importLink: 0.85,
  /** what passes: (passing / the size's middle town) ^ tradeBend, held between tradeLow and tradeHigh */
  tradeBend: 0.5,
  tradeLow: 0.6,
  tradeHigh: 1.4,
  /** the corpus's middle town of each size: goods sold away plus goods brought in */
  tradeMiddle: Object.freeze({ thorp: 4, hamlet: 7, village: 9, town: 19, city: 28, metropolis: 31 }),
  /** a town cut off keeps this much of a trade line (the lower of this and its houses' working) */
  cutOff: 0.3,
  /** the lean where the counterpart holds the seat, and where it is the strongest power that does not */
  leanSeat: 0.06,
  leanFirst: 0.03,
  /** the lean moves a line's share by at most this many points, BOUNDED BEFORE THE ROUNDING: the sharer's own
   * rounding (its remainder to the largest lawful row, unchanged) can carry the printed share a point past it */
  leanBound: 3,
  /** in points of the lawful hundred: no line that stays shows below `floor`; the rule lifts no line past the larger of
   * `ceiling` and its own full strength, unless at full strength it stands at `nearlyOnly` or more */
  floor: 2,
  ceiling: 60,
  nearlyOnly: 80,
});

/** THE GOODS LINES and the chains that feed each (data beside the settings): `sold` names the good on the export list. */
export const GOODS_LINE_CHAINS = Object.freeze({
  'Grain Sales': Object.freeze({ chains: Object.freeze(['grain', 'food_processing', 'brewing']), sold: /grain|flour|cereal|bread|ale|beer/i }),
  'Wool & Textile Trade': Object.freeze({ chains: Object.freeze(['textiles', 'textile_finishing']), sold: /wool|cloth|textile/i }),
  'Iron & Metalwork': Object.freeze({ chains: Object.freeze(['iron', 'smelting', 'weapons_armor', 'precious_metals_mining', 'petty_mining']), sold: /iron|ore|metal|steel|tools|arms|weapon|armou?r|coal|silver|gold/i }),
  'Iron Ore Sales': Object.freeze({ chains: Object.freeze(['iron', 'smelting', 'petty_mining']), sold: /iron|\bore\b/i }),
  'Coal Sales': Object.freeze({ chains: Object.freeze(['fuel', 'petty_mining']), sold: /^coal\b/i }),
  'Precious Metal Sales': Object.freeze({ chains: Object.freeze(['precious_metals_mining']), sold: /silver|gold|precious/i }),
  'Timber Trade': Object.freeze({ chains: Object.freeze(['timber', 'mountain_timber_harvest']), sold: /timber|lumber|plank/i }),
  'Fish & Maritime Produce': Object.freeze({ chains: Object.freeze(['fishing', 'fish_processing', 'coastal_fishing']), sold: /fish|herring|seafood/i }),
  'Fish & Preserved Produce': Object.freeze({ chains: Object.freeze(['fishing', 'fish_processing', 'river_fishing']), sold: /fish|herring|seafood/i }),
  'Salt Sales': Object.freeze({ chains: Object.freeze(['salt', 'salt_works']), sold: /salt/i }),
  'Stone Quarrying': Object.freeze({ chains: Object.freeze(['stone', 'ceramics_brick']), sold: /stone|marble|granite|slate|brick/i }),
  'Building Stone Sales': Object.freeze({ chains: Object.freeze(['stone']), sold: /stone|marble|granite/i }),
  'Clay Sales': Object.freeze({ chains: Object.freeze(['ceramics_brick', 'clay']), sold: /\bclay\b|potter|brick/i }),
});

/** THE TRADE LINES (data beside the settings). */
export const TRADE_LINES = Object.freeze(['Market Taxes', 'Magical Trade Revenue', 'Port Duties', 'River Tolls', 'Toll Revenue', 'Gate Tolls', 'Entrepôt Trade', 'International Commerce']);

/** THE LINES NO HOUSE MAKES AND NO CHAIN FEEDS (R6): they keep their figure. */
export const NO_HOUSE_INCOME_LINES = Object.freeze(['Harvest', 'Agricultural Rents', 'Subsistence Production', 'Property Rents', 'Security Contracts']);

/** The kind of a line: 'houses', 'goods', 'trade' or 'none' (no house), or null for a line the rule does not know. */
export function incomeLineKind(/** @type {string} */ source) {
  if (Object.prototype.hasOwnProperty.call(INCOME_LINE_HOUSES, source)) return 'houses';
  if (Object.prototype.hasOwnProperty.call(GOODS_LINE_CHAINS, source)) return 'goods';
  if (TRADE_LINES.includes(source)) return 'trade';
  if (NO_HOUSE_INCOME_LINES.includes(source)) return 'none';
  if (/\S Trade$/.test(source)) return 'none'; // a custom good the maker forces in ("<good> Trade", economicState.js): no house's
  return null;
}

/** The pool's one curve. @param {number} x @param {{ poolBend: number }} s */
export const poolCurve = (x, s) => (x <= 0 ? 0 : x <= 1 ? x : 1 + s.poolBend * detLn(x));

/** A house's count by its size against the town. @param {string} name @param {string} tier @param {typeof INCOME_SHARE_SETTINGS} s */
export function sizeCount(name, tier, s) {
  const z = sizesFromTown(name, tier);
  if (!z) return 1;
  if (z.above > 0) return s.aboveCount[Math.min(z.above, s.aboveCount.length - 1)];
  if (z.below > 0) return detPow(s.belowStep, z.below);
  return 1;
}

/**
 * A goods line's step, read from the chain record the making holds.
 * @param {string} source @param {any} town
 * @returns {{ grade: 'raw'|'worked'|'whole'|'sold'|'no-chain'|null, imported?: boolean, houses?: string[] }}
 */
export function chainGrade(source, town) {
  const spec = /** @type {Record<string, { chains: ReadonlyArray<string>, sold: RegExp }>} */ (GOODS_LINE_CHAINS)[source];
  if (!spec) return { grade: null };
  const chains = /** @type {any[]} */ (town?.economicState?.activeChains || []).filter((c) => spec.chains.includes(String(c?.chainId)));
  if (!chains.length) return { grade: 'no-chain', houses: [] };
  const live = new Set(liveInstitutions(town).map((i) => String(i?.name)));
  const houses = [...new Set(chains.flatMap((c) => (c.processingInstitutions || []).map(String).filter((n) => live.has(n))))];
  const raw = chains.some((c) => c.resourceActive === true);
  const worked = houses.length > 0;
  const missing = chains.some((c) => Array.isArray(c.upstreamMissing) && c.upstreamMissing.length > 0);
  const exportsList = /** @type {any[]} */ (town?.economicState?.primaryExports || []).map((x) => (typeof x === 'object' && x ? String(x.product || x.chain || '') : String(x))).filter((x) => !/\(transit\)/i.test(x)); // a ware that only passes through is no craft's sale
  const sold = chains.some((c) => c.exportable) && exportsList.some((x) => spec.sold.test(x));
  const imported = worked && (!raw || missing);
  return { grade: !worked ? 'raw' : imported ? 'worked' : sold ? 'sold' : 'whole', imported, houses };
}

/**
 * The power a line's working houses back most, among the powers that stand openly, and its standing.
 * @param {ReadonlyArray<{ name: string, count: number }>} houses in the roster's order
 * @param {Map<string, ReadonlyArray<{ faction: string, share: number }>>} backs `houseBacksOf` of the town
 * @param {ReadonlyArray<any>} factions
 * @returns {{ power: string | null, standing: 'seat' | 'first' | null }}
 */
export function counterpartOf(houses, backs, factions) {
  const open = new Map(factions.filter((f) => countsOpenly(f)).map((f) => [String(f.faction), f]));
  /** @type {Map<string, number>} */
  const sum = new Map();
  for (const h of houses) {
    for (const b of backs.get(h.name) || []) {
      if (!(b.share > 0) || !open.has(String(b.faction))) continue; // a tie to a power not standing openly is left out first
      sum.set(String(b.faction), (sum.get(String(b.faction)) || 0) + b.share * h.count);
    }
  }
  let power = /** @type {string | null} */ (null);
  let most = 0;
  for (const [name, v] of sum) if (v > most) { power = name; most = v; } // ties: the first in the roster's order
  if (!power) return { power: null, standing: null };
  const f = open.get(power);
  if (f?.isGoverning) return { power, standing: 'seat' };
  let strongest = /** @type {any} */ (null);
  for (const g of open.values()) if (!g.isGoverning && (!strongest || (Number(g.power) || 0) > (Number(strongest.power) || 0))) strongest = g;
  return { power, standing: strongest === f ? 'first' : null };
}

/**
 * THE RECKONER. Each income row's share and the order, from a settled record (read only).
 * @param {any} town
 * @param {Partial<typeof INCOME_SHARE_SETTINGS>} [given]
 * @returns {{ rows: Array<{ source: string, percentage: number }>, gone: string[] }}
 */
export function reckonIncomeShares(town, given = {}) {
  town = weighedRecord(town); // a place saved before the government left the list of powers is weighed as it was born
  const s = /** @type {typeof INCOME_SHARE_SETTINGS} */ ({ ...INCOME_SHARE_SETTINGS, ...given });
  const tier = String(town?.tier || '');
  const rows = /** @type {any[]} */ (town?.economicState?.incomeSources || []);
  if (!rows.length) return { rows: [], gone: [] };
  const factions = /** @type {any[]} */ (town?.powerStructure?.factions || []);
  const at = conditionsOf(town);
  const live = liveInstitutions(town);
  const byName = new Map(live.map((i) => [String(i?.name), i]));
  const crim = rows.find((r) => r?.isCriminal);
  // CRIME 3, step (ii) 2: the criminal row is held at THE TAKE (what the working criminal houses earn, never above the
  // opening), not at the share it was stored at; with no take it goes.
  const held = crim ? criminalTakeOf(town, s) : 0;
  const ownSum = rows.filter((r) => r?.institution && !r?.isCriminal).reduce((a, r) => a + (Number(r.percentage) || 0), 0);
  const cut = at.siege || at.roadPoor;
  const n = (/** @type {unknown} */ a) => (Array.isArray(a) ? a.length : 0);
  // the wares that only pass through are seated after the making weighs its income, so a record weighed again counts none of them either
  const eco = town?.economicState, sold = Array.isArray(eco?.primaryExports) ? withoutPassingWares(eco.primaryExports, eco, town?.config) : [];
  const passing = n(sold) + n(eco?.primaryImports);
  const middle = /** @type {Record<string, number>} */ (s.tradeMiddle)[tier] || 16;
  const tradeFactor = Math.min(s.tradeHigh, Math.max(s.tradeLow, detPow(passing / middle, s.tradeBend)));
  const backs = houseBacksOf(town);

  // each lawful line that is not an institution's own: its houses, its factors
  const lines = rows.filter((r) => !r?.isCriminal && !r?.institution).map((r) => {
    const source = String(r.source);
    const kind = incomeLineKind(source);
    /** @type {Array<{ name: string, working: number, size: number }>} */
    let houses = [];
    let chain = 1;
    let imported = false;
    let graded = false;
    if (kind === 'houses') {
      const ids = INCOME_LINE_HOUSES[/** @type {keyof typeof INCOME_LINE_HOUSES} */ (source)];
      houses = live.filter((i) => ids.includes(String(catalogIdForName(i?.name) || i?.catalogId || '')))
        .map((i) => ({ name: String(i.name), working: houseStateFactor(i, town), size: sizeCount(String(i.name), tier, s) }));
    } else if (kind === 'goods') {
      const g = chainGrade(source, town);
      if (g.grade && g.grade !== 'no-chain') {
        graded = true;
        imported = !!g.imported;
        chain = s.chainSteps[/** @type {'raw'|'worked'|'whole'|'sold'} */ (g.grade)] * (imported ? s.importLink : 1);
        houses = (g.houses || []).map((name) => ({ name, working: houseStateFactor(byName.get(name), town), size: sizeCount(name, tier, s) }));
      }
    }
    const trade = TRADE_LINES.includes(source);
    const gone = houses.length > 0 && houses.every((h) => !(h.working > 0));
    return { r, source, weight: Number(r.weight) || 0, houses, chain, imported, graded, trade, gone };
  });

  // A LINE GOES FIRST; full strength is reckoned among the lines that stay
  const stay = lines.filter((l) => !l.gone);
  const H = 100 - held - ownSum;
  const wsum = stay.reduce((a, l) => a + l.weight, 0) || 1;
  let toTrade = 0;
  const reckoned = stay.map((l) => {
    const full = (l.weight / wsum) * H;
    let pool = 1;
    if (l.houses.length) pool = poolCurve(l.houses.reduce((a, h) => a + h.size * (l.trade ? 1 : h.working), 0), s);
    let trade = 1;
    if (l.trade) {
      const best = l.houses.length ? Math.max(...l.houses.map((h) => h.working)) : 1;
      trade = tradeFactor * Math.min(best, cut ? s.cutOff : 1);
    }
    if (l.imported) toTrade += full * (l.chain / s.importLink) * (1 - s.importLink);
    const working = l.houses.map((h) => ({ name: h.name, count: h.size * h.working }));
    const lean = working.length ? counterpartOf(working, backs, factions).standing : null;
    return { l, full, w: full * pool * l.chain * trade, lean: lean === 'seat' ? s.leanSeat : lean === 'first' ? s.leanFirst : 0 };
  });
  // a link filled by import gives its part to the trade lines, by their weights, and to no other line
  const trades = reckoned.filter((x) => x.l.trade && x.w > 0);
  const tw = trades.reduce((a, x) => a + x.w, 0);
  if (tw > 0) for (const x of trades) x.w += toTrade * (x.w / tw);
  // the lean, in points of the share, each line's move held within the bound (bounded before the rounding)
  const pre = reckoned.reduce((a, x) => a + x.w, 0) || 1;
  const leaned = reckoned.reduce((a, x) => a + x.w * (1 + x.lean), 0) || 1;
  const inner = s.leanBound - 1;
  for (const x of reckoned) {
    const before = (x.w / pre) * H;
    const after = ((x.w * (1 + x.lean)) / leaned) * H;
    x.w = before + Math.max(-inner, Math.min(inner, after - before));
  }
  // floors and ceilings, on the weights
  for (let pass = 0; pass < 4; pass += 1) {
    const tot = reckoned.reduce((a, x) => a + x.w, 0) || 1;
    let changed = false;
    for (const x of reckoned) {
      const share = (x.w / tot) * H;
      const cap = Math.max(s.ceiling, x.full);
      if (share < s.floor) { x.w = (s.floor / H) * tot * ABOVE_FLOOR; changed = true; }
      else if (x.full < s.nearlyOnly && share > cap + 1e-9) { x.w = (cap / H) * tot; changed = true; }
    }
    if (!changed) break;
  }
  const tot = reckoned.reduce((a, x) => a + x.w, 0) || 1;
  // shared by the making's own sharer: the criminal row held; an institution's own line at its share
  const list = [
    ...reckoned.map((x) => ({ source: x.l.source, weight: (x.w / tot) * H, percentage: 0, isCriminal: false })),
    ...rows.filter((r) => r?.institution && !r?.isCriminal).map((r) => ({ source: String(r.source), weight: Number(r.percentage) || 0, percentage: 0, isCriminal: false })),
    ...rows.filter((r) => r?.isCriminal && held > 0).map((r) => ({ source: String(r.source), weight: 0, percentage: held, isCriminal: true })),
  ];
  // one fixed order before the sharer and for ties after it (the line's name by codepoint), so the answer never
  // depends on the order the rows were handed in: laid twice equals laid once
  const byLine = (/** @type {{ source: string }} */ a, /** @type {{ source: string }} */ b) => (a.source < b.source ? -1 : a.source > b.source ? 1 : 0);
  list.sort(byLine);
  shareIncomeRows(list, held);
  list.sort((a, b) => b.percentage - a.percentage || byLine(a, b));
  return { rows: list.map((x) => ({ source: x.source, percentage: x.percentage })), gone: [...lines.filter((l) => l.gone).map((l) => l.source), ...(crim && !(held > 0) ? [String(crim.source)] : [])] };
}

/**
 * HOW FAR A CRIMINAL HOUSE WORKS (CRIME 3, step (ii) 3, as SIEGE 1 changes it; the owner's word of 02:36 UTC on
 * 2026-12-22: "the underground market in a cornered market has more opportunity to grow"). UNDER A SIEGE every criminal
 * house works at least as in peace: neither the siege nor a chain it breaks stops one, and a smuggling house works more
 * (`SMUGGLING_TUNING.siegeWork`). ON A ROAD CUT OFF a smuggling house works a part (`cutRoadWork`), never nothing. In
 * peace a criminal house whose chain is impaired or broken earns nothing.
 * @param {any} inst a live criminal house @param {any} town
 */
export function criminalHouseWorking(inst, town) {
  const at = conditionsOf(town);
  const name = String(inst?.name || '');
  const smuggler = namesSmugglingHouse(name);
  const road = smuggler && at.roadPoor ? SMUGGLING_TUNING.cutRoadWork : 1;
  if (at.siege) return workingOf(name, { ...at, siege: false }, WEIGHT_SETTINGS).working * road * (smuggler ? SMUGGLING_TUNING.siegeWork : 1);
  const chains = /** @type {any[]} */ (town?.economicState?.activeChains || []);
  if (chains.some((c) => (c?.processingInstitutions || []).includes(name) && (c?.status === 'impaired' || c?.status === 'broken'))) return 0;
  return houseStateFactor(inst, town) * road;
}

/**
 * THE TAKE (CRIME 3; the design of AB-5 point 4 (c)): what the working criminal houses earn, reckoned as any working
 * house's line is: the opening (the shadow figure the record holds) as the line's full strength, times the pool of the
 * live criminal houses (each counted by its size against the town and by how far it works, `criminalHouseWorking`),
 * NEVER ABOVE THE OPENING, whether or not a line prints. A siege raises the opening and stops no criminal house, so the
 * take under one is never less than in peace (SIEGE 1). Read from the record only. Whole points. Read by the road
 * (`criminalPower.js :: criminalRoadOf`) and by the reckoner, which holds the criminal row at it (step (ii) 2).
 * @param {any} town @param {typeof INCOME_SHARE_SETTINGS} [s]
 */
export function criminalTakeOf(town, s = INCOME_SHARE_SETTINGS) {
  const opening = Math.max(0, Math.min(100, Number(town?.economicState?.safetyProfile?.blackMarketCapture) || 0));
  const tier = String(town?.tier || '');
  const count = liveInstitutions(town).filter((i) => isCriminalInstitution(/** @type {any} */ (i)))
    .reduce((a, i) => a + sizeCount(String(i.name), tier, s) * criminalHouseWorking(i, town), 0);
  return Math.round(Math.min(opening, opening * poolCurve(count, s)));
}
