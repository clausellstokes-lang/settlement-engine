/**
 * engineTownChangeForced.test.js: THE SAME, WITH EVERYTHING FORCED ON (EDIT SERVICE, 2026-12-23). The heaviest settlement the wizard can
 * ask for, held as tests/build/engineTownChange.test.js holds the others: each of the twelve kinds with no book of workings and with a
 * book cut after every working, and no request larger than the function takes. A file of its own for its running time.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { bornAs, everyKind, forceAll, savedRow } from '../helpers/townChangeRuns.js';
import { doorAnswer, serverAnswer, wakeTheServer } from '../helpers/townChangeServer.js';

beforeAll(async () => { await loadGenerationLawPayloads(); await wakeTheServer(); }, 120_000);

describe('the server\'s answer to a change is the browser\'s door\'s own, with everything forced on', () => {
  it('all twelve kinds, whole and cut after every working, each request within the function\'s limit', async () => {
    const failures = [];
    // seed-loop: collected; every kind runs, and the roster is asserted once below
    for (const [settlement, change] of everyKind(bornAs(forceAll(), 'deploy-check-heavy'))) {
      const save = savedRow(settlement);
      const own = doorAnswer(save, change);
      const whole = await serverAnswer(save, change);
      const cut = await serverAnswer(save, change, { cut: true });
      if (JSON.stringify(whole.answer) !== own) failures.push(`${change.kind}: whole`);
      if (JSON.stringify(cut.answer) !== own) failures.push(`${change.kind}: cut`);
      if (!cut.answer.ok) failures.push(`${change.kind}: refused, ${cut.answer.code}`);
      if (cut.requests < 2 || cut.requests > 5) failures.push(`${change.kind}: ${cut.requests} requests`);
    }
    expect(failures).toEqual([]);
  }, 240_000);
});
