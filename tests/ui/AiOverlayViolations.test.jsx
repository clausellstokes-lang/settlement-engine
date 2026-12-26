/**
 * @vitest-environment jsdom
 *
 * tests/ui/AiOverlayViolations.test.jsx — Tier 6.7 surface coverage.
 *
 * The AiOverlayViolations component renders the runtime verifier's
 * findings (state.aiViolations) so DMs see drift before shipping the
 * AI overlay. These tests verify:
 *   - returns null when violations is missing / clean
 *   - says its two sentences and one line for each finding (row 462)
 *   - dismiss button fires onDismiss
 *   - nothing folds: the body stands until the notice is dismissed (NO FOLDS)
 */

import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
import { AiOverlayViolations } from '../../src/components/primitives/AiOverlayViolations.jsx';
import { verifyAiOverlay } from '../../src/domain/aiOverlayVerifier.js';

afterEach(cleanup);

function makeReport({ violations = [], ok = false } = {}) {
  return {
    ok,
    violations,
    summary: {
      invented:        violations.filter(v => v.kind === 'invented_entity').length,
      removed:         violations.filter(v => v.kind === 'removed_entity').length,
      renamed:         violations.filter(v => v.kind === 'renamed_entity').length,
      contradicted:    violations.filter(v => v.kind === 'changed_fact').length,
      canonChanged:    violations.filter(v => v.kind === 'changed_canon').length,
      historyDropped:  violations.filter(v => v.kind === 'removed_history_beat').length,
      userFieldChanged: violations.filter(v => v.kind === 'changed_user_field').length,
    },
  };
}

describe('AiOverlayViolations — render gates', () => {
  test('returns null when violations is null', () => {
    const { container } = render(<AiOverlayViolations violations={null} />);
    expect(container.firstChild).toBeNull();
  });

  test('returns null when violations is undefined', () => {
    const { container } = render(<AiOverlayViolations />);
    expect(container.firstChild).toBeNull();
  });

  test('returns null when ok=true (no drift)', () => {
    const report = makeReport({ ok: true, violations: [] });
    const { container } = render(<AiOverlayViolations violations={report} />);
    expect(container.firstChild).toBeNull();
  });

  test('returns null when violations array is empty', () => {
    const report = makeReport({ violations: [] });
    const { container } = render(<AiOverlayViolations violations={report} />);
    expect(container.firstChild).toBeNull();
  });

  test('returns null when violations is not an array', () => {
    const broken = { ok: false, violations: 'oops', summary: {} };
    const { container } = render(<AiOverlayViolations violations={broken} />);
    expect(container.firstChild).toBeNull();
  });
});

// RE-AIMED (row 462): two sentences, then one line for each finding, in words for a game master; no kind, no key, no count.
const HEAD = 'The enhancement differs from the settlement. The settlement itself has not changed; check these lines before you use the enhancement.';
const linesOf = (container) => [...container.querySelectorAll('li')].map((li) => li.textContent);

describe('AiOverlayViolations: what it says', () => {
  test('its two sentences, with no count beside them', () => {
    const { container } = render(<AiOverlayViolations violations={makeReport({ violations: [
      { kind: 'invented_entity', field: 'npcs', key: 'k1', label: 'Phantom', detail: 'AI added an NPC.' },
    ] })} />);
    expect(container.querySelector('header').textContent).toBe(HEAD);
    expect(container.textContent).toBe(`${HEAD}Added: Phantom`);
  });

  test('one line for each kind of finding, in its own words, A to Z', () => {
    const { container } = render(<AiOverlayViolations violations={makeReport({ violations: [
      { kind: 'renamed_entity', field: 'powerStructure.factions', key: 'k2', label: 'Salt Guild', newLabel: 'Brine Guild', detail: 'x' },
      { kind: 'changed_fact', field: 'population', key: 'population', label: 'population', before: 1586, after: 1600, detail: 'x' },
      { kind: 'removed_history_beat', field: 'history.definingCrisis', key: 'definingCrisis', label: 'definingCrisis', detail: 'x' },
      { kind: 'removed_entity', field: 'institutions', key: 'k4', label: 'Small prison/stocks', detail: 'x' },
      { kind: 'changed_user_field', field: 'npc[0].secret.what', key: 'npc:0:secret.what', label: 'Aldis', before: 'a', after: 'b', detail: 'x' },
      { kind: 'invented_entity', field: 'npcs', key: 'k1', label: 'Phantom', detail: 'x' },
      { kind: 'changed_canon', field: 'npcs', key: 'k7', label: 'Mara', detail: 'x' },
    ] })} />);
    expect(linesOf(container)).toEqual([
      'Added: Phantom',
      'Changed: Mara',
      'Changed: population, 1,586 in the settlement, 1,600 in the enhancement',
      'Left out: defining crisis',
      'Left out: Small prison and stocks',
      'Renamed: Salt Guild, now Brine Guild',
      'Your words replaced: Aldis',
    ]);
  });

  test('the check\'s own findings on a narration that departs: each said, no inside word printed', () => {
    const town = { name: 'Oakham', tier: 'town', population: 1586, npcs: [{ id: 'n1', name: 'Mara' }], institutions: [{ name: 'Fish market' }], history: {} };
    const narrated = { ...town, tier: 'city', population: 1600, npcs: [{ id: 'n1', name: 'Marla' }, { id: 'n9', name: 'Phantom' }], institutions: [] };
    const report = verifyAiOverlay(town, narrated);
    const { container } = render(<AiOverlayViolations violations={report} />);
    expect(linesOf(container)).toEqual(expect.arrayContaining(['Added: Phantom', 'Changed: population, 1,586 in the settlement, 1,600 in the enhancement',
      'Changed: size, town in the settlement, city in the enhancement', 'Left out: Fish market', 'Renamed: Mara, now Marla']));
    // anchored: the lines above are read from this same notice
    expect(container.textContent).not.toMatch(/violation|canon|entity|overlay|refined|npcs|Root-level/i);
  });

  test('the maker\'s words replaced twice in one person are one line; a part with no name is said by its kind', () => {
    const { container } = render(<AiOverlayViolations violations={makeReport({ violations: [
      { kind: 'changed_user_field', key: 'npc:0:goal', label: 'Aldis' }, { kind: 'changed_user_field', key: 'npc:0:secret.what', label: 'Aldis' },
      { kind: 'changed_user_field', key: 'conflict:2:issue', label: '#2' },
    ] })} />);
    expect(linesOf(container)).toEqual(['Your words replaced: a conflict', 'Your words replaced: Aldis']);
  });

  test('a finding that is an inside number alone says nothing', () => {
    const { container } = render(<AiOverlayViolations violations={makeReport({ violations: [
      { kind: 'changed_fact', field: 'schemaVersion', key: 'schemaVersion', label: 'schemaVersion', before: 3, after: 4 },
    ] })} />);
    expect(container.firstChild).toBeNull();
  });
});

describe('AiOverlayViolations — actions', () => {
  test('dismiss button fires onDismiss', () => {
    const onDismiss = vi.fn();
    const report = makeReport({
      violations: [
        { kind: 'invented_entity', field: 'f', key: 'k', label: 'L', detail: 'D' },
      ],
    });
    render(<AiOverlayViolations violations={report} onDismiss={onDismiss} />);
    fireEvent.click(screen.getByLabelText('Dismiss'));
    expect(onDismiss).toHaveBeenCalled();
  });

  test('dismiss button is not rendered when onDismiss is not provided', () => {
    const report = makeReport({
      violations: [{ kind: 'invented_entity', field: 'f', key: 'k', label: 'L', detail: 'D' }],
    });
    render(<AiOverlayViolations violations={report} />);
    expect(screen.queryByLabelText('Dismiss')).toBeNull();
  });

  test('the body stands open, with no press that hides it', () => {
    const report = makeReport({
      violations: [{ kind: 'invented_entity', field: 'f', key: 'k', label: 'Phantom NPC', detail: 'X' }],
    });
    render(<AiOverlayViolations violations={report} onDismiss={() => {}} />);
    expect(screen.getByText('Added: Phantom NPC')).toBeTruthy();
    // the one press is the dismiss, by its word
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Dismiss']);
  });

  test('with no dismiss handed, the body stands and no press is drawn', () => {
    const report = makeReport({
      violations: [{ kind: 'invented_entity', field: 'f', key: 'k', label: 'X', detail: 'Y' }],
    });
    render(<AiOverlayViolations violations={report} />);
    expect(screen.getByText('Added: X')).toBeTruthy();
    expect(screen.queryAllByRole('button')).toEqual([]);
  });

  test('it stands on the paper: no ground, no box, no corner; only hairlines part its lines', () => {
    const report = makeReport({ violations: [
      { kind: 'invented_entity', field: 'f', key: 'k', label: 'X', detail: 'Y' },
      { kind: 'removed_entity', field: 'f', key: 'k2', label: 'Z', detail: 'W' },
    ] });
    const { container } = render(<AiOverlayViolations violations={report} onDismiss={() => {}} />);
    const drawn = [...container.querySelectorAll('[style]')];
    expect(drawn.length, 'positive control: the notice is drawn').toBeGreaterThan(5);
    for (const el of drawn) {
      expect(['', 'none', 'transparent']).toContain(el.style.background);
      expect(['', '0', '0px', '0px none']).toContain(el.style.border.replace(/ ?(medium|currentcolor)/g, '').trim());
      expect(el.style.borderLeft + el.style.borderRight).toMatch(/^(0(px)?( none)?|medium|none| )*$/);
      expect(el.style.borderRadius + el.style.boxShadow).toBe('');
      if (el.style.color) expect(el.style.color).toMatch(/^var\(--oc-[a-z-]+\)$/);
    }
  });
});

describe('AiOverlayViolations — accessibility', () => {
  test('outer wrapper has role="region" with an aria-label', () => {
    const report = makeReport({
      violations: [{ kind: 'invented_entity', field: 'f', key: 'k', label: 'X', detail: 'Y' }],
    });
    render(<AiOverlayViolations violations={report} />);
    expect(screen.getByRole('region', { name: 'The enhancement differs from the settlement' })).toBeTruthy();
  });

  test('nothing in the notice opens or shuts', () => {
    const report = makeReport({
      violations: [{ kind: 'invented_entity', field: 'f', key: 'k', label: 'X', detail: 'Y' }],
    });
    const { container } = render(<AiOverlayViolations violations={report} onDismiss={() => {}} />);
    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeTruthy();
    expect(container.querySelectorAll('[aria-expanded], details, summary')).toHaveLength(0);
  });
});
