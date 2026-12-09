// PROBE (JOIN-REDS CHECK): worldFactRederive A7's stride. For each row: the no-layer re-derivation beside a fresh
// generation (the guarantee), and beside the committed golden master (the stored figure). Run by name in a scratch tree.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { it } from 'vitest';
import { EMPTY_DM_LAYER, rederive } from '../../src/domain/edit/dmLayer.js';
import { declarationsFor } from '../../src/domain/edit/fieldDeclarations.js';
import { CULTURES, TERRAINS } from '../../src/domain/worldFactOptions.js';
import { MONSTER_THREAT_TIERS } from '../../src/data/monsterThreat.js';
import { RESOURCE_DATA } from '../../src/data/resourceData.js';
import { STRESS_TYPE_MAP } from '../../src/data/stressTypes.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { getStepMeta } from '../../src/generators/pipeline.js';
import { goldenCorpus, keyOf } from '../helpers/goldenMasterCorpus.js';

const sha = (v) => createHash('sha256').update(JSON.stringify(v)).digest('hex');
const ENGINE = Object.freeze({ run: generateSettlementPipeline, getStepMeta });
const OPTION_SETS = { terrain: TERRAINS, culture: CULTURES, monsterThreat: MONSTER_THREAT_TIERS, stressors: Object.keys(STRESS_TYPE_MAP), resources: Object.keys(RESOURCE_DATA) };
const DECLARATIONS = Object.freeze({ declarationsFor, worldFactOptions: (f) => OPTION_SETS[f] ?? [] });

it('A7 stride: no-layer re-derivation vs fresh vs golden', () => {
  const golden = goldenCorpus();
  const manifest = JSON.parse(readFileSync(resolve('tests/fixtures/generator-golden-master.json'), 'utf-8'));
  const rows = golden.filter((_, i) => i % 75 === 0);
  const lines = [];
  let eqFresh = 0; let eqGolden = 0; let freshGolden = 0;
  for (const row of rows) {
    const { _seed: seed, ...config } = row;
    const record = generateSettlementPipeline(config, null, { seed, customContent: {} });
    const fresh = generateSettlementPipeline(config, null, { seed, customContent: {} });
    const out = rederive(record, config, EMPTY_DM_LAYER, ENGINE, DECLARATIONS);
    const r = sha(out.record); const f = sha(fresh); const g = manifest[keyOf(row)];
    if (r === f) eqFresh++; if (r === g) eqGolden++; if (f === g) freshGolden++;
    lines.push(`${keyOf(row)} rederive=${r.slice(0, 8)} fresh=${f.slice(0, 8)} golden=${String(g).slice(0, 8)}`);
  }
  writeFileSync(process.env.PROBE_OUT || '/dev/stdout', `PROBE stride=${rows.length} rederive==fresh ${eqFresh} rederive==golden ${eqGolden} fresh==golden ${freshGolden}\n${lines.join('\n')}\n`);
}, 900_000);
