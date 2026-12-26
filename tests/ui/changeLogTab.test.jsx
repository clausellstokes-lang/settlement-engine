/**
 * @vitest-environment jsdom
 *
 * tests/ui/changeLogTab.test.jsx: THE CHRONICLE ON THE NOTES TAB, AS IT IS DRAWN (CHRONICLE 1, A and C, and CHRONICLE 2; the owner's words of 2026-12-23
 * and 2026-12-24): its lines, its dates and its choice of kinds, by day, newest first; what the maker set beneath each sentence; what came with it; a
 * name a link only while that thing stands; what "Show" opens; the older ones a page at a time; and the old list of play beneath, only where it holds
 * something.
 */
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const table = vi.hoisted(() => ({ fail: 0, asked: /** @type {any[]} */ ([]), counted: /** @type {any[]} */ ([]) }));
vi.mock('../../src/lib/usage.js', () => ({ usedTool: (/** @type {any[]} */ ...said) => { table.counted.push(said); } }));
vi.mock('../../src/store/index.js', () => {
  const state = { savedSettlements: [], campaigns: [] };
  const useStore = (/** @type {any} */ selector) => selector(state);
  useStore.getState = () => state;
  return { useStore };
});
vi.mock('../../src/lib/settlementChanges.js', async (/** @type {any} */ importOriginal) => {
  const real = await importOriginal();
  return { ...real,
    listChanges: async (/** @type {any[]} */ ...asked) => { table.asked.push(asked); if (table.fail > 0) { table.fail -= 1; throw new Error('offline'); } return real.listChanges(...asked); },
    readChange: async (/** @type {any[]} */ ...asked) => { if (table.fail > 0) { table.fail -= 1; throw new Error('offline'); } return real.readChange(...asked); } };
});

import ChangeLogTab from '../../src/components/changeLog/ChangeLogTab.jsx';
import { tellEntry } from '../../src/components/changeLog/changeLogNews.js';
import { cameAndWent, factsOf } from '../../src/components/changeLog/changeFacts.js';
import { resourceDisplayName } from '../../src/domain/display/resourceDisplayName.js';
import { CHRONICLE_WORDS, sentenceText } from '../../src/components/changeLog/changeLogWords.js';
import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import ChronicleTab from '../../src/components/new/tabs/ChronicleTab.jsx';
import { CREATED_ID, kindsOf } from '../../src/domain/changeLog/changeLog.js';
import { addChange, PAGE_SIZE } from '../../src/lib/settlementChanges.js';

/** The reader's own days and hours, so that the case holds in every time zone. */
const at = (/** @type {number} */ day, /** @type {number} */ h, /** @type {number} */ m) => new Date(2026, 11, day, h, m).toISOString();
let n = 0;
const entry = (/** @type {string} */ when, /** @type {any[]} */ acts, /** @type {any} */ rest = {}) => ({ id: `e${n += 1}`, at: when, kinds: kindsOf(acts), acts, own: [], things: [], ...rest });
const add = (/** @type {string} */ of, /** @type {string} */ name, /** @type {any} */ rest = {}) => ({ act: 'add', of, name, ...rest });
const TOWN = { name: 'Cnocmor', npcs: [{ id: 'n1', name: 'Ada Kern' }], institutions: [{ name: 'Mill', id: 'institution.mill' }], powerStructure: { factions: [] } };
const LONG = 'A quiet winter, and the Mill, and nobody at the door before the first thaw of the year.';
const LOG = () => [
  entry(at(3, 9, 5), [add('institution', 'Mill', { id: 'institution.mill' })]),
  entry(at(5, 15, 45), [{ act: 'remove', of: 'person', id: 'npc.n9', name: 'Josefine Kern' }], {
    own: [{ was: 'Miller', op: 'remove' }, { label: 'Wants', was: LONG, op: 'remove' }],
    more: { removed: ['Chapel'], added: ['Smith', 'Cooper', 'Weaver'], changed: [{ page: 'economics', n: 4 }, { page: 'defense', n: 1 }] }, missed: ['magic'],
    things: [
      { op: 'remove', page: 'npcs', name: 'Josefine Kern', own: true, lines: [{ was: 'Miller' }, { label: 'Wants', was: LONG }] },
      { op: 'change', page: 'defense', head: 'Public order', lines: [{ was: LONG, now: `${LONG} Or later.` }] },
      { op: 'change', page: 'economics', name: 'Exports', also: ['services'], lines: [{ label: 'Income', was: 'High', now: 'Low' }, { label: 'Exports', was: 'Flour' }, { now: 'Hides' }] },
      { op: 'remove', page: 'institutions', name: 'Chapel', lines: [{ label: 'Backs', was: 'Religion' }] },
    ] }),
  entry(at(5, 16, 0), [{ act: 'change', of: 'person', id: 'n1', name: 'Ada Kern' }], { own: [{ label: 'Flaw', was: 'greedy', now: 'proud' }, { label: 'Wants', was: LONG, now: `${LONG} Or later.` }] }),
];
const save = (/** @type {any} */ over = {}) => ({ id: 's', createdAt: at(1, 8, 30), settlement: TOWN, campaignState: {}, ...over });
const navigate = vi.fn();
/** @param {any} props @param {any[]} [log] */
async function draw(props, log = LOG()) {
  for (const e of log) await addChange('s', e);
  await act(async () => { render(<DossierEntityContext.Provider value={/** @type {any} */ ({ index: buildDossierEntityIndex(TOWN), navigateToEntity: navigate, scope: null, focusHeld: { target: null }, Mention: null })}><ChangeLogTab {...props} /></DossierEntityContext.Provider>); });
  await act(async () => {});
}
const lines = () => [...document.querySelectorAll('.lk-changes-line .lk-changes-said')].map((el) => [el.querySelector('time')?.textContent, el.querySelector('.lk-changes-words')?.textContent]);
const said = () => lines().map(([, words]) => words);
const days = () => [...document.querySelectorAll('h3.lk-changes-day')].map((el) => el.textContent);
const press = (/** @type {Element} */ el) => act(async () => { fireEvent.click(el); });
const pick = (/** @type {string} */ name) => press(screen.getByRole('button', { name }));
const range = (/** @type {'From' | 'To'} */ side, /** @type {string} */ value) => act(async () => { fireEvent.change(screen.getByLabelText(side), { target: { value } }); });

beforeEach(() => { localStorage.clear(); Object.assign(table, { fail: 0, asked: [], counted: [] }); });
afterEach(cleanup);

describe('the page', () => {
  it('says what it is, holds its dates and its kinds, and lists by day, newest first, to the settlement\'s creation', async () => {
    await draw({ save: save() });
    expect(screen.getByText('Every change to this settlement, newest first. Off the record.')).toBeTruthy(); // the clerk's words, as on every page of the dossier (copy/offTheRecord.js)
    const [from, to] = /** @type {HTMLInputElement[]} */ ([screen.getByLabelText('From'), screen.getByLabelText('To')]);
    const today = new Date();
    expect([from.type, from.value, to.type, to.value]).toEqual(['date', '2026-12-01', 'date', `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`]);
    expect(screen.getAllByRole('button', { pressed: true }).map((b) => b.textContent)).toEqual(['All']);
    expect([...document.querySelectorAll('.lk-ledger-filters button')].map((b) => b.textContent)).toEqual(['All', 'Settlement', 'Institutions', 'Trade goods', 'Crises', 'Powers', 'NPCs', 'History', 'Texts', 'Sharing', 'Versions']);
    expect(days()).toEqual(['5 Dec 2026', '3 Dec 2026', '1 Dec 2026']);
    expect(lines()).toEqual([['16:00', 'Changed Ada Kern.'], ['15:45', 'Removed Josefine Kern.'], ['09:05', 'Added Mill.'], ['08:30', 'Created the settlement.']]);
    expect(document.querySelectorAll('svg, table, img'), 'no icon, no table').toHaveLength(0);
    expect(screen.getByText('Changes made before the Chronicle existed are not listed.')).toBeTruthy();
  });
  it('a settlement whose creation is told in the Chronicle has that entry, and no word of an earlier time', async () => {
    await draw({ save: save() }, [...LOG(), entry(at(1, 8, 30), [{ act: 'add', of: 'settlement' }], { id: CREATED_ID, own: [{ now: 'From a data file.', op: 'add' }] })]);
    expect(said().at(-1)).toBe('Created the settlement.');
    expect(said().filter((s) => s === 'Created the settlement.')).toHaveLength(1);
    expect(screen.getByText('From a data file.')).toBeTruthy();
    expect(screen.queryByText('Changes made before the Chronicle existed are not listed.')).toBeNull(); // anchored: the list is read above
  });
  it('the kinds and the dates choose; where nothing stands it says so', async () => {
    await draw({ save: save() });
    await pick('NPCs');
    expect(said()).toEqual(['Changed Ada Kern.', 'Removed Josefine Kern.']);
    await pick('Crises');
    expect(lines()).toEqual([]);
    expect(screen.getByText('No changes here.')).toBeTruthy();
    await pick('All');
    await range('From', '2026-12-02'); await range('To', '2026-12-03');
    expect(said()).toEqual(['Added Mill.']);
    const last = table.asked.at(-1)[1];
    expect([last.from, last.to]).toEqual([new Date(2026, 11, 2).toISOString(), new Date(2026, 11, 4).toISOString()]);
  });
  it('an entry holds no more than it says: everything ever changed is reached, a page at a time', async () => {
    const list = Array.from({ length: PAGE_SIZE * 2 + 7 }, (_, i) => entry(new Date(2026, 11, 2, 0, 0, i).toISOString(), [add('institution', `House ${i}`)]));
    await draw({ save: save() }, list);
    expect(said()).toHaveLength(PAGE_SIZE);
    await pick('Show older changes');
    expect(said()).toHaveLength(PAGE_SIZE * 2);
    await pick('Show older changes');
    expect(said()).toEqual([...list.map((e) => `Added ${e.acts[0].name}.`).reverse(), 'Created the settlement.']);
    expect(screen.queryByRole('button', { name: 'Show older changes' })).toBeNull(); // anchored: it stood above
  });
  it('says where it could not be read, and reads it when asked again', async () => {
    table.fail = 1;
    await draw({ save: save() });
    expect(screen.getByRole('status').textContent).toContain('The Chronicle did not load.');
    expect(lines()).toEqual([]);
    await pick('Try again');
    expect(said()).toHaveLength(4);
  });
  it('a change made while the page stands open comes to its head at once', async () => {
    await draw({ save: save() });
    await act(async () => { tellEntry('s', /** @type {any} */ (entry(at(6, 1, 1), [add('institution', 'Cooper')], { open: true, things: null }))); tellEntry('other', /** @type {any} */ (entry(at(6, 1, 2), [add('institution', 'Tanner')]))); });
    expect(said().slice(0, 2)).toEqual(['Added Cooper.', 'Changed Ada Kern.']);
  });
  it('until its pages have been read an entry says that its details are not there yet, and has no "Show"; once they are read the words go', async () => {
    await draw({ save: save() }, []);
    const head = entry(at(6, 1, 1), [add('institution', 'Cooper')], { open: true, things: null });
    await act(async () => { tellEntry('s', /** @type {any} */ (head)); });
    expect(screen.getByText(CHRONICLE_WORDS.notYet)).toBeTruthy();
    expect(screen.queryByRole('button', { name: CHRONICLE_WORDS.show })).toBeNull();
    const { open: _open, ...full } = head;
    await act(async () => { tellEntry('s', /** @type {any} */ ({ ...full, more: { changed: [{ page: 'economics', n: 2 }] }, things: [{ op: 'change', page: 'economics', name: 'Exports', lines: [{ label: 'Income', was: 'High', now: 'Low' }] }] })); });
    expect(screen.queryByText(CHRONICLE_WORDS.notYet)).toBeNull();
    expect(screen.getByRole('button', { name: CHRONICLE_WORDS.show })).toBeTruthy();
  });
  it('text is printed as text', async () => {
    await draw({ save: save() }, [entry(at(2, 1, 1), [add('person', '<img src=x>')], { own: [{ label: '<b>x</b>', now: '<img src=y>', op: 'add' }] })]);
    expect(said()[0]).toBe('Added <img src=x>.');
    expect(document.body.textContent).toContain('<img src=y>');
    expect(document.querySelector('img')).toBeNull();
  });
});

describe('what stands beneath a sentence, and what "Show" opens', () => {
  it('a name is a link only while that thing stands', async () => {
    await draw({ save: save() });
    const links = [...document.querySelectorAll('.lk-changes-page [data-entity-type][aria-label]')];
    expect(links.map((el) => el.textContent)).toEqual(['Ada Kern', 'Mill']);
    await press(links[1]);
    expect(navigate).toHaveBeenCalledWith('institution.mill');
  });
  it('what the maker set stands open: old and new in one line, long words as two paragraphs, a deleted card whole; and what came with it in short lines', async () => {
    await draw({ save: save() });
    const own = [...document.querySelectorAll('.lk-changes-own')].map((el) => [...el.querySelectorAll('p')].map((p) => p.textContent));
    expect(own).toEqual([['Flaw: greedy, now proud', 'Wants:', `Before: ${LONG}`, `Now: ${LONG} Or later.`], ['Miller', `Wants: ${LONG}`]]);
    expect([...document.querySelectorAll('.lk-changes-short')].map((p) => p.textContent)).toEqual(['Also added: Smith, Cooper, Weaver.', 'Also removed: Chapel.', 'Also changed: Economics (4), Defence (1).', 'Magic could not be read.']);
  });
  it('what came and what went says each kind once, before its first name, and a good of one name is told on either side', async () => {
    const state = (/** @type {any} */ of) => ({ settlement: { name: 'Cnocmor', institutions: [], npcs: [], powerStructure: { factions: [] }, economicState: { primaryExports: [], primaryImports: [] }, ...of }, dossierEdits: [] });
    const was = state({ economicState: { primaryExports: ['Barley'], primaryImports: ['Timber'] } });
    const now = state({ npcs: [{ id: 'n1', name: 'Ada Kern' }], institutions: [{ name: 'Mill' }], powerStructure: { factions: [{ faction: 'Gentry' }] }, economicState: { primaryExports: ['Timber', 'Fish oil'], primaryImports: ['Barley'] } });
    const { added, removed, kinds } = cameAndWent(was, now, [], []);
    // 2026-12-26 (round 2, road): the resources are named as the Resources page prints them, and a mill proves the grain it grinds
    const grain = resourceDisplayName('grain_fields');
    expect([added, removed]).toEqual([['Mill', 'Ada Kern', grain, 'Power: Gentry', 'Exports: Timber', 'Fish oil', 'Import: Barley'], ['Export: Barley', 'Import: Timber']]);
    expect(kinds).toEqual(['institutions', 'people', 'powers', 'goods', 'settlement']);
    await draw({ save: save() }, [entry(at(5, 15, 45), [add('institution', 'Smith')], { more: { added, removed } })]);
    expect([...document.querySelectorAll('.lk-changes-short')].map((el) => el.textContent)).toEqual(
      [`Also added: Mill, Ada Kern, ${grain}; Power: Gentry; Exports: Timber, Fish oil; Import: Barley.`, 'Also removed: Export: Barley; Import: Timber.']);
  });
  it('a ground that goes with the road is told as gone, and as come where the road comes back', () => {
    const at = (/** @type {string} */ tradeRouteAccess) => /** @type {any} */ ({ settlement: { name: 'Cnocmor', tier: 'town', institutions: [], npcs: [], config: { terrainType: 'plains', tradeRouteAccess, nearbyResources: ['grain_fields', 'crossroads_position'] } } });
    const crossroads = resourceDisplayName('crossroads_position');
    expect(cameAndWent(at('crossroads'), at('isolated'), [], [])).toMatchObject({ added: [], removed: [crossroads] });
    expect(cameAndWent(at('isolated'), at('crossroads'), [], [])).toMatchObject({ added: [crossroads], removed: [] });
  });
  it('a river that a landing still fishes is no resource gone, whatever the land beside it; where the river goes it is named', () => {
    const at = (/** @type {string} */ terrainType, /** @type {string} */ tradeRouteAccess, more = {}) => /** @type {any} */ ({ settlement: { name: 'Cnocmor', tier: 'village', institutions: [{ name: "Fisher's landing" }], npcs: [],
      config: { terrainType, tradeRouteAccess, nearbyResources: ['grain_fields', 'river_fish'], ...more } } });
    const [river, plains, dry] = [at('riverside', 'river'), at('plains', 'river'), at('plains', 'road')], fish = resourceDisplayName('river_fish'), spent = { nearbyResourcesDepleted: ['river_fish'] };
    for (const [was, now] of [[river, plains], [plains, river], [at('riverside', 'river', spent), at('plains', 'river', spent)], [river, at('riverside', 'river', spent)]]) expect(cameAndWent(was, now, [], [])).toMatchObject({ added: [], removed: [] });
    expect(cameAndWent(plains, dry, [], [])).toMatchObject({ added: [], removed: [fish] });
    expect(cameAndWent(dry, plains, [], [])).toMatchObject({ added: [fish], removed: [] });
  });
  it('a power that another size calls by another name is told once, by its two names, and is no power that came or went', () => {
    const at = (/** @type {string} */ tier, /** @type {string[]} */ names) => ({ settlement: { name: 'Cnocmor', tier, institutions: [], npcs: [], powerStructure: { factions: names.map((faction) => ({ faction, power: 9 })) }, economicState: { primaryExports: [], primaryImports: [] } }, dossierEdits: [] });
    const [was, now] = [at('village', ['Manor', 'Arcane']), at('town', ['Gentry', 'Merchants'])];
    const halves = /** @type {any} */ ([{ road: 'record', before: was.settlement, after: now.settlement, steps: [{ change: { kind: 'set-size', tier: 'town' }, town: { settlement: now.settlement }, delta: [], left: [] }] }]);
    const told = factsOf(halves, /** @type {any} */ (was), /** @type {any} */ (now));
    expect(told.own).toContainEqual({ label: 'Power', was: 'Manor', now: 'Gentry' });
    expect(told.renames).toEqual([['Manor', 'Gentry']]);
    const { added, removed } = cameAndWent(/** @type {any} */ (was), /** @type {any} */ (now), [], told.renames);
    expect([added, removed]).toEqual([['Power: Merchants'], ['Power: Arcane']]);
  });
  it('"Show" opens everything page by page in the dossier\'s order, as plain words, without what stands beneath the sentence already', async () => {
    await draw({ save: save() });
    const shows = screen.getAllByRole('button', { name: 'Show' });
    expect(shows, 'one change has more').toHaveLength(1);
    await press(shows[0]);
    const more = /** @type {HTMLElement} */ (document.querySelector('.lk-changes-more'));
    expect([...more.querySelectorAll('h4, p')].map((p) => p.textContent)).toEqual([
      'Institutions', 'Chapel Removed', 'Backs: Religion',
      'Economics', 'Exports, also on Services', 'Income: High, now Low', 'Exports, removed: Flour', 'Added: Hides',
      'Defence', 'Public order', `Before: ${LONG}`, `Now: ${LONG} Or later.`]);
    expect(within(more).queryAllByRole('button')).toHaveLength(0); // anchored: its lines are read above
    expect(more.querySelectorAll('a, svg, img, [data-entity-type]')).toHaveLength(0);
    expect(screen.getByRole('button', { name: 'Hide' }).getAttribute('aria-expanded')).toBe('true');
    await pick('Hide');
    expect(document.querySelector('.lk-changes-more')).toBeNull(); // anchored: it stood above
  });
  it('a heading before the first name under it, one block to a name, names in one line, a sentence before and now, and the other pages named', async () => {
    const things = [
      { op: 'add', page: 'npcs', head: 'Elders', lines: [] }, { op: 'add', page: 'npcs', head: 'Elders', name: 'Ada', lines: [{ now: 'Smith' }] },
      { op: 'change', page: 'npcs', name: 'Bo', lines: [{ label: 'Ties', was: 'Ada' }, { label: 'Ties', was: 'Cy' }] }, { op: 'change', page: 'npcs', name: 'Bo', also: ['overview', 'power'], lines: [{ was: 'Safe.', now: 'Dangerous.' }] },
      { op: 'change', page: 'npcs', head: 'NPCs', also: ['power'], lines: [{ now: 'New.' }] },
    ];
    await draw({ save: save() }, [entry(at(2, 1, 1), [add('person', 'Ada')], { more: { changed: [{ page: 'npcs', n: 4 }] }, things })]);
    await pick('Show');
    expect([...document.querySelectorAll('.lk-changes-more p')].map((p) => p.textContent)).toEqual(['Elders: Ada Added', 'Smith',
      'Bo', 'Ties, removed: Ada, Cy', 'Before: Safe.', 'Now: Dangerous. Also on Overview and Power', 'Also on Power', 'Added: New.']);
  });
  it('the other page behind the line it prints, one label over several lines, a label that changed, a name that changed, and what is missing', async () => {
    const things = [
      { op: 'change', page: 'economics', head: 'Power of trade', lines: [{ was: 'Trade', now: 'Power of trade' }, { label: 'Food', was: 'Secure', now: 'Low', also: ['power'] }, { was: 'Outputs', now: 'Normally yields', said: 'Honey, Wax' }] },
      { op: 'change', page: 'crisis', name: 'Famine', lines: [{ label: 'Stakes', was: 'The Artisans gain: they sell' }, { label: 'Stakes', was: 'Religion loses: it gives' }, { label: 'Usual in a city, missing here', now: 'Information.' }, { was: 'Ada, the smith', now: 'Bo, the miller' }, { label: 'Stakes', was: 'The Manor is split: it gives', now: 'The Quiet Hands are split: they give' }] },
      { op: 'change', page: 'crisis', name: 'The well is dry this year.', lines: [{ was: 'The well is low this year.', now: 'The well is dry this year.', also: ['power'] }] },
    ];
    await draw({ save: save() }, [entry(at(2, 1, 1), [add('person', 'Ada')], { more: { changed: [{ page: 'crisis', n: 4 }] }, things })]);
    await pick('Show');
    expect([...document.querySelectorAll('.lk-changes-more p')].map((p) => p.textContent)).toEqual(['Famine', 'Stakes, removed:', 'The Artisans gain: they sell', 'Religion loses: it gives', 'Added: Usual in a city, missing here: Information.', 'Before: Ada, the smith', 'Now: Bo, the miller', 'Stakes:', 'Before: The Manor is split: it gives', 'Now: The Quiet Hands are split: they give',
      'The well is dry this year. Also on Power', 'Before: The well is low this year.',
      'Trade, now Power of trade', 'Food: Secure, now Low, also on Power', 'Outputs, now Normally yields: Honey, Wax']);
  });
  it('what it opens to could not be read: it says so and reads it when asked again', async () => {
    await draw({ save: save() });
    table.fail = 1;
    await pick('Show');
    expect(screen.getByRole('status').textContent).toContain('The Chronicle did not load.');
    await pick('Try again');
    expect(document.querySelector('.lk-changes-more')?.textContent).toContain('Backs: Religion');
  });
  it('each press is counted by what it does, the kind by its own code, and nothing of the settlement with it', async () => {
    const many = Array.from({ length: PAGE_SIZE }, (_, i) => entry(at(4, 1, i % 60), [add('institution', `Mill ${i}`)]));
    await draw({ save: save() }, [...LOG(), ...many]);
    expect(table.counted).toEqual([]);
    const show = () => screen.getAllByRole('button', { name: 'Show' })[0];
    await press(show());
    await pick('Hide');
    await press(/** @type {Element} */ (document.querySelector('.lk-changes-page [data-entity-type][aria-label="Go to Ada Kern"]')));
    await pick('Show older changes');
    expect(table.counted).toEqual([['chronicle', 'open'], ['chronicle', 'close'], ['chronicle', 'go'], ['chronicle', 'older']]);
    table.counted = [];
    await pick('NPCs');
    await pick('NPCs');
    await pick('All');
    await pick('All');
    expect(table.counted).toEqual([['chronicle', 'kind', { part: 'people' }], ['chronicle', 'clear']]);
    table.counted = [];
    await range('From', '2026-12-02');
    await range('From', '2026-12-05');
    await act(async () => { fireEvent.blur(screen.getByLabelText('From')); });
    await range('To', '2026-12-05');
    expect(table.counted).toEqual([['chronicle', 'dates'], ['chronicle', 'dates']]);
  });
  it('the old list of play stands beneath only where it holds something', async () => {
    await draw({ save: save() });
    expect(document.querySelectorAll('.lk-chronicle-page')).toHaveLength(0); // anchored: the same page with an event, below
    cleanup();
    await draw({ save: save(), played: <ChronicleTab entries={[{ id: 'p', title: 'mine_cleared', summary: 'The party cleared the flooded mine.', source: 'party' }]} /> });
    expect(await screen.findByText('The party cleared the flooded mine.')).toBeTruthy();
  });
});

describe('the sentences, letter for letter', () => {
  const p = (/** @type {string} */ act, /** @type {string} */ of, /** @type {any} */ rest = {}) => ({ act, of, ...rest });
  const taken = new Date(2026, 11, 24, 14, 20).toISOString();
  /** @type {Array<[string, any[], any?]>} */
  const SAID = [
    ['Created the settlement.', [p('add', 'settlement')]], ['Changed the settlement.', [p('change', 'settlement')]],
    ['Added Mill, Blacksmith and Chapel.', [add('institution', 'Mill'), add('institution', 'Blacksmith'), add('institution', 'Chapel')]],
    ['Added Mill and Blacksmith, removed Alehouse.', [add('institution', 'Mill'), add('institution', 'Blacksmith'), p('remove', 'institution', { name: 'Alehouse' })]],
    ['Changed what Mill backs.', [p('change', 'backs', { name: 'Mill' })]], ['Put back what Mill backed at first.', [p('restore', 'backs', { name: 'Mill' })]],
    ['Added grain to the exports.', [add('export', 'grain')]], ['Removed salt from the imports.', [p('remove', 'import', { name: 'salt' })]],
    ['Added the crises Famine and Plague.', [add('crisis', 'Famine'), add('crisis', 'Plague')]], ['Removed the crisis Famine.', [p('remove', 'crisis', { name: 'Famine' })]],
    ['Renamed Elders to The Grey Table.', [p('rename', 'power', { was: 'Elders', name: 'The Grey Table' })]],
    ['Renamed Town Council to The Nine.', [p('rename', 'government', { was: 'Town Council', name: 'The Nine' })]],
    ['Changed who rules from Elders to Merchants.', [p('choose', 'ruler', { was: 'Elders', name: 'Merchants' })]], ['Chose Merchants to rule.', [p('choose', 'ruler', { name: 'Merchants' })]],
    ['Changed the government from Elders to Merchant Council.', [p('choose', 'government', { was: 'Elders', name: 'Merchant Council' })]],
    ['Renamed Josefine Kern to Ada Kern.', [p('rename', 'person', { was: 'Josefine Kern', name: 'Ada Kern' })]], ['Changed Josefine Kern.', [p('change', 'person', { name: 'Josefine Kern' })]],
    ['Added the tie between A and B.', [p('add', 'tie', { name: 'A', other: 'B' })]], ['Changed the conflict between A and B.', [p('change', 'conflict', { name: 'A', other: 'B' })]],
    ['Changed the words on Josefine Kern.', [p('change', 'words', { on: 'card', name: 'Josefine Kern' })]], ['Changed the words in Daily life.', [p('change', 'words', { on: 'place', name: 'Daily life' })]],
    ['Restored the original words on Josefine Kern.', [p('restore', 'words', { on: 'card', name: 'Josefine Kern' })]], ['Deleted the words on Josefine Kern.', [p('remove', 'words', { on: 'card', name: 'Josefine Kern' })]],
    ['Renamed the settlement from Cnocby to Cnocmor.', [p('rename', 'town', { was: 'Cnocby', name: 'Cnocmor' })]],
    ['Changed the enhancement instructions.', [p('change', 'notes', { fields: ['aiGuidance'] })]], ['Changed the GM notes and the enhancement instructions.', [p('change', 'notes', { fields: ['aiGuidance', 'dmNotes'] })]],
    ['Added a rumour.', [p('add', 'rumour', { n: 1 })]], ['Changed a rumour.', [p('change', 'rumour', { n: 1 })]], ['Removed a rumour.', [p('remove', 'rumour', { n: 1 })]],
    ['Removed the event The Great Fire.', [p('remove', 'event', { name: 'The Great Fire' })]], ['Removed the tension Crime wave.', [p('remove', 'tension', { name: 'Crime wave' })]],
    ['Changed the size from Village to City and the population from 90 to 9,000.', [p('change', 'population', { was: '90', name: '9,000' }), p('change', 'size', { was: 'Village', name: 'City' })]],
    ['Added Iron ore deposits to the resources.', [add('resource', 'Iron ore deposits')]], ['Added Iron ore deposits to the resources as abundant.', [add('resource', 'Iron ore deposits', { other: 'abundant' })]], ['Changed Iron ore deposits from available to depleted.', [p('change', 'resource', { name: 'Iron ore deposits', was: 'there', other: 'depleted' })]],
    ['Hid A, B and C from readers.', ['A', 'B', 'C'].map((name) => p('hide', 'eye', { name }))], ['Showed A to readers.', [p('show', 'eye', { name: 'A' })]],
    ['Hid Fridwald\u2019s secret from readers.', [p('hide', 'eye', { name: 'Fridwald', how: 'secret' })]], ['Hid a rumour from readers.', [p('hide', 'eye', { how: 'rumour' })]],
    ['Shared the settlement in the Gallery.', [p('add', 'share', { how: 'public' })]], ['Shared the settlement by private link.', [p('add', 'share', { how: 'private' })]],
    ['Updated the shared page.', [p('change', 'share')]], ['Stopped sharing the settlement.', [p('remove', 'share')]], ['Changed who can see it from Public to Private.', [p('change', 'way', { was: 'Public', name: 'Private' })]],
    ['Made a new link. The old one no longer works.', [p('again', 'share')]],
    ['Turned on \u201cHide all secrets\u201d.', [p('on', 'switch', { how: 'secrets' })]], ['Turned off \u201cHide all secrets\u201d.', [p('off', 'switch', { how: 'secrets' })]],
    ['Turned on \u201cLet others import a copy\u201d.', [p('on', 'switch', { how: 'import' })]], ['Turned off \u201cLet others import a copy\u201d.', [p('off', 'switch', { how: 'import' })]], ['Shared the enhancement with readers.', [p('on', 'switch', { how: 'narration' })]],
    ['Changed the title and the summary on the shared page.', [p('change', 'field', { how: 'title' }), p('change', 'field', { how: 'summary' })]],
    ['Added a cover image.', [p('add', 'cover')]], ['Replaced the cover image.', [p('change', 'cover')]], ['Removed the cover image.', [p('remove', 'cover')]],
    ['Added to the campaign The Vale.', [add('campaign', 'The Vale')]], ['Moved from the campaign The Vale to The Reach.', [p('change', 'campaign', { was: 'The Vale', name: 'The Reach' })]],
    ['Removed from the campaign The Vale.', [p('remove', 'campaign', { name: 'The Vale' })]], ['Removed from the campaign The Vale, which was deleted.', [p('remove', 'campaign', { name: 'The Vale', how: 'deleted' })]],
    ['The campaign The Vale is now called The Reach.', [p('rename', 'campaign', { was: 'The Vale', name: 'The Reach' })]],
    ['Removed the neighbour link to Cnocby, which was deleted.', [p('remove', 'link', { name: 'Cnocby' })]], ['Reactivated the settlement.', [p('add', 'reactivated')]], ['Destroyed the settlement.', [p('remove', 'destroyed')]],
    ['Enhanced the settlement.', [p('add', 'narration')]], ['Enhanced the settlement again.', [p('again', 'narration')]], ['Removed the enhancement.', [p('remove', 'narration')]],
    ['Took a snapshot.', [p('add', 'snapshot')]], ['Took the snapshot \u201cBefore the siege\u201d.', [p('add', 'snapshot', { name: 'Before the siege' })]],
    ['Named the snapshot of 24 December 2026, 14:20 \u201cBefore the siege\u201d.', [p('rename', 'snapshot', { taken, name: 'Before the siege' })]],
    ['Restored the snapshot \u201cBefore the siege\u201d.', [p('restore', 'version', { name: 'Before the siege' })]], ['Restored the version of 24 December 2026, 14:20.', [p('restore', 'version', { taken })]],
    ['Undone: removed Josefine Kern.', [p('remove', 'person', { name: 'Josefine Kern' })], { by: 'undo' }], ['Redone: removed Josefine Kern.', [p('remove', 'person', { name: 'Josefine Kern' })], { by: 'redo' }],
  ];
  for (const [says, acts, rest] of SAID) it(says, () => { expect(sentenceText({ acts, ...rest })).toBe(says); });
});
