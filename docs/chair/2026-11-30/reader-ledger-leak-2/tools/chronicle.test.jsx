/** @vitest-environment jsdom */
/**
 * READER LEDGER-LEAK 2, probe chronicle (the render half of `b7-chronicle.mjs`; the machinery is the party-link probe's).
 *
 * COPIED INTO A SCRATCH COPY of a tree as `tests/reader/chronicle.test.jsx` and run there:
 *   READER_IN=<b7 out.json> READER_OUT=<out.json> npx vitest run tests/reader/chronicle.test.jsx
 *
 * The database is mocked at `supabase.rpc` to answer EXACTLY what the real `get_gallery_dossier` answered anon in
 * `b7-chronicle.mjs` (its rows A and C). The real `lib/gallery.js :: fetchPublicDossier` reads it; what comes back is
 * rendered as `PublicDossierView` renders it (`OutputContainer settlement readOnly playerView publicChronicle`), every
 * group, sub-tab and disclosure opened. Recorded: is the event line that names a house the default veil hides PRINTED
 * on the reader's page; and, for the frozen share, is the event applied AFTER the freeze printed.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({ store: {}, rpc: null, calls: [] }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {};
  useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { rpc: (name, args) => { mocks.calls.push(name); return Promise.resolve(mocks.rpc ? mocks.rpc(name, args) : { data: null, error: null }); } },
}));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, key) => String(key) }) }));

import OutputContainer from '../../src/components/OutputContainer.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { CARD_KINDS, defaultVeilFor, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { fetchPublicDossier } from '../../src/lib/gallery.js';

const TOWNS = (process.env.READER_TOWNS || '8279').split(',').map(Number);
const PHONE = false;
const sweep = readFileSync('scripts/deep-profile-generations.mjs', 'utf8');
const configForIndex = new Function(`${sweep.slice(sweep.indexOf('const TIERS'), sweep.indexOf('// ── numeric accumulator'))}; return configForIndex;`)();
const json = (v) => JSON.parse(JSON.stringify(v));

const viewport = { matches: PHONE, listeners: new Set() };
function installMatchMedia(matches) {
  viewport.matches = matches;
  if (!window.matchMedia?.SF_CONTROLLED) {
    const mock = vi.fn((query) => ({ media: query, get matches() { return viewport.matches; }, addEventListener: (_t, fn) => viewport.listeners.add(fn), removeEventListener: (_t, fn) => viewport.listeners.delete(fn), addListener: (fn) => viewport.listeners.add(fn), removeListener: (fn) => viewport.listeners.delete(fn) }));
    mock.SF_CONTROLLED = true;
    window.matchMedia = mock;
  }
  for (const fn of viewport.listeners) fn({ matches });
}
const store = () => ({
  settlement: null, aiSettlement: null, setAiSettlement: vi.fn(), clearAiSettlement: vi.fn(), regenSection: vi.fn(), requestNarrative: vi.fn(), requestDailyLife: vi.fn(),
  getCost: vi.fn(() => 0), creditBalance: 0, aiLoading: false, aiRegenerating: false, aiError: null, aiProgress: '', aiPartialFailure: null, aiViolations: null, clearAiViolations: vi.fn(),
  lastRegenerationDelta: null, clearLastRegenerationDelta: vi.fn(), showNarrative: false, setShowNarrative: vi.fn(), savedSettlements: [], campaigns: [], eventLog: [], systemState: null,
  pinNpc: vi.fn(), unpinNpc: vi.fn(), queueEdit: vi.fn(), applyUserEditAction: vi.fn(), revertUserEditAction: vi.fn(), focusEntity: vi.fn(), editMode: false, phase: 'draft',
  auth: { tier: 'free' }, isElevated: () => false, isSettlementClockBound: () => false, userPrefs: { tableViewOpen: false }, setUserPref: vi.fn(),
});
afterEach(cleanup);

const disclosures = (panel) => [...panel.querySelectorAll('[aria-expanded]')].filter(el => !el.hasAttribute('aria-haspopup'));
const closed = (panel) => disclosures(panel).filter(el => el.getAttribute('aria-expanded') === 'false');
/** Every element's OWN text (its direct text nodes), with titles and labels. */
function linesOf(root, into) {
  for (const el of root.querySelectorAll('*')) {
    const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').replace(/\s+/g, ' ').trim();
    if (own) into.add(own);
    for (const attr of ['title', 'aria-label']) { const v = el.getAttribute(attr); if (v && v.trim()) into.add(`[${attr}] ${v.trim()}`); }
  }
}
/** A section whose heading has nothing under it. */
function emptySections(root, into) {
  for (const el of root.querySelectorAll('div')) {
    const kids = [...el.children];
    if (kids.length < 1) continue;
    const head = kids[0];
    const headText = (head.textContent || '').replace(/[▲▼]/g, '').trim();
    if (!headText || headText.length > 90) continue;
    const isTitle = /Crimson/.test(head.getAttribute('style') || '') || !!head.querySelector?.('button[aria-expanded="true"] span[style*="Crimson"]');
    if (!isTitle) continue;
    const rest = kids.slice(1).map(k => (k.textContent || '').trim()).join('');
    if (!rest && !(kids.length === 1 && head.querySelector?.('button[aria-expanded="false"]'))) into.add(headText);
  }
}
const HOLE = /\bundefined\b|\bnull\b|\(\s*\)|\[object Object\]|NaN|·\s*·|^\s*·|·\s*$|\(0\)|^0 [a-z]/;

async function walk(container) {
  const groupTabs = () => [...container.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
  const subTabs = () => [...container.querySelectorAll('[aria-label="Dossier tabs"] [role="tab"]')];
  await waitFor(() => expect(groupTabs().length).toBeGreaterThan(0));
  const views = {};
  for (let g = 0; g < groupTabs().length; g += 1) {
    const groupName = groupTabs()[g].textContent.trim();
    fireEvent.click(groupTabs()[g]);
    await waitFor(() => expect(subTabs().length).toBeGreaterThan(0));
    for (let s = 0; s < subTabs().length; s += 1) {
      const button = subTabs()[s];
      const tabId = (button.id || '').replace(/^sf-tab-/, '');
      fireEvent.click(button);
      let panel = null;
      try {
        await waitFor(() => { panel = container.querySelector(`#sf-panel-${tabId}`); expect(panel).toBeTruthy(); expect((panel.textContent || '').length).toBeGreaterThan(0); }, { timeout: 10_000 });
      } catch { panel = container.querySelector(`#sf-panel-${tabId}`); }
      const view = `${groupName}/${button.textContent.trim()}`;
      const lines = new Set(); const empty = new Set();
      if (!panel) { views[view] = { lines: [], empty: [], holes: [], note: 'the panel never mounted' }; continue; }
      const measure = () => { linesOf(panel, lines); emptySections(panel, empty); };
      for (let pass = 0; pass < 4; pass += 1) { const c = closed(panel); if (!c.length) break; for (const el of c) fireEvent.click(el); }
      measure();
      const rounds = disclosures(panel).length;
      for (let i = 0; i < rounds; i += 1) { const el = disclosures(panel)[i]; if (!el || el.getAttribute('aria-expanded') !== 'false') continue; fireEvent.click(el); if (el.getAttribute('aria-expanded') === 'true') measure(); }
      views[view] = { lines: [...lines], empty: [...empty], holes: [...lines].filter(l => HOLE.test(l)) };
    }
  }
  return views;
}


describe('the public chronicle, by its own road', () => {
  const OUT = {};
  const b7 = JSON.parse(readFileSync(process.env.READER_IN, 'utf8'));
  for (const step of b7.steps.filter(s => !/^B\./.test(s.step) && s._raw)) {
    test(step.step.slice(0, 60).replace(/'/g, ''), async () => {
      installMatchMedia(false);
      mocks.store = store();
      mocks.rpc = (name) => (name === 'get_gallery_dossier' ? { data: [step._raw], error: null } : { data: null, error: null });
      const d = await fetchPublicDossier(step._raw.public_slug);
      expect(d && d.settlement).toBeTruthy();
      const { container } = render(<OutputContainer settlement={d.settlement} readOnly playerView publicChronicle={d.chronicle || []} />);
      const views = await walk(container);
      const all = Object.entries(views).flatMap(([v, x]) => x.lines.map(l => [v, l]));
      const find = (w) => (w ? all.filter(([, l]) => l.includes(w)).map(([v, l]) => `${v}: ${l.slice(0, 150)}`) : []);
      OUT[step.step] = {
        galleryMode: d.galleryMode, snapshotAt: d.snapshotAt,
        chronicleHandedToThePage: (d.chronicle || []).map(e => e.narrativeSummary),
        theHiddenHouse: b7.theHiddenHouse,
        theHouseIsInTheRecordThePageRenders: (d.settlement.institutions || []).some(h => h.name === b7.theHiddenHouse),
        linesNamingTheHiddenHouse: find(b7.theHiddenHouse),
        theEventLinePrinted: find(b7.lineA),
        theEventAfterTheFreezePrinted: find(b7.lineC),
        // (6n) every known line of the log: handed to the page? printed on it?
        lines6n: Object.fromEntries([['A the hidden house', b7.lineA], ['B the dead person', b7.lineB], ['E the person kept', b7.lineE], ['E2 the power', b7.lineE2], ['C the later riot', b7.lineC], ['G no time', b7.lineG]]
          .filter(([, l]) => typeof l === 'string' && !/^REFUSED/.test(l))
          .map(([k, l]) => [k, `${(d.chronicle || []).some(e => e.narrativeSummary === l) ? 'handed' : 'not handed'}, ${find(l).length ? 'PRINTED' : 'not printed'}`])),
        theClosedPersonInTheRecord: b7.thePersonKept ? (d.settlement.npcs || []).some(n => n.name === b7.thePersonKept) : null,
        views: Object.keys(views).length, lines: all.length,
      };
      if (process.env.READER_OUT) writeFileSync(process.env.READER_OUT, JSON.stringify(OUT, null, 1));
    }, 240_000);
  }
});
