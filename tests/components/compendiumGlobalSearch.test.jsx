/** @vitest-environment jsdom */
/**
 * compendiumGlobalSearch.test.jsx — contract over P139 / CP-4 UI.
 *
 * Pins:
 *   • Renders the search box.
 *   • Typing surfaces cross-tab results from the real search index.
 *   • Clicking a result fires onSelect(entry) + COMPENDIUM_SEARCH analytics.
 *   • Empty state shown when nothing matches.
 *
 * Analytics is mocked; the pure search index runs for real so the test
 * doubles as an integration check of the index wiring.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';

const trackSpy = vi.fn();
vi.mock('../../src/lib/analytics.js', () => ({
  Funnel: { track: (...a) => trackSpy(...a) },
  EVENTS: { COMPENDIUM_SEARCH: 'compendium_search' },
}));

import CompendiumGlobalSearch from '../../src/components/compendium/CompendiumGlobalSearch.jsx';

const LABEL = 'Search the Compendium';

describe('CompendiumGlobalSearch', () => {
  beforeEach(() => {
    trackSpy.mockClear();
  });
  afterEach(() => cleanup());

  it('renders the search input', () => {
    render(<CompendiumGlobalSearch onSelect={() => {}} />);
    expect(screen.getByLabelText(LABEL)).toBeTruthy();
  });

  it('surfaces cross-tab results as the user types', () => {
    render(<CompendiumGlobalSearch onSelect={() => {}} />);
    fireEvent.change(screen.getByLabelText(LABEL), { target: { value: 'mage city' } });
    expect(screen.getByText('Mage city')).toBeTruthy();
  });

  it('calls onSelect and fires analytics when a result is clicked', () => {
    const onSelect = vi.fn();
    render(<CompendiumGlobalSearch onSelect={onSelect} />);
    fireEvent.change(screen.getByLabelText(LABEL), { target: { value: 'mage city' } });
    fireEvent.click(screen.getByText('Mage city'));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0]).toMatchObject({ term: 'Mage city', tab: 'power' });
    expect(trackSpy).toHaveBeenCalledWith(
      'compendium_search',
      expect.objectContaining({ term: 'Mage city', tab: 'power' }),
    );
  });

  it('shows an empty state when nothing matches', () => {
    render(<CompendiumGlobalSearch onSelect={() => {}} />);
    fireEvent.change(screen.getByLabelText(LABEL), { target: { value: 'zzzznomatch' } });
    expect(screen.getByText(/No entry matches/)).toBeTruthy();
  });
});
