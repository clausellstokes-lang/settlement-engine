/**
 * houseNamesEntityRefBatch.test.jsx - NAMES BUILD 6, unit 2 (CN-4), batch `src/pdf/primitives/EntityRef.jsx`: A PRINTED
 * LINK TO A HOUSE (a live narrative's entity token, the print's `EntityRef`) NAMES THE HOUSE THROUGH THE DOOR, handed the
 * print's record by its one road (`NotableNPCs.jsx`'s motivation row, through `ProseText`) and nothing else (the chair's N-8
 * point 4 (a) and (b); N-16 point 4 (a)). Handed no record, it prints the label as before.
 *
 * THE DOOR'S TABLE IS PLANTED here (a module mock, never the shipped table): every stored name holds a cell "ZZ <stored
 * name>" in the five and the blend. A town of the six and a record that names no culture print no "ZZ " at all.
 *
 * REDS WHEN: a link to a house, in a town of the five or a blend, prints the seam's label and not the door's; or a town of
 * the six, or a record that names no culture, prints a door cell there; or a link to a faction reads the door.
 */
import { describe, expect, test, vi } from 'vitest';

const FIVE = ['arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe'];
vi.mock('../../src/data/houseNamesByCulture.js', () => {
  /** @param {string} key */
  const rowOf = (key) => Object.fromEntries([...FIVE, 'plain'].map((c) => [c, `ZZ ${key}`]));
  const table = new Proxy({}, {
    get: (_, key) => (typeof key === 'string' ? rowOf(key) : undefined),
    getOwnPropertyDescriptor: (_, key) => (typeof key === 'string' ? { value: rowOf(key), enumerable: false, configurable: true, writable: false } : undefined),
    has: (_, key) => typeof key === 'string',
    ownKeys: () => [],
  });
  return { HOUSE_NAMES_BY_CULTURE: table };
});

const { EntityRef } = await import('../../src/pdf/primitives/EntityRef.jsx');
const { NotableNPCs } = await import('../../src/pdf/sections/NotableNPCs.jsx');

/** Every string an element tree prints, function components called as the print's walk calls them. @param {any} node @returns {string} */
function textOf(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join(' ');
  if (typeof node.type === 'function') return textOf(node.type(node.props));
  return textOf(node.props?.children);
}

const CASES = /** @type {const} */ ([['south_asian', true], ['steppe', true], ['mixed', true], ['germanic', false], ['latin', false], [null, false]]);
/** @param {string | null} culture */
const townOf = (culture) => ({ ...(culture ? { config: { culture } } : {}), institutions: [{ name: 'Druid Circle', category: 'Religious' }] });
const ENTRIES = /** @type {Record<string, { type: string, currentName: string, anchor: string }>} */ ({
  'institution.druid': { type: 'institution', currentName: 'Druid Circle', anchor: 'inst-druid' },
  'faction.guild': { type: 'faction', currentName: 'Druid Circle', anchor: 'fac-guild' },
});
const INDEX = { resolve: (/** @type {string} */ id) => ENTRIES[id] || null };

describe('unit 2, src/pdf/primitives/EntityRef.jsx: a printed link to a house through the door', () => {
  test.each(CASES)('a link to a house, handed a town of culture %s, reads the door (%s)', (culture, door) => {
    const text = textOf(EntityRef({ id: 'institution.druid', index: INDEX, record: townOf(culture) }));
    expect(text).toContain(door ? 'ZZ Druid Circle' : 'Druid circle');
    expect(text.includes('ZZ Druid Circle')).toBe(door);
    // a faction that bears the same words is no house: it never reads the door
    expect(textOf(EntityRef({ id: 'faction.guild', index: INDEX, record: townOf(culture) }))).toBe('Druid Circle');
  });

  test.each(CASES)('a major figure\'s motivation that links a house, in a town of culture %s, reads the door (%s)', (culture, door) => {
    const npc = { id: 'npc.a', name: 'Asha', title: 'Keeper', power: 9, motivation: 'To keep ⟦entity:institution.druid|Druid Circle⟧ whole.' };
    const text = textOf(NotableNPCs({ settlement: townOf(culture), narrativeMode: false, vm: /** @type {never} */ ({ npcs: { sorted: [npc] }, entityIndex: INDEX }) }));
    expect(text).toContain(door ? 'ZZ Druid Circle' : 'Druid circle');
    expect(text.includes('ZZ Druid Circle')).toBe(door);
  });
});
