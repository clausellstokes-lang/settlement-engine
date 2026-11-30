#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe b6-frozen-tile: A SHARE THE DM FROZE, AND THE LIVE TOWN's FACTS ON ITS TILE.
 *
 *   node b6-frozen-tile.mjs <out.json>
 *
 * `_gallery_public_tile_rows()` (migration 147, untouched by 204) reads a public row's name and seven
 * facets from the LIVE `data` (population, terrain, government, magic, stability, first resource,
 * threat), whatever the share's mode. `get_gallery_dossier` joins it and returns the same columns
 * beside the frozen copy. Executed: master's chain to 203, then the cure's 204 as a file; the owner
 * freezes a public copy of a town by the product's own shapes and publishes it; the LIVE town then
 * moves (a new name, a new government, stability, threat, population: the owner's own save through
 * RLS); anon reads the gallery list and the dossier. What does a visitor see of the town AFTER the freeze?
 * ALSO THE IMPORT: the share is importable; a signed-in premium NON-OWNER calls `import_gallery_dossier` (131, whose
 * two helpers 204 re-states): which town does his account receive, the copy or today's?
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { CURE, MASTER, tree, configSweep, birth, json, now } from './lib.mjs';
import { chain, asRole, splitSql } from './sqlkit.mjs';

const out = process.argv[2] || 'b6-frozen-tile.json';
const C = await tree(CURE); const cfg = configSweep(MASTER);
const { db } = await chain(MASTER, { through: 203 });
let failed = 0; for (const st of splitSql(readFileSync(`${CURE}/supabase/migrations/204_bare_user_edit_ledgers_public.sql`, 'utf8'))) { try { await db.exec(st); } catch { failed += 1; } }
const OWNER = '00000000-0000-4000-8000-00000000000a';
await db.query('insert into auth.users(id, email) values ($1, $2) on conflict do nothing', [OWNER, 'a@example.invalid']);
await db.query('insert into public.profiles(id) values ($1) on conflict do nothing', [OWNER]);
await db.query('update public.profiles set tier = $2 where id = $1', [OWNER, 'premium']);
const READER = '00000000-0000-4000-8000-00000000000b';
await db.query('insert into auth.users(id, email) values ($1, $2) on conflict do nothing', [READER, 'b@example.invalid']);
await db.query('insert into public.profiles(id) values ($1) on conflict do nothing', [READER]);
await db.query('update public.profiles set tier = $2 where id = $1', [READER, 'premium']);
const asOwner = (fn) => asRole(db, 'authenticated', OWNER, fn);
const asAnon = (fn) => asRole(db, 'anon', null, fn);
const born = json(birth(C, cfg, 0));
const id = await asOwner(async () => (await db.query('insert into public.settlements(user_id, name, tier, data) values ($1,$2,$3,$4::jsonb) returning id', [OWNER, born.name, born.tier || 'town', JSON.stringify(born)])).rows[0].id);
const frozen = C.V.galleryPayloadFor(born, {});
await asOwner(() => db.query('update public.settlements set gallery_importable = true, gallery_member_overrides = $2::jsonb where id = $1', [id, JSON.stringify(C.V.writeShareVeil({}, [], { mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot: frozen }))]));
const slug = await asOwner(async () => (await db.query('select public.publish_settlement($1) as s', [id])).rows[0].s);
const FACETS = ['name', 'tier', 'population', 'terrain', 'government_type', 'magic_level', 'stability', 'primary_resource', 'threat_level', 'culture', 'prosperity', 'primary_deity', 'at_war'];
const pick = (r) => Object.fromEntries(FACETS.filter(k => k in r).map(k => [k, r[k]]));
const listSig = (await db.query(`select pg_get_function_arguments(p.oid) as a from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'list_gallery_dossiers'`)).rows.map(r => r.a);
const read = async () => asAnon(async () => {
  const d = (await db.query('select * from public.get_gallery_dossier($1)', [slug])).rows[0];
  let tile = null; try { tile = (await db.query('select * from public.list_gallery_dossiers()')).rows.find(r => r.public_slug === slug) || null; } catch (e) { tile = { error: String(e.message).slice(0, 120) }; }
  const snap = d.gallery_member_overrides?.$veil?.snapshot || null;
  return { _raw: { dossierRow: d, tileRow: tile },
    dossierColumns: pick(d), tile: tile && !tile.error ? pick(tile) : tile, frozenCopy: snap ? { name: snap.name, population: snap.population, government: snap.powerStructure?.government ?? snap.powerStructure?.governingName ?? null, stability: snap.powerStructure?.stability ?? null } : null, liveDataServedBesideTheCopy: d.data ? { name: d.data.name, population: d.data.population, government: d.data.powerStructure?.government ?? null } : null };
});
const importAs = async () => asRole(db, 'authenticated', READER, async () => { try { const r = (await db.query('select * from public.import_gallery_dossier($1)', [slug])).rows[0]; return r ? { rowName: r.name, name: r.data?.name, population: r.data?.population, government: r.data?.powerStructure?.government ?? null, stability: r.data?.powerStructure?.stability ?? null } : 'NO ROW'; } catch (e) { return `REFUSED: ${String(e.message).slice(0, 100)}`; } });
const R = { probe: 'b6-frozen-tile', at: now(), file204Failed: failed, listSignature: listSig, steps: [] };
R.steps.push({ step: 'frozen and published', ...(await read()), theImportReceives: await importAs() });
// THE LIVE TOWN MOVES, after the freeze (the owner's own save: the row's name and data).
const live = json(born);
live.name = 'RENAMED AFTER THE FREEZE'; live.population = 99999;
live.powerStructure = { ...(live.powerStructure || {}), government: 'MILITARY JUNTA (after the freeze)', stability: 'COLLAPSING (after the freeze)' };
live.threatProfile = { ...(live.threatProfile || {}), level: 'DIRE (after the freeze)' };
await asOwner(() => db.query('update public.settlements set name = $2, data = $3::jsonb where id = $1', [id, live.name, JSON.stringify(live)]));
R.steps.push({ step: 'the live town moved after the freeze', ...(await read()), theImportReceives: await importAs() });
writeFileSync(out, JSON.stringify(R, null, 1));
for (const s of R.steps) { console.log(`\n== ${s.step}`); for (const k of ['dossierColumns', 'tile', 'frozenCopy', 'liveDataServedBesideTheCopy', 'theImportReceives']) console.log(`   ${k.padEnd(28)} ${JSON.stringify(s[k])}`); }
console.log('\nlist_gallery_dossiers arguments:', JSON.stringify(listSig).slice(0, 300));
