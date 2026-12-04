// READER CLOSE (1): the visitor reach. Every table and view a visitor (anon) or a signed-in non-owner can read
// directly, on the same 48 edited records as the roads, counted the same way (columns the role cannot read are left out).
// node --import ./register2.mjs reach.mjs <treeRoot> <label> <records.json> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { bootChain } from './chain2.mjs';

const [ROOT, LABEL, RECS, OUT] = process.argv.slice(2);
const { TS, records } = JSON.parse(readFileSync(RECS, 'utf8'));
const { db, fails } = await bootChain(join(ROOT, 'supabase/migrations'));
const gv = await import(`${ROOT}/src/domain/display/galleryVeil.js`);
let compose = null;
try { compose = (await import(`${ROOT}/src/components/new/publicProseCompose.js`)).composePublicProse; } catch { compose = null; }

const OWNER = (i) => `00000000-0000-0000-0000-${String(100000000000 + i)}`;
const OTHER = '00000000-0000-0000-0000-00000000beef';
await db.query(`insert into auth.users(id) values ($1)`, [OTHER]);
await db.query(`insert into public.profiles(id) values ($1) on conflict do nothing`, [OTHER]);
for (const r of records) {
  const rec = r.record;
  let data = rec;
  if (compose) { try { const p = compose(rec); if (p) data = { ...rec, publicProse: p }; } catch { /* none */ } }
  const uid = OWNER(r.k);
  await db.query(`insert into auth.users(id) values ($1)`, [uid]);
  await db.query(`insert into public.profiles(id) values ($1) on conflict do nothing`, [uid]);
  const live = gv.writeShareVeil({}, []);
  const snap = gv.writeShareVeil({}, [], { mode: 'snapshot', at: '2026-11-30T00:00:00.000Z', snapshot: data });
  const ids = [];
  for (const [variant, ov] of [['live', live], ['snap', snap]]) {
    ids.push((await db.query(`insert into public.settlements(user_id,name,tier,data,is_public,public_slug,unlisted_slug,visibility,gallery_importable,gallery_member_overrides)
      values ($1,$2,$3,$4::jsonb,true,$5,$6,'unlisted',true,$7::jsonb) returning id`, [uid, `Town ${r.k}`, r.tier, JSON.stringify(data), `p${variant}${r.k}`, `u${variant}${r.k}`, JSON.stringify(ov)])).rows[0].id);
  }
  // the owner's campaign shared to the gallery as a map with its towns (the campaign page road)
  await db.query(`insert into public.saved_maps(user_id,name,map_data,is_public,public_slug,share_kind,gallery_share_campaign)
    values ($1,$2,$3::jsonb,true,$4,'map_with_campaign',true)`, [uid, `Map ${r.k}`, JSON.stringify({ campaign: { settlementIds: ids } }), `m${r.k}`]);
}
const hidden = records.flatMap((x) => x.hiddenPowers);
// every function the request roles may execute whose body reads the settlements table, and whether it names the sanitizer
const fnReach = (await db.query(`select p.oid::regprocedure::text sig, p.prosecdef definer,
    has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') authd,
    p.prosrc ~ '_gallery_sanitize_public_json|_gallery_public_tile_rows|get_gallery_dossier|_gallery_public_member_overrides' sanit,
    p.prosrc ~* '\\mdata\\M' reads_data
  from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prosrc ~* 'public\\.settlements|from\\s+settlements|join\\s+settlements'
  order by 1`)).rows.filter((r) => r.anon || r.authd);
console.log('functions the request roles may execute that read public.settlements:', fnReach.length);
for (const r of fnReach) if (r.reads_data && !r.sanit) console.log(`  reads data, names no sanitizer: ${r.sig} definer=${r.definer} anon=${r.anon} authenticated=${r.authd}`);
const J = (v) => JSON.stringify(v ?? null);
const count = (s, hid = hidden) => ({
  tokens: (s.match(/⟦O\d+⟧/g) || []).length,
  times: s.split(TS).length - 1,
  worded: (s.match(/"_userEdits"/g) || []).length,
  hiddenPower: hid.reduce((a, h) => a + (s.split(h).length - 1), 0),
  capture: (s.match(/(criminalCaptureState|captureState)/g) || []).length + (s.match(/"type":"corrupted"/g) || []).length,
});
const rels = (await db.query(`select n.nspname s, c.relname r, c.relkind k from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where n.nspname in ('public','storage') and c.relkind in ('r','v','m','p') order by 1,2`)).rows;
const result = {};
for (const [who, role, uid] of [['anon', 'anon', ''], ['signed-in non-owner', 'authenticated', OTHER]]) {
  const per = {};
  for (const { s, r } of rels) {
    const cols = (await db.query(`select a.attname from pg_attribute a where a.attrelid = ($1||'.'||$2)::regclass and a.attnum > 0 and not a.attisdropped
      and has_column_privilege($3, a.attrelid, a.attnum, 'select') order by a.attnum`, [s, r, role])).rows.map((x) => x.attname);
    if (!cols.length) continue;
    await db.exec(`set rc.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    let rowsOut; let err = null;
    try { rowsOut = (await db.query(`select ${cols.map((c) => `"${c}"`).join(',')} from "${s}"."${r}"`)).rows; } catch (e) { err = e.message.slice(0, 100); }
    await db.exec('reset role');
    await db.exec(`set rc.uid = ''`);
    if (err) { per[`${s}.${r}`] = { cols: cols.length, err }; continue; }
    const c = count(J(rowsOut));
    per[`${s}.${r}`] = { cols: cols.length, rows: rowsOut.length, ...c, colNames: cols.join(',') };
  }
  result[who] = per;
}
// ── the campaign page road: get_gallery_map (server) and the client's fetchGalleryMap + atRestDossier ──
const wordedEntries = (v) => {
  let n = 0;
  const walk = (x) => {
    if (Array.isArray(x)) { x.forEach(walk); return; }
    if (!x || typeof x !== 'object') return;
    for (const [k, c] of Object.entries(x)) {
      if (k === '_userEdits' && c && typeof c === 'object') { for (const e of Object.values(c)) if (e && typeof e === 'object' && ['value', 'originalValue', 'editedAt'].some((q) => q in e)) n++; } else walk(c);
    }
  };
  walk(v);
  return n;
};
const viewer = { role: 'anon', uid: '' };
const retset = new Map((await db.query(`select p.proname, bool_or(p.proretset) rs from pg_proc p where p.pronamespace='public'::regnamespace group by 1`)).rows.map((x) => [x.proname, x.rs]));
async function asRole(fn) {
  await db.exec(`set rc.uid = '${viewer.uid}'`);
  await db.exec(`set role ${viewer.role}`);
  try { return await fn(); } finally { await db.exec('reset role'); await db.exec(`set rc.uid = ''`); }
}
globalThis.__RC_RPC__ = async (name, args) => {
  const keys = Object.keys(args);
  const call = `public.${name}(${keys.map((k, i) => `${k} => $${i + 1}`).join(', ')})`;
  const vals = keys.map((k) => (args[k] !== null && typeof args[k] === 'object' ? JSON.stringify(args[k]) : args[k]));
  try {
    return await asRole(async () => {
      if (retset.get(name)) return { data: (await db.query(`select * from ${call}`, vals)).rows, error: null };
      return { data: (await db.query(`select ${call} as v`, vals)).rows[0]?.v ?? null, error: null };
    });
  } catch (e) { return { data: null, error: { message: e.message } }; }
};
const gal = await import(`${ROOT}/src/lib/gallery.js`);
const mapRoads = {};
let hid = [];
const addMap = (road, payload) => {
  const t = (mapRoads[road] ||= { n: 0, tokens: 0, worded: 0, times: 0, hiddenPower: 0, capture: 0, errors: 0 });
  if (payload && payload.__error) { t.errors++; t.lastError = payload.__error; return; }
  const c = count(J(payload), hid);
  t.n++; t.tokens += c.tokens; t.times += c.times; t.hiddenPower += c.hiddenPower; t.capture += c.capture; t.worded += wordedEntries(payload);
};
for (const r of records) {
  hid = r.hiddenPowers;
  for (const [who, role, uid] of [['anon', 'anon', ''], ['signed-in non-owner', 'authenticated', OTHER]]) {
    viewer.role = role; viewer.uid = uid;
    let m;
    try { m = await asRole(async () => (await db.query(`select public.get_gallery_map($1) j`, [`m${r.k}`])).rows[0]?.j); } catch (e) { m = { __error: e.message.slice(0, 100) }; }
    if (m && !m.__error && (m.members || []).length) {
      for (const mem of m.members) { addMap(`S5 get_gallery_map.members[].settlement as ${who}`, mem.settlement); addMap(`S5 get_gallery_map.members[].chronicle as ${who}`, mem.chronicle); }
    } else addMap(`S5 get_gallery_map as ${who} (no members or error)`, m && m.__error ? m : { __error: `no members: ${J(m).slice(0, 80)}` });
    if (typeof gal.atRestDossier === 'function') {
      let cm;
      try { cm = await gal.fetchGalleryMap(`m${r.k}`); } catch (e) { cm = { __error: String(e.message).slice(0, 100) }; }
      if (cm && !cm.__error && (cm.members || []).length) {
        for (const mem of cm.members) addMap(`C5 campaign page (fetchGalleryMap + atRestDossier) as ${who}`, gal.atRestDossier({ name: mem.name, tier: mem.tier, data: mem.settlement, chronicle: mem.chronicle }));
      } else addMap(`C5 campaign page as ${who} (no members or error)`, cm && cm.__error ? cm : { __error: 'no members' });
    } else addMap(`C5 campaign page as ${who}: this tree has no atRestDossier`, { __error: 'absent' });
    viewer.role = 'anon'; viewer.uid = '';
  }
}
for (const [k, t] of Object.entries(mapRoads)) console.log(`${k} | n=${t.n} err=${t.errors} tokens=${t.tokens} worded=${t.worded} times=${t.times} hiddenPower=${t.hiddenPower} capture=${t.capture}${t.lastError ? ' lastErr=' + t.lastError : ''}`);
writeFileSync(OUT, J({ LABEL, chainFails: fails.map((f) => f.f), result, mapRoads }));
console.log(LABEL, 'chainFails', fails.map((f) => f.f).join(','));
for (const [who, per] of Object.entries(result)) {
  const tot = { tables: 0, rows: 0, tokens: 0, times: 0, worded: 0, hiddenPower: 0, capture: 0 };
  for (const [t, v] of Object.entries(per)) {
    if (v.err) { console.log(`  ${who} | ${t} | cols=${v.cols} ERR ${v.err}`); continue; }
    tot.tables++; tot.rows += v.rows; for (const k of ['tokens', 'times', 'worded', 'hiddenPower', 'capture']) tot[k] += v[k];
    if (v.rows || v.tokens) console.log(`  ${who} | ${t} | cols=${v.cols} rows=${v.rows} tokens=${v.tokens} times=${v.times} worded=${v.worded} hiddenPower=${v.hiddenPower} capture=${v.capture}`);
  }
  console.log(`${who} TOTAL readable relations=${tot.tables} rows=${tot.rows} tokens=${tot.tokens} times=${tot.times} worded=${tot.worded} hiddenPower=${tot.hiddenPower} capture=${tot.capture}`);
}
