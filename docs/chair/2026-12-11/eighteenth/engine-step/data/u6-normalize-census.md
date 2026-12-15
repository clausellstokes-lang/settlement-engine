# ENGINE STEP 6, unit 2 (a): where the catalogue's canonicaliser reads a trade list (a measure; nothing of the product changed)

Written 03:44 UTC on 2026-12-13. A static census of every call in `src/` of `region/goodsCatalog.js :: normalizeGood`,
`normalizeGoodsList`, `goodsIntersect`, `exactGoodId`, `subsumeTradeGoods` and `reconcileTradeLists`, each argument traced
to its source. T: an entry of a trade list (`economicState.primaryExports` / `primaryImports`, or a copy of them). C: an id
already canonical. O: something else. Gathered by a read-only helper under this seat's brief. This seat ran the two sites
it relies on most again by hand (the links; the fingerprints' and the price list's consumers). Not every other row was
read again.

## THE READERS OF A LIST THROUGH THE CANONICALISER (T)

| Site | Through | What the id does |
|---|---|---|
| `region/tradeLinks.js :: deriveTradeLinks` | `goodsIntersect` | pairs our list with the neighbour's by id (the measure's "links") |
| `region/deriveRegionalState.js :: deriveRegionalState` | `normalizeGoodsList` (exports with transit; imports with necessity imports) | the regional node's goods; read on by `discoverDependencyCandidates.js` (two `goodsIntersect`) |
| `lib/structuralFingerprint.js :: tradeGoodIdList` | `normalizeGood` | ids into the structural fingerprint (read by the settlement, regional, pulse fingerprints, the instant world, the store's generate action) |
| `worldPulse/supplyKernel.js :: buildProducerIndex, deriveConsumingLinks, buildProducers` | `normalizeGood` | producer keys; the shipment's `input` id |
| `worldPulse/beliefAxisSubjects.js :: goodsByCategory` | `normalizeGoodsList` | category only |
| `worldPulse/supplyCompleteness.js :: listMatchesCommodity` | `normalizeGood` | id compared to a commodity |
| `worldPulse/magicSubstitutionReagents.js :: reagentExportsOf, reagentPosture` | `normalizeGood` | id compared to a reagent hunger |
| `worldPulse/routeNetworkFlowsMaterial.js :: goodIdsOf` | `normalizeGood` | imports and exports by id (the measure's world pulse) |
| `worldPulse/tradeSalience.js :: importedCommodities` | `normalizeGood` | id compared (the measure's world pulse) |
| `worldPulse/tradeWar.js :: importedCommodities, exportsCommodity` | `normalizeGood` | id compared (the measure's world pulse) |
| `display/priceListNames.js :: priceListGood` (from `marketPrices.js`) | `normalizeGood`, `exactGoodId` | the printed price list's rows |

## THE SAME LISTS BY THE EXACT ALIAS ALONE (`exactGoodId`, no loose match)

`worldPulse/institutionLifecycle.js :: institutionContribution`; `worldPulse/tierResourceDynamics.js :: tradeListMatchesResource`;
`components/new/SupplyChainsPanel.jsx :: ChainRow` (its one caller passes an empty list).

## THE WRITERS AT BIRTH (they rewrite the lists by id; 3b's retirement, not a reader)

`economy/customTradeEndpointIntegration.js :: normalizeFinalTradeLists, deriveEarlyTradeOwnership`;
`steps/economyReconcilePass.js :: finalizeTradeLists`; `resourceGenerator.js :: importsBroughtAtBirth,
importWordsOfImportedGaps` (`subsumeTradeGoods`, a length compare: the first is unit 2 (b)'s reader).

## WHAT UNIT 2'S MEASURE NAMED (ENGINE STEP 4, `u4-readers.md`)

The links (`deriveTradeLinks`) and the world pulse's `tradeSalience`, `tradeWar :: importedCommodities` and
`routeNetworkFlowsMaterial :: goodIdsOf`: four of the eleven readers above. The other seven, the three exact-alias readers
and the fingerprint's and the price list's consumers were not measured.

## THE DRAFT HELD (`u6-a-draft.patch.txt`, inert)

A door of the lane's own, `domain/supply/listEntryGoods.js` (the entry's goods by `goodsOfListName`, each by its row's
catalogue id, a good with no id by its printed name, an entry naming no good as the catalogue reads it today); the links
switched to it; the arm `tests/joins/listEntryGoodsKeyed.test.js`, 7 cases. Red first: in a worktree at `fb36e4023` with
the door and the arm and the links unchanged, red 2 of 7, exactly the two links cases; with the links switched, green 7
of 7. No plant run yet, no field proof yet.

## GOODS WITH NO ID THAT THE CATALOGUE'S LOOSE MATCH STILL NAMES (E-147 point 4 (c); each good's printed name)

32 of 214: copper_ore "Copper ore" iron; foraged_goods iron; herbs "Herbs" arcane_reagents; mineral_salts fish;
palm_products livestock; precious_ore iron; raw_hides textiles; sacred_wood fuel; silk_cocoons textiles; boat_components
arcane_reagents; dressed_hides livestock; fish_oil fish; linen_thread textiles; paper_materials stone; precious_metals
iron; extraplanar_goods iron; fishing_boats fish; furniture furs; healing_waters medical_services; hunting_equipment arms;
manufactured_goods iron; rare_texts arcane_reagents; religious_supplies religious_services; river_craft fish; trade_goods
iron; building stone; arcane_energy arcane_reagents; desert_routes salt; ley_line textiles; planar_access
arcane_reagents; sea_access salt; spiritual_energy arcane_reagents. Under the ruling's reading, an entry naming such a good
takes that id: "Medicinal herbs" (good `herbs`) reads arcane_reagents where today it reads medical_services. "Ash wood"
has an id (timber); today it reads fuel.
