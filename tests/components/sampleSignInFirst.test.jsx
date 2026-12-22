/** @vitest-environment jsdom */
/**
 * sampleSignInFirst.test.jsx: A SAMPLE A VISITOR IS REFUSED SAYS TO SIGN IN, AND ITS PRESS OPENS THE SIGN-IN (row 280).
 */
import React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const opened = vi.hoisted(() => vi.fn());
vi.mock('../../src/store/index.js', () => {
  const data = { auth: { tier: 'anon', user: null }, isTierAllowed: (t) => t !== 'city', isTierBelowFloor: () => false,
    setAuthModalOpen: opened, generateSettlement: vi.fn(), lastRefusal: null, clearRefusal: () => {} };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import FoundingWorldsCards from '../../src/components/generate/FoundingWorldsCards.jsx';

afterEach(cleanup);

describe('the first screen\'s samples, for a visitor', () => {
  test('the city says to sign in and opens the sign-in; the others still forge', () => {
    render(<FoundingWorldsCards onNavigate={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign in to forge Black Crag' }));
    expect(opened).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: 'Forge your own Cnocby' })).toBeTruthy();
  });
});
