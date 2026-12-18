/**
 * domain/townEdit/townWeight.js: THE RULE OF WEIGHT (TOWN WEIGHT 1, W1): what an institution larger than its town
 * does to the town's powers and incomes. The chair's position of Z-9 point 8, the owner's to strike, NOT YET LAID
 * INTO THE SIMULATOR: this function stands outside the simulator's run, draws nothing and changes nothing it is
 * handed. A town record in; out, for each institution, its sizes, its size weight, how far it works and why, and its
 * weight; the powers after, to 100; the incomes after, to 100; the prosperity before and after.
 *
 * THE RULE. The town's own powers hold 100 between them as the simulator gives them. An institution too big for the
 * town weighs by how many sizes it stands above: one size 25, two 75, three or more 150, the ceiling 150
 * (`WEIGHT_SETTINGS`). One size too big: its weight goes to the power it backs (the backing catalogue the Compendium
 * prints, `data/institutionBacking.js`, split by its shares; a share whose kind of power the town lacks goes to the
 * row's fallback kind, and where that is lacking too, to a power of the institution's own). Two sizes or more: a power
 * of its own, named for the institution, under the institution's own person. Then every share is worked out again to
 * 100 by the largest remainder. Income the same way with the same weights: a line of the institution's own among the
 * town's incomes. Too small: it weighs nothing. THE STOPS: in a ladder only the larger form weighs; no institution
 * weighs twice; prosperity moves one step at most, once; the order of the institutions never matters; taking one out
 * puts every figure back exactly (the function reads only what it is handed). IN OPERATION: a weight is the size
 * weight times how far the institution works (`weightWorking.js`).
 *
 * FOR THE MERGER: `src/domain/townEdit/` is shared with TOWN PEOPLE 1 and TOWN FIT 1; this lane's files say "weight".
 */
import { backingRowFor } from '../../data/institutionBacking.js';
import { institutionLadderEvicts } from '../../data/institutionLadders.js';
import { factionArchetype } from '../factionArchetypes.js';
import { PROSPERITY_LABELS } from '../prosperityRank.js';
import { sizesFromTown } from './weightSizes.js';
import { conditionsOf, workingOf } from './weightWorking.js';

/**
 * @typedef {Object} WeightSettings
 * @property {ReadonlyArray<number>} bySize  the weight at 0, 1, 2 and 3 or more sizes above the town
 * @property {number} ceiling                no institution weighs more
 * @property {number} poorRoadFactor         how far one works that needs a good the town lacks, on a poor road
 * @property {boolean} [passersNeedRoad]     whether `LIVES_ON_PASSERS` works by that factor on a poor road too
 * @property {'own' | 'governing'} [lackingKind]  where a one-size share goes when the town lacks its kind and the
 *                                            fallback's: a power of the institution's own, or the governing power
 * @property {boolean} [politicalWeight]     whether the size weight is scaled by the backing catalogue's political
 *                                            weight (0 to 3, read as a third each); a house of no weight weighs nothing
 * @property {boolean} [civicToSeat]         whether an institution two sizes or more too big that backs only the
 *                                            government feeds the governing power instead of a power of its own
 */

/** @type {Readonly<WeightSettings>} */
export const WEIGHT_SETTINGS = Object.freeze({
  bySize: Object.freeze([0, 25, 75, 150]),
  ceiling: 150,
  poorRoadFactor: 0.5,
  passersNeedRoad: false,
  lackingKind: 'own',
  politicalWeight: false,
  civicToSeat: false,
});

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
 */
export function weighTown(town, given = {}) {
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
    const bySize = above > 0 ? Math.min(settings.bySize[Math.min(above, settings.bySize.length - 1)] ?? 0, settings.ceiling) : 0;
    const sizeWeight = settings.politicalWeight ? (bySize * (Number(backingRowFor(name)?.weight) || 0)) / 3 : bySize;
    const { working, reason } = workingOf(name, at, settings);
    return {
      name, sizesAbove: above, sizesBelow: sizes?.below ?? 0, sizeWeight, working, workingReason: reason,
      weight: sizeWeight * working, countedApart: sizes ? /** @type {string|null} */ (null) : 'not-in-catalogue',
    };
  });
  // In a ladder only the larger form weighs.
  for (const row of rows) {
    if (row.sizeWeight > 0 && rows.some((g) => g !== row && g.sizeWeight > 0 && institutionLadderEvicts(g.name, row.name))) {
      row.weight = 0;
      row.countedApart = 'larger-form-stands';
    }
  }
  const weighing = rows.filter((r) => r.weight > 0);

  // The powers: the town's own, plus each weight where it goes.
  const raw = new Map(factions.map((f) => [String(f.faction), Number(f.power) || 0]));
  /** @type {Map<string, number>} */
  const own = new Map();
  for (const r of weighing) {
    const civic = settings.civicToSeat && Object.keys(backingRowFor(r.name)?.shares || {}).join() === 'government';
    /** @type {Array<[string, number]>} */
    const parts = r.sizesAbove === 1 || civic
      ? Object.entries(backingRowFor(r.name)?.shares || {}).map(([kind, share]) => [kind, Number(share) * r.weight])
      : [];
    if (!parts.length) { own.set(r.name, (own.get(r.name) || 0) + r.weight); continue; }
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
  const powersShared = weighing.length ? shareTo100(powerEntries) : powerEntries.map((e) => ({ ...e, share: e.raw }));
  const powers = powersShared
    .map((e, i) => ({ e, i }))
    .sort((a, b) => (weighing.length ? b.e.share - a.e.share : 0) || a.i - b.i)
    .map(({ e }) => (e.own
      ? { faction: e.name, power: e.share, own: true, institution: e.name, person: personOf(e.name) }
      : { faction: e.name, power: e.share }));

  // The incomes: the town's lines, plus a line of each weighing institution's own.
  const incomeEntries = [
    ...lines.map((l) => ({ name: String(l.source), raw: Number(l.percentage) || 0, institution: /** @type {string|null} */ (null) })),
    ...weighing.map((r) => ({ name: r.name, raw: r.weight, institution: /** @type {string|null} */ (r.name) })),
  ];
  const incomes = weighing.length
    ? shareTo100(incomeEntries)
      .map((e, i) => ({ e, i }))
      .sort((a, b) => b.e.share - a.e.share || a.i - b.i)
      .map(({ e }) => (e.institution ? { source: e.name, percentage: e.share, institution: e.institution } : { source: e.name, percentage: e.share }))
    : lines.map((l) => ({ source: String(l.source), percentage: Number(l.percentage) || 0 }));

  // Prosperity: one step at most, once.
  const before = town?.economicState?.prosperity ?? null;
  const rank = PROSPERITY_LABELS.indexOf(before);
  const after = weighing.length && rank >= 0 ? PROSPERITY_LABELS[Math.min(rank + 1, PROSPERITY_LABELS.length - 1)] : before;

  return { institutions: rows, powers, incomes, prosperity: { before, after }, settings };
}
