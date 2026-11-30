/** @vitest-environment jsdom */
/**
 * READER LEDGER-LEAK 2, probe party-link: THE PARTY LINK's OWN ROAD, EXECUTED.
 *
 * COPIED INTO A SCRATCH COPY of a tree as `tests/reader/partyLink.test.jsx` and run there:
 *   READER_OUT=<out.json> READER_TOWNS=8279,7696 npx vitest run tests/reader/partyLink.test.jsx
 *
 * The real `lib/gallery.js :: fetchPublicDossier` with the database mocked at `supabase.rpc`:
 * `get_gallery_dossier` answers no row (the slug is not public), `get_unlisted_dossier` answers
 * what the live function answers (`{ id, name, tier, slug, unlisted, author_name, dossier }`,
 * the dossier being the sanitizer's output, which my b1 measured equal to the tree's
 * `toPublicSafe`). What comes back is rendered as `PublicDossierView` renders it, every tab
 * walked. Recorded: is each house the DEFAULT veil hides whole still in the record, and is
 * its name and its description PRINTED; the same for the gallery page at rest (a marked share)
 * as the control.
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


describe('the party link, by its own road', () => {
  const OUT = {};
  for (const i of TOWNS) {
    for (const road of ['party link', 'gallery page (a marked share, the control)', 'gallery page (a share exported BEFORE the veil: overrides {}, unmarked)']) {
      test(`r2-${i} ${road}`, async () => {
        installMatchMedia(false);
        mocks.store = store();
        const born = json(generateSettlementPipeline({ ...configForIndex(i) }, null, { seed: `r2-${i}`, customContent: {} }));
        const safe = toPublicSafe(born, { full: false, memberOverrides: null });
        const hiddenIds = new Set(defaultVeilFor(safe).map(d => d.address).filter(a => a.startsWith('card:institution:')).map(a => a.slice('card:institution:'.length)));
        const hiddenHouses = (safe.institutions || []).filter(h => hiddenIds.has(String(CARD_KINDS.institution.idOf(h)))).map(h => ({ name: h.name, desc: h.desc || h.description || '' }));
        mocks.calls.length = 0;
        mocks.rpc = (name) => {
          if (name === 'get_gallery_dossier') {
            return road === 'party link'
              ? { data: [], error: null }
              : { data: [{ id: 'g1', public_slug: 'slug', name: born.name, tier: born.tier, data: json(safe), gallery_share_dm: false, gallery_importable: false, gallery_member_overrides: /unmarked/.test(road) ? {} : writeShareVeil({}, [], undefined), gallery_tags: [] }], error: null };
          }
          if (name === 'get_unlisted_dossier') return { data: { id: 'u1', name: born.name, tier: born.tier, slug: 'slug', unlisted: true, author_name: 'DM', dossier: json(safe) }, error: null };
          return { data: null, error: null };
        };
        const d = await fetchPublicDossier('slug');
        expect(d && d.settlement).toBeTruthy();
        const inRecord = hiddenHouses.filter(h => (d.settlement.institutions || []).some(x => x.name === h.name)).map(h => h.name);
        const { container } = render(<OutputContainer settlement={d.settlement} readOnly playerView publicChronicle={d.chronicle || []} />);
        const views = await walk(container);
        const all = Object.entries(views).flatMap(([v, x]) => x.lines.map(l => [v, l]));
        const printed = hiddenHouses.map(h => ({ name: h.name, viewsNamingIt: new Set(all.filter(([, l]) => l.includes(h.name)).map(x => x[0])).size, descriptionLines: h.desc ? all.filter(([, l]) => l.includes(h.desc.slice(0, 40))).length : 0 }));
        (OUT[`r2-${i}`] ||= {})[road] = { unlisted: d.unlisted === true, rpcCalls: [...mocks.calls], keysReturned: Object.keys(d).sort(), hiddenByDefault: hiddenHouses.map(h => h.name), stillInTheRecord: inRecord, printed, lines: all.length };
        if (process.env.READER_OUT) writeFileSync(process.env.READER_OUT, JSON.stringify(OUT, null, 1));
      }, 240_000);
    }
  }
});
