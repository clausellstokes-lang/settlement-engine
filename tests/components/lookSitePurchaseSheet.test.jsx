/** @vitest-environment jsdom */
/**
 * lookSitePurchaseSheet.test.jsx (LOOK SITE 2, unit 2c): THE PURCHASE'S SHEET KEEPS THE LOOK'S LAWS.
 *
 * Three icons leave the sheet (`PurchaseModal.jsx`), each beside words that say what it said or saying nothing: the one
 * before the packs' head, the one on each pack, the one before the failure's line. Form alone: every word, price,
 * pack, condition and call stays. The sheet's close prints its word, "Close" (unit 2d, the chair's ruling of T-42
 * point 4 (c)): no drawn icon is left anywhere on the sheet.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  storeState: { creditBalance: 12, auth: { tier: 'free' }, isElevated: () => false },
}));
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(mocks.storeState) }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  withTimeout: (p) => p,
  supabase: {
    auth: { getSession: () => Promise.resolve({ data: { session: null } }) },
    functions: { invoke: () => Promise.resolve({ data: null, error: null }) },
  },
}));
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true }));
vi.mock('../../src/lib/stripe.js', async (importOriginal) => ({
  ...(await importOriginal()),
  startCheckout: () => Promise.reject(new Error('refused for the test')),
}));

import PurchaseModal from '../../src/components/PurchaseModal.jsx';
import { getActivePacks } from '../../src/config/pricing.js';
import { t } from '../../src/copy/index.js';
import { GOLD } from '../../src/components/theme.js';

afterEach(cleanup);

/** A colour as jsdom serializes it in an inline style. */
const asDrawn = (colour) => { const el = document.createElement('i'); el.style.color = colour; return el.style.color; };

/**
 * THE SHEET'S OWN CLOSE IS THE EXPORT SHEET'S VERB (LOOK SITE 3, F4; LOOK SITE 2's owed point 5; the form of
 * `ExportSheet.jsx` at `42b4666f83ed`): a word underlined, no box, no ground at rest or under the pointer, in the
 * band's own gold so it reads on the dark band, at the verb's weight; the shared button's target floor kept.
 */
function expectSheetVerb(close) {
  expect(close.style.getPropertyValue('--sf-btn-bg'), 'no ground').toBe('transparent');
  expect(close.style.getPropertyValue('--sf-btn-hover-bg'), 'no ground under the pointer').toBe('transparent');
  expect(close.style.border, 'no box').toContain('transparent');
  expect(close.style.textDecorationLine || close.style.textDecoration, 'the verb is underlined').toContain('underline');
  expect(close.style.fontWeight, 'the verb\'s weight').toBe('700');
  expect(close.style.color, 'the band\'s own gold').toBe(asDrawn(GOLD));
  // THE CLOSE UNDER THE KEY FOCUS (PAPER 10, the chair's ruling of 12:32 UTC): the house's focus sign takes `color: var(--sf-link-ink)
  // !important` (a11y.css), which is the page's dark ink unless the control names its own; the word's own gold stands there too.
  expect(asDrawn(close.style.getPropertyValue('--sf-link-ink')), 'the focus sign reads the band\'s gold, as the word does at rest').toBe(close.style.color);
  expect(Number.parseFloat(close.style.minHeight), 'the target floor kept').toBeGreaterThanOrEqual(40);
}

/** Every drawn icon on the sheet, its close included. */
const drawnIcons = (root) => [...root.querySelectorAll('svg')];

describe('the purchase\'s sheet draws no icon beside its words', () => {
  test('the packs\' head and each pack: words, no icon', () => {
    const { container } = render(<PurchaseModal onClose={() => {}} />);
    expect(drawnIcons(container).map((s) => s.getAttribute('class'))).toEqual([]);
    expect(screen.getByText(t('purchase.packsHeading'))).toBeTruthy();
    for (const pack of Object.values(getActivePacks())) {
      expect(screen.getAllByText(String(pack.credits)).length).toBeGreaterThan(0);
    }
  });

  test('the close prints its word and closes', () => {
    const onClose = vi.fn();
    render(<PurchaseModal onClose={onClose} />);
    const close = screen.getByRole('button', { name: t('common.close') });
    expect(close.textContent.trim()).toBe('Close');
    expect(close.querySelector('svg')).toBeNull();
    fireEvent.click(close);
    expect(onClose).toHaveBeenCalled();
  });

  test('the close is the export sheet\'s verb, in the band\'s gold', () => {
    render(<PurchaseModal onClose={() => {}} />);
    expectSheetVerb(screen.getByRole('button', { name: t('common.close') }));
  });

  test('the failure\'s line: its words, no icon', async () => {
    const { container } = render(<PurchaseModal onClose={() => {}} />);
    const firstPack = Object.values(getActivePacks())[0];
    fireEvent.click(screen.getAllByRole('button').find((b) => (b.getAttribute('aria-label') || '').startsWith(`Buy ${firstPack.credits} credits`)));
    const line = await screen.findByText(t('purchase.failureMessage'));
    expect(line.parentElement.querySelector('svg'), 'no icon before the failure').toBeNull();
    expect(drawnIcons(container)).toEqual([]);
  });
});
