/**
 * @vitest-environment jsdom
 *
 * pipelineRailNoTrace.test.jsx: THE RAIL PRINTS NO LINE OF A STEP'S TRACE (the nineteenth chair's ruling N-96
 * point 6, candidate (A) of the first screens' proposal; the owner's word of 2026-12-13, N-90).
 *
 * Guaranteed: a step of the rail, opened, shows its name and its one summary line, and no line of the trace the
 * step stored: not the line's target, not its result, not "Because of", not a cause's reason, not "What this
 * shaped:", and no "+ N more decisions in this step". The trace is a log in order, so a page that prints part of it
 * can print a house's draw without the line that takes the house back; a page that prints none of it cannot.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const H = vi.hoisted(() => ({ state: null }));

vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(H.state);
  useStore.getState = () => H.state;
  return { useStore };
});

const { default: PipelineRail } = await import('../../src/components/PipelineRail.jsx');

afterEach(() => {
  cleanup();
  H.state = null;
});

const SUMMARY = '10 institutions placed on the first pass';
const DRAW_REASON = 'Every thorp-sized settlement has a access to external mill.';

/** Ten lines of one step, the draw's line third: more than the eight an older rail printed. */
function trace() {
  const lines = [];
  for (let i = 0; i < 10; i++) {
    lines.push({
      step: 'assembleInstitutions',
      targetType: 'institution',
      targetId: i === 2 ? 'institution.access_to_external_mill' : `institution.house_${i}`,
      result: i === 2 ? 'required' : 'selected',
      causes: [{ source: 'tier.thorp', effect: 'trade_access_input', reason: i === 2 ? DRAW_REASON : `Reason number ${i}.` }],
      downstreamEffects: [{ target: 'economicViability', effect: 'trade_access_input' }],
    });
  }
  return lines;
}

describe('the rail prints no line of a step\'s trace', () => {
  test('an opened step: its name and its summary, and none of its stored lines', () => {
    H.state = {
      settlement: { name: 'Testby', settType: 'thorp', simulationTrace: trace() },
      pipelineHistory: [{ id: 'assembleInstitutions', ts: 1, summary: SUMMARY }],
    };
    const { container, getByRole } = render(<PipelineRail />);
    const step = getByRole('button', { expanded: false });
    fireEvent.click(step);
    expect(step.getAttribute('aria-expanded')).toBe('true');
    const text = step.textContent;
    expect(text).toContain('Assemble institutions');
    for (const gone of [DRAW_REASON, 'Reason number 9.', 'Institution: Access to external mill', 'Settlement size: Thorp', 'Because of', 'What this shaped', 'more decisions in this step', 'Required', 'Economic viability']) {
      expectAbsentWithAnchor(text, gone, SUMMARY, 'the opened step');
    }
    expectAbsentWithAnchor(container.textContent, DRAW_REASON, SUMMARY, 'the whole rail');
  });
});
