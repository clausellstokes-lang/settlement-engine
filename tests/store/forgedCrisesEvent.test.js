/**
 * forgedCrisesEvent.test.js: what generation_completed says of the crises of a new settlement. It names kinds of the site's own closed
 * list and nothing else; a settlement without one says an empty list; and no choice is said by a word outside
 * its list. Beside it one settlement_measured for each forge. The real action and the real pipeline run on a real store.
 */
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const H = vi.hoisted(() => ({ /** @type {any[]} */ sent: [], /** @type {any[]} */ measured: [] }));
vi.mock('../../src/lib/analytics.js', async (real) => {
  const all = /** @type {any} */ (await real());
  return { ...all, track: (/** @type {string} */ event, /** @type {any} */ props) => { if (event === all.EVENTS.GENERATION_COMPLETED) H.sent.push(props); if (event === all.EVENTS.SETTLEMENT_MEASURED) H.measured.push(props); } };
});

import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { CRISIS_KINDS } from '../../src/domain/facts/crisisKind.js';
import { FORTUNE_LAW_CONFIG_KEY, GOODS_ACCOUNT_LAW_VERSION } from '../../src/domain/fortune/fortuneLaw.js';
import { balanceOf } from '../../src/lib/balanceCodes.js';

const stub = (config, more) => () => ({
  auth: { user: null, tier: 'free', loading: false },
  config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road', selectedStressesRandom: false, ...config },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
  campaigns: [], campaignsLoaded: true, setCampaignRegionalGraph: () => {},
  isTierAllowed: () => true, canCustomizePreGeneration: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {}, ...more,
});

/** Forge one settlement with this config; answers it with what its event said. */
async function forge(config, more = {}, options = undefined) {
  const store = create(immer((...a) => ({ ...stub(config, more)(), ...createSettlementSlice(...a) })));
  const settlement = await store.getState().generateSettlement('crises-of-a-forge-1', options);
  await vi.waitFor(() => expect(H.sent).toHaveLength(1), { timeout: 20_000 });
  return { settlement, types: [settlement.stressors || []].flat().map((s) => s.type), crises: H.sent[0].crises, event: H.sent[0] };
}

describe('the crises of a new settlement in generation_completed', () => {
  beforeEach(() => { H.sent.length = 0; H.measured.length = 0; });

  test('each kind once, by its code', async () => {
    const { types, crises } = await forge({ selectedStresses: ['famine', 'under_siege'] });
    expect(types).toEqual(expect.arrayContaining(['famine', 'under_siege']));
    expect([...crises].sort()).toEqual([...new Set(types)].sort());
    for (const kind of crises) expect(CRISIS_KINDS).toContain(kind);
  });

  test('none is an empty list', async () => {
    expect(await forge({ selectedStresses: [] })).toMatchObject({ types: [], crises: [] });
  });

  test('a crisis outside the closed list is not named', async () => {
    const { types, crises, event } = await forge({ selectedStresses: ['famine'], stressorEdits: { added: [{ type: 'Written By Hand', name: 'Written By Hand', source: 'event' }] } });
    expect(types).toContain('Written By Hand');
    expect(crises).toEqual(['famine']);
    expect(Object.keys(event.stressor_genesis)).toContain('famine');
    expect(JSON.stringify(event)).not.toMatch(/written by hand/i); // anchored: the settlement holds it, one line up
  });

  test('a word written into a choice, as an imported file can bring one, is said as other', async () => {
    const { event } = await forge({ selectedStresses: [], terrainOverride: 'Lady Mirelle Wood', tradeRouteAccess: 'Mirelles Way', monsterThreat: 'Lord Vane', _neighbourRelType: 'Vanes sister' });
    expect(event).toMatchObject({ tier: 'town', culture: 'germanic', terrainType: 'other', tradeRouteAccess: 'other', monsterThreat: 'other', neighbour_relationship_type: 'other' });
    expect(JSON.stringify(event)).not.toMatch(/mirelle|vane/i); // anchored: the three are found above, each as 'other'
  });

  test('it says which fields were chosen, as the settings stood when they were sent', async () => {
    const { event } = await forge({ ...DEFAULT_CONFIG, settType: 'town', culture: 'norse', settlementAgeMode: 'custom', settlementAgeYears: 640 }, { randomSliderMode: null }, { form: true });
    expect(event).toMatchObject({ tier: 'town', culture: 'norse', age: '500_or_more', content: 'grounded', neighbour: 'no', resources: 'left', chosen: ['size', 'culture', 'age'] });
    expect(JSON.stringify(event)).not.toContain('640'); // anchored: the band of those years is found above
  });

  test('a random size aimed at what the account may forge is not chosen', async () => {
    const { event } = await forge({ ...DEFAULT_CONFIG }, { randomSliderMode: true, isTierAllowed: (/** @type {string} */ t) => ['hamlet', 'village', 'town'].includes(t) || t === 'random' });
    expect(['hamlet', 'village', 'town']).toContain(event.tier);
    expect(event.chosen).toEqual([]);
  });

  test('a visitor who may set nothing chose nothing, whatever their stored settings hold', async () => {
    const { event } = await forge({ ...DEFAULT_CONFIG, culture: 'norse', monsterThreat: 'plagued' }, { canCustomizePreGeneration: () => false, randomSliderMode: false });
    expect(event).toMatchObject({ tier: 'town', chosen: [] });
  });

  // RE-AIMED 2026-12-25 (SAMPLE WORDS I8): was "a sample opened from its card says that it is one and no choice", and none was measured. A sample is not forged
  // any more, so the lane has one way to tell of a forge, and the options of an old visit are no part of it.
  test('the options of an old visit are not read: the reader\'s own settings are forged and told', async () => {
    const { event } = await forge({ ...DEFAULT_CONFIG, settType: 'town', culture: 'germanic' }, { randomSliderMode: null }, { intent: 'sampleFork', config: { settType: 'town', culture: 'norse' } });
    expect(event).toMatchObject({ tier: 'town', culture: 'germanic', chosen: ['size', 'culture'] });
    expect(event.sample).toBeUndefined(); // anchored: the event itself is found above
  });

  test('how a new settlement stands is sent once for each forge, as it is handed back', async () => {
    const lawful = { [FORTUNE_LAW_CONFIG_KEY]: GOODS_ACCOUNT_LAW_VERSION };
    const { settlement } = await forge({ ...DEFAULT_CONFIG, settType: 'town', selectedStressesRandom: false, selectedStresses: ['famine'], ...lawful });
    await vi.waitFor(() => expect(H.measured.length).toBeGreaterThan(0), { timeout: 20_000 });
    expect(H.measured).toEqual([expect.objectContaining({ moment: 'forged', size: 'town', crises: ['famine'], ...balanceOf(settlement) })]);
  });
});
