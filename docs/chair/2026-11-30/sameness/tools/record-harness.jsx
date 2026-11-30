/**
 * SAMENESS-MEASURE 2's record harness (2026-11-30, the chair's follow-up (6)): the same births as harness.jsx (the product's
 * pipeline, plan-C / plan-V), NO page: per town, every person's drawn lines as the born record stores them, to count the
 * within-town repeats the page walk cannot see (the walk keeps a line once per tab, so two cards printing the same line on
 * one tab read as one). Writes one jsonl line a birth: { seed, size, facts, people: [[goalShort, goalLong, secret, hook..., dealing]] }.
 */
import { appendFileSync } from 'node:fs';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { factsOf } from './harness-facts.mjs';
const s = (x) => (typeof x === 'string' ? x : x && typeof x === 'object' ? String(x.what ?? x.text ?? '') : '');
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line;
    try {
      const t = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      line = { seed: row.seed, size: row.size, facts: factsOf(t), people: (t.npcs || []).map((n) => ({ goalShort: s(n.goal?.short), goalLong: s(n.goal?.long), secret: s(n.secret), hooks: (n.plotHooks || []).map(s), dealing: s(n.presentation?.behaviour) })) };
    } catch (e) { line = { seed: row.seed, size: row.size, error: String(e?.stack || e).slice(0, 1500) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
