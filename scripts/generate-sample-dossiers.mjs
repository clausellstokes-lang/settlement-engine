#!/usr/bin/env node
/**
 * generate-sample-dossiers.mjs: the three finished examples, as today's forge makes them.
 *
 *   node scripts/generate-sample-dossiers.mjs                 writes src/data/samples/<slug>.json
 *   node scripts/generate-sample-dossiers.mjs --out <dir>     writes them somewhere else
 *   node scripts/generate-sample-dossiers.mjs --check         exit 1 where a file is not what the forge gives
 *
 * Mossgate and Black Crag are forged at their card's own config and seed (src/data/sampleSettlements.js).
 * CNOCBY IS THE HOME PAGE'S VILLAGE: the same function and the same seed as scripts/generate-landing-fixture.mjs,
 * read from there. Each record is passed through the function that makes a shared page's record
 * (toPublicSafe) and the one that takes the seed out of a person's own files (settlementWithoutSeed).
 *
 * The words written for an example (src/data/samples/<slug>.words.json) are never written here. After a new
 * run, tests/data/sampleWords.test.js names every written text whose `was` no longer stands.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { SAMPLE_SETTLEMENTS, forkConfigFor } from '../src/data/sampleSettlements.js';
import { DEFAULT_CONFIG } from '../src/store/configSlice.js';
import { birthConfig } from '../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../src/domain/display/publicSafe.js';
import { settlementWithoutSeed } from '../src/lib/exportSeedStrip.js';
import { sampleSlug } from '../src/lib/samplePages.js';
// Its import also loads the forge's own law payloads, which every birth below reads.
import { FIXTURE_PLACE, birthOnTheButtonsRoad, committedProvenance, forgeConfigFor } from './generate-landing-fixture.mjs';

export const SAMPLES_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'samples');

/** The card whose example is the home page's village, by its name. */
const LANDING_VILLAGE = FIXTURE_PLACE.customName;

function landingVillage() {
  const provenance = committedProvenance();
  if (!provenance) throw new Error('the landing fixture carries no readable seed');
  return birthOnTheButtonsRoad({ ...forgeConfigFor(provenance.settType), ...FIXTURE_PLACE }, provenance.seed);
}

/** @param {any} sample The whole settlement as the forge gives it today. */
export function forgeSample(sample) {
  if (sample.name === LANDING_VILLAGE) return landingVillage();
  return generateSettlementPipeline(
    birthConfig({ ...DEFAULT_CONFIG, ...forkConfigFor(sample) }),
    null,
    { seed: sample.config.seed, customContent: {} },
  );
}

/** @returns {{ slug: string, text: string }[]} The three files, as they should stand on disk. */
export function renderSamples() {
  return SAMPLE_SETTLEMENTS.map((sample) => ({
    slug: sampleSlug(sample),
    text: `${JSON.stringify(settlementWithoutSeed(toPublicSafe(forgeSample(sample), { full: true })), null, 1)}\n`,
  }));
}

function main() {
  const at = process.argv.indexOf('--out');
  const dir = at > 0 ? process.argv[at + 1] : SAMPLES_DIR;
  const check = process.argv.includes('--check');
  if (!check) mkdirSync(dir, { recursive: true });
  let stale = 0;
  for (const { slug, text } of renderSamples()) {
    const path = join(dir, `${slug}.json`);
    if (!check) {
      writeFileSync(path, text);
      console.log(`[sample-dossiers] wrote ${path} (${Buffer.byteLength(text)} bytes)`);
    } else if (!existsSync(path) || readFileSync(path, 'utf8') !== text) {
      stale += 1;
      console.error(`[sample-dossiers] STALE: ${path} is not what the forge gives today.`);
    }
  }
  if (stale) {
    console.error('  Write them again: node scripts/generate-sample-dossiers.mjs');
    console.error('  Then read tests/data/sampleWords.test.js: it names each written text whose field has changed.');
    process.exit(1);
  }
  if (check) console.log('[sample-dossiers] check OK: the three examples are what the forge gives today.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
