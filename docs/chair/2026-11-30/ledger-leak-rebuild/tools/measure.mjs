#!/usr/bin/env node
/**
 * THE ACCOUNT of the ledger-leak cure, measured on births (the rebuild's own, master's
 * generator and config sweep: `scripts/deep-profile-generations.mjs :: configForIndex`,
 * index i = 3 + 37k, seed `rd-<i>`), the cure's tree against master's, in one process.
 *
 *   CURE=<tree> MASTER=<tree> TOWNS=272 RPC_TOWNS=24 node measure.mjs <out.json>
 *
 * MASTER is a `git worktree add --detach <scratch> origin/master` with node_modules linked.
 * The plant is the store's road (the generated words MARKED in place on the born object so
 * every by-reference copy carries the mark; saved as JSON; every editable field typed over
 * through applyUserEdit at the store's resolver; saved again). A mark in a served document is
 * an original a reader can read. Nothing here writes to either tree.
 */
import { pathToFileURL } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const CURE = process.env.CURE || process.cwd();
const MASTER = process.env.MASTER;
const TOWNS = Number(process.env.TOWNS || 272);
const RPC_TOWNS = Number(process.env.RPC_TOWNS || 24);
const out = process.argv[2] || 'measure.json';
if (!MASTER) { console.error('MASTER=<a worktree of origin/master> is required'); process.exit(2); }
const load = (root, p) => import(pathToFileURL(`${root}/${p}`).href);
const tree = async (root) => ({
  P: await load(root, 'src/domain/display/publicSafe.js'),
  V: await load(root, 'src/domain/display/galleryVeil.js'),
  U: await load(root, 'src/domain/userEdits.js'),
});
const C = await tree(CURE);
const M = await tree(MASTER);
const { generateSettlementPipeline } = await load(CURE, 'src/generators/generateSettlementPipeline.js');
const masterGenerate = (await load(MASTER, 'src/generators/generateSettlementPipeline.js')).generateSettlementPipeline;
const sweep = readFileSync(`${CURE}/scripts/deep-profile-generations.mjs`, 'utf8');
const configForIndex = new Function(`${sweep.slice(sweep.indexOf('const TIERS'), sweep.indexOf('// ── numeric accumulator'))}; return configForIndex;`)();

const PATHS = { npc: ['npcs'], institution: ['institutions'], faction: ['powerStructure', 'factions'], conflict: ['powerStructure', 'conflicts'], hook: ['hooks'], plotHook: ['plotHooks'], condition: ['activeConditions'], supplyChain: ['supplyChains'], historicalEvent: ['history', 'historicalEvents'], currentTension: ['history', 'currentTensions'], crisis: ['stress'] };
const entitiesOf = (s, kind) => { if (kind === 'settlement') return [s]; let r = s; for (const g of PATHS[kind] || ['∅']) r = r == null ? r : r[g]; if (kind === 'crisis' && r && typeof r === 'object' && !Array.isArray(r)) return [r]; return Array.isArray(r) ? r.filter(Boolean) : []; };
const at = (o, p) => p.split('.').reduce((r, k) => (r == null ? r : r[k]), o);
const put = (o, p, v) => { const ks = p.split('.'); let r = o; for (const k of ks.slice(0, -1)) { if (r[k] == null || typeof r[k] !== 'object') r[k] = {}; r = r[k]; } r[ks.at(-1)] = v; };
const json = (v) => JSON.parse(JSON.stringify(v));
const canon = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)) ? Object.fromEntries(Object.keys(x).sort().map(key => [key, x[key]])) : x);
const sha = (v) => createHash('sha256').update(canon(v)).digest('hex').slice(0, 16);
const markDeep = (v, tag) => (typeof v === 'string' ? `${v} ⟦O${tag}⟧` : (v && typeof v === 'object' && !Array.isArray(v)) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, markDeep(x, tag)])) : v);
const typed = (v, tag) => ((v && typeof v === 'object' && !Array.isArray(v)) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeof x === 'string' ? `typed ${k} ⟦T${tag}⟧` : x])) : `typed ⟦T${tag}⟧`);
function plant(born, U = C.U) {
  let n = 0;
  for (const kind of Object.keys(C.U.EDITABLE_FIELDS)) for (const e of entitiesOf(born, kind)) for (const p of C.U.EDITABLE_FIELDS[kind]) { const v = at(e, p); if (v != null && v !== '') put(e, p, markDeep(v, n++)); }
  const saved = json(born);
  let edits = 0;
  for (const kind of Object.keys(C.U.EDITABLE_FIELDS)) entitiesOf(saved, kind).forEach((e, i) => { for (const p of C.U.EDITABLE_FIELDS[kind]) { U.applyUserEdit(e, p, typed(at(e, p), `${kind}${i}${p}`), { editedAt: '2026-11-30T00:00:00.000Z' }); edits += 1; } });
  return { rec: json(saved), edits };
}
function ledgerFacts(doc) {
  const c = { entries: 0, originalValue: 0, editedAt: 0, value: 0, originals: (JSON.stringify(doc).match(/⟦O\d+⟧/g) || []).length };
  (function w(v) { if (Array.isArray(v)) return v.forEach(w); if (!v || typeof v !== 'object') return; if (v._userEdits && typeof v._userEdits === 'object') for (const r of Object.values(v._userEdits)) { c.entries += 1; if (r && typeof r === 'object') for (const k of ['originalValue', 'editedAt', 'value']) if (k in r) c[k] += 1; } for (const x of Object.values(v)) w(x); })(doc);
  return c;
}
const add = (into, c) => { for (const k of Object.keys(c)) into[k] = (into[k] || 0) + c[k]; };
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const words = (n) => new RegExp(`(?:^|[^A-Za-z0-9])${esc(n)}(?:$|[^A-Za-z0-9])`, 'i');
const lessTier = (n) => n.replace(/\s*\([^)]*\)\s*$/, '');
function leaves(v, p = '', o = []) { if (typeof v === 'string') o.push([p, v]); else if (Array.isArray(v)) v.forEach(x => leaves(x, `${p}[]`, o)); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) leaves(x, p ? `${p}.${k}` : k, o); return o; }
const ov = (deltas) => ({ [C.V.VEIL_OVERRIDE_KEY]: { v: 1, deltas } });

const R = {
  towns: TOWNS, edits: 0, channels: { master: {}, cure: {} }, ownerRecordEqual: 0, ownerRevertEqual: 0, fullEqual: 0, shareDmEqual: 0,
  unedited: { toPublicSafe: 0, snapshot: 0, perMemberReveal: 0, full: 0, freshShareNothingHidden: 0, townsNothingHidden: 0 },
  everyHouseOpenedEqual: 0, townsHiding: 0, housesHiddenWhole: 0,
  hiddenNames: { master: { economy: 0, roles: 0, levers: 0 }, cure: { economy: 0, roles: 0, levers: 0 } },
  q1Limit: { rolesWithheldByBareNameOnly: 0, towns: [] },
  ll7Rest: { chainsWithheld: 0, incomeRowsWithheld: 0, compoundNamesWithheld: 0 },
  sqlEqualsClient: null, rpc: null,
};
const births = [];
for (let k = 0; k < TOWNS; k += 1) {
  const i = 3 + 37 * k;
  const born = generateSettlementPipeline({ ...configForIndex(i) }, null, { seed: `rd-${i}`, customContent: {} });
  const clean = json(born);
  const bornShared = structuredClone(born); // keeps the by-reference copies, as the born object holds them
  // 7a: a fixed seed's birth is the same on both trees (minting only moved).
  if (k < 24) { R.fixedSeedBirthsEqual = (R.fixedSeedBirthsEqual || 0) + (sha(clean) === sha(json(masterGenerate({ ...configForIndex(i) }, null, { seed: `rd-${i}`, customContent: {} }))) ? 1 : 0); }
  const recMaster = plant(bornShared, M.U).rec;
  const { rec, edits } = plant(born);
  births.push({ seed: `rd-${i}`, clean, rec });
  R.edits += edits;
  // The default channels, edited by the store's road.
  for (const [side, T] of [['master', M], ['cure', C]]) {
    const all = Object.fromEntries(rec.npcs.map(n => [T.P.galleryMemberKey(n), { revealDm: true }]));
    const chans = { toPublicSafe: T.P.toPublicSafe(rec), snapshot: T.V.galleryPayloadFor(rec, {}), freshShare: T.V.projectShareVeil(T.V.galleryPayloadFor(rec, {}), ov([])), perMemberReveal: T.P.toPublicSafe(rec, { memberOverrides: all }) };
    for (const [name, doc] of Object.entries(chans)) add(R.channels[side][name] ||= {}, ledgerFacts(doc));
  }
  // The owner's record: made by each tree's own edit module, then every edit reverted by it.
  if (sha(rec) === sha(recMaster)) R.ownerRecordEqual += 1;
  const revertAll = (r, U) => { const x = json(r); for (const { entity, path } of U.walkUserEdits(x)) U.revertUserEdit(entity, path); return x; };
  if (sha(revertAll(rec, C.U)) === sha(revertAll(recMaster, M.U))) R.ownerRevertEqual += 1;
  if (sha(M.P.toPublicSafe(rec, { full: true })) === sha(C.P.toPublicSafe(rec, { full: true }))) R.fullEqual += 1;
  if (sha(M.V.galleryPayloadFor(rec, { shareDm: true })) === sha(C.V.galleryPayloadFor(rec, { shareDm: true }))) R.shareDmEqual += 1;
  // Unedited towns, byte for byte.
  const all = Object.fromEntries(clean.npcs.map(n => [C.P.galleryMemberKey(n), { revealDm: true }]));
  if (sha(M.P.toPublicSafe(clean)) === sha(C.P.toPublicSafe(clean))) R.unedited.toPublicSafe += 1;
  if (sha(M.V.galleryPayloadFor(clean, {})) === sha(C.V.galleryPayloadFor(clean, {}))) R.unedited.snapshot += 1;
  if (sha(M.P.toPublicSafe(clean, { memberOverrides: all })) === sha(C.P.toPublicSafe(clean, { memberOverrides: all }))) R.unedited.perMemberReveal += 1;
  if (sha(M.P.toPublicSafe(clean, { full: true })) === sha(C.P.toPublicSafe(clean, { full: true }))) R.unedited.full += 1;
  // The veil at rest and with every hideable house opened.
  const pubM = M.V.galleryPayloadFor(clean, {}); const pubC = C.V.galleryPayloadFor(clean, {});
  const houses = C.V.defaultVeilFor(pubC).filter(d => d.address.startsWith('card:institution:'));
  const restM = M.V.projectShareVeil(pubM, ov([])); const restC = C.V.projectShareVeil(pubC, ov([]));
  if (!houses.length) { R.unedited.townsNothingHidden += 1; if (sha(restM) === sha(restC)) R.unedited.freshShareNothingHidden += 1; }
  const opened = houses.map(d => ({ address: d.address, hidden: false }));
  if (sha(M.V.projectShareVeil(pubM, ov(opened))) === sha(C.V.projectShareVeil(pubC, ov(opened)))) R.everyHouseOpenedEqual += 1;
  if (!houses.length) continue;
  R.townsHiding += 1;
  const shown = new Set((restC.institutions || []).map(h => h.name));
  const gone = (pubC.institutions || []).map(h => h.name).filter(n => !shown.has(n));
  R.housesHiddenWhole += gone.length;
  for (const [side, doc] of [['master', restM], ['cure', restC]]) {
    for (const n of gone) {
      if (leaves(doc.economicState).some(([, t]) => words(n).test(t))) R.hiddenNames[side].economy += 1;
      const roleHit = (t) => words(n).test(t) || words(lessTier(n)).test(t);
      const roles = [...(doc.npcs || []), ...(doc.factions || []).flatMap(f => f.members || [])].map(p => p.role)
        .concat((doc.relationships || []).flatMap(r => [r.npc1Role, r.npc2Role]));
      if (roles.some(t => typeof t === 'string' && roleHit(t))) R.hiddenNames[side].roles += 1;
      const crises = [doc.stress, doc.stressors].flatMap(x => (Array.isArray(x) ? x : x ? [x] : []));
      if (crises.some(c => (c?.cast?.levers || []).some(l => typeof l?.institution === 'string' && roleHit(l.institution)))) R.hiddenNames[side].levers += 1;
    }
  }
  // Q1, the named limit: roles withheld that name a hidden house only by its name less the tier.
  const withheld = (restM.npcs || []).filter((p, j) => typeof p.role === 'string' && restC.npcs?.[j] && !('role' in restC.npcs[j]));
  const q1 = withheld.filter(p => !gone.some(n => words(n).test(p.role)));
  if (q1.length) { R.q1Limit.rolesWithheldByBareNameOnly += q1.length; R.q1Limit.towns.push(`rd-${i}: ${q1.map(p => p.role).join(' / ')}`); }
  R.ll7Rest.chainsWithheld += (restM.economicState?.activeChains || []).length - (restC.economicState?.activeChains || []).length;
  R.ll7Rest.incomeRowsWithheld += (restM.economicState?.incomeSources || []).length - (restC.economicState?.incomeSources || []).length;
  R.ll7Rest.compoundNamesWithheld += (restM.economicState?.compound?.inst?.names || []).length - (restC.economicState?.compound?.inst?.names || []).length;
}
console.log('client measured', JSON.stringify(R.channels));

// THE SQL: the cure's whole chain under PGlite; the sanitizer against the cure's client on
// every birth (edited and as born); then a subset through the REAL get_gallery_dossier as
// anon, on master's chain (through 203) and the cure's (through 204).
process.chdir(CURE);
const { chainDb } = await load(CURE, 'tests/security/migrationChainPglite.js');
const { db } = await chainDb();
let eq = 0; let n = 0;
for (const { rec, clean } of births) for (const doc of [rec, clean]) {
  const { rows: [{ j }] } = await db.query('select public._gallery_sanitize_public_json($1::jsonb) j', [JSON.stringify(doc)]);
  n += 1; if (canon(j) === canon(json(C.P.toPublicSafe(doc)))) eq += 1;
}
R.sqlEqualsClient = { records: n, equal: eq };
async function rpc(through) {
  const { db: d } = await chainDb({ through });
  const tally = { liveData: {}, revealData: {}, heldSnapshotSwitchOff: {}, secretKeysInHeldSnapshot: 0, clampEqual: 0, dmShareAsStored: 0 };
  let row = 0;
  const insert = async (slug, data, shareDm, overrides) => {
    row += 1; const uid = `00000000-0000-0000-0000-${String(row).padStart(12, '0')}`;
    await d.query('insert into auth.users(id) values ($1)', [uid]);
    await d.query('insert into public.profiles(id) values ($1) on conflict do nothing', [uid]);
    await d.query(`insert into public.settlements(user_id, name, tier, data, is_public, public_slug, gallery_share_dm, gallery_member_overrides) values ($1,'T','town',$2::jsonb,true,$3,$4,$5::jsonb)`, [uid, JSON.stringify(data), slug, shareDm, JSON.stringify(overrides)]);
  };
  const read = async (slug) => { await d.exec('set role anon'); try { return (await d.query('select data, gallery_member_overrides o from public.get_gallery_dossier($1)', [slug])).rows[0]; } finally { await d.exec('reset role'); } };
  for (const { seed, rec } of births.slice(0, RPC_TOWNS)) {
    const one = C.P.galleryMemberKey(rec.npcs[0]);
    const held = C.V.writeShareVeil({}, [], { mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot: C.V.galleryPayloadFor(rec, { shareDm: true }) });
    await insert(`${seed}-l`, rec, false, {}); await insert(`${seed}-r`, rec, false, { [one]: { revealDm: true } });
    await insert(`${seed}-h`, rec, false, held); await insert(`${seed}-d`, rec, true, held);
    add(tally.liveData, ledgerFacts((await read(`${seed}-l`)).data));
    add(tally.revealData, ledgerFacts((await read(`${seed}-r`)).data));
    const h = (await read(`${seed}-h`)).o;
    add(tally.heldSnapshotSwitchOff, ledgerFacts(h));
    tally.secretKeysInHeldSnapshot += (JSON.stringify(h).match(/"secret":/g) || []).length;
    if (canon(h) === canon(json(C.V.clampHeldSnapshot(held, false)))) tally.clampEqual += 1;
    if (canon((await read(`${seed}-d`)).o) === canon(held)) tally.dmShareAsStored += 1;
  }
  return tally;
}
R.rpc = { towns: RPC_TOWNS, master203: await rpc(203), cure204: await rpc(204) };
writeFileSync(out, JSON.stringify(R, null, 1));
console.log(JSON.stringify(R, null, 1));
