/**
 * R3-TABS-4, the chair's ruling (e) of 2026-11-14 on the fresh reader's F8 (LOW, a carried twin of the lane's History
 * rename): the Plot Hooks tab and the PDF name an event by the same name History prints. `exile_return` events are
 * an occupation's aftermath ("Occupation Legacy" on History) and `occupation_infiltration` events enemy agents and
 * denunciations ("Infiltration Fear"); plotHooks.js :: EVENT_LABELS still said "Exile & Return" and "Occupation":
 * "Exile & Return Event" in 209 and "Occupation Event" in 307 towns of the reader's 1,536 at c75fa4f9e (both 0 after).
 * RED-FIRST at c75fa4f9e: the four towns below.
 */
import { beforeAll, describe, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { collectPlotHooks } from '../../src/domain/dossier/plotHooks.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const birth = (seed) => {
  const m = seed.match(/^rr3-(thorp|hamlet|village|town|city|metropolis)-([a-z_+]+)-rand-(\d+)$/);
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: m[1], selectedStressesRandom: false, selectedStresses: m[2] === 'calm' ? [] : m[2].split('+'), _randomizePriorities: true }), null, { seed, customContent: {} });
};
// RE-KEYED 2026-12-23 (RUN 20; the forge's figures set for the opening): were calm-rand-4 and under_siege-rand-1, whose past holds no
// such event now; each is the lowest of its family whose past holds the same kind (an infiltration), with hooks
const SEEDS = ['rr3-thorp-calm-rand-1', 'rr3-thorp-politically_fractured-rand-2', 'rr3-thorp-calm-rand-36', 'rr3-thorp-under_siege-rand-15'];
const HISTORY_NAME = { exile_return: 'Occupation', occupation_infiltration: 'Infiltration' };
const TOWNS = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const seed of SEEDS) TOWNS[seed] = birth(seed);
}, 300000);

describe('Plot Hooks name an event as History does (F8)', () => {
  test('each hook of an occupation\'s event carries History\'s name, and no hook the retired one', () => {
    const failures = collectSeedFailures(SEEDS, (seed) => {
      const s = TOWNS[seed];
      const events = (s.history?.historicalEvents || []).filter((e) => HISTORY_NAME[e.type] && (e.plotHooks || []).length);
      if (!events.length) throw new Error('premise: no such event with hooks');
      const sources = collectPlotHooks(s).map((h) => h.source);
      for (const bad of ['Exile & Return Event', 'Occupation Legacy Event', 'Infiltration Fear Event', 'Exile Return Event', 'Occupation Infiltration Event',
        ...Object.values(HISTORY_NAME).map((n) => `${n} Event`)]) if (sources.includes(bad)) throw new Error(`prints "${bad}"`);
      // RE-AIMED 2026-12-22 (row 508): the hook is named by the event's own name, which History prints (was "<kind> Event")
      for (const e of events) if (!e.name || !sources.includes(e.name)) throw new Error(`no "${e.name}"`);
    });
    expectNoSeedFailures(failures, 'the event named once');
  });
});
