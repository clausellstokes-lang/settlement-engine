// node hand5-par.mjs <bundle> <rows.json> <from> <to> <out.json>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const [B, L, FROM, TO, O] = process.argv.slice(2);
const { run } = await import(B);
const rows = JSON.parse(readFileSync(L, 'utf8')).slice(Number(FROM), Number(TO)); const out = [];
for (const r of rows) { mkdirSync(r.outDir, { recursive: true }); try { out.push({ id: r.id, ...(await run(r)) }); } catch (e) { out.push({ id: r.id, file: r.file, error: String(e?.stack || e).slice(0, 1500) }); } }
writeFileSync(O, out.map((x) => JSON.stringify(x)).join('\n') + '\n');
console.log('rows', out.length, 'errors', out.filter((x) => x.error).length);
process.exit(0);
