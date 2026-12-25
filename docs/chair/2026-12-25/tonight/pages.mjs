/**
 * TONIGHT, the print: the chapter as a PDF file, one a settlement. Run from the root of the checkout:
 *   node docs/chair/2026-12-25/tonight/pages.mjs OUTDIR a:town b:village:famine c:city:famine,under_siege   (writes OUTDIR/a.pdf and says how many pages)
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const ROOT = process.cwd();
const { createServer } = await import(createRequire(`${ROOT}/package.json`).resolve('vite').replace(/index\.cjs$/, 'dist/node/index.js'));
const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error', appType: 'custom', optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, ws: false, watch: null }, oxc: { jsx: 'automatic' }, esbuild: { jsx: 'automatic' },
  define: { 'import.meta.env': JSON.stringify({ MODE: 'production', DEV: false, PROD: true, SSR: true, BASE_URL: '/' }) },
  resolve: { alias: [{ find: /^(.*)\/store\/index\.js$/, replacement: `${ROOT}/scripts/review/readerStoreStub.mjs` }] },
});
const L = (p) => server.ssrLoadModule(`/${p}`);
const [{ generateSettlementPipeline }, { foldSeat }, { DEFAULT_CONFIG }, { printRecordOf }, T, { STRESS_TYPE_MAP }, { rulingChainOf }, Overview, { safetyShownOf }, { statusCase }] = await Promise.all([
  'src/generators/generateSettlementPipeline.js', 'src/domain/openSettlement.js', 'src/store/configSlice.js', 'src/domain/display/printRecord.js',
  'src/domain/summary/tonightSheet.js', 'src/data/stressTypes.js', 'src/domain/dossier/powerStrata.js', 'src/components/new/tabs/OverviewTab.jsx',
  'src/domain/display/safetyShown.js', 'src/domain/display/labelCase.js'].map(L));
(await L('scripts/review/readerStoreStub.mjs')).setReaderStoreState({});
const { default: React } = await import('react');
const { renderToStaticMarkup } = await import('react-dom/server');

// a settlement is born as the Forge button makes it: the laws' payloads once, and the birth's laws round the form's own config
const { birthConfig, loadGenerationLawPayloads } = await L('src/domain/density/densityCreateBoundary.js');
await loadGenerationLawPayloads();
const birth = (seed, settType, st = []) => printRecordOf(foldSeat(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType, ...(st.length ? { selectedStresses: st, selectedStressesRandom: false } : {}) }), null, { seed, customContent: {} })), { audience: 'owner' });
const governmentName = (s) => [s.powerStructure?.governmentType, s.powerStructure?.government, s.powerStructure?.governingName].flat().map((x) => (typeof x === 'string' ? x : JSON.stringify(x ?? ''))).join(' | ');
const plain = (t) => String(t ?? '').replace(/\u2019/g, "'").replace(/\s+/g, ' ');
const htmlText = (h) => plain(h.replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'));


const PDF = await import('@react-pdf/renderer');
const { TonightAtTheTable } = await L('src/pdf/sections/TonightAtTheTable.jsx');
const { buildViewModel } = await L('src/pdf/lib/viewModel.js');
// the page's fonts are addressed as the site serves them; here they are read from public/
const { Font } = PDF;
for (const family of ['Lora', 'Nunito']) delete Font.getRegisteredFonts()[family];
const F = (n) => `${ROOT}/public/fonts/${n}.ttf`;
Font.register({ family: 'Lora', fonts: [{ src: F('Lora-Regular'), fontWeight: 400 }, { src: F('Lora-Bold'), fontWeight: 700 }, { src: F('Lora-Italic'), fontWeight: 400, fontStyle: 'italic' }, { src: F('Lora-BoldItalic'), fontWeight: 700, fontStyle: 'italic' }] });
Font.register({ family: 'Nunito', fonts: [{ src: F('Nunito-Regular'), fontWeight: 400 }, { src: F('Nunito-Bold'), fontWeight: 700 }, { src: F('Nunito-ExtraBold'), fontWeight: 800 }, { src: F('Nunito-Italic'), fontWeight: 400, fontStyle: 'italic' }] });
Font.registerHyphenationCallback((w) => [w]);
const [, , dir, ...rows] = process.argv;
mkdirSync(dir, { recursive: true });
for (const x of rows) {
  const [seed, tier, st] = x.split(':');
  const s = birth(seed, tier, st?.split(','));
  const el = React.createElement;
  const doc = el(PDF.Document, null, el(TonightAtTheTable, { settlement: s, chapter: 2, narrativeMode: false, vm: buildViewModel({ settlement: s }), audience: 'owner' }));
  const buf = await PDF.renderToBuffer(doc);
  writeFileSync(`${dir}/${seed}.pdf`, buf);
  console.log(`${x}: ${(buf.toString('latin1').match(/\/Type \/Page\b/g) || []).length} pages`);
}
await server.close();
process.exit(0);
