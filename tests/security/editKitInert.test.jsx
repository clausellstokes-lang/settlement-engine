/** @vitest-environment jsdom */
/**
 * editKitInert.test.jsx: EDIT KIT 1's GUARANTEES (security class by guarantee; the twenty-third chair's start file for EDIT KIT 1).
 *   G-P1 in its kit form: unless the maker's own page has turned the kit on, it draws no eye, no quill, no mark, no word, no
 *     tooltip and no accessible name, whatever a part asks for.
 *   G-P4: the eyes and the quill's mark stand for the maker alone; for anyone else the kit draws nothing and writes nothing.
 *   G-P8: no quill on a part that cannot be edited.
 *   G-P9: no new browser storage key; Edit mode and an eye pressed keep nothing outside the row's own write.
 *   G-P3, its part held now: the maker's words are drawn through the Description's cleaner, never as raw markup.
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, renderHook, act } from '@testing-library/react';
import PartMarks, { FieldWords } from '../../src/components/editKit/PartMarks.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { useEditKitState } from '../../src/components/editKit/editKitState.js';
import { PART_KINDS } from '../../src/domain/editKit/partFields.js';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { editKitTown } from '../fixtures/editKitTown.js';

afterEach(() => cleanup());

const SAYS = /hidden from readers|edited|readers see|hide |show |edit /i;
/** Everything of the kit a page could show or say. */
function kitTrace(container) {
  const named = [...container.querySelectorAll('[aria-label],[title]')]
    .map((el) => `${el.getAttribute('aria-label') || ''} ${el.getAttribute('title') || ''}`).filter((w) => SAYS.test(w));
  return {
    parts: container.querySelectorAll('[data-edit-kit-part]').length,
    marks: container.querySelectorAll('[data-mark]').length,
    words: container.querySelectorAll('.ek-words, .ek-marks, .ek-failed').length,
    named,
  };
}
const NOTHING = { parts: 0, marks: 0, words: 0, named: [] };
/** A kit that would show everything, were it on. */
const FULL = { ...INERT_KIT, isHidden: () => true, isEdited: () => true, hasPart: () => true, failedEye: () => 'hide',
  editOf: () => ({ part: 'part:history.founding', field: ['reason'], html: '<b>Maker words</b>', font: 'lora', size: 'body', ink: 'ink' }) };

describe('G-P1, the kit form: nothing at all unless the maker\'s own page turned the kit on', () => {
  it('with no provider (a shared page, the players\' page, the preview) a part asking for every mark draws nothing', () => {
    const { container } = render(<p>Words<PartMarks address="card:event:x" label="x" eye quill /></p>);
    expect(kitTrace(container)).toEqual(NOTHING);
    expect(container.textContent).toBe('Words');
  });
  it('with a provider that is not the maker\'s (owner false) nothing either, though the kit says its parts are hidden and edited', () => {
    for (const editing of [false, true]) {
      const { container, unmount } = render(
        <EditKitContext.Provider value={{ ...FULL, owner: false, editing }}>
          <p><FieldWords part="part:history.founding" field={['reason']}>Generated</FieldWords><PartMarks address="card:event:x" label="x" eye quill /></p>
        </EditKitContext.Provider>);
      expect(kitTrace(container)).toEqual(NOTHING);
      expect(container.textContent).toBe('Generated');
      unmount();
    }
  });
  it('the History tab drawn with no provider carries no trace of the kit; the generated words stand', () => {
    const { container } = render(<HistoryTab settlement={editKitTown()} narrativeNote={null} publicDossier />);
    expect(container.textContent).toContain('The river stood in the streets for a month.');
    expect(kitTrace(container)).toEqual(NOTHING);
  });
  it('NOT VACUOUS: the same parts on the maker\'s own page do draw their marks', () => {
    const { container } = render(
      <EditKitContext.Provider value={{ ...FULL, owner: true, editing: true }}>
        <HistoryTab settlement={editKitTown()} narrativeNote={null} />
      </EditKitContext.Provider>);
    const t = kitTrace(container);
    expect(t.parts).toBeGreaterThan(0);
    expect(t.marks).toBeGreaterThan(0);
  });
});

describe('G-P4 and G-P9: the maker alone; nothing kept outside the row\'s own write', () => {
  it('for anyone but the maker the state is off and an eye writes nothing', async () => {
    const write = vi.fn(async () => ({})); // the eye's writer (G-P11: the server's one-eye function), re-aimed by EDIT KIT 2
    const { result } = renderHook(() => useEditKitState({ owner: false, saveId: 's1', overrides: null, edits: [], setEye: write }));
    act(() => result.current.toggleEditing());
    expect(result.current.editing).toBe(false);
    await act(async () => { await result.current.toggleHide('card:event:event.the-long-flood'); });
    expect(write).not.toHaveBeenCalled();
  });
  it('the maker\'s Edit mode and eye touch no browser storage; the eye writes one eye of the row alone', async () => {
    const write = vi.fn(async () => ({})); // the eye's writer (G-P11: the server's one-eye function), re-aimed by EDIT KIT 2
    const spies = [vi.spyOn(Storage.prototype, 'setItem'), vi.spyOn(Storage.prototype, 'removeItem')];
    const { result } = renderHook(() => useEditKitState({ owner: true, saveId: 's1', overrides: null, edits: [], setEye: write }));
    act(() => result.current.toggleEditing());
    expect(result.current.editing).toBe(true);
    await act(async () => { await result.current.toggleHide('card:event:event.the-long-flood'); });
    expect(write).toHaveBeenCalledTimes(1);
    expect(write.mock.calls[0]).toEqual(['s1', 'card:event:event.the-long-flood', true]);
    for (const s of spies) { expect(s).not.toHaveBeenCalled(); s.mockRestore(); }
  });
});

describe('G-P8: no quill on a part that cannot be edited', () => {
  it('the parts with fields are the town\'s own words; no foundation of the Compendium has a kind (Y-11)', () => {
    for (const k of ['institution', 'service', 'faith', 'magic', 'culture', 'calamity', 'powerKind']) expect(PART_KINDS[k]).toBeUndefined();
  });
  it('a part handed no quill draws none, in Edit mode or out', () => {
    for (const editing of [true, false]) {
      const { container, unmount } = render(
        <EditKitContext.Provider value={{ ...FULL, owner: true, editing }}>
          <p>House<PartMarks address="card:institution:i" label="House" eye /></p>
        </EditKitContext.Provider>);
      expect(container.querySelectorAll('[data-mark="quill"]').length).toBe(0);
      unmount();
    }
  });
});

describe('G-P3, its part held now: the maker\'s words through the cleaner, never raw', () => {
  it('markup the Description does not allow never reaches the page', () => {
    const html = '<img src=x onerror="alert(1)"><script>alert(2)</script><a href="javascript:alert(3)">x</a><b style="color:red">kept</b>';
    const kit = { ...FULL, owner: true, editing: false, editOf: () => ({ part: 'part:p', field: ['p'], html, font: 'comic', size: 'huge', ink: 'gold' }) };
    const { container } = render(<EditKitContext.Provider value={kit}><p><FieldWords part="part:p" field={['p']}>Gen</FieldWords></p></EditKitContext.Provider>);
    expect(container.querySelector('img, script, [onerror], [style]')).toBeNull();
    expect(container.querySelector('a[href^="javascript"]')).toBeNull();
    expect(container.textContent).toContain('kept');
    // the classes are the fixed sets alone, whatever the stored words say
    expect(container.querySelector('.ek-words').className).toBe('ek-words ek-font-lora ek-size-body ek-ink-ink');
  });
});
