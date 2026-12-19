# (F7) THE TRADE GOODS: THE MEASURE (TOWN FIT 2, 2026-12-18)

A measure only. Nothing of it is built before the chair's word. Run on the fourteen towns of AMEND 1's scripts
(seeds `amend-m2-0` to `amend-m2-13`), by `scripts/f7-attr.mjs` and `scripts/f7-rerun.mjs` beside this file.

## (a) What in a saved record holds the town's goods, who writes it, what the Economy tab prints

| Field (`economicState.`) | Written by | Printed by the Economy tab |
|---|---|---|
| `primaryExports` | many writers, in order: `computeActiveChains.js :: deriveExportsFromChains` (the land's goods, the chains' outputs, transit; siege and occupation marks; the maker's force; at most 12), `deriveServiceExports` (the houses' services), Stage 5 (military services; the trade the profile shuts, by a draw), `finishedGoodsDemand.js`, the neighbour's bias, custom endpoints (`steps/generateEconomy.js`), then the goods catalogue's folding (`goodsCatalog.js :: subsumeTradeGoods`, `reconcileTradeLists`), `dropExportsImportedShort` and the fold of `generateEconomy.js` | "Exports" (`domain/display/tradeListDisplay.js :: exportsAsPrinted`) |
| `primaryImports` | `deriveImportsFromChains` (a chain's missing resource, the necessities, a missing feeder line, the size's structural lines), the spent land's shortages, `finishedGoodsDemand.js`, then `steps/economyReconcilePass.js` (the powers' wants, cut at 10) and the folding | "Imports" and the needs no import meets (`importsAsPrinted`) |
| `localProduction` | `tradeGoods.js :: generateTradeIncomeStreams` (land and house keywords), with `deriveLocalProductionFromChains` | "Made here" (`localProductionAsPrinted`) |
| `necessityImports`, `transit`, `isEntrepot` | `generateTradeIncomeStreams`, `primaryTradeLists.js` | the necessity mark on an import; the transit mark on an export |
| `activeChains` (outputs, houses, resource, state) | `computeActiveChains` | the flow cards |
| `factionWants` | `economyReconcilePass.js` | (read by the account of supply) |
| `incomeSources` | `economicState.js`, reading `generateTradeIncomeStreams`'s drawn exports | the income lines |

## (b) Can ONE read-only function answer "the town's goods, each with its source", from the record alone?

YES FOR EXPORTS, NEARLY FOR IMPORTS. Every writer of the exports but two draws nothing.

| | Goods on the 14 towns | Given a source from the record alone | The sources |
|---|---|---|---|
| Exports | 123 | 123 | the land 56, a chain 28, a house's service 37, a house's demand 2 |
| Imports | 113 | 108 | a chain's missing resource 31, a missing feeder line 24, the powers' wants 13, a house's demand 12, the spent land 12, a necessity 11, the size's structural lines 5 |
| Exports, the draw-free writers ASKED AGAIN on the record | 123 | 121 found again, 5 more offered | the 2 not found are a house's demand; the 5 more fell to the cap of 12 or the folding |

The five imports without a source are labels the goods catalogue's folding renamed ("Luxury goods", "Grapes and must",
"Wool"): read backwards through `subsumeTradeGoods`, they would be found.

## (c) What decides that a good fits a town

THE FIND: THE GOODS TABLE DOES NOT WRITE THE EXPORTS. `GOODS_MODIFIERS_BY_TIER` (57 goods) is asked with a draw in
`tradeGoods.js :: getGoodsModifiers`, and its answer feeds the income lines and a list the siege and the occupation
start from, which `economicState.js` line 764 empties before the chains write the exports. That is why AMEND 1's goods
toggle added a good in 6 towns of 14: the maker's force is pushed by `deriveExportsFromChains` and then can fall to the
cap of 12 or to the folding.

What does decide an export, every rule without a draw (`deriveExportsFromChains`):

| Rule | Where |
|---|---|
| the land holds the resource and it is not spent | `RESOURCE_DATA[r].tradeGoods`, the depleted list |
| a house that digs it (a mine, a sawmill) | `RESOURCE_EXTRACTION_GATES` |
| a house that finishes it | `RESOURCE_GOOD_INST_GATES`, `goodWorkedHere` |
| a food good only where the town grows more than it eats | `goodsHeldByFoodRecord` |
| a chain at work: its houses stand, it is exportable and not refused; two outputs a chain | `computeActiveChains`, `chainYield.js` |
| a house's service that is exportable | `INSTITUTIONAL_SERVICE_MAP` |
| an isolated thorp, hamlet or village sends nothing | the first line of `deriveExportsFromChains` |
| under siege, three by sea or none; occupied, five, taxed | the same function |
| at most 12 | the same function |
| the theme profile | `generationWorldLaw.allowsGeneratedContent` |

The four states (siege, cut off, plague, occupation) already move the exports inside this function; by the chair's
word of 21:38 UTC the weight's function reads them for institutions, and a goods fit would only ASK this function, not
read them a second time.

## (d) The list a maker would pick from

No Compendium page lists goods. The universe the writers draw from, counted:

| Family | Count |
|---|---|
| the land's goods (`RESOURCE_DATA`, 33 resources) | 80 labels |
| the chains' outputs (`SUPPLY_CHAIN_NEEDS`, 11 needs, 74 chains) | 197 labels |
| the two together, distinct | 248 labels |
| the goods catalogue (`goodsCatalog.js :: GOOD_CATALOG`), 9 of its 10 classes used | 27 goods; 133 of the 248 labels fold into one of them, 46 by exact name |
| the goods table (`GOODS_MODIFIERS_BY_TIER`), which writes no export | 57 goods |

A list grouped by the chain's need (food, raw materials, manufacturing, trade, defence, healing, knowledge, arcane,
religion, entertainment, crime: the flow cards' own groups) would draw each good with its facts as the flow card
prints them: the chain, its houses, the resource it needs. That is the one grouping the dossier already prints.

## WHAT THE CHAIR RULES BEFORE ANYTHING IS BUILT

1. THE LIST'S UNIVERSE: the 248 labels by chain need (as the flow cards group them), or the 27 goods of the catalogue,
   or the 57 of the goods table, which writes no export.
2. WHETHER (F7) BUILDS `tradeGoodsHeld(town)` (each export and import with its source, from the record, by asking the
   draw-free writers again) and a goods fit by the rules of (c), drawing nothing, as (F1) and (F6) did.
3. Whether the find of (c) goes on the list TO FIX AFTERWARDS (the maker's force can fall to the cap or the folding).
