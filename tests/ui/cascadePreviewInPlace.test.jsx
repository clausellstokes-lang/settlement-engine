/** @vitest-environment jsdom */

/**
 * tests/ui/cascadePreviewInPlace.test.jsx: K3, THE CASCADE PREVIEW UNFOLDS IN PLACE (POP-UPS 7, unit (5); the owner's order of
 * 13:01:52 UTC on 2026-12-20: the sign-in is the one pop-up the site keeps). The preview is a part of the page under the pending
 * changes' line: no fixed layer, no dimmed or blurred ground, no dialog, nothing modal. Its words and its two answers, Apply and
 * Cancel, stand as they were. The mark goes into it when it opens; Escape inside it answers Cancel.
 */

import { beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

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

describe('K3: the cascade preview in the page flow', () => {
  test('no layer, no dialog: a named part of the page with its two answers', () => {
    const { container } = render(<CascadePreviewPanel onClose={() => {}} onCommit={() => {}} />);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect([...container.querySelectorAll('*')].some((el) => el.style.position === 'fixed' || el.style.position === 'absolute')).toBe(false);
    expect([...container.querySelectorAll('*')].some((el) => el.style.backdropFilter)).toBe(false);
    const part = screen.getByRole('region', { name: 'Cascade preview' });
    expect(part.getAttribute('aria-modal')).toBeNull();
    expect(part.contains(document.activeElement)).toBe(true);
    expect(screen.getByRole('button', { name: 'Apply' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeTruthy();
  });

  test('Escape inside answers Cancel; Escape elsewhere does nothing to it', () => {
    const onClose = vi.fn();
    render(<div><button type="button">elsewhere</button><CascadePreviewPanel onClose={onClose} onCommit={() => {}} /></div>);
    act(() => { fireEvent.keyDown(screen.getByRole('button', { name: 'elsewhere' }), { key: 'Escape' }); });
    expect(onClose).not.toHaveBeenCalled();
    act(() => { fireEvent.keyDown(screen.getByRole('button', { name: 'Apply' }), { key: 'Escape' }); });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
