/**
 * tests/domain/dailyLifeRange125.test.js — POINT 125 (RANGE), BATCH R1: the eight Daily Life lines the twelfth chair ruled on
 * the words reader's verdicts (2026-11-29; the owner's veto), each printing in a born town of the proof corpus C.
 *
 * The three pools draw by rendezvous on a line's own id, keyed on the town's id (point 120, 124): a line added moves only
 * the towns whose key it outranks. THIS FILE REDS WHEN a line is missing from its branch, its id or its declaration
 * moves, or the named town no longer prints it in the slot (each red before the lines were placed: the eight towns
 * printed another line of the branch).
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { deriveDailyLifeSlot } from '../../src/domain/dailyLife.js';
import { OUTSIDER_IMPRESSIONS } from '../../src/data/dailyLife/outsiderImpressions.js';
import { RECENT_CHANGES } from '../../src/data/dailyLife/recentChanges.js';
import { COMMONER_RESENTMENTS } from '../../src/data/dailyLife/commonerResentments.js';

/** the eight, as ruled: slot, branch, id, words, declaration, and a C town (plan-C: `dp-<size>-<i>`, `{ settType }`) that prints it */
const RULED = Object.freeze([
  ['outsider_impressions', 'power', 'P15', 'Those who fall out with {power} soon find doors closing to them.', [], 'dp-thorp-1'],
  ['outsider_impressions', 'power', 'P16', 'People here keep a close eye on what {power} {power|does|do} next.', [], 'dp-thorp-7'],
  ['recent_changes', 'beat', 'B9', 'People here still disagree about what {event} meant for them.', [], 'dp-thorp-9'],
  ['recent_changes', 'beat', 'B10', 'Children here grow up hearing about {event}.', [], 'dp-thorp-15'],
  ['commoner_resentments', 'legitimacy', 'L16', 'When the harvest or the weather goes wrong, {gov} {gov|gets|get} the blame for that too.', ['government named'], 'dp-thorp-12'],
  ['commoner_resentments', 'legitimacy', 'L17', 'Some here have started taking their troubles to someone other than {gov}.', ['government named'], 'dp-thorp-22'],
  ['commoner_resentments', 'legitimacy', 'L18', 'Jokes about {gov} go down well among neighbours here.', ['government named'], 'dp-thorp-61'],
  ['commoner_resentments', 'legitimacy', 'L19', 'People here grudge {gov} whatever is asked of them.', ['government named'], 'dp-thorp-0'],
]);
/** @type {Record<string, Record<string, ReadonlyArray<{ id: string, text: string, needs: ReadonlyArray<string> }>>>} */
const POOLS = { outsider_impressions: OUTSIDER_IMPRESSIONS, recent_changes: RECENT_CHANGES, commoner_resentments: COMMONER_RESENTMENTS };

const esc = (/** @type {string} */ s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** the template as a pattern over its filled text: a name slot is any words; an agreement slot either form */
const filled = (/** @type {string} */ t) => new RegExp(esc(t).replace(/\\\{(?:power|gov|event|Event|Power)\\\}/g, '.+?').replace(/\\\{(?:power|gov)\\\|([^}]*?)\\\|([^}]*?)\\\}/g, '(?:$1|$2)'));

/** @type {Map<string, object>} */
const towns = new Map();
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const seed of new Set(RULED.map((r) => r[5]))) {
    const size = /^dp-(\w+)-\d+$/.exec(seed)?.[1] ?? 'thorp';
    towns.set(seed, generateSettlementPipeline(birthConfig({ settType: size }), null, { seed, customContent: {} }));
  }
}, 120000);

describe('R1: the eight ruled lines, in their branches and on the page', () => {
  it('each of the eight is in its branch, with its words and its declaration', () => {
    const bad = [];
    for (const [slot, branch, id, text, needs] of RULED) {
      const row = POOLS[slot][branch].find((l) => l.id === id);
      if (row?.text !== text) bad.push(`${slot} ${branch} ${id}: the words ${JSON.stringify(row?.text)}`);
      else if (JSON.stringify([...(row?.needs ?? [])]) !== JSON.stringify(needs)) bad.push(`${slot} ${branch} ${id}: needs ${JSON.stringify(row?.needs)}`);
    }
    expect(bad).toEqual([]);
  });

  it('each of the eight prints in its named C town', () => {
    const bad = [];
    for (const [slot, , id, text, , seed] of RULED) {
      const said = String(/** @type {{ text?: unknown }} */ (deriveDailyLifeSlot(slot, towns.get(seed)))?.text ?? '');
      if (!filled(text).test(said)) bad.push(`${id} in ${seed}: ${said}`);
    }
    expect(bad).toEqual([]);
  });
});
