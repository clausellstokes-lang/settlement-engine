/**
 * tests/property/powerSaysForge.test.js: 300 forged settlements of all six sizes, read as the page reads them: every power says
 * its rows (itself, the settlement, every other power, the ruler first), no row is without words and no sentence stands twice on
 * a page, over the real lines and over the stand-in, nor one that a conflict, a tie or a description says there. The forge itself is not touched by what the powers say: the record is the same before and after it is read.
 */
import { burnsItsDead } from '../../src/domain/display/riteOfTheDead.js';
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { POWER_LINES } from '../../src/data/powerSays/index.js';
import { placeWordOf, powerSaysOf } from '../../src/domain/display/powerSays.js';
import { withoutRivalNotes } from '../../src/domain/display/rivalNotes.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { thorpePrinted } from '../../src/domain/display/thorpePrinted.js';
import { foldSeat } from '../../src/domain/seat/foldSeat.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { pageOrderOf } from '../../src/lib/powerSaysRead.js';
import { standInLines } from '../helpers/powerSaysStandIn.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const STAND_IN = standInLines(24);
const sentencesOf = (text) => String(text || '').split(/(?<=[.!?])\s+/).map((line) => line.trim()).filter(Boolean);
/** What else the page Power prints of the record: each power's description, what the ties and the conflicts say. */
const besideThem = (s) => new Set([...s.powerStructure.factions.flatMap((f) => [f.desc, f.crisisNote]), ...(s.powerStructure.factionRelationships || []).flatMap((t) => [t.narrative, t.dmNote]),
  ...(s.powerStructure.conflicts || []).flatMap((c) => [c.desc, c.issue, c.stakes, ...(c.plotHooks || [])]), s.powerStructure.recentConflict].flatMap(sentencesOf));
beforeAll(() => loadGenerationLawPayloads());

describe('300 forged settlements', () => {
  const fifty = (settType) => () => {
    let rowsRead = 0;
    const failures = collectSeedFailures(Array.from({ length: 50 }, (_, i) => `says-${settType}-${i}`), (seed) => {
      const s = foldSeat(generateSettlementPipeline(birthConfig({ settType }), null, { seed, customContent: {} }));
      const before = JSON.stringify(s);
      const order = pageOrderOf(s);
      const beside = besideThem(s);
      for (const LINES of [STAND_IN, POWER_LINES]) {
      const says = powerSaysOf(s, LINES, { order });
      expect([...says.keys()].sort(), 'every power of the page speaks').toEqual([...order].sort());
      const copy = toPublicSafe(s, { full: true });
      expect([copy._seed, copy._config]).toEqual([undefined, undefined]);
      expect([...powerSaysOf(copy, LINES, { order: pageOrderOf(copy) })], 'a page shared with its secrets chooses what the maker\'s chooses').toEqual([...says]);
      const ruler = s.powerStructure.factions.find((f) => f.isGoverning)?.faction;
      const burns = burnsItsDead(s);
      const listed = [ruler, ...order.filter((name) => name !== ruler)].filter(Boolean);
      for (const [name, rows] of says) {
        expect(rows.slice(2).map((r) => r.of), `${name} speaks of every other, the ruler first`).toEqual(listed.filter((other) => other !== name));
        expect(rows.slice(0, 2).map((r) => r.about)).toEqual(['self', 'place']);
        for (const r of rows) for (const { speaker, of, cell } of r.from) expect((of ? LINES[speaker].pairs[of] : LINES[speaker].rest)[cell].flatMap((line) => [burns ? LINES[speaker].burned?.[line] ?? line : line]) // 2026-12-25 (round 1): a line of graves is said another way where the dead are burned
          .some((line) => r.text.includes(line.replaceAll('{place}', thorpePrinted(placeWordOf(s))))), `${name} of ${r.of}: its cell`).toBe(true);
        for (const r of rows) expect(/\w/.test(r.text) && !/[{}]|undefined|null/.test(r.text), `${name} of ${r.of}: ${r.text}`).toBe(true);
        rowsRead += rows.length;
      }
      const sentences = [...says.values()].flat().flatMap((r) => sentencesOf(r.text));
      expect(sentences.filter((line) => beside.has(line)), 'nothing that a conflict, a tie or a description says').toEqual([]);
      expect(sentences.filter((line, i) => sentences.indexOf(line) !== i), 'no sentence twice').toEqual([]);
      }
      for (const f of s.powerStructure.factions) expect(withoutRivalNotes(f.desc).length, 'a description keeps its own words').toBeGreaterThan(0);
      expect(JSON.stringify(s), 'the record is as it was').toBe(before);
    });
    expectNoSeedFailures(failures, `the fifty of the size ${settType}`);
    expect(rowsRead).toBeGreaterThan(500);
  };
  test('fifty of the size thorp', fifty('thorp'), 120_000);
  test('fifty of the size hamlet', fifty('hamlet'), 120_000);
  test('fifty of the size village', fifty('village'), 120_000);
  test('fifty of the size town', fifty('town'), 120_000);
  test('fifty of the size city', fifty('city'), 120_000);
  test('fifty of the size metropolis', fifty('metropolis'), 120_000);
});
