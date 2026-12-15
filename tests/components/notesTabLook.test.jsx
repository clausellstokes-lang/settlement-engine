/** @vitest-environment jsdom */
/**
 * tests/components/notesTabLook.test.jsx: THE NOTES' OWN TAB IN THE KIT'S DEVICES (LOOK NOTES C 1, the twentieth chair,
 * 2026-12-15; the owner's order of 2026-12-14, "new look please"; T-37 point 1, T-40 point 7). The DM's notes and the AI's
 * notes (`src/components/new/tabs/NotesTab.jsx`, its two sections, one routed tab each) are drawn as the look's Notes
 * sample draws them (`samples/look/LookNotes.jsx`), with the five differences T-37 point 1 (d) rules: the head's own words
 * with no label added; the kit's ruled writing field; the save, or the unsaved line, at the page's foot; one tab of the
 * Notes group at a time; the save that the sample's unsaved town lacks.
 *
 * MOUNT (red first on the old tab): each section on the kit's page, its head a section head the frame's list can read
 * (`h2.lk-sechead__text` with an address), its field the kit's feint field named by that head, and none of the old tab's
 * own boxes (no inline border, ground or padding; no drawn icon).
 * SAVING (every save, every edit and every word a person typed stays theirs): the save sends both fields to the store's
 * one writer under the save's id; it reads "Saving..." while the write is out and "Saved" after; a keystroke typed during
 * the write is kept; a failed write prints the error's own line and keeps the words; an unsaved town prints its one line
 * and offers no save.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { t } from '../../src/copy/index.js';
import { headsIn } from '../../src/components/organic/SectionList.jsx';

const mocks = vi.hoisted(() => ({ storeState: { updateDossierNotes: null } }));

vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.storeState);
  useStore.getState = () => mocks.storeState;
  return { useStore };
});

const { default: NotesTab } = await import('../../src/components/new/tabs/NotesTab.jsx');

afterEach(() => { cleanup(); vi.useRealTimers(); });

const HEADS = { dm: 'DM Notes', ai: 'Campaign Context' };
const PLACEHOLDER = {
  dm: 'Private prep, table rulings, secrets, reminders.',
  ai: 'How does this settlement fit your campaign? e.g. an orc warband hold with a militarized culture; the baron here owes the party a debt...',
};

/** Every element under `root` that draws a box of its own by an inline style (a border, a ground, a padding). */
function inlineBoxes(root) {
  return [root, ...root.querySelectorAll('*')].filter((el) => {
    const s = el.style;
    return Boolean(s && (s.border || s.borderTop || s.borderLeft || s.background || s.backgroundColor || s.padding));
  }).map((el) => el.tagName.toLowerCase());
}

describe('THE NOTES TAB IS DRAWN IN THE KIT', () => {
  for (const section of ['dm', 'ai']) {
    test(`the ${section} section: the kit's page, a head the list reads, the kit's field named by it, no old box`, () => {
      mocks.storeState.updateDossierNotes = vi.fn();
      const { container } = render(<NotesTab saveId={null} notes={null} section={section} />);
      const page = container.firstElementChild;
      expect(page.classList.contains('lk-page')).toBe(true);
      // The head: a section head the frame's door reads, in the head's own words, one per routed tab.
      expect(headsIn(container).map((h) => h.words)).toEqual([HEADS[section]]);
      // The field: the kit's feint field, named by its head, its placeholder the old one.
      const field = screen.getByRole('textbox', { name: HEADS[section] });
      expect(field.classList.contains('lk-feint')).toBe(true);
      expect(field.getAttribute('placeholder')).toBe(PLACEHOLDER[section]);
      // One tab of the group at a time: the other section's head is not printed.
      expect(screen.queryByText(HEADS[section === 'dm' ? 'ai' : 'dm'])).toBeNull();
      // None of the old tab's own boxes, and no drawn icon.
      expect(inlineBoxes(page)).toEqual([]);
      expect(container.querySelectorAll('svg')).toHaveLength(0);
    });
  }

  test('every section head the tab prints carries its address by the frame\'s own door (T-34 point 3 (e), T-36 point 7 (d))', () => {
    mocks.storeState.updateDossierNotes = vi.fn();
    // The legacy face prints both sections: both heads, each with its own address, in page order, read by the door.
    const { container } = render(<NotesTab saveId={null} notes={null} />);
    const heads = headsIn(container);
    expect(heads).toEqual([{ id: 'notes-dm', words: HEADS.dm }, { id: 'notes-ai', words: HEADS.ai }]);
    // Every printed head is one the door reads: no head of the page goes without an address.
    expect(container.querySelectorAll('h2.lk-sechead__text')).toHaveLength(heads.length);
    // Each address is the one element of its id, and its section is labelled by it.
    for (const { id } of heads) {
      expect(container.querySelectorAll(`[id="${id}"]`)).toHaveLength(1);
      expect(container.querySelector(`section[aria-labelledby="${id}"]`)).not.toBeNull();
    }
  });

  test('the AI notes in slate: the block takes the kit\'s slate, its disclosure in the slate prose beneath the field', () => {
    mocks.storeState.updateDossierNotes = vi.fn();
    const { container } = render(<NotesTab saveId={null} notes={null} section="ai" />);
    const block = container.querySelector('section.lk-block');
    expect(block.classList.contains('lk-slate')).toBe(true);
    const words = block.querySelector('.lk-notes-text');
    expect(words.textContent).toMatch(/^Woven into AI narration as campaign flavor; settlement facts win where they conflict\./);
    expect(words.textContent).toMatch(/You confirm it before each AI run, and DM Notes are never included\.$/);
  });
});

describe('THE NOTES ARE SAVED AS THEY WERE: every word typed stays the person\'s', () => {
  test('an unsaved town prints its one line at the foot and offers no save', () => {
    mocks.storeState.updateDossierNotes = vi.fn();
    render(<NotesTab saveId={null} notes={null} section="dm" />);
    expect(screen.getByText('Notes are kept when the settlement is saved.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Save notes|Saving|Saved/ })).toBeNull();
  });

  test('the save sends both fields under the save\'s id; Saving... while out, Saved after; a word typed meanwhile is kept', async () => {
    let release;
    mocks.storeState.updateDossierNotes = vi.fn(() => new Promise((resolve) => { release = resolve; }));
    const { rerender } = render(<NotesTab saveId="save-1" notes={{ dmNotes: 'The gate holds.', aiGuidance: 'An orc hold.' }} section="dm" />);
    const field = screen.getByRole('textbox', { name: HEADS.dm });
    expect(field.value).toBe('The gate holds.');
    fireEvent.change(field, { target: { value: 'The gate holds. The baron lies.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save notes' }));
    const sent = { dmNotes: 'The gate holds. The baron lies.', aiGuidance: 'An orc hold.' };
    expect(mocks.storeState.updateDossierNotes).toHaveBeenCalledWith('save-1', sent);
    // The store's one writer sets the notes locally at once (aiDossierPinActions.js), so the page hands the tab the sent words.
    rerender(<NotesTab saveId="save-1" notes={sent} section="dm" />);
    const busy = screen.getByRole('button', { name: 'Saving...' });
    expect(busy.disabled).toBe(true);
    fireEvent.change(field, { target: { value: 'The gate holds. The baron lies. Typed while saving.' } });
    await act(async () => { release(); });
    expect(screen.getByRole('button', { name: 'Saved' })).toBeTruthy();
    expect(screen.getByRole('textbox', { name: HEADS.dm }).value).toBe('The gate holds. The baron lies. Typed while saving.');
  });

  test('a failed save prints the error\'s own line and keeps the words in the field', async () => {
    mocks.storeState.updateDossierNotes = vi.fn(() => Promise.reject(new Error('cloud write failed')));
    render(<NotesTab saveId="save-1" notes={{ dmNotes: '', aiGuidance: '' }} section="ai" />);
    const field = screen.getByRole('textbox', { name: HEADS.ai });
    fireEvent.change(field, { target: { value: 'The baron owes the party a debt.' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Save notes' })); });
    expect(screen.getByRole('alert').textContent).toBe(t('errors.notesSaveFail'));
    expect(screen.getByRole('textbox', { name: HEADS.ai }).value).toBe('The baron owes the party a debt.');
    expect(screen.getByRole('button', { name: 'Save notes' }).disabled).toBe(false);
  });
});
