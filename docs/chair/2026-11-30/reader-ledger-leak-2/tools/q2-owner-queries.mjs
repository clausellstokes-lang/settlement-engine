#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe q2-owner-queries: THE TWO COUNT QUERIES OF OWNER-REQUEST.md,
 * RUN AS WRITTEN ON ROWS WRITTEN BY THE PRODUCT's OWN ROUTE, AND THE FORMS THAT WOULD RUN.
 *
 *   Q_TOWNS=2 node q2-owner-queries.mjs <out.json>
 *
 * Master's chain (001..203) under PGlite. Per town, public rows in the shapes master's client
 * stores: a live share; a public frozen copy of an UNEDITED town (the ordinary row); a public
 * frozen copy of an edited town; a DM-wide frozen copy with the switch turned off by master's
 * own save (the leak); the owner's DM share; a public copy with one person revealed on
 * purpose; a DM-wide copy, switch off, one person revealed. Each query is run over the whole
 * table (as the note writes it) and then row by row, so the answer says WHICH rows each form
 * counts and which form raises.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { CURE, MASTER, tree, configSweep, birth, seedOf, plant, json, now } from './lib.mjs';
import { chain, asRole } from './sqlkit.mjs';

const out = process.argv[2] || 'q2-owner-queries.json';
const Q_TOWNS = Number(process.env.Q_TOWNS || 2);
const C = await tree(CURE); const M = await tree(MASTER); const cfg = configSweep(MASTER);
const { db } = await chain(MASTER, { through: 203 });
const OWNER = '00000000-0000-4000-8000-00000000000a';
await db.query('insert into auth.users(id, email) values ($1, $2) on conflict do nothing', [OWNER, 'a@example.invalid']);
await db.query('insert into public.profiles(id) values ($1) on conflict do nothing', [OWNER]);
await db.query('update public.profiles set tier = $2 where id = $1', [OWNER, 'premium']);
const asOwner = (fn) => asRole(db, 'authenticated', OWNER, fn);
const AT = '2026-01-01T00:00:00.000Z';
const snap = (T, payload, base = {}) => T.V.writeShareVeil(base, [], { mode: 'snapshot', at: AT, snapshot: payload });
const live = (T, base = {}) => T.V.writeShareVeil(base, [], { mode: 'live', at: AT });
const rows = [];
async function mk(town, variant, data, { shareDm = false, overrides = {}, thenOff = false } = {}) {
  const id = await asOwner(async () => (await db.query('insert into public.settlements(user_id, name, tier, data) values ($1,$2,$3,$4::jsonb) returning id', [OWNER, `${town} ${variant}`, data.tier || 'town', JSON.stringify(data)])).rows[0].id);
  await asOwner(() => db.query('update public.settlements set gallery_share_dm = $2, gallery_member_overrides = $3::jsonb where id = $1', [id, shareDm, JSON.stringify(overrides)]));
  await asOwner(() => db.query('select public.publish_settlement($1)', [id]));
  if (thenOff) await asOwner(() => db.query('update public.settlements set gallery_share_dm = false, gallery_member_overrides = $2::jsonb where id = $1', [id, JSON.stringify(overrides)]));
  rows.push({ id, town, variant });
}
for (let k = 0; k < Q_TOWNS; k += 1) {
  const town = seedOf(k);
  const born = json(birth(C, cfg, k));
  const rec = plant(C, birth(C, cfg, k), { route: 'immer', tag: `q${k}.` }).rec;
  const n0 = M.P.galleryMemberKey(rec.npcs[0]);
  await mk(town, '1 live share, edited town', rec, { overrides: live(M) });
  await mk(town, '2 public frozen copy, UNEDITED town (the ordinary row)', born, { overrides: snap(M, M.V.galleryPayloadFor(born, {})) });
  await mk(town, '3 public frozen copy, edited town', rec, { overrides: snap(M, M.V.galleryPayloadFor(rec, {})) });
  await mk(town, '4 DM-wide frozen copy, the switch turned off (THE LEAK)', rec, { shareDm: true, overrides: snap(M, M.V.galleryPayloadFor(rec, { shareDm: true })), thenOff: true });
  await mk(town, '5 the owner\'s DM share (DM-wide copy, switch on)', rec, { shareDm: true, overrides: snap(M, M.V.galleryPayloadFor(rec, { shareDm: true })) });
  await mk(town, '6 public frozen copy, one person revealed on purpose', rec, { overrides: snap(M, M.V.galleryPayloadFor(rec, { memberOverrides: { [n0]: { revealDm: true } } }), { [n0]: { revealDm: true } }) });
  await mk(town, '7 DM-wide copy, switch off, UNEDITED town', born, { shareDm: true, overrides: snap(M, M.V.galleryPayloadFor(born, { shareDm: true })), thenOff: true });
  await mk(town, '8 a share made BEFORE the veil (no mark), edited town', rec, { overrides: {} });
}
const SNAP = `gallery_member_overrides #> '{$veil,snapshot}'`;
const FORMS = {
  '(a) as written': `is_public and jsonb_path_exists(${SNAP}, 'strict $.**._userEdits.*.originalValue')`,
  '(b) as written': `is_public and gallery_share_dm is not true and jsonb_typeof(${SNAP}) = 'object' and jsonb_path_exists(${SNAP}, 'strict $.npcs[*].goal')`,
  '(b) lax: $.npcs[*].goal': `is_public and gallery_share_dm is not true and jsonb_typeof(${SNAP}) = 'object' and jsonb_path_exists(${SNAP}, '$.npcs[*].goal')`,
  '(b) lax, a goal that is not null': `is_public and gallery_share_dm is not true and jsonb_typeof(${SNAP}) = 'object' and jsonb_path_exists(${SNAP}, '$.npcs[*].goal ? (@ != null)')`,
  '(b) strict with silent => true': `is_public and gallery_share_dm is not true and jsonb_typeof(${SNAP}) = 'object' and jsonb_path_exists(${SNAP}, 'strict $.npcs[*].goal', '{}', true)`,
  '(b) by the operator: @? \'$.npcs[*].goal\'': `is_public and gallery_share_dm is not true and jsonb_typeof(${SNAP}) = 'object' and (${SNAP}) @? '$.npcs[*].goal'`,
  '(c) a LIVE record that holds an original (not asked by the note)': `is_public and jsonb_path_exists(data, 'strict $.**._userEdits.*.originalValue')`,
};
// THE NOTE's OWN QUERIES (env NOTE=<path to OWNER-REQUEST.md>): the first ```sql block, each statement as written.
if (process.env.NOTE) {
  const text = readFileSync(process.env.NOTE, 'utf8');
  const block = (text.match(/```sql\n([\s\S]*?)```/) || [])[1] || '';
  const statements = block.split('\n').map(l => l.replace(/^\s{0,3}/, '')).filter(l => !/^\s*--/.test(l)).join('\n').split(';').map(x => x.trim()).filter(Boolean);
  for (const k of Object.keys(FORMS)) delete FORMS[k];
  statements.forEach((st, i) => { const w = st.replace(/^[\s\S]*?\bwhere\b/i, '').trim(); FORMS[`the note's query (${'abcdefgh'[i]}) as written: ${w.replace(/\s+/g, ' ').slice(0, 70)}`] = w; });
}
const R = { probe: 'q2-owner-queries', at: now(), towns: Q_TOWNS, rows: rows.length, forms: {} };
for (const [label, where] of Object.entries(FORMS)) {
  const f = { whole: null, wholeError: null, byVariant: {}, errorsByVariant: {} };
  try { f.whole = Number((await db.query(`select count(*)::int as n from public.settlements where ${where}`)).rows[0].n); } catch (e) { f.wholeError = String(e.message).slice(0, 160); }
  for (const r of rows) {
    try { const n = Number((await db.query(`select count(*)::int as n from public.settlements where id = $1 and ${where}`, [r.id])).rows[0].n); f.byVariant[r.variant] = (f.byVariant[r.variant] || 0) + n; }
    catch (e) { f.errorsByVariant[r.variant] = String(e.message).slice(0, 120); }
  }
  R.forms[label] = f;
  console.log(`\n${label}\n   whole table: ${f.wholeError ? `ERROR: ${f.wholeError}` : f.whole}`);
  for (const v of [...new Set(rows.map(r => r.variant))]) console.log(`   ${v.padEnd(62)} ${f.errorsByVariant[v] ? `ERROR: ${f.errorsByVariant[v]}` : `${f.byVariant[v] || 0} of ${Q_TOWNS}`}`);
}
// The backfill's own first statement (its two counts), for comparison.
try {
  const sql = readFileSync(`${CURE}/supabase/backfills/204_bare_user_edit_snapshots.backfill.sql`, 'utf8');
  R.backfillFileHead = sql.split('\n').filter(l => /^--/.test(l)).slice(0, 12).join('\n');
} catch (e) { R.backfillFileHead = String(e.message); }
writeFileSync(out, JSON.stringify(R, null, 1));
