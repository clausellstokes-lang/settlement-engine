/** @vitest-environment jsdom */
/**
 * lookSiteAccountTiles.test.jsx (LOOK SITE 4, find (c); the chair's T-44 point 1 (c) (viii)): THE ACCOUNT'S
 * SUBSCRIPTION SECTION SETS ITS THREE TILES ON ONE GROUND.
 *
 * The tier, the credits and the saves (`account/AccountSubscriptionSection.jsx`) stood on three tints (a gold, a
 * violet, a green). They stand on one ground, the paper's token (`PARCH`). No word and no figure moves.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

vi.mock('../../src/components/pricing/FounderTile.jsx', () => ({ default: () => null }));
vi.mock('../../src/hooks/useFounderTileEligible.js', () => ({ useFounderTileEligible: () => false }));

import AccountSubscriptionSection from '../../src/components/account/AccountSubscriptionSection.jsx';
import { PARCH } from '../../src/components/theme.js';
import { t } from '../../src/copy/index.js';

afterEach(cleanup);

const asDrawn = (colour) => { const el = document.createElement('i'); el.style.background = colour; return el.style.background; };

const props = {
  creditBalance: 7, activeSaves: 1, inactiveSaves: 0, maxSaves: 3, portalBusy: false,
  handleManageBilling: vi.fn(), purchaseError: null, purchasing: null, handlePurchase: vi.fn(), onNavigatePricing: vi.fn(),
};

// RE-AIMED BY ACCOUNT SHEET 1 (unit 2): the three tiles became one list on the paper, a row each, a hairline between rows.
// The claim held: the three stand on ONE ground (now the sheet's paper itself: no row draws a ground or a tint of its
// own), in today's order, their words and figures unchanged.
describe('the subscription section\'s three rows stand on one ground', () => {
  test('the tier, the credits and the saves: the sheet\'s paper, one list, in order; their words and figures unchanged', () => {
    render(<AccountSubscriptionSection {...props} auth={{ tier: 'free' }} isElevated={false} />);
    const rows = ['account.cardCurrentTier', 'account.cardCredits', 'account.cardSaves'].map((key) => {
      const head = screen.getByText(t(key), { exact: true });
      return head.parentElement.parentElement;
    });
    expect(rows[1].textContent).toContain('7');
    expect(rows[2].textContent).toContain('1 / 3');
    const list = rows[0].parentElement;
    expect(list.className).toBe('acct-list');
    expect([...list.children]).toEqual(rows);
    for (const row of rows) {
      expect(row.className, row.textContent.slice(0, 20)).toBe('acct-list__row');
      expect(row.style.background, row.textContent.slice(0, 20)).toBe('');
      expect(row.style.border).toBe('');
      expect(row.style.background).not.toBe(asDrawn(PARCH));
    }
    expect(list.style.background).toBe('');
  });
});
