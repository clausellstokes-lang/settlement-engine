/** @vitest-environment jsdom */
/**
 * groveCircleSixSurfaces.test.jsx - SOUTH ASIAN BUILD 2, U1b (3): THE HOUSE "Druid Circle" PRINTS "Grove Circle" IN A TOWN OF
 * THE FIVE, ON THE SIX SURFACES THAT NAME IT (the chair's ruling N-6 on the label seam's STOP: one function in the leaf,
 * `churchLinesElsewhere.js :: houseNameShownIn`, read where the name prints; the seam itself is not edited).
 *
 * REDS WHEN: on any of the six surfaces (Systems: Institutions, Services, Power; World: NPCs; Print: Institutions,
 * NPCs) a South-Asian-inspired town that holds the house prints "Druid Circle", or prints no "Grove Circle"; or the same
 * town read as a European one (the control: its record's culture set to the Celtic-inspired, the one of the six that keeps
 * "Druid Circle" by N-39 point 3 (e); the Germanic-inspired until NAMES ROWS B 1 built its row) prints "Grove Circle", or
 * no "Druid Circle".
 *
 * The town is the proof render's own birth `sa1r-village-hills` (SOUTH ASIAN BUILD 1's plan), rendered through the real
 * OutputContainer and walked as the page census walks it (`pageCensusWalk.shared.mjs :: walkDossier`); the print is the
 * canon dossier's element tree, handed the record as the product hands it (`printRecordOf(normalizeSettlement(town))`).
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { DIALS, storeFor, walkDossier } from './pageCensusWalk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import OutputContainer from '../../src/components/OutputContainer.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { SettlementPDF } from '../../src/pdf/SettlementPDF.jsx';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';

const SIX = ['Systems/Institutions', 'Systems/Services', 'Systems/Power', 'World/NPCs', 'Print/Institutions', 'Print/NPCs'];

/** The print's text by chapter (a bold heading of 14 pt or more opens a chapter), as the proof render walks it. */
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
  return views;
}

const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })), { SF_CONTROLLED: true });

afterEach(cleanup);

/** @param {any} town @returns {Promise<Record<string, string[]>>} every view's lines, screen and print */
async function viewsOf(town) {
  mocks.store = storeFor(town, vi.fn);
  const { container } = render(<OutputContainer settlement={town} />);
  const views = await walkDossier(container, { fireEvent, waitFor, expect });
  cleanup();
  return { ...views, ...pdfViews(town) };
}
/** @param {Record<string, string[]>} views @param {string} view @param {string} word */
// RE-AIMED 2026-12-22 (RUN 2, row 392): the house prints in sentence case, "Grove circle" and "Druid circle"; the stored name is unchanged, and the word that may not print is refused in either case.
const prints = (views, view, word) => (views[view] || []).some((l) => typeof l === 'string' && l.includes(word));
/** @param {Record<string, string[]>} views @param {string} view @param {string} word the word that may not print, in either case */
const printsAnyCase = (views, view, word) => (views[view] || []).some((l) => typeof l === 'string' && l.toLowerCase().includes(word.toLowerCase()));

describe('U1b (3), N-6: "Druid Circle" prints "Grove Circle" in a town of the five, on the six surfaces', () => {
  /** @type {any} */ let born;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: 'village', culture: 'south_asian', terrainOverride: 'hills' });
    // RE-AIMED 2026-12-23 (RUN 9, 81215189b0, R126: every major power for every settlement): the archdruid of sa1r-village-hills is no longer of the
    // print's three full cards, the ones that name a house; of -0..511, -511 is the lowest whose archdruid is and whose six surfaces all print it
    // RE-KEYED 2026-12-23 (RUN 22): was sa1r-village-hills-511; its archdruid is of no full card of the print now; of -0..609 the lowest that all six surfaces print: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
    // RE-KEYED 2026-12-25: sa1r-village-hills-609 -> -12; its archdruid is of no full card of the print now; of -0..399 the lowest that all six surfaces print, the joined lanes of 2026-12-24 and 25 (goods, trade and the people of a conflict) dealt the births anew; the lowest of the family that shows it
    born = generateSettlementPipeline(cfg, null, { seed: 'sa1r-village-hills-12', customContent: {} });
  }, 300000);

  test('the fixture holds the house, and the record keeps its stored name', () => {
    expect((born.institutions || []).map((/** @type {any} */ h) => h.name)).toContain('Druid Circle');
  });

  test('the South-Asian-inspired town: each of the six prints "Grove Circle" and never "Druid Circle"', async () => {
    const town = withPublicProse(born, composePublicProse(born));
    const views = await viewsOf(town);
    expect(SIX.filter((v) => !prints(views, v, 'Grove circle')), 'surfaces that print no "Grove Circle"').toEqual([]);
    expect(SIX.filter((v) => printsAnyCase(views, v, 'Druid circle')), 'surfaces that print "Druid Circle"').toEqual([]);
  }, 300000);

  test('the control, the same town read as a European one: each of the six prints "Druid Circle" and never "Grove Circle"', async () => {
    // RE-AIMED 2026-12-14 by NAMES ROWS B 1 (N-96 (b)): the control's culture moved from the Germanic-inspired, whose row is
    // now built, to the Celtic-inspired, which keeps "Druid Circle" (N-39 point 3 (e)); the control's property is unchanged.
    const german = { ...born, config: { ...born.config, culture: 'celtic' } };
    const town = withPublicProse(german, composePublicProse(german));
    const views = await viewsOf(town);
    expect(SIX.filter((v) => !prints(views, v, 'Druid circle')), 'surfaces that print no "Druid Circle"').toEqual([]);
    expect(SIX.filter((v) => printsAnyCase(views, v, 'Grove circle')), 'surfaces that print "Grove Circle"').toEqual([]);
  }, 300000);
});
