#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe m5-mutants-6n: MY MUTANTS OF UNIT 6n (LL-15, LL-18), none a copy of the builder's sixteen.
 *
 *   node m5-mutants-6n.mjs <a SCRATCH COPY of the tree at e6f51cc11 or later> <out.json>
 *
 * Each alone, against the unit's named test files; KILLED only by a failed assertion (the machinery is
 * `m1-mutants.mjs`'s).
 */
import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const [tree, outPath] = process.argv.slice(2);
if (!tree || !outPath) { console.error('usage: node m5-mutants-6n.mjs <scratch tree> <out.json>'); process.exit(2); }
const V = 'src/domain/display/galleryVeil.js'; const G = 'src/lib/gallery.js'; const CW = 'src/components/gallery/CampaignWorldView.jsx';
const TESTS = ['tests/security/ledgerLeakChronicle.test.js', 'tests/security/ledgerLeakChronicleRoads.test.jsx', 'tests/security/ledgerLeakPartyAndCampaign.test.jsx', 'tests/components/gallery/galleryCampaignsTab.test.jsx', 'tests/security/gallery_privacy.contract.test.js'];
const MUTANTS = [
  { id: 'K1 the freeze is cut at NOW, not at the copy\'s own time', file: V, from: "  const cut = typeof snapshotAt === 'string' ? Date.parse(snapshotAt) : NaN;", to: "  const cut = typeof snapshotAt === 'string' ? Date.now() : NaN;" },
  { id: 'K2 the hidden houses are recorded only when a grouping is veiled too', file: V, from: '  VEILED_HOUSES.set(s, Object.freeze(hiddenHouses.flatMap(h => [str(h.name), str(h.id)]).filter(Boolean)));', to: '  if (groupings.length) VEILED_HOUSES.set(s, Object.freeze(hiddenHouses.flatMap(h => [str(h.name), str(h.id)]).filter(Boolean)));' },
  { id: 'K3 a LIVE share is cut at its own mode record\'s time (a live page stops following the town)', file: G, from: 'veilChronicle(settlement, sanitizeChronicle(row.chronicle), snapshotAt)', to: 'veilChronicle(settlement, sanitizeChronicle(row.chronicle), share.at || null)' },
  { id: 'K4 the member page\'s dossier is made once and kept when another member is chosen', file: CW, from: 'data: selected.settlement, chronicle: selected.chronicle }) : null), [selected]);', to: 'data: selected.settlement, chronicle: selected.chronicle }) : null), []);' },
  { id: 'K5 on a FROZEN page a line is no longer withheld by name (the name test only where there is no cut)', file: V, from: "    if (names(e.narrativeSummary)) return false;\n    if (!Number.isFinite(cut)) return true;", to: "    if (!Number.isFinite(cut)) return !names(e.narrativeSummary);" },
  { id: 'K6 the member page takes its chronicle through the door but with the hidden set of nothing (the row\'s data not projected at rest)', file: G, from: 'return sanitizeDossier({ ...row, gallery_member_overrides: writeShareVeil({}, []) });', to: 'return { ...sanitizeDossier({ ...row, gallery_member_overrides: writeShareVeil({}, []) }), chronicle: sanitizeChronicle(row.chronicle) };' },
];
const report = join(tree, '.reader-mutant-report.json');
const results = existsSync(outPath) ? JSON.parse(readFileSync(outPath, 'utf8')).results : [];
const done = new Set(results.map(r => r.id));
for (const m of MUTANTS) {
  if (done.has(m.id)) continue;
  const path = join(tree, m.file);
  const original = readFileSync(path, 'utf8');
  const count = original.split(m.from).length - 1;
  if (count !== 1) { results.push({ id: m.id, verdict: count === 0 ? 'NOT APPLIED (text not found)' : `NOT APPLIED (text found ${count} times)` }); console.log(results.at(-1).verdict.padEnd(30), m.id); writeFileSync(outPath, JSON.stringify({ tree, results }, null, 1)); continue; }
  writeFileSync(path, original.replace(m.from, m.to));
  let r; let json = null;
  try {
    if (existsSync(report)) rmSync(report);
    r = spawnSync('npx', ['vitest', 'run', ...TESTS, '--maxWorkers=3', '--reporter=json', `--outputFile=${report}`], { cwd: tree, encoding: 'utf8', env: { ...process.env, CI: '1' }, maxBuffer: 64 * 1024 * 1024 });
    try { json = JSON.parse(readFileSync(report, 'utf8')); } catch { json = null; }
  } finally { writeFileSync(path, original); }
  const failedTests = []; const crashed = [];
  for (const f of (json && json.testResults) || []) {
    const failing = (f.assertionResults || []).filter(a => a.status === 'failed');
    for (const a of failing) failedTests.push(`${f.name.split('/tests/')[1]} > ${a.title}`);
    if (f.status === 'failed' && !failing.length) crashed.push(`${f.name.split('/tests/')[1]}: ${String(f.message || '').split('\n')[0].slice(0, 140)}`);
  }
  const verdict = r.status === 0 ? 'SURVIVED' : failedTests.length ? 'KILLED' : crashed.length ? 'CRASHED ONLY (no assertion red)' : 'RED, UNREAD (no report)';
  results.push({ id: m.id, verdict, failed: failedTests.length, firstFailed: failedTests.slice(0, 2), crashed });
  console.log(verdict.padEnd(30), m.id, failedTests[0] ? `| ${failedTests[0].slice(0, 110)}` : '');
  writeFileSync(outPath, JSON.stringify({ tree, results }, null, 1));
}
if (existsSync(report)) rmSync(report);
const by = {}; for (const r of results) by[r.verdict.split(' ')[0]] = (by[r.verdict.split(' ')[0]] || 0) + 1;
console.log(JSON.stringify(by));
