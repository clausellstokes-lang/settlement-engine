/**
 * L4 (EDIT TABS 4, by the chair's word of 05:31 UTC on 2026-12-19): THE SERVER'S KINDS AND FIELDS EQUAL THE KIT'S `PART_KINDS`,
 * NAME FOR NAME. A part the kit lets the maker edit is found by the server by the same address, at the same homes, with the same
 * fields, key for key, and an item of a list by the mark of the same words; and the server finds no part the kit does not name.
 * RE-AIMED (259, the chair's named ruling): the kit's `PART_KINDS` (src/domain/editKit/partFields.js) beside the server's one table,
 * `_edit_parts`, read from the newest file that states it (225's two functions before it).
 */
import { describe, test, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { PART_KINDS } from '../../src/domain/editKit/partFields.js';

const DIR = join(__dirname, '..', '..', 'supabase', 'migrations');

/** The server's table, as the newest file that states it lays it down. */
function serverTable() {
  let table = null;
  for (const f of readdirSync(DIR).filter((x) => /^\d+.*\.sql$/.test(x)).sort()) {
    for (const m of readFileSync(join(DIR, f), 'utf8').matchAll(/^create or replace function public\._edit_parts\(\)[\s\S]*?\$\$\s*select '([\s\S]*?)'::jsonb;\s*\$\$;/gm)) table = JSON.parse(m[1]);
  }
  expect(table, 'the server\'s table').toBeTruthy();
  return table;
}

/** The server's kinds, and the kit's, in the same terms. An item's `mark` is what each marks one same item by. */
const SAMPLE = { '': 'WORDS', pair: { pair: ['ONE', 'TWO'] } };
function serverKinds() {
  return Object.fromEntries(Object.entries(serverTable()).map(([key, r]) => [key, { homes: r.homes, fields: r.fields, twins: r.twins ?? {},
    ...(key.startsWith('item:') ? { mark: { '': 'WORDS', pair: 'ONE|TWO' }[r.mark] ?? 'WORDS' } : {}) }]));
}
function kitKinds() {
  const table = serverTable();
  return Object.fromEntries(Object.values(PART_KINDS).map((k) => {
    const key = k.card ? `card:${k.card}` : k.item ? `item:${k.item.join('.')}` : k.address;
    const homes = k.card ? [...k.lists, ...(k.also ?? [])] : [k.item ?? k.home];
    const mark = table[key]?.mark;
    return [key, { homes: homes.map((h) => [...h]), fields: k.fields.map(([f]) => f), twins: k.twins ?? {}, ...(k.item ? { mark: k.marked(SAMPLE[mark] ?? { [mark]: 'WORDS' }) } : {}) }];
  }));
}

describe('L4: the server finds the parts the kit names, name for name', () => {
  test('the same kinds, each by the same address, at the same homes, with the same fields key for key', () => {
    const server = serverKinds();
    const kit = kitKinds();
    expect(Object.keys(server).length).toBeGreaterThan(0);
    expect(Object.keys(server).sort()).toEqual(Object.keys(kit).sort());
    for (const key of Object.keys(kit)) expect(server[key], key).toEqual(kit[key]);
  });
});
