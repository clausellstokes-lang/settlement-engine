// node dualhat-run.mjs <bundle.mjs> <birthsDir> <out.json>
const [BUNDLE, DIR, OUT] = process.argv.slice(2);
const { run } = await import(BUNDLE);
console.log(JSON.stringify(await run(DIR, OUT)));
process.exit(0);
