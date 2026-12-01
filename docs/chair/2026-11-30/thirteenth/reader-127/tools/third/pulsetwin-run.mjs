const [B, ARGS] = process.argv.slice(2);
const { readFileSync } = await import('node:fs');
const { run } = await import(B);
console.log(JSON.stringify(await run(JSON.parse(readFileSync(ARGS, 'utf8')))));
process.exit(0);
