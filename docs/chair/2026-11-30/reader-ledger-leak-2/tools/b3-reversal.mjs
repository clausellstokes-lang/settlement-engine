#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe b3-reversal: 204's OWN @rollback NOTE, EXECUTED.
 *
 *   node b3-reversal.mjs <out.json>
 *
 * The note (rewritten by 6w, bf6c4295a): "re-apply the bodies of 189
 * (_gallery_sanitize_public_json), 093 (_gallery_apply_member_overrides) and 147
 * (get_gallery_dossier) verbatim, then drop the seven helpers 204 creates … No table, column,
 * policy or row is created or changed, so a reversal destroys nothing."
 *
 * Done here to the letter on master's whole chain: catalogue at 203; + 204 as a file; the three
 * `create or replace function` statements taken VERBATIM out of master's files 189, 093 and 147
 * (the statement only, as the note says "bodies"); the seven helpers dropped. Is the catalogue
 * then the catalogue at 203, function by function (body, config, definer, volatility, who may
 * execute, the comment)? Do the RPCs answer again as on 203? And the wrong order (the helpers
 * dropped first): what breaks.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CURE, MASTER, json, canon, now } from './lib.mjs';
import { chain, asRole, functionCatalogue, splitSql, migrationFiles } from './sqlkit.mjs';

const out = process.argv[2] || 'b3-reversal.json';
const file = (root, prefix) => join(root, 'supabase', 'migrations', migrationFiles(root).find(f => f.startsWith(prefix)));
const statementOf = (root, prefix, fn) => {
  const all = splitSql(readFileSync(file(root, prefix), 'utf8')).filter(s => new RegExp(`create\\s+or\\s+replace\\s+function\\s+public\\.${fn}\\s*\\(`, 'i').test(s));
  if (all.length !== 1) throw new Error(`${prefix}: ${all.length} statements define ${fn}`);
  return all[0];
};
const HELPERS = ['_gallery_bare_user_edits', '_gallery_only_match', '_gallery_carry_key', '_gallery_carry_roster', '_gallery_carry_tie_role', '_gallery_carry_canonical_words', '_gallery_public_member_overrides'];
const withComments = async (db) => {
  const cat = await functionCatalogue(db);
  const { rows } = await db.query(`select p.oid::int as oid, coalesce(obj_description(p.oid, 'pg_proc'), '') as c, array_to_string(p.proacl, ',') as acl from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'`);
  const extra = new Map(rows.map(r => [r.oid, r]));
  return cat.map(f => ({ ...f, comment: extra.get(f.oid).c, acl: extra.get(f.oid).acl, oid: undefined }));
};
const diff = (A, B) => {
  const key = (f) => `${f.name}(${f.args})`;
  const a = new Map(A.map(f => [key(f), f])); const b = new Map(B.map(f => [key(f), f]));
  const moved = [];
  for (const [k, x] of b) { const y = a.get(k); if (!y) { moved.push(`${k}: PRESENT (absent at 203)`); continue; } const what = Object.keys(x).filter(f => String(x[f]) !== String(y[f])); if (what.length) moved.push(`${k}: ${what.join(', ')} differ`); }
  for (const k of a.keys()) if (!b.has(k)) moved.push(`${k}: ABSENT (present at 203)`);
  return moved;
};
const DOC = { id: 's', name: 'T', tier: 'town', institutions: [{ name: 'H', desc: 'typed', _userEdits: { desc: { value: 'typed', originalValue: 'born words', editedAt: 'x' } }, _authored: true }], npcs: [{ id: 'n1', name: 'A', role: 'R', secret: { what: 'the secret' } }] };
const HELD = { $veil: { v: 1, deltas: [], mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot: DOC } };
async function probe(db) {
  const o = {};
  try { o.sanitizer = canon((await db.query('select public._gallery_sanitize_public_json($1::jsonb) j', [JSON.stringify(DOC)])).rows[0].j); } catch (e) { o.sanitizer = `ERROR ${e.message.slice(0, 90)}`; }
  try { o.dossier = canon(await asRole(db, 'anon', null, async () => (await db.query('select data, gallery_member_overrides from public.get_gallery_dossier($1)', ['revslug000001'])).rows[0])); } catch (e) { o.dossier = `ERROR ${e.message.slice(0, 90)}`; }
  return o;
}

const { db } = await chain(MASTER, { through: 203 });
await db.query(`insert into auth.users(id) values ('00000000-0000-4000-8000-0000000000aa')`);
await db.query(`insert into public.profiles(id) values ('00000000-0000-4000-8000-0000000000aa') on conflict do nothing`);
await db.query(`insert into public.settlements(user_id, name, tier, data, is_public, public_slug, gallery_share_dm, gallery_member_overrides) values ('00000000-0000-4000-8000-0000000000aa','T','town',$1::jsonb,true,'revslug000001',false,$2::jsonb)`, [JSON.stringify(DOC), JSON.stringify(HELD)]);
const R = { probe: 'b3-reversal', at: now() };
const at203 = await withComments(db); R.answers203 = await probe(db);
for (const s of splitSql(readFileSync(file(CURE, '204'), 'utf8'))) await db.exec(s);
const at204 = await withComments(db); R.answers204 = await probe(db);
R.moved204 = diff(at203, at204);

// THE NOTE, TO THE LETTER: the three statements verbatim, then the seven drops.
const THREE = [['189', '_gallery_sanitize_public_json'], ['093', '_gallery_apply_member_overrides'], ['147', 'get_gallery_dossier']];
R.reversal = { steps: [] };
for (const [prefix, fn] of THREE) { try { await db.exec(statementOf(MASTER, prefix, fn)); R.reversal.steps.push(`${prefix} ${fn}: re-applied`); } catch (e) { R.reversal.steps.push(`${prefix} ${fn}: ERROR ${e.message.slice(0, 120)}`); } }
for (const h of HELPERS) {
  const { rows } = await db.query(`select p.oid::regprocedure::text as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1`, [h]);
  for (const r of rows) { try { await db.exec(`drop function ${r.sig}`); R.reversal.steps.push(`dropped ${r.sig}`); } catch (e) { R.reversal.steps.push(`drop ${r.sig}: ERROR ${e.message.slice(0, 120)}`); } }
}
const reversed = await withComments(db); R.answersReversed = await probe(db);
R.notBackTo203 = diff(at203, reversed);
R.answersBackTo203 = { sanitizer: R.answersReversed.sanitizer === R.answers203.sanitizer, dossier: R.answersReversed.dossier === R.answers203.dossier };

// THE WRONG ORDER on a second database: the helpers dropped FIRST.
const second = await chain(MASTER, { through: 203, extraFiles: [file(CURE, '204')] });
await second.db.query(`insert into auth.users(id) values ('00000000-0000-4000-8000-0000000000aa')`);
await second.db.query(`insert into public.profiles(id) values ('00000000-0000-4000-8000-0000000000aa') on conflict do nothing`);
await second.db.query(`insert into public.settlements(user_id, name, tier, data, is_public, public_slug, gallery_share_dm, gallery_member_overrides) values ('00000000-0000-4000-8000-0000000000aa','T','town',$1::jsonb,true,'revslug000001',false,$2::jsonb)`, [JSON.stringify(DOC), JSON.stringify(HELD)]);
R.wrongOrder = { drops: [] };
for (const h of HELPERS) {
  const { rows } = await second.db.query(`select p.oid::regprocedure::text as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1`, [h]);
  for (const r of rows) { try { await second.db.exec(`drop function ${r.sig}`); R.wrongOrder.drops.push(`dropped ${r.sig}`); } catch (e) { R.wrongOrder.drops.push(`REFUSED ${r.sig}: ${e.message.slice(0, 90)}`); } }
}
R.wrongOrder.answers = await probe(second.db);

writeFileSync(out, JSON.stringify(R, null, 1));
console.log('204 moved (against 203):'); for (const m of R.moved204) console.log('   ', m);
console.log('the reversal, step by step:'); for (const s of R.reversal.steps) console.log('   ', s);
console.log(`AFTER THE REVERSAL, what is NOT as at 203 (${R.notBackTo203.length}):`); for (const m of R.notBackTo203) console.log('   ', m);
console.log('answers back to 203:', JSON.stringify(R.answersBackTo203));
console.log('  203 dossier answer carries the original:', /born words/.test(R.answers203.dossier), '| the secret in the frozen copy:', /the secret/.test(R.answers203.dossier));
console.log('  204 dossier answer carries the original:', /born words/.test(R.answers204.dossier), '| the secret:', /the secret/.test(R.answers204.dossier));
console.log('  reversed dossier answer carries the original:', /born words/.test(R.answersReversed.dossier), '| the secret:', /the secret/.test(R.answersReversed.dossier));
console.log('THE WRONG ORDER (helpers dropped first):', JSON.stringify(R.wrongOrder.drops.map(d => d.slice(0, 60))));
console.log('   then the RPC answers:', JSON.stringify(R.wrongOrder.answers).slice(0, 400));
await db.close(); await second.db.close();
