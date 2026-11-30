/** @vitest-environment jsdom */
/**
 * COLD-READ PILOT, SIZING (2026-11-30, the chair's follow-up): for each C or V plan row (SAMENESS-MEASURE's corpora,
 * born exactly as that seat births them: birth.shared.mjs :: bornAsSameness), the OWNER's printed page (the census walk:
 * every group, sub-tab and disclosure) and the SESSION screen, plus the record fields that hold every base-vocabulary and
 * party word (size.vocab.mjs :: attribute). One jsonl line a town into <CRP_OUT>/owner.<CRP_SHARD>.jsonl; a town already
 * written is skipped, so a run resumes. The mocks and store are owner.render.jsx's. Run by size-run.sh only.
 */
import { afterEach, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { storeFor } from '../../../../../tests/components/pageCensusWalk.shared.mjs';
import { walkCensus, linesWithHeading } from './walk.shared.mjs';
import { BASE_RE, PARTY_RE, attribute } from './size.vocab.mjs';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../../../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../../../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../../../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../../../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import OutputContainer from '../../../../../src/components/OutputContainer.jsx';
import SessionMode from '../../../../../src/components/session/SessionMode.jsx';
import { deriveSystemState } from '../../../../../src/domain/state/deriveSystemState.js';
import { bornAsSameness, cultureOf } from './birth.shared.mjs';

const OUT = String(process.env.CRP_OUT); const SHARD = String(process.env.CRP_SHARD);
const FILE = `${OUT}/owner.${SHARD}.jsonl`;
const PLAN = JSON.parse(readFileSync(String(process.env.CRP_PLAN), 'utf8'));
const done = new Set(existsSync(FILE) ? readFileSync(FILE, 'utf8').split('\n').filter(Boolean).map((l) => { try { const j = JSON.parse(l); return `${j.corpus}:${j.seed}`; } catch { return ''; } }) : []);
const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })), { SF_CONTROLLED: true });

afterEach(cleanup);
let warmed = false;
test('warm-up (discarded)', async () => {
  const { born, town } = await bornAsSameness(PLAN[0]);
  mocks.store = { ...storeFor(town, vi.fn), systemState: deriveSystemState(born) };
  const { container } = render(<OutputContainer settlement={town} />);
  await walkCensus(container);
  warmed = true;
}, 900000);

for (const row of PLAN) {
  test(`${row.corpus}:${row.seed}`, async () => {
    if (!warmed) throw new Error('warm-up failed');
    if (done.has(`${row.corpus}:${row.seed}`)) return;
    const t0 = Date.now();
    const { born, town } = await bornAsSameness(row);
    mocks.store = { ...storeFor(town, vi.fn), systemState: deriveSystemState(born) };
    let owner; let session;
    {
      const { container } = render(<OutputContainer settlement={town} />);
      owner = await walkCensus(container);
      cleanup();
    }
    {
      const { container } = render(<SessionMode settlement={town} onClose={vi.fn()} />);
      await new Promise((r) => setTimeout(r, 20));
      session = linesWithHeading(container).map(([l]) => l);
      cleanup();
    }
    const line = {
      corpus: row.corpus, seed: row.seed, size: row.size, culture: cultureOf(town),
      magicExists: town.config?.magicExists, contentProfile: town.config?.contentProfile ?? null,
      owner, session, attrib: { base: attribute(town, BASE_RE), party: attribute(town, PARTY_RE) }, ms: Date.now() - t0,
    };
    appendFileSync(FILE, `${JSON.stringify(line)}\n`);
  }, 900000);
}
