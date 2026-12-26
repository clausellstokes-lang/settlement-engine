/** @vitest-environment jsdom */
/**
 * THE BOOKMARKS OF THE DOSSIER, STEP 1: THE FUNCTION (FIRST SCREEN 2, the twentieth chair, 2026-12-14; the owner's words ruled in
 * T-26 point 2, lines (a), (b), (c), (f), (g), (h) and (i)). "The bookmarks" is the owner's name for the dossier's list of sections
 * with, on the maker's page, its actions (organic/DossierRail.jsx). (a) BESIDE THE WORDS, NEVER OVER THEM: on a desk they stand in
 * the dossier's margin and the page's column beside them. (b) JUST THAT COLUMN IS SHORTENED: the panel is as tall as what it
 * holds, and nothing else paints paper in the margin: while the margin stands the frame says so and hands the dossier's card the
 * head's depth and the margin's width, and the card paints its paper round the head and the column alone. (c) FROZEN: pinned
 * under the site's header to the sheet's foot. (f) OPEN AT REST, each part folding by its own line, remembered by one key (BOX FOLDS 1). (g) NOTHING TO
 * SHOW, NO MARGIN. And THE CARD'S CLIP (T-24 point 2 (c)): a class whose one rule says `hidden` and then `clip`. The widths, the
 * paint and the pin in a real browser: e2e/dossier-bookmarks.spec.js.
 */
import { act } from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { SectionHead } from '../../src/components/organic/Devices.jsx';

const ROOT = process.cwd();
const css = (p) => readFileSync(resolve(ROOT, p), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '');
const LIST_CSS = css('src/components/organic/sectionList.css');
const RAIL_CSS = css('src/components/organic/dossierRail.css');
const CARD_SRC = readFileSync(resolve(ROOT, 'src/components/OutputContainer.jsx'), 'utf-8');
const KEY = 'sf:dossier:folds'; // BOX FOLDS 1 (F5): the folds' key, in place of `sf:dossier:rail`
// THE BOX'S BLOCK (THE EQUAL BANDS, the chair's message of 04:15 UTC on 2026-12-15, point (d)): the box asks a frame of 51rem at a
// window of 80rem, so its desk form stands in a block of its own (re-aimed by FIRST SCREEN 5 from the list's 60rem block)
const AT = RAIL_CSS.indexOf('@container lkdr (min-width: 51rem)');
const DESK = RAIL_CSS.slice(AT, RAIL_CSS.indexOf('\n}\n', AT));

beforeAll(() => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  if (!window.requestAnimationFrame) window.requestAnimationFrame = (f) => setTimeout(() => f(Date.now()), 0);
  if (!window.cancelAnimationFrame) window.cancelAnimationFrame = (id) => clearTimeout(id);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

/** THE BOXES AS A BROWSER LAYS THEM OUT at a window 1,366 wide (jsdom lays out nothing): the card, the frame and the column. */
function laidOut() {
  const real = window.HTMLElement.prototype.getBoundingClientRect;
  const box = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top });
  vi.spyOn(window.HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function () {
    if (this.classList.contains('lk-dossier-card')) return box(24, 197, 1318, 1131);
    if (this.classList.contains('lk-dr-frame')) return box(25, 452, 1316, 875);
    if (this.classList.contains('lk-sl-column')) return box(233, 452, 1108, 875);
    if (this.hasAttribute('data-dark-bar')) return box(24, 41, 1318, 64);
    return real.call(this);
  });
}
/** Every call the part makes on the device's store. */
function device(stored = null) {
  const calls = [];
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation((k) => { calls.push(['get', k]); return k === KEY ? stored : null; });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation((k, v) => { calls.push(['set', k, v]); });
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementation((k) => { calls.push(['remove', k]); });
  return calls;
}
const Page = ({ n }) => <div className="lk-page">{Array.from({ length: n }, (_, i) => <section key={i}><SectionHead id={`bm-head-${i}`}>{`Head ${'abcdef'[i]}`}</SectionHead></section>)}</div>;
/** The rail in the dossier's card (its border 1px, as the card's sheet draws it), as the maker's page hands it or a reader's page does;
 * `bar`: the dossier's dark bar pinned above the frame at the header's foot (41), carrying the one hook (organic/DossierBar.jsx). */
// RE-AIMED (CURES LOOK 4, unit (k)): the owner's page is handed Share too, a line that stands while Export and Edit wait for launch
// (hidden now); was Export and Edit alone.
// RE-AIMED (EDIT TABS 6, unit (c); the chair's word of 11:44 UTC on 2026-12-19, (viii)): "Share" left the reading pages; the owner's page is handed Session mode in
// its place, a line that stands now (was Share).
const inCard = ({ owner = true, n = 5, bar = false } = {}) => (
  <div className="lk-dossier-card" style={{ borderTopWidth: '1px', borderLeftWidth: '1px', borderStyle: 'solid' }}>
    {bar && <div data-dark-bar="" style={{ position: 'sticky', top: '41px' }} />}
    <DossierRail name="Hand" settlement={{ name: 'Dunham', tier: 'town', population: 2400, config: {} }}
      save={owner ? { id: 'bm-save', name: 'Dunham', aiData: {} } : null} handlers={owner ? { onExport: vi.fn(), onEdit: vi.fn(), onSessionMode: vi.fn() } : null}><Page n={n} /></DossierRail>
  </div>
);
async function mount(el) {
  let view;
  await act(async () => { view = render(el); });
  return view;
}
const card = (c) => c.querySelector('.lk-dossier-card');
const frame = (c) => c.querySelector('.lk-dr-frame');
const painted = (c) => [card(c).style.getPropertyValue('--lk-dr-head'), card(c).style.getPropertyValue('--lk-dr-margin')];
/** THE BOX FORM (FIRST SCREEN 3 and 4): the place of the head line, where the sheet's rules key the box's open form and its ribbon. */
const opened = (c) => c.querySelector('.lk-dr > details').open;

describe('(a), (b), (c), (g): THE SHEETS', () => {
  // RE-AIMED BY FIRST SCREEN 5 to the box form (the owner's word, T-34 point 2 (a) and (b)): the sheet keeps ONE track, the column
  // the whole of it, and the box hangs outside the sheet from a pin of no width at its side edge; never over the column.
  test('(a) BESIDE THE WORDS: where the box stands, the sheet keeps one track and the page\'s column the whole of it; the box hangs outside it from a pin of no width at its side, never over the column', () => {
    expect(AT).toBeGreaterThan(-1);
    expect(DESK).toMatch(/\.lk-sl-sheet:has\(> \.lk-dr-pin\) \{ display: grid; grid-template-columns: minmax\(0, 1fr\); \}/);
    expect(DESK).toMatch(/\.lk-sl-sheet:has\(> \.lk-dr-pin\) > \.lk-sl-column \{ grid-area: 1 \/ 1;/);
    expect(DESK).toMatch(/\.lk-dr-pin \{\s*display: block; grid-area: 1 \/ 1; justify-self: start; align-self: start; width: 0; height: 0;/);
    expect(DESK).toMatch(/\.lk-dr \{\s*display: flex; flex-direction: column; position: absolute; top: calc\(var\(--_bm-spot\) - var\(--_bm-rest\)\); right: 1px;/);
    // anchored: the lines above prove DESK holds the rail's desk form; nothing of it floats or stands over the column
    expect(DESK).not.toMatch(/float:|margin-left: calc\(-1|position: absolute; left|lk-dr--ground/);
    expect(RAIL_CSS).toMatch(/--lk-bm-box: 12rem;/); // the box's width, its own
  });
  // RE-AIMED BY FIRST SCREEN 5 to the box form (T-34 point 2 (b) and (d)): as short as what it holds; pinned under the dark bar's
  // foot (`--lk-bm-top`), else the site's header, to the sheet's foot. RE-AIMED BY DRAFT ACTIONS 5 to THE ONE SPOT (T-51 point 1
  // (g) (viii)): the pin sticks at the box's rest top (`--lk-bm-rest`); the box stands at its spot, never above that foot or its card,
  // and fits above the footer strip's top (e2e/bookmarks-one-spot.spec.js holds it on the page).
  // RE-AIMED (the owner's word of 2026-12-25, the bookmark "should travel up to the top with the initial scroll down" and keep "an appropriate high place"): the pin
  // sticks where the box stands at that place (`--_bm-stay`), no longer at its rest
  test('(b) AS SHORT AS WHAT IT HOLDS, (c) FROZEN: the pin stands at the sheet\'s start, the box as tall as what it holds, pinned under the dark bar\'s foot (else the site\'s header) to the sheet\'s foot', () => {
    expect(DESK).toMatch(/\.lk-dr-pin \{[^}]*align-self: start;[^}]*--_bm-rest: var\(--lk-bm-rest, var\(--lk-bm-top, var\(--lk-sl-dock\)\)\); --_bm-floor: var\(--sf-footer-inset, 0px\);[^}]*position: sticky; top: calc\(var\(--_bm-rest\) - var\(--_bm-spot\) \+ var\(--_bm-stay\)\);/); // RE-AIMED (the owner's word of 2026-12-25): the pin sticks where the box stands at the place it keeps
    expect(DESK).toMatch(/--_bm-stay: min\(var\(--_bm-spot\), var\(--lk-bm-top, var\(--lk-sl-dock\)\) \+ var\(--lk-stay\)\);/);
    expect(DESK).toMatch(/--_bm-spot: clamp\(max\(var\(--lk-bm-top, var\(--lk-sl-dock\)\), var\(--lk-bm-card, 0px\), min\(var\(--lk-bm-clear, 0px\), var\(--lk-bm-at, var\(--_bm-rest\)\), 100vh - var\(--_bm-floor\) - var\(--lk-bm-least, 100vh\)\)\), 100vh - var\(--_bm-floor\) - var\(--lk-bm-h, 0px\), var\(--lk-bm-at, var\(--_bm-rest\)\)\);/); // the spot at the bar's foot (X-2 point 3 (b); S2), never lifted into the dark's foot band (CURES LOOK 1, unit (10))
    expect(DESK).toMatch(/\.lk-dr \{[^}]*max-height: calc\(100vh - var\(--_bm-floor\) - var\(--_bm-spot\)\);/);
    expect(DESK).not.toMatch(/\.lk-dr \{[^}]*height: 100%/); // anchored: the same sheet is found to hold the box's own rules above
  });
  // "(b) NOTHING ELSE PAINTS PAPER IN THE MARGIN" LEFT, SIGNED BY THE CHAIR (T-43): its subject was the struck paint; the one paper
  // is held by the box case's seam row (e2e/dossier-bookmarks-box.spec.js).
  test('(g) NOTHING TO SHOW, NO MARGIN: no rule outside the rail\'s own pin makes a track; the list\'s sheet keeps one block', () => {
    expect(LIST_CSS.length).toBeGreaterThan(0);
    // anchored: the line above proves the list's sheet is read
    expect(LIST_CSS).not.toMatch(/grid/);
    expect((RAIL_CSS.match(/display: grid/g) || [])).toHaveLength(1);
  });
});

describe('THE CARD\'S CLIP (T-24 point 2 (c)) AND ITS LINE', () => {
  test('one rule of a class says `hidden` and then `clip`, in the rail\'s sheet, which is loaded wherever the card is drawn', () => {
    expect(RAIL_CSS).toMatch(/\.lk-dossier-card \{ overflow: hidden; overflow: clip; \}/);
    expect(CARD_SRC).toMatch(/import DossierBar from '\.\/organic\/DossierBar\.jsx'; import DossierRail from '\.\/organic\/DossierRail\.jsx';/);
    expect(readFileSync(resolve(ROOT, 'src/components/organic/DossierRail.jsx'), 'utf-8')).toMatch(/^import '\.\/dossierRail\.css';$/m);
  });
  // RE-AIMED BY FIRST SCREEN 5 to the card's line as the meeting with the ground left it (FIRST SCREEN 3, unit 2, signed: T-34 point 2
  // (j), T-36 point 3 (a)): the class beside the ground's, the paper the ground's own on the line and no paper of the rail's sheet
  // for the card; no word of overflow inline (the clip the class's) and no edge shorthand (one transparent pixel by its longhands).
  test('the card\'s line: the class, its paper the ground\'s and none of the rail\'s, and no word of overflow or edge shorthand inline', () => {
    const line = CARD_SRC.split('\n').find((l) => /className="[^"]*\blk-dossier-card\b/.test(l));
    expect(line, 'the card carries the class').toBeTruthy();
    // RE-AIMED AT THE GROUND'S MEETING (DOSSIER GROUND 4): the ground's own paper is the page's token since DOSSIER GROUND 2 (T-37 point 4 (a)).
    // RE-AIMED BY DOSSIER GROUND 9 (unit C3) at the line as DOSSIER GROUND 6 unit B left it: the card's read of the dark bar's height
    // (`ref={handDark}`, ONE SHEET, ONE OUTLINE; by the number of its edge since EDGES 1) stands between the class and the style.
    // RE-AIMED BY PAPER 6, unit (3): the ground's paper is the page's token unless the paper's grain lies under the card, where the
    // wash's sheet hands `--dossier-ground-paint` (styles/siteWash.css, PAPER 6), so the layer under the card shows its grain.
    expect(line).toMatch(/className="dossier-ground lk-dossier-card" ref=\{handDark\} style=\{\{ background: 'var\(--dossier-ground-paint, var\(--sem-page-bg\)\)',/);
    expect(line.slice(0, line.indexOf('}}>'))).not.toMatch(/overflow|border:/); // anchored: the same line is found to hold the card's class and ground on the line above
    expect(RAIL_CSS).toMatch(/\.lk-dr\b/);
    expect(RAIL_CSS).not.toMatch(/\.lk-dossier-card \{[^}]*(background|border)/); // anchored: the same sheet is found to hold the rail's rules on the line above
  });
});

describe('(b), (f), (g): THE PART SAYS WHERE ITS MARGIN STANDS', () => {
  // RE-AIMED BY FIRST SCREEN 5 to the box form: the frame says the box stands (`lk-dr-frame--box`), and what the part hands is the
  // pin's top, the foot of the dark bar pinned above it (T-35 point 4 (c)), to the frame; the card is handed nothing.
  test('THE MAKER\'S PAGE, LAID OUT: open at rest; the frame says the box stands; the pin is handed the pinned dark bar\'s foot', async () => {
    laidOut();
    device();
    const { container: c } = await mount(inCard({ bar: true }));
    expect(c.querySelector('.lk-dr > details').open).toBe(true);
    expect(frame(c).classList.contains('lk-dr-frame--box')).toBe(true);
    expect(frame(c).style.getPropertyValue('--lk-bm-top')).toBe('105px'); // the bar's top 41 and its height 64
    expect(painted(c)).toEqual(['', '']);
  });
  test('A READER\'S PAGE THAT LISTS: the sections alone, no action; the box stands', async () => {
    laidOut();
    device();
    const { container: c } = await mount(inCard({ owner: false }));
    expect(c.querySelectorAll('.lk-dr .lk-sl-list a')).toHaveLength(6); // five sections and "Top" first (X-2 point 3 (b) (ii))
    expect(c.querySelector('.lk-dr__actions')).toBeNull();
    expect(frame(c).classList.contains('lk-dr-frame--box')).toBe(true);
  });
  // RE-AIMED BY FIRST SCREEN 5, AND BY BOX FOLDS 1 (the chair's N-96 signature for that unit): "Hide" and the ribbon are gone; the
  // sections' own line folds them; the frame still says the box stands, so the sheet keeps its width; the card is handed nothing.
  test('(f) "Jump to" FOLDS THE SECTIONS: the frame still says the box stands and the card is handed nothing; the word written; a press opens them again', async () => {
    laidOut();
    const calls = device();
    const { container: c } = await mount(inCard());
    await act(async () => { fireEvent.click(c.querySelector('.lk-dr > details > summary')); });
    expect(opened(c)).toBe(false);
    expect(frame(c).classList.contains('lk-dr-frame--box')).toBe(true);
    expect(painted(c)).toEqual(['', '']);
    await act(async () => { fireEvent.click(c.querySelector('.lk-dr > details > summary')); });
    expect(opened(c)).toBe(true);
    expect(calls.filter(([op, k]) => op !== 'get' && k === KEY)).toEqual([['set', KEY, 'sections'], ['remove', KEY]]);
  });
  test('(f) REMEMBERED: a device that holds `both` opens the maker\'s page with both parts folded, with no margin', async () => {
    laidOut();
    device('both');
    const { container: c } = await mount(inCard());
    expect([...c.querySelectorAll('.lk-dr details[data-part]')].map((d) => [d.dataset.part, d.open])).toEqual([['sections', false], ['actions', false]]);
    expect(frame(c).classList.contains('lk-dr-frame--margin')).toBe(false);
  });
  // RE-AIMED BY EDIT TABS 3, unit J5 (R9 on a dossier page; the owner's words of 2026-12-19, "So every dossier page should have the
  // section links in the bookmark as well"): a reader's page of three heads now lists them, so nothing to show is a reader's page
  // that prints no part; was three heads.
  // RE-AIMED AGAIN BY EDIT TABS 3, unit J6 (the chair's order of 04:19 UTC on 2026-12-19, by the owner's words "So every dossier page should have the section links in the bookmark as well", "And a common section link called Tabs which shoots it to the very top", "Tabs should be renamed to pages"): on a dossier page the list stands always, "Pages" alone where the page prints no part; was: no pin and no box on a reader's page that prints no part.
  test('(g) A PAGE THAT PRINTS NO PART: the box holds "Pages" alone; no margin, nothing handed to the card', async () => {
    laidOut();
    device();
    const { container: c } = await mount(inCard({ owner: false, n: 0 }));
    expect([...c.querySelectorAll('.lk-dr .lk-sl-list a')].map((a) => a.textContent)).toEqual(['Pages']);
    expect(frame(c).classList.contains('lk-dr-frame--margin')).toBe(false);
    expect(painted(c)).toEqual(['', '']);
  });
  // "A FRAME THAT IS NOT LAID OUT" LEFT, SIGNED BY THE CHAIR (T-43): its subject was the margin's measure, which the box form does
  // not have; where the box stands is the sheet's rule alone.
  // RE-AIMED BY FIRST SCREEN 5: what the part hands in the box form is the pin's top, on the frame; at the end it is taken away.
  test('TAKEN AWAY AT THE END: the frame gone, the pin\'s top it was handed is taken away and the card is handed nothing', async () => {
    laidOut();
    device();
    const view = await mount(inCard({ bar: true }));
    const holder = frame(view.container);
    expect(holder.style.getPropertyValue('--lk-bm-top')).toBe('105px');
    await act(async () => { view.rerender(<div className="lk-dossier-card" />); });
    expect(view.container.querySelector('.lk-dr-frame')).toBeNull();
    expect(holder.style.getPropertyValue('--lk-bm-top')).toBe('');
    expect(card(view.container).style.getPropertyValue('--lk-dr-head')).toBe('');
  });
});
