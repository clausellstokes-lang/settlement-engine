/** @vitest-environment jsdom */
/**
 * crisisLook.test.jsx: THE CRISIS IN THE NEW LOOK (LOOK SUMMARY 3, 2026-12-15; T-21 point 3, LOOK-ALL-COMMON point F).
 * The Crisis tab stands on the maker's page alone (OutputContainer :: hasCrisisTab, not touched here). On that page, at
 * rest and with its cast editor open, it draws in the kit's devices: the kit's page; each crisis a block under the kit's
 * one rubric rule, its event line a section head the floating list reads (an `h2.lk-sechead__text` with an address, T-34
 * point 3 (e)), its parts under group labels; and none of the old tab's own boxes (an inline border or background). ONE
 * PLANT: an old box set into the drawn page is found by the same detector, so the guard is not vacuous.
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, within } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  storeState: { editMode: false, applyUserEditAction: () => {}, revertUserEditAction: () => {}, savedSettlements: [], userPrefs: {} },
}));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => (selector ? selector(mocks.storeState) : mocks.storeState);
  useStore.getState = () => mocks.storeState;
  return { useStore, default: useStore };
});

import CrisisTab from '../../src/components/new/tabs/CrisisTab.jsx';
import { headsIn } from '../../src/components/organic/SectionList.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

afterEach(() => { cleanup(); mocks.storeState.editMode = false; });

/** The crisis tab's own pair (tests/components/crisisTab.test.jsx): a town in two crises at once. */
const TOWN = generateSettlementPipeline({ settType: 'town', stressTypes: ['famine', 'under_siege'] }, null, { seed: 'crisis-tab-pair', customContent: {} });

/** Every element of the page that carries an old box of its own: an inline border or background. */
function oldBoxes(root) {
  return [...root.querySelectorAll('[style]')].filter((el) => {
    const s = el.style;
    return !!(s.border || s.borderLeft || s.borderTop || s.borderBottom || s.background || s.backgroundColor);
  });
}

/** What the page must be on every face it has: the kit's page, each crisis a block with its rubric rule and its head. */
function expectTheKit(container) {
  const page = container.querySelector('article.lk-page');
  expect(page, 'the page is the kit\'s page').not.toBeNull();
  const sections = [...page.querySelectorAll('section[data-testid="crisis-section"]')];
  expect(sections.length).toBe(2);
  for (const s of sections) {
    expect(s.classList.contains('lk-block'), 'a crisis is a block of the kit').toBe(true);
    expect(s.querySelector(':scope > .lk-rule-rubric'), 'under the kit\'s one rubric rule').not.toBeNull();
    const head = s.querySelector('h2.lk-sechead__text');
    expect(head, 'its event line is a section head').not.toBeNull();
    expect(head.querySelector('[data-testid="crisis-event"]'), 'the head holds the event line').not.toBeNull();
    expect(head.id, `${head.textContent} carries an address`).toMatch(/^crisis-/);
    expect(s.querySelectorAll('h3.lk-group').length, 'its parts stand under group labels').toBeGreaterThan(1);
  }
  return { page, sections };
}

describe('the Crisis is drawn in the kit\'s devices on the maker\'s page', () => {
  it('at rest: the kit\'s page, a block and an addressed head per crisis, group labels, no old box', () => {
    const { container } = render(<CrisisTab settlement={TOWN} />);
    expectTheKit(container);
    expect(oldBoxes(container), 'no old box').toEqual([]);
  });

  it('THE HEADS\' ADDRESSES (T-34 point 3 (e)): the frame\'s door reads one entry a crisis, each address its own', () => {
    const { container } = render(<CrisisTab settlement={TOWN} />);
    const { page, sections } = expectTheKit(container);
    const heads = headsIn(page);
    expect(heads.map((h) => h.words)).toEqual(sections.map((s) => s.querySelector('[data-testid="crisis-event"]').textContent));
    expect(new Set(heads.map((h) => h.id)).size).toBe(sections.length);
  });

  it('the cast editor open (a maker who may author, in edit mode): still the kit, no old box', () => {
    mocks.storeState.editMode = true;
    const { container } = render(<CrisisTab settlement={TOWN} canAuthor />);
    const section = container.querySelectorAll('section[data-testid="crisis-section"]')[0];
    fireEvent.click(within(section).getByRole('button', { name: /Edit who/ }));
    expect(within(section).getByTestId('crisis-cast-editor')).toBeTruthy();
    expect(within(section).getAllByRole('combobox').length).toBeGreaterThan(0);
    expectTheKit(container);
    expect(oldBoxes(container), 'no old box').toEqual([]);
  });

  it('THE PLANT: an old box set into the drawn page is found', () => {
    const { container } = render(<CrisisTab settlement={TOWN} />);
    const planted = document.createElement('div');
    planted.setAttribute('style', 'background: #1a1414; border-left: 3px solid #e25a4f');
    (container.querySelector('article.lk-page') || container.firstElementChild).appendChild(planted);
    expect(oldBoxes(container)).toContain(planted);
  });
});
