/**
 * @vitest-environment jsdom
 *
 * tests/components/backToTop.test.jsx: THE CORNER'S ONE BUTTON (components/nav/BackToTop.jsx; the owner, 2026-12-25).
 * Its rule of nearness at its edges, its place on a phone and on a wider window, and that the mouse, and no finger, sets the mark the sheet reads. What a reader sees (the
 * fade, the keyboard, a touch screen, the dossier) is read in a browser: e2e/corner-buttons-box.spec.js.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import BackToTop, { NEAR, isNear } from '../../src/components/nav/BackToTop.jsx';

const BOX = { left: 1000, right: 1044, top: 700, bottom: 744, width: 44, height: 44 };
const at = (clientX, clientY) => isNear({ clientX, clientY }, BOX);

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('isNear', () => {
  test('inside the box, and on its edges, is near', () => {
    for (const [x, y] of [[1022, 722], [1000, 700], [1044, 744]]) expect(at(x, y)).toBe(true);
  });
  test('straight out from each side: near at exactly NEAR, not one px further', () => {
    const { left, right, top, bottom } = BOX;
    for (const [side, point] of Object.entries({
      left: (d) => [left - d, 722], right: (d) => [right + d, 722], above: (d) => [1022, top - d], below: (d) => [1022, bottom + d],
    })) {
      expect(at(...point(NEAR)), `${side}, at NEAR`).toBe(true);
      expect(at(...point(NEAR + 1)), `${side}, past NEAR`).toBe(false);
    }
  });
  test('off a corner the distance is the straight line, not the larger of the two', () => {
    // 96, 128 and 160 are a right triangle: exactly NEAR from the corner
    expect(NEAR).toBe(160);
    expect(at(1000 - 96, 700 - 128)).toBe(true);
    expect(at(1000 - 97, 700 - 128)).toBe(false);
    expect(at(1000 - NEAR, 700 - NEAR), 'near on each axis, far in truth').toBe(false);
  });
});

describe('its place, by the window\'s width', () => {
  /** The button's own place as it is drawn in a window of this width: the widths are read when the module is first asked, so it is loaded anew. */
  async function placeAt(width) {
    vi.resetModules();
    vi.stubGlobal('matchMedia', (q) => ({ matches: width <= Number(/max-width: (\d+)px/.exec(q)?.[1] ?? -1), media: q, addEventListener() {}, removeEventListener() {} }));
    const { default: Fresh } = await import('../../src/components/nav/BackToTop.jsx');
    const { SP, aboveBottomNav, aboveFooter } = await import('../../src/components/theme.js');
    const { style } = render(<Fresh shown />).container.querySelector('.sf-back-to-top');
    const drawn = [style.position, style.bottom, style.right];
    // the same words read as the browser's own style reads them
    const asRead = (bottom) => { const el = document.createElement('div'); el.style.bottom = bottom; return el.style.bottom; };
    const over = (px) => asRead(aboveFooter(aboveBottomNav(px)));
    cleanup();
    return { drawn, phones: ['fixed', over(SP.lg), `${SP.lg}px`], wider: ['fixed', over(SP.lg + 56), `${SP.lg}px`] };
  }
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
  test('on a phone it stands in the corner close over the bottom bar; from 640 px on it stands 56 px higher', async () => {
    for (const [width, which] of [[390, 'phones'], [639, 'phones'], [640, 'wider'], [1440, 'wider']]) {
      const at = await placeAt(width);
      expect(at.phones[1], 'control: the two rooms are two').not.toBe(at.wider[1]);
      expect(at.drawn[1], 'over the bottom bar').toContain('var(--sf-bottom-nav-h, 0px)');
      expect(at.drawn, `${width}`).toEqual(at[which]);
    }
  });
  test('no seat of the bottom bar carries its name: the shell that draws the bar names it nowhere', () => {
    // the bar as drawn, its five seats by their words: tests/components/arrowHeader.test.jsx, (g)
    const code = readFileSync(join(process.cwd(), 'src/App.jsx'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(code.match(/<PhoneBarSeat\b/g), 'control: the shell draws the seats, in one place').toHaveLength(1);
    expect(code).not.toMatch(/Back to top/i); // anchored: the same code is found to draw the bar on the line above
  });
});

describe('the button', () => {
  // jsdom has no PointerEvent of its own: a mouse event that names its pointer is what the listener reads
  const move = (x, y, pointerType) => {
    const e = new MouseEvent('pointermove', { clientX: x, clientY: y, bubbles: true });
    Object.defineProperty(e, 'pointerType', { value: pointerType });
    fireEvent(window, e);
  };
  const stand = () => {
    const view = render(<BackToTop shown />);
    const seat = view.container.querySelector('.sf-back-to-top');
    seat.getBoundingClientRect = () => /** @type {DOMRect} */ (BOX);
    return seat;
  };
  test('it is not drawn until the page has been scrolled', () => {
    const { container } = render(<BackToTop shown={false} />);
    expect(container.innerHTML).toBe('');
    cleanup();
    render(<BackToTop shown />);
    expect(screen.getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual(['Back to top']);
  });
  test('the mouse coming near marks it, going away unmarks it, and a finger does neither', () => {
    const seat = stand();
    expect(seat.hasAttribute('data-near'), 'at rest').toBe(false);
    move(1022, 722, 'touch');
    expect(seat.hasAttribute('data-near'), 'a finger on it').toBe(false);
    move(BOX.left - NEAR, 722, 'mouse');
    expect(seat.hasAttribute('data-near'), 'the mouse near').toBe(true);
    move(BOX.left - NEAR - 1, 722, 'mouse');
    expect(seat.hasAttribute('data-near'), 'the mouse gone').toBe(false);
  });
  test('the mouse leaving the window hides it, and so does the window losing the focus', () => {
    const seat = stand();
    for (const [what, leave] of [['the mouse', () => fireEvent.pointerLeave(document.documentElement)], ['the focus', () => fireEvent.blur(window)]]) {
      move(1022, 722, 'mouse');
      expect(seat.hasAttribute('data-near'), `${what}: near`).toBe(true);
      leave();
      expect(seat.hasAttribute('data-near'), `${what}: gone`).toBe(false);
    }
  });
  test('drawn again after a press, it begins hidden: no nearness is left over', () => {
    const view = render(<BackToTop shown />);
    const seat = () => view.container.querySelector('.sf-back-to-top');
    seat().getBoundingClientRect = () => /** @type {DOMRect} */ (BOX);
    move(1022, 722, 'mouse');
    expect(seat().hasAttribute('data-near')).toBe(true);
    view.rerender(<BackToTop shown={false} />);
    expect(seat()).toBeNull();
    move(200, 200, 'mouse');
    view.rerender(<BackToTop shown />);
    expect(seat().hasAttribute('data-near')).toBe(false);
  });
  test('a press goes to the top, at once where less motion is asked for', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const asks = window.matchMedia;
    try {
      for (const [less, behavior] of [[false, 'smooth'], [true, 'auto']]) {
        window.matchMedia = /** @type {any} */ ((q) => ({ matches: less && q === '(prefers-reduced-motion: reduce)', media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
        stand();
        fireEvent.click(screen.getByRole('button', { name: 'Back to top' }));
        expect(scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior });
        cleanup();
      }
    } finally { window.matchMedia = asks; }
  });
});
