/** @vitest-environment jsdom */
/**
 * overviewLook.test.jsx: THE OVERVIEW IN THE NEW LOOK (LOOK SUMMARY 1, 2026-12-14; T-21 point 3, LOOK-ALL-COMMON point F).
 * On each of its faces (the maker's page, the public page, the players' page) the live Overview tab draws in the kit's
 * devices: the sheet head with the town's name, section heads the floating list reads (an `h2.lk-sechead__text` with an
 * address), and none of the old tab's own boxes (an inline border, background or bar fill). ONE PLANT: an old box set
 * into the drawn page is found by the same detector, so the guard is not vacuous.
 */
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { overviewStressesOf } from '../../src/components/new/deskHostArgs.js';

afterEach(() => cleanup());

/** A town born in a crisis, with tensions, conflicts, an origin and a notable connection. */
const TOWN = generateSettlementPipeline({ settType: 'town', tradeRouteAccess: 'road' }, null, { seed: 'look-summary-15', customContent: {} });

const FACES = [
  ['the maker\'s page', { onNavigateTab: () => {}, publicDossier: false, playerView: false }],
  ['the public page', { publicDossier: true, playerView: false }],
  ['the players\' page', { publicDossier: false, playerView: true }],
];

/** Every element of the page that carries an old box of its own: an inline border, background, or a bar's fill width. */
function oldBoxes(root) {
  return [...root.querySelectorAll('[style]')].filter((el) => {
    const s = el.style;
    return !!(s.border || s.borderLeft || s.borderTop || s.background || s.backgroundColor || (s.width && s.height));
  });
}

describe('the Overview is drawn in the kit\'s devices on every face', () => {
  it('the town is born in a crisis (the crisis face is drawn)', () => {
    expect(overviewStressesOf(TOWN).length).toBeGreaterThan(0);
  });

  for (const [face, props] of FACES) {
    it(`${face}: the sheet head, the section heads with their addresses, no old box`, () => {
      const { container } = render(<OverviewTab settlement={TOWN} narrativeNote={null} {...props} />);
      const page = container.querySelector('article.lk-page');
      expect(page, 'the page is the kit\'s page').not.toBeNull();
      expect(page.querySelector('h1.lk-head__name')?.textContent).toBe(TOWN.name);
      const heads = [...page.querySelectorAll('h2.lk-sechead__text')];
      expect(heads.length).toBeGreaterThanOrEqual(4);
      for (const h of heads) expect(h.id, `${h.textContent} carries an address`).toMatch(/^overview-/);
      expect(page.querySelector('table.lk-situation'), 'Systems Health is the situation register').not.toBeNull();
      expect(page.querySelector('[data-testid="overview-crisis-pointer"] .lk-word')?.textContent).toBe('Active crisis');
      expect(oldBoxes(container), 'no old box').toEqual([]);
    });
  }

  it('THE PLANT: an old box set into the drawn page is found', () => {
    const { container } = render(<OverviewTab settlement={TOWN} narrativeNote={null} />);
    const planted = document.createElement('div');
    planted.setAttribute('style', 'border: 1px solid #c8b89a; padding: 10px');
    container.querySelector('article.lk-page').appendChild(planted);
    expect(oldBoxes(container)).toEqual([planted]);
  });
});
