/**
 * tests/build/vendorPdfLazy.test.js — Tier 9.7 first-paint lazy verification.
 *
 * Two heavy chunks must stay OUT of the entry's first-paint static closure:
 *   • vendor-pdf (@react-pdf/renderer + jsPDF, ~1.85 MB / 616 kB gz) — only
 *     when the user clicks "Export PDF".
 *   • the generator engine (~514 kB) — only on first Generate (settlementSlice's
 *     loadEngine dynamic import) and lazy dossier tabs. The entry reaches only
 *     the small kernel + engine-core chunks; see vite.config.js manualChunks.
 *
 * The load-bearing vendor-pdf contract is:
 *
 *   1. vendor-pdf is its own chunk (manualChunks isolates the PDF stack).
 *   2. vendor-pdf is ABSENT from the ENTRY chunk's *transitive static
 *      import closure* — i.e. nothing the entry statically pulls in
 *      (directly or through another static edge) references vendor-pdf.
 *      This is the real regression guard: it was defeated once because
 *      Rollup co-located Vite's __vitePreload helper into vendor-pdf, so
 *      the entry statically imported the whole PDF stack just to reach a
 *      20-line helper. The fix pins that helper into vendor-state (see
 *      vite.config.js). A byte budget on the closure ratchets that shut.
 *   3. index.html does not emit a <link rel="modulepreload"> hint for
 *      vendor-pdf (secondary — a preload hint can only *add* a fetch for
 *      a chunk that's already reachable; the static-closure check above
 *      is what proves the chunk isn't reachable at all).
 *   4. The components that export PDFs use dynamic `import()` (source
 *      contract — survives source refactors even without a build).
 *
 * Contracts 1–3 read the built dist/ output and run only when dist/
 * exists (i.e. after `npm run build`); CI runs this after the build
 * step. Contract 4 runs against source and needs no build.
 */

import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve, join, dirname, relative } from 'node:path';
// The eager first-paint module graph, read from vite.config.js's OWN derivation
// (never a replica — see the WEAVE ST-2 surface-law block at the foot).
import { EAGER_FIRST_PAINT_MODULES } from '../../vite.config.js';
import {
  brotliCompressSync,
  constants as zlibConstants,
  gzipSync,
} from 'node:zlib';

const distDir = resolve(process.cwd(), 'dist');
const assetsDir = join(distDir, 'assets');
const distExists = existsSync(distDir) && existsSync(assetsDir);

// ── STALE-DIST POLICY (scripts-build-ci-2 / test-gate-honesty-1) ─────────────
// `npm run check` runs `test` BEFORE `build`, so during the plain test phase the
// dist/ on disk PREDATES the current tree (or is absent). A dist-READING contract
// that runs then measures the PREVIOUS build — a stale-dist false red (or, worse,
// a false GREEN that lets a regression ride, exactly how W-F0..F6 first-paint
// growth rode +293 B under a vacuous ratchet, documented below). The cure, first
// applied to townMapLazy's presence half and now the house idiom across tests/build/:
//   • PRESENCE / SIZE / BUDGET assertions (the chunk exists, is large enough, the
//     first-paint closure is under budget) READ the fresh build's bytes and are
//     gated on VERIFY_DIST — they run ONLY in the post-build `npm run verify:dist`
//     re-run (VERIFY_DIST=1, after `npm run build`), never in the pre-build phase.
//   • ABSENCE assertions (X is NOT in the entry closure / not preloaded) stay
//     UNGATED (runIf(distExists) only): a stale dist can only UNDER-report absence
//     (a newly-added eager edge is missing from the old dist ⇒ at worst a false
//     PASS pre-build), which the post-build VERIFY_DIST re-run then catches — an
//     absence check never false-REDS on a stale dist, so gating it would only lose
//     coverage. The anti-vacuity `it` below makes VERIFY_DIST=1 + missing dist a
//     HARD failure, so the gated halves can never count green having measured nothing.
const requireDistRead = process.env.VERIFY_DIST === '1';

/** Every `.js`/`.jsx` file under `dir` (the guidance notes sentinel's world, read from the tree). */
function walkSourceFiles(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walkSourceFiles(p, out);
    else if (/\.(js|jsx)$/.test(entry)) out.push(p);
  }
  return out;
}

// ── First-paint static-closure byte budget ──────────────────────────────────
// The entry's transitive static import closure is everything the browser is
// forced to download before it can paint. Measured after the KERNEL + ENGINE-
// CORE split that lifted the 656 kB engine chunk out of first paint
// (2026-07-09, `npm run build`):
//
//   data          438,161   +  index(entry)  516,565
//   engine-core   107,802   +  vendor-icons   30,041
//   kernel          8,852   +  vendor-react  193,160
//   vendor-state   17,031
//   ──────────────────────────────────────────────────
//   MEASURED TOTAL: 1,311,612 raw bytes (~1.25 MB)  —  7 files
//
// This was 1,825,278 (+ the 655,647 engine chunk) before the split. What moved:
//   • The seeded-PRNG seam (prng.js + rngContext.js) became src/kernel/ — a
//     tiny (~9 kB) first-paint chunk that the createPRNG edge (domain/events/
//     mutate) now resolves to instead of the engine chunk.
//   • The entry-reachable generator SPINE (structuralValidator,
//     crossSettlementConflicts, stepMetadata + helpers/priorityHelpers/
//     institutionProbability/neighbourGenerator) AND the domain vocabulary the
//     generators lean on (the ENGINE_SHARED_DOMAIN closure — trace, schema,
//     magicFilter, deterministicSort, clock, corruption, faction*, …) split
//     into the small (~108 kB) 'engine-core' chunk. Rollup used to co-locate
//     that shared domain into the 656 kB engine chunk, which is precisely why
//     the entry statically imported engine before this change.
//   • buildThreatAssessment moved to a pure domain leaf
//     (domain/display/threatAssessment.js), cutting the defense-display edge.
//   • stressTypes.js (now pure data) moved engine→data.
//
// The 656 kB engine chunk is now ABSENT from this closure (asserted below) and
// is fetched lazily on first Generate. vendor-pdf (1.85 MB / 616 kB gz) is
// likewise absent. The ceiling below is measured + ~5% headroom, and is a
// monotone ratchet: it should only ever move DOWN as more is made lazy, never
// up without a deliberate, documented reason. If this fails high, something
// re-entered the static graph — very likely a NEW eager store/domain/first-
// paint-UI static import of a heavy generator (which would drag the engine
// chunk back in). Check the closure listing the test prints and route the
// offending edge through kernel / engine-core / a leaf instead.
//
// (2026-07-10, W2b — the ceiling HOLDS at the pre-W2b 1,377,000 because the
// sim-applier leaf extraction absorbed the wave's eager cost.) The events wave
// added SHIFT_TIER / IMPOSE_CULT / APPLY_STRESSOR-souring to the event-mutation
// vocabulary (domain/events/mutateEntities.js + mutateWorld.js, statically
// reachable from the eager store via mutate.js). Their handlers reuse the landed
// sim's single-source appliers, which initially dragged the fat sim modules
// (+~83 kB min) into this closure. Fixed by the mandated leaf extraction (the
// domain/deityConstants.js pattern):
//   worldPulse/tierOutcomeApply.js    — applyTierOutcomeToSettlement + its
//     catalog helpers (imports only institutionalCatalog, data/constants, and
//     the stablePart slug leaf); tierResourceDynamics.js re-exports verbatim.
//   worldPulse/cultImpositionApply.js — reconcileCultImposition + nicheOf/
//     capacityForTier/deityRankStrength + the SLOTS_BY_TIER and
//     DEITY_RANK_STRENGTH tables (zero imports); religionState.js and
//     pantheon.js re-export / fold them back.
//   worldPulse/stablePart.js          — the id-slug (zero imports); worldState.js
//     re-exports it, so the eager applier mints byte-identical institution ids.
// The heavy evaluation machinery (worldState, simulationRules, resourceTaxonomy,
// goodsCatalog, pantheon, relationshipState, canonicalAccessors, supplyChainData)
// stays lazy — the 514 kB engine chunk is asserted ABSENT above. Remaining W2b
// additions that legitimately ride first paint: the event handlers themselves,
// warStressorTypes (zero imports) + canonicalRelationship (import-free, ~7 kB —
// small APPLY_STRESSOR vocabulary leaves, NOT worth their own split), plus
// institutionClassify, deityConstants, the causalState 16-variable growth, and
// the npcData trait tables. NET: MEASURED 1,368,015 raw bytes (7 chunks)
// post-extraction — up ~56 kB from the 2026-07-09 pre-W2b 1,311,612 (the legit
// additions above), but still UNDER the pre-W2b 1,377,000 ceiling, which is
// therefore RESTORED UNCHANGED: W2b lands net-zero against the first-paint
// budget. If this fails high, the extraction leaked or a new eager heavy edge
// re-entered — read the closure listing the test prints and route it through
// kernel / engine-core / a leaf.
// (2026-07-10, W2b-r + 4a) 1,377,000 -> 1,382,000: wave 4a's deity store mounts
// (+~9 KB entry) consumed the extraction headroom (HEAD measured 1,377,320 on a
// clean build — the 4a gate passed at the ceiling's jitter margin), and W2b-r's
// three event-registry entries add 2,742 B of composer-facing copy
// (SET_PRIMARY_DEITY / IMPOSE_CULT / SHIFT_TIER — canonical descriptions, same
// shape as every existing entry). Measured 1,380,062; +~2 KB headroom only.
// RATCHET-DOWN PATH (wave 5): evaluate code-splitting EVENT_REGISTRY's narrate/
// description prose out of first paint (the validation path needs only the type
// table); then return toward ~1,370,000.
// (2026-07-10, 4b/4c) 1,382,000 -> 1,400,000: the single-source copy registry
// (en.js 676 -> 1,245 lines, owner-ratified consolidation) rides the first-paint
// data chunk; 4b's gate measured green but HEAD then measured 1,398,495 — the
// SECOND measurement instability at this ceiling tonight (see 4a jitter note).
// 4c NET-REDUCED the closure to 1,395,755 (lazy HomeLanding/PostGenCoach/DEV
// panels/CampaignSyncBanner). RATCHET-DOWN PATH (4h/wave 5): (a) namespace-level
// lazy segmentation of the copy registry (deep-surface namespaces load with
// their surfaces), (b) the registry-prose code-split from the W2b-r note,
// (c) make this measurement deterministic — investigate chunk-assembly
// nondeterminism before trusting sub-kilobyte margins again.
// (2026-07-10, 4d) 1,400,000 -> 1,410,000 — ONE allowance for the remaining
// wave-4 boot-graph dribble (4d's auth bridge measured 1,402,172; third
// pass-then-fail at this ceiling tonight). NO further per-wave bumps: wave 5
// owns the reduction program — registry-prose split, copy-namespace
// segmentation, measurement determinization — and ratchets DOWN from here.
// (2026-07-10, 4g) ceiling HOLDS at 1,410,000, and 4g BUYS headroom back. The
// share loop's seo.js additions (per-route OG/Twitter image trio + the site
// WebSite/SoftwareApplication JSON-LD) rode the eager entry and pushed the
// closure to 1,412,642 (OVER). Two moves absorbed it and then some:
//   • the map-only lucide split — icons imported ONLY by src/components/map/**
//     (20 of them) now ride a lazy 'vendor-icons-map' chunk, shrinking the
//     first-paint vendor-icons chunk 31,750 -> 27,751 (see vite.config
//     computeMapOnlyLucideIcons); and
//   • the per-shared-dossier head enricher (setSharedDossierMeta) moved to the
//     lazy lib/seoDossier.js so only the gallery surface pays for it, not the
//     entry.
// NET MEASURED 1,407,4xx (`npm run build`) — back UNDER the ceiling (~2.6 kB
// headroom) with the icon split's margin restored. If this fails high, re-measure the closure
// listing the test prints; the map split can only ever move MAP-EXCLUSIVE icons
// out (safety invariant enforced by tests/build/iconChunkSplit.test.js).
//
// ── (wave 5b) MEASUREMENT-DETERMINISM ROOT CAUSE ────────────────────────────
// The "pass-then-fail at the jitter margin" incidents above (4a/4b/4d) read as
// build NON-DETERMINISM. Wave 5b investigated it empirically: two BACK-TO-BACK
// `npm run build`s of the SAME tree produce a BYTE-IDENTICAL closure (1,407,359
// across the same 7 chunks — data / index / engine-core / vendor-react /
// vendor-icons / vendor-state / kernel). So within a fixed tree + toolchain the
// measurement is DETERMINISTIC. The historical "instability" was NOT same-tree
// chunk-assembly jitter — it was (1) cross-COMMIT first-paint growth (the gate
// ran on commit A; a later HEAD measured higher because it genuinely added
// first-paint code) and (2) the residual cross-ENVIRONMENT risk (CI's Node/OS
// vs a dev machine can shift Rollup output a few hundred bytes) — both hiding
// behind a sub-3 kB margin. That margin, not nondeterminism, is what made the
// gate look flaky.
//
// Consequence for the ratchet: this budget is deliberately NOT tightened here.
// The wave-5 reduction program's ratchet-DOWN to ≤1,377,000 is CONTINGENT on
// first SHRINKING the closure — (a) code-splitting EVENT_REGISTRY narrate/
// description prose out of first paint, (b) namespace-level lazy segmentation of
// the copy registry (deep-surface namespaces load with their surfaces). Those
// are large refactors of the domain event registry + the copy loader seam that
// risk golden byte-identity and were held for a dedicated, verifiable pass (the
// exact seams are mapped: registry.js EventSpec prose vs the eager store→
// eventPipeline/batch validation path; en.js's account/auth/pricing/gallery/
// moments/valueLadder/aboutLiving namespaces). Tightening the 2.6 kB margin
// WITHOUT that closure reduction would only re-create the pass-then-fail bumps
// this wave exists to end, so the budget HOLDS at 1,410,000 until the closure
// itself comes down. Monotone-down thereafter; never raise.
// (2026-07-11, W-F7 landing) 1,410,000 -> 1,411,000: a +293 B overage, pre-existing
// relative to W-F7 (byte-identical with all W-F7 src stashed).
// ROOT-CAUSE CORRECTION (2026-07-11 post-landing forensics): NOT dependency drift.
// A fresh `npm ci` from the committed lockfile rebuilds to 1,410,293 byte-for-byte
// (runtime deps in the lock are unchanged since Jun 16 — the only later lock change
// added `sharp`, a devDependency), and an isolated-worktree per-wave bisect shows
// deterministic COMMITTED-SOURCE growth from the wave-5b baseline 1,407,359:
//   +463 (W-F0/F1)  +506 (W-F2)  +160 (W-F3)  +420 (W-F4a)  +595 (W-F5)
//   +790 (W-F6, crosses 1,410,000)  = +2,934 total
// — ordinary eager-surface accretion of the Phase 4 faith waves eating the 2.6 kB
// wave-5b margin. It rode green gates because the ratchet was VACUOUS at gate time:
// `npm run check` ran `test` BEFORE `build`, so this suite measured the PREVIOUS
// run's dist (W-F6's gate measured the W-F5.5 closure, 1,409,503 — under budget),
// and this chain's ci.yml lost the post-build VERIFY_DIST=1 re-run in the
// reconciliation (master's a50efa2e chain had it; the merged ci.yml did not).
// Both gates are now fixed: `check` chains `npm run verify:dist` after its build,
// and ci.yml re-runs tests/build/ post-build. ONE growth allowance — and note the
// remaining margin is a razor 707 B while cross-environment Rollup output can shift
// a few hundred bytes, so the reduction program is load-bearing, not aspirational:
// (registry-prose split + copy-namespace segmentation, seams mapped since wave 5b)
// remains FORMALLY SCHEDULED as its own wave before Phase 5 and ratchets DOWN
// from here.
//
// REUNIFICATION ALLOWANCE (2026-07-11, owner-approved): raised 1,411,000 → 1,440,000
// for the Phase-5 reunification's Gallery-import (W4c) + dossier Substrate/Magic/
// War&Faith tabs (W4e). The overage is NOT their own code (all lazy) — it is shared
// dossier/war read-models (dossierViewModel, warStatus, causalState — the latter an
// engine module that cannot leave first paint) that Rollup HOISTS into the entry once
// the new lazy surfaces add importers, against a ratchet HEAD had already pinned to a
// 163 B margin. normalizeSettlement was made lazy first (−2.1 kB, deterministic;
// settlement-normalize chunk).
//
// W4h EXTENSION (2026-07-11): raised 1,440,000 → 1,441,000. The domain-display
// read-models (armyStrength/tradePressure/visibilityAudit) are imported by TWO lazy
// surfaces — the PDF Faith&War chapter AND AdminSimTuningPanel — so Rollup hoists ~440 B
// of the shared closure toward the entry (HEAD 1,439,584 → 1,440,024, 24 B over). SAME
// mechanism as W4c/W4e above. A manualChunks pin was tried and REVERTED: pinning the 3
// leaf files co-located their engine-core-shared transitive deps into the pinned chunk,
// which first-paint (vendor-state) then imports — pulling ~26 kB IN, strictly worse. The
// real read-model code adds 0 first-paint bytes (verified: entry chunk has zero W4h
// string-fingerprints). +1,000 covers the 440 B hoist with cross-env Rollup drift margin.
//
// The FIRST-PAINT REDUCTION PROGRAM is now HIGH-priority and must ratchet this back DOWN:
// pin the dossier/war read-model closure lazy where it is not engine-shared (a finer
// split than the leaf-pin that failed here — the deps must move too), and revisit the
// eager store slices. Build is deterministic (byte-identical across runs), so this
// ceiling is stable, not flaky.
//
// ── (2026-07-12, FP-1) THE REDUCTION PROGRAM LANDED: 1,441,000 → 1,256,000 ──
// Baseline measured 1,440,968 (32 B headroom); five seams, measured one at a
// time (`npm run build` + this closure BFS after each), every change kept only
// on a measured reduction:
//   • copy-namespace segmentation  −38,195 → 1,402,773. App.jsx was the ONLY
//     eager copy consumer and read ONLY footer.* — it now imports the eagerly
//     segmented copy/footer.js (local t(), same semantics), so copy/index.js +
//     the whole en.js registry ride lazy chunks. en.js spreads footer back in;
//     the full tree stays single-sourced for tests/linter.
//   • registry-prose split         −7,978 → 1,394,795. EVENT_REGISTRY's 38
//     description/targetPrompt strings (composer-only prose) moved to
//     domain/events/registryProse.js; registryFull.js folds them back onto the
//     same spec objects and the composer surfaces import THAT. The eager
//     pipeline (label/requiresTarget/stateDeltas/narrate) is untouched.
//   • dossier read-model split     −33,487 → 1,361,308. deriveExportPosture —
//     the ONE display derivation the eager deriveSystemState needs — extracted
//     to the dependency-free leaf domain/display/exportPosture.js (re-exported
//     by dossierViewModel). That cut the eager edge into dossierViewModel →
//     magicProfile → capacityModel (~80 kB source). This is the FINER split
//     W4h's failed leaf-pin pointed at: move the function, not the chunk pin;
//     causalState (ENGINE-SHARED) untouched.
//   • data-chunk split             −86,440 → 1,274,868. The single 'data'
//     chunk carried EVERY src/data table into first paint. vite.config now
//     derives the eager module graph (CHUNK-level: main.jsx graph + engine-
//     core spine + ENGINE_SHARED_DOMAIN + kernel + data-routed libs — a static
//     edge from any eager chunk would drag a lazy chunk back in) and routes
//     only eager-reachable tables into 'data'; the rest (namingData,
//     historyData, sample*, …) ride the new lazy 'data-lazy' chunk (~86 kB,
//     zero static imports).
//   • icon split, graph-derived    −20,898 → 1,253,970. vendor-icons now keeps
//     ONLY icons the eager module graph imports (9 at landing); the old
//     five-dir LAZY_ICON_DIRS list is retired and every other icon rides
//     vendor-icons-lazy / vendor-icons-map. iconChunkSplit.test.js's size
//     clause updated for the flipped relation (the eager chunk may now be
//     smaller than the map chunk — that is the point).
// NOT DONE, deliberately: the eager store slices (settlementSlice/aiSlice/
// campaign*) stay eager — the store is a monolithic 15-slice create() with no
// lazy-registration pattern; inventing one was out of the wave's fence
// (STOP-AND-REPORT filed). The store's event-mutation domain vocabulary
// (stressors/mutate*/region — W2b-blessed) rides with it.
// MEASURED 1,253,970 (7 chunks: data / engine-core / index / kernel /
// vendor-icons / vendor-react / vendor-state), byte-identical across
// back-to-back builds. Ceiling = measured + ~2 kB cross-env Rollup margin.
// Monotone ratchet: DOWN only, never up without a deliberate, documented
// owner-approved reason.
//
// ── (2026-07-12, FP-R) SPATIAL LEDGER CONSOLIDATION: 1,256,000 → 1,255,985 ──
// The five Phase 5.5 spatial mover ledgers (spatialArrivals, rumorLedgers,
// beliefMaps, embattlement, supplyShipments) each used to be its OWN top-level
// worldState key, enumerated as a string literal in the EAGER
// CONDITIONAL_LEDGER_KEYS array (worldState.js) — so each new mover ledger cost
// ~13-18 first-paint bytes and the array had only 17 B of headroom left, too
// little for the remaining movers M4-M10. They now nest under ONE conditional
// key, `worldState.spatialLedgers`, so the eager array carries a single name for
// the whole family and a NEW mover ledger costs ZERO first-paint bytes (it nests
// via the distanceRead.js setSpatialLedger accessor — no eager-array touch). The
// namespace is deep-cloned/dropped-when-empty exactly as the five keys were, so
// every dormant golden stays byte-identical (no fixture carries any of the five).
// Pure refactor: the accessors live in the existing lazy distanceRead.js chunk
// (the sibling of activeSpatialDigest), so NO new chunk / preload-manifest entry
// was minted — an earlier attempt that put them in a fresh module leaked ~37 B
// into the entry's __vitePreload map and undershot the reclaim (net −16 B); the
// distanceRead home recovers the full reclaim.
// MEASURED 1,255,921 (same 7 chunks), a 62 B reclaim from the pre-wave 1,255,983.
// Budget lowered 1,256,000 → 1,255,985 — locking in the reclaim while RESERVING a
// RATCHETED DOWN 2026-07-14 (1,255,985 → 1,216,350) after FP-G1: the stressors
// leaf split took the heavy evaluation machinery (stressors/stressorDynamics/
// stressorGates/foodStockpile, −51,655 B minified) out of first paint — the four
// eager consumers only ever used the light catalog surface. Measured closure at
// the ratchet: 1,216,273 (unified post-merge tip); ~77 B working margin keeps the
// house anti-brittleness posture (a Rollup chunk-graph artifact once cost +49 B).
// History: 1,441,000 → 1,256,000 (FP-1) → 1,255,985 (FP-R) → 1,216,350 (FP-G1)
// → 1,214,050 (FP-G2, 2026-07-14: the coup-contest leaf split — the contest model's
// only consumers were lazy tick modules; −2,180 B; measured 1,213,967, ~83 B margin)
// → 1,215,520 (A1-FP, 2026-07-14: the analytics transport eager-leaf/lazy-flush split
// reclaimed 2,281 B — MORE than the A1 v2-core's +1,451 B — so the wave landed net
// −830 B; measured closure 1,215,443, ~77 B working margin per house posture).
// → 1,121,903 (2026-07-15: RATCHET #9 at the W-COMPOSER-2 window close — THE REALM LIFT
// lands NET-NEGATIVE on first paint. The composer threaded only +2,500 B eager (store
// actions stageRealmVerb/updateQueuedEvent + operationRegistry rows + queueRefusalNews; the
// manifest/arms/forecast/prose/UI all lazy — the single force-as-proposal lane made the
// 14-verb lift ~5× cheaper than the per-verb precedent). Funded by FP-G7's engine-core
// over-inclusion trim: the derived ENGINE_SHARED_DOMAIN closure conservatively routed 4
// generator-only/lazy-only leaves (customCategories, magicFilter, resolveTerrain,
// region/foldTradeCategories) into eager engine-core; excised to ride the lazy engine chunk
// → −3,260 B (formatNumber DELIBERATELY LEFT IN — its ~27 lazy consumers risk shared-chunk
// churn, and the 4 sufficed). Measured closure 1,121,818 (7 files) + 85 house margin — BELOW
// the pre-composer 1,122,578: the eager-threading wave shrank first paint. Prior line:
// → 1,122,663 (2026-07-15: RATCHET #8 at the W-UPSWING window close — FP-G6 + W-UPSWING
// integrated together. FP-G6 found the ~24KB NPC-secret STRESS_INSTITUTION_EFFECTS table
// riding first paint on a single helpers.js pass-through re-export (sole real consumer =
// the lazy npcGenerator) → stressInstitutionEffects.js data-lazy leaf, −21,664 B. W-UPSWING
// threaded +948 B eager (the condition-archetype catalog — the :714 promoted-conditions
// hazard makes it structurally eager); everything else (upswingKernel, calamity bucket,
// motive terms) rides lazy. Measured closure at the close: 1,122,578 (7 files) + 85 house
// margin. Prior line:
// → 1,142,580 (2026-07-15: RATCHET #7 at the SM-3 window close — FP-G5 + SM-3 + W-GUIDE-1
// integrated together per the window-close law. FP-G5 found resourceData.js co-hauling the
// lazy-only RESOURCE_CHAINS + INDUSTRY_WATER_NEEDS tables eager → resourceChains.js
// data-lazy leaf, −7,006 B. SM-3's applyMapEdit persist action threaded +~460 B eager (the
// only store-side cost of map editing; reclaim-first honored — no raise). W-GUIDE-1 landed
// zero-eager-plus-deletions (PostGenCoach/ActionRail out). Measured closure at the close:
// 1,142,495 (7 files) + 85 house margin. Prior line:
// → 1,149,256 (2026-07-15: RATCHET #6 at the doctrine-block window close. FP-G4 found
// economicData.js dragging the 21KB TRADE_DEPENDENCY_NEEDS raw-material table eager to
// serve a 9KB finished-goods classifier → finishedGoodsCategory leaf, −12,730 B. Measured
// closure 1,149,172 + 84 house margin. Prior owner-blessed floor (1,214,050) honored by
// ~65 KB.  Prior line: → 1,161,902 (2026-07-15: SEQUENCING CORRECTION, JUDGMENT vetoable — the FP-G3
// ratchet to 1,161,810 fired MID-integration-window while the three-wave peace stack
// was known-incoming; the stack's real eager cost was +92 B of functional ledger state.
// Law clarified: ratchets bind at integration-window CLOSE. Post-merge measured
// 1,161,818 + 84 house margin. The owner-blessed floor this stretch replaced was
// 1,214,050 — every owner-signed boundary is honored by ~52 KB. Prior line:
// → 1,161,810 (FP-G3 + THE GENEROSITY VERBS, 2026-07-15 — reclaim-then-thread):
//   • the npcData split RECLAIMED −51,957 B: domain/corruption.js (EAGER, an
//     ENGINE_SHARED_DOMAIN member) was the SOLE eager importer of the 64 kB (minified)
//     data/npcData.js, reading ONLY the small TRAIT_ALIGNMENT map. TRAIT_ALIGNMENT +
//     TRAIT_AGGRESSION moved to the zero-import leaf data/npcTraitWeights.js (npcData.js
//     re-exports verbatim — byte-identical data), so npcData.js left first paint entirely
//     (closure 1,210,333 → 1,158,376).
//   • the FORCE_RELIEF / OFFER_CREDIT counterpart DM-verbs then THREADED +3,350 B eager
//     (registry lean-specs + mutateWorld handlers + the generosityGate leaf + dispatch/
//     batch/undo rows; prose + manifest ride the lazy side per the registryProse idiom;
//     closure 1,158,376 → 1,161,726) — the reclaim paid for the verbs ~15× over, NET
//     −48,607 B vs the pre-wave 1,210,333. Budget 1,214,050 → 1,161,810 (measured
//     1,161,726 + ~84 B house margin). No behavior shift; goldens byte-identical.
// → 1,066,400 (RATCHET #10 — FP-G8 + the W-R2-INTENT thread, 2026-07-16,
//   reclaim-then-thread at program scale):
//   • FP-G8 RECLAIMED −60,906 B via two engine-core over-inclusion trims (the
//     stale generator-spine eager pin — checkDraftEdit, its sole first-paint
//     consumer, went lazy waves ago — plus the settlement.schema.js leaf excise;
//     vite.config.js only, goldens byte-identical; closure 1,121,942 → 1,061,036).
//   • W-R2-INTENT then THREADED +2,796 B eager (eight intent-trust store fixes:
//     typed refusal surfacing, outbox column-set ordering, pause-window guards,
//     the placement gate, delete/rename persistence — all synchronous test-pinned
//     control flow, proven irreducible by the trim census; closure → 1,063,832).
//   • Budget 1,121,903 → 1,066,400 = measured 1,063,832 + ~2,568 B DELIBERATE
//     funded headroom for the recorded budget-blocked queue: the persist-gap
//     satellite (+596 B, §10.4, blocked since 2026-07-14), W2 feed-retention
//     (+363 B, round-21), W-R2-DEPTH (~100 B), and slack. The reclaim paid for
//     the whole queue ~15× over; NET −55,503 B vs the pre-G8 1,121,942.
// Monotone-down only; raises are owner-signed, never incidental.
// ── (2026-07-16, FP-G9) MASTER-MERGE RECLAIM — budget HOLDS at 1,066,400 ──
// The master-merge fold-in (claude/master-merge-r1) adopted master's entity-link
// consumer layer (EntityLink/DossierEntityContext/useNavigateToEntity + the
// focusedEntity uiSlice) and W6's ported store fixes — legitimate features RATCHET
// #10's budget never funded. The folded tree measured 1,069,872 (+3,472 OVER). FP-G9
// RECLAIMED 6,456 B with ONE behavior-neutral move: the eager store (mapSlice) pulled
// computeRoadEdges (+ its supplyChains dep, ~19 KB source) into first paint via a
// static import, used there ONLY for the fire-and-forget MAP_ROUTE_DRAWN analytics —
// never for state. Dynamic-imported at the call site (the settlementSlice loadEngine
// idiom); roadNetwork + supplyChains now ride the lazy map chunk (the lazy WorldMap/
// RoadsLayer surfaces already import computeRoadEdges directly). The sole observable
// shift is analytics timing (MAP_ROUTE_DRAWN fires one microtask later; the placement,
// its gate return, and MAP_PLACEMENT_ADDED all stay synchronous). Measured closure
// 1,063,416 (7 files, index 519,514 → 513,058) — GREEN with 2,984 B margin, which
// restores RATCHET #10's reserved budget-blocked-queue headroom (persist-gap +596,
// W2 feed-retention +363, W-R2-DEPTH ~100, slack). The budget is DELIBERATELY NOT
// lowered: dropping it would consume that reserved, owner-funded headroom. Goldens
// byte-identical (no lit-path change). Monotone-down only; raises owner-signed.
// RATCHET #11 (2026-07-17, FP-G10 fold): 1,066,400 -> 1,040,000. FP-G10 reclaimed
// -33,803 B (the SUPPLY_CHAIN_NEEDS table's sole eager importer severed; closure
// 1,065,000 -> 1,031,197). ~8.8KB headroom deliberately retained to fund the remaining
// build-out waves' honest registration costs (S3-S6, gallery phase 2, content); the
// FINAL tightening happens at the composite gate. Monotone-down per the constitution.
// (2026-07-21, C5 claims-parity note on the line above): the retained headroom did
// its funded job — the S/V/C build-out landed and the review composite measures
// 1,039,975 (`npm run build` on this lineage), 25 B under budget. The "~8.8KB
// headroom" is GONE (spent on exactly what it was retained for), and the remaining
// margin sits BELOW the ~85 B house working margin — so the composite-gate FINAL
// tightening now has nothing to cut: at promotion the owner either lands a reclaim
// first or re-pins budget = measured + ~85 B house margin then. Until promotion,
// treat eager Δ as HARD-ZERO for every remaining lane. Monotone-down unchanged;
// raises stay owner-signed.
//
// ── (2026-08-01, THE WAVE RECLAIM) BUDGET UNCHANGED AT 1,040,000; RED CLEARED ──
// The build waves D (CREATE_ROUTE) / F (gathered adjudication) / G (autoplacement)
// / J1 + H1 (engine ledgers) drove this ratchet RED: MEASURED 1,056,635, i.e. 16,635
// OVER, against a pre-wave 1,035,454. The budget was NOT raised (it is owner-signed
// and the C5 note above already spent the last of its headroom); the closure was
// brought back down. Two measured moves, one at a time, `npm run build` + this BFS
// after each:
//   • WAVE-D SEAM REPAIR  1,056,635 -> 1,045,523 (-11,112). domain/events/mutate.js
//     is reached statically from the store, so its MUTATION_HANDLERS table is EAGER.
//     Wave D's CREATE_ROUTE handler imported the deterministic edge id from
//     roads/userRoutes.js, which statically imports spatial/distanceRead.js — the
//     53 kB frozen-digest reader whose own docblock states it "never reaches first
//     paint". One three-line function pulled the whole derivation plus the digest
//     reader into the critical path. Cured with the house leaf extraction (move the
//     FUNCTION, not the chunk pin — the stablePart / exportPosture idiom):
//     roads/userRouteIdentity.js carries orderedRouteEndpoints + userRouteEdgeId with
//     ZERO imports, roads/userRoutes.js re-exports them verbatim so no consumer or
//     test moved, and the eager handler imports the leaf. The eager module graph
//     drops userRoutes.js AND distanceRead.js; index 602,063 -> 590,951.
//     @enforced-by tests/build/userRouteIdentityLeaf.test.js (5 layers: the leaf's
//     zero-imports contract, the handler's anchored-negative import site, a
//     main.jsx source-graph exclusion, dist absence of the derivation, and dist
//     PRESENCE of the eager handler — the pair that keeps the absence non-vacuous).
//   • FP-G16 ESD OVER-INCLUSION TRIM  1,045,523 -> 1,020,590 (-24,933). The
//     conservative generator-domain derivation routed domain/cultureProfiles.js — a
//     466-byte re-export BOUNDARY — into eager engine-core because three generators
//     import it; being an eager-graph member, it then dragged its 33 kB governed
//     corpus (data/cultureProfiles.js) into the eager 'data' chunk through the
//     derived EAGER_DATA classifier. MEASURED: no module in the true first-paint
//     graph reaches either file (every importer is the lazy engine or a lazy surface
//     — ConfigurationPanel, new/dailyLifeLogic). Excised from ENGINE_SHARED_DOMAIN
//     and pinned to engine-core-lazy — pinned, not orphaned, because an unpinned
//     excision co-locates into the big `engine` chunk (the FP-G11 formatNumber
//     incident) and makes those two UI surfaces fetch the whole generator. Placement
//     only: zero source modules changed, generator-golden-master unchanged.
//     data 125,804 -> 100,868. @enforced-by tests/build/cultureProfilesLazy.test.js.
// MEASURED 1,020,590 across the same 8 chunks — 19,410 B under the ceiling. The
// budget is DELIBERATELY LEFT AT 1,040,000 rather than re-pinned to measured + the
// ~85 B house margin: tightening it is the composite-gate/owner move the C5 note
// reserves, and this margin is what the remaining build waves' honest registration
// costs have to spend. Monotone-down unchanged; raises stay owner-signed.
// RAISE 1,040,000 -> 1,042,000 (OWNER-RATIFIED 2026-08-31, the DENS landing): the
// TE-DENSITY-1 consist is the declared cost — the density pulse seam and its shared
// vocabulary leaves (domain/density/*, eager engine-core members by the ESD
// derivation) spent the reserved margin exactly as this note anticipated honest
// registration costs would. MEASURED at the ratification: 1,041,284 across the
// closure, T12's tip green on this row, so the whole delta is the train's own.
// Monotone-down and owner-signed discipline unchanged.
//
// ── RAISE 1,042,000 -> 1,047,000 (OWNER-RATIFIED 2026-09-01, the SUBSTRATE COUPLING) ──
// THE DECLARED COST IS THE CHARACTER/FAITH SUBSTRATE'S GENUINELY-EAGER REMAINDER, AND
// "REMAINDER" IS THE LOAD-BEARING WORD: this is what is left AFTER two extractions, not
// the landing's raw overrun. The coupling measured 1,054,284 at its tip (+12,284), and
// the +12,656 against its base decomposed as 10,535 B of newly-eager modules, 1,974 B of
// growth inside already-eager ones, and 147 B of corruption.js in engine-core.
//   • REC-1 (-7,234) moved the faith causal binding — the channel→variable register, the
//     total reader, the lift and CAUSAL_SWING — into the zero-import leaf
//     worldPulse/faithChannelBindings.js, so the EAGER causalState.js stopped dragging
//     the field kernel AND worldPulse/piety.js (28,584 B, lazy since it was written).
//   • REC-2 (-681) did the same for domain/deityCommitEmbed.js, so the EAGER mutation
//     router stopped dragging deitySnapshot.js's authoring and restore halves.
//   • ⛔ NEITHER WAS CURABLE BY PLACEMENT, and that was proved by execution rather than
//     by citing FP-G17: pinning the newly-eager modules to a dedicated lazy chunk made
//     the closure 291 B WORSE, because an eager importer re-parents its own lazy chunk.
//     A genuinely-eager static edge admits only the WAVE-D cure — move the FUNCTION.
// What remains is registration cost no extraction can remove: the two leaves' own bytes,
// causalState's new deriver, mutateEntities' two new call sites, the store helpers, and
// corruption.js. MEASURED at the ratification: 1,046,369 across the same 8 chunks —
// 631 B under this ceiling, i.e. this raise funds the remainder and nothing else.
//
// ⛔⛔ THE UNRELATED RECLAIM WAS REFUSED, AND THAT REFUSAL IS WHY THIS IS A RAISE RATHER
// THAN A GREEN ROW. Wave 5 measured a 12-member ENGINE_SHARED_DOMAIN reclaim worth
// -26,546 B that would have cleared this budget in one placement-only commit, honest by
// the FP-G16 bar. It was refused because ESD is byte-identical base-to-tip: those holes
// pre-date this coupling by many landings, and spending them to absorb this landing's
// honest +12,656 would bank a baseline in which the overrun never happened — a gate that
// goes green on someone else's headroom has measured nothing. It is chartered separately
// as REC-3, each member still owing its own semantic pin (the FP-G11 law), and it is the
// owner's move, not a lane's. Monotone-down and owner-signed discipline unchanged.
//
// ── RAISE 1,047,000 -> 1,048,000 (OWNER-RATIFIED 2026-09-01, T13 TRANS — ledger §880.8) ──
// THE DECLARED COST IS THE DETERMINISTIC TRANSCENDENTAL KERNEL'S TWO GENUINELY-EAGER CALL
// SITES, AND "TWO" IS THE LOAD-BEARING WORD: of the 42 census sites remaining at this tip
// only these two sit in the first-paint graph, so this raise funds the WHOLE T13 wiring,
// not a sample of it. Both are in the settlement slice's own mutation layer, reached by
// static edges from main.jsx (traced with this config's own edge reader, ESD seeding
// removed, dynamic `import()` excluded):
//   • relationships/canonicalRelationship.js:230 — Math.log10 in the pop-tier score;
//     main.jsx -> store/index.js -> settlementSlice.js -> events/mutate.js ->
//     events/mutateWorld.js -> canonicalRelationship.js, 5 hops.
//   • domain/corruption.js:532 — Math.exp in the saturating guild grip; the same chain
//     through events/mutateEntities.js, 4 hops.
// ⛔ NEITHER WAS CURABLE BY EXCISION, and that was proved by EXECUTION rather than by
// citing FP-G7/FP-G11: both modules were added to ENGINE_SHARED_DOMAIN_EXCISIONS and the
// eager set re-derived with the config's OWN derivation — eager modules 264, UNCHANGED,
// and both STILL EAGER. They are not conservative ESD over-inclusion; they are genuinely
// first-paint-reachable, and excising them would put reachable modules on the excision
// list that tests/build/engineChunkLazy.test.js (FP-G17) exists to catch.
// "REMAINDER" IS THE OTHER LOAD-BEARING WORD — two cures were already spent before this ask:
//   • Car 1b routed detMath.js into its OWN LAZY chunk instead of the eager `kernel` chunk
//     (the settlement-normalize precedent), which is why the eager `kernel` chunk and the
//     lazy `engine` chunk are BYTE-IDENTICAL under full wiring.
//   • Car 1c's byte diet took the eager det-math core 1,188 B -> 823 B: **-321 B of closure
//     at ZERO precision cost**, every family's achieved error unchanged TO THE DIGIT
//     (exp2Det 1.96e-16, log2Det 3.94e-16, detExp 2.21e-16, detLn 4.32e-16, detLog10
//     2.22e-16, detTanh 4.59e-16, halfLifeKeep 2.17e-16, detIntPow 9.80e-15). It re-formed
//     two Horner chains as integer-divisor loops — log2Det in LOCKSTEP with detPow.js so
//     its bit-identity pin stays EXACT, never restated — and split the lazy decay wrappers
//     into det-math-decay so the eager closure stops paying for halfLifeKeep it never calls.
// MEASURED at the ratification (build #4, BOTH eager sites wired): **1,047,205** — 205 B
// over the old ceiling, **795 B under this one**. The closure is NINE members there: the
// eight that predate T13, unmoved, plus the 823 B det-math core. det-math-decay is ABSENT
// from that list, and its absence is the split working — the eager closure never pays for
// the decay wrappers. The lazy `engine` chunk measured 675,339 B, BYTE-IDENTICAL across all
// four T13 builds, so bill row 13's own owner-ratified 676,000 ceiling is untouched here.
//
// ⛔⛔ THE COMPRESSED CEILINGS ARE NOT RAISED WITH IT, AND THAT REFUSAL IS THE POINT. At the
// same measurement gzip is 332,532 / 337,000 (4,468 B spare) and Brotli 279,199 / 283,000
// (3,801 B spare) — roughly 22x and 19x this overrun. The budgets that govern what a visitor
// actually DOWNLOADS never came close, so raising them here would be exactly the INCIDENTAL
// raise the block below this constant refuses in terms.
// THE ALTERNATIVES WERE WEIGHED AND REFUSED, each on its own measurement, not on preference:
//   • the ESD excision — REFUTED above by the config's own derivation.
//   • the load-order seam — a 347 B stub at the two eager sites, the real kernel arriving on
//     first use through a dynamic import. PREDICTED ~1,046,352, about 648 B under the OLD
//     ceiling — and PLAUSIBLE, not measured. Refused because two SYNCHRONOUS store actions on
//     the "Discover channels" path would have to become async (a public store-API change,
//     owner-gated in its own right), and it mints a throw-on-early-use failure mode in the
//     mutation layer that the codebase then keeps forever — for 205 B.
//   • a platform-`Math` fallback at the two eager sites — never offered: it ships the very
//     cross-engine fork T13 exists to cure, at the two sites nearest the store.
// THE OWNER'S WORD, VERBATIM (2026-09-01, in chat, after the two options were put in plain
// terms with their costs): **"do what you recommend"** — and the recommendation on the table
// was this raise. Ledger §880.8; the seam is RECORDED AS PRICED AND NOT TAKEN, its prototype
// kept out of the tree. Monotone-down and owner-signed discipline unchanged.
// 1,042,033 -> 1,051,166 (2026-11-07, THE PEOPLE CAR'S LANDING, PEOPLE-LAND second seat, brief step 5; ODQ §934.105,
// VETOABLE BY THE OWNER): A RISE OF 9,133 B, measured by a fresh build at every first-parent point of the stack with the
// landing's two build cures applied (6c8369071, f7bb28ef6: without them lane 1 made coherence-lazy and data-lazy static
// first-paint chunks, 2,269,707 B / 10 chunks). The 8-chunk closure: the base 262e8b255 1,041,311 (722 under) · lane 1
// dc655f712 +6,279 · lane 2 3aa160a70 +1,507 · lane 3 0f930ce95 +118 · lane 4 c7d552370 +34 · 5A 053283dfd +1,547 ·
// 5B a725df7e4 +232 · step 1 2981f23f6 0 · L0 147fa6c3f +138 (the links lane's honorific registry and door) · the cures
// and records to the tip 0. The sum closes: 1,041,311 + 6,279 + 1,507 + 118 + 34 + 1,547 + 232 + 138 = 1,051,166.
// gzip 335,954 < 336,286 and Brotli 282,052 < 282,346: both transfer budgets hold, unmoved.
// 2026-11-08, MERGE-CAR: the three first-paint budgets re-recorded AT the measured tip (2026-11-08, MERGE-CAR, the integration landing; the chair's standing ruling "trim where no output byte moves,
// then re-record at the measured figure", under the owner's delegation of 2026-11-06; VETOABLE BY THE OWNER). No trim
// that moves no output byte was attempted in this seat. MEASURED by a fresh `vite build` of a git archive of each tree,
// the five figures read exactly as this file's arms read them (the tip at the merged checkout):
//   raw   1,041,311 (base) + 21,357 (the integration parent, 1,062,668) + 9,855 (the car, 1,051,166) - 35 (the merge's
//         interaction) + 0 (every commit after) = 1,072,488.
//   gzip  332,916 + 5,619 + 3,033 + 88 + 7 (4c39885fc) - 16 (the cure, at the checkout) = 341,647.
//   Brotli 279,545 + 5,405 + 2,642 - 195 - 80 + 210 = 287,527. (The compressed figures drift by tens of bytes across
//   environments at an equal raw closure — measured: the tip's gzip read 341,663 in the archive build and 341,647 here; the
//   checkout's figures are recorded, as the gate reads them.)
// 2026-11-08, FIX-ARROW-SECTIONS (the owner's word: "The spacing between the sections ( represented by the banded thread
// red) are not equally spaced and scales as such can you do that for me?"; the chair's ruling, session
// session_01FbPLbejcfwX5nii12VM673, under the owner's delegation; VETOABLE BY THE OWNER): the three first-paint budgets
// re-recorded AT the measured lane tip after every trim that moves no output byte (record
// docs/chair/2026-11-08/FIX-ARROW-SECTIONS-RECORD-2026-11-08.md §5). The only module that differs from the parent
// 82cc9b88 is src/components/nav/arrowGeometry.js (sourcemap attribution of the entry chunk). MEASURED by `npm run build`
// and this file's own arms, each part by a build without it:
//   raw    1,072,488 + 169 (Compendium's glow clip) + 57 (its two fe-5 cuts, tones and the per-cut fe) - 110 (the
//          water-fill allocation, smaller than the shares/threshold/tile machinery it replaced) = 1,072,604.
//   gzip   341,647 + 90 + 38 + 66 = 341,841.
//   Brotli 287,527 + 83 + 107 - 83 = 287,634.
// (Compressed parts do not add exactly; each is measured as the tip minus a build without it, the remainder named.)
// 2026-11-09, MERGE-WAVE step 4 (the ten lanes merged into the integration branch; the chair's standing ruling "trim where
// no output byte moves, then re-record at the measured figure", under the owner's delegation; VETOABLE BY THE OWNER): the
// three first-paint budgets re-recorded AT the measured final tip. No trim that moves no output byte was attempted.
// MEASURED by a fresh `npm run build` of a git archive of every first-parent point that touches a build input, read by
// this file's own arms (VERIFY_DIST=1); the checkout at the final tip reads the same three figures. From the wave's base
// 7b86cd07a (MERGE-CAR's 1,072,488 / 341,641 / 287,411 in the archive build), point by point:
//   raw    1,072,488 - 247 (W4 PEOPLE 66c23bfea) + 100 (W7 HOOKS 501c97412) + 3,138 (FIX-PUBLIC-VEIL 7e65c7bec) + 110
//          (FIX-ARROW-SECTIONS 2c76c6177, its lane's +116 composed) + 0 (every other point) = 1,075,589.
//   gzip   341,641 - 6 (W1) + 13 (W2) + 6 (W3) - 70 (W4) - 6 (W5) - 5 (W1-A0b) + 37 (W7) + 3 (FOOD) - 22 (KEYS) + 1,088
//          (VEIL) - 25 (140b8f333) + 7 (GREEN-BASE) + 200 (ARROW) - 12 (5c14aac4a) - 3 (bcf3e7f8a) = 342,846.
//   Brotli 287,411 - 79 + 34 + 68 - 197 + 91 + 65 + 22 - 161 + 252 + 690 + 87 - 64 + 214 - 53 + 72 (the same order)
//          = 288,452.
// (The compressed steps at an equal raw closure — W1, W2, W3, W5, A0b, FOOD, KEYS, 140b8f333, GREEN-BASE, 5c14aac4a,
// bcf3e7f8a — are chunk-hash and module-order drift of tens of bytes, measured, not traced further; the real growth is
// the veil's +1,088 / +690 and the arrow's +200 / +214.)
// 2026-11-09, FIX-ARROW-PLAQUE (the owner's word that the blank plate be centred; the chair's ruling (a), given at
// 03:2x, 03:3x and 03:34 UTC, the FIX-ARROW-SECTIONS precedent named; VETOABLE BY THE OWNER): the three first-paint
// budgets re-recorded AT the lane's measured tip 575e8b5e5, a fresh `npm run build` read by this file's own arms
// (VERIFY_DIST=1), against the parent d46ce9503's 1,075,589 / 342,846 / 288,452 measured the same way:
//   raw +169, gzip +129, Brotli +18, every byte src/components/nav/arrowGeometry.js, the plate's composition: CUTS'
//   `drop` and `fixed` literals (and the spread that builds CUTS), PLATE_CUTS, the share-0 branch that composes the
//   plate's two joins, fullSlots' half part and fixed fill, three SLOT_TONE keys (1586, 1608, 1881), PLATE_SHIFT and
//   PLATE_FILL_FE. No buy-back (the chair: "a hunt for bytes elsewhere to pay for a feature is the wrong motion");
//   measured and rejected: running the full composition at share 0 (zero-width fillers under 13 crossfades bleed the
//   filler into the uncut painting) and `?? 0` -> `| 0` trims (tens of bytes; the type floor refuses them).
// 2026-11-09, MERGE-TRAIN (the allegiance train, nine merge points; the W0-CLOSE idiom, the chair's ruling of 2026-11-08
// 20:4x: the ceilings re-recorded ONCE at the train's final tip at the MEASURED figures, every byte attributed BY CAR; the
// lanes' ceiling rows were red as the base's are; no trim that moves no output byte was found; no buy-back — the chair's
// rulings on car 1 (both candidate buy-backs move behaviour) and car 4 (its tables are synchronous reads); VETOABLE BY THE
// OWNER): A RISE. MEASURED by a fresh `npm run build` of a git archive of every merge point's tip, read by this file's own
// arms with VERIFY_DIST=1, against the train's base 2053a809c (1,075,589 / 342,846 / 288,452 — the wave's figures exactly;
// FIX-ARROW-PLAQUE's 1,075,758 / 342,975 / 288,470 above were recorded at its lane's own tip and compose here as point 8):
//   raw    1,075,589 + 20,343 (ALLEGIANCE-CAR1 e5f88930b: institutionBacking.js through the eager IMPOSE reducer's handler
//          rank, allegiance.js, the catalog's marks — car 1's record §8) + 5,729 (CAR2 f51058995: hallCapture.js, the guild's
//          push, the J-20 strip) + 1,324 (CAR3 c6ded8e3a: the bought watch's move, patronage) + 0 (WRITE-TITLES-14) + 0
//          (OWNER-WORDS-DOSSIER) + 40 (FIX-HOOK-OBJECT f7a9fe489: drawDeclared.js :: lineText) + 0 (FIX-BUY-BUTTON) + 163
//          (FIX-ARROW-PLAQUE 6c18ceb24: the plate's composition, its lane's +169 composed) + 1,027 (CAR4 824a8ce2f: the goals'
//          and the title secrets' first-paint reach) + 0 (the boundary cure, the landing fixture, the floor fix) = 1,104,215.
//   gzip   342,846 + 5,824 + 2,013 + 495 - 18 - 12 + 24 + 10 + 135 + 287 (the same order) - 9 (e388aee8d) + 7 (09c4435e0)
//          - 12 (e17ae319a) = 351,590.
//   Brotli 288,452 + 4,371 + 1,516 + 591 - 92 + 30 + 0 + 93 + 53 + 52 + 151 - 117 - 84 = 295,016.
// (The compressed steps at an equal raw closure — WRITE-TITLES-14, OWNER-WORDS-DOSSIER, FIX-BUY-BUTTON and the last three
// commits — are chunk-hash drift of tens of bytes, measured, not traced further.)
// 2026-11-11, STYLE-2-MERGE-7 (THE STYLE WAVE'S CLOSING ACT 7; the W0-CLOSE idiom, the chair's ruling (B3): the ceilings
// re-recorded ONCE at the style wave's MEASURED final tip, every byte attributed BY MERGE POINT, NO buy-back; VETOABLE BY THE
// OWNER): A RISE. MEASURED by a fresh production build (node --max-old-space-size=4096 vite build) of every first-parent merge
// point's tree, read the way this file reads it (the entry's static closure; gzip -9, Brotli q11); points before 31 built with
// BOOT-TIP's FIRSTPAINT-4 cure (59258e7ea) cherry-picked, its own sweep's method. The base bd07005b9 reads 1,104,215 raw, the
// budget exactly; its compressed closure reads 351,602 / 295,116 (+12 / +100 over the budgets recorded at 188a2c498: chunk-hash
// drift of the cured build, measured, not traced). By point (every point not named: 0; BOOT-TIP's §4 table reproduced, its
// +713 measured at point 16 SW-7, not point 17):
//   raw    1,104,215 + SW-5 CRISIS-VANTAGES (6) +169 · SW-B5 FRAMES (9) -5 · SW-B7a PARTY-LINK (11) +13 ·
//            TIER-PARITY-FIX (14) -209 · SW-7 POWER-SIDE (16) +713 · SW-12 PULSE-LINES (18) +2,490 · SW-10 HOOKS (19)
//            +11,321 · FIX-SECTION-REGEN (21) +120 · SW-6 CRISIS-SURFACES (22) +12 · SW-B7b PROJECTION (23) +912 ·
//            URBAN-FIX (25) +220 · ABOUT-CURRENT (28) +148 · COMPENDIUM-HUB (29) +1,052 · STRICT-TIP (30) +6 ·
//            VEIL-FIX (33) +110 · COMPENDIUM-INSTITUTIONS (35) +16 · LIBRARY-SIMPLE (35) -33 · GREEN-TIP (36) +26 ·
//            PULSE-SITES (36) -101 · REMOTE-PATH (37) +49 · GEN-SPEED (39) +16 = 1,121,260.
//   gzip   351,602 + SW-1 CAUSE-CONJUNCTION (2) +2 · SW-2 INSTITUTIONS (3) +3 · SW-3 REALM-PROSE (4) +16 · SW-4
//            HOOKS-CONNECTIVE (5) -12 · SW-5 CRISIS-VANTAGES (6) +153 · SW-B2 FIRST-IMPRESSIONS (7) +3 · SW-B4
//            PDF-FOUNDRY (8) +11 · SW-B5 FRAMES (9) -25 · SW-B7a PARTY-LINK (11) +3 · SW-11 PULSE-CARD (12) +4 ·
//            FIX-PULSE-DEFECTS (13) +15 · TIER-PARITY-FIX (14) -86 · SW-9 ODD-ROWS (15) -8 · SW-7 POWER-SIDE (16)
//            +175 · SW-B1 CONTRADICTIONS (17) -7 · SW-12 PULSE-LINES (18) +845 · SW-10 HOOKS (19) +3,714 ·
//            PULSE-FOLLOW-UP (20) -5 · FIX-SECTION-REGEN (21) +30 · SW-6 CRISIS-SURFACES (22) +5 · SW-B7b PROJECTION
//            (23) +359 · SW-8 RENAME-POWERS (24) +56 · URBAN-FIX (25) +56 · SW-9b-A (26) -41 · SW-9b-B (27) +18 ·
//            ABOUT-CURRENT (28) +76 · COMPENDIUM-HUB (29) +238 · STRICT-TIP (30) +20 · BOOT-TIP (31) -19 · VEIL-FIX
//            (33) +38 · CONFIG-HEADERS (35) -9 · COMPENDIUM-INSTITUTIONS (35) -6 · LIBRARY-SIMPLE (35) -6 ·
//            PULSE-SITES (36) -26 · REMOTE-PATH (37) +9 · RESIDUE (38) +33 · GEN-SPEED (39) -14 · CI-FIT (40) +2 ·
//            FOUNDING-WORLDS (41) +3 = 357,225.
//   Brotli 295,116 + SW-1 CAUSE-CONJUNCTION (2) -77 · SW-2 INSTITUTIONS (3) +79 · SW-3 REALM-PROSE (4) -98 · SW-4
//            HOOKS-CONNECTIVE (5) -17 · SW-5 CRISIS-VANTAGES (6) +322 · SW-B2 FIRST-IMPRESSIONS (7) +124 · SW-B4
//            PDF-FOUNDRY (8) -161 · SW-B5 FRAMES (9) -1 · SW-B6 ECO-DEF-BLOCKS (10) +7 · SW-B7a PARTY-LINK (11) -49 ·
//            SW-11 PULSE-CARD (12) -88 · FIX-PULSE-DEFECTS (13) +49 · TIER-PARITY-FIX (14) -79 · SW-9 ODD-ROWS (15)
//            +67 · SW-7 POWER-SIDE (16) +140 · SW-B1 CONTRADICTIONS (17) +64 · SW-12 PULSE-LINES (18) +713 · SW-10
//            HOOKS (19) +3,074 · PULSE-FOLLOW-UP (20) -20 · FIX-SECTION-REGEN (21) +236 · SW-6 CRISIS-SURFACES (22)
//            -146 · SW-B7b PROJECTION (23) +328 · SW-8 RENAME-POWERS (24) -36 · URBAN-FIX (25) -65 · SW-9b-A (26) -30
//            · SW-9b-B (27) +62 · ABOUT-CURRENT (28) +145 · COMPENDIUM-HUB (29) +103 · STRICT-TIP (30) +122 ·
//            BOOT-TIP (31) -126 · VEIL-FIX (33) +66 · CONFIG-HEADERS (35) -14 · COMPENDIUM-INSTITUTIONS (35) +94 ·
//            LIBRARY-SIMPLE (35) -82 · GREEN-TIP (36) -23 · PULSE-SITES (36) +236 · REMOTE-PATH (37) -35 · RESIDUE
//            (38) -4 · GEN-SPEED (39) -82 · CI-FIT (40) +26 · FOUNDING-WORLDS (41) +45 = 299,985.
// (Steps at an equal raw closure are chunk-hash drift of tens of bytes, measured, not traced further.)
// 2026-11-15, TAIL-CLOSE-DOORS-2 (THE CLOSE'S FINAL TREE, the joined line lane/join-2026-11-14 at f76fe38fd merged into
// lane/tail-close-doors-2026-11-15): A RISE, the three first-paint budgets re-recorded under the owner's word of 2026-11-15 07:50 UTC in the chair's chat ("i defer all of hte waiting on me's to you"), by the chair's decision A; vetoable.
// MEASURED by a fresh `npm run build` at the final tree, read by this file's own arms (VERIFY_DIST=1): the entry's static
// closure reads 1,130,209 raw / 360,052 gzip / 302,161 Brotli. The chair's decision A: the prepared trim lands (on the
// line: e44d42aaf, the trim of sixteen riders out of the first paint) and the budget is raised only by what is still
// over, i.e. to the measured figures, with the compressed companions at their measured figures (this block's own form).
//   raw    1,121,260 -> 1,130,209 (+8,949) · gzip 357,225 -> 360,052 (+2,827) · Brotli 299,985 -> 302,161 (+2,176).
//   The cause: the round's generator and data growth reaching the first paint, net of the trim of sixteen riders
//   (e44d42aaf). Not bisected by merge point at this pass (the size measure docs/chair/2026-11-15/close/SIZE-BUDGETS-MEASURE.md
//   read 1,130,109 raw at its earlier tree). VETOABLE: a veto reverts this commit and the arms read red again.
// 2026-11-15, TAIL-CLOSE-DOORS-4, THE CLOSE'S FINAL TREE (the doors' branch after the cure, the presumed pass, the repair
// lane/tail-close-sweep-d at dbbee9cc7 and the worker's ceiling, the edge bundles re-derived): the two compressed budgets
// re-recorded at the close's final tree under the owner's word of 2026-11-15 07:50 UTC and the chair's decision A (ruling B2); vetoable. MEASURED by one fresh `npm run build`, read by this file's own arms (VERIFY_DIST=1):
//   gzip 360,052 -> 360,054 (+2) · Brotli 302,161 -> 302,175 (+14); the raw closure holds under 1,130,209 (unchanged).
//   The cause by name: the re-grounded landing paragraph (src/copy/landing.js, the repair seat TAIL-CLOSE-SWEEP-D: the "advance
//   time" paragraph on the re-emitted sample's six beats), the one first-paint source the close changed since dfd45489c (the
//   other src/ moves since, castPowers.js, stressFactions.js, candidateEvents.js, generationForkRegistry.js and the intent atlas
//   distillate, are not first-paint modules). VETOABLE: a veto reverts this commit and the two arms read red again.
// 2026-11-15, BAR2-CLOSE-DOORS-1, THE CLOSE OF THE ROUND BAR2 (the joined line 59185b62a + the sweep-a repair 87bbb6c87, the
// edge bundles re-derived): the three first-paint budgets re-recorded ONCE at this tree's measured figures under the chair's
// ruling B3 (the owner's word of 2026-11-15 07:50 UTC deferred the size budgets to the chair; the chair's decision A); vetoable.
// MEASURED by one fresh `npm run build` of this tree and of the line's closed tip 74ded1800 (which reads the old budgets exactly),
// read by this file's own arms (VERIFY_DIST=1):
//   raw 1,130,209 -> 1,131,667 (+1,458) · gzip 360,054 -> 360,516 (+462) · Brotli 302,175 -> 302,753 (+578).
//   By chunk: engine-core +1,314 raw (gzip +435, Brotli +309); data +139 (+26, +28); index +5 (+1, +241); the other five
//   first-paint chunks unmoved. The cause, by the round's five branches AS A WHOLE: the eager engine core's MEMBERSHIP moved
//   (src/domain/display/foodBalanceBar.js and src/domain/facts/presence.js now route into it, by other branches of this round;
//   three modules are excised from the engine's shared domain: labels' one line of vite.config.js, display/magicProvisionShown.js
//   and facts/magicSource.js, and sweep-a's facts/ironAtHand.js) and the round's reworded src/data lines (the data chunk).
//   VETOABLE: a veto reverts this commit and the three arms read red again.
// 2026-11-15, BAR3-CLOSE-DOORS-1, THE CLOSE OF THE ROUND BAR3 (the joined line 98363cb84 + the sweep-a repair through 03abf16cd, merged 1ac74a4c0; the edge bundles re-derived 9d7c7fbc5 and holding after the last merge): the three first-paint budgets re-recorded ONCE at this tree's measured
// figures under the chair's ruling B3 (the owner's word of 2026-11-15 07:50 UTC deferred the size budgets to the chair); vetoable.
// MEASURED by one fresh `npm run build` of this tree and of the line's closed tip 83fc14ad6 (which reads the old budgets exactly),
// read by this file's own arms (VERIFY_DIST=1):
//   raw 1,131,667 -> 1,132,308 (+641) · gzip 360,516 -> 360,742 (+226) · Brotli 302,753 -> 302,830 (+77).
//   By chunk: engine-core +520 raw (gzip +173, Brotli +93); data +120 (+47, +16); index +1 (+6, -32); the other first-paint
//   chunks unmoved. The cause, by the round's seven branches AS A WHOLE (corpus, services, places, labels, defecon, people,
//   powers) and the sweep seat's repair: THE CURE'S OWN SHARE, measured at the tree before it (1,131,858 · 360,590 · 302,817):
//   +450 raw, +152 gzip, +13 Brotli, the sweep seat's letter (g) (03abf16cd, vite.config.js: facts/sharedPower.js leaves the
//   engine's shared-domain excisions and stays in the eager engine core, as textOf.js does, curing the boot smoke's
//   coherence-lazy <-> data-lazy chunk cycle from BAR3-PEOPLE batch 1's new import): engine-core +509, index -59; the rest,
//   +191 raw, +74 gzip, +64 Brotli, the branches' src/ bytes (the data chunk: the round's reworded src/data lines).
//   VETOABLE: a veto reverts this commit and the three arms read red again.
// 2026-11-16, BAR4-CLOSE-DOORS-1, THE CLOSE OF THE ROUND BAR4 (the joined line 2d80aa740 + THE ONE MERGE of 600b7683a, the repair
// seat BAR4-CLOSE-SWEEP at 1a5678df0 and the first-paint seat BAR4-FIRSTPAINT at bf16469d9, merged abf643259; the edge bundles
// re-derived e8852a5b5): the three first-paint budgets re-recorded ONCE at this tree's measured figures under the chair's ruling B3
// (the owner's word of 2026-11-15 07:50 UTC deferred the size budgets to the chair); vetoable. MEASURED by one fresh `npm run build`
// of this tree and of the line's closed tip c4ac1ef84a (which reads 1,132,308 · 360,756 · 302,825: the old budgets, Brotli 5 under),
// read by this file's own arms (VERIFY_DIST=1):
//   raw 1,132,308 -> 1,139,072 (+6,764) · gzip 360,756 -> 362,621 (+1,865) · Brotli 302,830 -> 304,224 (+1,394; +1,399 over c4ac1ef84a).
//   The cause, the round's branches AS A WHOLE (services, scenes, houses, corpus-eco, corpus-def, safety, people, history, record)
//   and the two close seats; the largest by their hand-backs' own measures, each on its own base: BAR4-RECORD +4,901 raw / +1,714
//   gzip / +1,437 Brotli (src/domain/facts/houseInputAtHand.js, eager by its folder, its home by the brief), BAR4-HOUSES +2,478 /
//   +764 / +674 (foodways.js's two print-time readings and the leaf's six sentences ride the eager engine core), BAR4-CORPUS-ECO
//   +1,492 / +363 / +419; then BAR4-CORPUS-DEF +957, BAR4-SAFETY +703, BAR4-PEOPLE +275 raw. BAR4-SCENES-2's one home for the
//   namesake had pulled about +148,600 raw into first paint (1,291,683 at 7738e71be); BAR4-FIRSTPAINT's seam (factsOf reaches the
//   heavy fact tables lazily) cured it at the cause, to 1,138,376 (below the joined f19c3b28b's 1,143,114: houseInputAtHand.js and
//   timberAtHand.js left first paint with the rest), and the repair seat's last cures add +696 (src/domain/facts/pairPlace.js, 54
//   lines, no import, eager by its folder: PD1b 4ed8a41e9; HR1's two table rows b6cb6f0d7). VETOABLE: a veto reverts this commit
//   and the three arms read red again.
// 2026-11-18, CLOSE-DOORS-1B, THE CLOSE OF 2026-11-18 (the working line 70e557d5b + the close's three merges, the last 635c9b57e,
// merged 7a7204c00; the edge bundles re-derived 22e072a49): the three first-paint budgets re-recorded ONCE at this tree's measured
// figures under the chair's ruling CL3 (the last closes' B3 carried; the owner's word of 2026-11-18 03:03:46 UTC, "yes: refresh the
// stored reference files and open the pull request"); VETOABLE BY THE OWNER. MEASURED by one fresh `npm run build` of this tree and of
// the last close's tip 6483322cc, read by this file's own arms (VERIFY_DIST=1):
//   raw 1,139,072 -> 1,163,565 (+24,493) · gzip 362,621 -> 370,414 (+7,793) · Brotli 304,224 -> 310,664 (+6,440).
//   THE CAUSE, MEASURED BY ROUND (one build of each boundary of the line's first parent, a scratch copy of this file with the
//   budgets at 0, removed; raw / gzip / Brotli): BIRTH-3 (the sixth chair's point 33, e0242a12a) +10,582 / +3,415 / +2,941;
//   the round BAR5 (JOIN-16 points 1 to 9, to db62ab299) +7,871 / +2,285 / +1,717; the round BAR6 (JOIN-17 points 1 to 11, to
//   570e3c351) +3,515 / +1,263 / +991; then BAR7 (points 20 to 29) +2,378, the seam (12 to 19) +65, SECRETS-1 and DEBT-1 (30 to
//   32) +18, the sixth chair's points 36 to 53 +64 raw; the close's own merges +0 raw (gzip +2, Brotli −13 against 70e557d5b).
//   The line before the rounds, 600b7683a, reads 1,139,072 · 362,611 · 304,357. Recorded AT the measured figures; MONOTONE-DOWN.
// 2026-11-19, LASTCLOSE-SIGN, THE LAST CLOSE BEFORE THE DEPLOY (the landings' tip cc11c9504, points 54 to 70, + LASTCLOSE-DOORS,
// point 71, 8ecd28085; the edge bundles re-derived 319d75ac1): the three first-paint budgets re-recorded ONCE at this tree's measured
// figures (rises under 60,000 B, the seat's to take by the brief; the owner's word of 2026-11-18 about 19:07 UTC, "Yes to both");
// VETOABLE BY THE OWNER. MEASURED by one fresh `npm run build` of this tree and of the first close's tip 0dee69e17 (which reads
// 1,163,565 · 370,414 · 310,664), read by this file's own arms (VERIFY_DIST=1):
//   raw 1,163,565 -> 1,175,492 (+11,927) · gzip 370,414 -> 373,999 (+3,585) · Brotli 310,664 -> 313,994 (+3,330).
//   THE CAUSE, BY LANDING STEP (one build at each first-parent landing commit, a scratch copy of this file with the budgets at 0,
//   removed; raw / gzip / Brotli): FAULTS-NEED (point 61) +4,628 / +1,425 / +1,054; the desks (51, 52, 59) +2,489 / +730 / +699;
//   FAULTS-BIRTH (63) +1,535 / +366 / +146; J-INCOME-2 (54) +1,093 / +417 / +390; K-PEOPLE, PEOPLE-2 (50, 58) +588 / +149 / +355;
//   LAST-DECLARE (69) +522 / +160 / +283; K-WATCH, K-POWERS, K-WATCH-2 (48, 49, 57) +315 / +110 / +38; FAULTS-ROWS (65) +281 / +76 /
//   +139; MARKS-2 (56) +224 / +64 / +112; FAULTS-WATCH (66) +87 / +42 / -126; FAULTS-DESKS (64) +84 / +20 / -42; LAST-VARIETY (70)
//   +52 / +31 / -65; FAULTS-BIRTH's follow-ups (68) +29 / -25 / +6; FAULTS-PEOPLE (62) +0 / +16 / +180; FR25 (67) +0 / +14 / +78;
//   PDF-2b (55) +0 / -18 / +46; FAULTS-TOOLS (60) +0; point 71 +0 raw (+8 / +37: a lazy chunk's hash in the entry's import map).
//   Recorded AT the measured figures; MONOTONE-DOWN.
const CLOSURE_BUDGET_BYTES = 1_175_492; // 2026-11-19, LASTCLOSE-SIGN: 1_163_565 -> 1_175_492 (note above); // 2026-11-18, CLOSE-DOORS-1B: 1_139_072 -> 1_163_565 (ruling CL3, note above); // 2026-11-16, BAR4-CLOSE-DOORS-1: 1_132_308 -> 1_139_072 (ruling B3, note above); 2026-11-15, BAR3-CLOSE-DOORS-1: 1_131_667 -> 1_132_308 (ruling B3, note above); 2026-11-15, BAR2-CLOSE-DOORS-1: 1_130_209 -> 1_131_667 (ruling B3, note above); 2026-11-15: re-recorded AT THE CLOSE's measured final tree under the owner's word of 07:50 UTC, the chair's decision A (note above); was 1_121_260 (STYLE WAVE) — 2026-11-11: re-recorded AT THE STYLE WAVE's measured final tip (note above); was 1_104_215 (MERGE-TRAIN) — 2026-11-09: re-recorded AT MERGE-TRAIN's measured final tip (note above); was 1_075_758 (FIX-ARROW-PLAQUE's lane tip) / 1_075_589 (MERGE-WAVE step 4)
// Transfer budgets measure each fetched chunk independently, matching CDN
// compression rather than compressing an artificial concatenation. Recorded
// 2026-07-24 from the seven-file closure: raw 1,034,954; gzip 321,341;
// Brotli 269,548. The ~5% platform margin absorbs zlib-version variance while
// still catching a payload that is raw-small but compression-hostile.
//
// ── (2026-09-01, THE SUBSTRATE COUPLING) BOTH CEILINGS HOLD — THE RAISE WAS MEASURED
//    AND THEN REFUSED, AND THE MEASUREMENT IS WHY ────────────────────────────────────
// The wave that raised the raw budget above was chartered to raise these two with it,
// on wave 5's finding that they sat UNDER 1.9 kB from red (gzip 335,162 / Brotli
// 281,122 at the uncured tip). ⭐ THE CURES CHANGED THAT INPUT. Measured at the cured
// tip, on the same eight chunks the raw figure above comes from:
//     gzip     332,064 / 337,000   —  4,936 B of margin (1.486 %)
//     Brotli   278,569 / 283,000   —  4,431 B of margin (1.590 %)
// i.e. 2.6x and 2.4x the margin wave 5 warned about. The reason for the raise had
// evaporated by the time the raise was due, so raising anyway would have been the
// INCIDENTAL raise the line above this one forbids in terms.
// ⚠ THE OTHER TWO CANDIDATES WERE COMPUTED RATHER THAN WAVED AWAY, so a chair or owner
// who disagrees can act on arithmetic rather than re-measure:
//   • measured + the RAW BUDGET's own proportional margin (1,047,000/1,046,369 =
//     +0.0603 %) gives 332,264 / 278,737. That is a LOWERING, constitutionally free —
//     and REFUSED, because it would cut this pair's variance absorber from 1.5 % to
//     0.06 %. These ceilings' declared job is to survive a zlib-version bump; a ratchet
//     that reds on a toolchain upgrade has stopped measuring the payload.
//   • measured + this pair's OWN declared ~5 % platform margin (337,000/321,341 =
//     1.04873; 283,000/269,548 = 1.04990) gives 348,300 / 292,500. That IS a raise, and
//     it spends ~11.3 kB / ~9.5 kB of headroom no measurement asks for.
// Leaving both untouched is the only one of the three that neither spends owner headroom
// nor weakens the instrument. Monotone-down unchanged; raises stay owner-signed.
// 2026-11-16, BAR3-CLOSE-DOORS-2, THE CLOSE OF THE ROUND BAR3, Part 2's seat (after the merge of lane/bar3-close-sweep-b-2026-11-16 at
// f319ee76e, b46b26d92, and the edge bundles re-derived, 96f138f87): the gzip first-paint budget alone re-recorded ONCE at this tree's measured
// figure under the chair's ruling B3 (vetoable); the raw and Brotli budgets hold and are unmoved. MEASURED by one fresh `npm run build`, read
// by this file's own arm (VERIFY_DIST=1): gzip 360,742 -> 360,756 (+14), Brotli 302,825 (under 302,830). By chunk, against the merge commit
// b46b26d92 built the same way (360,745): only `index` moves, +11 gzip (+114 Brotli), and no chunk's code moves but one: the engine-version
// stamp in settlementGenerateAction (bb4d5a82 -> 8b2bdf5e, the edge bundle's re-derivation), whose new hash renames the chunks the index maps.
// So: +3 the sweep's cures (its own measure, reproduced), +11 the chunk names re-hashed by the stamp of the rebuilt engine bundle.
// VETOABLE: a veto reverts this commit and the arm reads red again.
const CLOSURE_GZIP_BUDGET_BYTES = 373_999; // 2026-11-19, LASTCLOSE-SIGN: 370_414 -> 373_999 (note at the raw budget); // 2026-11-18, CLOSE-DOORS-1B: 362_621 -> 370_414 (ruling CL3, note at the raw budget); // 2026-11-16, BAR4-CLOSE-DOORS-1: 360_756 -> 362_621 (ruling B3, note at the raw budget); 2026-11-16, BAR3-CLOSE-DOORS-2: 360_742 -> 360_756 (ruling B3, note above); 2026-11-15, BAR3-CLOSE-DOORS-1: 360_516 -> 360_742 (ruling B3, note at the raw budget); 2026-11-15, BAR2-CLOSE-DOORS-1: 360_054 -> 360_516 (ruling B3, note at the raw budget); 2026-11-15, TAIL-CLOSE-DOORS-4: 360_052 -> 360_054 at the final tree (ruling B2, note at the raw budget); 2026-11-15: re-recorded AT THE CLOSE's measured final tree, the chair's decision A (note at the raw budget); was 357_225 (STYLE WAVE) — 2026-11-11: re-recorded AT THE STYLE WAVE's measured final tip (note at the raw budget); was 351_590 (MERGE-TRAIN) — 2026-11-09: re-recorded AT MERGE-TRAIN's measured final tip (note at the raw budget); was 342_975 (FIX-ARROW-PLAQUE's lane tip) / 342_846 (MERGE-WAVE step 4)
const CLOSURE_BROTLI_BUDGET_BYTES = 313_994; // 2026-11-19, LASTCLOSE-SIGN: 310_664 -> 313_994 (note at the raw budget); // 2026-11-18, CLOSE-DOORS-1B: 304_224 -> 310_664 (ruling CL3, note at the raw budget); // 2026-11-16, BAR4-CLOSE-DOORS-1: 302_830 -> 304_224 (ruling B3, note at the raw budget); 2026-11-15, BAR3-CLOSE-DOORS-1: 302_753 -> 302_830 (ruling B3, note at the raw budget); 2026-11-15, BAR2-CLOSE-DOORS-1: 302_175 -> 302_753 (ruling B3, note at the raw budget); 2026-11-15, TAIL-CLOSE-DOORS-4: 302_161 -> 302_175 at the final tree (ruling B2, note at the raw budget); 2026-11-15: re-recorded AT THE CLOSE's measured final tree, the chair's decision A (note at the raw budget); was 299_985 (STYLE WAVE) — 2026-11-11: re-recorded AT THE STYLE WAVE's measured final tip (note at the raw budget); was 295_016 (MERGE-TRAIN) — 2026-11-09: re-recorded AT MERGE-TRAIN's measured final tip (note at the raw budget); was 288_470 (FIX-ARROW-PLAQUE's lane tip) / 288_452 (MERGE-WAVE step 4)

// Parse the top-level *static* module edges out of a built chunk. Static
// edges use the `from` keyword — `import{..}from"./x.js"` and re-exports
// `export{..}from"./x.js"` — plus bare side-effect imports `import"./x.js"`.
// Dynamic imports are `import("./x.js")` (no `from`, paren-called) and are
// deliberately excluded: they're what keeps a chunk lazy.
function staticImportSpecifiers(code) {
  const specs = new Set();
  const fromRe = /\bfrom\s*["'](\.\/[^"']+\.js)["']/g;
  const bareRe = /(?:^|[;}])import\s*["'](\.\/[^"']+\.js)["']/g;
  let m;
  while ((m = fromRe.exec(code)) !== null) specs.add(m[1].replace('./', ''));
  while ((m = bareRe.exec(code)) !== null) specs.add(m[1].replace('./', ''));
  return [...specs];
}

// Resolve the entry chunk filename from the built index.html.
function findEntryChunk() {
  const html = readFileSync(join(distDir, 'index.html'), 'utf-8');
  const m = html.match(/<script[^>]*type="module"[^>]*src="\/assets\/([^"]+)"/);
  if (!m) throw new Error('Could not locate entry <script type="module"> in dist/index.html');
  return m[1];
}

// Transitive static closure of the entry: BFS over static import edges.
function entryStaticClosure() {
  const entry = findEntryChunk();
  const seen = new Set([entry]);
  const queue = [entry];
  while (queue.length) {
    const file = queue.shift();
    const code = readFileSync(join(assetsDir, file), 'utf-8');
    for (const dep of staticImportSpecifiers(code)) {
      if (!seen.has(dep)) { seen.add(dep); queue.push(dep); }
    }
  }
  return { entry, files: [...seen] };
}

// Compression at Brotli quality 11 is deliberately expensive. The gzip and
// Brotli budgets are independent laws (one may pass while the other fails), so
// they need independent tests, but re-compressing the same closure in each test
// would double the post-build gate cost. Cache one immutable measurement for
// both assertions; dist/ cannot change during a single Vitest module run.
let transferMeasurement = null;
function entryTransferMeasurement() {
  if (transferMeasurement) return transferMeasurement;
  const { files } = entryStaticClosure();
  let gzipTotal = 0;
  let brotliTotal = 0;
  const lines = [];
  for (const file of files.sort()) {
    const bytes = readFileSync(join(assetsDir, file));
    const gzip = gzipSync(bytes, { level: 9 }).length;
    const brotli = brotliCompressSync(bytes, {
      params: {
        [zlibConstants.BROTLI_PARAM_QUALITY]: 11,
      },
    }).length;
    gzipTotal += gzip;
    brotliTotal += brotli;
    lines.push(`  gzip ${String(gzip).padStart(7)}  br ${String(brotli).padStart(7)}  ${file}`);
  }
  transferMeasurement = Object.freeze({ gzipTotal, brotliTotal, breakdown: lines.join('\n') });
  return transferMeasurement;
}

// ── VERIFY_DIST post-build anti-vacuity guard ([tests-1]/[test-quality-1]) ──
// Every dist-reading contract in this file is `describe.runIf(distExists)` and
// silently NO-OPs when dist/ is absent. That is correct in the plain `npm run
// test` run (a fresh checkout has no dist/ yet), but a GREEN-ON-NOTHING bug in
// the CI + `npm run check` POST-BUILD re-run (`npm run verify:dist` →
// VERIFY_DIST=1 vitest run tests/build/) — the run whose whole job is to verify
// the constitutional first-paint closure ratchet (law 5). That ratchet once went
// vacuous and let +293 B ride green (documented in the header above). So when
// VERIFY_DIST=1, a missing dist/ MUST hard-fail rather than skip. This `it` is
// UNCONDITIONAL — never itself gated by a runIf — so it cannot be vacated the same
// way the contracts it guards were; it reads process.env.VERIFY_DIST directly and
// only bites the post-build re-run. (This makes the ci.yml:106 comment finally
// true.)
describe('Tier 9.7 — VERIFY_DIST post-build anti-vacuity', () => {
  const requireDist = process.env.VERIFY_DIST === '1';
  it('when VERIFY_DIST=1, dist/ + dist/assets exist (post-build must verify, not skip)', () => {
    expect(
      !requireDist || distExists,
      'VERIFY_DIST=1 but dist/assets is absent — a skipped post-build chunk contract is green-on-nothing; run `npm run build` first',
    ).toBe(true);
  });
});

describe.runIf(distExists)('Tier 9.7 — vendor-pdf lazy load contract', () => {
  // ── Chunk isolation ─────────────────────────────────────────────────────
  // PRESENCE/SIZE reads: VERIFY_DIST-gated (see STALE-DIST POLICY at top).
  it.skipIf(!requireDistRead)('vendor-pdf is its own chunk in dist/assets/', () => {
    const files = readdirSync(assetsDir);
    const vendorPdfFiles = files.filter(f => /^vendor-pdf-[A-Za-z0-9_-]+\.js$/.test(f));
    expect(vendorPdfFiles.length).toBeGreaterThan(0);
  });

  it.skipIf(!requireDistRead)('vendor-pdf chunk is large (would dominate initial bundle if eagerly loaded)', () => {
    const files = readdirSync(assetsDir);
    const vendorPdf = files.find(f => /^vendor-pdf-[A-Za-z0-9_-]+\.js$/.test(f));
    expect(vendorPdf).toBeDefined();
    const size = statSync(join(assetsDir, vendorPdf)).size;
    // Meaningfully large (>500 KB): if it shrinks dramatically, PDF code
    // probably merged into a hot chunk. Upper bound (<3 MB): runaway growth
    // means a new dep snuck in.
    expect(size).toBeGreaterThan(500_000);
    expect(size).toBeLessThan(3_000_000);
  });

  // ── The real guard: vendor-pdf is NOT in the entry's static closure ──────
  it('entry does NOT statically import vendor-pdf (directly)', () => {
    const entry = findEntryChunk();
    const direct = staticImportSpecifiers(readFileSync(join(assetsDir, entry), 'utf-8'));
    const pdfDirect = direct.filter(f => /^vendor-pdf-/.test(f));
    expect(pdfDirect, `entry ${entry} directly imports ${pdfDirect.join(', ')}`).toHaveLength(0);
  });

  it('vendor-pdf is absent from the entry transitive static closure', () => {
    const { files } = entryStaticClosure();
    const pdfInClosure = files.filter(f => /^vendor-pdf-/.test(f));
    expect(
      pdfInClosure,
      `vendor-pdf reached first paint via static graph. Closure:\n  ${files.join('\n  ')}`,
    ).toHaveLength(0);
  });

  // ── The engine contract this split establishes ───────────────────────────
  // The ~656 kB (→ ~514 kB post-split) generator engine chunk must NOT be in
  // the entry's first-paint static closure. It is fetched lazily on first
  // Generate (settlementSlice's loadEngine dynamic import) and by lazy dossier
  // tabs. The entry reaches only the small kernel + engine-core chunks. If this
  // fails, an eager store/domain/first-paint-UI module statically imports a
  // heavy generator (or a domain module the generators pull that Rollup then
  // co-located into engine) — route it through kernel/engine-core/a leaf.
  // NB: the 'engine' chunk is `engine-<hash>.js`; the first-paint spine chunk
  // is `engine-core-<hash>.js` — exclude the latter explicitly.
  it('the engine chunk is ABSENT from the entry transitive static closure', () => {
    const { files } = entryStaticClosure();
    const engineInClosure = files.filter(
      f => /^engine-/.test(f) && !/^engine-core-/.test(f),
    );
    expect(
      engineInClosure,
      `the lazy engine chunk reached first paint via the static graph. Closure:\n  ${files.join('\n  ')}`,
    ).toHaveLength(0);
  });

  // ── FIX-B2 (2026-09-20): the anchored-leaf pins stay OUT of first paint ───
  // FIX-B2 pinned twelve engine members whose consumers lived in other chunks into
  // six small lazy chunks (plus two joins to engine-core-lazy), taking the engine's
  // static-importer set from 38 to 8. Each pin MOVES BYTES, and the failure mode of
  // a move is that the bytes land somewhere worse: FP-G17 records exactly that, where
  // an excised-but-unpinned leaf gained one eager importer and re-parented the whole
  // engine chunk into first paint. The placement + presence halves of this contract
  // live in engineChunkLazy.test.js (which executes manualChunks); the CLOSURE half
  // lives here, because entryStaticClosure() does.
  // UNGATED by VERIFY_DIST on purpose — this is an ABSENCE claim, and per the
  // stale-dist policy at the top of this file a stale dist can only UNDER-report
  // absence (false PASS), never false-fail it.
  it('the FIX-B2 anchored-leaf chunks are ABSENT from the entry transitive static closure', () => {
    const FIX_B2_CHUNKS = [
      'living-content-seam', 'narrative-mutations', 'stress-priority',
      'resource-chains', 'generator-helpers', 'terrain-helpers',
    ];
    const { files } = entryStaticClosure();
    const leaked = files.filter(
      f => FIX_B2_CHUNKS.some(name => new RegExp(`^${name}-[A-Za-z0-9_-]+\\.js$`).test(f)),
    );
    expect(
      leaked,
      `a FIX-B2 lazy chunk reached first paint via the static graph: ${leaked.join(', ')}.\n`
      + 'An EAGER static importer of a module in one of these chunks drags the chunk into the '
      + 'entry closure and charges first paint for generation code. Closure:\n  '
      + `${files.join('\n  ')}`,
    ).toHaveLength(0);
    // NON-VACUITY: the closure must be a real, populated walk, or the absence above is
    // green-on-nothing — the exact way this file's own ratchet once went vacuous.
    expect(files.length).toBeGreaterThan(5);
    expect(files.some(f => /^index-[A-Za-z0-9_-]+\.js$/.test(f))).toBe(true);
  });

  it.skipIf(!requireDistRead)('the engine chunk still exists (lazy) and remains large', () => {
    const files = readdirSync(assetsDir);
    // `engine-` and the build's eight signs, nothing between: the small files cut from it carry a name before theirs.
    const engine = files.find(f => /^engine-[A-Za-z0-9_-]{8}\.js$/.test(f));
    expect(engine, 'expected a lazy engine-<hash>.js chunk to still be emitted').toBeDefined();
    // ⚠ statSync().size IS THE RIGHT READ, AND THE DIFFERENCE IS NOT COSMETIC. This chunk
    // carries non-ASCII in its emitted generator prose, so its BYTE length and its
    // CHARACTER length differ: measured at ec0a30da2, 677,935 bytes against 677,828
    // characters — a 107 B gap. Against the margin this ceiling actually runs (the four
    // raise notes below keep ~700 B of cross-environment room, leaving a few hundred bytes
    // of true headroom), a `readFileSync(path, 'utf-8').length` here would read 107 B
    // OPTIMISTIC and could pass a build that ships over the line. Read bytes: statSync().size,
    // or readFileSync() with no encoding (a Buffer's .length is bytes — that is the spelling
    // generationWorkerLazy.test.js :: WORKER_BUNDLE_CEILING_BYTES uses for the ceiling, and it is equally correct).
    // Never a decoded string's .length. (FIX-B2, 2026-09-20; TOOL-12 item 9.)
    const size = statSync(join(assetsDir, engine)).size;
    // It should stay meaningfully large (the generation pipeline lives here).
    // If it collapses, generation code leaked into a hot chunk; if it balloons
    // past this ceiling, something eager re-merged into it.
    // CEILING RAISE 660_000 -> 673_000 (owner-ratified 2026-07-26): measured
    // 670,719 after the three lazy-leaf pins in vite.config.js
    // (crossSettlementConflicts, aiLayer, formatNumber), plus ~2.3 kB of
    // cross-environment Rollup margin. NOTHING EAGER RE-MERGED — the
    // first-paint closure IMPROVED over this lane, and the closure budget
    // above is the guard that proves it. The growth is the 26 new
    // generation-critical-path modules the generation remediation added.
    // CEILING RAISE 673_000 -> 676_000 (OWNER-RATIFIED 2026-08-31, the DENS
    // landing): measured 675,323. The "something eager re-merged" diagnosis does
    // NOT apply — nothing re-merged; the TE-DENSITY-1 consist added ~700 effective
    // lines of genuinely new generation code (densityRoll, applyDensityLaw,
    // densityAscension, successionGrammar, titularSuccession) to the lazy engine,
    // where generation code belongs. T12's tip was green on this row.
    // CEILING RAISE 676_000 -> 677_000 (CHAIR RULING 2026-09-19, ODQ §934.19, OFFERED FOR
    // RATIFICATION as the two above were): measured 676,321 at the 2026-09-18 fixes consist's
    // final tip (2b0322992, lockfile-clean); the control build at the worker-headroom car's
    // consist position (96cfd7e17) read 675,865, so the +456 B are the owner's content cures
    // composed after it (the parish-church text, the food writer's published split, the
    // article-by-sound rule, the label ladder) — generation text, where it belongs. Nothing
    // eager re-merged: the first-paint closure arm above is green on the same build. The
    // ~700 B cross-environment margin the two prior raises carried is kept.
    // CEILING RAISE 677_000 -> 679_000 (CHAIR RULING 2026-09-19, ODQ §934.19 addendum 2,
    // OFFERED FOR RATIFICATION as the three above were): measured 678,131 at the EM-T2 cure
    // tip (023eda2ec); the control build at train EM-T1's green terminal (ed9d99295) read
    // 676,949, so the +1,182 B are EM-P0's pipeline seam (ODQ §934.47) — exactly TWO modules
    // moved, and they are EM-P0's two: src/generators/pipeline.js, 9,843 -> 12,548 rendered
    // bytes, and src/generators/steps/generatePopulation.js, 6,864 -> 9,702 rendered bytes
    // (the runner hands `pins` to every step and refuses a partial pin; generatePopulation
    // consults a pin at each of its four choosers on its one stream). That is generation
    // code, where it belongs. Nothing eager re-merged: the first-paint closure arm above is
    // green on the same build. The ~700 B cross-environment margin the three prior raises
    // carried is kept — 678,131 + 700 = 678,831, under this ceiling.
    // CEILING RE-RECORD 679_000 -> 679_623 (2026-11-07, WIRING-W0-CLOSE, "the chair's ruling: trim then re-record at the
    // measured figure", VETOABLE BY THE OWNER): measured 679,622 after the trims; the bound is strict (`<`), so it sits ONE
    // byte above the measured figure and no further — the ~700 B margin the raises above carried is NOT kept (the ruling:
    // no slack). Attributed by a fresh `vite build` of a git archive at every src-moving first-parent step of
    // lane/wiring-w0-2026-11-07 from its base 76febf9b0 (678,351): 343bd4eec (the migration direction declared once)
    // +1,258 · adae99a10 0 · c99531cf9 (one import share) +131 · 3d1df12d7 (one food-source count) -221 · b893dcda1
    // (annotations dated) +139 · 02b8da4b3 0 · b79dfa98b (the asOf field withdrawn) -29 · f26949e69 0 · 848dd7dc1 (the
    // projection re-spelled for the observed-shape gate 0) +17 · eb4c508e1 0 · 97209d8fc (the viability note's one
    // fallback, a trim) -24. The sum closes exactly: 678,351 + 1,271 = 679,622. Generation code, where it belongs; the
    // first-paint closure arm above is green on the same build.
    expect(size).toBeGreaterThan(300_000);
    // 2026-11-07, MERGE-R2 (the chair's standing ruling: trim where no output byte moves, then re-record; vetoable by the
    // owner): 704,657 -> 707,703, measured 707,702 by fresh `vite build`s of git archives. Shared base 76febf9b0 678,351;
    // FIRST PARENT a8daff92c (the integration branch) 681,779 (+3,428: W0 +1,271 recorded above, the review-intake and
    // later lines +2,157); SECOND PARENT fc4cb0b9f (the rung-2 landing) 704,656, reproduced (+26,305, attributed at file
    // end); the merge 10b8f09b4's composition -382 of interaction. Sum: 678,351 + 3,428 + 26,305 - 382 = 707,702. No trim
    // that moves no output byte was found; the first-paint closure arm is green on the same build.
    // CEILING 679_000 -> 696_670 (2026-11-07, THE PEOPLE CAR'S LANDING, PEOPLE-LAND second seat, brief step 5; ODQ
    // §934.105, VETOABLE BY THE OWNER): measured 696,669 at the tip; the bound is strict, so the ceiling is the measured
    // figure + 1, with NO cross-environment margin (the brief: the measured figure). Fresh builds at every first-parent point
    // (the landing's build cures applied): the base 262e8b255 681,803 (2,803 over 679,000 before the car: the integration
    // merges) · lane 1 +12,929 (the cast's generators) · lane 2 +248 · lane 3 +3,366 · lane 4 +549 · 5A -447 · 5B +3 ·
    // step 1 -1,782 (the shim and the grouping out) · L0 0 · the cures and records 0. Sum: 681,803 + 12,929 + 248 + 3,366
    // + 549 - 447 + 3 - 1,782 = 696,669. Nothing eager re-merged: the first-paint closure arm reads 8 chunks.
    // CEILING 696_670 (the car's) / 707_703 (MERGE-R2's) -> 722_205 (2026-11-08, MERGE-CAR; VETOABLE BY THE OWNER): measured
    // 722,204 at the tip; the bound is strict, so the measured figure + 1. Fresh builds of git archives: the base 262e8b255
    // 681,803 · the integration parent +25,899 (707,702) · the car +14,866 (696,669) · the merge's interaction -491
    // (722,077) · 4c39885fc 0 · the composition cure b19740ab3 +127. Sum: 681,803 + 25,899 + 14,866 - 491 + 127 = 722,204.
    // CEILING 722_205 -> 726_454 (2026-11-09, MERGE-TRAIN, the W0-CLOSE idiom at the train's final tip; VETOABLE BY THE OWNER):
    // measured 726,453 at the tip; the bound is strict, so the measured figure + 1. Fresh builds of git archives of each merge
    // point's tip: the base 2053a809c 717,151 · ALLEGIANCE-CAR1 -492 · CAR2 +1,447 · CAR3 0 · WRITE-TITLES-14 0 ·
    // OWNER-WORDS-DOSSIER -4 · the three small lanes 0 · CAR4 +8,351 (the goals, people/goals.js, and the title secrets) · the
    // cures after it 0. Sum: 717,151 - 492 + 1,447 - 4 + 8,351 = 726,453.
    // CEILING 726_454 -> 867_093 (2026-11-15, TAIL-CLOSE-DOORS-2, THE CLOSE's final tree, the joined line at f76fe38fd;
    // re-recorded under the owner's word of 2026-11-15 07:50 UTC in the chair's chat ("i defer all of hte waiting on me's to you"), by the chair's decision A; vetoable: the engine chunk's ceiling raised to its measured size): measured 867,092 at the final tree by a fresh
    // `npm run build`, read by this arm (VERIFY_DIST=1); the bound is strict, so the measured figure + 1. Old 726,454, new
    // 867,093, the difference +140,639. The cause: the round's generator and data growth (the close's generator cures and
    // the tail lanes' data: the size measure docs/chair/2026-11-15/close/SIZE-BUDGETS-MEASURE.md read 865,589 at its earlier
    // tree); the trim of sixteen riders (e44d42aaf) moved first-paint modules, not this chunk. Not bisected by merge point at
    // this pass. VETOABLE: a veto reverts this commit and this arm reads red again.
    // CEILING 867_093 -> 867_295 (2026-11-15, TAIL-CLOSE-DOORS-4, THE CLOSE's FINAL TREE, after the cure, the presumed pass, the
    // repair and the worker's ceiling merged and the edge bundles re-derived; re-recorded at the close's final tree under the owner's word of 2026-11-15 07:50 UTC and the chair's decision A (ruling B2); vetoable): measured 867,294 by one
    // fresh `npm run build`, read by this arm (VERIFY_DIST=1); the bound is strict, so the measured figure + 1. Old 867,093
    // (measured 867,092 at dfd45489c), the difference +202. The cause by name: the cure of the repeated secret, b778c3f9a in
    // src/generators/people/castPowers.js (lane/tail-close-secret; the late mint's registry of secrets answers for the form the
    // secret will carry), the same +202 the worker bundle's attribution names; the repair's two engine files are format and
    // types only (stressFactions.js imports unpacked, candidateEvents.js any-holes typed): no byte. VETOABLE: a veto reverts this
    // commit and this arm reads red again.
    // CEILING 867_295 -> 872_758 (2026-11-15, BAR2-CLOSE-DOORS-1, THE CLOSE OF THE ROUND BAR2, the joined line 59185b62a + the
    // sweep-a repair 87bbb6c87, the edge bundles re-derived; re-recorded ONCE under the chair's ruling B3, the owner's word of
    // 2026-11-15 07:50 UTC deferring the size budgets to the chair, the chair's decision A; vetoable): measured 872,757 by one fresh
    // `npm run build`, read by this arm (VERIFY_DIST=1); the bound is strict, so the measured figure + 1. Old 867,295 (the line's
    // closed tip 74ded1800 measured 867,294, built the same way), the difference +5,463. The cause: the src/ cures of the round's
    // five branches AS A WHOLE (lane/bar2-corpus, -services, -places, -people, -labels), with the chunk's MEMBERSHIP moved: two
    // modules now route into the eager engine core (src/domain/display/foodBalanceBar.js, src/domain/facts/presence.js) and three
    // are excised from the engine's shared domain (labels' one line of vite.config.js: display/magicProvisionShown.js,
    // facts/magicSource.js; sweep-a's facts/ironAtHand.js: magicProvisionShown moved out of tradeListDisplay -4,925 into
    // coherence-lazy +6,699). VETOABLE: a veto reverts this commit and this arm reads red again.
    // CEILING 872_758 -> 878_205 (2026-11-15, BAR3-CLOSE-DOORS-1, THE CLOSE OF THE ROUND BAR3 (the joined line 98363cb84 + the sweep-a repair through 03abf16cd, merged 1ac74a4c0; the edge bundles re-derived 9d7c7fbc5 and holding after the last merge);
    // re-recorded ONCE under the chair's ruling B3, the owner's word of 2026-11-15 07:50 UTC deferring the size budgets to the
    // chair; vetoable): measured 878,204 by one fresh `npm run build`, read by this arm (VERIFY_DIST=1); the bound is strict, so
    // the measured figure + 1. Old 872,758 (the line's closed tip 83fc14ad6 measured 872,757, built the same way), the difference
    // +5,447. The cause: the src/ cures of the round's seven branches AS A WHOLE (corpus, services, places, labels, defecon,
    // people, powers) and the sweep seat's display leaf; the sweep seat's chunking cure (03abf16cd) moves no byte of this chunk
    // (878,204 before it and after). VETOABLE: a veto reverts this commit and this arm reads red again.
    // CEILING 878_205 -> 878_554 (2026-11-16, BAR3-CLOSE-DOORS-2, THE CLOSE OF THE ROUND BAR3, Part 2's seat, after the merge of
    // lane/bar3-close-sweep-b-2026-11-16 at f319ee76e (b46b26d92) and the edge bundles re-derived (96f138f87); re-recorded ONCE under the
    // chair's ruling B3, the owner's word of 2026-11-15 07:50 UTC deferring the size budgets to the chair; vetoable): measured 878,553 by
    // one fresh `npm run build`, read by this arm (VERIFY_DIST=1); the bound is strict, so the measured figure + 1. The difference +348.
    // The cause: BAR3-CLOSE-SWEEP-B's src/ cures (a 5bb670f5a history's native roster; c 1a5ee3639 + 23d590668 the section regen keeps the
    // born quarrels; d efdb3841d; f ef1e2a8c9 the leaf split): the merge commit b46b26d92 alone, built the same way, reads 878,553 too
    // (the sweep's own measure). VETOABLE: a veto reverts this commit and this arm reads red again.
    // CEILING 878_554 -> 881_331 (2026-11-16, BAR4-CLOSE-DOORS-1, THE CLOSE OF THE ROUND BAR4, after THE ONE MERGE of 600b7683a,
    // merged abf643259, the edge bundles re-derived e8852a5b5; re-recorded ONCE under the chair's ruling B3, the owner's word of
    // 2026-11-15 07:50 UTC deferring the size budgets to the chair; vetoable): measured 881,330 by one fresh `npm run build`, read by
    // this arm (VERIFY_DIST=1); the bound is strict, so the measured figure + 1. The difference +2,777 (c4ac1ef84a, built the same way,
    // reads 878,553). The cause, the round's branches AS A WHOLE; the largest by their hand-backs' own measures: BAR4-PEOPLE +2,315
    // (the tie draw's pair readings and the title lines), BAR4-SAFETY +1,854 (safetyLineTruth, guardPay, conflicts, rulingStructure),
    // BAR4-HISTORY +578 (the twins, the place and the legitimacy readings); the joined f19c3b28b read 882,001, BAR4-SCENES-2 882,000,
    // BAR4-FIRSTPAINT 881,999, and the repair seat's last cures -669. VETOABLE: a veto reverts this commit and this arm reads red again.
    // CEILING 881_331 -> 904_174 (2026-11-18, CLOSE-DOORS-1B, THE CLOSE OF 2026-11-18, after the close's three merges, merged 7a7204c00;
    // re-recorded ONCE under the chair's ruling CL3, the owner's word of 2026-11-18 03:03:46 UTC; vetoable): measured 904,173 by one
    // fresh `npm run build`, read by this arm (VERIFY_DIST=1); the bound is strict, so the measured figure + 1. The difference +22,843
    // (6483322cc and 600b7683a, built the same way, read 881,330). THE CAUSE, MEASURED BY ROUND (one build of each boundary): SECRETS-1
    // and DEBT-1 (JOIN-17 points 30 to 32) +8,731; BIRTH-3 and the sixth chair's points 36 to 53 (33 to 53) +5,416; BAR7 (points 20 to
    // 29) +3,915; then BAR6 (1 to 11) +2,334, BAR5 (JOIN-16 1 to 9) +2,267, the seam (12 to 19) +180; the close's merges +0.
    // CEILING 904_174 -> 909_928 (2026-11-19, LASTCLOSE-SIGN, THE LAST CLOSE BEFORE THE DEPLOY, after LASTCLOSE-DOORS (point 71) and
    // the edge bundles re-derived (319d75ac1); re-recorded ONCE, a rise under 60,000 B, the seat's by the brief; vetoable): measured
    // 909,927 by one fresh `npm run build`, read by this arm (VERIFY_DIST=1); the bound is strict, so the measured figure + 1. The
    // difference +5,754 (0dee69e17, built the same way, reads 904,173). THE CAUSE, BY LANDING STEP (one build at each): K-WATCH,
    // K-POWERS, K-WATCH-2 (48, 49, 57) +2,942; LAST-DECLARE (69) +1,150; FAULTS-PEOPLE (62) +1,026; MARKS-2 (56) +587; K-PEOPLE, PEOPLE-2
    // (50, 58) +284; FAULTS-WATCH (66) +275; FAULTS-ROWS (65) +243; LAST-VARIETY (70) +157; FAULTS-NEED (61) +102; FAULTS-BIRTH's
    // follow-ups (68) +74; FAULTS-BIRTH (63) +72; FR25 (67) +64; J-INCOME-2 (54) -1,222 (the rites' reader retired); the desks, PDF-2b,
    // FAULTS-TOOLS, FAULTS-DESKS and point 71 +0.
    expect(size).toBeLessThan(909_928);
  });

  // ── T13 TRANS: the transcendental kernel's CHUNK PLACEMENT ───────────────
  // `src/kernel/detMath.js` replaces the 22 implementation-approximated Math
  // functions across the seeded trees. Its placement is a BUDGET decision, not a
  // taste one, and it is pinned here because the measurement that forced it is not
  // reproducible by reading the source: routed into the eager `kernel` chunk it
  // costs the first-paint closure ~2,086 B against a 995 B margin (a red, and an
  // owner-gated ceiling ask); routed into the big lazy `engine` chunk it costs
  // bill row 13 the same way, against 661 B. It therefore rides its OWN small lazy
  // chunk (the settlement-normalize / custom-schema precedent). Nothing about that
  // is visible to a reader of detMath.js, so a future lane deleting the
  // manualChunks rule as "redundant" would silently re-create a budget red.
  //
  // The SOURCE arm runs everywhere (no dist needed) and is the one that actually
  // stops the regression; the DIST arms below prove the rule does what it says.
  it('the det-math manualChunks rule is present in vite.config.js', () => {
    const config = readFileSync(join(process.cwd(), 'vite.config.js'), 'utf-8');
    // Liveness anchor first: prove we read the real config, so an empty or moved
    // read reds HERE rather than passing every absence claim below vacuously.
    expect(config).toContain("if (id.includes('/src/kernel/'))");
    expect(
      config,
      'the det-math chunk rule is gone — detMath.js would fall through to the EAGER'
      + ' kernel chunk and red the first-paint closure budget (measured: +2,086 B raw'
      + ' against a 995 B margin). Re-read the rule comment before removing it.',
    ).toContain("if (id.includes('/src/kernel/detMath.js'))");
    expect(
      config,
      'the det-math-decay rule is gone — the lazy wrappers would share the core chunk and'
      + ' the first-paint closure would pay for exp2Det/halfLifeKeep it never calls',
    ).toContain("if (id.includes('/src/kernel/detMathDecay.js'))");
    // The DECAY rule must precede the CORE rule: `detMath.js` is a substring of
    // `detMathDecay.js`'s path check only in the other direction, but the core rule's
    // `id.includes('/src/kernel/detMath.js')` does NOT match the decay file — still, the
    // order is pinned so a future reader cannot reorder them into ambiguity.
    expect(
      config.indexOf("id.includes('/src/kernel/detMathDecay.js')"),
    ).toBeLessThan(config.indexOf("id.includes('/src/kernel/detMath.js')"));
    // ORDER MATTERS: the specific rule must precede the general /src/kernel/ one,
    // or it never fires. A containment check alone would miss a re-ordering.
    expect(
      config.indexOf("id.includes('/src/kernel/detMath.js')"),
      'the det-math rule now sits AFTER the general /src/kernel/ rule, so it can never'
      + ' fire — detMath would ride the eager kernel chunk again',
    ).toBeLessThan(config.indexOf("if (id.includes('/src/kernel/'))\n"));
  });

  it.skipIf(!requireDistRead)('detMath rides its own lazy chunk, never the eager kernel chunk', () => {
    const files = readdirSync(assetsDir);
    const kernelChunks = files.filter((f) => /^kernel-[A-Za-z0-9_-]+\.js$/.test(f));
    expect(kernelChunks.length, 'expected exactly one kernel chunk').toBe(1);
    const kernelSrc = readFileSync(join(assetsDir, kernelChunks[0]), 'utf-8');
    // THE MARKER WAS CHOSEN BY READING A REAL EMITTED CHUNK, NOT BY GUESSING AT THE
    // SOURCE. Two traps were measured and avoided. (1) Minification mangles every
    // identifier, so names are useless. (2) The obvious literal `6227020800` (1/13!) is
    // NOT present in the output at all — esbuild constant-folds `1 / 6227020800` to
    // `16059043836821613e-26` — and it is not detMath-specific anyway, because
    // `detPow.js` carries the same factorial — it DID ride this chunk the moment T13
    // Car 4 (v) gave it consumers, at a MEASURED 744 B, so it is lazy now (vite.config).
    // What survives folding AND belongs only to detMath is its log10 change-of-base constant, its underflow rail, and its Cody-Waite ln2
    // high word. Any ONE of them here means detMath leaked into first paint.
    const DET_MATH_FINGERPRINT = /3010299956639812|-1075|6931471803691238/;
    expect(
      DET_MATH_FINGERPRINT.test(kernelSrc),
      'the eager kernel chunk now carries detMath — the first-paint closure budget is'
      + ' about to red. Check the manualChunks det-math rule.',
    ).toBe(false);

    // NON-VACUITY, and it is not optional: an absence assertion over a fingerprint that
    // matches nothing passes forever. When a det-math chunk exists (i.e. some consumer
    // reaches the kernel), the SAME regex must match it — that is the proof this arm can
    // see. When no consumer exists yet the module is tree-shaken away entirely, there is
    // no chunk to check and the absence above is trivially true, which we say out loud
    // rather than dress up as a pass.
    const detMathChunks = files.filter((f) => /^det-math-(?!decay-)[A-Za-z0-9_-]+\.js$/.test(f)); // the core chunk, never its lazy sibling det-math-decay
    if (detMathChunks.length) {
      expect(
        DET_MATH_FINGERPRINT.test(readFileSync(join(assetsDir, detMathChunks[0]), 'utf-8')),
        'the det-math fingerprint no longer matches the det-math chunk itself — the marker'
        + ' has rotted, so the absence check above is proving nothing. Re-derive it from the'
        + ' emitted chunk.',
      ).toBe(true);
    }
  });

  // ── The affordance manifest stays a LAZY LEAF (Composer V2 §2) ───────────
  // The manifest (domain/events/affordanceManifest.js) rides the lazy composer
  // chunk exactly like registryProse — never the eager closure. A NAMED guard
  // (not just the byte ratchet): the module embeds a sentinel string constant;
  // if any eager module ever imports the manifest, the sentinel lands in a
  // closure chunk and this fails with the culprit visible in the breakdown.
  it('the affordance manifest is ABSENT from the entry transitive static closure', () => {
    const { files } = entryStaticClosure();
    const carriers = files.filter(f =>
      readFileSync(join(assetsDir, f), 'utf-8').includes('AFFORDANCE_MANIFEST_LAZY_SENTINEL'));
    expect(
      carriers,
      `the affordance manifest reached first paint via ${carriers.join(', ')} — it must stay a lazy leaf (registryProse idiom)`,
    ).toHaveLength(0);
  });

  // ── The guidance registry stays a LAZY LEAF (W-GUIDE-1 §2) ───────────────
  // Same registryProse idiom as the affordance manifest above. NON-VACUOUS by
  // construction: the AFFORDANCE sentinel is a dead standalone `export const`
  // that Rollup tree-shakes out of the app bundle, so its absence guard proves
  // nothing. The guidance sentinel instead rides a LIVE property of the retained
  // GUIDANCE_REGISTRY object a lazy consumer (HelpPopover, through whisperById) reads, so it
  // survives into the lazy chunk — and we assert BOTH absence from the entry AND
  // presence in some chunk (the real non-vacuity check).
  it('the guidance registry is ABSENT from the entry transitive static closure', () => {
    const { files } = entryStaticClosure();
    const carriers = files.filter(f =>
      readFileSync(join(assetsDir, f), 'utf-8').includes('GUIDANCE_REGISTRY_LAZY_SENTINEL'));
    expect(
      carriers,
      `the guidance registry reached first paint via ${carriers.join(', ')} — it must stay a lazy leaf (registryProse idiom)`,
    ).toHaveLength(0);
  });

  // THE WORLD THESE TWO SENTINELS STAND IN (RE-AIMED 2026-12-21, POP-UPS 5; the owner's order "Remove the ? And their associated
  // text"). The form's "?" (HelpPopover) and the Library's health word's note (SurveyorGlossary) are mounted by no file any
  // more, so the registry and the glossary they read ship in no chunk. OLD: each sentinel PRESENT in some lazy chunk, always.
  // NEW, by the idiom this file already uses for SurveyorNote below: the world is read live from the tree; while the
  // component is mounted by no file its sentinel is in NO chunk, and once a file mounts it the presence check applies as it
  // always stood. The absence-from-first-paint guards are untouched.
  const importersOf = (name) => walkSourceFiles(resolve(process.cwd(), 'src'))
    .filter((f) => !f.endsWith(`${name}.jsx`))
    .filter((f) => new RegExp(`(?:\\bfrom\\s*|\\bimport\\s*\\(\\s*|(?:^|[;{}])\\s*import\\s*)['"][^'"]*\\/${name}(?:\\.jsx)?['"]`, 'm')
      .test(readFileSync(f, 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')));
  const HELP_POPOVER_MOUNTED = importersOf('HelpPopover').length > 0;
  const SURVEYOR_GLOSSARY_MOUNTED = importersOf('SurveyorGlossary').length > 0;
  const chunksCarrying = (sentinel) => readdirSync(assetsDir)
    .filter(f => f.endsWith('.js'))
    .filter(f => readFileSync(join(assetsDir, f), 'utf-8').includes(sentinel));

  it.skipIf(!requireDistRead)('the guidance registry ships exactly when HelpPopover is mounted: its sentinel is in NO chunk while no file mounts it, and in a lazy chunk once one does', () => {
    if (!HELP_POPOVER_MOUNTED) {
      expect(
        chunksCarrying('GUIDANCE_REGISTRY_LAZY_SENTINEL'),
        'the guidance registry ships while no file mounts HelpPopover: something else reaches the retained GUIDANCE_REGISTRY object, so its lazy-leaf guard must be re-read',
      ).toEqual([]);
      return;
    }
    expect(
      chunksCarrying('GUIDANCE_REGISTRY_LAZY_SENTINEL').length,
      'the guidance registry sentinel was tree-shaken out of every chunk: the lazy-leaf guard above would be vacuous. Ensure a lazy consumer reads the retained GUIDANCE_REGISTRY object (HelpPopover does, through whisperById).',
    ).toBeGreaterThan(0);
  });

  // ── The Surveyor's-notes sidecar stays a LAZY LEAF (W-GUIDE-2 §4) ─────────
  // Same registryProse idiom as the guidance registry above. guidanceNotes.js
  // is a zero-import lazy leaf imported ONLY by SurveyorNote.jsx (mounted in the
  // lazy settlements chunk via SampleDashboard). The sentinel rides a LIVE
  // property of the retained GUIDANCE_NOTES object (noteKeyFor reads .lines), so
  // it survives DCE into the lazy chunk — assert BOTH absence from the entry AND
  // presence in some chunk (the real non-vacuity check).
  it('the guidance notes sidecar is ABSENT from the entry transitive static closure', () => {
    const { files } = entryStaticClosure();
    const carriers = files.filter(f =>
      readFileSync(join(assetsDir, f), 'utf-8').includes('GUIDANCE_NOTES_LAZY_SENTINEL'));
    expect(
      carriers,
      `the guidance notes sidecar reached first paint via ${carriers.join(', ')} — it must stay a lazy leaf (registryProse idiom); an eager import of SurveyorNote/guidanceNotes leaked it`,
    ).toHaveLength(0);
  });

  // THE WORLD THIS SENTINEL STANDS IN (L25, the chair's ruling Y-17 point 2 (f)). The sidecar ships only while a page
  // mounts SurveyorNote.jsx, and no src file imports it today (its mount left SampleDashboard). So the presence check is
  // split by that world, read live from the tree, never a bare "if present": while SurveyorNote is mounted by no file,
  // the sentinel is in NO chunk of the build (it does not ship); once a file mounts it, the presence check applies as
  // it always stood.
  const surveyorNoteImporters = () => walkSourceFiles(resolve(process.cwd(), 'src'))
    .filter((f) => !f.endsWith('SurveyorNote.jsx'))
    .filter((f) => /(?:\bfrom\s*|\bimport\s*\(\s*|(?:^|[;{}])\s*import\s*)['"][^'"]*\/SurveyorNote(?:\.jsx)?['"]/m
      .test(readFileSync(f, 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')));
  const SURVEYOR_NOTE_MOUNTED = surveyorNoteImporters().length > 0;

  // RE-AIMED (2026-12-21, POP-UPS 5; the owner's order "Remove the ? And their associated text"). OLD: the scan's positive
  // control was HelpPopover's importers (the form's "?", mounted then). NEW: HelpPopover is mounted by no file, so the
  // positive control is a part that is mounted today, the action line (organic/ActionLine.jsx); the three components whose
  // worlds this file reads still exist as files.
  it('the world is read live: the importer scan finds a mounted component\'s importers, and the three components read exist', () => {
    for (const rel of ['src/components/guidance/SurveyorNote.jsx', 'src/components/compendium/HelpPopover.jsx', 'src/components/guidance/SurveyorGlossary.jsx']) {
      expect(existsSync(resolve(process.cwd(), rel)), rel).toBe(true);
    }
    const mountedImporters = walkSourceFiles(resolve(process.cwd(), 'src'))
      .filter((f) => /['"][^'"]*\/ActionLine(?:\.jsx)?['"]/.test(readFileSync(f, 'utf-8')));
    expect(mountedImporters.length, 'the scan finds no importer of a mounted component: its reading of the world is vacuous').toBeGreaterThan(0);
    expect(importersOf('ActionLine').length, 'the stricter scan the worlds are read with finds them too').toBeGreaterThan(0);
  });

  it.skipIf(!requireDistRead)('the guidance notes ship exactly when SurveyorNote is mounted: their sentinel is in NO chunk while no file mounts it, and in a lazy chunk once one does', () => {
    if (!SURVEYOR_NOTE_MOUNTED) {
      const carriers = readdirSync(assetsDir)
        .filter(f => f.endsWith('.js'))
        .filter(f => readFileSync(join(assetsDir, f), 'utf-8').includes('GUIDANCE_NOTES_LAZY_SENTINEL'));
      expect(
        carriers,
        'the guidance notes sidecar ships while no file mounts SurveyorNote: something else reaches guidanceNotes.js, so its lazy-leaf guard must be re-read',
      ).toEqual([]);
      return;
    }
    const carriers = readdirSync(assetsDir)
      .filter(f => f.endsWith('.js'))
      .filter(f => readFileSync(join(assetsDir, f), 'utf-8').includes('GUIDANCE_NOTES_LAZY_SENTINEL'));
    expect(
      carriers.length,
      'the guidance notes sentinel was tree-shaken out of every chunk — the lazy-leaf guard above would be vacuous. Ensure a lazy consumer reads the retained GUIDANCE_NOTES object (SurveyorNote does).',
    ).toBeGreaterThan(0);
  });

  // ── The generated glossary stays a LAZY LEAF (W-GUIDE-2 §6) ───────────────
  // glossary.js derives from the affordance manifest (itself a lazy leaf) + the
  // state/capacity/corruption legends; it is imported only by the lazy "what am
  // I reading?" affordance (SurveyorGlossary → HealthPip, on the lazy settlement
  // card / map surfaces). If it reached first paint it would drag the affordance
  // manifest eager with it (and blow the manifest's own guard) — so assert BOTH
  // absence from the entry AND presence in some chunk.
  it('the glossary is ABSENT from the entry transitive static closure', () => {
    const { files } = entryStaticClosure();
    const carriers = files.filter(f =>
      readFileSync(join(assetsDir, f), 'utf-8').includes('GLOSSARY_LAZY_SENTINEL'));
    expect(
      carriers,
      `the glossary reached first paint via ${carriers.join(', ')} — it must stay a lazy leaf; an eager import of SurveyorGlossary/glossary.js leaked it (and would drag the affordance manifest eager)`,
    ).toHaveLength(0);
  });

  // RE-AIMED (2026-12-21, POP-UPS 5), split by the world as the guidance registry's above: SurveyorGlossary is mounted by no file.
  it.skipIf(!requireDistRead)('the glossary ships exactly when SurveyorGlossary is mounted: its sentinel is in NO chunk while no file mounts it, and in a lazy chunk once one does', () => {
    if (!SURVEYOR_GLOSSARY_MOUNTED) {
      expect(
        chunksCarrying('GLOSSARY_LAZY_SENTINEL'),
        'the glossary sentinel ships while no file mounts SurveyorGlossary: something else retains the GLOSSARY object, so its lazy-leaf guard must be re-read',
      ).toEqual([]);
      return;
    }
    expect(
      chunksCarrying('GLOSSARY_LAZY_SENTINEL').length,
      'the glossary sentinel was tree-shaken out of every chunk — the lazy-leaf guard above would be vacuous. Ensure a lazy consumer reads the retained GLOSSARY object (SurveyorGlossary → HealthPip does).',
    ).toBeGreaterThan(0);
  });

  // ── First-paint byte budget (the monotone ratchet) ───────────────────────
  // The constitutional first-paint law (law 5). VERIFY_DIST-gated: measuring a
  // stale pre-build dist is exactly how it once went vacuous and let +293 B ride
  // green (header above). It runs ONLY post-build (`npm run verify:dist`).
  it.skipIf(!requireDistRead)(`entry static closure raw bytes stay under the first-paint budget (${CLOSURE_BUDGET_BYTES})`, () => {
    const { files } = entryStaticClosure();
    let total = 0;
    const lines = [];
    for (const f of files.sort()) {
      const sz = statSync(join(assetsDir, f)).size;
      total += sz;
      lines.push(`  ${String(sz).padStart(9)}  ${f}`);
    }
    // Surface the breakdown on failure so a regression names the culprit.
    expect(
      total,
      `first-paint static closure = ${total} bytes (budget ${CLOSURE_BUDGET_BYTES}):\n${lines.join('\n')}`,
    ).toBeLessThanOrEqual(CLOSURE_BUDGET_BYTES);
  });

  it.skipIf(!requireDistRead)(
    `entry static closure gzip bytes stay under ${CLOSURE_GZIP_BUDGET_BYTES}`,
    () => {
      const { gzipTotal, breakdown } = entryTransferMeasurement();
      expect(
        gzipTotal,
        `first-paint gzip transfer = ${gzipTotal} B (budget ${CLOSURE_GZIP_BUDGET_BYTES}):\n${breakdown}`,
      ).toBeLessThanOrEqual(CLOSURE_GZIP_BUDGET_BYTES);
    },
  );

  it.skipIf(!requireDistRead)(
    `entry static closure Brotli bytes stay under ${CLOSURE_BROTLI_BUDGET_BYTES}`,
    () => {
      const { brotliTotal, breakdown } = entryTransferMeasurement();
      expect(
        brotliTotal,
        `first-paint Brotli transfer = ${brotliTotal} B (budget ${CLOSURE_BROTLI_BUDGET_BYTES}):\n${breakdown}`,
      ).toBeLessThanOrEqual(CLOSURE_BROTLI_BUDGET_BYTES);
    },
  );

  // ── modulePreload hint (secondary check) ─────────────────────────────────
  it('index.html does NOT preload vendor-pdf', () => {
    const html = readFileSync(join(distDir, 'index.html'), 'utf-8');
    const preloadRe = /<link\s+rel="modulepreload"[^>]*href="[^"]*vendor-pdf[^"]*"/g;
    const matches = html.match(preloadRe) || [];
    expect(matches).toHaveLength(0);
  });
});

// ── Source-level lazy-import contract ───────────────────────────────────────
// Runs without dist/. Asserts that the components that trigger a PDF
// export use dynamic import() rather than a top-level static import,
// so the lazy chain stays intact through source-level refactors.

describe('Tier 9.7 — source uses dynamic import for PDF generation', () => {
  const lazyConsumers = [
    'src/components/SettlementDetail.jsx',
    'src/components/SingleDossierSuccessPage.jsx',
  ];

  for (const file of lazyConsumers) {
    it(`${file} uses dynamic import('.../generateSettlementPDF.js')`, () => {
      const source = readFileSync(resolve(process.cwd(), file), 'utf-8');
      // Must contain a dynamic import targeting the PDF generator.
      expect(source).toMatch(/import\(['"][^'"]*generateSettlementPDF[^'"]*['"]\)/);
      // Must NOT have a top-level static import of @react-pdf/renderer
      // (that would force the chunk into the consumer's chunk graph).
      expect(source).not.toMatch(/^import\s.*from\s+['"]@react-pdf\/renderer['"]/m);
    });
  }
});

// ── F41 — PDF render runs in a Web Worker ────────────────────────────────────
// @react-pdf's toBlob() reconcile + layout + serialization used to freeze the
// main thread for multiple seconds on a big dossier. The render now lives in
// src/utils/pdfRender.worker.js; src/utils/generateSettlementPDF.js posts the
// serializable SettlementPDF props to it and receives the Blob back. These
// source contracts pin the architecture:
//
//   1. The main-thread entry has NO static import of @react-pdf/renderer —
//      the worker carries its own bundle; the main thread touches vendor-pdf
//      only via the dynamic-import fallback (worker construction failure).
//   2. The entry constructs the worker with Vite's statically-analyzable
//      `new Worker(new URL('…', import.meta.url), { type: 'module' })` form —
//      anything else and Vite can't emit the worker as its own lazy asset.
//   3. The fallback is feature-detected (`typeof Worker`), never user-agent
//      sniffed.
//   4. The worker module imports the window shim BEFORE @react-pdf — the
//      vendor browser build reads `window.*` unguarded, and module graphs
//      evaluate dependencies in import order, so ordering IS the fix.

describe('F41 — PDF worker source contracts', () => {
  const entrySrc = readFileSync(resolve(process.cwd(), 'src/utils/generateSettlementPDF.js'), 'utf-8');
  const workerSrc = readFileSync(resolve(process.cwd(), 'src/utils/pdfRender.worker.js'), 'utf-8');

  it('generateSettlementPDF.js has NO static @react-pdf/renderer import (worker owns the render)', () => {
    expect(entrySrc).not.toMatch(/^import\s.*from\s+['"]@react-pdf\/renderer['"]/m);
    // The fallback still reaches the renderer — dynamically.
    expect(entrySrc).toMatch(/import\(['"]@react-pdf\/renderer['"]\)/);
  });

  it('generateSettlementPDF.js constructs the render worker via the Vite worker syntax', () => {
    expect(entrySrc).toMatch(/new Worker\(\s*new URL\(['"]\.\/pdfRender\.worker\.js['"],\s*import\.meta\.url\)/);
    expect(entrySrc).toMatch(/type:\s*['"]module['"]/);
  });

  it('generateSettlementPDF.js feature-detects Worker (no user-agent sniffing)', () => {
    expect(entrySrc).toMatch(/typeof Worker/);
    expect(entrySrc).not.toMatch(/userAgent/);
  });

  it('pdfRender.worker.js imports the window shim BEFORE @react-pdf/renderer', () => {
    const shimAt = workerSrc.indexOf("import './pdfWorkerShim.js'");
    const pdfAt = workerSrc.search(/import\s.*from\s+['"]@react-pdf\/renderer['"]/);
    expect(shimAt, 'worker must import ./pdfWorkerShim.js').toBeGreaterThanOrEqual(0);
    expect(pdfAt, 'worker must import @react-pdf/renderer').toBeGreaterThanOrEqual(0);
    expect(shimAt, 'shim import must precede the @react-pdf import').toBeLessThan(pdfAt);
    // And it renders the real document component.
    expect(workerSrc).toMatch(/from\s+['"]\.\.\/pdf\/SettlementPDF\.jsx['"]/);
  });

  // The worker's own module scope must stay free of dynamic import(). The
  // rationale is stated once, in src/utils/pdfRender.worker.js's docblock — it
  // is a latency contract, NOT the old build constraint (worker.format is 'es'
  // here, and townScene.worker code-splits under it, so a split PDF graph would
  // build fine). Vendored deps are the build's problem; this pins our file so a
  // future edit fails with a named culprit.
  it('pdfRender.worker.js contains no dynamic import()', () => {
    const code = workerSrc
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '');
    expect(code).not.toMatch(/import\(/);
  });
});

// ── F41 — built worker asset (needs dist/) ───────────────────────────────────
describe.runIf(distExists)('F41 — PDF worker chunk contract', () => {
  it.skipIf(!requireDistRead)('the worker is emitted as its own asset and carries the PDF stack', () => {
    const files = readdirSync(assetsDir);
    const worker = files.find(f => /^pdfRender\.worker-[A-Za-z0-9_-]+\.js$/.test(f));
    expect(worker, 'expected a pdfRender.worker-<hash>.js asset').toBeDefined();
    // It must actually contain the renderer — a tiny worker file would mean
    // the PDF stack silently failed to bundle in and the render will throw.
    const size = statSync(join(assetsDir, worker)).size;
    expect(size).toBeGreaterThan(500_000);
  });

  it('the worker asset is ABSENT from the entry transitive static closure', () => {
    const { files } = entryStaticClosure();
    const workerInClosure = files.filter(f => /^pdfRender\.worker-/.test(f));
    expect(
      workerInClosure,
      `the PDF worker reached first paint via the static graph. Closure:\n  ${files.join('\n  ')}`,
    ).toHaveLength(0);
  });

  it('index.html does NOT preload the PDF worker', () => {
    const html = readFileSync(join(distDir, 'index.html'), 'utf-8');
    const preloadRe = /<link\s+rel="modulepreload"[^>]*href="[^"]*pdfRender\.worker[^"]*"/g;
    expect(html.match(preloadRe) || []).toHaveLength(0);
  });
});

// ── WEAVE ST-2 — the goods namespace surface law ─────────────────────────────
// The goods vocabulary is split across nine physical modules and unified as a
// LOGICAL namespace: a types-only vocabulary (src/domain/goods.schema.js) plus
// two physical index surfaces. `data/resourceChains.js:1-17` states in the
// tree's own words why a single merged catalog is forbidden — "DO NOT re-export
// these from resourceData.js — an eager re-export would re-drag them into first
// paint" — and an index module IS a re-export, so the same law binds the
// surfaces. It reduces to two sentences:
//
//   • data/goods/identity.js (EAGER surface) may re-export only tables that are
//     ALREADY in the first-paint module graph. Anything else it re-exports gets
//     dragged into the closure the moment an eager consumer imports it.
//   • data/goods/chains.js (LAZY surface) may have NO importer in the first-
//     paint module graph. vite's isEagerData classifier is DERIVED from the
//     import graph, so one such edge re-classifies every chains-half table
//     (~390 kB of data-lazy) as first-paint data — against ~13 kB of headroom.
//
// This runs against source, needs no dist/, and reads the eager graph from
// vite.config.js's OWN derivation (EAGER_FIRST_PAINT_MODULES) rather than a
// replica: a replica drifts the first time that function changes, and a
// first-paint guard measuring a stale graph is the vacuous green this whole
// file exists to prevent. The mutant arm proves the reader can actually fail.
// @enforces src/domain/goods.schema.js "THE SURFACE LAW"

const GOODS_IDENTITY_SURFACE = 'src/data/goods/identity.js';
const GOODS_CHAINS_SURFACE = 'src/data/goods/chains.js';
const GOODS_IDENTITY_TABLES = ['src/data/resourceData.js'];
const GOODS_CHAINS_TABLES = [
  'src/data/resourceChains.js',
  'src/data/economicData.js',
  'src/data/tradeGoodsData.js',
  'src/data/finishedGoodsCategory.js',
  'src/data/supplyChainData.js',
  'src/data/supplyChainResourceIndex.js',
];

/** Static (never dynamic) relative import/re-export specifiers, comments stripped —
 *  the same reading vite.config.js's eager-graph walker performs. */
function goodsStaticSpecs(code) {
  const stripped = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const specs = [];
  for (const m of stripped.matchAll(/(?:^|[^.\w])import\s+(?:[^'"()]*?\sfrom\s+)?['"]([^'"]+)['"]/g)) specs.push(m[1]);
  for (const m of stripped.matchAll(/(?:^|[^.\w])export\s+[^'"]*?\sfrom\s+['"]([^'"]+)['"]/g)) specs.push(m[1]);
  return specs.filter((s) => s.startsWith('.'));
}

/** Every .js/.jsx file under src/, as repo-relative POSIX paths. */
function goodsSrcFiles(dir = resolve(process.cwd(), 'src'), out = []) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) goodsSrcFiles(p, out);
    else if (/\.jsx?$/.test(entry)) out.push(relative(process.cwd(), p));
  }
  return out;
}

/** Resolve a relative specifier from `fromRel` to a repo-relative path, or null. */
function goodsResolve(fromRel, spec) {
  const base = resolve(dirname(resolve(process.cwd(), fromRel)), spec);
  for (const c of [base, `${base}.js`, `${base}.jsx`, join(base, 'index.js'), join(base, 'index.jsx')]) {
    if (existsSync(c) && statSync(c).isFile()) return relative(process.cwd(), c);
  }
  return null;
}

/**
 * THE PURE READER, so the mutant arm can drive it with a fabricated tree.
 * `sources` is a Map<relPath, code>; `isEager` is the membership predicate.
 * Returns the relative paths of eager modules that statically import `target`.
 */
function eagerImportersOf(target, sources, isEager) {
  const hits = [];
  for (const [rel, code] of sources) {
    if (!isEager(rel)) continue;
    for (const spec of goodsStaticSpecs(code)) {
      if (goodsResolve(rel, spec) === target) { hits.push(rel); break; }
    }
  }
  return hits.sort();
}

describe('WEAVE ST-2 — the goods namespace surface law', () => {
  const srcFiles = goodsSrcFiles();
  const sources = new Map(srcFiles.map((rel) => [rel, readFileSync(resolve(process.cwd(), rel), 'utf-8')]));
  const eagerRel = new Set(
    [...EAGER_FIRST_PAINT_MODULES].map((abs) => relative(process.cwd(), abs)),
  );
  const isEager = (rel) => eagerRel.has(rel);

  it('the eager graph this arm reads is non-empty and contains the entry (anti-vacuity)', () => {
    // Without this, every assertion below is green-on-nothing the day the
    // export stops resolving — the failure mode that makes a guard worthless.
    expect(eagerRel.size).toBeGreaterThan(50);
    expect(eagerRel.has('src/main.jsx'), 'the entry must be in the eager graph').toBe(true);
    expect(sources.size, 'the src/ walk found no files').toBeGreaterThan(100);
  });

  it('both goods index surfaces exist where the vocabulary says they do', () => {
    for (const surface of [GOODS_IDENTITY_SURFACE, GOODS_CHAINS_SURFACE]) {
      expect(existsSync(resolve(process.cwd(), surface)), `${surface} is missing`).toBe(true);
    }
  });

  it('the EAGER identity surface re-exports only tables already in the first-paint graph', () => {
    const reExported = goodsStaticSpecs(sources.get(GOODS_IDENTITY_SURFACE))
      .map((spec) => goodsResolve(GOODS_IDENTITY_SURFACE, spec));
    expect(reExported, 'identity.js must re-export at least one table').not.toHaveLength(0);
    const lazy = reExported.filter((rel) => !isEager(rel));
    expect(
      lazy,
      `identity.js re-exports lazy module(s) ${lazy.join(', ')} — an eager consumer would drag them`
      + ' into the first-paint closure (the resourceChains.js:1-17 law).',
    ).toEqual([]);
    // And it must not reach the lazy half by ANY name, index or table.
    const chainsReach = reExported.filter((rel) => GOODS_CHAINS_TABLES.includes(rel) || rel === GOODS_CHAINS_SURFACE);
    expect(chainsReach, 'the eager surface reached the chains half').toEqual([]);
  });

  it('NO module in the first-paint graph imports the LAZY chains surface', () => {
    const offenders = eagerImportersOf(GOODS_CHAINS_SURFACE, sources, isEager);
    expect(
      offenders,
      `first-paint module(s) ${offenders.join(', ')} import ${GOODS_CHAINS_SURFACE}. vite's isEagerData`
      + ' would re-classify every chains-half table as first-paint data (~390 kB against ~13 kB of'
      + ' headroom). Import the physical table directly, or move the consumer off the eager graph.',
    ).toEqual([]);
  });

  it('the LAZY chains surface is itself absent from the first-paint module graph', () => {
    expect(
      isEager(GOODS_CHAINS_SURFACE),
      `${GOODS_CHAINS_SURFACE} entered the eager graph — some eager module reaches it transitively.`,
    ).toBe(false);
  });

  it('MUTANT: a fabricated eager importer of the chains surface is caught', () => {
    // A control that cannot fail proves nothing. Drive the same reader with a
    // synthetic tree in which an eager module imports the lazy surface.
    const fabricated = new Map([
      ['src/data/goods/chains.js', 'export const X = 1;\n'],
      ['src/fake/eagerOffender.js', "import { RESOURCE_CHAINS } from '../data/goods/chains.js';\n"],
      ['src/fake/lazyConsumer.js', "import { RESOURCE_CHAINS } from '../data/goods/chains.js';\n"],
    ]);
    const fabricatedEager = (rel) => rel === 'src/fake/eagerOffender.js';
    const caught = eagerImportersOf(GOODS_CHAINS_SURFACE, fabricated, fabricatedEager);
    expect(caught, 'the reader failed to catch a planted eager importer').toEqual(['src/fake/eagerOffender.js']);
  });

  it('MUTANT: a DYNAMIC import of the chains surface is not counted (lazy boundary)', () => {
    // The mirror control: the reader must not fire on the one edge that is
    // legitimately lazy, or every dynamic-import consumer becomes a false red.
    const fabricated = new Map([
      ['src/fake/eagerOffender.js', "const m = await import('../data/goods/chains.js');\n"],
    ]);
    const caught = eagerImportersOf(GOODS_CHAINS_SURFACE, fabricated, () => true);
    expect(caught, 'a dynamic import was counted as a static eager edge').toEqual([]);
  });

  it('tradeLinks.js — the one eager chains-half consumer — keeps its DIRECT import (FP-G4)', () => {
    // FP-G4 split finishedGoodsCategory.js out of economicData.js precisely so
    // this single first-paint edge would stop dragging the 21 kB
    // TRADE_DEPENDENCY_NEEDS table into the closure. Routing it through the
    // chains surface would undo that split and re-eager the whole half, so the
    // exception is pinned rather than left to memory.
    const rel = 'src/domain/region/tradeLinks.js';
    expect(isEager(rel), 'tradeLinks.js is expected to be in the first-paint graph').toBe(true);
    const reached = goodsStaticSpecs(sources.get(rel)).map((spec) => goodsResolve(rel, spec));
    expect(reached).toContain('src/data/finishedGoodsCategory.js');
    // anchored: the toContain directly above pins `reached` non-empty and pins the very entry this denies drifting to, so an emptied collection reds there first
    expect(reached, 'tradeLinks.js must never route through the lazy surface').not.toContain(GOODS_CHAINS_SURFACE);
  });

  it('every chains-half table stays out of the first-paint graph except the FP-G4 leaf', () => {
    const eagerTables = GOODS_CHAINS_TABLES.filter((rel) => isEager(rel));
    expect(
      eagerTables,
      'a chains-half table entered first paint; expected only the FP-G4 finishedGoodsCategory leaf',
    ).toEqual(['src/data/finishedGoodsCategory.js']);
    // The identity half is eager by design — asserted so the two halves can
    // never quietly swap places.
    expect(GOODS_IDENTITY_TABLES.every((rel) => isEager(rel))).toBe(true);
  });
});

// ── WEAVE ST-2 — the migration roster is a WALKED artifact, not a comment ────
// A1.1.4 requires "an explicit migration roster naming which of the importers
// move where". A roster written once in a header rots the first time a consumer
// is added, and a rotted roster is worse than none — it reads as a census while
// describing a tree that no longer exists. So the roster in
// src/domain/goods.schema.js is MACHINE-READ here and every column is
// RE-DERIVED from the import graph. The table cannot drift, and it cannot be
// edited into agreement with a wrong tree: the tree is the denominator.
//
// This arm is green in BOTH states of the ST-2 build by construction — before
// the consumers move (every door reads `direct`) and after (they read
// `surface`) — because it compares the declaration to the tree rather than to a
// constant. That is the sovereigntyLightingContract design, applied here.

describe('WEAVE ST-2 — the goods migration roster matches the tree', () => {
  const VOCABULARY = 'src/domain/goods.schema.js';
  const HALF_TABLES = new Map([
    ...GOODS_IDENTITY_TABLES.map((t) => [t, 'identity']),
    ...GOODS_CHAINS_TABLES.map((t) => [t, 'chains']),
  ]);
  const SURFACES = new Map([[GOODS_IDENTITY_SURFACE, 'identity'], [GOODS_CHAINS_SURFACE, 'chains']]);
  // Namespace members with no surface door — the eslint src/data purity rule
  // bans a data module from importing the generators layer, and a data → domain
  // import would invert the layering, so these two are typed by the vocabulary
  // and imported where they live.
  const MEMBERS = new Set(['src/domain/resourceSemantics.js', 'src/generators/tradeCommodity.js']);
  const NAMESPACE = new Set([...HALF_TABLES.keys(), ...SURFACES.keys(), ...MEMBERS, VOCABULARY]);

  const srcFiles = goodsSrcFiles();
  const sources = new Map(srcFiles.map((rel) => [rel, readFileSync(resolve(process.cwd(), rel), 'utf-8')]));
  const eagerRel = new Set([...EAGER_FIRST_PAINT_MODULES].map((abs) => relative(process.cwd(), abs)));

  /** The roster the tree ACTUALLY implies: relPath → `${E|l}|${halves}|${door}`. */
  function derivedRoster() {
    const out = new Map();
    for (const [rel, code] of sources) {
      if (NAMESPACE.has(rel)) continue;
      const reached = goodsStaticSpecs(code)
        .map((spec) => goodsResolve(rel, spec))
        .filter(Boolean);
      const halves = new Set();
      let viaSurface = false;
      let viaTable = false;
      let viaMember = false;
      for (const dep of reached) {
        if (SURFACES.has(dep)) { halves.add(SURFACES.get(dep)); viaSurface = true; }
        else if (HALF_TABLES.has(dep)) { halves.add(HALF_TABLES.get(dep)); viaTable = true; }
        else if (MEMBERS.has(dep)) viaMember = true;
      }
      if (!halves.size && !viaMember) continue;
      const halfLabel = halves.size
        ? ['identity', 'chains'].filter((h) => halves.has(h)).join('+')
        : 'none';
      const door = !halves.size ? 'member'
        : viaSurface && viaTable ? 'mixed'
          : viaSurface ? 'surface' : 'direct';
      out.set(rel, `${eagerRel.has(rel) ? 'E' : 'l'}|${halfLabel}|${door}`);
    }
    return out;
  }

  /** The roster the vocabulary module DECLARES. */
  function declaredRoster(text) {
    const out = new Map();
    for (const m of text.matchAll(/^\s*\*\s*R \| ([El]) \| (\S+) +\| (\S+) +\| (\S+)\s*$/gm)) {
      out.set(m[4], `${m[1]}|${m[2]}|${m[3]}`);
    }
    return out;
  }

  const vocabularyText = readFileSync(resolve(process.cwd(), VOCABULARY), 'utf-8');

  it('the roster reader finds rows at all (anti-vacuity)', () => {
    // An empty parse would make the exact-set assertion below pass against an
    // empty tree-derived map only if BOTH were empty — but a silently-empty
    // declaration with a non-empty tree must fail loudly, and this says so.
    expect(declaredRoster(vocabularyText).size).toBeGreaterThan(20);
    expect(derivedRoster().size).toBeGreaterThan(20);
  });

  it('MUTANT: a row whose door column is wrong is caught', () => {
    const good = 'R | l | chains          | direct  | src/x.js';
    const parsed = declaredRoster(` * ${good}\n`);
    expect(parsed.get('src/x.js')).toBe('l|chains|direct');
    const mutated = declaredRoster(' * R | E | chains          | surface | src/x.js\n');
    expect(mutated.get('src/x.js')).not.toBe(parsed.get('src/x.js'));
  });

  it('every consumer in the tree is declared, with the right eager flag, halves and door', () => {
    const declared = declaredRoster(vocabularyText);
    const derived = derivedRoster();
    const missing = [...derived.keys()].filter((k) => !declared.has(k)).sort();
    const stale = [...declared.keys()].filter((k) => !derived.has(k)).sort();
    expect(
      missing,
      `goods consumers absent from the roster in ${VOCABULARY} — add a row for each:\n  `
      + missing.map((k) => `R | ${derived.get(k).split('|')[0]} | ${derived.get(k).split('|')[1]} | ${derived.get(k).split('|')[2]} | ${k}`).join('\n  '),
    ).toEqual([]);
    expect(stale, `roster rows naming files that no longer consume the namespace: ${stale.join(', ')}`).toEqual([]);
    const wrong = [...derived.entries()]
      .filter(([k, v]) => declared.get(k) !== v)
      .map(([k, v]) => `${k}: declared ${declared.get(k)}, tree says ${v}`)
      .sort();
    expect(wrong, `roster rows that disagree with the import graph:\n  ${wrong.join('\n  ')}`).toEqual([]);
  });
});

// ── ARCH car 2 — THE COMPOSED-PROSE CORPUS IS LAZY, AND ITS CHUNK HAS A ROW ───
// (ARCH-COMPOSED-PROSE §10, §12 row 2; lane MEASURE car 2.)
//
// WHAT RIDES ON THIS. The composed-prose model grows the dossier's authored corpus
// from 641,410 raw bytes over six state leaves toward a declared ceiling of about
// 2.8 MB (§10's arithmetic on measured unit costs). That is more than twice the
// ENTIRE first-paint closure this file's constitutional budget governs. The corpus
// is affordable only because it is LAZY: the leaves are imported by the six state
// desks, the desks by the lazy dossier tab components, so the whole corpus rides
// the data-lazy chunk and is fetched with the first lazy tab. If one eager static
// edge ever reaches a leaf, vite's DERIVED isEagerData classifier re-files it into
// the first-paint 'data' chunk and the closure budget goes from 5,878 B of margin to
// hundreds of kilobytes over — the FP-G16 cultureProfiles mechanism exactly, at four
// times the size. Car 2 pins that shut here, where the estate already measures it,
// rather than minting a second first-paint ruler (§11 refuses one in terms).
//
// TWO HALVES, AND THE SPLIT IS THE STALE-DIST POLICY AT THE TOP OF THIS FILE.
//   • The ABSENCE half runs UNGATED and needs no build: it reads the eager module
//     graph from vite.config.js's OWN derivation (EAGER_FIRST_PAINT_MODULES) and
//     asserts no prose leaf and no prose desk is in it. This is the half that
//     actually stops the regression, and it stops it at source-edit time.
//   • The MEMBERSHIP and SIZE half is VERIFY_DIST-gated, because it reads emitted
//     chunks and a stale dist would measure the previous build.
//
// THE FINGERPRINTS ARE DERIVED, NEVER HAND-PICKED. A pinned sentence would rot the
// first time car 8's rewrite wave touches the leaf that carries it, and a membership
// guard whose marker matches nothing passes forever. Each leaf's fingerprint is
// instead re-derived from its own source on every run: the longest quote-free,
// backslash-free `"text"` value it holds, which minification preserves verbatim as a
// string literal. Car 8 may rewrite every sentence in the estate and this arm still
// knows where the leaf landed.
const PROSE_STATE_LEAF_DIR = 'src/data/dossierStateProse';
const PROSE_CAUSAL_LEAF = 'src/data/dossierCausalProse.generated.js';

// The data-lazy chunk's ceiling is ARCH §10's corpus ceiling, carried onto the chunk
// that ships it: measured 939,520 raw at car 2's build, plus the corpus's whole
// declared growth allowance (2,800,000 - 641,410 = 2,158,590). The gzip ceiling is
// built the same way (622,222 - 121,630 = 500,592 over the measured 271,305). NO
// extra platform margin is taken and that is deliberate: the allowance is ~2.16 MB,
// three orders of magnitude past the few hundred bytes of cross-environment Rollup
// drift this file's own wave-5b note measures, so a margin here would only spend
// headroom no measurement asks for. Unlike the first-paint budgets above, these are
// NOT constitutional and NOT owner-signed — they are the model's own arithmetic, and
// scripts/.prose-byte-baseline.json is where a leaf's growth is declared row by row.
const DATA_LAZY_RAW_CEILING_BYTES = 3_098_110;
const DATA_LAZY_GZIP_CEILING_BYTES = 771_897;
// A collapse is as much a regression as a breach: if the corpus leaves this chunk it
// has gone somewhere, and the somewhere is what the membership arms then name.
const DATA_LAZY_FLOOR_BYTES = 500_000;

/** Every prose leaf on disk, repo-relative. DERIVED from the directory, so a leaf car 4
 *  projects is claimed the day it lands rather than the day someone remembers. */
function proseLeafFiles() {
  const dir = resolve(process.cwd(), PROSE_STATE_LEAF_DIR);
  const state = readdirSync(dir)
    .filter((f) => f.endsWith('.generated.js'))
    .map((f) => `${PROSE_STATE_LEAF_DIR}/${f}`)
    .sort();
  return [...state, PROSE_CAUSAL_LEAF];
}

/** The longest quote-free, backslash-free authored sentence in a leaf. Quote-free so the
 *  emitted chunk's own escaping cannot make the search miss; longest so the match cannot
 *  be an accident of common phrasing. Returns null when the leaf holds no such sentence,
 *  which the anti-vacuity arm below turns into a loud failure rather than a silent pass. */
function proseLeafFingerprint(rel) {
  const src = readFileSync(resolve(process.cwd(), rel), 'utf-8');
  const safe = /^[A-Za-z0-9 ,.:;()-]+$/;
  const texts = [...src.matchAll(/^\s*"text": "([^"\\]+)",?$/gm)]
    .map((m) => m[1])
    .filter((t) => safe.test(t));
  texts.sort((a, b) => (b.length - a.length) || (a < b ? -1 : 1));
  // a sentence that only the leaf says (2026-12-25): one that a page's own code says too is found in that page's chunk, and tells nothing of the leaf
  const others = proseLeafOthers ??= goodsSrcFiles().map((file) => [file, readFileSync(resolve(process.cwd(), file), 'utf-8')]);
  return texts.find((t) => !others.some(([file, text]) => file !== rel && text.includes(t))) ?? null;
}
/** Every source file with its text, read once. @type {Array<[string, string]> | null} */
let proseLeafOthers = null;

describe('ARCH car 2 — the prose corpus is ABSENT from the first-paint module graph', () => {
  const srcFiles = goodsSrcFiles();
  const sources = new Map(srcFiles.map((rel) => [rel, readFileSync(resolve(process.cwd(), rel), 'utf-8')]));
  const eagerRel = new Set([...EAGER_FIRST_PAINT_MODULES].map((abs) => relative(process.cwd(), abs)));
  const isEager = (rel) => eagerRel.has(rel);
  const leaves = proseLeafFiles();
  // The six state desks are the leaves' only product importers; the causal reader is
  // the seventh. Guarding the DESKS as well as the leaves catches the edge one hop
  // earlier, where the failure is still legible as "an eager module imports a desk".
  const PROSE_DESKS = [
    'src/domain/display/stateProse/defenseStateProse.js',
    'src/domain/display/stateProse/economyStateProse.js',
    'src/domain/display/stateProse/generalStateProse.js',
    'src/domain/display/stateProse/powerStateProse.js',
    'src/domain/display/stateProse/stressorsStateProse.js',
    'src/domain/display/stateProse/warFaithStateProse.js',
    'src/domain/display/stateProse/causalDossierProse.js',
  ];

  it('anti-vacuity: the eager graph is live and the leaf roster is non-empty', () => {
    expect(eagerRel.size).toBeGreaterThan(50);
    expect(eagerRel.has('src/main.jsx'), 'the entry must be in the eager graph').toBe(true);
    expect(leaves.length, 'the prose leaf walk found nothing').toBeGreaterThanOrEqual(7);
    for (const rel of leaves) {
      expect(existsSync(resolve(process.cwd(), rel)), `${rel} is rostered but absent`).toBe(true);
    }
    for (const desk of PROSE_DESKS) {
      expect(sources.has(desk), `${desk} is named here but no longer exists`).toBe(true);
    }
  });

  it('no prose LEAF is in the first-paint module graph', () => {
    const eagerLeaves = leaves.filter(isEager);
    expect(
      eagerLeaves,
      `prose leaf/leaves ${eagerLeaves.join(', ')} entered the eager graph. vite's isEagerData is`
      + ' DERIVED from that graph, so the whole corpus re-files into the first-paint data chunk'
      + ' against 5,878 B of closure margin (the FP-G16 cultureProfiles mechanism, four times the'
      + ' size). Find the eager importer and route it through a lazy surface.',
    ).toEqual([]);
  });

  it('no prose DESK is in the first-paint module graph', () => {
    const eagerDesks = PROSE_DESKS.filter(isEager);
    expect(
      eagerDesks,
      `prose desk(s) ${eagerDesks.join(', ')} entered the eager graph — they import the leaves`
      + ' statically, so this is the leaf breach one hop before it is visible as one.',
    ).toEqual([]);
  });

  it('NO module in the first-paint graph imports a prose leaf', () => {
    const offenders = leaves.flatMap((leaf) =>
      eagerImportersOf(leaf, sources, isEager).map((rel) => `${rel} -> ${leaf}`));
    expect(offenders, `first-paint module(s) statically import the corpus:\n  ${offenders.join('\n  ')}`).toEqual([]);
  });

  it('MUTANT: a fabricated eager importer of a prose leaf is caught', () => {
    // A control that cannot fail proves nothing. Drive the SAME pure reader the three
    // arms above use with a synthetic tree in which an eager module reaches a leaf.
    const target = `${PROSE_STATE_LEAF_DIR}/general.generated.js`;
    const fabricated = new Map([
      [target, 'export const DOSSIER_STATE_PROSE_GENERAL = {};\n'],
      ['src/fake/eagerProseOffender.js', "import { DOSSIER_STATE_PROSE_GENERAL } from '../data/dossierStateProse/general.generated.js';\n"],
      ['src/fake/lazyProseConsumer.js', "import { DOSSIER_STATE_PROSE_GENERAL } from '../data/dossierStateProse/general.generated.js';\n"],
    ]);
    const fabricatedEager = (rel) => rel === 'src/fake/eagerProseOffender.js';
    const caught = eagerImportersOf(target, fabricated, fabricatedEager);
    expect(caught, 'the reader failed to catch a planted eager importer of a prose leaf').toEqual(['src/fake/eagerProseOffender.js']);
  });

  it('MUTANT: a DYNAMIC import of a prose leaf is not counted (the lazy boundary)', () => {
    // The mirror control: the reader must not fire on the edge that is legitimately
    // lazy, or every dynamic-import consumer becomes a false red.
    const target = `${PROSE_STATE_LEAF_DIR}/general.generated.js`;
    const fabricated = new Map([
      ['src/fake/lazyProseConsumer.js', "const m = await import('../data/dossierStateProse/general.generated.js');\n"],
    ]);
    expect(eagerImportersOf(target, fabricated, () => true), 'a dynamic import was counted as a static eager edge').toEqual([]);
  });
});

describe.runIf(distExists)('ARCH car 2 — the corpus rides data-lazy, and that chunk has a row', () => {
  it('anti-vacuity: every leaf yields a fingerprint, and they are unique to their leaf', () => {
    // If the derivation stops finding sentences (a schema change, a new escaping) the
    // membership arms below would search for null and pass on nothing. Say so here.
    const leaves = proseLeafFiles();
    const sources = new Map(leaves.map((rel) => [rel, readFileSync(resolve(process.cwd(), rel), 'utf-8')]));
    for (const rel of leaves) {
      const fp = proseLeafFingerprint(rel);
      expect(
        fp,
        `${rel} yielded no quote-free authored sentence, so its membership arm would prove nothing.`
        + ' Widen the safe-character class in proseLeafFingerprint rather than dropping the leaf.',
      ).toBeTruthy();
      expect(fp.length, `${rel}'s fingerprint is too short to be distinctive`).toBeGreaterThan(40);
      const carriers = leaves.filter((other) => sources.get(other).includes(fp));
      expect(carriers, `${rel}'s fingerprint is not unique to it among the leaf sources`).toEqual([rel]);
    }
  });

  // ⛔ THE ARM IS SPLIT, AND THE SPLIT IS THIS FILE'S OWN STALE-DIST POLICY (the MEASURE fold's
  // F1, cure 4). The membership check was one `it` under `describe.runIf(distExists)`, and it
  // carried a PRESENCE limb — `if (!carriers.length) …` — which the policy at the top of this
  // file rules must be `VERIFY_DIST`-gated, because a stale dist makes a presence assertion
  // false-RED. The fingerprint is re-derived from the leaf SOURCE every run, so a source
  // rewrite moves it while the stale chunk still carries the old text: executed, `fingerprint
  // changed: true`, `does the OLD chunk contain the NEW fingerprint? false` ⇒ carriers `[]` ⇒
  // RED, with a message naming two wrong causes. `npm run check` runs `test` before `build`,
  // so the AUTHORING WAVE — the wave this instrument exists for — would have red on every leaf
  // whose prose moved. The ABSENCE half stays ungated, where a stale dist can only
  // under-report; the PRESENCE half moves behind the post-build re-run.
  const membershipFindings = (needCarriers) => {
    const { files: closure } = entryStaticClosure();
    const closureSet = new Set(closure);
    const chunks = readdirSync(assetsDir).filter((f) => f.endsWith('.js'));
    const text = new Map(chunks.map((f) => [f, readFileSync(join(assetsDir, f), 'utf-8')]));
    const eagerDataChunks = chunks.filter((f) => /^data-(?!lazy-)[A-Za-z0-9_-]+\.js$/.test(f));
    const entryChunks = chunks.filter((f) => /^index-[A-Za-z0-9_-]+\.js$/.test(f));
    const findings = [];
    for (const rel of proseLeafFiles()) {
      const fp = proseLeafFingerprint(rel);
      const carriers = chunks.filter((f) => text.get(f).includes(fp));
      if (rel === PROSE_CAUSAL_LEAF) {
        // The causal register is DARK: src/domain/display/stateProse/causalDossierProse.js
        // has no product importer at this tip, so the leaf reaches no chunk at all (a
        // measured correction to §10, which states it rides data-lazy). §12 car 13 is
        // owner-gated, "wire or retire", so BOTH states are lawful and this arm names the
        // one thing that never is: reaching first paint. Wiring it will move this row.
        //
        // ⚠ READING THE CAUSAL LEAF'S CARRIERS IS A PRESENCE READ TOO: on a stale dist the
        // day it is wired, `carriers` is empty and this limb would report the OLD build. It
        // therefore runs only in the gated half.
        if (!needCarriers) continue;
        const unlawful = carriers.filter((f) => !/^data-lazy-/.test(f));
        if (unlawful.length) findings.push(`${rel}: carried by ${unlawful.join(', ')} — a wired causal register must ride data-lazy`);
        continue;
      }
      if (!carriers.length) {
        // THE PRESENCE LIMB. Gated: a stale dist cannot carry a fingerprint derived from a
        // source it predates, and that is not a finding about the tree.
        if (needCarriers) {
          findings.push(`${rel}: reached NO emitted chunk. Either its desk lost its last importer (the corpus is dead code) or the fingerprint no longer survives minification.`);
        }
        continue;
      }
      const strays = carriers.filter((f) => !/^data-lazy-/.test(f));
      if (strays.length) findings.push(`${rel}: carried by non-data-lazy chunk(s) ${strays.join(', ')}`);
      const inClosure = carriers.filter((f) => closureSet.has(f));
      if (inClosure.length) findings.push(`${rel}: reached FIRST PAINT via ${inClosure.join(', ')}`);
      const inEagerData = carriers.filter((f) => eagerDataChunks.includes(f));
      if (inEagerData.length) findings.push(`${rel}: landed in the EAGER data chunk ${inEagerData.join(', ')}`);
      const inEntry = carriers.filter((f) => entryChunks.includes(f));
      if (inEntry.length) findings.push(`${rel}: landed in the ENTRY chunk ${inEntry.join(', ')}`);
    }
    return { findings, closure };
  };

  it('no prose leaf reaches a first-paint chunk, the entry chunk or the eager data chunk', () => {
    // THE ABSENCE HALF, UNGATED. Every finding here is "a leaf that IS somewhere it must never
    // be", which a stale dist can only under-report — the policy's own reason for leaving
    // absence checks in the plain phase, where they stop the regression at source-edit time.
    const { findings, closure } = membershipFindings(false);
    expect(
      findings,
      `the composed-prose corpus left the lazy chunk. Closure (${closure.length} files):\n  ${closure.join('\n  ')}\n`
      + `Findings:\n  ${findings.join('\n  ')}`,
    ).toEqual([]);
  });

  it.skipIf(!requireDistRead)('every prose leaf lands in a data-lazy chunk (PRESENCE: the fresh build only)', () => {
    // THE PRESENCE HALF, GATED. It reads a build taken after the current sources, so a leaf
    // whose fingerprint reaches no chunk really has lost its importer.
    const { findings, closure } = membershipFindings(true);
    expect(
      findings,
      `a prose leaf reached no data-lazy chunk in a FRESH build. Closure (${closure.length} files):\n  ${closure.join('\n  ')}\n`
      + `Findings:\n  ${findings.join('\n  ')}`,
    ).toEqual([]);
  });

  it.skipIf(!requireDistRead)(`the data-lazy chunk stays under its raw ceiling (${DATA_LAZY_RAW_CEILING_BYTES})`, () => {
    const chunks = readdirSync(assetsDir).filter((f) => /^data-lazy-[A-Za-z0-9_-]+\.js$/.test(f));
    expect(chunks.length, 'no data-lazy chunk was emitted — the corpus went somewhere else').toBeGreaterThan(0);
    let total = 0;
    const lines = [];
    for (const f of chunks.sort()) {
      const size = statSync(join(assetsDir, f)).size;
      total += size;
      lines.push(`  ${String(size).padStart(9)}  ${f}`);
    }
    expect(total, `data-lazy raw = ${total} B, under the floor:\n${lines.join('\n')}`).toBeGreaterThan(DATA_LAZY_FLOOR_BYTES);
    expect(
      total,
      `data-lazy raw = ${total} B against the ceiling ${DATA_LAZY_RAW_CEILING_BYTES}:\n${lines.join('\n')}`,
    ).toBeLessThanOrEqual(DATA_LAZY_RAW_CEILING_BYTES);
  });

  it.skipIf(!requireDistRead)(`the data-lazy chunk stays under its gzip ceiling (${DATA_LAZY_GZIP_CEILING_BYTES})`, () => {
    const chunks = readdirSync(assetsDir).filter((f) => /^data-lazy-[A-Za-z0-9_-]+\.js$/.test(f));
    let total = 0;
    const lines = [];
    for (const f of chunks.sort()) {
      const gzip = gzipSync(readFileSync(join(assetsDir, f)), { level: 9 }).length;
      total += gzip;
      lines.push(`  gzip ${String(gzip).padStart(8)}  ${f}`);
    }
    expect(
      total,
      `data-lazy gzip = ${total} B against the ceiling ${DATA_LAZY_GZIP_CEILING_BYTES}:\n${lines.join('\n')}`,
    ).toBeLessThanOrEqual(DATA_LAZY_GZIP_CEILING_BYTES);
  });
});

// ── ARCH car 2 — THE THREE FIRST-PAINT CEILINGS ARE BYTE-UNTOUCHED ───────────
// §12 row 2's acceptance and §13 row 17 both say it: this design raises none of the
// three constitutional budgets. They are pinned to their literals here so a car that
// moves one has to move this pin in the same commit, which makes a raise a deliberate,
// reviewable act rather than a diff nobody reads. Raises stay owner-signed; the long
// ratification histories above each constant are the record of what that costs.
describe('ARCH car 2 — the three first-paint budgets stay where the owner signed them', () => {
  it('the raw, gzip and Brotli closure budgets are unmoved', () => {
    expect(CLOSURE_BUDGET_BYTES, 'the raw first-paint budget moved').toBe(1_175_492); // LASTCLOSE-SIGN, 2026-11-19: 1_163_565 before; CLOSE-DOORS-1B, 2026-11-18, ruling CL3: 1_139_072 before; BAR4-CLOSE-DOORS-1, 2026-11-16, ruling B3: 1_132_308 before; BAR3-CLOSE-DOORS-1, 2026-11-15, ruling B3: 1_131_667 before; BAR2-CLOSE-DOORS-1, 2026-11-15, ruling B3: 1_130_209 before; TAIL-CLOSE-DOORS-2, 2026-11-15, the close's final tree, the owner's word of 07:50 UTC by the chair's decision A (note at the constant); STYLE-2-MERGE-7 1_121_260 before; STYLE-2-MERGE-7 closing act 7, 2026-11-11 (note at the constant: every byte by merge point); MERGE-TRAIN 1_104_215 before; MERGE-TRAIN, 2026-11-09 (note at the constant: every byte by car); FIX-ARROW-PLAQUE 1_075_758 before; (note at the constant); MERGE-WAVE step 4 1_075_589 / FIX-ARROW-SECTIONS 1_072_604 before
    expect(CLOSURE_GZIP_BUDGET_BYTES, 'the gzip transfer budget moved').toBe(373_999); // LASTCLOSE-SIGN, 2026-11-19: 370_414 before; CLOSE-DOORS-1B, 2026-11-18, ruling CL3: 362_621 before; BAR4-CLOSE-DOORS-1, 2026-11-16, ruling B3: 360_756 before; BAR3-CLOSE-DOORS-2, 2026-11-16, ruling B3: 360_742 before; BAR3-CLOSE-DOORS-1, 2026-11-15, ruling B3: 360_516 before; BAR2-CLOSE-DOORS-1, 2026-11-15, ruling B3: 360_054 before; TAIL-CLOSE-DOORS-4, 2026-11-15, ruling B2: 360_052 before; TAIL-CLOSE-DOORS-2, 2026-11-15, the chair's decision A; STYLE-2-MERGE-7 357_225 before; STYLE-2-MERGE-7 closing act 7, 2026-11-11; MERGE-TRAIN 351_590 before; MERGE-TRAIN, 2026-11-09; FIX-ARROW-PLAQUE 342_975 before;; MERGE-WAVE step 4 342_846 before
    expect(CLOSURE_BROTLI_BUDGET_BYTES, 'the Brotli transfer budget moved').toBe(313_994); // LASTCLOSE-SIGN, 2026-11-19: 310_664 before; CLOSE-DOORS-1B, 2026-11-18, ruling CL3: 304_224 before; BAR4-CLOSE-DOORS-1, 2026-11-16, ruling B3: 302_830 before; BAR3-CLOSE-DOORS-1, 2026-11-15, ruling B3: 302_753 before; BAR2-CLOSE-DOORS-1, 2026-11-15, ruling B3: 302_175 before; TAIL-CLOSE-DOORS-4, 2026-11-15, ruling B2: 302_161 before; TAIL-CLOSE-DOORS-2, 2026-11-15, the chair's decision A; STYLE-2-MERGE-7 299_985 before; STYLE-2-MERGE-7 closing act 7, 2026-11-11; MERGE-TRAIN 295_016 before; MERGE-TRAIN, 2026-11-09; FIX-ARROW-PLAQUE 288_470 before;; MERGE-WAVE step 4 288_452 before

    // ⭐ THE SETTLEMENT-EDITOR TRAIN'S SUMMED FIRST-PAINT PRICE, recorded by the member that
    // holds this file's row. The three budgets above are unmoved because the train's MEMBERSHIP
    // delta is ZERO: not one module the train creates or modifies is in the first-paint closure,
    // so no first-paint byte can have moved. This is a MEMBERSHIP fact read from the build
    // config's own exported derivation, never a dist read, so it cannot skip and cannot go stale
    // against a replica. A member that later lands eagerly reds HERE, beside the budgets it
    // would move, rather than silently inside a build nobody reruns.
    const eagerRel = new Set(
      [...EAGER_FIRST_PAINT_MODULES].map((abs) => relative(process.cwd(), abs)),
    );
    expect(eagerRel.size, 'the eager graph is non-empty (anti-vacuity)').toBeGreaterThan(50);
    expect(eagerRel.has('src/main.jsx'), 'and it holds the entry').toBe(true);
    const editorTrain = [
      'src/components/edit/CardEditorDialog.jsx',
      // ⭐ EM-D3's registry page, which EM-D3c mounts FROM THE SHELL BELOW and from nowhere
      // else. A page is the member most likely to acquire a static edge from a router or a
      // panel that is already eager, and this row is what convicts that edge on the day it
      // is written rather than inside a build nobody reruns: the page reaches first paint
      // only through the shell's one lazy edge, or it does not reach it at all.
      'src/components/edit/DecreeRegistryPage.jsx',
      // EM-D1's shell is the train's FIRST MOUNTED member, and it is exactly where a rise
      // would enter: App.jsx is eager, so a STATIC edge from the root to this file would
      // drag the shell, EM-A1's table, EM-D0e's door and EM-C4a's slice into first paint
      // at once. The one `lazy(() => import(...))` edge is what keeps this list empty below.
      'src/components/edit/EditModeShell.jsx',
      'src/copy/en.js',
      // ⭐ EM-E5's direction leaf and EM-E6's catalogue reader, the train's two remaining
      // dark domain leaves. EM-E6's is the one that would cost the most: it imports
      // `partyImpact.js` for the single write path, so a static edge into an eager module
      // would drag the whole party-impact apply pipeline into first paint behind it.
      'src/domain/edit/directions.js',
      'src/domain/edit/dmLayer.js',
      'src/domain/edit/eventCatalogue.js',
      'src/domain/edit/fieldDeclarations.js',
      'src/domain/edit/guardRules.js',
      'src/domain/edit/operations.js',
      'src/domain/edit/operationsOffStage.js',
      'src/domain/density/densityCreateBoundary.js',
      'src/generators/generateSettlementPipeline.js',
      'src/generators/pipeline.js',
      // ⭐ EM-D2's font-coverage reader, which EM-D2b wires from the door above and from
      // nowhere else. It is the train's ONLY member that lives inside src/pdf/, and the
      // door reaches it through a DYNAMIC import precisely so that it cannot follow the
      // door anywhere: this row is what convicts the day somebody rewrites that edge as a
      // static one — a leaf under src/pdf/ in the first-paint closure is the doorway the
      // whole vendor-pdf stack walks through, and no lane may open it by accident.
      'src/pdf/lib/fontCoverage.js',
      'src/store/editSlice.js',
      // ⭐ EM-F3's phantom mint: the editor's own half of the counterparties roster. It is the
      // one module of the train that touches the EAGER save service, so it is exactly where a
      // rise would enter — its only importer under src/ is the shell above, which is reached
      // through that one lazy edge, and this row is what keeps that true.
      'src/store/phantomMintAction.js',
      'src/store/settlementRederiveAction.js',
    ];
    const present = editorTrain.filter((rel) => existsSync(resolve(process.cwd(), rel)));
    expect(present, 'every module this arm prices exists, or the absence below is vacuous')
      .toEqual(editorTrain);
    expect(present.filter((rel) => eagerRel.has(rel)),
      'a settlement-editor module in the first-paint closure is a RISE, and these three ceilings '
      + 'are the owner\'s signature rather than a lane\'s edit').toEqual([]);
  });
});

// ── NOTES PLANTED AT THE FILE'S END so no cited `vendorPdfLazy.test.js:<line>` moves ──────────────
// ── (2026-10-01, THE URBAN BAND, ODQ §934.86) BUDGET UNCHANGED AT 1,048,000; RED CLEARED BY THE
//    REGISTRY'S OWN BYTES (for CLOSURE_BUDGET_BYTES above) ──
// The institution registry is GENUINELY EAGER: domain/worldPulse/tierOutcomeApply.js (main.jsx ->
// store/index.js -> settlementSlice.js -> events/mutateEntities.js -> tierOutcomeApply.js) and
// domain/institutionClassify.js read it synchronously, so placement cannot move it, and an async seam
// is the store-API change the T13 block above refuses. Its tip read 1,053,273 B, 5,273 OVER, against
// the FP base 5d699cc68's 1,037,880 (data +14,436, engine-core +957). The budget was NOT raised: the
// registry was re-expressed with each value spelled once (deriveRow's two defaults left unwritten,
// families grouped by shelf, a non-numeric value two entries share moved to `shared`), every export
// proved identical across all 518 rows, data 129,351 -> 122,369 (-6,982). MEASURED 1,046,291 across
// the same 8 chunks, 1,709 B under; gzip 333,922 / 337,000 and Brotli 280,095 / 283,000 (base 330,362
// / 277,233). ⚠ THIS LANDING SPENDS 8,411 B OF THE MARGIN the C5 note reserves for honest
// registration costs, which is the content the owner approved; 1,709 B remain for every other lane.
// Monotone-down and owner-signed discipline unchanged.
// ── (2026-11-02, THE FIFTH ROUND, ODQ §934.103) RE-RECORDED 1,048,000 -> 1,048,068 BY THE CHAIR'S RULING,
//    VETOABLE BY THE OWNER (for CLOSURE_BUDGET_BYTES above and its ARCH car 2 pin) ──
// A rise stays the owner's (rule 33, §P11.2), so this one stands on the chair's ruling until the owner's word,
// recorded in the ledger. The cause is the owner's launch register (X-36 gold lettering, X-39 the launch skin):
// it reaches first paint through the header's account menu, whose launch-locked Upgrade row renders through the
// Button primitive (main.jsx -> App.jsx -> nav/ArrowHeader.jsx -> AccountMenu.jsx; main.jsx -> design/tokens.js;
// main.jsx -> App.jsx -> primitives/Button.jsx), so it is not moved out. MEASURED by in-memory production builds
// of integrity-counted archives, minified bytes attributed per module through hidden sourcemaps, the same eight
// chunks: ee2d961ae (the last green verify:dist) 1,046,633 B; 9e66e658c 1,048,412 B, +1,779: design/tokens.js
// +856, primitives/Button.jsx +749, components/theme.js +120, primitives/AvailableAtLaunchPill.jsx +19,
// domain/userEdits.js +8 (X-45's `backs`), App.jsx +4, and +23 of minifier drift with no source change
// (generators/lookups.js +14, main.jsx +9). The eager src/data set is identical at both ends (13 tables). BOUGHT
// BACK FIRST: the eight flat LAUNCH_* aliases no app module read left the legacy object and the theme shim, -344 B
// (tokens.js -224, theme.js -120), measured 1,048,068 B; launchSkin, the Button's skin branch and every colour key
// are untouched. The budget is re-recorded at that measured figure and never above it. Monotone-down from here.
// ── (2026-11-04, THE COHERENCE WINDOW'S COMPOSED TIP, REGISTERS-5 door 13) ALL THREE BUDGETS BANKED DOWN TO THE MEASURED
//    CLOSURE (for the three constants above and their ARCH car 2 pin) ──
// FIRSTPAINT's cure (1ff1a1c4b, src/store/aiSlice.js :: captureAiPolished: the research capture goes through import()) took
// the closure from 1,073,142 to 1,030,313. The DOORS compose 8cd65978e then added +7,172 (engine-core +7,223, index -51).
// Nothing moves after it. A fresh `vite build` at the lane tip, measured with this file's own closure walk and compression
// settings across the same eight chunks, reads raw 1,037,485, gzip 331,316 and Brotli 278,173. The chair's ruling
// (briefs/REGISTERS.md item 13: "record the three budgets DOWN to the figures measured at the final tip") banks all three
// AT those figures: 1,048,068 -> 1,037,485 (-10,583), 337,000 -> 331,316 (-5,684), 283,000 -> 278,173 (-4,827).
// ⚠ The 2026-09-01 note above REFUSED this same lowering for gzip and Brotli, because their ~1.5 % margin absorbs a zlib-version
// bump. At zero margin a toolchain upgrade that shifts the compressed bytes reds this pair with no payload change. That cost
// is named here for the chair, who ruled the lowering and holds its veto. Monotone-down from here; raises stay owner-signed.
// ── (2026-11-04, REGISTERS-6 ruling E2) THE gzip AND Brotli MARGIN RESTORED, BY THE 2026-09-01 NOTE'S OWN RULE ──
// The chair ruled on the ⚠ above: the register's own rule governs, as with prose-numerics. The 2026-09-01 note refuses a
// zero margin on the compressed pair because ~1.5 % absorbs a zlib-version bump; it objects to nothing on the raw arm. So the
// two compressed budgets are the measured closure x 1.015, rounded up to the byte: gzip 331,316 -> 336,286, Brotli
// 278,173 -> 282,346. Both stay BELOW the 2026-09-01 figures (337,000 / 283,000), so nothing is raised against an
// owner-signed ceiling. The raw budget stays at the measured 1,037,485. The ARCH car 2 pin moves with them.
// ── (2026-11-06, THE RUNG-1 LANDING'S PROOF, LANDING-8 under the chair's brief LANDING-8 unit 4) THE RAW BUDGET RE-RECORDED
//    AT THE MEASURED CLOSURE, 1,037,485 -> 1,042,033: A RISE OF 4,548 B, VETOABLE BY THE OWNER (with its ARCH car 2 pin) ──
// A rise stays the owner's (rule 33, §P11.2); this one stands on the chair's brief under the owner's delegation of 2026-11-06
// until the owner's word. MEASURED with this file's own closure walk over a fresh `vite build` of a git archive at every
// src-moving first-parent step from 5dd0f323a to the landing base 3d8a74e4b, and of the staged tree at every LANDING-7 step:
//   at 5dd0f323a the closure read 1,117,542 (the rung-1 window's 33 new domain imports, FIRSTPAINT-2's own figure);
//   c5c7454a7 +24 · 3b93b9057 (hasMarketInstitution and the faction role catalogue to domain) +2,930 · bc2a64000 +5 ·
//   c1cf38bbb (the V-SUMMARY-HOOKS cure) +1,192 -> 1,121,693, FIRSTPAINT-2's figure reproduced exactly; then FIRSTPAINT-2
//   970adf01d -79,692 -> 1,042,001 at 69a7d7000 and at the base. So the base itself sat 4,516 B over this budget: the rung-1
//   window's net +365 after FIRSTPAINT-2's excision (80,057 - 79,692) plus the four steps above (+4,151).
//   LANDING-7: lane E 471780f4a +37 · lane H 18fd6b442 -5 · lanes B, C, D, F, G, G3, F2-4, A 0. 1,042,033 at the tip, the
//   same eight chunks. The sum closes exactly: 1,037,485 + 4,516 + 32 = 1,042,033. The gzip and Brotli budgets are NOT moved
//   (both green at the tip). The budget is recorded AT the measured figure. Monotone-down from here; raises stay owner-signed.
// ── (2026-11-07, WIRING-W0-CLOSE under the chair's ruling on WIRING-W0's record) TRIMMED FIRST, THEN THE RAW BUDGET
//    RE-RECORDED AT THE MEASURED CLOSURE, 1,042,033 -> 1,042,811: A RISE OF 778 B, VETOABLE BY THE OWNER (with its ARCH car 2 pin) ──
// A rise stays the owner's (rule 33, §P11.2); this one stands on the chair's ruling under the owner's delegation of 2026-11-06
// until the owner's word. MEASURED with this file's own closure walk over a fresh `vite build` of a git archive at every
// src-moving first-parent step of lane/wiring-w0-2026-11-07 from its base 76febf9b0 (1,042,033, this budget exactly):
//   343bd4eec (the migration direction declared once: the departures spine pair and the viability halves in `data` +323,
//   domain/migrationDirection.js and the writer/projection in `engine-core` +501, the spine's direction read in `index`
//   +107) +931 · adae99a10 (the derived-key and allowlist strings, `index`) +19 · c99531cf9, 3d1df12d7, b893dcda1,
//   02b8da4b3, b79dfa98b, f26949e69 (the food writer, the annotations, the plumbing: outside the closure) 0 · 848dd7dc1
//   (the projection re-spelled for the observed-shape gate 0) 0 -> 1,042,983. THEN THE TRIMS, no output byte moved:
//   eb4c508e1 the viability halves cut from the one catalogue note -116 (data), one `directionOf` read -44 (engine-core),
//   the spine's `|| pair` -12 (index) -> 1,042,811, the same eight chunks. The sum closes exactly: 1,042,033 + 931 + 19 - 172
//   = 1,042,811. The gzip and Brotli budgets are NOT moved. Recorded AT the measured figure; monotone-down from here.
// ── (2026-11-07, THE RUNG-2 LANDING, LANDING-R2 seat J under the chair's 08:4x ruling "the three byte budgets, RULED by the
//    same door as W0-CLOSE's") ALL THREE FIRST-PAINT BUDGETS AND THE ENGINE BAND RE-RECORDED AT THE MEASURED FIGURES:
//    VETOABLE RISES (for the three constants above, their ARCH car 2 pin, and the engine chunk's upper band) ──
// A rise stays the owner's (rule 33, §P11.2); these stand on the chair's ruling until the owner's word. MEASURED with this
// file's own closure walk and compression settings over a fresh `npm run build` at fab53a696 (FIRSTPAINT-3, 87fdde9a9, already
// in: it took the tip's closure from 2,383,250 back to the same eight chunks as 1bff51c6d): raw 1,042,033 -> 1,062,940
// (+20,907), gzip 336,286 -> 338,385 (+2,099), Brotli 282,346 -> 284,778 (+2,432). TRIMMED FIRST, where a trim moves no output
// byte: FIRSTPAINT-3 is that trim. WHAT IS LEFT IS REAL EAGER USE by the pool census, by chunk (Rollup's emitted bytes,
// 1bff51c6d -> fab53a696): engine-core +65,879, index -47,727 (modules the grown ESD now routes to engine-core), data +2,980.
// By module, the minified share estimated from Rollup's rendered lengths (total rendered +76,893 for the +21,132 the chunks
// carry): rulingPower.js's EAGER call into drawDeclared.js's resolveSibling (census-1f row 116; main.jsx -> store/index.js ->
// settlementSlice.js -> events/mutate.js -> events/mutateWorld.js -> rulingPower.js) pulls factVocabulary.js ~9.3k,
// drawDeclared.js ~5.0k, stateProseKernel.js's growth ~1.2k and presumptionLedger.js ~1.0k; foodLedger.js's storesMonths.js
// ~0.9k (via deriveSystemState.js); data tables ~1.9k (stressTypes, powerData, stressorSpinePhrases, institutionalCatalog);
// other ~1.8k (activeConditions, rulingPower, foodways, facts/textOf). THE BUY-BACK (the lazy call) IS A CENSUS DESIGN CHANGE
// (tests/domain/rulingPowerDoor.test.js pins its synchronous ledger notes) and was NOT taken in a landing, by the ruling.
// THE ENGINE CHUNK'S UPPER BAND 679,000 -> 704,657 (measured 704,656 against 678,351 at 1bff51c6d, +26,305): generation code,
// where it belongs; by rendered length npcGenerator.js +9.6k, safetyProfile.js +8.1k, power/governingStressVignettes.js +6.4k
// (new), historyGenerator.js +5.7k, stressNarrative.js +5.0k, narrativeText.js +4.8k, economy/outlookHookSiblings.js +4.3k
// (new), data/narrativeData.js +4.0k, economy/foodBalance.js +4.0k, narrative/arrivalScene.js +3.7k, and 17 smaller steps
// (factionRoleFit, institutionDescDraw, foodGenerator, relationshipArchetypes, economyReconciliation, factionLabelClose,
// factionLeaderSecret, historyCoherence, tieKind, serviceRollMaterialization, spatialGenerator, renormalizeFactionPower …),
// less roleCategory.js -3.3k and governanceNarrative.js -3.7k. ⚠ The people car's lane 1 retires the density roster from
// npcGenerator.js, so this band is RE-MEASURED at that car's landing. Recorded AT the measured figures (the band one byte above,
// its `<` being strict). Monotone-down from here; raises stay owner-signed.

// ── (2026-11-07, MERGE-R2: the integration merge 10b8f09b4 of the rung-2 landing; the chair's standing ruling "trim where
//    no output byte moves, then re-record at the measured figure"; VETOABLE BY THE OWNER) THE TWO TRANSFER BUDGETS AND THE
//    ENGINE BAND RE-RECORDED AT THE MEASURED FIGURES ──
// Measured with this file's own closure walk and compression settings over fresh `vite build`s of git archives:
//   FIRST PARENT a8daff92c (the integration branch): raw 1,041,311 · gzip 332,915 · Brotli 279,630 (its budgets deferred,
//     BUILD-CHECK-2026-11-07 §2);
//   SECOND PARENT fc4cb0b9f (the rung-2 landing): raw 1,062,940 · gzip 338,385 · Brotli 284,778, reproduced to the byte;
//   THE MERGED TIP (10b8f09b4; nothing after it moves a src byte): raw 1,062,668 · gzip 338,535 · Brotli 284,950.
// The raw closure stands under its budget (1,062,940, held). The two transfer figures rise over the second parent by
// +150 gzip and +172 Brotli: the integration line's first-paint bytes (W0's migration direction in engine-core and
// data, the review-intake's index strings) composed into the census's closure, which compresses less well although its
// raw total is 272 B smaller. No trim that moves no output byte was found in this seat. Recorded AT the measured figures;
// monotone-down from here.
