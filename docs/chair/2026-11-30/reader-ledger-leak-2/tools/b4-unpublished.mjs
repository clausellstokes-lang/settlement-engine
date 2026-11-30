#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe b4-unpublished: THE GUARDS 204 RE-STATES AND NO TEST HOLDS.
 *
 *   node b4-unpublished.mjs <out.json>
 *
 * My mutant Q16 (204's `get_gallery_dossier` with `and s.is_public = true` taken out) passes
 * every test file that calls the function (79 of 79). So the guard is held by nobody. This
 * probe executes it: master's chain to 203, a row written by the owner's own route, published
 * (anon reads it), UNPUBLISHED by the product's own function (the slug stays on the row), and
 * read again by the same slug as anon and as a signed-in non-owner; the same after the cure's
 * 204 as a file; and, as the negative control, after 204 with the guard taken out (the probe
 * must then SEE the row, or it proves nothing). Also: the party link after it is revoked, and
 * an import of a row that is no longer public.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { CURE, MASTER, tree, configSweep, birth, plant, now } from './lib.mjs';
import { chain, asRole, splitSql } from './sqlkit.mjs';

const out = process.argv[2] || 'b4-unpublished.json';
const C = await tree(CURE); const cfg = configSweep(MASTER);
const { db } = await chain(MASTER, { through: 203 });
const OWNER = '00000000-0000-4000-8000-00000000000a'; const READER = '00000000-0000-4000-8000-00000000000b';
for (const [uid, tier] of [[OWNER, 'premium'], [READER, 'premium']]) {
  await db.query('insert into auth.users(id, email) values ($1, $2) on conflict do nothing', [uid, `${uid.slice(-1)}@example.invalid`]);
  await db.query('insert into public.profiles(id) values ($1) on conflict do nothing', [uid]);
  await db.query('update public.profiles set tier = $2 where id = $1', [uid, tier]);
}
const asOwner = (fn) => asRole(db, 'authenticated', OWNER, fn);
const rec = plant(C, birth(C, cfg, 0), { route: 'immer', tag: 'u.' }).rec;
const mk = async (name) => asOwner(async () => (await db.query('insert into public.settlements(user_id, name, tier, data) values ($1,$2,$3,$4::jsonb) returning id', [OWNER, name, rec.tier || 'town', JSON.stringify(rec)])).rows[0].id);

const pub = await mk('published then unpublished');
await asOwner(() => db.query('update public.settlements set gallery_importable = true where id = $1', [pub]));
const slug = await asOwner(async () => (await db.query('select public.publish_settlement($1) as s', [pub])).rows[0].s);
const party = await mk('party link then revoked');
const partySlug = await asOwner(async () => (await db.query('select public.share_settlement_unlisted($1) as s', [party])).rows[0].s);

const read = async (label) => {
  const o = { label };
  for (const [who, role, uid] of [['anon', 'anon', null], ['a signed-in non-owner', 'authenticated', READER]]) {
    o[`dossier rows, ${who}`] = await asRole(db, role, uid, async () => (await db.query('select * from public.get_gallery_dossier($1)', [slug])).rows.length);
    o[`party link, ${who}`] = await asRole(db, role, uid, async () => { const r = (await db.query('select public.get_unlisted_dossier($1) as j', [partySlug])).rows[0].j; return r ? 'ANSWERED' : 'null'; });
  }
  o['import rows, a premium non-owner'] = await asRole(db, 'authenticated', READER, async () => { try { return (await db.query('select * from public.import_gallery_dossier($1)', [slug])).rows.length; } catch (e) { return `refused: ${String(e.message).slice(0, 80)}`; } });
  return o;
};
const R = { probe: 'b4-unpublished', at: now(), steps: [] };
R.steps.push(await read('203, published / the party link live'));
await asOwner(() => db.query('select public.unpublish_settlement($1)', [pub]));
await asOwner(() => db.query('select public.revoke_settlement_unlisted($1)', [party]));
const row = (await db.query('select is_public, public_slug is not null as keeps_slug, visibility from public.settlements where id = $1', [pub])).rows[0];
const prow = (await db.query('select visibility, unlisted_slug is not null as keeps_slug from public.settlements where id = $1', [party])).rows[0];
R.afterUnpublish = { theRow: row, thePartyRow: prow };
R.steps.push(await read('203, UNPUBLISHED / the party link REVOKED'));
const sql204 = readFileSync(`${CURE}/supabase/migrations/204_bare_user_edit_ledgers_public.sql`, 'utf8');
let failed = 0; for (const st of splitSql(sql204)) { try { await db.exec(st); } catch { failed += 1; } }
R.file204 = { failedStatements: failed };
R.steps.push(await read('204 as built, UNPUBLISHED / REVOKED'));
// the negative control: 204's dossier function with its guard taken out
const guard = '  where s.public_slug = dossier_slug\n    and s.is_public = true\n  limit 1;';
if (!sql204.includes(guard)) throw new Error('the guard text is not in 204 as expected');
const mutant = sql204.replace(guard, '  where s.public_slug = dossier_slug\n  limit 1;');
for (const st of splitSql(mutant)) { try { await db.exec(st); } catch { /* same statements as above */ } }
R.steps.push(await read('NEGATIVE CONTROL: 204 with `and s.is_public = true` taken out, UNPUBLISHED'));
for (const st of splitSql(sql204)) { try { await db.exec(st); } catch { /* restore */ } }
R.steps.push(await read('204 as built again'));
writeFileSync(out, JSON.stringify(R, null, 1));
console.log(JSON.stringify(R.afterUnpublish));
for (const s of R.steps) console.log(JSON.stringify(s));
