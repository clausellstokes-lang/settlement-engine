// PROBE (JOIN-REDS CHECK): editWorldFactResources A2/A6 rows 0, 21, 42: the digests the arms compute, and the
// guarantee's own readings (dormant re-derivation = fresh; the replay keeps the fresh roster and its sidecar).
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { EMPTY_DM_LAYER, rederive } from '../../src/domain/edit/dmLayer.js';
import { declarationsFor } from '../../src/domain/edit/fieldDeclarations.js';
import { RESOURCE_DATA } from '../../src/data/resourceData.js';
import { MONSTER_THREAT_TIERS } from '../../src/data/monsterThreat.js';
import { STRESS_TYPE_MAP } from '../../src/data/stressTypes.js';
import { CULTURES, TERRAINS } from '../../src/domain/worldFactOptions.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { getStepMeta } from '../../src/generators/pipeline.js';
import { censusCorpus } from '../helpers/generationForkCensus.js';

const sha = (v) => createHash('sha256').update(JSON.stringify(v)).digest('hex');
const ENGINE = Object.freeze({ run: generateSettlementPipeline, getStepMeta });
const OPTION_SETS = { terrain: TERRAINS, culture: CULTURES, monsterThreat: MONSTER_THREAT_TIERS, stressors: Object.keys(STRESS_TYPE_MAP), resources: Object.keys(RESOURCE_DATA) };
const DECLARATIONS = Object.freeze({ declarationsFor, worldFactOptions: (f) => OPTION_SETS[f] ?? [] });

it('A2/A6 rows', () => {
  const census = censusCorpus();
  const lines = [];
  for (const index of [0, 21, 42]) {
    const { _seed: seed, ...config } = census[index];
    const record = generateSettlementPipeline(config, null, { seed, customContent: {} });
    const dormant = rederive(record, config, EMPTY_DM_LAYER, ENGINE, DECLARATIONS);
    const replay = generateSettlementPipeline(record.config, null, { seed, customContent: {} });
    const sameRoster = JSON.stringify(replay.config.nearbyResources) === JSON.stringify(record.config.nearbyResources);
    const sameSidecar = JSON.stringify(replay.config.nearbyResourcesNative) === JSON.stringify(record.config.nearbyResourcesNative);
    lines.push(`row ${index}: derived ${sha(dormant.record)} fresh ${sha(record)} replay ${sha(replay)} dormant==fresh ${sha(dormant.record) === sha(record)} replayRoster==fresh ${sameRoster} replaySidecar==fresh ${sameSidecar}`);
  }
  writeFileSync(process.env.PROBE_OUT || '/dev/stdout', `PROBE\n${lines.join('\n')}\n`);
}, 900_000);
