/**
 * scripts/sample-records.mjs: THE RECORD OF EACH SAMPLE OF THE SITE (SAMPLE WORDS I, 2026-12-25).
 *
 *   node scripts/sample-records.mjs            forges every sample of data/sampleSettlements.js and writes src/data/samples/<name>.record.json
 *   node scripts/sample-records.mjs --check    writes nothing; exit 1 where a file is not what today's forge gives
 *
 * A record is the settlement as the site stores one that is forged from the sample's own seed and settings and saved: the forge's result on the store's own
 * road (an empty form, the vanilla content), the map's fresh layer that a first save lays down, and the sentences the save composes for a reader's page. It
 * is the one truth of an example: its page in the Gallery is drawn from it where the server has none (lib/sampleRecord.js), the staff's press saves it, and
 * what is written for the sample (scripts/sample-words.mjs) is held to it.
 *
 * `engineVersion` names the engine's build that forged the record; a new build that forges the same settlement makes no other of it, so `--check` leaves that
 * one field aside.
 *
 * The sentences come from the dossier's pages, which are written in JSX: Vite's own module loader reads them, as scripts/generate-site-search.mjs does.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { EVERY_SAMPLE } from '../src/data/sampleSettlements.js';
import { visitOf } from '../src/lib/sampleVisit.js';
import { FORK_PRIORITIES_ROLLED } from '../src/lib/generationIntent.js';
import { DEFAULT_CONFIG } from '../src/store/configSlice.js';
import { curatedForgeContentState, loadSettlementContentRuntimeOptions } from '../src/store/settlementContentRuntime.js';
import { userContentTunableIntentForPatch } from '../src/domain/content/userContentTunableIntent.js';
import { birthConfig, loadGenerationLawPayloads } from '../src/domain/density/densityCreateBoundary.js';
import { foldSeat } from '../src/domain/openSettlement.js';
import { newSettlementMapEdits } from '../src/domain/townMap/mapEdits.js';
import { withPublicProse } from '../src/domain/display/publicProse.js';
import { generateSettlementPipeline } from '../src/generators/generateSettlementPipeline.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
/** The name of a sample's files: its own name in small letters. @param {{ name: string }} sample */
export const slugOf = (sample) => sample.name.toLowerCase().replaceAll(' ', '-');
export const recordFileOf = (/** @type {{ name: string }} */ sample) => join(ROOT, 'src', 'data', 'samples', `${slugOf(sample)}.record.json`);

/** The settlement a sample's own seed and settings make, on the store's own road. @param {any} sample @returns {Promise<any>} */
export async function forgedAsTheSiteDoes(sample) {
  await loadGenerationLawPayloads(); // the create boundary's async edge, before the first birth, as the store's lane awaits it
  const { seed, options } = visitOf(sample);
  const config = { ...DEFAULT_CONFIG, ...options.config };
  const content = await loadSettlementContentRuntimeOptions(curatedForgeContentState({}, config, userContentTunableIntentForPatch(options.config, {})));
  const fullConfig = birthConfig({ ...config, _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {},
    ...(options.forkPriorities === FORK_PRIORITIES_ROLLED ? { _randomizePriorities: true } : {}) });
  return JSON.parse(JSON.stringify(foldSeat(generateSettlementPipeline(fullConfig, null, { seed, ...content }))));
}

/** The record as a first save stores it. @param {any} forged @param {(settlement: any) => any} compose the dossier's own composer @param {string} [engineVersion] @returns {any} */
export function recordOf(forged, compose, engineVersion = '') {
  const settlement = { ...forged, ...(engineVersion ? { engineVersion } : {}), mapEdits: newSettlementMapEdits() };
  return JSON.parse(JSON.stringify(withPublicProse(settlement, compose(settlement))));
}

/** A record's file: one line for each of its parts, so that a change of the forge shows where it fell. @param {any} record */
export const asFile = (record) => `{\n${Object.entries(record).map(([key, value]) => `${JSON.stringify(key)}: ${JSON.stringify(value)}`).join(',\n')}\n}\n`;

/** The record of a sample as its file holds it, or null. @param {{ name: string }} sample @returns {any} */
export const readRecord = (sample) => (existsSync(recordFileOf(sample)) ? JSON.parse(readFileSync(recordFileOf(sample), 'utf8')) : null);

/** The parts of a record that are not what the forge gives today. @param {any} held @param {any} fresh @returns {string[]} */
export function partsThatDiffer(held, fresh) {
  return [...new Set([...Object.keys(held ?? {}), ...Object.keys(fresh)])]
    .filter((key) => key !== 'engineVersion' && JSON.stringify(held?.[key]) !== JSON.stringify(fresh[key]));
}

/** The dossier's composer, read through Vite. @template T @param {(compose: (settlement: any) => any) => Promise<T>} job @returns {Promise<T>} */
async function withComposer(job) {
  const { createServer } = await import('vite');
  const server = await createServer({
    configFile: false, root: ROOT, logLevel: 'error', appType: 'custom',
    server: { middlewareMode: true, hmr: false, watch: null, ws: false }, optimizeDeps: { noDiscovery: true, include: [] }, esbuild: { jsx: 'automatic' },
    define: { 'import.meta.env': JSON.stringify({ MODE: 'production', DEV: false, PROD: true, SSR: true, BASE_URL: '/' }) },
  });
  try { return await job((await server.ssrLoadModule('/src/components/new/publicProseCompose.js')).composePublicProse); } finally { await server.close(); }
}

async function main() {
  const check = process.argv.includes('--check');
  const { engineVersion } = JSON.parse(readFileSync(join(ROOT, 'supabase', 'functions', '_shared', 'engineBundle.meta.json'), 'utf8'));
  let wrong = 0;
  await withComposer(async (compose) => {
    for (const sample of EVERY_SAMPLE) {
      const name = `${slugOf(sample)}.record.json`;
      const fresh = recordOf(await forgedAsTheSiteDoes(sample), compose, engineVersion);
      const moved = partsThatDiffer(readRecord(sample), fresh);
      if (check && moved.length) { console.error(`${name}: not what today's forge gives (${moved.join(', ')}); run this script`); wrong += 1; } else if (!check && moved.length) writeFileSync(recordFileOf(sample), asFile(fresh));
      console.log(`${name}: ${fresh.name}, ${fresh.tier} of ${fresh.population}${moved.length ? (check ? '' : ', written') : ', as it stands'}`);
    }
  });
  process.exit(wrong ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
