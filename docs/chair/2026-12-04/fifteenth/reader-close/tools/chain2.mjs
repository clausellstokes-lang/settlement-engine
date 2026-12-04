// READER CLOSE: the chain booted from any tree's migrations directory.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { boot, apply } from './chain.mjs';

export function filesIn(dir) { return readdirSync(dir).filter((f) => /^\d{3}_.*\.sql$/.test(f)).sort(); }
export const readIn = (dir, f) => readFileSync(join(dir, f), 'utf8');

export async function bootChain(dir, { upTo = Infinity, after = null } = {}) {
  const db = await boot({ hosted: true });
  const fails = [];
  for (const f of filesIn(dir).filter((x) => +x.slice(0, 3) <= upTo)) {
    const r = await apply(db, f, readIn(dir, f));
    if (r.whole !== 'ok') fails.push({ f, n: r.stmtFails.length, errs: r.stmtFails.map((x) => x.err.slice(0, 60)) });
  }
  if (after) for (const [label, sql] of after) {
    const r = await apply(db, label, sql);
    if (r.whole !== 'ok') fails.push({ f: label, n: r.stmtFails.length, errs: r.stmtFails.map((x) => x.err.slice(0, 60)) });
  }
  return { db, fails };
}
