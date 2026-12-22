/** @vitest-environment jsdom */
/**
 * homeHeroPricingLink.test.jsx: THE MONEY ROW ON CREATE'S FIRST SCREEN (the chair's ruling of 2026-12-15, 16:03 UTC), AND ITS
 * REMOVAL (the chair's words of 10:18 UTC on 2026-12-16, CURES LOOK 3, unit (27), shown to the owner old beside new).
 *
 * Was: after the visitor's free line stood one link "Pricing" to the prices' page. Now the free line is one sentence with no
 * link ("No account needed: 1 town a day, kept in this browser for 24 hours."), and the hero's one link is the note's "Sign in"
 * ("Sign in to choose any size."): the house's own page link, an <a> with the sign-in page's address, a plain click opening
 * the sign-in pop-up in place and a click with a modifier key left to the browser. A member's hero prints neither.
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { t } from '../../src/copy/index.js';

vi.mock('../../src/components/home/WelcomeBackCard.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/AnonTierTeaser.jsx', () => ({ default: () => null }));
vi.mock('../../src/lib/anonGenCounter.js', () => ({
  DEFAULT_DAILY_FULL_CAP: 1, // the counter's own cap, read by the hero's free line since CURES LOOK 3, unit (27)
  anonAtCap: () => false,
  anonFullRemaining: () => 1,
  anonRerollRemaining: () => 2,
}));
vi.mock('../../src/lib/analytics.js', () => ({
  Funnel: { homepageView: vi.fn(), anonGenerationCompleted: vi.fn() },
}));
const storeState = {
  generateSettlement: vi.fn(),
  updateConfig: vi.fn(),
  setWizardMode: vi.fn(),
  setSelectedSettlementId: vi.fn(),
  auth: { tier: 'anon', displayName: null },
};
vi.mock('../../src/store/index.js', () => ({
  useStore: (selector) => selector(storeState),
}));

import HomeHero from '../../src/components/HomeHero.jsx';

/** The visitor's free line: the one <p> that ends "kept in this browser for 24 hours." */
const freeLine = (container) =>
  Array.from(container.querySelectorAll('p')).find((p) => /kept in this browser for 24 hours\.$/.test(p.textContent));

// RE-AIMED BY CURES LOOK 3, unit (27) (the chair's words of 10:18 UTC on 2026-12-16, shown to the owner old beside new): the free
// line is one sentence and the money row's "Pricing" leaves it; the hero's one link is now the note's "Sign in", which opens the
// sign-in pop-up in place on a plain click and leaves a click with a modifier key to the browser.
describe('HomeHero: the visitor\'s free line carries no link; the note\'s "Sign in" is the hero\'s one link', () => {
  afterEach(cleanup);

  it('a visitor: the free line stands alone; "Sign in" opens the pop-up in place, a modified click is the browser\'s', () => {
    storeState.auth = { tier: 'anon', displayName: null };
    const onSignIn = vi.fn();
    const onNavigate = vi.fn();
    const { container } = render(<HomeHero onSignIn={onSignIn} onNavigate={onNavigate} />);
    const line = freeLine(container);
    expect(line, 'presence control: the free line prints').toBeTruthy();
    expect(line.textContent).toBe(t('hero.ctaSubline', { n: 1, towns: t('hero.v2.townOne') }));
    expect(line.querySelectorAll('a').length, 'no link in the free line').toBe(0);
    expect(container.querySelector('a[href="/pricing"]'), 'no link to the prices\' page in the hero').toBeNull();
    const links = container.querySelectorAll('a');
    expect(links.length, 'one link in the hero').toBe(1);
    const a = links[0];
    expect(a.textContent).toBe(t('hero.noteSignin'));
    expect(a.getAttribute('href')).toBe('/signin');
    const plain = fireEvent.click(a, { button: 0 });
    expect(plain, 'a plain click is taken in place').toBe(false);
    expect(onSignIn).toHaveBeenCalledTimes(1);
    onSignIn.mockClear();
    const modified = fireEvent.click(a, { button: 0, metaKey: true });
    expect(modified, 'a click with a modifier key is left to the browser').toBe(true);
    expect(onSignIn).not.toHaveBeenCalled();
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('a member: no free line and no link in the hero', () => {
    storeState.auth = { tier: 'free', displayName: 'A' };
    const { container } = render(<HomeHero onSignIn={() => {}} onNavigate={() => {}} />);
    expect(freeLine(container)).toBeFalsy();
    expect(container.querySelector('a')).toBeNull();
  });
});
