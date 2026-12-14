/** @vitest-environment jsdom */
/**
 * doorsWorksSurveyor.test.jsx — THE SURVEYOR'S WORKSHOP BEHIND THE DOORS
 * (src/lib/underDevelopment.js; the owner's order of 2026-12-06).
 *
 * Guaranteed while a door is closed: each stage whose feature is closed keeps its tab and
 * shows the door (the two words) in its body's place, none of its controls, and its lazy
 * body is never imported; the Build stage offers no Realm scope; a prompt routed to a
 * closed stage or scope lands on that door; asked for no stage or an unknown one, the
 * workshop opens on its first open stage, never on a door. With the doors opened by the one helper
 * (tests/helpers/openDoors.js), every stage and scope mounts what it mounted before.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const H = vi.hoisted(() => ({
  open: null, // null: the real registry; an array: those doors opened by the double
  importerCalls: [], // the source of every lazy importer the workshop called
  storeState: null,
}));

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  // Asked at each call, so a test opens doors by setting H.open (null: the real registry).
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), useRoute: () => ({ view: 'home', params: {} }) }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(H.storeState);
  useStore.getState = () => H.storeState;
  useStore.setState = () => {};
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/store/campaignRuntimeView.js', async () => {
  const { lazy } = await import('react');
  return {
    createRetryableCampaignLazy: (_store, importer) => lazy(() => { H.importerCalls.push(String(importer)); return importer(); }),
    createRetryableLazy: (importer) => lazy(() => { H.importerCalls.push(String(importer)); return importer(); }),
  };
});
vi.mock('../../src/components/surveyor/useSurveyorContext.js', () => ({
  useSurveyorContext: () => ({ anchorLabel: 'Test Town', creditBalance: 30, ctx: {} }),
}));
vi.mock('../../src/lib/surveyorWrite.js', () => ({
  compileConstruction: vi.fn(async () => ({ ok: false, error: 'not in this test' })),
  reviseConstruction: vi.fn(),
}));

// The stage bodies, doubled so a mount is seen; an import is counted at the lazy importer.
const body = (id) => ({ initialPrompt, initialScope }) => (
  <div data-testid={`stage-${id}`} data-prompt={initialPrompt} data-scope={initialScope || ''}>
    <button type="button">{`${id} control`}</button>
  </div>
);
vi.mock('../../src/components/surveyor/CustomContentPanel.jsx', () => ({ default: body('content') }));
vi.mock('../../src/components/surveyor/ConstructionPanel.jsx', () => ({ default: body('construct') }));
vi.mock('../../src/components/surveyor/InterpretApplyPanel.jsx', () => ({ default: body('apply') }));
vi.mock('../../src/components/surveyor/AutonomyPanel.jsx', () => ({ default: body('autonomy') }));
vi.mock('../../src/components/surveyor/CorpusFactoryPanel.jsx', () => ({ default: body('corpus') }));

import { DOOR } from '../../src/lib/underDevelopment.js';
import { routeDoorPrompt } from '../../src/domain/intent/doorRouter.js';

const WORDS = 'Under development';
const TABS = ['Content', 'Build', 'Apply', 'Run', 'Corpus'];

/** A fresh module graph per test: the lazy stage bodies and the registry's double re-read H. */
async function loadWorkshop() {
  vi.resetModules();
  return (await import('../../src/components/surveyor/SurveyorWorkshop.jsx')).default;
}
async function loadConstruction() {
  vi.resetModules();
  return (await vi.importActual('../../src/components/surveyor/ConstructionPanel.jsx')).default;
}
/** How many times the workshop called the lazy importer of a stage body (by its file). */
const imported = (file) => H.importerCalls.filter((src) => src.includes(`${file}.jsx`)).length;
const importedAny = () => ['CustomContentPanel', 'ConstructionPanel', 'InterpretApplyPanel', 'AutonomyPanel', 'CorpusFactoryPanel']
  .reduce((n, f) => n + imported(f), 0);

const stageGroup = () => screen.getByRole('group', { name: 'Surveyor write stage' });
const tabs = () => [...stageGroup().querySelectorAll('button')].map((n) => n.textContent);
const tab = (name) => [...stageGroup().querySelectorAll('button')].find((n) => n.textContent === name);
const doorOf = () => document.querySelector('[data-under-development]');

beforeEach(() => {
  H.open = null;
  H.importerCalls = [];
  H.storeState = {
    settlement: null, savedSettlements: [], campaigns: [], activeCampaignId: null, selectedSettlementId: null,
    activeSaveId: null, creditBalance: 30, phase: 'draft', instantWorld: vi.fn(), setActiveSaveId: vi.fn(),
  };
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('closed: the workshop keeps every tab and puts the door in each closed stage', () => {
  test('Content shows the custom-content door, none of its controls, and its body is never imported', async () => {
    const SurveyorWorkshop = await loadWorkshop();
    render(<SurveyorWorkshop open initialStage="content" initialPrompt="invent a custom item" initialScope="settlement" />);
    await waitFor(() => expect(doorOf()).not.toBeNull());
    expect(tabs()).toEqual(TABS);
    expect(doorOf().getAttribute('data-under-development')).toBe(DOOR.CUSTOM_CONTENT);
    expect(doorOf().textContent).toBe(WORDS);
    expect(screen.queryByTestId('stage-content')).toBeNull();
    expect(screen.queryByText('content control')).toBeNull();
    expect(imported('CustomContentPanel')).toBe(0);
  });

  test('Run shows the realm door, none of its controls, and its body is never imported', async () => {
    const SurveyorWorkshop = await loadWorkshop();
    render(<SurveyorWorkshop open initialStage="autonomy" initialPrompt="keep advancing the world" initialScope="realm" />);
    await waitFor(() => expect(doorOf()).not.toBeNull());
    expect(tabs()).toEqual(TABS);
    expect(doorOf().getAttribute('data-under-development')).toBe(DOOR.REALM);
    expect(doorOf().textContent).toBe(WORDS);
    expect(screen.queryByTestId('stage-autonomy')).toBeNull();
    expect(imported('AutonomyPanel')).toBe(0);
  });

  test('Build routed to its realm scope shows the realm door; its body is never imported', async () => {
    const SurveyorWorkshop = await loadWorkshop();
    render(<SurveyorWorkshop open initialStage="construct" initialPrompt="construct a realm" initialScope="realm" />);
    await waitFor(() => expect(doorOf()).not.toBeNull());
    expect(doorOf().getAttribute('data-under-development')).toBe(DOOR.REALM);
    expect(screen.queryByTestId('stage-construct')).toBeNull();
    expect(imported('ConstructionPanel')).toBe(0);
  });

  test('Build in its settlement scope and Apply mount their bodies as before; Corpus shows the custom-content door', async () => {
    const SurveyorWorkshop = await loadWorkshop();
    render(<SurveyorWorkshop open initialStage="construct" initialPrompt="build a town" initialScope="settlement" />);
    const built = await screen.findByTestId('stage-construct');
    expect(built.getAttribute('data-scope')).toBe('settlement');
    expect(doorOf()).toBeNull();
    fireEvent.click(tab('Apply'));
    expect(await screen.findByTestId('stage-apply')).toBeTruthy();
    expect(doorOf()).toBeNull();
    fireEvent.click(tab('Corpus'));
    await waitFor(() => expect(doorOf()).not.toBeNull());
    expect(doorOf().getAttribute('data-under-development')).toBe(DOOR.CUSTOM_CONTENT);
    expect(doorOf().textContent).toBe(WORDS);
    expect(screen.queryByTestId('stage-corpus')).toBeNull();
    expect(screen.queryByText('corpus control')).toBeNull();
    expect(imported('CorpusFactoryPanel')).toBe(0);
  });

  test('choosing a closed tab by hand lands on its door, and its body is never imported', async () => {
    const SurveyorWorkshop = await loadWorkshop();
    render(<SurveyorWorkshop open initialStage="apply" />);
    await screen.findByTestId('stage-apply');
    fireEvent.click(tab('Run'));
    await waitFor(() => expect(doorOf()?.getAttribute('data-under-development')).toBe(DOOR.REALM));
    fireEvent.click(tab('Content'));
    await waitFor(() => expect(doorOf()?.getAttribute('data-under-development')).toBe(DOOR.CUSTOM_CONTENT));
    expect(imported('AutonomyPanel')).toBe(0);
    expect(imported('CustomContentPanel')).toBe(0);
  });

  // THE OPENING STAGE (the chair's ruling on DOORS 5's build): asked for no stage, or for an
  // id the workshop does not know, it opens on its FIRST OPEN stage, never on a door.
  test('asked for no stage, or an unknown one, the workshop opens on its first open stage (Build), not a door', async () => {
    for (const props of [{}, { initialStage: 'style', initialPrompt: 'reskin the map' }]) {
      H.importerCalls = [];
      const SurveyorWorkshop = await loadWorkshop();
      render(<SurveyorWorkshop open {...props} />);
      const label = JSON.stringify(props);
      expect(await screen.findByTestId('stage-construct'), label).toBeTruthy();
      expect(doorOf(), label).toBeNull();
      expect(tab('Build').getAttribute('aria-pressed'), label).toBe('true');
      expect(tab('Content').getAttribute('aria-pressed'), label).toBe('false');
      expect(imported('CustomContentPanel'), label).toBe(0);
      cleanup();
    }
  });

  test('a prompt routed to a closed stage or scope lands on that door', async () => {
    const rows = [
      ['keep advancing the world until a war starts', DOOR.REALM],
      ['set standing instructions for the campaign', DOOR.REALM],
      ['construct a realm of warring city-states', DOOR.REALM],
      ['invent a custom item for the temple', DOOR.CUSTOM_CONTENT],
      ['create a new deity of tides', DOOR.CUSTOM_CONTENT],
    ];
    for (const [q, door] of rows) {
      H.importerCalls = [];
      const routed = routeDoorPrompt(q);
      const SurveyorWorkshop = await loadWorkshop();
      // The props the one door hands the workshop (SurveyorDoor.jsx :: openPanel).
      render(<SurveyorWorkshop open initialStage={routed.destination} initialPrompt={q} initialScope={routed.scope} />);
      await waitFor(() => expect(doorOf(), q).not.toBeNull());
      expect(doorOf().getAttribute('data-under-development'), q).toBe(door);
      expect(importedAny(), q).toBe(0);
      cleanup();
    }
  });

  test('the Build panel offers no Realm scope, even when routed to it', async () => {
    const ConstructionPanel = await loadConstruction();
    render(<ConstructionPanel initialPrompt="construct a realm" initialScope="realm" />);
    expect(screen.queryByRole('group', { name: 'Construction scope' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Realm' })).toBeNull();
    expect(screen.getByText('Construct a settlement: describe it')).toBeTruthy();
    expect(screen.queryByText('Compose a realm: describe it')).toBeNull();
    expect(screen.getByText(/6 credits/i)).toBeTruthy();
  });
});

describe('opened by the helper: every stage and scope mounts what it mounted before', () => {
  beforeEach(() => { H.open = [DOOR.REALM, DOOR.CUSTOM_CONTENT, DOOR.SHARE_MAPS, DOOR.SHARE_CAMPAIGN]; });

  test('each stage mounts its body with the routed prompt and scope', async () => {
    const rows = [
      ['content', 'invent a custom item', 'settlement'],
      ['autonomy', 'keep advancing the world', 'realm'],
      ['construct', 'construct a realm', 'realm'],
      ['construct', 'build a town', 'settlement'],
      ['apply', 'the party sacked the customs house', 'settlement'],
    ];
    for (const [stage, prompt, scope] of rows) {
      H.importerCalls = [];
      const SurveyorWorkshop = await loadWorkshop();
      render(<SurveyorWorkshop open initialStage={stage} initialPrompt={prompt} initialScope={scope} />);
      const mounted = await screen.findByTestId(`stage-${stage}`);
      expect(mounted.getAttribute('data-prompt'), stage).toBe(prompt);
      expect(mounted.getAttribute('data-scope'), stage).toBe(scope);
      expect(doorOf(), stage).toBeNull();
      expect(tabs()).toEqual(TABS);
      // Anti-vacuity for the closed arms' import counts: an opened body's importer is counted.
      expect(importedAny(), stage).toBe(1);
      cleanup();
    }
  });

  test('asked for no stage, or an unknown one, the workshop opens on its first stage, Content, as before', async () => {
    for (const props of [{}, { initialStage: 'style', initialPrompt: 'reskin the map' }]) {
      H.importerCalls = [];
      const SurveyorWorkshop = await loadWorkshop();
      render(<SurveyorWorkshop open {...props} />);
      const label = JSON.stringify(props);
      expect(await screen.findByTestId('stage-content'), label).toBeTruthy();
      expect(doorOf(), label).toBeNull();
      expect(tab('Content').getAttribute('aria-pressed'), label).toBe('true');
      cleanup();
    }
  });

  test('Run and Content chosen by hand mount their bodies; Corpus too', async () => {
    const SurveyorWorkshop = await loadWorkshop();
    render(<SurveyorWorkshop open initialStage="apply" />);
    await screen.findByTestId('stage-apply');
    fireEvent.click(tab('Run'));
    expect(await screen.findByTestId('stage-autonomy')).toBeTruthy();
    fireEvent.click(tab('Content'));
    expect(await screen.findByTestId('stage-content')).toBeTruthy();
    fireEvent.click(tab('Corpus'));
    expect(await screen.findByTestId('stage-corpus')).toBeTruthy();
    expect(doorOf()).toBeNull();
  });

  test('the Build panel offers both scopes and takes the routed realm scope', async () => {
    const ConstructionPanel = await loadConstruction();
    render(<ConstructionPanel initialPrompt="construct a realm" initialScope="realm" />);
    expect(screen.getByRole('group', { name: 'Construction scope' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Realm' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText('Compose a realm: describe it')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Settlement' }));
    expect(screen.getByText('Construct a settlement: describe it')).toBeTruthy();
  });
});
