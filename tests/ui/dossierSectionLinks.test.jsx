/** @vitest-environment jsdom */
/**
 * THE SECTION LINKS ON EVERY DOSSIER PAGE (EDIT TABS 3, unit J5; the owner's words of 2026-12-19, at about 03:00 UTC on a picture of
 * the Sharing form, "Also this is missing the section links bookmarks:", and at about 03:13 UTC, "So every dossier page should have
 * the section links in the bookmark as well"). R9 ON A DOSSIER PAGE (organic/SectionList.jsx, `dossierEntriesIn`; the dossier's rail,
 * organic/DossierRail.jsx, hands `dossier`): the list stands wherever the page prints any part. Where the rule of four lists, the
 * same entries in the same order; else the page's parts in page order (its section heads and its marked parts), however few; where
 * it prints none, its group labels, however few; where none, the houses' category runs, however few. A page that prints no part has
 * no list. R2 stands: what the list reads is what the page prints, so a part taken off the page takes its entry with it. The narrow
 * row's "Jump to" stands wherever the list does and unfolds the same entries. The list mounted bare (no dossier) keeps the rule of four.
 */
import { act } from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import SectionList, { dossierEntriesIn, entriesIn, LIST_MIN } from '../../src/components/organic/SectionList.jsx';
import { SectionHead } from '../../src/components/organic/Devices.jsx';

beforeAll(() => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  if (!window.requestAnimationFrame) window.requestAnimationFrame = (f) => setTimeout(() => f(Date.now()), 0);
  if (!window.cancelAnimationFrame) window.cancelAnimationFrame = (id) => clearTimeout(id);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const TOWN = { name: 'Dunham', tier: 'town', population: 2400, config: {} };
const LETTERS = 'abcdefgh';
const Heads = ({ n, from = 0 }) => Array.from({ length: n }, (_, i) => (
  <section key={i + from}><SectionHead id={`sl-head-${LETTERS[i + from]}`}>{`Head ${LETTERS[i + from]}`}</SectionHead></section>
));
/** Group labels, each opening an element that carries an address (the list's own reading, `groupsIn`). */
const Groups = ({ n }) => Array.from({ length: n }, (_, i) => (
  <div key={i} id={`sl-group-${LETTERS[i]}`}><h3 className="lk-group"><span className="lk-group__text">{`Group ${LETTERS[i]}`}</span></h3><p>.</p></div>
));
/** Houses in runs: each run's first card carries the run's address; `kinds` the category of each run, `per` houses a run. */
const Runs = ({ kinds, per = 1 }) => kinds.flatMap((kind, r) => Array.from({ length: per }, (_, j) => (
  <section key={`${r}-${j}`} className="lk-entry" id={j === 0 ? `institutions-run-${kind.toLowerCase()}` : `dossier-institution-${kind.toLowerCase()}-${j}`}>
    <span className="lk-entry__key">{kind}</span>
  </section>
)));
/** Parts that name themselves (`data-lk-mark`), as a Community page prints them. */
const Marks = ({ words }) => words.map((w, i) => <div key={w} id={`sl-mark-${i}`} data-lk-mark={w}><p>.</p></div>);

/** The dossier's rail round a page: a reader's page (no save, no action), so the list alone decides whether the rail stands. */
const reader = (page, extra = {}) => <DossierRail name="Hand" names={null} settlement={TOWN} save={null} handlers={null} {...extra}><div className="lk-page">{page}</div></DossierRail>;
async function mount(el) {
  let view;
  await act(async () => { view = render(el); });
  return view;
}
/** The list's entries as drawn (its first, "Top", left out): the address and the words. */
const listed = (c) => [...c.querySelectorAll('.lk-sl-list a')].slice(1).map((a) => [a.getAttribute('href'), a.textContent]);
/**
 * RE-AIMED (the owner's words of 2026-12-25: "bring the jump to dropdown (on the same row as action) for each page in the dossier"): on a small
 * window the row holds the press "Jump to" alone on this reader's page, and no field; opened, it lists "Pages" and then the box's own entries.
 */
async function rowLists(c, entries) {
  const row = c.querySelector('.lk-sl-jump');
  expect([...row.children].map((el) => [el.getAttribute('data-part'), el.textContent]), 'the row\'s one press').toEqual([['sections', 'Jump to']]);
  expect(c.querySelectorAll('select').length, 'no field').toBe(0);
  expect(c.querySelectorAll('.lk-dr-row__list').length, 'folded, no second list').toBe(0);
  await act(async () => { fireEvent.click(row.querySelector('summary')); });
  expect([...c.querySelectorAll('[aria-label="Jump to"] .lk-dr-row__list a')].map((a) => [a.getAttribute('href'), a.textContent])).toEqual([['#top', 'Pages'], ...entries]);
}

describe('R9 ON A DOSSIER PAGE: THE LIST STANDS WHEREVER THE PAGE PRINTS ANY PART', () => {
  test('a page of one head lists it, in the box and under the row\'s "Jump to"', async () => {
    const { container: c } = await mount(reader(<Heads n={1} />));
    expect(listed(c)).toEqual([['#sl-head-a', 'Head a']]);
    expect(c.querySelector('.lk-dr'), 'the box stands').not.toBeNull();
    await rowLists(c, [['#sl-head-a', 'Head a']]);
  });

  test('a page of three heads lists the three, in page order', async () => {
    const { container: c } = await mount(reader(<Heads n={3} />));
    expect(listed(c)).toEqual([['#sl-head-a', 'Head a'], ['#sl-head-b', 'Head b'], ['#sl-head-c', 'Head c']]);
    await rowLists(c, [['#sl-head-a', 'Head a'], ['#sl-head-b', 'Head b'], ['#sl-head-c', 'Head c']]);
  });

  test('a page of group labels alone lists them, however few', async () => {
    const { container: c } = await mount(reader(<Groups n={2} />));
    expect(listed(c)).toEqual([['#sl-group-a', 'Group a'], ['#sl-group-b', 'Group b']]);
  });

  test('a page of category runs under the old floors (three categories, three houses) lists its runs', async () => {
    const { container: c } = await mount(reader(<Runs kinds={['Crafts', 'Economy', 'Magic']} />));
    expect(listed(c)).toEqual([['#institutions-run-crafts', 'Crafts'], ['#institutions-run-economy', 'Economy'], ['#institutions-run-magic', 'Magic']]);
  });

  // J6 (the chair's order of 04:19 UTC): a page left with no part lists "Pages" alone (was: no list and no row)
  test('R2 STANDS: a part taken off the page takes its entry; a page left with no part lists "Pages" alone', async () => {
    const view = await mount(reader(<Heads n={2} />));
    expect(listed(view.container)).toEqual([['#sl-head-a', 'Head a'], ['#sl-head-b', 'Head b']]);
    await act(async () => { view.rerender(reader(<Heads n={1} from={1} />)); });
    expect(listed(view.container), 'the head withheld has no entry and no address').toEqual([['#sl-head-b', 'Head b']]);
    expect(view.container.querySelector('a[href="#sl-head-a"], option[value="#sl-head-a"]')).toBeNull();
    await act(async () => { view.rerender(reader(<p>No part.</p>)); });
    expect(listed(view.container), 'a page that prints no part').toEqual([]);
    expect([...view.container.querySelectorAll('.lk-sl-list a')].map((a) => a.textContent)).toEqual(['Pages']);
    await rowLists(view.container, []);
  });

  test('a page the rule of four listed is listed entry for entry as before: four heads and more, four group labels, the category runs over their floors', async () => {
    const pages = [
      ['five heads', <Heads key="h" n={5} />],
      ['four heads beside two marks', <><Heads n={4} /><Marks words={['Readers say', 'Comments']} /></>],
      ['two heads and four group labels', <><Heads n={2} /><Groups n={4} /></>],
      ['the runs over their floors', <Runs kinds={['Crafts', 'Defense', 'Economy', 'Magic']} per={3} />],
    ];
    for (const [what, page] of pages) {
      const bare = await mount(<SectionList name="Hand"><div className="lk-page">{page}</div></SectionList>);
      const before = listed(bare.container);
      cleanup();
      expect(before.length, `${what}: the rule of four lists it`).toBeGreaterThanOrEqual(LIST_MIN);
      const { container: c } = await mount(reader(page));
      expect(listed(c), what).toEqual(before);
      cleanup();
    }
  });

  test('the reading itself: where the rule of four lists, the dossier\'s entries are its entries; the names handed name a head', () => {
    const page = document.createElement('div');
    page.innerHTML = [0, 1, 2, 3].map((i) => `<h2 class="lk-sechead__text" id="r-${i}">Head ${i} (3)</h2>`).join('');
    expect(dossierEntriesIn(page, { 'r-1': 'Head 1' })).toEqual(entriesIn(page, { 'r-1': 'Head 1' }));
    const short = document.createElement('div');
    short.innerHTML = '<h2 class="lk-sechead__text" id="r-0">Head 0 (3)</h2>';
    expect(dossierEntriesIn(short, { 'r-0': 'Head 0' })).toEqual([{ id: 'r-0', words: 'Head 0' }]);
    expect(dossierEntriesIn(document.createElement('div'))).toEqual([]);
  });

  test('A COMMUNITY PAGE: a page of marked parts lists the same with the page\'s own allowance (`few`) or without it', async () => {
    for (const page of [<Marks key="m" words={['Readers say', 'Comments']} />, <><Heads n={1} /><Marks words={['Readers say', 'Comments']} /></>]) {
      const withFew = await mount(reader(page, { visit: { few: true } }));
      const a = listed(withFew.container);
      cleanup();
      const without = await mount(reader(page));
      expect(listed(without.container)).toEqual(a);
      expect(a.length).toBeGreaterThan(0);
      cleanup();
    }
  });

  test('THE LIST MOUNTED BARE (no dossier) KEEPS THE RULE OF FOUR: three heads, no list and no row', async () => {
    const { container: c } = await mount(<SectionList name="Hand"><div className="lk-page"><Heads n={3} /></div></SectionList>);
    expect(c.querySelector('.lk-sl-list, .lk-sl-jump')).toBeNull();
  });
});
