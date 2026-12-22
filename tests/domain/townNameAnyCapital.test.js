/**
 * tests/domain/townNameAnyCapital.test.js — POINT 124c, unit K5 (READER 124's finding 8; the twelfth chair's ruling K5):
 * A TOWN's NAME MAY OPEN ON ANY CAPITAL.
 *
 * Three desks (`generalStateProse.js`, `stressorsStateProse.js`, `powerStateProse.js`) and the economy's critical-import
 * row (`display/criticalImportRow.js`, with its mirror `facts/criticalImportBroughtIn.js`) admitted a proper fill only
 * where it opened on an ASCII capital (`/^[A-Z]/`), so a town named Ögedeidavan printed none of the lines that name
 * `{settlement}`, and a rename to an ASCII name lit them: a rename moved the page beyond the name, which point 124 says
 * it never does. The defence desk has read a capital in any script (`/^\p{Lu}/u`) since L3
 * (`tests/domain/defenseEveryBandHasItsLine.test.js`); the other four now read it the same way.
 *   (a) C dp-thorp-21 (Ögedeidavan) prints "Ask where Ögedeidavan gets its salt…", and C dp-hamlet-49 (Ögedeikum) its own;
 *   (b) each town's print prose (every desk, as the export composes it) is the print prose of the same town renamed to an
 *       ASCII twin, with the twin's name put back: no line is lit or dropped by the name's first letter;
 *   (c) the critical-import row and its mirror admit a house whose name opens on a non-ASCII capital, the two alike.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { buildPrintProse } from '../../src/domain/display/stateProse/printProse.js';
import { renameTownInRecord } from '../../src/domain/townRename.js';
import { criticalImportRow, properFill } from '../../src/domain/display/criticalImportRow.js';
import { criticalImportGoodOf } from '../../src/domain/facts/criticalImportBroughtIn.js';

const HEAVY = 300_000;
/** The two C towns K1's TIP named, born as the corpus bore them (`rmeasure/tools/plan-C.json`). RE-AIMED 2026-12-22 (the grid's
 * law, the peoples' own town names): the lowest plan-C thorp and hamlet whose name opens on a non-ASCII capital and prints the
 * salt line (was dp-thorp-21, Ogedeidavan, and dp-hamlet-49, Ogedeikum). */
const TOWNS = [['dp-thorp-710', 'thorp', 'Úlfbrekka'], ['dp-hamlet-675', 'hamlet', 'Öndörobo']];
/** @type {Record<string, any>} */
const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [seed, settType] of TOWNS) born[seed] = generateSettlementPipeline(birthConfig({ settType }), null, { seed, customContent: {} });
}, HEAVY);

/** @param {object} s @returns {string[]} every printed paragraph, `tab.mount: text` */
const linesOf = (s) => Object.entries(buildPrintProse(s)).flatMap(([tab, m]) => Object.entries(m).map(([k, v]) => `${tab}.${k}: ${v}`));

describe('(a) a town whose name opens on a capital past ASCII prints its desk lines', () => {
  it('each town (dp-thorp-710, dp-hamlet-675) is the corpus town and prints the general desk\'s salt line', () => {
    // point 124c: every town is run and its failures collected (one plain test: the lighting census; the seed-loop totality)
    expectNoSeedFailures(collectSeedFailures(TOWNS, ([seed, _t, name]) => {
      const s = born[seed];
      expect(s.name, 'the premise: the corpus name').toBe(name);
      expect(/^[A-Z]/.test(s.name), 'the premise: no ASCII capital').toBe(false);
      expect(linesOf(s).join('\n')).toContain(`Ask where ${name} gets its salt and somebody will point you at the carts.`);
    }), 'every town prints its salt line');
  });
});

describe('(b) the first letter of the name lights no line', () => {
  it('each town: the print prose equals the ASCII twin\'s, the name put back', () => {
    // point 124c: every town is run and its failures collected (one plain test: the lighting census; the seed-loop totality)
    expectNoSeedFailures(collectSeedFailures(TOWNS, ([seed, _t, name]) => {
      const s = born[seed];
      const twin = `Q${name.slice(1)}`;
      const renamed = renameTownInRecord(s, name, twin);
      expect(renamed.name).toBe(twin);
      const back = linesOf(renamed).map((l) => l.split(twin).join(name));
      expect(back).toEqual(linesOf(s));
      expect(back.length, 'the premise: the desks speak').toBeGreaterThan(10);
    }), 'every town equals its ASCII twin');
  });
});

describe('(c) the critical-import row and its mirror read any capital alike', () => {
  const imports = { critical: ['salt'], reasons: { salt: 'Required by Ölmühle Tannery but not available' } };
  it('the desk\'s proper fill admits Ö and Á, and still refuses a lower-case opening', () => {
    expect(properFill('Ölmühle Tannery')).toBe('Ölmühle Tannery');
    expect(properFill('Ásgarth Smithy')).toBe('Ásgarth Smithy');
    expect(properFill('ölmühle')).toBeUndefined();
  });
  it('the row names the house and the fact layer\'s mirror takes the same good', () => {
    expect(criticalImportRow(imports)?.institution).toBe('Ölmühle Tannery');
    expect(criticalImportGoodOf({ resourceAnalysis: { imports } })).toBe('salt');
  });
});
