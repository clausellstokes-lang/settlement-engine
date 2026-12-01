// node reroll4-run.mjs <bundle> <filesList.json> <nSeeds> <out.jsonl>
import { readFileSync, writeFileSync } from 'node:fs';
const [B, L, N, O] = process.argv.slice(2);
const { run } = await import(B);
const files = JSON.parse(readFileSync(L, 'utf8'));
const res = await run(files, Number(N));
writeFileSync(O, res.map((r) => JSON.stringify(r)).join('\n') + '\n');
console.log('rows', res.length, 'errors', res.filter((r) => r.error).length);
process.exit(0);
