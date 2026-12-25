/** @vitest-environment jsdom */
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { writeFileSync, readFileSync } from 'node:fs';
import { storeFor, walkDossier } from '/home/user/settlement-engine/tests/components/pageCensusWalk.shared.mjs';
const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('/home/user/settlement-engine/src/store/index.js', () => { const useStore = (s) => s(mocks.store); useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store; return { useStore }; });
vi.mock('/home/user/settlement-engine/src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('/home/user/settlement-engine/src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('/home/user/settlement-engine/src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
import OutputContainer from '/home/user/settlement-engine/src/components/OutputContainer.jsx';
import { generateSettlementPipeline } from '/home/user/settlement-engine/src/generators/generateSettlementPipeline.js';
import { foldSeat } from '/home/user/settlement-engine/src/domain/openSettlement.js';
import { withPublicProse } from '/home/user/settlement-engine/src/domain/display/publicProse.js';
import { composePublicProse } from '/home/user/settlement-engine/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from '/home/user/settlement-engine/src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '/home/user/settlement-engine/src/store/configSlice.js';
const OUT = process.env.PO; const PLAN = JSON.parse(readFileSync(process.env.PP, 'utf8'));
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })), { SF_CONTROLLED: true });
afterEach(cleanup);
let ready = false;
for (const row of PLAN) test(row.seed, async () => {
  if (!ready) { await loadGenerationLawPayloads(); ready = true; }
  const cfg = row.bare ? { settType: row.size } : { ...DEFAULT_CONFIG, settType: row.size, ...(row.crisis ? { selectedStresses: [row.crisis], selectedStressesRandom: false } : {}) };
  let town = generateSettlementPipeline(birthConfig(cfg), null, { seed: row.seed, customContent: {} });
  const raw = JSON.stringify(town);
  town = foldSeat(town);
  town = withPublicProse(town, composePublicProse(town));
  mocks.store = storeFor(town, vi.fn);
  const { container } = render(<OutputContainer settlement={town} />);
  const views = await walkDossier(container, { fireEvent, waitFor, expect });
  writeFileSync(`${OUT}/${row.seed}.json`, JSON.stringify({ ...row, views }));
  writeFileSync(`${OUT}/${row.seed}.rec`, raw);
}, 300000);
