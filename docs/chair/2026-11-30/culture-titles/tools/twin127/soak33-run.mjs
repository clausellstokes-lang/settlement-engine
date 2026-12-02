const [B, FROM, TO, OUT, JSONOUT] = process.argv.slice(2);
const { writeFileSync } = await import('node:fs');
const { run } = await import(B);
const r = await run(Number(FROM), Number(TO), OUT);
writeFileSync(JSONOUT, JSON.stringify(r));
console.log('hits', r.hits.length, 'towns', Object.keys(r.roles).length);
process.exit(0);
