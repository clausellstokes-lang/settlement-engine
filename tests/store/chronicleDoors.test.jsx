/**
 * @vitest-environment jsdom
 *
 * tests/store/chronicleDoors.test.jsx: THE DOORS OF THE CHRONICLE THAT ARE NO PRESS OF SAVE (CHRONICLE 2): how a settlement was made, with every choice of
 * the Create page; the campaigns it stands in; the narration; and what a closed site, a lost connection, another account or a second device make of an
 * entry on its way: it is never lost, never sent for another, and never written over one that stands.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const server = vi.hoisted(() => ({ offline: false, code: '', sent: /** @type {any[]} */ ([]) }));
vi.mock('../../src/lib/campaigns.js', () => ({
  campaigns: { isConfigured: false, list: async () => [], upsert: async (/** @type {any} */ c) => c.id, delete: async () => {}, cache() {}, loadCached: () => [], clearCache() {}, loadTombstones: () => [], writeTombstones() {}, recordTombstone() {} },
  isCampaignActive: (/** @type {any} */ c) => (c?.accessState || 'active') === 'active', ACTIVE_CAMPAIGN_STATE: 'active',
}));
vi.mock('../../src/lib/settlementChanges.js', async (/** @type {any} */ importOriginal) => {
  const real = await importOriginal();
  return { ...real, addChange: async (/** @type {string} */ saveId, /** @type {any} */ entry) => {
    if (server.offline) throw new Error('Failed to fetch');
    if (server.code) throw Object.assign(new Error(server.code), { code: server.code });
    server.sent.push({ saveId, entry });
    return real.addChange(saveId, entry);
  } };
});

import { createCampaignSlice } from '../../src/store/campaignSlice.js';
import { createdLines } from '../../src/components/changeLog/createdLines.js';
import { createdAfter, lineAfter, resumeLines } from '../../src/store/lineAfter.js';
import { layNarration } from '../../src/store/narrationLine.js';
import { forgetWaiting, logSettled } from '../../src/components/changeLog/changeLogWriter.js';
import { sentenceText } from '../../src/components/changeLog/changeLogWords.js';
import { listChanges } from '../../src/lib/settlementChanges.js';
import { forgetHeld, waitingIn } from '../../src/lib/changesWaiting.js';

const turns = async () => { for (let i = 0; i < 8; i += 1) await new Promise((r) => { setTimeout(r, 0); }); await logSettled(); await new Promise((r) => { setTimeout(r, 3); }); };
const told = async (/** @type {string} */ id) => { await turns(); return (await listChanges(id)).entries.reverse(); };
const sentences = async (/** @type {string} */ id) => (await told(id)).map(sentenceText);
const state = /** @type {any} */ ({ savedSettlements: [{ id: 's1', settlement: { name: 'Ash' } }], savedSettlementsLoaded: true, auth: { user: { id: 'maker-1' } } });
const get = () => state;

beforeEach(() => { localStorage.clear(); forgetWaiting(); forgetHeld(); Object.assign(server, { offline: false, code: '', sent: [] }); state.auth = { user: { id: 'maker-1' } }; });

describe('the first entry', () => {
  const plain = { settType: 'random', culture: 'random_culture', contentProfile: 'grounded', _randomizePriorities: true, nearbyResourcesRandom: true, selectedStressesRandom: true, magicExists: true, priorityEconomy: 50 };

  it('says where the settlement came from', async () => {
    createdAfter(get, 's1', 'sample', {}, 'Millbrook');
    createdAfter(get, 's2', 'gallery', null, 'Wren');
    createdAfter(get, 's3', 'file');
    createdAfter(get, 's4', 'forged', { _config: plain });
    expect((await told('s1'))[0]).toMatchObject({ id: 'created', kinds: ['settlement'], own: [{ now: 'From the sample settlement Millbrook.' }] });
    expect(sentenceText((await told('s1'))[0])).toBe('Created the settlement.');
    expect((await told('s2'))[0].own[0].now).toBe('Imported from the Gallery, made by Wren.');
    expect((await told('s3'))[0].own[0].now).toBe('From a data file.');
    expect((await told('s4'))[0].own, 'what was left to chance is no choice').toEqual([]);
  });

  it('tells every choice made on the Create page, by its label there', () => {
    const lines = createdLines('forged', { neighborRelationship: { name: 'Dunmere' }, _config: {
      ...plain, customName: 'Ash', settType: 'town', tradeRouteAccess: 'river', terrainOverride: 'forest', culture: 'mixed', contentProfile: 'dark', settlementAgeMode: 'custom', settlementAgeYears: 300,
      monsterThreat: 'plagued', magicExists: false, _randomizePriorities: false, priorityEconomy: 90, priorityMilitary: 50, priorityMagic: 0, priorityReligion: 50, priorityCriminal: 50,
      nearbyResourcesRandom: false, nearbyResources: ['iron_deposits', 'grain_fields'], nearbyResourcesState: { iron_deposits: 'abundant' }, selectedStressesRandom: false, selectedStresses: ['under_siege'] } });
    const said = Object.fromEntries(lines.filter((l) => l.label).map((l) => [l.label, l.now]));
    expect(said).toMatchObject({ Name: 'Ash', Size: 'Town', 'Trade route': expect.any(String), Terrain: expect.any(String), 'Cultural tradition': 'Mixed', Age: expect.stringContaining('300'),
      'Regional threat': expect.any(String), 'Magic': 'No', Economy: expect.stringContaining('(90)'), 'Nearby resources': expect.stringContaining('(abundant)'), Crises: expect.any(String), Neighbour: 'Dunmere' });
    // the choice and its slider are both named "Magic" (the owner, 2026-12-25): one row alone says "Magic", and it is the choice's "No" (held above)
    expect(lines.filter((l) => l.label === 'Magic'), 'magic that is not there has no slider').toHaveLength(1);
    expect(JSON.stringify(lines)).not.toMatch(/undefined|_|null/);
  });

  it('is one: a second "created" never stands beside it', async () => {
    createdAfter(get, 's1', 'file'); await turns();
    createdAfter(get, 's1', 'gallery', null, 'Wren');
    expect(await sentences('s1')).toEqual(['Created the settlement.']);
    expect((await told('s1'))[0].own[0].now).toBe('From a data file.');
  });
});

describe('the campaigns', () => {
  const world = () => create(/** @type {any} */ (immer((/** @type {any[]} */ ...a) => ({ auth: { user: { id: 'maker-1' }, tier: 'premium', role: 'developer' }, savedSettlements: [{ id: 's1', name: 'Ash', settlement: { name: 'Ash' } }, { id: 's2', name: 'Elm', settlement: { name: 'Elm' } }],
    settlement: null, activeSaveId: null, updateSavedSettlement() {}, ...createCampaignSlice(.../** @type {[any, any, any]} */ (a)) }))));

  it('joining, moving, leaving, a new name and a deletion each tell every settlement they touch, and no other', async () => {
    const store = world();
    const at = () => /** @type {any} */ (store.getState());
    const [north, south] = [at().createCampaign('North'), at().createCampaign('South')];
    at().addToCampaign(north, 's1'); await turns();
    at().addToCampaign(north, 's1'); await turns(); // it stands there already
    at().addToCampaign(south, 's1'); await turns();
    at().renameCampaign(south, 'Far South'); await turns();
    at().renameCampaign(south, 'Far South'); await turns();
    at().removeFromCampaign(south, 's1'); await turns();
    at().addToCampaign(north, 's2'); await turns();
    await at().deleteCampaign(north);
    expect(await sentences('s1')).toEqual(['Added to the campaign North.', 'Moved from the campaign North to South.', 'The campaign South is now called Far South.', 'Removed from the campaign Far South.']);
    expect(await sentences('s2')).toEqual(['Added to the campaign North.', 'Removed from the campaign North, which was deleted.']);
  });
});

describe('the narration', () => {
  it('made, made again, removed', async () => {
    const row = { id: 's1', settlement: { name: 'Ash' }, aiData: /** @type {any} */ ({}) };
    const store = { savedSettlements: [row], auth: state.auth, updateSavedSettlement: (/** @type {any} */ _id, /** @type {any} */ part) => { store.savedSettlements = [{ ...store.savedSettlements[0], ...part }]; } };
    const at = () => store;
    layNarration(at, 's1', { aiSettlement: { thesis: 'One.' } }); await turns();
    layNarration(at, 's1', { aiSettlement: { thesis: 'Two.' } }); await turns();
    layNarration(at, 's1', { aiSettlement: null }); await turns();
    layNarration(at, 's1', { aiSettlement: null });
    expect(await sentences('s1')).toEqual(['Enhanced the settlement.', 'Enhanced the settlement again.', 'Removed the enhancement.']);
  });
});

describe('an entry on its way', () => {
  const act = (/** @type {string} */ name) => /** @type {any} */ ({ act: 'add', of: 'campaign', name });

  it('with no connection it waits in this browser and goes in its order with the next one', async () => {
    server.offline = true;
    lineAfter(true, get, 's1', act('One')); await turns();
    lineAfter(true, get, 's1', act('Two')); await turns();
    expect(server.sent).toEqual([]);
    expect(waitingIn('sending', 'maker-1')).toHaveLength(2);
    forgetWaiting(); forgetHeld(); // the site is closed and opened again
    server.offline = false;
    resumeLines(get);
    expect(await sentences('s1')).toEqual(['Added to the campaign One.', 'Added to the campaign Two.']);
    expect(waitingIn('sending', 'maker-1')).toEqual([]);
  });

  it('another account in this browser neither sends nor sees it; it goes once its own is here again', async () => {
    server.offline = true;
    lineAfter(true, get, 's1', act('One')); await turns();
    server.offline = false;
    state.auth = { user: { id: 'maker-2' } };
    resumeLines(get); await turns();
    expect(server.sent).toEqual([]);
    expect(waitingIn('sending', 'maker-2')).toEqual([]);
    state.auth = { user: { id: 'maker-1' } };
    resumeLines(get);
    expect(await sentences('s1')).toEqual(['Added to the campaign One.']);
  });

  it('a change that did not land leaves none; one of a settlement not in the list yet waits; one of a deleted settlement goes', async () => {
    lineAfter(Promise.resolve(false), get, 's1', act('One')); await turns();
    expect(server.sent).toEqual([]);
    server.code = 'SC404';
    lineAfter(true, () => ({ ...state, savedSettlementsLoaded: false }), 'new', act('One')); await turns();
    expect(waitingIn('sending', 'maker-1')).toHaveLength(1);
    lineAfter(true, get, 'gone', act('One')); await turns();
    expect(waitingIn('sending', 'maker-1')).toEqual([]);
  });

  it('two devices: both stand, in the order of their time', async () => {
    lineAfter(true, get, 's1', act('Second'), { at: '2026-12-24T10:00:02.000Z' }); await turns();
    const here = { ...localStorage };
    // the other device's entry comes later and is of an earlier moment
    forgetWaiting(); forgetHeld(); localStorage.clear();
    for (const [k, v] of Object.entries(here)) if (k.startsWith('sf_settlement_changes')) localStorage.setItem(k, /** @type {string} */ (v)); // the one table
    lineAfter(true, get, 's1', act('First'), { at: '2026-12-24T10:00:01.000Z' });
    expect(await sentences('s1')).toEqual(['Added to the campaign First.', 'Added to the campaign Second.']);
  });
});
