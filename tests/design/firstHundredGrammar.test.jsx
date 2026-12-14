/** @vitest-environment jsdom */
/**
 * firstHundredGrammar.test.jsx — THE FIRST HUNDRED IN THE SITE GRAMMAR (SITE-PAGE FOUNDERS, the seventeenth
 * chair; the site roadmap's 4.I3 "Take out 2": the First Hundred's text comes off its painting onto the paper).
 *
 * What a visitor is promised, held on the page as it renders, in BOTH of its states (the roll ships empty,
 * src/config/firstHundred.js; a named roll is a constructed state here):
 *   (a) the page's root is the grammar's: `.sg`, holding one reading sheet (`.sg-sheet.sg-sheet--reading`);
 *   (b) its head is the grammar's head: the kicker the page prints today, the title as the h1 (its deck went in PLAIN REST 1);
 *   (c) every word of the page's own stands in one of the grammar's devices (the head, prose, the ruled list
 *       and its group head, the notice, the action row), and no element of the page's own carries a style of
 *       its own (a size, a stripe, a corner, a shadow or a fill): the grammar's stylesheet sets them all. The
 *       shared Button (primitives/Button.jsx, `.sf-btn`) is used as it is and is not the page's own;
 *   (d) its anchors resolve as they do today: the link to the Founders' Hall (`/founders`, and a click goes
 *       through onNavigate('founders')), and the gold action to Create (onNavigate('generate'));
 *   (e) a named roll is the grammar's ruled list (`ul.sg-roll`, one row a name), under its group head, the
 *       count line; the empty roll is the notice, with its one way onward, the page's one gold action.
 * Red at the join 954738e697 (the page sat on Page/PageHeader with inline styles); green at the lane's tip.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

afterEach(() => { cleanup(); vi.resetModules(); vi.doUnmock('../../src/config/firstHundred.js'); });

const NAMED = [
  { name: 'Ada of the Marches', note: 'Mapped the first river delta.', since: '2026' },
  { name: 'Brannoc' },
];

async function renderPage(roll) {
  if (roll) {
    vi.doMock('../../src/config/firstHundred.js', async (importOriginal) => {
      const real = await importOriginal();
      return { ...real, FIRST_HUNDRED: Object.freeze(roll) };
    });
  }
  const { default: FirstHundredPage } = await import('../../src/components/founders/FirstHundredPage.jsx');
  const onNavigate = vi.fn();
  const view = render(<FirstHundredPage onNavigate={onNavigate} />);
  return { ...view, onNavigate };
}

/** The devices a word of the page's own may stand in. */
const DEVICES = ['.sg-head', '.sg-prose', '.sg-roll', '.sg-roll-group', '.sg-notice', '.sg-actions'];

/** Every text node of the page's own (outside the shared Button) that stands in none of the devices. */
function wordsOutsideDevices(root) {
  const out = [];
  const walker = root.ownerDocument.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent.trim();
    if (!text) continue;
    const el = n.parentElement;
    if (el.closest('.sf-btn')) continue;
    if (!DEVICES.some((d) => el.closest(d))) out.push(text);
  }
  return out;
}

/** Every element of the page's own (the shared Button's subtree set aside) that carries a style of its own. */
function styledElements(root) {
  return [root, ...root.querySelectorAll('*')]
    .filter((el) => !el.closest('.sf-btn') && el.getAttribute('style'))
    .map((el) => `${el.tagName.toLowerCase()}[style="${el.getAttribute('style')}"]`);
}

describe.each([
  ['the empty roll (as it ships)', null],
  ['a named roll (constructed)', NAMED],
])('the First Hundred in the grammar: %s', (_label, roll) => {
  test('(a) the root is the grammar\'s, with one reading sheet', async () => {
    const { container } = await renderPage(roll);
    const root = container.firstElementChild;
    expect(root.className).toBe('sg');
    const sheets = root.querySelectorAll('.sg-sheet');
    expect(sheets.length).toBe(1);
    expect(sheets[0].classList.contains('sg-sheet--reading')).toBe(true);
  });

  test('(b) the head is the grammar\'s: the kicker and the title', async () => {
    const { container } = await renderPage(roll);
    const head = container.querySelector('.sg .sg-head');
    expect(head).not.toBeNull();
    expect(head.querySelector('.sg-kicker')?.textContent).toBe('The First Hundred');
    expect(head.querySelector('h1')?.textContent).toBe('The First Hundred');
    // PLAIN REST 1 (unit 8): the deck ("The earliest people to make a home here, while the world was still being
    // built.") was ornament, and went.
    expect(head.querySelector('.sg-deck'), 'the head carries no deck').toBeNull();
  });

  test('(c) every word stands in a device, and nothing of the page\'s own carries a style', async () => {
    const { container } = await renderPage(roll);
    const root = container.querySelector('.sg');
    expect(root.textContent.length).toBeGreaterThan(200);
    expect(wordsOutsideDevices(root)).toEqual([]);
    expect(styledElements(root)).toEqual([]);
  });

  test('(d) the anchors resolve as today: the Hall\'s link', async () => {
    const { container, onNavigate } = await renderPage(roll);
    const link = [...container.querySelectorAll('.sg a')].find((a) => a.textContent === 'the Founders’ Hall');
    expect(link?.getAttribute('href')).toBe('/founders');
    fireEvent.click(link);
    expect(onNavigate).toHaveBeenCalledWith('founders');
  });
});

describe('the First Hundred\'s roll, in each state', () => {
  test('(e) the empty roll is the notice, its one way onward the gold action to Create', async () => {
    const { container, onNavigate } = await renderPage(null);
    const notice = container.querySelector('.sg .sg-notice');
    expect(notice?.textContent).toContain('This roll is still being written. The first 100 places are open.');
    const buttons = notice.querySelectorAll('.sg-actions button');
    expect(buttons.length).toBe(1);
    expect(buttons[0].textContent).toBe('Forge your first settlement');
    fireEvent.click(buttons[0]);
    expect(onNavigate).toHaveBeenCalledWith('generate');
    expect(container.querySelectorAll('.sg button').length).toBe(1);
    expect(container.querySelectorAll('.sg-roll').length).toBe(0);
  });

  test('(e) a named roll is the ruled list, one row a name, under its count line', async () => {
    const { container } = await renderPage(NAMED);
    const group = container.querySelector('.sg .sg-roll-group');
    expect(group?.textContent).toBe('2 of 100 named');
    const rows = container.querySelectorAll('.sg ul.sg-roll > li');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toBe('Ada of the MarchesMapped the first river delta.Since 2026');
    expect(rows[1].textContent).toBe('Brannoc');
    expect(container.querySelectorAll('.sg-notice').length).toBe(0);
    expect(container.querySelectorAll('.sg button').length).toBe(0);
  });
});
