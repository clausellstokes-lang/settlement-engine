/** @vitest-environment jsdom */

import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const harness = vi.hoisted(() => ({
  advanceCampaignWorld: vi.fn(),
  resolveIntervalMajors: vi.fn(),
  undoLastPulse: vi.fn(),
  canonizeCampaignWorld: vi.fn(),
}));

vi.mock('../../src/lib/flags.js', () => ({
  flag: name => name === 'advanceMultiTick',
}));

vi.mock('../../src/store/index.js', () => ({
  useStore: selector => selector(harness),
}));

import { useAdvanceSession } from '../../src/hooks/useAdvanceSession.js';

function setup() {
  const openInspectorAt = vi.fn();
  const showToast = vi.fn();
  const setAdvanceConfirm = vi.fn();
  const hook = renderHook(() => useAdvanceSession({
    activeCampaignId: 'campaign-1',
    worldPulseInterval: 'one_month',
    openInspectorAt,
    showToast,
    setAdvanceConfirm,
  }));
  return { hook, openInspectorAt, showToast, setAdvanceConfirm };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('advance-to-Herald routing', () => {
  test('a paused initial advance lands on the blocking Decisions address', async () => {
    harness.advanceCampaignWorld.mockResolvedValue({
      status: 'paused',
      ticksDone: 2,
      ticksTotal: 4,
    });
    const { hook, openInspectorAt } = setup();

    await act(async () => {
      await hook.result.current.performAdvanceRealm();
    });

    expect(openInspectorAt.mock.calls.map(([section]) => section)).toEqual([
      'dashboard',
      'adjudication',
    ]);
    expect(hook.result.current.advanceSession.phase).toBe('paused');
  });

  test('a resumed interval that pauses again returns to Decisions', async () => {
    harness.resolveIntervalMajors.mockResolvedValue({
      status: 'paused',
      ticksDone: 3,
      ticksTotal: 4,
    });
    const { hook, openInspectorAt } = setup();

    await act(async () => {
      await hook.result.current.handleResumeAdvance({});
    });

    expect(openInspectorAt.mock.calls.map(([section]) => section)).toEqual([
      'dashboard',
      'adjudication',
    ]);
    expect(hook.result.current.advanceSession.phase).toBe('paused');
  });

  test('a completed advance remains on the changed-results Briefing address', async () => {
    harness.advanceCampaignWorld.mockResolvedValue({
      ok: true,
      autoApplied: [
        { id: 'mechanical-earlier', recordMode: 'state_only' },
        { id: 'suppressed-earlier', recordMode: 'suppression_only' },
        { id: 'public-earlier' },
      ],
      // The final tick happened to be quiet. The toast must count the full
      // interval aggregate while excluding its hidden record-mode lanes.
      pulseRecord: { autoAppliedCount: 0 },
      proposals: [],
    });
    const { hook, openInspectorAt, showToast } = setup();

    await act(async () => {
      await hook.result.current.performAdvanceRealm();
    });

    expect(openInspectorAt).toHaveBeenCalledTimes(1);
    expect(openInspectorAt).toHaveBeenCalledWith('dashboard');
    expect(showToast).toHaveBeenCalledWith(
      'success',
      'Time advanced. Changes in the realm: 1.',
    );
    expect(hook.result.current.advanceSession.phase).toBe('idle');
  });
});

describe('what the notices offer and say (rows 1663 to 1665, 1670)', () => {
  test('a refusal for want of a canon realm opens the question where the realm is canonized', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    harness.advanceCampaignWorld.mockResolvedValue({ ok: false, reason: 'world_not_canonized' });
    const { hook, showToast, openInspectorAt, setAdvanceConfirm } = setup();
    await act(async () => { await hook.result.current.performAdvanceRealm(); });
    const action = showToast.mock.calls[0][2];
    expect(action.label).toBe('Canonize the realm');
    openInspectorAt.mockClear();
    action.onClick();
    expect(setAdvanceConfirm).toHaveBeenCalledWith(true);
    expect(openInspectorAt).not.toHaveBeenCalled();
  });

  test('a failure prints its own sentence and never the raw message', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    harness.undoLastPulse.mockRejectedValue(new Error('raw undo'));
    harness.canonizeCampaignWorld.mockRejectedValue(new Error('raw canon'));
    const { hook, showToast } = setup();
    await act(async () => { await hook.result.current.handleUndoRealm(); });
    await act(async () => { await hook.result.current.performCanonizeWorld(); });
    expect(showToast.mock.calls).toEqual([
      ['error', 'The advance could not be undone. Try again.'],
      ['error', 'The realm could not be canonized. Try again.'],
    ]);
  });

  test('an undo marks its session as an undo while it runs', async () => {
    let finish;
    harness.undoLastPulse.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
    const { hook } = setup();
    let run;
    act(() => { run = hook.result.current.handleUndoRealm(); });
    expect(hook.result.current.advanceSession).toMatchObject({ phase: 'running', undoing: true });
    await act(async () => { finish(true); await run; });
    expect(hook.result.current.advanceSession.undoing).toBeFalsy();
  });
});
