/**
 * THE LAW OF PLAN 1.7, over the stored places of the fixtures and over forty places a size forged under the seat law 2: opening a saved
 * town moves no derived figure, no band, no map and no comparison of versions. The two largest sizes are the next file's.
 */
import { describe, expect, it } from 'vitest';
import { foldSeat } from '../../../src/domain/seat/foldSeat.js';
import { deriveRegenerationDelta } from '../../../src/domain/regenerationDelta.js';
import { TIERS, forgedTown, storedTowns } from '../../helpers/oldSeatTowns.js';
import { movedFigures, sorted } from '../../helpers/savedTownFigures.js';
import { everyRow } from '../../helpers/everyRow.js';

describe('opening a saved town moves no figure', () => {
  it('the stored places of the fixtures', () => {
    const towns = storedTowns().filter(({ settlement }) => settlement.powerStructure);
    expect(towns.length).toBeGreaterThan(65);
    expect(movedFigures(towns)).toEqual([]);
  }, 60_000);

  it('forty places forged as a %s', () => everyRow(TIERS.slice(0, 4), (tier) => {
    expect(movedFigures(Array.from({ length: 40 }, (_each, i) => ({ name: `${tier} ${i}`, settlement: forgedTown(tier, i) })))).toEqual([]);
  }), 120_000);

  it('a comparison of an old version with the present one shows no change, once both are opened', () => {
    for (const tier of TIERS) {
      const settlement = forgedTown(tier, 0);
      const { preservedCanon, ...delta } = deriveRegenerationDelta(foldSeat(settlement), foldSeat(JSON.parse(JSON.stringify(settlement))));
      const { preservedCanon: stood, ...same } = deriveRegenerationDelta(settlement, settlement);
      expect(sorted(delta)).toBe(sorted(same));
      // a clock of the seat's own legitimacy is named for the seat's row, as the row is; the clock of a split is told of the two strongest
      // rows of the list, which stands without the government, as the rows themselves are left out
      const others = (list) => list.filter((each) => each.type !== 'faction' && !each.id.startsWith('clock.faction_split.')).map((each) => each.id.replace(/^(clock\.legitimacy_crisis)\..*/, '$1'));
      expect(others(preservedCanon)).toEqual(others(stood));
      // the proof that both have to be opened: one side alone shows a change nobody made
      expect(deriveRegenerationDelta(settlement, foldSeat(settlement)).removedEntities.length).toBeGreaterThan(0);
    }
  }, 60_000);
});
