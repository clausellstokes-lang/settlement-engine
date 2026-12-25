/** @vitest-environment jsdom */
// SITE-PAGE CREATE L: the one search of Create's "Institutions, services and trade" section (the owner's word of
// 2026-12-09 about 04:46 UTC). Its pin, tests/fixtures/sectionSearchBase.json, is the rows TODAY'S tree (934b5fc4d)
// showed with each text typed into each panel's own box, made by tools/sectionSearchMeasure.sh (never by hand).
import ROWS_TODAY from '../fixtures/searchIdeas/rowsToday.json';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { institutionsMatching, useInstitutionsMatchCount } from '../../src/components/InstitutionalGrid.jsx';
import { instServiceMapOf, servicesMatching, useServicesMatchCount } from '../../src/components/ServicesTogglePanel.jsx';
import { goodsMatching, goodsOfTier, useGoodsMatchCount } from '../../src/components/TradeDynamicsPanel.jsx';
import { goodNamePrinted } from '../../src/domain/display/goodNamesPrinted.js';
import { loadThemes } from '../../src/domain/search/searchIdeas.js';
import { useStore } from '../../src/store/index.js';
import { filterCatalogForMagic } from '../../src/domain/magicFilter.js';
import { selectCurrentCatalog } from '../../src/store/selectors.js';
import LayeredConfigurationPanel from '../../src/components/generate/LayeredConfigurationPanel.jsx';
import GenerateWizard from '../../src/components/GenerateWizard.jsx';
import { controlsOf, nameOf, notAChoice, openSections, requestOf, requests, rowOf } from '../helpers/createCensus.js';
import { houseNamePrinted, serviceNamePrinted } from '../../src/components/generate/formNames.js';
import EXPECTED from './createAdvancedCensus.expected.json';
import { track } from '../../src/lib/analytics.js';

// commit 2b's arms draw the section at a desk (or on a phone, for ruling (a)), the analytics spied for ruling (d)
const view = vi.hoisted(() => ({ mobile: false }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => view.mobile, getIsMobile: () => view.mobile }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(), Funnel: new Proxy({}, { get: () => vi.fn() }), EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

const PIN = JSON.parse(readFileSync(join(process.cwd(), 'tests/fixtures/sectionSearchBase.json'), 'utf8'));
// RE-AIMED 2026-12-25: one institution more offers a service, the Household levy (Muster, by b04432ed7a), so the services' whole list holds one row more than the pin's: 265 -> 266, and 874 -> 875 services
for (const { services } of Object.values(PIN.texts)) { services.bulk.forceAll += 1; services.bulk.excludeAll += 1; }
PIN.texts[''].services.rows.splice(PIN.texts[''].services.rows.indexOf('Household elder') + 1, 0, 'Household levy');
PIN.texts[''].services.serviceRows += 1;
PIN.texts[''].services.forcedPillRows += 1;
const TEXTS = Object.keys(PIN.texts);
// RE-AIMED (second pass, row 320): the lists print the names the town prints, and the search finds the printed names and
// lines beside the kept ones. The pin's rows are read by their printed names; MORE holds, by text, each row the printed name
// alone brings. The order (A to Z by the printed name) is held in formSaysWhatForgeDoes.test.jsx.
// RE-AIMED 2026-12-22 (RUN 2, rows 538, 1308 and 1309): the houses' lines are written anew, and four of them name the word now: the hiring hall's its guild, the
// two mills' and the state granary's their grain.
// SET TO THE NEW TRUTH 2026-12-25 (SEARCH IDEAS; the owner: "not just exact matching text but related text or ideas as well sorted
// appropriately by relevance"): the texts stay the pin's, and the rows each finds are those the site's one list search finds among the
// panel's own (searchWords.js; its order and its words are held in tests/domain/search/searchList.test.js and createSearchIdeas.test.jsx).
// What this file holds is unmoved: the counts, the folds, the groups, the buttons and the storage. A related row is none of the matches.
const FOUND = {
  institutions: (text) => Object.values(institutionsMatching(filterCatalogForMagic(selectCurrentCatalog(useStore.getState()) || {}, useStore.getState().config), text, 'all', {}, PIN.tier)).flatMap((rows) => Object.keys(rows)).map(houseNamePrinted),
  services: (text) => Object.entries(servicesMatching(instServiceMapOf(selectCurrentCatalog(useStore.getState())), text)).map(([key, m]) => houseNamePrinted(m.catalogNames[0] || key)),
  trade: (text) => goodsMatching(goodsOfTier(PIN.tier), text).map((g) => goodNamePrinted(g.name)),
};
const wantRows = (text, id) => (text ? FOUND[id](text) : PIN.texts[text][id].rows.map((n) => (id === 'trade' ? n : houseNamePrinted(n)))).sort();
const requiredNames = () => new Set(Object.values(selectCurrentCatalog(useStore.getState())).flatMap((rows) => Object.entries(rows).filter(([, def]) => def.required).map(([name]) => houseNamePrinted(name))));
const countWord = (n) => (n === 0 ? 'No matches' : n === 1 ? '1 match' : `${n} matches`);
const RELATED = '[data-related]';
const reset = () => useStore.setState({ institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {} });
const INITIAL = useStore.getState();
beforeAll(loadThemes);
beforeEach(() => { useStore.setState({ config: { ...useStore.getState().config, settType: PIN.tier } }); reset(); });
afterEach(() => { cleanup(); reset(); view.mobile = false; vi.mocked(track).mockClear(); });

function countsFor(query) {
  const out = {};
  function Probe() {
    out.institutions = useInstitutionsMatchCount(query);
    out.services = useServicesMatchCount(query);
    out.trade = useGoodsMatchCount(query);
    return null;
  }
  render(<Probe />);
  cleanup();
  return out;
}

describe('today\'s own rows (2026-12-25), written down: a newcomer that does not belong turns this red', () => {
  test.each(Object.keys(ROWS_TODAY.create))('%s', (text) => {
    expect(Object.fromEntries(FOLDS.map((id) => [id, wantRows(text, id)]))).toEqual(ROWS_TODAY.create[text]);
  });
});

describe('commit 2a: each fold\'s count comes from its panel\'s own filter', () => {
  test('for every text of the pin, each count equals the rows today\'s own box showed in the opened fold', () => {
    expect(TEXTS.length).toBeGreaterThan(5);
    const got = {}, want = {};
    for (const text of TEXTS) {
      got[text] = countsFor(text);
      want[text] = Object.fromEntries(['institutions', 'services', 'trade'].map((p) => [p, wantRows(text, p).length]));
    }
    expect(got).toEqual(want);
  });
});

// ---- commit 2b, THE SWITCH (SITE-PAGE CREATE M): one field on the section's line in place of the three boxes ----
const FIELD = 'Search this section';
const FOLDS = ['institutions', 'services', 'trade'];
const LABEL = { institutions: 'Institutions', services: 'Services', trade: 'Exports' };
const BAG = { institutions: 'institutionToggles', services: 'servicesToggles', trade: 'goodsToggles' };
const EXPAND = { institutions: ['Collapse all', 'Expand all'], services: ['Expand all'], trade: ['Expand all'] };
// Today's fold lines with no text, word for word (the mark, the title, the shut hint), read on today's tree.
const TODAY_LINE = { institutions: '▴Institutions', services: '▴Services', trade: '▴Exports' };

function drawSection() {
  useStore.setState({ ...INITIAL, settlement: null, wizardMode: 'advanced', config: { ...INITIAL.config, settType: PIN.tier },
    auth: { ...INITIAL.auth, tier: 'premium', role: 'user', user: { id: 'u1' } } }, true);
  reset();
  return render(<LayeredConfigurationPanel mode="advanced" showPlaceInRegion={false} />).container;
}
const foldOf = (c, id) => c.querySelector(`[data-section-id="${id}"]`);
const headOf = (c, id) => foldOf(c, id).querySelector('.sheet-fold-head');
const isOpen = (c, id) => headOf(c, id).getAttribute('aria-expanded') === 'true';
const typeText = (text) => act(() => { fireEvent.change(screen.getByRole('textbox', { name: FIELD }), { target: { value: text } }); });
const click = (el) => act(() => { fireEvent.click(el); });
const pressIn = (c, id, name) => click(within(foldOf(c, id)).getByRole('button', { name }));
const leafTexts = (c) => [...c.querySelectorAll('*')].filter((e) => e.children.length === 0).map((e) => e.textContent);
const bagSize = (bag) => Object.keys(useStore.getState()[bag]).length;
// the measure tool's own rowsOf (tools/sectionSearchMeasure.jsx), read inside one fold
function rowsOf(panel, c) {
  if (panel === 'trade') return [...new Set([...c.querySelectorAll('[role="button"][tabindex="0"]')].filter((row) => !row.closest(RELATED)).map((row) => leafTexts(row)[0]))];
  if (panel === 'services') {
    return [...c.querySelectorAll('button[aria-label]')].filter((b) => !b.closest(RELATED)).map((b) => b.getAttribute('aria-label'))
      .filter((l) => / services$/.test(l)).map((l) => l.replace(/ services$/, ''));
  }
  return [...c.querySelectorAll('[role="button"][title]')].filter((card) => !card.closest(RELATED)).map((card) => leafTexts(card)[0]);
}
const actionsOf = (c, id) => foldOf(c, id).querySelector('.sheet-fold-actions')?.textContent ?? null;
// SITE-PAGE CREATE T, cure (h) (E-42 point 4 (h)): "NOTHING IS STORED" IS PROVEN AS THE SUITE RUNS. Storage carries over
// between this file's tests, so each storage arm sets its own start (both storages emptied, one known pair seeded in each)
// and reads every name AND value of both storages, before and after.
const STORAGE_SEED = ['section-search-arm-seed', 'seeded by the arm'];
function storageStart() {
  for (const s of [localStorage, sessionStorage]) { s.clear(); s.setItem(STORAGE_SEED[0], STORAGE_SEED[1]); }
}
const storageNow = () => [localStorage, sessionStorage].map((s) => Object.fromEntries(Object.keys(s).sort().map((k) => [k, s.getItem(k)])));

describe('commit 2b, point (1): one field on the section\'s line', () => {
  test('at a desk: named, square strip field, seen with the folds shut, before the first fold in focus order', () => {
    const c = drawSection();
    const field = screen.getByRole('textbox', { name: FIELD });
    expect(field.getAttribute('placeholder')).toBe(`${FIELD}: blacksmith`);
    expect(field.closest('.cr-strip-search')?.parentElement?.className).toBe('cr-search');
    expect(FOLDS.map((id) => isOpen(c, id))).toEqual([false, false, false]);
    expect(field.compareDocumentPosition(headOf(c, 'institutions')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect([...c.querySelectorAll('[tabindex]')].filter((e) => Number(e.getAttribute('tabindex')) > 0)).toEqual([]);
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
    typeText('guild');
    expect(within(field.closest('.cr-strip-search')).getAllByRole('button', { name: 'Clear search' }).length).toBe(1);
  });
  test('on a phone (ruling (a)): the notice as today, no field', () => {
    view.mobile = true;
    drawSection();
    expect(screen.getByText('Open on a wider screen to force or exclude institutions, services and exports.')).toBeTruthy();
    expect(screen.queryByRole('textbox', { name: FIELD })).toBeNull();
    expect(document.querySelector('.cr-search')).toBeNull();
  });
});

// SITE-PAGE CREATE R, cure (k) (the owner's word, E-48 point 3, which reverses the lane's ruling (d)): under a text the
// bulk buttons read "Force shown", "Clear shown" and "Exclude shown" and act on the rows the text shows, so for a text
// the pin's whole-list figures give way to the rows shown, read from the pin's own figures (Institutions: the rows its
// Forced pill shows after a force, the houses a bulk button may change; Services: the services of the houses shown;
// Trade: the goods shown); with no text every figure is the pin's. The filter is put back at "All" before the Reset, so
// that "Reset" and "Exclude all" with no text act at rest, as the pin took them.
describe('commit 2b, point (2): typing filters all three lists at once, each by its own box\'s rule (the cross-tree pin)', () => {
  test('for every text of the pin: each fold\'s rows, its bulk buttons and its Forced pill equal today\'s own box', () => {
    const got = {}, want = {};
    for (const text of TEXTS) {
      const c = drawSection();
      if (text) typeText(text);
      got[text] = {}; want[text] = {};
      const [FORCE, RESET, EXCLUDE] = text ? BULK.shown : BULK.whole;
      for (const id of FOLDS) {
        if (!isOpen(c, id)) click(headOf(c, id));
        const fold = foldOf(c, id);
        for (const b of EXPAND[id]) pressIn(c, id, b);
        const rows = rowsOf(id, fold);
        const serviceRows = id === 'services' ? [...fold.querySelectorAll('.svc-card-row')].filter((r) => !r.closest(RELATED)).length : undefined;
        pressIn(c, id, FORCE); const forceAll = bagSize(BAG[id]);
        pressIn(c, id, 'Forced (' + (id === 'institutions' ? Object.values(useStore.getState()[BAG[id]]).filter((v) => v.require).length
          : fold.textContent.match(/Forced \((\d+)\)/)[1]) + ')');
        for (const b of EXPAND[id]) pressIn(c, id, b);
        const forcedPillRows = rowsOf(id, fold).length;
        pressIn(c, id, 'All');
        pressIn(c, id, RESET); const afterReset = bagSize(BAG[id]);
        pressIn(c, id, EXCLUDE); const excludeAll = bagSize(BAG[id]);
        pressIn(c, id, RESET);
        got[text][id] = { rows: [...rows].sort(), serviceRows, bulk: { forceAll, excludeAll, afterReset }, forcedPillRows };
        const p = PIN.texts[text][id];
        const rowsWanted = wantRows(text, id);
        const required = requiredNames();
        const menus = instServiceMapOf(selectCurrentCatalog(useStore.getState()));
        const services = Object.values(servicesMatching(menus, text)).reduce((n, m) => n + Object.keys(m.services).length, 0);
        // what a bulk button may change among the rows found: a house that is not required, every service of a menu, every good
        const changed = { institutions: rowsWanted.filter((n) => !required.has(n)).length, services, trade: rowsWanted.length }[id];
        want[text][id] = !text ? { rows: rowsWanted, serviceRows: p.serviceRows, bulk: p.bulk, forcedPillRows: p.forcedPillRows }
          : { rows: rowsWanted, serviceRows: id === 'services' ? services : undefined, bulk: { forceAll: changed, excludeAll: changed, afterReset: 0 }, forcedPillRows: id === 'institutions' ? changed : rowsWanted.length };
      }
      cleanup();
    }
    expect(got).toEqual(want);
  }, 600000);
});

describe('commit 2b, point (3): the folds while a text stands', () => {
  test('the count words; open with matches, shut with none; a hand choice holds; clearing returns each fold', () => {
    const c = drawSection();
    expect(FOLDS.map((id) => headOf(c, id).textContent)).toEqual(FOLDS.map((id) => TODAY_LINE[id]));
    expect(FOLDS.map((id) => actionsOf(c, id))).toEqual([null, null, null]);
    click(headOf(c, 'trade'));                       // the person opens Trade before any text
    typeText('guild');
    expect(FOLDS.map((id) => actionsOf(c, id))).toEqual(FOLDS.map((id) => countWord(wantRows('guild', id).length)));
    expect(FOLDS.map((id) => isOpen(c, id))).toEqual([true, true, true]);
    typeText('Temple');
    expect(FOLDS.map((id) => actionsOf(c, id))).toEqual(FOLDS.map((id) => countWord(wantRows('Temple', id).length)));
    expect(FOLDS.map((id) => isOpen(c, id))).toEqual([true, true, false]);
    click(headOf(c, 'services'));                    // shut by hand: it stays shut while the text changes
    typeText('guild');
    expect(FOLDS.map((id) => isOpen(c, id))).toEqual([true, false, true]);
    expect(headOf(c, 'services').textContent).toBe(`▴Services${countWord(wantRows('guild', 'services').length)}`);
    click(screen.getByRole('button', { name: 'Clear search' }));
    expect(FOLDS.map((id) => isOpen(c, id))).toEqual([false, false, true]);
    expect(FOLDS.map((id) => actionsOf(c, id))).toEqual([null, null, null]);
    click(headOf(c, 'trade'));
    expect(FOLDS.map((id) => headOf(c, id).textContent)).toEqual(FOLDS.map((id) => TODAY_LINE[id]));
    // "1 match": a text that one fold's own filter finds once (read from the pin's goods)
    const one = PIN.texts[''].trade.rows.find((g) => wantRows(g, 'trade').length === 1);
    typeText(one);
    expect(actionsOf(c, 'trade')).toBe('1 match');
  });
  test('ruling (d): a fold the search opens is not viewed; a person\'s opening click is, once', () => {
    const c = drawSection();
    typeText('guild');
    const viewed = () => vi.mocked(track).mock.calls.filter(([, p]) => p?.direction === 'expand').map(([, p]) => p.step_id);
    expect(viewed()).toEqual([]);
    click(headOf(c, 'trade')); click(headOf(c, 'trade'));
    expect(viewed()).toEqual(['trade']);
  });
});

describe('commit 2b, points (5) and (6): one search, not four; nothing stored', () => {
  test('no field inside any fold, opened by hand or by a text; one "Clear search"', () => {
    const c = drawSection();
    for (const id of FOLDS) click(headOf(c, id));
    expect(c.querySelectorAll('.cr-folds input').length).toBe(0);
    expect(FOLDS.map((id) => within(foldOf(c, id)).getAllByRole('button', { name: 'Force all' }).length)).toEqual([1, 1, 1]);
    for (const id of FOLDS) click(headOf(c, id));
    typeText('guild');
    expect(c.querySelectorAll('.cr-folds input').length).toBe(0);
    expect(screen.getAllByRole('button', { name: 'Clear search' }).length).toBe(1);
  });
  test('typing changes no name and no value in either browser storage, from a start the arm sets, and no field of the store', () => {
    storageStart();
    drawSection();
    const state = () => JSON.stringify(useStore.getState(), (_k, v) => (typeof v === 'function' ? undefined : v));
    const k0 = storageNow(), s0 = state();
    expect(k0.map((s) => s[STORAGE_SEED[0]])).toEqual([STORAGE_SEED[1], STORAGE_SEED[1]]);
    typeText('guild'); typeText('zzqx');
    expect(storageNow()).toEqual(k0);
    expect(state()).toBe(s0);
  });
});

// The request walk of the census (tests/helpers/createCensus.js `requests`, the census's own seat and draw) with a text
// standing in the one field. A text shows fewer rows and names some acts otherwise (a fold's line carries its count, a
// category's count is of its matches, Services' groups stand open so their rows walk without the group's path), so an
// act is matched to the census by its name with the path, the figures, the count words and the open state taken out:
// every request the walk makes with a text standing is one the census makes for that act, and an act that only a text
// shows ("Clear search", Services' group heads standing open) makes none. Run by name with CREATE_ADVANCED_REQUESTS=1, as the census's walk is.
// Commit 4 (SITE-PAGE CREATE O): with a text the Institutions categories that hold a match stand open too, so their heads
// read as the census's shut heads (the mark ▴ taken out like the path), and their cards are walked; SITE-PAGE CREATE S,
// cure (b): Trade's list the same. SITE-PAGE CREATE S, cure (m) (the chair's ruling of 01:11 UTC on 2026-12-12, E-71):
// every head that opens a list now says whether it is open, so the census itself walks into every category and both of
// Trade's lists and presses every card and good. So: (i) under a text EVERY CARD'S ACT IS MATCHED TO ITS CENSUS ROW BY
// NAME, ITS REQUEST EQUAL; (ii) THE ONLY ACTS A TEXT SHOWS THAT THE CENSUS DOES NOT HOLD are "Clear search" and the heads
// standing open (each a head the census opens shut, which the walk under a text presses open), EACH PROVED, on the form
// as the walk draws it, TO BE A HEAD THAT SAYS IT IS OPEN, AND EACH SENDING NOTHING.
const actName = (act) => act.split(' > ').pop().replace(/(No matches|\d+ match(es)?) pressed$/, ' pressed')
  .replace(/\d+/g, '').replace(/, collapse pressed$/, ', expand pressed').replace(/▾/g, '▴').replace(/▼ pressed$/, '▴ pressed');
const CARD = /^div\[role=button\] /;
// the control an act of the walk names (its kind and name, as the walk keys it), on a form drawn as the walk draws it
const controlNamed = (c, act) => controlsOf(c, { advanced: true })
  .find((el) => `${rowOf(el, { advanced: true }).kind} ${nameOf(el).slice(0, 80)}` === act.replace(/ pressed$/, ''));
const said = (row) => JSON.stringify({ request: row.request, forged: row.forged });
const WHOLE_OF = { 'button Force Shown pressed': 'Force all', 'button Reset Shown pressed': 'Clear', 'button Exclude Shown pressed': 'Exclude all' };
describe.skipIf(!process.env.CREATE_ADVANCED_REQUESTS)('commit 2b, point (6): the request for every choice, a text typed', () => {
  for (const tier of ['free', 'premium']) {
    test(`${tier}: with "guild" in the field, each act's request equals the census's for that act`, () => {
      const calls = [];
      const seat = { ...INITIAL, settlement: null, wizardMode: 'advanced', auth: { ...INITIAL.auth, tier, role: 'user', user: { id: 'u1' } },
        generateSettlement: async (...args) => { calls.push(args); return null; } };
      const restore = () => useStore.setState({
        config: seat.config, institutionToggles: seat.institutionToggles, categoryToggles: seat.categoryToggles,
        goodsToggles: seat.goodsToggles, servicesToggles: seat.servicesToggles, wizardMode: 'advanced', settlement: null,
      });
      const mount = () => {
        cleanup(); useStore.setState(seat, true);
        const c = render(<GenerateWizard isMobile={false} />).container;
        act(() => { fireEvent.change(within(c).getByRole('textbox', { name: FIELD }), { target: { value: 'guild' } }); });
        openSections(c, (b) => !notAChoice(b));
        return c;
      };
      const got = requests({ mount, getConfig: () => requestOf(useStore.getState()), restore, forged: () => calls,
        skip: (el) => notAChoice(el) || !!el.closest('.cr-modes'), depth: 1 });
      const census = new Map();
      for (const r of EXPECTED[tier].requests) census.set(actName(r.act), (census.get(actName(r.act)) || new Set()).add(said(r)));
      const cards = got.filter((row) => CARD.test(row.act));
      // SITE-PAGE CREATE R, cure (k): with the text standing the three bulk buttons read "... Shown" and act on the rows it
      // shows: each such press forges nothing and requests a part of what the census's whole-list press of one fold
      // requests, each key with the census's value, and for a force or an exclusion fewer keys than the whole list.
      const narrowed = got.filter((row) => WHOLE_OF[actName(row.act)]);
      const partOf = (row) => [...census.get(actName(`button ${WHOLE_OF[actName(row.act)]} pressed`))].map((said) => JSON.parse(said))
        .some((whole) => Object.entries(row.request).every(([k, v]) => JSON.stringify(whole.request[k]) === JSON.stringify(v))
          && (/Reset/.test(row.act) || (Object.keys(row.request).length > 0
            && Object.keys(row.request).length < Object.keys(whole.request).length)));
      expect(narrowed.length).toBe(9);
      expect(narrowed.filter((row) => row.forged || !partOf(row)).map((row) => row.act)).toEqual([]);
      expect(got.length).toBeGreaterThan(100);
      // (i) every card's act (a house, a service, a good) is its census row's by name, its request equal
      expect(cards.length).toBeGreaterThan(0);
      expect(['institutionToggles', 'servicesToggles', 'goodsToggles']
        .filter((bag) => !cards.some((row) => Object.keys(row.request).some((k) => k.startsWith(`${bag}.`))))).toEqual([]);
      expect(cards.filter((row) => !census.has(actName(row.act)) || !census.get(actName(row.act)).has(said(row))).map((row) => row.act)).toEqual([]);
      // every other act the census holds: its request is the census's for that act
      const odd = got.filter((row) => !cards.includes(row) && !narrowed.includes(row) && census.has(actName(row.act))
        && !census.get(actName(row.act)).has(said(row)));
      expect(odd.map((row) => row.act)).toEqual([]);
      // (ii) the acts the census does not hold: "Clear search", and heads that say, on the form as the walk draws it, that
      // they stand open; each sends nothing
      const unheld = got.filter((row) => !census.has(actName(row.act)) && !narrowed.includes(row));
      const drawn = mount();
      const notOpenHeads = unheld.filter((row) => row.act !== 'button Clear search pressed'
        && controlNamed(drawn, row.act)?.getAttribute('aria-expanded') !== 'true');
      expect(notOpenHeads.map((row) => row.act)).toEqual([]);
      expect(unheld.length).toBeGreaterThan(1);
      expect(unheld.filter((row) => said(row) !== said({ request: {} })).map((row) => row.act)).toEqual([]);
    }, 900000);
  }
});

// ---- commit 4 (SITE-PAGE CREATE O): WHILE A TEXT STANDS, A GROUP THAT HOLDS A MATCH STANDS OPEN ----
// The guarantee's points (7) to (12) of START-SITE-PAGE-CREATE-N.txt and the chair's rulings (A) and (C): a group is a
// category of Institutions or a house of Services. With a text, each panel draws only the groups that hold a
// match, so every group drawn stands open unless a person's hand (a press, Expand All, Collapse All) shut it while the
// text stands; emptying the text returns every group to how it stood before, a group the text hid included.
const GROUPED = ['institutions', 'services'];
const SVC_HEAD = / services$/;
function groupsOf(c, id) {
  const fold = foldOf(c, id);
  if (id === 'services') {
    return [...fold.querySelectorAll('button[aria-label]')].filter((b) => SVC_HEAD.test(b.getAttribute('aria-label')))
      .map((b) => ({ name: b.getAttribute('aria-label').replace(SVC_HEAD, ''), open: b.getAttribute('aria-expanded') === 'true', head: b }));
  }
  return [...fold.querySelectorAll('button')].filter((b) => /[▾▴]$/.test(b.textContent))
    .map((b) => ({ name: [...b.querySelectorAll('span')].find((s) => s.children.length === 0).textContent, open: b.textContent.endsWith('▾'), head: b }));
}
const openMap = (c, id) => Object.fromEntries(groupsOf(c, id).map((g) => [g.name, g.open]));
const headNamed = (c, id, name) => groupsOf(c, id).find((g) => g.name === name).head;
const shutOnes = (c, id) => groupsOf(c, id).filter((g) => !g.open).map((g) => g.name);
const openOnes = (c, id) => groupsOf(c, id).filter((g) => g.open).map((g) => g.name);
const clearText = () => click(screen.getByRole('button', { name: 'Clear search' }));

describe('commit 4, point (7): while a text stands, a group that holds a match stands open', () => {
  test('"guild": every group drawn in Institutions and in Services is open; every match the line counts is drawn', () => {
    const c = drawSection();
    typeText('guild');
    for (const id of GROUPED) {
      expect(groupsOf(c, id).length).toBeGreaterThan(1);
      expect(shutOnes(c, id)).toEqual([]);
    }
    for (const id of GROUPED) {
      const n = wantRows('guild', id).length;
      expect(n).toBeGreaterThan(5);
      expect(actionsOf(c, id)).toBe(countWord(n));
      expect(rowsOf(id, foldOf(c, id)).length).toBe(n);
    }
  });
});

describe('commit 4, point (8) and ruling (A): a person\'s hand wins while the text stands', () => {
  test('a press, Collapse All and Expand All each hold while the text changes', () => {
    const c = drawSection();
    typeText('guild');
    for (const id of GROUPED) {
      const [first, second] = groupsOf(c, id);
      click(first.head);                              // shut by hand
      expect(openMap(c, id)[first.name]).toBe(false);
      typeText('guil');                               // the text changes and stands
      expect(openMap(c, id)[first.name]).toBe(false);
      expect(openMap(c, id)[second.name]).toBe(true);
      pressIn(c, id, 'Collapse all');                 // every group then shown, shut
      expect(openOnes(c, id)).toEqual([]);
      const shutThen = groupsOf(c, id).map((g) => g.name);
      typeText('guild');
      expect(openOnes(c, id).filter((n) => shutThen.includes(n))).toEqual([]);  // 2026-12-25: a whole word may bring groups its beginning did not
      pressIn(c, id, 'Expand all');                   // every group then shown, open
      expect(shutOnes(c, id)).toEqual([]);
      click(headNamed(c, id, second.name));
      typeText('guil');
      expect(shutOnes(c, id)).toEqual([second.name]);
      typeText('guild');
    }
  });
  test('ruling (A), with no text: Expand All and Collapse All act as today, the Institutions panel\'s order of presses included', () => {
    const c = drawSection();
    click(headOf(c, 'institutions')); click(headOf(c, 'services'));
    expect(openOnes(c, 'institutions')).toEqual([]);
    pressIn(c, 'institutions', 'Expand all');         // today: opens nothing before a Collapse All
    expect(openOnes(c, 'institutions')).toEqual([]);
    pressIn(c, 'institutions', 'Collapse all');
    pressIn(c, 'institutions', 'Expand all');
    expect(shutOnes(c, 'institutions')).toEqual([]);
    const [a] = groupsOf(c, 'institutions');
    click(a.head);
    expect(shutOnes(c, 'institutions')).toEqual([a.name]);
    pressIn(c, 'institutions', 'Collapse all');
    expect(openOnes(c, 'institutions')).toEqual([]);
    click(headNamed(c, 'institutions', a.name));      // a header still opens its own section after Collapse All
    expect(openOnes(c, 'institutions')).toEqual([a.name]);
    pressIn(c, 'services', 'Expand all');
    expect(shutOnes(c, 'services')).toEqual([]);
    pressIn(c, 'services', 'Collapse all');
    expect(openOnes(c, 'services')).toEqual([]);
  });
});

describe('commit 4, point (9) and ruling (C): clearing the text returns every group to how it stood before', () => {
  test('a group opened by hand before the text, one the text hid, one shut by hand and Collapse All while it stood', () => {
    const c = drawSection();
    click(headOf(c, 'institutions')); click(headOf(c, 'services'));
    typeText('guild');
    const matched = Object.fromEntries(GROUPED.map((id) => [id, groupsOf(c, id).map((g) => g.name)]));
    clearText();
    const picks = {};
    for (const id of GROUPED) {
      const names = groupsOf(c, id).map((g) => g.name);
      picks[id] = { hit: names.find((n) => matched[id].includes(n)), miss: names.find((n) => !matched[id].includes(n)) };
      click(headNamed(c, id, picks[id].hit)); click(headNamed(c, id, picks[id].miss));
    }
    const before = Object.fromEntries(GROUPED.map((id) => [id, openMap(c, id)]));
    for (const id of GROUPED) expect(openOnes(c, id).sort()).toEqual([picks[id].hit, picks[id].miss].sort());
    typeText('guild');
    for (const id of GROUPED) {
      expect(groupsOf(c, id).map((g) => g.name)).toEqual(matched[id]);   // the text's groups; `miss` is hidden by it
      click(headNamed(c, id, picks[id].hit));
      expect(openMap(c, id)[picks[id].hit]).toBe(false);
      pressIn(c, id, 'Collapse all');
    }
    clearText();
    expect(Object.fromEntries(GROUPED.map((id) => [id, openMap(c, id)]))).toEqual(before);
    typeText('guild');                                // a new text: the hand's choices of the last one are forgotten
    for (const id of GROUPED) expect(shutOnes(c, id)).toEqual([]);
  });
});

describe('commit 4, points (10) and (12): a group the search opens is no one\'s choice; nothing stored moves', () => {
  test('no analytics call for a group opened by the text or pressed by hand', () => {
    const c = drawSection();
    const drawn = vi.mocked(track).mock.calls.length;   // the form's own mount call stands before any text
    typeText('guild');
    for (const id of GROUPED) { click(groupsOf(c, id)[0].head); pressIn(c, id, 'Collapse all'); pressIn(c, id, 'Expand all'); }
    clearText();
    expect(vi.mocked(track).mock.calls.slice(drawn)).toEqual([]);
  });
  test('typing, group presses and Expand All / Collapse All with a text change no name and no value in either browser storage, from a start the arm sets, and no field of the store', () => {
    storageStart();
    const c = drawSection();
    const state = () => JSON.stringify(useStore.getState(), (_k, v) => (typeof v === 'function' ? undefined : v));
    const k0 = storageNow(), s0 = state();
    expect(k0.map((s) => s[STORAGE_SEED[0]])).toEqual([STORAGE_SEED[1], STORAGE_SEED[1]]);
    typeText('guild');
    for (const id of GROUPED) { click(groupsOf(c, id)[0].head); pressIn(c, id, 'Collapse all'); pressIn(c, id, 'Expand all'); }
    typeText('zzqx'); clearText();
    expect(storageNow()).toEqual(k0);
    expect(state()).toBe(s0);
  });
});

// ---- SITE-PAGE CREATE Q, cure (a) (E-39 point 7 (a), E-42): THE RETURN HOLDS HOWEVER THE FOLD WAS SHUT ----
// What a person had open or chosen inside a fold (its groups, its filter, Trade's list) is as they left it when the
// text is emptied: whether the text shut the fold, a hand shut it while a text stood, or a text with no match in it only
// passed through. For each of the three panels: a group opened, a row forced, the filter "Forced (1)" pressed.
const pressedFilter = (c, id) => [...foldOf(c, id).querySelectorAll('[aria-pressed="true"]')].map((b) => b.textContent);
const tradeLists = (c) => [...foldOf(c, 'trade').querySelectorAll('.cr-goods-head')].map((b) => b.textContent.endsWith('▾'));
function insideOf(c, id) {
  if (!isOpen(c, id)) return { open: false };
  return { open: true, filter: pressedFilter(c, id), groups: id === 'trade' ? tradeLists(c) : openOnes(c, id) };
}
function chooseInside(c, id) {
  click(headOf(c, id));
  if (id === 'trade') click(foldOf(c, id).querySelector('.cr-goods-head'));
  else click(groupsOf(c, id)[0].head);
  // the first that stands allowed: a service left out unless pressed starts excluded, and may stand first by its kind (LISTS 2, Part 3)
  click([...foldOf(c, id).querySelectorAll(id === 'services' ? '.svc-card-row' : id === 'trade' ? '.cr-good' : '[role="button"][title]')]
    .find((r) => r.lastElementChild.textContent !== '✕ Excluded'));
  pressIn(c, id, 'Forced (1)');
}
describe('SITE-PAGE CREATE Q, cure (a): the return holds however the fold was shut', () => {
  for (const id of FOLDS) {
    test(`${LABEL[id]}: a text with no match, a hand's shut while a text stands, a text passed through: each returns the fold as left`, () => {
      const c = drawSection();
      chooseInside(c, id);
      const left = insideOf(c, id);
      expect(left.filter).toEqual(['Forced (1)']);
      expect(id === 'trade' ? left.groups : left.groups.length).toEqual(id === 'trade' ? [true] : 1);
      typeText('zzqx');                                   // no match in the fold: the text shuts it
      expect(isOpen(c, id)).toBe(false);
      clearText();
      expect(insideOf(c, id)).toEqual(left);
      typeText('guild');                                  // a match: open; then shut by hand while the text stands
      expect(isOpen(c, id)).toBe(true);
      click(headOf(c, id));
      clearText();
      expect(insideOf(c, id)).toEqual(left);
      typeText('x'); typeText('xy'); typeText('x'); typeText('');   // a text with no match only passed through
      expect(insideOf(c, id)).toEqual(left);
    });
  }
});

// ---- SITE-PAGE CREATE Q, cure (c) (E-42 point 2): THE COUNT ON A FOLD'S LINE IS OF WHAT THE FOLD THEN SHOWS ----
// The panel's filter and the text together, in the line's three forms. A fold is opened by the search wherever the text
// matches a row of it with its filter at "All", and shut by the search only where it matches none there: a fold whose
// pressed filter hides every match stands open, its filters in view with the pressed one marked.
const shownRows = (c, id) => { pressIn(c, id, 'Expand all'); return rowsOf(id, foldOf(c, id)).length; };
const firstRows = (c, id) => [...foldOf(c, id).querySelectorAll(id === 'services' ? '.svc-card-row' : id === 'trade' ? '.cr-good' : '[role="button"][title]')]
  .filter((r) => !r.closest(RELATED) && !/^(Required|From another size)/.test(r.getAttribute('title') || '') && r.lastElementChild.textContent !== '✕ Excluded');   // one left out unless pressed starts excluded (row 314); required and out-of-tier houses cycle otherwise
describe('SITE-PAGE CREATE Q, cure (c): the count is of what the fold shows; a filter never shuts the fold', () => {
  for (const id of FOLDS) {
    test(`${LABEL[id]}: "guild", one row forced and one excluded: under each filter the line equals the rows shown`, () => {
      const c = drawSection();
      typeText('guild');
      expect(isOpen(c, id)).toBe(true);
      pressIn(c, id, 'Expand all');
      click(firstRows(c, id)[0]);                                  // forced
      const second = firstRows(c, id)[1];
      click(second); click(second);                                // excluded
      const seen = {};
      for (const f of ['Forced (1)', 'Excluded (1)', 'All']) {
        pressIn(c, id, f);
        const n = shownRows(c, id);
        seen[f] = [actionsOf(c, id), n];
        expect(actionsOf(c, id)).toBe(n === 0 ? 'No matches' : n === 1 ? '1 match' : `${n} matches`);
      }
      expect(seen['Forced (1)'][1]).toBe(1);
      expect(seen['All'][1]).toBeGreaterThan(1);
    });
    test(`${LABEL[id]}: a filter that hides every match leaves the fold open, the filter pressed, the line "No matches"`, () => {
      const c = drawSection();
      click(headOf(c, id));
      pressIn(c, id, 'Forced (0)');                                // nothing forced: the filter shows nothing
      click(headOf(c, id));                                        // shut by hand with no text
      typeText('guild');                                           // matches under "All": the search opens the fold
      expect(isOpen(c, id)).toBe(true);
      expect(pressedFilter(c, id)).toEqual(['Forced (0)']);
      expect(actionsOf(c, id)).toBe('No matches');
      typeText('zzqx');                                            // no match under "All": the search shuts it
      expect(isOpen(c, id)).toBe(false);
    });
  }
});

// ---- SITE-PAGE CREATE R, cure (k) (the owner's word, E-48 point 3): THE THREE BULK BUTTONS ACT ON WHAT THE PANEL SHOWS ----
// Where a panel's list is narrowed, by the text, by a filter other than "All", or by both, "Force all", "Reset" and
// "Exclude all" act on the rows the panel then shows and on no other row, a row in a shut group counting as shown, and
// read "Force shown", "Clear shown" and "Exclude shown"; at rest they act on the whole list as before, in their own words.
// Each press below starts from rows whose state differs from the press's, so every row it may change does change: the
// rows it changed are then exactly the rows shown (a required house, which no bulk button changes, is not counted).
const BULK = { whole: ['Force all', 'Clear', 'Exclude all'], shown: ['Force shown', 'Clear shown', 'Exclude shown'] };
const stripWords = (c, id) => [...BULK.whole, ...BULK.shown]
  .filter((n) => within(foldOf(c, id)).queryAllByRole('button', { name: n }).length > 0);
const pill = (c, id, word) => click(within(foldOf(c, id)).getAllByRole('button').find((b) => b.textContent.startsWith(`${word} (`)));
function namesShown(c, id) {
  for (const b of EXPAND[id]) pressIn(c, id, b);
  const fold = foldOf(c, id);
  if (id === 'institutions') {
    const required = new Set(Object.values(selectCurrentCatalog(useStore.getState()))
      .flatMap((insts) => Object.entries(insts).filter(([, def]) => def.required).map(([name]) => houseNamePrinted(name))));
    return [...fold.querySelectorAll('div[role="button"]')].filter((r) => !r.closest(RELATED)).map((r) => leafTexts(r)[0]).filter((n) => !required.has(n)).sort();
  }
  if (id === 'services') return [...fold.querySelectorAll('.svc-card-row .cr-good-name')].filter((e) => !e.closest(RELATED)).map((e) => e.textContent).sort();
  return rowsOf('trade', fold).sort();
}
const NAME_OF_KEY = {
  institutions: (k) => houseNamePrinted(k.split('::')[2]),
  services: (k) => serviceNamePrinted(k.slice(k.indexOf('_service_') + '_service_'.length)),
  trade: (k) => k.slice(k.indexOf('_good_') + '_good_'.length),
};
// press one bulk button of the fold: the names of the rows whose state it changed, every other row left as it was
function pressChanged(c, id, name) {
  const before = { ...useStore.getState()[BAG[id]] };
  pressIn(c, id, name);
  const after = useStore.getState()[BAG[id]];
  return [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k])).map(NAME_OF_KEY[id]).sort();
}
describe('SITE-PAGE CREATE R, cure (k): the three bulk buttons act on what the panel shows', () => {
  for (const id of FOLDS) {
    test(`${LABEL[id]}: at rest, the whole list in today's words`, () => {
      const c = drawSection();
      click(headOf(c, id));
      expect(stripWords(c, id)).toEqual(BULK.whole);
      const want = PIN.texts[''][id].bulk;
      pressIn(c, id, 'Force all'); expect(bagSize(BAG[id])).toBe(want.forceAll);
      pressIn(c, id, 'Clear'); expect(bagSize(BAG[id])).toBe(want.afterReset);
      pressIn(c, id, 'Exclude all'); expect(bagSize(BAG[id])).toBe(want.excludeAll);
    });
    test(`${LABEL[id]}: under a text, each button changes exactly the rows that match`, () => {
      const c = drawSection();
      click(headOf(c, id));
      pressIn(c, id, 'Exclude all');                                // every row excluded: a row outside the text stays so
      typeText('guild');
      expect(stripWords(c, id)).toEqual(BULK.shown);
      const shown = namesShown(c, id);
      expect(shown.length).toBeGreaterThan(0);
      expect(pressChanged(c, id, 'Force shown')).toEqual(shown);
      expect(pressChanged(c, id, 'Clear shown')).toEqual(shown);
      expect(pressChanged(c, id, 'Exclude shown')).toEqual(shown);
      clearText();
      expect(stripWords(c, id)).toEqual(BULK.whole);
    });
    test(`${LABEL[id]}: under a filter, each button changes exactly the rows the filter shows`, () => {
      const c = drawSection();
      click(headOf(c, id));
      // THE GROUPS ARE SHUT AGAIN ONCE THEIR NAMES ARE READ (RUN 13, 2026-12-23: the case ran out of its time once): a row in a shut group counts
      // as shown, so the buttons are held to the same names, and no press is looked for among hundreds of open rows. The one button that shuts them
      // is found by its words, not by its role, for the same cause; the cases above press it by its role.
      const readAndShut = () => {
        const names = namesShown(c, id);
        const shut = [...foldOf(c, id).querySelectorAll('button')].filter((b) => b.textContent.trim() === 'Collapse all');
        expect(shut.length).toBe(1);
        click(shut[0]);
        return names;
      };
      const guildForced = () => { typeText('guild'); pressIn(c, id, 'Force shown'); clearText(); };
      pressIn(c, id, 'Exclude all');
      guildForced();
      pill(c, id, 'Forced');
      expect(stripWords(c, id)).toEqual(BULK.shown);
      let shown = readAndShut();
      expect(shown.length).toBeGreaterThan(0);
      expect(pressChanged(c, id, 'Exclude shown')).toEqual(shown);
      pressIn(c, id, 'All');
      guildForced();
      pill(c, id, 'Forced');
      expect(pressChanged(c, id, 'Clear shown')).toEqual(shown);
      pill(c, id, 'Excluded');
      shown = readAndShut();
      expect(shown.length).toBeGreaterThan(0);
      expect(pressChanged(c, id, 'Force shown')).toEqual(shown);
      pressIn(c, id, 'All');
      expect(stripWords(c, id)).toEqual(BULK.whole);
    });
    test(`${LABEL[id]}: under a text and a filter, each button changes exactly the rows both show`, () => {
      const c = drawSection();
      click(headOf(c, id));
      pressIn(c, id, 'Exclude all');
      pill(c, id, 'Excluded');
      typeText('guild');
      expect(stripWords(c, id)).toEqual(BULK.shown);
      const shown = namesShown(c, id);
      expect(shown.length).toBeGreaterThan(0);
      expect(pressChanged(c, id, 'Force shown')).toEqual(shown);
      pill(c, id, 'Forced');
      expect(namesShown(c, id)).toEqual(shown);
      expect(pressChanged(c, id, 'Exclude shown')).toEqual(shown);
      pill(c, id, 'Excluded');
      expect(namesShown(c, id)).toEqual(shown);
      expect(pressChanged(c, id, 'Clear shown')).toEqual(shown);
    });
  }
});

// ---- SITE-PAGE CREATE R, cures (f) and (j) (the owner's word, E-48 point 2; E-42 point 3 (f)) ----
// (f) THE TEXT IS MATCHED WITHOUT THE SPACES AT ITS ENDS, AND A RUN OF SPACES INSIDE IT COUNTS AS ONE; THE FIELD KEEPS
// WHAT WAS TYPED. (j) EVERY WORD, IN ANY ORDER: the text is cut into words at its spaces and a row matches when every word
// is found in what the row is searched by, in any order; a text of one word matches as before (the pin's nine texts are
// each one word, so the pin's figures are unmoved: the arms "commit 2a" and "point (2)").
const lineOf = (c, id) => actionsOf(c, id);
// two words that stand apart in a row of each fold, so that neither order is a phrase of it
const APART = { institutions: ['guild', 'assassins'], services: ['guild', 'assassins'], trade: ['goods', 'guild'] };
describe('SITE-PAGE CREATE R, cures (f) and (j): spaces at the ends, a run of spaces, and every word in any order', () => {
  test('(f) " guild", "guild " and "guild" count the same in each fold, and the field keeps what was typed', () => {
    const c = drawSection();
    const seen = {};
    for (const text of ['guild', ' guild', 'guild ', '  guild  ']) {
      typeText(text);
      expect(screen.getByRole('textbox', { name: FIELD }).value).toBe(text);
      seen[text] = FOLDS.map((id) => [lineOf(c, id), isOpen(c, id)]);
    }
    expect(seen[' guild']).toEqual(seen.guild);
    expect(seen['guild ']).toEqual(seen.guild);
    expect(seen['  guild  ']).toEqual(seen.guild);
    expect(seen.guild.map(([l]) => l)).toEqual(FOLDS.map((id) => countWord(wantRows('guild', id).length)));
    typeText('   ');                                            // a text of spaces is no text: every fold as at rest
    expect(screen.getByRole('textbox', { name: FIELD }).value).toBe('   ');
    expect(FOLDS.map((id) => [lineOf(c, id), isOpen(c, id)])).toEqual(FOLDS.map(() => [null, false]));
  });
  for (const id of FOLDS) {
    test(`${LABEL[id]}: two words that stand apart in a row match it in either order; a run of spaces counts as one`, () => {
      const [a, b] = APART[id];
      const c = drawSection();
      const lines = [];
      for (const text of [`${a} ${b}`, `${b} ${a}`, `${b}   ${a}`, ` ${a} ${b} `]) {
        typeText(text);
        expect(isOpen(c, id)).toBe(true);
        lines.push(lineOf(c, id));
      }
      expect(lines[0]).not.toBe('No matches');
      expect(new Set(lines).size).toBe(1);
      expect(rowsOf(id, foldOf(c, id)).length).toBeGreaterThan(0);
    });
    // SET TO THE NEW TRUTH 2026-12-25 (SEARCH IDEAS): a word that nothing knows is left out of a longer question, as everywhere on the site
    test(`${LABEL[id]}: two words of which one is no word at all find what the other finds; two such find nothing`, () => {
      const c = drawSection();
      typeText(APART[id][0]);
      const alone = lineOf(c, id);
      typeText(`${APART[id][0]} zzqx`);
      expect(lineOf(c, id)).toBe(alone);
      typeText('zzqx qqzv');
      expect(lineOf(c, id)).toBe('No matches');
      expect(isOpen(c, id)).toBe(false);
    });
    test(`${LABEL[id]}: under two words, one row forced and one excluded: under each filter the line equals the rows shown`, () => {
      const c = drawSection();
      typeText(id === 'trade' ? 'cloth zzqx' : 'town hall'); // set anew 2026-12-25 (SEARCH IDEAS): two words that find several rows of each list under its new search
      expect(isOpen(c, id)).toBe(true);
      pressIn(c, id, 'Expand all');
      click(firstRows(c, id)[0]);                                  // forced
      const second = firstRows(c, id)[1];
      click(second); click(second);                                // excluded
      const seen = {};
      for (const f of ['Forced (1)', 'Excluded (1)', 'All']) {
        pressIn(c, id, f);
        const n = shownRows(c, id);
        seen[f] = n;
        expect(lineOf(c, id)).toBe(n === 0 ? 'No matches' : n === 1 ? '1 match' : `${n} matches`);
      }
      expect(seen['Forced (1)']).toBe(1);
      expect(seen['All']).toBeGreaterThan(1);
    });
  }
});

// ---- SITE-PAGE CREATE R, cures (g) and (l) (E-42 point 3 (g); the owner's word, E-48 point 4) ----
// (g) AFTER "Clear search" THE FOCUS STANDS IN THE FIELD. (l) WITH A TEXT STANDING, ESCAPE IN THE FIELD EMPTIES IT AS
// "Clear search" DOES, THE FOCUS STAYS IN THE FIELD AND THE KEY GOES NO FURTHER; WITH THE FIELD EMPTY, ESCAPE IS LEFT
// ALONE. The return of cure (a) holds after Escape as after the button.
const fieldOf = () => screen.getByRole('textbox', { name: FIELD });
// press Escape in the field: whether the key went on past it (a listener on the document hears it, not prevented)
function escape() {
  let went = null;
  const hear = (e) => { if (e.key === 'Escape') went = !e.defaultPrevented; };
  document.addEventListener('keydown', hear);
  act(() => { fireEvent.keyDown(fieldOf(), { key: 'Escape', code: 'Escape' }); });
  document.removeEventListener('keydown', hear);
  return went === true;
}
describe('SITE-PAGE CREATE R, cures (g) and (l): the focus after a clear; Escape clears the field', () => {
  test('(g) "Clear search" pressed: the field empty, the focus in it', () => {
    drawSection();
    typeText('guild');
    const clear = screen.getByRole('button', { name: 'Clear search' });
    act(() => { clear.focus(); });
    click(clear);
    expect(fieldOf().value).toBe('');
    expect(document.activeElement).toBe(fieldOf());
  });
  test('(l) Escape with a text: the field empty, the focus in it, the key gone no further; with none: left alone', () => {
    const c = drawSection();
    act(() => { fieldOf().focus(); });
    typeText('guild');
    expect(isOpen(c, 'institutions')).toBe(true);
    expect(escape()).toBe(false);                                  // the key went no further
    expect(fieldOf().value).toBe('');
    expect(document.activeElement).toBe(fieldOf());
    expect(FOLDS.map((id) => isOpen(c, id))).toEqual([false, false, false]);
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
    expect(escape()).toBe(true);                                   // the field empty: Escape is left alone
    expect(document.activeElement).toBe(fieldOf());
  });
  for (const id of FOLDS) {
    test(`(l) ${LABEL[id]}: the return of cure (a) holds after Escape as after the button`, () => {
      const c = drawSection();
      chooseInside(c, id);
      const left = insideOf(c, id);
      typeText('zzqx');
      expect(isOpen(c, id)).toBe(false);
      escape();
      expect(insideOf(c, id)).toEqual(left);
      typeText('guild');
      click(headOf(c, id));
      escape();
      expect(insideOf(c, id)).toEqual(left);
    });
  }
});

// ---- SITE-PAGE CREATE S, cure (b) (E-42; START-SITE-PAGE-CREATE-Q.txt (b)): TRADE'S LIST IS A GROUP ----
// (MEND 1 (F5): one list, "Exports"; "Imports" was a second drawing of it.)
// Under a text, "Exports" opens where it holds a match (a good the list then shows), as every
// other group does: a person's hand (a press, Expand All, Collapse All) wins while the text stands, and emptying the text
// returns the list as it was left. That it opens after the key's paint is held in a browser
// (e2e/create-search-echo.spec.js): jsdom flushes deferred work inside `act`.
const listHead = (c, k) => foldOf(c, 'trade').querySelectorAll('.cr-goods-head')[k];
describe('SITE-PAGE CREATE S, cure (b): Trade\'s list is a group', () => {
  test('a text opens the list where it holds a match; the hand holds while it stands; the clear returns it as left', () => {
    for (const left of [false, true]) {
      const c = drawSection();
      click(headOf(c, 'trade'));
      expect([...foldOf(c, 'trade').querySelectorAll('.cr-goods-label')].map((l) => l.textContent)).toEqual(['Exports']);
      if (left) click(listHead(c, 0));                            // "Exports" opened by hand, or left shut
      expect(tradeLists(c)).toEqual([left]);
      typeText('guild');
      expect(actionsOf(c, 'trade')).toBe('2 matches');
      expect(tradeLists(c)).toEqual([true]);                      // it holds a match: open
      click(listHead(c, 0));                                      // shut by hand while the text stands
      typeText('guil');
      expect(tradeLists(c)).toEqual([false]);                     // the hand holds as the text changes
      pressIn(c, 'trade', 'Expand all');
      typeText('guild');
      expect(tradeLists(c)).toEqual([true]);
      pressIn(c, 'trade', 'Collapse all');
      expect(tradeLists(c)).toEqual([false]);                     // shut by hand again, so a remembered hand would show
      clearText();
      expect(tradeLists(c)).toEqual([left]);                      // as left before the text
      typeText('guild');                                          // a new text: the last one's hand is forgotten
      expect(tradeLists(c)).toEqual([true]);
      escape();
      expect(tradeLists(c)).toEqual([left]);
      cleanup();
    }
  });
  test('a list that holds no match stays shut: the filter hides every match, the fold open, its line "No matches"', () => {
    const c = drawSection();
    click(headOf(c, 'trade'));
    pressIn(c, 'trade', 'Forced (0)');
    typeText('guild');
    expect(isOpen(c, 'trade')).toBe(true);
    expect(actionsOf(c, 'trade')).toBe('No matches');
    expect(tradeLists(c)).toEqual([false]);
    pressIn(c, 'trade', 'All');
    expect(tradeLists(c)).toEqual([true]);
    clearText();
    expect(tradeLists(c)).toEqual([false]);
  });
});

// ---- SITE-PAGE CREATE S, cure (m) (the owner's word, E-48 point 5; the chair's ruling on its measure, E-71) ----
// A SCREEN READER IS TOLD WHAT THE EYE IS SHOWN. (i) Every head that opens a list says whether it is open (aria-expanded):
// Institutions' categories, Services' houses, Trade's list. (ii) Once the text has stood unchanged for
// half a second, one polite region that no eye sees says each fold's name with its count line, in the folds' order, in
// the page's own words; emptied when the text changes or is emptied, never written on a key.
const regionOf = (c) => c.querySelector('section[aria-labelledby="cr-constraints"] [aria-live="polite"]');
const heads = (c) => ({
  institutions: groupsOf(c, 'institutions').map((g) => [g.name, g.head.getAttribute('aria-expanded'), String(g.open)]),
  services: groupsOf(c, 'services').map((g) => [g.name, g.head.getAttribute('aria-expanded'), String(g.open)]),
  trade: [listHead(c, 0)].map((h) => [h.textContent, h.getAttribute('aria-expanded'), String(h.textContent.endsWith('▾'))]),
});
const misstated = (c) => Object.values(heads(c)).flat().filter(([, state, open]) => state !== open).map(([name, state]) => `${name}: ${state}`);
describe('SITE-PAGE CREATE S, cure (m): a screen reader is told what the eye is shown', () => {
  test('(i) every head that opens a list says whether it is open, shut and open, with and without a text', () => {
    const c = drawSection();
    for (const id of FOLDS) click(headOf(c, id));
    const h = heads(c);
    expect([h.institutions.length, h.services.length > 20, h.trade.length]).toEqual([11, true, 1]);
    expect(Object.values(h).flat().every(([, state]) => state === 'false')).toBe(true);   // every list shut at rest
    expect(misstated(c)).toEqual([]);
    for (const id of GROUPED) click(groupsOf(c, id)[0].head);
    click(listHead(c, 0));
    expect(Object.values(heads(c)).flat().filter(([, state]) => state === 'true').length).toBe(3);
    expect(misstated(c)).toEqual([]);
    typeText('guild');                                            // every group the text opens says so
    expect(Object.values(heads(c)).flat().filter(([, state]) => state === 'true').length).toBeGreaterThan(20);
    expect(misstated(c)).toEqual([]);
    pressIn(c, 'institutions', 'Collapse all');
    expect(misstated(c)).toEqual([]);
  });
  test('(ii) the counts, once the typing rests: two folds and none, in the page\'s words; nothing before the pause', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      const c = drawSection();
      expect(regionOf(c)).toBeNull();                             // at rest no region is drawn: the section's boxes stand
      const region = { get textContent() { return regionOf(c)?.textContent ?? ''; } };
      const rest = (ms) => act(() => { vi.advanceTimersByTime(ms); });
      typeText('g'); rest(400);
      expect(regionOf(c)).toBeNull();                             // set anew 2026-12-25 (SEARCH IDEAS): one letter asks nothing yet
      typeText('gr');
      expect([regionOf(c).className, regionOf(c).getAttribute('aria-live'), regionOf(c).textContent]).toEqual(['sr-only', 'polite', '']);
      rest(400);
      typeText('gra'); rest(400);
      typeText('grain');
      expect(region.textContent).toBe('');                        // nothing written while the keys come
      rest(499);
      expect(region.textContent).toBe('');
      rest(1);
      expect(region.textContent).toBe(`${FOLDS.map((id) => `${LABEL[id]}: ${actionsOf(c, id)}`).join('. ')}.`);
      expect(GROUPED.map((id) => actionsOf(c, id))).toEqual(GROUPED.map((id) => countWord(wantRows('grain', id).length)));   // the lines' own words
      typeText('grai'); typeText('grain');                        // back to the text that rested, at once: not on the key
      expect(region.textContent).toBe('');
      rest(500);
      expect(region.textContent).toMatch(new RegExp(`^Institutions: ${countWord(wantRows('grain', 'institutions').length)}\\.`));
      typeText('zzqx');
      expect(region.textContent).toBe('');                        // the text changed: emptied, not written
      rest(500);
      expect(region.textContent).toBe('Institutions: No matches. Services: No matches. Exports: No matches.');
      const one = PIN.texts[''].trade.rows.find((g) => wantRows(g, 'trade').length === 1);
      typeText(one); rest(500);
      expect(region.textContent).toMatch(/Exports: 1 match\.$/);
      clearText();
      expect(regionOf(c)).toBeNull();                             // gone with the text
      rest(1000);
      expect(region.textContent).toBe('');
      typeText('grain');                                          // the same text again: written only after its own pause
      expect(region.textContent).toBe('');
      rest(500);
      expect(region.textContent).toMatch(new RegExp(`^Institutions: ${countWord(wantRows('grain', 'institutions').length)}\\.`));
    } finally {
      vi.useRealTimers();
    }
  });
});

// ---- SITE-PAGE CREATE S, cure (d) (E-42 point 3 (d)): A GROUP THAT STANDS OPEN AND HOLDS A MATCH STAYS OPEN THROUGH THE KEY ----
// Held in a browser, in the frame of the first letter (e2e/create-search-echo.spec.js (3)). Here, what it does not reach:
// a list of Trade's that stood open but holds no match under the text (the filter hides every one) is not held open.
describe('SITE-PAGE CREATE S, cure (d): an open group is held only where it holds a match', () => {
  test('Trade: "Exports" opened by hand, a filter that hides every match, a text: the list shut', () => {
    const c = drawSection();
    click(headOf(c, 'trade'));
    click(listHead(c, 0));
    expect(tradeLists(c)).toEqual([true]);
    pressIn(c, 'trade', 'Forced (0)');
    typeText('guild');
    expect(isOpen(c, 'trade')).toBe(true);
    expect(tradeLists(c)).toEqual([false]);
    clearText();
    expect(tradeLists(c)).toEqual([true]);
  });
});
