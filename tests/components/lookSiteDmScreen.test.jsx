/** @vitest-environment jsdom */
/**
 * lookSiteDmScreen.test.jsx (LOOK SITE 4, find (a); the chair's T-44 point 1 (c) (i)): THE DM SCREEN'S PAGE KEEPS
 * THE LOOK'S LAWS IN ITS OWN PARTS.
 *
 * The page (`/screen`, `src/components/screen/DmScreen.jsx`) draws its blocks through shared small parts (the card,
 * the badge, the control of segments, the button), which are the panels' lanes' and are listed, not cured here. Its
 * own part, the Session Ledger (`src/components/tableLedger/TableLedgerPanel.jsx`, drawn by this page alone), sets its
 * own fields: the picker of what happened, the picker of who or what, the picker of how much and the words. They
 * stand square, their hairline and ground kept. No word, choice, handler or condition moves.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

let STORE = {};
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(STORE) }));

import TableLedgerPanel from '../../src/components/tableLedger/TableLedgerPanel.jsx';

afterEach(() => { cleanup(); });

const storeFor = (settlement) => ({
  settlement, phase: 'canon', pendingEditsQueue: [],
  queueEdit: vi.fn(() => true), commitPendingEdits: vi.fn(), revertPendingEdits: vi.fn(),
});

describe('the Session Ledger\'s own fields stand square', () => {
  test('every select and the words\' field: no rounded corner; the hairline kept', () => {
    STORE = storeFor({ name: 'Ash', stresses: [{ type: 'famine', label: 'Famine' }] });
    const { container } = render(<TableLedgerPanel />);
    expect(screen.getByLabelText('What happened')).toBeTruthy();
    const fields = [...container.querySelectorAll('select, textarea')];
    expect(fields.length, 'the page\'s own fields are found').toBeGreaterThanOrEqual(2);
    for (const field of fields) {
      const r = field.style.borderRadius;
      expect(r === '' || r === '0' || r === '0px', `${field.tagName} ${field.getAttribute('aria-label') || field.id}: square`).toBe(true);
      expect(field.style.border, 'its hairline kept').toContain('1px');
    }
  });
});
