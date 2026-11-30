// node couparm-lines.mjs <in.jsonl> <out.jsonl>: each birth's coup arm as a line classify-r4.mjs reads (names, owner, share)
import { readFileSync, writeFileSync } from 'node:fs';
const [IN, OUT] = process.argv.slice(2); const out = [];
for (const l of readFileSync(IN, 'utf8').split('\n')) { if (!l) continue; const j = JSON.parse(l); const c = j.coupArm; if (!c || c.none) continue;
  out.push(JSON.stringify({ seed: j.seed, size: j.size, names: c.names, owner: c.owner, share: c.share })); }
writeFileSync(OUT, out.join('\n') + (out.length ? '\n' : ''));
