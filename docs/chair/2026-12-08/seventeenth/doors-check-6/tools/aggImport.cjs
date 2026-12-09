// Summarise the account import runs: per state and cell, what was printed (preview, result, notices) and what was written.
const fs = require('fs');
const D = '/tmp/claude-0/s/914913779936/scratchpad/dc6/b/';
const labels = process.argv.slice(2);
const norm = (s) => (s || '').replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, '<T>');
const S = {};
for (const L of labels) {
  const o = JSON.parse(fs.readFileSync(D + `imp-${L}.json`, 'utf8'));
  S[L] = o;
  console.log(`== ${L} (${o.length} cells)`);
  for (const c of o) {
    console.log(`  [${c.x}/${c.id}] inputs ${c.inputs} confirm ${c.confirmShown} details ${c.details}(open before: ${c.detailsOpenBefore}) errors ${c.errors.length} off ${c.off.length}`);
    console.log(`     preview: ${norm(c.preview).replace(/^Import my data/, '').slice(0, 400)}`);
    console.log(`     result: ${c.result ? c.result.role + ': ' + norm(c.result.text).slice(0, 400) : 'none'}`);
    if (c.result && c.result.items.length) console.log(`     notices: ${JSON.stringify(c.result.items)}`);
    console.log(`     writes: ${JSON.stringify(c.writes)}  cc-requests: ${JSON.stringify(c.ccReq)}`);
  }
}
const key = (c) => JSON.stringify({ p: norm(c.preview), r: c.result && { role: c.result.role, t: norm(c.result.text), i: c.result.items }, w: c.writes, cc: c.ccReq });
for (const pair of (process.env.PAIRS || '').split(';').filter(Boolean)) {
  const [a, b] = pair.split(',');
  if (!S[a] || !S[b]) continue;
  const eq = S[a].map((c, i) => key(c) === key(S[b][i]));
  console.log(`  ${a} vs ${b}: ${eq.filter(Boolean).length} of ${eq.length} cells equal${eq.every(Boolean) ? '' : ' (differ: ' + S[a].filter((c, i) => !eq[i]).map((c) => c.x + '/' + c.id).join(', ') + ')'}`);
}
