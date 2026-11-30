#!/usr/bin/env node
/**
 * 6f: THE OWNER's FOUR COUNT QUERIES, RUN AS WRITTEN ((c) and (d) added by REBUILD 7). The queries are PARSED OUT of
 * OWNER-REQUEST.md (the one ```sql block of step 2; never retyped), then run under PGlite on the
 * whole migration chain (tests/security/migrationChainPglite.js :: chainDb) over rows of the
 * shapes production holds: ordinary public frozen copies (no person carries a goal), a copy with
 * no people, a live share (no copy), a DM-wide copy under the switch off, the same under the
 * switch on, a private row, and a copy holding a whole edit ledger. The strict form of query (b)
 * that the request first printed is run beside it, to record its error.
 *
 *   (cd <tree> && node docs/chair/2026-11-30/ledger-leak-rebuild/tools/owner-queries.mjs <out.json>)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const out = process.argv[2] || 'owner-queries.json';
const load = (p) => import(pathToFileURL(`${ROOT}/${p}`).href);
const { chainDb, splitStatements } = await load('tests/security/migrationChainPglite.js');
const V = await load('src/domain/display/galleryVeil.js');
const req = readFileSync(`${ROOT}/docs/chair/2026-11-30/ledger-leak-rebuild/OWNER-REQUEST.md`, 'utf8');
const block = req.match(/```sql\n([\s\S]*?)```/);
if (!block) { console.error('no sql block in OWNER-REQUEST.md'); process.exit(2); }
const [qa, qb, qc, qd] = splitStatements(block[1]).map(s => s.trim());
if (!qc || !qd) { console.error('the sql block must hold four queries (a) to (d)'); process.exit(2); }
// (c) is written in its strict form when strict runs on every shape; its lax twin is run beside it
const qcLax = qc.replace("'strict $.**._userEdits.*.originalValue'", "'$.**._userEdits.*.originalValue'");
const qbStrict = qb.replace("'$.npcs[*].goal'", "'strict $.npcs[*].goal'");

const town = (extra = {}) => ({
  name: 'Rivermouth', tier: 'town',
  npcs: [{ id: 'n1', name: 'Ana', role: 'Smith', secret: { what: 'She forged the seal.' }, goal: { short: 'Leave' } }],
  ...extra,
});
const frozen = (snapshot) => V.writeShareVeil({}, [], { mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot });
const ledgerCopy = (() => { const s = V.galleryPayloadFor(town(), {}); s.npcs[0]._userEdits = { role: { value: 'Smith', originalValue: 'Cooper', editedAt: '2026-01-02T00:00:00.000Z' } }; return s; })();
const liveLedger = (() => { const s = town(); s.npcs[0]._userEdits = { role: { value: 'Smith', originalValue: 'Cooper', editedAt: '2026-01-02T00:00:00.000Z' } }; return s; })();
// [label, is_public, gallery_share_dm, gallery_member_overrides, data]
const ROWS = [
  ['ordinary frozen copy 1', true, false, frozen(V.galleryPayloadFor(town(), {}))],
  ['ordinary frozen copy 2', true, false, frozen(V.galleryPayloadFor(town({ name: 'Ashford' }), {}))],
  ['frozen copy with no people', true, false, frozen({ name: 'Empty', tier: 'thorp' })],
  ['live share (no copy)', true, false, V.writeShareVeil({}, [], { mode: 'live', at: '2026-01-01T00:00:00.000Z', snapshot: null })],
  ['DM-wide copy, switch OFF (counted by b)', true, false, frozen(V.galleryPayloadFor(town(), { shareDm: true }))],
  ['DM-wide copy, switch ON', true, true, frozen(V.galleryPayloadFor(town(), { shareDm: true }))],
  ['DM-wide copy, PRIVATE row', false, false, frozen(V.galleryPayloadFor(town(), { shareDm: true }))],
  ['copy holding a whole edit ledger (counted by a, and by c: its data holds it too)', true, false, frozen(ledgerCopy), liveLedger],
  ['LIVE share whose saved row holds an edit ledger (counted by c only)', true, false, V.writeShareVeil({}, []), liveLedger],
  ['public row shared BEFORE the veil (no $veil key: counted by d)', true, false, {}, town()],
  ['public row shared before the veil, its record with no people (counted by d)', true, false, { n1: { hidden: true } }, { name: 'Bare', tier: 'thorp' }],
  ['PRIVATE row with an edit ledger and no $veil (counted by none)', false, false, {}, liveLedger],
];

const { db } = await chainDb();
let n = 0;
for (const [, isPublic, shareDm, overrides, data = {}] of ROWS) {
  n += 1; const uid = `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`;
  await db.query('insert into auth.users(id) values ($1)', [uid]);
  await db.query('insert into public.profiles(id) values ($1) on conflict do nothing', [uid]);
  await db.query(`insert into public.settlements(user_id, name, tier, data, is_public, public_slug, gallery_share_dm, gallery_member_overrides) values ($1,'T','town',$6::jsonb,$2,$3,$4,$5::jsonb)`, [uid, isPublic, `q-${n}`, shareDm, JSON.stringify(overrides), JSON.stringify(data)]);
}
const run = async (sql) => { try { return { count: Number((await db.query(sql)).rows[0].count) }; } catch (e) { return { error: e.message }; } };
const R = { rows: ROWS.map(r => r[0]), queryA: qa, queryB: qb, queryC: qc, queryD: qd, a: await run(qa), b: await run(qb), bStrictAsFirstPrinted: await run(qbStrict), c: await run(qc), cLax: await run(qcLax), d: await run(qd) };
// each ordinary shape alone, so a strict error on any one of them is seen
R.perRowStrictB = [];
for (let i = 1; i <= ROWS.length; i += 1) {
  const one = (sql) => sql.replace('where is_public', `where public_slug = 'q-${i}' and is_public`);
  R.perRowStrictB.push({ row: ROWS[i - 1][0], strict: await run(one(qbStrict)), lax: await run(one(qb)), a: await run(one(qa)), c: await run(one(qc)), cLax: await run(one(qcLax)), d: await run(one(qd)) });
}
writeFileSync(out, JSON.stringify(R, null, 1));
console.log(JSON.stringify({ a: R.a, b: R.b, bStrict: R.bStrictAsFirstPrinted, c: R.c, cLax: R.cLax, d: R.d, perRow: R.perRowStrictB }, null, 1));
