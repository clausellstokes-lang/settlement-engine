// READER CLOSE (5): the register's NOBODY class against the final catalogue (hosted defaults): who executes.
import { bootChain } from './chain2.mjs';
const { FUNCTION_CLASSES } = await import('/home/user/settlement-engine/tests/security/functionGrantClasses.js');
const { db } = await bootChain('/home/user/settlement-engine/supabase/migrations');
const rows = (await db.query(`select regexp_replace(p.oid::regprocedure::text, '^public\\.', '') sig,
  has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') authd,
  has_function_privilege('service_role', p.oid, 'execute') svc, p.prosecdef definer
  from pg_proc p where p.pronamespace = 'public'::regnamespace`)).rows;
const nobody = rows.filter((r) => FUNCTION_CLASSES[r.sig] === 'NOBODY');
const tally = {};
for (const r of nobody) { const k = `anon=${r.anon} authd=${r.authd} svc=${r.svc}`; tally[k] = (tally[k] || 0) + 1; }
console.log('NOBODY rows in the catalogue:', nobody.length, JSON.stringify(tally));
const seven = ['_gallery_bare_user_edits(jsonb,boolean)', '_gallery_only_match(jsonb,text,jsonb)', '_gallery_carry_key(jsonb,jsonb,text)', '_gallery_carry_roster(jsonb,jsonb)',
  '_gallery_carry_tie_role(jsonb,jsonb,text)', '_gallery_carry_canonical_words(jsonb,jsonb)', '_gallery_public_member_overrides(jsonb,boolean)'];
console.log('the seven:', JSON.stringify(seven.map((s) => { const r = rows.find((x) => x.sig === s); return r ? `${s.split('(')[0]} anon=${r.anon} authd=${r.authd} svc=${r.svc} definer=${r.definer} class=${FUNCTION_CLASSES[s]}` : `${s} MISSING`; }), null, 1));
// a direct call by anon of the KEPT_OPEN sanitizer and of a revoked helper
await db.exec('set role anon');
for (const sql of [`select public._gallery_sanitize_public_json('{"name":"x"}'::jsonb) v`, `select public._gallery_bare_user_edits('{}'::jsonb, true) v`, `select public._gallery_public_tile_rows() v`]) {
  try { await db.query(sql); console.log('anon OK:', sql.slice(7, 60)); } catch (e) { console.log('anon REFUSED:', sql.slice(7, 60), '::', e.message.slice(0, 80)); }
}
await db.exec('reset role');
