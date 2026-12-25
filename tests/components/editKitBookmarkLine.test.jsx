/** @vitest-environment jsdom */
/**
 * editKitBookmarkLine.test.jsx: EDIT MODE'S LINE IN THE BOOKMARK (EDIT KIT 1, unit K1; the design's point (1), Y-2 point 2 (d)).
 * On the maker's own saved page "Edit" stands before the paid editor's line, turns Edit mode on and off, and is pressed while
 * on; the paid editor's line reads "Full editor". On any other page there is no "Edit" line.
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
// THE BOOKMARK'S TWO SWITCHES (EDIT PAGE 6, (A); config/bookmarkLines.js, closed for release): OPENED here, so that every case
// below holds the lines as before; both branches of each switch are held in tests/ui/bookmarkLinesSwitch.test.jsx.
const BL = vi.hoisted(() => ({ canonize: true, fullEditor: true }));
vi.mock('../../src/config/bookmarkLines.js', async (original) => ({ ...(await original()),
  get CANONIZE_LINE_SHOWN() { return BL.canonize; }, get FULL_EDITOR_LINE_SHOWN() { return BL.fullEditor; },
}));
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { computeItems } from '../../src/components/settlement/NextActionRail.jsx';

afterEach(() => cleanup());

const rail = (kit) => render(
  <EditKitContext.Provider value={kit}>
    <DossierRail name="History" settlement={{ name: 'Quillmere' }} save={{ id: 's1' }} handlers={{ onEdit: () => {} }} canEdit>
      <p>page</p>
    </DossierRail>
  </EditKitContext.Provider>);

describe('the bookmark\'s "Edit" line', () => {
  // RE-AIMED (EDIT TABS 6, unit (b); the chair's word of 11:44 UTC on 2026-12-19, (vii)): "Edit" left the bookmark everywhere; on the maker's own saved page Edit mode is always
  // on (editKit/editKitState.js). It read: "Edit" before "Full editor"; a press turns Edit mode on; pressed while on.
  it('on the maker\'s page: no "Edit" line, Edit mode on or off in the kit; "Full editor" stands', () => {
    rail({ ...INERT_KIT, owner: true, toggleEditing: vi.fn() });
    expect(screen.queryAllByRole('button', { name: /^Edit$/ }).length).toBe(0);
    const words = [...document.querySelectorAll('.lk-dr__act')].map((li) => li.textContent);
    expect(words.findIndex((w) => w.startsWith('Full editor'))).toBeGreaterThanOrEqual(0);
    cleanup();
    rail({ ...INERT_KIT, owner: true, editing: true, toggleEditing: vi.fn() });
    expect(screen.queryAllByRole('button', { name: /^Edit$/ }).length).toBe(0);
  });
  it('on any other page, no "Edit" line', () => {
    rail(INERT_KIT);
    expect(screen.queryAllByRole('button', { name: /^Edit$/ }).length).toBe(0);
  });
  it('the paid editor\'s line reads "Full editor"', () => {
    const items = computeItems({ phase: 'draft', eventCount: 0, narrated: false, simulated: false, settlement: {}, save: { id: 's1' }, handlers: { onEdit: () => {} }, canEdit: true });
    expect(items.find((i) => i.id === 'edit').label).toBe('Full editor');
  });
});
