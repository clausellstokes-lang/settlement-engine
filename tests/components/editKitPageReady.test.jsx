/** @vitest-environment jsdom */
/**
 * QUILLS 1, (c) and (d): THE EDITING PAGE'S READY TEXTS, NAMES AND DELETE, through the kit's own state. The ready texts are a stand-in here
 * (their own door is QUILLS 2's); a pick lays every field it carries as the maker's own words; a name goes in where the writing mark
 * stands; "Yes" empties the fields and Save alone writes it.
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
import { linkedNames } from '../../src/components/editKit/NamesToPress.jsx';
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

describe('the ready texts', () => {
  it('asks for the field that holds the writing mark; a pick lays every field it carries, reads "In use", and is saved as the maker\'s words', async () => {
    asks.answer = ({ turn }) => ({ more: turn === 0, texts: [{ words: `A salt road ${turn}.`, lay: [{ field: ['reason'], words: `A salt road ${turn}.` }, { field: ['foundedBy'], words: 'Two <salters> & Mira Vale.' }, { field: ['nowhere'], words: 'x' }] }] });
    const { saveEdits } = await open(FOUNDING);
    await waitFor(() => expect(column().textContent).toContain('A salt road 0.'));
    expect(asks.calls[0]).toMatchObject({ address: FOUNDING, field: ['reason'], turn: 0 });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Other texts' })); });
    await waitFor(() => expect(column().textContent).toContain('A salt road 1.'));
    await act(async () => { fireEvent.click(within(column()).getByRole('button', { name: 'Use this' })); });
    expect([field('Origin').textContent, field('Founded by').textContent]).toEqual(['A salt road 1.', 'Two <salters> & Mira Vale.']);
    expect(within(column()).getByRole('button', { name: 'In use' }).getAttribute('aria-pressed')).toBe('true');
    await save();
    expect(saveEdits.mock.calls[0][2].map((e) => [e.field, e.html])).toEqual([[['reason'], 'A salt road 1.'], [['foundedBy'], 'Two &lt;salters&gt; &amp; Mira Vale.']]);
  });

  it('where there are none it says so, and draws no die', async () => {
    await open(FOUNDING);
    await waitFor(() => expect(column().textContent).toContain('There are no ready texts for this. Write your own.'));
    expect(screen.queryByRole('button', { name: 'Other texts' })).toBeNull();
  });
});

describe('the page\'s parts', () => {
  it('the bookmark reads Words, Names, Delete, Ready texts; a single field keeps its small heading and no place there', async () => {
    await open(FOUNDING);
    expect([...document.querySelectorAll('[data-edit-kit-page] [id][data-lk-mark]')].map((s) => s.getAttribute('data-lk-mark'))).toEqual(['Words', 'Names', 'Delete', 'Ready texts']);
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
  it('stand in groups A to Z; a press puts the name in at the writing mark, apart from the letters beside it', async () => {
    await open(FOUNDING);
    const names = document.getElementById('ek-names');
    expect([...names.querySelectorAll('h4')].map((h) => h.textContent)).toEqual(['Events', 'Institutions', 'NPCs', 'Powers']);
    expect([...names.querySelectorAll('[data-ek-name]')].map((b) => b.textContent)).toEqual(['The Long Flood', 'The Toll Quarrel', 'Old Mill', 'Bo Ash', 'Mira Vale', 'Merchants']);
    await act(async () => { fireEvent.click(within(names).getByRole('button', { name: 'Mira Vale' })); });
    expect(field('Origin').textContent).toBe('A ford on the salt road. Mira Vale');
  });

  it('in place of the words that are marked', async () => {
    await open(FOUNDING);
    const area = field('Origin');
    const at = document.createRange();
    at.setStart(area.firstChild, 2); at.setEnd(area.firstChild, 6);
    window.getSelection().removeAllRanges(); window.getSelection().addRange(at);
    fireEvent.mouseUp(area);
    await act(async () => { fireEvent.click(within(document.getElementById('ek-names')).getByRole('button', { name: 'Old Mill' })); });
    expect(area.textContent).toBe('A Old Mill on the salt road.');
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
    expect(document.getElementById('ek-delete').textContent).toContain('These words go when you save.');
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
