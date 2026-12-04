// READER CLOSE (4): the rehearsal, my own. node roads.mjs <out.json>
import { writeFileSync } from 'node:fs';
import { boot, apply, catalogue, compare, localFiles, readLocal, git } from './chain.mjs';

const files = localFiles();
const v = (f) => f.slice(0, 3);
const sec = git('show', 'f4d5d3e1f:supabase/migrations/212_close_staff_comment_seat_bucket_paths.sql');
const p5 = sec.indexOf('-- ════ PART 5'), p6 = sec.indexOf('-- ════ PART 6');
if (p5 < 0 || p6 < 0 || p6 < p5) throw new Error('PART markers not found');
const HAND = sec.slice(0, p5) + sec.slice(p6);           // the builder's model: less PART 5
const HAND_NO6 = sec.slice(0, p5);                        // variation: PARTs 1-4 only
const master204 = git('show', '813e14228:supabase/migrations/204_bare_user_edit_ledgers_public.sql');
if (master204 !== readLocal('204_bare_user_edit_ledgers_public.sql')) throw new Error('204 differs from master');

async function road(name, steps) {
  const t0 = Date.now();
  const db = await boot({ hosted: true });
  const log = [];
  for (const s of steps) {
    const r = await apply(db, s.label, s.sql, { record: s.record });
    if (s.watch) log.push(r);
    else if (r.whole !== 'ok') log.push({ label: r.label, whole: 'pre204-fallback', fails: r.stmtFails.length, first: r.stmtFails.slice(0, 2) });
    if (s.after) await s.after(db);
  }
  const cat = await catalogue(db);
  const hist = (await db.query('select version from supabase_migrations.schema_migrations order by 1')).rows.map((r) => r.version);
  console.log(name, 'done in', Math.round((Date.now() - t0) / 1000), 's');
  return { db, log, cat, hist };
}
const mig = (f, watch) => ({ label: f, sql: readLocal(f), record: { version: v(f), name: f.slice(4, -4) }, watch });
const upTo203 = files.filter((f) => +v(f) <= 203).map((f) => mig(f, false));
const from205 = files.filter((f) => +v(f) >= 205).map((f) => mig(f, true));
const m204 = { label: '204(master blob)', sql: master204, record: { version: '204', name: 'bare_user_edit_ledgers_public' }, watch: true };
const hand = (sql, tag) => ({ label: 'HAND-RUN ' + tag, sql, watch: true });

// the CLI's pending rule as documented (UNVERIFIED against the binary): local versions not in the
// remote history are pending; one below the remote's last version is refused without --include-all.
let pendingAtPush = null;
const notePending = async (db) => {
  const remote = (await db.query('select version from supabase_migrations.schema_migrations order by 1')).rows.map((r) => r.version);
  const local = files.map(v);
  const lastRemote = remote[remote.length - 1];
  const missingLocally = remote.filter((x) => !local.includes(x));
  const pending = local.filter((x) => !remote.includes(x));
  pendingAtPush = { lastRemote, remoteCount: remote.length, missingLocally, pending, outOfOrder: pending.filter((x) => x < lastRemote) };
};

const out = {};
const R = {};
R.clean = await road('clean', [...upTo203, { ...m204 }, ...from205]);
R.prod = await road('prod', [...upTo203, { ...m204 }, { ...hand(HAND, '(212@f4d5d3e1f less PART 5)'), after: notePending }, ...from205]);
out.pendingAtPush = pendingAtPush;
R.prod_hand2 = await road('prod_hand2', [...upTo203, { ...m204 }, hand(HAND, '#1'), hand(HAND, '#2'), ...from205]);
R.prod_hand_no6 = await road('prod_hand_no6', [...upTo203, { ...m204 }, hand(HAND_NO6, '(PARTs 1-4)'), ...from205]);
R.clean_214x2 = await road('clean_214x2', [...upTo203, { ...m204 }, ...from205, { label: '214 again', sql: readLocal('214_close_ledger_leak_cure_over_line_sanitizer.sql'), watch: true }]);
R.prod_214x2 = await road('prod_214x2', [...upTo203, { ...m204 }, hand(HAND, '#1'), ...from205, { label: '214 again', sql: readLocal('214_close_ledger_leak_cure_over_line_sanitizer.sql'), watch: true }]);

for (const [name, r] of Object.entries(R)) {
  const watched = r.log.filter((x) => x.whole && x.whole !== 'pre204-fallback');
  out[name] = {
    watchedUnits: watched.length,
    watchedFailures: watched.filter((x) => x.whole !== 'ok').map((x) => ({ label: x.label, whole: x.whole, stmtFails: x.stmtFails })),
    pre204Fallbacks: r.log.filter((x) => x.whole === 'pre204-fallback'),
    counts: Object.fromEntries(Object.entries(r.cat).map(([k, rows]) => [k, rows.length])),
    history: [r.hist[0], r.hist[r.hist.length - 1], r.hist.length],
  };
  if (name !== 'clean') {
    const d = compare(R.clean.cat, r.cat);
    out[name].vsClean = Object.fromEntries(Object.entries(d).map(([k, x]) => [k, { count: x.count, onlyClean: x.onlyA, onlyRoad: x.onlyB, differ: x.differ }]));
  }
}
// the cure on each final database: every function body named by 204 or 214
const ten = ['_gallery_bare_user_edits', '_gallery_only_match', '_gallery_carry_key', '_gallery_carry_roster', '_gallery_carry_tie_role',
  '_gallery_carry_canonical_words', '_gallery_sanitize_public_json', '_gallery_apply_member_overrides', '_gallery_public_member_overrides', 'get_gallery_dossier'];
out.tenBodies = {};
for (const [name, r] of Object.entries(R)) {
  const rows = (await r.db.query(`select p.proname, md5(p.prosrc) src from pg_proc p where p.pronamespace='public'::regnamespace and p.proname = any($1) order by 1`, [ten])).rows;
  out.tenBodies[name] = Object.fromEntries(rows.map((x) => [x.proname, x.src]));
}
writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
const summary = {};
for (const [k, x] of Object.entries(out)) {
  if (k === 'tenBodies') continue;
  if (k === 'pendingAtPush') { summary[k] = x; continue; }
  summary[k] = { watchedUnits: x.watchedUnits, watchedFailures: x.watchedFailures.length,
    vsClean: x.vsClean ? Object.fromEntries(Object.entries(x.vsClean).map(([c, y]) => [c, [y.onlyClean.length, y.onlyRoad.length, y.differ.length]])) : null };
}
console.log(JSON.stringify(summary, null, 1));
