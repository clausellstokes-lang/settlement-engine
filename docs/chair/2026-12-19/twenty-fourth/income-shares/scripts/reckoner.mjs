// INCOME SHARES 1, M-INC: THE PROTOTYPE RECKONER (not under src/, not wired). One pure function over a town's final
// record, read only, answering the lawful income rows' weights, with every figure in ONE frozen table (R1). It draws
// nothing, holds no store and writes nothing it is handed. The rows are then shared by the making's own
// `shareIncomeRows` with the criminal row HELD at its stored share (R9), and sorted as the rule of weight sorts today.
//
// Two private readings are spelt here for the prototype ALONE, each named in the measure as a thing the build must
// import and not re-spell: `leadOf` (townWeight.js, not exported) and the open-standing test of the place leaf
// (rulerPlace.js `countsOpenly`, not exported). Everything else is imported from the tree.
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
const { INCOME_LINE_HOUSES } = await imp('src/domain/townEdit/weightIncomeLines.js');
const { sizesFromTown } = await imp('src/domain/townEdit/weightSizes.js');
const { conditionsOf, workingOf } = await imp('src/domain/townEdit/weightWorking.js');
const { weighTown, WEIGHT_SETTINGS } = await imp('src/domain/townEdit/townWeight.js');
const { houseStateFactor } = await imp('src/domain/institutions/houseState.js');
const { liveInstitutions } = await imp('src/domain/institutions/institutionRoster.js');
const { catalogIdForName } = await imp('src/data/institutionalCatalog.js');
const { backingRowFor } = await imp('src/data/institutionBacking.js');
const { factionArchetype, FACTION_ARCHETYPES } = await imp('src/domain/factionArchetypes.js');
const { shareIncomeRows } = await imp('src/generators/economy/incomeLineSiblings.js');

/** THE ONE TABLE OF SETTINGS (R1): every figure of the rule; proposed from the measure, ruled by the chair. */
export const INCOME_SHARE_SETTINGS = Object.freeze({
  // (R3) a house's size against the town: below by k sizes counts belowStep^k; above by k counts aboveCount[k]
  belowStep: 0.5,
  aboveCount: Object.freeze([1, 2, 3, 4]),
  // (R3) the pool's one curve: x up to 1 counts as x; past 1, 1 + poolBend * ln(x) (each further house adds less)
  poolBend: 0.2,
  // (R4) the four steps of a chain, and a link filled by import
  chainSteps: Object.freeze({ raw: 0.55, worked: 0.8, whole: 1.0, sold: 1.2 }),
  importLink: 0.85,
  // (R5) what passes: (passing / the size's middle) ^ tradeBend, held between tradeLow and tradeHigh
  tradeBend: 0.5, tradeLow: 0.6, tradeHigh: 1.4,
  tradeMiddle: Object.freeze({ thorp: 4, hamlet: 7, village: 9, town: 19, city: 28, metropolis: 31 }), // the corpus's middle town
  transitWeight: 2,
  // (R5) a town cut off: the road's part of a trade line keeps this much (the lower of this and its houses' working)
  cutOff: 0.3,
  // (R7) the power lean: seat, first without the seat, suppressed; and the bound in points of share
  leanSeat: 0.06, leanFirst: 0.03, leanSuppressed: -0.03, leanBound: 3,
  // (R9) floors and ceilings in points of the lawful hundred; a line is "nearly the only one" at or past `nearlyOnly`
  floor: 2, ceiling: 60, nearlyOnly: 80,
});

/** (R4) The goods lines and their chains (proposed; a setting of the table's generating script in the build). */
export const GOODS_LINE_CHAINS = Object.freeze({
  'Grain Sales': { chains: ['grain', 'food_processing', 'brewing'], sold: /grain|flour|cereal|bread|ale|beer/i },
  'Wool & Textile Trade': { chains: ['textiles', 'textile_finishing'], sold: /wool|cloth|textile/i },
  'Iron & Metalwork': { chains: ['iron', 'smelting', 'weapons_armor', 'precious_metals_mining', 'petty_mining'], sold: /iron|ore|metal|steel|tools|arms|weapon|armou?r|coal|silver|gold/i },
  'Iron Ore Sales': { chains: ['iron', 'smelting', 'petty_mining'], sold: /iron|\bore\b/i },
  'Coal Sales': { chains: ['fuel', 'petty_mining'], sold: /^coal\b/i },
  'Precious Metal Sales': { chains: ['precious_metals_mining'], sold: /silver|gold|precious/i },
  'Timber Trade': { chains: ['timber', 'mountain_timber_harvest'], sold: /timber|lumber|plank/i },
  'Fish & Maritime Produce': { chains: ['fishing', 'fish_processing', 'coastal_fishing'], sold: /fish|herring|seafood/i },
  'Fish & Preserved Produce': { chains: ['fishing', 'fish_processing', 'river_fishing'], sold: /fish|herring|seafood/i },
  'Salt Sales': { chains: ['salt', 'salt_works'], sold: /salt/i },
  'Stone Quarrying': { chains: ['stone', 'ceramics_brick'], sold: /stone|marble|granite|slate|brick/i },
  'Building Stone Sales': { chains: ['stone'], sold: /stone|marble|granite/i },
  'Clay Sales': { chains: ['ceramics_brick', 'clay'], sold: /\bclay\b|potter|brick/i },
});

/** (R5) The trade lines. */
export const TRADE_LINES = Object.freeze(['Market Taxes', 'Magical Trade Revenue', 'Port Duties', 'River Tolls', 'Toll Revenue', 'Gate Tolls', 'Entrepôt Trade', 'International Commerce']);

const ln = Math.log;
export const poolCurve = (x, s) => (x <= 0 ? 0 : x <= 1 ? x : 1 + s.poolBend * ln(x));

/** (R3) a house's size count against the town. */
export function sizeCount(name, tier, s) {
  const z = sizesFromTown(name, tier);
  if (!z) return 1;
  if (z.above > 0) return s.aboveCount[Math.min(z.above, s.aboveCount.length - 1)];
  if (z.below > 0) return s.belowStep ** z.below;
  return 1;
}

/** PROTOTYPE ONLY: townWeight.js's private `leadOf`, the same three lines (the build imports it once exported). */
function leadOf(factions, kind) {
  if (kind === 'government') { const g = factions.find((f) => f?.isGoverning); if (g) return g; }
  let best = null;
  for (const f of factions) { if (factionArchetype(f) !== kind) continue; if (!best || (Number(f.power) || 0) > (Number(best.power) || 0)) best = f; }
  return best;
}
/** PROTOTYPE ONLY: rulerPlace.js's private `countsOpenly` (the build imports it once exported). */
function countsOpenly(power) {
  if (!power || typeof power !== 'object') return false;
  if (power.hidden === true) return false;
  return factionArchetype(power) !== FACTION_ARCHETYPES.CRIMINAL;
}

/** Marks on a power's row that say it is put down (measured: see the measure's (f)). */
export const isSuppressed = (f) => f?.suppressed === true || f?.captureState === 'suppressed' || /suppress|outlaw|banned|driven underground/i.test(String(f?.modifier || ''));

/** (R7) the standing of the power a set of houses backs: 'seat' | 'first' | 'suppressed' | null, and why. */
export function standingOf(houses, factions) {
  const byKind = new Map();
  for (const h of houses) {
    const row = backingRowFor(h.name);
    for (const [kind, share] of Object.entries(row?.shares || {})) byKind.set(kind, (byKind.get(kind) || 0) + Number(share) * h.count);
  }
  if (!byKind.size) return { standing: null, kind: null, power: null };
  const kind = [...byKind.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0];
  const power = leadOf(factions, kind);
  if (!power || !countsOpenly(power)) return { standing: null, kind, power: power ? '(not open)' : null };
  if (isSuppressed(power)) return { standing: 'suppressed', kind, power: power.faction };
  if (power.isGoverning) return { standing: 'seat', kind, power: power.faction };
  const open = factions.filter((f) => countsOpenly(f) && !f.isGoverning).sort((a, b) => (Number(b.power) || 0) - (Number(a.power) || 0));
  if (open[0] === power) return { standing: 'first', kind, power: power.faction };
  return { standing: null, kind, power: power.faction };
}

/** (R4) a goods line's grade from the chain record the making holds. */
export function chainGrade(source, town) {
  const spec = GOODS_LINE_CHAINS[source];
  if (!spec) return { grade: null };
  const chains = (town.economicState?.activeChains || []).filter((c) => spec.chains.includes(String(c.chainId)));
  if (!chains.length) return { grade: 'no-chain', houses: [] };
  const live = new Set(liveInstitutions(town).map((i) => String(i.name)));
  const houses = [...new Set(chains.flatMap((c) => (c.processingInstitutions || []).filter((n) => live.has(String(n)))))];
  const raw = chains.some((c) => c.resourceActive === true);
  const worked = houses.length > 0;
  const missing = chains.some((c) => Array.isArray(c.upstreamMissing) && c.upstreamMissing.length);
  const exportsList = (town.economicState?.primaryExports || []).map((x) => (typeof x === 'object' ? x.product || x.chain || '' : String(x)));
  const sold = chains.some((c) => c.exportable) && exportsList.some((x) => spec.sold.test(x));
  const imported = worked && (!raw || missing);
  const grade = !worked ? 'raw' : imported ? 'worked' : sold ? 'sold' : 'whole';
  return { grade, imported, houses, raw, worked, missing, sold };
}

/** (R5) what passes: goods sold away, inputs brought in, goods in transit. */
export function passingOf(town, s) {
  const e = town.economicState || {};
  const n = (a) => (Array.isArray(a) ? a.length : 0);
  return n(e.primaryExports) + n(e.primaryImports) + s.transitWeight * n(e.transit);
}

/**
 * THE RECKONER. Answers each income row with its new weight in points of the lawful hundred (the criminal row held).
 * @param {any} town the final record (read only)
 * @param {Partial<typeof INCOME_SHARE_SETTINGS>} [given]
 */
export function reckonIncome(town, given = {}) {
  const s = { ...INCOME_SHARE_SETTINGS, ...given };
  const tier = String(town?.tier || '');
  const rows = /** @type {any[]} */ (town?.economicState?.incomeSources || []);
  const factions = town?.powerStructure?.factions || [];
  const at = conditionsOf(town);
  const live = liveInstitutions(town);
  const crim = rows.find((r) => r.isCriminal);
  const held = crim ? Number(crim.percentage) || 0 : 0;
  // R8: start from each line's stored weight (today's set figure times the town's one multiplier), so the rule of
  // weight's income part is not stacked; a line of an institution's own keeps the rule of weight's own figure.
  const lawful = rows.filter((r) => !r.isCriminal && !r.institution);
  const wsum = lawful.reduce((a, r) => a + (Number(r.weight) || 0), 0) || 1;
  const cut = at.siege || at.roadPoor;
  const passing = passingOf(town, s);
  const tradeFactor = Math.min(s.tradeHigh, Math.max(s.tradeLow, (passing / (s.tradeMiddle[tier] || 16)) ** s.tradeBend));
  let givenToTrade = 0;
  const out = lawful.map((r) => {
    const source = String(r.source);
    const full = ((Number(r.weight) || 0) / wsum) * (100 - held);
    const f = { pool: 1, chain: 1, trade: 1, lean: 0, grade: null, standing: null, houses: 0, why: '' };
    let houses = [];
    const ids = INCOME_LINE_HOUSES[source];
    const goods = GOODS_LINE_CHAINS[source];
    if (ids) {
      houses = live.filter((i) => ids.includes(String(catalogIdForName(i.name) || i.catalogId || '')))
        .map((i) => ({ name: String(i.name), working: houseStateFactor(i, town), size: sizeCount(String(i.name), tier, s) }));
    } else if (goods) {
      const g = chainGrade(source, town);
      f.grade = g.grade;
      if (g.grade && g.grade !== 'no-chain') {
        f.chain = s.chainSteps[g.grade] * (g.imported ? s.importLink : 1);
        if (g.imported) givenToTrade += full * s.chainSteps[g.grade] * (1 - s.importLink);
        const byName = new Map(live.map((i) => [String(i.name), i]));
        houses = g.houses.map((n) => ({ name: n, working: houseStateFactor(byName.get(n), town), size: sizeCount(n, tier, s) }));
      }
    }
    const isTrade = TRADE_LINES.includes(source);
    if (houses.length) {
      f.houses = houses.length;
      // a trade line's houses count by size alone; its cut is laid once below (R5/R8: not twice)
      const x = houses.reduce((a, h) => a + h.size * (isTrade ? 1 : h.working), 0);
      f.pool = poolCurve(x, s);
      if (isTrade) f.bestWorking = Math.max(...houses.map((h) => h.working));
    } else if (goods && f.grade && f.grade !== 'no-chain') {
      f.pool = 1; // raw only: the ground is the pool
    }
    if (isTrade) {
      f.trade = tradeFactor;
      const worst = Math.min(f.bestWorking ?? 1, cut ? s.cutOff : 1);
      f.trade *= worst;
    }
    if (houses.length) {
      const st = standingOf(houses.map((h) => ({ name: h.name, count: h.size * h.working })), factions);
      f.standing = st.standing; f.leanPower = st.power; f.leanKind = st.kind;
      f.lean = st.standing === 'seat' ? s.leanSeat : st.standing === 'first' ? s.leanFirst : st.standing === 'suppressed' ? s.leanSuppressed : 0;
    }
    return { source, row: r, full, f, w: full * f.pool * f.chain * f.trade };
  });
  // R4: the part a link filled by import gives up goes to the trade lines (in proportion to their weights), to no other
  const trades = out.filter((o) => TRADE_LINES.includes(o.source) && o.w > 0);
  const tw = trades.reduce((a, o) => a + o.w, 0);
  if (tw > 0) for (const o of trades) o.w += givenToTrade * (o.w / tw);
  // R7: the lean, the smallest of the four, applied last in points of the lawful share, each line's move held within
  // the bound (one point of it kept for the sharer's rounding, so the printed share moves by `leanBound` at most)
  const H = 100 - held;
  const preTotal = out.reduce((a, o) => a + o.w, 0) || 1;
  const leaned = out.reduce((a, o) => a + o.w * (1 + o.f.lean), 0) || 1;
  const inner = s.leanBound - 1;
  for (const o of out) {
    const before = (o.w / preTotal) * H;
    const after = ((o.w * (1 + o.f.lean)) / leaned) * H;
    o.w = before + Math.max(-inner, Math.min(inner, after - before));
  }
  // R3: no working house, no line (only where its houses stand and none works)
  for (const o of out) if (o.f.houses > 0 && o.w <= 0) o.gone = true;
  // R9: floors and ceilings on the weights, in points of the lawful share
  const kept = out.filter((o) => !o.gone);
  for (let pass = 0; pass < 4; pass += 1) {
    const tot = kept.reduce((a, o) => a + o.w, 0) || 1;
    const lawfulHundred = 100 - held;
    let changed = false;
    for (const o of kept) {
      const share = (o.w / tot) * lawfulHundred;
      if (share < s.floor) { o.w = (s.floor / lawfulHundred) * tot * 1.02; changed = true; }
      // the ceiling holds back only what the rule ADDS: a line never passes the larger of the ceiling and its own
      // full-strength share; a line already at `nearlyOnly` or more at full strength is nearly the only one and rises freely
      else if (o.full < s.nearlyOnly && share > Math.max(s.ceiling, o.full) + 1e-9) { o.w = (Math.max(s.ceiling, o.full) / lawfulHundred) * tot; changed = true; }
    }
    if (!changed) break;
  }
  // the institutions' own lines, as the rule of weight makes them today (R8: their weight enters once, there)
  const own = rows.filter((r) => r.institution && !r.isCriminal).map((r) => ({ source: String(r.source), row: r, w: (weighTown(town).institutions.find((x) => x.name === r.institution)?.incomeWeight || 0), f: { own: true } }));
  return { held, lines: [...kept, ...own], gone: out.filter((o) => o.gone), tradeFactor, passing };
}

/** The rows as they would stand: shared by the making's own sharer, the criminal row held; today's order rule. */
export function rowsAfter(town, given = {}) {
  const r = reckonIncome(town, given);
  const rows = /** @type {any[]} */ (town?.economicState?.incomeSources || []);
  const list = [...r.lines.map((o) => ({ source: o.source, weight: Math.max(0, o.w), percentage: 0, isCriminal: false, i: rows.indexOf(o.row) })),
    ...rows.filter((x) => x.isCriminal).map((x) => ({ source: String(x.source), weight: 0, percentage: x.percentage, isCriminal: true, i: rows.indexOf(x) }))];
  shareIncomeRows(list, r.held);
  return { rows: list.sort((a, b) => b.percentage - a.percentage || a.i - b.i).map(({ source, percentage, isCriminal }) => ({ source, percentage, ...(isCriminal ? { isCriminal } : {}) })), r };
}
