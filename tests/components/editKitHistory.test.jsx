/** @vitest-environment jsdom */
/**
 * editKitHistory.test.jsx: EDIT KIT 1's PATTERN, THE HISTORY TAB (units K1 to K4; the design's points (2) to (4), Y-9 point 3
 * (e), Y-10 point 3 (e), Z-5). Edit mode on: an eye on each event and tension, a quill on the founding, each event and each
 * tension, none on the timeline; a press on a mark never folds its section; the eye writes the card's veil address. Edit mode
 * off: only a hidden part's closed lid and an edited part's gold quill. The maker's words stand in place of the generated
 * words; words all deleted leave the line out, lead and all.
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { overridesAfterEye, kitHiddenAddresses } from '../../src/components/editKit/editKitState.js';
import { partFields } from '../../src/domain/editKit/partFields.js';
import { readShareVeil } from '../../src/domain/display/galleryVeil.js';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { editKitTown } from '../fixtures/editKitTown.js';

afterEach(() => cleanup());

const FLOOD = 'card:event:event.the-long-flood';
const kitOf = (over = {}) => ({ ...INERT_KIT, owner: true, toggleHide: vi.fn(), openPart: vi.fn(), ...over });
const draw = (kit) => render(<EditKitContext.Provider value={kit}><HistoryTab settlement={editKitTown()} narrativeNote={null} /></EditKitContext.Provider>);

describe('Edit mode on', () => {
  it('an eye on each event and tension; a quill on the founding, each event and each tension; none on the timeline', () => {
    const { container } = draw(kitOf({ editing: true }));
    expect(container.querySelectorAll('[data-mark="open-eye"]').length).toBe(4);
    expect(container.querySelectorAll('[data-mark="quill"]').length).toBe(5);
    expect(container.querySelector('[data-testid="history-timeline"] [data-mark]')).toBeNull();
    expect(container.querySelector('[aria-label="Hide The Long Flood"]')).not.toBeNull();
    expect(container.querySelector('[aria-label="Edit Founding"]')).not.toBeNull();
  });
  it('a press on the founding\'s quill opens its part by address and never folds the section; the eye hands its card address', () => {
    const kit = kitOf({ editing: true });
    const { container } = draw(kit);
    const fold = container.querySelector('#history-founding').closest('details');
    expect(fold.open).toBe(true);
    fireEvent.click(container.querySelector('[aria-label="Edit Founding"]'));
    expect(fold.open).toBe(true);
    expect(kit.openPart).toHaveBeenCalledWith('part:history.founding');
    fireEvent.click(container.querySelector('[aria-label="Hide The Long Flood"]'));
    expect(kit.toggleHide).toHaveBeenCalledWith(FLOOD);
  });
  it('a hidden part shows the closed lid, its name "Show ..."', () => {
    const { container } = draw(kitOf({ editing: true, isHidden: (a) => a === FLOOD }));
    expect(container.querySelectorAll('[data-mark="closed-lid"]').length).toBe(1);
    expect(container.querySelector('[aria-label="Show The Long Flood"]').getAttribute('aria-pressed')).toBe('true');
  });
});

describe('Edit mode off', () => {
  it('nothing on an untouched page', () => {
    const { container } = draw(kitOf());
    expect(container.querySelectorAll('[data-mark]').length).toBe(0);
  });
  it('only the hidden part keeps its closed lid and only the edited part its gold quill, with their ruled names', () => {
    const edits = [{ path: ['history', 'historicalEvents', 1, 'description'], html: 'A winter of shouting.' }];
    const kit = kitOf({ isHidden: (a) => a === FLOOD, isEdited: (p) => edits.some((e) => p.every((x, i) => String(x) === String(e.path[i]))),
      editOf: (p) => edits.find((e) => e.path.length === p.length && p.every((x, i) => String(x) === String(e.path[i]))) || null });
    const { container } = draw(kit);
    expect([...container.querySelectorAll('[aria-label="Hidden from readers"]')].length).toBe(1);
    expect([...container.querySelectorAll('[aria-label="Edited: readers see your words"]')].length).toBe(1);
    expect(container.textContent).toContain('A winter of shouting.');
    expect(container.textContent).not.toContain('The ford toll was fought over for a winter.');
  });
  it('words all deleted after a lead leave the line out, lead and all (Y-10 (e))', () => {
    const edit = { path: ['history', 'founding', 'reason'], html: '<p> </p>' };
    const { container } = draw(kitOf({ editOf: (p) => (p.join('.') === edit.path.join('.') ? edit : null) }));
    expect(container.textContent).not.toContain('Origin');
    expect(container.textContent).toContain('Founded by');
  });
});

describe('where hides are kept, and one part\'s fields from the record alone', () => {
  it('an eye closed writes its card address hidden in the row\'s overrides; opened, the writing is taken away', () => {
    const closed = overridesAfterEye(null, FLOOD);
    expect(readShareVeil(closed).deltas).toEqual([{ address: FLOOD, hidden: true }]);
    expect([...kitHiddenAddresses(closed)]).toEqual([FLOOD]);
    const opened = overridesAfterEye(closed, FLOOD);
    expect(readShareVeil(opened).deltas).toEqual([]);
    expect(kitHiddenAddresses(opened).size).toBe(0);
  });
  it('a person\'s eye goes through the person\'s own entry, as the veil writes it', () => {
    const closed = overridesAfterEye(null, 'card:npc:mira');
    expect(closed.mira).toEqual({ revealDm: false });
    expect(overridesAfterEye(closed, 'card:npc:mira').mira).toBeUndefined();
  });
  it('each field of a part with its fixed lead and its words', () => {
    expect(partFields(editKitTown(), 'founding').map((f) => [f.lead, f.words])).toEqual([
      ['Origin', 'A ford on the salt road.'], ['Founded by', 'Three drover families.'], ['Early trial', 'Spring floods.'], ['How survived', 'Raised banks of turf.']]);
    expect(partFields(editKitTown(), 'event', 0).map((f) => f.path.join('.'))).toEqual([
      'history.historicalEvents.0.name', 'history.historicalEvents.0.description', 'history.historicalEvents.0.lastingEffects.0']);
    expect(partFields(editKitTown(), 'event', 9)).toEqual([]);
    expect(partFields(editKitTown(), 'tension', 1)).toEqual([
      { path: ['history', 'currentTensions', 1, 'description'], lead: null, words: 'The drover families keep an old grudge.' }]);
    // a tension kept as a bare sentence is one field with no lead
    expect(partFields({ history: { currentTensions: ['A quiet feud.'] } }, 'tension', 0)).toEqual([
      { path: ['history', 'currentTensions', 0], lead: null, words: 'A quiet feud.' }]);
  });
});
