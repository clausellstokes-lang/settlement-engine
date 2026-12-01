import { readFileSync, writeFileSync } from 'node:fs';
const [B, L, N, O] = process.argv.slice(2);
const { run } = await import(B);
const res = await run(JSON.parse(readFileSync(L, 'utf8')), Number(N));
writeFileSync(O, JSON.stringify(res));
console.log('rows', res.length);
process.exit(0);
