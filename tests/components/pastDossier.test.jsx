/** @vitest-environment jsdom */
/**
 * pastDossier.test.jsx: THE MAKER'S DOSSIER DRAWN FROM ONE STATE (VERSIONS, 2026-12-24; dossier/PastDossier.jsx). Five guarantees:
 *   1. TODAY IS NOWHERE ON IT. The store is filled with a word of today in every slot a page could read, and no page and no search of the past
 *      dossier prints it; the names of the maker's other settlements are the one thing it takes from today.
 *   2. IT IS THE MAKER'S OWN PAGE. Page by page it prints the text the maker's own page prints of the same record, with the marks away.
 *   3. IT ONLY READS. No page of Notes, Chronicle, Versions or Sharing; no eye, no quill, no field; nothing is written and nothing is counted as read.
 *   4. AN OLD PAYLOAD OPENS: a record kept in an older shape, brought in by the one door, draws on every page.
 *   5. `bare` IS ONE PAGE ALONE, in a computer's form at every width, told when it is drawn.
 */
import React, { act } from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const COUNTED = vi.hoisted(() => /** @type {any[]} */ ([]));
const WRITES = vi.hoisted(() => /** @type {any[]} */ ([]));
const PHONE = vi.hoisted(() => ({ on: false }));
vi.hoisted(() => {
  const g = /** @type {any} */ (globalThis);
  if (g.window) g.window.matchMedia = (/** @type {string} */ media) => ({ media, get matches() { return PHONE.on && /max-width/.test(media); }, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
});
vi.mock('../../src/lib/supabase.js', async () => (await import('../ui/lookPatternGuard.js')).supabaseStub());
vi.mock('../../src/lib/saves.js', async (real) => {
  const mod = /** @type {any} */ (await real());
  const say = (/** @type {string} */ name) => (/** @type {any[]} */ ...given) => { WRITES.push([name, ...given]); return Promise.resolve({}); };
  return { ...mod, saves: { ...mod.saves, update: say('update'), save: say('save'), delete: say('delete') } };
});
vi.mock('../../src/lib/analytics.js', async (real) => {
  const mod = /** @type {any} */ (await real());
  const track = (/** @type {any[]} */ ...given) => { COUNTED.push(given); };
  return { ...mod, track, Funnel: { ...mod.Funnel, track } };
});
vi.mock('../../src/lib/usage.js', async (real) => ({ ...(/** @type {any} */ (await real())),
  viewedPage: (/** @type {any[]} */ ...given) => { COUNTED.push(['page', ...given]); }, leftPage: (/** @type {any[]} */ ...given) => { COUNTED.push(['left', ...given]); } }));
// the realm's word stands in, so that every slot of today speaks
vi.mock('../../src/domain/display/settlementRumors.js', async (real) => ({ ...(/** @type {any} */ (await real())),
  settlementRumors: () => [{ id: 'r1', headline: 'TODAYWORD carts turned back', detail: 'TODAYWORD tolls.', significance: 'major', freshness: 'fresh', distance: 'near',
    confidence: 'corroborated', agoTicks: 1, whereId: 'row-1', subjectIds: [] }] }));

import PastDossier from '../../src/components/dossier/PastDossier.jsx';
import OutputContainer, { TAB_GROUPS } from '../../src/components/OutputContainer.jsx';
import { EditKitContext } from '../../src/components/editKit/EditKitContext.jsx';
import { keptKitOf } from '../../src/components/editKit/keptKit.js';
import { loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import { useStore } from '../../src/store/index.js';
import { openSettlement } from '../../src/domain/openSettlement.js';
import { readEdits } from '../../src/domain/editKit/editEntry.js';
import { cardPartAddress } from '../../src/domain/editKit/partFields.js';
import { forgedTown } from '../helpers/oldSeatTowns.js';
import { birthOnTheButtonsRoad, forgeConfigFor } from '../../scripts/generate-landing-fixture.mjs';

const clone = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
const TODAY = 'TODAYWORD';
/** Every sentence of a record, marked. @param {any} v @param {string} word @returns {any} */
const marked = (v, word) => (typeof v === 'string' ? (v.split(' ').length > 3 ? `${v} ${word}` : v)
  : Array.isArray(v) ? v.map((x) => marked(x, word)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, marked(x, word)])) : v);

/** @type {any} */ let THEN;
/** @type {any} */ let EDITS;
const NOT_HERE = new Set(['dm_notes', 'ai_notes', 'chronicle', 'versions']);

beforeAll(async () => {
  window.HTMLElement.prototype.scrollIntoView = function () {};
  window.scrollTo = () => {};
  THEN = openSettlement(clone(birthOnTheButtonsRoad(forgeConfigFor('town'), 'owner-typical-town-1')));
  THEN.id = 'row-1';
  const who = THEN.npcs[0];
  who.secret = { ...(typeof who.secret === 'object' ? who.secret : {}), what: 'THENWORD keeps the old seal' };
  // someone away in another of the maker's settlements, and a tie to someone there
  THEN.npcs[1].whereabouts = { state: 'hostage', placeId: 'row-2', atId: 'row-2', settlementId: 'row-2' };
  THEN.interSettlementRelationships = [{ npcId: who.id, npcName: who.name, npcRole: who.role, partnerName: 'Aldith Brome', partnerRole: 'Reeve', partnerSettlement: 'Othermere', relType: 'ally', description: 'They trade letters.' }];
  const event = THEN.history?.historicalEvents?.[0];
  EDITS = event ? [{ part: cardPartAddress('event', event), field: ['description'], html: 'OWNWORD the river was turned.' }] : [];
  await loadVoices();
}, 300000);

/** The store as it is today, with today's word in every slot. */
function today() {
  const now = marked(THEN, TODAY);
  now.npcs[0].secret = { what: `${TODAY} a new secret` };
  const ledgers = { satellites: { 'row-1': { steadings: { s1: { id: 's1', name: `${TODAY} Weirbrook`, tier: 'hamlet', population: 40, provenance: 'growth', orbit: 0 } } } }, rumorLedgers: { 'row-1': {} } };
  const narration = { ...now, thesis: `${TODAY} thesis of the town` };
  const row = { id: 'row-1', name: THEN.name, tier: 'town', settlement: now, dossier_edits: marked(EDITS, TODAY), gallery_member_overrides: {}, campaignState: { phase: 'draft', eventLog: [] },
    aiData: { dossierNotes: { dmNotes: `${TODAY} notes`, aiGuidance: `${TODAY} guidance` }, aiSettlement: narration, narrativeMode: 'narrated' } };
  const other = { id: 'row-2', name: 'Othermere', settlement: { id: 'row-2', name: 'Othermere', npcs: [{ id: 'x', name: 'Aldith Brome', role: `${TODAY} Warden`, title: `${TODAY} Warden` }] } };
  useStore.setState(/** @type {any} */ ({
    settlement: now, activeSaveId: 'row-1', savedSettlements: [row, other], aiSettlement: narration, showNarrative: true, aiDailyLife: { dawn: `${TODAY} dawn breaks over the town` },
    campaigns: [{ id: 'c1', name: `${TODAY} realm`, settlementIds: ['row-1', 'row-2'], worldState: { tick: 3, spatialLedgers: ledgers } }],
    focusedEntity: { id: `npc.${now.npcs[2].id}`, ts: 1 }, aiError: `${TODAY} error`, aiLoading: true, aiProgress: `${TODAY} progress`,
    getCampaignForSettlement: (/** @type {string} */ id) => (id === 'row-1' ? useStore.getState().campaigns[0] ?? null : null), isSettlementClockBound: () => false,
    auth: { ...useStore.getState().auth, tier: 'premium', user: { id: 'me' } }, savedSettlementsOwnerId: 'me',
  }));
  return { row, now };
}

const panel = (/** @type {Element} */ c) => c.querySelector('[role="tabpanel"]');
const text = (/** @type {Element | null | undefined} */ el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();
/** Opens a page by its group's tab and its own, and waits until it is drawn. */
async function open(/** @type {HTMLElement} */ c, /** @type {string} */ id) {
  const group = /** @type {string} */ (Object.keys(TAB_GROUPS).find((g) => /** @type {any} */ (TAB_GROUPS)[g].tabs.includes(id)));
  if (!c.querySelector(`#sf-tab-${id}`)) {
    const words = /** @type {any} */ (TAB_GROUPS)[group].label;
    const master = [...c.querySelectorAll('[role="tab"], button')].find((b) => text(b) === words);
    await act(async () => { fireEvent.click(/** @type {Element} */ (master)); });
  }
  const tab = c.querySelector(`#sf-tab-${id}`);
  if (!tab) throw new Error(`no tab ${id}`);
  await act(async () => { fireEvent.click(tab); });
  await waitFor(() => { if (!c.querySelector(`#sf-panel-${id} .lk-page, #sf-panel-${id} article`)) throw new Error(`${id} is not drawn`); }, { timeout: 20000 });
  await act(async () => {});
}
/** Every page the state has, by what the page itself tells. */
async function pagesOf(/** @type {any} */ state) {
  /** @type {string[]} */ let pages = [];
  const v = render(<PastDossier state={state} onPage={(_p, all) => { pages = all; }} />);
  await waitFor(() => { if (!pages.length) throw new Error('nothing told'); }, { timeout: 20000 });
  v.unmount();
  return pages;
}
const stateOf = () => ({ settlement: THEN, dossierEdits: EDITS, aiData: null, name: THEN.name, tier: 'town' });

beforeEach(() => { COUNTED.length = 0; WRITES.length = 0; PHONE.on = false; window.history.replaceState(null, '', '/settlements/row-1/version'); });
afterEach(() => { cleanup(); useStore.setState(/** @type {any} */ ({ settlement: null, activeSaveId: null, savedSettlements: [], campaigns: [], aiSettlement: null, aiDailyLife: null, showNarrative: false, focusedEntity: null, aiError: null, aiLoading: false, aiProgress: '' })); });

describe('1. today is nowhere on a past page', () => {
  test('NOT VACUOUS: the maker\'s live page, on the same store, prints today\'s word on the pages that read the store', async () => {
    today();
    const { container } = render(<OutputContainer settlement={THEN} readOnly saveId="row-1" />);
    for (const id of ['overview', 'daily_life', 'rumors', 'relationships']) {
      await open(container, id);
      expect(text(panel(container)), id).toContain(TODAY);
    }
  }, 120000);

  test('no page and no search of the past dossier prints it, and the state\'s own words are there', async () => {
    const pages = await pagesOf(stateOf());
    expect(pages).toContain('crisis');
    today();
    const { container } = render(<PastDossier state={stateOf()} />);
    /** @type {string[]} */ const all = [];
    for (const id of pages) {
      await open(container, id);
      expect(text(container), id).not.toContain(TODAY);
      all.push(text(panel(container)));
    }
    const said = all.join(' ');
    expect(said).toContain('THENWORD keeps the old seal');
    expect(said).toContain('OWNWORD the river was turned.');
    expect(said).toContain('Othermere'); // the name of another settlement of the maker's
    const field = /** @type {HTMLInputElement} */ (await waitFor(() => { const f = container.querySelector('input'); if (!f) throw new Error('no search'); return f; }));
    for (const words of [TODAY, 'THENWORD', THEN.npcs[0].name.split(' ')[0]]) {
      await act(async () => { fireEvent.change(field, { target: { value: words } }); });
      await act(async () => { await new Promise((r) => { setTimeout(r, 50); }); });
      expect(text(panel(container)).split(TODAY).length - 1, words).toBeLessThanOrEqual(words === TODAY ? 1 : 0); // the words asked for are said back once
    }
  }, 300000);

  test('the narration on a past page is the state\'s own, drawn where the maker read it narrated', async () => {
    today();
    const aiData = { aiSettlement: { ...THEN, thesis: 'THENWORD thesis' }, aiDailyLife: { dawn: 'THENWORD dawn' }, narrativeMode: 'narrated' };
    const told = render(<PastDossier state={{ ...stateOf(), aiData }} />);
    await open(told.container, 'overview');
    expect(text(told.container)).toContain('THENWORD thesis');
    await open(told.container, 'daily_life');
    expect(text(panel(told.container))).toContain('THENWORD dawn');
    told.unmount();
    const raw = render(<PastDossier state={{ ...stateOf(), aiData: { ...aiData, narrativeMode: 'raw' } }} />);
    await open(raw.container, 'overview');
    expect(text(raw.container)).not.toContain('THENWORD thesis');
  }, 120000);
});

describe('2. it is the maker\'s own page', () => {
  test('page by page the same text as the maker\'s page of the same record, the marks away', async () => {
    const state = stateOf();
    const pages = await pagesOf(state);
    const row = { id: 'row-1', name: THEN.name, tier: 'town', settlement: THEN, dossier_edits: EDITS, aiData: null, campaignState: { phase: 'draft', eventLog: [] } };
    useStore.setState(/** @type {any} */ ({ getCampaignForSettlement: () => null, isSettlementClockBound: () => false, settlement: THEN, activeSaveId: 'row-1', savedSettlements: [row, { id: 'row-2', name: 'Othermere', settlement: { id: 'row-2', name: 'Othermere' } }] }));
    const kit = keptKitOf(THEN, readEdits(EDITS));
    const live = render(<EditKitContext.Provider value={kit}><OutputContainer settlement={THEN} readOnly saveId="row-1" /></EditKitContext.Provider>);
    /** @type {Record<string, string>} */ const makers = {};
    for (const id of pages) { await open(live.container, id); makers[id] = text(panel(live.container)); }
    live.unmount();
    window.history.replaceState(null, '', '/settlements/row-1/version');
    const past = render(<PastDossier state={state} />);
    for (const id of pages) {
      await open(past.container, id);
      expect(makers[id].length, id).toBeGreaterThan(20);
      expect(text(panel(past.container)), id).toBe(makers[id]);
    }
  }, 300000);
});

describe('3. it only reads', () => {
  test('no page of Notes, Chronicle, Versions or Sharing; no eye, no quill, no field but the search; the acts are the ones handed', async () => {
    today();
    const pages = await pagesOf(stateOf());
    expect(pages.filter((id) => NOT_HERE.has(id) || id === 'community_sharing')).toEqual([]);
    const leave = vi.fn();
    const { container } = render(<PastDossier state={stateOf()} word="Preview" acts={[{ id: 'exit-version', words: 'Exit preview', onAction: leave }]} />);
    for (const id of pages) {
      await open(container, id);
      expect(container.querySelectorAll('.ek-marks, .ek-eye, .ek-quill').length, id).toBe(0);
      expect(panel(container)?.querySelectorAll('input, textarea, select, [contenteditable]').length, id).toBe(0);
    }
    const acts = [...container.querySelectorAll('.lk-dr__actions .lk-act__press')].map((b) => text(b));
    expect(acts).toEqual(['Exit preview']);
    expect(text(container.querySelector('.lk-db__word'))).toBe('Preview');
    expect([...container.querySelectorAll('[role="tab"], button')].map((b) => text(b))).not.toContain('GM’s Tab');
    fireEvent.click(/** @type {Element} */ (container.querySelector('.lk-dr__actions .lk-act__press')));
    expect(leave).toHaveBeenCalledTimes(1);
  }, 300000);

  test('nothing is written and nothing is counted as read; a card marked before stays shut, and a mark made inside is taken off on leaving', async () => {
    today();
    const before = JSON.stringify(useStore.getState().savedSettlements);
    const { container, unmount } = render(<PastDossier state={stateOf()} />);
    for (const id of ['overview', 'npcs', 'history']) await open(container, id);
    await act(async () => { useStore.getState().focusEntity('npc.anyone'); });
    unmount();
    await act(async () => {});
    expect(WRITES).toEqual([]);
    expect(COUNTED).toEqual([]);
    expect(JSON.stringify(useStore.getState().savedSettlements)).toBe(before);
    expect(useStore.getState().focusedEntity ?? null).toBe(null);
  }, 120000);

  test('NOT VACUOUS: the live page is counted', async () => {
    today();
    const { container } = render(<OutputContainer settlement={THEN} readOnly saveId="row-1" />);
    await open(container, 'npcs');
    expect(COUNTED.length).toBeGreaterThan(0);
  }, 60000);
});

describe('4. an old payload opens', () => {
  test('a record of an older shape, through the one door, draws on every page it has', async () => {
    const kept = forgedTown('town', 1); // its government still stands on the list of powers, and it says nothing of own words
    for (const key of ['relationships', 'traditions', 'arrivalScene', 'schemaVersion']) delete kept[key];
    expect(kept.powerStructure.seat).toBeUndefined();
    const old = openSettlement(kept);
    const state = { settlement: old };
    const pages = await pagesOf(state);
    expect(pages.length).toBeGreaterThan(8);
    /** @type {any[]} */ const drawn = [];
    for (const id of pages) {
      const v = render(<PastDossier state={state} page={id} bare onPage={(p) => drawn.push(p)} />);
      await waitFor(() => { if (!drawn.length) throw new Error(`${id}: nothing told`); }, { timeout: 20000 });
      expect(drawn.pop(), id).toBe(id);
      expect(text(v.container).length, id).toBeGreaterThan(5);
      v.unmount();
      drawn.length = 0;
    }
  }, 300000);
});

describe('5. one page alone', () => {
  const drawnBare = async (/** @type {string} */ page, /** @type {any} */ state = stateOf()) => {
    const told = vi.fn();
    const v = render(<PastDossier state={state} page={page} bare onPage={told} />);
    await waitFor(() => expect(told).toHaveBeenCalled(), { timeout: 20000 });
    return { ...v, told };
  };

  test('no bar, no tabs, no bookmark, no search; the page\'s own text, as the whole dossier prints it', async () => {
    const { container, told } = await drawnBare('npcs');
    expect(told.mock.calls[0][0]).toBe('npcs');
    expect(container.querySelectorAll('.lk-db, .lk-dr, .lk-dr-row, [role="tab"], [role="tabpanel"], input').length).toBe(0);
    const alone = text(container);
    cleanup();
    const whole = render(<PastDossier state={stateOf()} />);
    await open(whole.container, 'npcs');
    expect(alone).toBe(text(panel(whole.container)));
  }, 120000);

  test('the computer\'s form at a phone\'s width, letter for letter, and the address and the history untouched', async () => {
    /** @type {string[]} */ const wide = [];
    const pages = ['overview', 'institutions', 'npcs', 'resources', 'power'];
    for (const id of pages) { const v = await drawnBare(id); wide.push(v.container.innerHTML); v.unmount(); }
    const [length, state] = [window.history.length, JSON.stringify(window.history.state)];
    PHONE.on = true;
    for (const [i, id] of pages.entries()) { const v = await drawnBare(id); expect(v.container.innerHTML.replace(/:r[0-9a-z]+:|«r[0-9a-z]+»|_r_[0-9a-z]+_/g, '')).toBe(wide[i].replace(/:r[0-9a-z]+:|«r[0-9a-z]+»|_r_[0-9a-z]+_/g, '')); v.unmount(); }
    expect(window.history.length).toBe(length);
    expect(JSON.stringify(window.history.state)).toBe(state);
  }, 120000);

  test('the store\'s mark opens and moves nothing; nothing counted', async () => {
    today();
    const seen = vi.spyOn(window.HTMLElement.prototype, 'scrollIntoView');
    await drawnBare('npcs');
    await act(async () => { useStore.getState().focusEntity(`npc.${THEN.npcs[3].id}`); });
    expect(seen).not.toHaveBeenCalled();
    expect(COUNTED).toEqual([]);
    seen.mockRestore();
  }, 60000);

  test('a page the state has not is told as none, with the pages it has; another word draws another page; another state is drawn and told again', async () => {
    const calm = { settlement: { ...THEN, stress: null } };
    const { container, told, rerender } = await drawnBare('crisis', calm);
    expect(told.mock.calls[0][0]).toBe(null);
    expect(told.mock.calls[0][1]).toContain('npcs');
    expect(text(container)).toBe('');
    rerender(<PastDossier state={calm} page="history" bare onPage={told} />);
    await waitFor(() => expect(told.mock.calls.at(-1)?.[0]).toBe('history'), { timeout: 20000 });
    const times = told.mock.calls.length;
    rerender(<PastDossier state={{ settlement: { ...THEN, name: 'Newname' } }} page="history" bare onPage={told} />);
    await waitFor(() => expect(told.mock.calls.length).toBeGreaterThan(times));
    expect(container.querySelector('[data-past-page="history"]')).toBeTruthy();
  }, 60000);
});
