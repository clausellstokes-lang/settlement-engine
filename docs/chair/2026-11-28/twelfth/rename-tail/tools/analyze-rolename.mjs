import { readFileSync } from 'node:fs';
const rows = readFileSync(process.argv[2], 'utf8').trim().split('\n').map(JSON.parse);
let T = { paired: 0, plain: 0, beyond: 0, tally: {} };
for (const r of rows) {
  const P = r.vars?.P; if (!P || P.skip) { console.log(r.seed, 'SKIP', P?.skip || r.error); continue; }
  const role = (P.how || '').replace('title=', ''); const old = P.old, neu = P.neu; const oldEsc = old.replace(/[()]/g, (m) => `\\${m}`);
  const cnt = (l) => (role ? l.split(role).length - 1 : 0);
  let paired = 0, plain = 0; const beyond = []; const tally = {};
  for (const [side, d] of [['owner', P.diff], ['share', P.shareDiff || {}]]) for (const [k, v] of Object.entries(d)) {
    if (k.startsWith('Foundry/NPC — ')) continue;
    for (let i = 0; i < Math.max(v.gone.length, v.came.length); i++) {
      const a = v.gone[i] || '', b = v.came[i] || ''; paired++;
      const t = `${cnt(a)}->${cnt(b)}`; tally[t] = (tally[t] || 0) + 1;
      if (a.split(old).join(neu).split(oldEsc).join(neu) === b) plain++; else beyond.push(`${side}:${k} | ${a.slice(0, 90)} => ${b.slice(0, 90)}`);
    }
  }
  console.log(`${r.seed} ${r.name} | ${old} | paired ${paired}, by the name alone ${plain}, beyond ${beyond.length} | role count before->after ${JSON.stringify(tally)}`);
  for (const l of beyond) console.log(`    ${l}`);
  T.paired += paired; T.plain += plain; T.beyond += beyond.length; for (const [k, v] of Object.entries(tally)) T.tally[k] = (T.tally[k] || 0) + v;
}
console.log('TOTAL', JSON.stringify(T));
