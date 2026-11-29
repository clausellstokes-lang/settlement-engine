// node run-plans.mjs <bundle.mjs> <plan.json> <out.jsonl> <from> <to> [saveDir] [stride] [offset]
// plain node (no DOM): births and plans only.
import { readFileSync } from 'node:fs';
const [BUNDLE, PLAN, OUT, FROM = '0', TO = '99999', SAVE = '', STRIDE = '1', OFFSET = '0'] = process.argv.slice(2);
let plan = JSON.parse(readFileSync(PLAN, 'utf8')).slice(Number(FROM), Number(TO));
plan = plan.filter((_r, i) => i % Number(STRIDE) === Number(OFFSET));
const E = await import(BUNDLE);
await E.runPlans(E, plan, OUT, { saveDir: SAVE && SAVE !== '-' ? SAVE : null });
console.log('done', plan.length);
process.exit(0);
