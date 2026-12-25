/**
 * tests/ui/heldNamesWhole.test.js: "STILL NAMED ON ..." MEANS THE REMOVED NAME ALONE (the join, 2026-12-25). A person, an institution or a
 * power who still stands and whose longer name holds the removed one ("Ana Maria" for "Ana") is not the removed one.
 */
import { describe, expect, test } from 'vitest';
import { namesTold } from '../../src/components/townPages/heldNames.js';
import { stillNamedLine } from '../../src/copy/townPages.js';

const ana = { id: 'npc.1', name: 'Ana' };
const maria = { id: 'npc.2', name: 'Ana Maria', secret: 'Ana Maria owes the mill.' };
const town = (npcs, history = []) => ({ name: 'Cnocby', institutions: [], powerStructure: { factions: [] }, economicState: {}, npcs, relationships: history });

describe('namesTold matches whole names only', () => {
  test('a longer name that still stands does not say the removed one', () => {
    expect(namesTold(town([ana, maria], [{ words: 'Ana Maria and the miller are at odds.' }]), town([maria], [{ words: 'Ana Maria and the miller are at odds.' }]))).toEqual([]);
  });
  test('the removed name beside the longer one is still found', () => {
    const words = [{ words: 'Ana Maria mourns Ana.' }];
    const told = namesTold(town([ana, maria], words), town([maria], words));
    expect(told).toHaveLength(1);
    expect(told[0]).toBe(stillNamedLine('Ana', ['Relationships']));
  });
});
