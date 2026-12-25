/** @vitest-environment jsdom */
/**
 * silentRefusalSurfaces.test.jsx — THE THREE SURFACES THE CURE HAD NOT REACHED.
 *
 * ── THE CLASS, AND WHY IT SURVIVED ITS OWN CURE ────────────────────────────────
 * ⛔ NO GATE REFUSES SILENTLY (owner ruling, ODQ §934.24(c)). The generation lane
 * records WHY it refused and four surfaces were wired to render it. Three were not,
 * and an adversarial review of the second wave found each one with a receipt:
 *
 *   generate/LayeredConfigurationPanel.jsx  the exact-seed forge — `await generate(seed)`
 *     with no null check, no catch, and a `finally` that cleared the spinner. (The
 *     field is REMOVED by point 129, 2026-12-01; its arm now proves it stays gone.)
 *   HomeHero.jsx — turned the null into a hand-made throw, so the catch rendered
 *     `errors.forgeStart` ("The forge stalled… Try once more") OVER the recorded
 *     reason. "Try once more" is false advice at a cap: the retry cannot succeed.
 *   SettlementsPanel.jsx — answered EVERY null with the purchase modal, so a spent
 *     allowance or a failed chunk was shown a checkout for a problem money does not fix.
 *
 * ── WHAT IS PROVED HERE ────────────────────────────────────────────────────────
 * Each surface is MOUNTED and CLICKED, with the store's `generateSettlement` behaving
 * exactly as the lane does — recording a reason and returning null — and the rendered
 * words are read back off the DOM. The copy is derived through `refusalCopy`, never
 * typed here, so a re-worded sentence moves this file's expectations with it.
 *
 * EACH ARM CARRIES ITS CONTROL: a real THROW must still reach `errors.forgeStart`, and
 * the purchase modal must still open for the one reason that has a door to sell.
 *
 * ⚠ ONE ARM IS NOT ABOUT SILENCE, and it is here because it is the same click. The
 * Library's fork also omitted the curated-seed INTENT (ODQ §934.24(b)) that its twin on
 * /create passes, so the same fork spent the day's allowance on one surface and was
 * exempt on the other. Pinned beside the refusal arms rather than in a file of its own:
 * one mount, one click, two properties of the same handler.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { GENERATION_INTENT_SAMPLE_FORK } from '../../src/lib/generationIntent.js';
import { REFUSAL_REASONS, REFUSAL_SURFACES, refusalOf } from '../../src/lib/refusalReasons.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { refusalCopy } from '../../src/components/primitives/RefusalNotice.jsx';
import { t } from '../../src/copy/index.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

vi.mock('../../src/components/home/WelcomeBackCard.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/AnonTierTeaser.jsx', () => ({ default: () => null }));
// The Create panel's heavy Deep-constraints editors are not the subject here and each
// wants a store surface of its own; the panel's mount is what is on trial. Stubbed to
// nothing so the arm measures the panel's surfaces rather than a mount budget.
vi.mock('../../src/components/InstitutionalGrid.jsx', () => ({ useInstitutionsMatchCount: () => 0, useInstitutionsRelatedCount: () => 0, default: () => null }));
vi.mock('../../src/components/ServicesTogglePanel.jsx', () => ({ useServicesMatchCount: () => 0, useServicesRelatedCount: () => 0, default: () => null }));
vi.mock('../../src/components/TradeDynamicsPanel.jsx', () => ({ useGoodsMatchCount: () => 0, useGoodsRelatedCount: () => 0, default: () => null }));
vi.mock('../../src/components/generate/PlaceInRegionCard.jsx', () => ({ default: () => null }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
vi.mock('../../src/lib/anonGenCounter.js', () => ({
  DEFAULT_DAILY_FULL_CAP: 1, // the counter's own cap, read by the hero's free line since CURES LOOK 3, unit (27)
  anonAtCap: () => false,
  anonFullRemaining: () => 1,
  anonRerollRemaining: () => 2,
}));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { homepageView: vi.fn(), anonGenerationCompleted: vi.fn(), track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));
vi.mock('../../src/lib/staleDeploy.js', () => ({
  recoverFromChunkError: async () => 'none',
  isChunkLoadError: () => false,
}));
vi.mock('../../src/lib/saves.js', () => ({
  saves: {
    list: vi.fn(() => Promise.resolve([])),
    mutateBatch: vi.fn(() => Promise.resolve()),
    save: vi.fn(() => Promise.resolve('save-1')),
    reactivateFreeSettlement: vi.fn(() => Promise.resolve({ ok: true })),
  },
}));

/**
 * ONE mutable store for all three surfaces. Every selector reads it live, and each
 * surface's own `setState` after the await is what re-renders it — exactly the sequence
 * that decides whether the reader ever sees the reason.
 */
const storeState = {
  generateSettlement: vi.fn(),
  updateConfig: vi.fn(),
  setWizardMode: vi.fn(),
  setSelectedSettlementId: vi.fn(),
  setRandomSliderMode: vi.fn(),
  setInstitutionToggles: vi.fn(),
  setCategoryToggles: vi.fn(),
  setGoodsToggles: vi.fn(),
  setServiceToggles: vi.fn(),
  setSettlement: vi.fn(),
  setLoadedFromSave: vi.fn(),
  clearLoadedFromSave: vi.fn(),
  setPurchaseModalOpen: vi.fn(),
  setActiveSaveId: vi.fn(),
  applyCosmeticRename: vi.fn(),
  setSavedSettlements: vi.fn(() => true),
  clearSavedSettlements: vi.fn(),
  canUseCustomContent: () => false,
  getCustomContentCount: () => 0,
  canCustomizePreGeneration: () => true,
  isTierAllowed: () => true,
  maxSaves: () => 0,
  canSave: () => false,
  isElevated: () => false,
  auth: { tier: 'anon', user: null, displayName: null },
  config: { ...DEFAULT_CONFIG },
  lastSeed: null,
  lastRefusal: null,
  clearRefusal: vi.fn(() => { storeState.lastRefusal = null; }),
  savedSettlements: [],
  savedSettlementsLoaded: false,
  savedSettlementsOwnerId: null,
  savedSettlementsHydrationGeneration: 0,
  selectedSettlementId: null,
  clearSelectedSettlementId: vi.fn(),
  campaigns: [],
  createCampaign: vi.fn(),
  renameCampaign: vi.fn(),
  deleteCampaign: vi.fn(),
  toggleCampaignCollapsed: vi.fn(),
  addToCampaign: vi.fn(),
  removeFromCampaign: vi.fn(),
  getCampaignMembershipBlock: vi.fn(),
  getSettlementDeletionBlock: vi.fn(),
  canonizeSavedSettlement: vi.fn(),
  setActiveCampaign: vi.fn(),
  advanceCampaignWorld: vi.fn(),
  discoverCampaignRegionalChannels: vi.fn(),
  setRegionalChannelStatus: vi.fn(),
  applyQueuedRegionalImpact: vi.fn(),
  ignoreQueuedRegionalImpact: vi.fn(),
  resolveRegionalImpact: vi.fn(),
  applyAllQueuedRegionalImpacts: vi.fn(),
  ignoreAllQueuedRegionalImpacts: vi.fn(),
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

/** The lane's own behaviour at a gate: record the reason, return null. */
const refusesWith = (reason, vars = null) => vi.fn(async () => {
  storeState.lastRefusal = refusalOf(reason, vars);
  return null;
});

const capWords = () => refusalCopy(REFUSAL_REASONS.DAILY_CAP);

beforeEach(() => {
  storeState.lastRefusal = null;
  storeState.generateSettlement = vi.fn();
  storeState.setPurchaseModalOpen = vi.fn();
  storeState.auth = { tier: 'anon', user: null, displayName: null };
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('HomeHero — a gate is not a stall', () => {
  test('a refusal renders the RECORDED reason, not the generic failure', async () => {
    storeState.generateSettlement = refusesWith(REFUSAL_REASONS.DAILY_CAP);
    const HomeHero = (await import('../../src/components/HomeHero.jsx')).default;
    render(<HomeHero onSignIn={() => {}} onNavigate={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /forge a /i }));

    const said = (await screen.findByRole('alert')).textContent;
    expect(said).toContain(capWords().rubric);
    expect(said).toContain('Sign in with a free account to keep forging');
    // anchored: `said` is proven on the two lines above to carry the cap's own rubric
    // and sentence, so the absence below is a real absence in a real notice.
    expectAbsentWithAnchor(said, t('errors.forgeStart'), capWords().rubric,
      'the generic stall sentence overwrote the recorded reason');
  });

  test('CONTROL: a real throw still reaches errors.forgeStart', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    storeState.generateSettlement = vi.fn(async () => { throw new Error('engine unavailable'); });
    const HomeHero = (await import('../../src/components/HomeHero.jsx')).default;
    render(<HomeHero onSignIn={() => {}} onNavigate={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /forge a /i }));
    expect((await screen.findByRole('alert')).textContent).toContain(t('errors.forgeStart'));
  });
});

describe('The exact-seed forge is removed (point 129), and with it its refusal surface', () => {
  // The field this arm once clicked is gone: the product gives no person a way to type a
  // seed in to generate. What stays true is the arm's subject: no surface on the Advanced
  // panel can raise a refusal nobody renders, because the only one that passed a key here
  // no longer exists and the register names no key for it.
  async function renderPanel() {
    const Panel = (await import('../../src/components/generate/LayeredConfigurationPanel.jsx')).default;
    return render(<Panel mode="advanced" showPlaceInRegion={false} />);
  }

  test('the Advanced panel mounts no exact-seed field and no forge button', async () => {
    await renderPanel();
    expect(screen.queryByLabelText(/exact seed/i), 'the exact-seed field is still mounted').toBeNull();
    expect(screen.queryByRole('button', { name: /forge seed/i }), 'the seed forge button is still mounted').toBeNull();
    // anchored: the same mount drew the panel's Foundations band.
    expect(screen.getByText('Foundations')).toBeTruthy();
  });

  test('the refusal register keys no exact-seed surface', () => {
    expect(Object.keys(REFUSAL_SURFACES)).not.toContain('SEED_FIELD');  // anchored: the register is read: its live keys are asserted present below
    expect(Object.values(REFUSAL_SURFACES)).not.toContain('seedField');  // anchored: the register is read: its live keys are asserted present below
    // anchored: the register is read (its live keys are present).
    expect(Object.keys(REFUSAL_SURFACES)).toContain('HOME_HERO');
  });
});

describe('The Library fork — a null is not always a price, and a fork is not a generation', () => {
  async function renderPanel() {
    const SettlementsPanel = (await import('../../src/components/SettlementsPanel.jsx')).default;
    render(<SettlementsPanel onNavigate={() => {}} />);
    return (await screen.findAllByRole('button', { name: /^Visit / }))[0];
  }

  test('a CAP refusal is said, and no checkout is opened', async () => {
    storeState.generateSettlement = refusesWith(REFUSAL_REASONS.DAILY_CAP);
    fireEvent.click(await renderPanel());

    const said = (await screen.findByRole('alert')).textContent;
    expect(said).toContain(capWords().rubric);
    expect(
      storeState.setPurchaseModalOpen,
      'a spent daily allowance was answered with a checkout',
    ).not.toHaveBeenCalled();
  });

  test('the fork declares its curated-seed INTENT, as the create strip already did', async () => {
    // ⛔ THE SAME CLICK ON TWO SURFACES MUST COST THE SAME (ODQ §934.24(b)). FoundingWorlds
    // has passed the intent since the ruling; this door had not, so forking Mossgate from
    // the Library spent the day's allowance while forking it from /create did not.
    storeState.generateSettlement = vi.fn(async () => ({ name: 'Forked', tier: 'town' }));
    storeState.updateConfig.mockClear();
    fireEvent.click(await renderPanel());

    await waitFor(() => expect(storeState.generateSettlement).toHaveBeenCalledTimes(1));
    const [seed, options] = storeState.generateSettlement.mock.calls[0];
    expect(typeof seed, 'the seed is still the generation ARGUMENT').toBe('string');
    expect(options, 'the Library fork is capped like an ordinary generation')
      // RE-AIMED (MEND 2 (A)): the sample's own config is an argument of the forge, no patch of the stored form.
      .toEqual({ intent: GENERATION_INTENT_SAMPLE_FORK, config: expect.objectContaining({ _forkedFromSample: expect.any(String) }), forkPriorities: 'rolled', at: REFUSAL_SURFACES.FOUNDING_WORLDS }); // RE-AIMED 2026-12-25: the Library's cards run the one act of every set (hooks/useSampleFork.js)
    // …and it never rides the persisted config, where it would outlive the fork.
    expect(storeState.updateConfig).not.toHaveBeenCalled();
    const patch = options.config;
    expect(Object.hasOwn(patch, 'intent'), 'the INTENT reached the persisted config').toBe(false);
  });

  // RE-AIMED (2026-12-21, POP-UPS 10, unit (e)): THE OWNER'S WORD on the "Buy credits" part, "Remove this entirely".
  // OLD the TIER refusal opened the purchase dialog; NEW nothing opens and the refusal's own words stay.
  test('CONTROL: the TIER refusal opens nothing and says its own words', async () => {
    storeState.generateSettlement = refusesWith(REFUSAL_REASONS.TIER, { size: 'City', max: 'Town' });
    window.history.replaceState(null, '', '/');
    fireEvent.click(await renderPanel());

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain(refusalCopy(REFUSAL_REASONS.TIER, { size: 'City', max: 'Town' }).rubric);
    expect(window.location.pathname).toBe('/');
  });
});
