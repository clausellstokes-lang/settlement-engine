# The shared helper modules that ship in a flagged build (ENGINE CHECK 5, guarantee 3, part 3)

The list owed before the release is declared (W-138). Tree: the scratch merge of the join 1aeee92d6a and the engine
cure 37afa81694 (tree 735d87ec35), built with `VITE_ENGINE_REMOTE=true`. The base tree c0a157a5ce gives the same 21
names at the same rendered sizes. CONFIRMED by this seat's builds; sizes are rendered bytes before minification
and compression, of this container's build.

**What is counted:** a module of the generator's own folder (`src/generators/`) whose code the flagged build renders
(rollup's `renderedLength` above 0 in at least one chunk), counted once however many chunks carry it. **21 modules.**
"Reaches it" is the flagged build's own graph (`tools/scan.mjs`, `shared-generators.tsv`); the binding named is what
the client code imports. "Gen. graph" says whether the town generator reaches the module too (yes) or only the
client does (no).

| # | Module (`src/generators/`) | Bytes | Gen. graph | What reaches it, and why it ships |
|---|---|---|---|---|
| 1 | `aiLayer.js` | 24,993 | no | `OutputContainer.jsx` calls `runTemplateNarrative`: the dossier's local template narrative (the prose the design leaves in the browser) |
| 2 | `chainMagicSubstitution.js` | 11,294 | yes | `computeActiveChains.js` (row 3) substitutes magic traditions in supply chains; also in the world pulse's worker |
| 3 | `computeActiveChains.js` | 113,444 | yes | the world pulse (`worldPulse/resourceDynamicsKernel.js`, `institutionLifecycle.js`) recomputes active chains each tick; the pulse stays in the browser by ruling (2026-11-04); in the main build and the pulse's worker |
| 4 | `crossSettlementConflicts.js` | 41,206 | no | `SettlementsPanel.jsx`, `RelationshipsTab.jsx`, `relationships/neighbourBackLink.js` call `generateCrossSettlementConflictsDeterministic`: conflicts between SAVED towns, derived in the browser; also in the PDF worker |
| 5 | `economy/foodBalance.js` | 1,651 | yes | `foodLand.js` (row 9), on the edit layer's path (row 20) |
| 6 | `economy/foodBaseNumbers.js` | 1,347 | yes | `foodBalance.js` (row 5): the food base numbers |
| 7 | `economy/incomeLineSiblings.js` | 14,077 | yes | `EconomicsTab.jsx` reads `ordinaryIncomeLineOf` to show the income lines |
| 8 | `economy/outlookHookSiblings.js` | 9,536 | yes | `foodBalance.js` (row 5): the outlook hooks' sibling sets |
| 9 | `foodLand.js` | 11,074 | yes | `isolationSupport.js` (row 13): how much the land grows |
| 10 | `generationContext.js` | 15,753 | yes | `forcedHouseNotes.js` calls `createGenerationWorldLaw` to explain a forced house on the page: the generation run's world law, built in the browser for a reader |
| 11 | `helpers.js` | 1,186 | yes | `TradeDynamicsPanel.jsx` reads `TIER_ORDER`; rows 5, 15 and 20 use it too |
| 12 | `institutionToggleReader.js` | 3,323 | yes | `forcedHouseNotes.js` reads `institutionToggleFor`, `institutionToggleKeys` |
| 13 | `isolationSupport.js` | 9,574 | yes | `structuralValidator.js` (row 20): the support model for isolated towns |
| 14 | `priorityHelpers.js` | 5,084 | yes | `new/dailyLifeLogic.js` calls `computeEffectiveMagicPresence` for the daily-life reader |
| 15 | `services/institutionServices.js` | 2,283 | yes | `ServicesTogglePanel.jsx` calls `resolveServiceCatalogKey` |
| 16 | `services/serviceCategoryTables.js` | 49,143 | yes | `serviceClassifier.js` (row 17): the service-to-category table |
| 17 | `services/serviceClassifier.js` | 29,591 | yes | `ServicesTogglePanel.jsx` calls `classifyService` to group the services shown |
| 18 | `steps/stepMetadata.js` | 6,806 | yes | `PipelineRail.jsx` reads `presentationForStep`: the generation rail's step names (static metadata, no step) |
| 19 | `stressPriority.js` | 1,185 | yes | `new/generalDeskRead.js`, `new/powerDeskRead.js`, `utils/generateSettlementPDF.js` call `resolvePrimaryStress` (readers and the PDF) |
| 20 | `structuralValidator.js` | 36,711 | yes | `coherence/checkDraftEdit.js` calls `checkStructuralValidity`: the DM edit layer checks a draft edit (the design keeps the edit layer in the browser) |
| 21 | `terrainHelpers.js` | 1,352 | yes | `ConfigurationPanel.jsx` and the pulse's `resourceDynamicsKernel.js` call `getCompatibleResources` (and `getTerrainType`); also in the pulse's worker |

Rows 5, 6, 8, 9 and 13 ship only because row 20 does (the edit layer's structural check reaches the food and isolation
models through them). Rows 1 and 4 are not on the town generator's graph at all: they live in its folder but the
pipeline never imports them.

**Listed with no code (4, not counted):** rollup lists these in a flagged chunk with 0 rendered bytes; nothing of them
ships: `economy/localMaterials.js` (from row 5), `institutionProbability.js` (from row 20), `lookups.js` (a re-export
boundary the Compendium and the store import through), `neighbourGenerator.js` (no included importer).

## Why 21 and 27 differ

- 21 is this list. The first reader's method, a flagged build's source maps, gives the same 21 names on this tree
  (`node tools/sourcemap-count.mjs <dist built with --sourcemap>`: 624 maps, 21 unique sources, 25 source-map pairs),
  equal name for name to the count by rendered module.
- 27 is reproduced by no definition this seat tried, on this tree or on the base: unique modules listed in chunks 25
  (the 21 plus the 4 with no code); (module, bundle) pairs rendered 25 and listed 29 (rows 2, 3, 4 and 21 ship twice,
  in the main build and in a worker); the generator and kernel folders together 28. The chair's method is not in the
  record (W-138 gives only the figure). INFERRED, not shown: a count above 21 comes from counting a module once per
  chunk that carries it, or counting modules rollup lists with no code, or both. Counted once, by code rendered, the
  figure is 21.

## The wider exposure, for scale (not the list)

The generator also uses modules outside its folder. Of the 497 modules the generator reaches, the flagged build
renders code from 316: `src/domain` 233, `src/data` 51, `src/generators` 19 (rows above, less rows 1 and 4),
`src/lib` 9, `src/kernel` 4. These are the readers' and the world pulse's own dependencies, the exposure the design
records (`docs/DESIGN_ENGINE_SERVICE.md`, STAYS). `node tools/scan.mjs …` writes every one, with its class, to
`flagged-modules.tsv`.
