/** @vitest-environment jsdom */
/**
 * libraryCardEmptyMenu.test.jsx: A CARD'S MENU THAT WOULD HOLD NO LINE DRAWS NO CONTROL (CURES AFTER 15, item (7), C8 (a); the
 * chair's word of 06:57 UTC on 2026-12-19, ruled at 09:01 UTC, built after merge 16). In the Library a draft's card opened an empty
 * "Actions" menu where the Canonize line is hidden by its switch (`config/bookmarkLines.js :: CANONIZE_LINE_SHOWN`, closed) and no
 * campaign line draws. The control is drawn only when at least one of its lines would draw; nothing else of the card moves, no
 * switch changes, and who may do what stays to the letter.
 */
import React from 'react';
import { describe, it, expect, afterEach, beforeAll, vi } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';
const BL = vi.hoisted(() => ({ canonize: false }));
vi.mock('../../src/config/bookmarkLines.js', () => ({
  get CANONIZE_LINE_SHOWN() { return BL.canonize; }, FULL_EDITOR_LINE_SHOWN: false,
}));
import { useStore } from '../../src/store/index.js';
import { SettlementCard } from '../../src/components/settlements/SettlementCard.jsx';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';

beforeAll(async () => {
  await preloadCampaignRuntimeForStore(useStore);
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
});
afterEach(() => { cleanup(); BL.canonize = false; });

const base = { allModifiers: new Map(), onView: vi.fn(), deleteId: null, setDeleteId: vi.fn(), deleteConfirmed: vi.fn(), campaigns: [],
  addToCampaign: vi.fn(), removeFromCampaign: vi.fn(), currentCampaignId: null, onCanonize: vi.fn() };
const save = (phase) => ({ id: `s-${phase}`, name: 'Greenhollow', tier: 'town', timestamp: Date.now(), campaignState: { phase },
  settlement: { economicState: { prosperity: 'Comfortable' }, config: { monsterThreat: 'safe', tradeRouteAccess: 'road' },
    powerStructure: { factions: [{ faction: 'Council', power: 100 }] } } });
const control = (s, props = {}) => { render(<SettlementCard s={s} {...base} {...props} />); return screen.queryByRole('button', { name: /^Actions for / }); };
const CAMPAIGN = { id: 'c1', name: 'The North' };

describe('the Library card\'s "Actions" control', () => {
  it('a draft with the switch closed and no campaign line: no control is drawn', () => {
    expect(control(save('draft'))).toBeNull();
  });
  it('drawn wherever one line would draw: the switch open, a canon town, a campaign to add to, a campaign to leave, a new campaign', () => {
    BL.canonize = true; expect(control(save('draft')), 'switch open').not.toBeNull(); cleanup(); BL.canonize = false;
    expect(control(save('canon')), 'canon').not.toBeNull(); cleanup();
    expect(control(save('draft'), { campaigns: [CAMPAIGN] }), 'add to').not.toBeNull(); cleanup();
    expect(control(save('draft'), { campaigns: [CAMPAIGN], currentCampaignId: 'c1' }), 'remove from').not.toBeNull(); cleanup();
    expect(control(save('draft'), { canManageCampaigns: true }), 'new campaign').not.toBeNull();
  });
});
