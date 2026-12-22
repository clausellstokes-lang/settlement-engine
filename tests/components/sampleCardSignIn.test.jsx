/** @vitest-environment jsdom */
/** The second pass, sheet 8, row 777: a sample a visitor is refused says so and opens the sign-in. */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
import { SampleCard } from '../../src/components/settlements/SampleCard.jsx';
import { useStore } from '../../src/store/index.js';
import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';

afterEach(cleanup);
const city = SAMPLE_SETTLEMENTS.find((s) => s.id === 'sample-blackcrag');

describe('Black Crag on the Library', () => {
  test('for a visitor: "Sign in to forge Black Crag", and the press opens the sign-in, forging nothing', () => {
    const open = vi.fn();
    useStore.setState((st) => ({ auth: { ...st.auth, tier: 'anon', role: null }, setAuthModalOpen: open }));
    const onFork = vi.fn();
    render(<SampleCard sample={city} onFork={onFork} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign in to forge Black Crag' }));
    expect(open).toHaveBeenCalledWith(true);
    expect(onFork).not.toHaveBeenCalled();
  });
  test('signed in: the old words and the forge', () => {
    useStore.setState((st) => ({ auth: { ...st.auth, tier: 'free' } }));
    const onFork = vi.fn();
    render(<SampleCard sample={city} onFork={onFork} />);
    fireEvent.click(screen.getByRole('button', { name: 'Forge your own Black Crag' }));
    expect(onFork).toHaveBeenCalledWith(city);
  });
});
