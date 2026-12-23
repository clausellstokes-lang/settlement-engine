/**
 * @vitest-environment jsdom
 *
 * S7 AUTONOMY panel — render + flow. Pins: the S1 money moment (autonomy=4), the
 * PICKER-ONLY condition builder (signals come from the REAL registry; free-text ids
 * cannot exist), the local schema wall gating the Run button, the run flow → the stop
 * receipt (fired · weeks · seed + engine version), nudge approve → the registered
 * injectCampaignStressor op with the CLAMPED emission, standing-instructions save →
 * updateSavedCampaign with a versioned record, and the §3d kill-switch refusal
 * verbatim. Transports are mocked; the PURE halves (registry, wall, describe,
 * buildNudgeOp, nextStandingInstructions) run for real.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';

const { storeRef, composeRef, runRef, injectRef, updateRef } = vi.hoisted(() => ({
  storeRef: { current: {} },
  composeRef: { fn: null },
  runRef: { fn: null },
  injectRef: { fn: null },
  updateRef: { fn: null },
}));

vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(storeRef.current);
  useStore.getState = () => storeRef.current;
  return { useStore };
});
vi.mock('../../src/hooks/useRoute.js', () => ({ useRoute: () => ({ view: 'home', params: {} }) }));
vi.mock('../../src/lib/surveyorWrite.js', () => ({ composeAutonomy: (...a) => composeRef.fn(...a) }));
vi.mock('../../src/lib/surveyorAutonomy.js', () => ({ runAutonomousAdvance: (...a) => runRef.fn(...a) }));

import AutonomyPanel from '../../src/components/surveyor/AutonomyPanel.jsx';
import { signalRegistryEntries, STANDING_INSTRUCTIONS_KEY } from '../../src/domain/autonomy/index.js';

const CAMPAIGN = {
  id: 'camp-1', name: 'The March', settlementIds: ['ashford', 'bramwick'],
  worldState: { tick: 0, rngSeed: 'seed-1' },
};

beforeEach(() => {
  storeRef.current = {
    settlement: null,
    savedSettlements: [
      { id: 'ashford', name: 'Ashford' },
      { id: 'bramwick', name: 'Bramwick' },
    ],
    campaigns: [CAMPAIGN],
    activeCampaignId: 'camp-1',
    selectedSettlementId: null, activeSaveId: null, creditBalance: 20,
    advanceCampaignWorld: vi.fn(async () => ({ ok: true })),
    injectCampaignStressor: (...a) => injectRef.fn(...a),
    updateSavedCampaign: (...a) => updateRef.fn(...a),
  };
  injectRef.fn = vi.fn();
  updateRef.fn = vi.fn();
  composeRef.fn = vi.fn(async () => ({ ok: true, composition: { stopCondition: null, maxWeeks: 1, nudges: [], unsupported: [] }, musings: [] }));
  runRef.fn = vi.fn(async () => ({ stopped: 'condition', receipt: null }));
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('AutonomyPanel', () => {
  it('asks for a campaign when none is open', () => {
    storeRef.current.activeCampaignId = null;
    render(<AutonomyPanel />);
    expect(screen.getByText(/open a campaign first/i)).toBeTruthy();
  });

  it('shows the S1 money moment: the autonomy compose costs 4 credits', () => {
    render(<AutonomyPanel />);
    expect(screen.getByText(/4 credits/i)).toBeTruthy();
    expect(screen.getByText(/20 left/i)).toBeTruthy();
  });

  it('the condition builder is PICKER-ONLY over the real registry (never free-text ids)', () => {
    render(<AutonomyPanel />);
    fireEvent.click(screen.getByRole('button', { name: /add a test/i }));
    const signalSelect = screen.getByLabelText('What to watch');
    expect(signalSelect.tagName).toBe('SELECT');
    const options = [...signalSelect.querySelectorAll('option')].map((o) => o.value);
    expect(options).toEqual(signalRegistryEntries().map((e) => e.id));
    expect(options).toContain('world.tick');
    expect(options).toContain('pressure.food');
  });

  it('the local wall gates the Run button: a settlement signal without a settlement is not runnable', () => {
    render(<AutonomyPanel />);
    fireEvent.click(screen.getByRole('button', { name: /add a test/i }));
    // Switch the row to a settlement-scoped signal but pick no settlement.
    fireEvent.change(screen.getByLabelText('What to watch'), { target: { value: 'pressure.food' } });
    expect(screen.getByText('This cannot run yet. Finish each condition.')).toBeTruthy();
    expect(screen.getByRole('button', { name: /advance until it fires/i }).disabled).toBe(true);
    // Complete it: settlement + threshold ⇒ runnable.
    fireEvent.change(screen.getByLabelText('Settlement'), { target: { value: 'ashford' } });
    fireEvent.change(screen.getByLabelText('Threshold'), { target: { value: '0.5' } });
    expect(screen.queryByText('This cannot run yet. Finish each condition.')).toBeNull();
    expect(screen.getByRole('button', { name: /advance until it fires/i }).disabled).toBe(false);
    expect(screen.getByTestId('autonomy-condition').textContent).toBe('Food pressure in Ashford ≥ 0.5');
  });

  it('runs the bounded advance and renders the stop receipt (no seed, no version)', async () => {
    runRef.fn = vi.fn(async ({ condition, maxWeeks }) => ({
      stopped: 'condition',
      receipt: {
        kind: 'autonomous_advance', engineVersion: 'gen-1/sim-1', seed: 'seed-1',
        conditionLabel: 'world.tick ≥ 2', fired: true, capped: false,
        startTick: 0, stopTick: 2, weeksAdvanced: 2, maxWeeks,
        evaluations: [{ signalId: 'world.tick', settlementId: null, otherId: null, value: 2, pass: true }],
        at: 'now', _condition: condition,
      },
    }));
    render(<AutonomyPanel />);
    fireEvent.click(screen.getByRole('button', { name: /add a test/i }));
    fireEvent.change(screen.getByLabelText('Threshold'), { target: { value: '2' } });
    fireEvent.change(screen.getByLabelText('Max weeks'), { target: { value: '5' } });
    fireEvent.click(screen.getByRole('button', { name: /advance until it fires/i }));
    await waitFor(() => screen.getByTestId('autonomy-receipt'));
    expect(runRef.fn).toHaveBeenCalledTimes(1);
    const args = runRef.fn.mock.calls[0][0];
    expect(args.campaignId).toBe('camp-1');
    expect(args.maxWeeks).toBe(5);
    expect(args.condition.root.signalId).toBe('world.tick');
    expect(screen.getByTestId('autonomy-receipt').textContent).toMatch(/condition fired/i);
    expect(screen.getByTestId('autonomy-receipt').textContent).toContain('Week = 2');
    // Row 1771 and point 129: no version number, no seed.
    expect(screen.getByTestId('autonomy-receipt').textContent).not.toMatch(/gen-1|seed|world\.tick/i);  // anchored: "Week = 2" is read from this same receipt just above
  });

  it('a stopped run and an unread signal print no code (rows 1808, 1810, 1811)', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    runRef.fn = vi.fn(async () => ({
      stopped: 'advance_refused:advance_paused',
      receipt: {
        fired: false, capped: false, stopTick: 1, weeksAdvanced: 1,
        evaluations: [{ signalId: 'causal.food_security.band', settlementId: 'ashford', otherId: null, value: null, pass: false, reason: 'unreadable' }],
      },
    }));
    render(<AutonomyPanel />);
    fireEvent.click(screen.getByRole('button', { name: /add a test/i }));
    fireEvent.change(screen.getByLabelText('Threshold'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /advance until it fires/i }));
    const said = (await waitFor(() => screen.getByTestId('autonomy-receipt'))).textContent;
    expect(said).toContain('◇ Time stopped after 1 week. Try again.');
    expect(said).toContain('Food security in Ashford = not known'); // RE-AIMED 2026-12-23 (RUN 9, ad17650fca, row 504: the signal wears the page's name; was "Food")
    expect(said).not.toMatch(/advance_paused|food_security|unreadable|ashford/); // anchored: both lines are read from this same receipt just above
    expect(warn).toHaveBeenCalledWith(expect.any(String), 'advance_refused:advance_paused');
    warn.mockRestore();
  });

  it('a composed run proposal renders; approving a nudge dispatches the registered op with the clamped emission', async () => {
    composeRef.fn = vi.fn(async () => ({
      ok: true,
      composition: {
        stopCondition: { version: 1, root: { kind: 'test', signalId: 'world.tick', test: { op: 'gte', value: 4 } } },
        maxWeeks: 6,
        nudges: [{ type: 'famine', originSettlementId: 'ashford', severity: 2, rationale: 'lean harvest' }],
        unsupported: [{ requested: 'kill the duke', reason: 'outcome_write' }],
      },
      musings: [{ text: 'Consider a shorter run first.' }],
    }));
    render(<AutonomyPanel />);
    fireEvent.change(screen.getByLabelText(/describe the autonomous run/i), { target: { value: 'run until famine' } });
    fireEvent.click(screen.getByRole('button', { name: /compose it/i }));
    await waitFor(() => screen.getByTestId('autonomy-nudge-0'));
    // The honest unsupported list renders the outcome-write refusal.
    expect(screen.getByTestId('autonomy-unsupported').textContent).toBe('Asked for, but not supported◇ kill the duke');
    expect(screen.getByTestId('autonomy-nudge-0').textContent).toContain('Famine pressure in Ashford, severity 200%: lean harvest');
    // The composed condition landed in the run section.
    expect(screen.getByTestId('autonomy-condition').textContent).toBe('Week ≥ 4');
    // Approve the nudge: the registered op receives the CLAMPED severity (2 → 0.85).
    fireEvent.click(screen.getByRole('button', { name: /approve this nudge/i }));
    expect(injectRef.fn).toHaveBeenCalledWith('camp-1', { type: 'famine', originSettlementId: 'ashford', severity: 0.85 });
    expect(screen.getByText('injected')).toBeTruthy();
  });

  it('renders the §3d kill-switch refusal verbatim (paused stage, nothing charged)', async () => {
    composeRef.fn = vi.fn(async () => ({ ok: false, error: 'This Surveyor capability (autonomy) is paused right now, so nothing was charged.', refusalClass: 'stage_disabled', doors: ['ask_readonly'] }));
    render(<AutonomyPanel />);
    fireEvent.change(screen.getByLabelText(/describe the autonomous run/i), { target: { value: 'run' } });
    fireEvent.click(screen.getByRole('button', { name: /compose it/i }));
    const refusal = await waitFor(() => screen.getByTestId('surveyor-refusal'));
    expect(refusal.textContent).toMatch(/paused/i);
    expect(refusal.textContent).toMatch(/nothing was charged/i);
  });

  it('says what carries the standing instructions, and prints no version number (row 1805)', () => {
    storeRef.current.campaigns = [{ ...CAMPAIGN, [STANDING_INSTRUCTIONS_KEY]: { text: 'favour diplomacy', version: 3 } }];
    render(<AutonomyPanel />);
    expect(screen.getByText('Standing instructions, sent with every run you describe')).toBeTruthy();
    expect(screen.getByText('“favour diplomacy”')).toBeTruthy();
  });

  it('saves standing instructions as a versioned record through the registered campaign op', () => {
    render(<AutonomyPanel />);
    fireEvent.click(screen.getByRole('button', { name: /^edit$/i }));
    fireEvent.change(screen.getByLabelText(/standing campaign instructions/i), { target: { value: 'favor diplomacy' } });
    fireEvent.click(screen.getByRole('button', { name: /save instructions/i }));
    expect(updateRef.fn).toHaveBeenCalledTimes(1);
    const [id, patch] = updateRef.fn.mock.calls[0];
    expect(id).toBe('camp-1');
    expect(patch[STANDING_INSTRUCTIONS_KEY]).toMatchObject({ text: 'favor diplomacy', version: 1 });
    expect(typeof patch[STANDING_INSTRUCTIONS_KEY].updatedAt).toBe('string');
    expect(screen.getByText('Saved. The Surveyor follows these in every run you describe.')).toBeTruthy();
  });
});
