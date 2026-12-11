/**
 * @vitest-environment jsdom
 *
 * surveyorBuildRefusalSaid.test.jsx — ENGINE-CURE 16, unit B (the second reader's row S1): THE
 * SURVEYOR WORKSHOP'S BUILD TAB SAYS WHAT THE SERVICE REFUSES.
 *
 * In a build that generates through the engine service, the Build tab's settlement preview runs the
 * service's `derive` op (`ConstructionPanel.jsx`, `runRemoteDerive`). Its catch printed "Generation
 * failed. The config could not be built." for every failure. THE GUARANTEE:
 *   - a refusal because the account is not active is SAID, in the forge's own sentence
 *     (`refusals.accountInactiveForge`: no settlement was made);
 *   - a refusal because the session was superseded hands the page to the sign-out notice
 *     (`evictSession`), as the forge and the re-roll do, and prints nothing of its own;
 *   - every other failure prints what it printed before.
 * The settlement scope stands behind no closed door; the panel is rendered whole, the store, the
 * Surveyor's transport and the service's transport stood in for.
 *
 * @enforced-by this test
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';

const { storeRef, deriveRef } = vi.hoisted(() => ({ storeRef: { current: {} }, deriveRef: { rejectWith: null } }));

vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(storeRef.current) }));
vi.mock('../../src/hooks/useRoute.js', () => ({ useRoute: () => ({ view: 'home', params: {} }) }));
vi.mock('../../src/lib/surveyorWrite.js', () => ({
  compileConstruction: async () => ({
    ok: true, rawConfig: { settType: 'town', population: 4200 }, rawConstraints: { resilience: 'high' },
    musings: [], byok: false, earlyAccess: true,
  }),
  reviseConstruction: async () => ({ ok: false, error: 'unused' }),
}));
vi.mock('../../src/lib/engineRemote.js', () => ({
  runRemoteDerive: async () => { throw deriveRef.rejectWith; },
}));

import ConstructionPanel from '../../src/components/surveyor/ConstructionPanel.jsx';
import { refusalCopy } from '../../src/components/primitives/RefusalNotice.jsx';

const INACTIVE = Object.assign(new Error('refused'), { code: 'engine_refused', status: 403, serverError: 'Account is not active' });
const SUPERSEDED = Object.assign(new Error('refused'), { code: 'engine_refused', status: 401, serverError: 'session_superseded' });
const UNAVAILABLE = Object.assign(new Error('unavailable'), { code: 'engine_unavailable' });
const FORBIDDEN = Object.assign(new Error('refused'), { code: 'engine_refused', status: 403, serverError: 'forbidden' });
const TODAY = 'Generation failed. The config could not be built.';

beforeEach(() => {
  vi.stubEnv('VITE_ENGINE_REMOTE', 'true');
  storeRef.current = { settlement: null, savedSettlements: [], campaigns: [], activeCampaignId: null,
    selectedSettlementId: null, activeSaveId: null, creditBalance: 30,
    instantWorld: vi.fn(), setActiveSaveId: vi.fn(), evictSession: vi.fn() };
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

/** Compile a config, then the preview's "Forge and compare", the service rejecting with `rejection`. */
async function previewRefusedWith(rejection) {
  deriveRef.rejectWith = rejection;
  render(<ConstructionPanel />);
  fireEvent.change(screen.getByLabelText(/describe what the surveyor should build/i), { target: { value: 'a resilient fishing town' } });
  fireEvent.click(screen.getByRole('button', { name: /compile config/i }));
  await waitFor(() => screen.getByTestId('construct-config'), { timeout: 30_000 });
  fireEvent.click(screen.getByRole('button', { name: /^forge and compare$/i }));
  // The preview loads the generation laws' payloads first, so the run is awaited, not a fixed time.
  await waitFor(() => expect(screen.getByRole('button', { name: /^forge and compare$/i }).disabled).toBe(false), { timeout: 30_000 });
  const sentence = refusalCopy('accountInactiveForge')?.body ?? null;
  return {
    saysTheAccountSentence: Boolean(sentence) && screen.queryByText(sentence) !== null,
    printsToday: screen.queryByText(TODAY) !== null,
    evicted: storeRef.current.evictSession.mock.calls.length,
  };
}

describe('ENGINE-CURE 16 unit B: the Surveyor workshop\'s Build tab says what the service refuses', () => {
  it('THE BUILD TAB\'S PREVIEW, REFUSED BECAUSE THE ACCOUNT IS NOT ACTIVE, IS SAID in the forge\'s own sentence', async () => {
    expect(await previewRefusedWith(INACTIVE)).toEqual({ saysTheAccountSentence: true, printsToday: false, evicted: 0 });
  }, 60_000);

  it('THE BUILD TAB\'S PREVIEW, REFUSED BECAUSE THE SESSION WAS SUPERSEDED, HANDS THE PAGE TO THE SIGN-OUT NOTICE and prints nothing of its own', async () => {
    expect(await previewRefusedWith(SUPERSEDED)).toEqual({ saysTheAccountSentence: false, printsToday: false, evicted: 1 });
  }, 60_000);

  for (const [name, rejection] of [['the service unavailable', UNAVAILABLE], ['another refusal', FORBIDDEN], ['a failure with no code', new Error('boom')]]) {
    it(`the Build tab's preview, failing otherwise (${name}), prints what it printed before`, async () => {
      expect(await previewRefusedWith(rejection)).toEqual({ saysTheAccountSentence: false, printsToday: true, evicted: 0 });
    }, 60_000);
  }
});
