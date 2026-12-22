/**
 * tests/helpers/seatedTown.js: A FORGED TOWN WITH ITS GOVERNMENT LAID APART FROM ITS POWERS, for the readers' tests.
 *
 *   foldedOf(town)            a saved town as its door hands it on: the old council's row folded into the power that held it
 *   seatedAs(town, at)        the same town with a seat the ranking decided: the power, the kind and the way the test names
 *
 * Both lay it by the one writer (`src/domain/seat/governmentRecord.js :: layGovernment`), and every key by name follows, as the
 * door's own fold does (`src/domain/seat/foldSeat.js`).
 */
import { layGovernment } from '../../src/domain/seat/governmentRecord.js';
import { holderOf } from '../../src/domain/seat/holderOfSeat.js';
import { governingFactionOf, nameOf } from '../../src/domain/rulingPower.js';
import { boxFor, boxOfOldName, folkBoxFor, governmentOfBox } from '../../src/data/governmentGrid.js';
import { factionArchetype } from '../../src/domain/factionArchetypes.js';

export const plainHolderOf = (/** @type {string} */ tier) => (['thorp', 'hamlet', 'village'].includes(tier) ? 'Elders' : 'Officials');
/** @param {any} box @param {any} [at] */
const governmentIn = (box, at) => ({ verdicts: null, ...governmentOfBox(box, at) });

/** Every membership and tension that names `from` names `to`; one person, one line in a power, the better rank kept. @param {any} town @param {string} from @param {string} to */
function withKeysOf(town, from, to) {
  if (!from || from === to) return town;
  const npcs = (town.npcs || []).map((/** @type {any} */ n) => {
    if (!Array.isArray(n?.memberships) || !n.memberships.some((/** @type {any} */ m) => m?.power === from)) return n;
    const seen = new Map();
    for (const m of n.memberships) {
      const said = m?.power === from ? { ...m, power: to } : m;
      const held = seen.get(said?.power);
      if (!held || (said.rank ?? 99) < (held.rank ?? 99)) seen.set(said?.power, said);
    }
    return { ...n, memberships: [...seen.values()] };
  });
  return { ...town, npcs };
}

/** @param {any} town */
export function foldedOf(town) {
  const ps = town.powerStructure;
  const council = /** @type {any} */ (governingFactionOf(town));
  const held = holderOf(town, { audience: 'owner' });
  const power = held.holderName || plainHolderOf(town.tier);
  const own = held.holder ? Number(held.holder.power) || 0 : 0;
  const told = boxOfOldName(nameOf(council), { tier: town.tier });
  const way = told?.way ?? null;
  const laid = layGovernment(ps, /** @type {any} */ ({
    way, box: null, name: ps.government, title: null, desc: council.desc ?? null, modifier: council.modifier ?? null, modifiers: council.modifiers || [],
    verdicts: null, from: 'folded', power, kind: held.holder ? held.kind : 'government', sex: null,
    officePart: council.power / ((own + council.power) || 1), crisis: null, standing: null, folk: governmentIn(folkBoxFor({ tier: town.tier, way })),
    why: null, vacant: (council.modifiers || []).includes('vacant'), captureState: council.captureState ?? null,
  }));
  return withKeysOf({ ...town, powerStructure: laid }, nameOf(council), power);
}

/** @param {any} town @param {{ power?: string, kind?: string, way?: string, verdicts?: any, share?: number, sex?: any }} at */
export function seatedAs(town, { power = plainHolderOf(town.tier), kind, way = 'council', verdicts = null, share = 0, sex = null } = {}) {
  const council = /** @type {any} */ (governingFactionOf(town));
  const row = town.powerStructure.factions.find((/** @type {any} */ f) => nameOf(f) === power);
  const seatKind = kind || (row ? factionArchetype(row) : 'government');
  const government = { ...governmentIn(boxFor({ kind: seatKind, tier: town.tier, way, share }), { sex }), verdicts };
  // the old council's row goes: a figure is the power's own, and a plain holder with no row takes the council's points as its weight
  const rows = town.powerStructure.factions.filter((/** @type {any} */ f) => f !== council);
  const ps = { ...town.powerStructure, governingName: null, factions: row ? rows : [{ ...council, faction: power, isGoverning: false, category: 'government' }, ...rows] };
  const laid = layGovernment(ps, /** @type {any} */ ({
    ...government, from: 'born', power, kind: seatKind, sex, officePart: 0, crisis: null, standing: null,
    folk: governmentIn(folkBoxFor({ tier: town.tier, way })), why: { seat: null, way: [] }, vacant: false, captureState: null,
  }));
  return withKeysOf({ ...town, powerStructure: laid }, nameOf(council), power);
}
