/** @vitest-environment jsdom */
/**
 * ACCEPT READ B (2026-12-04) — the OWNER's printed pages of each plan row, brought up from the cold-read pilot's
 * owner.render.jsx: the dossier (OutputContainer, every group, sub-tab and disclosure, with taps) and the SESSION screen
 * (SessionMode). The store is the census's storeFor (copied in store.shared.mjs so both trees get the same shape), with
 * the born record's systemState as the forge sets it. No custom content (the read's rule), so no custom traditions.
 * The same file runs on both trees (OutputContainer and SessionMode exist on each). Run only by run.sh.
 */
import { afterEach, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { storeFor } from './store.shared.mjs';
import { walkDossierTaps, pageText, plainText } from './walk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../../../../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../../../../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../../../../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../../../../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import OutputContainer from '../../../../../../src/components/OutputContainer.jsx';
import SessionMode from '../../../../../../src/components/session/SessionMode.jsx';
import { deriveSystemState } from '../../../../../../src/domain/state/deriveSystemState.js';
import { bornAndStamped } from './birth.shared.mjs';

const OUT = String(process.env.CRP_OUT);
const PLAN_RAW = JSON.parse(readFileSync(String(process.env.CRP_PLAN), 'utf8'));
const PLAN = (Array.isArray(PLAN_RAW) ? PLAN_RAW : PLAN_RAW.towns).filter((r) => !process.env.CRP_ONLY || process.env.CRP_ONLY.split(',').includes(r.id));
const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })), { SF_CONTROLLED: true });

const ownerStore = (town, born) => ({ ...storeFor(town, vi.fn), customContent: { traditions: [] }, systemState: deriveSystemState(born) });
const errors = [];
const origError = console.error;
console.error = (...a) => { errors.push(a.map((x) => (x instanceof Error ? x.stack : String(x))).join(' ').slice(0, 600)); origError(...a); };

afterEach(cleanup);
let warmed = false;
test('warm-up (discarded)', async () => {
  const { born, town } = await bornAndStamped(PLAN[0]);
  mocks.store = ownerStore(town, born);
  const { container } = render(<OutputContainer settlement={town} />);
  await walkDossierTaps(container);
  warmed = true;
}, 900000);

for (const row of PLAN) {
  test(row.id, async () => {
    if (!warmed) throw new Error('warm-up failed');
    const dir = `${OUT}/${row.id}`; mkdirSync(dir, { recursive: true });
    const t0 = Date.now();
    errors.length = 0;
    const { born, town, config, fingerprint } = await bornAndStamped(row);
    writeFileSync(`${dir}/record.json`, JSON.stringify({ id: row.id, seed: row.seed, label: row.label, size: row.size, choices: row.choices, randomSliderMode: row.randomSliderMode !== false, fingerprint, config, town }, null, 1));
    mocks.store = ownerStore(town, born);
    {
      const { container } = render(<OutputContainer settlement={town} />);
      const walked = await walkDossierTaps(container);
      writeFileSync(`${dir}/owner.json`, JSON.stringify(walked));
      writeFileSync(`${dir}/owner.txt`, pageText(walked));
      cleanup();
    }
    {
      const { container } = render(<SessionMode settlement={town} onClose={vi.fn()} />);
      await new Promise((r) => setTimeout(r, 50));
      writeFileSync(`${dir}/session.txt`, plainText(container));
      cleanup();
    }
    writeFileSync(`${dir}/owner.errors.txt`, errors.join('\n----\n'));
    writeFileSync(`${dir}/owner.fingerprint`, `${fingerprint}\n${Date.now() - t0} ms\n`);
  }, 1800000);
}
