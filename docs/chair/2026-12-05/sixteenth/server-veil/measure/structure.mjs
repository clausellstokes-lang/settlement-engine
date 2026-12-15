// MEASURE TOOL (SERVER-VEIL 6, unit L): how many times one served read calls the mask and the hidden-names helper, read from
// the chain itself (`pg_stat_xact_user_functions`, track_functions = all, one transaction per read). Synthetic rows: <plain>
// public records that hide nothing and <hiding> that hide a power named in a cut column. Run from the root of the tree read.
//   node <measure>/structure.mjs <plain> <hiding> [upTo|all]
import { join } from 'node:path';
const [plainN = '6', hidingN = '6', upToArg = 'all'] = process.argv.slice(2);
const { bootHostedChain } = await import(join(process.cwd(), 'tests/security/hostedDefaultHarness.js'));
const { db } = await bootHostedChain({ hostedDefaults: true, upTo: upToArg === 'all' ? Infinity : Number(upToArg) });
const q = async (sql, args = []) => (await db.query(sql, args)).rows;
const U = '00000000-0000-0000-0000-00000000a601';
await q('insert into auth.users(id) values ($1) on conflict do nothing', [U]);
await q('insert into public.profiles(id) values ($1) on conflict do nothing', [U]);
await q("update public.profiles set tier = 'premium' where id = $1", [U]);
const rec = (k, hides) => ({ name: `Town ${k}`, tier: 'town', thesis: hides ? 'The Veiled Hand rules here.' : 'A quiet town.',
  config: { terrainType: hides ? 'VEILED HAND hills' : 'hills' },
  powerStructure: { factions: [{ faction: 'Open Guild' }, ...(hides ? [{ faction: 'Veiled Hand', hidden: true }] : [])] } });
let k = 0;
for (const [n, hides] of [[Number(plainN), false], [Number(hidingN), true]]) {
  for (let i = 0; i < n; i++, k++) {
    await q(`insert into public.settlements(id, user_id, name, tier, data, is_public, public_slug, unlisted_slug, visibility, published_at)
      values ($1, $2, $3, 'town', $4::jsonb, true, $5, $6, 'unlisted', $7)`, [`00000000-0000-0000-0000-${String(700_000_000_000 + k).padStart(12, '0')}`,
      U, `Town ${k}`, JSON.stringify(rec(k, hides)), `${hides ? 'h' : 'p'}-${i}`, `${hides ? 'h' : 'p'}-${i}-link`, new Date(Date.UTC(2026, 0, 1, 0, k)).toISOString()]);
  }
}
await q("set track_functions = 'all'");
const counted = async (role, sql, args) => {
  await db.exec('begin');
  await db.exec(`set local test.uid = '${role === 'authenticated' ? U : ''}'`);
  await db.exec(`set local role ${role}`);
  const out = await q(sql, args);
  await db.exec('reset role');
  const calls = Object.fromEntries((await q(`select funcname, calls::int from pg_stat_xact_user_functions
    where funcname in ('_gallery_mask_text', '_gallery_hidden_power_names', '_gallery_public_tile_rows')`)).map((r) => [r.funcname, r.calls]));
  await db.exec('commit');
  return { rows: out.length, mask: calls._gallery_mask_text || 0, names: calls._gallery_hidden_power_names || 0, tile: calls._gallery_public_tile_rows || 0 };
};
const roads = [
  ['dossier.plain', 'select * from public.get_gallery_dossier($1)', ['p-0']],
  ['dossier.hiding', 'select terrain from public.get_gallery_dossier($1)', ['h-0']],
  ['link.plain', 'select public.get_unlisted_dossier($1)', ['p-0-link']],
  ['listing(24)', 'select * from public.list_gallery_dossiers()', []],
  ['listing(2, newest)', "select * from public.list_gallery_dossiers(0, 2, 'newest')", []],
  ['more_by_creator(1)', 'select * from public.list_gallery_more_by_creator($1, 1)', ['h-0']],
  ['list_mine', 'select * from public.list_my_gallery_dossiers()', []],
];
for (const [name, sql, args] of roads) {
  for (const role of ['anon', 'authenticated']) console.log(JSON.stringify({ road: name, role, ...(await counted(role, sql, args)) }));
}
console.log(JSON.stringify({ hidingTerrain: (await q('select terrain from public.get_gallery_dossier($1)', ['h-0']))[0]?.terrain }));
