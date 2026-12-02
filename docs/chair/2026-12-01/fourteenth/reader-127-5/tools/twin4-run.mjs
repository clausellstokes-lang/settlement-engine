// node twin4-run.mjs <bundle> <plan.json> <out.jsonl> <from> <to> [plain edit hist rare]
import { readFileSync } from 'node:fs';
const [B, P, O, FROM, TO, plain, edit, hist, rare] = process.argv.slice(2);
const { run } = await import(B);
const plan = JSON.parse(readFileSync(P, 'utf8')).slice(Number(FROM), Number(TO));
await run(plan, O, { plain: plain ? Number(plain) : undefined, edit: edit ? Number(edit) : undefined, hist: hist ? Number(hist) : undefined, rare: rare ? Number(rare) : undefined });
console.log('done', plan.length);
process.exit(0);
