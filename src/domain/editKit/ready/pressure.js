/**
 * domain/editKit/ready/pressure.js: THE PRESSURE LINE (QUILLS 2, pool 3), asked again of its own writer
 * (narrativeGenerator.js :: generatePressureSentence); a thorp or a hamlet with no crisis takes the small places' lines too.
 */
import { generatePressureSentence } from '../../../generators/narrativeGenerator.js';
import { SMALL_PLACE_PRESSURES } from '../../../data/smallPlacePressures.js';
import { factsOf } from '../../facts/factsOf.js';
import { filterDeclared, lineText } from '../../facts/drawDeclared.js';
import { asWords, saidOver, seedOf } from './six.js';

/** @param {import('./index.js').Asked} asked */
export function ready({ settlement, address, field }) {
  const config = settlement.config || {};
  const quiet = !config.stressTypes?.length && !config.stressType && ['thorp', 'hamlet'].includes(settlement.tier);
  const small = quiet ? filterDeclared(SMALL_PLACE_PRESSURES, { facts: factsOf(settlement), poolId: 'ready:pressure', surface: 'overview', drawKind: 'A' }).map((l) => String(lineText(l))) : [];
  return asWords(field, [...saidOver(`${seedOf(settlement)}::ready::${address}`, 40, () => generatePressureSentence(settlement)), ...small]);
}
