// node soak5-run.mjs <bundle> <from> <to> <outDir>
const [B, FROM, TO, OUT] = process.argv.slice(2);
const { run } = await import(B);
const n = await run(Number(FROM), Number(TO), OUT);
console.log('done', n);
process.exit(0);
