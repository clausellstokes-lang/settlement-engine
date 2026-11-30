import { readFileSync } from 'node:fs';
for (const c of ['C', 'V']) {
  const rows = readFileSync(`${process.argv[2]}/${c}.jsonl`, 'utf8').trim().split('\n').map(JSON.parse);
  const P = rows.flatMap((r) => r.people.map((p) => ({ ...p, seed: r.seed })));
  const withStripped = P.filter((p) => p.strippedBefore > 0);
  const fullLeft = P.filter((p) => p.fullLeft > 0), strippedLeft = P.filter((p) => p.strippedLeft > 0);
  const sum = (a, k) => a.reduce((s, p) => s + p[k], 0);
  const forms = {}; for (const p of withStripped) for (const f of p.forms) forms[f] = (forms[f] || 0) + 1;
  const paths = {}; for (const p of P) for (const x of p.paths) { const k = x.replace(/\[\]/g, '[]'); paths[k] = (paths[k] || 0) + 1; }
  console.log(`== ${c}: towns ${rows.length}, bracketed people ${P.length}, renames changed ${P.filter((p) => p.changed).length}`);
  console.log(`   standing under a STRIPPED form at birth: ${withStripped.length} people on ${new Set(withStripped.map((p) => p.seed)).size} towns, ${sum(withStripped, 'strippedBefore')} leaves; forms ${JSON.stringify(forms)}`);
  console.log(`   after the product's rename: the FULL old name left on ${fullLeft.length} people (${sum(fullLeft, 'fullLeft')} leaves, ${new Set(fullLeft.map((p) => p.seed)).size} towns); the STRIPPED form left on ${strippedLeft.length} people (${sum(strippedLeft, 'strippedLeft')} leaves)`);
  console.log(`   full old name left WITHOUT a stripped form in the town: ${fullLeft.filter((p) => p.strippedBefore === 0).length} people`);
  console.log(`   where (record paths): ${JSON.stringify(Object.entries(paths).sort((a, b) => b[1] - a[1]).slice(0, 8))}`);
  for (const p of fullLeft.slice(0, 2)) console.log(`   e.g. ${p.seed} ${p.name}: ${p.ex[0]}`);
}
