const [B, P, O] = process.argv.slice(2);
const { readFileSync } = await import('node:fs');
const { run } = await import(B);
console.log(await run(JSON.parse(readFileSync(P, 'utf8')), O));
process.exit(0);
