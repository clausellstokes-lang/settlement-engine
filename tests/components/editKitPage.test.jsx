/** @vitest-environment jsdom */
/**
 * editKitPage.test.jsx: EDIT KIT 2's unit K5, THE EDITING PAGE (`drawings/EDITING-PAGE.md`, Z-5, the chair's rulings of 18:46 UTC
 * on 2026-12-18). Through the kit's own state: a quill opens the page on its part alone; the fields under their leads; Save writes
 * that part's entries through the one door and returns; the circle arrow puts words back; Cancel and the leave question; a
 * refusal keeps every word; the ink belongs to the field; the writing mark on opening and on return; no eye.
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, act, screen, waitFor } from '@testing-library/react';
import { EditKitContext } from '../../src/components/editKit/EditKitContext.jsx';
import { useEditKitState } from '../../src/components/editKit/editKitState.js';
import EditingPage, { PAGE_WORDS } from '../../src/components/editKit/EditingPage.jsx';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { navigate } from '../../src/hooks/useRoute.js';
import { editKitTown } from '../fixtures/editKitTown.js';
import { InRail, pressOf } from '../security/editTabsInRail.jsx';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
// RE-AIMED (EDIT TABS 6, unit (a); the chair's word of 11:44 UTC on 2026-12-19): the page's presses are the bookmark's lines
// now; the page is mounted inside the bookmark (InRail) and each press found by its words there first (pressOf); every
// assertion letter for letter but where a line below says otherwise.

afterEach(() => { cleanup(); window.history.replaceState(null, '', '/'); });

const FLOOD = 'card:event:event.the-long-flood';

const field = (name) => screen.getByRole('textbox', { name });
const type = (el, html) => { el.innerHTML = html; fireEvent.input(el); };
async function openFlood(props = {}) {
  const saveEdits = props.saveEdits || vi.fn(async (_id, part, entries) => entries.map((e) => ({ part, ...e })));
  const updateSavedSettlement = props.updateSavedSettlement || vi.fn();
  const utils = render(<Harness {...props} saveEdits={saveEdits} updateSavedSettlement={updateSavedSettlement} />);
  // a part that already holds the maker's words says so in its quill's name (sheet 10 row 1216)
  const quill = props.edits?.some((e) => e.part === FLOOD) ? 'Edit The Long Flood. Edited by you.' : 'Edit The Long Flood';
  await act(async () => { fireEvent.click(screen.getByLabelText(quill)); });
  return { ...utils, saveEdits, updateSavedSettlement };
}
/** Edit mode on through the kit's own toggle, so openAddress is the kit's. */
function Harness(props) {
  const record = editKitTown();
  const kit = useEditKitState({ owner: true, saveId: 's1', overrides: null, edits: props.edits || [], record,
    saveEdits: props.saveEdits, updateSavedSettlement: props.updateSavedSettlement });
  React.useEffect(() => { if (!kit.editing) kit.toggleEditing(); }, [kit]);
  return (
    <EditKitContext.Provider value={kit}>
      <InRail name="History" settlement={record}>{kit.openAddress ? <EditingPage address={kit.openAddress} /> : <HistoryTab settlement={record} narrativeNote={null} />}</InRail>
    </EditKitContext.Provider>
  );
}

describe('a quill opens the editing page on its part alone', () => {
  it('the heading of its section, each field under its name, the writing mark in the first field, nothing else of the dossier', async () => {
    const { container } = await openFlood();
    const region = screen.getByRole('region', { name: 'Editing The Long Flood' });
    expect(region.querySelector('.ek-page__heading').textContent).toBe('Past events');
    expect(region.querySelector('.ek-page__state').textContent).toBe(PAGE_WORDS.editing);
    expect(screen.getAllByRole('textbox').map((t) => t.getAttribute('aria-label'))).toEqual(['Name', 'Description', 'Lasting effect 1']);
    expect(field('Description').textContent).toBe('The river stood in the streets for a month.');
    expect(container.querySelector('[data-testid="history-timeline"]')).toBeNull();
    // QUILLS 1: the settlement's names stand under the words, to press in; the words themselves are this part's alone
    expectAbsentWithAnchor(container.textContent, 'The Toll Quarrel', 'Past events');
    expect(document.activeElement).toBe(field('Name'));
    // no eye stands on the editing page
    expect(container.querySelector('[data-mark="open-eye"], [data-mark="closed-lid"]')).toBeNull();
  });
});

describe('Save', () => {
  it('writes that part\'s changed fields alone through the one door, lays the row\'s list into the store, returns to the quill', async () => {
    const { saveEdits, updateSavedSettlement, container } = await openFlood();
    type(field('Description'), 'A <b>month</b> of water.');
    await act(async () => { fireEvent.click(pressOf('Save')); });
    expect(saveEdits).toHaveBeenCalledTimes(1);
    // THE MAKER'S SIGNATURE (2026-12-26): the words are the maker's own typing, and the entry says so
    expect(saveEdits).toHaveBeenCalledWith('s1', FLOOD, [{ field: ['description'], html: 'A <b>month</b> of water.', font: 'lora', size: 'body', ink: 'ink', typed: true }]);
    expect(updateSavedSettlement).toHaveBeenCalledWith('s1', { dossier_edits: [{ part: FLOOD, field: ['description'], html: 'A <b>month</b> of water.', font: 'lora', size: 'body', ink: 'ink', typed: true }] });
    expect(container.querySelector('[data-edit-kit-page]')).toBeNull();
    await waitFor(() => expect(document.activeElement?.getAttribute('aria-label')).toBe('Edit The Long Flood'));
  });
  it('while the write runs "Save" reads "Saving…" and both presses are inert', async () => {
    let finish;
    const saveEdits = vi.fn(() => new Promise((r) => { finish = r; }));
    await openFlood({ saveEdits });
    type(field('Name'), 'The Longer Flood');
    act(() => { fireEvent.click(pressOf('Save')); });
    const saving = pressOf(PAGE_WORDS.saving);
    expect(saving.disabled).toBe(true);
    expect(pressOf('Cancel').disabled).toBe(true);
    await act(async () => { finish([]); });
  });
  it('a refusal keeps the page and every word, with one line under the top row', async () => {
    const saveEdits = vi.fn(async () => { throw new Error('refused'); });
    await openFlood({ saveEdits });
    type(field('Description'), 'Kept words.');
    await act(async () => { fireEvent.click(pressOf('Save')); });
    expect(screen.getByRole('status').textContent).toBe('This was not saved. Try again.');
    expect(field('Description').textContent).toBe('Kept words.');
    expect(screen.getByRole('region', { name: 'Editing The Long Flood' })).toBeTruthy();
  });
  it('the words are cleaned before they leave: markup the Description does not allow never reaches the write', async () => {
    const { saveEdits } = await openFlood();
    type(field('Description'), '<img src=x onerror="alert(1)">Clean <a href="javascript:alert(2)">me</a>');
    await act(async () => { fireEvent.click(pressOf('Save')); });
    const html = saveEdits.mock.calls[0][2][0].html;
    expect(html).not.toMatch(/<img|onerror|javascript:/i); // anchored: the same html is found to hold "Clean" on the line below
    expect(html).toContain('Clean');
  });
});

describe('the circle arrow and the look of a field', () => {
  it('a field holding the maker\'s words shows the arrow; pressed, the generated words return and the field leaves the list', async () => {
    const edits = [{ part: FLOOD, field: ['description'], html: 'Maker words.', font: 'lora', size: 'body', ink: 'red' }];
    const { saveEdits } = await openFlood({ edits });
    expect(field('Description').textContent).toBe('Maker words.');
    // RE-AIMED to the ruled line (row 80 of the apple pass, ruled by the chair at 12:18 UTC on 2026-12-19)
    const backs = screen.getAllByRole('button', { name: 'Put back the original' });
    expect(backs).toHaveLength(1);
    await act(async () => { fireEvent.click(backs[0]); });
    expect(field('Description').textContent).toBe('The river stood in the streets for a month.');
    expect(screen.queryByRole('button', { name: 'Put back the original' })).toBeNull();
    await act(async () => { fireEvent.click(pressOf('Save')); });
    expect(saveEdits).toHaveBeenCalledWith('s1', FLOOD, []);
  });
  // RE-AIMED (the owner's yes of about 16:01 UTC on 2026-12-22 to one row of tools): no choice of a face or a size stands any more; the ink does
  it('the ink belongs to the field that holds the writing mark; no other look is offered, and the words are saved in the page\'s own', async () => {
    const { saveEdits } = await openFlood();
    fireEvent.focus(field('Description'));
    fireEvent.click(screen.getByRole('radio', { name: 'Sepia' }));
    expect(field('Description').className).toContain('ek-ink-sepia');
    expect(screen.getAllByRole('radio').map((r) => r.getAttribute('aria-label') || r.textContent)).toHaveLength(4);
    expect(field('Name').className).toContain('ek-ink-ink');
    expect(screen.getByRole('radio', { name: 'Sepia' }).getAttribute('aria-checked')).toBe('true');
    await act(async () => { fireEvent.click(pressOf('Save')); });
    expect(saveEdits.mock.calls[0][2]).toEqual([{ field: ['description'], html: 'The river stood in the streets for a month.', font: 'lora', size: 'body', ink: 'sepia' }]);
  });
});

describe('Cancel, Back and the leave question', () => {
  it('nothing changed: Cancel returns and stores nothing', async () => {
    const { saveEdits, container } = await openFlood();
    await act(async () => { fireEvent.click(pressOf('Cancel')); });
    expect(container.querySelector('[data-edit-kit-page]')).toBeNull();
    expect(saveEdits).not.toHaveBeenCalled();
  });
  it('a field changed: Cancel asks once in the drawing\'s words; "Keep editing" stays, "Discard changes" returns (RE-AIMED, WORDS 2, group C)', async () => {
    const { saveEdits, container } = await openFlood();
    type(field('Name'), 'Changed');
    await act(async () => { fireEvent.click(pressOf('Cancel')); });
    expect(screen.getByText('Leave this page?')).toBeTruthy();
    expect(screen.getByText('Your changes are not saved and will be lost.')).toBeTruthy();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Keep editing' })); });
    expect(field('Name').textContent).toBe('Changed');
    await act(async () => { fireEvent.click(pressOf('Cancel')); });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Discard changes' })); });
    expect(container.querySelector('[data-edit-kit-page]')).toBeNull();
    expect(saveEdits).not.toHaveBeenCalled();
  });
  it('the site\'s own navigation asks while a field is changed, then goes; no guard outlives the page', async () => {
    const { container } = await openFlood();
    type(field('Name'), 'Changed');
    const before = window.location.pathname;
    await act(async () => { navigate('account'); });
    expect(window.location.pathname).toBe(before);
    expect(screen.getByText('Leave this page?')).toBeTruthy();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Keep editing' })); });
    await act(async () => { fireEvent.click(pressOf('Cancel')); });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Discard changes' })); });
    expect(container.querySelector('[data-edit-kit-page]')).toBeNull();
    await act(async () => { navigate('account'); });
    expect(window.location.pathname).not.toBe(before);
  });
});

describe('the tools draw marks, not words (the chair\'s ruling of 20:48 UTC, point 2)', () => {
  it('every tool draws a mark, the three letters in their own styles, and no visible word; each keeps its spoken name as its tooltip', async () => {
    await openFlood();
    fireEvent.mouseDown(screen.getByRole('button', { name: 'Add link' }));
    const tools = [...document.querySelectorAll('.ek-tools__set button, .ek-tools__link button')]; // by their two groups: a tool with a state takes no class (sheet 10 row 1215)
    expect(tools.map((t) => t.getAttribute('aria-label'))).toEqual(['Bold', 'Italic', 'Underline', 'Bulleted list',
      'Numbered list', 'Add link', 'Clear formatting', 'Apply link', 'Cancel link']);
    for (const t of tools) {
      expect(t.getAttribute('title')).toBe(t.getAttribute('aria-label'));
      const words = t.textContent.trim();
      if (t.querySelector('svg')) expect(words).toBe('');
      else expect(['B', 'I', 'U']).toContain(words);
    }
    expect(tools.filter((t) => t.querySelector('svg')).length).toBe(6);
    expect(tools[0].querySelector('b')).not.toBeNull();
    expect(tools[1].querySelector('i')).not.toBeNull();
    expect(tools[2].querySelector('u')).not.toBeNull();
  });
  it('an address typed without its beginning is given it (NEW WORDS 4, row 204)', async () => {
    await openFlood();
    const had = document.execCommand;
    document.execCommand = vi.fn();
    fireEvent.mouseDown(screen.getByRole('button', { name: 'Add link' }));
    const line = document.querySelector('.ek-tools__link input');
    fireEvent.change(line, { target: { value: 'example.com' } });
    fireEvent.keyDown(line, { key: 'Enter' });
    expect(document.execCommand).toHaveBeenLastCalledWith('createLink', false, 'https://example.com');
    document.execCommand = had;
  });
  it('the marks\' module imports nothing', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync(`${process.cwd()}/src/components/editKit/toolMarks.jsx`, 'utf-8');
    expect(src).toMatch(/^export /m);
    expect(src).not.toMatch(/^\s*import\s/m); // anchored: the same source is found to hold an export on the line above
    expect(src).not.toMatch(/require\(|import\(/); // anchored: the same source is found to hold an export two lines above
  });
});
