/** @vitest-environment jsdom */
/** RE-AIMED 2026-12-25 (the owner: "remove the requirement for black crag needing an account to visit"). From 2026-12-22 a visitor was
 *  asked to sign in for the city (the second pass, sheet 8, row 777); now every sample is visited, with an account and without one. */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
import { SampleCard } from '../../src/components/settlements/SampleCard.jsx';
import { useStore } from '../../src/store/index.js';
import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';

afterEach(cleanup);
const city = SAMPLE_SETTLEMENTS.find((s) => s.id === 'sample-blackcrag');

describe('Black Crag on the Library', () => {
  test('for a visitor: "Visit Black Crag", and the press is the visit; no sign-in opens', () => {
    const open = vi.fn();
    useStore.setState((st) => ({ auth: { ...st.auth, tier: 'anon', role: null }, setAuthModalOpen: open }));
    const onFork = vi.fn();
    render(<SampleCard sample={city} onFork={onFork} />);
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Visit Black Crag']);
    fireEvent.click(screen.getByRole('button', { name: 'Visit Black Crag' }));
    expect(onFork).toHaveBeenCalledWith(city);
    expect(open).not.toHaveBeenCalled();
  });
  test('signed in: "Visit Black Crag", and the visit', () => {
    useStore.setState((st) => ({ auth: { ...st.auth, tier: 'free' } }));
    const onFork = vi.fn();
    render(<SampleCard sample={city} onFork={onFork} />);
    fireEvent.click(screen.getByRole('button', { name: 'Visit Black Crag' }));
    expect(onFork).toHaveBeenCalledWith(city);
  });
});
