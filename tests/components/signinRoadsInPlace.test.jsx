/** @vitest-environment jsdom */
/**
 * tests/components/signinRoadsInPlace.test.jsx (SITE-PAGE SIGNIN 15, P7): the roads inside the site that open the sign-in
 * pop-up where the reader is, read where no browser can reach them.
 *
 * G2, THE COMPENDIUM'S ROAD (`CustomContentUpsell`'s "Sign in", for an anonymous reader). The card stands behind the
 * closed Custom Content door (lib/underDevelopment.js): no visitor meets it in this release, so its arm is a component
 * arm and not a browser arm. Before P7 the button travelled to the /signin address and the reader lost the page; built,
 * it opens the pop-up over the page (the store's open flag), in sign in (no form asked), the address untouched. Red at its
 * base (the road travels); red under its plant (the road restored).
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';

const state = {};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(state); }
  useStore.getState = () => state;
  useStore.subscribe = () => () => {};
  return { useStore };
});
const travelled = [];
vi.mock('../../src/hooks/useRoute.js', async (importOriginal) => ({
  ...(await importOriginal()),
  navigate: (...a) => { travelled.push(a); },
}));

import { CustomContentUpsell } from '../../src/components/compendium/CustomContentGate.jsx';

beforeEach(() => {
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, { setPurchaseModalOpen: vi.fn(), setAuthModalOpen: vi.fn() });
  travelled.length = 0;
});
afterEach(() => cleanup());

describe('SIGNIN 15 P7 G2: the Compendium\'s "Sign in" opens the pop-up where the reader is', () => {
  it('an anonymous reader\'s "Sign in" opens the pop-up in sign in and travels nowhere', () => {
    render(<CustomContentUpsell existingCount={0} isAnon />);
    fireEvent.click(screen.getByText('Sign in', { selector: 'button' }));
    expect(travelled, 'the road travels to no address').toEqual([]);
    expect(state.setAuthModalOpen, 'the pop-up opens').toHaveBeenCalledTimes(1);
    expect(state.setAuthModalOpen.mock.calls[0], 'open, with no form asked (sign in)').toEqual([true]);
  });
});
