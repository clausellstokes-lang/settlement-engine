/** @vitest-environment jsdom */
/**
 * foundationsLook.test.jsx: FOUNDATIONS IN THE NEW LOOK (LOOK SUMMARY 2, 2026-12-15; T-21 point 3, LOOK-ALL-COMMON point
 * F). On each of its faces (the maker's page; a reader's page: public, shared, the players' link, the maker's player
 * view, all `reader`) the live Foundations tab draws in the kit's devices: the kit's page, the title a section head the
 * floating list reads (an `h2.lk-sechead__text` with an address) with its "?" pill, the foundations' caption a group
 * label, each foundation a field-list row in the owner's columns, and none of the old tab's own boxes (an inline border
 * or background). The empty state is a line of the kit's page. ONE PLANT: an old box set into the drawn page is found by
 * the same detector, so the guard is not vacuous.
 */
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import SubstrateTab from '../../src/components/new/tabs/SubstrateTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

afterEach(() => cleanup());

const TOWN = generateSettlementPipeline({ settType: 'town', tradeRouteAccess: 'road' }, null, { seed: 'look-summary-15', customContent: {} });

const FACES = [
  ['the maker\'s page', { reader: false }],
  ['a reader\'s page', { reader: true }],
];

/** Every element of the page that carries an old box of its own: an inline border or background. */
function oldBoxes(root) {
  return [...root.querySelectorAll('[style]')].filter((el) => {
    const s = el.style;
    return !!(s.border || s.borderBottom || s.borderLeft || s.borderTop || s.background || s.backgroundColor);
  });
}

describe('Foundations is drawn in the kit\'s devices on every face', () => {
  for (const [face, props] of FACES) {
    it(`${face}: the kit's page, the head with its address and pill, the caption, the rows as field rows, no old box`, () => {
      const { container } = render(<SubstrateTab settlement={TOWN} {...props} />);
      const page = container.querySelector('article.lk-page');
      expect(page, 'the page is the kit\'s page').not.toBeNull();
      const head = page.querySelector('h2.lk-sechead__text');
      expect(head?.textContent).toBe('Foundations');
      expect(head.id).toMatch(/^substrate-/);
      // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): OLD the head carried its "?" pill; NEW the head's line holds its heading alone: no pill, no tooltip, no button named "What this shows".
      expect(page.querySelector('.lk-pill'), 'no "?" pill').toBeNull();
      expect(container.querySelector('[role="tooltip"], [aria-label="What this shows"]'), 'no tooltip, no button of a mark').toBeNull();
      expect(head.closest('.lk-sechead').children.length, 'nothing stands in the mark\'s place').toBe(1);
      // RE-AIMED (2026-12-22, NEW WORDS 6, row 506): OLD a small heading "Settlement foundations" over the rows; NEW none, the page's own heading says it.
      expect(page.querySelector('h3.lk-group'), 'no second heading').toBeNull();
      const rows = [...page.querySelectorAll('[data-substrate-row]')];
      expect(rows.length).toBeGreaterThan(6);
      for (const r of rows) {
        expect(r.classList.contains('lk-fields__row'), 'a foundation is a field row').toBe(true);
        expect(r.querySelector('.lk-fields__label')?.textContent).toMatch(/:$/);
        expect(r.querySelector('.lk-fields__value[data-band]')?.textContent).toBeTruthy();
      }
      expect(page.querySelector('[data-name-columns]'), 'the owner\'s columns stay').not.toBeNull();
      expect(oldBoxes(container), 'no old box').toEqual([]);
    });
  }

  it('the empty state is a line of the kit\'s page', () => {
    const { container } = render(<SubstrateTab settlement={null} />);
    const page = container.querySelector('article.lk-page');
    expect(page, 'the empty page is the kit\'s page').not.toBeNull();
    expect(page.textContent).toBe('The settlement\'s underlying conditions have not been assessed.');
    expect(oldBoxes(container)).toEqual([]);
  });

  it('THE PLANT: an old box set into the drawn page is found', () => {
    const { container } = render(<SubstrateTab settlement={TOWN} />);
    const planted = document.createElement('div');
    planted.setAttribute('style', 'border-bottom: 1px solid #e8d9b0; padding: 4px 0');
    container.querySelector('article.lk-page').appendChild(planted);
    expect(oldBoxes(container)).toEqual([planted]);
  });
});
