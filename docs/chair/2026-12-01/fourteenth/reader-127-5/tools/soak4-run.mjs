// node soak4-run.mjs <bundle> <from> <to> <outDir> <hits.json>
import { writeFileSync } from 'node:fs';
const [B, FROM, TO, OUT, HITS] = process.argv.slice(2);
const { run } = await import(B);
const hits = await run(Number(FROM), Number(TO), OUT);
writeFileSync(HITS, JSON.stringify(hits));
console.log('hits', hits.length);
process.exit(0);
