#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe b5-all-definers: EVERY SECURITY DEFINER FUNCTION A NON-OWNER MAY
 * EXECUTE, CALLED, AND ITS WHOLE ANSWER READ (item (3) of the brief, the functions b1 did not call).
 *
 *   node b5-all-definers.mjs <out.json>
 *
 * Master's chain to 203 under PGlite (the Supabase-like scaffold of `sqlkit.mjs`: default
 * privileges, so a function is executable by anon unless a migration revoked it), then the
 * cure's 204 as a file. The OWNER holds three rows written by the product's own route: a PUBLIC
 * town, an UNLISTED town and a PRIVATE town (never shared). Each town is edited (marked
 * originals ⟦O…⟧, typed words ⟦T…⟧), carries DM sentinels ⟦DM:…⟧, and the PRIVATE one carries
 * ⟦PRIV⟧ in its name and its houses.
 *
 * EVERY definer function of schema `public` that anon or authenticated may execute is called
 * twice, as ANON and as a SIGNED-IN NON-OWNER, with arguments built from its own signature
 * (a uuid: the private town's id, or the owner's id where the argument names a user; a slug:
 * the public slug; the rest: harmless constants). Recorded per call: did it answer; does the
 * answer hold a mark, a DM sentinel, the private town, a `secret` or an `originalValue` key;
 * and DID THE OWNER's ROWS MOVE (any column but the view counter).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { CURE, MASTER, tree, configSweep, birth, plant, json, now } from './lib.mjs';
import { chain, asRole, splitSql, functionCatalogue } from './sqlkit.mjs';

const out = process.argv[2] || 'b5-all-definers.json';
const C = await tree(CURE); const M = await tree(MASTER); const cfg = configSweep(MASTER);
const { db } = await chain(MASTER, { through: 203 });
let failed204 = 0; for (const st of splitSql(readFileSync(`${CURE}/supabase/migrations/204_bare_user_edit_ledgers_public.sql`, 'utf8'))) { try { await db.exec(st); } catch { failed204 += 1; } }
const OWNER = '00000000-0000-4000-8000-00000000000a'; const READER = '00000000-0000-4000-8000-00000000000b';
for (const [uid, tier] of [[OWNER, 'premium'], [READER, 'premium']]) {
  await db.query('insert into auth.users(id, email) values ($1, $2) on conflict do nothing', [uid, `${uid.slice(-1)}@example.invalid`]);
  await db.query('insert into public.profiles(id) values ($1) on conflict do nothing', [uid]);
  await db.query('update public.profiles set tier = $2 where id = $1', [uid, tier]);
}
const asOwner = (fn) => asRole(db, 'authenticated', OWNER, fn);
const DM = (w) => `⟦DM:${w}⟧`;
function town(k, priv) {
  const rec = plant(C, birth(C, cfg, k), { route: 'immer', tag: `b5.${k}.` }).rec;
  rec.dmNotes = DM('dmNotes'); rec.plotHooks = [{ title: DM('plotHooks') }]; rec._seed = DM('_seed');
  for (const n of rec.npcs || []) n.dmNote = DM('npc.dmNote');
  if (priv) { rec.name = `${rec.name} ⟦PRIV⟧`; for (const h of rec.institutions || []) h.desc = `${h.desc || ''} ⟦PRIV⟧`; }
  return rec;
}
const mk = async (name, rec) => asOwner(async () => (await db.query('insert into public.settlements(user_id, name, tier, data, seed) values ($1,$2,$3,$4::jsonb,$5) returning id', [OWNER, name, rec.tier || 'town', JSON.stringify(rec), DM('seed column')])).rows[0].id);
const pubRec = town(0, false); const unlRec = town(1, false); const privRec = town(2, true);
const pubId = await mk('public town', pubRec); const unlId = await mk('unlisted town', unlRec); const privId = await mk('private town ⟦PRIV⟧', privRec);
await asOwner(() => db.query('update public.settlements set gallery_importable = true, gallery_member_overrides = $2::jsonb where id = $1', [pubId, JSON.stringify(M.V.writeShareVeil({}, [], { mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot: M.V.galleryPayloadFor(pubRec, { shareDm: true }) }))]));
const slug = await asOwner(async () => (await db.query('select public.publish_settlement($1) as s', [pubId])).rows[0].s);
const unlSlug = await asOwner(async () => (await db.query('select public.share_settlement_unlisted($1) as s', [unlId])).rows[0].s);

// EVERY table of schema `public`, whole: a hash of its rows (but the settlements' view counter
// and touch time). A call that writes anything, anywhere, shows as a table whose hash moved.
const TABLES = (await db.query(`select tablename from pg_tables where schemaname = 'public' order by 1`)).rows.map(r => r.tablename);
const snapshotRows = async () => {
  const parts = [];
  for (const t of TABLES) {
    const expr = t === 'settlements' ? `(to_jsonb(x) - 'view_count' - 'updated_at')::text` : `x::text`;
    try { parts.push(`${t}=${(await db.query(`select count(*) || ':' || coalesce(md5(string_agg(md5(${expr}), ',' order by md5(${expr}))), '') as h from public."${t}" x`)).rows[0].h}`); } catch (e) { parts.push(`${t}=ERR`); }
  }
  return parts.join(' # ');
};
const before = await snapshotRows();
/** One call, alone: in a transaction that is ALWAYS rolled back, so no call sees another's writes. */
async function callIsolated(role, uid, sql, params) {
  await db.exec('begin');
  let rows = null; let error = null; let after = null;
  try {
    await db.exec(`select set_config('request.jwt.claim.sub', '${uid || ''}', true); select set_config('request.jwt.claim.role', '${role}', true); select set_config('test.uid', '${uid || ''}', true); select set_config('test.role', '${role}', true); set local role ${role}; savepoint s;`);
    try { rows = (await db.query(sql, params)).rows; } catch (e) { error = e; await db.exec('rollback to savepoint s'); }
    await db.exec('reset role');
    after = await snapshotRows();
  } finally { await db.exec('rollback'); }
  return { rows, error, after };
}
const argFor = (name, type) => {
  const n = (name || '').toLowerCase(); const t = type.toLowerCase();
  if (t === 'uuid') return [/user|actor|owner|profile|account|viewer|target_user/.test(n) ? OWNER : privId, 'uuid'];
  if (t === 'uuid[]') return [`{${privId}}`, 'uuid[]'];
  if (t === 'text' || t === 'character varying') return [/unlisted/.test(n) ? unlSlug : /slug/.test(n) ? slug : /token/.test(n) ? 'tok' : 'x', 'text'];
  if (t === 'text[]') return ['{}', 'text[]'];
  if (/^(integer|bigint|smallint|numeric|double precision|real)$/.test(t)) return ['1', t];
  if (t === 'boolean') return ['true', 'boolean'];
  if (t === 'jsonb' || t === 'json') return ['{}', t];
  if (/^timestamp/.test(t)) return ['2026-01-01T00:00:00Z', 'timestamptz'];
  return [null, t];
};
const cat = (await functionCatalogue(db)).filter(f => f.definer && (f.anon || f.authenticated) && f.result !== 'trigger' && f.result !== 'event_trigger');
const R = { probe: 'b5-all-definers', at: now(), file204Failed: failed204, functions: cat.length, calls: [], answeredWithAMark: [], movedTheOwnersRows: [], slugTargets: {} };
const scan = (v) => { const s = JSON.stringify(v ?? null); return { bytes: s.length, marksO: (s.match(/⟦O/g) || []).length, marksT: (s.match(/⟦T/g) || []).length, dm: (s.match(/⟦DM:/g) || []).length, priv: (s.match(/⟦PRIV⟧/g) || []).length, secretKeys: (s.match(/"secret"/g) || []).length, originalValueKeys: (s.match(/"originalValue"/g) || []).length, editedAt: (s.match(/"editedAt"/g) || []).length }; };
for (const f of cat) {
  const parts = f.args ? f.args.split(/,\s*/) : [];
  const args = parts.map((p) => { const m = p.trim().match(/^(?:(?:IN|OUT|INOUT|VARIADIC)\s+)?(?:([a-z_][a-z0-9_]*)\s+)?(.+)$/i); return argFor(m ? m[1] : '', m ? m[2] : p); });
  const sql = `select * from public.${f.name}(${args.map(([, t], i) => `$${i + 1}::${t}`).join(', ')})`;
  for (const [who, role, uid] of [['anon', 'anon', null], ['non-owner', 'authenticated', READER]]) {
    if (who === 'anon' && !f.anon) continue; if (who === 'non-owner' && !f.authenticated) continue;
    const call = { fn: f.name, args: f.args.slice(0, 90), who };
    const { rows, error, after } = await callIsolated(role, uid, sql, args.map(a => a[0]));
    if (error) Object.assign(call, { answered: false, error: String(error.message).slice(0, 90) });
    else Object.assign(call, { answered: true, rows: rows.length, ...scan(rows) });
    if (after !== before) { call.movedTheOwnersRows = true; const parts = after.split(' # '); const was = before.split(' # '); call.moved = parts.filter((x, i) => x !== was[i]).map(x => x.split('=')[0]); R.movedTheOwnersRows.push({ fn: f.name, args: f.args.slice(0, 80), who, moved: call.moved, answer: error ? null : JSON.stringify(rows).slice(0, 160) }); }
    if (call.answered && (call.marksO || call.dm || call.priv || call.originalValueKeys || call.editedAt)) R.answeredWithAMark.push(call);
    R.calls.push(call);
  }
}
if ((await snapshotRows()) !== before) throw new Error('the isolation failed: the owner\'s state moved outside a rolled-back call');
writeFileSync(out, JSON.stringify(R, null, 1));
const answered = R.calls.filter(c => c.answered); const refused = R.calls.filter(c => !c.answered);
console.log(JSON.stringify({ definerFunctionsOpenToANonOwner: R.functions, calls: R.calls.length, answered: answered.length, refusedOrErrored: refused.length, answeredWithAMarkOrAPrivateWord: R.answeredWithAMark.length, movedTheOwnersRows: R.movedTheOwnersRows.length }));
console.log('WROTE TO A TABLE (any table of `public`), the caller being ANON or a signed-in NON-OWNER; arguments: the OWNER\'s id where the argument names a user, his PRIVATE town\'s id for any other uuid:', R.movedTheOwnersRows.length ? '' : 'none');
for (const m of R.movedTheOwnersRows) console.log('   ', m.who.padEnd(9), m.fn.padEnd(40), '(' + m.args + ')', '| moved:', m.moved.join(', '), '|', (m.answer || '').slice(0, 110));
console.log('ANSWERED WITH DATA (more than 400 bytes), what they carry:');
for (const c of answered.filter(c => c.bytes > 400)) console.log(`   ${c.who.padEnd(9)} ${c.fn.padEnd(34)} rows ${String(c.rows).padStart(3)} bytes ${String(c.bytes).padStart(8)} | ⟦O ${c.marksO} ⟦T ${c.marksT} ⟦DM ${c.dm} PRIV ${c.priv} | secret keys ${c.secretKeys} originalValue ${c.originalValueKeys} editedAt ${c.editedAt}`);
console.log('ANSWERED WITH A MARK, A DM SENTINEL, THE PRIVATE TOWN, OR AN ORIGINAL:', R.answeredWithAMark.length ? '' : 'none');
for (const c of R.answeredWithAMark) console.log('   ', JSON.stringify(c));
const errs = {}; for (const c of refused) { const k = c.error.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, '<uuid>').slice(0, 60); errs[k] = (errs[k] || 0) + 1; }
console.log('REFUSALS AND ERRORS, by message:'); for (const [k, n] of Object.entries(errs).sort((a, b) => b[1] - a[1]).slice(0, 24)) console.log(`   ${String(n).padStart(3)}  ${k}`);
console.log('answered with little or nothing:', answered.filter(c => c.bytes <= 400).map(c => `${c.fn}(${c.who[0]})`).join(' ').slice(0, 1800));
