/** @vitest-environment jsdom */
/**
 * THE BOOKMARKS OF THE DOSSIER, STEP 1: THE FUNCTION (FIRST SCREEN 2, the twentieth chair, 2026-12-14; the owner's words ruled in
 * T-26 point 2, lines (a), (b), (c), (f), (g), (h) and (i)). "The bookmarks" is the owner's name for the dossier's list of sections
 * with, on the maker's page, its actions (organic/DossierRail.jsx). (a) BESIDE THE WORDS, NEVER OVER THEM: on a desk they stand in
 * the dossier's margin and the page's column beside them. (b) JUST THAT COLUMN IS SHORTENED: the panel is as tall as what it
 * holds, and nothing else paints paper in the margin: while the margin stands the frame says so and hands the dossier's card the
 * head's depth and the margin's width, and the card paints its paper round the head and the column alone. (c) FROZEN: pinned
 * under the site's header to the sheet's foot. (f) OPEN AT REST, with "Hide", remembered by the key that exists. (g) NOTHING TO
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
const KEY = 'sf:dossier:rail';
const AT = RAIL_CSS.indexOf('@container lkdr (min-width: 60rem)');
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
/** The rail in the dossier's card (its border 1px, as the card's sheet draws it), as the maker's page hands it or a reader's page does. */
const inCard = ({ owner = true, n = 5 } = {}) => (
  <div className="lk-dossier-card" style={{ borderTopWidth: '1px', borderLeftWidth: '1px', borderStyle: 'solid' }}>
    <DossierRail name="Hand" settlement={{ name: 'Dunham', tier: 'town', population: 2400, config: {} }}
      save={owner ? { id: 'bm-save', name: 'Dunham', aiData: {} } : null} handlers={owner ? { onExport: vi.fn(), onEdit: vi.fn() } : null}><Page n={n} /></DossierRail>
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

describe('(a), (b), (c), (g): THE SHEETS', () => {
  test('(a) BESIDE THE WORDS: where the rail stands, the sheet keeps the margin and the page\'s column beside it; the rail in the margin, never over the column', () => {
    expect(AT).toBeGreaterThan(-1);
    expect(DESK).toMatch(/\.lk-sl-sheet:has\(> \.lk-dr-pin\) \{ display: grid; grid-template-columns: var\(--lk-sl-panel\) minmax\(0, 1fr\); \}/);
    expect(DESK).toMatch(/\.lk-sl-sheet:has\(> \.lk-dr-pin\) > \.lk-sl-column \{ grid-column: 2; grid-row: 1; \}/);
    expect(DESK).toMatch(/\.lk-dr-pin \{ display: block; grid-column: 1; grid-row: 1;/);
    // anchored: the lines above prove DESK holds the rail's desk form; nothing of it floats or stands over the column
    expect(DESK).not.toMatch(/float:|margin-left: calc\(-1|position: absolute; left|lk-dr--ground/);
    expect(LIST_CSS).toMatch(/--lk-sl-panel: 13rem;/); // the margin's width, the list's own
  });
  test('(b) JUST THAT COLUMN IS SHORTENED, (c) FROZEN: the pin stands at its track\'s start, as tall as what it holds, pinned under the site\'s header to the sheet\'s foot', () => {
    expect(DESK).toMatch(/\.lk-dr-pin \{[^}]*align-self: start; position: sticky; top: var\(--lk-sl-dock\);/);
    expect(DESK).toMatch(/\.lk-dr \{[^}]*max-height: calc\(100vh - var\(--lk-sl-dock\)\);/);
    expect(DESK).not.toMatch(/\.lk-dr \{[^}]*height: 100%/);
  });
  test('(b) NOTHING ELSE PAINTS PAPER IN THE MARGIN: while it stands the frame\'s sheet paints none and the column its own; the card paints round the head and the column alone', () => {
    expect(DESK).toMatch(/\.lk-dr-frame--margin \.lk-sl \{ background-color: transparent; \}/);
    expect(DESK).toMatch(/\.lk-dr-frame--margin \.lk-sl-column \{ background-color: var\(--_ground\); \}/);
    const m = RAIL_CSS.match(/\.lk-dossier-card:has\(\.lk-dr-frame--margin\) \{([^}]*)\}/);
    expect(m, 'the card\'s rule while the margin stands').not.toBeNull();
    // the head's paper and edge down to the frame's top; the column's paper beside the margin and its edge under it
    expect(m[1]).toMatch(/--_lk-h: calc\(var\(--lk-dr-head, 100%\) \+ 1px\);/);
    expect(m[1]).toMatch(/--_lk-w: calc\(100% - var\(--lk-dr-margin, 0px\) - 1px\);/);
    expect(m[1]).toMatch(/var\(--_lk-p\) 0 0 \/ 100% var\(--_lk-h\) no-repeat border-box, var\(--_lk-p\) 100% 0 \/ var\(--_lk-w\) 100% no-repeat border-box;/);
    expect(m[1]).toMatch(/border-left-color: transparent; border-bottom-color: transparent;/);
    // the box round the frame (its inline ground) paints none there
    expect(RAIL_CSS).toMatch(/\.lk-dossier-card :has\(> \.lk-dr-frame--margin\) \{ background: none !important; \}/);
  });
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
  test('the card\'s line: the class, its paper handed as a property, and no word of overflow, ground or edge inline', () => {
    const line = CARD_SRC.split('\n').find((l) => l.includes('className="lk-dossier-card"'));
    expect(line, 'the card carries the class').toBeTruthy();
    expect(line).toMatch(/style=\{\{ '--lk-dossier-paper': swatch\['#FFFBF5'\] \}\}/);
    expect(line).not.toMatch(/overflow|background:|border:/);
    expect(RAIL_CSS).toMatch(/\.lk-dossier-card \{ background-color: var\(--lk-dossier-paper\); border: 1px solid var\(--oc-ink-hairline\); \}/);
  });
});

describe('(b), (f), (g): THE PART SAYS WHERE ITS MARGIN STANDS', () => {
  test('THE MAKER\'S PAGE, LAID OUT: open at rest; the frame says the margin stands; the card is handed the head\'s depth and the margin\'s width', async () => {
    laidOut();
    device();
    const { container: c } = await mount(inCard());
    expect(c.querySelector('.lk-dr > details').open).toBe(true);
    expect(frame(c).classList.contains('lk-dr-frame--margin')).toBe(true);
    expect(painted(c)).toEqual(['254px', '208px']); // 452 - 197 - 1; 233 - 24 - 1
  });
  test('A READER\'S PAGE THAT LISTS: the sections alone, no action; the margin stands', async () => {
    laidOut();
    device();
    const { container: c } = await mount(inCard({ owner: false }));
    expect(c.querySelectorAll('.lk-dr .lk-sl-list a')).toHaveLength(5);
    expect(c.querySelector('.lk-dr__actions')).toBeNull();
    expect(frame(c).classList.contains('lk-dr-frame--margin')).toBe(true);
  });
  test('(f) "Hide" FOLDS THEM TO THE RIBBON: the margin no longer stands and the card is handed nothing; the word written as before; a press opens them again', async () => {
    laidOut();
    const calls = device();
    const { container: c } = await mount(inCard());
    await act(async () => { fireEvent.click(c.querySelector('.lk-dr > details > summary')); });
    expect(c.querySelector('.lk-dr > details').open).toBe(false);
    expect(frame(c).classList.contains('lk-dr-frame--margin')).toBe(false);
    expect(painted(c)).toEqual(['', '']);
    await act(async () => { fireEvent.click(c.querySelector('.lk-dr > details > summary')); });
    expect(frame(c).classList.contains('lk-dr-frame--margin')).toBe(true);
    expect(calls.filter(([op, k]) => op !== 'get' && k === KEY)).toEqual([['set', KEY, 'shut'], ['remove', KEY]]);
  });
  test('(f) REMEMBERED: a device that holds `shut` opens the maker\'s page folded, with no margin', async () => {
    laidOut();
    device('shut');
    const { container: c } = await mount(inCard());
    expect(c.querySelector('.lk-dr > details').open).toBe(false);
    expect(frame(c).classList.contains('lk-dr-frame--margin')).toBe(false);
  });
  test('(g) NOTHING TO SHOW: no pin, no margin, nothing handed to the card', async () => {
    laidOut();
    device();
    const { container: c } = await mount(inCard({ owner: false, n: 3 }));
    expect(c.querySelector('.lk-dr-pin, .lk-dr')).toBeNull();
    expect(frame(c).classList.contains('lk-dr-frame--margin')).toBe(false);
    expect(painted(c)).toEqual(['', '']);
  });
  test('A FRAME THAT IS NOT LAID OUT (no width: a sample page\'s static mount) says nothing and hands nothing, so its markup is as before', async () => {
    device();
    const { container: c } = await mount(inCard());
    expect(frame(c).className).toBe('lk-dr-frame');
    expect(painted(c)).toEqual(['', '']);
  });
  test('TAKEN AWAY AT THE END: the frame gone, the card is handed nothing', async () => {
    laidOut();
    device();
    const view = await mount(inCard());
    const holder = card(view.container);
    expect(holder.style.getPropertyValue('--lk-dr-head')).toBe('254px');
    await act(async () => { view.rerender(<div className="lk-dossier-card" />); });
    expect(view.container.querySelector('.lk-dr-frame')).toBeNull();
    expect(card(view.container).style.getPropertyValue('--lk-dr-head')).toBe('');
  });
});
