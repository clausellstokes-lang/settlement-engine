/**
 * tests/security/closedPowerFigures.test.js: A CLOSED POWER ON A PLAYERS' PAGE (the twenty-second chair's ruling by message,
 * 08:29 UTC on 2026-12-17, point 2; E1 card by card).
 * What is guaranteed, by label:
 *   C1  the figures follow the open powers only: each open power's share is taken over the open powers, as it would be were
 *       the closed power absent, and they sum to 100.
 *   C2  a closed power shows by its name alone: no figure and no standing word.
 *   C3  with nothing closed, every figure is as today.
 */
import { describe, it, expect } from 'vitest';
import { withPrintedFigures } from '../../src/domain/display/printedFigures.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
const OPEN = [
  { faction: 'Net Wardens', category: 'civic', power: 50, isGoverning: true, desc: 'The wardens meet at dawn.' },
  { faction: 'Salt Ring', category: 'guild', power: 30, desc: 'Keeps its own.' },
];
/** A closed power as every read sends it: its name and its own id, nothing else. */
const CLOSED = { faction: 'Thornwood Compact', id: 'faction.thornwood_compact' };
const town = (factions) => ({ name: 'Gullhaven', tier: 'town', powerStructure: { factions } });
const powers = (rec) => rec.powerStructure.factions;

describe('a closed power on a players\' page', () => {
  it('C1 the figures follow the open powers only, as though the closed power were absent', () => {
    for (const at of [0, 1, 2]) {
      const rows = clone(OPEN);
      rows.splice(at, 0, clone(CLOSED));
      const got = powers(withPrintedFigures(town(rows))).filter((r) => r.faction !== CLOSED.faction);
      expect(got, `the closed power at ${at}`).toEqual(powers(withPrintedFigures(town(clone(OPEN)))));
      expect(got.reduce((a, r) => a + r.power, 0)).toBe(100);
    }
  });

  it('C2 a closed power shows by its name alone: no figure and no standing word, on the page\'s own road', () => {
    const rows = [clone(OPEN[0]), clone(CLOSED), clone(OPEN[1])];
    const got = powers(withPrintedFigures(town(rows)));
    expect(got.map((r) => r.faction), 'every power is printed').toEqual(['Net Wardens', 'Thornwood Compact', 'Salt Ring']);
    expect(got[1]).toEqual(CLOSED);
    const page = projectShareVeil(toPublicSafe(town(clone(rows))), writeShareVeil({}, []));
    const closed = powers(page).find((r) => r.faction === CLOSED.faction);
    expect(closed, 'the page prints the closed power').toBeTruthy();
    expect(Object.keys(closed).filter((k) => !['faction', 'name', 'id'].includes(k)), 'the page prints its name alone').toEqual([]);
    expect(powers(page).filter((r) => r !== closed).map((r) => r.power), 'the open powers print their shares').toEqual([63, 37]);
  });

  it('C3 with nothing closed, every figure is as today', () => {
    const got = powers(withPrintedFigures(town([...clone(OPEN), { faction: 'Thornwood Compact', category: 'guild', power: 20 }])));
    expect(got.map((r) => [r.faction, r.power, r.powerLabel])).toEqual([
      ['Net Wardens', 50, 'Dominant'], ['Salt Ring', 30, 'Strong'], ['Thornwood Compact', 20, 'Significant'],
    ]);
    // a row with no figure that is not a closed power keeps the family silent, as today
    expect(powers(withPrintedFigures(town([...clone(OPEN), { faction: 'Thornwood Compact', category: 'guild' }])))).toEqual([]);
  });
});
