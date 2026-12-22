/**
 * forgedLinesSayWho.test.js: three lines of the forge say who they speak of (the chair's units of 13:50 UTC on 2026-12-22). Two bodies of
 * the watch "catch", one "catches", and the reader's frame knows both; the established merchants are named; a famine's line that names a
 * person says whose friend is among the hoarders.
 */
import { describe, expect, it } from 'vitest';
import { COURT_AND_PRISON, COURT_NO_PRISON } from '../../src/generators/safetyProfile.js';
import { GUARD_LAW_FRAMES } from '../../src/domain/display/guardLineUnderTheLaw.js';
import { PRESSURE_SENTENCES } from '../../src/generators/narrativeText.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

describe('the forge says who', () => {
  it('two bodies catch, one catches, and each line is found by its frame', () => {
    [COURT_AND_PRISON, COURT_NO_PRISON].forEach((lines, i) => {
      const [two, one] = ['garrison and city watch', 'town watch'].map((force) => lines(force)[2]);
      expect(two).toContain(' Offenders the garrison and city watch catch ');
      expect(one).toContain(' Offenders the town watch catches ');
      for (const line of [two, one]) expect(GUARD_LAW_FRAMES[i].frame.test(line), line).toBe(true);
    });
  });

  it('a famine line that names a person says whose friend is among the hoarders; one that names nobody stands as it was', () => {
    const lineOf = (/** @type {any} */ who) => String(PRESSURE_SENTENCES.famine({ name: 'Ashford', govFaction: 'the Elders', foodRecord: null, ...who })
      .map((/** @type {any} */ row) => (typeof row === 'string' ? row : row.text)).find((/** @type {string} */ row) => / is among the hoarders\.$/.test(row)));
    expect(lineOf({ topNPCName: 'Berta Holm', topNPCRole: 'miller' })).toMatch(/^Berta Holm, the miller, knows .*; someone close to the miller is among the hoarders\.$/);
    expect(lineOf({ topNPCName: null, topNPCRole: null })).toMatch(/^Someone knows .*; someone close to them is among the hoarders\.$/);
  });

  it('the merchants of a town are named, and in one form', () => {
    const lines = Array.from({ length: 12 }, (_, i) => generateSettlementPipeline({ settType: 'town' }, null, { seed: `who-${i}`, customContent: {} }))
      .flatMap((s) => s.powerStructure.factions.map((/** @type {any} */ f) => String(f.desc)));
    expect(lines.some((line) => line.startsWith('The established merchants fund civic works'))).toBe(true);
    expect(lines.filter((line) => line.includes('Established merchant community'))).toEqual([]);
  }, 60000);
});
