/**
 * tests/domain/systemStateExportLinesShown.test.js — AR-2 (the chair's ruling of 2026-12-04; vetoable by the owner).
 *
 * THE GUARANTEE: the settlement state's export risk and driver count the exports AS THE PAGE PRINTS THEM
 * (`tradeListDisplay.js :: exportsAsPrinted`), on the owner's page and in the PDF alike, through one reader
 * (`display/systemStateLinesShown.js :: dimensionLinesShown`): "Single-export dependency" stands exactly where the page
 * prints one export, "Diversified exports (N)" exactly where it prints N >= 5, and the isolation risk only where the
 * record holds no export at all. No other line moves.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';
import { exportsAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { deriveExportPosture } from '../../src/domain/display/exportPosture.js';
import { dimensionLinesShown } from '../../src/domain/display/systemStateLinesShown.js';

const SINGLE = 'Single-export dependency';
const ISOLATION = 'No exports: economic isolation';
const DIVERSIFIED = /^Diversified exports \((\d+)\)$/;

/** @type {Array<{ seed: string, record: number, shown: number, held: { drivers: string[], risks: string[] }, printed: { drivers: string[], risks: string[] } }>} */
const births = [];

beforeAll(async () => {
  if (loadGenerationLawPayloads) await loadGenerationLawPayloads();
  for (const tier of ['thorp', 'village']) {
    for (let i = 0; i < 100; i += 1) {
      const seed = `ar-${tier}-${i}`;
      const s = JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier }), null, { seed, customContent: {} })));
      const dim = deriveSystemState(s).resilience;
      births.push({ seed, record: deriveExportPosture(s).count, shown: exportsAsPrinted(s).length,
        held: { drivers: [...(dim.drivers || [])], risks: [...(dim.risks || [])] }, printed: dimensionLinesShown('resilience', dim, s) });
    }
  }
}, 600_000);

describe('the settlement state counts exports as the page prints them (AR-2)', () => {
  it('the corpus holds towns whose record and page disagree on the export count, both ways (non-vacuity)', () => {
    expect(births.length).toBe(200);
    expect(births.filter((b) => b.record !== b.shown).length).toBeGreaterThan(0);
    expect(births.filter((b) => b.held.risks.includes(SINGLE) !== (b.shown === 1)).length).toBeGreaterThan(0);
  });

  it('the single-export risk stands exactly where the page prints one export', () => {
    const wrong = births.filter((b) => b.printed.risks.includes(SINGLE) !== (b.record > 0 && b.shown === 1)).map((b) => b.seed);
    expect(wrong).toEqual([]);
  });

  it('the diversified driver stands exactly where the page prints five or more, with that count', () => {
    const wrong = births.filter((b) => {
      const line = b.printed.drivers.find((d) => DIVERSIFIED.test(d));
      return b.shown >= 5 ? line !== `Diversified exports (${b.shown})` : line !== undefined;
    }).map((b) => b.seed);
    expect(wrong).toEqual([]);
  });

  it('the isolation risk is the record\'s, and no line but the export lines moves', () => {
    const exportLine = (l) => l === SINGLE || DIVERSIFIED.test(l);
    for (const b of births) {
      expect(b.printed.risks.includes(ISOLATION), b.seed).toBe(b.record === 0);
      expect(b.printed.risks.filter((l) => !exportLine(l)), b.seed).toEqual(b.held.risks.filter((l) => !exportLine(l)));
      expect(b.printed.drivers.filter((l) => !exportLine(l)), b.seed).toEqual(b.held.drivers.filter((l) => !exportLine(l)));
    }
  });

  it('a dimension other than resilience, or no record, prints its lines as held', () => {
    const dim = { drivers: ['Diversified exports (9)'], risks: [SINGLE] };
    expect(dimensionLinesShown('volatility', dim, {})).toEqual(dim);
    expect(dimensionLinesShown('resilience', dim, null)).toEqual(dim);
  });

  it("the owner's page prints the reader's lines, not the state's own; the PDF prints none of them (row 1501)", () => {
    const page = readFileSync('src/components/settlement/SystemStateBar.jsx', 'utf8');
    expect(page).toMatch(/dimensionLinesShown\(dimKey, dim, settlement\)/);
    const print = readFileSync('src/pdf/sections/SystemStateSnapshot.jsx', 'utf8');
    expect(print).toMatch(/foundationRowsShown\(/);
    for (const src of [page, print]) expect(src.match(/\bdim\.(risks|drivers)\b/g) || []).toEqual([]);
  });
});
