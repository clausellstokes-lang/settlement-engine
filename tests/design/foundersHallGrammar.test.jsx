/** @vitest-environment jsdom */
/**
 * foundersHallGrammar.test.jsx: THE FOUNDERS' HALL IN THE SITE GRAMMAR (SITE-PAGE FOUNDERS 2, the seventeenth
 * chair; the site roadmap's 4.I3 and the chair's ruling on the Hall, recorded whole in the lane's STATE:
 * docs/chair/2026-12-08/seventeenth/site-pages/founders/STATE.md).
 *
 * What a visitor is promised, held on the page as it renders, in its three states (no answer from the server,
 * as the local build and the undeployed site; an answer with no chair held; a fixture of three chairs held):
 *   (a) the page's root is the grammar's, with the Hall's own hook (`.sg.sg-hall`: the Hall takes no wash, so
 *       its one sheet is flat paper of its own), holding one sheet;
 *   (b) its head is the grammar's head: the house seal, the kicker it prints today, the title (its deck went in PLAIN REST 1);
 *   (c) every word of the page's own stands in a device of the grammar (the head, prose, a section's heading,
 *       the ruled list and its group head, the action row), and no element of the page's own carries a style
 *       of its own. Set aside, by name: the shared Button (`.sf-btn`, used as it is, the row's control with
 *       the caller style its plate carried), the seal's image (the shared HouseDevice draws its own size),
 *       and a staff ring's band on its row (the chair's question Q2, default: the band stays);
 *   (d) its anchors resolve as today: "Read the roll" to `/first-hundred` (a click through onNavigate), and
 *       "Sign in" to `/signin?next=%2Ffounders`;
 *   (e) the covenant: its heading and its three sentences, the same words, in order, as numbered clauses
 *       (`.sg-clauses`, numbered by the page's own stylesheet: the chair's question Q1, default);
 *   (f) the held chairs (THE OWNER'S DISPLAY LAW: held only, never a vacancy): under the counter line as it
 *       prints, a ruled list, one row a held chair, three held printing three rows and nothing else; each
 *       row's control is the drawer's (a button with the plate's spoken name, opening the dialog); the plate
 *       grid and the fold "The roll, as a table" are gone;
 *   (g) with no answer, no count and no list (HC4); with an empty answer, the counter and the empty line.
 * Red at a3dc68a866 (the Hall on its dark slab); green at the lane's tip.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => ({
  useStore: (selector) => selector({ auth: { user: null }, isFounder: () => false }),
}));
vi.mock('../../src/lib/supabase.js', () => ({
  supabase: { rpc: async () => ({ data: null, error: new Error('undeployed') }), from: () => ({}) },
  isConfigured: false,
}));

import FoundersHallPage from '../../src/components/founders/FoundersHallPage.jsx';
import * as hall from '../../src/lib/foundersHall.js';
import * as seats from '../../src/lib/founderSeats.js';
import { DEALT } from '../../src/lib/blotDeal.js';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

/** The fixture of three held chairs (the pictures' fixture too): a named chair, a staff founder, an unnamed one. */
const HELD_THREE = Object.freeze([
  { chair: 1, displayName: 'Ada', seatedAt: '2026-03-01' },
  { chair: 4, displayName: 'Brannoc', ringRole: 'developer', seatedAt: '2026-04-01' },
  { chair: 9, seatedAt: '2026-05-01' },
]);

/** Render the Hall against an answer (null: none) and let its effect settle. */
async function renderHall(answer) {
  vi.spyOn(hall, 'fetchFounderChairs').mockResolvedValue(answer);
  // the count is every chair held, as Pricing reads it; the roll names only those who chose to be shown
  vi.spyOn(seats, 'fetchFounderSeatsTaken').mockResolvedValue(answer && answer.length);
  const onNavigate = vi.fn();
  const view = render(<FoundersHallPage onNavigate={onNavigate} />);
  await act(async () => { await Promise.resolve(); await Promise.resolve(); });
  return { ...view, onNavigate };
}

/** The devices a word of the page's own may stand in. */
const DEVICES = ['.sg-head', '.sg-prose', 'h2', '.sg-roll', '.sg-roll-group', '.sg-actions'];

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

/** A staff ring's band on its row: padding and the ring's hue, nothing else (Q2's default). */
// RE-AIMED (CURES LOOK B 3, unit (60), the house look: no boxes): the ring's band round the row became a 3 px rule of
// the role hue at the row's start.
const isRingBand = (el) => el.matches('.sg-roll > li')
  && /^border-left: 3px solid rgb\(\d+, \d+, \d+\);$/.test(el.getAttribute('style'));

// RE-AIMED (CURES AFTER 19, R1; the owner's word of 2026-12-19, "every ink blot wears its own outline", and the chair's ruling AA-4
// point 11 (b)): an ink blot (a control `blotDeal.js` deals: `DEALT`) carries its own outline as two inline custom properties,
// `--blot-own-calm` and `--blot-own-tight` (`src/lib/blotDeal.js` writes them; `src/styles/blot.css` reads them). On an ink blot
// those two properties, and nothing else, pass as an inline style; every other inline style on the page's own elements, an ink
// blot's included, stays red. The case is not weakened: a positive control below plants one other property on the same link.
const BLOT_OWN_OUTLINE = Object.freeze(['--blot-own-calm', '--blot-own-tight']);

/** What an element carries as an inline style beyond what it is allowed: on an ink blot, its own outline's two properties pass. */
function strayStyle(el) {
  const names = [...el.style];
  const strays = el.matches(DEALT) ? names.filter((n) => !BLOT_OWN_OUTLINE.includes(n)) : names;
  return strays;
}

function styledElements(root) {
  return [root, ...root.querySelectorAll('*')]
    .filter((el) => el.getAttribute('style') && !el.closest('.sf-btn') && !el.matches('.sg-head > img') && !isRingBand(el))
    .filter((el) => strayStyle(el).length > 0 || !el.style.length)
    .map((el) => `${el.tagName.toLowerCase()}[style="${el.getAttribute('style')}"]`);
}

const CLAUSES = [
  'The Hall has 30 chairs. They are given by invitation and are not for sale. Each is held by one founder.',
  // RE-AIMED (the strict pass, unit H, rows 74 and 75, ruled by the chair at 06:33 UTC on 2026-12-16).
  'As a founder, you have the Cartographer plan’s features, with no renewal.',
  'You are named here only if you choose, and only by your public name.',
];

describe.each([
  ['no answer (the local build)', null],
  ['an empty answer', []],
  ['three chairs held (the fixture)', HELD_THREE],
])('the Founders\' Hall in the grammar: %s', (_label, answer) => {
  test('(a) the root is the grammar\'s with the Hall\'s hook, with one sheet', async () => {
    const { container } = await renderHall(answer);
    const root = container.firstElementChild;
    expect(root.className).toBe('sg sg-hall');
    const sheets = root.querySelectorAll('.sg-sheet');
    expect(sheets.length).toBe(1);
    expect(sheets[0].className.split(/\s+/).filter((c) => c.startsWith('sg-sheet'))).toEqual(['sg-sheet']); // one paper for every page (the owner, 2026-12-25)
  });

  test('(b) the head is the grammar\'s: the seal and the title (the kicker gone: the strict pass, unit H, row 56)', async () => {
    const { container } = await renderHall(answer);
    const head = container.querySelector('.sg .sg-head');
    expect(head).not.toBeNull();
    expect(head.querySelector('img')?.getAttribute('alt')).toBe('');
    expect(head.querySelector('.sg-kicker')).toBeNull();
    expect(head.querySelector('h1')?.textContent).toBe('The Founders’ Hall');
    // PLAIN REST 1 (unit 8): the deck ("Thirty chairs, given to the people who carried SettlementForge before it
    // could carry itself.") painted beyond the offer the covenant states, and went.
    expect(head.querySelector('.sg-deck'), 'the head carries no deck').toBeNull();
  });

  test('(c) every word stands in a device, and nothing of the page\'s own carries a style', async () => {
    const { container } = await renderHall(answer);
    const root = container.querySelector('.sg');
    expect(root.textContent.length).toBeGreaterThan(300);
    expect(wordsOutsideDevices(root)).toEqual([]);
    expect(styledElements(root)).toEqual([]);
  });

  test('(c) positive control: an ink blot\'s own outline passes, any other inline style on the same link turns the case red', async () => {
    const { container } = await renderHall(answer);
    const root = container.querySelector('.sg');
    const link = [...root.querySelectorAll('a')].find((a) => a.matches(DEALT));
    expect(link, 'the page has an ink blot link of its own').toBeTruthy();
    expect(link.style.getPropertyValue('--blot-own-calm'), 'the blot wears its own outline').not.toBe('');
    expect(styledElements(root)).toEqual([]);
    link.style.setProperty('color', 'red'); // the plant
    expect(styledElements(root).length).toBe(1);
    link.style.removeProperty('color'); // taken out
    expect(styledElements(root)).toEqual([]);
  });

  test('(d) the anchors resolve as today: the First Hundred, and the sign-in that returns to the Hall', async () => {
    const { container, onNavigate } = await renderHall(answer);
    const links = [...container.querySelectorAll('.sg a')];
    const roll = links.find((a) => a.textContent === 'The First Hundred');
    expect(roll?.getAttribute('href')).toBe('/first-hundred');
    fireEvent.click(roll);
    expect(onNavigate).toHaveBeenCalledWith('first-hundred');
    const signIn = links.find((a) => a.textContent === 'Sign in');
    expect(signIn?.getAttribute('href')).toBe('/signin?next=%2Ffounders');
  });

  test('(e) the covenant: its heading and its three sentences as numbered clauses, the same words', async () => {
    const { container } = await renderHall(answer);
    const covenant = container.querySelector('.sg section[aria-label="The Founders’ Covenant"]');
    expect(covenant?.querySelector('h2')?.textContent).toBe('The Founders’ Covenant');
    const clauses = [...covenant.querySelectorAll('.sg-prose.sg-clauses > p')].map((p) => p.textContent);
    expect(clauses).toEqual(CLAUSES);
  });
});

describe('the held chairs, by the owner\'s display law', () => {
  test('(f) three held print three ruled rows under the counter, each row\'s control the drawer\'s', async () => {
    const { container } = await renderHall(HELD_THREE);
    const group = container.querySelector('.sg .sg-roll-group');
    expect(group?.textContent).toBe('3 of 30 chairs held');
    expect(group.nextElementSibling?.matches('ul.sg-roll')).toBe(true);
    const rows = container.querySelectorAll('.sg ul.sg-roll > li');
    expect(rows.length).toBe(3);
    const names = [
      'Chair I · Ada · Since MMXXVI. Open this founder’s plate.',
      'Chair IV · Brannoc · Developer · Since MMXXVI. Open this founder’s plate.',
      'Chair IX · held · Since MMXXVI. Open this founder’s plate.',
    ];
    rows.forEach((row, i) => {
      const controls = row.querySelectorAll('button');
      expect(controls.length).toBe(1);
      expect(controls[0].getAttribute('aria-label')).toBe(names[i]);
    });
    expect(rows[2].textContent).toContain('This chair is held');
    // Nothing else of the roll: no vacancy, no grid of plates, no fold, no table.
    expect(container.querySelectorAll('.sg li').length).toBe(3);
    expect(container.querySelector('details')).toBeNull();
    expect(container.querySelector('table')).toBeNull();
    // anchored: the same container's roll is live, its third row asserted above to print 'This chair is held'
    expect(container.textContent).not.toContain('The roll, as a table');
    fireEvent.click(rows[1].querySelector('button'));
    // RE-AIMED 2026-12-22 (RUN 2, POP-UPS 9, MONEY $2, by the owner's order of 13:01 UTC on 2026-12-20): the plate is no dialog; it unfolds
    // as a part of the Hall's sheet, under the roll, named by its founder
    const drawer = await screen.findByRole('region', { name: 'Brannoc' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(drawer.closest('.sg-sheet'), 'a part of the sheet').not.toBeNull();
    expect(drawer.compareDocumentPosition(container.querySelector('.sg ul.sg-roll')) & Node.DOCUMENT_POSITION_PRECEDING, 'under the roll').toBeTruthy();
    expect(drawer.textContent).toContain('Brannoc');
    expect(drawer.textContent).toContain('Chair IV');
  });

  test('(g) with no answer: no count and no list; with an empty answer: the counter and the empty line', async () => {
    const none = await renderHall(null);
    expect(none.container.querySelector('.sg-roll-group')).toBeNull();
    expect(none.container.querySelector('.sg-roll')).toBeNull();
    expect(none.container.textContent).toContain('The Founders’ Covenant');
    // anchored: the container is live, the covenant's heading asserted present on the line above
    expect(none.container.textContent).not.toContain('No chair has been taken yet.');
    cleanup();
    const empty = await renderHall([]);
    expect(empty.container.querySelector('.sg .sg-roll-group')?.textContent).toBe('0 of 30 chairs held');
    expect(empty.container.querySelector('.sg-roll')).toBeNull();
    // RE-AIMED (the strict pass, unit H, row 60): the count says it once; no second line prints.
    const line = [...empty.container.querySelectorAll('.sg .sg-prose p')].find((p) => p.textContent === 'No chair has been taken yet.');
    expect(line).toBeUndefined();
  });
});
