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
import { cleanup, render, screen } from '@testing-library/react';
import { SettlementCard } from '../../src/components/settlements/SettlementCard.jsx';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';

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

  it('names delete by its word, with no picture standing for it', () => {
    render(<SettlementCard s={save} {...props} />);
    const del = screen.getByRole('button', { name: 'Delete Greenhollow' });
    expect(del.textContent.trim(), 'delete is a bin with no word').toBe('Delete');
    expect(del.querySelector('svg'), 'a bin still stands for the word').toBeNull();
  });
});
