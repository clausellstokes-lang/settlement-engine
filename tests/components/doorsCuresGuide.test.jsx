/** @vitest-environment jsdom */
/**
 * doorsCuresGuide.test.jsx: THE GUIDE'S RULED SENTENCES (the doors lane, DOORS 26 unit 2; the
 * chair's ruling E-51 point 5, rows of the lane's table).
 *
 * (a) ROW 1, the Reference's row for the DM Screen. Guaranteed: WHILE THE REALM IS CLOSED THE ROW
 * NAMES NEITHER THE CHRONICLER'S LETTER NOR THE AUSPICE, AND READS "At-the-table view of whatever
 * you have open: the dossier at a glance and the session ledger, with a player-safe face you can
 * turn around. Open the DM Screen."; its link stands. With the Realm opened by the one helper
 * (tests/helpers/openDoors.js): today's row, to the character.
 *
 * RE-AIMED (CURES LOOK B 3, unit (63); the chair's ruling of 11:18 UTC on 2026-12-16, the owner's to strike): THE DM
 * SCREEN IS HIDDEN FOR RELEASE. The Guide carries no row for it and no link to `/screen`, with the Realm closed or
 * opened; and the address leads to the Library (lib/routes.js redirectForView), as the site's other closed addresses
 * lead elsewhere. The screen's code and its route entry stay.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const H = vi.hoisted(() => ({ open: null }));

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
const storeState = { auth: { tier: 'anon' } };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

import HowToUse from '../../src/components/HowToUse.jsx';
import { redirectForView, ROUTES } from '../../src/lib/routes.js';

beforeEach(() => { H.open = null; });
afterEach(cleanup);

describe('(a) row 1: the DM Screen is hidden for release (unit (63))', () => {
  for (const open of [null, ['realm']]) {
    test(`the Realm ${open ? 'opened by the helper' : 'closed'}: the Guide names no DM Screen and links nowhere to it`, () => {
      H.open = open;
      const { container } = render(<HowToUse />);
      expect([...container.querySelectorAll('span')].some((s) => s.textContent === 'DM Screen')).toBe(false);
      expect(container.querySelector('a[href="/screen"]')).toBeNull();
      // anchored: the Guide's neighbouring Reference row is asserted present in this same render just below
      expect(container.textContent).not.toContain('Open the DM Screen');
      // the Reference's neighbouring row stands, so the absence is not an empty Guide
      expect(container.textContent).toContain('Signed out, the Support page gives the address to write to.');
    });
  }

  test('the address /screen leads to the Library; its route entry stays', () => {
    expect(redirectForView('screen')).toEqual({ view: 'settlements', hash: '' });
    expect(ROUTES.some((r) => r.view === 'screen' && r.path === '/screen')).toBe(true);
  });
});
