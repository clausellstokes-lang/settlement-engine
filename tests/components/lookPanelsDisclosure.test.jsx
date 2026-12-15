/** @vitest-environment jsdom */
/**
 * LOOK PANELS 6, unit 1: THE SHARED DISCLOSURE IN THE NEW LOOK (the guard of the shared part's mount).
 *
 * The owner's order of 2026-12-14 and the look's laws: no filled box, no edge box, no header band. The shared disclosure's
 * own form (`primitives/Disclosure.jsx`, without `sheet`) is the kit's fold (`Fold` in `organic/Devices.jsx`): a section
 * opened under one hairline top rule, its head a line on the paper with the mark, the title, the count, the hint and the
 * actions as before, its body under the head with no inset at the sides. Every ink is the page's own, read from the root.
 * The words, the order of the head's parts, the roles, the names, the button's wiring and the `sheet` form are unchanged.
 */
import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Disclosure from '../../src/components/primitives/Disclosure.jsx';

afterEach(cleanup);

const NO_FILL = ['', 'none', 'transparent'];
const NO_EDGE = ['', 'none', '0', '0px'];

function mount(props = {}) {
  const v = render(
    <Disclosure title="Fine-tune" hint="Optional" count={3} actions={<b>a</b>} {...props}>body</Disclosure>,
  );
  const section = v.container.querySelector('section');
  const head = section.querySelector(':scope > button');
  return { ...v, section, head };
}

describe('the shared disclosure is the kit\'s fold', () => {
  // P6-1b (the chair's ruling of 17:34 UTC on the owner's word): the fold's mark is the pair the dossier's section heads
  // draw (`.lk-secfold__summary::after` in organicDevices.css), never sideways: down while folded, up while open, on the
  // part's own form and the `sheet` form; corrected by the chair at 18:41 UTC: up while folded, down while open.
  test('the mark is the section heads\' pair, never the sideways triangle', () => {
    const css = readFileSync(join(process.cwd(), 'src/styles/organicDevices.css'), 'utf8');
    const folded = css.match(/\.lk-secfold__summary::after \{ content: '(.)'/)[1];
    const opened = css.match(/\.lk-secfold\[open\] > \.lk-secfold__summary::after \{ content: '(.)'/)[1];
    for (const sheet of [false, true]) {
      const { head } = mount({ sheet });
      const mark = () => head.querySelector('[aria-hidden="true"]').textContent;
      expect(mark(), `folded, sheet ${sheet}`).toBe(folded);
      fireEvent.click(head);
      expect(mark(), `open, sheet ${sheet}`).toBe(opened);
      cleanup();
    }
  });

  test('the section: no fill, no edge box, one hairline top rule in the root\'s ink', () => {
    const { section } = mount();
    expect(NO_FILL, 'no fill').toContain(section.style.background);
    expect(NO_FILL, 'no fill').toContain(section.style.backgroundColor);
    for (const side of ['Left', 'Right', 'Bottom']) {
      expect(NO_EDGE, `no ${side.toLowerCase()} edge`).toContain(section.style[`border${side}Style`] || section.style[`border${side}`]);
    }
    expect(section.style.borderTop).toBe('1px solid var(--oc-ink-hairline)');
    expect(['', '0', '0px'], 'no corner').toContain(section.style.borderRadius);
  });

  test('the head: no band, shut or opened; no rule under it; no inset at the sides', () => {
    const { head } = mount({ compact: true });
    const check = (when) => {
      expect(NO_FILL, `no band, ${when}`).toContain(head.style.background);
      expect(NO_FILL, `no band, ${when}`).toContain(head.style.backgroundColor);
      expect(NO_EDGE, `no rule under the head, ${when}`).toContain(head.style.borderBottomStyle || head.style.borderBottom);
      expect(head.style.paddingLeft, `no side inset, ${when}`).toBe('0px');
      expect(head.style.paddingRight, `no side inset, ${when}`).toBe('0px');
    };
    check('shut');
    fireEvent.click(head);
    check('opened');
  });

  test('the inks are the root\'s: the mark, the title, the hint, the actions', () => {
    const { head } = mount();
    const [mark, title, , hint, actions] = head.children;
    expect(mark.textContent).toBe('▴');
    expect(mark.style.color).toBe('var(--oc-ink-secondary)');
    expect(title.textContent).toBe('Fine-tune');
    expect(title.style.color).toBe('var(--oc-ink-deepest)');
    expect(hint.textContent).toBe('Optional');
    expect(hint.style.color).toBe('var(--oc-ink-body)');
    expect(actions.style.color).toBe('var(--oc-ink-strong)');
  });

  test('the body: no inset at the sides; the words, roles and wiring kept', () => {
    const { head, section, container } = mount();
    expect(head.getAttribute('aria-expanded')).toBe('false');
    expect(container.textContent).toBe('▴Fine-tune3Optionala');
    fireEvent.click(head);
    expect(head.getAttribute('aria-expanded')).toBe('true');
    const body = section.querySelector(':scope > div');
    expect(body.id).toBe(head.getAttribute('aria-controls'));
    expect(body.textContent).toBe('body');
    expect(body.style.paddingLeft).toBe('0px');
    expect(body.style.paddingRight).toBe('0px');
    expect(container.textContent).toBe('▾Fine-tune3abody');
  });
});
