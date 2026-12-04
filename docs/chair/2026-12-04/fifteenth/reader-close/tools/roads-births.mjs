// READER CLOSE (1): every public road of a tree, on the same edited records.
// node --import ./register.mjs roads-births.mjs <treeRoot> <label> <records.json> <out.json> [extraSqlFile]
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { bootChain } from './chain2.mjs';

const [ROOT, LABEL, RECS, OUT, EXTRA] = process.argv.slice(2);
const { TS, records } = JSON.parse(readFileSync(RECS, 'utf8'));
const after = EXTRA ? [[EXTRA, readFileSync(EXTRA, 'utf8')]] : null;
const { db, fails } = await bootChain(join(ROOT, 'supabase/migrations'), { after });
const ps = await import(`${ROOT}/src/domain/display/publicSafe.js`);
const gv = await import(`${ROOT}/src/domain/display/galleryVeil.js`);
let compose = null;
try { compose = (await import(`${ROOT}/src/components/new/publicProseCompose.js`)).composePublicProse; } catch { compose = null; }

// ── the mock's RPC answerer, as the current viewer ──
const viewer = { role: 'anon', uid: '' };
const retset = new Map((await db.query(`select p.proname, bool_or(p.proretset) rs from pg_proc p where p.pronamespace='public'::regnamespace group by 1`)).rows.map((r) => [r.proname, r.rs]));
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

// ── users and rows ──
const OWNER = (i) => `00000000-0000-0000-0000-${String(100000000000 + i)}`;
const OTHER = '00000000-0000-0000-0000-00000000beef';
await db.query(`insert into auth.users(id) values ($1)`, [OTHER]);
await db.query(`insert into public.profiles(id) values ($1) on conflict do nothing`, [OTHER]);
await db.query(`update public.profiles set tier='premium' where id=$1`, [OTHER]);
const rows = [];
for (const r of records) {
  const rec = r.record;
  let data = rec;
  let prose = null;
  if (compose) { try { prose = compose(rec); } catch { prose = null; } if (prose) data = { ...rec, publicProse: prose }; }
  const uid = OWNER(r.k);
  await db.query(`insert into auth.users(id) values ($1)`, [uid]);
  await db.query(`insert into public.profiles(id) values ($1) on conflict do nothing`, [uid]);
  // (a) marked veil, live; (b) marked veil, snapshot = the WHOLE DM record stored with the switch off (LL-6's worst case)
  const live = gv.writeShareVeil({}, []);
  const snap = gv.writeShareVeil({}, [], { mode: 'snapshot', at: '2026-11-30T00:00:00.000Z', snapshot: data });
  for (const [variant, ov] of [['live', live], ['snap', snap]]) {
    const pub = `p${variant}${r.k}`;
    const unl = `u${variant}${r.k}`;
    await db.query(`insert into public.settlements(user_id,name,tier,data,is_public,public_slug,unlisted_slug,visibility,gallery_importable,gallery_member_overrides)
      values ($1,$2,$3,$4::jsonb,true,$5,$6,'unlisted',true,$7::jsonb)`, [uid, `Town ${r.k}`, r.tier, JSON.stringify(data), pub, unl, JSON.stringify(ov)]);
    rows.push({ r, variant, pub, unl, data, prose: !!prose });
  }
}

// ── counters ──
const J = (v) => JSON.stringify(v ?? null);
const tokens = (v) => (J(v).match(/⟦O\d+⟧/g) || []).length;
const times = (v) => J(v).split(TS).length - 1;
function worded(v) {
  let n = 0;
  const walk = (x) => {
    if (Array.isArray(x)) { x.forEach(walk); return; }
    if (!x || typeof x !== 'object') return;
    for (const [k, c] of Object.entries(x)) {
      if (k === '_userEdits' && c && typeof c === 'object') {
        for (const e of Object.values(c)) if (e && typeof e === 'object' && ['value', 'originalValue', 'editedAt'].some((q) => q in e)) n++;
      } else walk(c);
    }
  };
  walk(v);
  return n;
}
function tokenPaths(v) {
  const out = {};
  const walk = (x, p) => {
    if (typeof x === 'string') {
      const m = x.match(/⟦O\d+⟧/g);
      if (m) { const key = p.replace(/\.\d+(?=\.|$)/g, '[]'); out[key] = (out[key] || 0) + m.length; }
      return;
    }
    if (Array.isArray(x)) { x.forEach((c, i) => walk(c, `${p}.${i}`)); return; }
    if (x && typeof x === 'object') for (const [k, c] of Object.entries(x)) walk(c, p ? `${p}.${k}` : k);
  };
  walk(v, '');
  return out;
}
function veil(v, r) {
  const s = J(v);
  const hp = r.hiddenPowers.reduce((a, h) => a + (s.split(h).length - 1), 0);
  const capture = (s.match(/"(criminalCaptureState|captureState)"/g) || []).length + (s.match(/"type":"corrupted"/g) || []).length;
  return { hiddenPowerNames: hp, captureKeys: capture };
}
const roads = {};
const add = (road, payload, r) => {
  const t = (roads[road] ||= { n: 0, tokens: 0, worded: 0, times: 0, hiddenPowerNames: 0, captureKeys: 0, errors: 0, nulls: 0, tokenPaths: {} });
  if (payload && payload.__error) { t.errors++; t.lastError = payload.__error; return; }
  if (payload == null) t.nulls++;
  t.n++; t.tokens += tokens(payload); t.worded += worded(payload); t.times += times(payload);
  const vv = veil(payload, r); t.hiddenPowerNames += vv.hiddenPowerNames; t.captureKeys += vv.captureKeys;
  for (const [k, c] of Object.entries(tokenPaths(payload))) t.tokenPaths[k] = (t.tokenPaths[k] || 0) + c;
};
async function asViewer(role, uid, fn) {
  viewer.role = role; viewer.uid = uid;
  try { return await fn(); } catch (e) { return { __error: String(e.message).slice(0, 120) }; } finally { viewer.role = 'anon'; viewer.uid = ''; }
}
const q = async (sql, args) => asRole(async () => (await db.query(sql, args)).rows);

for (const row of rows) {
  const { r, variant, pub, unl } = row;
  const v = `[${variant}]`;
  if (variant === 'live') add('C0 toPublicSafe(record) (pre-publish preview)', ps.toPublicSafe(row.data), r);
  for (const [who, role, uid] of [['anon', 'anon', ''], ['signed-in non-owner', 'authenticated', OTHER]]) {
    const g = await asViewer(role, uid, async () => (await q(`select data, gallery_member_overrides o, chronicle from public.get_gallery_dossier($1)`, [pub]))[0]);
    add(`S1 get_gallery_dossier.data ${v} as ${who}`, g?.__error ? g : g?.data, r);
    add(`S1 get_gallery_dossier.overrides ${v} as ${who}`, g?.__error ? g : g?.o, r);
    const u = await asViewer(role, uid, async () => (await q(`select public.get_unlisted_dossier($1) j`, [unl]))[0]?.j);
    add(`S2 get_unlisted_dossier.dossier ${v} as ${who}`, u?.__error ? u : u?.dossier, r);
    add(`S2 get_unlisted_dossier.publicProse ${v} as ${who}`, u?.__error ? u : u?.dossier?.publicProse, r);
    add(`S2 get_unlisted_dossier.overrides ${v} as ${who}`, u?.__error ? u : u?.gallery_member_overrides, r);
    const page = await asViewer(role, uid, () => gal.fetchPublicDossier(pub));
    add(`C1 gallery page (gallery.js fetchPublicDossier) ${v} as ${who}`, page, r);
    const party = await asViewer(role, uid, () => gal.fetchPublicDossier(unl));
    add(`C2 party link (gallery.js fetchPublicDossier, unlisted) ${v} as ${who}`, party, r);
  }
  const im = await asViewer('authenticated', OTHER, async () => (await q(`select * from public.import_gallery_dossier($1)`, [pub]))[0]);
  add(`S3 import_gallery_dossier ${v} as premium non-owner`, im, r);
  const cim = await asViewer('authenticated', OTHER, () => gal.fetchDossierForImport(pub));
  add(`C3 gallery.js fetchDossierForImport ${v} as premium non-owner`, cim, r);
}
const tiles = await asViewer('anon', '', async () => q(`select * from public.list_gallery_dossiers(0, 200)`, []));
add('S4 list_gallery_dossiers (every tile) as anon', tiles, { hiddenPowers: records.flatMap((x) => x.hiddenPowers) });

writeFileSync(OUT, JSON.stringify({ LABEL, chainFails: fails, rows: rows.length, proseComposed: rows.filter((x) => x.prose).length, roads }, null, 1));
console.log(LABEL, 'rows', rows.length, 'proseComposed', rows.filter((x) => x.prose).length, 'chainFails', fails.map((f) => f.f).join(','));
for (const [k, t] of Object.entries(roads)) {
  console.log(`${k} | n=${t.n} null=${t.nulls} err=${t.errors} tokens=${t.tokens} worded=${t.worded} times=${t.times} hiddenPower=${t.hiddenPowerNames} capture=${t.captureKeys}${t.lastError ? ' lastErr=' + t.lastError : ''}`);
}
