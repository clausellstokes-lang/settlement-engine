/**
 * W2-FIX-DATA-3 (2026-11-13), the chair's ruling on the round's first cut (REVIEW-W2A-3, twenty fresh towns read cold at
 * 817980b33, `docs/chair/2026-11-13/REVIEW-W2A-3-COLD-LIST.json` on lane/review-w2a-2026-11-12): three HIGH lines in
 * this lane's data files, each reproduced false at 1e93f4d11 in its town, in the app's configuration shape (the
 * reviewer's: DEFAULT_CONFIG, the stress panel with Random off, `_randomizePriorities`).
 *
 * THIS FILE REDS WHEN a small place prints one of them again, or when the place it is true in loses it.
 */
import { beforeAll, describe, expect, test } from 'vitest';

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { CULTURE_PROFILES, CULTURE_LINE_SIBLINGS } from '../../src/data/cultureProfiles.js';
import { atomHolds, declarationOf } from '../../src/domain/facts/factVocabulary.js';

/** A REVIEW-W2A-3 town in the app's shape (its seed names its size and the crises chosen in the panel). */
const born = (/** @type {string} */ seed) => {
  const m = /** @type {RegExpMatchArray} */ (seed.match(/^rw3-(\w+?)-(.+)-(\d+)$/));
  const stresses = m[2] === 'calm' ? [] : m[2].split('+');
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: m[1], selectedStressesRandom: false, selectedStresses: stresses, _randomizePriorities: true }), null, { seed, customContent: {} });
};
/** Every string of a record, joined, so a fragment anywhere in it (identity, notes, the arrival scene) is found. */
const everyString = (/** @type {any} */ o) => { const out = []; const walk = (/** @type {any} */ v) => { if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') for (const k of Object.keys(v)) walk(v[k]); }; walk(o); return out.join('\n'); };
/** Is a row refused at this tier, by the vocabulary's own reader? */
const refusedAt = (/** @type {unknown} */ row, /** @type {string} */ tier) => {
  const d = declarationOf(row);
  return d.needs.some((a) => atomHolds(a, { tier }) === false) || d.excludes.some((a) => atomHolds(a, { tier }) === true);
};

describe('W2-FIX-DATA-3: the round\'s high lines in this lane\'s files', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 60_000);

  test('a ceremonial precinct over a busy plaza is a town\'s; a small place has its own line (rw3-thorp-calm-2)', () => {
    const PRECINCT = 'a raised ceremonial precinct overlooks a broad and busy open plaza';
    const row = CULTURE_PROFILES.mesoamerican.architecturalDetails.find((r) => (typeof r === 'string' ? r : r.text) === PRECINCT);
    for (const tier of ['thorp', 'hamlet', 'village']) expect(refusedAt(row, tier), tier).toBe(true);
    for (const tier of ['town', 'city', 'metropolis']) expect(refusedAt(row, tier), tier).toBe(false);
    const twin = (CULTURE_LINE_SIBLINGS[PRECINCT] || []).find((l) => typeof l.twinOf === 'string');
    expect(twin, 'the small place has a line of its own').toBeTruthy();
    for (const tier of ['thorp', 'hamlet', 'village']) expect(refusedAt(twin, tier), tier).toBe(false);
    const text = everyString(born('rw3-thorp-calm-2'));
    expect(text).toContain(String(twin?.text));
    expect(text.split('\n').filter((t) => t.toLowerCase().includes('ceremonial precinct'))).toEqual([]);
  }, 60_000);

  test('rows of craftspeople, a row to each trade, stand only where a market does (rw3-thorp-calm-1)', async () => {
    const { ARRIVAL_PEOPLE } = await import('../../src/data/arrivalProse.js');
    const ROWS = 'Craftspeople sit working in rows, a different trade to each row.';
    const row = ARRIVAL_PEOPLE.mesoamerican.find((l) => (typeof l === 'function' ? l() : typeof l.text === 'function' ? l.text() : l.text) === ROWS);
    expect(declarationOf(row).needs).toContain('market');
    const town = born('rw3-thorp-calm-1');
    expect(town.institutions.some((/** @type {any} */ i) => /market/i.test(i.name)), 'the thorp has no market').toBe(false);
    expect(String(town.arrivalScene)).toMatch(/\S/);
    expect([String(town.arrivalScene)].filter((t) => t.includes('Craftspeople sit working in rows'))).toEqual([]);
  }, 60_000);

  test('a place of one forge does not "live by its forges"; a town of many still may (rw3-hamlet-plague_onset-1)', async () => {
    const { ARRIVAL_SENSES } = await import('../../src/data/arrivalProse.js');
    const smiths = ARRIVAL_SENSES.find((s) => s.key === 'smiths');
    // three lines have a twin for a place of one forge since: it names the one smithy, and a place of several refuses it. 2026-12-25 (round 2,
    // road, class 4): the smithies that stand are asked, no longer the size, so a town of one smithy is told of one
    const refusedWith = (/** @type {unknown} */ row, /** @type {boolean} */ severalSmithies) => {
      const d = declarationOf(row);
      return d.needs.some((a) => atomHolds(a, { severalSmithies }) === false) || d.excludes.some((a) => atomHolds(a, { severalSmithies }) === true);
    };
    const small = (smiths?.dominant || []).filter((/** @type {any} */ l) => (l.excludes || []).includes('several smithies'));
    expect(small).toHaveLength(3);
    for (const line of smiths?.dominant || []) {
      const ofOne = small.includes(line);
      expect(refusedWith(line, false), 'one smithy').toBe(!ofOne);
      expect(refusedWith(line, true), 'several smithies').toBe(ofOne);
    }
    for (const line of small) {
      const said = String(typeof line.text === 'function' ? line.text('Here') : line.text);
      expect(said).toMatch(/\bsmithy\b/);
      expect(said).not.toMatch(/forges|smithies/); // anchored: the same line is shown directly above to name the one smithy
    }
    const hamlet = born('rw3-hamlet-plague_onset-1');
    expect(hamlet.institutions.some((/** @type {any} */ i) => i.name === 'Resident smith (part-time)'), 'its one smith').toBe(true);
    expect(String(hamlet.arrivalScene)).toMatch(/Drumgorm/);
    expect([String(hamlet.arrivalScene)].filter((t) => /lives by its forges|forge smoke lies over the whole place|racks of new ironwork/i.test(t))).toEqual([]);
  }, 60_000);
});
