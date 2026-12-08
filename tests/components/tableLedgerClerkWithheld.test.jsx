/** @vitest-environment jsdom */
/**
 * tests/components/tableLedgerClerkWithheld.test.jsx — L11 (ruled by message): the Session Ledger's clerk.
 *
 * While lib/tableClerkOffered.js :: TABLE_CLERK_OFFERED is false the panel shows no clerk control and makes no clerk
 * request; the manual bucket picker stays. The supabase client is a recording double: every functions.invoke is
 * kept, and none is made. The plant (the constant set true) shows the control and reds the first arm.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';

let STORE = {};
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(STORE) }));

const INVOKED = [];
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    functions: { invoke: (...args) => { INVOKED.push(args); return Promise.resolve({ data: null, error: null }); } },
  },
}));

import TableLedgerPanel from '../../src/components/tableLedger/TableLedgerPanel.jsx';
import { TABLE_CLERK_OFFERED } from '../../src/lib/tableClerkOffered.js';

afterEach(() => { cleanup(); });

function storeFor(settlement) {
  return {
    settlement,
    phase: 'canon',
    pendingEditsQueue: [],
    queueEdit: vi.fn(() => true),
    commitPendingEdits: vi.fn(),
    revertPendingEdits: vi.fn(),
  };
}

/** Let the panel's dynamic import of lib/tableClerk.js answer. */
async function settle() {
  await act(async () => { await import('../../src/lib/tableClerk.js'); await Promise.resolve(); });
  await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
}

describe('L11: the Session Ledger withholds the clerk', () => {
  test('the constant is false, the panel shows no clerk control, and no clerk request is made', async () => {
    STORE = storeFor({ name: 'Ash', stresses: [{ type: 'famine', label: 'Famine' }] });
    render(<TableLedgerPanel />);
    await settle();
    // anchored: the panel rendered, with its manual picker and its record button.
    expect(screen.getByLabelText('What happened')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Record it' })).toBeTruthy();
    expect(screen.queryByText('Let the clerk sort your words')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Ask the clerk' })).toBeNull();
    expect(screen.queryByLabelText('Tell the clerk what happened')).toBeNull();
    expect(INVOKED).toEqual([]);
    expect(TABLE_CLERK_OFFERED).toBe(false);
  });
});
