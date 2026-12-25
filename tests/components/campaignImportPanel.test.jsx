/** @vitest-environment jsdom */
/**
 * campaignImportPanel.test.jsx — V-17 THE CAMPAIGN IMPORT surface pins.
 *
 * The per-event confirmation gate as UI (commit disabled until a row is confirmed),
 * the commit calls the store action with source:'table' records, and the surface is
 * an accessible dialog. The 375px usability pin lives in the R-3 companion pass.
 * RE-AIMED (2026-12-21, POP-UPS 4, N6; the owner's order of 2026-12-20: the sign-in is the one pop-up the site keeps): the
 * surface is a named region in the page's flow, not a dialog: no layer, nothing modal. Its words and its gate are as before.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  cleanup, render, screen, fireEvent, waitFor,
} from '@testing-library/react';

const importTableEvents = vi.fn(() => 1);
const storeState = {
  importTableEvents,
  auth: { user: null },
  campaigns: [],
  savedSettlements: [],
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.getState = () => storeState;
  return { useStore };
});

function installMatchMedia(matches = false) {
  window.matchMedia = vi.fn((query) => ({
    media: query, matches, addEventListener: () => {}, removeEventListener: () => {},
    addListener: () => {}, removeListener: () => {},
  }));
}

async function loadPanel() {
  vi.resetModules();
  return (await import('../../src/components/settlements/CampaignImportPanel.jsx')).default;
}

const campaign = {
  id: 'camp1',
  name: 'The Long Winter',
  settlementIds: [],
  worldState: { tick: 20 },
  wizardNews: { currentTick: 20 },
};
const settlements = [{ id: 'ashford', name: 'Ashford' }];

afterEach(() => {
  cleanup();
  localStorage.clear();
  storeState.auth = { user: null };
  storeState.campaigns = [];
  storeState.savedSettlements = [];
});

// STRICT K 1 (2026-12-16): the dialog's words moved by the strict pass's table
// (docs/chair/2026-12-14/twentieth/strict/K/TABLE.md); each pin moved with its string, none deleted. The HELD
// lines, built on the chair's ruling of 07:05 UTC, moved their pins the same way.
describe('CampaignImportPanel', () => {
  test('is a named region in the page\'s flow (no dialog, nothing modal) with a clear, plain-language intro', async () => {
    installMatchMedia(false);
    const Panel = await loadPanel();
    const { container } = render(<Panel campaign={campaign} settlements={settlements} onClose={() => {}} />);
    const region = screen.getByRole('region', { name: 'Import notes' });
    expect(region).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(container.querySelector('[aria-modal], [role="presentation"]')).toBeNull();
    expect(container.firstElementChild, 'the region is the surface itself: nothing stands behind it').toBe(region);
    expect(region.getAttribute('style') || '').not.toMatch(/position|z-index|background|border|box-shadow|overflow|max-height/); // anchored: the style is read off the drawn region, found as the panel's root above; no style at all is a pass
    expect(screen.getByRole('heading', { name: 'Import notes' })).toBeTruthy();
    // Clarity clause: the intro states plainly that nothing writes until confirmed.
    expect(screen.getByText(/Nothing changes until you say so/i)).toBeTruthy();
  });

  test('Escape pressed inside the region folds it; pressed in a field outside it does nothing; Close folds it', async () => {
    installMatchMedia(false);
    const Panel = await loadPanel();
    const onClose = vi.fn();
    render(<div><input aria-label="other" /><Panel campaign={campaign} settlements={settlements} onClose={onClose} /></div>);
    fireEvent.keyDown(screen.getByLabelText('other'), { key: 'Escape' });
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByLabelText('Campaign notes'), { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  test('the confirmation gate: commit is disabled until an event is confirmed, then commits source:table records', async () => {
    installMatchMedia(false);
    importTableEvents.mockClear();
    const Panel = await loadPanel();
    render(<Panel campaign={campaign} settlements={settlements} onClose={() => {}} />);

    // Paste one note and read it.
    fireEvent.change(screen.getByLabelText(/^Campaign notes$/), { target: { value: 'A famine struck Ashford.' } });
    fireEvent.click(screen.getByRole('button', { name: /Read the notes/i }));

    // Review step: one row, commit disabled (nothing confirmed yet).
    const commitBtn = screen.getByRole('button', { name: /Add .* to the chronicle/i });
    expect(commitBtn.disabled).toBe(true);

    // Confirm the event → commit enables.
    fireEvent.click(screen.getByRole('button', { name: /Confirm this event/i }));
    const commitBtn2 = screen.getByRole('button', { name: /Add 1 event to the chronicle/i });
    expect(commitBtn2.disabled).toBe(false);

    // Commit → store action called with a source:'table' record at the chosen tick.
    fireEvent.click(commitBtn2);
    expect(importTableEvents).toHaveBeenCalledTimes(1);
    const [campId, records] = importTableEvents.mock.calls[0];
    expect(campId).toBe('camp1');
    expect(records).toHaveLength(1);
    expect(records[0].source).toBe('table');
    expect(records[0].kind).toBe('incident');
    expect(records[0].tick).toBe(20);

    // Done step confirms the outcome in plain, world-flavored language.
    expect(screen.getByText(/added to the chronicle, marked as from your table/i)).toBeTruthy();
  });

  test('the fully-manual path: "add events by hand" opens review with a blank row', async () => {
    installMatchMedia(false);
    const Panel = await loadPanel();
    render(<Panel campaign={campaign} settlements={settlements} onClose={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /add events by hand/i }));
    // A blank editable row is present (its kind selector defaults to Incident).
    expect(screen.getByRole('button', { name: /Confirm this event/i })).toBeTruthy();
  });

});
