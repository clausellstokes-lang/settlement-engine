/**
 * tests/helpers/seatedTown.js: A FORGED TOWN WITH ITS GOVERNMENT LAID APART FROM ITS POWERS, for the readers' tests.
 *
 *   foldedOf(town)            a saved town as its door hands it on: the old council's row folded into the power that held it
 *   seatedAs(town, at)        the same town with a seat the ranking decided: the power, the kind and the way the test names
 *
 * The first is the door's own fold (`src/domain/seat/foldSeat.js`); the second lays the seat by the one writer
 * (`src/domain/seat/governmentRecord.js :: layGovernment`), and every key by name follows, as the fold's do.
 */
import { layGovernment } from '../../src/domain/seat/governmentRecord.js';
import { foldSeat } from '../../src/domain/seat/foldSeat.js';
import { governingFactionOf, nameOf } from '../../src/domain/rulingPower.js';
import { boxFor, folkBoxFor, governmentOfBox } from '../../src/data/governmentGrid.js';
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

/** @param {any} town the owner's record, unfolded */
export const foldedOf = (town) => foldSeat(town);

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

/** A town forged under the standing law with a government laid on it, for the tests of what prints it. */
/** @param {any} town @param {{ power: string, kind: string, way: string, sex?: string|null, why?: any, crisis?: any, officePart?: number }} seat @returns {any} */
export function seatedTown(town, { power, kind, way, sex = null, why = null, crisis = null, officePart = 0.4 }) {
  const tier = town.tier;
  const verdicts = { ruler: 'other', body: way === 'council' || way === 'assembly', office: null, form: {} };
  const box = boxFor({ kind, tier, way });
  if (!box) throw new Error(`no box: ${kind} ${tier} ${way}`);
  const seat = {
    ...governmentOfBox(box, { sex }), verdicts, from: 'born', power, kind, sex, officePart, crisis, standing: null,
    folk: { ...governmentOfBox(folkBoxFor({ tier, way })), verdicts }, why, vacant: false, captureState: null,
  };
  // the old council's row goes: at a birth no government is a row, and the leaf takes one off at a fold alone
  const council = town.powerStructure.factions.find((/** @type {any} */ row) => row.isGoverning && nameOf(row) !== power);
  const stands = town.powerStructure.factions.some((/** @type {any} */ row) => nameOf(row) === power);
  const factions = town.powerStructure.factions.flatMap((/** @type {any} */ row) => (row !== council ? [row] : stands ? [] : [{ ...row, faction: power, isGoverning: false }]));
  return { ...town, powerStructure: layGovernment({ ...town.powerStructure, factions, governingName: null }, seat) };
}
