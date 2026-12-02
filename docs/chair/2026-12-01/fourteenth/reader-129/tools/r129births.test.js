/**
 * READER 129: births on C and V (1,800) and the reroll of 100 saved towns, hashed per town, written to
 * R129_BIRTHS_OUT; run unchanged at the line and at the tip, then compared byte for byte.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { generateSettlementPipeline, regenNPCsPipeline, regenHistoryPipeline } from '../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../src/store/configSlice.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const plan = (corpus) => SIZES.flatMap((size) => Array.from({ length: 150 }, (_, i) => ({ corpus, seed: `dp-${size}-${i}`, config: corpus === 'C' ? { settType: size } : { ...DEFAULT_CONFIG, settType: size, _randomizePriorities: true } })));
const sha = (v) => createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0, 24);
const OUT = process.env.R129_BIRTHS_OUT;

beforeAll(async () => { await loadGenerationLawPayloads(); }, 120000);

describe('births and rerolls', () => {
  it('hashes', () => {
    const births = {}; const errors = [];
    for (const r of [...plan('C'), ...plan('V')]) {
      try { births[`${r.corpus}:${r.seed}`] = sha(generateSettlementPipeline(birthConfig(r.config), null, { seed: r.seed, customContent: {} })); } catch (e) { births[`${r.corpus}:${r.seed}`] = 'ERR ' + String(e?.message || e).slice(0, 80); errors.push(r.seed); }
    }
    // 100 saved towns: born, then each section rerolled with a fixed reroll seed; the stored _seed is read by both passes.
    const rerolls = {}; let controlMoved = 0;
    for (let i = 0; i < 100; i++) {
      const size = SIZES[i % 6]; const seed = `r129-saved-${i}`;
      const town = generateSettlementPipeline(birthConfig({ settType: size }), null, { seed, customContent: {} });
      const cfg = town.config || town._config || {};
      const npcs = regenNPCsPipeline(JSON.parse(JSON.stringify(town)), cfg, { seed: `${seed}:npcs` });
      const hist = regenHistoryPipeline(JSON.parse(JSON.stringify(town)), cfg, { seed: `${seed}:history` });
      rerolls[seed] = { birth: sha(town), npcs: sha(npcs), history: sha(hist) };
      // CONTROL: the same reroll seeds on the same town with its stored _seed changed must differ somewhere
      if (i < 20) {
        const other = { ...JSON.parse(JSON.stringify(town)), _seed: `${seed}-other` };
        const n2 = sha(regenNPCsPipeline(JSON.parse(JSON.stringify(other)), cfg, { seed: `${seed}:npcs` }));
        const h2 = sha(regenHistoryPipeline(JSON.parse(JSON.stringify(other)), cfg, { seed: `${seed}:history` }));
        if (n2 !== rerolls[seed].npcs || h2 !== rerolls[seed].history) controlMoved++;
      }
    }
    writeFileSync(OUT, JSON.stringify({ births, rerolls, errors, controlMoved }, null, 0));
    expect(Object.keys(births).length).toBe(1800);
  }, 3600000);
});
