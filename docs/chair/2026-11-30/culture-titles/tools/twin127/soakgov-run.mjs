const [B, F, T, O] = process.argv.slice(2); const { writeFileSync } = await import('node:fs'); const { run } = await import(B);
writeFileSync(O, JSON.stringify(await run(Number(F), Number(T)))); process.exit(0);
