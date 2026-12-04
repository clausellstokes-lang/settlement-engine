/**
 * tests/domain/threatSafetyLeadIn.test.js — AR-6 (the chair's ruling of 2026-12-04; the lead-in is on the owner's veto list).
 *
 * THE GUARANTEE: the threat assessment's Internal Security row prints the town's SAFETY label (`safetyShownOf`), and its
 * line's lead-in names that measure in the product's own word for it, "Safety" (the PDF's Overview and Defense rows), never
 * the readiness row's name it sits under ("Internal security"), whose band is a different measure. The rest of the line is
 * unchanged; births are unmoved (display only).
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { buildThreatAssessment } from '../../src/domain/display/threatAssessment.js';
import { safetyShownOf } from '../../src/domain/display/safetyShown.js';

/** @type {Array<{ seed: string, line: string, label: string }>} */
const rows = [];
beforeAll(async () => {
  if (loadGenerationLawPayloads) await loadGenerationLawPayloads();
  for (const tier of ['thorp', 'town', 'metropolis']) {
    for (let i = 0; i < 10; i += 1) {
      const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier }), null, { seed: `ar-${tier}-${i}`, customContent: {} });
      const row = buildThreatAssessment(s).find((r) => r.label === 'Internal Security');
      rows.push({ seed: `ar-${tier}-${i}`, line: String(row?.assess || ''), label: String(safetyShownOf(s).label || 'Moderate') });
    }
  }
}, 600_000);

describe('the Internal Security row names the safety label as "Safety" (AR-6)', () => {
  it('every line opens "Safety: <the town\'s safety label>."', () => {
    expect(rows.length).toBe(30);
    expect(rows.filter((r) => !r.line.startsWith(`Safety: ${r.label}. `)).map((r) => r.seed)).toEqual([]);
  });
  it('no line names the safety label under the readiness measure\'s name', () => {
    expect(rows.filter((r) => /Internal security:/i.test(r.line)).map((r) => r.seed)).toEqual([]);
  });
});
