/**
 * CULTURE-TITLES 127b / U12 (2026-11-30, the chair's ruling 127-1 item 3 (iii)): the births of C and V (the census's
 * corpora, born as SAMENESS-MEASURE births them: birth.shared.mjs :: bornAsSameness, without the public prose stamp) on
 * the tree at <root>, one jsonl line a town: the record's hash, the seat law it was born under, its culture, tier and
 * government, and every card's role/title/institution title. Run twice, on today's tree and on a scratch tree with
 * `officeTitleIn` wired at the one birth site; u12-diff.mjs compares. A MEASURE: run from a scratch tree only.
 *
 *   node u12-births.mjs <root> <plan dir> <out.jsonl> [legacy]
 *
 * `legacy`: each row's config is born WITHOUT a seat-law marker (`_seatLawVersion` deleted after birthConfig), the town a
 * save from before the seat law would be regenerated as.
 */
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';

const [, , L, PLANS, OUT, MODE] = process.argv;
const { generateSettlementPipeline } = await import(`${L}/src/generators/generateSettlementPipeline.js`);
const { birthConfig, loadGenerationLawPayloads } = await import(`${L}/src/domain/density/densityCreateBoundary.js`);
const { resolveSeatLawVersion } = await import(`${L}/src/domain/seat/seatLaw.js`);
const { resolveSettlementCulture } = await import(`${L}/src/domain/resolveCulture.js`);
await loadGenerationLawPayloads();
const done = new Set(existsSync(OUT) ? readFileSync(OUT, 'utf8').split('\n').filter(Boolean).map((l) => { const j = JSON.parse(l); return `${j.corpus}:${j.seed}`; }) : []);
const rows = ['C', 'V'].flatMap((c) => JSON.parse(readFileSync(`${PLANS}/plan-${c}.json`, 'utf8')).map((r) => ({ ...r, corpus: c })));
for (const row of rows) {
  if (done.has(`${row.corpus}:${row.seed}`)) continue;
  const config = birthConfig(row.config);
  if (MODE === 'legacy') delete config._seatLawVersion;
  const t = generateSettlementPipeline(config, null, { seed: row.seed, customContent: {} });
  const cards = (Array.isArray(t.npcs) ? t.npcs : []).map((c) => [c.id, c.role ?? null, c.title ?? null, c.institution?.title ?? null, c.gender ?? null]);
  appendFileSync(OUT, `${JSON.stringify({
    corpus: row.corpus, seed: row.seed, tier: t.tier, culture: resolveSettlementCulture(t) ?? null,
    law: resolveSeatLawVersion(t), government: t.powerStructure?.government ?? null,
    hash: createHash('sha256').update(JSON.stringify(t)).digest('hex').slice(0, 16), cards,
  })}\n`);
}
console.log('done', rows.length);
