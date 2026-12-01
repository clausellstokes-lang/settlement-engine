const [B, FROM, TO, OUT] = process.argv.slice(2);
const { run } = await import(B);
const hits = await run(Number(FROM), Number(TO), OUT);
console.log(JSON.stringify(hits));
process.exit(0);
