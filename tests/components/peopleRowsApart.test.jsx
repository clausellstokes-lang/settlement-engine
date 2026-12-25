/** @vitest-environment jsdom */
/**
 * peopleRowsApart.test.jsx — R2-CODE-B-5: the people surfaces print two things as two things, and a separator only
 * between two of them. No word changes.
 *
 *   HEADER — the NPCs tab prints no influence tally at all (PAGE-1 CARD, F4, 2026-11-20: the tally counted the stored
 *            `influence` band, a keyword misread at birth); it once printed "1 high influence ·" with nothing after it
 *            (the increment's rpf-hamlet-succession_void-13).
 *   CHIPS  — the card's trait chips are two things: the copied text keeps a space between them ("Flaw: vain
 *            Temperament: clever", never "Flaw: vainTemperament: clever"; the third seat's note).
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false },
}));

import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { useStore } from '../../src/store/index.js';
import { NPCsTab } from '../../src/components/new/tabs/NPCsTab.jsx';
import { NPCInlineCard } from '../../src/components/new/npcComponents.jsx';

const townOf = (npcs) => ({
  id: 'town-1',
  name: 'Testford',
  npcs,
  relationships: [],
  powerStructure: { factions: [{ faction: 'Council', category: 'civic' }], conflicts: [] },
  history: { age: 140, founding: null, historicalCharacter: '', eventsTimeline: [], currentTensions: [], historicalEvents: [] },
});
const person = (id, name, influence) => ({ id, name, role: 'reeve', influence, memberships: [{ power: 'Council', rank: 1 }] });
const headerOf = (npcs) => {
  const town = townOf(npcs);
  const { container } = render(<NPCsTab npcs={town.npcs} settlement={town} narrativeNote={null} />);
  const tally = [...container.querySelectorAll('span')].map((s) => s.textContent).find((t) => /^\d+ (high influence|moderate)/.test(t)) ?? '';
  return { tally, text: container.textContent };
};

beforeEach(() => { useStore.setState({ settlement: null, savedSettlements: [], editMode: false }); });
afterEach(cleanup);

describe('HEADER — no influence tally (PAGE-1 CARD, F4)', () => {
  test('high, moderate or low: the header counts the people and prints no band tally, no dangling separator', () => {
    for (const roster of [
      [person('npc_0', 'Alda Reeve', 'high'), person('npc_1', 'Bran Smith', 'low')],
      [person('npc_0', 'Alda Reeve', 'high'), person('npc_1', 'Bran Smith', 'moderate')],
      [person('npc_1', 'Bran Smith', 'moderate')],
    ]) {
      const { tally, text } = headerOf(roster);
      cleanup();
      const anchor = `NPCs (${roster.length})`; // TABS SWITCH A 1: the head's case, ruled (E-70 point 7 (a))
      expect(text).toContain(anchor);
      expect(tally).toBe('');
      expectAbsentWithAnchor(text, 'high influence', anchor, 'the influence tally');
    }
  });
});

describe('CHIPS — two trait chips are two things', () => {
  const openCard = (npc) => {
    const { container } = render(<NPCInlineCard npc={npc} />);
    fireEvent.click(container.querySelector('button[aria-expanded]'));
    return container.textContent;
  };
  test('a flaw and a temperament: a space the copied text keeps between them', () => {
    const text = openCard({ id: 'npc_0', name: 'Alda Reeve', role: 'reeve', influence: 'low', personality: { flaw: 'vain', dominant: 'clever' } });
    expect(text).toContain('Flaw: vain Temperament: clever');
    expectAbsentWithAnchor(text, 'vainTemperament', 'Flaw: vain', 'two chips run together');
  });
  test('one chip: no space added before it', () => {
    const text = openCard({ id: 'npc_1', name: 'Bran Smith', role: 'smith', influence: 'low', personality: { flaw: 'proud' } });
    expect(text).toContain('Flaw: proud');
    expectAbsentWithAnchor(text, ' Flaw: proud', 'Flaw: proud', 'a space before the first chip');
  });
});

// ── WHO RUNS — the DM view's rows add a person's title only where the person's name does not already carry it (the
// chair's ruling; CENSUS-2 kind d: "Tserenpuntsag Jalayir (the workhouse master), the workhouse master", r2r-metropolis-7).
// The rows are read from a fixed view (the one reader, dmPowerViewOf, is mocked), page and PDF alike. A ruling face stands here
// where it answers to criminals, with its place in the ruling power (the owner's words of 2026-12-25: each fact once), so the
// view's two do; its leader of the criminals is named by the list of the powers, not here.
const DM_VIEW = vi.hoisted(() => ({
  tierNoun: 'city', ruler: 'Town Council',
  rulingThree: [
    { id: 'npc_r1', rank: 1, name: 'Toghan Arlat (the master of granaries)', title: 'the master of granaries', house: null, openPowers: [], lends: [], serves: [], answersTo: { guild: 'Thieves guild', handler: null } },
    { id: 'npc_r2', rank: 2, name: 'Alda Reeve', title: 'the reeve', house: null, openPowers: [], lends: [], serves: [], answersTo: { guild: 'Thieves guild', handler: null } },
  ],
  answers: [{
    guild: 'Thieves guild', boss: { id: 'npc_b', name: 'Orm Lordsson', title: 'Lord' },
    handlers: [{
      id: 'npc_h', name: 'Kunhild Ihle (the pawnbroker)', title: 'the pawnbroker', house: null,
      agents: [
        { id: 'npc_a1', name: 'Tserenpuntsag Jalayir (the workhouse master)', title: 'the workhouse master', house: null, brings: 'coin', tie: null },
        { id: 'npc_a2', name: 'Bran Smith', title: 'the smith', house: null, brings: 'tools', tie: null },
        // a title inside a longer word of the name is not carried by it
        { id: 'npc_a3', name: 'Orm Lordsson', title: 'Lord', house: null, brings: 'silence', tie: null },
      ],
    }],
  }],
  fronts: [], hall: { label: 'The hall', line: 'It keeps its own counsel.' }, boosts: [],
}));
vi.mock('../../src/domain/people/patronage.js', async (orig) => ({ ...(await orig()), dmPowerViewOf: () => DM_VIEW }));
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import { WhoRunsThisTown } from '../../src/pdf/sections/WhoRunsThisTown.jsx';

/** Every string a react-pdf element tree prints, in order (components are not called: their children are walked). */
const pdfText = (node) => (node == null || typeof node === 'boolean' ? '' : typeof node === 'string' || typeof node === 'number' ? String(node)
  : Array.isArray(node) ? node.map(pdfText).join('\n') : pdfText(node.props?.children));

describe('WHO RUNS — a title is added only where the name does not carry it', () => {
  const twice = ['the master of granaries), the master of granaries', 'the pawnbroker), the pawnbroker', 'the workhouse master), the workhouse master'];
  const RECORD = { name: 'Testford', tier: 'city', npcs: [], factions: [], institutions: [] };
  /** Every row as both print it. */
  const ROWS = ['Toghan Arlat (the master of granaries), the head of the Town Council', 'Alda Reeve, the reeve, second in the Town Council', 'through Kunhild Ihle (the pawnbroker)',
    'Tserenpuntsag Jalayir (the workhouse master) · brings coin', 'Bran Smith, the smith · brings tools', 'Orm Lordsson, Lord · brings silence'];
  test('the page: no title printed twice; a title the name lacks still prints', () => {
    const part = render(<PowerTab powerStructure={{ factions: [] }} settlement={RECORD} />).container.querySelector('[data-testid="who-runs-this-town"]');
    const text = String(part?.textContent);
    for (const t of twice) expectAbsentWithAnchor(text, t, 'Tserenpuntsag Jalayir (the workhouse master)', 'a title printed twice');
    for (const row of ROWS) expect(text).toContain(row);
  });
  test('the PDF twin: the same rows', () => {
    const text = pdfText(WhoRunsThisTown({ dm: DM_VIEW, settlement: RECORD }));
    for (const t of twice) expectAbsentWithAnchor(text, t, 'Tserenpuntsag Jalayir (the workhouse master)', 'a title printed twice');
    for (const row of ROWS) expect(text).toContain(row);
  });
});
