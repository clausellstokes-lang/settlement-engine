// READER CLOSE (1): the STORED PROSE projection (publicProse, 211) on the public roads, composed owner-side
// by each tree's own composer from the edited record, as the save does (saves.js :: publicProseForRow).
// node --import ./register2.mjs prose-roads.mjs <treeRoot> <label> <records.json> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { bootChain } from './chain2.mjs';

const [ROOT, LABEL, RECS, OUT] = process.argv.slice(2);
const { TS, records } = JSON.parse(readFileSync(RECS, 'utf8'));
const { db } = await bootChain(join(ROOT, 'supabase/migrations'));
const gv = await import(`${ROOT}/src/domain/display/galleryVeil.js`);
const { composePublicProse } = await import(`${ROOT}/src/components/new/publicProseCompose.js`);
const viewer = { role: 'anon', uid: '' };
const retset = new Map((await db.query(`select p.proname, bool_or(p.proretset) rs from pg_proc p where p.pronamespace='public'::regnamespace group by 1`)).rows.map((r) => [r.proname, r.rs]));
async function asRole(fn) { await db.exec(`set rc.uid = '${viewer.uid}'`); await db.exec(`set role ${viewer.role}`); try { return await fn(); } finally { await db.exec('reset role'); await db.exec(`set rc.uid = ''`); } }
globalThis.__RC_RPC__ = async (name, args) => {
  const keys = Object.keys(args);
  const call = `public.${name}(${keys.map((k, i) => `${k} => $${i + 1}`).join(', ')})`;
  const vals = keys.map((k) => (args[k] !== null && typeof args[k] === 'object' ? JSON.stringify(args[k]) : args[k]));
  try { return await asRole(async () => (retset.get(name) ? { data: (await db.query(`select * from ${call}`, vals)).rows, error: null } : { data: (await db.query(`select ${call} as v`, vals)).rows[0]?.v ?? null, error: null })); } catch (e) { return { data: null, error: { message: e.message } }; }
};
const gal = await import(`${ROOT}/src/lib/gallery.js`);
const J = (v) => JSON.stringify(v ?? null);
const count = (v, r) => {
  const s = J(v);
  let worded = 0;
  const walk = (x) => { if (Array.isArray(x)) { x.forEach(walk); return; } if (!x || typeof x !== 'object') return; for (const [k, c] of Object.entries(x)) { if (k === '_userEdits' && c && typeof c === 'object') { for (const e of Object.values(c)) if (e && typeof e === 'object' && ['value', 'originalValue', 'editedAt'].some((q) => q in e)) worded++; } else walk(c); } };
  walk(v);
  return { tokens: (s.match(/⟦O\d+⟧/g) || []).length, worded, times: s.split(TS).length - 1, hiddenPower: r.hiddenPowers.reduce((a, h) => a + (s.split(h).length - 1), 0), capture: (s.match(/"(criminalCaptureState|captureState)"/g) || []).length, bytes: s.length };
};
const sum = {};
const add = (road, c) => { const t = (sum[road] ||= { n: 0, tokens: 0, worded: 0, times: 0, hiddenPower: 0, capture: 0, bytes: 0, empty: 0 }); t.n++; for (const k of ['tokens', 'worded', 'times', 'hiddenPower', 'capture', 'bytes']) t[k] += c[k]; if (c.bytes <= 4) t.empty++; };
const OWNER = (i) => `00000000-0000-0000-0000-${String(100000000000 + i)}`;
let composed = 0;
for (const r of records) {
  const prose = composePublicProse(r.record);
  if (!prose) continue;
  composed++;
  add('P0 the stored projection as composed (owner-side)', count(prose, r));
  const data = { ...r.record, publicProse: prose };
  await db.query(`insert into auth.users(id) values ($1)`, [OWNER(r.k)]);
  await db.query(`insert into public.profiles(id) values ($1) on conflict do nothing`, [OWNER(r.k)]);
  await db.query(`insert into public.settlements(user_id,name,tier,data,is_public,public_slug,unlisted_slug,visibility,gallery_importable,gallery_member_overrides)
    values ($1,$2,$3,$4::jsonb,true,$5,$6,'unlisted',true,$7::jsonb)`, [OWNER(r.k), `Town ${r.k}`, r.tier, J(data), `pp${r.k}`, `pu${r.k}`, J(gv.writeShareVeil({}, []))]);
  const g = await asRole(async () => (await db.query(`select data from public.get_gallery_dossier($1)`, [`pp${r.k}`])).rows[0]?.data);
  add('S1 get_gallery_dossier.data.publicProse as anon', count(g?.publicProse, r));
  const u = await asRole(async () => (await db.query(`select public.get_unlisted_dossier($1) j`, [`pu${r.k}`])).rows[0]?.j);
  add('S2 get_unlisted_dossier.dossier.publicProse as anon', count(u?.dossier?.publicProse, r));
  const page = await gal.fetchPublicDossier(`pp${r.k}`);
  add('C1 gallery page settlement.publicProse as anon', count(page?.settlement?.publicProse, r));
  const party = await gal.fetchPublicDossier(`pu${r.k}`);
  add('C2 party link settlement.publicProse as anon', count(party?.settlement?.publicProse, r));
}
writeFileSync(OUT, JSON.stringify({ LABEL, composed, sum }, null, 1));
console.log(LABEL, 'composed', composed);
for (const [k, t] of Object.entries(sum)) console.log(`${k} | n=${t.n} empty=${t.empty} tokens=${t.tokens} worded=${t.worded} times=${t.times} hiddenPower=${t.hiddenPower} capture=${t.capture} bytes=${t.bytes}`);
