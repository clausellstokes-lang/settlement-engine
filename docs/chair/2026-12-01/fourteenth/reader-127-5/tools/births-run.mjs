// node births-run.mjs <bundle.mjs> <plan.json> <corpus> <outDir> <from> <to>
import { readFileSync } from 'node:fs';
const [BUNDLE, PLAN, CORPUS, OUT, FROM = '0', TO = '99999'] = process.argv.slice(2);
const plan = JSON.parse(readFileSync(PLAN, 'utf8')).slice(Number(FROM), Number(TO));
const { run } = await import(BUNDLE);
const idx = await run(plan, OUT, CORPUS);
console.log('done', idx.length, 'errors', idx.filter((r) => r.error).length);
process.exit(0);
