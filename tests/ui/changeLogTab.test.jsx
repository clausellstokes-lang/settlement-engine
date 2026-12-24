/**
 * @vitest-environment jsdom
 *
 * tests/ui/changeLogTab.test.jsx: THE CHRONICLE ON THE NOTES TAB, AS IT IS DRAWN (CHRONICLE 1, A and C; the owner's words of 2026-12-23): its lines, its
 * dates and its choice of kinds, by day, newest first; the sentences; a name a link only while that thing stands; what opens under a line; and the
 * old list of play beneath, only where it holds something.
 */
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const state = { savedSettlements: [], campaigns: [] };
  const useStore = (/** @type {any} */ selector) => selector(state);
  useStore.getState = () => state;
  return { useStore };
});

import ChangeLogTab from '../../src/components/changeLog/ChangeLogTab.jsx';
import { sentenceText } from '../../src/components/changeLog/changeLogWords.js';
import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import ChronicleTab from '../../src/components/new/tabs/ChronicleTab.jsx';
import { kindsOf, LOG_MOST } from '../../src/domain/changeLog/changeLog.js';

afterEach(cleanup);

/** The reader's own days and hours, so that the case holds in every time zone. */
const at = (/** @type {number} */ day, /** @type {number} */ h, /** @type {number} */ m) => new Date(2026, 11, day, h, m).toISOString();
let n = 0;
const entry = (/** @type {string} */ when, /** @type {any[]} */ acts, /** @type {any} */ rest = {}) => ({ id: `e${n += 1}`, at: when, kinds: kindsOf(acts), acts, ...rest });
const add = (/** @type {string} */ of, /** @type {string} */ name, /** @type {any} */ rest = {}) => ({ act: 'add', of, name, ...rest });
const TOWN = { name: 'Cnocmor', npcs: [{ id: 'n1', name: 'Ada Kern' }], institutions: [{ name: 'Mill', id: 'institution.mill' }], powerStructure: { factions: [] } };
const LOG = () => [
  entry(at(3, 9, 5), [add('institution', 'Mill', { id: 'institution.mill' })]),
  entry(at(5, 15, 45), [{ act: 'remove', of: 'person', id: 'npc.n9', name: 'Josefine Kern' }], { along: { removed: ['Chapel'], ruler: { was: 'Josefine Kern', now: 'Ada Kern' }, pages: ['NPCs', 'Power'] },
    cards: [{ of: 'person', name: 'Josefine Kern', lines: [{ words: 'Miller' }, { label: 'Wants', words: 'A quiet winter, and the Mill.' }] }] }),
  entry(at(5, 16, 0), [{ act: 'change', of: 'notes', fields: ['dmNotes'] }]),
];
const save = (/** @type {any} */ over = {}) => ({ id: 's', createdAt: at(1, 8, 30), settlement: TOWN, campaignState: { changeLog: LOG() }, ...over });
const navigate = vi.fn();
const draw = (/** @type {any} */ props) => render(
  <DossierEntityContext.Provider value={{ index: buildDossierEntityIndex(TOWN), navigateToEntity: navigate, scope: null, focusHeld: { target: null }, Mention: null }}><ChangeLogTab {...props} /></DossierEntityContext.Provider>,
);
const lines = () => [...document.querySelectorAll('.lk-changes-line .lk-changes-said')].map((el) => [el.querySelector('time')?.textContent, el.querySelector('.lk-changes-words')?.textContent?.replace(/ (Show|Hide)$/, '')]);
const days = () => [...document.querySelectorAll('h3.lk-changes-day')].map((el) => el.textContent);
const pick = (/** @type {string} */ name) => fireEvent.click(screen.getByRole('button', { name }));

describe('the page', () => {
  it('says what it is, holds its dates and its kinds, and lists by day, newest first, to the settlement\'s creation', () => {
    draw({ save: save() });
    expect(screen.getByText('Every change you save, newest first. Only you see it.')).toBeTruthy();
    const [from, to] = [screen.getByLabelText('From'), screen.getByLabelText('To')];
    const today = new Date();
    expect([from.type, from.value, to.type, to.value]).toEqual(['date', '2026-12-01', 'date', `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`]);
    expect(screen.getAllByRole('button', { pressed: true }).map((b) => b.textContent)).toEqual(['All']);
    expect([...document.querySelectorAll('.lk-ledger-filters button')].map((b) => b.textContent)).toEqual(['All', 'Institutions', 'Trade goods', 'Crises', 'Powers', 'People', 'Settlement', 'Texts']);
    fireEvent.change(to, { target: { value: '' } }); // whatever today is
    expect(days()).toEqual(['5 Dec 2026', '3 Dec 2026', '1 Dec 2026']);
    expect(lines()).toEqual([['16:00', 'Changed the DM notes.'], ['15:45', 'Removed Josefine Kern.'], ['09:05', 'Added Mill.'], ['08:30', 'Created the settlement.']]);
    expect(document.querySelectorAll('svg, table, img'), 'no icon, no table').toHaveLength(0);
    expect(screen.queryByText('Older changes are no longer kept.')).toBeNull(); // anchored: the list is read above
  });
  it('the kinds and the dates choose; where nothing stands it says so', () => {
    draw({ save: save() });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '' } });
    pick('People');
    expect(lines().map(([, words]) => words)).toEqual(['Removed Josefine Kern.']);
    pick('Crises');
    expect(lines()).toEqual([]);
    expect(screen.getByText('No changes here.')).toBeTruthy();
    pick('All');
    fireEvent.change(screen.getByLabelText('From'), { target: { value: '2026-12-02' } });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '2026-12-03' } });
    expect(lines().map(([, words]) => words)).toEqual(['Added Mill.']);
  });
  it('says at its end that older changes have gone, only where one has', () => {
    const list = Array.from({ length: LOG_MOST + 1 }, (_, i) => entry(new Date(Date.UTC(2026, 11, 2, 0, 0, i)).toISOString(), [add('institution', `House ${i}`)]));
    draw({ save: save({ campaignState: { changeLog: [{ ...list[1], older: true }, ...list.slice(2)] } }) });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '' } });
    expect(document.querySelector('.lk-changes-page')?.lastElementChild?.textContent).toBe('Older changes are no longer kept.');
  });
  it('a log that is broken or absent draws the creation alone', () => {
    draw({ save: save({ campaignState: { changeLog: 'x' } }) });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '' } });
    expect(lines().map(([, words]) => words)).toEqual(['Created the settlement.']);
  });
  it('text is printed as text', () => {
    draw({ save: save({ campaignState: { changeLog: [entry(at(2, 1, 1), [add('person', '<img src=x>')])] } }) });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '' } });
    expect(lines()[0][1]).toBe('Added <img src=x>.');
    expect(document.querySelector('img')).toBeNull();
  });
});

describe('links, and what opens under a line', () => {
  it('a name is a link only while that thing stands', () => {
    draw({ save: save() });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '' } });
    const links = [...document.querySelectorAll('.lk-changes-page [data-entity-type][aria-label]')];
    expect(links.map((el) => el.textContent)).toEqual(['Mill']);
    fireEvent.click(links[0]);
    expect(navigate).toHaveBeenCalledWith('institution.mill');
  });
  it('what came and what went says each kind once, and a line kept before that reads as it did', () => {
    const along = { added: ['Ada Kern, Miller', 'Mill', 'Power: Gentry', 'Exports: Cargo barges', 'Fish oil', 'Import: Timber'], removed: ['Barley as an export', 'Chapel'] };
    draw({ save: save({ campaignState: { changeLog: [entry(at(5, 15, 45), [add('institution', 'Mill')], { along })] } }) });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Show' }));
    expect([...document.querySelectorAll('.lk-changes-more p')].map((p) => p.textContent)).toEqual(
      ['Also added: Ada Kern, Miller, Mill; Power: Gentry; Exports: Cargo barges, Fish oil; Import: Timber', 'Also removed: Barley as an export, Chapel']);
  });
  it('"Show" opens the kept card, then what came with the change, as plain words; a press on the line does the same', () => {
    draw({ save: save() });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '' } });
    const shows = screen.getAllByRole('button', { name: 'Show' });
    expect(shows, 'one line has more').toHaveLength(1);
    fireEvent.click(shows[0]);
    const more = /** @type {HTMLElement} */ (document.querySelector('.lk-changes-more'));
    expect([...more.querySelectorAll('p')].map((p) => p.textContent)).toEqual(['As it was on 5 Dec 2026', 'Josefine Kern', 'Miller', 'Wants: A quiet winter, and the Mill.',
      'Also removed: Chapel', 'Ruler: Josefine Kern, now Ada Kern', 'Pages that changed: NPCs, Power']);
    expect(within(more).queryAllByRole('button')).toHaveLength(0); // anchored: its lines are read above
    expect(more.querySelectorAll('a, svg, img, [data-entity-type]')).toHaveLength(0);
    expect(screen.getByRole('button', { name: 'Hide' }).getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(/** @type {Element} */ (screen.getByRole('button', { name: 'Hide' }).closest('.lk-changes-said')));
    expect(document.querySelector('.lk-changes-more')).toBeNull(); // anchored: it stood above
  });
  it('the old list of play stands beneath only where it holds something', async () => {
    draw({ save: save() });
    expect(document.querySelectorAll('.lk-chronicle-page')).toHaveLength(0); // anchored: the same page with an event, below
    cleanup();
    draw({ save: save(), played: <ChronicleTab entries={[{ id: 'p', title: 'mine_cleared', summary: 'The party cleared the flooded mine.', source: 'party' }]} /> });
    expect(await screen.findByText('The party cleared the flooded mine.')).toBeTruthy();
  });
});

describe('the sentences, letter for letter', () => {
  const p = (/** @type {string} */ act, /** @type {string} */ of, /** @type {any} */ rest) => ({ act, of, ...rest });
  /** @type {Array<[string, any[], any?]>} */
  const SAID = [
    ['Added Mill, Blacksmith and Chapel.', [add('institution', 'Mill'), add('institution', 'Blacksmith'), add('institution', 'Chapel')]],
    ['Added Mill and Blacksmith, removed Alehouse.', [add('institution', 'Mill'), add('institution', 'Blacksmith'), p('remove', 'institution', { name: 'Alehouse' })]],
    ['Changed what Mill backs.', [p('change', 'backs', { name: 'Mill' })]],
    ['Added Grain to the exports.', [add('export', 'Grain')]], ['Removed Salt from the imports.', [p('remove', 'import', { name: 'Salt' })]],
    ['Added the crises Famine and Plague.', [add('crisis', 'Famine'), add('crisis', 'Plague')]], ['Removed the crisis Famine.', [p('remove', 'crisis', { name: 'Famine' })]],
    ['Renamed Elders to The Grey Table.', [p('rename', 'power', { was: 'Elders', name: 'The Grey Table' })]],
    ['Renamed the government from Town Council to The Nine.', [p('rename', 'government', { was: 'Town Council', name: 'The Nine' })]],
    ['Chose Merchants to rule.', [p('choose', 'ruler', { name: 'Merchants' })]], ['Chose Merchant Council as the government.', [p('choose', 'government', { name: 'Merchant Council' })]],
    ['Renamed Josefine Kern to Ada Kern.', [p('rename', 'person', { was: 'Josefine Kern', name: 'Ada Kern' })]],
    ['Changed Josefine Kern: wants now and secret.', [p('change', 'person', { name: 'Josefine Kern', fields: ['goal:short', 'secret'] })]],
    ['Added a tie between A and B.', [p('add', 'tie', { name: 'A', other: 'B' })]], ['Changed the quarrel between A and B.', [p('change', 'quarrel', { name: 'A', other: 'B' })]],
    ['Changed the words on Josefine Kern.', [p('change', 'words', { on: 'card', name: 'Josefine Kern' })]], ['Changed the words in Daily life.', [p('change', 'words', { on: 'place', name: 'Daily life' })]],
    ['Restored the original words on Josefine Kern.', [p('restore', 'words', { on: 'card', name: 'Josefine Kern' })]],
    ['Renamed the settlement from Cnocby to Cnocmor.', [p('rename', 'town', { was: 'Cnocby', name: 'Cnocmor' })]],
    ['Changed the campaign context.', [p('change', 'notes', { fields: ['aiGuidance'] })]], ['Changed the DM notes and the campaign context.', [p('change', 'notes', { fields: ['aiGuidance', 'dmNotes'] })]],
    ['Added a rumour.', [p('add', 'rumour', { n: 1 })]], ['Changed a rumour.', [p('change', 'rumour', { n: 1 })]], ['Removed a rumour.', [p('remove', 'rumour', { n: 1 })]],
    ['Removed the event The Great Fire.', [p('remove', 'event', { name: 'The Great Fire' })]], ['Removed the tension Crime wave.', [p('remove', 'tension', { name: 'Crime wave' })]],
    ['Restored the snapshot Before the siege.', [p('restore', 'snapshot', { name: 'Before the siege' })]],
    ['Undone: removed Josefine Kern.', [p('remove', 'person', { name: 'Josefine Kern' })], { by: 'undo' }], ['Redone: removed Josefine Kern.', [p('remove', 'person', { name: 'Josefine Kern' })], { by: 'redo' }],
  ];
  for (const [says, acts, rest] of SAID) it(says, () => { expect(sentenceText({ acts, ...rest })).toBe(says); });
});
