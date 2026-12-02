import { readFileSync, writeFileSync } from 'node:fs';
const [B, L, FROM, TO, N, O] = process.argv.slice(2);
const { run } = await import(B);
const rows = JSON.parse(readFileSync(L, 'utf8')).slice(Number(FROM), Number(TO));
const res = await run(rows, Number(N), { V: '/tmp/claude-0/rb/plan-V.json', C: '/tmp/claude-0/rb/plan-C.json', H: '/tmp/claude-0/r4b/docs/chair/2026-12-01/fourteenth/reader-127-4/results/plan-H.json' });
writeFileSync(O, JSON.stringify(res));
console.log('rows', res.length);
process.exit(0);
