/** @vitest-environment jsdom */
/**
 * homeHeroGaugeOneRow.test.jsx — SIX STATIONS ON ONE ROW AT PHONE WIDTH (P17).
 *
 * ⛔ MEASURED 2026-12-06 (SITE-DEFECTS B, the sixteenth chair; COMMON-SITE-DEFECTS.md
 * section B, P17): on /create, a free account, 390 wide, the gauge's group is 324 px
 * across and every station declared a FLOOR of 76 px plus 4 px of padding a side. Six
 * of those need 504 px, so the group's wrap put City and Metropolis on a second row,
 * under Thorpe and Hamlet, and the scale stopped reading as one scale.
 *
 * jsdom lays nothing out, so what is held here is the DECLARED arithmetic: at phone
 * width the stations' own pixel floors (min width and side padding) and the gaps
 * between them must leave six stations room in that 324 px row. Each station still
 * keeps its content's own minimum (the browser's `min-width: auto`), which is what
 * stops a word being cut; the real row was measured in Chromium at 390, 375 and 360
 * (one row, no station's text wider than its station) and is recorded in STATE-B.
 * At 1440 the gauge is unchanged, and an arm holds that too.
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

/** The group's width at 390, measured in Chromium on the base (the card's own frame). */
const ROW_AT_390 = 324;

const px = (v) => (typeof v === 'string' && /^\d+(\.\d+)?px$/.test(v) ? parseFloat(v) : 0);

/** What the stations themselves claim of the row, before any content is laid in it. */
function declaredFloor(container) {
  const stations = [...container.querySelectorAll('[data-settlement-size]')];
  const group = stations[0].parentElement;
  const each = stations.map(s => px(s.style.minWidth) + px(s.style.paddingLeft) + px(s.style.paddingRight));
  const gaps = px(group.style.columnGap) * (stations.length - 1);
  return { stations, group, total: each.reduce((a, b) => a + b, 0) + gaps };
}

describe('the six-station gauge at phone width (P17)', () => {
  afterEach(() => { cleanup(); phone.on = true; });

  it('six stations claim no more of the row than a 390-wide phone gives them', () => {
    const { container } = render(<HomeHero onSignIn={() => {}} onNavigate={() => {}} />);
    const { stations, total } = declaredFloor(container);
    expect(stations.map(s => s.dataset.settlementSize))
      .toEqual(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
    expect(
      total,
      `the stations claim ${total} px of a ${ROW_AT_390} px row, so City and Metropolis wrap to a second row (P17)`,
    ).toBeLessThanOrEqual(ROW_AT_390);
  });

  it('every station still keeps a gap from the next, so no two names run together', () => {
    const { container } = render(<HomeHero onSignIn={() => {}} onNavigate={() => {}} />);
    const { stations, group } = declaredFloor(container);
    const between = px(group.style.columnGap)
      + px(stations[0].style.paddingRight) + px(stations[1].style.paddingLeft);
    expect(between, 'nothing separates one station name from the next').toBeGreaterThanOrEqual(4);
  });

  // RE-AIMED (CURES LOOK B 1, unit (36)): at the desk each station is as wide as its words, none wrapping.
  it('CONTROL: at desktop width each station is as wide as its words', () => {
    phone.on = false;
    const { container } = render(<HomeHero onSignIn={() => {}} onNavigate={() => {}} />);
    const { stations } = declaredFloor(container);
    expect(stations).toHaveLength(6);
    for (const s of stations) expect(s.style.minWidth).toBe('max-content');
  });
});
