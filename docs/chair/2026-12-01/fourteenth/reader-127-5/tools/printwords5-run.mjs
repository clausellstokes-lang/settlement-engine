// node printwords5-run.mjs <bundle> <rows.json> <from> <to> <out.jsonl>
import { readFileSync } from 'node:fs';
const [B, L, FROM, TO, O] = process.argv.slice(2);
const { run } = await import(B);
const rows = JSON.parse(readFileSync(L, 'utf8')).slice(Number(FROM), Number(TO));
await run(rows, O); console.log('done', rows.length); process.exit(0);
