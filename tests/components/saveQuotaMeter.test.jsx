/**
 * @vitest-environment jsdom
 *
 * saveQuotaMeter.test.jsx — the Library save-quota meter + funnel header (UX
 * Phase 3, plan §4.2 / §3.3).
 *
 * Pins the NO-SIZE-GATE invariant: the header references the save COUNT (3 slots)
 * and pitches the SIMULATION — never a settlement-size cap. Also pins the three
 * tier states (anon → sign in, free → meter + upgrade, premium → unlimited).
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import SaveQuotaMeter from '../../src/components/settlements/SaveQuotaMeter.jsx';
import { FREE_SAVE_LIMIT } from '../../src/config/tierFacts.js';

// These pins describe the funnel as it behaves once purchases open (lib/launchGate.js).
// The pre-launch closed state is pinned in launchLock.libraryHeaderLanding.test.jsx.
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true }));
// THE ONE WAY A TEST OPENS A DOOR (tests/helpers/openDoors.js): a module double. The pitch is
// withheld while the Realm's or custom content's door is closed (src/lib/underDevelopment.js,
// the owner's order of 2026-12-06; the closed arm is tests/components/sellingDoors.test.jsx), so
// this file opens both and holds every assertion.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) =>
  (await import('../helpers/openDoors.js')).openDoors(await importOriginal()));

afterEach(cleanup);

describe('SaveQuotaMeter — no size gate', () => {
  // RE-AIMED (the second pass, sheet 8, rows 791 and 792): a working page does not sell; no pitch at any tier.
  it('no pitch is drawn for a Wanderer or a Cartographer', () => {
    for (const [tier, max] of [['free', 3], ['premium', Infinity]]) {
      render(<SaveQuotaMeter tier={tier} used={1} max={max} />);
      expect(screen.queryByTestId('premium-pitch')).toBeNull();
      expect(document.body.textContent).not.toMatch(/simulation|living world|size|metropolis|bigger|larger/i);
      cleanup();
    }
  });

  it('free meter references the save COUNT remaining + tier name, not a size limit', () => {
    render(<SaveQuotaMeter tier="free" used={2} max={3} />);
    const label = screen.getByTestId('quota-label').textContent || '';
    // Remaining-count framing on the tier name (RE-AIMED BY STRICT F 1, row 14): Room for 1 more saved settlement on Wanderer.
    expect(label).toBe('Room for 1 more saved settlement on Wanderer.');
    expect(label.toLowerCase()).not.toMatch(/size|metropolis/);
    // The meter bar is present (the count gauge) and no pitch stands beside it (rows 791 and 792).
    expect(screen.getByTestId('quota-bar')).toBeTruthy();
    expect(screen.queryByTestId('premium-pitch')).toBeNull();
  });
});

describe('SaveQuotaMeter — tier states', () => {
  // The anon line names the two facts that decide whether a visitor signs up:
  // the account is FREE, and it holds a bounded number of settlements. The
  // number is the DERIVED free-tier cap, never a hand-typed digit — `max` is 0
  // for anon, so the promise cannot be read off this viewer's own quota.
  // RE-AIMED (LINK REACH 1, unit (35); the owner's word of 2026-12-16): the meter's own "Sign in" button went (the header's
  // SIGN IN stands at the top at every width); the line stays word for word and stays plain text, no control in the meter.
  it('anon → a free account and the derived save cap, no meter, no control of its own (the line plain text)', () => {
    render(<SaveQuotaMeter tier="anon" used={0} max={0} />);
    const label = screen.getByTestId('quota-label').textContent || '';
    expect(label).toMatch(/a free account/i);
    expect(label).toContain(`ave up to ${FREE_SAVE_LIMIT} settlements`);
    // RULED-7 V2, RE-AIMED BY STRICT F 1 (row 12): one reason, the invitation "a free account" (T-49 point 4 (c)).
    expect(label).toBe(`Save up to ${FREE_SAVE_LIMIT} settlements with a free account.`);
    // anchored: the two assertions above prove the label is the live anon line AND already carries the free cap, so a missing 0 cannot mean a vanished label
    expect(label).not.toMatch(/\b0\b/);
    expect(screen.queryByTestId('quota-bar')).toBeNull();
    expect(screen.queryAllByRole('button'), 'no button in the anon meter').toHaveLength(0);
    expect(screen.queryAllByRole('link'), 'the line is not made a link').toHaveLength(0);
    expect(screen.getByTestId('save-quota-meter').querySelectorAll('button, a, [role=button], [role=link]')).toHaveLength(0);
  });

  it('free → Upgrade CTA routes to the premium-value surface', () => {
    const onUpgrade = vi.fn();
    render(<SaveQuotaMeter tier="free" used={3} max={3} onUpgrade={onUpgrade} />);
    fireEvent.click(screen.getByText('Upgrade'));
    expect(onUpgrade).toHaveBeenCalled();
  });

  it('full → hatched in the one red of the site (docs/BRAND_AND_STYLE.md, 3), with the ink line round it', () => {
    render(<SaveQuotaMeter tier="free" used={3} max={3} />);
    const fill = /** @type {HTMLElement} */ (screen.getByTestId('quota-bar').firstChild);
    const drawn = fill.getAttribute('style') || '';
    expect(drawn).toContain('repeating-linear-gradient');
    expect(drawn).toContain('rgb(139, 46, 46)');
    expect(drawn).not.toContain('rgb(139, 26, 26)');
  });

  it('premium → "Unlimited saved settlements", no meter, no upgrade CTA', () => {
    render(<SaveQuotaMeter tier="premium" used={12} max={Infinity} />);
    expect((screen.getByTestId('quota-label').textContent || '')).toMatch(/Unlimited saved settlements/i);
    expect(screen.queryByTestId('quota-bar')).toBeNull();
    expect(screen.queryByText('Upgrade')).toBeNull();
  });
});
