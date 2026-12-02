// PERSON-RENAME 3, K12-S17: the exhaustive bar from tools/k12s17-probe.test.js.txt's rows, the line beside a tree.
// A leaf is WORSE (acts D a free name, A the drop, C the drop then a free name) where the tree's leaf still carries the person's
// original full name or its stripped possessive and the line's same leaf does not; or it holds a doubled bracket the line's does
// not. After B (the drop then the put-back) a leaf is WORSE where it differs from the narration and the line's does not. BETTER is
// the same the other way. Each is classed: `record's words` where the record holds that very text at that path (the record's own
// outcome, a named limit of the record), else `copy-only`; and by home.
// usage: node k12s17-analyze.mjs <line.jsonl> <tree.jsonl>
import { readFileSync } from 'node:fs';
const read = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).map((r) => [`${r.plan} ${r.seed} ${r.name}`, r]));
const [lineF, treeF] = process.argv.slice(2);
const line = read(lineF); const tree = read(treeF);
const gen = (p) => p.replace(/\[\d+\]/g, '[]');
const sum = { worse: {}, better: {} }; const ex = { worse: [], better: [] }; let people = 0;
const add = (side, act, cls, home, who, q, t, lt) => {
  const k = `${act} ${cls}`; (sum[side][k] ||= { total: 0, byHome: {} }); sum[side][k].total += 1; sum[side][k].byHome[home] = (sum[side][k].byHome[home] || 0) + 1;
  if (ex[side].length < 40) ex[side].push(`${act} ${who}: ${q} tree "${String(t).slice(0, 140)}" | line "${String(lt).slice(0, 140)}"`);
};
for (const [key, r] of tree) {
  const l = line.get(key); if (!l) continue; people += 1;
  for (const act of ['D', 'A', 'B', 'C']) {
    const T = r.acts[act]; const L = l.acts[act];
    const sets = act === 'B' ? [['notAsNarrated', 'notAsNarrated']] : [['old', 'old']];
    sets.push(['doubled', 'doubled']);
    for (const [ks] of sets) {
      const tm = new Map(T[ks].map((x) => [x[0], x])); const lm = new Map(L[ks].map((x) => [x[0], x]));
      for (const [q, x] of tm) if (!lm.has(q)) add('worse', `${act}${ks === 'doubled' ? ' doubled' : ''}`, x[3] ? "record's words" : 'copy-only', gen(q), r.name, q, x[1], '(no)');
      for (const [q, x] of lm) if (!tm.has(q)) add('better', `${act}${ks === 'doubled' ? ' doubled' : ''}`, x[3] ? "record's words" : 'copy-only', gen(q), r.name, q, '(no)', x[1]);
    }
  }
}
console.log(JSON.stringify({ tree: treeF, line: lineF, people, sum, ex }, null, 1));
