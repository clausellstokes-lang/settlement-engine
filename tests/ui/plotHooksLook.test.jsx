/** @vitest-environment jsdom */
/**
 * plotHooksLook.test.jsx: PLOT HOOKS IN THE NEW LOOK (LOOK SUMMARY 2, 2026-12-15; T-21 point 3, LOOK-ALL-COMMON point F).
 * On each of its faces (the maker's page, the public page, the players' page) the live Plot Hooks tab draws in the kit's
 * devices: the kit's page, one section head the floating list reads (an `h2.lk-sechead__text` with an address) for each
 * page the hooks come from, each hook card a kit entry, and none of the old tab's own boxes (an inline border or
 * background). The empty state is a line of the kit's page. ONE PLANT: an old box set into the drawn page is found by the
 * same detector, so the guard is not vacuous.
 */
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import PlotHooksTab from '../../src/components/new/tabs/PlotHooksTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { collectPlotHooks, groupPlotHooksBySourcePage } from '../../src/domain/dossier/plotHooks.js';

afterEach(() => cleanup());

/** A town whose hooks come from more than one page (the seed `generalDeskTabFlow` holds for that). */
const TOWN = generateSettlementPipeline({ settType: 'town', culture: 'germanic' }, null, { seed: 'hooks-a', customContent: {} });
/** A source with two hooks, so the one-name, many-lines card is drawn too. */
const TWO_HOOKS = {
  name: 'Xindao',
  npcs: [
    { name: 'Fenghua Guo', role: 'Mayor', plotHooks: ['They have been meeting privately with someone from outside the settlement.', 'They know that one of their loudest supporters is paid by someone who opposes them.'] },
    { name: 'Zhen Li', role: 'Guard Captain', plotHooks: ['A recruit they turned away is now paid by another company to spy on them.'] },
  ],
};

const FACES = [
  ['the maker\'s page', { publicDossier: false }],
  ['the public page', { publicDossier: true }],
  ['the players\' page', { publicDossier: true, playerView: true }],
];

/** Every element of the page that carries an old box of its own: an inline border or background. */
function oldBoxes(root) {
  return [...root.querySelectorAll('[style]')].filter((el) => {
    const s = el.style;
    return !!(s.border || s.borderLeft || s.borderTop || s.background || s.backgroundColor);
  });
}

describe('Plot Hooks is drawn in the kit\'s devices on every face', () => {
  it('the town\'s hooks come from more than one page', () => {
    expect(groupPlotHooksBySourcePage(collectPlotHooks(TOWN)).length).toBeGreaterThan(1);
  });

  for (const [face, props] of FACES) {
    it(`${face}: the kit's page, a section head with its address per source page, each card an entry, no old box`, () => {
      const { container } = render(<PlotHooksTab settlement={TOWN} {...props} />);
      const page = container.querySelector('article.lk-page');
      expect(page, 'the page is the kit\'s page').not.toBeNull();
      const sections = [...page.querySelectorAll('section[data-testid^="plot-hooks-from-"]')];
      expect(sections.length).toBeGreaterThan(1);
      for (const s of sections) {
        const head = s.querySelector('h2.lk-sechead__text');
        expect(head, `${s.getAttribute('data-testid')} has a section head`).not.toBeNull();
        expect(head.id, `${head.textContent} carries an address`).toMatch(/^plot-hooks-/);
        expect(s.querySelector('.lk-entry'), `${head.textContent} draws its cards as entries`).not.toBeNull();
      }
      for (const card of page.querySelectorAll('[data-testid="plot-hook-card"], [data-testid="plot-hook-source-card"]')) {
        expect(card.querySelector('.lk-entry .lk-entry__name'), 'a card is an entry led by its source').not.toBeNull();
      }
      expect(oldBoxes(container), 'no old box').toEqual([]);
    });
  }

  it('a source with two hooks: one entry, its name once, both lines under it, no old box', () => {
    const { container } = render(<PlotHooksTab settlement={TWO_HOOKS} />);
    const card = container.querySelector('[data-testid="plot-hook-source-card"]');
    expect(card.querySelectorAll('.lk-entry')).toHaveLength(1);
    expect(card.querySelectorAll('.lk-entry__desc [data-testid="plot-hook-line"]')).toHaveLength(2);
    expect(oldBoxes(container)).toEqual([]);
  });

  it('the empty state is a line of the kit\'s page', () => {
    const { container } = render(<PlotHooksTab settlement={{ id: 'bare', name: 'Bare', history: {} }} />);
    const page = container.querySelector('article.lk-page');
    expect(page, 'the empty page is the kit\'s page').not.toBeNull();
    expect(page.textContent).toBe('No plot hooks recorded.'); // RE-AIMED (WORDS 2, group B)
    expect(oldBoxes(container)).toEqual([]);
  });

  it('THE PLANT: an old box set into the drawn page is found', () => {
    const { container } = render(<PlotHooksTab settlement={TOWN} />);
    const planted = document.createElement('div');
    planted.setAttribute('style', 'border: 1px solid #e8d9b0; padding: 8px 11px');
    container.querySelector('article.lk-page').appendChild(planted);
    expect(oldBoxes(container)).toEqual([planted]);
  });
});
