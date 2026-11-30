#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe b1-rpc: WHAT A NON-OWNER IS ANSWERED, WHOLE, KEY BY KEY.
 *
 *   RPC_TOWNS=12 node b1-rpc.mjs <out.json>
 *
 * Master's whole chain (001..203) under PGlite with a Supabase-like scaffold (default
 * privileges; `sqlkit.mjs`). Rows are written BY THE PRODUCT's OWN ROUTE AS THE OWNER
 * (authenticated, through row level security: insert, the gallery update, `publish_settlement`,
 * `share_settlement_unlisted`), in the shapes production can hold today (master's client wrote
 * them). Then every answer a non-owner can get is read THREE TIMES: on 203, after the cure's
 * 204 AS A FILE, and after the cure's optional backfill:
 *
 *   get_gallery_dossier (anon; a non-owner), import_gallery_dossier (a premium non-owner; a
 *   free one; anon), get_unlisted_dossier, get_gallery_map (its members), the table itself.
 *
 * Each answer is walked whole: ledger entries and their keys; the marks ⟦O…⟧ (an original a
 * DM typed over) anywhere; the DM's TYPED secret and goal (private typed words); sentinels
 * planted in every DM-only place (notes, hooks, compass, AI blobs, seed, version history, the
 * event log); every key name the public projection must not carry. And each is compared with
 * the cure's CLIENT (the sanitizer against `toPublicSafe`; the overrides column against
 * `clampHeldSnapshot`), canonical JSON.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  CURE, MASTER, tree, configSweep, birth, seedOf, plant, json, canon, leaves, ledgerFacts, addInto, keyCount, O_RE, now,
} from './lib.mjs';
import { chain, asRole, splitSql, migrationFiles } from './sqlkit.mjs';

const out = process.argv[2] || 'b1-rpc.json';
const RPC_TOWNS = Number(process.env.RPC_TOWNS || 12);
const C = await tree(CURE);
const M = await tree(MASTER);
const cfg = configSweep(MASTER);
const t0 = Date.now();
const { db } = await chain(MASTER, { through: 203 });

const OWNER = '00000000-0000-4000-8000-00000000000a';
const READER = '00000000-0000-4000-8000-00000000000b'; // a premium NON-owner
const FREE = '00000000-0000-4000-8000-00000000000c';   // a free non-owner
for (const [uid, tier] of [[OWNER, 'premium'], [READER, 'premium'], [FREE, 'free']]) {
  await db.query('insert into auth.users(id, email) values ($1, $2) on conflict do nothing', [uid, `${uid.slice(-1)}@example.invalid`]);
  await db.query('insert into public.profiles(id) values ($1) on conflict do nothing', [uid]);
  await db.query('update public.profiles set tier = $2 where id = $1', [uid, tier]);
}

// ── sentinels in every DM-only place of a record ──────────────────────────────────────
const DM = (where) => `⟦DM:${where}⟧`;
const DM_RE = /⟦DM:[^⟧]*⟧/g;
function withSentinels(rec) {
  const r = json(rec);
  r.dmNotes = DM('dmNotes'); r.notes = DM('notes'); r.dossierNotes = DM('dossierNotes'); r.narrativeNotes = DM('narrativeNotes');
  r.plotHooks = [{ title: DM('plotHooks.title'), description: DM('plotHooks.description') }];
  r.dmCompass = { text: DM('dmCompass') }; r._seed = DM('_seed'); r._config = { x: DM('_config') };
  r.aiData = { text: DM('aiData') }; r.pendingEdits = [DM('pendingEdits')]; r.userCanon = { x: DM('userCanon') };
  r.dmLayer = { x: DM('dmLayer') }; r.decrees = [{ x: DM('decrees') }];
  r.simulationTraceNote = DM('unlisted top-level key');
  if (r.config && typeof r.config === 'object') { r.config._seed = DM('config._seed'); r.config.latentPantheon = { x: DM('config.latentPantheon') }; }
  for (const n of r.npcs || []) { n.plotHooks = [DM('npc.plotHooks')]; n.relationships = [{ note: DM('npc.relationships') }]; n.dmNote = DM('npc.dmNote'); }
  for (const f of r.factions || []) for (const m of f.members || []) { m.goal = { short: DM('member.goal') }; m.secret = { what: DM('member.secret') }; }
  return r;
}
// The typed words of a person's secret and goal are PRIVATE typed words (never to a default reader).
const privateTyped = (plants) => new Set(plants.filter(p => p.kind === 'npc' && /^(secret|goal)\./.test(p.path)).map(p => JSON.stringify(p.typed).slice(1, -1)));

// ── the product's own route, as the owner ─────────────────────────────────────────────
const asOwner = (fn) => asRole(db, 'authenticated', OWNER, fn);
async function ownerInsert(name, data, extra = {}) {
  return asOwner(async () => (await db.query(
    'insert into public.settlements(user_id, name, tier, data, ai_data, campaign_state, version_history, seed) values ($1,$2,$3,$4::jsonb,$5::jsonb,$6::jsonb,$7::jsonb,$8) returning id',
    [OWNER, name, data.tier || 'town', JSON.stringify(data), JSON.stringify(extra.ai_data || {}), extra.campaign_state ? JSON.stringify(extra.campaign_state) : null,
      JSON.stringify([{ at: '2026-01-01', data: { note: DM('version_history') } }]), DM('seed column')])).rows[0].id);
}
const ownerGallery = (id, patch) => asOwner(async () => {
  const keys = Object.keys(patch);
  await db.query(`update public.settlements set ${keys.map((k, i) => `${k} = $${i + 2}${/overrides/.test(k) ? '::jsonb' : ''}`).join(', ')} where id = $1`,
    [id, ...keys.map(k => (/overrides/.test(k) ? JSON.stringify(patch[k]) : patch[k]))]);
});
const ownerPublish = (id) => asOwner(async () => (await db.query('select public.publish_settlement($1) as slug', [id])).rows[0].slug);
const ownerUnlisted = (id) => asOwner(async () => (await db.query('select public.share_settlement_unlisted($1) as slug', [id])).rows[0].slug);

const AT = '2026-01-01T00:00:00.000Z';
const snap = (T, payload, base = {}, deltas = []) => T.V.writeShareVeil(base, deltas, { mode: 'snapshot', at: AT, snapshot: payload });
const live = (T, base = {}) => T.V.writeShareVeil(base, [], { mode: 'live', at: AT });

const rows = [];
const add = (r) => { rows.push(r); return r; };
for (let k = 0; k < RPC_TOWNS; k += 1) {
  const seed = seedOf(k);
  const p = plant(C, birth(C, cfg, k), { route: 'immer', tag: `t${k}.` });
  const rec = withSentinels(p.rec);
  const priv = privateTyped(p.plants);
  const n0 = M.P.galleryMemberKey(rec.npcs[0]);
  const n1 = rec.npcs[1] ? M.P.galleryMemberKey(rec.npcs[1]) : n0;
  const mk = async (variant, { shareDm = false, overrides = {}, narrated = false, importable = false, data = rec, ai = {}, base = null, thenOff = false, campaign = null } = {}) => {
    const id = await ownerInsert(`${seed} ${variant}`, data, { ai_data: ai, campaign_state: campaign });
    await ownerGallery(id, { gallery_share_dm: shareDm, gallery_share_narrated: narrated, gallery_importable: importable, gallery_member_overrides: overrides });
    const slug = await ownerPublish(id);
    // master's "Save gallery details" with the switch turned off: the overrides re-written AS HELD.
    if (thenOff) await ownerGallery(id, { gallery_share_dm: false, gallery_member_overrides: overrides });
    return add({ town: seed, variant, id, slug, shareDm: thenOff ? false : shareDm, overrides, base: base || data, priv, importable });
  };
  await mk('A live share (veil marker)', { overrides: live(M) });
  await mk('B pre-veil share (overrides {})', {});
  await mk('C public frozen copy stored by master', { overrides: snap(M, M.V.galleryPayloadFor(rec, {})) });
  await mk('D DM-wide frozen copy, the switch turned OFF by master\'s save', { shareDm: true, overrides: snap(M, M.V.galleryPayloadFor(rec, { shareDm: true })), thenOff: true });
  await mk('E the owner\'s DM share (DM-wide copy)', { shareDm: true, overrides: snap(M, M.V.galleryPayloadFor(rec, { shareDm: true })) });
  await mk('F live, one person revealed per member', { overrides: live(M, { [n0]: { revealDm: true } }) });
  await mk('G public frozen copy with one person revealed in it', { overrides: snap(M, M.V.galleryPayloadFor(rec, { memberOverrides: { [n0]: { revealDm: true } } }), { [n0]: { revealDm: true } }) });
  await mk('H DM-wide copy, switch off, one revealed and one explicitly hidden', { shareDm: true, overrides: snap(M, M.V.galleryPayloadFor(rec, { shareDm: true }), { [n0]: { revealDm: true }, [n1]: { revealDm: false } }), thenOff: true });
  await mk('I the DM share with one person explicitly hidden (live)', { shareDm: true, overrides: live(M, { [n0]: { revealDm: false } }) });
  // The narrated share: the base is ai_data.aiSettlement, a refined clone that holds its own ledgers and copies.
  await mk('J narrated share (the base is ai_data.aiSettlement)', { narrated: true, overrides: live(M), data: json(birth(C, cfg, k)), ai: { aiSettlement: rec, narrativeMode: 'narrated', aiDailyLife: DM('aiDailyLife') }, base: rec });
  await mk('K importable frozen share', { importable: true, overrides: snap(M, M.V.galleryPayloadFor(rec, {})) });
  await mk('L the DM share, importable (live)', { shareDm: true, importable: true, overrides: live(M) });
  // The party link.
  const uid = await ownerInsert(`${seed} M party link`, rec, {});
  add({ town: seed, variant: 'M party link (unlisted)', id: uid, unlistedSlug: await ownerUnlisted(uid), shareDm: false, overrides: {}, base: rec, priv });
  // A member of a shared campaign that is NOT itself public.
  const pid = await ownerInsert(`${seed} N private member of a shared campaign`, rec, { campaign_state: { phase: 'canon', eventLog: [{ id: 'e1', type: 'RENAME', narrativeSummary: DM('eventLog.narrativeSummary'), dmNote: DM('eventLog.dmNote'), event: { title: DM('eventLog.event.title'), secret: DM('eventLog.event.secret') } }] } });
  add({ town: seed, variant: 'N private member of a shared campaign', id: pid, mapMember: true, shareDm: false, overrides: {}, base: rec, priv });
  if ((k + 1) % 4 === 0) console.error(`rows written for ${k + 1}/${RPC_TOWNS} towns (${rows.length} rows, ${Math.round((Date.now() - t0) / 1000)}s)`);
}
// One shared campaign map over every row (public and private alike) of the owner.
const mapSlug = 'readermap0001';
await db.query(`insert into public.saved_maps(user_id, name, map_data, is_public, public_slug, share_kind, gallery_share_campaign, published_at) values ($1, 'Reader realm', $2::jsonb, true, $3, 'map_with_campaign', true, now())`,
  [OWNER, JSON.stringify({ campaign: { settlementIds: rows.map(r => r.id), mapState: { seed: 'x' }, worldState: { secret: DM('map.worldState') } } }), mapSlug]);

// ── reading ────────────────────────────────────────────────────────────────────────────
const PRIVATE_KEYS = ['secret', 'goal', 'plotHooks', 'dmNotes', 'dmNote', 'notes', 'dossierNotes', 'narrativeNotes', 'dmCompass', 'aiData', 'aiSettlement', 'aiDailyLife', '_seed', '_config', 'latentPantheon', 'pendingEdits', 'userCanon', 'dmLayer', 'decrees', 'originalValue', 'editedAt', 'version_history', 'relationships@npc'];
function facts(doc, priv) {
  const text = JSON.stringify(doc) || '';
  const f = { ...ledgerFacts(doc), dmSentinels: (text.match(DM_RE) || []).length, privateTyped: 0, privateKeys: {} };
  if (priv) for (const t of priv) if (text.includes(t)) f.privateTyped += 1;
  for (const key of PRIVATE_KEYS) { const n = key === 'relationships@npc' ? (doc && Array.isArray(doc.npcs) ? doc.npcs.filter(x => x && x.relationships !== undefined).length : 0) : keyCount(doc, key); if (n) f.privateKeys[key] = n; }
  f.dmWhere = [...new Set(text.match(DM_RE) || [])].slice(0, 12);
  return f;
}
const offAllow = (doc) => (doc && typeof doc === 'object' && !Array.isArray(doc) ? Object.keys(doc).filter(key => !C.P.PUBLIC_TOPLEVEL_KEYS.includes(key)) : []);
const dossier = async (role, uid, slug) => asRole(db, role, uid, async () => (await db.query('select * from public.get_gallery_dossier($1)', [slug])).rows[0] || null);

async function readAll(phase) {
  const T = { phase, byVariant: {}, clientEqual: {}, notes: [] };
  const tally = (variant, answer, f) => {
    const v = ((T.byVariant[variant] ||= {})[answer] ||= { rows: 0, entries: 0, bare: 0, originalValue: 0, editedAt: 0, value: 0, marksO: 0, marksOOutside: 0, typedInLedger: 0, dmSentinels: 0, privateTyped: 0, privateKeys: {}, offAllowlist: {}, dmWhere: {} });
    v.rows += 1;
    for (const key of ['entries', 'bare', 'originalValue', 'editedAt', 'value', 'marksO', 'marksOOutside', 'typedInLedger', 'dmSentinels', 'privateTyped']) v[key] += f[key] || 0;
    addInto(v.privateKeys, f.privateKeys);
    for (const w of f.dmWhere || []) v.dmWhere[w] = (v.dmWhere[w] || 0) + 1;
    for (const key of f.offAllowlist || []) v.offAllowlist[key] = (v.offAllowlist[key] || 0) + 1;
  };
  const eq = (name, ok) => { const e = (T.clientEqual[name] ||= { equal: 0, of: 0 }); e.of += 1; if (ok) e.equal += 1; };
  for (const r of rows) {
    if (r.slug) {
      const a = await dossier('anon', null, r.slug);
      if (!a) { T.notes.push(`${r.variant}: no row for anon`); continue; }
      const fd = facts(a.data, r.priv); fd.offAllowlist = r.shareDm ? [] : offAllow(a.data);
      tally(r.variant, 'anon get_gallery_dossier.data', fd);
      const snapshot = a.gallery_member_overrides && a.gallery_member_overrides.$veil && a.gallery_member_overrides.$veil.snapshot;
      const fo = facts(a.gallery_member_overrides, r.priv); fo.offAllowlist = r.shareDm ? [] : offAllow(snapshot);
      tally(r.variant, 'anon get_gallery_dossier.gallery_member_overrides', fo);
      const others = { ...a }; delete others.data; delete others.gallery_member_overrides;
      tally(r.variant, 'anon get_gallery_dossier, every other column', facts(others, r.priv));
      // …against the cure's CLIENT.
      if (!r.shareDm) {
        eq(`data = toPublicSafe [${r.variant.slice(0, 1)}]`, canon(a.data) === canon(json(C.P.toPublicSafe(r.base, { memberOverrides: r.overrides }))));
        eq(`overrides = clampHeldSnapshot [${r.variant.slice(0, 1)}]`, canon(a.gallery_member_overrides) === canon(json(C.V.clampHeldSnapshot(r.overrides, false))));
      } else eq(`DM share overrides as stored [${r.variant.slice(0, 1)}]`, canon(a.gallery_member_overrides) === canon(r.overrides));
      // …a non-owner who is signed in is answered as anon is.
      if (/^[ADEH]/.test(r.variant)) {
        const b = await dossier('authenticated', READER, r.slug);
        eq('a signed-in non-owner = anon', !!b && canon(b.data) === canon(a.data) && canon(b.gallery_member_overrides) === canon(a.gallery_member_overrides));
      }
      // the import: a premium non-owner; a free one; anon.
      const imp = async (role, uid) => asRole(db, role, uid, async () => (await db.query('select * from public.import_gallery_dossier($1)', [r.slug])).rows[0] || null);
      const ip = await imp('authenticated', READER);
      if (ip) tally(r.variant, 'premium non-owner import_gallery_dossier.data', { ...facts(ip.data, r.priv), offAllowlist: r.shareDm ? [] : offAllow(ip.data) });
      if (r.importable !== !!ip) T.notes.push(`${r.variant}: importable ${r.importable} but import row ${!!ip}`);
      if (r.importable) {
        if (await imp('authenticated', FREE)) T.notes.push(`${r.variant}: a FREE non-owner got an import row`);
        if (await imp('anon', null)) T.notes.push(`${r.variant}: anon got an import row`);
      }
    }
    if (r.unlistedSlug) {
      const u = await asRole(db, 'anon', null, async () => (await db.query('select public.get_unlisted_dossier($1) as j', [r.unlistedSlug])).rows[0].j);
      tally(r.variant, 'anon get_unlisted_dossier (whole answer)', { ...facts(u, r.priv), offAllowlist: offAllow(u && u.dossier) });
      eq('party link dossier = toPublicSafe', !!u && canon(u.dossier) === canon(json(C.P.toPublicSafe(r.base))));
    }
    // The table itself, to a non-owner (row level security under default privileges).
    for (const [role, uid] of [['anon', null], ['authenticated', READER]]) {
      const n = await asRole(db, role, uid, async () => { try { return (await db.query('select count(*)::int as n from public.settlements where id = $1', [r.id])).rows[0].n; } catch (e) { return `refused: ${e.message.slice(0, 50)}`; } });
      if (n !== 0) T.notes.push(`TABLE READ by ${role} of ${r.variant}: ${n}`);
    }
  }
  // The shared campaign map: its members, whole.
  const map = await asRole(db, 'anon', null, async () => (await db.query('select public.get_gallery_map($1) as j', [mapSlug])).rows[0].j);
  T.mapMembers = (map && map.members ? map.members.length : 0);
  for (const m of (map && map.members) || []) {
    const r = rows.find(x => x.id === m.old_id);
    tally(`map member: ${r ? r.variant : '?'}`, 'anon get_gallery_map.members[].settlement', { ...facts(m.settlement, r && r.priv), offAllowlist: offAllow(m.settlement) });
    const rest = facts({ ...m, settlement: undefined }, r && r.priv);
    tally(`map member: ${r ? r.variant : '?'}`, 'anon get_gallery_map.members[] every other key', rest);
    if (rest.dmSentinels) T.notes.push(`map member chronicle carries ${rest.dmWhere.join(' ')}`);
    if (r) eq('map member settlement = toPublicSafe(the row\'s data)', canon(m.settlement) === canon(json(C.P.toPublicSafe(r.variant.startsWith('J') ? (await db.query('select data from public.settlements where id = $1', [r.id])).rows[0].data : r.base))));
  }
  T.mapOutsideMembers = facts({ ...map, members: undefined }, null);
  console.error(`read phase ${phase} (${Math.round((Date.now() - t0) / 1000)}s)`);
  return T;
}

const R = { probe: 'b1-rpc', at: now(), towns: RPC_TOWNS, rows: rows.length, phases: [] };
R.phases.push(await readAll('203 (master)'));
// 204 AS A FILE, on top of the live rows.
const file204 = join(CURE, 'supabase', 'migrations', migrationFiles(CURE).find(f => f.startsWith('204')));
const failed204 = [];
for (const s of splitSql(readFileSync(file204, 'utf8'))) { try { await db.exec(s); } catch (e) { failed204.push(e.message); } }
R.failed204 = failed204;
R.phases.push(await readAll('203 + 204 (the cure)'));
// The optional backfill, its own statements parsed out of the file.
const backfill = splitSql(readFileSync(join(CURE, 'supabase', 'backfills', '204_bare_user_edit_snapshots.backfill.sql'), 'utf8'));
const countQ = backfill.find(s => /snapshots_to_rewrite/.test(s) && /^\s*(--[^\n]*\n\s*)*select/i.test(s));
const updateQ = backfill.find(s => /^\s*(--[^\n]*\n\s*)*update/i.test(s));
const stamp = async () => (await db.query('select id::text, updated_at::text as u, md5(row_to_json(s)::text) as h, md5((to_jsonb(s) - \'updated_at\' - \'gallery_member_overrides\')::text) as rest from public.settlements s order by id')).rows;
const before = await stamp();
R.backfill = { statements: backfill.length, before: (await db.query(countQ)).rows[0] };
R.backfill.rewritten = (await db.query(updateQ)).affectedRows;
const after = await stamp();
R.backfill.updatedAtMoved = after.filter((a, i) => a.u !== before[i].u).length;
R.backfill.otherColumnsMoved = after.filter((a, i) => a.rest !== before[i].rest).length;
R.backfill.after = (await db.query(countQ)).rows[0];
R.backfill.secondRun = (await db.query(updateQ)).affectedRows;
R.backfill.variantsRewritten = {};
for (const [i, a] of after.entries()) if (a.h !== before[i].h) { const r = rows.find(x => x.id === a.id); const v = r ? r.variant : '?'; R.backfill.variantsRewritten[v] = (R.backfill.variantsRewritten[v] || 0) + 1; }
R.phases.push(await readAll('203 + 204 + the backfill'));
// What is stored AT REST after the backfill (the table itself, as the database owner).
R.atRestAfterBackfill = {};
for (const r of rows.filter(x => x.slug)) {
  const o = (await db.query('select gallery_member_overrides as o from public.settlements where id = $1', [r.id])).rows[0].o;
  const f = facts(o, r.priv);
  const v = (R.atRestAfterBackfill[r.variant] ||= { rows: 0, originalValue: 0, marksO: 0, secret: 0, dmSentinels: 0 });
  v.rows += 1; v.originalValue += f.originalValue; v.marksO += f.marksO; v.secret += f.privateKeys.secret || 0; v.dmSentinels += f.dmSentinels;
}
R.seconds = Math.round((Date.now() - t0) / 1000);
writeFileSync(out, JSON.stringify(R, null, 1));

// ── the table for the notes ──────────────────────────────────────────────────────────
const pad = (v, n) => String(v).padStart(n);
for (const P of R.phases) {
  console.log(`\n===== PHASE ${P.phase} =====`);
  console.log(`${'variant / answer'.padEnd(98)} rows entries  bare origV editAt value  O-all O-out DM-sent privTyped  private keys | keys off the allow-list`);
  for (const [variant, answers] of Object.entries(P.byVariant)) for (const [answer, v] of Object.entries(answers)) {
    console.log(`${(`${variant.slice(0, 44)} / ${answer.replace('anon get_gallery_dossier', 'ggd').replace('premium non-owner ', '')}`).padEnd(98).slice(0, 98)} ${pad(v.rows, 4)} ${pad(v.entries, 7)} ${pad(v.bare, 5)} ${pad(v.originalValue, 5)} ${pad(v.editedAt, 6)} ${pad(v.value, 5)} ${pad(v.marksO, 6)} ${pad(v.marksOOutside, 5)} ${pad(v.dmSentinels, 7)} ${pad(v.privateTyped, 9)}  ${JSON.stringify(v.privateKeys)} | ${JSON.stringify(v.offAllowlist)}`);
  }
  console.log('client equality:', JSON.stringify(P.clientEqual));
  console.log(`map: ${P.mapMembers} members; outside members: DM sentinels ${P.mapOutsideMembers.dmSentinels} ${JSON.stringify(P.mapOutsideMembers.dmWhere)}`);
  console.log('notes:', JSON.stringify([...new Set(P.notes)].slice(0, 12)));
}
console.log('\n204 failed statements:', JSON.stringify(R.failed204));
console.log('BACKFILL:', JSON.stringify(R.backfill));
console.log('AT REST after the backfill (overrides column):', JSON.stringify(R.atRestAfterBackfill));
console.log(`seconds ${R.seconds}`);
await db.close();
