#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe q-owner-counts-bare: the two count queries of OWNER-REQUEST.md
 * (step 2), run exactly as written (parsed out of the file, not retyped) against hand-built
 * snapshots under a bare PGlite (no chain needed: the queries call no project function).
 *
 *   CURE=<tree of the cure> node q-owner-counts-bare.mjs
 *
 * It answers one question: does each query RUN on the shapes production holds (a normal
 * public frozen copy, a DM-wide one, a row with no frozen copy, a row with no overrides)?
 */
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const CURE = process.env.CURE || '/home/user/cure';
const text = readFileSync(`${CURE}/docs/chair/2026-11-30/ledger-leak-rebuild/OWNER-REQUEST.md`, 'utf8');
const block = text.slice(text.indexOf('```sql') + 6, text.indexOf('```', text.indexOf('```sql') + 6));
const queries = block.split(';').map(q => q.split('\n').filter(l => !l.trim().startsWith('--')).join('\n').trim()).filter(Boolean);
if (queries.length !== 2) throw new Error(`expected 2 queries in the request, found ${queries.length}`);

const db = new PGlite();
await db.exec(`create table public.settlements (id serial primary key, label text, is_public boolean, gallery_share_dm boolean, gallery_member_overrides jsonb);`);
const publicNpc = { id: 'npc.a', name: 'A', role: 'Smith' };
const dmNpc = { ...publicNpc, goal: { short: 'g' }, secret: { what: 's' } };
const snap = (npcs, extra = {}) => ({ $veil: { v: 1, deltas: [], mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot: { name: 'T', npcs, ...extra } } });
const ROWS = [
  ['public frozen copy (the default share): no person has a goal', true, false, snap([publicNpc, publicNpc])],
  ['DM-wide frozen copy, switch off: every person has a goal', true, false, snap([dmNpc, dmNpc])],
  ['one person revealed (the SECOND of two)', true, false, snap([publicNpc, dmNpc])],
  ['one person revealed (the FIRST of two)', true, false, snap([dmNpc, publicNpc])],
  ['frozen copy with no npcs key', true, false, snap(undefined)],
  ['frozen copy with a whole ledger', true, false, snap([publicNpc], { institutions: [{ name: 'H', desc: 'typed', _userEdits: { desc: { value: 'typed', originalValue: 'born', editedAt: 'x' } } }] })],
  ['live share: marker, no frozen copy', true, false, { $veil: { v: 1, deltas: [], mode: 'live' } }],
  ['pre-veil share: empty overrides', true, false, {}],
  ['overrides NULL', true, false, null],
  ['the owner DM share, DM-wide copy', true, true, snap([dmNpc])],
  ['switch NULL, DM-wide copy', true, null, snap([dmNpc])],
  ['not public, DM-wide copy', false, false, snap([dmNpc])],
];
const run = async (label, rows) => {
  await db.exec('truncate public.settlements');
  for (const [l, pub, dm, ov] of rows) await db.query('insert into public.settlements(label, is_public, gallery_share_dm, gallery_member_overrides) values ($1,$2,$3,$4::jsonb)', [l, pub, dm, ov == null ? null : JSON.stringify(ov)]);
  const out = [];
  for (const [i, q] of queries.entries()) {
    try { out.push(`(${'ab'[i]}) = ${(await db.query(q)).rows[0].count}`); } catch (e) { out.push(`(${'ab'[i]}) ERROR: ${e.message}`); }
  }
  console.log(`${label.padEnd(64)} ${out.join('   ')}`);
};
console.log((await db.query('select version() v')).rows[0].v);
await run('ALL TWELVE ROWS TOGETHER', ROWS);
for (const r of ROWS) await run(`alone: ${r[0]}`, [r]);
