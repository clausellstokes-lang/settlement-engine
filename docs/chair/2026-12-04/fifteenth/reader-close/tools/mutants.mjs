// READER CLOSE (7): my own mutants, each applied to a scratch copy of the tip (git archive), its
// test set run by vitest (named files only), the result read from vitest's JSON report.
// node mutants.mjs <copyRoot> <out.json> [onlyIds,comma]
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
const SET_SQL = ['tests/security/closeHead214.pglite.test.js', 'tests/security/ledgerLeakSql.pglite.test.js', 'tests/security/gallerySanitizer.pglite.test.js',
  'tests/security/galleryUnlisted.pglite.test.js', 'tests/security/allegianceVeil.pglite.test.js', 'tests/security/gallerySanitizeAllowlist.contract.test.js',
  'tests/security/factionMemberPublicParity.pglite.test.js', 'tests/ops/migrationRehearsal.test.js'];
const SET_CLIENT = ['tests/security/ledgerLeak.test.js', 'tests/security/ledgerLeakChronicle.test.js', 'tests/security/ledgerLeakChronicleRoads.test.jsx',
  'tests/security/ledgerLeakCriminalIncome.test.js', 'tests/security/ledgerLeakCriminalIncomeRoads.test.jsx', 'tests/security/ledgerLeakPartyAndCampaign.test.jsx',
  'tests/security/closeHead214.pglite.test.js', 'tests/security/veilProcessorJoin.test.js', 'tests/security/publicPayloadVeilTotality.test.js',
  'tests/security/renameKeepsTheVeil.test.jsx', 'tests/security/traditionDescriptionSharedPage.test.js', 'tests/security/institutionDescSharedPage.test.js',
  'tests/lib/partyLinkClient.test.js', 'tests/lib/gallery.test.js', 'tests/hooks/partyLinkRedirect.test.jsx', 'tests/ui/partyLinkView.test.jsx',
  'tests/components/shareToGalleryHeldCopy.test.jsx', 'tests/domain/display/publicSafe.test.js', 'tests/domain/powerRenameCascadeHomes.test.js',
  'tests/components/publicProseEquality.test.jsx'];

const ROOT_RET = 'return public._gallery_bare_user_edits(public._gallery_carry_canonical_words(out, value), true);';
const MUTANTS = [
  { id: 'S1', what: '214: the cure removed from the root return', file: M214, set: SET_SQL, edits: [[ROOT_RET, 'return out;']] },
  { id: 'S2', what: '214: the ledgers served whole (bare false)', file: M214, set: SET_SQL, edits: [[ROOT_RET, 'return public._gallery_bare_user_edits(public._gallery_carry_canonical_words(out, value), false);']] },
  { id: 'S3', what: '214: the carry dropped (bare only)', file: M214, set: SET_SQL, edits: [[ROOT_RET, 'return public._gallery_bare_user_edits(out, true);']] },
  { id: 'S4', what: "214: the cure BEFORE the root pass (the builder's 'equivalent')", file: M214, set: SET_SQL, edits: [
    ['    -- 207 (second seat): THE ROOT PASS.', '    if is_toplevel then out := public._gallery_bare_user_edits(public._gallery_carry_canonical_words(out, value), true); end if;\n    -- 207 (second seat): THE ROOT PASS.'],
    [`    if is_toplevel then\n      ${ROOT_RET}\n    end if;\n    return out;`, '    return out;']] },
  { id: 'S5', what: '214 tie role: the ends swapped (side 1 reads to)', file: M214, set: SET_SQL, all: true, edits: [["case when side = '1' then 'from' else 'to' end", "case when side = '1' then 'to' else 'from' end"]] },
  { id: 'S6', what: "214 tie role: the directed ends never read (204's body)", file: M214, set: SET_SQL, edits: [["          when jsonb_typeof(tie -> (case when side = '1' then 'from' else 'to' end)) = 'string'", '          when false']] },
  { id: 'S7', what: '214 tie role: no legacy npcNId fallback', file: M214, set: SET_SQL, edits: [["          else tie -> ('npc' || side || 'Id')\n        end as end_id", '          else null\n        end as end_id']] },
  { id: 'S8', what: "214: publicProse dropped from the allowlist (the line's 211 lost)", file: M214, set: SET_SQL, edits: [["'structuralViolations','thesis','tier','publicProse'", "'structuralViolations','thesis','tier'"]] },
  { id: 'S9', what: "214: the hall-capture strip lost (the line's 208)", file: M214, set: SET_SQL, edits: [["        out := jsonb_set(out, '{powerStructure}', (out -> 'powerStructure') - 'criminalCaptureState');\n", '']] },
  { id: 'C1', what: 'client tie carry: the ends swapped', file: PS, set: SET_CLIENT, edits: [["const end = side === '1' ? tie.from : tie.to;", "const end = side === '1' ? tie.to : tie.from;"]] },
  { id: 'C2', what: 'client: the ledgers pruned but not bared', file: PS, set: SET_CLIENT, edits: [['    pruneUserEdits(result, { bare: true });', '    pruneUserEdits(result, { bare: false });']] },
  { id: 'C3', what: 'client: the carry BEFORE the veil pass', file: PS, set: SET_CLIENT, edits: [
    ['  result = publicVeilPass(clean, hiddenPowerNamesOf(src), veiledCardIdsOf(src));', '  carryCanonicalWords(clean, settlement);\n  result = publicVeilPass(clean, hiddenPowerNamesOf(src), veiledCardIdsOf(src));'],
    ['    carryCanonicalWords(/** @type {PlainRecord} */ (result), settlement);\n', '']] },
  { id: 'C4', what: "gallery.js: the party link through master's at-rest reader (the found mis-merge)", file: GL, set: SET_CLIENT, edits: [
    ['      }, { partyLink: true }),', '      }, { partyLink: true }) && atRestDossier({ id: unlisted.id, name: unlisted.name, tier: unlisted.tier, public_slug: unlisted.slug, data: unlisted.dossier, author_name: unlisted.author_name }),']] },
  { id: 'C5', what: 'gallery.js: the party link honours per-member reveals', file: GL, set: SET_CLIENT, edits: [['    memberOverrides: partyLink ? null : overrides,', '    memberOverrides: overrides,']] },
  { id: 'C6', what: 'gallery.js: an unmarked party link stays unveiled', file: GL, set: SET_CLIENT, edits: [['  const veilOverrides = partyLink && !readShareVeil(row.gallery_member_overrides).marked', '  const veilOverrides = false && !readShareVeil(row.gallery_member_overrides).marked']] },
  { id: 'C7', what: 'gallery.js: the chronicle not veiled (6n lost)', file: GL, set: SET_CLIENT, edits: [['    chronicle:    veilChronicle(settlement, sanitizeChronicle(row.chronicle), snapshotAt),', '    chronicle:    sanitizeChronicle(row.chronicle),']] },
  { id: 'C8', what: "galleryVeil: the defence profile's copies not a card home (LL-5's second home)", file: GV, set: SET_CLIENT, edits: [["    lists: [['institutions'], ['defenseProfile', 'institutions', '*']],", "    lists: [['institutions']],"]] },
  { id: 'C9', what: 'veilWithheld: a power read by `name` (dead on the line)', file: VW, set: SET_CLIENT, edits: [['  const powers = recordsOf(ps.factions).map(f => f.faction);', '  const powers = recordsOf(ps.factions).map(f => f.name);']] },
  { id: 'C10', what: "criminalIncome: master's smuggling flag (a front counts)", file: CI, set: SET_CLIENT, edits: [['    hasSmuggling: labels.some(namesSmugglingHouse),', "    hasSmuggling: labels.some((inst) => inst.toLowerCase().includes('smuggl') || inst.toLowerCase().includes('front')),"]] },
  { id: 'C11', what: 'client: the LL-9(b) tension carry removed', file: PS, set: SET_CLIENT, edits: [["    for (const path of ['prominentRelationship.phrasing', 'pressureSentence']) {", '    for (const path of []) {']] },
];

function runSet(set, tag) {
  const out = join('/tmp/claude-0/s/835297429603/scratchpad/rc/out', `vitest-${tag}.json`);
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
