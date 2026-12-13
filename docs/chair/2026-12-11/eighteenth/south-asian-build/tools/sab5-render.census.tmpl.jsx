/** @vitest-environment jsdom */
/**
 * sab-render.census.jsx (SOUTH ASIAN BUILD 1: the measure's sa-render.census.jsx with one change, the print handed the record as
 * `utils/generateSettlementPDF.js` hands it, through `printRecordOf(normalizeSettlement(town), { audience: 'owner' })`; was SOUTH ASIAN MEASURE 1; a measure, it changes nothing under src or tests). Run ONLY by
 * sa-render.mjs through its own scratch vitest config (named `*.census.jsx` so the repository's test glob never
 * picks it up). The page census's renderer (scripts/census/page-census.render.census.jsx), unchanged in its walk:
 * each plan row is born (with the row's `over` config, if any: a forced culture and terrain for fresh births),
 * stamped with its public prose, rendered through the real OutputContainer as the owner sees it, and walked
 * (tests/components/pageCensusWalk.shared.mjs :: walkDossier). Writes `<out>/<seed>.json` with every view's lines,
 * and the print (the canon dossier PDF's text, as `Print/<chapter>` views), plus the town's facts the leak tool reads (culture, terrain, tier, food sources, institutions).
 */
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { writeFileSync, readFileSync } from 'node:fs';
import { DIALS, storeFor, walkDossier } from '__ROOT__/tests/components/pageCensusWalk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('__ROOT__/src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('__ROOT__/src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('__ROOT__/src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('__ROOT__/src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import OutputContainer from '__ROOT__/src/components/OutputContainer.jsx';
import { generateSettlementPipeline } from '__ROOT__/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '__ROOT__/src/domain/display/publicProse.js';
import { composePublicProse } from '__ROOT__/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from '__ROOT__/src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '__ROOT__/src/store/configSlice.js';
import { resolveSettlementCulture } from '__ROOT__/src/domain/resolveCulture.js';
import { SettlementPDF } from '__ROOT__/src/pdf/SettlementPDF.jsx';
import { printRecordOf } from '__ROOT__/src/domain/display/printRecord.js';
import { normalizeSettlement } from '__ROOT__/src/domain/normalizeSettlement.js';

/** THE PRINT: SettlementPDF's element tree (the canon dossier variant) walked to its text leaves, as the sameness
 * census walks it (scripts/census/sameness-census.render.census.jsx :: pdfTokens), one line per block, each under its
 * chapter heading (a bold text of 14 pt or more), as the view `Print/<chapter>`. */
function pdfViews(town) {
  const views = {}; let cur = []; let chapter = 'Print/(front)';
  const flush = () => { const t = cur.join(' ').replace(/\s+/g, ' ').trim(); if (t) (views[chapter] ||= []).push(t); cur = []; };
  const walk = (node) => {
    if (node == null || typeof node === 'boolean') return;
    if (typeof node === 'string' || typeof node === 'number') { cur.push(String(node)); return; }
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (typeof node === 'object') {
      if (typeof node.type === 'function') { flush(); walk(node.type(node.props)); flush(); return; }
      if (node.type && typeof node.type === 'object' && typeof node.type.type === 'function') { walk({ type: node.type.type, props: node.props }); return; }
      const st = [node.props?.style].flat(Infinity).reduce((a, x) => (x && typeof x === 'object' ? Object.assign(a, x) : a), {});
      if (st.fontWeight >= 700 && st.fontSize >= 14) { flush(); const h = []; const hw = (n) => { if (n == null || typeof n === 'boolean') return; if (typeof n === 'string' || typeof n === 'number') h.push(String(n)); else if (Array.isArray(n)) n.forEach(hw); else if (n.props) hw(n.props.children); }; hw(node.props?.children); const name = h.join(' ').replace(/\s+/g, ' ').trim().slice(0, 40); if (name) chapter = `Print/${name}`; }
      flush(); walk(node.props?.children); flush();
    }
  };
  walk({ type: SettlementPDF, props: { settlement: printRecordOf(normalizeSettlement(town), { audience: 'owner' }), phase: 'canon', variant: 'canon_dossier', faithUnlocked: true } });
  flush();
  for (const k of Object.keys(views)) views[k] = [...new Set(views[k])];
  return views;
}

const OUT = process.env.SA_OUT;
const PLAN = JSON.parse(readFileSync(process.env.SA_PLAN, 'utf8'));
const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })), { SF_CONTROLLED: true });

afterEach(cleanup);
let ready = false;
for (const row of PLAN) {
  test(row.seed, async () => {
    if (!ready) { await loadGenerationLawPayloads(); ready = true; }
    const cfg = birthConfig({
      ...DEFAULT_CONFIG, ...DIALS, settType: row.size,
      ...(row.crisis ? { selectedStresses: [row.crisis], selectedStressesRandom: false } : {}),
      ...(row.over || {}),
    });
    let town = generateSettlementPipeline(cfg, null, { seed: row.seed, customContent: {} });
    if (process.env.SA_TOKEN) { town = { ...town, config: { ...town.config, culture: process.env.SA_TOKEN }, culturalIdentity: { ...(town.culturalIdentity || {}), key: process.env.SA_TOKEN } }; }
    town = withPublicProse(town, composePublicProse(town));
    mocks.store = storeFor(town, vi.fn);
    const { container } = render(<OutputContainer settlement={town} />);
    const views = await walkDossier(container, { fireEvent, waitFor, expect });
    try { Object.assign(views, pdfViews(town)); } catch (err) { views['Print/THREW'] = [String(err?.message || err).slice(0, 200)]; }
    const e = town.economicState || {};
    writeFileSync(`${OUT}/${row.seed}.json`, JSON.stringify({
      seed: row.seed, size: row.size, crisis: row.crisis, culture: resolveSettlementCulture(town), tier: town.tier,
      terrain: town.config?.terrainType ?? null, route: town.config?.tradeRouteAccess ?? null,
      foodSources: e.foodSecurity?.foodRecord?.foodSources ?? null,
      institutions: (town.institutions || []).map((h) => h.name),
      imports: e.primaryImports || [], exports: e.primaryExports || [],
      views,
    }));
  }, 300000);
}
