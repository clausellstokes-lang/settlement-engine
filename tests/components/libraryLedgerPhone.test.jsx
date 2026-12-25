/** @vitest-environment jsdom */
/**
 * libraryLedgerPhone.test.jsx — THE LIBRARY'S LEDGER FITS A PHONE.
 *
 * ── THE DEFECT (browser pass 3, 2026-09-19) ───────────────────────────────────────────
 * /settlements at 375 wide measured a 547 px table inside a 375 px viewport: the page
 * scrolled horizontally (scrollWidth 572) and the HEALTH and ACTIONS columns — the Open
 * button among them — sat off the right edge. §934.26 says every control is reachable on the
 * phone and no page scrolls sideways, so a ledger that answers a narrow screen by growing is
 * not answering it.
 *
 * ⛔ THE CURE IS A COLLAPSE, NOT AN OVERFLOW. Hiding the spill behind `overflow-x` would keep
 * the Open control off-screen and call it fixed. The two least-scannable columns (Size and
 * Status) fold INTO the settlement cell at phone width instead, so the row carries the same
 * facts in two columns rather than four, and the action cluster is allowed to wrap.
 *
 * RE-AIMED (the Library's lines with their pictures, the owner's words of 2026-12-24): on a phone the
 * health and the presses fold into that cell too, beside the picture and beneath the words, so the
 * row is one column; over it, up to the width where the columns have room (800 px, and 900 with the
 * column "Status"), the presses keep a column of their own at the line's end.
 *
 * ⚠ WHAT THIS FILE CANNOT PROVE, SAID PLAINLY: jsdom computes no layout, so nothing here
 * measures 375 px of anything. What it proves is the WIRING that the measurement depends on —
 * the phone renders one column and not five, the head and the row agree on how many,
 * the folded facts are still on the page, the Open control is still rendered, and no site in
 * this ledger pins a width the viewport cannot hold. The pixels: e2e/library-lines.spec.js.
 */
import React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { TIER_LABELS } from '../../src/components/new/design.js';

// ── The controllable matchMedia fake (the shape tests/ui/authMobileReflow.test.jsx uses,
//    which `useIsMobile`'s shared store reads through). `useIsMobile` memoizes ONE store per
//    breakpoint for the lifetime of the module, so the flag is installed before the first
//    render in each test and the module is re-imported per test to pick it up.
function installMatchMedia(width) {
  const mqls = new Map();
  window.matchMedia = vi.fn((query) => {
    let mql = mqls.get(query);
    if (mql) return mql;
    mql = {
      media: query, matches: width <= Number(/max-width:\s*(\d+)px/.exec(query)?.[1] ?? 0),
      addEventListener: () => {}, removeEventListener: () => {},
      addListener: () => {}, removeListener: () => {},
    };
    mqls.set(query, mql);
    return mql;
  });
}

const storeState = {
  isAdvanceInFlight: () => false,
  isCampaignMutationLocked: () => false,
  isSettlementClockBound: () => false,
  getSettlementDeletionBlock: () => null,
  getCampaignMutationBlock: () => null,
  getCampaignMembershipBlock: () => null,
  advanceInFlight: [],
  campaignMutationLocks: [],
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector ? selector(storeState) : storeState; }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

const SAVE = {
  id: 's1',
  name: 'Hearthfell',
  tier: 'town',
  savedAt: 1758240000000,
  settlement: { name: 'Hearthfell', tier: 'town', config: {}, npcs: [], factions: [], neighbourNetwork: [], economicState: { prosperity: 'Comfortable' } },
};

const LEDGER_PROPS = {
  saves: [SAVE], campaignsExist: false, allModifiers: new Map(),
  onView: () => {}, deleteId: null, setDeleteId: () => {}, deleteConfirmed: () => {},
  onReactivate: () => {}, canReactivate: false, reactivatingId: null,
  onCanonize: () => {}, onNavigate: () => {},
  selectMode: false, selectedIds: new Set(), onToggleSelect: () => {},
};

afterEach(() => { cleanup(); vi.resetModules(); });

/** The widest phone this estate designs for is 480; the pass measured 375. */
const PHONE_WIDTH = 375;

async function renderLedger(width, props = {}) {
  installMatchMedia(width);
  vi.resetModules();
  const { default: UnassignedLedger } = await import('../../src/components/settlements/UnassignedLedger.jsx');
  return render(<UnassignedLedger {...LEDGER_PROPS} {...props} />);
}
const headsOf = (container) => [...container.querySelectorAll('thead th')].map((th) => (th.textContent || '').trim());
const cellsOf = (container) => [...container.querySelectorAll('[data-testid="settlement-card"] > td')];

describe('the library ledger at phone width', () => {
  test('the row keeps its Open control, and the ledger drops to one column', async () => {
    const { container } = await renderLedger(PHONE_WIDTH);

    // ⭐ THE CONTROL THE PASS FOUND OFF-SCREEN, and the line's two presses beneath the words.
    expect(screen.getAllByRole('button', { name: 'Visit Hearthfell' })[0]).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Visit Hearthfell' })[1]).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Delete Hearthfell' })).toBeTruthy();

    expect(headsOf(container)).toEqual(['Settlement']);
    // The row agrees with the head — a colSpan drawn against the desktop count would
    // silently widen the table again.
    expect(cellsOf(container)).toHaveLength(1);

    // ⭐ AND THE FOLDED FACTS ARE STILL ON THE PAGE. Collapsing a ledger is not dropping a
    // column: the tier, the health and the phase moved into the settlement cell.
    // RE-AIMED (CURES AFTER 1, L12): the cell prints the tier by its label (`TIER_LABELS`, "Town"), not the stored key.
    const facts = container.querySelector('.lib-facts');
    expect(facts.textContent.startsWith(TIER_LABELS.town)).toBe(true);
    expect(facts.querySelector('[data-testid="health-pip"]').textContent.trim()).toBeTruthy();
  });

  test('a canon town says so under its name, and a question spans the one column', async () => {
    const canon = { ...SAVE, campaignState: { phase: 'canon' } };
    const { container } = await renderLedger(PHONE_WIDTH, { saves: [canon], deleteId: 's1' });
    expect(container.querySelector('.lib-facts').textContent).toMatch(/^Town, \w+, Canon$/);
    expect(container.querySelector('td.lib-under').colSpan).toBe(1);
  });

  test('between a phone and the full width: the presses in a column of their own, the facts still under the name', async () => {
    for (const [width, showStatus] of [[601, true], [899, true], [601, false], [799, false]]) {
      const { container } = await renderLedger(width, { showStatus });
      expect(headsOf(container), String(width)).toEqual(['Settlement', 'Actions']);
      expect(cellsOf(container), String(width)).toHaveLength(2);
      expect(container.querySelector('.lib-facts').textContent, String(width)).toContain(TIER_LABELS.town);
      expect(cellsOf(container)[1].contains(screen.getAllByRole('button', { name: 'Visit Hearthfell' })[1]), String(width)).toBe(true);
      cleanup();
    }
  });

  test('nothing in the ledger pins a width the phone cannot hold', async () => {
    const { container } = await renderLedger(PHONE_WIDTH);
    const tooWide = [];
    for (const el of container.querySelectorAll('*')) {
      for (const prop of ['minWidth', 'width']) {
        const raw = el.style?.[prop];
        const px = /^(\d+(?:\.\d+)?)px$/.exec(String(raw || ''));
        if (px && Number(px[1]) > PHONE_WIDTH) tooWide.push(`${el.tagName}.${prop}=${raw}`);
      }
    }
    expect(tooWide, 'a ledger element is wider than the phone it must fit').toEqual([]);
    // anchored: the sweep below proves the walk saw a populated ledger, so the empty
    // offender list above is a result rather than an empty container.
    expect(container.querySelectorAll('*').length).toBeGreaterThan(20);
  });

  test('above the breakpoint the ledger is the table it always was, each fact in its column and none said twice', async () => {
    for (const [width, showStatus] of [[800, false], [900, true], [1440, false], [1440, true]]) {
      const { container } = await renderLedger(width, { showStatus });
      expect(headsOf(container), String(width)).toEqual(['Settlement', 'Size', ...(showStatus ? ['Status'] : []), 'Health', 'Actions']);
      expect(cellsOf(container), String(width)).toHaveLength(showStatus ? 5 : 4);
      expect(container.querySelector('.lib-facts'), String(width)).toBeNull();
      expect(cellsOf(container)[1].textContent, String(width)).toBe(TIER_LABELS.town);
      expect(screen.getAllByRole('button', { name: 'Visit Hearthfell' })[0]).toBeTruthy();
      cleanup();
    }
  });
});
