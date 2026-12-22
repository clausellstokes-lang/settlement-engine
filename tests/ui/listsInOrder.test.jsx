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
