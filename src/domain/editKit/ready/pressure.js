/**
 * domain/editKit/ready/pressure.js: THE PRESSURE LINE (QUILLS 2, pool 3), asked again of its own writer
 * (narrativeGenerator.js :: generatePressureSentence); a thorp or a hamlet with no crisis takes the small places' lines too. After
 * them stand the house's own (data/readyLines/pressure.js): of the crises in force while one stands, as the forge tells of nothing
 * else then, and in a quiet year of any place at all. Under a siege nothing comes, goes or passes, so no other crisis is told.
 */
import { generatePressureSentence } from '../../../generators/narrativeGenerator.js';
import { PRESSURE_LINES } from '../../../data/readyLines/pressure.js';
import { SMALL_PLACE_PRESSURES } from '../../../data/smallPlacePressures.js';
import { migrationDirectionOfStress } from '../../migrationDirection.js';
import { asWords, linesHere, saidOver, seedOf } from './handful.js';

/** @typedef {ReadonlyArray<string | { text: string, needs?: ReadonlyArray<string>, excludes?: ReadonlyArray<string> }>} Lines */

/** The keys of the table that hold here: the crises are read where the forge's writer reads them. @param {any} settlement @returns {string[]} */
function keysHere({ stress }) {
  /** @type {string[]} */
  const crises = [stress].flat().map((s) => s?.type).filter(Boolean);
  const told = (crises.includes('under_siege') ? ['under_siege'] : crises)
    .map((crisis) => (crisis === 'mass_migration' && migrationDirectionOfStress(stress) === 'departures' ? 'departures' : crisis))
    .filter((key) => Object.hasOwn(PRESSURE_LINES, key));
  return told.length ? told : ['any'];
}

/** @param {import('./index.js').Asked} asked */
export function ready({ settlement, address, field }) {
  if (typeof settlement[field[0]] !== 'string') return [];
  const config = settlement.config || {};
  const quiet = !config.stressTypes?.length && !config.stressType && ['thorp', 'hamlet'].includes(settlement.tier);
  const small = quiet ? linesHere(settlement, SMALL_PLACE_PRESSURES, 'pressure') : [];
  const own = keysHere(settlement).flatMap((key) => linesHere(settlement, /** @type {Readonly<Record<string, Lines>>} */ (PRESSURE_LINES)[key], `pressure.${key}`));
  return asWords(field, [...saidOver(`${seedOf(settlement)}::ready::${address}`, 40, () => generatePressureSentence(settlement)), ...small, ...own]);
}
