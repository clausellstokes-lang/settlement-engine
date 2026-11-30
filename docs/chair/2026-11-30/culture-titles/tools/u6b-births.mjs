/**
 * CULTURE-TITLES 127, U6b (2026-11-30, the thirteenth chair's ruling 127-11 (1) and (2)): the births of C and V on the tree at
 * <root>, one jsonl line a town: the record's hash; whether the record HOLDS one of the three government names, old or new
 * (any string of the record containing "Church Council", "Ecclesiastical Council", "Council of Aldermen", "Temple
 * Council", "High Temple Council" or "Council of Notables", or their slugs); and the product's own birth checks the record
 * carries: the generation coherence receipt's status and every check that did not pass, and the structural violations.
 * Run on the tree before U6b and after; compare: the births that move must be exactly the towns that hold a name, and no
 * check may fail after that did not fail before. A MEASURE.
 *
 *   node u6b-births.mjs <root> <plan dir> <out.jsonl>
 */
import { createHash } from 'node:crypto';
import { appendFileSync, readFileSync } from 'node:fs';

const [, , L, PLANS, OUT] = process.argv;
const { generateSettlementPipeline } = await import(`${L}/src/generators/generateSettlementPipeline.js`);
const { birthConfig, loadGenerationLawPayloads } = await import(`${L}/src/domain/density/densityCreateBoundary.js`);
await loadGenerationLawPayloads();
const NAMES = /Church Council|Ecclesiastical Council|Council of Aldermen|Temple Council|High Temple Council|Council of Notables|church_council|ecclesiastical_council|council_of_aldermen|temple_council|council_of_notables/;

for (const c of ['C', 'V']) {
  for (const row of JSON.parse(readFileSync(`${PLANS}/plan-${c}.json`, 'utf8'))) {
    const t = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    const json = JSON.stringify(t);
    const receipt = t.generationCoherenceReceipt || {};
    const failed = (receipt.checks || []).filter((k) => k?.status !== 'pass').map((k) => `${k.id}:${k.status}:${(k.findings || []).length}`);
    appendFileSync(OUT, `${JSON.stringify({
      corpus: c, seed: row.seed, hash: createHash('sha256').update(json).digest('hex').slice(0, 16), holds: NAMES.test(json),
      status: receipt.status ?? null, failed, violations: (t.structuralViolations || []).length,
    })}\n`);
  }
}
console.log('done');
