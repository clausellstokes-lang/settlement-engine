/** @vitest-environment jsdom */
// SITE-PAGE CREATE L: the one search of Create's "Institutions, services and trade" section (the owner's word of
// 2026-12-09 about 04:46 UTC). Its pin, tests/fixtures/sectionSearchBase.json, is the rows TODAY'S tree (934b5fc4d)
// showed with each text typed into each panel's own box, made by tools/sectionSearchMeasure.sh (never by hand).
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { useInstitutionsMatchCount } from '../../src/components/InstitutionalGrid.jsx';
import { useServicesMatchCount } from '../../src/components/ServicesTogglePanel.jsx';
import { useGoodsMatchCount } from '../../src/components/TradeDynamicsPanel.jsx';
import { useStore } from '../../src/store/index.js';
import LayeredConfigurationPanel from '../../src/components/generate/LayeredConfigurationPanel.jsx';
import GenerateWizard from '../../src/components/GenerateWizard.jsx';
import { notAChoice, openSections, requestOf, requests } from '../helpers/createCensus.js';
import EXPECTED from './createAdvancedCensus.expected.json';
import { track } from '../../src/lib/analytics.js';

// commit 2b's arms draw the section at a desk (or on a phone, for ruling (a)), the analytics spied for ruling (d)
const view = vi.hoisted(() => ({ mobile: false }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => view.mobile, getIsMobile: () => view.mobile }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(), Funnel: new Proxy({}, { get: () => vi.fn() }), EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

const PIN = JSON.parse(readFileSync(join(process.cwd(), 'tests/fixtures/sectionSearchBase.json'), 'utf8'));
const TEXTS = Object.keys(PIN.texts);
const reset = () => useStore.setState({ institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {} });
const INITIAL = useStore.getState();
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

describe('commit 2a: each fold\'s count comes from its panel\'s own filter', () => {
  test('for every text of the pin, each count equals the rows today\'s own box showed in the opened fold', () => {
    expect(TEXTS.length).toBeGreaterThan(5);
    const got = {}, want = {};
    for (const text of TEXTS) {
      got[text] = countsFor(text);
      want[text] = Object.fromEntries(['institutions', 'services', 'trade'].map((p) => [p, PIN.texts[text][p].rows.length]));
    }
    expect(got).toEqual(want);
  });
});

// ---- commit 2b, THE SWITCH (SITE-PAGE CREATE M): one field on the section's line in place of the three boxes ----
const FIELD = 'Search institutions, services and goods';
const FOLDS = ['institutions', 'services', 'trade'];
const LABEL = { institutions: 'Institutions', services: 'Available Services', trade: 'Trade Dynamics' };
const BAG = { institutions: 'institutionToggles', services: 'servicesToggles', trade: 'goodsToggles' };
const EXPAND = { institutions: ['Collapse All', 'Expand All'], services: ['Expand All'], trade: ['Expand All'] };
// Today's fold lines with no text, word for word (the mark, the title, the shut hint), read on today's tree.
const TODAY_LINE = { institutions: '▸InstitutionsForce or forbid', services: '▸Available ServicesGuarantee or forbid', trade: '▸Trade DynamicsExports & imports' };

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
  if (panel === 'trade') return [...new Set([...c.querySelectorAll('[role="button"][tabindex="0"]')].map((row) => leafTexts(row)[0]))];
  if (panel === 'services') {
    return [...c.querySelectorAll('button[aria-label]')].map((b) => b.getAttribute('aria-label'))
      .filter((l) => / services, (expand|collapse)$/.test(l)).map((l) => l.replace(/ services, (expand|collapse)$/, ''));
  }
  return [...c.querySelectorAll('[role="button"][title]')].map((card) => leafTexts(card)[0]);
}
const actionsOf = (c, id) => foldOf(c, id).querySelector('.sheet-fold-actions')?.textContent ?? null;

describe('commit 2b, point (1): one field on the section\'s line', () => {
  test('at a desk: named, square strip field, seen with the folds shut, before the first fold in focus order', () => {
    const c = drawSection();
    const field = screen.getByRole('textbox', { name: FIELD });
    expect(field.getAttribute('placeholder')).toBe(FIELD);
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
    expect(screen.getByText('Hard constraints are best set on desktop')).toBeTruthy();
    expect(screen.queryByRole('textbox', { name: FIELD })).toBeNull();
    expect(document.querySelector('.cr-search')).toBeNull();
  });
});

describe('commit 2b, point (2): typing filters all three lists at once, each by its own box\'s rule (the cross-tree pin)', () => {
  test('for every text of the pin: each fold\'s rows, its bulk buttons and its Forced pill equal today\'s own box', () => {
    const got = {}, want = {};
    for (const text of TEXTS) {
      const c = drawSection();
      if (text) typeText(text);
      got[text] = {}; want[text] = {};
      for (const id of FOLDS) {
        if (!isOpen(c, id)) click(headOf(c, id));
        const fold = foldOf(c, id);
        for (const b of EXPAND[id]) pressIn(c, id, b);
        const rows = rowsOf(id, fold);
        const serviceRows = id === 'services' ? fold.querySelectorAll('.svc-card-row').length : undefined;
        pressIn(c, id, 'Force All'); const forceAll = bagSize(BAG[id]);
        pressIn(c, id, 'Forced (' + (id === 'institutions' ? Object.values(useStore.getState()[BAG[id]]).filter((v) => v.require).length
          : fold.textContent.match(/Forced \((\d+)\)/)[1]) + ')');
        for (const b of EXPAND[id]) pressIn(c, id, b);
        const forcedPillRows = rowsOf(id, fold).length;
        pressIn(c, id, 'Reset'); const afterReset = bagSize(BAG[id]);
        pressIn(c, id, 'Exclude All'); const excludeAll = bagSize(BAG[id]);
        pressIn(c, id, 'Reset');
        got[text][id] = { rows, serviceRows, bulk: { forceAll, excludeAll, afterReset }, forcedPillRows };
        const p = PIN.texts[text][id];
        want[text][id] = { rows: p.rows, serviceRows: p.serviceRows, bulk: p.bulk, forcedPillRows: p.forcedPillRows };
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
    expect(FOLDS.map((id) => actionsOf(c, id))).toEqual(['28 matches', '23 matches', '2 matches']);
    expect(FOLDS.map((id) => isOpen(c, id))).toEqual([true, true, true]);
    typeText('Temple');
    expect(FOLDS.map((id) => actionsOf(c, id))).toEqual(['No matches', '3 matches', 'No matches']);
    expect(FOLDS.map((id) => isOpen(c, id))).toEqual([false, true, false]);
    click(headOf(c, 'services'));                    // shut by hand: it stays shut while the text changes
    typeText('guild');
    expect(FOLDS.map((id) => isOpen(c, id))).toEqual([true, false, true]);
    expect(headOf(c, 'services').textContent).toBe('▸Available ServicesGuarantee or forbid23 matches');
    click(screen.getByRole('button', { name: 'Clear search' }));
    expect(FOLDS.map((id) => isOpen(c, id))).toEqual([false, false, true]);
    expect(FOLDS.map((id) => actionsOf(c, id))).toEqual([null, null, null]);
    click(headOf(c, 'trade'));
    expect(FOLDS.map((id) => headOf(c, id).textContent)).toEqual(FOLDS.map((id) => TODAY_LINE[id]));
    // "1 match": a text that one fold's own filter finds once (read from the pin's goods)
    const one = PIN.texts[''].trade.rows.find((g) => PIN.texts[''].trade.rows.filter((h) => h.toLowerCase().includes(g.toLowerCase())).length === 1);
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
    expect(FOLDS.map((id) => within(foldOf(c, id)).getAllByRole('button', { name: 'Force All' }).length)).toEqual([1, 1, 1]);
    for (const id of FOLDS) click(headOf(c, id));
    typeText('guild');
    expect(c.querySelectorAll('.cr-folds input').length).toBe(0);
    expect(screen.getAllByRole('button', { name: 'Clear search' }).length).toBe(1);
  });
  test('typing changes no browser storage key and no field of the store', () => {
    drawSection();
    const keys = () => [Object.keys(localStorage).sort(), Object.keys(sessionStorage).sort()];
    const state = () => JSON.stringify(useStore.getState(), (_k, v) => (typeof v === 'function' ? undefined : v));
    const k0 = keys(), s0 = state();
    typeText('guild'); typeText('zzqx');
    expect(keys()).toEqual(k0);
    expect(state()).toBe(s0);
  });
});

// The request walk of the census (tests/helpers/createCensus.js `requests`, the census's own seat and draw) with a text
// standing in the one field. A text shows fewer rows and names some acts otherwise (a fold's line carries its count, a
// category's count is of its matches, Services' groups stand open so their rows walk without the group's path), so an
// act is matched to the census by its name with the path, the figures, the count words and the open state taken out:
// every request the walk makes with a text standing is one the census makes for that act, and an act that only a text
// shows ("Clear search", Services' group heads standing open) makes none. Run by name with CREATE_ADVANCED_REQUESTS=1, as the census's walk is.
const actName = (act) => act.split(' > ').pop().replace(/(No matches|\d+ match(es)?) pressed$/, ' pressed')
  .replace(/\d+/g, '').replace(/, collapse pressed$/, ', expand pressed').replace(/▾/g, '▸');
const said = (row) => JSON.stringify({ request: row.request, forged: row.forged });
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
      const odd = got.filter((row) => (census.has(actName(row.act))
        ? !census.get(actName(row.act)).has(said(row)) : said(row) !== said({ request: {} })));
      expect(got.length).toBeGreaterThan(100);
      // acts only a text shows: "Clear search", and Services' group heads (open with a text, so the walk presses them;
      // with none it opens them to walk their rows, recording no press of their own); each must request nothing (odd)
      expect(got.filter((row) => !census.has(actName(row.act))).map((r) => r.act)
        .filter((act) => act !== 'button Clear search pressed' && !/ services, collapse pressed$/.test(act))).toEqual([]);
      expect(odd).toEqual([]);
    }, 900000);
  }
});
