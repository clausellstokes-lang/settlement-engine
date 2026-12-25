/** @vitest-environment jsdom */
/** RE-AIMED 2026-12-25 (the owner: "remove the requirement for black crag needing an account to visit"). From 2026-12-22 a visitor was
 *  asked to sign in for the city (the second pass, sheet 8, row 777); now every sample is visited, with an account and without one.
 *  RE-AIMED AGAIN THE SAME DAY (SAMPLE WORDS I): a visit is a link to the sample's page in the Gallery; was a press that forged. */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
import { SampleCard } from '../../src/components/settlements/SampleCard.jsx';
import { useStore } from '../../src/store/index.js';
import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';

afterEach(cleanup);
const city = SAMPLE_SETTLEMENTS.find((s) => s.id === 'sample-blackcrag');

describe('Black Crag on the Library', () => {
  for (const [who, tier] of [['for a visitor', 'anon'], ['signed in', 'free']]) {
    test(`${who}: "Visit Black Crag" leads to its page; no sign-in opens and nothing is forged`, () => {
      const open = vi.fn(); const forge = vi.fn();
      window.scrollTo = () => {};
      window.history.replaceState(null, '', '/settlements');
      useStore.setState((st) => ({ auth: { ...st.auth, tier, role: null }, setAuthModalOpen: open, generateSettlement: forge }));
      render(<SampleCard sample={city} />);
      expect(screen.getAllByRole('link').map((b) => b.textContent)).toEqual(['Visit Black Crag']);
      expect(screen.queryAllByRole('button')).toHaveLength(0); // anchored: the card's one control is read above
      fireEvent.click(screen.getByRole('link', { name: 'Visit Black Crag' }));
      expect(window.location.pathname).toBe('/gallery/black-crag');
      expect(open).not.toHaveBeenCalled();
      expect(forge).not.toHaveBeenCalled();
    });
  }
});
