/** @vitest-environment jsdom */
/**
 * createFirstGaugeAlternates.test.jsx: AT PHONE WIDTH THE GAUGE'S NAMES ALTERNATE (SITE-PAGE CREATE FIRST, unit F;
 * the accepted sample's first-in.css, the measure's item 21). The six stations keep one row (homeHeroGaugeOneRow
 * holds that); every second station's name and figure stand on a lower line, reached by a hairline leader in the
 * rule's own gold-700, so each name has two stations' width and neither a name nor a figure wraps. At desk width
 * nothing of this is drawn (the control).
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';

const phone = vi.hoisted(() => ({ on: true }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({
  default: () => phone.on,
  getIsMobile: () => phone.on,
}));
vi.mock('../../src/components/home/WelcomeBackCard.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/AnonTierTeaser.jsx', () => ({ default: () => null }));
vi.mock('../../src/lib/anonGenCounter.js', () => ({
  DEFAULT_DAILY_FULL_CAP: 1, // the counter's own cap, read by the hero's free line since CURES LOOK 3, unit (27)
  anonAtCap: () => false, anonFullRemaining: () => 1, anonRerollRemaining: () => 2,
}));
vi.mock('../../src/lib/analytics.js', () => ({
  Funnel: { homepageView: vi.fn(), anonGenerationCompleted: vi.fn() },
}));
const storeState = {
  generateSettlement: vi.fn(), updateConfig: vi.fn(), setWizardMode: vi.fn(),
  setSelectedSettlementId: vi.fn(),
  auth: { tier: 'free', displayName: null },
};
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(storeState) }));

import HomeHero from '../../src/components/HomeHero.jsx';

const stationsOf = (container) => [...container.querySelectorAll('[data-settlement-size]')];
const leaderOf = (station) => station.querySelector('span[aria-hidden="true"]');

describe('the six-station gauge at phone width: the names alternate on two lines', () => {
  afterEach(() => { cleanup(); phone.on = true; });

  // RE-AIMED (CURES LOOK B 1, unit (36); the owner's word of 2026-12-16): the rule, its marks and the alternating names
  // with their leaders are gone; at phone width the six stand in two rows of three, and the chosen size wears the kit's
  // black blot while the others are plain words.
  it('two rows of three: no mark, no leader; each station a third of the row; the chosen one the kit\'s black blot', () => {
    const { container } = render(<HomeHero onSignIn={() => {}} onNavigate={() => {}} />);
    const stations = stationsOf(container);
    expect(stations.map((s) => s.dataset.settlementSize)).toEqual(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
    stations.forEach((s) => {
      expect(s.querySelector('svg'), `${s.dataset.settlementSize}: no mark on a rule`).toBeNull();
      expect(leaderOf(s), `${s.dataset.settlementSize}: no leader`).toBeNull();
      expect(s.style.flex, 'a third of the row less its two gaps').toMatch(/^0 0 calc\(/);
      const chosen = s.getAttribute('aria-pressed') === 'true';
      expect(s.classList.contains('sf-blot'), `${s.dataset.settlementSize}: a blot only when chosen`).toBe(chosen);
      if (chosen) expect(s.style.getPropertyValue('--blot-ink')).toBe('var(--oc-btn-blotchosen)');
    });
    expect(stations.filter((s) => s.getAttribute('aria-pressed') === 'true').map((s) => s.dataset.settlementSize)).toEqual(['town']);
  });

  it('neither a name nor a figure wraps, and a station claims no width of its own text', () => {
    const { container } = render(<HomeHero onSignIn={() => {}} onNavigate={() => {}} />);
    for (const s of stationsOf(container)) {
      expect(s.style.minWidth).toBe('0px');
      const [name, figure] = s.querySelectorAll(':scope > div');
      expect(name.style.whiteSpace).toBe('nowrap');
      expect(figure.style.whiteSpace).toBe('nowrap');
    }
  });

  it('CONTROL: at desk width no name drops and no leader is drawn', () => {
    phone.on = false;
    const { container } = render(<HomeHero onSignIn={() => {}} onNavigate={() => {}} />);
    const stations = stationsOf(container);
    expect(stations).toHaveLength(6);
    for (const s of stations) {
      expect(leaderOf(s)).toBeNull();
      // RE-AIMED (unit (36)): no mark at the desk either; one row of six, each as wide as its words, no figure wrapping
      expect(s.querySelector('svg')).toBeNull();
      expect(s.style.minWidth).toBe('max-content');
      const [, figure] = s.querySelectorAll(':scope > div');
      expect(figure.style.whiteSpace).toBe('nowrap');
    }
  });
});
