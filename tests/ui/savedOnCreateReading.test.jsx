/** @vitest-environment jsdom */
/**
 * SAVED ON CREATE (2026-12-25), WHAT IS COUNTED: the saved settlement's page taking the made draft's place is one reading that goes on. No page of it is
 * looked at a second time, no reading ends, and the tab, the words in the search line and Back's screens are the draft's. At any other time a page
 * that opens is counted as it always was.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useEffect, useState } from 'react';

vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: false, supabase: {} }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
vi.mock('../../src/lib/flags.js', () => ({ flag: vi.fn(() => false) }));

const storeState = {
  settlement: null,
  aiSettlement: null,
  setAiSettlement: vi.fn(),
  clearAiSettlement: vi.fn(),
  regenSection: vi.fn(),
  requestNarrative: vi.fn(),
  getCost: vi.fn(() => 0),
  creditBalance: 0,
  aiLoading: false,
  aiRegenerating: false,
  aiError: null,
  aiProgress: '',
  aiPartialFailure: null,
  aiViolations: null,
  clearAiViolations: vi.fn(),
  lastRegenerationDelta: null,
  clearLastRegenerationDelta: vi.fn(),
  showNarrative: false,
  setShowNarrative: vi.fn(),
  savedSettlements: [],
  queueEdit: vi.fn(),
  userPrefs: { tableViewOpen: false },
  setUserPref: vi.fn(),
  // Read once the dossier RENDERS (the search tests below mount it whole).
  auth: { tier: 'free', modelPreference: null },
  isElevated: () => false,
  isSettlementClockBound: () => false,
  setActivePricingMoment: vi.fn(),
  focusEntity: vi.fn(),
  focusedEntity: null,
  phase: 'draft',
  creditLedger: [],
};

vi.mock('../../src/store/index.js', () => {
  function useStore(selector) {
    return selector(storeState);
  }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

import OutputContainer from '../../src/components/OutputContainer.jsx';
import { Funnel } from '../../src/lib/analytics.js';
import { OnCreateProvider } from '../../src/components/settlementDetail/savedPlace.js';
import { switchInPlace } from '../../src/components/generate/switchInPlace.js';

const TOWN = {
  id: 's-1', _seed: 'seed-1', name: 'Ashford', tier: 'town', population: 900, institutions: [],
  npcs: [{ id: 'npc_1', name: 'Mara Voss', role: 'Reeve', influence: 'high', plotHooks: ['Mara Voss needs the ledger found before the audit.'] }],
};
const DRAFT = { settlement: TOWN, canSave: true, isMobile: false, saveId: null };
/** @type {(saved: boolean) => void} */ let change = () => {};
function Page() {
  const [saved, setSaved] = useState(false);
  useEffect(() => { change = setSaved; }, []);
  return saved
    ? <OnCreateProvider key="saved" value><div data-testid="saved"><OutputContainer settlement={TOWN} readOnly saveId="save-1" /></div></OnCreateProvider>
    : <OutputContainer key="draft" settlement={TOWN} hideHeader draft={DRAFT} />;
}
const sent = (name) => vi.mocked(Funnel.track).mock.calls.filter(([event]) => event === name);
const tab = () => (document.querySelector('[id^="sf-tab-"][aria-selected="true"]')?.id || '').replace('sf-tab-', '');

beforeEach(() => { vi.mocked(Funnel.track).mockClear(); window.scrollTo = () => {}; window.history.replaceState(null, '', '/forge'); });
afterEach(cleanup);

async function readingPlotHooks() {
  const view = render(<Page />);
  const field = await screen.findByRole('searchbox', { name: 'Search this dossier' }, { timeout: 60000 });
  fireEvent.click(document.querySelector('#sf-tab-plot_hooks'));
  await waitFor(() => expect(tab()).toBe('plot_hooks'));
  return { view, field };
}

describe('the saved page in the draft\'s place', () => {
  test('stands on the draft\'s tab with its search, and one reading goes on', async () => {
    const { view, field } = await readingPlotHooks(); // the page's parts load as they are first drawn
    fireEvent.change(field, { target: { value: 'Mara' } });
    const before = sent('DOSSIER_TAB_VIEWED').length;
    expect(before, 'positive control: the draft\'s pages were counted').toBeGreaterThan(1);
    act(() => { switchInPlace(() => change(true)); });
    expect(screen.getByTestId('saved')).toBeTruthy();
    expect(tab()).toBe('plot_hooks');
    expect((await screen.findByRole('searchbox', { name: 'Search this dossier' })).value).toBe('Mara');
    expect(sent('DOSSIER_TAB_VIEWED'), 'no page seen twice').toHaveLength(before);
    expect(sent('DOSSIER_READ_SESSION_SUMMARY'), 'no reading ended').toHaveLength(0);
    expect(window.history.state.screens.dossier.of, 'Back\'s screens stay the draft\'s').toBe('draft:seed-1');
    // the next page is counted, and the one reading ends once, with the pages of both
    fireEvent.click(document.querySelector('#sf-tab-overview'));
    await waitFor(() => expect(sent('DOSSIER_TAB_VIEWED')).toHaveLength(before + 1));
    view.unmount();
    const ended = sent('DOSSIER_READ_SESSION_SUMMARY');
    expect(ended).toHaveLength(1);
    expect(ended[0][1].tabs_viewed_count).toBeGreaterThanOrEqual(2);
  }, 120000);

  test('a page that comes by any other road is a reading of its own', async () => {
    await readingPlotHooks();
    const before = sent('DOSSIER_TAB_VIEWED').length;
    act(() => { change(true); });
    expect(screen.getByTestId('saved')).toBeTruthy();
    await waitFor(() => expect(sent('DOSSIER_TAB_VIEWED')).toHaveLength(before + 1));
    expect(sent('DOSSIER_READ_SESSION_SUMMARY')).toHaveLength(1);
  }, 120000);
});
