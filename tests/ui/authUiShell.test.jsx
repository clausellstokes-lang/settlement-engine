/**
 * @vitest-environment jsdom
 *
 * tests/ui/authUiShell.test.jsx — restored auth-shell affordances (census §1 #7).
 *
 * The dedicated /signin · /register · /reset-password routes render full-bleed
 * (App suppresses the persistent nav), so the brand wordmark is the reader's
 * way back into the app. This pins the two restored affordances:
 *   - the wordmark is a real home LINK (not an inert <span>): a crawlable
 *     anchor to /create whose click preventDefaults into the SPA navigator;
 *   - the password show/hide toggle is at the 44px usability target (a
 *     consequential icon-only control), not the 36px it had regressed to.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen, fireEvent } from '@testing-library/react';

// The wordmark's onClick routes through the SPA navigator; spy on it.
import { navigate } from '../../src/hooks/useRoute.js';
vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), navigatePath: vi.fn() }));

import { AuthPageShell, Input } from '../../src/components/auth/authUI.jsx';

afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('AuthPageShell — the wordmark home link (#7)', () => {
  // RE-AIMED (CURES AFTER 7): STRICT L 1 unit (F), "Create" becomes "Forge": the page's address is /forge (/create its alias)
  test('renders the wordmark as a crawlable /forge anchor that navigates on click', () => {
    render(<AuthPageShell title="Sign in">form</AuthPageShell>);
    const home = screen.getByRole('link', { name: /SettlementForge home/i });
    // Crawlable + middle-click-friendly: a real href, not a bare button.
    expect(home.getAttribute('href')).toBe('/forge');
    fireEvent.click(home);
    // Click is intercepted into the SPA navigator (default navigation suppressed).
    expect(navigate).toHaveBeenCalledWith('generate');
  });

  // ⛔ THE WORDMARK SPELLED THE BRAND A SECOND WAY. The markup has always said
  // SettlementForge and the anchor's accessible name says SettlementForge, but the
  // span carried `textTransform: 'lowercase'`, so /signin and /register — the two
  // surfaces where a visitor first reads the product's name — rendered
  // "settlementforge". jsdom does not apply text-transform, so the defect was
  // invisible to a text assertion; the style prop is the thing that caused it and
  // the thing this arm reads.
  test('the wordmark renders the brand spelling, not a lower-cased one', () => {
    const { container } = render(<AuthPageShell title="Sign in">form</AuthPageShell>);
    const mark = container.querySelector('a[aria-label="SettlementForge home"] span');
    expect(mark, 'the wordmark did not render').toBeTruthy();
    expect(mark.textContent).toBe('SettlementForge');
    expect(mark.style.textTransform, 'the wordmark is being lower-cased by CSS').toBe('');
  });
});

describe('Input — the password toggle sits at the 44px target (#7)', () => {
  test('the show/hide toggle stands at the 44px target, not 36px', () => {
    render(<Input type="password" placeholder="Password" value="" onChange={() => {}} />);
    // The password field renders exactly one button — the reveal toggle.
    const toggle = screen.getByRole('button');
    // IconButton size="xl" ⇒ a 44x44 desktop box (size="lg" would be 36).
    // LOOK PANELS 4, P4-1: the word "Show" keeps the 44 box as its pressed area's floor.
    expect(toggle.style.minWidth).toBe('44px');
    // RE-AIMED BY FORM (LOOK SITE 2, the chair's ruling that an icon-alone control prints a word): the toggle is the
    // word "Show" in the shared button's quiet form, held 44px tall at every width; its width is the word's, measured
    // in the browser at 47 to 50px, never under the 44px it had.
    expect(toggle.textContent).toBe('Show');
    expect(toggle.style.minHeight).toBe('44px');
  });
});
