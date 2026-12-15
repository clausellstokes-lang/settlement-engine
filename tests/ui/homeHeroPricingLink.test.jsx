/** @vitest-environment jsdom */
/**
 * homeHeroPricingLink.test.jsx: THE MONEY ROW ON CREATE'S FIRST SCREEN (the chair's ruling of 2026-12-15, 16:03 UTC).
 *
 * After the visitor's free line ("No account needed. ..." with "(1 free settlement today, ...)") stands one link to
 * the prices' page, whose word is the site's own name for that page, "Pricing". It promises nothing; no other word of
 * the line changes. The link is the house's own page link: an <a> with the page's address, and a plain click
 * navigates in place (a click with a modifier key is left to the browser). A member's hero prints no free line, so no
 * link.
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { t } from '../../src/copy/index.js';

vi.mock('../../src/components/home/WelcomeBackCard.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/AnonTierTeaser.jsx', () => ({ default: () => null }));
vi.mock('../../src/lib/anonGenCounter.js', () => ({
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

/** The visitor's free line: the one <p> that prints hero.ctaSubline. */
const freeLine = (container) =>
  Array.from(container.querySelectorAll('p')).find((p) => p.textContent.includes(t('hero.ctaSubline')));

describe('HomeHero: the money row after the visitor\'s free line', () => {
  afterEach(cleanup);

  it('a visitor: the free line ends with one link "Pricing" to /pricing, and a plain click navigates in place', () => {
    storeState.auth = { tier: 'anon', displayName: null };
    const onNavigate = vi.fn();
    const { container } = render(<HomeHero onSignIn={() => {}} onNavigate={onNavigate} />);
    const line = freeLine(container);
    expect(line, 'presence control: the free line prints').toBeTruthy();
    expect(line.textContent, 'the free line\'s own words stand first, unchanged').toContain(`${t('hero.ctaSubline')} (1 free settlement today, plus 2 rerolls)`);
    const links = line.querySelectorAll('a');
    expect(links.length, 'one link in the free line').toBe(1);
    const a = links[0];
    expect(a.textContent).toBe('Pricing');
    expect(a.getAttribute('href')).toBe('/pricing');
    expect(line.textContent.trim().endsWith('Pricing'), 'the link stands after the free line').toBe(true);
    const plain = fireEvent.click(a, { button: 0 });
    expect(plain, 'a plain click is taken in place').toBe(false);
    expect(onNavigate).toHaveBeenCalledWith('pricing');
    onNavigate.mockClear();
    const modified = fireEvent.click(a, { button: 0, metaKey: true });
    expect(modified, 'a click with a modifier key is left to the browser').toBe(true);
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('a member: no free line, so no link to the prices\' page in the hero', () => {
    storeState.auth = { tier: 'free', displayName: 'A' };
    const { container } = render(<HomeHero onSignIn={() => {}} onNavigate={() => {}} />);
    expect(freeLine(container)).toBeFalsy();
    expect(container.querySelector('a[href="/pricing"]')).toBeNull();
  });
});
