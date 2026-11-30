/** @vitest-environment jsdom */
/**
 * READER LEDGER-LEAK 2, probe pages-walk: THE READER's PAGE BY RENDER, every group, every
 * sub-tab, every in-place disclosure opened, at desktop width and at the phone's.
 *
 * COPIED INTO A SCRATCH COPY of a tree (never the judged tree) as
 * `tests/reader/pagesWalk.test.jsx` and run there:
 *   READER_OUT=<out.json> READER_TOWNS=8279,700 READER_MODE=rest|edited|mapmember|owner READER_WIDTH=desktop|phone \
 *     npx vitest run tests/reader/pagesWalk.test.jsx
 *
 * The page is built exactly as the gallery builds it: the tree's own generator births the town
 * (my sweep: index i, seed `r2-<i>`), the tree's own `toPublicSafe` and `projectShareVeil`
 * project it for a fresh share at the resting veil (`lib/gallery.js :: sanitizeDossier`), and
 * the real `OutputContainer` renders it as `PublicDossierView` does (`readOnly`, `playerView`).
 * The projection is made INSIDE the test: the veil keeps its grouping list beside the object
 * (a WeakMap), which a JSON file would lose.
 *
 * It asserts nothing about the cure: it RECORDS, per view, every line of text, every section
 * whose heading has nothing under it, and every line that reads like a hole ("undefined",
 * "()", a dangling separator, a "(0)" count), so one file runs on master's tree and on the
 * cure's and the two records are compared (`pages-diff.mjs`).
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { produce, setAutoFreeze } from 'immer';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {};
  useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, key) => String(key) }) }));

import OutputContainer from '../../src/components/OutputContainer.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { CARD_KINDS, defaultVeilFor, projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { EDITABLE_FIELDS, applyUserEdit, isEditablePath } from '../../src/domain/userEdits.js';
import { getIsMobile } from '../../src/hooks/useIsMobile.js';

setAutoFreeze(false);
const TOWNS = (process.env.READER_TOWNS || '8279').split(',').map(Number);
const MODE = process.env.READER_MODE || 'rest';
const PHONE = (process.env.READER_WIDTH || 'desktop') === 'phone';
const sweep = readFileSync('scripts/deep-profile-generations.mjs', 'utf8');
const configForIndex = new Function(`${sweep.slice(sweep.indexOf('const TIERS'), sweep.indexOf('// ── numeric accumulator'))}; return configForIndex;`)();
const json = (v) => JSON.parse(JSON.stringify(v));

const PATHS = { npc: ['npcs'], institution: ['institutions'], faction: ['powerStructure', 'factions'], hook: ['hooks'], historicalEvent: ['history', 'historicalEvents'], currentTension: ['history', 'currentTensions'], crisis: ['stress'] };
const resolve = (s, kind, i) => { if (kind === 'settlement') return s; let r = s; for (const g of PATHS[kind] || ['∅']) r = r == null ? r : r[g]; if (kind === 'crisis' && r && typeof r === 'object' && !Array.isArray(r)) return i === 0 ? r : null; return Array.isArray(r) ? r[i] || null : null; };
const count = (s, kind) => { if (kind === 'settlement') return 1; let r = s; for (const g of PATHS[kind] || ['∅']) r = r == null ? r : r[g]; if (kind === 'crisis' && r && typeof r === 'object' && !Array.isArray(r)) return 1; return Array.isArray(r) ? r.length : 0; };
const at = (o, p) => p.split('.').reduce((r, k) => (r == null || typeof r !== 'object' ? undefined : r[k]), o);
const put = (o, p, v) => { const ks = p.split('.'); let r = o; for (const k of ks.slice(0, -1)) { if (r[k] == null || typeof r[k] !== 'object') r[k] = {}; r = r[k]; } r[ks.at(-1)] = v; };
const mark = (v, tag) => (typeof v === 'string' ? `${v} ⟦O${tag}⟧` : (v && typeof v === 'object' && !Array.isArray(v)) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, mark(x, tag)])) : v);
const typed = (v, tag) => ((v && typeof v === 'object' && !Array.isArray(v)) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeof x === 'string' ? `typed ${k} ⟦T${tag}⟧` : x])) : `typed words ⟦T${tag}⟧`);
/** The store's road (one Immer producer per edit); the generated words marked first. */
function plant(born) {
  let held = born; let n = 0; const list = [];
  for (const kind of Object.keys(EDITABLE_FIELDS)) for (let i = 0; i < count(held, kind); i += 1) for (const path of EDITABLE_FIELDS[kind]) { const e = resolve(held, kind, i); if (!e) continue; const v = at(e, path); if (v != null && v !== '') put(e, path, mark(v, n)); list.push({ kind, i, path, n, v }); n += 1; }
  for (const a of list) if (isEditablePath(a.kind, a.path)) held = produce(held, (state) => { const e = resolve(state, a.kind, a.i); if (e) applyUserEdit(e, a.path, typed(a.v, a.n), { editedAt: '2026-11-30T10:00:00.000Z' }); });
  return json(held);
}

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

describe('the reader\'s page, by render', () => {
  const OUT = {};
  for (const i of TOWNS) {
    test(`r2-${i} ${MODE} ${PHONE ? 'phone' : 'desktop'}`, async () => {
      installMatchMedia(PHONE);
      mocks.store = store();
      const born = generateSettlementPipeline({ ...configForIndex(i) }, null, { seed: `r2-${i}`, customContent: {} });
      const rec = MODE === 'edited' ? plant(born) : json(born);
      // 'mapmember': a member of a shared campaign map, as `get_gallery_map` answers it and as
      // `CampaignWorldView.jsx` hands it to `PublicDossierView`: the sanitizer alone, NO veil.
      const safe = toPublicSafe(rec, { full: false, memberOverrides: null });
      const hiddenIds = new Set(defaultVeilFor(safe).map(d => d.address).filter(a => a.startsWith('card:institution:')).map(a => a.slice('card:institution:'.length)));
      const hiddenHouses = (safe.institutions || []).filter(h => hiddenIds.has(String(CARD_KINDS.institution.idOf(h)))).map(h => ({ name: h.name, desc: h.desc || h.description || '' }));
      const page = MODE === 'owner'
        ? rec
        : MODE === 'mapmember' ? safe : projectShareVeil(safe, writeShareVeil({}, [], {}));
      const { container } = render(MODE === 'owner'
        ? <OutputContainer settlement={page} />
        : <OutputContainer settlement={page} readOnly playerView publicChronicle={[]} />);
      OUT[`r2-${i}`] = { tier: rec.tier, name: rec.name, hiddenHouses, theAppsOwnMobileFlag: getIsMobile(), views: await walk(container) };
      if (process.env.READER_OUT) writeFileSync(process.env.READER_OUT, JSON.stringify({ mode: MODE, width: PHONE ? 'phone' : 'desktop', towns: OUT }, null, 1));
      expect(Object.keys(OUT[`r2-${i}`].views).length).toBeGreaterThan(5);
    }, 240_000);
  }
});
