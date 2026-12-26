/** @vitest-environment jsdom */
/**
 * signature.test.jsx: THE SIGNATURE BESIDE WORDS THE MAKER TYPED THEMSELVES (the owner's order of 2026-12-26, "this is your work"), as the maker's own
 * page draws it, and the Save of the editing page that says which words those are.
 *
 * The guarantee: one drawing by its two paths, a sign and no button, left of the eye in a column of its own while the eyes' and the quills' columns
 * keep their places; out of Edit mode one sign for the words; put away with the other marks; on no page but the maker's. A Save calls a field typed
 * where its words are neither the forged ones nor a line suggested on that page: never for a colour, a name, or a suggestion as it is.
 */
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const asks = vi.hoisted(() => ({ answer: (/** @type {any} */ _q) => /** @type {any} */ ({ texts: [], more: false }) }));
vi.mock('../../src/domain/editKit/ready/index.js', () => ({ readyTexts: async (/** @type {any} */ q) => asks.answer(q) }));

import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { OwnWordsContext } from '../../src/components/editKit/OwnWordsContext.jsx';
import { useEditKitState } from '../../src/components/editKit/editKitState.js';
import EditingPage from '../../src/components/editKit/EditingPage.jsx';
import PartMarks, { FieldWords, TYPED_WORDS } from '../../src/components/editKit/PartMarks.jsx';
import { SIGNATURE_PATHS } from '../../src/components/editKit/editMarks.jsx';
import { TownRumorCard } from '../../src/components/new/tabs/RumorsTab.jsx';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { partEntriesOf } from '../../src/store/lastChange.js';
import { buildFoundryModuleFiles } from '../../src/foundry/moduleBuilder.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { editKitTown } from '../fixtures/editKitTown.js';
import { InRail, pressOf } from '../security/editTabsInRail.jsx';

afterEach(() => { cleanup(); asks.answer = () => ({ texts: [], more: false }); window.history.replaceState(null, '', '/'); });

const FOUNDING = 'part:history.founding';
const FLOOD = 'card:event:event.the-long-flood';
const HAND = 'card:npc:npc_1';
const LOOK = { font: 'lora', size: 'body', ink: 'ink' };
const edit = (/** @type {string} */ part, /** @type {any[]} */ field, /** @type {string} */ html, more = {}) => ({ part, field, html, ...LOOK, ...more });
const town = () => ({ ...editKitTown(), npcs: [{ id: 'npc_1', name: 'Mira Vale', role: 'the ferryman', secret: { what: 'Keeps two ledgers' } }], dmNotes: { typed: { npc_1: { 'secret.what': 'code' } } } });

/** A row of marks through the kit's own state. @param {any} props */
function Marks({ record = town(), edits = [], shown = null, lay = {}, children }) {
  const kit = useEditKitState({ owner: true, saveId: 's1', overrides: null, edits, record, shown, updateSavedSettlement: vi.fn() });
  return <EditKitContext.Provider value={{ ...kit, ...lay }}>{children}</EditKitContext.Provider>;
}
/** What a row holds, from left to right. @param {ParentNode} c */
const drawn = (c) => [...c.querySelectorAll('.ek-marks > *')].map((el) => el.querySelector('svg')?.getAttribute('data-mark') ?? 'room');
const TYPED = [edit(FLOOD, ['description'], 'Mine.', { typed: true })];
const flood = <p><PartMarks address={FLOOD} label="The Long Flood" eye quill /></p>;

describe('the mark', () => {
  it('is the two paths letter for letter, a sign with its name and its hint, and nothing to press', () => {
    render(<Marks edits={TYPED}>{flood}</Marks>);
    const mark = screen.getByRole('img', { name: 'Your own words' });
    expect(TYPED_WORDS).toBe('Your own words');
    expect(mark.getAttribute('title')).toBe('Your own words');
    expect([...mark.querySelectorAll('path')].map((p) => p.getAttribute('d'))).toEqual([
      'M3 16.4c3.2-2.6 6.9-8 6.5-11.4C9.2 2.6 7 3.4 6.6 7.8c-.4 4.4.2 8.6 2.3 8.4 2.6-.2 3.4-4.8 5.6-4.4 2 .4-.4 4.4 6.5 3.4', 'M3 21h18']);
    expect(SIGNATURE_PATHS).toHaveLength(2);
    const svg = /** @type {Element} */ (mark.querySelector('svg'));
    expect(['viewBox', 'stroke', 'stroke-width', 'stroke-linecap', 'fill'].map((a) => svg.getAttribute(a))).toEqual(['0 0 24 24', 'currentColor', '2', 'round', 'none']);
    expect([mark.tagName, mark.hasAttribute('tabindex'), mark.closest('button'), mark.classList.contains('ek-mark--gold')]).toEqual(['SPAN', false, null, true]);
  });
  it('stands left of the eye and the quill, whose two columns hold their places with it and without it', () => {
    const rows = (/** @type {any} */ marks, /** @type {any} */ edits) => { const { container } = render(<Marks edits={edits}><p>{marks}</p></Marks>); const out = drawn(container); cleanup(); return out; };
    const eyeAlone = <PartMarks address={FLOOD} label="The Long Flood" eye />;
    const quillAlone = <PartMarks address={FLOOD} label="The Long Flood" quill />;
    const both = <PartMarks address={FLOOD} label="The Long Flood" eye quill />;
    expect([both, eyeAlone, quillAlone].map((m) => rows(m, []))).toEqual([['open-eye', 'quill'], ['open-eye', 'room'], ['quill']]);
    expect([both, eyeAlone, quillAlone].map((m) => rows(m, TYPED))).toEqual([['signature', 'open-eye', 'quill'], ['signature', 'open-eye', 'room'], ['signature', 'room', 'quill']]);
  });
  it('is not there for a suggestion, a colour, or a part beside the one typed', () => {
    const { container } = render(<Marks edits={[edit(FLOOD, ['description'], 'Suggested.')]}>{flood}</Marks>);
    expect(drawn(container)).toEqual(['open-eye', 'quill']);
    cleanup();
    const other = render(<Marks edits={TYPED}><p><PartMarks address={FOUNDING} label="Founding" quill /></p></Marks>);
    expect(drawn(other.container)).toEqual(['quill']);
  });
  it('asked of one field, it answers for that field', () => {
    const hook = (/** @type {any} */ edits) => { const { container } = render(<Marks edits={edits} lay={{ hasPart: () => true }}><p><PartMarks address={FLOOD} field={['plotHooks', 0]} label="the hook" quill /></p></Marks>); const out = drawn(container); cleanup(); return out; };
    expect(hook(TYPED)).toEqual(['quill']);
    expect(drawn(render(<Marks lay={{ hasPart: () => true, typedAt: (/** @type {any} */ _p, /** @type {any} */ f) => f?.join('.') === 'plotHooks.0' }}><p><PartMarks address={FLOOD} field={['plotHooks', 0]} label="the hook" quill /></p></Marks>).container)).toEqual(['signature', 'room', 'quill']);
  });
  it('a phone: the closed lid, then one sign for the words, the signature where they were typed and else the gold quill; put away with the other marks', () => {
    const signs = (/** @type {any} */ edits, /** @type {any} */ lay) => { const { container } = render(<Marks edits={edits} lay={{ editing: false, ...lay }}>{flood}</Marks>); const out = drawn(container); cleanup(); return out; };
    const shut = { cardEye: () => ({ closed: true, inert: false, why: null }), isHidden: () => true };
    expect(signs(TYPED, {})).toEqual(['signature']);
    expect(signs(TYPED, shut)).toEqual(['closed-lid', 'signature']);
    expect(signs([edit(FLOOD, ['description'], 'Suggested.')], shut)).toEqual(['closed-lid', 'quill']);
    expect(signs(TYPED, { ...shut, marksHidden: true })).toEqual([]);
  });
  it('a person whose line was typed, though no quill stands on their card', () => {
    const card = <p><PartMarks address={HAND} label="Mira Vale" eye /></p>;
    expect(drawn(render(<Marks>{card}</Marks>).container)).toEqual(['signature', 'open-eye', 'room']);
    cleanup();
    expect(drawn(render(<Marks record={{ ...town(), dmNotes: undefined }}>{card}</Marks>).container)).toEqual(['open-eye', 'room']);
  });
  it('an enhanced page: gone where the AI\'s text stands in the place of the maker\'s line, there where theirs does', () => {
    const card = <p><PartMarks address={HAND} label="Mira Vale" eye /></p>;
    const told = { ...town(), npcs: [{ ...town().npcs[0], secret: { what: 'Two ledgers lie beneath the counter.' } }] };
    expect(drawn(render(<Marks shown={told}>{card}</Marks>).container)).toEqual(['open-eye', 'room']);
    cleanup();
    expect(drawn(render(<Marks shown={town()}>{card}</Marks>).container)).toEqual(['signature', 'open-eye', 'room']);
    cleanup();
    // the words of the editing page are printed over either text
    const { container } = render(<Marks shown={told} edits={TYPED}><p><FieldWords part={FLOOD} field={['description']}>The AI on the flood.</FieldWords><PartMarks address={FLOOD} label="The Long Flood" eye quill /></p></Marks>);
    expect(container.textContent).toContain('Mine.');
    expect(drawn(container)).toEqual(['signature', 'open-eye', 'quill']);
  });
  it('a rumour: left of its eye and its quill at a desk, at the end of its line on a phone', () => {
    const words = /** @type {any} */ ({ id: 'rumour.own.a1', telling: 'The goat is a duke.', heard: 'Heard at the ford.', kind: '', so: '', card: { tab: '', name: '' } });
    const row = (/** @type {any} */ props) => { const { container } = render(<TownRumorCard words={words} {...props} />); const out = drawn(container); cleanup(); return out; };
    const presses = { eye: { shown: true, onPress: () => {} }, onEdit: () => {} };
    expect([row({ ...presses, typed: true }), row(presses), row({ onEdit: () => {}, typed: true }), row({ typed: true }), row({})])
      .toEqual([['signature', 'open-eye', 'quill'], ['open-eye', 'quill'], ['signature', 'room', 'quill'], ['signature'], []]);
  });
});

describe('a reader and every export', () => {
  it('a reader\'s page prints the words and no signature, whatever it was handed', () => {
    const words = [edit(FLOOD, ['description'], 'Mine for the reader.', { typed: true })];
    const { container } = render(<EditKitContext.Provider value={INERT_KIT}><OwnWordsContext.Provider value={/** @type {any} */ (words)}><HistoryTab settlement={town()} narrativeNote={null} publicDossier /></OwnWordsContext.Provider></EditKitContext.Provider>);
    expect(container.textContent).toContain('Mine for the reader.');
    expect(container.querySelector('[data-mark]')).toBeNull();
    expect(screen.queryByRole('img', { name: TYPED_WORDS })).toBeNull();
  });
  it('neither the print\'s own model nor a file of the Foundry module holds the sign, its name or the fact', () => {
    const settlement = /** @type {any} */ ({ ...town(), id: 's1', institutions: [], config: {} });
    const vm = buildViewModel(settlement, /** @type {any} */ ({}));
    const files = JSON.stringify(buildFoundryModuleFiles({ settlement, vm: /** @type {any} */ (vm) }));
    expect(files, 'the module does hold the settlement').toContain('Mira Vale');
    for (const unsaid of [TYPED_WORDS, 'dmNotes', 'signature', SIGNATURE_PATHS[0]]) expect(files.includes(unsaid), unsaid).toBe(false);
  });
});

describe('at a Save', () => {
  const SALT = 'A salt road ran here.';
  const FORD = 'Two brothers kept the ford.';
  const text = (/** @type {string} */ words) => ({ words, lay: [{ field: ['reason'], words }] });
  /** @param {any} props */
  function Page({ address, edits, saveEdits }) {
    const record = React.useMemo(() => town(), []);
    const kit = useEditKitState({ owner: true, saveId: 's1', overrides: null, edits, record, saveEdits, updateSavedSettlement: vi.fn() });
    const opened = React.useRef(false);
    React.useEffect(() => { if (!opened.current) { opened.current = true; kit.openPart(address); } });
    return <EditKitContext.Provider value={kit}><InRail name="History" settlement={record}>{kit.openAddress ? <EditingPage address={kit.openAddress} /> : <p>closed</p>}</InRail></EditKitContext.Provider>;
  }
  /** The page opened, worked on and saved: what its Save hands the server. @param {() => Promise<void>} act_ @param {any[]} [edits] @param {string} [address] */
  async function saved(act_, edits = [], address = FOUNDING) {
    asks.answer = ({ field, turn }) => (field[0] === 'reason' ? { more: turn === 0, texts: [text(turn ? FORD : SALT)] } : { texts: [], more: false });
    const saveEdits = vi.fn(async (_id, part, entries) => entries.map((/** @type {any} */ e) => ({ part, ...e })));
    render(<Page address={address} edits={edits} saveEdits={saveEdits} />);
    await act(async () => {});
    if (address === FOUNDING) await waitFor(() => expect(document.getElementById('ek-ready')?.textContent).toContain(SALT));
    await act_();
    await act(async () => { fireEvent.click(pressOf('Save')); });
    expect(saveEdits).toHaveBeenCalledTimes(1);
    cleanup();
    return saveEdits.mock.calls[0][2].map((/** @type {any} */ e) => [e.field.join('.'), e.html, e.typed]);
  }
  const type = async (/** @type {string} */ words, name = 'Origin') => { const area = screen.getByRole('textbox', { name }); await act(async () => { area.textContent = words; fireEvent.input(area); }); };
  const press = (/** @type {string} */ words) => act(async () => { fireEvent.click(within(/** @type {HTMLElement} */ (document.getElementById('ek-ready'))).getByRole('button', { name: words })); });
  const others = async () => { await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Show other suggestions' })); }); await waitFor(() => expect(document.getElementById('ek-ready')?.textContent).toContain(FORD)); };
  const red = () => act(async () => { fireEvent.click(screen.getByRole('radio', { name: 'Red' })); });

  it('typed; taken as suggested; taken and changed by hand; a suggestion from before the die, written out', async () => {
    expect(await saved(() => type('Built on a dare.'))).toEqual([['reason', 'Built on a dare.', true]]);
    expect(await saved(() => press(SALT))).toEqual([['reason', SALT, undefined]]);
    expect(await saved(async () => { await press(SALT); await type(`${SALT} It is gone.`); })).toEqual([['reason', `${SALT} It is gone.`, true]]);
    expect(await saved(async () => { await others(); await type('a salt road ran here'); })).toEqual([['reason', 'a salt road ran here', undefined]]);
  });
  it('another colour alone is no typing, and takes none away; the forged words put back leave no entry', async () => {
    expect(await saved(red)).toEqual([['reason', 'A ford on the salt road.', undefined]]);
    const mine = [edit(FOUNDING, ['reason'], 'Built on a dare.', { typed: true })];
    expect(await saved(red, mine)).toEqual([['reason', 'Built on a dare.', true]]);
    expect(await saved(red, [edit(FOUNDING, ['reason'], 'An older suggestion.')])).toEqual([['reason', 'An older suggestion.', undefined]]);
    expect(await saved(() => act(async () => { fireEvent.click(screen.getAllByRole('button', { name: 'Put back the original' })[0]); }), mine)).toEqual([]);
    expect(await saved(() => press(SALT), mine)).toEqual([['reason', SALT, undefined]]);
  });
  it('a name alone never is; the words beside it are for themselves; words all taken out are none', async () => {
    expect(await saved(() => type('The Wet Month', 'Name'), [], FLOOD)).toEqual([['name', 'The Wet Month', undefined]]);
    expect(await saved(() => type('Mira Vale'))).toEqual([['reason', 'Mira Vale', undefined]]);
    expect(await saved(() => type(''))).toEqual([['reason', '', undefined]]);
  });
});

it('what "Undo" remembers of a part keeps the word with the words', () => {
  expect(partEntriesOf([...TYPED, edit(FOUNDING, ['reason'], 'x')], FLOOD)).toEqual([{ field: ['description'], html: 'Mine.', ...LOOK, typed: true }]);
});
