/**
 * tests/domain/systemStateThreatLabelShown.test.js — AR-25c (the chair's ruling of 2026-12-04, at the join).
 *
 * THE GUARANTEE: the settlement state's "Active threat: <names>" risk names each crisis by the label the page prints for it
 * (`OverviewTab.jsx`: `v.label || v.type`), on the owner's page and in the PDF alike, through ONE reader
 * (`display/systemStateLinesShown.js :: dimensionLinesShown`, PDF-CURE AR-25b's rule lifted there). The state model
 * (`deriveSystemState.js`) is untouched: it still composes the line from the raw key.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';
import { dimensionLinesShown } from '../../src/domain/display/systemStateLinesShown.js';

/** @type {Array<{ seed: string, held: string[], printed: string[], labelled: Map<string, string> }>} */
const rows = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (let i = 0; i < 100; i += 1) {
    const seed = `ar-thorp-${i}`;
    const s = JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'thorp' }), null, { seed, customContent: {} })));
    const dim = deriveSystemState(s).externalThreat;
    const labelled = new Map([s.stressors ?? s.stress ?? []].flat().filter((x) => x && typeof x === 'object' && x.label && x.label !== x.type).map((x) => [String(x.type), String(x.label)]));
    rows.push({ seed, held: [...dim.risks], printed: dimensionLinesShown('externalThreat', dim, s).risks, labelled });
  }
}, 600_000);

const namesOf = (line) => line.replace(/^Active threat: /, '').split(', ');

describe('the threat line names each crisis by its printed label (AR-25c)', () => {
  it('the model composes the line from a raw key in the corpus (non-vacuity)', () => {
    expect(rows.filter((r) => r.held.some((l) => l.startsWith('Active threat: ') && namesOf(l).some((n) => r.labelled.has(n)))).length).toBeGreaterThan(0);
  });
  it('no printed threat line names a crisis by its raw key where the crisis has a label', () => {
    const wrong = rows.filter((r) => r.printed.some((l) => l.startsWith('Active threat: ') && namesOf(l).some((n) => r.labelled.has(n)))).map((r) => r.seed);
    expect(wrong).toEqual([]);
  });
  it('each such name prints as its label, and no other risk moves', () => {
    for (const r of rows) {
      expect(r.printed.length, r.seed).toBe(r.held.length);
      r.held.forEach((l, k) => {
        const want = l.startsWith('Active threat: ') ? `Active threat: ${namesOf(l).map((n) => r.labelled.get(n) ?? n).join(', ')}` : l;
        expect(r.printed[k], r.seed).toBe(want);
      });
    }
  });
  it('the PDF prints no threat line of these cards (row 1501: its chapter is the Foundations)', () => {
    const src = readFileSync('src/pdf/sections/SystemStateSnapshot.jsx', 'utf8');
    expect(src).toMatch(/foundationRowsShown\(/);
    expect(src).not.toMatch(/riskShown|dimensionLinesShown|\brisks\b/); // anchored: the chapter's own reader is found one line up
  });
});
