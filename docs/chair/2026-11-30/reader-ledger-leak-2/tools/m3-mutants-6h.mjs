#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe m3-mutants-6h: THE MUTANTS OF UNIT 6h (LL-14 as amended).
 *
 *   node m3-mutants-6h.mjs <a SCRATCH COPY of the tree at 86ef32033 or later> <out.json>
 *
 * The builder's four (its `tools/mutants-6h.sh`, re-typed here: a shell script cannot be read
 * as a list) and mine, each alone, against the unit's three test files; KILLED only by a failed
 * assertion (the machinery is `m1-mutants.mjs`'s).
 */
import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const [tree, outPath, which = 'all'] = process.argv.slice(2);
if (!tree || !outPath) { console.error('usage: node m3-mutants-6h.mjs <scratch tree> <out.json>'); process.exit(2); }
const G = 'src/lib/gallery.js';
const CW = 'src/components/gallery/CampaignWorldView.jsx';
const UB = 'src/components/gallery/UnlistedShareBar.jsx';
const ME = 'src/components/gallery/MapShareEditor.jsx';
const TESTS = ['tests/security/ledgerLeakPartyAndCampaign.test.jsx', 'tests/components/gallery/shareHiddenHousesNotice.test.jsx', 'tests/components/gallery/galleryCampaignsTab.test.jsx'];
const builderMutants = () => [
  { id: 'H1 the party road unveiled', file: G, from: '      ...atRestDossier({', to: '      ...sanitizeDossier({' },
  { id: 'H2 the campaign member handed raw', file: CW, from: '                settlement: selectedPage,', to: '                settlement: selected.settlement,' },
  { id: 'H3 unmarked {} for the resting veil', file: G, from: 'gallery_member_overrides: writeShareVeil({}, []) });', to: 'gallery_member_overrides: {} });' },
  { id: 'H4 the DM door opened', file: G, from: 'gallery_member_overrides: writeShareVeil({}, []) });', to: 'gallery_member_overrides: writeShareVeil({}, []), gallery_share_dm: true });' },
].map(m => ({ ...m, by: 'builder' }));
const MINE = [
  { id: 'P1 the party link bar no longer says so', file: UB, from: "        Players who open this link do not see the houses the town hides by default, such as criminal houses.\n", to: '' },
  { id: 'P2 the campaign option no longer says so (neither sentence)', file: ME, from: "      {value === 'map_with_campaign' && canShareCampaign && (", to: '      {false && (' },
  { id: 'P3 the campaign sentences shown under "Map only" too', file: ME, from: "      {value === 'map_with_campaign' && canShareCampaign && (", to: '      {canShareCampaign && (' },
  { id: 'P4 "including ones you have not published" dropped from the campaign option', file: ME, from: ', including ones you have not published.', to: '.' },
  { id: 'P5 the rest door reads the row\'s own overrides when it has any (equivalent today: neither function answers any)', file: G, from: 'gallery_member_overrides: writeShareVeil({}, []) });', to: 'gallery_member_overrides: row.gallery_member_overrides || writeShareVeil({}, []) });' },
  { id: 'P6 the member page is projected once and kept when another member is chosen (the memo keyed on nothing)', file: CW, from: "data: selected.settlement }).settlement : null), [selected]);", to: "data: selected.settlement }).settlement : null), []);" },
].map(m => ({ ...m, by: 'reader 2' }));

const list = [...(which === 'mine' ? [] : builderMutants()), ...(which === 'builder' ? [] : MINE)];
const report = join(tree, '.reader-mutant-report.json');
const results = existsSync(outPath) ? JSON.parse(readFileSync(outPath, 'utf8')).results : [];
const done = new Set(results.map(r => r.id));
for (const m of list) {
  if (done.has(m.id)) continue;
  const path = join(tree, m.file);
  const original = readFileSync(path, 'utf8');
  const count = original.split(m.from).length - 1;
  if (count !== 1) { results.push({ id: m.id, by: m.by, verdict: count === 0 ? 'NOT APPLIED (text not found)' : `NOT APPLIED (text found ${count} times)` }); console.log(results.at(-1).verdict.padEnd(22), m.id); continue; }
  writeFileSync(path, original.replace(m.from, m.to));
  let r; let json = null;
  try {
    if (existsSync(report)) rmSync(report);
    r = spawnSync('npx', ['vitest', 'run', ...TESTS, '--reporter=json', `--outputFile=${report}`], { cwd: tree, encoding: 'utf8', env: { ...process.env, CI: '1' }, maxBuffer: 64 * 1024 * 1024 });
    try { json = JSON.parse(readFileSync(report, 'utf8')); } catch { json = null; }
  } finally { writeFileSync(path, original); }
  const failedTests = []; const crashed = [];
  for (const f of (json && json.testResults) || []) {
    const failing = (f.assertionResults || []).filter(a => a.status === 'failed');
    for (const a of failing) failedTests.push(`${f.name.split('/tests/')[1]} > ${a.fullName || a.title}`);
    if (f.status === 'failed' && !failing.length) crashed.push(`${f.name.split('/tests/')[1]}: ${String(f.message || '').split('\n')[0].slice(0, 140)}`);
  }
  const verdict = r.status === 0 ? 'SURVIVED' : failedTests.length ? 'KILLED' : crashed.length ? 'CRASHED ONLY (no assertion red)' : 'RED, UNREAD (no report)';
  results.push({ id: m.id, by: m.by, reader: m.reader || null, file: m.file, verdict, failed: failedTests.length, crashedFiles: crashed, firstFailed: failedTests.slice(0, 3) });
  console.log(verdict.padEnd(22), String(failedTests.length).padStart(3), m.id);
  writeFileSync(outPath, JSON.stringify({ tree, results }, null, 1));
}
const tally = (by) => { const rs = results.filter(r => r.by === by); return { of: rs.length, killed: rs.filter(r => r.verdict === 'KILLED').length, survived: rs.filter(r => r.verdict === 'SURVIVED').map(r => r.id), crashedOnly: rs.filter(r => /CRASHED|UNREAD/.test(r.verdict)).map(r => r.id), notApplied: rs.filter(r => /NOT APPLIED/.test(r.verdict)).map(r => r.id) }; };
const summary = { builder: tally('builder'), mine: tally('reader 2') };
writeFileSync(outPath, JSON.stringify({ tree, summary, results }, null, 1));
console.log(JSON.stringify(summary, null, 1));
