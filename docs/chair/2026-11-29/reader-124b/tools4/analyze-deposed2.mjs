// READER 124b 2: node analyze-deposed2.mjs <DEPOSED2-*.jsonl...>: per passage, the towns it ran on, the demotions, and every row that
// does not govern yet holds a governing verdict (owner's record, public road, DM-full share).
import { readFileSync } from 'node:fs';
const TAGS = ['pulse', 'demote', 'succession2', 'election2', 'appointment2', 'conquest2'];
for (const f of process.argv.slice(2)) {
  const T = { births: 0, errors: 0, kindsBefore: 0, nonGovBefore: 0 }; const P = Object.fromEntries(TAGS.map((t) => [t, { ran: 0, kept: 0, appended: 0, deposed: 0, owner: 0, pub: 0, full: 0, keys: {}, depKeys: {} }])); const ex = []; let gv = null;
  for (const l of readFileSync(f, 'utf8').split('\n')) { if (!l) continue; const j = JSON.parse(l); if (j.error) { T.errors += 1; ex.push(`${j.seed} ERROR ${j.error.slice(0, 160)}`); continue; }
    T.births += 1; T.kindsBefore += j.kindsBefore; if ((j.nonGovBefore || []).length) { T.nonGovBefore += 1; ex.push(`${j.seed} BEFORE ANY PASSAGE ${JSON.stringify(j.nonGovBefore)}`); } gv = j.gv;
    for (const t of TAGS) { const p = j[t]; if (!p || p.error) continue; const q = P[t]; q.ran += 1; if (p.kept) q.kept += 1; if (p.appended) q.appended += 1; q.deposed += p.deposed;
      for (const side of ['owner', 'pub', 'full']) if ((p[side] || []).length) { q[side] += 1; for (const [, ks] of p[side]) for (const k of ks) q.keys[`${side}.${k}`] = (q.keys[`${side}.${k}`] || 0) + 1; if (ex.length < 12) ex.push(`${j.seed} ${t} ${side} ${JSON.stringify(p[side])}`); }
      for (const dk of p.deposedKeys || []) { const has = (dk || '').split(',').filter((k) => (gv || []).includes(k)).join('+') || '(none)'; q.depKeys[has] = (q.depKeys[has] || 0) + 1; } }
  }
  console.log(`== ${f.split('/').pop()}: ${JSON.stringify(T)} GOVERNING_VERDICTS as the tree exports them: ${JSON.stringify(gv)}`);
  for (const t of TAGS) console.log(`   ${t}: ${JSON.stringify(P[t])}`);
  console.log(ex.slice(0, 12).map((x) => `   ${x}`).join('\n'));
}
