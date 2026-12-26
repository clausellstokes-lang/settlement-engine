/** @vitest-environment jsdom */
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { writeFileSync } from 'node:fs';
import { storeFor, walkDossier } from '../components/pageCensusWalk.shared.mjs';
const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../src/store/index.js', () => { const useStore = (sel) => sel(mocks.store); useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store; return { useStore }; });
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
import OutputContainer from '../../src/components/OutputContainer.jsx';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { born } from '../helpers/round2Force.js';
import { SettlementPDF } from '../../src/pdf/SettlementPDF.jsx';
import { buildPrintProse } from '../../src/domain/display/stateProse/printProse.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { SIZES, tally, towns } from './lib.mjs';
const leaves = (node, out = []) => { if (node == null || typeof node === 'boolean') return out; if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; } if (Array.isArray(node)) { for (const n of node) leaves(n, out); return out; } if (typeof node.type === 'function') return leaves(node.type(node.props), out); return leaves(node.props?.children, out); };
const book = (s) => { const r = printRecordOf(s, { audience: 'owner' }); return leaves(SettlementPDF({ settlement: r, phase: 'canon', stateProse: buildPrintProse(r, {}) })).join('\n'); };
window.matchMedia = (q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
afterEach(cleanup);
const I = Number(process.env.I), N = Number(process.env.N), SEEDS = Number(process.env.SEEDS || 2);
test('walk', async () => {
  await loadGenerationLawPayloads(); const map = {}; let j = -1, n = 0; const views0 = {};
  for (const z of (process.env.ONLY ? process.env.ONLY.split(',') : [...SIZES].reverse())) for (let i = 0; i < SEEDS; i++) { j++; if (j % N !== I) continue; const b = born(i % 2 ? `x-under_siege+occupied-${z}-${i}` : `b-${z}-${i + 200}`);
    let c = -1; for (let [k, s] of towns(applyTownChange, b)) { c++; if ((c + j) % Number(process.env.STEP || 1)) continue; s = withPublicProse(s, composePublicProse(s)); mocks.store = storeFor(s, vi.fn);
      const { container, unmount } = render(<OutputContainer settlement={s} />); const views = await walkDossier(container, { fireEvent, waitFor, expect }); n++;
      for (const [v, lines] of Object.entries(views)) { views0[v] = 1; tally(map, s, v, `${z}-${i} ${k}`, lines.join('\n')); } unmount(); try { tally(map, s, 'book', `${z}-${i} ${k}`, book(s)); } catch (e) { map['BOOK THREW ' + String(e.stack).slice(0, 400)] = { n: 1, w: { book: 1 }, k }; } } writeFileSync(`${process.env.OUT}.${I}.json`, JSON.stringify({ stat: { towns: n, views: Object.keys(views0) }, cls: {}, map })); }
});
