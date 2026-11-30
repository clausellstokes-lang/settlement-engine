/** @vitest-environment jsdom */
/**
 * COLD-READ PILOT (2026-11-30) — the OWNER's printed pages of each plan row: the dossier (OutputContainer, every group,
 * sub-tab and disclosure, with taps), the SESSION screen (SessionMode, which prints the one Tonight sheet over
 * printRecordOf(town, owner) and the NPC, hook and state panels below it), and the PDF's element tree walked to its text
 * (the census's pdfLines) for the default draft export. The store and the four leaf mocks are the sameness census's
 * (scripts/census/sameness-census.render.census.jsx), with the DM's custom traditions added to the store as the app's
 * store holds them. Run only by run.sh through its own vitest config; named `*.render.jsx` so no test glob takes it.
 */
import { afterEach, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { storeFor } from '../../../../../tests/components/pageCensusWalk.shared.mjs';
import { walkDossierTaps, pageText, plainText } from './walk.shared.mjs';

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
import { bornAndStamped } from './birth.shared.mjs';

const OUT = String(process.env.CRP_OUT);
const PLAN = JSON.parse(readFileSync(String(process.env.CRP_PLAN), 'utf8'));
const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })), { SF_CONTROLLED: true });

/** The owner's store: the census's storeFor, the DM's custom traditions, the born record's systemState (as the forge sets it). */
const ownerStore = (town, born, row) => ({
  ...storeFor(town, vi.fn),
  customContent: { traditions: row.customTraditions || [] },
  systemState: deriveSystemState(born),
});

afterEach(cleanup);
let warmed = false;
// THE WARM-UP (the census's flake proof): one discarded render loads every lazy chunk before a row is written.
test('warm-up (discarded)', async () => {
  const { born, town } = await bornAndStamped(PLAN[0]);
  mocks.store = ownerStore(town, born, PLAN[0]);
  const { container } = render(<OutputContainer settlement={town} />);
  await walkDossierTaps(container);
  warmed = true;
}, 600000);

for (const row of PLAN) {
  test(row.seed, async () => {
    if (!warmed) throw new Error('warm-up failed');
    const dir = `${OUT}/${row.seed}`; mkdirSync(dir, { recursive: true });
    const { born, town, config, fingerprint } = await bornAndStamped(row);
    writeFileSync(`${dir}/record.json`, JSON.stringify({ seed: row.seed, label: row.label, size: row.size, choices: row.choices, customTraditions: row.customTraditions || [], fingerprint, config, town }, null, 1));
    // 1. the owner's dossier
    mocks.store = ownerStore(town, born, row);
    {
      const { container } = render(<OutputContainer settlement={town} />);
      const walked = await walkDossierTaps(container);
      writeFileSync(`${dir}/owner.json`, JSON.stringify(walked));
      writeFileSync(`${dir}/owner.txt`, pageText(walked));
      cleanup();
    }
    // 2. the session screen
    {
      const { container } = render(<SessionMode settlement={town} onClose={vi.fn()} />);
      await new Promise((r) => setTimeout(r, 50));
      writeFileSync(`${dir}/session.txt`, plainText(container));
      cleanup();
    }
    writeFileSync(`${dir}/owner.fingerprint`, `${fingerprint}\n`);
  }, 600000);
}
