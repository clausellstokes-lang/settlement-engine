/**
 * forgedCrisesEvent.test.js: what generation_completed says of the crises of a new settlement. It names kinds of the site's own closed
 * list and nothing else; a settlement without one says an empty list; and no choice is said by a word outside
 * its list. The real action and the real pipeline run on a real store.
 */
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const H = vi.hoisted(() => ({ /** @type {any[]} */ sent: [] }));
vi.mock('../../src/lib/analytics.js', async (real) => {
  const all = /** @type {any} */ (await real());
  return { ...all, track: (/** @type {string} */ event, /** @type {any} */ props) => { if (event === all.EVENTS.GENERATION_COMPLETED) H.sent.push(props); } };
});

import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { CRISIS_KINDS } from '../../src/domain/facts/crisisKind.js';

const stub = (config) => () => ({
  auth: { user: null, tier: 'free', loading: false },
  config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road', selectedStressesRandom: false, ...config },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null,
  campaigns: [], campaignsLoaded: true, setCampaignRegionalGraph: () => {},
  isTierAllowed: () => true, canCustomizePreGeneration: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});

/** Forge one settlement with this config; answers it with what its event said. */
async function forge(config) {
  const store = create(immer((...a) => ({ ...stub(config)(), ...createSettlementSlice(...a) })));
  const settlement = await store.getState().generateSettlement('crises-of-a-forge-1');
  await vi.waitFor(() => expect(H.sent).toHaveLength(1), { timeout: 20_000 });
  return { types: [settlement.stressors || []].flat().map((s) => s.type), crises: H.sent[0].crises, event: H.sent[0] };
}

describe('the crises of a new settlement in generation_completed', () => {
  beforeEach(() => { H.sent.length = 0; });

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
});
