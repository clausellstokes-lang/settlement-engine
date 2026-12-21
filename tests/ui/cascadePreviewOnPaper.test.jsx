/** @vitest-environment jsdom */

/**
 * tests/ui/cascadePreviewOnPaper.test.jsx: CARDS 2, STEP 3 (b), THE QUESTIONS. The cascade preview is the question Edit mode
 * asks before Apply; its impact lines are written on the paper (the owner's word of 2026-12-20, AA-9 point 4; the chair's
 * ruling of 06:56 UTC: "A question as STEP 2"). THE PIN: no impact line draws a side bar, a ground or a box; each keeps the
 * ledger's hairline beneath it, and its words stand where they stood (the bar's 3 px given to the left padding). The words,
 * the dialog's role and name, and its two answers stand as they were.
 */

import { beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const storeState = { settlement: null, activeSaveId: null, pendingEditsQueue: [], savedSettlements: [] };

vi.mock('../../src/store/index.js', () => ({ useStore: selector => selector(storeState) }));

import CascadePreviewPanel from '../../src/components/dossier/CascadePreviewPanel.jsx';
import { buildEdit } from '../../src/domain/pendingEdits.js';

const draft = (edit, id) => ({ ...edit, ownerRef: { scope: 'draft', id: `draft:${id}`, saveId: null } });

beforeEach(() => {
  cleanup();
  storeState.settlement = { id: 'town-a', name: 'Alderwatch', npcs: [], factions: [], institutions: [] };
  storeState.pendingEditsQueue = [draft(buildEdit('add-institution', { id: 'new-guild', label: 'New Guild' }, 1), 'town-a')];
});

describe('the cascade preview is written on the paper', () => {
  test('no impact line draws a side bar, a ground or a box; each keeps its hairline and its words\' place', () => {
    render(<CascadePreviewPanel onClose={() => {}} onCommit={() => {}} />);
    const titles = ['Known scope', 'Preview class', 'Expected change'];
    for (const title of titles) {
      const row = screen.getByText(title).parentElement;
      const s = row.style;
      expect(s.borderLeft, `${title}: no side bar`).toBe('');
      expect(s.borderLeftWidth || '', `${title}: no side bar`).toBe('');
      expect(s.background || s.backgroundColor || '', `${title}: no ground`).toBe('');
      expect(s.border || '', `${title}: no box`).toBe('');
      expect(s.borderBottom, `${title}: the ledger's hairline beneath`).toMatch(/^1px solid/);
      expect(s.paddingLeft, `${title}: the words keep their place`).toBe('11px');
    }
    // RE-AIMED (POP-UPS 7, K3: the preview unfolds in place): was getByRole('dialog', { name: 'Cascade preview' }).
    expect(screen.getByRole('region', { name: 'Cascade preview' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Apply' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeTruthy();
  });
});
