/** @vitest-environment jsdom */
/**
 * doorsCuresCorpusCompile.test.jsx — WHILE CUSTOM CONTENT IS CLOSED, NO STAGE OF THE
 * SURVEYOR'S WORKSHOP STARTS OR PRICES ITS COMPILE (src/lib/underDevelopment.js; the
 * seventeenth chair's ruling T-35, unit 2).
 *
 * Guaranteed while the custom content door is closed: the Corpus stage keeps its tab and
 * shows the custom content door in its body's place, as the Content stage does; no draft
 * control, no price of a draft, and no request to the compile's function. The workshop
 * still opens on its first open stage. With the door opened by the one helper
 * (tests/helpers/openDoors.js), the stage mounts its body as before: the control, its
 * price, and its request to the compile's function are there.
 *
 * The backend is a RECORDING DOUBLE: every call of the client's function transport and
 * every fetch is recorded, so the assertion is about what the browser asks for.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const H = vi.hoisted(() => ({
  open: null, // null: the real registry; an array: those doors opened by the double
  requests: [], // every request the page made of the backend: [kind, target]
  storeState: null,
}));

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    functions: {
      invoke: async (slug) => {
        H.requests.push(['function', slug]);
        return { data: { draft: { entries: [] } }, error: null };
      },
    },
    rpc: async (name) => { H.requests.push(['rpc', name]); return { data: null, error: null }; },
    from: (table) => { H.requests.push(['table', table]); throw new Error('no table in this test'); },
  },
}));
vi.mock('../../src/lib/analytics.js', () => ({ track: () => {}, EVENTS: {} }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), useRoute: () => ({ view: 'home', params: {} }) }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(H.storeState);
  useStore.getState = () => H.storeState;
  useStore.setState = () => {};
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/components/surveyor/useSurveyorContext.js', () => ({
  useSurveyorContext: () => ({ anchorLabel: 'Test Town', creditBalance: 30, ctx: {} }),
}));
// The other stage bodies, doubled: this file is about the Corpus stage's own body, which is real.
const body = (id) => () => <div data-testid={`stage-${id}`} />;
vi.mock('../../src/components/surveyor/CustomContentPanel.jsx', () => ({ default: body('content') }));
vi.mock('../../src/components/surveyor/ConstructionPanel.jsx', () => ({ default: body('construct') }));
vi.mock('../../src/components/surveyor/InterpretApplyPanel.jsx', () => ({ default: body('apply') }));
vi.mock('../../src/components/surveyor/AutonomyPanel.jsx', () => ({ default: body('autonomy') }));

import { DOOR } from '../../src/lib/underDevelopment.js';

const WORDS = 'Under development';
const INTENT = 'three gravelly voice lines for a harbor-master';

async function loadWorkshop() {
  vi.resetModules();
  return (await import('../../src/components/surveyor/SurveyorWorkshop.jsx')).default;
}
const stageGroup = () => screen.getByRole('group', { name: 'Surveyor write stage' });
const tab = (name) => [...stageGroup().querySelectorAll('button')].find((n) => n.textContent === name);
const doorOf = () => document.querySelector('[data-under-development]');
const draftControl = () => screen.queryByRole('button', { name: /Draft with the Surveyor|Drafting/ });
const intentField = () => screen.queryByLabelText('Describe the corpus prose to draft');
const price = () => screen.queryByText(/credits? per draft/);

/** Every way the page could start the compile: type an intent and press each draft control there is. */
async function tryToCompile() {
  const field = intentField();
  if (field) fireEvent.change(field, { target: { value: INTENT } });
  const control = draftControl();
  if (control) fireEvent.click(control);
  // Let any started draft reach its transport.
  await new Promise((r) => setTimeout(r, 30));
}

let fetchSpy;
beforeEach(() => {
  H.open = null;
  H.requests = [];
  H.storeState = {
    settlement: null, savedSettlements: [], campaigns: [], activeCampaignId: null, creditBalance: 30,
    corpusCandidates: [], stageCorpusCandidates: vi.fn(), reviewCorpusCandidate: vi.fn(), removeCorpusCandidate: vi.fn(),
  };
  fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    H.requests.push(['fetch', String(url)]);
    return new Response('{}', { status: 503 });
  });
});
afterEach(() => { cleanup(); fetchSpy.mockRestore(); vi.clearAllMocks(); });

describe('custom content closed: the Corpus stage shows the custom content door and asks for no compile', () => {
  test('chosen by hand, the Corpus stage is the door: no draft control, no price, no request', async () => {
    const Workshop = await loadWorkshop();
    render(<Workshop open onClose={() => {}} />);
    expect(stageGroup()).toBeTruthy();
    fireEvent.click(tab('Corpus'));
    await waitFor(() => expect(doorOf()).toBeTruthy());
    expect(doorOf().getAttribute('data-under-development')).toBe(DOOR.CUSTOM_CONTENT);
    expect(doorOf().textContent).toContain(WORDS);
    await tryToCompile();
    expect(intentField()).toBeNull();
    expect(draftControl()).toBeNull();
    expect(price()).toBeNull();
    expect(H.requests).toEqual([]);
  });

  test('asked for the Corpus stage by name, the workshop lands on the same door', async () => {
    const Workshop = await loadWorkshop();
    render(<Workshop open onClose={() => {}} initialStage="corpus" initialPrompt={INTENT} />);
    await waitFor(() => expect(doorOf()).toBeTruthy());
    expect(doorOf().getAttribute('data-under-development')).toBe(DOOR.CUSTOM_CONTENT);
    await tryToCompile();
    expect(draftControl()).toBeNull();
    expect(price()).toBeNull();
    expect(H.requests).toEqual([]);
  });

  test('asked for no stage, the workshop still opens on its first open stage (Build)', async () => {
    const Workshop = await loadWorkshop();
    render(<Workshop open onClose={() => {}} />);
    expect(await screen.findByTestId('stage-construct')).toBeTruthy();
    expect(doorOf()).toBeNull();
  });
});

describe('custom content opened by the helper: the Corpus stage is what it was', () => {
  test('the draft control and its price are there, and a draft asks the compile function', async () => {
    H.open = [DOOR.CUSTOM_CONTENT];
    const Workshop = await loadWorkshop();
    render(<Workshop open onClose={() => {}} initialStage="corpus" />);
    await waitFor(() => expect(draftControl()).toBeTruthy());
    expect(doorOf()).toBeNull();
    expect(price()).toBeTruthy();
    await tryToCompile();
    await waitFor(() => expect(H.requests).toContainEqual(['function', 'custom-content']), { timeout: 8000 });
  });
});
