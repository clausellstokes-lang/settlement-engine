/** @vitest-environment jsdom */
/**
 * joinChosenCampaign.test.jsx: THE CAMPAIGN CHOSEN ON THE FORGE PAGE (MEND 1, unit (E); the twenty-fifth chair's order of
 * 2026-12-21). "Place in region" says "Once saved, this settlement joins <the campaign's name>.": at its first save, by each road
 * that first saves a forged settlement, it is in that campaign, once, by the store's own `addToCampaign`. The save never waits
 * on it and never fails by it. (BuyThisDossier.jsx saves for a plan that may hold no campaign alone, so it asks nothing.) On the real store; the two services under it are stand-ins.
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const H = vi.hoisted(() => ({ n: 0, saved: [], fail: false }));
vi.mock('../../src/lib/saves.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, saves: { ...actual.saves, list: vi.fn(async () => []), save: vi.fn(async (p) => { if (H.fail) throw new Error('down'); H.saved.push(p); H.n += 1; return `save-${H.n}`; }) } };
});
vi.mock('../../src/store/saveMoments.js', () => ({ recordSaveMomentForActiveSave: vi.fn(async () => {}) }));

import { useStore, registerAuthIntentHandlers } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import { joinChosenCampaign } from '../../src/store/joinChosenCampaign.js';
import { SaveToLibraryButton } from '../../src/components/generate/SaveToLibraryButton.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const camp = (id, more = {}) => ({ id, name: `Campaign ${id}`, accessState: 'active', settlementIds: [], ...more });
const members = (id) => useStore.getState().campaigns.find((c) => c.id === id)?.settlementIds;
const forged = (targetCampaignId = 'c1') => ({ name: 'Zq Ford', tier: 'town', _config: { settType: 'town', targetCampaignId } });
const settle = () => new Promise((r) => { setTimeout(r, 60); });

beforeEach(async () => {
  await preloadCampaignRuntimeForStore(useStore);
  H.n = 0; H.saved = []; H.fail = false;
  useStore.setState((s) => ({ auth: { ...s.auth, tier: 'premium', user: { id: 'u1' } }, campaigns: [camp('c1'), camp('c2')], campaignsLoaded: true,
    campaignMutationLocks: [], onboardingNudge: null, activeSaveId: null, savedSettlements: [] }));
});
afterEach(() => cleanup());

/** Each road that first saves a forged settlement: it saves, and answers once the save has landed. */
const ROADS = {
  'the Save on the page': async (settlement) => {
    render(<SaveToLibraryButton settlement={settlement} canSave onSignIn={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /save to library/i }));
    await screen.findByText('Saved to Library');
  },
  'the save after signing in': async (settlement) => {
    let handler;
    registerAuthIntentHandlers({ INTENTS: { SAVE_SETTLEMENT: 'save-settlement' }, registerHandler: (_k, fn) => { handler = fn; } });
    const id = await handler({ name: settlement.name, tier: settlement.tier, settlement, config: settlement._config }, { user: { id: 'u1' } });
    expect(id, 'the save stands').toBe('save-1');
  },
};

describe('the campaign chosen on the Forge page', () => {
  test('the choice is in the config the settlement is forged with', () => {
    const town = generateSettlementPipeline({ settType: 'thorp', targetCampaignId: 'c1' }, null, { seed: 'zq-join', customContent: {} });
    expect(town._config.targetCampaignId).toBe('c1');
  });

  test.each(Object.keys(ROADS))('%s: the settlement joins it, once', async (road) => {
    await ROADS[road](forged());
    await waitFor(() => expect(members('c1')).toEqual(['save-1']));
    expect(members('c2')).toEqual([]);
    expect(H.saved.length).toBe(1);
    expect(useStore.getState().onboardingNudge ?? '').not.toMatch(/did not join/); // anchored: the member is counted above
  });

  test('a save made again joins nothing a second time', async () => {
    render(<SaveToLibraryButton settlement={forged()} canSave onSignIn={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /save to library/i }));
    await waitFor(() => expect(members('c1')).toEqual(['save-1']));
    cleanup();
    render(<SaveToLibraryButton settlement={forged()} canSave onSignIn={() => {}} />); // still the active saved settlement
    fireEvent.click(screen.getByRole('button', { name: /save to library/i }));
    await waitFor(() => expect(H.saved.length).toBe(2));
    await settle();
    expect(members('c1')).toEqual(['save-1']);
  });

  test('a save that failed and is pressed again joins once', async () => {
    H.fail = true;
    render(<SaveToLibraryButton settlement={forged()} canSave onSignIn={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /save to library/i }));
    await screen.findByRole('alert');
    expect(members('c1')).toEqual([]);
    H.fail = false;
    fireEvent.click(screen.getByRole('button', { name: /save to library/i }));
    await waitFor(() => expect(members('c1')).toEqual(['save-1']));
  });

  test.each(Object.keys(ROADS))('%s: the campaign deleted in between: the save stands and nothing joins', async (road) => {
    useStore.setState({ campaigns: [camp('c2')] });
    await ROADS[road](forged());
    await settle();
    expect(H.saved.length).toBe(1);
    expect(members('c2')).toEqual([]);
    expect(screen.queryByRole('alert')).toBeNull(); // anchored: the save itself is counted two lines above
    expect(useStore.getState().onboardingNudge).toBe('Zq Ford was saved, but did not join its campaign. Add it from the Library.');
  });

  test.each(Object.keys(ROADS))('%s: the campaign refuses: the save stands, and the save\'s own line names it', async (road) => {
    useStore.setState({ campaigns: [camp('c1', { worldState: { pausedAdvance: { id: 'p' } } })] });
    await ROADS[road](forged());
    await settle();
    expect(H.saved.length).toBe(1);
    expect(members('c1')).toEqual([]);
    expect(useStore.getState().onboardingNudge).toBe('Zq Ford was saved, but did not join Campaign c1. Add it from the Library.');
  });

  test('the act\'s own refusals come back as its answer: a campaign gone, a campaign at work', async () => {
    const ask = (campaignId) => joinChosenCampaign({ saveId: 's', config: { targetCampaignId: campaignId }, store: useStore });
    expect(await ask('gone')).toMatchObject({ ok: false, reason: 'campaign_not_found' });
    useStore.setState({ campaigns: [camp('c1', { worldState: { pausedAdvance: { id: 'p' } } })] });
    expect(await ask('c1')).toMatchObject({ ok: false, reason: 'advance_paused' });
    expect(members('c1')).toEqual([]);
  });

  test('an account that may hold no campaign: the save stands and nothing is asked', async () => {
    useStore.setState((s) => ({ auth: { ...s.auth, tier: 'free' } }));
    await ROADS['the Save on the page'](forged());
    await settle();
    expect(members('c1')).toEqual([]);
    expect(await joinChosenCampaign({ saveId: 's', config: { targetCampaignId: 'c1' }, store: useStore })).toBeNull();
  });

  test('campaigns not yet loaded are loaded first; an account that changes meanwhile joins nothing', async () => {
    const loaded = (after) => ({ campaigns: [], campaignsLoaded: false, loadCampaigns: async () => { useStore.setState({ campaigns: [camp('c1')], campaignsLoaded: true, ...after }); } });
    const real = useStore.getState().loadCampaigns;
    try {
      useStore.setState(loaded({}));
      expect(await joinChosenCampaign({ saveId: 's1', config: { targetCampaignId: 'c1' }, store: useStore })).toMatchObject({ ok: true });
      expect(members('c1')).toEqual(['s1']);
      useStore.setState(loaded({ auth: { ...useStore.getState().auth, user: { id: 'u2' } } }));
      expect(await joinChosenCampaign({ saveId: 's2', config: { targetCampaignId: 'c1' }, store: useStore })).toEqual({ ok: false, reason: 'owner_changed' });
      expect(members('c1')).toEqual([]);
    } finally { useStore.setState({ loadCampaigns: real }); }
  });
});
