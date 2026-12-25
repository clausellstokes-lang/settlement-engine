/** @vitest-environment jsdom */
/**
 * editTabsAlwaysOn.test.jsx: "EDIT" LEAVES THE BOOKMARK EVERYWHERE (EDIT TABS 6, unit (b); the owner's standard (vii), by the
 * chair's word of 11:44 UTC on 2026-12-19). On the maker's own saved page the eye, the quill and the plus are drawn always: the
 * kit's one reading `editing` is on from the first drawing for the maker and for no one else, with no press.
 *
 * HELD: (1) the kit's reading: the maker, editing from the first drawing, a part opens with no press; anyone else, never editing
 * and no part opens. (2) The maker's tab draws its eyes and quills with no press; another's draws none. (3) The bookmark on the
 * maker's own page holds no "Edit" line, in its box or its row.
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, renderHook, act } from '@testing-library/react';
// THE PAID EDITOR'S LINE OPENED here (config/bookmarkLines.js, closed for release), so that the bookmark holds a line to read
vi.mock('../../src/config/bookmarkLines.js', async (original) => ({ ...(await original()), CANONIZE_LINE_SHOWN: false, FULL_EDITOR_LINE_SHOWN: true }));
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { useEditKitState } from '../../src/components/editKit/editKitState.js';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { editKitTown } from '../fixtures/editKitTown.js';

afterEach(() => cleanup());
const FLOOD = 'card:event:event.the-long-flood';

describe('(1) the kit\'s one reading', () => {
  it('the maker: editing from the first drawing; a part opens with no press', () => {
    const { result } = renderHook(() => useEditKitState({ owner: true, saveId: 's1', overrides: null, edits: [], record: editKitTown() }));
    expect(result.current.editing).toBe(true);
    act(() => { result.current.openPart(FLOOD); });
    expect(result.current.openAddress).toBe(FLOOD);
  });
  it('anyone else: never editing, and no part opens', () => {
    const { result } = renderHook(() => useEditKitState({ owner: false, saveId: 's1', overrides: null, edits: [], record: editKitTown() }));
    expect(result.current.editing).toBe(false);
    act(() => { result.current.openPart(FLOOD); });
    expect(result.current.openAddress).toBeNull();
  });
});

function Tab({ owner }) {
  const kit = useEditKitState({ owner, saveId: 's1', overrides: null, edits: [], record: editKitTown() });
  return <EditKitContext.Provider value={kit}><HistoryTab settlement={editKitTown()} narrativeNote={null} /></EditKitContext.Provider>;
}

describe('(2) the marks with no press', () => {
  it('the maker\'s tab draws its eyes and quills at once; another\'s draws none', () => {
    const a = render(<Tab owner />);
    expect(a.container.querySelectorAll('[data-mark="open-eye"]').length).toBeGreaterThan(0);
    expect(a.container.querySelectorAll('[data-mark="quill"]').length).toBeGreaterThan(0);
    a.unmount();
    const b = render(<Tab owner={false} />);
    expect(b.container.querySelectorAll('[data-mark]').length).toBe(0);
  });
});

describe('(3) no "Edit" in the bookmark', () => {
  it('the maker\'s own saved page: no "Edit" line in the box or the row', () => {
    const { container } = render(
      <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
        <DossierRail name="History" settlement={{ name: 'Quillmere' }} save={{ id: 's1' }} handlers={{ onEdit: () => {} }} canEdit><p>page</p></DossierRail>
      </EditKitContext.Provider>);
    const words = [...container.querySelectorAll('.lk-act__words')].map((w) => w.textContent);
    expect(words, 'anchored: the lines are read').toContain('Full editor');
    expect(words).not.toContain('Edit'); // anchored: the same words are found to hold "Full editor" on the line above
  });
});
