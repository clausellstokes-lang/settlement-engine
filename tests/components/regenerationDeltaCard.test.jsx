/** @vitest-environment jsdom */
/**
 * regenerationDeltaCard.test.jsx: the wiring of a measure that moved.
 *
 * "Changed" names a measure whose mark moved, read from compareCausalState's flat bandBefore / bandAfter keys. A key-spelling
 * mismatch here fails silently (nothing would be named), so these tests feed REAL comparator output through the card and
 * assert that the name appears.
 */

import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import RegenerationDeltaCard from '../../src/components/primitives/RegenerationDeltaCard.jsx';
import { compareCausalState } from '../../src/domain/causalState.js';
import { compareCapacityStates } from '../../src/domain/capacityModel.js';

function emptyDelta() {
  return {
    directEffects: [],
    rippleEffects: [],
    capacityShifts: [],
    dailyLifeShifts: [],
    preservedCanon: [],
    brokenDependencies: [],
    newEntities: [],
    removedEntities: [],
    newOpportunities: [],
    newRisks: [],
    summary: [],
  };
}

afterEach(cleanup);

describe('RegenerationDeltaCard: a measure that moved', () => {
  it('names the measure of a causal ripple entry', () => {
    const rippleEffects = compareCausalState(
      { scores: { social_trust: 62 }, bands: {} },
      { scores: { social_trust: 20 }, bands: {} },
    );
    expect(rippleEffects).toHaveLength(1);
    const [entry] = rippleEffects;
    // Sanity-check the comparator's key spelling — if this fails, the
    // domain shape moved and the card wiring below must move with it.
    expect(entry.bandBefore).toBe('adequate');
    expect(entry.bandAfter).toBe('critical');

    // RE-AIMED (row 461): the measure whose mark moved is named; its marks are not printed
    render(<RegenerationDeltaCard delta={{ ...emptyDelta(), rippleEffects }} />);
    expect(screen.getByText('Changed (1)')).toBeTruthy();
    expect(screen.getByText('Social trust')).toBeTruthy();
  });

  it('a capacity that moved is not told a second time beside the measures (row 461: nothing is counted twice)', () => {
    const capacityShifts = compareCapacityStates(
      { capacities: { labor: { supply: 100, demand: 80, ratio: 1.25, band: 'surplus' } } },
      { capacities: { labor: { supply: 50, demand: 100, ratio: 0.5, band: 'strained' } } },
    );
    expect(capacityShifts).toHaveLength(1);
    const rippleEffects = compareCausalState({ scores: { labor_capacity: 62 }, bands: {} }, { scores: { labor_capacity: 20 }, bands: {} });
    const { container } = render(<RegenerationDeltaCard delta={{ ...emptyDelta(), rippleEffects, capacityShifts }} />);
    expect([...container.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['Labour capacity']);
  });
});
