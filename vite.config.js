import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Optional bundle visualizer — opt in with `ANALYZE=1 npm run build`
// (writes dist/stats.html). Off by default so the normal build stays fast.
const analyze = process.env.ANALYZE === '1';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = resolve(ROOT, 'src');

// ── THE PROTECTION STEP (docs/DESIGN_ENGINE_SERVICE.md "The client switch" (5)) ──
// A build made with VITE_ENGINE_REMOTE='true' (closed unless exactly 'true', the
// `engineRemote.js :: engineRemoteOpen` rule) generates through the engine service, so
// it must not CARRY the generator. The local engine's one seam, src/lib/localEngine.js,
// and the pipeline entry (the backstop for the three importers that reach it without
// the seam) resolve to src/lib/localEngine.absent.js, which imports nothing: the
// generator, its step registry, the generation core and the generation worker (whose
// only `new Worker(new URL(...))` lives in the seam) then have no path into `dist/`.
// The world pulse (src/domain/worldPulse/) is untouched: it stays in the browser for
// this program (the chair's ruling, 2026-11-04). Flag off, the plugin resolves nothing
// and the build is the build it was.
// @guarded-by tests/build/engineAbsentWhenRemote.test.js
const LOCAL_ENGINE_ABSENT = resolve(SRC, 'lib/localEngine.absent.js');
const LOCAL_ENGINE_IDS = new Set([
  resolve(SRC, 'lib/localEngine.js'),
  resolve(SRC, 'lib/localPipeline.js'),
  resolve(SRC, 'generators/generateSettlementPipeline.js'),
]);

/**
 * The build's VITE_ENGINE_REMOTE, read the way the client reads it (.env files of the
 * mode, then the process environment, which wins — Vercel's project variables arrive
 * there). Exported for the build test.
 * @param {string} [mode]
 * @returns {boolean}
 */
export function engineRemoteBuild(mode = 'production') {
  return loadEnv(mode, ROOT, 'VITE_ENGINE_REMOTE').VITE_ENGINE_REMOTE === 'true';
}

/** `vite build --mode <m>` names the mode; a plain `vite build` is 'production'. */
function cliMode() {
  const at = process.argv.indexOf('--mode');
  if (at !== -1 && process.argv[at + 1]) return process.argv[at + 1];
  const eq = process.argv.find((arg) => arg.startsWith('--mode='));
  if (eq) return eq.slice('--mode='.length);
  return process.argv.includes('build') ? 'production' : 'development';
}
const ENGINE_REMOTE_BUILD = engineRemoteBuild(cliMode());

/**
 * The version a build carries, for the usage events (VITE_APP_VERSION) and the crash
 * reports (VITE_RELEASE): the first ten letters of the commit Vercel builds, else
 * 'dev'. A value set by hand wins. Exported for its test.
 * @param {string} [mode]
 * @returns {Record<string, string>} the `define` entries
 */
export function versionStamp(mode = 'production') {
  const commit = (process.env.VERCEL_GIT_COMMIT_SHA || '').trim().slice(0, 10) || 'dev';
  const byHand = loadEnv(mode, ROOT, ['VITE_APP_VERSION', 'VITE_RELEASE']);
  return {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(byHand.VITE_APP_VERSION || commit),
    'import.meta.env.VITE_RELEASE': JSON.stringify(byHand.VITE_RELEASE || commit),
  };
}

/**
 * public/unsubscribe.js stands outside the app bundle, so the build writes the server's address into its copy
 * (the page its mails link to: public/unsubscribe.html); the dev server answers with the same text.
 * @param {string} [mode]
 * @returns {import('vite').Plugin}
 */
export function unsubscribePageAddress(mode = 'production') {
  const NAME = 'unsubscribe.js';
  let outDir = resolve(ROOT, 'dist');
  const written = (/** @type {string} */ file) => readFileSync(file, 'utf8')
    .replace('%VITE_SUPABASE_URL%', () => loadEnv(mode, ROOT, 'VITE_SUPABASE_URL').VITE_SUPABASE_URL || '');
  return {
    name: 'unsubscribe-page-address',
    configResolved(config) { outDir = resolve(config.root, config.build.outDir); },
    configureServer(server) {
      server.middlewares.use(`/${NAME}`, (_req, res) => {
        res.setHeader('Content-Type', 'text/javascript');
        res.end(written(resolve(ROOT, 'public', NAME)));
      });
    },
    writeBundle() {
      const copy = join(outDir, NAME);
      if (existsSync(copy)) writeFileSync(copy, written(copy));
    },
  };
}

/**
 * @param {boolean} on
 * @returns {import('vite').Plugin}
 */
export function engineAbsentWhenRemote(on) {
  return {
    name: 'engine-absent-when-remote',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      if (!on || !/(?:^|\/)(?:localEngine|localPipeline|generateSettlementPipeline)(?:\.js)?$/.test(source)) return null;
      const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });
      return resolved && LOCAL_ENGINE_IDS.has(resolved.id.split('?')[0]) ? LOCAL_ENGINE_ABSENT : null;
    },
  };
}

// ── Engine-shared domain vocabulary (for the engine-core chunk) ──────────────
// generators and domain are mutually-dependent PEER engine layers: the
// generators import a slice of domain (trace, magicFilter, goodsCatalog,
// customContentSchema, the settlement schema/migrations, deterministicSort,
// clock, corruption, faction* …). Left unassigned, Rollup can co-locate that
// shared vocabulary into the big lazy `engine` chunk, making any focused lazy
// consumer fetch the whole generator.
//
// Route the shared slice into an independently cacheable `engine-core`
// chunk instead. This set is DERIVED from the import graph — the transitive
// closure, within src/domain, of every domain module any src/generators module
// imports — not hand-curated. Small authorities with distinct load boundaries
// are explicitly excised and pinned by semantic responsibility below; growth
// in the remaining eager overlap is caught by the byte ratchet.
// @enforced-by tests/build/contentIdentityLazy.test.js +
//              tests/build/vendorPdfLazy.test.js.
function computeEngineSharedDomain() {
  const walk = (d, out = []) => {
    for (const e of readdirSync(d)) {
      const p = join(d, e);
      if (statSync(p).isDirectory()) walk(p, out);
      else if (/\.jsx?$/.test(e)) out.push(p);
    }
    return out;
  };
  const resolveRel = (from, spec) => {
    if (!spec.startsWith('.')) return null;
    const base = resolve(dirname(from), spec);
    for (const c of [base, `${base}.js`, `${base}.jsx`, join(base, 'index.js'), join(base, 'index.jsx')])
      if (existsSync(c) && statSync(c).isFile()) return c;
    return null;
  };
  const importsOf = (file) => {
    const code = readFileSync(file, 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '');
    const specs = [];
    for (const m of code.matchAll(/(?:^|[^.\w])import\s+(?:[^'"]*?\sfrom\s+)?['"]([^'"]+)['"]/g)) specs.push(m[1]);
    for (const m of code.matchAll(/(?:^|[^.\w])export\s+[^'"]*?\sfrom\s+['"]([^'"]+)['"]/g)) specs.push(m[1]);
    return specs.map((s) => resolveRel(file, s)).filter(Boolean);
  };
  const DOMAIN = `${join(SRC, 'domain')}/`;
  const seed = new Set();
  for (const g of walk(join(SRC, 'generators')))
    for (const dep of importsOf(g)) if (dep.startsWith(DOMAIN)) seed.add(dep);
  const seen = new Set(seed);
  const queue = [...seed];
  while (queue.length) {
    const f = queue.shift();
    for (const dep of importsOf(f)) if (dep.startsWith(DOMAIN) && !seen.has(dep)) { seen.add(dep); queue.push(dep); }
  }
  // Store as project-relative "/src/domain/…" fragments so the manualChunks id
  // check matches the same way the rest of this file does (id.includes).
  return new Set([...seen].map((p) => p.slice(ROOT.length)));
}
const ENGINE_SHARED_DOMAIN = computeEngineSharedDomain();
// OVER-INCLUSION TRIM (FP-G7, 2026-07-15): the derived closure above routes into
// engine-core every domain module ANY generator imports — conservatively, even
// modules NO first-paint code reaches. These leaves are generator-only /
// lazy-only consumers (verified: no eager entry-closure edge reads them), so
// they can ride the lazy `engine` chunk with the generators instead of sitting
// eager in engine-core. Excised here so BOTH the chunk routing and the
// eager-graph classifier (line ~143) agree.
// FP-G11 (2026-07-17): formatNumber.js — the FP-G7 note DEFERRED this one ("kept
// until measured worth it") over a shared-chunk-churn worry. MEASURED at this fold:
// NO first-paint module reaches it (every one of its ~19 importers is generator-/
// worldPulse-/display-lazy — verified: zero store/eager-domain importer), so it
// rode eager engine-core for nothing. Excising it moves its single main-graph copy
// to the lazy `engine` chunk (where its worldPulse consumers already live): closure
// 1,035,024 -> 1,034,683 (-341 B; engine-core 80,961 -> 80,617). The churn worry does
// NOT materialize — the only OTHER chunks carrying it are the two web-worker bundles
// (advanceInterval.worker, pdfRender.worker), independent entry bundles that always
// carried their own copy and are untouched here. Pure deterministic formatter ⇒
// chunk placement is behaviorally invisible (goldens byte-identical).
// @guarded-by tests/build/vendorPdfLazy.test.js: engine-absent-from-closure +
// the first-paint byte budget (re-entry of any of these reds one or the other).
// FP-G8 (2026-07-16): settlement.schema.js — a pure schema/constant LEAF (zero
// static imports) reached at runtime ONLY by normalizeSettlement.js +
// settlementMigrations.js, BOTH of which are pinned to the LAZY
// `settlement-normalize` chunk (manualChunks below). NO first-paint module
// statically imports it — every other mention across src is a JSDoc
// `@param {import('./settlement.schema.js').T}` type-only annotation (stripped
// by the eager-graph parser) or the `settlement.schemaVersion` property access.
// ESD force-routed its ~68 kB into eager engine-core for zero benefit (the FP-1
// normalize-pin note below even documented it "stays in engine-core"). Excised
// here AND pinned to settlement-normalize below, so it rides the lazy chunk with
// its two importers and both the routing and the eager-graph classifier agree.
// DE-EAGER LANE (2026-07-19): customContentSchema.js — the custom-content
// validation/taxonomy module. ESD derived it into eager engine-core because the
// generator tier-gate steps import passesTierGate — but its EAGER consumers
// (customContentSlice's validateDeity/validateTradition chokepoint,
// settlementSlice's eligibleCustomContent in the async generate action) now
// reach it ONLY by dynamic import, and every static importer is lazy
// (generators/engine, compendium UI, contentPacks, gallery TIER_ORDER,
// contentVocabulary). Excised here AND pinned to the lazy 'custom-schema'
// chunk below so routing and the eager-graph classifier agree (the FP-G7/FP-G8
// excision convention). Its TRADITION_*_KEYS mirror of the corpus stays
// deliberately duplicated — now to keep the corpus tables out of the small
// validation chunk — with the customContentTraditions drift guard unchanged.
// FP-G13 (2026-07-25): userContentTunables.js lost its final true eager edge
// when config/persistence moved field intent into a tiny zero-import leaf and
// strict environment admission moved to the compact admission authority.
// contentFingerprint remains legitimately eager for strict synchronous
// campaign admission, but is the only engine-shared identity module first
// paint needs; pinning it to content-identity below keeps strict persistence
// admission independent of the broader engine-core grouping. Every full
// tunable consumer remains generator- or custom-content-lazy.
// FP-G14 (2026-07-25): four more derived members have no static path from
// main.jsx: content provenance, priority presentation, 2D glyph assignment,
// and custom 3D building presentation. They are shared by multiple lazy
// surfaces, so pin them together below instead of allowing the conservative
// generator-domain derivation to co-locate them with genuinely eager
// simulation vocabulary. This is placement-only: their source graph was
// already lazy, and their outward edges point to eager or lazy-safe leaves.
// FP-G15 (2026-07-26): reviewed-chain activation and exact trade-endpoint
// projection are also generator-only. Both legitimately import the lazy custom
// schema, so leaving them in conservative engine-core created an
// engine-core -> custom-schema edge and returned all custom tunables to first
// paint. Their only runtime callers are the lazy generation economy; pin them
// with the other lazy shared engine leaves below.
// FP-G16 (2026-08-01, the wave-D/F/G/J1/H1 reclaim): cultureProfiles.js — the
// 466-byte DOMAIN BOUNDARY that re-exports the 33 kB governed culture corpus from
// src/data. ESD derived it because three generators import it
// (institutionProbability / assembleSettlement / resolveConfig), and because the
// boundary sat in EAGER engine-core the derived EAGER_DATA classifier then routed
// data/cultureProfiles.js into the EAGER 'data' chunk with it — ~21 kB of profile
// tables riding first paint for nothing. MEASURED at this trim: NO module in the
// true first-paint graph (main.jsx / kernel / lookups) reaches either file; every
// importer is the lazy engine (3 generators + narrativeGenerator, which reads the
// data table direct) or a lazy surface (ConfigurationPanel, new/dailyLifeLogic).
// Excised here AND pinned to engine-core-lazy below — the FP-G14 convention, and
// NOT left unpinned: an orphaned boundary co-locates into the big `engine` chunk
// (the FP-G11 formatNumber incident), which would make the two lazy UI surfaces
// fetch the whole generation engine to read a culture paragraph.
// @guarded-by tests/build/vendorPdfLazy.test.js (the first-paint byte budget).
// FP-G17 (2026-08-05, THE ORPHAN REVERSAL): resolveTerrain.js LEAVES this list.
// Every excision on it rests on ONE premise — "no first-paint module reaches
// this file" — and the war lane falsified that premise for resolveTerrain.js
// without touching a line of it. WR-7b (e51ec17e, 2026-08-03) added the single
// static edge worldPulse/envoyErrand.js -> worldPulse/negotiationPictures.js;
// envoyErrand was already eager (campaignSlice -> worldState -> envoyErrand),
// so that one edge pulled the whole peace/war family into the entry's static
// graph — the eager worldPulse count went 25 -> 99 at that commit and 140 at
// HEAD — and with it BOTH terrain readers: warReasons.js ->
// demographicsRates.js -> resolveTerrain.js, and pressureModel.js ->
// seasons.js -> resolveTerrain.js. Excised-but-UNPINNED, resolveTerrain was an
// ORPHAN, so Rollup co-located it into the big lazy `engine` chunk (exactly the
// FP-G11 formatNumber incident the note above warns about) — and an EAGER
// importer of a module living in the lazy engine chunk re-parents that whole
// chunk into first paint. MEASURED at HEAD before this line moved: the entry
// closure carried engine (677,266 B) and, hoisted behind it, custom-registry,
// custom-schema, engine-core-lazy and data-lazy (493,264 B, the culture corpus)
// — 2,921,541 B against a 1,040,000 B budget. resolveTerrain.js is a 63-line
// ZERO-IMPORT pure leaf that three generators already import, so the derived
// ESD membership it is being given back is the correct home: it rides eager
// engine-core (~1.5 kB) and drags nothing with it.
// @guarded-by tests/build/engineChunkLazy.test.js — "no first-paint-reachable
//   excision is left unpinned", the executed guard for this whole class.
export const ENGINE_SHARED_DOMAIN_EXCISIONS = [
  '/src/domain/cultureProfiles.js',
  '/src/domain/customCategories.js',
  '/src/domain/magicFilter.js', '/src/domain/display/magicProvisionShown.js', '/src/domain/facts/magicSource.js', '/src/domain/facts/ironAtHand.js', // BAR2-LABELS-4 (2026-11-15): LB1's defenseDisplay.js import (safetyProfile -> defenseDisplay -> them) put both in EAGER engine-core, an engine-core -> coherence-lazy edge (engineCoreLazyEdge); excised, they route as at dcb069bff (unpinned). BAR2-CLOSE-SWEEP-A (2026-11-15): facts/ironAtHand.js (BAR2-PLACES VW2, new; its one importer facts/factsOf.js is generator-reached, so the derivation walked through it) rode EAGER engine-core, and its import of facts/crisisKind.js (crisisOf, the one siege reading; no eager reader of it exists) was an engine-core -> coherence-lazy edge (engineCoreLazyEdge, plain and flagged); excised, unpinned, as those two (routes measured: only this module moves, engine-core -> unpinned)
  // region/foldTradeCategories.js RETIRED 2026-09-20 (FIX-D9, ODQ §934.47 addendum 98) — its row here deleted nothing; docs/DEAD_CODE_DISPOSITION.md, Round-3. ⛔ ONE line replacing one, so no address below this point moves.
  '/src/domain/settlement.schema.js',
  '/src/domain/formatNumber.js',
  '/src/domain/deterministicSort.js',
  '/src/domain/customContentSchema.js',
  '/src/domain/content/contentFingerprint.js',
  '/src/domain/content/userContentTunables.js',
  '/src/domain/content/settlementContentProvenance.js',
  '/src/domain/content/customSupplyChainActivation.js',
  '/src/domain/content/customTradeEndpointProjection.js',
  // MAT-SEAM (2026-09-01): livingContentSeam.js is the ONLY living-content
  // module the pipeline statically imports, and its sole importer is that
  // pipeline — no first-paint module reaches it, so ESD would route it eager for
  // nothing. Excised and deliberately UNPINNED (the FP-G11 behaviour): an
  // unpinned excision co-locates into the lazy `engine` chunk, which is exactly
  // where its one importer already lives. Its payload —
  // livingContentLaw/livingContentRoster and the whole content-manifest closure
  // behind them — never enters ESD at all, because the seam reaches it through a
  // dynamic import() that neither vite derivation follows.
  // ⚠ AMENDED (SEAMCYCLE, 2026-09-01): the seam is NO LONGER a zero-import leaf,
  // and the row below it is why. Breaking the F29 seam/roster/law import cycle
  // moved the seam's version vocabulary into livingContentLawVersion.js, so the
  // seam now carries exactly one static edge — to that leaf.
  // ⛔ AMENDED AGAIN (FIX-B2, 2026-09-20): "deliberately UNPINNED" above is NO
  // LONGER TRUE OF EITHER ROW. Both are now PINNED to the small lazy
  // `living-content-seam` chunk (manualChunks below) — see the measurement on
  // the livingContentLawVersion row. The excision itself is unchanged and still
  // correct: nothing eager reaches either file, so neither belongs in eager
  // engine-core. What changed is that the UNPINNED half of the ruling rested on
  // a claim about the emitted graph that the emitted graph refutes.
  '/src/domain/content/livingContentSeam.js',
  // livingContentLawVersion.js — THE SAME PREMISE, ONE HOP ON, AND IT IS EXCISED
  // FOR THE SAME REASON RATHER THAN BY ANALOGY. The excisions above are applied
  // by .delete() AFTER the closure is derived, so without this row the leaf would
  // stay in ESD on the seam's account and ride EAGER engine-core — and no
  // first-paint module reaches it either, so that would be first-paint bytes paid
  // for nothing, which is the exact sentence the seam's own row is written on.
  // MEASURED both ways at the cure (SEAMCYCLE, dock builds): without this row,
  // engine-core +214 B and the first-paint closure 1,046,564 -> 1,046,778, taking
  // the closure margin from 436 B to 222 B and re-hashing 112 chunks (the
  // engine-core hash cascades into every chunk that imports it, cache-busting
  // them for returning users); WITH this row, all 483 chunks are byte- AND
  // content-hash-IDENTICAL to the pre-cure build. The cycle cure is therefore
  // free, which is the only shape worth shipping against a three-figure margin.
  // ⛔ THE "ONE EMITTED IMPORTER" CLAIM WAS FALSE, AND IT COST 677,935 B FIVE TIMES OVER
  // (FIX-B2, 2026-09-20; TOOL-12 §3a, ODQ §934.47 addenda 82-83). This row used to read
  // "Excised and deliberately UNPINNED, like the seam: nothing eager reaches it, so Rollup
  // co-locates it into the lazy `engine` chunk where its ONE EMITTED IMPORTER already
  // lives". The first half is true and unchanged. The second half was never measured, and
  // it is wrong: livingContentLawVersion.js has SIX static importers, and only ONE of them
  // (livingContentSeam.js) is itself in the engine chunk. The other FIVE live outside it,
  // in five separate emitted chunks — so each of those five was forced to statically import
  // 677,935 B of generators to read a version constant:
  //     livingContentLaw.js               -> livingContentLaw-*.js                 173 B
  //     livingContentRoster.js            -> livingContentRoster-*.js            1,788 B
  //     density/densityCreateBoundary.js  -> densityCreateBoundary-*.js            686 B
  //     lib/importScrub.js                -> importScrub-*.js                      846 B
  //     lib/importReconciliationAdmission -> StructuredCampaignReconciliation-*  47,291 B
  // A 173-byte chunk dragging 677,935 B is a 3,918x ratio. This is precisely the FP-G11
  // formatNumber incident the note two rows up warns about, in the same file, committed by
  // the same reasoning: "an unpinned excision co-locates where its importer already lives"
  // is only safe when the importer is SINGULAR and IN the chunk — and nobody counted.
  // THE CURE IS THE PLACEMENT: both rows are pinned to `living-content-seam` below, and all
  // five chunks stop importing the engine. Sizes measured from the emitted dist; the count
  // is the source graph's, read with this file's own static-edge spelling.
  // ⚠ THE EXCISIONS THEMSELVES STAND. Nothing eager reaches either file, so eager
  // engine-core is still the wrong home; the pin is what the excision always owed.
  // @guarded-by tests/build/engineChunkLazy.test.js's orphan-excision guard (which reds if
  //   either file becomes eager-reachable) — and now, by EXECUTING manualChunks, that guard
  //   also sees the pin.
  '/src/domain/content/livingContentLawVersion.js',
  '/src/domain/priorityBands.js',
  '/src/domain/townMap/glyphAssign.js',
  '/src/domain/townScene/customBuildingPresentation.js',
  // TAIL-TIES-8 (the chair's ruling T26: the first paint's SAFE TRIM, prepared, not landed; the owner's answer decides).
  // The 16 riders NEW since the first-paint budget's record point 7dc7757f (docs/chair/2026-11-15/close/SIZE-BUDGETS-MEASURE.md
  // §1, Trial 1): each sits in eager engine-core only because a generator imports it (the ESD derivation above); none is
  // reached by a static import path from the entry chunk's own modules. Excised so they ride the lazy chunks with their
  // readers, and four data tables leave first paint with them (faceHonorifics, stressPowerFaces, institutionLadders,
  // holderTitleForms). The budget numbers are NOT touched (tests/build/vendorPdfLazy.test.js stays red by the remainder).
  '/src/domain/display/labelBands.js',
  '/src/domain/institutions/houseScale.js',
  '/src/domain/facts/keep.js',
  '/src/domain/people/seatKeeper.js',
  '/src/domain/people/stressPowerFaces.js',
  '/src/domain/summary/storesSpanWords.js',
  '/src/domain/facts/founder.js',
  '/src/domain/chainYield.js',
  // BAR3-CLOSE-SWEEP-A (g), 2026-11-16: facts/sharedPower.js (a zero-import leaf) is NO LONGER EXCISED: it STAYS in
  // engine-core on purpose, like facts/textOf.js (the FIRSTPAINT-2 note below). BAR3-PEOPLE batch 1 (aef83b4b5) made
  // data/npcData.js (data-lazy) import it; excised, it rode coherence-lazy with factsOf.js, and coherence-lazy already
  // imports data-lazy: the data-lazy <-> coherence-lazy chunk cycle boot-smoke's stage 1 refuses. In engine-core it is a
  // sink (it imports nothing), so its three importers (people/ties.js, data/npcData.js, facts/factsOf.js) reach it
  // with no edge back.
  '/src/domain/facts/rivalPower.js',
  '/src/domain/facts/rulingBody.js',
  '/src/domain/facts/rulerKindLabel.js',
  '/src/domain/facts/liveInstitutionNames.js',
  '/src/domain/display/clergyHouse.js',
  '/src/domain/display/pluralPowerName.js',
  '/src/domain/display/powerSentenceName.js',
  // FORTUNE U6 (2026-11-20, the chair's ruling of 19:44 UTC: probe C exactly): the fortune law leaves EAGER engine-core.
  // NO first-paint module reaches src/domain/fortune/fortuneLaw.js (its seven importers, prosperity, factionDynamics,
  // rulingStructure, densityCreateBoundary, economyStateProse, governanceAccount and fortuneMerits, all sit in lazy chunks); it rode engine-core only
  // because ESD seeds every domain module a generator imports. A source cut changes nothing; this row does. Excised AND
  // PINNED to its own `fortune-law` chunk (manualChunks below), the FP-G14 convention. ⛔ NEVER EXCISED WITHOUT THE PIN
  // (probe B, measured): the orphan co-locates into the big lazy `engine` chunk and the densityCreateBoundary chunk gains
  // a static edge to it, so the create/rederive boundary fetches the whole generator (the FP-G11 incident). ⛔ Nor pinned
  // into a shared lazy list (coherence-lazy, engine-core-lazy; read, not probed): its lazy consumers outside coherence-lazy import neither
  // today. ⚠ THIS LIST, not FIRSTPAINT2_LAZY_DOMAIN below (that one routes coherence-lazy). MEASURED (npm run build, the
  // vendorPdfLazy closure walk): first paint raw 1,179,219 -> 1,177,726, gzip 375,228 -> 374,696, Brotli 314,955 ->
  // 314,727; the generation worker unchanged (2,590,351).
  // The measure: docs/chair/2026-11-20/content/fortune/measures/firstpaint/FIRSTPAINT-CHAIN.md.
  // @guarded-by tests/build/engineChunkLazy.test.js (FORTUNE U6: the excision's row, the pinned chunk, no
  //   densityCreateBoundary -> engine edge).
  '/src/domain/fortune/fortuneLaw.js',
  // FORTUNE U5c (2026-11-22, the chair's rulings of 03:50 and 04:51 UTC: U6's form, their own chunk): the merits leave EAGER
  // engine-core. NO first-paint module reaches src/domain/fortune/fortuneMerits.js (U5a; its two importers,
  // steps/assembleSettlement and display/governanceAccount, sit in the lazy `engine` and coherence-lazy chunks); it rode
  // engine-core only because ESD seeds every domain module a generator imports, and its three static imports (the law,
  // data/bandLadders.js :: LEGITIMACY_CUTS, data/legacyUnresolvedWordings.js) followed it into first paint, undoing U6's
  // probe C. Excised AND PINNED to their own `fortune-merits` chunk (manualChunks below). ⛔ NEVER EXCISED WITHOUT
  // THE PIN (probe B): the orphan co-locates into the big lazy `engine` chunk. ⛔ Nor pinned into `fortune-law` (measured):
  // their data imports give that import-free chunk a data-lazy edge, and densityCreateBoundary's static closure goes
  // 701,978 -> 2,642,547 B. MEASURED (npm run build, the vendorPdfLazy closure walk): first paint raw 1,186,120 ->
  // 1,179,678, gzip 377,693 -> 375,202, Brotli 317,137 -> 315,132; the generation worker unchanged (2,676,534).
  // The measure: docs/chair/2026-11-20/content/fortune/briefs/U5c-FIRSTPAINT.md.
  // @guarded-by tests/build/engineChunkLazy.test.js (FORTUNE U5c: the excision's row, the pinned chunk, out of the
  //   eager derivation, the chunk outside the entry closure and unpreloaded).
  '/src/domain/fortune/fortuneMerits.js',
  // KINDS-1 K1 (2026-11-20; the fortune lane's U6 exactly): the trouble law leaves EAGER engine-core. Its importers are
  // historyGenerator (lazy engine) and densityCreateBoundary (lazy); it would ride engine-core only because ESD seeds
  // every domain module a generator imports. Excised AND PINNED to its own `trouble-law` chunk (manualChunks below).
  // ⛔ NEVER EXCISED WITHOUT THE PIN (the fortune lane's probe B): the orphan co-locates into the big lazy `engine`
  // chunk and the densityCreateBoundary chunk gains a static edge to the whole generator.
  // @guarded-by tests/build/engineChunkLazy.test.js (KINDS-1 K1: the excision's row, the pinned chunk, no
  //   densityCreateBoundary -> engine edge).
  '/src/domain/trouble/troubleLaw.js',
  // JOIN CURES 1 unit 1 (2026-12-13; the nineteenth chair's N-66 point 3: A FIRST PAGE THAT READS NO SUPPLY TABLE LOADS
  // NONE). The four readers of the supply tables leave EAGER engine-core. NO first-paint module reaches any of them: their
  // importers outside src/domain/supply/ are the generators assembleInstitutions, cascadeGenerator, factionCorrelation
  // and economy/supplyAtSeam (lazy `engine`) and display/tradeListDisplay.js (lazy). They rode engine-core only because
  // ESD seeds every domain module a generator imports, and the derived EAGER_DATA rule then filed data/supplyGoods.js and
  // data/supplyRecipes.js into the eager `data` chunk (first paint +206,587 B raw at the fifth join). Excised, the
  // tables return to `data-lazy` by that rule. Placement only: births byte-equal.
  // @guarded-by tests/build/supplyTablesLazy.test.js.
  '/src/domain/supply/depositWithholding.js',
  '/src/domain/supply/supplyTownInputs.js',
  '/src/domain/supply/supplyLaws.js',
  '/src/domain/supply/supplyAccount.js',
  // THE ACCOUNT OF GOODS AND SERVICES (2026-12-24): only the forge works it, at the end of `generateNarratives`, and a page reads the
  // steps it stored (display/priceWords.js). Seeded by the derivation, it would bring its tables to the first page.
  // @guarded-by tests/build/supplyTablesLazy.test.js.
  '/src/domain/supply/settlePrices.js',
  '/src/domain/supply/settleTradeLists.js',
  '/src/domain/facts/chainWorking.js', // the trade lists ask it whether a ground is worked; no module of the first page does
  '/src/domain/supply/servicePrices.js',
  '/src/domain/supply/waresSold.js', // the wares of an entry that is a good, moved out of servicePrices.js (the slips list, second round)
  '/src/domain/supply/supplyMarks.js',
  '/src/domain/supply/priceReasons.js',
  '/src/domain/supply/goodsAccount.js',
  '/src/domain/supply/goodsTownInputs.js',
  '/src/domain/supply/resourceState.js',
  '/src/domain/townEdit/townWeight.js', // TOWN WEIGHT 2 (the chair's word of 12:59 UTC on 2026-12-19): the rule of weight, read by the simulator's final pass
  '/src/domain/townEdit/weightIncomeLines.js', // only, rode EAGER engine-core by the derivation and made the whole engine eager (first paint 1,325,518 -> 4,887,850 B raw);
  '/src/domain/townEdit/weightSizes.js', // excised AND PINNED to its own `town-weight` chunk below.
  '/src/domain/townEdit/weightWorking.js',
  // BOOT 1 (e2, 2026-12-21): the state leaf of POWER LAW 1 reads the rule of weight; a generator imports it, so the
  // derivation seeded it EAGER and walked through it into weightWorking.js and data/economicData.js (filed eager `data`).
  // No first-paint module reaches it. Excised AND PINNED to `town-weight` (manualChunks below), with the rule it reads.
  '/src/domain/institutions/houseState.js',
];
// FIRSTPAINT-2 (LANDING-6, 2026-11-05; the chair's ruling on vendorPdfLazy x4, "a cure, not a rise"). The rung-1
// window's lanes (CRISIS, the coherence findings of TRUTH / SELF-VOUCH / F1 / F3 / F9 / F10, PLACE-NOT-TIER's sea
// lanes, the faction role catalogue and the market fact LANDING-2 moved domain-ward, record 28's viability summary)
// gave generators 33 new domain imports, so the derived ESD above routed 33 more modules into EAGER engine-core:
// engine-core 137,124 -> 237,720 B and the first-paint closure 1,037,485 -> 1,121,693 B (the budget is the window
// base's own measured figure, reproduced exactly at 1264a8152^). MEASURED, the same premise every excision here
// rests on: 27 of the 33 are reached by NO module of the true first-paint source graph (main.jsx, lookups.js,
// kernel/**), and no module that stays in engine-core statically imports any of them (the closed set, computed
// over the ESD's own import walk). Their consumers are the lazy engine and lazy tabs (Crisis, Power, the
// dossier's plot hooks, Session, the faith panel). Excised here AND pinned below — the
// FP-G14 / FP-G16 convention of pinning, into their own `coherence-lazy` chunk below, never left unpinned (the FP-G11
// incident: an orphan co-locates into the big lazy `engine` chunk and every lazy tab that reads it fetches the generator). The six other new members
// (foodLedger, rulingPower, stressorPicker and three worldPulse stressor leaves) ARE eager-reached and stay.
// @guarded-by tests/build/vendorPdfLazy.test.js (the first-paint byte budget) and
//   tests/build/engineChunkLazy.test.js (no first-paint-reachable excision is left unpinned).
export const FIRSTPAINT2_LAZY_DOMAIN = [
  '/src/domain/coherence/defenseWordsFindings.js',
  '/src/domain/coherence/faithDenialFindings.js',
  '/src/domain/coherence/foodWordsFindings.js',
  '/src/domain/coherence/hookTruth.js',
  '/src/domain/coherence/hookTruthRecord.js',
  '/src/domain/coherence/magicWordsFindings.js',
  '/src/domain/coherence/recordBattery.js',
  '/src/domain/coherence/seatHolderFindings.js',
  '/src/domain/coherence/tierNounFindings.js',
  '/src/domain/crimeSignal.js',
  // 6k (LL-SIZE-1 as amended, 2026-11-30): 6d's criminal income leaf; its importers (a generator, the veil, the economy prose) are all lazy.
  '/src/domain/criminalIncome.js',
  '/src/domain/crisis/crisisCast.js',
  // R1 CRISIS (2026-12-25): six small readings beside it. The generators reach them, no first-page module does, and each one kept here would bring the
  // modules it reads (crisisCast.js, factsOf.js) to the first page with it.
  '/src/domain/crisis/castHash.js', '/src/domain/crisis/powerOfReason.js', '/src/domain/crisis/crisisStory.js', '/src/domain/display/crisisLinesHere.js', '/src/domain/display/hiredAtWork.js', '/src/domain/seat/crisisCurb.js',
  '/src/domain/crisis/crisisHooks.js',
  '/src/domain/defense/defenseFacts.js',
  '/src/domain/dossier/faithReading.js',
  // PEOPLE-LAND (2026-11-07): lane 1's castPowers.js reads houseBacksOf here, which made this display-side
  // reader engine-shared and so a first-paint seed; its userEditLines import (pinned to this chunk) then made
  // coherence-lazy, and data-lazy behind it, static first-paint chunks (+1.24 MB). Excised and pinned like the rest.
  '/src/domain/dossier/powerSupport.js',
  // THE ONE JOIN (2026-12-23): both read powerSupport.js above and are read by lazy chunks alone. By the derivation they rode
  // `engine-shared-lazy`, which then waited for this chunk while this chunk waits for it (through data-lazy and fortune-merits too): a
  // ring of four, and the built site did not start. They ride with what they read. @guarded-by tests/build/bootSmoke.test.js (stage 1).
  '/src/domain/seat/majorPowers.js',
  '/src/domain/institutions/houseBonds.js',
  // The same ring (2026-12-25): a person's want on the prices reads the ventures and the houses' names, which ride here; a generator reads it too.
  '/src/domain/display/wantOnPrices.js', '/src/domain/seat/ownLineHolds.js', // the second: a power's own line, weighed by the facts that ride here, for powerStrata.js and for the generators
  '/src/domain/display/institutionSentenceNoun.js',
  // The answers of the houses are read by the engine alone, and read the law of fortune: by the derivation they stood for a first-load file and
  // drew fortuneLaw.js into the first-paint closure (tests/build/engineChunkLazy.test.js, FORTUNE U6).
  '/src/domain/institutions/crisisAnswers.js',
  // THE LINES OF THE PEOPLE (2026-12-25): a birth ends with it and the lazy pages and the print read it; it reads defenseFacts.js above. By the
  // derivation it rode `engine-shared-lazy`, which then waited for this chunk while this chunk waits for it, and the built site did not start.
  // @guarded-by tests/build/bootSmoke.test.js (stage 1).
  '/src/domain/people/linesThatFit.js',
  // WHO TAKES A TOLL (round 2 of 2026-12-25): asked by the forge, by the chains and by the lazy pages; it reads defenseFacts.js above, so by the derivation
  // it closed the same ring. @guarded-by tests/build/bootSmoke.test.js (stage 1).
  '/src/domain/facts/tollTaken.js',
  // ROUND 2 of 2026-12-25, persons: the same ring by one more leaf that the forge and the lazy pages read: it reads data/npcData.js, which by the derivation
  // rode `data-shared-lazy` and waited for `engine-shared-lazy`, which waits for it. @guarded-by tests/build/bootSmoke.test.js (stage 1).
  '/src/domain/people/tieToldAlone.js',
  '/src/domain/voices/roots.js', // where a person comes from and whom they are married to: read by the lines of the people, by the lazy cards and the rumours
  '/src/domain/voices/bonds.js',
  // The same ring (round 1 of 2026-12-25): the hooks of a crisis, which a generator reads, name a house and say a line of the dead by these two, and
  // both read the houses' names, which ride here. @guarded-by tests/build/bootSmoke.test.js (stage 1).
  '/src/domain/display/houseNamedPlainly.js',
  '/src/domain/display/riteOfTheDead.js',
  '/src/domain/dossier/powerStrata.js',
  '/src/domain/dossier/seatHolder.js',
  '/src/domain/entities/factionRoleCatalog.js',
  '/src/domain/foodSurplus.js',
  '/src/domain/marketInstitution.js',
  '/src/domain/rulingPowerCoup.js',
  // SEAT-1 train 1, U3 (the holder leaf, 2026-11-20; brief U3-HOLDER.md's CURE): seat/holderOfSeat.js will be reached
  // from generators (factionStanding.js, castPowers.js through coupContenders, U4), so the derivation would put it in
  // EAGER engine-core, where its static import of dossier/seatHolder.js (pinned here) would be an engine-core ->
  // coherence-lazy edge. Pinned beside rulingPowerCoup.js, seatHolder.js and powerStrata.js before any generator reaches
  // it; its other imports ride engine-core and data-lazy, which this chunk already imports. Never left unpinned (FP-G11).
  '/src/domain/seat/holderOfSeat.js',
  // SEAT-1 train 1, U4 (the contest's circumstances and its one dial, 2026-11-20; brief U4-CONTEST.md's CURE):
  // seat/seatCircumstances.js joins engine-core like holderOfSeat.js (rulingPowerCoup.js reads it, and generators reach
  // that). Pinned beside it before the derivation can place it; its imports ride engine-core. Never left unpinned (FP-G11).
  '/src/domain/seat/seatCircumstances.js',
  // 6k (LL-SIZE-1 as amended, 2026-11-30): the served-record readers, moved out of eager userEdits.js; every importer is lazy.
  '/src/domain/servedEditRecords.js',
  '/src/domain/spatial/seaLanes.js',
  '/src/domain/spatial/spatialCost.js',
  '/src/domain/spatial/waterBodies.js',
  '/src/domain/townMap/ladderRead.js',
  '/src/domain/userEditLines.js',
  '/src/domain/viabilitySummary.js',
  '/src/domain/worldPulse/npcLadderFactionMembership.js',
  // FIRSTPAINT-3 (LANDING-R2, 2026-11-07; helper seat J — verify:dist red at the rung-2 tip: bootSmoke "THE SHIPPED
  // BUNDLE DOES NOT BOOT", cultureProfilesLazy, vendorPdfLazy FIX-B2 + ARCH car 2). THE SAME PREMISE, THE SAME
  // MEASUREMENT. The pool census (CENSUS-1..5, the reader lanes, the compose) gave generators new domain imports —
  // the fact homes (src/domain/facts/*), roles/roleClass, the war/defence display readers, factionRename — so the
  // derived ESD grew 63 -> 104 members. 28 of the 41 new members are reached by NO module of the true first-paint
  // source graph (main.jsx, lookups.js, kernel/**; MEASURED on Rollup's own resolved module graph, 1bff51c6d vs
  // 8595768ac), and SEVEN of them statically import modules pinned lazy (defence.js / threatAssessment.js /
  // defenseDisplay.js -> defense/defenseFacts.js, defenseDisplay.js -> crimeSignal.js, famine.js -> foodSurplus.js,
  // factsOf.js -> dossier/faithReading.js, factionRename.js -> userEditLines.js + lib/narrativeMutations.js). Riding
  // EAGER engine-core, those edges made engine-core import coherence-lazy and narrative-mutations: coherence-lazy and
  // data-lazy (the culture corpus, the composed prose) entered first paint (closure 2,383,250 B vs the 1,042,033 B
  // budget), and engine-core -> coherence-lazy -> data-lazy -> engine-core closed a chunk CYCLE whose TDZ throw
  // stopped the shell mounting. These 27 ride coherence-lazy with the leaves they import; no module that stays in
  // engine-core imports any of them (the closed set, measured), and none imports a module of the lazy `engine`
  // chunk, so coherence-lazy gains no edge back into engine. The 28th, facts/textOf.js (a ~300 B zero-import leaf),
  // STAYS in engine-core on purpose: data/cultureProfiles.js (data-lazy) imports it, and coherence-lazy already
  // imports data-lazy, so pinning it here would mint a data-lazy <-> coherence-lazy cycle.
  '/src/domain/crisis/migrationDirection.js',
  '/src/domain/display/defenseDisplay.js',
  '/src/domain/display/defenseScoreBands.js',
  '/src/domain/display/numberWords.js',
  '/src/domain/display/threatAssessment.js',
  '/src/domain/display/warStatus.js',
  '/src/domain/factionRename.js', '/src/domain/seat/foldSeat.js', '/src/domain/openSettlement.js', '/src/domain/seat/formVerdicts.js', '/src/domain/powerNameMatch.js', '/src/domain/seat/governmentNameAside.js', '/src/domain/seat/rulerTitleShown.js', '/src/domain/seat/whyThisGovernment.js', '/src/domain/personRename.js', // 124b: formVerdicts.js rides with its one importer; 124e: powerNameMatch.js too; 124d K12-SIZE: personRename.js too (the notes at this file's foot; JOIN B, JB-1 (5): both rows on the one line)
  '/src/domain/facts/bareLine.js',
  // facts/crisisKind.js is NOT pinned here since 2026-12-22: the seat's passage (seat/changeOfRuler.js, which the store reaches through
  // rulingPower.js and crisisLifecycle.js) reads it, so the first load holds it and it rides engine-core with its readers.
  '/src/domain/facts/defence.js',
  '/src/domain/facts/factsOf.js', '/src/domain/facts/workHeldUp.js', '/src/domain/facts/theftForWant.js', // ROUND 2, wealth: two new leaves of factsOf.js, read by it and by lazy display modules alone, so they ride with it
  '/src/domain/facts/famine.js',
  '/src/domain/facts/guild.js',
  '/src/domain/facts/institutions.js',
  '/src/domain/facts/magic.js',
  '/src/domain/facts/market.js',
  '/src/domain/facts/migration.js',
  '/src/domain/facts/otherNpc.js',
  '/src/domain/facts/populationBand.js',
  '/src/domain/facts/rulerKind.js',
  '/src/domain/facts/terrain.js',
  '/src/domain/facts/warState.js',
  '/src/domain/facts/water.js',
  '/src/domain/institutions/institutionCategory.js', '/src/domain/institutions/processorMatch.js', '/src/domain/facts/passingHere.js', /* what passes through rides with the matching it reads */ // FIRST PAINT 1 (2026-12-14): processorMatch.js rides with institutionCategory.js (the note at this file's foot; both rows on the one line)
  '/src/domain/resolveCulture.js', '/src/domain/display/churchWordCultures.js', '/src/domain/display/churchLinesElsewhere.js', '/src/domain/display/moodOfPlace.js', '/src/domain/display/standsToday.js', '/src/domain/display/institutionDisplayNameShown.js', // FIRST PAINT 2 (2026-12-14): the three ride with resolveCulture.js and factsOf.js, the modules they read (the note at this file's foot; the rows on the one line)
  '/src/domain/roles/roleClass.js',
  '/src/domain/worldPulse/warFrontReads.js',
  // FIRSTPAINT-4 (BOOT-TIP, 2026-11-10; the chair's bisect: the tip BOOTS at merge point 21 e870d7ca9 and FAILS
  // from point 22 ac1442a3d, SW-6 CRISIS-SURFACES — bootSmoke "a CYCLE of 3 chunks", "Cannot access 'Jt' before
  // initialization" at coherence-lazy; first paint 2,767,345 B raw vs the 1,104,215 budget). THE SAME PREMISE, THE
  // SAME MEASUREMENT, ONE MEMBER. Point 22 gave crisis/crisisHooks.js (pinned here, but generator-reached, so the
  // derivation walks through it before the .delete()) a static import of display/governanceAccount.js
  // (pluralPowerName): the derived ESD went 86 -> 87 after excisions (raw 156 -> 157), governanceAccount.js the ONE
  // member joined, and it rode EAGER engine-core. Its long-standing import of dossier/powerStrata.js (rulingChainOf,
  // pinned here) then became THE ONLY engine-core -> coherence-lazy module edge on Rollup's resolved graph, and the
  // pre-existing coherence-lazy -> data-lazy -> engine-core edges closed the cycle. MEASURED on Rollup's own resolved
  // module graph (getModuleInfo().importedIds): NO module of the true first-paint graph (main.jsx, lookups.js,
  // kernel/**) reaches it; its six static importers are all lazy (crisisHooks [here], summary/tonightSheet,
  // dossier/hookLines, components/new/powerDeskRead, utils/generateSettlementPDF, pdf/sections/PowerStructure) and
  // NONE stays in engine-core (the closed set); its one outward edge, powerStrata.js, already rides this chunk, so
  // coherence-lazy gains no edge. Pinned here, never left unpinned (FP-G11).
  // @guarded-by tests/architecture/engineCoreLazyEdge.test.js (the source-graph walker: no engine-core module
  //   statically imports a lazily pinned one — red at ecadf531a, green at point 21) and tests/build/bootSmoke.test.js.
  '/src/domain/display/governanceAccount.js',
  // COHERENCE-UPKEEP-7 (2026-11-13; the money line's clause, "laid by before the famine"): threatAssessment.js
  // (pinned here) now reads the two-label sentence's home, so display/prosperityInCrisis.js became generator-reached
  // (safetyProfile -> defenseDisplay -> threatAssessment -> it) and the derivation put it in EAGER engine-core, where
  // its static import of facts/crisisKind.js (pinned here) was an engine-core -> coherence-lazy edge
  // (tests/architecture/engineCoreLazyEdge.test.js). Its other importers (the Overview, Economics glance, Summary,
  // table view, the PDF view model, the Foundry journal, the realm register) read it as before, and before this
  // commit it already imported crisisKind.js from their chunks; its one other import, crisis/crisisNoun.js, is a
  // zero-import leaf, pinned here beside it: crisis/crisisHooks.js (pinned here) re-exports it, so it is generator-reached
  // and, left unpinned, the derivation put it in EAGER engine-core (+130 B, measured). Pinned here, never left unpinned
  // (FP-G11).
  '/src/domain/display/prosperityInCrisis.js',
  '/src/domain/crisis/crisisNoun.js',
  // TAIL-TIES-10 (2026-11-15; the chair's ruling T29 (1), vetoable by the owner): the crime fact's leaf
  // facts/criminalStructureKey.js (the key ladder moved verbatim out of display/defenseDisplay.js by T28, so that
  // facts/factsOf.js no longer imports the display) is generator-reached (generators/safetyProfile.js ->
  // defenseDisplay.js -> it), so the derivation put it in EAGER engine-core, where its static import of crimeSignal.js
  // (pinned here) was an engine-core -> coherence-lazy edge (tests/architecture/engineCoreLazyEdge.test.js, plain and
  // flagged). Its two importers, factsOf.js and defenseDisplay.js, are both pinned here; its other import, corruption.js
  // (rivalRingsOf), rides engine-core, which defenseDisplay.js already imported it from, so coherence-lazy gains no edge.
  // Before the cut its code rode this chunk inside defenseDisplay.js. MEASURED (npm run build, VERIFY_DIST=1
  // vendorPdfLazy, the merge point b805b1de before, this pin after): first paint 1,164,962 -> 1,164,956 B raw, gzip
  // 371,025 -> 371,019; Brotli 310,890 -> 311,052 is the minifier's renaming, not code (the entry chunk's raw bytes are
  // identical, one mangled import name apart; engine-core 277,921 -> 277,915 B keeps its 425 exports and none of the
  // key's strings); the engine chunk 860,445 -> 860,445 B. Pinned here, never left unpinned (FP-G11).
  '/src/domain/facts/criminalStructureKey.js',
  // BAR4-FIRSTPAINT (2026-11-16; the round's first-paint regression, BAR4-SCENES-2's hand-back item 1). THE SAME
  // PREMISE, THE SAME MEASUREMENT. facts/houseInputAtHand.js (BAR4-RECORD's one reading of "an input is at hand") is
  // generator-reached (resourceGenerator.js, computeActiveChains.js), so the derivation put it in EAGER engine-core; the
  // chair's HW1 gave it a static import of data/crisisDependence.js (four small tables of the spent-ground reading), and
  // that table imports data/institutionServices.js: both left data-lazy for the eager `data` chunk (+143,714 B), and the
  // derivation walked through facts/factsOf.js (pinned here) into its new homes facts/timberAtHand.js,
  // facts/tradeAtWork.js and facts/sceneSupply.js (engine-core +4,855 B). First paint 1,143,114 B raw at f19c3b28b,
  // 1,291,683 at 7738e71be. NO module of the true first-paint graph reaches any of the four (measured on this file's own
  // EAGER_FIRST_PAINT_MODULES: their only eager importers were each other, as derived-set seeds); their importers are
  // facts/factsOf.js (pinned here), the lazy display leaves display/validationOnPage.js and display/crisisStoppedRow.js
  // (which already import crisisKind.js and factsOf.js from this chunk) and the engine chunk's generators (which already
  // import this chunk); their own imports ride engine-core and `data`, or data-lazy (crisisDependence.js), which this
  // chunk already imports. So they ride coherence-lazy beside factsOf.js, the one door every reading of their atoms
  // passes: a getter of factsOf.js runs only once this chunk has evaluated, and the four with it. No source line moves.
  // MEASURED (npm run build, VERIFY_DIST=1 vendorPdfLazy): first paint 1,291,683 -> 1,138,376 B raw (gzip 409,511 ->
  // 362,463; Brotli 340,927 -> 304,277), 4,738 under f19c3b28b's (houseInputAtHand.js's and timberAtHand.js's own code
  // left with them); `data` 296,244 -> 152,530 (f19c3b28b's, to the byte); engine-core 282,468 -> 272,875;
  // coherence-lazy 182,232 -> 191,805; the engine chunk 882,000 -> 881,999; the generation worker unchanged (2,355,901).
  // @guarded-by tests/architecture/factHomesLazy.test.js (the eager graph holds none of the four, nor the two tables).
  '/src/domain/facts/houseInputAtHand.js',
  '/src/domain/facts/timberAtHand.js',
  '/src/domain/facts/tradeAtWork.js',
  '/src/domain/facts/sceneSupply.js',
  // FIRSTPAINT-PIN (PAGE-7, 2026-11-20; the chair's ruling of 19:59, a rise is cured on the lane). THE SAME PREMISE,
  // THE SAME MEASUREMENT, the BAR4-FIRSTPAINT block above line for line. The causes (CAUSES-DATA addenda 3 and 4,
  // merged at 01c2bbb99) gave facts/factsOf.js (pinned here) two new leaves, facts/causeHouses.js (the group table and
  // causeHouseStands) and facts/entrepot.js (isEntrepot, a zero-import leaf). factsOf.js is generator-reached, so the
  // derivation walked through it before the .delete() and put both in EAGER engine-core, where causeHouseStands's call
  // to liveInstitutionNames (excised above, it rides this chunk) was an engine-core -> coherence-lazy edge in dist/
  // (`import{l as Ma}from"./coherence-lazy-…js"`): coherence-lazy, data-lazy and the FIX-B2 chunk narrative-mutations
  // entered first paint. Their importers: facts/factsOf.js (pinned here) and display/tensionCauseHolds.js (imported by
  // nothing yet); NO module of the true first-paint graph reaches either. Their imports: causeHouses.js reads
  // facts/liveInstitutionNames.js, which already rides this chunk; entrepot.js imports nothing. So coherence-lazy gains
  // no edge. No source line moves.
  // MEASURED (npm run build, VERIFY_DIST=1 vendorPdfLazy + generationWorkerLazy; the lane tip 634bb257b before, this pin
  // after): first paint 3,282,737 -> 1,177,993 B raw (gzip 941,766 -> 374,744; Brotli 768,543 -> 314,659), 325 B
  // over PAGE-7's base f7f5986b5 (1,177,668);
  // engine-core 309,740 -> 308,455; coherence-lazy 279,371 -> 280,570; the engine chunk 913,179 -> 913,178; the
  // generation worker unchanged (2,589,546).
  // @guarded-by tests/architecture/factHomesLazy.test.js (the eager graph holds neither) and
  //   tests/build/vendorPdfLazy.test.js (the first-paint byte budget). Pinned here, never left unpinned (FP-G11).
  '/src/domain/facts/causeHouses.js',
  '/src/domain/facts/entrepot.js',
  // DAILY-3 B3 L8 (the chair's E82 of 2026-11-22, item 1: "a NEW LAZY LEAF ... pinned lazy where the lazy pins are kept").
  // THE SAME PREMISE as the FIRSTPAINT-PIN block above: facts/officeForms.js (the five `office:` atoms' map and reader) is a
  // new leaf of facts/factsOf.js (pinned here), which is generator-reached, so the derivation would walk it into EAGER
  // engine-core. Its importers: facts/factsOf.js alone. Its imports: rulingPower.js and seat/seatTable.js, both already in
  // the eager graph, so coherence-lazy gains no edge back. Not measured by a build in this unit (the chair's at the close).
  // @guarded-by tests/domain/dailyLifeOffice.test.js (e) (the eager graph does not hold it; it routes to coherence-lazy).
  '/src/domain/facts/officeForms.js',
  // R24-A1 (CLOSE-7, 2026-11-24; the chair's RULING-R24 and R24a). THE SAME PREMISE as the two blocks above: facts/sickCare.js
  // (the one reading of `sick care`) is a new leaf of facts/factsOf.js (pinned here), which is generator-reached, so the
  // derivation walked it into EAGER first paint, and with it data/institutionServices.js (the flagged rows' names), a table
  // the BAR4-FIRSTPAINT block keeps out of first paint (tests/architecture/factHomesLazy.test.js (a) reddened on it).
  // Its importers: facts/factsOf.js and coherence/pageCensusFindings.js, neither in the eager graph. Its imports:
  // facts/defence.js and institutions/institutionRoster.js (eager), facts/liveInstitutionNames.js (this chunk) and
  // data/institutionServices.js (data-lazy, which this chunk already reaches through facts/tradeAtWork.js). Not measured by
  // a build in this unit (the chair's at the close).
  // @guarded-by tests/architecture/factHomesLazy.test.js (a) and tests/domain/close7SickCare.test.js (e).
  '/src/domain/facts/sickCare.js',
  // SIZE-BACK (CLOSE-7, 2026-11-25; the chair's YES to LANDING-117 (5a)). THE SAME PREMISE as sickCare.js above, measured by
  // two builds (point 116 ddca5c789 against 97c6bfc7a: first paint +11,165 raw, close-7/reports/TYPES.md):
  //   - domain/landWithholding.js (B1(i)) is generator-reached (steps/assembleInstitutions.js, cascadeGenerator.js,
  //     factionCorrelation.js, none in the eager graph), so the derivation made it an ESD seed, EAGER, and it carried the whole
  //     of data/geographyData.js (TERRAIN_DATA, LAND_GIVERS; data-lazy until then: it was geographyData's ONLY eager importer)
  //     into the eager `data` chunk (+10,146 raw). Its other importer, coherence/pageCensusFindings.js, ships in no chunk.
  //     Its imports: data/geographyData.js (back to data-lazy, which this chunk already imports) and
  //     data/institutionalCatalog.js (eager `data`).
  //   - domain/facts/foodProduction.js (THE MIRROR, R24d) is a new zero-import leaf of facts/factsOf.js (pinned here): the
  //     derivation walked it into EAGER engine-core. Its one importer is factsOf.js; its one reader, the vocabulary's
  //     `food production` atom, reaches it only through the factsOf object (`f.foodProduction`), so it rides with factsOf.
  // No eager module imports either file. @guarded-by tests/build/vendorPdfLazy.test.js (the first-paint byte budget) and
  //   tests/build/engineChunkLazy.test.js (no first-paint-reachable excision is left unpinned).
  '/src/domain/landWithholding.js',
  '/src/domain/facts/foodProduction.js',
  // D7-BYTES (CLOSE-8 cure 3c, 2026-11-25; the tenth chair's G24: SIZE-BACK's method). THE SAME PREMISE as foodProduction.js
  // above: facts/crisisBody.js (BIRTH-1 D7, the one reader of `crisis body: <kind>`) is a new leaf of facts/factsOf.js (pinned
  // here), which is generator-reached, so the derivation walked it into EAGER engine-core, and through its one import,
  // people/stressPowerFaces.js (excised above, TAIL-TIES-8), the face table data/stressPowerFaces.js into the eager `data`
  // chunk. Its one importer is factsOf.js; its one call site is factsOf's `crisisBody` getter, so it rides with factsOf.
  // people/stressPowerFaces.js (the face table's one reader) is pinned beside it, never left an orphan (FP-G11): with only
  // crisisBody.js pinned, Rollup already placed it here (measured), and the pin makes that placement the rule's, not a
  // tie-break between its manual-chunk importers. Its importers: crisisBody.js (here), generators/people/castPowers.js and
  // density/applyDensityLaw.js (`engine`, which imports this chunk) and components/new/tabs/power/PowerStrata.jsx (whose
  // chunk imports this chunk). Its imports: rulingPower.js and people/membership.js (engine-core), data/stressPowerFaces.js
  // (data-lazy, which this chunk imports). So no chunk gains an edge.
  // MEASURED (npm run build, the vendorPdfLazy closure method; the join 0ef4d2a11 before, this after): first paint
  // 1,195,718 -> 1,190,128 B raw (gzip 381,485 -> 379,761; Brotli 320,038 -> 318,957); `data` 168,098 -> 164,145;
  // engine-core 318,322 -> 316,686; the generation worker unchanged (2,737,079, same hash); no chunk gains or loses an edge.
  // No eager module imports either. @guarded-by tests/build/vendorPdfLazy.test.js (the first-paint byte budget) and
  //   tests/build/engineChunkLazy.test.js (no first-paint-reachable excision is left unpinned).
  '/src/domain/facts/crisisBody.js',
  '/src/domain/people/stressPowerFaces.js',
  // SURVEY S-B (2026-11-28; the eleventh chair's RULING S-B-1). THE SAME PREMISE as sickCare.js above: facts/nothingLaidBy.js (the
  // one reading of `nothing laid by`) is a new leaf of facts/factsOf.js (pinned here), so the derivation walked it into EAGER
  // engine-core, and it statically imports display/defenseScoreBands.js, which rides coherence-lazy
  // (tests/architecture/engineCoreLazyEdge.test.js reddened on the edge). Its importers: facts/factsOf.js and display/solvencyShown.js
  // (a re-export), neither eager. @guarded-by tests/architecture/engineCoreLazyEdge.test.js.
  '/src/domain/facts/nothingLaidBy.js',
  // MAGIC TOLD ONE WAY (2026-12-25). THE SAME PREMISE: the one reader of the magic at hand and the crimes said by it are leaves of
  // facts/factsOf.js and of the forge's safety lines, and both read facts/magic.js (pinned here). By the derivation they rode
  // `engine-shared-lazy`, which then waited for this chunk while this chunk waits for it, and the built site did not start.
  // @guarded-by tests/build/bootSmoke.test.js (stage 1).
  '/src/domain/magicAtHand.js',
  '/src/domain/crimeOfMagic.js',
  // THE CAST AND THE QUARRELS (2026-12-24). THE SAME PREMISE: a generator imports each of these three, so the derivation seeded them, and
  // walked from them through facts/factsOf.js and display/governanceAccount.js (pinned here) into the first page's own list: the fortune
  // law, its merits and data/crisisServices.js with them. Left to `engine-shared-lazy` they made that chunk wait for this one, which waits
  // for it (and through data-lazy and fortune-merits too). Their readers are the generators and pages that load late; no module of
  // `engine-shared-lazy` imports them. @guarded-by tests/build/bootSmoke.test.js (stage 1), tests/build/supplyTablesLazy.test.js and
  //   tests/build/engineChunkLazy.test.js.
  '/src/domain/crisis/castAtFinalShares.js',
  '/src/domain/crisis/castWants.js',
  '/src/domain/display/tensionCauseHolds.js',
];
/**
 * A STEP OF THE FORGE THAT LIVES IN THE DOMAIN (2026-12-24). It asks a generator which people of its culture a settlement is, and resolveCulture.js
 * (pinned above) for the culture: by the derivation it rode `engine-shared-lazy`, which then waited for `engine` and for coherence-lazy while both
 * wait for it, and the built site did not start. Its readers are the forge and the change pages, which load the forge's pieces anyway, so it rides
 * with the generators (the rule for /src/generators/ below). @guarded-by tests/build/bootSmoke.test.js (stage 1).
 */
const RIDES_WITH_THE_GENERATORS = '/src/domain/seat/titleAsHeld.js';
ENGINE_SHARED_DOMAIN.delete(RIDES_WITH_THE_GENERATORS);
for (const frag of ENGINE_SHARED_DOMAIN_EXCISIONS) ENGINE_SHARED_DOMAIN.delete(frag);
for (const frag of FIRSTPAINT2_LAZY_DOMAIN) ENGINE_SHARED_DOMAIN.delete(frag);
const isEngineSharedDomain = (id) => {
  for (const frag of ENGINE_SHARED_DOMAIN) if (id.includes(frag)) return true;
  return false;
};

// ── The eager (first-paint) module graph ─────────────────────────────────────
// The set of source modules that land in an EAGER chunk — i.e. a chunk inside
// the entry's transitive static closure. This is the single derivation the
// first-paint splits below (lazy-only lucide icons, lazy-only data tables)
// classify against: a module/icon/table is "eager" iff something in THIS set
// statically reaches it. CHUNK-level, not entry-module-level: the seeds are
// every module the manualChunks rules route into an eager chunk —
//   • the src/main.jsx static graph            (the entry chunk itself),
//   • src/kernel/**                            (kernel),
//   • lookups.js                               (routed to 'data') —
//     (customRegistry + dependencyEngine were seeds until the de-eager lane,
//      2026-07-19 — they now ride the lazy 'custom-registry' chunk) —
// because a static edge from ANY of those chunks into a "lazy" chunk would
// drag that chunk straight back into the first-paint closure (the W4h lesson:
// follow the chunk graph, not intuition). Dynamic import() is a lazy boundary
// and is deliberately NOT followed. Misclassifying a module as eager is
// harmless (its bytes just stay in first paint); a missed eager edge re-enters
// the closure and fails the first-paint byte budget loudly.
// @enforced-by tests/build/vendorPdfLazy.test.js (first-paint byte budget).
function computeEagerModuleGraph(withEngineShared = true) {
  const walk = (d, out = []) => {
    if (!existsSync(d)) return out;
    for (const e of readdirSync(d)) {
      const p = join(d, e);
      if (statSync(p).isDirectory()) walk(p, out);
      else if (/\.jsx?$/.test(e)) out.push(p);
    }
    return out;
  };
  const resolveRel = (from, spec) => {
    if (!spec.startsWith('.')) return null;
    const base = resolve(dirname(from), spec);
    for (const c of [base, `${base}.js`, `${base}.jsx`, join(base, 'index.js'), join(base, 'index.jsx')])
      if (existsSync(c) && statSync(c).isFile()) return c;
    return null;
  };
  // Static edges only — `[^'"()]` keeps dynamic `import(...)` out of the
  // `from`-clause match, so a dynamic import stays a lazy boundary.
  const importsOf = (file) => {
    const code = readFileSync(file, 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '');
    const specs = [];
    for (const m of code.matchAll(/(?:^|[^.\w])import\s+(?:[^'"()]*?\sfrom\s+)?['"]([^'"]+)['"]/g)) specs.push(m[1]);
    for (const m of code.matchAll(/(?:^|[^.\w])export\s+[^'"]*?\sfrom\s+['"]([^'"]+)['"]/g)) specs.push(m[1]);
    return specs.map((s) => resolveRel(file, s)).filter(Boolean);
  };
  const seeds = [
    join(SRC, 'main.jsx'),
    // libs routed into the eager 'data' chunk below
    // DE-EAGER LANE (2026-07-19): customRegistry.js + dependencyEngine.js are
    // NO LONGER seeded here — the store now reaches them only through the
    // lib/customContentSource.js seam + dynamic imports, so they ride the lazy
    // 'custom-registry' chunk (pinned below). Re-seeding either would silently
    // re-drag ~41 KB (registry code + stressTypesMeta) into first paint; the
    // customRegistryLazy build test + the byte budget both fail loudly if an
    // eager static edge into them ever returns.
    join(SRC, 'generators/lookups.js'),
    // kernel chunk
    ...walk(join(SRC, 'kernel')),
    // engine-core is still reached by true eager simulation consumers.
    ...(withEngineShared ? [...ENGINE_SHARED_DOMAIN] : []).map((frag) => join(ROOT, frag.slice(1))),
  ].filter((p) => existsSync(p));
  const seen = new Set(seeds);
  const queue = [...seeds];
  while (queue.length) {
    const f = queue.shift();
    for (const dep of importsOf(f)) if (!seen.has(dep)) { seen.add(dep); queue.push(dep); }
  }
  return seen;
}
const EAGER_MODULES = computeEagerModuleGraph();
// BOOT 1 (e3, 2026-12-21): the TRUE first-paint source graph (main.jsx, lookups.js, kernel/**), without the derived
// engine-shared seeds. A derived engine-shared module that this graph does not reach rides `engine-shared-lazy`
// (manualChunks below) instead of EAGER engine-core: no first-paint module imports it, so no eager chunk gains an edge
// to that chunk, and engine-core never imports it (a module engine-core holds is in this graph, and so is all it
// imports). EAGER_MODULES (with the seeds) is unchanged, so the eager data split and every reader of it stay as they were.
// @guarded-by tests/build/bootSmoke.test.js (no chunk cycle) and tests/build/vendorPdfLazy.test.js (the budgets).
const SOURCE_EAGER_MODULES = computeEagerModuleGraph(false);
// Exported for tests so a first-paint contract can be asserted against THIS
// derivation rather than a replica of it (the ENGINE_SHARED_DOMAIN_EXCISIONS
// precedent above). A replica drifts silently the first time this function
// changes, and a first-paint guard that measures a stale graph is the vacuous
// green the whole tests/build/ family exists to prevent. Absolute paths, since
// that is what the walk produces. Vite ignores extra named exports on a config
// module, so this costs the build nothing.
// @consumed-by tests/build/vendorPdfLazy.test.js (the goods surface-law arms), tests/build/generationWorkerLazy.test.js, tests/build/engineChunkLazy.test.js, tests/build/customContentCharsetLazy.test.js, tests/build/livingContentSeamLazy.test.js — FIVE importers, re-counted 2026-09-20 (FIX-C2b); the annotation had named only the first, and an @consumed-by that under-counts invites a "only one test reads this" deletion.
export const EAGER_FIRST_PAINT_MODULES = EAGER_MODULES;

// ── Map-only lucide icons (split them out of the first-paint vendor-icons) ────
// lucide-react ships one module per icon (dist/esm/icons/<kebab>.js), but a
// single `vendor-icons` chunk collects EVERY icon the app uses anywhere. Because
// first-paint UI imports SOME icons, that whole chunk lands in the first-paint
// static closure — so every icon only the (lazy) World Map surfaces use was
// still paying first-paint bytes, coupling the byte budget to map work that has
// nothing to do with first paint.
//
// This DERIVES, from the source graph, the set of icons imported ONLY by
// src/components/map/** and nowhere else, and routes just those into a separate
// 'vendor-icons-map' chunk that loads with the map. An icon shared with any
// non-map surface stays in vendor-icons (first paint), so nothing a first-paint
// view needs can be moved out — the split is provably safe and can only shrink
// first paint. Not hand-curated (mirrors the ENGINE_SHARED_DOMAIN derivation),
// so a new map-only icon auto-moves and a newly-shared one auto-returns.
// @enforced-by tests/build/vendorPdfLazy.test.js (first-paint byte budget) +
//              tests/build/iconChunkSplit.test.js (the split's shape).
// An icon is EAGER iff a module in the eager first-paint graph
// (EAGER_MODULES above) imports it — those stay in vendor-icons. Everything
// else is lazy-only: map-exclusive icons keep their own `vendor-icons-map`
// chunk (the existing pin); the rest share `vendor-icons-lazy`. This replaced
// the old hand-listed LAZY_ICON_DIRS (FP-1): the dir list only ever covered
// five surfaces, so every icon used by an unlisted lazy surface (settlement
// detail, dossier tabs, wizard, auth, …) still paid first-paint bytes. The
// graph derivation is exact and self-maintaining: an icon a new eager module
// imports auto-returns to vendor-icons; one that loses its last eager
// importer auto-moves out. A missed eager edge is caught loudly — the eager
// chunk would statically pull vendor-icons-lazy back into the closure and the
// first-paint byte budget fails.
const MAP_DIR = join(SRC, 'components', 'map');
function computeLucideIconSplit() {
  const walk = (d, out = []) => {
    if (!existsSync(d)) return out;
    for (const e of readdirSync(d)) {
      const p = join(d, e);
      if (statSync(p).isDirectory()) walk(p, out);
      else if (/\.(jsx?|tsx?)$/.test(e)) out.push(p);
    }
    return out;
  };
  const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([a-z])([0-9])/g, '$1-$2').toLowerCase();
  const iconsOf = (file) => {
    const code = readFileSync(file, 'utf8');
    const set = new Set();
    for (const m of code.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]lucide-react['"]/g)) {
      for (let part of m[1].split(',')) {
        const name = part.trim().split(/\s+as\s+/)[0].trim(); // `X as Y` → X
        if (/^[A-Z][A-Za-z0-9]*$/.test(name)) set.add(name);
      }
    }
    return set;
  };
  const inMap = (f) => f.startsWith(MAP_DIR);
  const mapIcons = new Set();
  const nonMapIcons = new Set();
  const eagerIcons = new Set(); // imported by a module in the eager first-paint graph
  for (const f of walk(SRC)) {
    const icons = iconsOf(f);
    const map = inMap(f);
    for (const i of icons) {
      (map ? mapIcons : nonMapIcons).add(i);
      if (EAGER_MODULES.has(f)) eagerIcons.add(i);
    }
  }
  const mapOnly = new Set();  // map-exclusive → vendor-icons-map (existing pin)
  const lazyOnly = new Set(); // other lazy-only (incl. map+other-lazy) → vendor-icons-lazy
  for (const i of new Set([...mapIcons, ...nonMapIcons])) {
    if (eagerIcons.has(i)) continue;                 // a first-paint file needs it → stays
    if (mapIcons.has(i) && !nonMapIcons.has(i)) mapOnly.add(kebab(i));
    else if (mapIcons.has(i) || nonMapIcons.has(i)) lazyOnly.add(kebab(i));
  }
  return { mapOnly, lazyOnly };
}
const { mapOnly: MAP_ONLY_ICONS, lazyOnly: LAZY_ONLY_ICONS } = computeLucideIconSplit();
// Match `/lucide-react/dist/esm/icons/<kebab>.js` (never the barrel) → its chunk.
const lucideIconChunk = (id) => {
  const m = id.match(/lucide-react\/dist\/esm\/icons\/([a-z0-9-]+)\.[cm]?js/);
  if (!m) return 'vendor-icons';
  if (MAP_ONLY_ICONS.has(m[1])) return 'vendor-icons-map';
  if (LAZY_ONLY_ICONS.has(m[1])) return 'vendor-icons-lazy';
  return 'vendor-icons';
};

// ── Eager data tables (split the lazy-only tables out of first paint) ─────────
// A single `data` chunk used to collect EVERY src/data table. Because first-
// paint code (store/domain/lookups) statically reaches SOME of them, that whole
// chunk rode the first-paint static closure — so every generator-only table
// (namingData, historyData, …, ~140 kB source) paid first-paint bytes for
// generation work that is fetched lazily anyway.
//
// A table is EAGER iff a module in the eager first-paint graph (EAGER_MODULES
// above — chunk-level, so engine-core / kernel / data-routed members count as
// eager importers too) statically reaches it; only those ride the first-paint
// 'data' chunk. Every other table rides 'data-lazy' (fetched with whichever
// lazy chunk first imports it). Not hand-curated (same derivation family as
// ENGINE_SHARED_DOMAIN / the icon split): a table a new eager module imports
// auto-returns to 'data'; one that loses its last eager importer auto-moves
// out. Misclassifying eager is harmless (stays in 'data'); a missed eager
// edge only re-enters the closure, which the first-paint byte budget fails
// loudly. @enforced-by tests/build/vendorPdfLazy.test.js.
// Since 2026-12-22 the TRUE first-paint graph decides (SOURCE_EAGER_MODULES). A table that only a derived engine-shared module
// reaches rides `data-shared-lazy`: that module itself rides `engine-shared-lazy` since BOOT 1, which `data-lazy` imports, so
// filed in `data-lazy` the table would make the two wait for each other (the built site did not start).
const tablesIn = (/** @type {Iterable<string>} */ graph) => new Set(
  [...graph]
    .filter((p) => p.startsWith(`${join(SRC, 'data')}/`))
    .map((p) => p.slice(ROOT.length)),
);
const EAGER_DATA = tablesIn(SOURCE_EAGER_MODULES);
const SHARED_DATA = tablesIn(EAGER_MODULES);
const holds = (/** @type {Set<string>} */ tables, /** @type {string} */ id) => {
  for (const frag of tables) if (id.includes(frag)) return true;
  return false;
};
const dataChunkOf = (/** @type {string} */ id) => (holds(EAGER_DATA, id) ? 'data' : holds(SHARED_DATA, id) ? 'data-shared-lazy' : 'data-lazy');

export default defineConfig({
  // The browser tests' forge calls go to the real function's code (e2e/support/engineServer.mjs); no build reads this.
  ...(process.env.E2E_ENGINE_SERVER ? { server: { proxy: { '/functions/v1/engine-generate': process.env.E2E_ENGINE_SERVER } } } : {}),
  define: versionStamp(cliMode()),
  // Vite/Vitest's Rolldown parser still needs an explicit JSX transform
  // path for .jsx test files. Without this, component tests that contain
  // inline JSX fail before the React plugin can transform them.
  oxc: {
    jsx: 'automatic',
  },
  plugins: [
    // Explicit include — keeps the babel transform applied to .jsx/.tsx
    // for HMR + fast refresh; oxc handles the JSX-to-JS lowering for
    // any caller (notably vitest test files that import .jsx components).
    // The PDF worker's module graph (src/utils/pdfRender.worker.js -> src/pdf/**) is EXCLUDED from
    // the React plugin's Fast Refresh transform: in DEV the plugin wraps every .jsx module with the
    // refresh preamble ($RefreshReg$ / $RefreshSig$), which exists on the window but not in a Worker
    // scope, so the worker threw `ReferenceError: $RefreshReg$ is not defined`, fell back to the main
    // thread, and e2e/flow-f-single-dossier.spec.js saw 'Preparing PDF' where 'Download PDF' was
    // due (found at the 2026-09-16 CI run on a5876c0ea; production builds carry no refresh code, so
    // this is a dev-server/e2e defect only). JSX in the excluded files still compiles through
    // esbuild's automatic runtime; they only lose HMR, which a worker never had.
    react({ include: /\.(mjs|jsx|tsx)$/, exclude: [/\/src\/pdf\//, /\/src\/utils\/pdfRender\.worker\.js$/, /\/src\/utils\/pdfWorkerShim\.js$/] }),
    analyze && visualizer({
      filename: 'dist/stats.html',
      template: 'treemap',
      gzipSize: true,
      brotliSize: true,
      open: false,
    }),
    engineAbsentWhenRemote(ENGINE_REMOTE_BUILD),
    unsubscribePageAddress(cliMode()),
  ].filter(Boolean),
  // Every production worker is constructed with `{ type: 'module' }`. ES
  // output lets the TownScene worker code-split its canonical-map vocabulary
  // instead of parsing that graph before the first compile request.
  worker: {
    format: 'es',
    // A worker bundle is built with ITS OWN plugin list, so the protection step is
    // repeated here: the custom-content preview worker imports the pipeline entry.
    plugins: () => [engineAbsentWhenRemote(ENGINE_REMOTE_BUILD)],
  },
  build: {
    outDir: 'dist',
    // The only chunks above Vite's default 500 kB warning line are deliberate
    // lazy/manual chunks (engine and vendor-pdf). Keep the warning meaningful
    // for true runaway bundles without failing every healthy production build.
    chunkSizeWarningLimit: 2000,
    // modulePreload policy — strips the <link rel="modulepreload"> HINT
    // for vendor-pdf. IMPORTANT: this filter only removes a preload hint;
    // it does NOT remove a static import edge. It is therefore only
    // effective for a chunk that is NOT already in the entry's static
    // import closure — for a chunk the entry statically imports, the
    // browser fetches it regardless of any preload hint. The thing that
    // actually keeps vendor-pdf out of the first-paint static graph is the
    // helper pin in manualChunks (see the "Vite runtime helpers" rule
    // above); this filter is the belt-and-suspenders that also suppresses
    // the redundant preload hint once the static edge is gone.
    //
    //   - vendor-pdf (~616 kB gz): only fetched when the user exports a PDF.
    //     Trade-off: first PDF export takes an extra ~50-500ms (broadband /
    //     mobile) for the network fetch; subsequent exports hit the HTTP
    //     cache.
    //
    // NOTE on engine: the big `engine` chunk (~656 kB / 214 kB gz) is ABSENT
    // from the entry's first-paint static closure. The eager store/domain
    // edges that used to reach it (neighbour backlink, coherence draft-check,
    // defense display, and the createPRNG seam) resolve to the small `kernel`
    // + `engine-core` chunks instead (see manualChunks below), so the big
    // engine chunk is genuinely lazy — fetched only when the user Generates
    // (settlementSlice's loadEngine dynamic import) or a lazy dossier tab
    // pulls it. It stays in the filter anyway: on the HTML side the strip is
    // a no-op today (no static edge to hint), and it keeps the hint off the
    // dynamic-import dep lists.
    //
    // NOTE on engine-core: it is the OPPOSITE case, and the reason the filter
    // needs a `core-` guard. engine-core IS eager (inside the first-paint
    // static closure), so stripping its hint cannot make it lazy — it only
    // serializes its ~95 kB fetch behind the entry's download and parse. An
    // unguarded `engine-` alternative matches `engine-core-<hash>` because the
    // hash character class contains `-`; the guard is what keeps the eager
    // chunk's hint. It also spares `engine-core-lazy`, which the entry never
    // statically reaches, so no HTML hint exists for it either way.
    modulePreload: {
      resolveDependencies(_filename, deps) {
        // vendor-pdf AND the lazy engine chunk (ported master fix): the heavy
        // generators should download on first GENERATE, not first paint — the
        // hint strip is graph-neutral (no closure-budget effect), it only stops
        // the browser pre-fetching the chunk alongside the entry.
        // @guarded-by tests/build/engineChunkLazy.test.js: its preload assertion
        // and ENGINE_CHUNK_RE carry the same `(?!core-)` guard for the same
        // engine / engine-core ambiguity — the two must move together.
        return deps.filter(d => !/\/(vendor-pdf-|engine-(?!core-))[A-Za-z0-9_-]+\.js$/.test(d));
      },
    },
    rollupOptions: {
      // Fail the build on missing / unresolved named imports. Rollup only
      // *warns* on `import { X } from './y'` when './y' has no export named X
      // — it then emits `undefined` for X. That ships a silent bug to prod
      // (renders undefined) AND hard-crashes the dev ESM loader, yet sails
      // through the whole gate: ESLint doesn't resolve imports, no-unused-vars
      // is only a warning, and tsconfig.json type-checks src/domain only. The
      // production build is the one place that *sees* the bad import, so make
      // it authoritative: promote those warning classes to hard errors.
      onwarn(warning, warn) {
        if (
          warning.code === 'MISSING_EXPORT' ||
          warning.code === 'UNRESOLVED_IMPORT' ||
          /is not exported by/.test(warning.message || '')
        ) {
          throw new Error(`[build] ${warning.code || 'IMPORT_ERROR'}: ${warning.message}`);
        }
        warn(warning);
      },
      output: {
        manualChunks(id) {
          // ── Vite runtime helpers (MUST be first) ──────────────────
          // Vite injects a tiny (~20-line) __vitePreload helper whenever
          // the app uses dynamic import(). Rollup is free to co-locate
          // that helper into ANY chunk it emits — and it picks the
          // vendor-pdf chunk. The entry then statically imports vendor-pdf
          // (`import{_ as D}from"./vendor-pdf-*.js"`) *just to reach the
          // 20-line helper*, dragging the whole 1.85 MB / 616 kB gz PDF
          // stack into the first-paint static graph and defeating the
          // lazy boundary entirely.
          //
          // Pin the helper into vendor-state — a tiny chunk (~16 kB) that
          // is always eager on first paint anyway (zustand/immer). Now the
          // entry's static edge for the helper points at a chunk it already
          // loads, and vendor-pdf leaves the static closure. This is the
          // fix that actually keeps vendor-pdf lazy; the modulePreload
          // filter below only strips a preload *hint*, it can't remove a
          // real static import edge.
          if (id.includes('vite/preload-helper') || id.includes('vite/dynamic-import-helper'))
            return 'vendor-state';

          // ── Vendor chunks (stable, cached across deploys) ─────────
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/'))
            return 'vendor-react';
          if (id.includes('node_modules/zustand') || id.includes('node_modules/immer'))
            return 'vendor-state';
          if (id.includes('node_modules/lucide-react'))
            // Icons used ONLY by lazy route surfaces (map → vendor-icons-map;
            // settlements/account/admin/gallery/compendium → vendor-icons-lazy)
            // stop paying first-paint bytes; everything a first-paint or shared
            // surface uses stays in vendor-icons. See computeLucideIconSplit.
            return lucideIconChunk(id);
          if (id.includes('node_modules/@supabase'))
            return 'vendor-supabase';
          if (id.includes('node_modules/html2canvas'))
            return 'vendor-html2canvas';
          // @react-pdf/renderer + jsPDF are huge and only needed when the
          // user clicks "Export PDF" — pull them out of the main bundle so
          // they download lazily on first export, not on first paint.
          if (id.includes('node_modules/@react-pdf') || id.includes('node_modules/jspdf') || id.includes('node_modules/pdfkit') || id.includes('node_modules/fontkit'))
            return 'vendor-pdf';

          // ── Kernel (shared determinism primitives) ────────────────
          // src/kernel/ holds the seeded-PRNG seam (prng.js) + its global
          // context (rngContext.js): a tiny, dependency-free layer that
          // sits BELOW both generators and domain. It is legitimately in
          // the first-paint closure (domain/events/mutate reaches createPRNG
          // eagerly), so give it its own small chunk instead of letting
          // Rollup fold it into the big lazy engine chunk. Nothing here
          // imports a generator, so this never drags the engine.
          // ── T13 TRANS: the transcendental kernel rides its OWN LAZY chunk ──
          // detMath.js is the deterministic replacement for the 22 approximated
          // Math functions across the seeded trees. It must NOT ride the eager
          // `kernel` chunk with prng/rngContext: every one of its consumers is
          // lazy generation code (the census sites all sit in src/domain, which
          // Rollup emits as per-file lazy chunks plus applyWorldPulse), and the
          // eager kernel chunk is a first-paint closure member. MEASURED at the
          // T13 build base: detMath minifies to 2,086 B against a first-paint
          // closure margin of 1,995 B (1,046,005 of 1,048,000 — the ceiling rose
          // at ledger §880.8), so routing it eager STILL reds the budget, by ~91 B,
          // and turns a code change into a ceiling-raise ask. Nor may it ride the
          // big lazy `engine` chunk: 675,339 B against a 676,000 ceiling — 661 B
          // of margin — so it would red bill row 13 instead.
          //
          // So it gets its OWN small lazy chunk, exactly the settlement-normalize /
          // custom-schema / content-identity precedent above ("pin the modules into
          // their own small lazy chunk instead"), and for the same reason: placement
          // is behaviourally invisible for a pure deterministic leaf, and the
          // alternative makes a budget the owner's problem for no product gain.
          // Its only outward edge is Math.floor and its own constants — it imports
          // NOTHING — so this chunk can never drag anything behind it.
          // @guarded-by tests/build/vendorPdfLazy.test.js: the det-math placement pin
          // (kernel-chunk absence + own-chunk presence) and the first-paint budget.
          // The LAZY half rides its own chunk NAME. Sharing a name with the core
          // would put both halves in one chunk and hand the eager first-paint closure
          // the decay wrappers it never calls — the exact defect the split cures.
          if (id.includes('/src/kernel/detMathDecay.js'))
            return 'det-math-decay';
          if (id.includes('/src/kernel/detMath.js'))
            return 'det-math';
          // ── T13 Car 4 (v): detPow JOINS THE LAZY SIDE, and this rule is MEASURED ──
          // detPow.js sat in `src/kernel/` with ZERO consumers until family (v) wired
          // its four fractional-power sites, so Rollup tree-shook it and the eager
          // `kernel` chunk never paid for it. The moment it gained consumers it was
          // RETAINED in that eager chunk: MEASURED at build #6, kernel 10,683 -> 11,427 B
          // (+744), which pushed the first-paint closure to 1,048,196 against the
          // owner-ratified 1,048,000 — 196 B OVER. tests/build/vendorPdfLazy.test.js's
          // own comment predicted the placement ("detPow.js ... legitimately rides THIS
          // chunk the moment it gains a consumer") but nobody had priced it.
          // It gets its OWN lazy chunk rather than joining `det-math`, because the
          // det-math CORE chunk is itself a first-paint closure member (the two eager
          // sites call detExp/detLog10) — folding detPow there would keep every one of
          // those bytes in first paint, which is the defect, not the cure. All four of
          // detPow's consumers are lazy domain leaves (eager-path probe: none reachable
          // from main.jsx / lookups / src/kernel seeds), so nothing eager loses a byte.
          // THE CURE IS THE PLACEMENT, NEVER THE CEILING — the ceiling was already
          // raised once at §880.8 and is not the answer to a code change's own cost.
          // SINCE THE GOVERNMENTS (2026-12-22) that probe reads otherwise: the seat's passage (seat/wayOfRuling.js), which
          // engine-core holds, draws the way of ruling with it, so a chunk of its own was fetched by the first load as an edge out
          // of engine-core into a lazy chunk. It rides `det-math`, the eager core its own arithmetic comes from: the same bytes,
          // one request fewer. @enforced-by tests/architecture/engineCoreLazyEdge.test.js
          if (id.includes('/src/kernel/detPow.js'))
            return 'det-math';

          if (id.includes('/src/kernel/'))
            return 'kernel';
          // THE PLAIN LETTERS (at the joining of the lanes, 2026-12-22): a leaf that imports nothing, read while data/people/nameParts.js
          // is being evaluated (a declared word is held marked and plain). By the shared-domain rule below it rode engine-core, which
          // itself reads `data`: the ring left it unmade when it was asked, and the built site did not start. `kernel` reads neither.
          if (id.includes('/src/domain/display/plainLetters.js'))
            return 'kernel';

          // ── Lookups (catalog/tier accessors, no generator deps) ──
          // Synchronously loaded by selectors.js + InstitutionalGrid.
          // Lives semantically with the data tables it accesses, so we
          // route it into the data chunk to keep first-paint payload
          // grouped. Must match BEFORE the /src/generators/ rule below.
          if (id.includes('/src/generators/lookups.js'))
            return 'data';

          // ── Settlement normalize/migration closure (its own LAZY chunk) ──
          // normalizeSettlement + its settlementMigrations chain (~30 kB) are the
          // canonical-shape adapter run on load / save / import and as
          // assembleSettlement's final generation step. Because a GENERATOR
          // (steps/assembleSettlement.js) statically imports normalizeSettlement,
          // computeEngineSharedDomain() auto-seeds BOTH modules into
          // ENGINE_SHARED_DOMAIN — which would route them into the EAGER
          // engine-core chunk (isEngineSharedDomain below) and drag the whole
          // migration closure into first paint, even though no anon-landing path
          // ever needs it. It also made the first-paint budget NON-DETERMINISTIC:
          // depending on Rollup's grouping the closure counted ~+200 B (stub) or
          // ~+30 kB (whole closure). Pin the two modules into their own small
          // lazy chunk instead. This is safe by construction:
          //   • The eager save module (lib/saves.js)
          //     DYNAMIC-imports normalizeSettlement (a memoized loader), so no eager
          //     chunk statically edges into this one.
          //   • assembleSettlement reaches it from the lazy `engine` chunk
          //     (engine → settlement-normalize is lazy → lazy).
          //   • Its only OUTWARD static edge is settlement.schema.js — a pure
          //     schema/constant leaf whose ONLY runtime importers are these two
          //     modules (verified FP-G8: every other mention is a JSDoc type
          //     annotation). It used to STAY in engine-core (ESD force-routed it
          //     eager for zero benefit); FP-G8 (2026-07-16) excised it from
          //     ENGINE_SHARED_DOMAIN and joins it to this pin, so the ~68 kB
          //     schema leaf rides the lazy chunk with its importers instead of
          //     paying first-paint bytes no anon-landing path ever needs.
          // Removing them from engine-core is what actually reclaims the closure
          // AND makes the measurement deterministic. Must match BEFORE the
          // isEngineSharedDomain rule below.
          // @enforced-by tests/build/vendorPdfLazy.test.js (first-paint byte
          //   budget + engine-absent-from-closure).
          if (id.includes('/src/domain/normalizeSettlement.js') ||
              id.includes('/src/domain/settlementMigrations.js') ||
              id.includes('/src/domain/settlement.schema.js'))
            return 'settlement-normalize';

          // ── Pipeline receipt presentation (LAZY) ──────────────────
          // stepMetadata has two consumers, and neither belongs to first paint:
          // settlementSlice reads it through the memoized generation loader only
          // after the user starts Generate, while PipelineRail itself is lazy UI.
          // Pinning the leaf separately avoids the blanket generators rule below
          // co-locating it with the full engine: a saved settlement can therefore
          // render its rail without fetching the generation engine. This rule must
          // stay before both engine-core and /src/generators/.
          // @enforced-by tests/build/engineChunkLazy.test.js.
          if (id.includes('/src/generators/steps/stepMetadata.js'))
            return 'pipeline-metadata';

          // ── Cross-settlement conflict projection (LAZY LEAF) ──────
          // Owner-ratified 2026-07-26. NO generator imports this module; every
          // consumer is display-side (SettlementsPanel, RelationshipsTab, and
          // domain/relationships/neighbourBackLink, which save persistence loads
          // at action time). It sat under the blanket /src/generators/ rule only
          // because it fell out of the eager seed list, so three relationship
          // surfaces had to fetch the whole generation engine to draw a conflict
          // list. Its own chunk cuts that edge. Must stay before /src/generators/.
          // @enforced-by tests/build/vendorPdfLazy.test.js (the engine size
          //   ceiling — a re-merge of this leaf shows up there first).
          if (id.includes('/src/generators/crossSettlementConflicts.js'))
            return 'cross-settlement-conflicts';

          // ── Template narrative layer (LAZY LEAF) ──────────────────
          // Owner-ratified 2026-07-26. NO generator imports aiLayer; its single
          // consumer is components/OutputContainer.jsx (runTemplateNarrative).
          // Same shape as the pin above — the blanket generators rule co-located
          // it with the engine, so the output surface paid the whole engine to
          // render template prose. Must stay before /src/generators/.
          // @enforced-by tests/build/vendorPdfLazy.test.js (the engine size
          //   ceiling — a re-merge of this leaf shows up there first).
          if (id.includes('/src/generators/aiLayer.js'))
            return 'ai-layer';

          // ══ FIX-B2 (2026-09-20) — THE ANCHORED LEAVES ════════════════════
          // One defect, four pins. TOOL-12 measured the emitted graph and found
          // 38 chunks statically importing the 677,935 B lazy engine, explained
          // by exactly TWELVE members whose consumers live in OTHER chunks. That
          // is the FP-G11 formatNumber incident (the note further down this file),
          // still live, twelve times over. THE CURE IS THE PLACEMENT, and it is
          // the same cure formatNumber got: a member whose consumers live outside
          // the engine is pinned to its own small lazy chunk, so the consumer's
          // chunk imports the SMALL chunk and stops importing the engine.
          //
          // These four are the LOW-risk leaves (TOOL-12 moves 4, 5, 6, 10). Each
          // rule below names the anchor it cuts and the size of the chunk that was
          // paying. None of these modules is in the eager first-paint graph, and
          // none of their static importers is either (measured: zero eager static
          // contacts across all four), so no pin here can re-parent a chunk into
          // first paint — the failure mode FP-G17 records for resolveTerrain.js.
          // @enforced-by tests/build/vendorPdfLazy.test.js (the first-paint byte
          //   budget + engine-absent-from-closure + the engine size band) and
          //   tests/build/engineChunkLazy.test.js (the orphan-excision guard,
          //   which EXECUTES these rules).

          // ── The living-content seam + its version vocabulary (LAZY PAIR) ──
          // Both are ENGINE_SHARED_DOMAIN excisions that were left UNPINNED on a
          // claim about the emitted graph that the emitted graph refutes — see the
          // measurement on the livingContentLawVersion.js excision row above.
          // FIVE emitted chunks (livingContentLaw 173 B, livingContentRoster
          // 1,788 B, densityCreateBoundary 686 B, importScrub 846 B, and
          // StructuredCampaignReconciliation 47,291 B) statically imported the
          // whole 677,935 B engine to read a version constant. They move together
          // because the seam's ONLY static edge is to the version leaf (the F29
          // cycle cure, SEAMCYCLE above), so the pair is self-contained: the chunk
          // has NO outward static edge at all and can drag nothing behind it. The
          // seam's payload edge stays a dynamic import(), which is what keeps the
          // roster closure out of both vite derivations — livingContentSeamLazy's
          // three source-shape contracts are untouched by a placement change.
          if (
            id.includes('/src/domain/content/livingContentSeam.js')
            || id.includes('/src/domain/content/livingContentLawVersion.js')
          )
            return 'living-content-seam';

          // ── Narrative mutation helpers (LAZY LEAF, zero imports) ──────────
          // A zero-import leaf that matched NO rule, so Rollup co-located it into
          // the engine chunk (the FP-G11 shape again). Its consumers: the lazy
          // `factionRename` chunk (14,422 B), which statically imported 677,935 B
          // to reach it — and src/store/aiSlice.js, which is EAGER but reaches it
          // through a dynamic import(). That second edge is the sharper one: the
          // AI path was fetching the whole generation engine at action time for a
          // ~4 kB mutation helper. A dynamic edge from an eager module is a lazy
          // boundary, not a first-paint risk, so this pin is safe in both
          // directions and cuts a real download on the AI path.
          // ── The ruler-kind label table (EAGER LEAF, zero imports; point 124b, the chair's ruling of 05:06 UTC on 2026-11-29) ──
          // `facts/rulerKindLabel.js` is EXCISED from the derived engine-core grouping (ENGINE_SHARED_DOMAIN_EXCISIONS), but since
          // K3-2's cure (952b66bd9) the EAGER leaf `facts/powerKind.js` imports it, so first paint reaches it UNPINNED and Rollup
          // would co-locate it into the lazy engine chunk (tests/build/engineChunkLazy.test.js). Pinned to engine-core, where
          // its eager importer lands; it imports nothing, so engine-core gains no edge.
          if (id.includes('/src/domain/facts/rulerKindLabel.js'))
            return 'engine-core';

          // ── The whole-word substitution (EAGER LEAF, zero imports; point 124's K2-6) ──
          // `lib/wholeWord.js` is imported by the EAGER town rename (`domain/townRename.js`, on the store's path) and by
          // `narrativeMutations.js`. Left unmatched, Rollup folds it into the narrative-mutations manual chunk (a manual
          // chunk absorbs its own unassigned imports), and the eager importer then pulls that FIX-B2 chunk into first
          // paint (MEASURED on a fresh dist: modulepreloads 8). Pinned to the eager kernel chunk, the house home for tiny
          // dependency-free layers (as `lib/customContentSource.js` below), so the edge runs narrative-mutations(lazy) ->
          // kernel(eager), never entry -> narrative-mutations. MUST stay before the narrative-mutations rule.
          if (id.includes('/src/lib/wholeWord.js'))
            return 'kernel';

          if (id.includes('/src/lib/narrativeMutations.js'))
            return 'narrative-mutations';

          // ── Stress priority (LAZY LEAF, zero imports) ─────────────────────
          // Under the blanket /src/generators/ rule only because it lives there;
          // its outside consumer is components/new/generalDeskRead.js, whose
          // 21,497 B chunk had to fetch the engine to read it. Zero imports, so
          // the chunk cannot drag anything. MUST stay before /src/generators/.
          if (id.includes('/src/data/stressPriority.js') || id.includes('/src/generators/stressPriority.js')) // its home is the data since ROUND 2, force (5)
            return 'stress-priority';

          // ══ FIX-B2, THE MED PAIR (TOOL-12 moves 2 and 3) ═════════════════
          // Same defect, same cure, two closures instead of four leaves. Each
          // closure below was proved EDGE-FREE before it was written: every
          // outward static edge lands in a NAMED chunk (data, data-lazy, kernel,
          // engine-core, content-identity, custom-registry) and none reaches back
          // into `engine`, which is what makes these cuts rather than re-parents.
          // Neither closure is in the eager first-paint graph and no static
          // importer of either is, so neither chunk can enter the first-paint
          // closure. Both rules MUST stay before the /src/generators/ rule below.

          // ── The active-chain closure (LAZY, three modules) ────────────────
          // `realmManifest` (104,632 B) statically imported the whole 677,935 B
          // engine to reach computeActiveChains through two worldPulse readers
          // (institutionLifecycle, resourceDynamicsKernel). The three modules
          // travel together because computeActiveChains statically reaches the
          // other two and nothing else in the engine: chainMagicSubstitution is a
          // zero-import leaf, and prebuiltResourceChains is the FP-G10 registry
          // enumerator whose own edges are data-lazy + custom-registry.
          // ⚠ prebuiltResourceChains ALONE was TOOL-12 move 7 and the chair
          // REFUSED it: measured, it has ZERO consumers outside the engine, so
          // pinning it by itself shrinks the ledger and cuts no anchor. It rides
          // HERE only because it is inside this closure — which is the difference
          // between a cure and a ceiling dodge, and the reason it is named.
          // economy/forcedExports.js (2026-12-22, a zero-import leaf computeActiveChains reads) travels with them: left in the
          // engine it made the two chunks wait for each other.
          if (
            id.includes('/src/generators/computeActiveChains.js')
            || id.includes('/src/generators/economy/forcedExports.js')
            || id.includes('/src/generators/chainMagicSubstitution.js')
            || id.includes('/src/lib/prebuiltResourceChains.js')
          )
            return 'resource-chains';

          // ── The generator helper pair (LAZY, a CYCLE) ─────────────────────
          // helpers.js and priorityHelpers.js import EACH OTHER, so they are one
          // indivisible unit: pinning either alone would split a cycle across two
          // chunks. Their outside consumers are components/new/dailyLifeLogic.js
          // (-> DailyLifeTab, 17,645 B) and TradeDynamicsPanel.jsx (-> the
          // GenerateWizard chunk, 103,998 B), both of which had to fetch the whole
          // engine to read a helper. MEASURED before the move: 25 in-engine
          // importers of helpers.js and 2 of priorityHelpers.js — 27 edges across
          // the pair — all of which simply re-point at this chunk (engine -> lazy,
          // the safe direction). Outward: data/constants.js (eager data),
          // kernel/rngContext.js (eager kernel), content/customContentSemanticAuthority.js
          // (eager engine-core) — all lazy -> eager, none back into the engine.
          if (
            id.includes('/src/generators/helpers.js')
            || id.includes('/src/generators/priorityHelpers.js')
          )
            return 'generator-helpers';

          // ── Terrain helpers (LAZY LEAF) — THE LAST ANCHOR OF THE MASS ─────
          // FIX-B2, TOOL-12 move 9. The smallest module on the board (1,289
          // rendered bytes) and the one holding the MOST chunks against the
          // engine: 49 outside modules reach it, the whole worldPulse family
          // among them, so realmManifest (104,632 B) and its neighbours stayed
          // anchored through every earlier move until this one. Its outside
          // consumers are ConfigurationPanel.jsx and
          // worldPulse/resourceDynamicsKernel.js. One outward edge, to
          // resourceTerrainCompatibility.js in eager engine-core — lazy -> eager,
          // so this chunk can drag nothing. MUST stay before /src/generators/.
          if (id.includes('/src/generators/terrainHelpers.js'))
            return 'terrain-helpers';

          // ── Strict content identity (small, legitimately EAGER) ───
          // Campaign rows are synchronously hash-checked before entering state.
          // Isolate that authority from the conservative generator-shared
          // domain grouping so persistence admission is not coupled to its
          // placement. Lazy engine/content modules safely import this eager
          // authority in the opposite direction.
          if (
            id.includes('/src/domain/content/contentFingerprint.js')
            || id.includes('/src/domain/deterministicSort.js')
          )
            return 'content-identity';

          // ── Lazy engine-shared presentation vocabulary ───────────
          // These modules are imported by the generator and at least one lazy
          // product surface, but never by the entry's static source graph.
          // Keeping a small shared lazy chunk avoids duplicating them while
          // preventing conservative engine-domain grouping from charging
          // their implementation to first paint.
          // FP-G16 joins the culture-profile DOMAIN BOUNDARY here (see the
          // ENGINE_SHARED_DOMAIN excision note above): shared by the lazy engine
          // and two lazy product surfaces, never reached by the entry's static
          // source graph. Its outward edge is data/cultureProfiles.js, which
          // leaves the eager 'data' chunk for 'data-lazy' the moment the boundary
          // leaves the eager module graph — lazy -> lazy, the safe direction.
          // FIX-B2 (2026-09-20) joins customCategories.js here rather than minting it a
          // chunk, because this rule's own opening sentence describes it exactly: imported
          // by a generator (steps/economyReconcilePass.js) and by one lazy product surface
          // (primitives/CategorySelect.jsx), never by the entry's static source graph. It is
          // an ESD excision that matched no rule, so Rollup co-located it into the lazy
          // `engine` chunk and CompendiumPanel (153,849 B) had to fetch 677,935 B of
          // generators to draw a category list — FP-G11's incident, the same as the
          // cultureProfiles boundary two sentences up, and cured the same way. JOINING this
          // chunk rather than minting one is the cheaper cure and it is measured, not
          // assumed: customCategories' only outward edge is deterministicSort.js
          // (content-identity), which engine-core-lazy ALREADY imports, so this adds no new
          // chunk, no new chunk EDGE, and no __vitePreload map entry — and it cannot form a
          // chunk cycle, because engine-core does not import engine-core-lazy (measured on
          // the emitted graph; bootSmoke.test.js's cycle finder re-proves it per build).
          if (
            id.includes('/src/domain/content/settlementContentProvenance.js')
            || id.includes('/src/domain/content/customSupplyChainActivation.js')
            || id.includes('/src/domain/content/customTradeEndpointProjection.js')
            || id.includes('/src/domain/priorityBands.js')
            || id.includes('/src/domain/townMap/glyphAssign.js')
            || id.includes('/src/domain/townScene/customBuildingPresentation.js')
            || id.includes('/src/domain/cultureProfiles.js')
            || id.includes('/src/domain/customCategories.js')
            // FIX-B2 (TOOL-12 move 8) joins magicFilter.js on the same reasoning as
            // customCategories above, and with the same measured basis: an ESD excision that
            // matched no rule, so Rollup co-located it into the lazy `engine` chunk and its
            // two consumers (InstitutionalGrid.jsx, store/selectors.js) reached it only by
            // fetching the whole generator. Its single outward edge is
            // arcaneInstitutionVocabulary.js in eager engine-core — an edge THIS chunk
            // already has — so the join adds no chunk, no chunk edge and no preload entry.
            // ⚠ AND THE CYCLE IS THE POINT, not an afterthought: bootSmoke.test.js freezes
            // the exact incident where engine-core reached into the lazy engine chunk FOR
            // MAGICFILTER'S TWO ARCANE VOCABULARIES while engine reached back for
            // FACTION_ARCHETYPES, and dist stopped booting. That cycle needed engine-core ->
            // engine; this pin creates engine-core-lazy -> engine-core, the opposite
            // direction, and engine-core does not import engine-core-lazy (measured on the
            // emitted graph). bootSmoke's cycle finder re-proves it on every build.
            || id.includes('/src/domain/magicFilter.js')
          )
            return 'engine-core-lazy';

          // ── FIRSTPAINT-2: the rung-1 window's lazy domain (its own chunk) ──
          // The 27 + 27 (FIRSTPAINT-3) modules excised from ESD above (FIRSTPAINT2_LAZY_DOMAIN): the coherence findings, the crisis
          // cast and hooks, the dossier's power/faith/seat readings, the sea-lane trio. Their own chunk rather
          // than engine-core-lazy, whose contract is a small (<50 kB) presentation vocabulary
          // (tests/build/engineChunkLazy.test.js); pinned rather than orphaned (FP-G11). Its outward edges run
          // to engine-core / data / kernel only (lazy -> eager, the safe direction); engine-core imports none of
          // them (the closed set), so no chunk cycle forms (bootSmoke.test.js re-proves it per build).
          // BOOT 1 (e): userEditLines.js is a zero-import leaf that the EAGER store now reads synchronously
          // (store/settlementSlice.js :: backsLineNamesHidden, SERVED 1 G5), so pinned to coherence-lazy it made the
          // entry statically import coherence-lazy, and data-lazy behind it. In engine-core it is a sink: its lazy
          // readers reach it lazy -> eager, and engine-core gains no edge. MUST stay before the coherence-lazy rule.
          if (id.includes('/src/domain/userEditLines.js'))
            return 'engine-core';
          if (FIRSTPAINT2_LAZY_DOMAIN.some((frag) => id.includes(frag)))
            return 'coherence-lazy';

          // ── The number formatter (LAZY LEAF, ~343 B) ──────────────
          // Owner-ratified 2026-07-26. FP-G11 excised formatNumber.js from
          // ENGINE_SHARED_DOMAIN (the .delete list above) so it would stop
          // paying first-paint bytes — but it then matched NO rule at all, and
          // Rollup co-located the orphan into the big lazy `engine` chunk (its
          // largest importer). formatCount has ~19 consumers spread across
          // gallery, map, dossier, session and worldPulse surfaces, so that
          // placement made every one of those UI chunks statically import the
          // whole generation engine for a 343-byte formatter — the single
          // largest anchor on the engine's static-importer set. Its own tiny
          // chunk cuts 22 UI surfaces off the engine. Pure deterministic
          // formatter ⇒ placement is behaviorally invisible.
          // @enforced-by tests/build/vendorPdfLazy.test.js (first-paint byte
          //   budget + the engine size ceiling).
          if (id.includes('/src/domain/formatNumber.js'))
            return 'format-number';

          // ── The charset wall (LAZY LEAF, its own chunk) ───────────
          // The leaf and its derived table answer one question: can this
          // product DRAW this character. Nothing on first paint asks that, and
          // nothing generator-side does either, so the pair gets its own chunk
          // rather than being folded into engine-core by the derived grouping
          // below (the custom-schema precedent). Its only imports are its own
          // generated table, so the chunk cannot drag anything with it.
          // @enforced-by tests/build/customContentCharsetLazy.test.js (absent
          //   from the entry closure + present in a lazy chunk).
          if (id.includes('/src/domain/content/customContentCharset'))
            return 'custom-charset';

          // ── The fortune law (LAZY LEAF, its own chunk; FORTUNE U6) ──
          // Excised from ESD above and pinned here, BEFORE the engine-core
          // grouping. A zero-import leaf whose readers are all lazy, so its own
          // chunk drags nothing and no eager chunk imports it. ⛔ The pin is the
          // half that is never dropped: excised without it (probe B), the law
          // lands in the big lazy `engine` chunk and densityCreateBoundary
          // statically imports the whole generator to read it.
          // @enforced-by tests/build/engineChunkLazy.test.js (FORTUNE U6).
          if (id.includes('/src/domain/fortune/fortuneLaw.js')) return 'fortune-law';
          // FORTUNE U5c: the merits (fortuneMerits.js, a reader of the law)
          // are excised above and pinned HERE, to a chunk of their own, never
          // left an orphan (probe B). Not in `fortune-law`: their data imports
          // would give the law's import-free chunk a data-lazy edge.
          // @enforced-by tests/build/engineChunkLazy.test.js (FORTUNE U5c).
          if (id.includes('/src/domain/fortune/fortuneMerits.js')) return 'fortune-merits';
          // ── The trouble law (LAZY LEAF, its own chunk; KINDS-1 K1) ──
          // Excised from ESD above and pinned here, BEFORE the engine-core
          // grouping (the fortune lane's U6 shape). A zero-import leaf whose
          // readers are all lazy, so its own chunk drags nothing and no eager
          // chunk imports it. ⛔ The pin is the half that is never dropped.
          // @enforced-by tests/build/engineChunkLazy.test.js (KINDS-1 K1).
          if (id.includes('/src/domain/trouble/troubleLaw.js')) return 'trouble-law';
          if (/\/src\/domain\/townEdit\/(townWeight|weightIncomeLines|weightSizes|weightWorking)\.js$/.test(id)) return 'town-weight'; // TOWN WEIGHT 2: the rule of weight, its own lazy chunk
          // BOOT 1 (2026-12-21): weightWorking.js imports this 39-line leaf; under the blanket /src/generators/ rule it rode
          // `engine`, giving town-weight -> engine against engine -> town-weight (and, through engine-core -> town-weight,
          // the 12-chunk ring that blanked every built page). It rides with its reader; its one import is engine-core.
          // @guarded-by tests/build/bootSmoke.test.js (stage 1: no chunk cycle).
          if (id.includes('/src/generators/economy/localSupplyEvidence.js')) return 'town-weight';
          // BOOT 1: houseState.js (POWER LAW 1) reads townWeight.js and weightWorking.js; by the derivation it rode EAGER
          // engine-core, so engine-core -> town-weight met town-weight -> engine-core. Its readers (incomeShares in `engine`,
          // townEdit/backsFeed.js) are lazy; it rides with the rule it reads.
          if (id.includes('/src/domain/institutions/houseState.js')) return 'town-weight';

          // ── Engine-core (generator-shared domain vocabulary) ──────
          // This derived grouping prevents Rollup from folding shared domain
          // modules into the monolithic engine chunk. Its former eager anchors
          // are gone: save persistence loads neighbourBackLink at action time,
          // and strict content identity has the dedicated pin above. True eager
          // simulation consumers still reach part of this vocabulary; the
          // derived grouping and byte ratchet keep that cost visible. Keep this
          // rule before /src/generators/.
          if (isEngineSharedDomain(id))
            return SOURCE_EAGER_MODULES.has(id) ? 'engine-core' : 'engine-shared-lazy';

          // ── The custom-content source seam (EAGER, pinned to kernel) ──
          // lib/customContentSource.js is the tiny zero-dependency seam the
          // store wires at boot and the LAZY registry reads on load. It is
          // shared by the entry AND the custom-registry chunk — left unpinned,
          // Rollup co-located it INTO custom-registry, which made the ENTRY
          // statically import the whole registry chunk (and its data-lazy
          // deps): measured +351 kB of first-paint regression, the exact
          // inversion of the de-eager goal. Pin it to the eager kernel chunk
          // (the house home for tiny dependency-free seam layers, like the
          // PRNG context) so the edge direction stays custom-registry(lazy) →
          // kernel(eager), never entry → custom-registry. Must match BEFORE
          // the custom-registry rule below.
          if (id.includes('/src/lib/customContentSource.js'))
            return 'kernel';

          // ── customRegistry + dependencyEngine (LAZY since the de-eager ──
          // lane, 2026-07-19). These used to be routed into the EAGER 'data'
          // chunk because store/index statically imported dependencyEngine
          // (the setCustomContentSource wiring). That wiring now goes through
          // the tiny eager seam (lib/customContentSource.js), and every
          // remaining importer is lazy: the engine-chunk generators, the
          // compendium/wizard/deity UI chunks, and the dynamic-imported
          // settlementDeityHelpers. WITHOUT a pin Rollup would co-locate the
          // pair into the big engine chunk (their largest importer), forcing
          // every Compendium/wizard surface to fetch ~618 kB of generators
          // just to enumerate the registry — and pushing the engine chunk
          // against its 660 kB size assertion. The named lazy chunk keeps the
          // registry independently fetchable. The WHALE TABLES it enumerates
          // (institutionalCatalog, institutionServices, resourceData,
          // tradeGoodsData) STAY in the eager 'data' chunk — each has its own
          // first-paint consumer (FP-G11) — so this chunk statically imports
          // 'data', the safe lazy→eager direction.
          // @enforced-by tests/build/customRegistryLazy.test.js (absent from
          //   the entry closure + present in a lazy chunk) + the byte budget.
          if (id.includes('/src/lib/customRegistry.js') ||
              id.includes('/src/lib/dependencyEngine.js'))
            return 'custom-registry';

          // ── customContentSchema (LAZY, its own tiny chunk) ─────────
          // Excised from ENGINE_SHARED_DOMAIN above (de-eager lane). Pinned
          // to a dedicated ~3 kB chunk — NOT into 'custom-registry' — so the
          // slice's validation chokepoint (await import at add/update) and the
          // gallery's TIER_ORDER read fetch the schema alone, not the 41 kB
          // registry; the engine + compendium chunks statically import it the
          // safe lazy→lazy way. Its only outward edge is deterministicSort in
          // lazy engine-core, so the direction remains lazy→lazy.
          if (
            id.includes('/src/domain/customContentSchema.js')
            || id.includes('/src/domain/content/userContentTunables.js')
          )
            return 'custom-schema';

          // ── Generator engine (all generators together — they have ──
          // ── circular imports that prevent clean sub-chunking)      ──
          //
          // settlementSlice dynamically imports the generators via
          // loadEngine() for the generation path, and the catalog lookups
          // that were pure sync importers were extracted into lookups.js
          // (routed to data above).
          //
          // STATUS: the engine chunk is now genuinely LAZY — it is ABSENT
          // from the entry's first-paint static closure (asserted by
          // tests/build/vendorPdfLazy.test.js). The eager store/domain edges
          // that used to anchor it here were cut: the createPRNG seam moved to
          // src/kernel/ (routed above), buildThreatAssessment moved to a pure
          // domain leaf (domain/display/threatAssessment.js), and the
          // remaining entry-reachable generator leaves (structuralValidator,
          // crossSettlementConflicts, stepMetadata + their influence-scoring
          // spine) were split into the small 'engine-core' chunk above. What
          // is left under this rule is the heavy generation-only code
          // (economy/power/npc/history/narrative/faction/services/steps),
          // fetched on first Generate via settlementSlice's loadEngine()
          // dynamic import (and by lazy dossier tabs). Keep it that way: never
          // add an EAGER store/domain/first-paint-UI static import of a module
          // that lands in this chunk — import from kernel/engine-core/data (or
          // extract a leaf) instead. @enforced-by vendorPdfLazy.test.js.
          // BOOT 2 (STOP 3, the chair's ruling of 14:44 UTC on 2026-12-21): THE FIX-B2 METHOD, MEASURED AGAIN. Each module
          // below rode this chunk with a consumer OUTSIDE it (a static or dynamic importer in another chunk) and imports
          // nothing that lands in it (measured on the emitted graph at 7b549d09), so it is pinned to a small lazy chunk of
          // its own and no edge back into the engine can form. The list and its measure: the lane's STATE, (d).
          // MUST stay before the /src/generators/ rule.
          {
            const leaf = /\/src\/(?:generators\/(?:economy\/(?:incomeLineSiblings|finishedGoodsDemand|nativeEconomicInputs)|people\/(?:poolMap|dealingLinesOfTown)|services\/(?:institutionServices|serviceRolls)|stressNarrative|generationContext|pipeline|demandProfile|recordBatteryFindings|institutionToggleReader|tradeCommodity|threatDefensePolicy)|lib\/proseSeams|domain\/supply\/depositWithholding)\.js$/.exec(id);
            if (leaf) return `engine-leaf-${id.slice(id.lastIndexOf('/') + 1, -3)}`;
          }
          if (id.includes('/src/generators/') || id.includes(RIDES_WITH_THE_GENERATORS))
            return 'engine';

          // ── Data tables (static, highly cacheable) ────────────────
          // ⛔ THE RATIONALE BELOW WAS REFUTED BY THE FILE IT GOVERNS (corrected FIX-B2,
          // 2026-09-20; TOOL-12 item 2, ODQ §934.47 addendum 83). It used to read
          // "narrativeData.js still calls into the engine's PRNG/helpers at runtime, so
          // it's not pure data — keeping it in the engine chunk avoids the data <-> engine
          // circular-import warning Rollup would otherwise emit". That is false on the
          // tree, and src/data/narrativeData.js:1-8 says so in terms: the two executable
          // template tables that drew randomness at render time (PRESSURE_SENTENCES,
          // POLITICAL_FLAVOR) were MOVED to src/generators/narrativeText.js, and the file
          // "now holds only pure string tables: no runtime imports, no RNG capture".
          // MEASURED at this tip: the module has ZERO static imports, ZERO re-exports and
          // ZERO dynamic imports, so there is no cycle for this rule to be avoiding.
          //
          // ⭐ THE RULE STAYS ANYWAY, AND THE REASON IS A DIFFERENT ONE. The chair REFUSED
          // the move (recorded, vetoable): every consumer of narrativeData.js is itself in
          // the engine chunk, so pinning it elsewhere leaves the generation fetch
          // BYTE-IDENTICAL and shrinks only the measured chunk. That is a ledger move, not
          // a cure, and this estate does not spend a placement on a ceiling. (Its real, and
          // smaller, benefit is cache granularity: 35,858 B of authored prose — measured by
          // its own text's offsets inside the emitted chunk — re-hashes on every generator
          // edit today. That is a claim worth making honestly, and it is NOT the claim
          // "the user downloads less".) The two refusals sit beside the four FIX-B2 pins
          // above precisely so a later reader can tell a cure from a ledger move.
          // ⚠ AND DO NOT "FIX" THIS BY DELETING THE RULE: narrativeData.js is not eager, so
          // it would fall through to data-lazy — and 106 emitted chunks statically import
          // data-lazy, from AuthModal to GalleryPage. That charges 106 lazy surfaces 35.8 kB
          // of generator-only prose to buy the engine's ledger. Measured, and refused.
          //
          // stressTypes.js USED to be routed here too (same reason), but its
          // executable, rng-capturing summary closures were split out into
          // stressTypesMeta.js — the file is now pure data with zero imports.
          // Let it fall through to the 'data' rule below.
          // ⛔ AND THE STATED MECHANISM FOR THAT WAS ALSO REFUTED (corrected FIX-B2,
          // 2026-09-20; measured by TOOL-12 and re-measured by this lane — the SECOND
          // false claim in this one comment block, which is why the chair docketed both).
          // It used to read: "It MUST NOT stay in 'engine': helpers.js (engine-core)
          // re-exports STRESS_INSTITUTION_EFFECTS from it, so an 'engine' assignment
          // would make engine-core -> engine and drag the 656 kB engine chunk back into
          // first paint." Every load-bearing clause of that is false on the tree:
          //   • helpers.js is NOT in engine-core. Executed through the shipped
          //     manualChunks, src/generators/helpers.js ruled into `engine` — and as of
          //     the rule above it rides `generator-helpers`. There is no
          //     src/domain/helpers.js at all; the three helpers.js files in the tree are
          //     generators/, components/settlements/ and
          //     components/settlement/eventComposer/.
          //   • helpers.js has NO stressTypes edge, re-export or otherwise. Its three
          //     static deps are data/constants.js, kernel/rngContext.js and
          //     priorityHelpers.js.
          //   • The seven real importers of data/stressTypes.js are three src/domain/**
          //     and four src/generators/** modules — none of them engine-core.
          // So the engine-core -> engine edge this sentence feared cannot arise by the
          // route it names. ⚠ THE RULE IS NOT RE-LITIGATED HERE: stressTypes.js keeps
          // falling through to 'data', and whether that is still the right home is a
          // question for whoever next prices it against the eager/lazy data split. A
          // wrong reason for a rule is not a wrong rule — but it is a trap for the next
          // reader, which is the whole reason this correction was docketed rather than
          // left standing.
          if (id.includes('/src/data/narrativeData.js'))
            return 'engine';
          // Only the tables an eager chunk statically reaches ride the
          // first-paint 'data' chunk; the rest (generator-only naming/history/
          // sample tables, …) ride 'data-lazy' and are fetched with whichever
          // lazy chunk first imports them. Derived, not curated — see
          // computeEagerDataModules above. @enforced-by vendorPdfLazy.test.js.
          // S-G1, THE CHAIR's RULING V-8 (8) (22:14 UTC 2026-11-28): THE VOICES' LINES RIDE A CHUNK OF THEIR OWN. As
          // unpinned data they fell through to 'data-lazy' (+130 kB), which 140-odd lazy chunks statically import, so every
          // one of them fetched the quoted speech with it. Pinned here, only the plan's chunk (`domain/voices/voicePlan.js`,
          // the one importer the importers' guard allows) imports them; the two files import nothing, so no unassigned
          // module folds in. @guarded-by tests/build/voicesLinesChunk.test.js
          if (id.includes('/src/data/voices/'))
            return 'voices-lines';
          // WHAT THE POWERS SAY (2026-12-25): some 3,000 lines, read by the maker's page Power, its search and the print alone, through one
          // dynamic import (lib/powerSays.js): a chunk of their own, as the quotes' lines. @guarded-by tests/build/powerSaysLazy.test.js
          if (id.includes('/src/data/powerSays/'))
            return 'power-says-lines';
          // THE GOVERNMENTS (2026-12-22): the lines that say why are read by the forge, the page and the print, never by first
          // paint; the derived seeds alone reached them. The grid itself (governmentGrid.js) is read by the first load, through the
          // seat's passage (seat/changeOfRuler.js, wayOfRuling.js, seatContest.js): pinned lazy, it was the engine-core -> data-lazy
          // edge of a ring of seven chunks and the built site did not start. It rides `data` with its readers.
          if (id.includes('/src/data/governmentWhyLines.js'))
            return 'data-lazy';
          // SAMPLE WORDS (2026-12-25): what is written for a sample settlement is a chunk of its own, one per sample, fetched by a visit to that
          // sample alone; the list of the written ones rides with its one reader (lib/sampleWordsLoad.js). By the rule below they
          // would ride data-lazy, and the home page's button would fetch it whole.
          // @guarded-by tests/build/sampleWordsChunk.test.js
          // Its record (SAMPLE WORDS I) likewise: `sample-record-<name>`, asked for by the page that is drawn from it (lib/sampleRecord.js).
          const written = /\/src\/data\/samples\/([\w-]+)\.(words|record)\.json/.exec(id);
          if (written) return `sample-${written[2]}-${written[1]}`;
          if (/\/src\/data\/samples\/(?:written|names|listing)\.js/.test(id)) return undefined;
          if (id.includes('/src/data/'))
            return dataChunkOf(id);
        },
      },
    },
  },
  // Vitest configuration — coverage is opt-in via `npm run test:coverage`.
  // Not part of the default check gate because thresholds are easy to set
  // wrong and the warning rate would be high.
  test: {
    // Default env is node (faster, no DOM machinery). Files that need a
    // DOM opt in with /** @vitest-environment jsdom */ at the top.
    // Component smoke tests in tests/ui/ use that pragma.
    environment: 'node',
    // Pin the property layer's fast-check seed globally (test-gate-honesty-2):
    // every fc.assert runs a deterministic, REPRODUCIBLE case sequence instead of
    // a fresh random one per run. Only the seed is set (numRuns et al keep their
    // library defaults). Rotation is a deliberate per-wave act — see the header.
    setupFiles: ['./tests/setup/gitEnvIsolation.js', './tests/setup/fastCheckSeed.js', './tests/setup/storedWords.js', './tests/setup/freshEntry.js'],
    // Raise the per-test timeout above Vitest's 5000ms default. The
    // generation-heavy suites (e.g. tests/domain/distribution.test.js)
    // push 40–80 settlements through the FULL pipeline per test; in
    // isolation that runs in ~2s, but under 127-file parallel CPU
    // contention it crosses 5s and fails as a *timeout* (not a logic
    // failure — population output is deterministic). 20s gives ample
    // headroom on loaded/CI machines while still failing genuinely hung
    // tests in reasonable time.
    testTimeout: 20000,
    // Exclude Playwright E2E specs — they live in e2e/ and require a
    // running dev server (handled by playwright.config.js#webServer).
    // Without this exclusion, vitest tries to load them and fails on
    // the Playwright-only `test.describe` global.
    // supabase/functions/** are Deno edge functions; their *.test.ts use Deno
    // APIs and run under the dedicated `deno-tests` CI job, not vitest.
    // .claude/worktrees/** — agent/background-session worktrees carry their
    // own (older) copies of the whole test tree; sweeping them fails vitest
    // on stale sources that aren't part of this checkout.
    // docs/** — the records keep drafts and scratch tools of closed seats (two import files that never stood beside them); no
    // case of the product lives there.
    exclude: ['e2e/**', 'node_modules/**', 'dist/**', '.git/**', 'supabase/functions/**', '.claude/worktrees/**', 'docs/**'],
    // Route .jsx/.tsx files through Vite's web transform (which applies
    // the @vitejs/plugin-react JSX transform) instead of the default
    // SSR transform (which doesn't). Without this, importing any .jsx
    // file from a test crashes with "Failed to parse source — invalid
    // JS syntax."
    server: { deps: { inline: [/@testing-library\//] } },
    transformMode: { web: [/\.[jt]sx$/] },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      reportsDirectory: './coverage',
      include: ['src/**/*.{js,jsx}'],
      exclude: [
        'src/**/*.test.{js,jsx}',
        'src/**/*.spec.{js,jsx}',
        'src/data/**',           // pure data tables, no logic to cover
        'src/main.jsx',          // bootstrap entry
        'src/pdf/**',            // PDF renderer — covered by visual QA
        'src/components/**/*.jsx', // UI; tested via integration/E2E if added later
      ],
      // ── Coverage floors for the money / security modules (a RATCHET, not an
      //    aspiration). These per-file thresholds fail `npm run test:coverage`
      //    (and the dedicated `test:coverage:floors`) if coverage on any of
      //    these files regresses more than ~5 points below where it is today, so
      //    a change that quietly deletes a spend/refund/save/checkout test can't
      //    ship green. Only these globs are floored; the rest of src/ is
      //    unthresholded so the warning rate stays low.
      //
      //    Floors were set to measured − ~5pts (min 0), from a full-suite
      //    `vitest run --coverage` on 2026-07-09. Measured % Stmts/Branch/Funcs/
      //    Lines are in the trailing comment on each entry. Re-measure and raise
      //    a floor whenever you meaningfully add coverage — never lower one to
      //    make a red build pass.
      thresholds: {
        'src/lib/checkoutReconcile.js': { statements: 83, branches: 78, functions: 61, lines: 83 }, // measured 88.09 / 83.33 / 66.66 / 88.88
        'src/lib/creditLedger.js':      { statements: 10, branches: 21, functions: 23, lines: 12 }, // measured 15.38 / 26.08 / 28.57 / 17.24 (known-thin: mostly async supabase paths)
        'src/lib/pendingDossier.js':    { statements: 78, branches: 77, functions: 85, lines: 86 }, // measured 83.18 / 82.00 / 90.00 / 91.30
        'src/lib/saves.js':             { statements: 68, branches: 68, functions: 75, lines: 79 }, // measured 73.36 / 73.97 / 80.95 / 84.55
        'src/lib/stripe.js':            { statements: 0,  branches: 0,  functions: 9,  lines: 0 },  // measured 3.57 / 0.00 / 14.28 / 4.16 (known-thin: redirect-only, exercised via UI smoke)
        'src/store/aiSlice.js':         { statements: 42, branches: 39, functions: 35, lines: 46 }, // measured 47.48 / 44.85 / 40.16 / 51.37
        'src/store/creditsSlice.js':    { statements: 11, branches: 0,  functions: 7,  lines: 11 }, // measured 16.12 / 0.00 / 12.50 / 16.00
      },
    },
  },
});

// ── POINT 124b (RENAME-BUILD 3, the chair's grant recorded at 98816f59e): seat/formVerdicts.js in FIRSTPAINT2_LAZY_DOMAIN ──
// Written here, below every cited line of this file, so that no `vite.config.js:<line>` the repository cites moves; the row
// itself shares factionRename.js's line above. WHY: formVerdicts.js (the one writer of a renamed seat's stored form) has ONE
// static importer in src, domain/factionRename.js, itself in this list (coherence-lazy). The ESD derivation reaches it through
// generators/power/factionLabelClose.js -> factionRename.js, and without the row it seeded the eager graph: it sat in EAGER
// engine-core, and its imports data/cultureOfficeTitles.js -> data/officeTitles.js rode the EAGER `data` chunk, although no
// module of the first-paint graph imports it. MEASURED both ways (npm run build at 9385512e5, raw / gzip -9 / Brotli q11 of
// index.html's scripts and preloads; RENAME-BUILD 3's results/R-sizes-cause.txt): first paint 1,216,397 / 387,746 / 325,391 B
// without the row, 1,205,010 / 384,731 / 323,054 B with it (912d98302: 1,202,617 / 383,793 / 322,364); the `data` chunk
// 174,602 -> 163,585 B, byte-equal to 912d98302's. THE FIX-B2 COUNT (the emitted graph, both builds): the one importer and
// formVerdicts.js land in the same chunk, coherence-lazy; no chunk gains a static import of the lazy `engine` chunk; three
// modules change chunk (formVerdicts.js engine-core -> coherence-lazy, cultureOfficeTitles.js and officeTitles.js data ->
// data-lazy) and one chunk's import set narrows (seatKeeperDisplay's drops `data`); 466 of 601 chunks re-hash.
// @guarded-by tests/build/engineChunkLazy.test.js (no first-paint-reachable excision is left unpinned) and
//   tests/build/vendorPdfLazy.test.js (the first-paint byte budget).

// ── POINT 124e (POWER-CASCADE 2, the fourteenth chair's ruling 124e-12 (2)): domain/powerNameMatch.js in FIRSTPAINT2_LAZY_DOMAIN ──
// Written here, below every cited line of this file; the row shares factionRename.js's line above. WHY: powerNameMatch.js (the
// one matcher of a power's name in text, moved whole out of factionRename.js) has two static importers, domain/factionRename.js
// (coherence-lazy, the row above) and domain/powerNameHeld.js (the rename door's lazy leaf). The ESD derivation reaches it
// through generators/power/factionLabelClose.js -> factionRename.js and, without the row, it rode EAGER engine-core (+1,097 B of
// first paint) while the same code had ridden coherence-lazy inside factionRename.js. MEASURED: results/124e-24/sizes-*.txt.

// ── POINT 124d (PERSON-RENAME 2, the thirteenth chair's grant K12-VITE of 14:32 UTC on 2026-11-30): domain/personRename.js in
// FIRSTPAINT2_LAZY_DOMAIN ── Written here, below every cited line of this file, so that no `vite.config.js:<line>` the repository
// cites moves; the row itself shares factionRename.js's line above. WHY: personRename.js (the person's rename rules, moved out of the
// eager townRename.js by the chair's ruling K12-SIZE) has ONE static importer in src, domain/factionRename.js, itself in this list
// (coherence-lazy); the AI copy reaches it by a dynamic import (store/aiSlice.js). The ESD derivation reaches it through
// generators/power/factionLabelClose.js -> factionRename.js, and without the row it seeded the eager graph and sat in EAGER
// engine-core, although no module of the first-paint graph imports it. MEASURED both ways (npm run build at the split; raw / gzip -9 /
// Brotli q11 of the entry's static closure; PERSON-RENAME 2's results/size/): first paint 1,213,741 / 387,771 / 325,393 B without the
// row, 1,212,677 / 387,374 / 325,026 B with it (eff69dc72: 1,211,785 / 386,830 / 324,619). THE FIX-B2 COUNT (the emitted graph, both
// builds): the one static importer and personRename.js land in the same chunk, coherence-lazy; no chunk gains a static import of the
// lazy `engine` chunk (its 48 static importers the same in both builds and at eff69dc72); 614 chunks in both, 468 re-hash; the `data`
// chunk is byte-equal with and without the row; the eager set with the row equals eff69dc72's.
// @guarded-by tests/build/engineChunkLazy.test.js (no first-paint-reachable excision is left unpinned),
//   tests/build/personRenameLazy.test.js (the person's rules in no eager module) and tests/build/vendorPdfLazy.test.js (the
//   first-paint byte budget).

// ── FIRST PAINT 1 (the nineteenth chair's N-115 point 4): domain/institutions/processorMatch.js in FIRSTPAINT2_LAZY_DOMAIN ──
// Written here, below every cited line of this file, so that no `vite.config.js:<line>` the repository cites moves; the row
// itself shares institutionCategory.js's line above. WHY: processorMatch.js (the chain-processor join, moved whole out of
// generators/computeActiveChains.js by ENGINE STEP 12, 3d62facda) imports ALL_CATALOG_NAMES from institutionCategory.js,
// which this list pins to coherence-lazy. The ESD derivation seeds processorMatch.js (a generator imports it), so it rode
// EAGER engine-core, and its one import made engine-core import coherence-lazy statically: coherence-lazy, data-lazy,
// fortune-law and fortune-merits entered the first page (8 chunks and 1,223,357 B raw before merge 15; 12 chunks and
// 3,712,027 B at the fifth join's tip after merge 23), and engine-core > coherence-lazy > data-lazy > engine-core closed a
// chunk CYCLE whose TDZ throw stopped the shell mounting (tests/build/bootSmoke.test.js). NO module of the first page
// imports processorMatch.js: its two importers in src, generators/computeActiveChains.js (`resource-chains`) and
// domain/worldPulse/supplyKernel.js (`convergence`), sit in lazy chunks that already import coherence-lazy, so no chunk gains
// an edge. Its imports: data/institutionalCatalog.js (eager `data`), institutionCategory.js (this chunk) and
// content/customContentSemanticAuthority.js (engine-core): lazy -> eager, the safe direction. Placement only; no source line
// moves. The two readings the brief named first, measured (docs/chair/2026-12-13/nineteenth/first-paint/STATE.md, unit 3),
// each put more bytes on the first page: ALL_CATALOG_NAMES moved to a leaf both sides read, or institutionCategory.js taken
// off this list to ride engine-core.
// @guarded-by tests/architecture/engineCoreLazyEdge.test.js (no engine-core module statically imports a lazily pinned one),
//   tests/build/bootSmoke.test.js (the acyclic chunk graph) and tests/build/vendorPdfLazy.test.js (the first-paint budget).

// ── FIRST PAINT 2 (the nineteenth chair's N-120 point 2 (a)): three display modules in FIRSTPAINT2_LAZY_DOMAIN ──
// Written here, below every cited line of this file, so that no `vite.config.js:<line>` the repository cites moves; the rows
// share resolveCulture.js's line above. WHY: merge 24 (the house names' lane) gave display/churchLinesElsewhere.js static
// imports of resolveCulture.js and facts/factsOf.js, and display/churchWordCultures.js one of resolveCulture.js; this list
// pins both of those to coherence-lazy. The ESD derivation seeds the two display files (a generator's domain imports, walked),
// so they rode EAGER engine-core, and their three imports made engine-core import coherence-lazy statically: coherence-lazy,
// data-lazy, fortune-law and fortune-merits entered the first page again (12 chunks, 3,722,752 B raw on the merged tree) and
// engine-core > coherence-lazy > data-lazy > engine-core closed the chunk CYCLE whose TDZ throw stops the shell mounting
// (tests/build/bootSmoke.test.js). MEASURED on Rollup's own resolved module graph: NO module the entry reaches imports either
// file. Their one importer on an eager chunk, display/institutionDisplayNameShown.js, is itself reached by no module of the
// first page and has no eager importer; left in engine-core beside them pinned lazy, it would be the next engine-core ->
// coherence-lazy edge, so it rides with them. The three have no importer in data-lazy (no data-lazy <-> coherence-lazy
// cycle) and import nothing of the lazy `engine` chunk. Their other imports ride engine-core and the eager `data` chunk: lazy
// -> eager, the safe direction. Placement only; no source line moves, and neither file of the house names' lane is touched.
// @guarded-by tests/architecture/engineCoreLazyEdge.test.js (no engine-core module statically imports a lazily pinned one),
//   tests/build/bootSmoke.test.js (the acyclic chunk graph) and tests/build/vendorPdfLazy.test.js (the first-paint budget).
