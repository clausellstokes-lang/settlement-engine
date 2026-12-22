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
 *   RE-AIMED BY POP-UPS 4 (2026-12-21; the owner's order "Remove the ? And their associated text"): the kit's `InfoPill` is gone
 *   and a section's head reads no `pill`. Arms (1) to (9) and (12) now hold the ABSENCE at the place each exercised: the kit
 *   exports no "?", and a `SectionHead` or `SectionFold` handed a `pill` draws no mark, no words, no tooltip, whatever is
 *   pressed. The sheet's rules, read in (9), (11) and (12), and the pure placing function (10) are held as they were.
 * "Shown" here is the device's own state (`lk-pill--open` on the pill, `aria-expanded` on the button); the sheet shows the
 * words on that state alone, read in (9).
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as Devices from '../../src/components/organic/Devices.jsx';

const { SectionHead, SectionFold, pillTipPlace } = Devices;

afterEach(() => cleanup());

const TEXT = 'What is made here and what it depends on.';
const NAME = 'info-pill-what-is-made-here-and-what-it-depends-on'; // the live part's spelling of the same words
const parts = (container) => {
  const pill = container.querySelector('.lk-pill');
  const button = pill?.querySelector('button');
  const tip = pill?.querySelector('.lk-pill__tip');
  return { pill, button, tip };
};
/** The head's line of a section handed a `pill` by an older caller: the place every arm below exercises. */
const headLine = (container) => container.querySelector('.lk-sechead');
/**
 * RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): the kit exports no "?" and a
 * section handed a `pill` draws no mark, no words and no tooltip. Anchored on the head's own line and its words, so it cannot
 * pass on an empty render.
 */
const noMark = (container, headWords = 'Economic flows') => {
  expect(Devices.InfoPill, 'the kit exports no "?"').toBeUndefined();
  const line = headLine(container);
  expect(line, 'the head\'s line is drawn').toBeTruthy();
  expect(line.querySelector('.lk-sechead__text').textContent).toBe(headWords);
  const p = parts(container);
  expect(p.pill, 'no mark').toBeNull();
  expect(p.button, 'no button of a mark').toBeUndefined();
  expect(p.tip, 'no words of a mark').toBeUndefined();
  expect(container.querySelector('.lk-pill__q, .lk-pill__press, .lk-pill__tip'), 'no part of a mark').toBeNull();
  expect(container.querySelector('[aria-label="What this shows"]'), 'no button named "What this shows"').toBeNull();
  expect(container.querySelector('[role="tooltip"]'), 'no tooltip').toBeNull();
  expect(container.querySelector(`#${NAME}`), 'no words under the mark\'s name').toBeNull();
  expect(container.querySelector('[aria-describedby], [aria-expanded], [title]'), 'no description, no open state, no hover note').toBeNull();
  expect((container.textContent || '').includes(TEXT), 'the words are not in the text').toBe(false);
  expect(line.children.length, 'nothing stands in the mark\'s place: the head\'s line holds its heading alone').toBe(1);
};

describe('the kit\'s "?" (unit K1)', () => {
  // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): OLD a button in the tab order named "What this shows"; NEW no mark, no button, no focus stop in the head's line.
  it('(1) the keyboard reaches it: a button in the tab order, named "What this shows"', () => {
    const { container } = render(<SectionHead pill={TEXT}>Economic flows</SectionHead>);
    noMark(container);
    expect(headLine(container).querySelector('button, [tabindex]'), 'the keyboard finds no stop in the head\'s line').toBeNull();
    expect(container.contains(document.activeElement), 'nothing in the head holds the focus').toBe(false);
  });

  // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): OLD focus left the "?" shut and a press opened it; NEW focus, a press and leaving draw no mark and no words.
  it('(2) focus opens nothing; pressed open, leaving does not fold them', () => {
    const { container } = render(<SectionHead pill={TEXT}>Economic flows</SectionHead>);
    const line = headLine(container);
    noMark(container);
    fireEvent.focus(line);
    noMark(container);
    fireEvent.click(line);
    noMark(container);
    fireEvent.blur(line);
    noMark(container);
  });

  // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): OLD hover left the "?" shut; NEW hover draws no mark and no words.
  it('(3) hover opens nothing', () => {
    const { container } = render(<SectionHead pill={TEXT}>Economic flows</SectionHead>);
    const line = headLine(container);
    fireEvent.mouseEnter(line);
    noMark(container);
    fireEvent.mouseLeave(line);
    noMark(container);
  });

  // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): OLD a press opened the words and the next closed them; NEW no press, however made, draws a mark or its words.
  it('(4) a press toggles them: a press opens, the next closes, whatever showed them first', () => {
    const { container } = render(<SectionHead pill={TEXT}>Economic flows</SectionHead>);
    const line = headLine(container);
    fireEvent.click(line);
    noMark(container);
    fireEvent.mouseLeave(line);
    noMark(container);
    fireEvent.click(line);
    noMark(container);
    // a phone's tap: the pointer enters, the focus, then the press; and the next tap
    fireEvent.mouseEnter(line); fireEvent.focus(line); fireEvent.click(line);
    noMark(container);
    fireEvent.click(line);
    noMark(container);
  });

  // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): OLD Escape folded the opened words; NEW there are no words to fold, Escape draws none, and another field keeps the focus.
  it('(5) Escape on the "?" or inside the words folds them, the mark on the "?"; in another field, nothing', () => {
    const { container } = render(<><SectionHead pill={TEXT}>Economic flows</SectionHead><input aria-label="Another field" /></>);
    const line = headLine(container);
    fireEvent.click(line);
    noMark(container);
    fireEvent.keyDown(document, { key: 'Escape' });
    noMark(container);
    fireEvent.keyDown(line, { key: 'Escape' });
    noMark(container);
    const other = container.querySelector('input');
    other.focus();
    fireEvent.keyDown(other, { key: 'Escape' });
    noMark(container);
    expect(document.activeElement).toBe(other);
  });

  // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): OLD a press outside left the opened words standing; NEW a press on the head or outside draws no mark and no words.
  it('(6) a press outside folds nothing (in the flow it would move the page under the pointer); a press on the words does not', () => {
    const { container } = render(<><SectionHead pill={TEXT}>Economic flows</SectionHead><p className="outside">elsewhere</p></>);
    const line = headLine(container);
    fireEvent.click(line);
    fireEvent.pointerDown(line);
    noMark(container);
    fireEvent.pointerDown(container.querySelector('.outside'));
    noMark(container);
    expect(container.querySelector('.outside').textContent).toBe('elsewhere');
  });

  // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): OLD the opened words stood in the flow right after the "?"; NEW nothing follows the heading in its line; the sheet's lines are kept as they were.
  it('(12) unfolded, the words stand in the page\'s flow right after the "?": no layer, no box', () => {
    const { container } = render(<SectionHead pill={TEXT}>Economic flows</SectionHead>);
    fireEvent.click(headLine(container));
    noMark(container);
    expect(headLine(container).querySelector('.lk-sechead__text').nextElementSibling, 'nothing after the heading').toBeNull();
    expect(container.querySelector('[popover]'), 'nothing set in the top layer').toBeNull();
    const css = readFileSync(resolve(process.cwd(), 'src/styles/organicDevices.css'), 'utf-8');
    const at = css.indexOf('.lk-pill--open .lk-pill__tip {');
    const open = at < 0 ? '' : css.slice(at, css.indexOf('}', at));
    expect(open, 'in the flow').toContain('position: static');
    for (const d of ['background: none', 'border: 0']) expect(open, `no box: ${d}`).toContain(d);
    expect(open).not.toMatch(/z-index|position: (?:absolute|fixed)/); // anchored: the same rule is found to set position: static above
    expect(css).not.toMatch(/\.lk-pill--open \.lk-pill__tip:popover-open/); // anchored: the same sheet is found to hold the open pill's rule above
  });

  // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): OLD the words were the "?"'s description under a stable name; NEW no tooltip, no description and no such name, on any render or typeset.
  it('(7) the words are its description, closed and open, under a stable name spelled from the words', () => {
    const one = render(<SectionFold head="Economic flows" pill={TEXT}>x</SectionFold>);
    noMark(one.container);
    fireEvent.click(headLine(one.container));
    noMark(one.container);
    one.rerender(<SectionFold head="Economic flows" pill={TEXT}>y</SectionFold>);
    noMark(one.container);
    expect(one.container.querySelector('.lk-secfold__body').textContent, 'the second render is drawn').toBe('y');
    cleanup();
    const two = render(<><p>before</p><SectionHead pill={TEXT}>Economic flows</SectionHead></>);
    noMark(two.container);
    const typeset = renderToStaticMarkup(<SectionFold head="Economic flows" pill={TEXT}>x</SectionFold>);
    expect(typeset, 'typeset, the section is its heading over its body and no more').toBe('<div class="lk-secfold"><div class="lk-sechead lk-secfold__summary">'
      + '<h2 class="lk-sechead__text">Economic flows</h2></div><div class="lk-secfold__body">x</div></div>');
  });

  // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): OLD the "?" stored nothing when worked; NEW the head with a `pill` handed draws no mark and stores nothing when worked.
  it('(8) nothing is stored', () => {
    const set = vi.spyOn(Storage.prototype, 'setItem');
    const cookie = document.cookie;
    const { container } = render(<SectionHead pill={TEXT}>Economic flows</SectionHead>);
    const line = headLine(container);
    fireEvent.mouseEnter(line); fireEvent.click(line); fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.focus(line); fireEvent.click(line); fireEvent.pointerDown(document.body);
    noMark(container);
    expect(set).not.toHaveBeenCalled();
    expect(document.cookie).toBe(cookie);
    set.mockRestore();
  });

  // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): OLD at rest the circle, its "?" and the hidden words were typeset; NEW the head is typeset as its heading alone; the sheet's lines are kept as they were.
  it('(9) at rest it is drawn as the shown pages draw it: the circle and its "?", the words hidden', () => {
    const out = renderToStaticMarkup(<SectionHead pill={TEXT}>Economic flows</SectionHead>);
    expect(out, 'the head\'s line holds its heading alone: no circle, no "?", no button, no words').toBe('<div class="lk-sechead"><h2 class="lk-sechead__text">Economic flows</h2></div>');
    expect(out, 'the button carries no inline mark of its own').not.toMatch(/<button[^>]*style=/); // anchored: the line above pins the whole of out
    expect(out.includes('role="tooltip"') || out.includes(TEXT), 'no tooltip and no words').toBe(false);
    expect(out).not.toContain('lk-pill'); // anchored: the whole of out is pinned three lines above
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
