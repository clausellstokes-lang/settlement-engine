/** @vitest-environment jsdom */
/**
 * libraryRowDateAndDelete.test.jsx — A LIBRARY ROW'S DATE CAN BE READ, AND DELETE SAYS ITS WORD
 * (section G of SITE-DEFECTS B, the sixteenth chair; COMMON-SITE-DEFECTS.md section B, row G).
 *
 * ⛔ MEASURED 2026-12-06 in Chromium on /settlements, a free account with one saved town,
 * 1440 and 390: the row's saved-on line read "Dec 6, 26, 10:14 AM" (a two-figure year that
 * reads as a day), and delete was a bin drawn alone, its word only in the aria-label.
 *
 * What is held: the line prints the year in full, in the form the product prints a date
 * elsewhere (the Gallery's and the purchase ledger's "Dec 6, 2026"), with the row's time
 * kept; and delete is a control whose visible word is "Delete" with no picture.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { SettlementCard } from '../../src/components/settlements/SettlementCard.jsx';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), launchControlsShown: () => true })); // the launch-locked controls drawn (the owner's word of 2026-12-18; CURES AFTER 17, (33))

beforeAll(async () => { await preloadCampaignRuntimeForStore(useStore); });
afterEach(cleanup);

const SAVED = new Date(2026, 11, 6, 10, 14).getTime();
const props = {
  allModifiers: new Map(), onView: vi.fn(), deleteId: null, setDeleteId: vi.fn(),
  deleteConfirmed: vi.fn(), addToCampaign: vi.fn(), removeFromCampaign: vi.fn(), onCanonize: vi.fn(),
  campaigns: [], currentCampaignId: null,
};
const save = {
  id: 's-1', name: 'Greenhollow', tier: 'town', timestamp: SAVED,
  campaignState: { phase: 'draft' },
  settlement: {
    economicState: { prosperity: 'Comfortable' },
    config: { monsterThreat: 'safe', tradeRouteAccess: 'road' },
    powerStructure: { factions: [{ faction: 'Council', power: 100 }] },
  },
};

describe('a Library row (section G)', () => {
  it('prints its saved-on date with the year in full', () => {
    const { container } = render(<SettlementCard s={save} {...props} />);
    expect(container.querySelector('h3')?.textContent, 'anchor: the row rendered').toBe('Greenhollow');
    const text = container.textContent;
    expect(text, 'the saved-on line is gone').toMatch(/Dec 6/);
    // anchored: the same text is proven on the line above to hold the saved-on line ("Dec 6").
    expect(text, 'a two-figure year reads as a day: "Dec 6, 26"').not.toMatch(/Dec 6, 26\b/);
    expect(text).toMatch(/Dec 6, 2026, 10:14\sAM/);
  });

  // THE LIBRARY'S DATE (CURES AFTER 18, unit (LD); the chair's order of 18:06 UTC on 2026-12-19): measured in Chromium at
  // 390 by 844 on merge 19, the line raised to the 14 px floor (FIXES 1, row i-41) broke after "12:00", "PM" alone below,
  // and every row grew. Held: the line keeps the floor and stands on one line (its time and its "PM" never part).
  it('its saved-on line keeps the 14 px floor and stands on one line', () => {
    const { container } = render(<SettlementCard s={save} {...props} />);
    const line = [...container.querySelectorAll('div')].find((d) => d.children.length === 0 && /Dec 6, 2026, 10:14/.test(d.textContent));
    expect(line, 'anchor: the saved-on line rendered').toBeTruthy();
    expect(line.style.fontSize, 'the floor kept').toBe('14px');
    expect(line.style.whiteSpace, 'the date breaks across two lines').toBe('nowrap');
  });

  it('names delete by its word, with no picture standing for it', () => {
    render(<SettlementCard s={save} {...props} />);
    const del = screen.getByRole('button', { name: 'Delete Greenhollow' });
    expect(del.textContent.trim(), 'delete is a bin with no word').toBe('Delete');
    expect(del.querySelector('svg'), 'a bin still stands for the word').toBeNull();
  });

  // THE OWNER'S ORDER OF 2026-12-14 (N-145 point 7): a frozen save can be deleted. The Library gives it the Delete
  // every other save has, with its one confirming question; nothing else of a frozen save changes. The hosted side
  // already lets its owner erase it (migration 179's delete policy and batch delete, read, not changed).
  it('a frozen save has the same Delete, with its one confirming question, and keeps Reactivate and Export', () => {
    const frozen = { ...save, accessState: 'inactive_plan' };
    const setDeleteId = vi.fn();
    const deleteConfirmed = vi.fn();
    const { unmount } = render(<SettlementCard s={frozen} {...props} setDeleteId={setDeleteId} deleteConfirmed={deleteConfirmed} canReactivate />);
    expect(screen.getByRole('button', { name: /Reactivate/ }), 'anchor: the frozen row rendered').toBeTruthy();
    const del = screen.getByRole('button', { name: 'Delete Greenhollow' });
    expect(del.textContent.trim()).toBe('Delete');
    expect(del.disabled, 'a frozen save\'s Delete is not shut').toBe(false);
    fireEvent.click(del);
    expect(setDeleteId).toHaveBeenCalledWith('s-1');
    unmount();
    render(<SettlementCard s={frozen} {...props} deleteId="s-1" setDeleteId={setDeleteId} deleteConfirmed={deleteConfirmed} canReactivate />);
    expect(screen.getByText('Delete "Greenhollow"?'), 'the one confirming question').toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Delete', exact: true }));
    expect(deleteConfirmed).toHaveBeenCalledWith('s-1');
    expect(screen.getByRole('button', { name: /Reactivate/ }), 'Reactivate stays').toBeTruthy();
    expect(screen.getByRole('button', { name: /Export PDF/ }), 'Export stays').toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Open Greenhollow' }), 'a frozen save still does not open').toBeNull();
  });
});
