/** @vitest-environment jsdom */
/**
 * tests/components/jumpTo.test.jsx: THE ROW OF WAYS TO A PAGE'S SECTIONS (components/nav/JumpTo.jsx; the owner, 2026-12-25: "at the top of
 * every page there should be a thematically appropriate jump to menu for each section ... they should be buttons and appropriately spaced out").
 *
 * 1. The part alone: nothing is drawn under two sections; one true link for each section, in the order given, its count beside its name; on a
 *    phone more than six stand folded under the words "Jump to", and the fold opens.
 * 2. The pages of running text (Terms, which /refunds opens too, Privacy, About, the Guide, the Roadmap): the row stands once, under the
 *    title and its one opening line; it names every section the page draws, in the page's order; each link leads to an id that stands on the
 *    page; no button is without a name, no two say the same, and each has one to three words.
 * The Compendium's pages, the landing and Back are held in a browser: e2e/jump-to.spec.js.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

const width = vi.hoisted(() => ({ phone: false, asked: new Set() }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({
  default: (breakpoint) => { width.asked.add(breakpoint); return width.phone; },
  getIsMobile: () => width.phone,
}));
const storeState = { auth: { tier: 'anon' }, lastRefusal: null, clearRefusal: () => {} };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

import JumpTo, { OPEN_ON_A_PHONE } from '../../src/components/nav/JumpTo.jsx';
import TermsPage from '../../src/components/legal/TermsPage.jsx';
import PrivacyPage from '../../src/components/legal/PrivacyPage.jsx';
import AboutWhatThisIs from '../../src/components/about/AboutWhatThisIs.jsx';
import HowToUse from '../../src/components/HowToUse.jsx';
import RoadmapPage from '../../src/components/howto/RoadmapPage.jsx';

afterEach(() => { cleanup(); width.phone = false; width.asked.clear(); });

const some = (n) => Array.from({ length: n }, (_, i) => ({ id: `part-${i + 1}`, word: `Part ${i + 1}` }));
const said = (root) => [...root.querySelectorAll('a')].map((a) => [a.getAttribute('href'), a.textContent]);

describe('the row alone', () => {
  test('under two sections it draws nothing', () => {
    for (const n of [0, 1]) {
      const { container } = render(<JumpTo items={some(n)} />);
      expect(container.childElementCount, `${n} sections`).toBe(0);
      cleanup();
    }
    expect(said(render(<JumpTo items={some(2)} />).container), 'the control: two sections draw two').toHaveLength(2);
  });

  test('one true link for each section, in the order given, under one name', () => {
    const { container, getByRole } = render(<JumpTo items={some(9)} />);
    expect(said(container)).toEqual(some(9).map(({ id, word }) => [`#${id}`, word]));
    expect(getByRole('navigation', { name: 'Jump to' }).contains(container.querySelector('a'))).toBe(true);
    expect(container.querySelector('details'), 'a wide window folds nothing').toBeNull();
  });

  test('a section\'s count stands beside its name, none is said where none is given, and nought is a count', () => {
    const { container } = render(<JumpTo items={[{ id: 'a', word: 'Food', count: 12 }, { id: 'b', word: 'Trade' }, { id: 'c', word: 'War', count: null }, { id: 'd', word: 'Law', count: 0 }]} />);
    expect(said(container).map(([, word]) => word)).toEqual(['Food (12)', 'Trade', 'War', 'Law (0)']);
  });

  test('on a phone six stand open, and seven stand folded under "Jump to" until it is pressed', () => {
    width.phone = true;
    const open = render(<JumpTo items={some(OPEN_ON_A_PHONE)} />);
    expect([OPEN_ON_A_PHONE, open.container.querySelector('details')]).toEqual([6, null]);
    expect([...width.asked], 'a phone is a window of 600 px or less, as in the stylesheet').toEqual([601]);
    cleanup();
    const { container } = render(<JumpTo items={some(OPEN_ON_A_PHONE + 1)} />);
    const fold = container.querySelector('nav > details');
    const press = fold.querySelector('summary');
    expect([fold.open, press.textContent]).toEqual([false, 'Jump to']);
    fireEvent.click(press);
    expect(fold.open).toBe(true);
    expect(said(fold)).toHaveLength(OPEN_ON_A_PHONE + 1);
  });
});

describe('the pages of running text', () => {
  const PAGES = [['Terms and Refunds', TermsPage, 12], ['Privacy', PrivacyPage, 15], ['About', AboutWhatThisIs, 8], ['the Guide', HowToUse, 9], ['the Roadmap', RoadmapPage, 4]];
  for (const [name, Page, least] of PAGES) {
    test(`${name}: the row stands once, under the title and its opening line, and names every section in its order`, () => {
      const { container } = render(<Page />);
      const rows = [...container.querySelectorAll('nav[aria-label="Jump to"]')];
      expect(rows).toHaveLength(1);
      expect(rows[0].previousElementSibling?.className, 'its place').toBe('sg-head');
      const links = [...rows[0].querySelectorAll('a')];
      expect(links.length).toBeGreaterThanOrEqual(least);

      const sections = [...container.querySelectorAll('.sg-sheet > section')];
      const idOf = (s) => s.id || s.querySelector('h2')?.id;
      expect(links.map((a) => a.getAttribute('href'))).toEqual(sections.map((s) => `#${idOf(s)}`));
      for (const s of sections) expect(container.querySelectorAll(`[id="${idOf(s)}"]`), `one #${idOf(s)}`).toHaveLength(1);

      const words = links.map((a) => a.textContent);
      expect(words.filter((w) => !w.trim() || w.split(/\s+/).length > 3), 'a button without a name, or with more than three words').toEqual([]);
      expect(new Set(words).size, 'no two buttons say the same').toBe(words.length);
    });
  }
});
