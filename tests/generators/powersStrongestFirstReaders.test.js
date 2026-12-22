/**
 * tests/generators/powersStrongestFirstReaders.test.js — D4 (the tenth chair's BIRTH-2; intake item 1, "ORDER-TAIL";
 * RULINGS G2 and G4): THE ONE SORTING READER. The stored powers are not always strongest-first
 * (`display/powersStrongestFirst.js` names the two writers); every LIVE reader that takes the strongest power, or the
 * first few, reads the roster through that one leaf. The stored ORDER is not changed.
 *
 *   (a) RED FIRST, BY NAME, on real births of the close's two corpora (C: `birthConfig({ settType })`; V:
 *       `birthConfig({ ...DEFAULT_CONFIG, settType, _randomizePriorities: true })`), measured at 0ec96f13d8
 *       (`docs/chair/2026-11-24/tenth/gen/birth-2/probes/d4order.census.jsx`): C dp-city-5 (its last row, 20, outweighs
 *       its second, third and fourth); V dp-town-93 and dp-city-134 (the fold left the ruler behind a weaker first row). The template
 *       narrative's five powers (`aiLayer.js :: extractFullContext`, live through `OutputContainer.jsx ::
 *       runTemplateNarrative`) are the five strongest. THE ORACLE IS THE RAW RECORD: the stored numbers ranked by the
 *       test's own comparison, never by the leaf.
 *   (b) THE BIRTH-TIME AND REGENERATION READERS (G2 (2), G4 (3)): the pressure sentence's and the NPC summary's
 *       `topFaction` (`narrativeGenerator.js :: genPressureDetail`, `genSettSummary`) and the history's `dominantFaction`,
 *       `secFaction`, `altFaction` (`historyGenerator.js`) take the roster through the leaf; no positional read of the
 *       roster is left in them. (On C and V they move no birth: C 0, V 0; the proof is the record census.)
 *   (c) the leaf: a copy, strongest first, ties in the roster's order, no number as 0, no mutation.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { extractFullContext } from '../../src/generators/aiLayer.js';
import { powersStrongestFirst } from '../../src/domain/display/powersStrongestFirst.js';
// RE-PICKED 2026-12-22 (the grid of governments, the names by people, the crime road): the lowest seed of the same family that holds the row's own rule: dp-city-5 -> dp-city-4, dp-town-93 -> dp-town-7

/** @param {string} seed @param {'C'|'V'} corpus */
function birth(seed, corpus) {
  const settType = seed.split('-')[1];
  const config = corpus === 'C' ? { settType } : { ...DEFAULT_CONFIG, settType, _randomizePriorities: true };
  return generateSettlementPipeline(birthConfig(config), null, { seed, customContent: {} });
}
/** The oracle: the raw roster ranked by its stored numbers, the test's own comparison (ties keep the roster's order). */
const ranked = (/** @type {any} */ s) => (s.powerStructure.factions || [])
  .map((/** @type {any} */ f, /** @type {number} */ i) => ({ name: String(f.faction), power: Number(f.power) || 0, i }))
  .sort((/** @type {any} */ a, /** @type {any} */ b) => (a.power === b.power ? a.i - b.i : b.power - a.power));

const CASES = Object.freeze([['dp-city-4', 'C'], ['dp-town-7', 'V'], ['dp-city-134', 'V']]);
/** @type {Record<string, any>} */
const births = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [seed, corpus] of CASES) births[`${corpus} ${seed}`] = birth(seed, corpus);
}, 180000);

describe('D4 (a): the template narrative takes the five strongest', () => {
  it('every case stores its powers out of power order (the measure, re-read), and its five are the five strongest', () => {
    /** @type {string[]} */
    const wrong = [];
    for (const [seed, corpus] of CASES) {
      const s = births[`${corpus} ${seed}`];
      const stored = s.powerStructure.factions.map((/** @type {any} */ f) => String(f.faction));
      if (JSON.stringify(stored) === JSON.stringify(ranked(s).map((f) => f.name))) wrong.push(`${seed}: stored in power order`);
      const five = ranked(s).slice(0, 5).map((f) => `${f.name} (${f.power}%)`);
      if (JSON.stringify(extractFullContext(s).factions) !== JSON.stringify(five)) wrong.push(`${seed}: ${JSON.stringify(extractFullContext(s).factions)}`);
    }
    expect(wrong).toEqual([]);
  });
});

describe('D4 (b): the stored-text readers take the roster through the leaf', () => {
  /** @param {string} path @param {string} fn the function whose body is read */
  const bodyOf = (path, fn) => {
    const src = readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
    const at = src.indexOf(`const ${fn} = `);
    return at < 0 ? '' : src.slice(at, src.indexOf('\n};', at));
  };
  it('genSettSummary, genPressureDetail, buildHistoryContext and buildHistoricalEvent read through powersStrongestFirst', () => {
    const READERS = [
      ['src/generators/narrativeGenerator.js', 'genSettSummary', ['topFaction']],
      ['src/generators/narrativeGenerator.js', 'genPressureDetail', ['topFaction']],
      ['src/generators/historyGenerator.js', 'buildHistoryContext', ['dominantFaction']],
      ['src/generators/historyGenerator.js', 'buildHistoricalEvent', ['secFaction', 'altFaction']],
    ];
    /** @type {string[]} */
    const wrong = [];
    for (const [path, fn, names] of READERS) {
      const body = bodyOf(String(path), String(fn));
      if (!body) { wrong.push(`${path} :: ${fn} not found`); continue; }
      for (const name of /** @type {string[]} */ (names)) {
        const line = body.split('\n').find((l) => l.includes(`const ${name} =`)) || '';
        if (!line.includes('powersStrongestFirst(') || /factions\??\.?\[[01]\]/.test(line)) wrong.push(`${fn} :: ${name}: ${line.trim()}`);
      }
    }
    expect(wrong).toEqual([]);
  });
});

describe('D4 (c): the leaf', () => {
  it('a copy, strongest first, ties in the roster order, no number as 0, input untouched', () => {
    const roster = [{ faction: 'A', power: 10 }, { faction: 'B', power: 30 }, { faction: 'C' }, { faction: 'D', power: 30 }, { faction: 'E', power: '12' }];
    const before = JSON.stringify(roster);
    const out = powersStrongestFirst(roster);
    expect(out.map((f) => f.faction)).toEqual(['B', 'D', 'E', 'A', 'C']);
    expect(out).not.toBe(roster);
    expect(JSON.stringify(roster)).toBe(before);
    expect(powersStrongestFirst(null)).toEqual([]);
    expect(powersStrongestFirst(undefined)).toEqual([]);
  });
});
