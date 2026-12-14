/** @vitest-environment jsdom */
/**
 * THE FLOATING PANEL (FIRST SCREEN 1, unit 1, the twentieth chair, 2026-12-14; the owner's word after 21:36 UTC re-aiming the
 * unit: "that left blank column should not be a column at all but a floating section list"). THE FRAME KEEPS NO MARGIN AND NO
 * COLUMN FOR THE LIST OR THE RAIL, ON ANY FACE, WITH OR WITHOUT A LIST: the page's column takes the frame's whole width. On a
 * desk the rail (organic/DossierRail.jsx) and the list in it stand as ONE FLOATING PANEL pinned under the site's header at the
 * frame's left edge, over the page, taking no room. THE ONE RULE OF OPEN OR SHUT AT REST: the panel stands open at rest only
 * where the ground at the left of the frame's own box holds the open panel whole; elsewhere it is shut at rest to the ribbon,
 * and a press opens it over the page, which a pick of an entry, a press outside it and Escape shut again. There the device's
 * memory is neither read nor written. A reader's page with no list and no action draws no panel. THE WIDTHS THEMSELVES are
 * held in a real browser by e2e/frame-floating-panel.spec.js.
 */
import { act } from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import OutputContainer from '../../src/components/OutputContainer.jsx';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import SettlementDossierHero from '../../src/components/settlementDetail/SettlementDossierHero.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { SectionHead } from '../../src/components/organic/Devices.jsx';

const ROOT = process.cwd();
const css = (p) => readFileSync(resolve(ROOT, p), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '');
const LIST_CSS = css('src/components/organic/sectionList.css');
const RAIL_CSS = css('src/components/organic/dossierRail.css');
const KEY = 'sf:dossier:rail';
const SAVE = 'float-save';
let town = null;

beforeAll(async () => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  if (!window.requestAnimationFrame) window.requestAnimationFrame = (f) => setTimeout(() => f(Date.now()), 0);
  if (!window.cancelAnimationFrame) window.cancelAnimationFrame = (id) => clearTimeout(id);
  window.HTMLElement.prototype.scrollIntoView = function () {};
  await preloadCampaignRuntimeForStore(useStore);
  await loadGenerationLawPayloads();
  town = structuredClone(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'village' }), null, { seed: 'floating-panel', customContent: {} }));
}, 600000);
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

async function mount(el) {
  let view;
  await act(async () => { view = render(el); });
  return view.container;
}

/** THE FRAME'S BOX AS A BROWSER LAYS IT OUT: `left` is the ground at the frame's left (jsdom lays out nothing). */
function frameAt(left, clipLeft = null) {
  const real = window.HTMLElement.prototype.getBoundingClientRect;
  vi.spyOn(window.HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function () {
    if (this.classList.contains('lk-dr-frame')) return { left, top: 300, right: left + 1198, bottom: 1300, width: 1198, height: 1000, x: left, y: 300 };
    if (clipLeft !== null && this.dataset.clips !== undefined) return { left: clipLeft, top: 290, right: left + 1200, bottom: 1310, width: 1200, height: 1020, x: clipLeft, y: 290 };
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
const Page = ({ n }) => <div className="lk-page">{Array.from({ length: n }, (_, i) => <section key={i}><SectionHead id={`float-head-${i}`}>{`Head ${'abcdef'[i]}`}</SectionHead></section>)}</div>;
/** The rail as the maker's page hands it (a save and its handlers), or as a reader's page does (none), round a page of `n` heads. */
const rail = ({ owner = true, n = 5 } = {}) => (
  <DossierRail name="Hand" settlement={{ name: 'Dunham', tier: 'town', population: 2400, config: {} }}
    save={owner ? { id: SAVE, name: 'Dunham', aiData: {} } : null} handlers={owner ? { onExport: vi.fn(), onEdit: vi.fn() } : null}><Page n={n} /></DossierRail>
);
const isOpen = (c) => c.querySelector('.lk-dr > details').open;
const head = (c) => c.querySelector('.lk-dr > details > summary');

/** The maker's saved page, as SettlementDetail mounts the hero. */
async function makerPage() {
  act(() => { useStore.setState({ auth: { ...(useStore.getState().auth || {}), tier: 'premium' } }); });
  const c = await mount(
    <SettlementDossierHero detail={{ settlement: town, saveData: { id: SAVE, settlement: town } }} settlement={town} editMode={false}
      canEdit saveId={SAVE} authTier="premium" phase="draft" narrated={false} toggleEditMode={vi.fn()} openExportSheet={vi.fn()}
      onRenameSettlement={vi.fn()} openSessionMode={vi.fn()} exportImage={vi.fn()} openShare={vi.fn()} exportAllowed />,
  );
  await waitFor(() => expect(c.querySelector('[role="tabpanel"]')).not.toBeNull());
  return c;
}
/** A reader's page: the player view (`shareDm` false) or a shared page. */
async function readerPage(shareDm) {
  const c = await mount(<PublicDossierView dossier={{ settlement: town, name: town.name, tier: town.tier, shareDm, chronicle: [] }} showHeader={false} />);
  await waitFor(() => expect(c.querySelector('[role="tabpanel"]')).not.toBeNull());
  return c;
}
/** A signed-out visitor's draft, as the wizard mounts the dossier. */
async function draftPage() {
  act(() => { useStore.setState({ settlement: town, auth: { ...(useStore.getState().auth || {}), user: null, tier: 'anonymous' } }); });
  const c = await mount(<OutputContainer hideHeader />);
  await waitFor(() => expect(c.querySelector('[role="tabpanel"]')).not.toBeNull());
  return c;
}

describe('THE FRAME KEEPS NO MARGIN AND NO COLUMN (the owner\'s word): the sheets', () => {
  test('neither sheet draws a grid track, a margin or a column for the list or the rail: the page\'s column is the sheet\'s whole width', () => {
    expect(LIST_CSS.length).toBeGreaterThan(0);
    expect(RAIL_CSS.length).toBeGreaterThan(0);
    // anchored: the two lines above prove both sheets are read
    expect(LIST_CSS + RAIL_CSS).not.toMatch(/grid-template-columns|grid-column|grid-row/);
    expect(LIST_CSS).toMatch(/\.lk-sl-sheet \{ display: block; \}/);
  });
  test('ON A DESK THE PANEL FLOATS: a pin of no width under the site\'s header, the panel over the page in it, taking no room', () => {
    const at = RAIL_CSS.indexOf('@container lkdr (min-width: 60rem)');
    expect(at).toBeGreaterThan(-1);
    const desk = RAIL_CSS.slice(at);
    expect(desk).toMatch(/\.lk-dr-pin \{[^}]*float: left; width: 0; position: sticky; top: var\(--lk-sl-dock\);/);
    expect(desk).toMatch(/\.lk-dr \{[^}]*position: relative; width: var\(--lk-sl-panel\);/);
    // open at rest in the ground: the panel's right edge at the frame's left edge
    expect(desk).toMatch(/\.lk-dr\.lk-dr--ground \{ margin-left: calc\(-1 \* var\(--lk-sl-panel\)\); \}/);
    // opened over the page: the sheet's ground and one hairline round it, as the narrow row's menu is drawn
    expect(desk).toMatch(/\.lk-dr:not\(\.lk-dr--ground\):has\(> details\[open\]\) \{[^}]*border: 1px solid var\(--_hairline\);/);
    expect(RAIL_CSS.slice(0, at)).toMatch(/\.lk-dr-pin \{ display: none; \}/); // narrower than 60rem: the docked row alone
  });
});

describe('ON EVERY FACE (the four faces of the page)', () => {
  test('THE MAKER\'S SAVED PAGE: one floating panel, the actions in it; the column the sheet\'s one other child', async () => {
    const c = await makerPage();
    const sheet = c.querySelector('.lk-dr-frame .lk-sl-sheet');
    expect(sheet.querySelectorAll(':scope > .lk-dr-pin > aside.lk-dr')).toHaveLength(1);
    expect(c.querySelectorAll('.lk-dr-pin .lk-dr__actions .lk-verb').length).toBeGreaterThan(0);
    expect([...sheet.children].map((e) => e.className)).toEqual(['lk-dr-pin', 'lk-sl-jump', 'lk-sl-column']);
  }, 120000);
  for (const [face, open] of [['THE MAKER\'S PLAYER VIEW', () => readerPage(false)], ['A SHARED PAGE', () => readerPage(true)], ['A SIGNED-OUT VISITOR\'S DRAFT', draftPage]]) {
    test(`${face}: a tab that prints no list and a page that hands no action draw no panel; the column alone in the sheet`, async () => {
      const c = await open();
      const sheet = c.querySelector('.lk-dr-frame .lk-sl-sheet');
      expect(sheet, 'the frame stands').not.toBeNull();
      expect([...sheet.children].map((e) => e.className)).toEqual(['lk-sl-column']);
      expect(c.querySelector('.lk-dr, .lk-dr-pin, .lk-sl-list')).toBeNull();
    }, 120000);
  }
});

describe('THE ONE RULE OF OPEN OR SHUT AT REST: the ground at the left of the frame\'s own box', () => {
  test('GROUND THAT HOLDS THE OPEN PANEL WHOLE (361 px, as on a visitor\'s sheet at 1920): open at rest in the ground; the memory read once', async () => {
    frameAt(361);
    const calls = device();
    const c = await mount(rail());
    expect(isOpen(c)).toBe(true);
    expect(c.querySelector('.lk-dr').classList.contains('lk-dr--ground')).toBe(true);
    expect(calls.filter(([op, k]) => op === 'get' && k === KEY)).toHaveLength(1);
  });
  test('GROUND THAT DOES NOT (25 px, as on the maker\'s page at every desk width; 201 px, a visitor\'s sheet at 1600): shut at rest to the ribbon; no key read', async () => {
    for (const left of [25, 201]) {
      frameAt(left);
      const calls = device();
      const c = await mount(rail());
      expect(isOpen(c), `${left}: shut at rest`).toBe(false);
      expect(c.querySelector('.lk-dr').classList.contains('lk-dr--ground'), `${left}: not in the ground`).toBe(false);
      expect(head(c).querySelector('.lk-dr__spoken').textContent).toBe('Show sections and actions');
      expect(calls.filter(([, k]) => k === KEY), `${left}: the key neither read nor written`).toEqual([]);
      cleanup();
      vi.restoreAllMocks();
    }
  });
  test('SHUT AT REST, A PRESS OPENS IT OVER THE PAGE; Escape, a press outside it and a pick of an entry shut it again; nothing written', async () => {
    frameAt(25);
    const calls = device();
    const c = await mount(rail());
    const press = async () => { await act(async () => { fireEvent.click(head(c)); }); };
    await press();
    expect(isOpen(c), 'opened by a press').toBe(true);
    await act(async () => { fireEvent.keyDown(document, { key: 'Escape' }); });
    expect(isOpen(c), 'Escape shuts it').toBe(false);
    expect(document.activeElement, 'the focus goes back to the ribbon').toBe(head(c));
    await press();
    await act(async () => { fireEvent.pointerDown(c.querySelector('.lk-sl-column')); });
    expect(isOpen(c), 'a press outside it shuts it').toBe(false);
    await press();
    await act(async () => { fireEvent.pointerDown(c.querySelector('.lk-dr .lk-sl-list a')); });
    expect(isOpen(c), 'a press inside it does not').toBe(true);
    await act(async () => { fireEvent.click(c.querySelector('.lk-dr .lk-sl-list a')); });
    expect(isOpen(c), 'a pick of an entry shuts it').toBe(false);
    expect(calls.filter(([, k]) => k === KEY), 'the key neither read nor written').toEqual([]);
  });
  test('OPEN AT REST IN THE GROUND, Escape and a pick leave it standing; "Hide" shuts it and writes the word as before', async () => {
    frameAt(361);
    const calls = device();
    const c = await mount(rail());
    await act(async () => { fireEvent.keyDown(document, { key: 'Escape' }); });
    await act(async () => { fireEvent.click(c.querySelector('.lk-dr .lk-sl-list a')); });
    expect(isOpen(c)).toBe(true);
    await act(async () => { fireEvent.click(head(c)); });
    expect(isOpen(c)).toBe(false);
    expect(calls.filter(([op, k]) => op !== 'get' && k === KEY)).toEqual([['set', KEY, 'shut']]);
  });
  test('A BOX ROUND THE FRAME THAT CLIPS (the dossier\'s card) takes the ground away: the ground counts only where the panel can be seen', async () => {
    frameAt(361, 360);
    const calls = device();
    const c = await mount(<div data-clips="" style={{ overflowX: 'clip' }}>{rail()}</div>);
    expect(isOpen(c), 'shut at rest: one pixel of ground inside the card').toBe(false);
    expect(calls.filter(([, k]) => k === KEY)).toEqual([]);
  });
  test('A READER\'S PAGE WITH A LIST: the list alone floats, no action', async () => {
    frameAt(25);
    device();
    const c = await mount(rail({ owner: false, n: 5 }));
    expect(c.querySelectorAll('.lk-dr .lk-sl-list a')).toHaveLength(5);
    expect(c.querySelector('.lk-dr__actions')).toBeNull();
    expect(head(c).querySelector('.lk-dr__spoken').textContent).toBe('Show sections');
  });
  test('A READER\'S PAGE WITH NO LIST AND NO ACTION draws no panel', async () => {
    frameAt(361);
    device();
    const c = await mount(rail({ owner: false, n: 3 }));
    expect(c.querySelector('.lk-dr, .lk-dr-pin')).toBeNull();
    expect([...c.querySelector('.lk-sl-sheet').children].map((e) => e.className)).toEqual(['lk-sl-column']);
  });
});
