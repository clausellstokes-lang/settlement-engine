/**
 * THE LAW OF PLAN 1.7, asked of any town: opening a saved town moves no derived figure, no band and no map. The one word that may differ
 * is the name of the power that holds a district, where the old one was the government.
 */
import { foldSeat } from '../../src/domain/seat/foldSeat.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { weighedRows } from '../../src/domain/seat/governmentRecord.js';
import { deriveCausalState } from '../../src/domain/causalState.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';
import { deriveAllCapacities } from '../../src/domain/capacityModel.js';
import { deriveAllDistricts } from '../../src/domain/districtProfile.js';
import { rulerPlaceOf } from '../../src/domain/factions/rulerPlace.js';
import { withRulerPlaceCut } from '../../src/domain/factions/legitimacyPlace.js';
import { coupContenders, coupRiskLabel } from '../../src/domain/rulingPowerCoup.js';
import { readTownMorphology } from '../../src/domain/townCartography/cartographyMorphology.js';

/** A value written with its keys in order, so that two of them compare. @param {unknown} value */
export const sorted = (value) => JSON.stringify(value, (_key, held) => (held && typeof held === 'object' && !Array.isArray(held)
  ? Object.fromEntries(Object.entries(held).sort(([a], [b]) => (a < b ? -1 : 1))) : held));

const READINGS = {
  'the causal state': deriveCausalState,
  'the system state': deriveSystemState,
  'the capacities': deriveAllCapacities,
  'the ruler\'s place': rulerPlaceOf,
  'the cut of the ruler\'s place': (s) => withRulerPlaceCut(s).powerStructure.publicLegitimacy ?? null,
  'the coup\'s contenders': (s) => { const { challengers, incumbent } = coupContenders(s); return { challengers, incumbent }; },
  'the coup\'s risk': (s) => coupRiskLabel(coupContenders(s)),
  'the districts': (s) => deriveAllDistricts(s).map(({ dominantFaction, ...district }) => ({ ...district, held: !!dominantFaction })),
  'the shape of the map': readTownMorphology,
};

/** A row without its former names (the fold's own) and without a mark that says no. */
const bare = (rows) => rows.map(({ formerNames: _names, isGoverning, ...row }) => (isGoverning ? { ...row, isGoverning } : row));

/**
 * Every reckoning asked of each town as it was stored and as it opens; what moved, in words.
 * @param {Array<{ name: string, settlement: any }>} towns @returns {string[]}
 */
export function movedFigures(towns) {
  const faults = [];
  for (const { name, settlement } of towns) {
    const before = normalizeSettlement(settlement);
    const after = foldSeat(before);
    if (after === before) { if (before.powerStructure) faults.push(`${name}: was not folded`); continue; }
    if (sorted(bare(weighedRows(after))) !== sorted(bare(before.powerStructure.factions))) faults.push(`${name}: the weighed rows`);
    for (const [reading, read] of Object.entries(READINGS)) if (sorted(read(after)) !== sorted(read(before))) faults.push(`${name}: ${reading}`);
  }
  return faults;
}
