/**
 * domain/townEdit/townWeight.js: THE RULE OF WEIGHT (TOWN WEIGHT 1): what an institution larger than its town does to
 * the town's powers and incomes, and what an institution that is not working takes out. The chair's rule of Z-9
 * point 8 as corrected by its ruling of 21:05 UTC on 2026-12-18, the owner's to strike, NOT YET LAID INTO THE
 * SIMULATOR: this function stands outside the simulator's run, draws nothing and changes nothing it is handed.
 *
 * POWER. The town's own powers hold 100 between them as the simulator gives them. An institution too big for the town
 * weighs by how many sizes it stands above (one 25, two 75, three or more 150, the ceiling 150), times its political
 * weight from the backing catalogue (0 to 3, in thirds; `data/institutionBacking.js`), times how far it works
 * (`weightWorking.js`). One size too big, or any size where it backs the government alone ("public works to the
 * seat"): its weight goes to the powers it backs, split by the backing's shares (a share whose kind the town lacks goes
 * to the row's fallback kind, and where that is lacking too, to a power of its own). Two sizes or more otherwise: a
 * power of its own, named for it, under its own person. Every share is then worked out again to 100 by the largest
 * remainder. UNDER THE GOVERNMENTS' OWN LAW (a record that names its seat) no institution is a power: every major power it backs stands
 * (`seat/majorPowers.js`; the owner, 2026-12-23), so its weight goes to them whatever its size, and Barracks strengthen the Military.
 * INCOME. Each line the simulator makes for a kind of house (`weightIncomeLines.js`, by catalogue id) follows how far
 * the best-working house of that kind in the town works. An institution too big for the town adds its size weight
 * times the share of its backing that trades (merchant, craft, criminal, arcane) times how far it works: to the line
 * the simulator already makes for its kind where the town has one, else to a line of its own; a public work adds no
 * line. The lines are then worked out again to 100.
 * THE STOPS: too small weighs nothing; in a ladder only the larger form weighs; no institution weighs twice;
 * ROAD CLOSED (`roadBacking`): a house that does not work backs no power, one that half works backs by half.
 * prosperity moves one step at most, once (from the town without the institutions where the caller gives it); the
 * order of the institutions never matters; taking one out puts every figure back exactly.
 *
 * FOR THE MERGER: `src/domain/townEdit/` is shared with TOWN PEOPLE 1 and TOWN FIT 1; this lane's files say "weight".
 */
import { backingRowFor } from '../../data/institutionBacking.js';
import { institutionLadderEvicts } from '../../data/institutionLadders.js';
import { factionArchetype } from '../factionArchetypes.js';
import { PROSPERITY_LABELS } from '../prosperityRank.js';
import { sizesFromTown } from './weightSizes.js';
import { STATE_FACTORS, conditionsOf, workingOf } from './weightWorking.js';
import { INCOME_LINE_HOUSES } from './weightIncomeLines.js';
import { catalogIdForName } from '../../data/institutionalCatalog.js';

/**
 * @typedef {Object} WeightSettings
 * @property {ReadonlyArray<number>} bySize  the weight at 0, 1, 2 and 3 or more sizes above the town
 * @property {number} ceiling                no institution weighs more
 * @property {number} poorRoadFactor         how far a house that depends on trade works on a poor or closed road
 * @property {number} [siegeFactor]          ... under siege
 * @property {number} [plagueFactor]         ... under plague
 * @property {number} [occupiedFactor]       ... occupied
 * @property {boolean} [passersNeedRoad]     whether `LIVES_ON_PASSERS` works by that factor on a poor road too
 * @property {'own' | 'governing'} [lackingKind]  where a one-size share goes when the town lacks its kind and the
 *                                            fallback's: a power of the institution's own, or the governing power
 * @property {boolean} [politicalWeight]     whether the size weight is scaled by the backing catalogue's political
 *                                            weight (0 to 3, read as a third each); a house of no weight weighs nothing
 * @property {boolean} [roadBacking]         on a poor or closed road, a house that does not work backs no power, one that
 *                                            half works backs by half (the chair's ruling of 21:36 UTC, C)
 * @property {boolean} [civicToSeat]         whether an institution two sizes or more too big that backs only the
 *                                            government feeds the governing power instead of a power of its own
 */

/** @type {Readonly<WeightSettings>} */
export const WEIGHT_SETTINGS = Object.freeze({
  bySize: Object.freeze([0, 25, 75, 150]),
  ceiling: 150,
  poorRoadFactor: 0.5,
  siegeFactor: 0,
  plagueFactor: STATE_FACTORS.plague,
  occupiedFactor: STATE_FACTORS.occupied,
  passersNeedRoad: true,
  lackingKind: 'own',
  politicalWeight: true,
  civicToSeat: true,
  roadBacking: true,
});

/** The kinds of backing that trade, whose share of a house's backing carries its income weight (fault 4). */
const TRADING_KINDS = Object.freeze(['merchant', 'craft', 'criminal', 'arcane']);

const codepoint = (/** @type {string} */ a, /** @type {string} */ b) => (a < b ? -1 : a > b ? 1 : 0);

/**
 * Integer shares summing to exactly 100 by the largest remainder. Ties go to the larger exact share, then to the
 * earlier name by codepoint, so no order of entry decides. Pure.
 * @template {{ name: string, raw: number }} T
 * @param {ReadonlyArray<T>} entries
 * @returns {Array<T & { share: number }>}
 */
function shareTo100(entries) {
  const total = entries.reduce((s, e) => s + Math.max(0, e.raw), 0);
  if (total <= 0) return entries.map((e) => ({ ...e, share: 0 }));
  const rows = entries.map((e) => {
    const exact = (Math.max(0, e.raw) / total) * 100;
    return { e, exact, share: Math.floor(exact) };
  });
  let left = 100 - rows.reduce((s, r) => s + r.share, 0);
  [...rows]
    .sort((a, b) => (b.exact - b.share) - (a.exact - a.share) || b.exact - a.exact || codepoint(a.e.name, b.e.name))
    .forEach((r) => { if (left > 0) { r.share += 1; left -= 1; } });
  return rows.map((r) => ({ ...r.e, share: r.share }));
}

/**
 * The power of the town that leads a kind: the governing power for the government's share, else the largest power of
 * that kind (the first in the town's order on a tie). Null where the town holds none.
 * @param {ReadonlyArray<any>} factions
 * @param {string} kind
 * @returns {string | null}
 */
function leadOf(factions, kind) {
  if (kind === 'government') {
    const governing = factions.find((f) => f?.isGoverning);
    if (governing) return String(governing.faction);
  }
  let best = /** @type {any} */ (null);
  for (const f of factions) {
    if (factionArchetype(f) !== kind) continue;
    if (!best || (Number(f.power) || 0) > (Number(best.power) || 0)) best = f;
  }
  return best ? String(best.faction) : null;
}

/**
 * @param {any} town  a town record: `tier`, `institutions`, `powerStructure.factions`, `economicState.incomeSources`
 *                    and `.prosperity`, `config` (route, resources, crises), `npcs` (read only)
 * @param {Partial<WeightSettings>} [given]  settings other than `WEIGHT_SETTINGS`, for the owner's tables
 * @param {{ prosperityWithout?: string | null }} [options]  the prosperity of the town without its too-big
 *                    institutions, where known: the one step is counted from it, so the simulator's own move and the
 *                    rule's never add
 */
export function weighTown(town, given = {}, options = {}) {
  const settings = { ...WEIGHT_SETTINGS, ...given };
  const tier = String(town?.tier || '');
  const at = conditionsOf(town);
  const factions = /** @type {ReadonlyArray<any>} */ (town?.powerStructure?.factions || []);
  const lines = /** @type {ReadonlyArray<any>} */ (town?.economicState?.incomeSources || []);
  const npcs = /** @type {ReadonlyArray<any>} */ (town?.npcs || []);
  const personOf = (/** @type {string} */ name) => {
    const ids = npcs.filter((n) => (n?.institution?.key ?? n?.institution) === name).map((n) => String(n.id)).sort(codepoint);
    return ids[0] ?? null;
  };

  // Each name once, in codepoint order: no institution weighs twice, and no order of adding decides.
  const names = [...new Set(at.institutions.map((i) => String(i?.name || '')).filter(Boolean))].sort(codepoint);
  const rows = names.map((name) => {
    const sizes = sizesFromTown(name, tier);
    const above = sizes?.above ?? 0;
    const sizeWeight = above > 0 ? Math.min(settings.bySize[Math.min(above, settings.bySize.length - 1)] ?? 0, settings.ceiling) : 0;
    const backing = backingRowFor(name);
    const political = settings.politicalWeight ? (Number(backing?.weight) || 0) / 3 : 1;
    const trades = Object.entries(backing?.shares || {}).reduce((s, [kind, share]) => s + (TRADING_KINDS.includes(kind) ? Number(share) : 0), 0);
    const { working, reason } = workingOf(name, at, settings);
    return {
      name, id: catalogIdForName(name) ?? null, sizesAbove: above, sizesBelow: sizes?.below ?? 0, sizeWeight,
      working, workingReason: reason,
      powerWeight: sizeWeight * political * working,
      incomeWeight: sizeWeight * trades * working,
      countedApart: sizes ? /** @type {string|null} */ (null) : 'not-in-catalogue',
    };
  });
  // In a ladder only the larger form weighs.
  for (const row of rows) {
    if (row.sizeWeight > 0 && rows.some((g) => g !== row && g.sizeWeight > 0 && institutionLadderEvicts(g.name, row.name))) {
      row.powerWeight = 0;
      row.incomeWeight = 0;
      row.countedApart = 'larger-form-stands';
    }
  }
  const weighing = rows.filter((r) => r.powerWeight > 0);

  // The powers: the town's own, plus each weight where it goes.
  const raw = new Map(factions.map((f) => [String(f.faction), Number(f.power) || 0]));
  // C (the road closed alone): each house's slice of the power it backs (its political weight times its share, over the
  // town's whole backing); a house that does not work by the road backs no power, one that half works backs by half.
  let roadMoved = false;
  if (settings.roadBacking && at.roadPoor) {
    const byRoad = { ...at, siege: false, plague: false, occupied: false };
    /** @type {Array<{ name: string, to: string, w: number }>} */
    const slices = [];
    for (const r of rows) {
      const row = backingRowFor(r.name);
      if (!row) continue;
      for (const [kind, share] of Object.entries(row.shares || {})) {
        const to = leadOf(factions, kind) ?? (row.fallback ? leadOf(factions, row.fallback) : null);
        if (to) slices.push({ name: r.name, to, w: (Number(row.weight) || 0) * Number(share) });
      }
    }
    const whole = slices.reduce((s, x) => s + x.w, 0);
    for (const x of slices) {
      const lost = (1 - workingOf(x.name, byRoad, settings).working) * (whole > 0 ? (100 * x.w) / whole : 0);
      if (lost > 0) { raw.set(x.to, Math.max(0, (raw.get(x.to) || 0) - lost)); roadMoved = true; }
    }
  }
  /** @type {Map<string, number>} */
  const own = new Map();
  const everyPower = Boolean(town?.powerStructure?.seat);
  for (const r of weighing) {
    const civic = settings.civicToSeat && Object.keys(backingRowFor(r.name)?.shares || {}).join() === 'government';
    /** @type {Array<[string, number]>} */
    const parts = r.sizesAbove === 1 || civic || everyPower
      ? Object.entries(backingRowFor(r.name)?.shares || {}).map(([kind, share]) => [kind, Number(share) * r.powerWeight])
      : [];
    if (!parts.length) { own.set(r.name, (own.get(r.name) || 0) + r.powerWeight); continue; }
    const fallback = backingRowFor(r.name)?.fallback;
    for (const [kind, w] of parts) {
      const to = leadOf(factions, kind) ?? (fallback ? leadOf(factions, fallback) : null)
        ?? (settings.lackingKind === 'governing' ? leadOf(factions, 'government') : null);
      if (to) raw.set(to, (raw.get(to) || 0) + w);
      else own.set(r.name, (own.get(r.name) || 0) + w);
    }
  }
  const powerEntries = [
    ...factions.map((f) => ({ name: String(f.faction), raw: raw.get(String(f.faction)) || 0, own: false })),
    ...[...own.entries()].sort((a, b) => codepoint(a[0], b[0])).map(([name, w]) => ({ name, raw: w, own: true })),
  ];
  const reshared = weighing.length > 0 || roadMoved;
  const powersShared = reshared ? shareTo100(powerEntries) : powerEntries.map((e) => ({ ...e, share: e.raw }));
  const powers = powersShared
    .map((e, i) => ({ e, i }))
    .sort((a, b) => (reshared ? b.e.share - a.e.share : 0) || a.i - b.i)
    .map(({ e }) => (e.own
      ? { faction: e.name, power: e.share, own: true, institution: e.name, person: personOf(e.name) }
      : { faction: e.name, power: e.share }));

  // The incomes: each line of a kind of house follows its best-working house; each too-big house joins its kind's
  // line where the town has one, else takes a line of its own.
  let moved = false;
  const incomeEntries = lines.map((l) => {
    const source = String(l.source);
    const kinds = INCOME_LINE_HOUSES[source];
    const houses = kinds ? rows.filter((r) => r.id && kinds.includes(r.id)) : [];
    const factor = houses.length ? Math.max(...houses.map((h) => h.working)) : 1;
    if (factor !== 1) moved = true;
    return { name: source, raw: (Number(l.percentage) || 0) * factor, institution: /** @type {string|null} */ (null), factor };
  });
  for (const r of rows.filter((x) => x.incomeWeight > 0)) {
    moved = true;
    const line = incomeEntries.find((e) => !e.institution && r.id && (INCOME_LINE_HOUSES[e.name] || []).includes(r.id));
    if (line) line.raw += r.incomeWeight;
    else incomeEntries.push({ name: r.name, raw: r.incomeWeight, institution: r.name, factor: 1 });
  }
  const incomes = moved
    ? shareTo100(incomeEntries)
      .map((e, i) => ({ e, i }))
      .filter(({ e }) => e.share > 0 || e.raw > 0)
      .sort((a, b) => b.e.share - a.e.share || a.i - b.i)
      .map(({ e }) => (e.institution ? { source: e.name, percentage: e.share, institution: e.institution } : { source: e.name, percentage: e.share }))
    : lines.map((l) => ({ source: String(l.source), percentage: Number(l.percentage) || 0 }));

  // Prosperity: one step at most, once, from the town without them where the caller knows it.
  const before = town?.economicState?.prosperity ?? null;
  const from = options.prosperityWithout ?? before;
  const rank = PROSPERITY_LABELS.indexOf(/** @type {any} */ (from));
  const after = weighing.length && rank >= 0 ? PROSPERITY_LABELS[Math.min(rank + 1, PROSPERITY_LABELS.length - 1)] : before;

  return { institutions: rows, powers, incomes, prosperity: { before, after }, settings };
}
