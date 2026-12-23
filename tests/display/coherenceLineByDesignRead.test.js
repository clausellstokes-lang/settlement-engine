/**
 * SW-B1 CONTRADICTIONS (STYLE-RULINGS-2 B1(c); DS-GEN-11's by-design read arm, SW-B2's leftover by
 * the chair's ruling of 02:5x): the Viability coherence line read the battery's verdict and not the
 * by-design items, so Shangjin (soak1k-9) printed "Look as closely as you like at Shangjin: nothing
 * about it fails to add up." above its own "By-Design Contradictions (1)". By-design items are not
 * battery findings, so the battery passes over them. The cure: ONE reader of the by-design list
 * (`validationOnPage.js :: byDesignItemsOf`, the list the tab prints), read by the desk's battery
 * reading too (`generalDeskRead.js :: recordCleanOf`); the vouching pool leaves wherever that list is
 * non-empty.
 * RE-KEYED 2026-12-23 (RUN 24; the forge's figures set for the opening, SAMPLE CURES S1 to S18 and the six commits of the
 * tuning): soak1k-9 holds no by-design item now; soak1k-82 (Sahlat al-Badd, a city) is the lowest of 0 to 82 that holds one
 * under a battery that passes.
 */
import { describe, expect, it } from 'vitest';
import { birth, ensureLaws } from '../../scripts/audit/soak-review/corpus.mjs';
import { generalDeskLines } from '../../src/components/new/generalDeskRead.js';
import { byDesignItemsOf } from '../../src/domain/display/validationOnPage.js';

const VOUCHES = /holds up; its story is clean|nothing about it fails to add up/;

describe('SW-B1 · DS-GEN-11: the coherence line never vouches above a by-design contradiction', () => {
  it('the vouching line prints over a clean record and leaves once a by-design row is on it', async () => {
    await ensureLaws();
    const s = birth(82).settlement;
    const lines = (/** @type {any} */ rec) => generalDeskLines(rec, { tier: rec.tier }).viability.verdictLines
      .map((/** @type {any} */ l) => (typeof l === 'string' ? l : l?.sentence ?? l?.text ?? JSON.stringify(l))).join(' ');
    expect(byDesignItemsOf(s.economicViability, s).length, 'premise: a by-design item is on the record').toBeGreaterThan(0);
    const clean = {
      ...s,
      structuralViolations: (s.structuralViolations || []).filter((/** @type {any} */ i) => i?.severity !== 'by_design'),
      economicViability: { ...s.economicViability, issues: (s.economicViability.issues || []).filter((/** @type {any} */ i) => i?.severity !== 'by_design') },
    };
    expect(byDesignItemsOf(clean.economicViability, clean)).toHaveLength(0);
    const battery = (/** @type {any} */ rec) => (rec.generationCoherenceReceipt?.judgments || []).find((/** @type {any} */ j) => j?.id === 'record_coherence_battery')?.status;
    expect(battery(clean), 'the record the zero pool once vouched over: the battery passes').toBe('pass');
    // anchored: the battery is asserted 'pass' above; SW-B2's 3e9de356e (the chair's STOP 1) took the vouching zero pool out
    expect(lines(clean), 'a clean, passing record prints no vouching line: the pool left at SW-B2').not.toMatch(VOUCHES);
  }, 60_000);

  it('soak1k-82 (Sahlat al-Badd): one by-design item on the tab, no vouching line above it', async () => {
    await ensureLaws();
    const s = birth(82).settlement;
    expect(byDesignItemsOf(s.economicViability, s).length).toBeGreaterThan(0);
    const lines = generalDeskLines(s, { tier: s.tier }).viability.verdictLines.map((/** @type {any} */ l) => (typeof l === 'string' ? l : l?.sentence ?? l?.text ?? JSON.stringify(l))).join(' ');
    // anchored: the by-design list is asserted non-empty above, the state the line must not vouch over
    expect(lines).not.toMatch(VOUCHES);
  }, 60_000);
});
