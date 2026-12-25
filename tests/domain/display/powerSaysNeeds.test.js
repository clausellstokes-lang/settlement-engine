/**
 * tests/domain/display/powerSaysNeeds.test.js: NO LINE NAMES WHAT THE PLACE DOES NOT HAVE (src/domain/display/powerSaysNeeds.js). Where no
 * house of worship stands, nobody speaks of the door, the step, the roof or the floor of the faithful, and every power still has
 * all its rows; where one stands those lines are drawn as before. Streets are named in no small place. No line at all names a hall, a gate, a wall or a market square.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { POWER_LINES } from '../../../src/data/powerSays/index.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { powerSaysOf } from '../../../src/domain/display/powerSays.js';
import { OTHERS_DOORS, mayBeSaidIn, namesStreets, namesTheirHouse } from '../../../src/domain/display/powerSaysNeeds.js';
import { faithReadingOf } from '../../../src/domain/dossier/faithReading.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

const LINES = Object.entries(POWER_LINES).flatMap(([speaker, { pairs, rest }]) => [...Object.entries(pairs), [null, rest]]
  .flatMap(([of, cells]) => Object.entries(cells).flatMap(([cell, lines]) => lines.map((line) => ({ speaker, of, cell, line })))));
const THEIRS = LINES.filter(({ speaker, of, line }) => namesTheirHouse(speaker, of, line));
const HOUSE = { name: 'Parish church', category: 'Religious' };
beforeAll(loadGenerationLawPayloads);

describe('the house of the faithful', () => {
  test('the words are read, a door that is somebody else\'s is no house of theirs, and every such line still stands in the files', () => {
    expect(THEIRS.length).toBeGreaterThan(30);
    expect(namesTheirHouse('religion', 'merchants', "They'd sooner give us a whole new door than an hour of their time.")).toBe(true);
    expect(namesTheirHouse('religion', null, "Nobody's needed us for days, so we've mended the step.")).toBe(true);
    expect(namesTheirHouse('merchants', 'crime', 'We leave the door open.')).toBe(false);
    expect(OTHERS_DOORS.filter((door) => !LINES.some(({ line }) => line === door))).toEqual([]);
  });
  test('the record is asked: a house of worship lets them be said, none and a wayside shrine do not', () => {
    const { speaker, of, line } = THEIRS[0];
    expect(mayBeSaidIn({ tier: 'village', institutions: [HOUSE] }, true)(speaker, of, line)).toBe(true);
    for (const institutions of [[], [{ name: 'Wayside shrine', category: 'Religious' }]]) {
      expect(mayBeSaidIn({ tier: 'hamlet', institutions }, true)(speaker, of, line)).toBe(false);
      expect(mayBeSaidIn({ tier: 'hamlet', institutions }, true)('merchants', 'crime', 'We leave the door open.')).toBe(true);
    }
  });
  test('ninety small settlements: no such line where no house stands, no streets, every row there, nothing said twice', () => {
    let without = 0; let named = 0;
    const seeds = Array.from({ length: 90 }, (_, i) => [['thorp', 'hamlet', 'village'][i % 3], `needs-${i}`]);
    const failures = collectSeedFailures(seeds, ([settType, seed]) => {
      const s = generateSettlementPipeline(birthConfig({ settType }), null, { seed, customContent: {} });
      const stands = faithReadingOf(s).hasChurch; const says = powerSaysOf(s, POWER_LINES);
      if (!stands) without += 1;
      const rows = [...says.values()]; expect(rows.map((each) => each.length)).toEqual(rows.map(() => says.size + 1));
      const texts = rows.flat().map((r) => r.text); expect(new Set(texts).size).toBe(texts.length);
      expect(texts.filter(namesStreets), seed).toEqual([]);
      for (const r of rows.flat()) for (const { speaker, of } of r.from) for (const theirs of THEIRS) {
        if (theirs.speaker !== speaker || theirs.of !== of || !r.text.includes(theirs.line)) continue;
        named += 1; expect(stands, `${seed}: ${theirs.line}`).toBe(true);
      }
    });
    expectNoSeedFailures(failures, 'ninety small settlements');
    expect(without).toBeGreaterThan(30);
    expect(named, 'and where one stands they are said').toBeGreaterThan(5);
  }, 60_000);
});

test('no line names a hall, a gate, a town wall, a market square, a watch house, a guild, a bridge or a harbour', () => {
  const lacking = /\b(?:halls?|gates?|town walls?|city walls?|ramparts?|palisades?|market ?(?:place|square)s?|squares?|watch ?houses?|barracks|guilds?|guild ?halls?|jails?|gaols?|bridges?|harbours?|docks?|quays?|ships?|taverns?|inns?|mills?|schools?)\b/i;
  expect(lacking.test('We met in the hall.')).toBe(true);
  expect(LINES.filter(({ line }) => lacking.test(line))).toEqual([]);
});
test('streets ask the size: every line that names them is a larger place\'s, in whatever cell it stands', () => {
  const streets = LINES.filter(({ line }) => namesStreets(line));
  expect(streets.length).toBeGreaterThan(5);
  const [hamlet, town] = [[{ tier: 'hamlet', institutions: [HOUSE] }, true], [{ tier: 'town', institutions: [HOUSE] }, false]].map(([s, small]) => mayBeSaidIn(s, small));
  for (const { speaker, of, line } of streets) { expect(hamlet(speaker, of, line), line).toBe(false); expect(town(speaker, of, line), line).toBe(true); }
});
