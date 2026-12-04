// READER CLOSE (7): my own mutants, each applied to a scratch copy of the tip (git archive), its
// test set run by vitest (named files only), the result read from vitest's JSON report.
// node mutants-cl2.mjs <copyRoot> <out.json> [onlyIds,comma]  (old-order mutants against the CL-2 tip f2a243c71)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const [COPY, OUT, ONLY] = process.argv.slice(2);
const M214 = 'supabase/migrations/214_close_ledger_leak_cure_over_line_sanitizer.sql';
const PS = 'src/domain/display/publicSafe.js';
const GL = 'src/lib/gallery.js';
const GV = 'src/domain/display/galleryVeil.js';
const VW = 'src/domain/display/veilWithheld.js';
const CI = 'src/domain/criminalIncome.js';
const SET_SQL = ['tests/security/pendingChainHeads.pglite.test.js', 'tests/security/closeCarryLikeWithLike.pglite.test.js', 'tests/security/closeHead214.pglite.test.js', 'tests/security/ledgerLeakSql.pglite.test.js',
  'tests/security/allegianceVeil.pglite.test.js', 'tests/security/gallerySanitizer.pglite.test.js', 'tests/security/factionMemberPublicParity.pglite.test.js',
  'tests/security/gallerySanitizeAllowlist.contract.test.js'];
const SET_CLIENT = ['tests/security/closeCarryLikeWithLike.pglite.test.js', 'tests/security/ledgerLeak.test.js', 'tests/security/ledgerLeakCriminalIncome.test.js',
  'tests/security/publicPayloadVeilTotality.test.js', 'tests/security/closeHead214.pglite.test.js', 'tests/domain/display/publicSafe.test.js',
  'tests/lib/partyLinkClient.test.js', 'tests/lib/gallery.test.js'];
const CARRY_SQL = "    if is_toplevel then\n      out := public._gallery_carry_canonical_words(out, value);\n    end if;\n";
const MUTANTS = [
  { id: 'K1', what: 'CL-2 server: the carry put back AFTER the root pass (9ef2cdc3a\'s order)', file: M214, set: SET_SQL, edits: [
    [CARRY_SQL, ''],
    ['      return public._gallery_bare_user_edits(out, true);', '      return public._gallery_bare_user_edits(public._gallery_carry_canonical_words(out, value), true);']] },
  { id: 'K2', what: 'CL-2 client: the carry put back after the veil pass and the reveals (9ef2cdc3a\'s order)', file: PS, set: SET_CLIENT, edits: [
    ['  carryCanonicalWords(/** @type {PlainRecord} */ (clean), settlement);\n', ''],
    ['    pruneUserEdits(result, { bare: true });', '    carryCanonicalWords(/** @type {PlainRecord} */ (result), settlement);\n    pruneUserEdits(result, { bare: true });']] },
  { id: 'K3', what: 'CL-2 server: the name mask kept off the carried tension leaf', file: M214, set: SET_SQL, edits: [
    ["             and p is distinct from array['publicProse', 'v']", "             and p is distinct from array['publicProse', 'v']\n             and p is distinct from array['prominentRelationship', 'tension']"]] },
  { id: 'K4', what: 'CL-2 server: the ledgers bared BEFORE the root pass too (my S4 shape)', file: M214, set: SET_SQL, edits: [
    [CARRY_SQL, "    if is_toplevel then\n      out := public._gallery_bare_user_edits(public._gallery_carry_canonical_words(out, value), true);\n    end if;\n"]] },
  { id: 'K5', what: 'CL-3: the cure taken out of 206\'s re-creation (head 206 as 9ef2cdc3a had it)', file: 'supabase/migrations/206_drop_retired_faction_public_keys.sql', set: SET_SQL, edits: [
    ['    if is_toplevel then\n      return public._gallery_bare_user_edits(public._gallery_carry_canonical_words(out, value), true);\n    end if;\n    return out;', '    return out;']] },
  { id: 'K6', what: 'CL-3: the cure taken out of 207\'s re-creation', file: 'supabase/migrations/207_public_card_veil_bit.sql', set: SET_SQL, edits: [
    [CARRY_SQL, ''], ['    if is_toplevel then\n      return public._gallery_bare_user_edits(out, true);\n    end if;\n', '']] },
  { id: 'K7', what: 'CL-3: 211\'s re-creation with the carry after its root pass (the old order at head 211)', file: 'supabase/migrations/211_public_prose_text_projection.sql', set: SET_SQL, edits: [
    [CARRY_SQL, ''], ['      return public._gallery_bare_user_edits(out, true);', '      return public._gallery_bare_user_edits(public._gallery_carry_canonical_words(out, value), true);']] },
];

function runSet(set, tag) {
  const out = join('/tmp/claude-0/s/835297429603/scratchpad/rc/out', `vitest-cl2-${tag}.json`);
  const r = spawnSync('node', ['node_modules/vitest/vitest.mjs', 'run', ...set, '--reporter=json', `--outputFile=${out}`],
    { cwd: COPY, encoding: 'utf8', timeout: 1_500_000, maxBuffer: 1 << 28, env: { ...process.env, CI: '1' } });
  if (!existsSync(out)) return { error: `no report (status ${r.status}, signal ${r.signal}) ${String(r.stderr).slice(-300)}` };
  const j = JSON.parse(readFileSync(out, 'utf8'));
  const failed = [];
  for (const f of j.testResults || []) {
    if (f.status === 'failed' && !(f.assertionResults || []).some((a) => a.status === 'failed')) failed.push(`${f.name.replace(COPY + '/', '')} :: [file failed] ${String(f.message).slice(0, 160)}`);
    for (const a of f.assertionResults || []) if (a.status === 'failed') failed.push(`${f.name.replace(COPY + '/', '')} :: ${a.fullName}`.slice(0, 220));
  }
  return { total: j.numTotalTests, failed: j.numFailedTests, failedFiles: j.numFailedTestSuites, names: failed };
}

const results = { baseline: {}, mutants: [] };
const want = ONLY ? new Set(ONLY.split(',')) : null;
const sets = { SQL: SET_SQL, CLIENT: SET_CLIENT };
for (const [k, set] of Object.entries(sets)) {
  if (want && !MUTANTS.some((m) => want.has(m.id) && m.set === set)) continue;
  results.baseline[k] = runSet(set, `baseline-${k}`);
  console.log('baseline', k, JSON.stringify({ total: results.baseline[k].total, failed: results.baseline[k].failed, err: results.baseline[k].error }));
}
for (const m of MUTANTS) {
  if (want && !want.has(m.id)) continue;
  const path = join(COPY, m.file);
  const orig = readFileSync(path, 'utf8');
  let src = orig;
  let bad = null;
  for (const [from, to] of m.edits) {
    const n = src.split(from).length - 1;
    if (n === 0 || (!m.all && n !== 1)) { bad = `anchor found ${n} times: ${from.slice(0, 60)}`; break; }
    src = src.split(from).join(to);
  }
  if (bad) { results.mutants.push({ id: m.id, what: m.what, error: bad }); console.log(m.id, 'ANCHOR', bad); continue; }
  writeFileSync(path, src);
  let r;
  try { r = runSet(m.set, m.id); } finally { writeFileSync(path, orig); }
  const baseKey = m.set === SET_SQL ? 'SQL' : 'CLIENT';
  const baseNames = new Set(results.baseline[baseKey]?.names || []);
  const killers = (r.names || []).filter((x) => !baseNames.has(x));
  results.mutants.push({ id: m.id, what: m.what, file: m.file, verdict: r.error ? 'ERROR' : (killers.length ? 'KILLED' : 'SURVIVED'), killers: killers.slice(0, 8), nKillers: killers.length, error: r.error });
  console.log(m.id, r.error ? 'ERROR ' + r.error : (killers.length ? `KILLED by ${killers.length}` : 'SURVIVED'), killers[0] || '');
  writeFileSync(OUT, JSON.stringify(results, null, 1));
}
writeFileSync(OUT, JSON.stringify(results, null, 1));
