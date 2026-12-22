/**
 * domain/seat/blocRows.js: A BLOC LEANS ON A POWER (the governments, ONE 13).
 *
 * A place born under the law of the governments gives its blocs and movements the names of `data/blocNames.js` and stores
 * on each row `of`, the kind of the power it leans on. Such a row takes no slider, never holds the seat, and stands under
 * its power on the page. A place born before keeps its rows as they are; `blocLeansOn` reads them by their names.
 *
 * Pure but for `nameBlocs`, which writes on the rows it is handed, at a birth.
 */
import { blocNameAtBirth, blocRowOf } from '../../data/blocNames.js';
import { factionArchetype } from '../factionArchetypes.js'; import { powerKindOf } from '../facts/powerKind.js';
import { HOLDER_SEAT_LAW_VERSION, resolveSeatLawVersion } from './seatLaw.js';

/** @typedef {{ faction?: unknown, name?: unknown, of?: unknown, neighbourName?: unknown, isGoverning?: unknown, movement?: unknown }} BlocLike */

/** Is this place born under the law of the governments? @param {unknown} configOrSettlement @returns {boolean} */
export const namesBlocsAnew = (configOrSettlement) => resolveSeatLawVersion(configOrSettlement) > HOLDER_SEAT_LAW_VERSION;

/**
 * Give every bloc and movement among these rows its name and the power it leans on; every other row is untouched. Laying
 * it twice changes nothing.
 * @param {Array<Record<string, any>>} rows written in place
 * @param {unknown} neighbour the neighbour's name, for a row that carries none of its own
 */
export function layBlocs(rows, neighbour = null) {
  for (const row of rows) {
    if (row.isGoverning === true) continue;
    const near = row.neighbourName ?? neighbour;
    const bloc = blocRowOf(row.faction, near);
    if (!bloc) continue;
    const name = blocNameAtBirth(String(row.faction), near);
    if (row.name === row.faction) row.name = name;
    row.faction = name;
    row.of = bloc.of;
    if (bloc.movement) row.movement = true;
  }
}

/**
 * `layBlocs` where the place is born under the law; nothing at all under an older one.
 * @param {Array<Record<string, any>>} rows @param {unknown} config the birth's config @param {unknown} [neighbour]
 */
export function nameBlocs(rows, config, neighbour = null) {
  if (namesBlocsAnew(config)) layBlocs(rows, neighbour);
}

/** One bloc's name as this place would be born with it. @param {string} name @param {unknown} configOrSettlement @param {unknown} [neighbour] @returns {string} */
export const blocNameUnderLaw = (name, configOrSettlement, neighbour = null) => (namesBlocsAnew(configOrSettlement) ? blocNameAtBirth(name, neighbour) : name);

/**
 * THE POWER A ROW LEANS ON: the stored kind, else (a place born before) what its name tells; null for a power, which
 * leans on nobody. A neighbour's office in an occupied place leans on the Occupiers.
 * @param {BlocLike|null|undefined} row @param {{ occupied?: boolean }} [at] @returns {string|null}
 */
export function blocLeansOn(row, { occupied = false } = {}) {
  if (!row || row.isGoverning === true) return null;
  const told = blocRowOf(row.faction ?? row.name, row.neighbourName ?? null);
  // a name that holds a neighbour's is a bloc only on a row that came from one
  const bloc = told && (told.was.includes('{n}') || told.name?.includes('{n}')) && !row.neighbourName ? null : told;
  if (occupied && bloc?.occupiers) return 'occupation';
  if (typeof row.of === 'string' && row.of) return row.of;
  return bloc?.of ?? null;
}

/**
 * The kind of a power, for the blocs that lean on it. The category `economy` is the Merchants' and the Artisans' both, so
 * there the stored verdict decides, and the name only where none is stored. @param {any} row @param {unknown} seatKind the stored kind of the seat, for the marked row @returns {string}
 */
function kindOfPower(row, seatKind) {
  if (row.isGoverning === true && typeof seatKind === 'string' && seatKind) return seatKind;
  if (row.category !== 'economy') return factionArchetype(row);
  return (powerKindOf(row)?.craftPower ?? factionArchetype(String(row.faction ?? row.name ?? '')) === 'craft') ? 'craft' : 'merchant';
}

/**
 * THE LIST OF POWERS WITH EACH BLOC UNDER ITS POWER: the powers in the order they are handed, each followed by the blocs
 * and movements that lean on it, in theirs; a bloc whose power does not stand comes after them all. No row is lost.
 * @template T @param {ReadonlyArray<T>} rows the roster's rows @param {unknown} [seatKind] `powerStructure.seat.kind`
 * @param {{ occupied?: boolean }} [at] @returns {T[]}
 */
export function blocsUnderTheirPowers(rows, seatKind, at) {
  const leaning = new Map(rows.map((row) => [row, blocLeansOn(/** @type {any} */ (row), at)]));
  const powers = rows.filter((row) => !leaning.get(row));
  /** @type {Set<T>} */ const placed = new Set();
  const out = powers.flatMap((power) => {
    const kind = kindOfPower(power, seatKind);
    const under = rows.filter((row) => leaning.get(row) === kind && !placed.has(row));
    under.forEach((row) => placed.add(row));
    return [power, ...under];
  });
  return [...out, ...rows.filter((row) => leaning.get(row) && !placed.has(row))];
}
