#!/usr/bin/env node
/**
 * 6n's MUTANTS (LL-15): each planted ALONE in a scratch copy of the tree under test (never a
 * pushed tree), then tests/security/ledgerLeakChronicle.test.js and
 * tests/security/ledgerLeakChronicleRoads.test.jsx run (J2 and J4: tests/security/ledgerLeakCriminalIncome.test.js; S1:
 * tests/components/galleryPostingFree.test.jsx); a mutant is killed only by a failed
 * assertion (an exit 1 whose log holds "AssertionError" or "expected").
 *   (cd <scratch copy> && node mutants-6n.mjs <out.json>)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const V = 'src/domain/display/galleryVeil.js', G = 'src/lib/gallery.js', C = 'src/components/gallery/CampaignWorldView.jsx';
const M = [
  ['N1', 'no line withheld by name', V, 'if (names(e.narrativeSummary)) return false;', 'if (false) return false;'],
  ['N2', 'no freeze cut', V, 'if (!Number.isFinite(cut)) return true;', 'return true;'],
  ['N3', 'a line AT the freeze dropped', V, '&& at <= cut;', '&& at < cut;'],
  ['N4', 'an undated line kept under a freeze (LL-18)', V, 'return Number.isFinite(at) && at <= cut;', 'return !Number.isFinite(at) || at <= cut;'],
  ['N5', 'every house withholds its lines (not the hidden set)', V, 'VEILED_HOUSES.set(s, Object.freeze(hiddenHouses.flatMap(', 'VEILED_HOUSES.set(s, Object.freeze([...hiddenHouses, ...recs(s.institutions)].flatMap('],
  ['N6', 'the gallery page serves the chronicle unveiled', G, 'veilChronicle(settlement, sanitizeChronicle(row.chronicle), snapshotAt)', 'sanitizeChronicle(row.chronicle)'],
  ['N7', 'the freeze time not handed over', G, 'sanitizeChronicle(row.chronicle), snapshotAt)', 'sanitizeChronicle(row.chronicle))'],
  ['N8', 'the member page handed the raw chronicle', C, 'chronicle: selectedDossier ? selectedDossier.chronicle : [],', 'chronicle: selected.chronicle,'],
  // REBUILD 7 (the chair's rulings D and E)
  ['N9', 'the roster name only, not the house as the registry prints it (D)', V, 'namesAnyOf([...hidden, ...hidden.map(printedAsTarget)])', 'namesAnyOf([...hidden])'],
  ['N10', 'a replayed line not timed by its timestamp (E)', V, 'for (const v of [e.appliedAt, e.timestamp])', 'for (const v of [e.appliedAt])'],
  ['N11', 'a live page drops an undated line (E)', V, 'if (!Number.isFinite(cut)) return true;', 'if (!Number.isFinite(cut)) return Number.isFinite(chronicleTimeOf(e));'],
  ['N12', 'a hidden house\'s id not carried (D)', V, '[str(h.name), str(h.id)]', '[str(h.name)]'],
  ['N13', 'the printed form keeps the roster name whole (no cut at the last full stop) (D)', V, "(target.split('.').pop() || '')", '(target)'],
  // the reader's J2 and J4 (6i, the chair's order inside 6n): the criminal row's removal at rest leaning on a
  // safetyProfile / a powerStructure being there; held by tests/security/ledgerLeakCriminalIncome.test.js
  ['J2', 'the criminal row removed only when a safetyProfile is there', V, 'if (es && Array.isArray(es.incomeSources)) es.incomeSources', 'if (sp && es && Array.isArray(es.incomeSources)) es.incomeSources'],
  ['J4', 'the criminal row removed only when a powerStructure is there', V, 'if (es && Array.isArray(es.incomeSources)) es.incomeSources', 'if (ps && es && Array.isArray(es.incomeSources)) es.incomeSources'],
  // the share screen's new sentence (A, LL-17)
  ['S1', 'the import box without the frozen-copy sentence (A)', 'src/components/ShareToGallery.jsx', ' It copies the town as it is today, not the frozen copy.', ''],
];
const R = [];
for (const [id, what, file, from, to] of M) {
  const orig = readFileSync(file, 'utf8');
  if (orig.split(from).length !== 2) { R.push({ id, what, error: 'anchor not found once' }); continue; }
  writeFileSync(file, orig.replace(from, to));
  const files = id.startsWith('J') ? ['tests/security/ledgerLeakCriminalIncome.test.js'] : id.startsWith('S') ? ['tests/components/galleryPostingFree.test.jsx'] : ['tests/security/ledgerLeakChronicle.test.js', 'tests/security/ledgerLeakChronicleRoads.test.jsx'];
  const r = spawnSync('npx', ['vitest', 'run', ...files], { encoding: 'utf8' });
  writeFileSync(file, orig);
  const log = r.stdout + r.stderr;
  const failed = (log.match(/Tests\s+(\d+) failed/) || [])[1] || '0';
  R.push({ id, what, file, killed: r.status === 1 && /AssertionError|expected/.test(log), failedTests: Number(failed) });
}
writeFileSync(process.argv[2] || 'mutants-6n-results.json', JSON.stringify(R, null, 1));
for (const r of R) console.log(JSON.stringify(r));
