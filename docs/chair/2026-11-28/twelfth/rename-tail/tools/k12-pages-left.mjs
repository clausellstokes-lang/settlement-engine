import { readFileSync } from 'node:fs';
let total = 0;
for (const l of readFileSync(process.argv[2], 'utf8').trim().split('\n')) {
  const r = JSON.parse(l); const P = r.vars?.P; if (!P || P.skip) continue;
  const old = P.old; const esc = old.replace(/[()]/g, (m) => `\\${m}`); const stripped = old.replace(/\s*\(([^)]+)\)$/, ' $1');
  const has = (ln) => ln.includes(old) || ln.includes(esc) || (stripped !== old && ln.includes(`${stripped}'s`));
  let left = 0; const byV = {}; const ex = [];
  for (const [side, views, diff] of [['owner', r.views, P.diff], ['share', r.shareViews || {}, P.shareDiff || {}]]) for (const [k, lines] of Object.entries(views || {})) {
    const gone = new Set(diff[k]?.gone || []);
    const after = [...lines.filter((x) => !gone.has(x)), ...(diff[k]?.came || [])];
    for (const ln of after) if (has(ln)) { left++; byV[`${side}:${k}`] = (byV[`${side}:${k}`] || 0) + 1; if (ex.length < 2) ex.push(`${side}:${k} | ${ln.slice(0, 140)}`); }
  }
  total += left;
  console.log(`${r.seed} ${old}: old-name lines after the rename ${left} ${JSON.stringify(byV)}`); for (const e of ex) console.log(`    ${e}`);
}
console.log('TOTAL', total);
