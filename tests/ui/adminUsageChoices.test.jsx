/**
 * @vitest-environment jsdom
 *
 * tests/ui/adminUsageChoices.test.jsx - the developer page on what people choose: the combinations and the column
 * "Chosen by hand" on "Forged", the tab "Suggestions" with its lines in words and "Added and removed", the tab "Balance", what is changed
 * in a settlement itself on "What people do", and a plain name for each job of the database.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';

vi.mock('../../src/lib/supabase.js', () => ({ supabase: { functions: { invoke: vi.fn() } } }));
vi.mock('../../src/lib/suggestionWords.js', () => ({
  suggestionWords: async () => new Map([['abc123', { words: 'The mill burnt down in the night.', field: 'plot_hook' }]]),
}));

import { supabase } from '../../src/lib/supabase.js';
import UsagePage from '../../src/components/admin/usage/UsagePage.jsx';
import { codeOf, pickedNames } from '../../src/components/admin/usage/pickedNames.js';
import { ALL_CATALOG_NAMES } from '../../src/domain/institutions/institutionCategory.js';
import { NO_DEVICE } from '../../src/components/admin/usage/notes.js';
import { BALANCE_NAMES, hasJobName, jobName, valueName } from '../../src/components/admin/usage/valueNames.js';
import { ARCHETYPE_LABEL } from '../../src/components/new/tabs/powerView.js';
import { FOOD_SECURITY_BANDS, LEGITIMACY_BANDS, READINESS_BANDS } from '../../src/data/bandLadders.js';
import { STRESS_TYPE_MAP } from '../../src/data/stressTypes.js';
import { crisisNamePrinted } from '../../src/domain/display/crisisNamePrinted.js';
import { statusCase } from '../../src/domain/display/labelCase.js';
import { SAFETY_RUNG } from '../../src/domain/display/safetyShown.js';
import { foodWordPrinted } from '../../src/domain/display/townText.js';
import { BALANCE_VALUES } from '../../src/lib/forgedValues.js';
import { PART_KINDS } from '../../src/domain/editKit/partFields.js';
import { asCode } from '../../src/lib/suggestionTally.js';
import { partCode } from '../../src/lib/usageReasons.js';
import { USAGE_CODES } from '../../src/lib/usageCodes.js';
import { TOWN_PAGE_WORDS } from '../../src/copy/townPages.js';
import { KIND_WORDS } from '../../src/components/changeLog/changeLogWords.js';

const ANSWERS = {
  versions: [{ version: 'aaaaaaaaaa', first_seen: '2026-12-20T06:00:00Z', visits: 12 }],
  forged: [
    { field: 'size', value: 'thorp', n: 30 }, { field: 'size', value: 'city', n: 10 }, { field: 'culture', value: 'norse', n: 40 },
    { field: 'population', value: 'hamlet_lt100', n: 40 }, { field: 'age', value: '50_to_199', n: 40 },
  ],
  chosen: [{ field: 'size', value: 'thorp', n: 12 }],
  combos: [
    { size: 'thorp', culture: 'norse', terrain: null, trade_route: 'mountain_pass', crisis: 'famine+plague_onset', n: 9 },
    { size: 'city', culture: 'norse', terrain: 'hills', trade_route: 'road', crisis: 'none', n: 4 }, { code: 'few', n: null },
  ],
  suggestions: [{ field: 'plot_hook', offered: 20, kept: 5, own: 2, unchanged: 12, cancelled: 1 }, { field: 'few', offered: null, kept: null, own: null, unchanged: null, cancelled: null }],
  lines: [{ line: 'abc123', shown: 15, tried: 6, kept: 4 }, { line: 'zzz999', shown: 7, tried: 1, kept: 0 }, { line: 'yyy888', shown: 5, tried: 1, kept: 1 }],
  picks: [
    { kind: 'institution', name: codeOf(ALL_CATALOG_NAMES[0]), added: 8, removed: 3 }, { kind: 'crisis', name: 'famine_', added: 6, removed: 0 },
    { kind: 'institution', name: 'other', added: 3, removed: 1 }, { kind: 'institution', name: 'a_name_nobody_knows', added: 4, removed: 0 }, { kind: 'few', name: 'few', added: null, removed: null },
  ],
};
const invoke = supabase.functions.invoke;
const asks = (report) => invoke.mock.calls.map(([, { body }]) => body).filter((b) => b.report === report);
const press = (name) => act(async () => { fireEvent.click(screen.getByRole('button', { name })); });
const cells = (table) => within(screen.getByRole('table', { name: table })).getAllByRole('row').slice(1).map((r) => within(r).getAllByRole('cell').map((c) => c.textContent));
let answers = ANSWERS;

async function open(tab) {
  await act(async () => { render(<UsagePage />); });
  await press(tab);
}

beforeEach(() => {
  answers = ANSWERS;
  invoke.mockReset();
  invoke.mockImplementation(async (_fn, { body }) => ({ data: { rows: answers[body.report === 'suggestions' && body.filter.field ? 'lines' : body.report] || [] }, error: null }));
});
afterEach(cleanup);

describe('"Forged": what goes together, and what was chosen', () => {
  test('the combinations stand first by size, terrain, culture, trade route and crisis, a setting left alone in words', async () => {
    await open('Forged');
    expect(asks('combos').map((b) => b.filter)).toEqual([{ account: null, device: null, version: null, staff: false, fields: ['size', 'terrain', 'culture', 'trade_route', 'crisis'], way: 'out' }]);
    expect(cells('Most common combinations')).toEqual([
      ['Thorpe', 'Left to the forge', 'Norse', 'Mountain pass', 'Famine, Disease outbreak', '9'],
      ['City', 'Hills', 'Norse', 'Road', 'None', '4'],
      ['Fewer than three people', '–', '–', '–', '–', '–'],
    ]);
    expect(screen.getAllByText((t) => t.startsWith(NO_DEVICE))).toHaveLength(1);
  });

  test('a tick for each of the twelve settings and the two ways are asked for; the last tick stays', async () => {
    await open('Forged');
    const ticks = within(screen.getByRole('group', { name: 'Settings put together' })).getAllByRole('checkbox');
    expect(ticks.map((t) => t.getAttribute('aria-label'))).toEqual(['Size', 'Terrain', 'Culture', 'Trade route', 'Crisis', 'Regional threat', 'Magic', 'Priorities', 'Age', 'Themes', 'Neighbour', 'Nearby resources']);
    await press('What people chose');
    expect(asks('combos').at(-1).filter).toMatchObject({ way: 'chosen' });
    for (const t of ['Terrain', 'Culture', 'Trade route', 'Crisis', 'Size']) await act(async () => { fireEvent.click(screen.getByRole('checkbox', { name: t })); });
    expect(asks('combos').at(-1).filter).toMatchObject({ fields: ['size'], way: 'chosen' });
    expect(screen.getByRole('checkbox', { name: 'Size' }).checked).toBe(true);
    await act(async () => { fireEvent.click(screen.getByRole('checkbox', { name: 'Themes' })); });
    expect(asks('combos').at(-1).filter.fields).toEqual(['size', 'content']);
  });

  test('a single table says how many were chosen by hand; nought is said only where nothing was folded away', async () => {
    await open('Forged');
    expect(cells('Size')).toEqual([['Thorpe', '30', '75%', '12'], ['City', '10', '25%', '0']]);
    expect(cells('Age')).toEqual([['50 to 199 years', '40', '100%', '0']]);
    // nobody chooses a band of population: the column is not there
    expect(cells('Population')).toEqual([['Under 100', '40', '100%']]);
    cleanup();
    answers = { ...ANSWERS, chosen: [...ANSWERS.chosen, { field: 'few', value: 'few', n: null }] };
    await open('Forged');
    expect(cells('Size')).toEqual([['Thorpe', '30', '75%', '12'], ['City', '10', '25%', '–']]);
  });

  test('a device and a version reach the chosen column and not the combinations; a change of the bar leaves the ticks', async () => {
    await open('Forged');
    await act(async () => { fireEvent.click(screen.getByRole('checkbox', { name: 'Crisis' })); });
    await act(async () => { fireEvent.change(screen.getByLabelText('Version'), { target: { value: 'aaaaaaaaaa' } }); });
    await act(async () => { fireEvent.click(screen.getByRole('checkbox', { name: 'Phone' })); });
    await act(async () => { fireEvent.click(screen.getByRole('checkbox', { name: 'Wanderer' })); });
    expect(asks('chosen').at(-1).filter).toMatchObject({ account: ['free'], device: ['phone'], version: 'aaaaaaaaaa' });
    expect(asks('combos').at(-1).filter).toMatchObject({ account: ['free'], device: null, version: null, fields: ['size', 'terrain', 'culture', 'trade_route'] });
    expect(screen.getByRole('checkbox', { name: 'Crisis' }).checked).toBe(false);
  });
});

describe('"Suggestions"', () => {
  test('each field with its counts and shares; the row of few people opens nothing', async () => {
    await open('Suggestions');
    expect(cells('Suggestions')).toEqual([['Plot hook', '20', '5 (25%)', '2 (10%)', '12 (60%)', '1 (5.0%)'], ['Fewer than three people', '–', '–', '–', '–', '–']]);
    expect(screen.queryByRole('button', { name: 'Fewer than three people' })).toBeNull();
    expect(screen.getAllByText((t) => t.startsWith(NO_DEVICE))).toHaveLength(1);
  });

  test('a press on a field opens its lines in words; codes without words stand together as composed by the forge', async () => {
    await open('Suggestions');
    await press('Plot hook');
    expect(asks('suggestions').at(-1).filter).toMatchObject({ field: 'plot_hook', device: null, version: null });
    expect(cells('Plot hook')).toEqual([['The mill burnt down in the night.', '15', '6', '4'], ['Composed by the forge', '12', '2', '1']]);
    // anchored: the lines stand in the table read above
    expect(document.body.textContent).not.toMatch(/abc123|zzz999|yyy888/);
  });

  test('added and removed, by kind and by the site\'s own name; what the catalogue does not know is "Other"', async () => {
    await open('Suggestions');
    const first = pickedNames().get(`institution:${codeOf(ALL_CATALOG_NAMES[0])}`);
    expect(first).toBeTruthy();
    expect(cells('Added and removed')).toEqual([
      ['Crisis', 'Famine', '6', '0'], ['Institution', first, '8', '3'], ['Institution', 'Other', '7', '1'], ['Fewer than three people', '–', '–', '–'],
    ]);
    // the few stand last whichever way a head is pressed
    for (const head of ['Kind ↑', 'Name', 'Name ↑']) {
      await act(async () => { fireEvent.click(within(screen.getByRole('table', { name: 'Added and removed' })).getByRole('button', { name: head })); });
      expect(cells('Added and removed').at(-1)[0], head).toBe('Fewer than three people');
    }
  });

  test('a size and a culture reach both reports', async () => {
    await open('Suggestions');
    await act(async () => { fireEvent.change(screen.getByLabelText('Size'), { target: { value: 'thorp' } }); });
    await act(async () => { fireEvent.change(screen.getByLabelText('Culture'), { target: { value: 'norse' } }); });
    for (const report of ['suggestions', 'picks']) expect(asks(report).at(-1).filter, report).toEqual({ account: null, device: null, version: null, staff: false, size: 'thorp', culture: 'norse' });
    expect(within(screen.getByLabelText('Size')).getByRole('option', { name: 'Thorpe' })).toBeTruthy();
  });

  test('a refused read is shown and never drawn as an empty table', async () => {
    invoke.mockImplementation(async (_fn, { body }) => ({ data: body.report === 'picks' ? { error: 'Admin action failed' } : { rows: answers[body.report] || [] }, error: null }));
    await open('Suggestions');
    expect(within(screen.getByRole('region', { name: 'Added and removed' })).getByRole('alert').textContent).toBe('This report did not load. Press “Reload”.');
  });
});

describe('"Balance"', () => {
  const STANDS = [
    { field: 'conflicts', value: '6_or_more', n: 2 }, { field: 'conflicts', value: 'none', n: 6 }, { field: 'dearer', value: '50_or_more', n: 5 }, { field: 'dearer', value: 'under_10', n: 2 },
    { field: 'dearer', value: 'other', n: 1 }, { field: 'unity', value: 'gains', n: 3 }, { field: 'unity', value: 'loses', n: 5 }, { field: 'few', value: 'few', n: null },
  ];
  const chosen = (label, value) => act(async () => { fireEvent.change(screen.getByLabelText(label), { target: { value } }); });

  test('a table for each field in its order, the values from low to high, with their share', async () => {
    answers = { ...ANSWERS, balance: STANDS };
    await open('Balance');
    expect(screen.getByTestId('usage-tab-balance').textContent).toMatch(/^How the settlements people forge and change turn out\. Each forging and each Save on a “Change” page counts once under every heading\./); // RE-AIMED 2026-12-25 (SAMPLE WORDS I9): the sentence on forgings from a sample left with them
    expect(screen.getAllByRole('table').map((t) => t.getAttribute('aria-label'))).toEqual(['Share of prices above the usual', 'Its people’s unity', 'Conflicts between powers']);
    expect(cells('Share of prices above the usual')).toEqual([['Under 10%', '2', '25%'], ['Half or more', '5', '63%'], ['Other', '1', '13%']]);
    expect(cells('Its people’s unity')).toEqual([['Loses by it', '5', '63%'], ['Gains by it', '3', '38%']]);
    expect(cells('Conflicts between powers')).toEqual([['None', '6', '75%'], ['6 or more', '2', '25%']]);
    expect(screen.getAllByText((t) => t.startsWith('The device and version filters do not reach these tables.') && t.includes('fewer than three people'))).toHaveLength(1);
  });

  test('its three choices, in words, reach the report alone; the bar\'s device and version do not', async () => {
    answers = { ...ANSWERS, balance: STANDS };
    await open('Balance');
    const said = (label) => within(screen.getByLabelText(label)).getAllByRole('option').map((o) => o.textContent);
    expect(said('Size')).toEqual(['All sizes', 'Thorpe', 'Hamlet', 'Village', 'Town', 'City', 'Metropolis']);
    expect(said('When')).toEqual(['Forged and changed', 'Forged', 'Changed']);
    expect(said('Crisis')).toEqual(['Any', 'None', ...Object.values(STRESS_TYPE_MAP).map((c) => statusCase(crisisNamePrinted(c.label))), 'Several']);
    expect(asks('balance')[0].filter).toEqual({ account: null, device: null, version: null, staff: false });
    await chosen('Size', 'city'); await chosen('Crisis', 'several'); await chosen('When', 'changed');
    await act(async () => { fireEvent.click(screen.getByRole('checkbox', { name: 'Phone' })); });
    expect(asks('balance').at(-1).filter).toEqual({ account: null, device: null, version: null, staff: false, size: 'city', crisis: 'several', moment: 'changed' });
  });

  test('nothing recorded and a refused read are said once', async () => {
    await open('Balance');
    expect(screen.getAllByText('Nothing recorded in this time.')).toHaveLength(1);
    cleanup();
    // the line that warns stands above every tab now, so its own read is answered here as the function answers it
    invoke.mockImplementation(async (_fn, { body }) => ({ data: body.report === 'balance' ? { error: 'Admin action failed' }
      : { rows: [], alert: { over_threshold: false, distinct_signatures: 0, total_events: 0, threshold: 10 }, brokenLastHour: 0 }, error: null }));
    await open('Balance');
    expect(screen.getAllByRole('alert').map((e) => e.textContent)).toEqual(['This report did not load. Press “Reload”.']);
  });

  test('every value reads as its page prints it', () => {
    expect(Object.keys(BALANCE_NAMES)).toEqual(Object.keys(BALANCE_VALUES));
    const held = (field, printed) => expect(new Set(BALANCE_VALUES[field].map((v) => valueName(field, v))), field).toEqual(new Set(printed));
    const labels = (bands) => Object.values(bands).map((b) => b.label);
    held('food', labels(FOOD_SECURITY_BANDS).map((l) => statusCase(foodWordPrinted(l))));
    held('defence', labels(READINESS_BANDS).map(statusCase));
    held('legitimacy', labels(LEGITIMACY_BANDS).map(statusCase));
    held('safety', Object.keys(SAFETY_RUNG).map(statusCase));
    for (const kind of BALANCE_VALUES.strongest) expect(valueName('strongest', kind)).toBe(ARCHETYPE_LABEL[kind]);
    expect(['top_price', 'lead', 'unity', 'stopped', 'cheaper'].map((f) => BALANCE_VALUES[f].map((v) => valueName(f, v)))).toEqual([
      ['Less than usual', 'Usual', 'A quarter more', 'One and a half times', 'Double', 'Triple'], ['Level', 'Slight', 'Clear', 'Far ahead', 'The only one'], ['Loses by it', 'Even', 'Gains by it'],
      ['None', '1', '2', '3 to 5', '6 or more'], ['None', 'Under 10%', '10 to 24%', '25 to 49%', 'Half or more'],
    ]);
  });
});

describe('what is changed in a settlement itself, on "What people do"', () => {
  test('each part with its new values in the order of its page, and the resources by what was done', async () => {
    answers = { ...ANSWERS, place: [
      { part: 'abundant', value: 'iron_deposits', n: 4 }, { part: 'added', value: 'iron_deposits', n: 9 }, { part: 'added', value: 'other', n: 3 }, { part: 'name', value: null, n: 12 }, { part: 'population', value: null, n: 5 },
      { part: 'route', value: 'mountain_pass', n: 4 }, { part: 'size', value: 'thorp', n: 6 }, { part: 'terrain', value: 'hills', n: 7 }, { part: 'threat', value: 'plagued', n: 3 }, { part: 'few', value: 'few', n: null }] };
    await open('What people do');
    expect(cells('Changed in the settlement itself')).toEqual([['Size', 'Thorpe', '6'], ['Terrain', 'Hills', '7'], ['Trade route', 'Mountain pass', '4'], ['Regional threat', 'Embattled region', '3'],
      ['Name', '–', '12'], ['People', '–', '5'], ['Fewer than three people', '–', '–']]);
    expect(cells('Resources changed')).toEqual([['Iron ore deposits', '9', '–', '4', '–'], ['Other', '3', '–', '–', '–']]);
    expect(asks('place').at(-1).filter).toEqual({ account: null, device: null, version: null, staff: false });
  });
});

describe('the jobs of the database', () => {
  test('every job a migration schedules has a plain name', () => {
    const dir = join(process.cwd(), 'supabase/migrations');
    const jobs = new Set(readdirSync(dir).flatMap((f) => [...readFileSync(join(dir, f), 'utf8').matchAll(/cron\.schedule\s*\(\s*'([^']+)'/g)].map((m) => m[1])));
    expect(jobs.size).toBeGreaterThan(20);
    expect([...jobs].filter((job) => !hasJobName(job))).toEqual([]);
  });
});

describe('the names of the fields', () => {
  test('every field of an editing page and of the NPC page reads as words of the page, and two pages never share a name', () => {
    const codes = [...Object.entries(PART_KINDS).flatMap(([kind, k]) => k.fields.map(([field]) => asCode(`${partCode(kind)}_${field}`))),
      ...['role', 'temperament', 'flaw', 'goal-short', 'goal-long', 'secret', 'presentation', 'hook', 'constraint'].map((field) => `npc_${asCode(field)}`), 'rumour_words'];
    expect(codes.length).toBeGreaterThan(35);
    const written = (code) => { const t = code.replace(/_/g, ' '); return t[0].toUpperCase() + t.slice(1); };
    expect(codes.filter((code) => valueName('suggestion', code) === written(code))).toEqual([]);
    const names = codes.filter((code) => code !== 'person_active_constraint').map((code) => valueName('suggestion', code));
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });
});

describe('the names behind the codes of a pick', () => {
  test('every kind has its names, each code as the events write it', () => {
    const names = pickedNames();
    for (const kind of ['institution', 'good', 'crisis', 'government', 'ruler']) expect([...names.keys()].filter((k) => k.startsWith(`${kind}:`)).length, kind).toBeGreaterThan(9);
    for (const key of names.keys()) expect(key).toMatch(/^[a-z]+:[a-z0-9_]{1,64}$/);
    for (const name of ALL_CATALOG_NAMES) expect(names.get(`institution:${codeOf(name)}`), name).toBeTruthy();
    expect(names.get('ruler:organized_crime')).toBe('Organized Crime');
    expect(names.get('government:war_council')).toBe('War Council');
  });
});

describe('a name on the staff page is the name on the site', () => {
  test('the page "Change trade goods", its bookmark line, the Chronicle\'s kinds, and a job said plainly', () => {
    const { tools } = USAGE_CODES;
    expect([tools.town_page.parts.trade, tools.bookmark.acts.town_add_trade]).toEqual([TOWN_PAGE_WORDS.changeTrade, TOWN_PAGE_WORDS.changeTrade]);
    expect(tools.chronicle.parts).toMatchObject(KIND_WORDS);
    expect(KIND_WORDS.people).toBe('NPCs');
    expect(jobName('purge-expired-plan-assets')).toBe('Old frozen settlements and campaigns deleted');
  });
});
