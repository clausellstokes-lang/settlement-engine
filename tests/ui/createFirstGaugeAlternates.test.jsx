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
import { GOLD_DEEP } from '../../src/components/theme.js';

const stationsOf = (container) => [...container.querySelectorAll('[data-settlement-size]')];
const leaderOf = (station) => station.querySelector('span[aria-hidden="true"]');

describe('the six-station gauge at phone width: the names alternate on two lines', () => {
  afterEach(() => { cleanup(); phone.on = true; });

  it('every second station drops its name below a gold hairline leader; the others stay on the rule', () => {
    const { container } = render(<HomeHero onSignIn={() => {}} onNavigate={() => {}} />);
    const stations = stationsOf(container);
    expect(stations.map((s) => s.dataset.settlementSize)).toEqual(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
    const probe = document.createElement('div');
    probe.style.borderLeft = `1px solid ${GOLD_DEEP}`;
    stations.forEach((s, i) => {
      const lower = i % 2 === 1;
      expect(s.querySelector('svg').style.margin, `${s.dataset.settlementSize}: the mark's distance to its name`)
        .toBe(lower ? '-7px auto 38px' : '-7px auto 4px');
      const leader = leaderOf(s);
      if (lower) {
        expect(leader, `${s.dataset.settlementSize} has no leader`).toBeTruthy();
        expect(leader.style.borderLeft).toBe(probe.style.borderLeft);
      } else {
        expect(leader, `${s.dataset.settlementSize} has a leader on the upper line`).toBeNull();
      }
    });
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
      expect(s.querySelector('svg').style.margin).toBe('-7px auto 4px');
      expect(s.style.minWidth).toBe('76px');
    }
  });
});
