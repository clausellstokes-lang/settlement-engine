/**
 * @vitest-environment jsdom
 *
 * sectionListLive.test.jsx: THE SECTION LIST AS A LIVE COMPONENT (LOOK FRAME 1, unit 1, the eighteenth chair, 2026-12-11).
 * The component `src/components/organic/SectionList.jsx` (its sheet `sectionList.css`) is the sample's script
 * (samples/look/LookSectionList.jsx) promoted to a part the app may import, MOUNTED BY NOTHING. This guard holds the laws R1
 * to R14 on it as tests/design/organicSectionList.test.jsx holds them on the F3 sample pages, law by law, with the same
 * words where a law has words, and arms the frame's two conditions (W-90): the third (THE DESK FORM FOLLOWS THE LIST'S OWN
 * CONTAINER, NOT THE WINDOW) and the fourth (THE ROW DOCKS UNDER WHATEVER HEADER THE PAGE HAS, BY ONE PROPERTY).
 *
 * The pages it is mounted on: (1) ECONOMICS' PROVING TWIN (src/components/organic/proving/EconomicsLedger.jsx) on the two
 * fixture towns, born as the twin's own guard births them, on the owner's page and on the players' page stamped at rest:
 * real section heads, and a section the players' page withholds; (2) every F3 sample page's column, exactly as the sample
 * prints it (Overview, People's group labels, Institutions' category runs: kinds the fixture towns' Economics lacks); (3)
 * pages built here by hand for the kinds no page holds (the edges of the rule of four and of the runs' rule).
 */
import React from 'react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { act } from 'react';
import { JSDOM } from 'jsdom';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import EconomicsLedger, { LEDGER_HEADS } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { headIn } from '../../src/design/organic/deviceChoices.js';
import { SectionHead, GroupLabel } from '../../src/components/organic/Devices.jsx';
import SectionList, { TOP_LABEL, TOP_HREF, LIST_MIN, RUN_MIN_CATEGORIES, RUN_MIN_HOUSES, entriesIn, headsIn, groupsIn, runsIn, markOf, downThePage } from '../../src/components/organic/SectionList.jsx';
import { LOOK_SAMPLES } from '../../src/components/organic/samples/look/registry.jsx';
import { MARK_SOURCE } from '../../src/components/organic/samples/look/LookSectionList.jsx';
import { FACE_STATES, pagesOf } from './lookPatternGuard.js';

const ROOT = process.cwd();
const SHEET_PATH = 'src/components/organic/sectionList.css';
const COMPONENT_PATH = 'src/components/organic/SectionList.jsx';
const CSS = readFileSync(resolve(ROOT, SHEET_PATH), 'utf-8');
const SOURCE = readFileSync(resolve(ROOT, COMPONENT_PATH), 'utf-8');
/** One rule's declarations, by its selector, read from the sheet (the first such rule). */
const block = (sel, css = CSS) => { const m = css.match(new RegExp(`(^|\\n)\\s*${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{([^}]*)\\}`)); return m ? m[2] : null; };
/** The desk form's rules: the one container query, whole. */
const DESK_AT = '@container lksl (min-width: 60rem) {';
const desk = () => { const at = CSS.indexOf(DESK_AT); return at < 0 ? '' : CSS.slice(at, CSS.indexOf('\n}\n', at) + 2); };

// ── the pages ────────────────────────────────────────────────────────────────────────────────────────────────────
const FIXTURE_TOWNS = [{ settType: 'city', seed: 'look-city' }, { settType: 'thorp', seed: 'look-thorp' }];
const saved = (s) => withPublicProse(s, composePublicProse(s));
const playersAtRest = (s) => projectShareVeil(toPublicSafe(saved(s)), writeShareVeil({}, []));
const STATES = {
  owner: { project: (s) => s, props: { publicDossier: false, playerView: false }, voices: 'owner' },
  players: { project: playersAtRest, props: { publicDossier: true, playerView: true }, voices: 'reader' },
};
const born = (settType, seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} });
/** The heads' own names, as a tab would hand them (the sample's registry hands the same: LEDGER_NAMES). */
const LEDGER_NAMES = Object.freeze(Object.fromEntries(Object.entries(LEDGER_HEADS).map(([id, n]) => [id, headIn(n)])));

/** The F3 sample pages, and what each prints: its column, its own list's entries, its nav's name. */
const F3 = ['look-f3-economics-city', 'look-f3-economics-thorp', 'look-f3-economics-players-city', 'look-f3-overview-city', 'look-f3-overview-thorp', 'look-f3-people-city', 'look-f3-people-thorp', 'look-f3-institutions-city', 'look-f3-institutions-thorp'];
const LISTED = ['look-f3-economics-city', 'look-f3-economics-players-city', 'look-f3-overview-city', 'look-f3-overview-thorp', 'look-f3-people-city', 'look-f3-institutions-city'];
const NAME = { economics: 'Economics', overview: 'Overview', people: 'NPCs', institutions: 'Institutions' };
const samplePage = (id) => new JSDOM(`<!doctype html><html><body>${renderToStaticMarkup(LOOK_SAMPLES.find((s) => s.id === id).render())}</body></html>`).window.document;
const f3Of = (id) => {
  const doc = samplePage(id);
  return {
    column: doc.querySelector('.lk-f3-column').innerHTML,
    entries: [...doc.querySelectorAll('nav.lk-f3-list a')].map((a) => [a.getAttribute('href'), a.textContent]),
    name: NAME[id.split('-')[2]],
    names: id.includes('economics') ? LEDGER_NAMES : null,
  };
};
const ColumnHtml = ({ html }) => <div dangerouslySetInnerHTML={{ __html: html }} />;

// ── the mount ────────────────────────────────────────────────────────────────────────────────────────────────────
const shim = () => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  if (!window.requestAnimationFrame) window.requestAnimationFrame = (f) => setTimeout(() => f(Date.now()), 0);
  if (!window.cancelAnimationFrame) window.cancelAnimationFrame = (id) => clearTimeout(id);
  window.HTMLElement.prototype.scrollIntoView = function () { window.intoView = this.id; }; // jsdom has none: recorded
};
async function mount(el) {
  let view;
  await act(async () => { view = render(el); });
  return view;
}
async function mountLedger(rec, state, names = LEDGER_NAMES) {
  const { props, voices } = STATES[state];
  return mount(
    <VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}>
      <SectionList name="Economics" names={names}><EconomicsLedger settlement={rec} narrativeNote={null} saveId={null} {...props} /></SectionList>
    </VoicesAudience>,
  );
}
// the section entries; the list's first entry "Top" (X-2 point 3 (b) (ii)) is read apart, by its own arm in R1
const listOf = (c) => [...c.querySelectorAll('nav.lk-sl-list li:not(.lk-sl-list__top) a')].map((a) => ({ href: a.getAttribute('href'), words: a.textContent, current: a.getAttribute('aria-current') }));
const frame = () => new Promise((r) => window.requestAnimationFrame(() => setTimeout(r, 0)));
const scrollTo = async (y) => { Object.defineProperty(window, 'scrollY', { configurable: true, value: y }); await act(async () => { window.dispatchEvent(new window.Event('scroll')); await frame(); }); };
/** The geometry jsdom does not lay out: each addressed element's top on the screen (by id), the row's foot at 41 px. */
function places(tops, { relative = false } = {}) {
  window.HTMLElement.prototype.getBoundingClientRect = function () {
    if (this.classList.contains('lk-sl-jump')) return { top: -11, bottom: 41, left: 0, right: 0, width: 0, height: 52 };
    const t = this.id && this.id in tops ? tops[this.id] - (relative ? window.scrollY : 0) : (this.id ? -3000 : 0);
    return { top: t, bottom: t + (this.id ? 20 : 0), left: 0, right: 0, width: 0, height: this.id ? 20 : 0 };
  };
}

// ── hand-built pages (P2): the kinds no fixture town and no sample page holds ───────────────────────────────────────
const Heads = ({ n, prefix = 'hand' }) => Array.from({ length: n }, (_, i) => <section key={i}><SectionHead id={`${prefix}-head-${i}`}>{`Head ${'abcdefgh'[i]}`}</SectionHead></section>);
const Groups = ({ n }) => Array.from({ length: n }, (_, i) => <div key={i} id={`hand-group-${i}`}><GroupLabel count={i + 2}>{`Group ${'abcdefgh'[i]}`}</GroupLabel></div>);
/** A roll of houses as Institutions' page prints them: a run's first card carries its address and its word. */
function Runs({ cats, perCat, fabric = 0 }) {
  const cards = [];
  cats.forEach((cat, c) => {
    for (let i = 0; i < perCat; i++) {
      const id = i === 0 ? `institutions-run-${cat.toLowerCase()}` : `dossier-institution-${c}-${i}`;
      cards.push(<section key={id} id={id} className="lk-entry lk-entry--keyed">{i === 0 && <div className="lk-entry__key">{cat}</div>}<div className="lk-entry__body"><p className="lk-entry__lead"><b>{`House ${c}.${i}`}</b></p></div></section>);
    }
  });
  const fab = Array.from({ length: fabric }, (_, i) => {
    const id = i === 0 ? 'institutions-run-fabric' : `dossier-institution-fabric-${i}`;
    return <section key={id} id={id} className="lk-entry"><div className="lk-entry__body"><p className="lk-entry__lead"><b>{`Fabric ${i}`}</b></p></div></section>;
  });
  return (
    <div className="lk-page" data-look-page="main">
      <div className="lk-inst-roll">{cards}</div>
      {fabric > 0 && <><h3 className="lk-group"><span className="lk-group__text">The fabric of the place</span></h3><div className="lk-inst-roll">{fab}</div></>}
    </div>
  );
}

/** THE RAIL'S PART (LOOK FRAME 6, unit R1), which carries the list: imported on demand, so a base without it reds arm by arm. */
let RailPart;
async function railPart() {
  if (RailPart !== undefined) return RailPart;
  const at = 'src/components/organic/DossierRail.jsx';
  try { RailPart = (await import(/* @vite-ignore */ `../../${at}`)).default; } catch { RailPart = null; }
  return RailPart;
}

beforeAll(() => { shim(); });
afterEach(() => { cleanup(); window.location.hash = ''; });

describe('THE SECTION LIST, LIVE: R1, R2, R9, R11, R12, R14 (what it reads) on Economics\' twin, the F3 pages and pages built by hand', () => {
  const towns = {};
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    await loadVoices();
    for (const t of FIXTURE_TOWNS) { const T = born(t.settType, t.seed); towns[t.settType] = { owner: STATES.owner.project(T), players: STATES.players.project(T) }; }
  }, 600000);

  test('R1 · an entry is the head\'s name without its figure, from the code\'s own name where it holds one; page order; one level; the row the same', async () => {
    const { container } = await mountLedger(towns.city.owner, 'owner');
    const list = listOf(container);
    expect(list.map((e) => e.words)).toEqual(['Income sources', 'Trade profile', 'Food security', 'Supply chains', 'Shadow economy']);
    const printed = [...container.querySelectorAll('.lk-sl-column h2.lk-sechead__text[id]')];
    expect(list.map((e) => e.href)).toEqual(printed.map((h) => `#${h.id}`));
    list.forEach((e, i) => {
      expect(printed[i].textContent.startsWith(e.words), `"${e.words}" is not the name "${printed[i].textContent}" prints`).toBe(true);
      expect(e.words).toBe(headIn(LEDGER_HEADS[e.href.slice(1)]));
      expect(e.words).not.toMatch(/\d|:|\(/); // anchored: the entries are asserted equal to their names on the lines above
    });
    expect(printed.map((h) => h.textContent).filter((w) => /\d/.test(w))).toEqual([expect.stringMatching(/^Supply chains \(\d+ active(?:, \d+ (?:stopped|short|trade dependent))*\)$/), expect.stringMatching(/^Shadow economy: \d+% of trade unrecorded$/)]);
    expect(container.querySelectorAll('nav.lk-sl-list ol ol, nav.lk-sl-list ul').length).toBe(0);
    expect(container.querySelector('nav.lk-sl-list').textContent).toBe(TOP_LABEL + list.map((e) => e.words).join(''));
    const top = container.querySelector('nav.lk-sl-list ol > li:first-child a');
    // RE-AIMED BY EDIT TABS 3, unit J5 (the owner's words of 2026-12-19, "And a common section link called Tabs which shoots it to the very top" and "Tabs should be renamed to pages"): the first entry reads "Pages" (was 'Top')
    expect([top.textContent, top.getAttribute('href'), top.getAttribute('aria-current')]).toEqual(['Pages', TOP_HREF, null]);
    // RE-AIMED (the owner's word of 2026-12-25 on the field "Jump to" of a small window, "remove it"): the list is the one place that names the sections; a list alone has no row
    expect(container.querySelectorAll('.lk-sl-jump, select').length).toBe(0);
  });

  test('R1, R2, R9, R12 · on every F3 page\'s column the live list is the sample\'s list, entry for entry, word for word', async () => {
    for (const id of F3) {
      const s = f3Of(id);
      const { container } = await mount(<SectionList name={s.name} names={s.names}><ColumnHtml html={s.column} /></SectionList>);
      expect(listOf(container).map((e) => [e.href, e.words]), id).toEqual(s.entries);
      expect(s.entries.length > 0, id).toBe(LISTED.includes(id));
      cleanup();
    }
  });

  test('R2 · the list follows the page as it changes: a section gone takes its entry with it; under four, no list and no row', async () => {
    const Page = ({ n }) => <div className="lk-page"><Heads n={n} /></div>;
    const view = await mount(<SectionList name="Hand"><Page n={5} /></SectionList>);
    expect(listOf(view.container).map((e) => e.href)).toEqual([0, 1, 2, 3, 4].map((i) => `#hand-head-${i}`));
    await act(async () => { view.rerender(<SectionList name="Hand"><Page n={4} /></SectionList>); });
    await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
    expect(listOf(view.container).map((e) => e.href)).toEqual([0, 1, 2, 3].map((i) => `#hand-head-${i}`));
    await act(async () => { view.rerender(<SectionList name="Hand"><Page n={3} /></SectionList>); });
    await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
    expect(view.container.querySelectorAll('nav.lk-sl-list, .lk-sl-jump, select').length).toBe(0);
    expect(view.container.querySelector('.lk-sl-sheet > .lk-sl-column')).not.toBeNull(); // the column stands, list or none
  });

  test('R9 · the rule of four, its edges built by hand: heads, then group labels, then category runs (four categories, twelve houses)', async () => {
    const cases = [
      ['four heads', <div className="lk-page"><Heads n={4} /></div>, 4],
      ['three heads', <div className="lk-page"><Heads n={3} /></div>, 0],
      ['three heads and four group labels: the labels', <div className="lk-page"><Heads n={3} /><Groups n={4} /></div>, 4],
      ['three heads and three group labels', <div className="lk-page"><Heads n={3} /><Groups n={3} /></div>, 0],
      ['four categories, twelve houses, the fabric: the runs and the fabric\'s label', <Runs cats={['Crafts', 'Defense', 'Economy', 'Magic']} perCat={3} fabric={2} />, 5],
      ['four categories, eleven houses', <Runs cats={['Crafts', 'Defense', 'Economy', 'Magic']} perCat={2} fabric={3} />, 0],
      ['three categories, fifteen houses', <Runs cats={['Crafts', 'Defense', 'Economy']} perCat={5} />, 0],
    ];
    for (const [what, page, n] of cases) {
      const { container } = await mount(<SectionList name="Hand">{page}</SectionList>);
      expect(listOf(container).length, what).toBe(n);
      expect(container.querySelectorAll('.lk-sl-jump').length, what).toBe(0); // RE-AIMED (the owner's word of 2026-12-25 on the field "Jump to" of a small window, "remove it"): no row for a list
      cleanup();
    }
    const { container } = await mount(<SectionList name="Hand"><div className="lk-page"><Heads n={3} /><Groups n={4} /></div></SectionList>);
    expect(listOf(container).map((e) => [e.href, e.words])).toEqual([0, 1, 2, 3].map((i) => [`#hand-group-${i}`, `Group ${'abcd'[i]}`])); // without its count
    cleanup();
    const runs = await mount(<SectionList name="Hand"><Runs cats={['Crafts', 'Defense', 'Economy', 'Magic']} perCat={3} fabric={2} /></SectionList>);
    expect(listOf(runs.container).map((e) => [e.href, e.words])).toEqual([['#institutions-run-crafts', 'Crafts'], ['#institutions-run-defense', 'Defense'], ['#institutions-run-economy', 'Economy'], ['#institutions-run-magic', 'Magic'], ['#institutions-run-fabric', 'The fabric of the place']]);
    expect([LIST_MIN, RUN_MIN_CATEGORIES, RUN_MIN_HOUSES]).toEqual([4, 4, 12]);
  });

  // RE-AIMED BY EDIT TABS 3, unit J5 (R9 on a dossier page; the owner's words of 2026-12-19, "So every dossier page should have the
  // section links in the bookmark as well"): the rail is the dossier's, where a page of three heads now lists them
  // (tests/ui/dossierSectionLinks.test.jsx); the page with no list prints no part. Was: "under four, no list", a page of three heads.
  // RE-AIMED AGAIN BY EDIT TABS 3, unit J6 (the chair's order of 04:19 UTC on 2026-12-19, by the owner's words "So every dossier page should have the section links in the bookmark as well", "And a common section link called Tabs which shoots it to the very top", "Tabs should be renamed to pages"): on a dossier page the list stands always, "Pages" alone where the page prints no part; was: a page of no part had no list, the rail and the row standing for actions alone, and with none, neither.
  test('R9 · IN THE RAIL (LOOK FRAME 6, unit R1): a page that prints no part lists "Pages" alone, with actions or without', async () => {
    const Rail = await railPart();
    expect(Rail, 'the rail\'s part is built').toBeTruthy();
    const page = <div className="lk-page"><Heads n={0} /></div>;
    const rowOf = (c) => [...c.querySelectorAll('.lk-sl-jump > details > summary')].map((s) => s.textContent);
    // The action handed is a standing one, Session mode: an action that prints nowhere would make this arm the same as the arm without (CURES AFTER 20, A1).
    const withActions = (await mount(<Rail name="Hand" save={{ id: 'look-save', aiData: {} }} handlers={{ onSessionMode: () => {} }} settlement={{ name: 'Dunham' }}>{page}</Rail>)).container;
    expect([...withActions.querySelectorAll('nav.lk-sl-list a')].map((a) => a.textContent)).toEqual([TOP_LABEL]);
    expect(withActions.querySelectorAll('.lk-dr, .lk-sl-jump').length, 'the rail and the row').toBe(2);
    expect(rowOf(withActions)).toEqual(['Jump to', 'Actions']);
    cleanup();
    const none = (await mount(<Rail name="Hand" save={null} handlers={{}} settlement={{ name: 'Dunham' }}>{page}</Rail>)).container;
    expect([...none.querySelectorAll('nav.lk-sl-list a')].map((a) => a.textContent)).toEqual([TOP_LABEL]);
    // RE-AIMED (the owner's words of 2026-12-25: "bring the jump to dropdown ... for each page in the dossier"): the row stands with "Jump to" alone. Was: no row
    expect(none.querySelectorAll('.lk-dr').length, 'the rail').toBe(1);
    expect(none.querySelectorAll('.lk-sl-jump').length, 'the row').toBe(1);
    expect(rowOf(none)).toEqual(['Jump to']);
  });

  test('R11 · the rule is general: on every look page the live readers find what the sample\'s readers find', () => {
    const PAGES = ['look-overview-city', 'look-overview-thorp', 'look-f2-economics-city', 'look-f2-economics-thorp', 'look-f2-economics-players-city', 'look-f2-economics-players-thorp', 'look-history-city', 'look-history-thorp', 'look-people-city', 'look-people-thorp', 'look-notes-city', 'look-notes-thorp', 'look-institutions-city-a', 'look-institutions-city-b', 'look-institutions-city-c', 'look-institutions-thorp-a', 'look-institutions-thorp-b', 'look-institutions-thorp-c'];
    for (const id of PAGES) {
      const main = samplePage(id).querySelector('.lk-ledger-page, [data-look-page="main"]');
      const heads = [...main.querySelectorAll('h2.lk-sechead__text')];
      expect(headsIn(main).map((h) => [h.id, h.words]), id).toEqual(heads.map((h) => [h.id, h.textContent]));
      expect(groupsIn(main).map((g) => g.id), id).toEqual([...main.querySelectorAll('[id] > h3.lk-group')].map((g) => g.parentElement.id));
      expect(runsIn(main).runs.map((r) => r.id), id).toEqual([...main.querySelectorAll('section[id^="institutions-run-"]')].map((c) => c.id));
    }
  });

  test('R12, R14 · Institutions: the city lists its eleven runs whether a run prints its word once (F3) or on every card (S2 form B); the thorp none', async () => {
    const WANT = ['Adventuring', 'Crafts', 'Criminal', 'Defense', 'Economy', 'Entertainment', 'Government', 'Infrastructure', 'Magic', 'Religious', 'The fabric of the place'];
    for (const [id, want] of [['look-f3-institutions-city', WANT], ['look-institutions-city-b', WANT], ['look-f3-institutions-thorp', []], ['look-institutions-thorp-b', []]]) {
      const doc = samplePage(id);
      const html = (doc.querySelector('.lk-f3-column') ?? doc.querySelector('[data-look-page="main"]').parentElement).innerHTML;
      const { container } = await mount(<SectionList name="Institutions"><ColumnHtml html={html} /></SectionList>);
      expect(listOf(container).map((e) => e.words), id).toEqual(want);
      for (const e of listOf(container)) expect(container.querySelector(e.href).matches('section.lk-entry'), `${id} ${e.href}`).toBe(true);
      cleanup();
    }
    const city = runsIn(samplePage('look-f3-institutions-city').querySelector('.lk-f3-column'));
    expect([city.houses, city.categories, city.runs.length]).toEqual([73, 10, 11]);
  });

  test('THE ENTRIES ARE THE READERS\' (entriesIn): heads with their names, else groups, else runs', () => {
    const main = samplePage('look-f2-economics-city').querySelector('.lk-ledger-page');
    expect(entriesIn(main, LEDGER_NAMES).map((e) => e.words)).toEqual(['Income sources', 'Trade profile', 'Food security', 'Supply chains', 'Shadow economy']);
  });
});

describe('THE SECTION LIST, LIVE: R3, R5, R10 (where it stands), the third and the fourth conditions', () => {
  test('R3 · THE THIRD CONDITION: the desk form follows the list\'s OWN CONTAINER, never the window; NO MARGIN AND NO COLUMN IS KEPT (the owner\'s word, 2026-12-14)', () => {
    expect(block('.lk-sl')).toMatch(/container: lksl \/ inline-size;/); // the list's own root is the query container
    const d = desk();
    expect(d.length).toBeGreaterThan(0);
    expect(d).toMatch(/\.lk-sl-sheet \{ --lk-sl-panel: 13rem; --lk-sl-gutter: [^}]*\}/); // the open panel's width, read by the rail; no track
    // anchored: the line above proves d holds the sheet's desk rule
    expect(CSS).not.toMatch(/grid/); // FIRST SCREEN 1: the sheet stays one block and the page's column takes its whole width
    expect(d).toMatch(/\.lk-sl-list \{[^}]*display: block;/);
    // THE PIN IS THE RAIL'S (LOOK FRAME 6, unit R1; the measure's (d)): the list's desk form stands in the rail's column and
    // pins nothing of its own (tests/ui/dossierRailLive.test.jsx holds the rail's pin)
    // anchored: the lines above prove d holds the list's desk rules
    expect(d).not.toMatch(/\.lk-sl-list \{[^}]*position: sticky/);
    // anchored: d is asserted above to hold the list's desk rules
    expect(d).not.toMatch(/\.lk-sl-column \{/); // the column is placed by no desk rule: it is the sheet's whole width
    expect(d).toMatch(/\.lk-sl-jump \{ display: none; \}/);
    // anchored: the desk rules are asserted inside the container query above; no rule anywhere asks the window's width
    expect(CSS).not.toMatch(/@media[^{]*width/);
    // anchored: the desk rules asserted above prove CSS is the list's sheet
    expect(CSS).not.toMatch(/\bvw\b|100vw/);
    expect(CSS.match(/@container/g)).toHaveLength(1);
    // Below the desk the list is hidden and the row shown (outside any query).
    expect(block('.lk-sl-list')).toBe(' display: none; ');
    // Nothing reaches the dossier's bar, and nothing reaches the kit's page where it carries a width of its own (P3).
    // anchored: the line above proves CSS holds the list's own rule
    expect(CSS).not.toMatch(/\.lk-bar|\.lk-page|max-width: none/);
  });

  test('R3 · a short page: no list, no row, the column in the sheet', async () => {
    const { container } = await mount(<SectionList name="Hand"><div className="lk-page"><Heads n={2} /></div></SectionList>);
    expect(container.querySelector('.lk-sl > .lk-sl-sheet > .lk-sl-column')).not.toBeNull();
    expect(container.querySelectorAll('nav.lk-sl-list, .lk-sl-jump, select').length).toBe(0);
  });

  // RE-AIMED (the owner's word of 2026-12-25 on the field "Jump to" of a small window, "remove it"): the row stands for what it is handed, "Actions", and holds nothing else
  test('R5 · narrower: one row for what it is handed, at the head of the tab, in the flow, docking alone under the header; opaque, one hairline; a head lands below it', async () => {
    const { container } = await mount(<SectionList name="Hand" more={<b>Actions</b>}><div className="lk-page"><Heads n={4} /></div></SectionList>);
    expect(container.querySelectorAll('select').length).toBe(0);
    expect(container.querySelector('.lk-sl-jump').textContent).toBe('Actions');
    expect(container.querySelector('.lk-sl-jump').nextElementSibling.className).toBe('lk-sl-column'); // at the head of the tab
    const r = block('.lk-sl-jump');
    expect(r).toMatch(/position: sticky; top: var\(--lk-sl-dock\);/);
    expect(r).toMatch(/height: var\(--lk-sl-row\);/);
    expect(r).toMatch(/background-color: var\(--_ground\);/);
    expect(r).toMatch(/border-bottom: 1px solid var\(--_hairline\);/);
    // LIFTED (the owner's words of 2026-12-25 on the space of a page): on a page with a search the row takes no line: what it moves up it gives back
    // under it, and at rest it has no ground, no rule and lets the presses beside its word through; docked, the rules above stand
    expect(block('.lk-sl-jump[data-lifted]')).toMatch(/margin-block: calc\(0px - var\(--lk-row-up\)\) calc\(var\(--lk-row-up\) - var\(--lk-sl-row\)\);/);
    expect(block('.lk-sl-jump[data-lifted]:not([data-docked])')).toMatch(/background-color: transparent; border-bottom-color: transparent; pointer-events: none;/);
    expect(block('.lk-sl .lk-sl-column [id]')).toMatch(/scroll-margin-top: calc\(var\(--lk-sl-dock\) \+ var\(--lk-sl-row\) \+ 0\.75rem\);/);
    expect(desk()).toMatch(/\.lk-sl \.lk-sl-column \[id\] \{ scroll-margin-top: calc\(var\(--lk-sl-dock\) \+ 0\.75rem\); \}/);
    // anchored: the sheet's positions are read whole; its two sticky ones (the row, the desk list) are counted here
    expect(CSS).not.toMatch(/position: fixed/);
    expect(CSS.match(/position: sticky/g)).toHaveLength(1); // the row; the desk list's pin moved to the rail (unit R1)
  });

  test('R5 · IN THE RAIL (LOOK FRAME 6, unit R1): the row holds two controls, "Jump to" then "Actions", where actions stand', async () => {
    const Rail = await railPart();
    expect(Rail, 'the rail\'s part is built').toBeTruthy();
    // RE-AIMED (CURES LOOK 4, unit (k)): the action handed was Share (was Export, now hidden while exports wait for launch)
    // RE-AIMED AGAIN (CURES AFTER 19, row 9; the chair's ruling of 2026-12-20): the share line left the page's bookmark (EDIT TABS 6 unit (c),
    // `e9741f017d`), so the action handed is Session mode, a line that still stands there. The row's shape asserted below is unchanged.
    const { container } = await mount(<Rail name="Hand" save={{ id: 'look-save', aiData: {} }} handlers={{ onSessionMode: () => {} }} settlement={{ name: 'Dunham' }}><div className="lk-page"><Heads n={4} /></div></Rail>);
    const row = container.querySelector('.lk-sl-jump');
    // RE-AIMED (the owner's words of 2026-12-25: "on the same row as action"): was "Actions" alone
    expect([...row.children].map((el) => el.matches('details') && el.querySelector('summary').textContent)).toEqual(['Jump to', 'Actions']);
  });

  test('R10 · THE FOURTH CONDITION: the header is ONE property, --lk-site-header, read in one place; unset, the product\'s header; then 0', () => {
    expect(block('.lk-sl')).toMatch(/--lk-sl-dock: var\(--lk-site-header, var\(--sf-header-h, 0px\)\);/);
    expect(CSS.match(/--lk-site-header/g)).toHaveLength(3); // the one read, and twice in the sheet's own comments
    expect(CSS.replace(/\/\*[\s\S]*?\*\//g, '').match(/--lk-site-header/g)).toHaveLength(1); // one read in the rules
    // anchored: the lines above prove CSS reads the header property once
    expect(CSS).not.toMatch(/--lk-site-header:/); // the list never declares the header: a page's header sets it
    // Every dock (each sticky top, each landing) is the one property's: no other length stands for a header.
    // RE-AIMED (2026-12-25): one `top` is no dock. The docked row's words stand lower within the row where the painted arrow's barb hangs over
    // them: that one rule, word for word, is set aside, and every other is read as before.
    const nudge = '.lk-sl-jump[data-docked] > * { position: relative; top: max(0px, calc(var(--sf-arrow-hang, 0px) * 0.345 - 1rem)); }';
    const whole = CSS.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(whole.split(nudge), 'the one rule under the barb').toHaveLength(2);
    const rules = whole.replace(nudge, '');
    for (const m of rules.matchAll(/(top|scroll-margin-top|max-height): ([^;]+);/g)) {
      expect(m[2], m[0]).toMatch(/var\(--lk-sl-dock\)/);
    }
    // anchored: the loop above proves rules holds the dock's reads
    expect(rules).not.toMatch(/--sf-header-h(?!, 0px\))/); // the product's header is read only as the fallback
    // The mark's foot is the dock's: the row's foot while it shows, else the sticky list's own top (the component).
    expect(SOURCE).toMatch(/const dock = dockEl \? parseFloat\(getComputedStyle\(dockEl\)\.top\) \|\| 0 : 0;/);
  });
});

describe('THE SECTION LIST, LIVE: R4, R6, R13 (the mark and the jump)', () => {
  const LONG = { 'hand-head-0': -900, 'hand-head-1': -300, 'hand-head-2': 400, 'hand-head-3': 900, 'hand-head-4': 1300 };
  const Long = () => <div className="lk-page"><Heads n={5} /><details id="hand-fold"><summary>Fold</summary><section><SectionHead id="hand-head-5">Head f</SectionHead></section></details></div>;
  beforeAll(() => { Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, get: () => 6000 }); });

  // RE-AIMED BY FIXES 4, unit (BK3) (the owner's word of about 18:02 UTC on 2026-12-19, "no bookmark ink blots at all", and the
  // twenty-third chair's order: "The current section gets NO visible mark"): the current entry is still marked as the reader scrolls
  // (`aria-current`), and the sheet draws nothing for it; it was the names' ink, bold
  test('R4 · the current section\'s entry is marked as the reader scrolls (aria-current), in the names\' ink, bold (FIXES 6, (BK4))', async () => {
    places(LONG);
    const { container } = await mount(<SectionList name="Hand" more={<b>Actions</b>}><div className="lk-page"><Heads n={5} /></div></SectionList>); // the row stands: its foot is the dock's
    await scrollTo(0);
    const current = () => listOf(container).filter((e) => e.current === 'location').map((e) => e.href);
    expect(current()).toEqual(['#hand-head-1']);
    places({ 'hand-head-0': -1500, 'hand-head-1': -900, 'hand-head-2': -50, 'hand-head-3': 50, 'hand-head-4': 900 });
    await scrollTo(0);
    expect(current()).toEqual(['#hand-head-3']); // 50 px is at or above the line: the dock's foot and 96 px
    for (const [top, want] of [[130, '#hand-head-4'], [137, '#hand-head-4'], [138, '#hand-head-3']]) {
      places({ 'hand-head-0': -2500, 'hand-head-1': -1900, 'hand-head-2': -1050, 'hand-head-3': -300, 'hand-head-4': top });
      await scrollTo(0);
      expect(current(), `the fifth head at ${top}`).toEqual([want]);
    }
    // RE-AIMED BY FIXES 6, (BK4) (the twenty-fourth chair's ruling of 00:48 UTC on 2026-12-20: the bold comes back exactly as merge 20
    // draws it, no ink blot with it): the sheet's one rule for the current entry is the names' ink, bold, and nothing more
    expect(CSS.match(/a\[aria-current\][^{]*\{[^}]*\}/g), 'the one rule of the sheet that names the current entry')
      .toEqual(['a[aria-current] { color: var(--_ink); font-weight: 700; }']);
    // anchored: the sheet is read whole; the current entry's one rule (asserted on the line above)
    expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsl|--_rubric|border-left|::before|box-shadow: (?!none)|border-radius: (?!0)/i);
  });

  test('R6 · each entry is a link to the head; it opens a shut fold and moves focus there; the pick holds where the jump left the page', async () => {
    places({});
    const { container } = await mount(<SectionList name="Hand"><Long /></SectionList>);
    await scrollTo(0);
    for (const a of container.querySelectorAll('nav.lk-sl-list li:not(.lk-sl-list__top) a')) expect(a.getAttribute('href')).toMatch(/^#hand-head-\d$/);
    const fold = container.querySelector('#hand-fold');
    expect(fold.open).toBe(false);
    await act(async () => { container.querySelector('nav.lk-sl-list a[href="#hand-head-5"]').click(); await new Promise((r) => setTimeout(r, 5)); });
    expect(fold.open).toBe(true);
    expect(document.activeElement).toBe(container.querySelector('#hand-head-5'));
    expect(window.location.hash).toBe('#hand-head-5');
    // RE-AIMED (the owner's word of 2026-12-25 on the field "Jump to" of a small window, "remove it"): the pick is a press of the list's own entry
    const choose = async (id) => { await act(async () => { container.querySelector(`nav.lk-sl-list a[href="#${id}"]`).click(); await new Promise((r) => setTimeout(r, 5)); }); };
    await choose('hand-head-2');
    expect(window.location.hash).toBe('#hand-head-2');
    expect(document.activeElement).toBe(container.querySelector('#hand-head-2'));
    const marked = () => container.querySelector('nav.lk-sl-list a[aria-current]').getAttribute('href');
    // The pick is marked at once and holds while the page stands where the jump left it; the first scroll after returns it.
    places({ 'hand-head-0': 100, 'hand-head-1': 600, 'hand-head-2': 1400, 'hand-head-3': 2200, 'hand-head-4': 3000, 'hand-head-5': 3800 }, { relative: true });
    await scrollTo(0);
    await choose('hand-head-2');
    expect(marked()).toBe('#hand-head-2');
    await scrollTo(700); expect(marked()).toBe('#hand-head-2'); // on its way: the jump's own motion
    await scrollTo(1400); expect(marked()).toBe('#hand-head-2'); // where the jump left it
    await scrollTo(1400); expect(marked()).toBe('#hand-head-2');
    await scrollTo(1100); expect(marked()).toBe('#hand-head-1'); // the first scroll after
    await choose('hand-head-4');
    await scrollTo(1000); expect(marked()).toBe('#hand-head-1'); // the other way: not the jump's
    await choose('hand-head-3');
    await scrollTo(1500); expect(marked()).toBe('#hand-head-3');
    await act(async () => { window.dispatchEvent(new window.Event('scrollend')); }); // the motion ended short of the head
    await scrollTo(1500); expect(marked()).toBe('#hand-head-3');
    await scrollTo(1540); expect(marked()).toBe('#hand-head-2');
    // NOT CARRIED, named for the chair (STATE, Step 0 row (3), R6): the sample's smooth move is a rule on the site's root.
    // anchored: the arms above prove CSS is the list's sheet that marks the heads
    expect(CSS.replace(/\/\*[\s\S]*?\*\//g, '')).not.toMatch(/scroll-behavior|(^|[\n,}])\s*(html|:root|body)\b|:has\(/);
  });

  test('R13 · the mark is the sample\'s one function, rule for rule: the live markOf answers as MARK_SOURCE\'s own characters over made layouts, and keeps laws (i) to (v)', () => {
    const sample = new Function(`return ${MARK_SOURCE}`)(); // the sample's characters, run as written (tests only)
    expect(SOURCE.match(/markOf\(/g).length).toBeGreaterThanOrEqual(2); // defined once, called by the component
    expect(SOURCE.match(/export function markOf\(/g)).toHaveLength(1);
    const desk = (heads, length, end = length - 120) => ({ screen: 900, foot: () => 41, heads, end, length });
    const phone = (heads, length, end = length - 160) => ({ screen: 844, foot: (y) => Math.max(23, 305 - y), heads, end, length });
    const LAYOUTS = {
      'a long page': desk([300, 2100, 4000, 5800, 7600], 9800),
      'a long page on a phone': phone([420, 2600, 5200, 7900, 10400], 13000),
      'a short last section': desk([300, 2400, 4600, 6900], 7300, 7180),
      'two short sections at the end': desk([300, 1900, 3600, 3900, 4100], 4400, 4300),
      'two short sections at the end, on a phone': phone([420, 2000, 3800, 4080, 4300], 4620, 4500),
      'a page shorter than two screens': desk([200, 520, 900, 1250], 1500, 1420),
      'a page shorter than two screens, on a phone': phone([330, 700, 1100, 1300], 1600, 1500),
      'a page that does not scroll': desk([120, 300, 560, 700], 900, 860),
    };
    const stretches = {};
    for (const [name, L] of Object.entries(LAYOUTS)) {
      const most = L.length - L.screen;
      const at = (y, pick = -1) => markOf(y, L.screen, L.length, L.heads, L.foot(y), pick);
      for (let y = 0; y <= Math.max(0, most); y += 4) for (const pick of [-1, 0, L.heads.length - 1]) {
        expect(at(y, pick), `${name} at ${y}, pick ${pick}`).toBe(sample(y, L.screen, L.length, L.heads, L.foot(y), pick));
      }
      if (most <= 0) { expect(at(0), name).toBe(0); L.heads.forEach((_, k) => expect(at(0, k), name).toBe(k)); continue; }
      const ys = []; for (let y = 0; y < most; y += y >= most - 2 * L.screen ? 8 : 40) ys.push(y); ys.push(most);
      const down = ys.map((y) => [y, at(y)]);
      down.forEach(([y, m], i) => i && expect(m >= down[i - 1][1], `${name}: backwards at ${y}`).toBe(true)); // (iii)
      for (const [y, m] of down) { // (i)
        const from = L.heads[m]; const to = m + 1 < L.heads.length ? L.heads[m + 1] : L.end;
        expect(Math.min(to, y + L.screen) - Math.max(from, y + L.foot(y)), `${name}: at ${y}`).toBeGreaterThanOrEqual(20);
      }
      expect(at(0), name).toBe(0); // (iv)
      expect(at(most), name).toBe(L.heads.length - 1);
      stretches[name] = L.heads.map((_, k) => { const s = down.filter(([, m]) => m === k).map(([y]) => y); return s.length ? s.at(-1) - s[0] : -1; });
      stretches[name].forEach((s, k) => expect(s, `${name}: entry ${k}`).toBeGreaterThanOrEqual(24)); // (ii)
      for (const [y] of down) L.heads.forEach((_, k) => expect(at(y, k)).toBe(k)); // (v)
    }
    expect(Object.keys(stretches)).toHaveLength(7);
    expect(markOf(0, 900, 9800, [0, 41 + 96], 41, -1)).toBe(1); // R is 96: a head 96 px under the dock's foot is marked
    expect(markOf(0, 900, 9800, [0, 41 + 97], 41, -1)).toBe(0); // 97 px under it is not
  });

  test('a page of two columns: the head beside the first one is never marked by reading down the page, and a press on its entry marks it', () => {
    const heads = downThePage([290, 413, 2048, 290]); // Words, Names, Delete; Ready texts beside Words
    expect(heads).toEqual([290, 413, 2048, Infinity]);
    const at = (y, pick = -1) => markOf(y, 900, 2900, heads, 41, pick);
    expect([at(0), at(500), at(2000)]).toEqual([0, 1, 2]);
    expect(at(0, 3)).toBe(3);
    expect(downThePage([300, Infinity, 2100, 3900])).toEqual([300, Infinity, 2100, 3900]); // a head the page does not hold moves nothing
  });
});

describe('THE SECTION LIST, LIVE: R7, R8 (what it is called, and where it is not)', () => {
  test('R7 · a named nav, aria-current on one entry; two lists, two names', async () => {
    const { container } = await mount(<><SectionList name="Economics"><div className="lk-page"><Heads n={4} prefix="a" /></div></SectionList><SectionList name="Overview"><div className="lk-page"><Heads n={4} prefix="b" /></div></SectionList></>);
    const navs = container.querySelectorAll('nav.lk-sl-list');
    expect([...navs].map((n) => n.getAttribute('aria-label'))).toEqual(['Economics', 'Overview']);
    for (const nav of navs) expect(nav.querySelectorAll('a[aria-current="location"]')).toHaveLength(1);
    // RE-AIMED (the owner's word of 2026-12-25 on the field "Jump to" of a small window, "remove it"): no select stands beside the two navs, and the sheet names one size
    expect(container.querySelectorAll('select')).toHaveLength(0);
    expect([...CSS.matchAll(/font-size: ([^;]+);/g)].map((m) => m[1])).toEqual(['var(--lk-t5)']);
    expect(block('.lk-sl')).toMatch(/--lk-t5: var\(--oc-type-uiS\);/); // the kit's ui step, never below the chrome floor
  });

  test('R8 · not printed; and MOUNTED BY NOTHING: no file of the app imports the component but the rail\'s part, which nothing mounts', () => {
    const print = CSS.slice(CSS.indexOf('@media print'));
    expect(print).toMatch(/\.lk-sl-list, \.lk-sl-jump \{ display: none !important; \}/);
    const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
    // LOOK FRAME 7, unit M3: the look samples' registry names the sheet's path as a literal, to inline the sheet into the rail
    // sample pages, which mount the rail's part (src/components/organic/samples/look/LookRailMount.jsx). That one literal in
    // that one file is set aside; an import of the component or of its sheet, there or anywhere, is still a user.
    const REGISTRY = join('components', 'organic', 'samples', 'look', 'registry.jsx');
    // CURES AFTER 19, row 9 (the chair's ruling of 2026-12-20): the Guide's map of what each word of a surface points to names the file as a
    // path STRING ('Pages' in components/guideControls.js, `1b7e966dc9`); it imports and mounts nothing, so that one literal in that one file is set aside.
    const GUIDE = join('components', 'guideControls.js'); // the map's own file since 2026-12-24
    const textOf = (p) => {
      const t = readFileSync(p, 'utf-8');
      if (p.endsWith(GUIDE)) return t.split("'src/components/organic/SectionList.jsx'").join('');
      return p.endsWith(REGISTRY) ? t.split("'src/components/organic/sectionList.css'").join('') : t;
    };
    const users = walk(resolve(ROOT, 'src')).filter((p) => /\.(jsx?|mjs|tsx?)$/.test(p) && !p.endsWith(join('organic', 'SectionList.jsx')))
      .filter((p) => /organic\/SectionList(\.jsx)?['"]|from '\.\/SectionList(\.jsx)?'|sectionList\.css/.test(textOf(p)));
    // the rail's part (LOOK FRAME 6, unit R1) carries the list, and nothing mounts the rail (tests/ui/dossierRailLive.test.jsx)
    expect(users.map((p) => p.slice(resolve(ROOT, 'src').length + 1))).toEqual([join('components', 'organic', 'DossierRail.jsx')]);
    // The app may not import the samples: the component imports none, and no copy of the sample's names is left in it.
    const code = SOURCE.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    expect(code).not.toMatch(/samples\/|LookSectionList|look-f3|lk-f3/); // anchored: its own imports are read below
    // RE-AIMED (the telemetry, 2026-12-23, the owner's order): a press on an entry is counted, so the list imports lib/usage.js.
    expect([...code.matchAll(/from '([^']+)'/g)].map((m) => m[1])).toEqual(['../../lib/usage.js', 'react', './Manuscript.jsx']);
    expect(code).toContain("import './sectionList.css';");
    // anchored: the lines above prove code is the list's module and imports its sheet
    expect(CSS.replace(/\/\*[\s\S]*?\*\//g, '')).not.toMatch(/lk-f3/);
  });
});

/**
 * R2, THE PLAYERS' ARM ON THE PATTERN'S MODULE (LOOK FRAME 4, unit A, the eighteenth chair, 2026-12-11; E-34, E-40 point 4
 * (ii), E-41). It replaces the arm of two states built here (the owner's page and the players' page at rest, stamped) with
 * every state of the module's table (tests/ui/lookPatternGuard.js), each built by the product's own roads, on Economics'
 * twin: HELD IN EVERY STATE, the list's entries are exactly the heads that page prints, in the page's order, each landing on
 * an address printed once, each in its head's own name; the row's options are the same; and no entry, no option, no
 * address and no word of the list or the row stands for a head the owner's page of the same town prints and that page
 * withholds. THE TIME OF THE GUARD (E-40 point 4 (ii); E-69 point 5 (e)): the whole table passed five minutes on this lane's
 * container (349.72 s, 347.29 s, 374.60 s, timed one after another by LOOK FRAME 4), so the guard is narrowed in the ruled
 * form. IN EVERY RUN: every state on both fixture towns; the hand-built pages (the arms above); every state on THE FIRST
 * THREE BIRTHS OF EACH SIZE, in the corpus's own order; and the two-state arm, the owner's page and the players' page at
 * rest, stamped, on all sixty. THE LONG RUN, the same arm over every state of all sixty and not a second piece of code, in
 * no gate: SECTION_LIST_LONG_RUN=1 npx vitest run tests/ui/sectionListLive.test.jsx
 */
const CORPUS_SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const CORPUS_PER_SIZE = 10; // the corpus of sixty births, in its own order (the families' guards' seeds)
/** THE RULE OF E-40 POINT 4 (ii), written in the guard: every state on the first three of each size, two on the rest. */
const LONG_RUN = process.env.SECTION_LIST_LONG_RUN === '1';
const EVERY_STATE_PER_SIZE = 3;
const TWO_STATES = Object.freeze(['the owner\'s page', 'players at rest, stamped']);
/** A birth as a save holds it (a plain copy: the module's roads read a saved row). */
const savedBirth = (settType, seed) => structuredClone(born(settType, seed));
async function ledgerPage(page) {
  return mount(
    <VoicesAudience value={{ audience: page.voices, settlement: page.record, customTraditions: [] }}>
      <SectionList name="Economics" names={LEDGER_NAMES}><EconomicsLedger settlement={page.record} narrativeNote={null} saveId={null} {...page.props} /></SectionList>
    </VoicesAudience>,
  );
}
/** One page: what the list and the row must hold there, against the heads it prints and the heads the owner's page prints. */
function listFaultsOn(container, ownerHeads) {
  const faults = [];
  const printed = [...container.querySelectorAll('.lk-sl-column h2.lk-sechead__text[id]')].map((h) => h.id);
  const want = printed.length >= LIST_MIN ? printed.map((i) => `#${i}`) : [];
  const list = listOf(container);
  if (JSON.stringify(list.map((e) => e.href)) !== JSON.stringify(want)) faults.push(`entries ${JSON.stringify(list.map((e) => e.href))}, the page's heads ${JSON.stringify(want)}`);
  if (container.querySelector('.lk-sl-jump, select')) faults.push('a row or a field stands beside the list'); // RE-AIMED (the owner's word of 2026-12-25 on the field "Jump to" of a small window, "remove it")
  for (const e of list) {
    const n = container.querySelectorAll(`[id="${e.href.slice(1)}"]`).length;
    if (n !== 1) faults.push(`${e.href} is printed ${n} times`);
    if (e.words !== LEDGER_NAMES[e.href.slice(1)]) faults.push(`${e.href} reads "${e.words}", its head's name "${LEDGER_NAMES[e.href.slice(1)]}"`);
  }
  const chrome = [...container.querySelectorAll('nav.lk-sl-list, .lk-sl-jump')];
  // case-blind, as the arm it replaces read the withheld words (the chair's amendment of unit A, 2026-12-12)
  const words = chrome.map((el) => el.textContent).join(' | ').toLowerCase();
  const values = chrome.flatMap((el) => [el, ...el.querySelectorAll('*')]).flatMap((el) => [...el.attributes].map((a) => a.value)).join(' | ').toLowerCase();
  for (const id of ownerHeads.filter((i) => !printed.includes(i))) {
    if (values.includes(id.toLowerCase())) faults.push(`withheld ${id}: its address stands in the list or the row`);
    const name = LEDGER_NAMES[id];
    if (name && (words.includes(name.toLowerCase()) || values.includes(name.toLowerCase()))) faults.push(`withheld ${id}: its words "${name}" stand in the list or the row`);
  }
  return { faults, printed };
}
/** Every state of the table for one town (the owner's page first, for the heads it prints): faults by state and face. */
async function listTableFaults(T, states = null) {
  const pages = await pagesOf(T, { vi, states });
  const out = []; const seen = new Set(); let ownerHeads = null; let withheld = 0;
  for (const p of pages) {
    const { container } = await ledgerPage(p);
    const { faults, printed } = listFaultsOn(container, ownerHeads ?? []);
    if (!p.players) ownerHeads = printed;
    else withheld += ownerHeads.filter((i) => !printed.includes(i)).length;
    seen.add(p.state);
    out.push(...faults.map((f) => `${p.state} / ${p.face}: ${f}`));
    cleanup();
  }
  return { faults: out, seen: [...seen], withheld };
}

describe('THE SECTION LIST, LIVE: R2, THE PLAYERS\' ARM ON THE PATTERN\'S MODULE (every state of the table)', () => {
  beforeAll(async () => { shim(); await loadGenerationLawPayloads(); await loadVoices(); }, 600000);

  test('each fixture town, the city and the thorp: every state of the table, the list is the page\'s heads and nothing the page withholds', async () => {
    const failures = [];
    // seed-loop: collected (each row's failure is caught and the whole list asserted once below; the park-debt arm, JOIN CURES 2)
    for (const town of FIXTURE_TOWNS.map((t) => t.settType)) {
      try {
        const t = FIXTURE_TOWNS.find((x) => x.settType === town);
        const { faults, seen, withheld } = await listTableFaults(savedBirth(t.settType, t.seed));
        expect(faults).toEqual([]);
        expect(seen).toEqual(FACE_STATES.map((s) => s.name)); // every state of the table was run
        if (town === 'city') expect(withheld, 'the city\'s players\' faces withhold the shadow economy').toBeGreaterThan(0);
      } catch (e) { failures.push(`${town}: ${e?.message ?? e}`); } finally { cleanup(); window.location.hash = ''; }
    }
    expect(failures).toEqual([]);
  }, 900000 * FIXTURE_TOWNS.length);

  test(`ten births of each size of the corpus: every state of the table on ${LONG_RUN ? 'all ten (THE LONG RUN)' : `the first ${EVERY_STATE_PER_SIZE}, the owner's and the players' page on the rest`}`, async () => {
    const failures = [];
    // seed-loop: collected (each row's failure is caught and the whole list asserted once below; the park-debt arm, JOIN CURES 2)
    for (const size of CORPUS_SIZES) {
      try {
        expect(TWO_STATES.every((n) => FACE_STATES.some((s) => s.name === n)), 'the two states are the table\'s').toBe(true);
        const all = []; let whole = 0;
        for (let i = 0; i < CORPUS_PER_SIZE; i++) {
          const seed = `f2-ledger-${size}-${i}`;
          const states = LONG_RUN || i < EVERY_STATE_PER_SIZE ? null : TWO_STATES;
          const { faults, seen } = await listTableFaults(savedBirth(size, seed), states);
          expect(seen, seed).toEqual(states ? [...states] : FACE_STATES.map((s) => s.name));
          if (!states) whole++;
          all.push(...faults.map((f) => `${seed}: ${f}`));
        }
        expect(whole, 'births run through every state').toBe(LONG_RUN ? CORPUS_PER_SIZE : EVERY_STATE_PER_SIZE);
        expect(all).toEqual([]);
      } catch (e) { failures.push(`${size}: ${e?.message ?? e}`); } finally { cleanup(); window.location.hash = ''; }
    }
    expect(failures).toEqual([]);
  }, 900000 * CORPUS_SIZES.length);
});
