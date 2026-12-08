// Tracer (measure, not product): logs which test file reads migration 217's text. NODE_OPTIONS="--import <this>"; TRACE217=<log>
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
const LOG = process.env.TRACE217;
const hit = (p) => typeof p === 'string' && p.includes('217_hidden_power_any_case');
const note = (p) => {
  const st = new Error().stack.split('\n').map((l) => (l.match(/(\/home\/user\/settlement-engine\/tests\/[^:)]+)/) || [])[1]).filter(Boolean);
  fs.appendFileSync(LOG, `${process.pid}\t${[...new Set(st)].join(',') || '(no test frame)'}\n`);
};
const wrap = (o, k) => { const f = o[k]; o[k] = function (p, ...a) { if (hit(String(p))) note(p); return f.call(this, p, ...a); }; };
wrap(fs, 'readFileSync'); wrap(fs.promises, 'readFile');
syncBuiltinESMExports();
