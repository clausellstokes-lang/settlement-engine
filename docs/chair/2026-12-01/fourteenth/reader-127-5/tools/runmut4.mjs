// READER 127-4: each mutant ALONE on the scratch worktree /home/user/wt/mut (the tip), its named test files run through the gate
// wrapper (scripts/gate-tail.sh: the true exit code), the file restored byte for byte from the tip worktree and any new file
// removed. A mutant is KILLED when the run exits non-zero. Shapes: {from,to} | {prepend,prependBefore} | {insert,before} | newFiles.
// usage: node runmut4.mjs <mutants.json> <out.jsonl> [id-prefixes...]
import { readFileSync, writeFileSync, appendFileSync, existsSync, unlinkSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
const [MJ, OUT, ...want] = process.argv.slice(2);
const TIP = '/home/user/wt/tip', MUT = '/home/user/wt/mut';
const ALL = JSON.parse(readFileSync(MJ, 'utf8'));
const M = want.length ? ALL.filter((m) => want.some((w) => m.id.startsWith(`${w} `))) : ALL;
for (const m of M) {
  const files = [m.file, ...(m.also || []).map((a) => a.file)].filter(Boolean);
  const origs = Object.fromEntries(files.map((f) => [f, readFileSync(`${TIP}/${f}`, 'utf8')]));
  let ok = true; const applyOne = (spec, orig) => { let s = orig;
    if (spec.from) { if (!s.includes(spec.from)) { ok = false; return s; } s = s.replace(spec.from, spec.to); }
    if (spec.prepend) { const i = spec.prependBefore ? s.indexOf(spec.prependBefore) : 0; if (i < 0) { ok = false; return s; } s = s.slice(0, i) + spec.prepend + s.slice(i); }
    if (spec.insert) { const i = s.indexOf(spec.before); if (i < 0) { ok = false; return s; } s = s.slice(0, i) + spec.insert + s.slice(i); }
    return s; };
  const muts = {}; if (m.file) muts[m.file] = applyOne(m, origs[m.file]); for (const a of m.also || []) muts[a.file] = applyOne(a, muts[a.file] ?? origs[a.file]);
  if (!ok) { appendFileSync(OUT, `${JSON.stringify({ id: m.id, applied: false })}\n`); console.log(m.id.split(' ')[0], 'NOT APPLIED'); continue; }
  for (const [f, s] of Object.entries(muts)) writeFileSync(`${MUT}/${f}`, s);
  const created = []; for (const [f, s] of Object.entries(m.newFiles || {})) { mkdirSync(dirname(`${MUT}/${f}`), { recursive: true }); writeFileSync(`${MUT}/${f}`, s); created.push(f); }
  const t0 = Date.now();
  const r = spawnSync('sh', ['scripts/gate-tail.sh', '-n', '40', 'npx', 'vitest', 'run', ...m.tests], { cwd: MUT, encoding: 'utf8', timeout: 1800000 });
  for (const [f, s] of Object.entries(origs)) writeFileSync(`${MUT}/${f}`, s);
  for (const f of created) if (existsSync(`${MUT}/${f}`)) unlinkSync(`${MUT}/${f}`);
  const txt = (r.stdout || '') + (r.stderr || '');
  const summary = [(txt.match(/Test Files\s+[^\n]+/) || [''])[0], (txt.match(/Tests\s+[^\n]+/) || [''])[0]].join(' / ');
  const failed = [...txt.matchAll(/(?:FAIL|×)\s+([^\n]{0,170})/g)].map((x) => x[1]).slice(0, 6);
  appendFileSync(OUT, `${JSON.stringify({ id: m.id, applied: true, exit: r.status, killed: r.status !== 0, secs: Math.round((Date.now() - t0) / 1000), summary, failed })}\n`);
  console.log(m.id.split(' ')[0], 'exit', r.status, summary);
}
