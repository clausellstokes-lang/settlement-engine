#!/usr/bin/env node
/**
 * s9-measure.mjs (SUPPLY 4; a measure, it changes nothing under src or tests): the chair's measure (3) of its seating
 * message. The reader (`supply-check/tools/c6-r4.mjs`) counted the houses with `wins` and no `deposit` SHORT for "no
 * ground" (a cause `noGround`) where a NAMED ground (in any state) stands in for one of their wins: 53. Unit S cured 44.
 * This births the corpus once, reads each birth by the account before unit S (<old-commit>, materialized as
 * oldnew-run.mjs does) and by the working tree, and names every house of the reader's count that is not sound now,
 * with the stand-ins' states and its causes now.
 *   node docs/chair/2026-12-11/eighteenth/supply-account/tools/s9-measure.mjs <old-commit> <out.md>
 */
import { writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const [oldSha, out] = process.argv.slice(2);
const ROOT = new URL('../../../../../../', import.meta.url).pathname;
const FILES = ['src/data/supplyGoods.js', 'src/data/supplyRecipes.js', 'src/domain/supply/supplyAccount.js', 'src/domain/supply/supplyLaws.js', 'src/domain/supply/supplyTownInputs.js'];
const scratch = mkdtempSync(join(tmpdir(), 's9-'));
for (const f of FILES) {
  let text = execFileSync('git', ['show', `${oldSha}:${f}`], { cwd: ROOT, encoding: 'utf8' });
  text = text.replace(/from '(\.[^']+)'/g, (m, rel) => { const t = join(dirname(f), rel); return FILES.includes(t) ? m : `from '${pathToFileURL(join(ROOT, t)).href}'`; });
  mkdirSync(join(scratch, dirname(f)), { recursive: true }); writeFileSync(join(scratch, f), text);
}
const imp = (base, f) => import(pathToFileURL(join(base, f)).href);
const N = { inputs: await imp(ROOT, FILES[4]), account: await imp(ROOT, FILES[2]), recipes: await imp(ROOT, FILES[1]) };
const O = { inputs: await imp(scratch, FILES[4]), account: await imp(scratch, FILES[2]), recipes: await imp(scratch, FILES[1]) };
const { generateSettlementPipeline } = await imp(ROOT, 'src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await imp(ROOT, 'src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await imp(ROOT, 'src/store/configSlice.js');
const { censusPlan, configOf } = await imp(ROOT, 'tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();
const rows = []; let counted = 0, cured = 0;
for (const row of censusPlan('r2')) {
  const s = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  const iO = O.inputs.supplyTownInputs(s).input, iN = N.inputs.supplyTownInputs(s).input;
  const aO = O.account.supplyAccount(iO), aN = N.account.supplyAccount(iN);
  for (const [id, h] of Object.entries(aO.houses)) {
    const r = O.recipes.SUPPLY_RECIPES[id];
    if (!(h.state === 'short' && r?.wins?.length && !r.deposit && aO.causes.some((c) => c.house === id && c.kind === 'noGround'))) continue;
    const si = iO.grounds.filter((g) => (O.recipes.SUPPLY_GROUNDS[g.key]?.standsInFor || []).some((k) => r.wins.includes(k)));
    if (!si.length) continue;
    counted += 1;
    const hn = aN.houses[id];
    if (hn.state === 'sound') { cured += 1; continue; }
    const own = r.wins.map((k) => `${k}:${iN.grounds.find((g) => g.key === k)?.state ?? 'not named'}`).join(' ');
    rows.push(`| ${row.seed} | ${s.tier} | ${id} | ${own} | ${si.map((g) => `${g.key}:${g.state}`).join(' ')} | ${hn.state} | ${hn.marks.join(' ')} | ${aN.causes.filter((c) => c.house === id).map((c) => `${c.kind}:${c.good ?? ''}`).join('; ')} |`);
  }
}
const lines = [`# THE READER'S STAND-IN COUNT, OLD (\`${oldSha.slice(0, 10)}\`) AND NOW`, '', `Counted by the reader's rule on the old account: ${counted}; sound now: ${cured}; not sound now: ${rows.length}.`, '', '| Town | Tier | House | Its own grounds now | The stand-ins named (state) | State now | Marks now | Causes now |', '|---|---|---|---|---|---|---|---|', ...rows];
writeFileSync(out, lines.join('\n') + '\n'); console.log(`s9: ${counted} counted, ${cured} sound, ${rows.length} not -> ${out}`);
