/**
 * L4 (EDIT TABS 4, by the chair's word of 05:31 UTC on 2026-12-19): THE SERVER'S KINDS AND FIELDS EQUAL THE KIT'S `PART_KINDS`,
 * NAME FOR NAME. A part the kit lets the maker edit is found by the server by the same address, at the same home, with the same
 * fields, key for key; and the server finds no part the kit does not name. Read from the two files: the kit's `PART_KINDS`
 * (src/domain/editKit/partFields.js) and migration 225's `_edit_part_at` and `_edit_part_fields`.
 */
import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PART_KINDS } from '../../src/domain/editKit/partFields.js';

const ROOT = join(__dirname, '..', '..');
const SQL = readFileSync(join(ROOT, 'supabase/migrations/225_edit_mode_shared_copy.sql'), 'utf8');

/** The body of one function of 225, by name (its last definition). @param {string} name */
function bodyOf(name) {
  const at = SQL.lastIndexOf(`create or replace function public.${name}(`);
  expect(at, name).toBeGreaterThan(-1);
  const open = SQL.indexOf('$$', at);
  return SQL.slice(open + 2, SQL.indexOf('$$', open + 2));
}
const arr = (s) => [...s.matchAll(/'([^']*)'/g)].map((m) => m[1]);

/** The server's kinds: the address each is found by ('part:<keys>' or 'card:<kind>:'), its home, and its fields. */
function serverKinds() {
  const out = {};
  const fields = bodyOf('_edit_part_fields');
  for (const m of fields.matchAll(/when part (=|like) '([^']+)' then array\[([^\]]*)\]/g)) {
    const key = m[1] === '=' ? m[2] : m[2].replace(/_%$/, '');
    out[key] = { fields: arr(m[3]) };
  }
  const at = bodyOf('_edit_part_at');
  for (const m of at.matchAll(/if part = '([^']+)' then\s*return case when jsonb_typeof\(rec #> '\{([^}]*)\}'\)/g)) {
    (out[m[1]] ||= {}).home = m[2] ? m[2].split(',') : [];
  }
  const cards = {};
  for (const m of at.matchAll(/when part like 'card:([a-z]+):_%' then '([a-z]+)'/g)) cards[m[2]] = `card:${m[1]}:`;
  const homes = at.match(/home := case kind ([\s\S]*?) end;/);
  expect(homes, 'the homes of the cards').toBeTruthy();
  const named = [...homes[1].matchAll(/when '([a-z]+)' then array\[([^\]]*)\]/g)];
  const other = homes[1].match(/else array\[([^\]]*)\]/);
  for (const kind of Object.keys(cards)) {
    const hit = named.find((m) => m[1] === kind);
    (out[cards[kind]] ||= {}).lists = [arr(hit ? hit[2] : other[1])];
  }
  return out;
}

/** The kit's kinds in the same terms. */
function kitKinds() {
  const out = {};
  for (const k of Object.values(PART_KINDS)) {
    const key = k.card ? `card:${k.card}:` : k.address;
    out[key] = { fields: k.fields.map(([f]) => f), ...(k.card ? { lists: k.lists.map((l) => [...l]) } : { home: [...k.home] }) };
  }
  return out;
}

describe('L4: the server finds the parts the kit names, name for name', () => {
  test('the same kinds, each by the same address, at the same home, with the same fields key for key', () => {
    const server = serverKinds();
    const kit = kitKinds();
    expect(Object.keys(server).length).toBeGreaterThan(0);
    expect(Object.keys(server).sort()).toEqual(Object.keys(kit).sort());
    for (const key of Object.keys(kit)) expect(server[key], key).toEqual(kit[key]);
  });
});
