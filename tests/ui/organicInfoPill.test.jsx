/** @vitest-environment jsdom */
/**
 * organicInfoPill.test.jsx: THE KIT'S "?" WORKS AS THE LIVE "?" WORKS (E-38 point 3, E-39 point 4; LOOK LEDGER 3, unit
 * K1). The live part is `src/components/primitives/InfoPill.jsx` (read, never edited); the kit's is `InfoPill` in
 * `src/components/organic/Devices.jsx`, drawn by `src/styles/organicDevices.css`. One arm a behaviour:
 *   (1) the keyboard reaches it: a real button, in the tab order, named "What this shows";
 *   (2) focus opens nothing; (3) hover opens nothing; (4) a press toggles them (a phone has no hover);
 *   (5) Escape on the "?" folds them, the mark on the "?"; pressed in another field, nothing; (6) a press outside folds nothing;
 *   RE-AIMED BY POP-UPS 3 (N2; the owner's order of 13:01 UTC on 2026-12-20): the words unfold in the page's flow right after the
 *   "?", no layer (12); hover, focus and a press outside, which opened or closed the layer, open and fold nothing (2, 3, 6); Escape
 *   folds them from the "?" or inside them, not from another field (5). Was: (2) focus shows its words, and leaving lets them go;
 *   (3) hover shows them, and leaving lets them go; (5) Escape closes them, however they were opened; (6) a press outside closes
 *   them.
 *   (7) the words are its description, closed and open, under a stable name spelled from the words as the live part
 *       spells it, never a per-render counter;
 *   (8) nothing is stored;
 *   (9) at rest it is drawn as the shown pages draw it: the same circle and its "?" (the same span under the same rule),
 *       the words hidden, the button round it (the house's) drawing nothing of its own;
 *   (10) the opened words lie inside the window: where the words are placed is one pure function, held here at 1440 and
 *       at 390 for a "?" at either edge; that nothing of the page lies over them is a measure in a browser (STATE).
 * "Shown" here is the device's own state (`lk-pill--open` on the pill, `aria-expanded` on the button); the sheet shows the
 * words on that state alone, read in (9).
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { InfoPill, SectionHead, SectionFold, pillTipPlace } from '../../src/components/organic/Devices.jsx';

afterEach(() => cleanup());

const TEXT = 'What is made here and what it depends on.';
const NAME = 'info-pill-what-is-made-here-and-what-it-depends-on'; // the live part's spelling of the same words
const parts = (container) => {
  const pill = container.querySelector('.lk-pill');
  const button = pill?.querySelector('button');
  const tip = pill?.querySelector('.lk-pill__tip');
  return { pill, button, tip };
};
const shown = ({ pill, button }) => pill.classList.contains('lk-pill--open') && button.getAttribute('aria-expanded') === 'true';
const hidden = ({ pill, button }) => !pill.classList.contains('lk-pill--open') && button.getAttribute('aria-expanded') === 'false';

describe('the kit\'s "?" (unit K1)', () => {
  it('(1) the keyboard reaches it: a button in the tab order, named "What this shows"', () => {
    const { container } = render(<SectionHead pill={TEXT}>Economic flows</SectionHead>);
    const { button } = parts(container);
    expect(button, 'the "?" is drawn').toBeTruthy();
    expect(button.tagName).toBe('BUTTON');
    expect(button.getAttribute('type')).toBe('button');
    expect(button.tabIndex).toBe(0);
    expect(button.hasAttribute('disabled')).toBe(false);
    expect(button.getAttribute('aria-label')).toBe('What this shows');
    button.focus();
    expect(document.activeElement).toBe(button);
  });

  it('(2) focus opens nothing; pressed open, leaving does not fold them', () => {
    const { container } = render(<InfoPill text={TEXT} />);
    const p = parts(container);
    expect(hidden(p)).toBe(true);
    fireEvent.focus(p.button);
    expect(hidden(p)).toBe(true);
    fireEvent.click(p.button);
    expect(shown(p)).toBe(true);
    fireEvent.blur(p.button);
    expect(shown(p)).toBe(true);
  });

  it('(3) hover opens nothing', () => {
    const { container } = render(<InfoPill text={TEXT} />);
    const p = parts(container);
    fireEvent.mouseEnter(p.button);
    expect(hidden(p)).toBe(true);
    fireEvent.mouseLeave(p.button);
    expect(hidden(p)).toBe(true);
  });

  it('(4) a press toggles them: a press opens, the next closes, whatever showed them first', () => {
    const { container } = render(<InfoPill text={TEXT} />);
    const p = parts(container);
    fireEvent.click(p.button);
    expect(shown(p)).toBe(true);
    fireEvent.mouseLeave(p.button); // pressed open, they stay when the pointer leaves
    expect(shown(p)).toBe(true);
    fireEvent.click(p.button);
    expect(hidden(p)).toBe(true);
    // a phone's tap: the pointer enters, the button takes the focus, then the press; the next tap closes
    fireEvent.mouseEnter(p.button); fireEvent.focus(p.button); fireEvent.click(p.button);
    expect(shown(p)).toBe(true);
    fireEvent.click(p.button);
    expect(hidden(p)).toBe(true);
  });

  it('(5) Escape on the "?" or inside the words folds them, the mark on the "?"; in another field, nothing', () => {
    const { container } = render(<><InfoPill text={TEXT} /><input aria-label="Another field" /></>);
    const p = parts(container);
    fireEvent.click(p.button);
    expect(shown(p)).toBe(true);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(hidden(p)).toBe(true);
    fireEvent.click(p.button);
    p.button.focus();
    fireEvent.keyDown(p.button, { key: 'Escape' });
    expect(hidden(p)).toBe(true);
    expect(document.activeElement).toBe(p.button);
    fireEvent.click(p.button);
    fireEvent.keyDown(p.tip, { key: 'Escape' });
    expect(hidden(p)).toBe(true);
    fireEvent.click(p.button);
    const other = container.querySelector('input');
    other.focus();
    fireEvent.keyDown(other, { key: 'Escape' });
    expect(shown(p), 'not a layer: Escape in another field leaves them').toBe(true);
    expect(document.activeElement).toBe(other);
  });

  it('(6) a press outside folds nothing (in the flow it would move the page under the pointer); a press on the words does not', () => {
    const { container } = render(<><InfoPill text={TEXT} /><p className="outside">elsewhere</p></>);
    const p = parts(container);
    fireEvent.click(p.button);
    fireEvent.pointerDown(p.tip);
    expect(shown(p)).toBe(true);
    fireEvent.pointerDown(container.querySelector('.outside'));
    expect(shown(p)).toBe(true);
  });

  it('(12) unfolded, the words stand in the page\'s flow right after the "?": no layer, no box', () => {
    const { container } = render(<InfoPill text={TEXT} />);
    const p = parts(container);
    fireEvent.click(p.button);
    expect(p.button.nextElementSibling).toBe(p.tip);
    expect(p.tip.hasAttribute('popover'), 'not set in the top layer').toBe(false);
    const css = readFileSync(resolve(process.cwd(), 'src/styles/organicDevices.css'), 'utf-8');
    const at = css.indexOf('.lk-pill--open .lk-pill__tip {');
    const open = at < 0 ? '' : css.slice(at, css.indexOf('}', at));
    expect(open, 'in the flow').toContain('position: static');
    for (const d of ['background: none', 'border: 0']) expect(open, `no box: ${d}`).toContain(d);
    expect(open).not.toMatch(/z-index|position: (?:absolute|fixed)/);
    expect(css).not.toMatch(/\.lk-pill--open \.lk-pill__tip:popover-open/);
  });

  it('(7) the words are its description, closed and open, under a stable name spelled from the words', () => {
    const one = render(<SectionFold head="Economic flows" pill={TEXT}>x</SectionFold>);
    const p = parts(one.container);
    expect(p.tip.getAttribute('role')).toBe('tooltip');
    expect(p.tip.textContent).toBe(TEXT);
    expect(p.tip.id).toBe(NAME);
    expect(p.button.getAttribute('aria-describedby')).toBe(NAME);
    fireEvent.click(p.button);
    expect(shown(p)).toBe(true);
    expect(p.button.getAttribute('aria-describedby')).toBe(NAME);
    expect(one.container.querySelector(`#${NAME}`)?.textContent).toBe(TEXT);
    one.rerender(<SectionFold head="Economic flows" pill={TEXT}>y</SectionFold>);
    expect(parts(one.container).tip.id, 'the same name on a second render').toBe(NAME);
    cleanup();
    const two = render(<><p>before</p><InfoPill text={TEXT} /></>);
    expect(parts(two.container).tip.id, 'the same name in another tree').toBe(NAME);
    expect(renderToStaticMarkup(<InfoPill text={TEXT} />), 'the same name when typeset').toContain(`id="${NAME}"`);
  });

  it('(8) nothing is stored', () => {
    const set = vi.spyOn(Storage.prototype, 'setItem');
    const cookie = document.cookie;
    const { container } = render(<InfoPill text={TEXT} />);
    const p = parts(container);
    fireEvent.mouseEnter(p.button); fireEvent.click(p.button); fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.focus(p.button); fireEvent.click(p.button); fireEvent.pointerDown(document.body);
    expect(set).not.toHaveBeenCalled();
    expect(document.cookie).toBe(cookie);
    set.mockRestore();
  });

  it('(9) at rest it is drawn as the shown pages draw it: the circle and its "?", the words hidden', () => {
    const out = renderToStaticMarkup(<SectionHead pill={TEXT}>Economic flows</SectionHead>);
    expect(out).toMatch(/<span class="lk-pill"><button [^>]*class="[^"]*lk-pill__press"[^>]*><span class="lk-pill__q">\?<\/span><\/button>/);
    expect(out, 'the button carries no inline mark of its own').not.toMatch(/<button[^>]*style=/); // anchored: the line above proves out holds the pill's button
    expect(out).toContain(`role="tooltip">${TEXT}</span>`);
    expect(out).not.toContain('lk-pill--open'); // anchored: the lines above prove out holds the pill at rest, its button and its words
    const css = readFileSync(resolve(process.cwd(), 'src/styles/organicDevices.css'), 'utf-8');
    const rule = (sel) => {
      const at = css.indexOf(`${sel} {`);
      return at < 0 ? '' : css.slice(at + sel.length + 2, css.indexOf('}', at));
    };
    const q = rule('.lk-pill__q');
    for (const d of ['width: 1.25rem', 'height: 1.25rem', 'font-family: var(--_sans)', 'font-size: var(--lk-t5)',
      'font-weight: 800', 'color: var(--_ink-secondary)', 'border: 1px solid var(--_ink-secondary)', 'border-radius: 50%',
      'cursor: help']) expect(q, `the circle keeps ${d}`).toContain(d);
    const press = rule('.lk-pill__press');
    for (const d of ['margin: 0', 'padding: 0', 'border: 0', 'background: none', 'font: inherit']) expect(press, `the button draws nothing of its own: ${d}`).toContain(d);
    expect(rule('.lk-pill__tip')).toContain('display: none');
    expect(css, 'the words are shown on the device\'s own state').toMatch(/\.lk-pill--open \.lk-pill__tip[^{]*\{[^}]*display: block/);
  });

  it('(10) the opened words lie inside the window, at 1440 and at 390, for a "?" at either edge', () => {
    const tip = { width: 288, height: 120 };
    for (const view of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      for (const x of [16, view.width / 2, view.width - 36]) {
        for (const y of [80, view.height - 40]) {
          const pill = { left: x, right: x + 20, top: y, bottom: y + 20 };
          const at = pillTipPlace(pill, tip, view);
          const where = `${view.width}: a "?" at ${x},${y}`;
          expect(at.left, where).toBeGreaterThanOrEqual(8);
          expect(at.left + at.width, where).toBeLessThanOrEqual(view.width - 8);
          expect(at.top, where).toBeGreaterThanOrEqual(8);
          expect(at.top + tip.height, where).toBeLessThanOrEqual(view.height - 8);
          expect(at.top >= pill.bottom || at.top + tip.height <= pill.top, `${where}: the words do not lie over their "?"`).toBe(true);
        }
      }
    }
    expect(pillTipPlace({ left: 16, right: 36, top: 80, bottom: 100 }, tip, { width: 390, height: 844 }).width).toBe(288);
    expect(pillTipPlace({ left: 16, right: 36, top: 80, bottom: 100 }, tip, { width: 300, height: 844 }).width, 'narrower than its words: the words take the window less its edges').toBe(284);
  });

  it('(11) the circle stands in the middle of its target, as the live "?" does (unit K3, E-58 point 2 (a))', () => {
    // In the app the house's floor (a11y.css: a button at least 24 by 24 px) makes the button larger than its 20 px circle;
    // the live "?" centres its circle in that floor, so the kit's button centres its circle on both axes. Where there is no
    // floor (the sample pages) the button is the circle's own size and centring moves nothing.
    const css = readFileSync(resolve(process.cwd(), 'src/styles/organicDevices.css'), 'utf-8');
    const at = css.indexOf('.lk-pill__press {');
    const press = at < 0 ? '' : css.slice(at, css.indexOf('}', at));
    expect(press, 'the button lays out its circle as a flex box').toContain('display: inline-flex');
    expect(press, 'centred across').toContain('justify-content: center');
    expect(press, 'centred down').toContain('align-items: center');
    expect(press, 'the button stays the circle\'s own size where there is no floor').not.toMatch(/(?:^|[\s;{])(?:min-|max-)?(?:width|height):/); // anchored: the three lines above prove press is the button's own rule
    expect(press, 'and draws no padding of its own').toContain('padding: 0');
    const floor = readFileSync(resolve(process.cwd(), 'src/styles/a11y.css'), 'utf-8');
    expect(floor, 'the floor this arm answers to').toMatch(/button,[\s\S]*?\{\s*min-height: 24px;\s*min-width: 24px;/);
  });
});
