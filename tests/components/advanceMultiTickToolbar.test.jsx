/**
 * @vitest-environment jsdom
 *
 * tests/components/advanceMultiTickToolbar.test.jsx — Advance-scaling Stage 4 toolbar
 * affordances. Pins:
 *   (d) the determinate progress shows "Advancing N of Y" while a multi-tick advance
 *       is running, with a role=progressbar carrying aria-valuenow/min/max.
 *   (c) the resume chip appears for a persisted paused state and, when clicked, calls
 *       onResumeAdvance.
 *   (e) FLAG-OFF: neither the progress bar nor the resume chip renders, even when the
 *       same session/paused props are passed — the toolbar is unchanged off-flag.
 */

import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

// The toolbar reads a few store-derived values directly; a single mutable object
// backs every selector.
const storeState = {
  mapMode: 'view',
  setMapMode: vi.fn(),
  mapLoading: false,
  mapError: null,
  mapState: { customBackdrop: null },
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.getState = () => storeState;
  return { useStore };
});

vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

import { WorldMapToolbar } from '../../src/components/map/WorldMapToolbar.jsx';

afterEach(cleanup);

const BASE = {
  canManageCampaigns: true,
  activeCampaign: { id: 'c1', name: 'Realm', worldState: {} },
  activeCampaignId: 'c1',
  handleSelectCampaign: vi.fn(),
  activeCampaigns: [{ id: 'c1', name: 'Realm' }],
  handleSaveMapToCampaign: vi.fn(),
  handleClearMapFromCampaign: vi.fn(),
  savingMap: false,
  setShowSimulationRules: vi.fn(),
  showSimulationRules: false,
  worldPulseInterval: 'one_year',
  setWorldPulseInterval: vi.fn(),
  handleAdvanceRealm: vi.fn(),
  worldPulseBusy: false,
  canUndoPulse: false,
  handleUndoRealm: vi.fn(),
  setShowLayersPanel: vi.fn(),
  showLayersPanel: false,
  setTourOpen: vi.fn(),
  handleClearImage: vi.fn(),
  handleImportImage: vi.fn(),
  handleShareMap: vi.fn(),
  sharingMap: false,
  mapTemplates: [],
  currentTemplate: '',
  handleTemplateChange: vi.fn(),
  handleFit: vi.fn(),
  handleRegenerate: vi.fn(),
  inspectorOpen: false,
  onToggleInspector: vi.fn(),
  unreviewedCount: 0,
};

describe('WorldMapToolbar — Stage 4 multi-tick affordances', () => {
  test('(d) running session shows a determinate "Advancing N of Y" progressbar', () => {
    render(
      <WorldMapToolbar
        {...BASE}
        worldPulseBusy
        multiTickOn
        advanceSession={{ phase: 'running', ticksDone: 3, ticksTotal: 48 }}
        pausedAdvance={null}
        onResumeAdvance={vi.fn()}
      />,
    );
    expect(screen.getByText('Advancing 3 of 48')).toBeTruthy();
    const bar = screen.getByRole('progressbar');
    expect(bar.getAttribute('aria-valuenow')).toBe('3');
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('48');
  });

  test('row 1670: while the last advance is being undone the bar says so, never "Advancing"', () => {
    render(
      <WorldMapToolbar
        {...BASE}
        worldPulseBusy
        multiTickOn
        advanceSession={{ phase: 'running', ticksDone: 0, ticksTotal: 0, undoing: true }}
        pausedAdvance={null}
        onResumeAdvance={vi.fn()}
      />,
    );
    expect(screen.getByText('Undoing the last advance…')).toBeTruthy();
    expect(screen.queryByText(/Advancing/)).toBeNull();
  });

  test('(c) a persisted paused state renders the resume chip; clicking it resumes', () => {
    const onResumeAdvance = vi.fn();
    render(
      <WorldMapToolbar
        {...BASE}
        multiTickOn
        advanceSession={{ phase: 'idle', ticksDone: 0, ticksTotal: 0 }}
        pausedAdvance={{ ticksDone: 5, ticksTotal: 48, pendingMajors: [{ id: 'm1' }] }}
        onResumeAdvance={onResumeAdvance}
      />,
    );
    // The chip names the remaining work and is keyboard/SR operable. This lineage's RF
    // fix-wave resumes WITH per-major recommendations (the decisions wait in the Herald), so the accessible copy reads "Resume with recommendations …" rather than
    // the older plain "Resume advancing …".
    const chip = screen.getByRole('button', { name: /Advance paused\. Resume with recommendations, 43 of 48 weeks left\. To decide for yourself, open the Herald\./ });
    expect(chip).toBeTruthy();
    fireEvent.click(chip);
    expect(onResumeAdvance).toHaveBeenCalledWith({});
  });

  test('(a) flag ON + multi-tick last advance: undo copy names the interval', () => {
    render(
      <WorldMapToolbar
        {...BASE}
        canUndoPulse
        multiTickOn
        lastAdvanceInterval="one_year"
      />,
    );
    // The visible label folds in the interval, and the title (the full affordance
    // copy) leads with it while preserving the session-only caveat.
    const btn = screen.getByText(/Undo Advance \(1 year\)/);
    expect(btn).toBeTruthy();
    const title = btn.closest('button').getAttribute('title') || btn.getAttribute('title')
      || btn.parentElement.getAttribute('title');
    expect(title).toMatch(/Undo the last realm advance \(1 year\)\./);
    // The session-only caveat closes the title (STYLE-2 SW-12, ledger D·74: plain words, no "pre-pulse").
    expect(title).toMatch(/Puts the world and every settlement back as they stood before it\. This undo lasts only for this session: after a page reload the advance stays\.$/);
  });

  test('(a) flag ON + single-tick (one_week) last advance: undo copy UNCHANGED', () => {
    render(
      <WorldMapToolbar
        {...BASE}
        canUndoPulse
        multiTickOn
        lastAdvanceInterval="one_week"
      />,
    );
    // one_week is a single tick — no interval suffix; copy is byte-identical.
    expect(screen.getByText('Undo Advance')).toBeTruthy();
    expect(screen.queryByText(/Undo Advance \(/)).toBeNull();
  });

  test('(a) flag OFF: undo copy UNCHANGED even with an interval available', () => {
    // WorldMap nulls lastAdvanceInterval off-flag; here the prop defaults to null
    // so the copy stays the plain "Undo Advance".
    render(
      <WorldMapToolbar
        {...BASE}
        canUndoPulse
        multiTickOn={false}
      />,
    );
    expect(screen.getByText('Undo Advance')).toBeTruthy();
    expect(screen.queryByText(/Undo Advance \(/)).toBeNull();
  });

  test('(e) FLAG-OFF: neither the progress bar nor the resume chip renders', () => {
    render(
      <WorldMapToolbar
        {...BASE}
        worldPulseBusy
        multiTickOn={false}
        advanceSession={{ phase: 'running', ticksDone: 3, ticksTotal: 48 }}
        pausedAdvance={{ ticksDone: 5, ticksTotal: 48, pendingMajors: [{ id: 'm1' }] }}
        onResumeAdvance={vi.fn()}
      />,
    );
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.queryByText(/Advancing 3 of 48/)).toBeNull();
    expect(screen.queryByText(/Advance paused/)).toBeNull();
  });
});
