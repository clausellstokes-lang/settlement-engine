/**
 * @vitest-environment jsdom
 *
 * draftRowLeaves.test.jsx: THE SAVE ROW UNDER A MADE DRAFT'S DOSSIER IS GONE (DRAFT ACTIONS 1; the twentieth chair's T-35 point
 * 2 (c), the owner's word of 2026-12-15: "remove the save to draft and the export button (because we can add those to hte
 * action options"). On Create's made draft no control of the row (the save, the one-time purchase, the export) stands outside
 * the dossier, at either width; the dossier is handed what the row was (`draft`: the settlement, the save's gate, the width's
 * flag, the active save, the door to an account and the app's navigation), so its bookmarks hold the three
 * (tests/components/draftActionsInTheBox.test.jsx). RED FIRST: red on the bookmarks' lane at 8a07cbfb.
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const H = vi.hoisted(() => ({ state: null, handed: [] }));

vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(H.state);
  useStore.getState = () => H.state;
  return { useStore };
});
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), EVENTS: new Proxy({}, { get: (_, k) => String(k) }) }));
vi.mock('../../src/components/generate/PipelineReveal.jsx', () => ({ default: () => null }));
// The dossier, a marker that records what Create hands it.
vi.mock('../../src/components/OutputContainer', () => ({
  default: (props) => { H.handed.push(props); return <div data-testid="dossier-body">dossier</div>; },
}));
// The row's three, as markers: wherever Create itself mounts one, the marker shows.
vi.mock('../../src/components/generate/SaveToLibraryButton.jsx', () => ({ SaveToLibraryButton: () => <button type="button">row-save</button> }));
vi.mock('../../src/components/BuyThisDossier.jsx', () => ({ default: () => <button type="button">row-buy</button> }));
vi.mock('../../src/components/generate/ExportDraftButton.jsx', () => ({ default: () => <button type="button">row-export</button> }));

import GenerateWizard from '../../src/components/GenerateWizard.jsx';

const SETTLEMENT = { id: 's1', name: 'Westhollow', tier: 'village', population: 320 };
const makeState = (o = {}) => ({
  settlement: SETTLEMENT, activeSaveId: null, wizardMode: 'basic', loadedFromSave: null, importedNeighbour: null,
  canSave: () => false, auth: { tier: 'anon', role: 'user' }, aiSettlement: null, lastRefusal: null,
  generateSettlement: vi.fn(), setWizardStep: vi.fn(), setWizardMode: vi.fn(), clearLoadedFromSave: vi.fn(),
  clearNeighbour: vi.fn(), clearSettlement: vi.fn(), setSettlement: vi.fn(),
  pipelineRevealActive: false, dismissPipelineReveal: vi.fn(), pipelineHistory: [], ...o,
});

beforeEach(() => { H.state = makeState(); H.handed = []; });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('a made draft on Create: no row under the card; the dossier is handed what the row was', () => {
  for (const [label, isMobile] of [['a desk', false], ['a phone', true]]) {
    test(`${label}: the dossier stands, and none of the row's three is mounted by Create`, async () => {
      render(<GenerateWizard isMobile={isMobile} onSignIn={() => {}} onNavigate={() => {}} />);
      // Positive control: the made page really rendered its dossier.
      expect(await screen.findByTestId('dossier-body')).toBeTruthy();
      for (const words of ['row-save', 'row-buy', 'row-export']) expect(screen.queryByRole('button', { name: words }), words).toBeNull();
    });
  }

  test('the dossier is handed the row\'s own props, by value and by identity', async () => {
    const onSignIn = vi.fn();
    const onNavigate = vi.fn();
    H.state = makeState({ activeSaveId: 'save-7', canSave: () => true, auth: { tier: 'free', role: 'user' } });
    render(<GenerateWizard isMobile={false} onSignIn={onSignIn} onNavigate={onNavigate} />);
    expect(await screen.findByTestId('dossier-body')).toBeTruthy();
    const draft = H.handed.at(-1)?.draft;
    expect(draft, 'Create hands its draft to the dossier').toBeTruthy();
    expect(draft.settlement).toBe(SETTLEMENT);
    expect(draft.canSave).toBe(true);
    expect(draft.isMobile).toBe(false);
    expect(draft.saveId).toBe('save-7');
    expect(draft.onSignIn).toBe(onSignIn);
    expect(draft.onNavigate).toBe(onNavigate);
    expect(H.handed.at(-1).hideHeader).toBe(true);
  });
});
