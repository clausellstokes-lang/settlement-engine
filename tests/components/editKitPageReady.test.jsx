/** @vitest-environment jsdom */
/**
 * QUILLS 1, (c) and (d): THE EDITING PAGE'S READY TEXTS, NAMES AND DELETE, through the kit's own state. The ready texts are a stand-in here
 * (their own door is QUILLS 2's); a pick lays every field it carries as the maker's own words; a name is found by "#" and goes in where the
 * writing mark stands (the owner, 2026-12-22, about 13:56 and 14:20 UTC, in place of the list of names); "Yes" empties the fields and Save
 * alone writes it.
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, act, screen, within, waitFor } from '@testing-library/react';

const asks = vi.hoisted(() => ({ calls: [], answer: () => ({ texts: [], more: false }) }));
vi.mock('../../src/domain/editKit/ready/index.js', () => ({ readyTexts: async (q) => { asks.calls.push(q); return asks.answer(q); } }));

import { EditKitContext } from '../../src/components/editKit/EditKitContext.jsx';
import { useEditKitState } from '../../src/components/editKit/editKitState.js';
import EditingPage from '../../src/components/editKit/EditingPage.jsx';
import PartMarks, { FieldWords } from '../../src/components/editKit/PartMarks.jsx';
import { cardPartAddress } from '../../src/domain/editKit/partFields.js';
import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { linkedNames } from '../../src/components/editKit/hashNames.js';
import { editKitTown } from '../fixtures/editKitTown.js';
import { InRail, pressOf } from '../security/editTabsInRail.jsx';

afterEach(() => { cleanup(); asks.calls.length = 0; asks.answer = () => ({ texts: [], more: false }); window.history.replaceState(null, '', '/'); });

const FOUNDING = 'part:history.founding';
const town = () => ({ ...editKitTown(), npcs: [{ id: 'npc_1', name: 'Mira Vale', role: 'the ferryman' }, { id: 'npc_2', name: 'Bo Ash', role: 'the smith' }],
  institutions: [{ id: 'institution.old-mill', name: 'Old Mill', category: 'Economy' }], powerStructure: { factions: [{ faction: 'Merchants', desc: 'They buy.' }] } });
const field = (name) => screen.getByRole('textbox', { name });
function Page({ address, edits = [], saveEdits }) {
  const record = React.useMemo(() => town(), []);
  const kit = useEditKitState({ owner: true, saveId: 's1', overrides: null, edits, record, saveEdits, updateSavedSettlement: vi.fn() });
  const opened = React.useRef(false);
  React.useEffect(() => { if (!opened.current) { opened.current = true; kit.openPart(address); } });
  return <EditKitContext.Provider value={kit}><InRail name="History" settlement={record}>{kit.openAddress ? <EditingPage address={kit.openAddress} /> : <p>closed</p>}</InRail></EditKitContext.Provider>;
}
async function open(address, props = {}) {
  const saveEdits = vi.fn(async (_id, part, entries) => entries.map((e) => ({ part, ...e })));
  const utils = render(<Page address={address} saveEdits={saveEdits} {...props} />);
  await act(async () => {});
  return { ...utils, saveEdits };
}
const save = () => act(async () => { fireEvent.click(pressOf('Save')); });
const column = () => document.getElementById('ek-ready');
/** The settlement's names that stand found, at the right of the page. */
const found = () => document.querySelector('[data-ek-found]');
/** Words typed into a field, the writing mark after them. */
async function type(name, words) {
  const area = field(name);
  await act(async () => {
    area.textContent = words;
    const at = document.createRange();
    at.setStart(area.firstChild, words.length); at.collapse(true);
    window.getSelection().removeAllRanges(); window.getSelection().addRange(at);
    fireEvent.input(area);
  });
  return area;
}

describe('the ready texts', () => {
  it('asks for the field that holds the writing mark; the text itself is the press, a pick lays every field it carries, stands as the one in use, and is saved as the maker\'s words', async () => {
    asks.answer = ({ turn }) => ({ more: turn === 0, texts: [{ words: `A salt road ${turn}.`, lay: [{ field: ['reason'], words: `A salt road ${turn}.` }, { field: ['foundedBy'], words: 'Two <salters> & Mira Vale.' }, { field: ['nowhere'], words: 'x' }] }] });
    const { saveEdits } = await open(FOUNDING);
    await waitFor(() => expect(column().textContent).toContain('A salt road 0.'));
    expect(asks.calls[0]).toMatchObject({ address: FOUNDING, field: ['reason'], turn: 0 });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Show other suggestions' })); });
    await waitFor(() => expect(column().textContent).toContain('A salt road 1.'));
    await act(async () => { fireEvent.click(within(column()).getByRole('button', { name: 'A salt road 1.' })); });
    expect([field('Origin').textContent, field('Founded by').textContent]).toEqual(['A salt road 1.', 'Two <salters> & Mira Vale.']);
    expect(within(column()).getByRole('button', { name: 'A salt road 1.' }).getAttribute('aria-pressed')).toBe('true');
    await save();
    expect(saveEdits.mock.calls[0][2].map((e) => [e.field, e.html])).toEqual([[['reason'], 'A salt road 1.'], [['foundedBy'], 'Two &lt;salters&gt; &amp; Mira Vale.']]);
  });

  it('where there are none the part leaves whole, and its die with it', async () => {
    await open(FOUNDING);
    await waitFor(() => expect(asks.calls).toHaveLength(1));
    await act(async () => {});
    expect(column()).toBeNull();
    expect(screen.queryByRole('button', { name: 'Show other suggestions' })).toBeNull();
  });
});

describe('the page\'s parts', () => {
  it('the bookmark reads Words, Suggestions, Delete; a single field keeps its small heading and no place there', async () => {
    asks.answer = () => ({ more: false, texts: [{ words: 'A salt road.', lay: [{ field: ['reason'], words: 'A salt road.' }] }] });
    await open(FOUNDING);
    await waitFor(() => expect(column().textContent).toContain('A salt road.'));
    expect([...document.querySelectorAll('[data-edit-kit-page] [id][data-lk-mark]')].map((s) => s.getAttribute('data-lk-mark'))).toEqual(['Words', 'Suggestions', 'Delete']);
    expect(within(document.getElementById('ek-words')).getByRole('heading', { name: 'Words' })).toBeTruthy();
    expect([...document.querySelectorAll('#ek-words .ek-page__lead')].map((l) => l.textContent)).toContain('Origin');
  });
});

describe('the heading', () => {
  function Pressed({ address, label }) {
    const record = React.useMemo(() => town(), []);
    const kit = useEditKitState({ owner: true, saveId: 's1', overrides: null, edits: [], record, updateSavedSettlement: vi.fn() });
    return <EditKitContext.Provider value={kit}><InRail name="Power" settlement={record}>{kit.openAddress ? <EditingPage address={kit.openAddress} /> : <PartMarks address={address} label={label} quill />}</InRail></EditKitContext.Provider>;
  }
  it('names the thing where no field of the page holds its name; an event keeps its section, a single text its own', async () => {
    const record = town();
    for (const [address, label, heading] of [
      [cardPartAddress('faction', record.powerStructure.factions[0]), 'Merchants', 'Merchants'],
      [cardPartAddress('event', record.history.historicalEvents[0]), 'The Long Flood', 'Past events'],
      [FOUNDING, 'Founding', 'Founding'],
    ]) {
      render(<Pressed address={address} label={label} />);
      await act(async () => { fireEvent.click(screen.getByRole('button', { name: `Edit ${label}` })); });
      expect(document.querySelector('.ek-page__heading').textContent).toBe(heading);
      cleanup();
    }
  });
});

describe('the names', () => {
  it('none stands before a "#" and a letter are typed; those that match stand under their group, none marked; a press puts the name in place of what was typed', async () => {
    await open(FOUNDING);
    expect(found()).toBeNull();
    await type('Origin', 'A ford on the salt road, kept by #');
    expect(found(), 'a "#" alone finds nothing').toBeNull();
    const area = await type('Origin', 'A ford on the salt road, kept by #m');
    expect([...found().querySelectorAll('h4')].map((h) => h.textContent)).toEqual(['Powers', 'NPCs', 'Institutions']); // as the first name of each stands A to Z
    expect([...found().querySelectorAll('[data-ek-name]')].map((b) => b.textContent)).toEqual(['Merchants', 'Mira Vale', 'Old Mill']);
    expect([...found().querySelectorAll('[aria-selected="true"]')], 'none is marked before one points at it').toEqual([]);
    await act(async () => { fireEvent.click(within(found()).getByRole('option', { name: 'Mira Vale' })); });
    expect(area.textContent).toBe('A ford on the salt road, kept by Mira Vale');
    expect(found()).toBeNull();
  });

  it('Enter takes the first, or the one an arrow points at; Escape puts the list away and leaves the letters', async () => {
    await open(FOUNDING);
    const area = await type('Origin', 'Kept by #bo');
    await act(async () => { fireEvent.keyDown(area, { key: 'Enter' }); });
    expect(area.textContent).toBe('Kept by Bo Ash');
    await type('Origin', 'Kept by #m');
    const second = found().querySelectorAll('[data-ek-name]')[1].textContent;
    await act(async () => { fireEvent.keyDown(area, { key: 'ArrowDown' }); });
    await act(async () => { fireEvent.keyDown(area, { key: 'ArrowDown' }); });
    expect(found().querySelector('[aria-selected="true"]').textContent).toBe(second);
    await act(async () => { fireEvent.keyDown(area, { key: 'Enter' }); });
    expect(area.textContent).toBe(`Kept by ${second}`);
    await type('Origin', 'Kept by #m');
    await act(async () => { fireEvent.keyDown(area, { key: 'Escape' }); });
    expect([found(), area.textContent]).toEqual([null, 'Kept by #m']);
  });

  it('written out they are links on the page: once a paragraph, never to the card\'s own, never inside a link of the maker\'s', () => {
    const edit = { part: 'card:faction:x', field: ['desc'], html: '<p>Mira Vale and Bo Ash, then Mira Vale.</p><p>Mira Vale <a href="https://example.com/a">Bo Ash</a></p>', font: 'lora', size: 'body', ink: 'ink' };
    const kit = { owner: true, hasPart: () => true, editOf: () => edit };
    const { container } = render(<DossierEntityContext.Provider value={{ index: buildDossierEntityIndex(town()), navigateToEntity: () => {}, scope: null }}>
      <EditKitContext.Provider value={kit}><FieldWords part="card:faction:x" field={['desc']} selfId="npc_2" /></EditKitContext.Provider></DossierEntityContext.Provider>);
    const linked = [...container.querySelectorAll('[role="link"]')]; // LINKS 1: a name is a link in the sentence's own ink, no button
    expect(linked.map((b) => b.textContent)).toEqual(['Mira Vale', 'Mira Vale']);
    expect(container.textContent).toBe('Mira Vale and Bo Ash, then Mira Vale.Mira Vale Bo Ash');
    expect(container.querySelector('a').getAttribute('rel')).toContain('noopener');
  });
});

describe('a house by the name its page prints', () => {
  it('stands among the names so, and is a link so in the maker\'s words', () => {
    const record = { ...town(), institutions: [{ id: 'institution.bakers', name: 'Bakers (5-15)', category: 'Economy' }] };
    expect(linkedNames(record).filter((n) => n.group === 'Institutions')).toEqual([{ name: 'Bakers', group: 'Institutions' }]);
    const kit = { owner: true, hasPart: () => true, editOf: () => ({ html: 'Ask the Bakers.', font: 'lora', size: 'body', ink: 'ink' }) };
    const { container } = render(<DossierEntityContext.Provider value={{ index: buildDossierEntityIndex(record), navigateToEntity: () => {}, scope: null }}>
      <EditKitContext.Provider value={kit}><FieldWords part="part:overview.arrival" field={['arrivalScene']} /></EditKitContext.Provider></DossierEntityContext.Provider>);
    expect([...container.querySelectorAll('[role="link"]')].map((b) => b.textContent)).toEqual(['Bakers']);
  });
});

describe('Delete, where the thing stays', () => {
  it('"No" is chosen; "Yes" empties the fields and says when; "No" lays them back; Save alone writes them empty', async () => {
    const { saveEdits } = await open(FOUNDING);
    const ask = () => within(screen.getByRole('group', { name: 'Are you sure you want to delete these words?' }));
    expect(ask().getByRole('button', { name: 'No' }).getAttribute('aria-pressed')).toBe('true');
    await act(async () => { fireEvent.click(ask().getByRole('button', { name: 'Yes' })); });
    expect([field('Origin').textContent, field('Early trial').textContent]).toEqual(['', '']);
    expect(document.getElementById('ek-delete').textContent).toContain('These words are deleted when you save.');
    await act(async () => { fireEvent.click(ask().getByRole('button', { name: 'No' })); });
    expect(field('Origin').textContent).toBe('A ford on the salt road.');
    await act(async () => { fireEvent.click(ask().getByRole('button', { name: 'Yes' })); });
    expect(saveEdits).not.toHaveBeenCalled();
    await save();
    expect(saveEdits.mock.calls[0][2].map((e) => e.html)).toEqual(['', '', '', '']);
  });

  it('a page opened on words taken out: "Yes" is chosen, "No" brings the forged words back', async () => {
    const edits = ['reason', 'foundedBy', 'initialChallenge', 'overcoming'].map((k) => ({ part: FOUNDING, field: [k], html: '', font: 'lora', size: 'body', ink: 'ink' }));
    await open(FOUNDING, { edits });
    const ask = within(screen.getByRole('group', { name: 'Are you sure you want to delete these words?' }));
    expect(ask.getByRole('button', { name: 'Yes' }).getAttribute('aria-pressed')).toBe('true');
    await act(async () => { fireEvent.click(ask.getByRole('button', { name: 'No' })); });
    expect(field('Origin').textContent).toBe('A ford on the salt road.');
  });
});
