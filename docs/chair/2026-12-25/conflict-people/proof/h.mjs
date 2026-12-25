// CONFLICT PEOPLE, the proof's harness: births as the Forge button makes them, read through the checkout's own modules.
// Run every script of this folder from the root of the checkout.
import { createRequire } from 'node:module';
export const ROOT = process.cwd();
const { createServer } = await import(createRequire(`${ROOT}/package.json`).resolve('vite').replace(/index\.cjs$/, 'dist/node/index.js'));
export const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error', appType: 'custom', optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, ws: false, watch: null }, oxc: { jsx: 'automatic' }, esbuild: { jsx: 'automatic' },
  define: { 'import.meta.env': JSON.stringify({ MODE: 'production', DEV: false, PROD: true, SSR: true, BASE_URL: '/' }) },
  resolve: { alias: [{ find: /^(.*)\/store\/index\.js$/, replacement: `${ROOT}/scripts/review/readerStoreStub.mjs` }] },
});
export const L = (p) => server.ssrLoadModule(`/${p}`);
const [{ generateSettlementPipeline }, { birthConfig, loadGenerationLawPayloads }] = await Promise.all([
  'src/generators/generateSettlementPipeline.js', 'src/domain/density/densityCreateBoundary.js'].map(L));
(await L('scripts/review/readerStoreStub.mjs')).setReaderStoreState({});
await loadGenerationLawPayloads();
export const birth = (seed, settType, crises = []) => JSON.parse(JSON.stringify(generateSettlementPipeline({ ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: crises }), _seatLawVersion: 3 }, null, { seed, customContent: {} })));
export const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
export { generateSettlementPipeline, birthConfig };
