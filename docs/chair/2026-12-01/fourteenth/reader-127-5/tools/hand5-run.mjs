// node hand4-run.mjs <bundle> <args.json> <out.json>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const [B, A, O] = process.argv.slice(2);
const { run } = await import(B);
const rows = JSON.parse(readFileSync(A, 'utf8')); const out = [];
for (const r of rows) { mkdirSync(r.outDir, { recursive: true }); try { out.push(await run(r)); } catch (e) { out.push({ file: r.file, error: String(e?.stack || e).slice(0, 1500) }); } }
writeFileSync(O, JSON.stringify(out, null, 1));
console.log('rows', out.length, 'errors', out.filter((x) => x.error).length);
process.exit(0);
