/** @vitest-environment jsdom */
/**
 * town-words-render.census.jsx (2026-12-06): the printed-page arm of TOWN-WORDS. Run ONLY by
 * house/scripts/town-words-run.mjs through its own vitest config (kept in the scratch folder, root the read-only
 * checkout /home/user/wt/third-join). Never a product test.
 *
 * Births: the sixty towns of own-words-output.mjs, the same way:
 *   generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed }), then
 *   withPublicProse(s, composePublicProse(s)).
 * Render: the real OutputContainer as the OWNER sees it, with the store, mocks and walk of the product's own
 * tests/components/pageCensus.walker.test.jsx and tests/components/pageCensusWalk.shared.mjs (premium, not
 * read-only). The walk is that file's, with three changes so repeats are not hidden:
 *   1. a line printed twice in one view is KEPT twice (the shared walker keeps it once);
 *   2. across the snapshots of one panel (single-valued accordions opened in turn) a line is new when its first
 *      text node, with that text, was not read before; the same node read again is not counted again;
 *   3. hidden text is dropped (see visible()), closed <details> are opened, <option> other than the selected one
 *      and <script>/<template>/<noscript>/<title> are skipped.
 * Each line also carries the nearest heading above it in the panel (the "section").
 * Writes <TOWN_WORDS_OUT>/<seed>.json.
 */
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '/home/user/wt/third-join/node_modules/@testing-library/react/dist/index.js';
import { writeFileSync, readFileSync } from 'node:fs';
import { storeFor } from '/home/user/wt/third-join/tests/components/pageCensusWalk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('/home/user/wt/third-join/src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('/home/user/wt/third-join/src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('/home/user/wt/third-join/src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('/home/user/wt/third-join/src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import OutputContainer from '/home/user/wt/third-join/src/components/OutputContainer.jsx';
import { generateSettlementPipeline } from '/home/user/wt/third-join/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '/home/user/wt/third-join/src/domain/display/publicProse.js';
import { composePublicProse } from '/home/user/wt/third-join/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from '/home/user/wt/third-join/src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '/home/user/wt/third-join/src/store/configSlice.js';

const OUT = process.env.TOWN_WORDS_OUT;
const PLAN = JSON.parse(readFileSync(process.env.TOWN_WORDS_PLAN, 'utf8'));
const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })), { SF_CONTROLLED: true });
afterEach(cleanup);

const BLOCK = new Set(['DIV', 'P', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'SECTION', 'TR', 'TD', 'TH', 'UL', 'OL', 'TABLE', 'HEADER', 'FOOTER', 'ARTICLE', 'BR', 'DT', 'DD', 'DETAILS', 'SUMMARY', 'BLOCKQUOTE', 'FIGCAPTION', 'NAV', 'ASIDE', 'FIGURE']);
const SKIP = new Set(['STYLE', 'SCRIPT', 'TEMPLATE', 'NOSCRIPT', 'TITLE', 'svg:title']);
const HEAD = /^H[1-6]$/;
const hiddenSamples = [];
const hiddenCount = { hiddenWithText: 0, hiddenWords: 0, hiddenAttr: 0, opacityZero: 0, srOnly: 0, styleNone: 0, twHidden: 0, closedDetails: 0, option: 0 };

/** Is the element itself hidden from the eye? (jsdom has no layout: attribute, inline style and class are read.) */
function hiddenEl(el) {
  if (el.hasAttribute('hidden')) { hiddenCount.hiddenAttr++; return true; }
  const st = el.getAttribute('style') || '';
  if (/display\s*:\s*none|visibility\s*:\s*hidden/i.test(st)) { hiddenCount.styleNone++; return true; }
  // A popup at rest (InfoPill's tooltip: opacity 0 until hovered or pinned). The walk does not pin popups.
  if (/(^|;)\s*opacity\s*:\s*0(\.0*)?\s*(;|$)/.test(st)) { hiddenCount.opacityZero++; return true; }
  const cls = typeof el.className === 'string' ? el.className : (el.getAttribute('class') || '');
  const toks = cls.split(/\s+/);
  if (toks.includes('sr-only') || toks.some((t) => /visually-hidden/.test(t))) { hiddenCount.srOnly++; return true; }
  // Tailwind `hidden` with no responsive display variant is display:none at every width.
  if (toks.includes('hidden') && !toks.some((t) => /^(sm|md|lg|xl|2xl):(block|inline|inline-block|flex|inline-flex|grid|table|contents)$/.test(t))) { hiddenCount.twHidden++; return true; }
  if (el.tagName === 'OPTION' && !el.selected) { hiddenCount.option++; return true; }
  return false;
}

/** The title of a dossier section (src/components/new/Primitives.jsx Section and SectionHeader), or null. */
function sectionTitle(el) {
  if (HEAD.test(el.tagName)) return (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  if (el.tagName === 'BUTTON' && el.hasAttribute('aria-expanded') && el.parentElement && el.parentElement.tagName === 'SPAN') {
    const t = el.firstElementChild; const gp = el.parentElement.parentElement;
    if (t && (/Crimson Text/.test(t.getAttribute('style') || '') || (gp && /overflow: hidden/.test(gp.getAttribute('style') || '')))) return (t.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  }
  if (el.tagName === 'BUTTON' && el.hasAttribute('aria-expanded')) {
    const t = el.firstElementChild; const ts = t ? (t.getAttribute('style') || '') : '';
    if (t && t.tagName === 'SPAN' && /Crimson Text/.test(ts) && /font-weight: 600/.test(ts)) {
      let x = ''; for (const c of t.childNodes) if (c.nodeType === 3) x += c.nodeValue;
      x = x.replace(/\s+/g, ' ').trim(); if (x) return x.slice(0, 80);
    }
  }
  if (el.tagName === 'DIV') {
    const s = el.getAttribute('style') || '';
    if (/Crimson Text/.test(s) && /border-bottom: 1px solid/.test(s)) {
      let t = ''; for (const c of el.childNodes) if (c.nodeType === 3) t += c.nodeValue;
      t = t.replace(/\s+/g, ' ').trim(); if (t) return t.slice(0, 80);
    }
  }
  return null;
}

/** Lines of one root: [{ t, node, sec, ah }]. `node` is the first text node of the line (identity across snapshots). */
function linesOf(root) {
  const out = []; let cur = ''; let first = null; let sec = ''; let ah = false;
  const flush = () => { const t = cur.replace(/\s+/g, ' ').trim(); if (t) out.push({ t, node: first, sec, ah }); cur = ''; first = null; ah = false; };
  const walk = (n, inAH) => {
    for (const c of n.childNodes) {
      if (c.nodeType === 3) { if (c.nodeValue && c.nodeValue.trim()) { if (!first) first = c; if (inAH) ah = true; } cur += c.nodeValue; }
      else if (c.nodeType === 1) {
        const el = c;
        if (SKIP.has(el.tagName) || el.tagName.toLowerCase() === 'title') { flush(); continue; }
        if (hiddenEl(el)) { const ht = (el.textContent || '').replace(/\s+/g, ' ').trim(); if (ht) { hiddenCount.hiddenWithText++; hiddenCount.hiddenWords += ht.split(' ').length; if (hiddenSamples.length < 12 && !hiddenSamples.includes(ht.slice(0, 120))) hiddenSamples.push(ht.slice(0, 120)); } continue; }
        if (el.tagName === 'DETAILS' && !el.open) { hiddenCount.closedDetails++; el.open = true; }
        const est = el.getAttribute('style') || '';
        // A box: a block element, or any element laid out as its own box (a chip, a flex row, a button not styled inline).
        const block = BLOCK.has(el.tagName) || /display\s*:\s*(block|flex|grid|inline-block|inline-flex|table|list-item)/.test(est) || (el.tagName === 'BUTTON' && !/display\s*:\s*inline\s*(;|$)/.test(est))
          || /display\s*:\s*(flex|grid|inline-flex|inline-grid)/.test((el.parentElement && el.parentElement.getAttribute('style')) || ''); // a flex or grid item is its own box
        if (block) flush();
        const st = sectionTitle(el); if (st) sec = st;
        const ahHere = inAH || el.getAttribute('aria-hidden') === 'true';
        walk(el, ahHere);
        if (block) flush();
      }
    }
  };
  walk(root, false); flush();
  return out;
}

async function walkDossier(container) {
  const groupTabs = () => [...container.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
  const subTabs = () => [...container.querySelectorAll('[aria-label="Dossier tabs"] [role="tab"]')];
  await waitFor(() => expect(groupTabs().length).toBeGreaterThan(0));
  const views = {}; const notes = [];
  // The frame: what stands above and around the panel (read once, on the first view).
  let frame = null;
  for (let g = 0; g < groupTabs().length; g++) {
    const groupName = (groupTabs()[g].textContent || '').trim();
    fireEvent.click(groupTabs()[g]);
    await waitFor(() => expect(subTabs().length).toBeGreaterThan(0));
    for (let i = 0; i < subTabs().length; i++) {
      const tab = subTabs()[i]; const tabName = (tab.textContent || '').trim(); const id = (tab.id || '').replace(/^sf-tab-/, '');
      fireEvent.click(tab);
      try {
        await waitFor(() => { const p = container.querySelector(`#sf-panel-${id}`); expect(p).toBeTruthy(); expect((p?.textContent || '').length).toBeGreaterThan(15); }, { timeout: 10000 });
      } catch { notes.push(`${groupName}/${tabName}: panel thin or absent after 10s`); }
      const panel = container.querySelector(`#sf-panel-${id}`);
      const name = `${groupName}/${tabName}`;
      if (!panel) { views[name] = null; notes.push(`${name}: NO PANEL`); continue; }
      if (!frame) {
        const clone = container.cloneNode(true); const p2 = clone.querySelector(`#sf-panel-${id}`); if (p2) p2.remove();
        frame = linesOf(clone).map((l) => ({ t: l.t, sec: l.sec, ah: l.ah }));
      }
      const seen = new Map(); const acc = []; let pass0 = true;
      const snap = () => { for (const l of linesOf(panel)) { const key = l.node; const s = seen.get(key) || new Set(); if (key && s.has(l.t)) continue; s.add(l.t); if (key) seen.set(key, s); acc.push({ t: l.t, sec: l.sec, ah: l.ah, p: pass0 ? 0 : 1 }); } };
      // A popup is not a disclosure: aria-haspopup (the shared walker's rule) and the InfoPill help popup (added here).
      const disclosures = () => [...panel.querySelectorAll('[aria-expanded]')].filter((e) => !e.hasAttribute('aria-haspopup') && !e.closest('[data-testid="info-pill"]'));
      for (let pass = 0; pass < 4; pass++) {
        const closed = disclosures().filter((e) => e.getAttribute('aria-expanded') === 'false');
        if (!closed.length) break;
        for (const e of closed) fireEvent.click(e);
      }
      const wasOpen = new Set(disclosures().filter((e) => e.getAttribute('aria-expanded') === 'true'));
      pass0 = true; snap(); pass0 = false; // p 0: the page with every fold open at once; p 1: a fold that opens only when another closes
      const n = disclosures().length;
      for (let k = 0; k < n; k++) {
        const e = disclosures()[k];
        if (!e || e.getAttribute('aria-expanded') !== 'false') continue;
        fireEvent.click(e);
        if (e.getAttribute('aria-expanded') === 'true') { wasOpen.add(e); snap(); }
      }
      const never = disclosures().filter((e) => !wasOpen.has(e)).length;
      if (never) notes.push(`${name}: ${never} disclosure(s) never read open`);
      views[name] = acc;
    }
  }
  return { views, frame, notes };
}

let ready = false;
for (const row of PLAN) {
  test(row.seed, async () => {
    if (!ready) { await loadGenerationLawPayloads(); ready = true; }
    const t0 = Date.now();
    let town = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: row.size }), null, { seed: row.seed });
    town = withPublicProse(town, composePublicProse(town));
    mocks.store = storeFor(town, vi.fn);
    for (const k of Object.keys(hiddenCount)) hiddenCount[k] = 0;
    const { container } = render(<OutputContainer settlement={town} />);
    const { views, frame, notes } = await walkDossier(container);
    writeFileSync(`${OUT}/${row.seed}.json`, JSON.stringify({ seed: row.seed, size: row.size, name: town.name, population: town.population, ms: Date.now() - t0, hidden: { ...hiddenCount }, hiddenSamples: hiddenSamples.splice(0), notes, frame, views }));
  }, 600000);
}
