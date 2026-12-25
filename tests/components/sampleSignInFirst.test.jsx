/** @vitest-environment jsdom */
/**
 * sampleSignInFirst.test.jsx: NO SAMPLE ASKS A VISITOR TO SIGN IN (the owner, 2026-12-25: "remove the requirement for black crag needing an
 * account to visit"). RE-AIMED: from 2026-12-22 the city, above a visitor's sizes, asked for the sign-in (row 280). The store of this test still
 * refuses a city to a visitor, as the forge does, so the press is seen to pass that rule by. RE-AIMED again the same day (SAMPLE WORDS I): a visit is a link
 * to the sample's page in the Gallery and the forge is not asked at all; was a press that forged the city as a sample.
 */
import React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const opened = vi.hoisted(() => vi.fn());
const forged = vi.hoisted(() => vi.fn(async () => null));
vi.mock('../../src/store/index.js', () => {
  const data = { auth: { tier: 'anon', user: null }, isTierAllowed: (t) => t !== 'city', isTierBelowFloor: () => false,
    setAuthModalOpen: opened, generateSettlement: forged, lastRefusal: null, clearRefusal: () => {} };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import FoundingWorldsCards from '../../src/components/generate/FoundingWorldsCards.jsx';

afterEach(cleanup);

describe('the first screen\'s samples, for a visitor', () => {
  test('every sample is visited, the city too: its own page, and no sign-in', () => {
    window.scrollTo = () => {};
    render(<FoundingWorldsCards />);
    expect(screen.getAllByRole('link').map((b) => b.textContent)).toEqual(['Visit Cnocby', 'Visit Mossgate', 'Visit Black Crag']);
    fireEvent.click(screen.getByRole('link', { name: 'Visit Black Crag' }));
    expect(window.location.pathname).toBe('/gallery/black-crag');
    expect(forged).not.toHaveBeenCalled();
    expect(opened).not.toHaveBeenCalled();
  });
});
