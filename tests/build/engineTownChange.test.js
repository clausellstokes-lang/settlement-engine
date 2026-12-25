/**
 * engineTownChange.test.js: THE SERVER WORKS A SETTLEMENT OVER AS THE BROWSER'S OWN DOOR DOES (EDIT SERVICE, 2026-12-23).
 *
 * The guarantee, driven on the REAL handler (bundled from supabase/functions/engine-generate/index.ts with the built engine bundle by the
 * repository's own loader, e2e/support/engineFunction.js): for each kind of change that works a settlement over, its answer to a
 * `townChange` is `applyTownChange`'s own (`src/domain/townEdit/door.js`, run here) after a JSON round trip of the record: the same
 * record, the same lines, the same refusal. It is held at every size and with everything forced on (engineTownChangeForced.test.js), with
 * no book of workings and with a book that is cut after every single working. A change takes up to five workings, three more for each
 * smaller institution an added one takes in, and one at the end while a crisis stands (crisisWeighed.js).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { standingCrises } from '../../src/domain/institutions/crisisMoves.js';
import { WORKING_KINDS } from '../../src/domain/townEdit/crimeRule.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { ADDS_THAT_TAKE_IN, bornAs, changesOf, everyKind, savedRow, takesIn, underAnotherRuler } from '../helpers/townChangeRuns.js';
import { askServer, doorAnswer, serverAnswer, wakeTheServer } from '../helpers/townChangeServer.js';

beforeAll(async () => { await loadGenerationLawPayloads(); await wakeTheServer(); }, 120_000);

describe('the server\'s answer to a change is the browser\'s door\'s own', () => {
  it('all twelve kinds in a thorp, a town, a city and a metropolis, with no book and with one cut after every working', async () => {
    const failures = [];
    // seed-loop: collected; every kind runs at every size, and the roster is asserted once below
    const runs = ['thorp', 'town', 'city', 'metropolis'].flatMap((settType) => everyKind(bornAs({ settType }, `town-change-${settType}`)).map((run) => /** @type {const} */ ([settType, ...run])));
    expect(runs).toHaveLength(4 * WORKING_KINDS.size);
    for (const [settType, settlement, change] of runs) {
      const save = savedRow(settlement);
      const own = doorAnswer(save, change);
      const whole = await serverAnswer(save, change);
      const cut = await serverAnswer(save, change, { cut: true });
      if (JSON.stringify(whole.answer) !== own) failures.push(`${settType} ${change.kind}: whole`);
      if (JSON.stringify(cut.answer) !== own) failures.push(`${settType} ${change.kind}: cut`);
      if (!cut.answer.ok) failures.push(`${settType} ${change.kind}: refused, ${cut.answer.code}`);
      if (whole.requests !== 1 || cut.requests < 2 || cut.requests > 5) failures.push(`${settType} ${change.kind}: ${whole.requests} and ${cut.requests} requests`);
    }
    expect(failures).toEqual([]);
  }, 240_000);

  it('an oversized institution that takes in none, under a ruler of the maker\'s own choice: five workings, and one more while a crisis stands', async () => {
    const save = savedRow(underAnotherRuler(bornAs({ settType: 'village' }, 'town-change-ruler')));
    const change = changesOf(save.settlement)[0];
    const cut = await serverAnswer(save, change, { cut: true });
    const workings = 5 + (standingCrises(save.settlement.stress).length ? 1 : 0);
    expect([cut.answer.ok, cut.requests, JSON.stringify(cut.answer) === doorAnswer(save, change)]).toEqual([true, workings, true]);
  }, 60_000);

  it('an institution that takes in smaller ones, one or more: three more workings for each, whole and cut after every working', async () => {
    for (const [settType, seed, name, forms, , workings] of ADDS_THAT_TAKE_IN) {
      const settlement = underAnotherRuler(bornAs({ settType }, seed));
      const [save, change] = [savedRow(settlement), { kind: 'add-institution', name }];
      const own = doorAnswer(save, change);
      const whole = await serverAnswer(save, change);
      const cut = await serverAnswer(save, change, { cut: true });
      expect([name, takesIn(settlement, name), whole.answer.ok, whole.requests, cut.requests]).toEqual([name, forms, true, 1, workings]);
      expect([name, JSON.stringify(whole.answer) === own, JSON.stringify(cut.answer) === own]).toEqual([name, true, true]);
    }
  }, 120_000);

  it('a refusal of the door comes back as the door gives it, with its detail', async () => {
    const save = savedRow(bornAs({ settType: 'thorp' }, 'town-change-thorp'));
    const refusals = [
      [save, { kind: 'add-institution', name: 'No such house' }], [save, { kind: 'remove-institution', name: 'No such house' }],
      [save, { kind: 'add-crisis', type: 'no-such-crisis' }], [save, { kind: 'remove-import', label: 'No such good' }],
      [{ ...save, phase: 'canon' }, { kind: 'add-crisis', type: 'famine' }], [{ ...save, campaignState: { canonizedAt: 5 } }, { kind: 'add-crisis', type: 'famine' }],
    ];
    for (const [row, change] of refusals) {
      const { answer, requests } = await serverAnswer(row, change, { cut: true });
      expect(answer.ok).toBe(false);
      expect(JSON.stringify(answer)).toBe(doorAnswer(row, change));
      expect(requests).toBe(1);
    }
    expect((await serverAnswer({ ...save, phase: 'canon' }, { kind: 'add-crisis', type: 'famine' })).answer).toEqual({ ok: false, code: 'canon_locked' });
    expect(applyTownChange(save, { kind: 'add-crisis', type: 'no-such-crisis' }).ok).toBe(false);
  }, 60_000);

  it('a place or a resource outside the closed lists or the limits is refused before the account is read and before any work', async () => {
    const save = savedRow(bornAs({ settType: 'thorp' }, 'town-change-thorp'));
    const place = (/** @type {object} */ fields) => ({ kind: 'change-place', ...fields });
    const bad = [
      [place({ size: 'thorp', population: 4 }), 'bad_population'], [place({ size: 'thorp', population: 31 }), 'bad_population'], [place({ size: 'metropolis', population: 1_000_001 }), 'bad_population'], [place({ size: 'town', population: '900' }), 'bad_population'],
      [place({ size: 'town', population: 900.5 }), 'bad_population'], [place({ population: 900 }), 'bad_population'], [place({ size: 'town' }), 'bad_population'], [place({ size: 'capital', population: 900 }), 'bad_place'], [place({ size: ['town'], population: 900 }), 'bad_place'],
      [place({ terrain: 'swamp' }), 'bad_place'], [place({ route: 'random_trade' }), 'bad_place'], [place({ threat: 'dire' }), 'bad_place'], [place({ terrain: 'hills', resources: 'both' }), 'bad_place'],
      [place({ terrain: ['hills'] }), 'bad_place'], [place({}), 'nothing_changed'], [place({ resources: 'land' }), 'nothing_changed'],
      [{ kind: 'change-resource', key: 'toString', state: 'there' }, 'bad_resource'], [{ kind: 'change-resource', key: 'coal_deposits', state: 'spent' }, 'bad_resource'], [{ kind: 'change-resource' }, 'bad_resource'],
    ];
    for (const [change, code] of bad) {
      let clock = 0;
      const { status, reply } = await askServer({ op: 'townChange', save, change }, { clock: () => { clock += 1; return 0; } });
      expect([JSON.stringify(change), status, reply, clock]).toEqual([JSON.stringify(change), 400, { error: 'invalid_change', code }, 0]);
      expect(applyTownChange(save, change)).toEqual({ ok: false, code });
    }
  }, 60_000);
});
