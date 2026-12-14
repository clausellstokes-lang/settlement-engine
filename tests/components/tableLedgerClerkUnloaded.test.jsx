/** @vitest-environment jsdom */
/**
 * tests/components/tableLedgerClerkUnloaded.test.jsx — L11's form, as the chair amended it.
 *
 * While the Session Ledger withholds the clerk, opening the Ledger loads no module of the clerk: the panel reads
 * whether the clerk is offered from a module that imports nothing (lib/tableClerkOffered.js), by a plain static
 * import, and reaches lib/tableClerk.js only through the clerk's own control. Here the clerk's module is wrapped by a
 * recording double: each time anything loads it, the load is counted. Mounting the panel (and letting every pending
 * promise answer) must count none.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';

let STORE = {};
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(STORE) }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: false, supabase: null }));

const CLERK_LOADS = [];
vi.mock('../../src/lib/tableClerk.js', async (importOriginal) => {
  CLERK_LOADS.push('lib/tableClerk.js');
  return importOriginal();
});

import TableLedgerPanel from '../../src/components/tableLedger/TableLedgerPanel.jsx';

afterEach(() => { cleanup(); });

describe('L11: opening the Session Ledger loads no module of the clerk while the clerk is withheld', () => {
  test('mounting the panel loads no module of the clerk', async () => {
    STORE = {
      settlement: { name: 'Ash', stresses: [{ type: 'famine', label: 'Famine' }] },
      phase: 'canon',
      pendingEditsQueue: [],
      queueEdit: vi.fn(() => true),
      commitPendingEdits: vi.fn(),
      revertPendingEdits: vi.fn(),
    };
    render(<TableLedgerPanel />);
    await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
    await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
    // anchored: the panel rendered, with its manual picker and its record button.
    expect(screen.getByLabelText('What happened')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Record it' })).toBeTruthy();
    expect(CLERK_LOADS, 'the clerk is withheld, so its module is not downloaded to learn so').toEqual([]);
  });

  test('the constant the panel reads is false, and it lives in a module that imports nothing', async () => {
    const spec = '../../src/lib/tableClerkOffered.js';
    const { TABLE_CLERK_OFFERED } = await import(/* @vite-ignore */ spec);
    expect(TABLE_CLERK_OFFERED).toBe(false);
    const { readFileSync } = await import('node:fs');
    const src = readFileSync(`${process.cwd()}/src/lib/tableClerkOffered.js`, 'utf8');
    expect(src.match(/^\s*(import|export\s+[^;]*\bfrom\b)/m)).toBeNull();
    expect(CLERK_LOADS).toEqual([]);
  });
});
