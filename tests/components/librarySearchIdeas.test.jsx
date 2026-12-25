/** librarySearchIdeas.test.jsx: THE LIBRARY'S SEARCH (SEARCH IDEAS, 2026-12-25): names, sizes, the trade route, people, powers and the crisis, by the words typed, by another word and by an idea; nothing else of a settlement. */
import { beforeAll, describe, expect, test } from 'vitest';
import { applyLibraryFilters } from '../../src/components/library/LibraryToolbar.jsx';
import { loadThemes } from '../../src/domain/search/searchIdeas.js';
import SHELF from '../fixtures/searchIdeas/shelf.json';

beforeAll(loadThemes);
const save = (id, name, more = {}) => ({ id, name, tier: 'town', savedAt: Number(id.slice(1)), settlement: { name, config: { tradeRouteAccess: 'road' }, npcs: [], powerStructure: { factions: [] }, ...more }, ...(more.tier ? { tier: more.tier } : {}) });
const ROWS = [
  save('s1', 'Greymoor', { stress: [{ label: 'Famine' }] }), save('s2', 'Port Hollow', { tier: 'city' }), save('s3', 'Saltquay', { config: { tradeRouteAccess: 'port' } }),
  save('s4', 'Oakfield', { npcs: [{ name: 'Velda Port', secret: 'She stole the harvest.' }] }), save('s5', 'Reedham', { powerStructure: { factions: [{ faction: 'Merchants' }] }, notes: 'famine once' }),
];
const find = (query, more = {}) => applyLibraryFilters(ROWS, { query, ...more }).map((s) => s.name);

describe('the Library', () => {
  test('the crisis a settlement stands under finds it, by its name and by another word', () => {
    expect(find('famine')).toEqual(['Greymoor']);
    expect(find('starvation')).toEqual(['Greymoor']);
  });
  test('the best first: the very word of a name, then the trade route, then a person', () => {
    expect(find('port')).toEqual(['Port Hollow', 'Saltquay', 'Oakfield']);
    expect(find('port', { sort: 'name' }), 'an order a reader chose stays').toEqual(['Oakfield', 'Port Hollow', 'Saltquay']);
  });
  test('an idea leads to it apart, and never among the others', () => {
    const related = find('empty larder', { related: true });
    expect(related).toContain('Greymoor');
    expect(find('empty larder')).not.toContain('Greymoor');
    expect(applyLibraryFilters(ROWS, { related: true }), 'nothing typed, nothing related').toEqual([]);
  });
  test('nothing else is read: no secret, no note', () => {
    expect([...find('stole'), ...find('stole', { related: true })]).toEqual([]);
    expect(find('once')).toEqual([]);
  });
  test('a settlement called by one letter, by a number or a sign is found by just that, and else one letter asks nothing', () => {
    const odd = [save('s1', 'X'), save('s2', '\ud83c\udff0'), save('s3', 'Oakfield')];
    expect(applyLibraryFilters(odd, { query: 'x' }).map((s) => s.name)).toEqual(['X']);
    expect(applyLibraryFilters(odd, { query: '\ud83c\udff0' }).map((s) => s.name)).toEqual(['\ud83c\udff0']);
    expect(applyLibraryFilters(odd, { query: 'o' })).toHaveLength(3);
  });
  test('a power that stands in more than a third of the shelf is found by its own word alone', () => {
    const all = Array.from({ length: 12 }, (_, i) => save(`s${i}`, `Place ${i}`, { powerStructure: { factions: [{ faction: 'Religion' }, ...(i === 3 ? [{ faction: 'Arcane' }] : [])] } }));
    expect(applyLibraryFilters(all, { query: 'church' })).toEqual([]);
    expect(applyLibraryFilters(all, { query: 'religion' })).toHaveLength(12);
    expect(applyLibraryFilters(all, { query: 'wizards' }).map((s) => s.name)).toEqual(['Place 3']);
  });
  test('a destroyed settlement stands under no crisis', () => {
    const gone = { ...ROWS[0], settlement: { ...ROWS[0].settlement, status: 'destroyed' } };
    expect(applyLibraryFilters([gone], { query: 'famine' })).toEqual([]);
  });
  test('two hundred settlements are asked in a moment, and one letter asks nothing', () => {
    const many = Array.from({ length: 200 }, (_, i) => ({ ...SHELF[i % SHELF.length], id: `m${i}` }));
    applyLibraryFilters(many, { query: 'po' });
    const at = performance.now();
    for (const q of ['por', 'port', 'haunted port', 'plague city']) { applyLibraryFilters(many, { query: q }); applyLibraryFilters(many, { query: q, related: true }); }
    expect((performance.now() - at) / 4).toBeLessThan(400); // a guard against a runaway, not a budget
    expect(applyLibraryFilters(many, { query: 'p' })).toHaveLength(200);
  });
});
