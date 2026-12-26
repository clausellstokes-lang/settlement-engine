/** @vitest-environment jsdom */
/**
 * THE FLOATING PANEL (FIRST SCREEN 1, unit 1, the twentieth chair, 2026-12-14), RE-AIMED BY FIRST SCREEN 2 TO THE OWNER'S FORM OF
 * T-26 point 2: the opening over the page is STRUCK, and its cases (a panel resting shut where no ground holds it, opened over the
 * page, shut by Escape, a press outside it or a pick) have left this file. WHAT STANDS of the unit, held here: ONE PANEL for the list
 * and, on the maker's page, the actions; A PAGE WITH NOTHING TO SHOW KEEPS NO MARGIN AND DRAWS NO PANEL, on every face; open at
 * rest, a part's own line folds it and writes the word (BOX FOLDS 1, in place of "Hide"). The bookmarks' own form (beside the column, shortened, frozen) is held by
 * tests/ui/dossierBookmarks.test.jsx and e2e/dossier-bookmarks.spec.js.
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
const KEY = 'sf:dossier:folds'; // BOX FOLDS 1 (F5): the folds' key, in place of `sf:dossier:rail`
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
  // the page's first tab is a late part: 15 s for its first load, as at every such boundary (npcAuthoringScope :: openMara)
  await waitFor(() => expect(c.querySelector('[role="tabpanel"]')).not.toBeNull(), { timeout: 15_000 });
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

describe('A PAGE WITH NOTHING TO SHOW KEEPS NO MARGIN (T-20 point 7 (b) (i)): the sheets', () => {
  test('the list\'s sheet draws no track and keeps one block; the rail\'s sheet draws its one track only where the rail\'s pin stands', () => {
    expect(LIST_CSS.length).toBeGreaterThan(0);
    expect(RAIL_CSS.length).toBeGreaterThan(0);
    // anchored: the two lines above prove both sheets are read
    expect(LIST_CSS).not.toMatch(/grid-template-columns|grid-column|grid-row/);
    expect(LIST_CSS).toMatch(/\.lk-sl-sheet \{ display: block; \}/);
    // RE-AIMED BY FIRST SCREEN 5: the one rule now stands one block deeper (the box's own width, 80rem), so its indent is read off
    expect(RAIL_CSS.match(/[^\n{}]*\{ display: grid;/g).map((r) => r.trim())).toEqual(['.lk-sl-sheet:has(> .lk-dr-pin) { display: grid;']);
  });
});

describe('ON EVERY FACE (the four faces of the page)', () => {
  // RE-AIMED (2026-12-24, "it creates a box"): beside the panel and the column stands what the row's presses unfold, between the row and
  // the column in the page's flow, folded at rest. RE-AIMED (the owner's words of 2026-12-25): two presses, "Jump to" and "Actions"; was "Actions" alone.
  test('THE MAKER\'S SAVED PAGE: one floating panel, the actions in it; under the row its sections and its actions, folded; then the column', async () => {
    const c = await makerPage();
    const sheet = c.querySelector('.lk-dr-frame .lk-sl-sheet');
    expect(sheet.querySelectorAll(':scope > .lk-dr-pin > aside.lk-dr')).toHaveLength(1);
    expect(c.querySelectorAll('.lk-dr-pin .lk-dr__actions .lk-act__press').length).toBeGreaterThan(0);
    expect([...sheet.children].map((e) => e.className)).toEqual(['lk-dr-pin', 'lk-sl-jump', 'lk-dr-row__menu', 'lk-dr-row__menu', 'lk-sl-column']);
    expect([...sheet.querySelectorAll(':scope > .lk-dr-row__menu')].map((m) => [m.getAttribute('aria-label'), m.hidden])).toEqual([['Jump to', true], ['Actions', true]]);
  }, 120000);
  for (const [face, open] of [['THE MAKER\'S PLAYER VIEW', () => readerPage(false)], ['A SHARED PAGE', () => readerPage(true)], ['A SIGNED-OUT VISITOR\'S DRAFT', draftPage]]) {
    test(`${face}: a tab that prints no part and a page that hands no action: the panel holds "Pages" alone, no action`, async () => {
      const c = await open();
      // RE-AIMED BY CURES REDS 1 (T-21 point 3 (c): LOOK SUMMARY 1 rebuilt the Overview to the look's sample, five section heads,
      // so the opening tab now prints a list): the case reads a tab that prints none, Plot Hooks; what it asserts is unchanged.
      // RE-AIMED BY EDIT TABS 3, unit J5 (R9 on a dossier page; the owner's words of 2026-12-19, "So every dossier page should have
      // the section links in the bookmark as well"): Plot Hooks' heads now list, however few; the case reads a tab that prints no
      // part, Outlook (was Plot Hooks).
      await act(async () => { fireEvent.click(c.querySelector('#sf-group-systems')); }); // Outlook stands in the Systems group
      const plain = [...c.querySelectorAll('[role="tab"]')].find((t) => t.textContent === 'Outlook');
      expect(plain, 'the tab that prints no list').toBeTruthy();
      await act(async () => { fireEvent.click(plain); });
      await waitFor(() => expect(plain.getAttribute('aria-selected')).toBe('true'));
      await waitFor(() => expect(c.querySelector('#overview-place'), 'the Overview\'s page has left').toBeNull());
      await act(async () => {});
      const sheet = c.querySelector('.lk-dr-frame .lk-sl-sheet');
      expect(sheet, 'the frame stands').not.toBeNull();
      // RE-AIMED AGAIN BY EDIT TABS 3, unit J6 (the chair's order of 04:19 UTC on 2026-12-19, by the owner's words "So every dossier page should have the section links in the bookmark as well", "And a common section link called Tabs which shoots it to the very top", "Tabs should be renamed to pages"): on a dossier page the list stands always, "Pages" alone where the page prints no part; was: the column alone in the sheet and no panel
      // RE-AIMED (the owner's words of 2026-12-25: "for each page in the dossier"): with no action the row stands with "Jump to" alone
      expect([...sheet.children].map((e) => e.className)).toEqual(['lk-dr-pin', 'lk-sl-jump', 'lk-dr-row__menu', 'lk-sl-column']);
      expect(sheet.querySelector(':scope > .lk-sl-jump').textContent).toBe('Jump to');
      expect([...c.querySelectorAll('.lk-dr .lk-sl-list a')].map((a) => a.textContent)).toEqual(['Pages']);
      expect(c.querySelector('.lk-dr__actions')).toBeNull();
    }, 120000);
  }
});

describe('OPEN AT REST, WITH "Hide" (T-26 point 2 (f)); ONE PANEL; NOTHING TO SHOW, NO PANEL', () => {
  // RE-AIMED BY BOX FOLDS 1 (the chair's N-96 signature for that unit): "Hide" is gone; "Jump to" folds the sections and writes the word.
  test('OPEN AT REST: Escape and a pick of an entry leave it standing; "Jump to" folds the sections and writes the word', async () => {
    const calls = device();
    const c = await mount(rail());
    await act(async () => { fireEvent.keyDown(document, { key: 'Escape' }); });
    await act(async () => { fireEvent.click(c.querySelector('.lk-dr .lk-sl-list a')); });
    expect(isOpen(c)).toBe(true);
    await act(async () => { fireEvent.click(head(c)); });
    expect(isOpen(c)).toBe(false);
    expect(calls.filter(([op, k]) => op !== 'get' && k === KEY)).toEqual([['set', KEY, 'sections']]);
  });
  test('A READER\'S PAGE WITH A LIST: the list alone in the panel, no action', async () => {
    device();
    const c = await mount(rail({ owner: false, n: 5 }));
    expect(c.querySelectorAll('.lk-dr .lk-sl-list a')).toHaveLength(6); // five sections and "Top" first (X-2 point 3 (b) (ii))
    expect(c.querySelector('.lk-dr__actions')).toBeNull();
    expect([...c.querySelectorAll('.lk-dr details[data-part] > summary')].map((s) => s.textContent), 'its one head line (BOX FOLDS 1, in place of the spoken "Show sections")').toEqual(['Jump to']);
  });
  // RE-AIMED BY EDIT TABS 3, unit J5 (R9 on a dossier page; the owner's words of 2026-12-19, "So every dossier page should have the
  // section links in the bookmark as well"): a reader's page of three heads now lists them; the page with no list prints no part
  // (was three heads).
  // RE-AIMED AGAIN BY EDIT TABS 3, unit J6 (the chair's order of 04:19 UTC on 2026-12-19, by the owner's words "So every dossier page should have the section links in the bookmark as well", "And a common section link called Tabs which shoots it to the very top", "Tabs should be renamed to pages"): on a dossier page the list stands always, "Pages" alone where the page prints no part; was: no panel, the column alone in the sheet
  test('A READER\'S PAGE THAT PRINTS NO PART AND HANDS NO ACTION: the panel holds "Pages" alone', async () => {
    device();
    const c = await mount(rail({ owner: false, n: 0 }));
    expect([...c.querySelectorAll('.lk-dr .lk-sl-list a')].map((a) => a.textContent)).toEqual(['Pages']);
    expect(c.querySelector('.lk-dr__actions')).toBeNull();
    // RE-AIMED (the owner's words of 2026-12-25: "for each page in the dossier"): with no action the row stands with "Jump to" alone
    expect([...c.querySelector('.lk-sl-sheet').children].map((e) => e.className)).toEqual(['lk-dr-pin', 'lk-sl-jump', 'lk-dr-row__menu', 'lk-sl-column']);
    expect(c.querySelector('.lk-sl-jump').textContent).toBe('Jump to');
  });
});
