/** @vitest-environment jsdom */
/**
 * LOOK PANELS 5, unit 1: THE CARD OF A REGENERATION'S CHANGES IN THE NEW LOOK (the guard of the shared part's mount).
 *
 * The owner's order of 2026-12-14 and the look's laws: no filled box, no edge box, no rounded corner, no shadow, no icon,
 * no new colour. The card (`primitives/RegenerationDeltaCard.jsx`) is drawn as the kit draws a group of entries: its head a
 * label on the paper, each section a group label, each change a line ruled off from the next by the root's hairline, the
 * broken dependencies a rubric label in the run of words; every ink read from the root. Its dismiss mark, a glyph that was
 * the control's only face, prints the control's spoken name. Every word, section, count, control and attribute is kept.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { RegenerationDeltaCard } from '../../src/components/primitives/RegenerationDeltaCard.jsx';
import { expectAbsentWithAnchor, expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

afterEach(cleanup);

const DELTA = {
  directEffects: [{ label: 'food_security', before: 'adequate', after: 'strained' }],
  rippleEffects: [{ variable: 'unrest', bandBefore: 'low', bandAfter: 'high' }],
  capacityShifts: [], dailyLifeShifts: [],
  preservedCanon: [{ type: 'npc', label: 'Mara' }],
  brokenDependencies: ['hook.h1'],
  newEntities: [{ type: 'threat', label: 'Raiders' }],
  removedEntities: [{ id: 'hook.h1', type: 'hook', label: 'The lost ledger' }],
  newOpportunities: [], newRisks: [],
  summary: ['One line of the derivation.'],
};

/** Every element's own inline style, the root's included. @param {Element} root */
const styled = (root) => [root, ...root.querySelectorAll('*')].filter((el) => el instanceof HTMLElement);
const FILLS = ['', 'none', 'transparent', 'initial'];
const NO_EDGE = (/** @type {string} */ b) => b === '' || b === 'none' || b === '0px' || b === '0' || /^0(px)? none/.test(b) || b === 'medium';

function mount(props = {}) {
  const v = render(<RegenerationDeltaCard delta={DELTA} onDismiss={() => {}} {...props} />);
  return { v, card: v.getByRole('region', { name: 'Regeneration delta summary' }) };
}

describe('the card of a regeneration\'s changes is drawn in the new look', () => {
  test('no element of the card draws a fill, a corner or a shadow', () => {
    const { card } = mount();
    for (const el of styled(card)) {
      const where = `${el.tagName.toLowerCase()} ${(el.textContent || '').slice(0, 24)}`;
      expect(FILLS, `no fill: ${where}`).toContain(el.style.background);
      expect(['', 'transparent', 'initial'], `no fill: ${where}`).toContain(el.style.backgroundColor);
      expect(['', '0', '0px'], `no corner: ${where}`).toContain(el.style.borderRadius);
      expect(['', 'none'], `no shadow: ${where}`).toContain(el.style.boxShadow);
    }
  });

  test('no element of the card draws an edge box: a rule is one hairline, above or below, never a frame', () => {
    const { card } = mount();
    for (const el of styled(card)) {
      const where = `${el.tagName.toLowerCase()} ${(el.textContent || '').slice(0, 24)}`;
      expect(NO_EDGE(el.style.border), `no frame: ${where}`).toBe(true);
      expect(NO_EDGE(el.style.borderLeft), `no side edge: ${where}`).toBe(true);
      expect(NO_EDGE(el.style.borderRight), `no side edge: ${where}`).toBe(true);
      for (const rule of [el.style.borderTop, el.style.borderBottom]) {
        if (!NO_EDGE(rule)) expect(rule, `a rule is the root's hairline: ${where}`).toBe('1px solid var(--oc-ink-hairline)');
      }
    }
  });

  test('every ink the card draws is one of the page\'s own, read from the root; no colour literal', () => {
    const { card } = mount();
    let inks = 0;
    for (const el of styled(card)) {
      const attr = el.getAttribute('style') || '';
      // anchored: the same element's style is read positively below (its ink a root variable), and the count of inks is held above 4
      expect(attr, `no colour literal: ${el.tagName}`).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
      if (el.style.color) { inks += 1; expect(el.style.color).toMatch(/^var\(--oc-[a-z-]+\)$/); }
    }
    expect(inks, 'anti-vacuity: the card sets its inks').toBeGreaterThan(4);
  });

  test('the dismiss prints its spoken name and no glyph; its name, tip and handler kept', () => {
    const onDismiss = vi.fn();
    const { v, card } = mount({ onDismiss });
    const dismiss = v.getByRole('button', { name: 'Dismiss' });
    expect(dismiss.textContent).toBe('Dismiss');
    expectAbsentWithAnchor(card.textContent || '', '✕', 'Dismiss', 'the dismiss prints its word, not the glyph');
    expect(dismiss.getAttribute('title')).toBe('Dismiss this delta summary. Run another regenerate to recompute.');
    fireEvent.click(dismiss);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  test('every word, section and count is kept, in order; the fold still folds', () => {
    const { v, card } = mount();
    const text = card.textContent || '';
    for (const words of ['What changed in the rerun', '1 direct · 1 ripple · 1 preserved · +1 · −1 · 1 broken', 'Hide',
      'Broken dependencies:', 'The lost ledger', 'Direct effects (1)', 'food_security', 'adequate → strained',
      'Ripple effects (1)', 'Preserved canon (1)', 'npc: Mara', 'kept across the rerun', 'New risks (1)', 'threat: Raiders',
      'introduced by the change', '· One line of the derivation.']) expect(text).toContain(words);
    expect(v.getByRole('alert').textContent).toBe('Broken dependencies: The lost ledger');
    const before = card.textContent || '';
    fireEvent.click(v.getByRole('button', { name: 'Hide' }));
    expectPresentThenAbsent(before, card.textContent || '', 'Direct effects', 'the fold hides the sections');
    expect(v.getByRole('button', { name: 'Show' }).getAttribute('aria-expanded')).toBe('false');
  });
});
