/**
 * @vitest-environment jsdom
 *
 * tests/ui/RegenerationDeltaCard.test.jsx — Tier 5.1 surface tests.
 *
 * Verifies the card:
 *   - Returns null when the delta is missing / empty
 *   - Says what is new, gone and changed, each by name (row 461)
 *   - Dismiss fires; nothing folds
 */

import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
import { RegenerationDeltaCard } from '../../src/components/primitives/RegenerationDeltaCard.jsx';

afterEach(cleanup);

function makeDelta(over = {}) {
  return {
    directEffects:      [],
    rippleEffects:      [],
    capacityShifts:     [],
    dailyLifeShifts:    [],
    preservedCanon:     [],
    brokenDependencies: [],
    newEntities:        [],
    removedEntities:    [],
    newOpportunities:   [],
    newRisks:           [],
    summary:            [],
    ...over,
  };
}

describe('RegenerationDeltaCard — render gates', () => {
  test('returns null when delta is missing', () => {
    const { container } = render(<RegenerationDeltaCard />);
    expect(container.firstChild).toBeNull();
  });

  test('returns null when every section is empty', () => {
    const { container } = render(<RegenerationDeltaCard delta={makeDelta()} />);
    expect(container.firstChild).toBeNull();
  });
});

// RE-AIMED (row 461): the card says what is new, what is gone and what changed, each by name; what stayed the same is not
// listed, nothing is counted twice, and no inside key, band or closing count is printed.
describe('RegenerationDeltaCard: what is new, what is gone, what changed', () => {
  const linesUnder = (container, title) => {
    const h = [...container.querySelectorAll('h4')].find((el) => el.textContent.startsWith(`${title} (`));
    return h ? [...h.parentElement.querySelectorAll('li')].map((li) => li.textContent) : null;
  };

  test('the header is "What changed", with no count beside it', () => {
    render(<RegenerationDeltaCard delta={makeDelta({ newEntities: [{ type: 'npc', id: 'npc.a', label: 'Aldis Vale' }] })} />);
    expect(screen.getByText('What changed')).toBeTruthy();
    expect(screen.getByRole('region', { name: 'What changed' }).querySelector('header').textContent).toBe('What changed');
  });

  test('each part has its count and its things by name, A to Z', () => {
    const { container } = render(<RegenerationDeltaCard delta={makeDelta({
      newEntities: [{ type: 'npc', id: 'n2', label: 'Wat Tyle' }, { type: 'npc', id: 'n1', label: 'Aldis Vale' }, { type: 'hook', id: 'h1', label: 'The well has gone sour' }],
      removedEntities: [{ type: 'institution', id: 'i1', label: 'Fish market' }],
      rippleEffects: [{ variable: 'labor_capacity', bandBefore: 'adequate', bandAfter: 'strained' }, { variable: 'food_security', bandBefore: 'adequate', bandAfter: 'critical' }],
    })} />);
    expect([...container.querySelectorAll('h4')].map((h) => h.textContent)).toEqual(['New (3)', 'Gone (1)', 'Changed (2)']);
    expect(linesUnder(container, 'New')).toEqual(['Aldis Vale', 'Wat Tyle', 'The well has gone sour.']);
    expect(linesUnder(container, 'Gone')).toEqual(['Fish market']);
    expect(linesUnder(container, 'Changed')).toEqual(['Food security', 'Labour capacity']);
  });

  test('what stayed the same is not listed, and does not open the card', () => {
    const kept = [{ type: 'institution', id: 'i1', label: 'Fish market' }];
    expect(render(<RegenerationDeltaCard delta={makeDelta({ preservedCanon: kept })} />).container.firstChild).toBeNull();
    const { container } = render(<RegenerationDeltaCard delta={makeDelta({ preservedCanon: kept, newEntities: [{ type: 'npc', id: 'n1', label: 'Aldis Vale' }] })} />);
    expect(container.textContent).toContain('Aldis Vale');
    expect(container.textContent).not.toContain('Fish market'); // anchored: the same card prints the new person above
  });

  test('a thing that came back under the same name is neither new nor gone; a measure whose mark stood is not named', () => {
    const { container } = render(<RegenerationDeltaCard delta={makeDelta({
      newEntities: [{ type: 'hook', id: 'h2', label: 'The well has gone sour' }, { type: 'npc', id: 'n1', label: 'Aldis Vale' }],
      removedEntities: [{ type: 'hook', id: 'h1', label: 'The well has gone sour' }],
      brokenDependencies: ['h1'],
      rippleEffects: [{ variable: 'food_security', before: 60, after: 61, bandBefore: 'adequate', bandAfter: 'adequate' }],
    })} />);
    expect([...container.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['Aldis Vale']);
  });

  test('no inside word reaches the page: no key, no kind before a name, no count of "entity(s)"', () => {
    const { container } = render(<RegenerationDeltaCard delta={makeDelta({
      newEntities: [{ type: 'npc', id: 'n1', label: 'Aldis Vale' }, { type: 'clock', id: 'c1', label: 'Bread Riot Clock' }],
      rippleEffects: [{ variable: 'housing_pressure', bandBefore: 'adequate', bandAfter: 'strained' }],
      brokenDependencies: ['hook.h1'], summary: ['1 new entity(s).'],
    })} />);
    const text = container.textContent;
    expect(text).toBe('What changedNew (1)Aldis ValeChanged (1)Housing');
  });
});

describe('RegenerationDeltaCard — actions', () => {
  test('dismiss button fires onDismiss', () => {
    const onDismiss = vi.fn();
    const delta = makeDelta({ newEntities: [{ type: 'npc', id: 'n1', label: 'Aldis Vale' }] });
    render(<RegenerationDeltaCard delta={delta} onDismiss={onDismiss} />);
    fireEvent.click(screen.getByLabelText('Dismiss'));
    expect(onDismiss).toHaveBeenCalled();
  });

  test('dismiss button is hidden when onDismiss is not provided', () => {
    const delta = makeDelta({ newEntities: [{ type: 'npc', id: 'n1', label: 'Aldis Vale' }] });
    render(<RegenerationDeltaCard delta={delta} />);
    expect(screen.queryByLabelText('Dismiss')).toBeNull();
  });

  test('the body stands open, with no press that hides it', () => {
    const delta = makeDelta({
      rippleEffects: [{ variable: 'food_security', bandBefore: 'adequate', bandAfter: 'strained' }],
    });
    const { container } = render(<RegenerationDeltaCard delta={delta} onDismiss={() => {}} />);
    expect(screen.getByText('Food security')).toBeTruthy();
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Dismiss']);
    expect(container.querySelectorAll('[aria-expanded], details, summary')).toHaveLength(0);
  });

  test('the region exposes aria-label for screen readers', () => {
    const delta = makeDelta({ newEntities: [{ type: 'npc', id: 'n1', label: 'Aldis Vale' }] });
    render(<RegenerationDeltaCard delta={delta} />);
    expect(screen.getByRole('region', { name: 'What changed' })).toBeTruthy();
  });
});
