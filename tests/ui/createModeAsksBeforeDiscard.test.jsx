/** @vitest-environment jsdom */
/**
 * createModeAsksBeforeDiscard.test.jsx — P39 (seventeenth chair, T-37).
 *
 * Under "Start a new settlement" (the branch drawn when a settlement is on the
 * page and the dossier is not shown), a click on a mode used to call
 * clearSettlement() at once: an unsaved draft was discarded with no question. The
 * New control of the same page asks first ("Leave this draft?"). The guarantee:
 * the mode click asks the SAME question, by the same dialog, under the same test
 * of "unsaved" that New uses (requestExit: a settlement, no activeSaveId, and a
 * signed-in tier). Confirmed, the click does what it did before; cancelled,
 * nothing changes. Saved, anonymous, or no settlement: no question.
 */

import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, within, act } from '@testing-library/react';

vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));
vi.mock('../../src/lib/flags.js', () => ({ flag: vi.fn(() => false) }));
vi.mock('../../src/lib/anonGenCounter.js', () => ({ anonAtCap: vi.fn(() => false), anonFullAtCap: vi.fn(() => false) }));
vi.mock('../../src/lib/saves.js', () => ({ saves: { save: vi.fn(() => Promise.resolve()) } }));

vi.mock('../../src/components/HomeHero.jsx', () => ({ default: ({ beside = null }) => <><div>home-hero-instant</div>{beside}</> }));
vi.mock('../../src/components/generate/FoundingWorlds.jsx', () => ({ default: () => null }));
// THE WAY BACK (DRAFT ACTIONS 8, S4): the bar draws no "Back"; the bookmarks' "Change settings" calls the `draft.handleBack` Create
// hands where a form stands to go back to. The stand-in draws that line from what it is handed, as the box does.
vi.mock('../../src/components/OutputContainer', () => ({ default: ({ draft }) => (
  <div>dossier-body{draft?.handleBack ? <button type="button" onClick={() => draft.handleBack()}>Change settings</button> : null}</div>
) }));
vi.mock('../../src/components/generate/PipelineReveal.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/generate/SaveToLibraryButton.jsx', () => ({ SaveToLibraryButton: () => null }));
vi.mock('../../src/components/BuyThisDossier.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/generate/ExportDraftButton.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/ConfigurationPanel', () => ({ default: () => <div>config-panel</div> }));
vi.mock('../../src/components/ConfigurationPanel.jsx', () => ({ default: () => <div>config-panel</div> }));
vi.mock('../../src/components/InstitutionalGrid.jsx', () => ({ default: () => <div>institutions-panel</div> }));
vi.mock('../../src/components/ServicesTogglePanel.jsx', () => ({ default: () => <div>services-panel</div> }));
vi.mock('../../src/components/TradeDynamicsPanel.jsx', () => ({ default: () => <div>trade-panel</div> }));
vi.mock('../../src/components/generate/CharacterPresetCard.jsx', () => ({ default: () => <div>character-card</div> }));
vi.mock('../../src/components/generate/PlaceInRegionCard.jsx', () => ({ default: () => <div>place-in-region</div> }));

const storeState = {
  settlement: null,
  activeSaveId: null,
  config: { settType: 'town' },
  wizardStep: 0,
  wizardMode: null,
  loadedFromSave: null,
  importedNeighbour: null,
  canSave: () => false,
  auth: { tier: 'anon', role: 'user' },
  aiSettlement: null,
  pipelineRevealActive: false,
  generateSettlement: vi.fn(),
  setWizardStep: vi.fn(),
  setWizardMode: vi.fn(),
  clearLoadedFromSave: vi.fn(),
  clearNeighbour: vi.fn(),
  clearSettlement: vi.fn(),
  setSettlement: vi.fn(),
  dismissPipelineReveal: vi.fn(),
  institutionToggles: {},
  goodsToggles: {},
};

vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

async function renderWizard() {
  const GenerateWizard = (await import('../../src/components/GenerateWizard.jsx')).default;
  return render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />);
}

function resetStore() {
  Object.assign(storeState, {
    settlement: null,
    activeSaveId: null,
    wizardMode: null,
    auth: { tier: 'anon', role: 'user' },
  });
  vi.clearAllMocks();
}

/**
 * Reach the branch under test the way a person does: the dossier is on the page,
 * "Change settings" is pressed (the bar's Back until DRAFT ACTIONS 8's S4) (answered "Discard and go back" when New's test asks), and the
 * page draws "Start a new settlement". The mocked store keeps the settlement, so
 * that branch is what renders. Mocks are cleared after, so every later call is the
 * mode click's own.
 */
async function reachStartNewBranch() {
  storeState.wizardMode = 'basic'; // a draft made from a form: its way back is "Change settings"
  await renderWizard();
  fireEvent.click(await screen.findByRole('button', { name: 'Change settings' }));
  const asked = screen.queryByRole('button', { name: 'Discard and go back' });
  if (asked) fireEvent.click(asked);
  expect(screen.getByText('Forge a new settlement')).toBeTruthy();
  expect(screen.queryByText('Leave this draft?')).toBeNull();
  vi.clearAllMocks();
}

function expectNothingDiscarded() {
  expect(storeState.clearSettlement).not.toHaveBeenCalled();
  expect(storeState.setWizardMode).not.toHaveBeenCalled();
  expect(storeState.setWizardStep).not.toHaveBeenCalled();
}

function expectStartedNew(mode) {
  expect(storeState.clearSettlement).toHaveBeenCalledTimes(1);
  expect(storeState.setWizardMode).toHaveBeenCalledWith(mode);
  expect(storeState.setWizardStep).toHaveBeenCalledWith(0);
}

describe('the question over the made settlement', () => {
  beforeEach(resetStore);
  afterEach(cleanup);

  it('stands on the edges of the dossier\'s text, not across the page', async () => {
    storeState.settlement = { name: 'Rollton', tier: 'town', population: 1200 };
    storeState.auth = { tier: 'free', role: 'user' };
    storeState.wizardMode = 'basic';
    await renderWizard();
    fireEvent.click(await screen.findByRole('button', { name: 'Change settings' }));
    expect(document.querySelector('.lk-question-on-sheet > [data-question]')).toBeTruthy();
    const { readFileSync } = await import('node:fs');
    // the side room of the dossier's own text, and the card's 1 px of border
    const room = /\.lk-page \{[^}]*?padding: \S+ \S+ \S+ (clamp\([^)]*\)) 2rem;/.exec(readFileSync('src/styles/organicDevices.css', 'utf8'))[1];
    const css = readFileSync('src/styles/inPlaceQuestion.css', 'utf8');
    expect(css).toMatch(/\.lk-question-on-sheet \{ container-type: inline-size; \}/);
    for (const side of ['left', 'right']) expect(css).toContain(`padding-${side}: calc(${room} + 1px);`);
  });
});

describe('P39 — a mode click under "Start a new settlement" asks before it discards an unsaved draft', () => {
  beforeEach(resetStore);
  afterEach(cleanup);

  it('UNSAVED draft: the click asks New\'s question; Cancel changes nothing; confirm does what the click did', async () => {
    storeState.settlement = { name: 'Rollton', tier: 'town', population: 1200 };
    storeState.activeSaveId = null;
    storeState.auth = { tier: 'free', role: 'user' };
    await reachStartNewBranch();

    // The click asks, and discards nothing yet.
    fireEvent.click(screen.getByRole('button', { name: 'Basic' }));
    // RE-AIMED BY POP-UPS 2 (Q1; the owner's order of 13:01 UTC on 2026-12-20): the question is asked in place, no dialog
    expect(screen.queryByRole('dialog'), 'no dialog').toBeNull();
    const dialog = document.querySelector('[data-question]');
    expect(within(dialog).getByText('Leave this draft?')).toBeTruthy();
    expect(within(dialog).getByText(
      "This draft is not saved and will be lost.",
    )).toBeTruthy();
    // The same buttons as New: Keep draft, and New's own confirm label.
    expect(within(dialog).getByRole('button', { name: 'Keep draft' })).toBeTruthy();
    expect(within(dialog).getByRole('button', { name: 'Discard draft' })).toBeTruthy();
    expect(within(dialog).queryByRole('button', { name: 'Discard and go back' })).toBeNull();
    expectNothingDiscarded();

    // Cancelled: nothing changes, the branch is still drawn.
    fireEvent.click(within(dialog).getByRole('button', { name: 'Keep draft' }));
    expect(screen.queryByText('Leave this draft?')).toBeNull();
    expect(screen.getByText('Forge a new settlement')).toBeTruthy();
    expectNothingDiscarded();

    // Confirmed: the click's own effect, with the mode that was clicked.
    fireEvent.click(screen.getByRole('button', { name: 'Advanced' }));
    fireEvent.click(screen.getByRole('button', { name: 'Discard draft' }));
    expect(screen.queryByText('Leave this draft?')).toBeNull();
    expectStartedNew('advanced');
  });

  it('SAVED settlement: the click asks nothing and does what it did', async () => {
    storeState.settlement = { name: 'Keptford', tier: 'town', population: 1200 };
    storeState.activeSaveId = 'save-1';
    storeState.auth = { tier: 'free', role: 'user' };
    await reachStartNewBranch();

    fireEvent.click(screen.getByRole('button', { name: 'Basic' }));
    expect(screen.queryByText('Leave this draft?')).toBeNull();
    expectStartedNew('basic');
  });

  it('ANONYMOUS draft (New\'s test exempts it): the click asks nothing and does what it did', async () => {
    storeState.settlement = { name: 'Rollton', tier: 'town', population: 1200 };
    storeState.activeSaveId = null;
    storeState.auth = { tier: 'anon', role: 'user' };
    await reachStartNewBranch();

    fireEvent.click(screen.getByRole('button', { name: 'Advanced' }));
    expect(screen.queryByText('Leave this draft?')).toBeNull();
    expectStartedNew('advanced');
  });

  it('NO settlement on the page: the mode click asks nothing and sets the mode', async () => {
    storeState.settlement = null;
    storeState.auth = { tier: 'free', role: 'user' };
    await renderWizard();

    // The first screen's one control (SITE-PAGE CREATE FIRST 6, the owner's word of 2026-12-09) makes the old "Basic".
    fireEvent.click(screen.getByRole('button', { name: 'Designer mode' }));
    expect(screen.queryByText('Leave this draft?')).toBeNull();
    expect(storeState.clearSettlement).not.toHaveBeenCalled();
    expect(storeState.setWizardMode).toHaveBeenCalledWith('basic');
  });
});

/**
 * M-ACT (3) (POP-UPS 2; the owner's "Yes:" of about 19:58 UTC on 2026-12-20 to the chair's line): THE SITE BAR'S FORGE, PRESSED ON
 * FORGE WHILE A MADE TOWN IS SHOWN, takes Start over's road: an unsaved town asks "Leave this draft?" first, in place, signed in or
 * out ("Discard draft" starts new; "Cancel" changes nothing); a saved town leaves at once; with no town nothing happens.
 */
describe('M-ACT (3): the site bar\'s Forge on a made town is the way back to the form', () => {
  beforeEach(resetStore);
  afterEach(cleanup);
  const TOWN = { name: 'Hollowmere', tier: 'town', population: 900 };
  const press = async () => { const { sendForgeFromBar } = await import('../../src/lib/forgeFromBar.js'); await act(async () => { sendForgeFromBar(); }); };
  for (const tier of ['anon', 'free']) {
    it(`an unsaved town, ${tier}: asked in place first; Cancel changes nothing; "Discard draft" starts new`, async () => {
      Object.assign(storeState, { settlement: TOWN, auth: { tier, role: 'user' } });
      await renderWizard();
      await press();
      expect(screen.queryByRole('dialog'), 'no dialog').toBeNull();
      const q = document.querySelector('[data-question]');
      expect(q, 'the question asked').toBeTruthy();
      expect(within(q).getByText('Leave this draft?')).toBeTruthy();
      expectNothingDiscarded();
      fireEvent.click(within(q).getByRole('button', { name: 'Keep draft' }));
      expect(document.querySelector('[data-question]')).toBeNull();
      expectNothingDiscarded();
      await press();
      fireEvent.click(screen.getByRole('button', { name: 'Discard draft' }));
      expectStartedNew(null);
    });
  }
  it('a saved town: it leaves at once, nothing asked', async () => {
    Object.assign(storeState, { settlement: TOWN, activeSaveId: 'save-1', auth: { tier: 'free', role: 'user' } });
    await renderWizard();
    await press();
    expect(document.querySelector('[data-question]')).toBeNull();
    expectStartedNew(null);
  });
  it('no town on the page: nothing happens', async () => {
    Object.assign(storeState, { settlement: null, auth: { tier: 'free', role: 'user' } });
    await renderWizard();
    await press();
    expect(document.querySelector('[data-question]')).toBeNull();
    expectNothingDiscarded();
  });
});
