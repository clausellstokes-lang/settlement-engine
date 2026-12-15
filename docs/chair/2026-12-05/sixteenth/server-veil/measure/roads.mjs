// MEASURE TOOL (SERVER-VEIL 6, unit L): the served readers on a local PGlite chain, as a visitor (anon) and as a signed-in
// reader (authenticated). Run from the ROOT OF THE TREE WHOSE CHAIN IS READ (the harness reads `supabase/migrations` there):
//   node --import <measure>/env-register.mjs <measure>/roads.mjs <mode> <records-dir> <rows> <upTo|all> <out-file> [hosted|nodefaults]
//   (hash: SKIP_PER=1 in the environment skips the per-record roads; <rows> may be a slice a:b)
//   (hash: BLANK_PSEUDONYM=1 also blanks `author_name`, the pseudonym the chain draws on every boot; that one field, nothing else)
//   (hash: a call the chain refuses, e.g. a reader a role may not execute on the chain without the hosted defaults, is recorded
//    as its answer, { refused: <code>, message }, and the run goes on; SERVER-VEIL 9. A call that is answered hashes as before.)
// mode probe:  every road once, a progress line written BEFORE each call (an outer `timeout` names the call that does not end).
// mode median: every road 3 warm reads, then the median of 21 (ms), one JSON line per road and role.
// mode hash:   every record on every road as both roles, sha256 of each answer with the clock keys zeroed; one JSON line each.
// rows: how many records are written public (64: the first 24 that hide a power, then the first 40 that hide nothing; else
// the first <rows> in name order). Three owners own the records by turn; 12 public maps of 5 members each; every record also
// has a party link; the reader-shape plant `facet_culture` is written to the sharer's facet column.
import { readFileSync, readdirSync, appendFileSync, writeFileSync, existsSync, renameSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
const [mode, dir, rowsArg, upToArg, outFile, def = 'hosted'] = process.argv.slice(2);
const { bootHostedChain } = await import(join(process.cwd(), 'tests/security/hostedDefaultHarness.js'));
const { atRestOfRoad } = await import(join(process.cwd(), 'tests/security/servedRecordPglite.js'));
const log = (o) => appendFileSync(outFile, `${JSON.stringify(o)}\n`);
writeFileSync(outFile, '');
const t0 = Date.now();
const { db, failures } = await bootHostedChain({ hostedDefaults: def === 'hosted', upTo: upToArg === 'all' ? Infinity : Number(upToArg) });
log({ boot: true, ms: Date.now() - t0, failures: failures.length, cwd: process.cwd(), upTo: upToArg, def });
const q = async (sql, args = []) => (await db.query(sql, args)).rows;
const OWNERS = [1, 2, 3].map((k) => `00000000-0000-0000-0000-00000000a6${String(k).padStart(2, '0')}`);
const READER = '00000000-0000-0000-0000-00000000a6ff';
for (const u of [...OWNERS, READER]) {
  await q('insert into auth.users(id) values ($1) on conflict do nothing', [u]);
  await q('insert into public.profiles(id) values ($1) on conflict do nothing', [u]);
  await q("update public.profiles set tier = 'premium' where id = $1", [u]);
}
const all = readdirSync(dir).filter((f) => f.endsWith('.json')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
const hides = (r) => (r.owner?.powerStructure?.factions || []).some((f) => f && f.hidden === true);
const N = Number(rowsArg);
// rows may also be a slice `a:b` (the records a..b-1, in name order): the per-record roads read one record, so slices compose
const [sa, sb] = rowsArg.includes(':') ? rowsArg.split(':').map(Number) : [0, N];
const recs = N === 64 ? [...all.filter(hides).slice(0, 24), ...all.filter((r) => !hides(r)).slice(0, 40)] : all.slice(sa, sb);
const rows = [];
for (const [i, r] of recs.entries()) {
  const id = `00000000-0000-0000-0000-${String(600_000_000_000 + i).padStart(12, '0')}`;
  const owner = OWNERS[i % 3];
  const slug = `m-${r.seed}`;
  const facet = r.plant && typeof r.plant === 'object' ? r.plant.facet_culture : null;
  await q(`insert into public.settlements(id, user_id, name, tier, data, campaign_state, is_public, public_slug, gallery_share_dm,
      unlisted_slug, visibility, gallery_importable, gallery_facet_culture, published_at)
    values ($1, $2, $3, $4, $5::jsonb, $6::jsonb, true, $7, false, $8, 'unlisted', true, $9, $10)`,
  [id, owner, typeof r.owner?.name === 'string' && r.owner.name ? r.owner.name : 'Served', typeof r.owner?.tier === 'string' ? r.owner.tier : 'town',
    JSON.stringify(r.owner), JSON.stringify({ phase: 'canon', canonizedAt: '2026-11-30T00:00:00.000Z', eventLog: r.log || [] }),
    slug, `${slug}-link`, facet, new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString()]);
  rows.push({ id, owner, slug, seed: r.seed, hides: hides(r) });
}
const maps = [];
for (let m = 0; m < 12; m++) {
  const owner = OWNERS[m % 3];
  const members = rows.filter((x) => x.owner === owner).slice(Math.floor(m / 3) * 5, Math.floor(m / 3) * 5 + 5);
  const slug = `map-${m}`;
  await q(`insert into public.saved_maps (user_id, name, share_kind, gallery_share_campaign, map_data, is_public, public_slug, gallery_importable)
    values ($1, $2, 'map_with_campaign', true, $3::jsonb, true, $4, true)`, [owner, `Realm ${m}`, JSON.stringify({ campaign: { settlementIds: members.map((x) => x.id) } }), slug]);
  maps.push({ slug, members: members.length, hides: members.some((x) => x.hides) });
}
log({ seeded: true, rows: rows.length, hiding: rows.filter((x) => x.hides).length, maps: maps.length, ms: Date.now() - t0 });
const as = async (role, uid, fn) => {
  await db.exec(`set test.uid = '${uid || ''}'`);
  await db.exec(`set test.role = '${role}'`);
  await db.exec(`set role ${role}`);
  try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
};
const ROLES = [['anon', null], ['authenticated', READER]];
// the single-record roads of probe and median (built there only: a hash slice may hold no record that hides a power)
const roadsOf = () => {
const plain = rows.find((x) => !x.hides); const hiding = rows.find((x) => x.hides);
const hmap = maps.find((m) => m.hides) || maps[0];
return [
  ['dossier.plain', 'select * from public.get_gallery_dossier($1)', [plain.slug]],
  ['dossier.hiding', 'select * from public.get_gallery_dossier($1)', [hiding.slug]],
  ['link.plain', 'select public.get_unlisted_dossier($1) d', [`${plain.slug}-link`]],
  ['link.hiding', 'select public.get_unlisted_dossier($1) d', [`${hiding.slug}-link`]],
  ['listing', 'select * from public.list_gallery_dossiers()', []],
  ['more_by_creator', 'select * from public.list_gallery_more_by_creator($1)', [plain.slug]],
  ['list_mine', 'select * from public.list_my_gallery_dossiers()', [], { authUid: plain.owner }],
  ['map', 'select public.get_gallery_map($1) m', [hmap.slug]],
  ['import_map', 'select public.import_gallery_map($1) m', [hmap.slug]],
  ['import_dossier.plain', 'select * from public.import_gallery_dossier($1)', [plain.slug]],
  ['import_dossier.hiding', 'select * from public.import_gallery_dossier($1)', [hiding.slug]],
];
};
const ZERO = new Set(['updatedAt', 'updated_at', 'published_at', 'created_at', 'publishedAt', 'createdAt',
  ...(process.env.BLANK_PSEUDONYM === '1' ? ['author_name'] : [])]);
const zero = (v) => (Array.isArray(v) ? v.map(zero) : v && typeof v === 'object'
  ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, ZERO.has(k) ? 0 : zero(x)])) : v);
// STORE=<dir> (SERVER-VEIL 31): also keep each answer, zeroed, by its hash (gzip), so a difference is counted field by field
const sha = (v) => {
  const s = JSON.stringify(zero(v)); const h = createHash('sha256').update(s).digest('hex').slice(0, 16);
  const f = process.env.STORE && join(process.env.STORE, `${h}.json.gz`);
  if (f && !existsSync(f)) { const tmp = `${f}.${process.pid}`; writeFileSync(tmp, gzipSync(s ?? 'null')); renameSync(tmp, f); }
  return h;
};
const call = async (role, uid, sql, args) => as(role, uid, () => q(sql, args));
const isRef = (v) => Boolean(v) && !Array.isArray(v) && typeof v === 'object' && 'refused' in v;
const tryCall = async (role, uid, sql, args) => {
  try { return await call(role, uid, sql, args); } catch (e) { return { refused: e?.code || 'error', message: String(e?.message) }; }
};
const first = (r, pick = (x) => x) => (isRef(r) ? r : pick(r[0]));
if (mode === 'probe' || mode === 'median') {
  // the tile rows as the definer reads them (the replaying role), one road of its own
  const roads = [['tile_rows(definer)', 'select * from public._gallery_public_tile_rows()', [], { definer: true }], ...roadsOf()];
  for (const [name, sql, args, opt = {}] of roads) {
    for (const [role, uid0] of opt.definer ? [['postgres', null]] : ROLES) {
      const uid = opt.authUid && role === 'authenticated' ? opt.authUid : uid0;
      const run = () => (role === 'postgres' ? q(sql, args) : call(role, uid, sql, args));
      if (mode === 'probe') {
        log({ start: name, role, at: Date.now() - t0 });
        const s = performance.now(); const r = await run();
        log({ road: name, role, ms: +(performance.now() - s).toFixed(1), rows: r.length, bytes: JSON.stringify(r).length });
        continue;
      }
      for (let w = 0; w < 3; w++) await run();
      const ts = [];
      let out;
      for (let k = 0; k < 21; k++) { const s = performance.now(); out = await run(); ts.push(performance.now() - s); }
      ts.sort((a, b) => a - b);
      log({ road: name, role, median: +ts[10].toFixed(1), min: +ts[0].toFixed(1), max: +ts[20].toFixed(1), rows: out.length, sha: sha(out) });
    }
  }
} else if (mode === 'hash') {
  // SKIP_PER=1: only the readers of a set (maps, listing, the owner's lists, the creator's works)
  for (const [role, uid] of ROLES) {
    for (const x of process.env.SKIP_PER === '1' ? [] : rows) {
      const g = first(await tryCall(role, uid, 'select * from public.get_gallery_dossier($1)', [x.slug]));
      const l = first(await tryCall(role, uid, 'select public.get_unlisted_dossier($1) d', [`${x.slug}-link`]), (r) => r?.d);
      const im = first(await tryCall(role, uid, 'select * from public.import_gallery_dossier($1)', [x.slug]), (r) => r ?? null);
      const page = g && !isRef(g) ? atRestOfRoad('gallery', g) : null;
      const lpage = l && !isRef(l) ? atRestOfRoad('link', l) : null;
      log({ role, seed: x.seed, gallery: sha(g), link: sha(l), import: sha(im), page: sha(page), linkPage: sha(lpage) });
    }
    for (const m of maps) {
      const mm = first(await tryCall(role, uid, 'select public.get_gallery_map($1) m', [m.slug]), (r) => r?.m);
      const im = first(await tryCall(role, uid, 'select public.import_gallery_map($1) m', [m.slug]), (r) => r?.m ?? null);
      const pages = isRef(mm) ? [] : (mm?.members || []).map((x) => sha(atRestOfRoad('member', x)));
      log({ role, map: m.slug, map_sha: isRef(mm) ? sha(mm) : sha({ ...mm, members: (mm?.members || []).map((x) => ({ ...x })) }), import: sha(im), pages });
    }
    for (const sort of ['newest', 'relevant']) {
      for (let p = 0; ; p++) {
        const page = await tryCall(role, uid, 'select * from public.list_gallery_dossiers($1, 60, $2)', [p, sort]);
        if (isRef(page)) { log({ role, listing: sort, page: p, rows: -1, sha: sha(page) }); break; }
        log({ role, listing: sort, page: p, rows: page.length, sha: sha(page.map(({ view_count: _v, ...r }) => r)) });
        if (page.length < 60) break;
      }
    }
    for (const o of OWNERS) {
      const mine = await tryCall(role, role === 'anon' ? null : o, 'select * from public.list_my_gallery_dossiers()', []);
      log({ role, mine: o.slice(-2), rows: isRef(mine) ? -1 : mine.length, sha: sha(mine) });
      for (const x of rows.filter((r) => r.owner === o).filter((_, k) => k % 20 === 0)) {
        const more = await tryCall(role, uid, 'select * from public.list_gallery_more_by_creator($1, 12)', [x.slug]);
        log({ role, more: x.seed, rows: isRef(more) ? -1 : more.length, sha: sha(more) });
      }
    }
  }
}
log({ done: true, ms: Date.now() - t0 });
