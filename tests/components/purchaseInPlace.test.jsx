/** @vitest-environment jsdom */
/**
 * purchaseInPlace.test.jsx: POP-UPS 9, MONEY $1 (the owner's order of 13:01:52 UTC on 2026-12-20: the sign-in is the one
 * pop-up the site keeps). The purchase part (PurchaseModal.jsx) unfolds WITH THE SITE'S NOTICES AT THE PAGE'S HEAD, IN ITS FLOW,
 * word for word: no dimmed and blurred ground, no dialog, no box. Its "Close" stays; Close and Escape inside fold it; the
 * mark goes to the part as it unfolds. The purchase gate holds: while closed, every pack is still refused.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const mocks = vi.hoisted(() => ({ storeState: { creditBalance: 12, auth: { tier: 'free' }, isElevated: () => false } }));
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(mocks.storeState) }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  withTimeout: (p) => p,
  supabase: { auth: { getSession: () => Promise.resolve({ data: { session: null } }) }, functions: { invoke: () => Promise.resolve({ data: null, error: null }) } },
}));

import PurchaseModal from '../../src/components/PurchaseModal.jsx';
import { t } from '../../src/copy/index.js';

afterEach(cleanup);

describe('MONEY $1: the purchase part unfolds in the page\'s flow', () => {
  test('no ground, no dialog: a part named by its title, word for word, its Close kept, the mark on it', () => {
    const { container } = render(<PurchaseModal onClose={() => {}} />);
    expect(screen.queryByRole('dialog')).toBeNull();
    const part = screen.getByRole('region', { name: t('purchase.title') });
    expect(part.getAttribute('aria-modal')).toBeNull();
    expect([...container.querySelectorAll('*')].filter((el) => el.style?.position === 'fixed')).toEqual([]);
    expect(document.activeElement).toBe(part);
    for (const words of [t('purchase.packsHeading'), 'Balance', '12 credits',
      'Stripe processes payments. Pack credits do not expire; monthly Cartographer credits end with their billing period.']) {
      expect(part.textContent).toContain(words);
    }
    expect(screen.getByRole('button', { name: t('common.close') })).toBeTruthy();
  });

  test('Close and Escape inside fold it', () => {
    const onClose = vi.fn();
    render(<PurchaseModal onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: t('common.close') }));
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(screen.getByRole('region', { name: t('purchase.title') }), { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  test('the gate holds: while purchases are closed every pack is refused', () => {
    render(<PurchaseModal onClose={() => {}} />);
    const packs = screen.getAllByRole('button', { name: /^Buy \d+ credits for/ });
    expect(packs.length).toBeGreaterThan(0);
    for (const b of packs) expect(b.disabled).toBe(true);
  });

  test('App draws it with the site\'s notices, at the head of the page inside <main>', () => {
    const app = readFileSync(join(process.cwd(), 'src/App.jsx'), 'utf8');
    const main = app.indexOf('<main id="main-content"');
    const at = app.indexOf('<PurchaseModal', main);
    expect(main).toBeGreaterThan(0);
    expect(at, 'the part is drawn among the site\'s notices').toBeGreaterThan(app.indexOf('<SiteNotices>', main));
    expect(at).toBeLessThan(app.indexOf('</SiteNotices>', main));
    expect(at).toBeLessThan(app.indexOf('</main>', main));
    expect(app.match(/<PurchaseModal\b/g)).toHaveLength(1);
  });
});
