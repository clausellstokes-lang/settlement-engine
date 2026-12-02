// READER 127-5 (after 127-4's runmut4.mjs): each mutant ALONE on the scratch worktree /home/user/mut (the tip), its test files run
// through the gate wrapper (scripts/gate-tail.sh: the true exit code), the file restored byte for byte from the tip worktree, any
// new file removed. KILLED when the run exits non-zero. Test sets: F (the 127 unit tests), H (the two page tests).
// usage: node runmut5.mjs <mutants.json> <out.jsonl> [ids...]
import { readFileSync, writeFileSync, appendFileSync, existsSync, unlinkSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
const [MJ, OUT, ...want] = process.argv.slice(2);
const TIP = '/home/user/tip', MUT = '/home/user/mut';
const SETS = {
  F: ['tests/domain/titleKeyDoor127.test.js', 'tests/domain/officeTwinRules127.test.js', 'tests/domain/roleHandOver127.test.js', 'tests/generators/tieKeyFace127.test.js',
    'tests/domain/seatHatsFace127.test.js', 'tests/generators/people/representatives.test.js', 'tests/generators/people/styledTitleOnRows.test.js',
    'tests/generators/regenPreservesUserCanon.test.js', 'tests/domain/dossier/seatHolder.test.js', 'tests/data/faceKeyMatchers127.test.js',
    'tests/generators/cultureTrueFormsGround127.test.js', 'tests/domain/storedTitleHonorific127.test.js'],
  H: ['tests/components/officeOneWord127.test.jsx', 'tests/components/seatWordsOnce.test.jsx'],
};
const ALL = JSON.parse(readFileSync(MJ, 'utf8'));
const M = want.length ? ALL.filter((m) => want.some((w) => m.id.startsWith(`${w} `))) : ALL;
for (const m of M) {
  const files = [...new Set([m.file, ...(m.also || []).map((a) => a.file)].filter(Boolean))];
  const origs = Object.fromEntries(files.map((f) => [f, readFileSync(`${TIP}/${f}`, 'utf8')]));
  let ok = true; const applyOne = (spec, orig) => { let s = orig;
    if (spec.from) { if (!s.includes(spec.from)) { ok = false; return s; } s = s.replace(spec.from, spec.to); }
    if (spec.prepend) { const i = spec.prependBefore ? s.indexOf(spec.prependBefore) : 0; if (i < 0) { ok = false; return s; } s = s.slice(0, i) + spec.prepend + s.slice(i); }
    return s; };
  const muts = {}; if (m.file) muts[m.file] = applyOne(m, origs[m.file]); for (const a of m.also || []) muts[a.file] = applyOne(a, muts[a.file] ?? origs[a.file]);
  if (!ok) { appendFileSync(OUT, `${JSON.stringify({ id: m.id, applied: false })}\n`); console.log(m.id.split(' ')[0], 'NOT APPLIED'); continue; }
  for (const [f, s] of Object.entries(muts)) writeFileSync(`${MUT}/${f}`, s);
  const tests = (m.tests || []).flatMap((t) => SETS[t] || [t]);
  const t0 = Date.now();
  const r = spawnSync('sh', ['scripts/gate-tail.sh', '-n', '60', 'npx', 'vitest', 'run', ...tests], { cwd: MUT, encoding: 'utf8', timeout: 2400000 });
  for (const [f, s] of Object.entries(origs)) writeFileSync(`${MUT}/${f}`, s);
  const txt = (r.stdout || '') + (r.stderr || '');
  const summary = [(txt.match(/Test Files\s+[^\n]+/) || [''])[0], (txt.match(/Tests\s+[^\n]+/) || [''])[0]].join(' / ');
  const failed = [...txt.matchAll(/(?:FAIL|×)\s+([^\n]{0,200})/g)].map((x) => x[1]).slice(0, 8);
  appendFileSync(OUT, `${JSON.stringify({ id: m.id, applied: true, exit: r.status, killed: r.status !== 0, secs: Math.round((Date.now() - t0) / 1000), summary, failed })}\n`);
  console.log(m.id.split(' ')[0], 'exit', r.status, summary);
}
