/**
 * tests/store/townEditSessionPayloads.test.js: THE WORKING COPY ARMS THE SIMULATOR'S LAZY PAYLOADS (TOWN HOUSE 5, the
 * town chair's word of 07:04 UTC on 2026-12-19). A town born under the living-content law (its settings carry
 * `_livingContentLawVersion: 2`, as every town the app forges now does) is worked by the simulator, which throws where
 * that law's payload was never loaded (livingContentSeam.js). The door is pure and synchronous and arms nothing; the
 * working copy (`applyTownEditChange`) awaits densityCreateBoundary.js :: loadGenerationLawPayloads before it asks the
 * door, as every module that can reach the simulator awaits it first. Its own file: the payload's slot is per module
 * instance, so it starts empty here.
 */
import { describe, expect, it, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: vi.fn(() => Promise.resolve('save-1')), isConfigured: false },
}));

import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { applyTownEditChange, beginTownEdit, selectTownEdit } from '../../src/store/townEditSession.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { livingContentRosterLoaded } from '../../src/domain/content/livingContentSeam.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

describe('the working copy arms the simulator before a change', () => {
  it('a town under the living-content law: the bare door fails unarmed; the working copy arms the payload and the change stands', async () => {
    const settlement = generateSettlementPipeline(
      { settType: 'thorp', terrainOverride: 'plains', tradeRouteAccess: 'road', culture: 'germanic', monsterThreat: 'moderate' },
      null, { seed: 'amend-m2-0', customContent: {} },
    );
    for (const home of ['config', '_config']) settlement[home] = { ...settlement[home], _livingContentLawVersion: 2 };
    const row = { id: 'save-1', name: 'Ashford', timestamp: '2026-12-19T07:00:00.000Z', settlement };
    const change = { kind: 'add-crisis', type: 'under_siege' };
    expect(livingContentRosterLoaded()).toBe(false);
    const bare = applyTownChange(structuredClone(row), change);
    expect(bare).toMatchObject({ ok: false, code: 'kind_failed' });
    expect(String(bare.detail)).toMatch(/roster payload not loaded/);

    const store = create(immer((set, get) => ({ ...createSettlementSlice(set, get), savedSettlements: [row] })));
    beginTownEdit(store.getState, store.setState, 'save-1');
    const result = await applyTownEditChange(store.getState, store.setState, change);
    expect(result).toMatchObject({ ok: true, count: 1 });
    expect(livingContentRosterLoaded()).toBe(true);
    expect(selectTownEdit(store.getState()).town.settlement.config.stressTypes).toContain('under_siege');
  }, 300_000);
});
