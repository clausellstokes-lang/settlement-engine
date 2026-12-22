/** @vitest-environment jsdom */
/**
 * saveToLibrarySlip.test.jsx: THE SAVE'S SLIP IS SAID BY THE CONTROL (POP-UPS 6, unit (7), S1; the measure's table: "said
 * in place by the control"). The sentence a save fulfilled after sign-up leaves in the store ("Saved to the Library as
 * (name).", store/index.js) was drawn by App.jsx in a layer fixed at the window's foot. It is printed under the Save line,
 * in the page's flow, as a status; with no sentence in the store the control prints none.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const state = vi.hoisted(() => ({ value: {} }));
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(state.value) }));
vi.mock('../../src/lib/saves.js', () => ({ saves: { save: vi.fn() } }));

import { SaveToLibraryButton } from '../../src/components/generate/SaveToLibraryButton.jsx';

afterEach(() => { cleanup(); state.value = {}; });

const SENTENCE = 'Saved to the Library as Westhollow.';
const draw = (props = {}) => render(
  <SaveToLibraryButton settlement={{ name: 'Westhollow', tier: 'town' }} canSave isMobile={false} onSignIn={() => {}} {...props} />,
);

describe('the save\'s slip, by the control', () => {
  for (const [who, canSave] of [['a maker who can save', true], ['a visitor at the door', false]]) {
    test(`is printed under the control as a status, in the flow (${who})`, () => {
      state.value = { onboardingNudge: SENTENCE, activeSaveId: 'save-1' };
      const { container } = draw({ canSave });
      const slip = screen.getByRole('status');
      expect(slip.textContent).toBe(SENTENCE);
      expect(slip.style.position).toBe('');
      const button = container.querySelector('button');
      expect(button.compareDocumentPosition(slip) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(button.parentElement).toBe(slip.parentElement);
    });
  }

  test('with no sentence in the store the control prints no slip', () => {
    state.value = { onboardingNudge: null };
    const { container } = draw();
    expect(container.querySelector('button')).not.toBeNull(); // presence control: the control is drawn
    expect(screen.queryByRole('status')).toBeNull();
  });
});
