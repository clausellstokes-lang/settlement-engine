/** @vitest-environment jsdom */
/**
 * listsInOrder.test.jsx: THE LISTS OF A SETTLEMENT'S PAGE IN THE ORDER THEY PRINT (LISTS 2; the owner, 02:25 UTC on
 * 2026-12-22: "make sure where appropriate all default lists are grouped where appropriate, those groups are alphabetically
 * sorted where appropriate, and the objects in those groups, where appropriate are also alphabetically sorted"). One case a
 * part: a record whose lists stand in another order is drawn, and the printed names are read in the order printed. The
 * record handed in is frozen, so a sort of the record itself throws.
 */
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import React from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { useStore } from '../../src/store/index.js';
import { compareNames } from '../../src/design/organic/lookOrder.js';
import NPCsTab from '../../src/components/new/tabs/NPCsTab.jsx';
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { ServicesTab } from '../../src/components/new/tabs/ServicesTab.jsx';
import RelationshipsTab from '../../src/components/new/tabs/RelationshipsTab.jsx';

const EMPTY = { campaigns: [], savedSettlements: [] };
beforeEach(() => { act(() => { useStore.setState(EMPTY); }); });
afterEach(() => { cleanup(); });

/** The record, frozen through and through. */
const frozen = (v) => { if (v && typeof v === 'object' && !Object.isFrozen(v)) { Object.freeze(v); Object.values(v).forEach(frozen); } return v; };
const draw = (el) => render(<React.Suspense fallback={null}>{el}</React.Suspense>).container;
const words = (root, sel) => [...root.querySelectorAll(sel)].map((n) => n.textContent.replace(/\s+/g, ' ').trim());
/** The places the names stand at in the text, each found, as a list that must only rise. */
const inOrder = (text, names) => {
  const at = names.map((n) => text.indexOf(n));
  expect(at, `${names.join(' / ')} in "${text.slice(0, 400)}"`).not.toContain(-1);
  expect(names.map((n, i) => [at[i], n]).sort((a, b) => a[0] - b[0]).map(([, n]) => n)).toEqual(names);
};

describe('Part 6: NPCs', () => {
  test("a card's own ties, then the ties held to them, each run by kind and then by name; the people served by name alone A to Z", () => {
    const own = (kind, name, i) => ({ type: 'ally', typeName: kind, from: 'npc_a', to: `o${i}`, npc1Name: 'Ada', npc2Name: name });
    const held = (kind, name, i) => ({ type: 'ally', typeName: kind, from: `h${i}`, to: 'npc_a', npc1Name: name, npc2Name: 'Ada' });
    const town = frozen({ id: 's', name: 'Mirefield', tier: 'town',
      relationships: [own('Rival', 'Bo', 1), own('Friend', 'Zoe', 2), own('Friend', 'Cy', 3), held('Mentor', 'Tam', 1), held('Debtor', 'Uma', 2), held('Debtor', 'Lea', 3)],
      npcs: [{ id: 'npc_a', name: 'Ada', role: 'Smith', category: 'economy', goal: { short: 'To prosper' } }, { name: 'Wren' }, { name: 'Hob' }] });
    const ties = words(draw(<NPCsTab npcs={town.npcs} settlement={town} />), '[data-testid="npc-card-ties"] [data-tie-direction]');
    expect(ties.map((t) => ['Cy', 'Zoe', 'Bo', 'Lea', 'Uma', 'Tam'].find((n) => t.includes(n)))).toEqual(['Cy', 'Zoe', 'Bo', 'Lea', 'Uma', 'Tam']);
    cleanup();
    expect(words(draw(<NPCsTab npcs={town.npcs} settlement={town} publicDossier />), '.lk-people-person .lk-entry__name').filter((n) => n === 'Hob' || n === 'Wren')).toEqual(['Hob', 'Wren']);
  });
});

describe('Part 8: Institutions and Services', () => {
  const row = (name) => ({ name, institution: 'Blacksmith', desc: '' });
  const NAMES = ['Wizard work', 'Arms repair', 'Tool sharpening', 'Farm tool repair', 'Dream parlors (high magic)'];
  const town = frozen({ id: 's', name: 'Mirefield', tier: 'town', npcs: [], institutions: [{ name: 'Blacksmith', category: 'Crafts' }],
    availableServices: { equipment: NAMES.map(row) } });
  test('the services of a house, and of a category, A to Z by the name printed', () => {
    const house = words(draw(<InstitutionsTab settlement={town} />), '[data-testid="institution-services"] .lk-houses-name').map((w) => w.replace(/,$/, ''));
    expect(house).toHaveLength(NAMES.length);
    expect(house).toEqual([...house].sort(compareNames));
    cleanup();
    const bill = words(draw(<ServicesTab services={town.availableServices} settlement={town} narrativeNote={null} />), '.lk-services-entry .lk-entry__name');
    expect(bill).toHaveLength(NAMES.length);
    expect(bill).toEqual([...bill].sort(compareNames));
  });
});

describe('Part 7: Relationships', () => {
  const tie = (typeName, a, b, type = 'ally') => ({ type, typeName, npc1Name: a, npc2Name: b });
  const town = frozen({
    id: 's', name: 'Mirefield', tier: 'town', npcs: [],
    neighbourNetwork: [
      { id: 'n1', neighbourName: 'Wick', relationshipType: 'rival' }, { id: 'n2', neighbourName: 'Dulwich', relationshipType: 'rival' },
      { id: 'n3', neighbourName: 'Yarrow', relationshipType: 'allied', tradeGoods: ['Wool', 'Amber', 'Salt'],
        npcConnections: [{ primaryNPCName: 'Oren Vask', neighbourNPCName: 'Bo' }, { primaryNPCName: 'Ada Pell', neighbourNPCName: 'Cy' }] },
    ],
    interSettlementRelationships: [
      { npcName: 'Tam', partnerName: 'P1', partnerSettlement: 'Wick', relType: 'rival' }, { npcName: 'Nell', partnerName: 'P2', partnerSettlement: 'Wick', relType: 'rival' },
      { npcName: 'Zed', partnerName: 'P3', partnerSettlement: 'Yarrow', relType: 'ally' },
    ],
    relationships: [tie('Old grudge', 'Una', 'Bea', 'rival'), tie('Friendship', 'Pim', 'Zoe'), tie('Friendship', 'Pim', 'Ann'), tie('Friendship', 'Ivo', 'Lea')],
    conflicts: [
      { intensity: 'low', parties: ['Bakers', 'Smiths'] }, { intensity: 'moderate', parties: ['Weavers', 'Dyers'] },
      { intensity: 'high', parties: ['Temple', 'Watch'] }, { intensity: 'moderate', parties: ['Carters', 'Dyers'] }, { intensity: 'high', parties: ['Council', 'Watch'] },
    ],
  });
  test('each list by the kind it prints, then by name; the conflicts worst first; the filters A to Z after the choice that takes all', () => {
    const c = draw(<RelationshipsTab settlement={town} />);
    const text = (sel) => words(c, sel).join(' | ');
    inOrder(text('.lk-relationships-neighbour'), ['Yarrow', 'Dulwich', 'Wick']);
    inOrder(text('.lk-relationships-neighbour'), ['Ada Pell', 'Oren Vask', 'Amber', 'Salt', 'Wool']);
    inOrder(text('.lk-relationships-contact'), ['Zed', 'Nell', 'Tam']);
    expect(words(c, '.lk-relationships-tie').map((t) => ['Ivo', 'Ann', 'Zoe', 'Una'].find((n) => t.includes(n)))).toEqual(['Ivo', 'Ann', 'Zoe', 'Una']);
    expect(words(c, '.lk-relationships-conflict').map((t) => t.match(/Council|Temple|Carters|Weavers|Bakers/)?.[0])).toEqual(['Council', 'Temple', 'Carters', 'Weavers', 'Bakers']);
    const [types, from] = [...c.querySelectorAll('.lk-relationships-filters')].map((p) => words(p, 'button, [role="button"]'));
    expect(types).toEqual(['All (4)', 'Allies (3)', 'Rivals (1)']);
    expect(from).toEqual(['All settlements', 'Dulwich', 'Mirefield', 'Wick', 'Yarrow']);
  });
});
