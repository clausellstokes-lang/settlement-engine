/** @vitest-environment jsdom */
/**
 * tests/components/notesKept.test.jsx: THE NOTES TYPED ARE KEPT (NEW WORDS 16, sheet 10 rows 1154 and 1155), on the
 * real store. Written, saved, there; written, signed in, saved, there; another page and back; leaving asks; two
 * settlements never mix. Only the saves service is stood in for.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

const rows = vi.hoisted(() => ({ list: [], update: null, save: null }));
vi.mock('../../src/lib/saves.js', () => ({
  saves: {
    list: async () => rows.list,
    save: async (p) => rows.save(p),
    update: async (...a) => { rows.update?.(...a); return true; },
    delete: async () => true,
  },
}));

const { useStore, registerAuthIntentHandlers } = await import('../../src/store/index.js');
const { navigate } = await import('../../src/hooks/useRoute.js');
const { default: NotesTab } = await import('../../src/components/new/tabs/NotesTab.jsx');
const { useNotesDraft } = await import('../../src/store/notesDraft.js');
const { default: NotesLeaveGuard } = await import('../../src/components/dossier/NotesLeaveGuard.jsx');
const { SaveToLibraryButton } = await import('../../src/components/generate/SaveToLibraryButton.jsx');
const { readPending, consume, registerHandler, INTENTS, clearPending } = await import('../../src/lib/authIntents.js');

const town = (name, seed) => ({ name, _seed: seed, tier: 'town', mapEdits: {} });
const ALDER = town('Alderford', 'a1');
const BRINE = town('Brinemouth', 'b2');
const row = (id, settlement) => ({ id, name: settlement.name, settlement, aiData: null });
const stored = (id) => useStore.getState().savedSettlements.find((r) => r.id === id)?.aiData?.dossierNotes;
const field = () => screen.getByRole('textbox');
const type = (words) => fireEvent.change(field(), { target: { value: words } });
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 20)); });

beforeEach(() => {
  rows.list = [];
  useStore.setState({ settlement: ALDER, activeSaveId: null, savedSettlements: [] });
  window.history.replaceState(null, '', '/create');
});
afterEach(() => { cleanup(); clearPending(); });

describe('the notes of a settlement', () => {
  test('another page and back: the words stand', () => {
    const first = render(<NotesTab saveId={null} section="dm" />);
    type('the miller lies');
    first.unmount();
    render(<NotesTab saveId={null} section="dm" />);
    expect(field().value).toBe('the miller lies');
    type('');
  });

  test('written, saved, there: the first save writes them, and its save stands', async () => {
    render(<NotesTab saveId={null} section="ai" />);
    type('an orc camp to the north');
    rows.list = [row('s1', ALDER)];
    await act(async () => { useStore.getState().setActiveSaveId('s1'); });
    await settle();
    expect(stored('s1')?.aiGuidance).toBe('an orc camp to the north');
    expect(field().value).toBe('an orc camp to the north');
    expect(screen.queryByRole('button', { name: 'Save' })).toBeNull(); // RE-AIMED (2026-12-26): the words of the page "Enhancement" save themselves
  });

  test('written, signed in, saved, there: the words ride the pending save', async () => {
    rows.save = () => 's2';
    const tab = render(<NotesTab saveId={null} section="dm" />);
    type('the reeve owes money');
    render(<SaveToLibraryButton settlement={ALDER} canSave={false} />);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /free account/i })); });
    await act(async () => { await vi.waitFor(() => expect(readPending()).toBeTruthy()); });
    expect(readPending().payload.notes?.words).toEqual({ dmNotes: 'the reeve owes money' });
    tab.unmount();
    rows.list = [row('s2', ALDER)];
    registerAuthIntentHandlers({ registerHandler, INTENTS });
    // the reload a sign-in may bring: nothing kept in the page, only the pending save; the reader is signed in
    act(() => { useNotesDraft.setState({ drafts: {} }); useStore.setState((s) => { s.auth.user = { id: 'u1' }; }); });
    await act(async () => { await consume({}); });
    await settle();
    expect(stored('s2')?.dmNotes).toBe('the reeve owes money');
  });

  test('two settlements never mix: neither a draft nor a saved row takes the other\'s words', async () => {
    const tab = render(<NotesTab saveId={null} section="dm" />);
    type('words of Alderford');
    tab.unmount();
    act(() => { useStore.setState({ settlement: BRINE }); });
    render(<NotesTab saveId={null} section="dm" />);
    expect(field().value).toBe('');
    // a save of something else than the settlement in the editor takes nothing of the editor's
    rows.list = [row('s3', ALDER)];
    act(() => { useStore.setState({ settlement: town('Coldwell', 'c3') }); });
    type('words of Coldwell');
    await act(async () => { useStore.getState().setActiveSaveId('s3'); });
    await act(async () => { useStore.setState({ savedSettlements: rows.list }); });
    await settle();
    expect(stored('s3')).toBeUndefined();
  });

  test('leaving asks, another page of the same settlement does not', async () => {
    useStore.setState({ savedSettlements: [row('s4', ALDER), row('s5', BRINE)] });
    window.history.replaceState(null, '', '/settlements/s4');
    const open = vi.fn();
    render(<><NotesLeaveGuard saveId="s4" open={open} /><NotesTab saveId="s4" notes={null} section="dm" /></>);
    type('not yet saved');
    act(() => { navigate('pricing'); });
    expect(window.location.pathname).toBe('/settlements/s4');
    expect(open).toHaveBeenCalledWith('dm_notes', 'leave_question');
    expect(screen.getByText('Leave these notes?')).toBeTruthy();
    expect(screen.getByText('Your changes are not saved and will be lost.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Keep editing' }));
    expect(field().value).toBe('not yet saved');
    act(() => { navigate('pricing'); });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Discard changes' })); });
    expect(window.location.pathname).toBe('/pricing');
  });

  test('the browser Back asks too', async () => {
    useStore.setState({ savedSettlements: [row('s6', ALDER)] });
    window.history.pushState(null, '', '/settlements');
    window.history.pushState(null, '', '/settlements/s6');
    render(<><NotesLeaveGuard saveId="s6" open={() => {}} /><NotesTab saveId="s6" notes={null} section="dm" /></>);
    type('not yet saved');
    await act(async () => { window.history.back(); });
    await act(async () => { await vi.waitFor(() => expect(screen.getByText('Leave these notes?')).toBeTruthy()); });
    expect(window.location.pathname).toBe('/settlements/s6');
  });
});
