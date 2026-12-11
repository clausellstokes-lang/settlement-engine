// rosterSets.mjs — THE MEASURE'S TOWNS' ROSTERS AS SETS (FAITH-CURE, the fifteenth chair's U-ARM ruling of 2026-12-05, beside
// goalHashes.mjs): per town of goalSentencesOnceInTown's measure (seeds `hxd-<size>-<i>`, i < 50, every size of
// `tests/components/pageCensusWalk.shared.mjs :: SIZES`, born as its (u) arm births them: the default settings, both laws forced
// to 1, after `loadGenerationLawPayloads()`), the hash of the SORTED card ids and the card count. Read by the (u) arm's D-4
// set-aside: a town where D-4's council pass moved a seat must still hold the same card SET as before D-4. NEW, recorded ONCE
// (not a re-take of `goal-hashes-d3937c3f8.json`, which stays byte-untouched), run against a checkout of the pre-D-4 base
// f4a1ca6d2b (node_modules linked):
//   node tests/fixtures/rosterSets.mjs <tree> tests/fixtures/roster-sets-f4a1ca6d2b.json f4a1ca6d2b
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** Towns per size (goalHashes.mjs's). */
export const SET_TOWNS = 50;

/** A town's roster as a set: its sorted card ids hashed, and its card count. @param {any} town */
export function rosterSetRow(town) {
  const ids = (town?.npcs || []).map((/** @type {any} */ c) => String(c.id)).sort();
  return { ids: createHash('sha1').update(ids.join('\n')).digest('hex').slice(0, 12), n: ids.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , tree, out, sha] = process.argv;
  if (!tree || !out || !sha) { console.error('usage: node tests/fixtures/rosterSets.mjs <tree> <out.json> <sha>'); process.exit(2); }
  const imp = (/** @type {string} */ p) => import(pathToFileURL(path.join(path.resolve(tree), p)).href);
  const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
  const { birthConfig, loadGenerationLawPayloads } = await imp('src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await imp('src/store/configSlice.js');
  const { SIZES } = await imp('tests/components/pageCensusWalk.shared.mjs');
  await loadGenerationLawPayloads();
  /** @type {Record<string, ReturnType<typeof rosterSetRow>>} */ const towns = {};
  for (const size of SIZES) for (let i = 0; i < SET_TOWNS; i += 1) {
    const seed = `hxd-${size}-${i}`;
    towns[seed] = rosterSetRow(generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, settType: size }), _seatLawVersion: 1, _fortuneLawVersion: 1 }, null, { seed, customContent: {} }));
  }
  fs.writeFileSync(out, `${JSON.stringify({ tree: sha, recordedBy: 'tests/fixtures/rosterSets.mjs', law: 'both laws forced to 1, as (u) births', towns })}\n`);
  console.log(`towns ${Object.keys(towns).length} → ${out}`);
}
