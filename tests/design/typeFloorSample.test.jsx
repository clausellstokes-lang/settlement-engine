/** @vitest-environment jsdom */
/**
 * tests/design/typeFloorSample.test.jsx — WAVE 2, THE TYPE FLOOR, ITS SAMPLE (the seventeenth
 * chair's TYPE-FLOOR lane; rulings T-38 and T-41).
 *
 * The owner's item 5: at desk width no working text of an open page is set under 14 px and
 * no mark under 12; at phone width every page is what it was. The sample is a Compendium
 * entry (/compendium/arch-merchant-republic) with its hub (/compendium). Measured on the
 * base (census trace, 1440): the entry set 232 runs under 14 px, among them the ladder's
 * values at 12, the archetypes' names at 13, their conditions at 10 and their descriptions
 * at 11.5, "Back" at 11; the hub set the tiles' kickers at 10.
 *
 * jsdom reads inline styles only: every element that owns text is judged at the size its
 * nearest inline `fontSize` sets. A MARK (T-38 (4)) is named by its place, never by its
 * size: an eyebrow over the page's heading, a tile's kicker and count (their data
 * attributes), an uppercase-lettered tag of a few words, the "Available at launch" chip.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';

let mobileFlag = false;
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => mobileFlag, getIsMobile: () => mobileFlag }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));
const storeState = {
  getCustomContentCount: () => 0,
  customContent: {},
  canUseCustomContent: () => false,
  customContentLoading: false,
  customContentError: null,
  setPurchaseModalOpen: vi.fn(),
  auth: { tier: 'anon', user: null },
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

const CompendiumPanel = (await import('../../src/components/CompendiumPanel.jsx')).default;

const WORKING_FLOOR = 14;
const MARK_FLOOR = 12;

const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join('').trim();
const inlineSize = (el, root) => {
  for (let e = el; e && e !== root.parentElement; e = e.parentElement) {
    const v = e.style && e.style.fontSize;
    if (v) return parseFloat(v);
  }
  return null;
};
const isMark = (el, text) => {
  for (let e = el, d = 0; e && d < 3; e = e.parentElement, d += 1) {
    if (e.matches('[data-tile-kicker],[data-tile-count]')) return true;
    const n = e.nextElementSibling;
    if (n && n.matches('h1,h2')) return true; // an eyebrow over a heading
  }
  if (text.length <= 24 && el.style.textTransform === 'uppercase') return true; // a tag
  if (text === 'Available at launch') return true; // the launch chip
  return false;
};

function under(container) {
  const out = [];
  for (const el of container.querySelectorAll('*')) {
    const text = ownText(el);
    if (!text) continue;
    const size = inlineSize(el, container);
    if (size == null) continue;
    const mark = isMark(el, text);
    if (size < (mark ? MARK_FLOOR : WORKING_FLOOR)) out.push(`${mark ? 'mark' : 'working'} ${size}px: ${text.slice(0, 40)}`);
  }
  return out;
}

describe('the type floor on its sample, at desk width', () => {
  afterEach(() => { cleanup(); mobileFlag = false; });

  it('the entry sets no working text under 14 px and no mark under 12', () => {
    mobileFlag = false;
    const { container } = render(<CompendiumPanel standalone routeEntry="arch-merchant-republic" />);
    expect(container.textContent).toContain('Merchant Republic');
    expect(under(container)).toEqual([]);
  });

  it('the hub sets no working text under 14 px and no mark under 12', () => {
    mobileFlag = false;
    const { container } = render(<CompendiumPanel standalone />);
    expect(container.querySelector('[data-compendium-grid]')).not.toBeNull();
    expect(under(container)).toEqual([]);
  });
});
