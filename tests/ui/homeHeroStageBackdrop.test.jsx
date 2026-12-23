/** @vitest-environment jsdom */
/**
 * homeHeroStageBackdrop.test.jsx — THE STAGE BACKDROP interaction-gate (C1r-c3).
 *
 * The six evolution stills render as a faint backdrop behind the gauge, keyed to
 * the chosen station. The load-bearing invariant is FIRST-PAINT SAFETY: NO still
 * is fetched until the visitor first touches the gauge, so the hero's LCP pays
 * zero (the funnel's hottest surface). This pins that gate so a future edit can't
 * silently make the backdrop eager (which would regress the hero LCP):
 *   • before any interaction, the backdrop <img> is ABSENT from the DOM (so the
 *     browser has nothing to fetch);
 *   • after the first station pick, it is PRESENT with the chosen tier's src.
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';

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

const backdrop = (c) => c.querySelector('img.sf-gauge-backdrop');

describe('HomeHero — the stage backdrop is interaction-gated (LCP safety)', () => {
  afterEach(() => { cleanup(); storeState.auth = { tier: 'anon', displayName: null }; });

  it('renders NO backdrop image before any gauge interaction', () => {
    const { container } = render(<HomeHero onSignIn={() => {}} onNavigate={() => {}} />);
    expect(backdrop(container)).toBeNull();
  });

  // MOVED BY CURES LOOK 3, unit (27): a signed-out visitor has no size to pick (the owner's word of 2026-12-16), so the
  // still is proven on the signed-in ladder, and a signed-out first screen draws none.
  it('a signed-out first screen has no size to pick and draws no still', () => {
    storeState.auth = { tier: 'anon', displayName: null };
    const { container } = render(<HomeHero onSignIn={() => {}} onNavigate={() => {}} />);
    expect(container.querySelector('[data-settlement-size]')).toBeNull();
    expect(backdrop(container)).toBeNull();
  });

  it('renders the chosen tier still only AFTER a station is picked', () => {
    storeState.auth = { tier: 'free', displayName: null };
    const { container } = render(<HomeHero onSignIn={() => {}} onNavigate={() => {}} />);
    expect(backdrop(container)).toBeNull();

    fireEvent.click(container.querySelector('[data-settlement-size="town"]'));

    const img = backdrop(container);
    expect(img).not.toBeNull();
    expect(img.getAttribute('src')).toBe('/evolution/town.jpg');
    // Decorative: empty alt + aria-hidden so it is never announced.
    expect(img.getAttribute('alt')).toBe('');
    expect(img.getAttribute('aria-hidden')).toBe('true');
  });

  // A size that is left once kept the browser's own grey box: `background` in one state and `backgroundColor` in the other.
  it('a size that is left has no ground of its own again', () => {
    storeState.auth = { tier: 'free', displayName: null };
    const { container } = render(<HomeHero onSignIn={() => {}} onNavigate={() => {}} />);
    const size = (name) => container.querySelector(`[data-settlement-size="${name}"]`);
    const plain = size('village').style.backgroundColor;
    fireEvent.click(size('village'));
    expect(size('village').getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(size('city'));
    expect(size('village').getAttribute('aria-pressed')).toBe('false');
    expect(plain).toBe('transparent');
    expect(size('village').style.backgroundColor).toBe('transparent');
  });
});
