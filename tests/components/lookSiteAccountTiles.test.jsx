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

describe('the subscription section\'s three tiles stand on one ground', () => {
  test('the tier, the credits and the saves: the paper\'s token; their words and figures unchanged', () => {
    render(<AccountSubscriptionSection {...props} auth={{ tier: 'free' }} isElevated={false} />);
    const tiles = ['account.cardCurrentTier', 'account.cardCredits', 'account.cardSaves'].map((key) => {
      const head = screen.getByText(t(key), { exact: true });
      return head.parentElement.parentElement;
    });
    expect(tiles[1].textContent).toContain('7');
    expect(tiles[2].textContent).toContain('1 / 3');
    for (const tile of tiles) expect(tile.style.background, tile.textContent.slice(0, 20)).toBe(asDrawn(PARCH));
  });
});
