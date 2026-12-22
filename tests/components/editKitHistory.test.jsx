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
import { partFields, partAt } from '../../src/domain/editKit/partFields.js';
import { readShareVeil } from '../../src/domain/display/galleryVeil.js';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { editKitTown } from '../fixtures/editKitTown.js';

afterEach(() => cleanup());

const FLOOD = 'card:event:event.the-long-flood';
const kitOf = (over = {}) => ({ ...INERT_KIT, owner: true, hasPart: (a) => partAt(editKitTown(), a) !== null, toggleHide: vi.fn(), openPart: vi.fn(), ...over });
const draw = (kit) => render(<EditKitContext.Provider value={kit}><HistoryTab settlement={editKitTown()} narrativeNote={null} /></EditKitContext.Provider>);

describe('Edit mode on', () => {
  it('an eye and a quill on the line in quotes, the founding, each event and each tension; none on the timeline', () => {
    const { container } = draw(kitOf({ editing: true }));
    expect(container.querySelectorAll('[data-mark="open-eye"]').length).toBe(6);
    expect(container.querySelectorAll('[data-mark="quill"]').length).toBe(6);
    expect(container.querySelector('[data-testid="history-timeline"] [data-mark]')).toBeNull();
    expect(container.querySelector('[aria-label="Hide The Long Flood"]')).not.toBeNull();
    expect(container.querySelector('[aria-label="Edit the founding"]')).not.toBeNull();
  });
  it('a press on the founding\'s quill opens its part by address and never folds the section; the eye hands its card address', () => {
    const kit = kitOf({ editing: true });
    const { container } = draw(kit);
    // RE-AIMED (the chair's word of 11:44 UTC): the section fold was removed; it read closest('details'). The section's own
    // wrapper is no fold, so it has no `open`: `?? true` reads that as standing open, and a fold drawn closed still reds it.
    const fold = container.querySelector('#history-founding').closest('.lk-secfold');
    expect(fold.open ?? true).toBe(true);
    fireEvent.click(container.querySelector('[aria-label="Edit the founding"]'));
    expect(fold.open ?? true).toBe(true);
    expect(kit.openPart).toHaveBeenCalledWith('part:history.founding');
    fireEvent.click(container.querySelector('[aria-label="Hide The Long Flood"]'));
    expect(kit.toggleHide).toHaveBeenCalledWith(FLOOD);
  });
  it('a hidden part shows the closed lid, its name "Show ..."; an eye names its act and carries no pressed state', () => {
    const { container } = draw(kitOf({ editing: true, isHidden: (a) => a === FLOOD }));
    expect(container.querySelectorAll('[data-mark="closed-lid"]').length).toBe(1);
    // re-aimed by EDIT KIT 2 (Z-7 point 10 (c)): the eye's name says what a press will do, so it does not also say "pressed"
    expect(container.querySelector('[aria-label="Show The Long Flood"]').hasAttribute('aria-pressed')).toBe(false);
    expect(container.querySelector('[aria-label="Hide The Toll Quarrel"]').hasAttribute('aria-pressed')).toBe(false);
  });
  it('A PART\'S MARKS NEVER LEAVE WITH ITS WORDS: an event whose description is all deleted keeps its eye and quill', () => {
    const gone = { part: FLOOD, field: ['description'], html: '<p> </p>' };
    const { container } = draw(kitOf({ editing: true, editOf: (part, field) => (part === gone.part && field.join('.') === 'description' ? gone : null),
      isEdited: (part) => part === FLOOD }));
    expect(container.textContent).not.toContain('The river stood in the streets for a month.'); // anchored: this same render is found to hold the event's eye and quill below
    expect(container.querySelector('[aria-label="Hide The Long Flood"]')).not.toBeNull();
    expect(container.querySelector('[aria-label="Edit The Long Flood. Edited by you."]')).not.toBeNull();
  });
});

describe('Edit mode off', () => {
  it('nothing on an untouched page', () => {
    const { container } = draw(kitOf());
    expect(container.querySelectorAll('[data-mark]').length).toBe(0);
  });
  it('only the hidden part keeps its closed lid and only the edited part its gold quill, with their ruled names', () => {
    const QUARREL = 'card:event:event.the-toll-quarrel';
    const edits = [{ part: QUARREL, field: ['description'], html: 'A winter of shouting.' }];
    const kit = kitOf({ isHidden: (a) => a === FLOOD, isEdited: (part) => edits.some((e) => e.part === part),
      editOf: (part, field) => edits.find((e) => e.part === part && e.field.join('.') === field.join('.')) || null });
    const { container } = draw(kit);
    expect([...container.querySelectorAll('[aria-label="Hidden from readers"]')].length).toBe(1);
    expect([...container.querySelectorAll('[aria-label="Edited by you"]')].length).toBe(1);
    expect(container.textContent).toContain('A winter of shouting.');
    expect(container.textContent).not.toContain('The ford toll was fought over for a winter.'); // anchored: the same text is found to hold the edited words on the line above
  });
  it('words all deleted after a lead leave the line out, lead and all (Y-10 (e))', () => {
    const edit = { part: 'part:history.founding', field: ['reason'], html: '<p> </p>' };
    const { container } = draw(kitOf({ editOf: (part, field) => (part === edit.part && field.join('.') === 'reason' ? edit : null) }));
    expect(container.textContent).not.toContain('Origin'); // anchored: the same text is found to hold "Founded by" on the line below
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
  it('each field of a part, found by its address, with its fixed lead and its words', () => {
    expect(partFields(editKitTown(), 'part:history.founding').map((f) => [f.lead, f.words])).toEqual([
      ['Origin', 'A ford on the salt road.'], ['Founded by', 'Three drover families.'], ['Early trial', 'Spring floods.'], ['How it survived', 'Raised banks of turf.']]);
    expect(partFields(editKitTown(), FLOOD).map((f) => f.field.join('.'))).toEqual(['name', 'description', 'lastingEffects.0']);
    expect(partFields(editKitTown(), 'card:event:event.no-such-event')).toEqual([]);
    expect(partFields(editKitTown(), 'card:tension:tension.old-grudge')).toEqual([
      { field: ['description'], lead: null, words: 'The drover families keep an old grudge.' }]);
    // a tension kept as a bare sentence has no address of its own, so it is no part
    expect(partAt({ history: { currentTensions: ['A quiet feud.'] } }, 'card:tension:tension.a-quiet-feud')).toBeNull();
    // two cards answering to one address: the part is not in the record
    const twice = editKitTown(); twice.history.historicalEvents.push({ ...twice.history.historicalEvents[0] });
    expect(partAt(twice, FLOOD)).toBeNull();
  });
});

describe('the kinds\' table: each kind names the heading its part stands under (K5, ruled 18:46 UTC)', () => {
  it('heading and fixed lines by address', async () => {
    const { PART_KINDS, partFrame } = await import('../../src/domain/editKit/partFields.js');
    for (const k of Object.values(PART_KINDS)) expect(typeof k.heading).toBe('string');
    expect(partFrame(editKitTown(), FLOOD)).toEqual({ kind: 'event', heading: 'Past events', fixed: [] });
    expect(partFrame(editKitTown(), 'part:history.founding').heading).toBe('Founding');
    expect(partFrame(editKitTown(), 'card:event:nothing')).toBeNull();
  });
});
