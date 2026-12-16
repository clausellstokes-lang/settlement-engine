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
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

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

// STRICT I 1 (2026-12-16): the reachable row's words moved with the strict pass (its table, row 71); the opened row is behind the
// shut door and stands as it was.
const DM_CLOSED = 'The open settlement at a glance for play, with its session ledger and a face you can show players. Open the DM Screen.';
const DM_TODAY = 'At-the-table view of whatever you have open: the Chronicler’s Letter, the dossier at a glance, the session ledger, and the auspice, with a player-safe face you can turn around. Open the DM Screen.';

/** The line beside the Reference's "DM Screen" label. */
const dmRow = (c) => [...c.querySelectorAll('span')].find((s) => s.textContent === 'DM Screen').nextElementSibling;

beforeEach(() => { H.open = null; });
afterEach(cleanup);

describe('(a) row 1: the Guide\'s row for the DM Screen', () => {
  test('the Realm closed: the row names neither the letter nor the auspice; its link stands', () => {
    const { container } = render(<HowToUse />);
    const row = dmRow(container);
    expect(row.textContent).toBe(DM_CLOSED);
    expect(row.querySelector('a[href="/screen"]').textContent).toBe('Open the DM Screen');
    for (const closed of ['letter', 'auspice']) expectAbsentWithAnchor(row.textContent.toLowerCase(), closed, 'session ledger', 'the DM Screen row');
  });

  test('the Realm opened by the helper: today\'s row, to the character', () => {
    H.open = ['realm'];
    const { container } = render(<HowToUse />);
    const row = dmRow(container);
    expect(row.textContent).toBe(DM_TODAY);
    expect(row.querySelector('a[href="/screen"]').textContent).toBe('Open the DM Screen');
  });
});
