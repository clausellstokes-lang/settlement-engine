/** @vitest-environment jsdom */
/**
 * firstHundredGrammar.test.jsx — THE FIRST HUNDRED IN THE SITE GRAMMAR (SITE-PAGE FOUNDERS, the seventeenth
 * chair; the site roadmap's 4.I3 "Take out 2": the First Hundred's text comes off its painting onto the paper).
 *
 * What a visitor is promised, held on the page as it renders, in BOTH of its states (the roll is the server's,
 * migration 230, read through src/lib/firstHundredRoll.js; each state is a constructed read here):
 *   (a) the page's root is the grammar's: `.sg`, holding one sheet (`.sg-sheet`);
 *   (b) its head is the grammar's head: the title as the h1 (its kicker went in the strict pass, unit H) (its deck went in PLAIN REST 1);
 *   (c) every word of the page's own stands in one of the grammar's devices (the head, prose, the ruled list
 *       and its group head, the notice, the action row), and no element of the page's own carries a style of
 *       its own (a size, a stripe, a corner, a shadow or a fill): the grammar's stylesheet sets them all. The
 *       shared Button (primitives/Button.jsx, `.sf-btn`) and the shared avatar (primitives/PublicAvatar.jsx) are
 *       used as they are and are not the page's own;
 *   (d) its anchors resolve as they do today: the link to the Founders' Hall (`/founders`, and a click goes
 *       through onNavigate('founders')), and the gold action to Create (onNavigate('generate'));
 *   (e) a named roll is the grammar's ruled list (`ul.sg-roll`, one row a name), under its group head, the
 *       count line; the empty roll is the notice, with its one way onward, the page's one gold action.
 * Red at the join 954738e697 (the page sat on Page/PageHeader with inline styles); green at the lane's tip.
 *
 * RE-AIMED (HUNDRED 1, the owner's order of 2026-12-21: "For the first 100 it requires them to sign in." and "And it shows
 * the avatars and names."): the hand list left src/config/firstHundred.js, so each state is the server's read, mocked at
 * the supabase client, as a signed-in visitor (the empty roll's action stays Create for one); the page waits for the read.
 * OLD: the config's FIRST_HUNDRED mocked with a note and a year per row. NEW: the read's shown rows (a public name and a
 * picture, none here, so the letter circle), each row's text the name and its letter; the avatar primitive set aside in
 * (c) as the Button is, being shared and not the page's own.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

let served = { taken: 0, holder: false, shown: [] };
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { rpc: async () => ({ data: served, error: null }), storage: { from: () => ({ getPublicUrl: () => ({ data: { publicUrl: '' } }) }) } },
}));
vi.mock('../../src/store/index.js', () => ({ useStore: (sel) => sel({ auth: { tier: 'free' }, setAuthModalOpen: () => {} }) }));

afterEach(() => { cleanup(); });

const NAMED = [
  { name: 'Ada of the Marches', avatar: null, mine: false },
  { name: 'Brannoc', avatar: null, mine: false },
];

async function renderPage(roll) {
  served = { taken: roll ? roll.length : 0, holder: false, shown: roll || [] };
  const { default: FirstHundredPage } = await import('../../src/components/founders/FirstHundredPage.jsx');
  const onNavigate = vi.fn();
  const view = render(<FirstHundredPage onNavigate={onNavigate} />);
  await waitFor(() => expect(view.container.querySelector('.sg-roll, .sg-notice')).not.toBeNull());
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

/** Every element of the page's own (the shared Button's subtree and the shared avatar set aside) that carries a style of its own. */
function styledElements(root) {
  return [root, ...root.querySelectorAll('*')]
    .filter((el) => !el.closest('.sf-btn') && !/^public-avatar-/.test(el.getAttribute('data-testid') || '') && el.getAttribute('style'))
    .map((el) => `${el.tagName.toLowerCase()}[style="${el.getAttribute('style')}"]`);
}

describe.each([
  ['the empty roll (as it ships)', null],
  ['a named roll (constructed)', NAMED],
])('the First Hundred in the grammar: %s', (_label, roll) => {
  test('(a) the root is the grammar\'s, with one sheet', async () => {
    const { container } = await renderPage(roll);
    const root = container.firstElementChild;
    expect(root.className).toBe('sg');
    const sheets = root.querySelectorAll('.sg-sheet');
    expect(sheets.length).toBe(1);
    expect(sheets[0].className.split(/\s+/).filter((c) => c.startsWith('sg-sheet'))).toEqual(['sg-sheet']); // one paper for every page (the owner, 2026-12-25)
  });

  test('(b) the head is the grammar\'s: the title (the kicker gone, said twice: the strict pass, unit H, row 97)', async () => {
    const { container } = await renderPage(roll);
    const head = container.querySelector('.sg .sg-head');
    expect(head).not.toBeNull();
    expect(head.querySelector('.sg-kicker')).toBeNull();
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
    expect(notice?.textContent).toContain('No one is named yet.');
    const buttons = notice.querySelectorAll('.sg-actions button');
    expect(buttons.length).toBe(1);
    expect(buttons[0].textContent).toBe('Go to Forge');
    fireEvent.click(buttons[0]);
    expect(onNavigate).toHaveBeenCalledWith('generate');
    expect(container.querySelectorAll('.sg button').length).toBe(1);
    expect(container.querySelectorAll('.sg-roll').length).toBe(0);
  });

  test('(e) a named roll is the ruled list, one row a name, under its count line', async () => {
    const { container } = await renderPage(NAMED);
    const group = container.querySelector('.sg .sg-roll-group');
    expect(group?.textContent).toBe('2 of 100 places held');
    const rows = container.querySelectorAll('.sg ul.sg-roll > li');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toBe('Ada of the MarchesA'); // re-aimed: was 'Ada of the MarchesMapped the first river delta.Since 2026'
    expect(rows[1].textContent).toBe('BrannocB'); // re-aimed: was 'Brannoc'
    expect(container.querySelectorAll('.sg-notice').length).toBe(0);
    expect(container.querySelectorAll('.sg button').length).toBe(0);
  });
});
