# ENGINE STEP 8, unit 2 (a2) (i): the kernel's chain reads, measured (tool `tools/u6-a2-i-chains.mjs`)

Births: 720 (the corpus `r2`), in 120 pools of six. Old tree `the tip`; new tree `the (i) tree (the draft before the chain reads switched)`.

| Count | Read |
|---|---|
| Producers of the old tree (settlement and good, by `buildProducers`) | 3533 |
| (1) A producer whose good, read keyed, counts FEWER producing chains than the same entry read at the tip | 756 (more: 294) |
| Consuming links of the old tree (an imported shippable good some other town of the pool exports) | 1301 |
| (2) A link whose institution the tip found and the keyed read finds none | 66 (found where the tip found none: 13) |

## (1) by good (tip id -> keyed id)

| Goods | Producers |
|---|---|
| fuel -> supply.sacred_wood | 106 |
| custom.candles_and_wax -> supply.candles | 71 |
| custom.candles_and_wax -> supply.beeswax | 71 |
| custom.maps_and_charts -> supply.maps | 63 |
| custom.quality_tools_and_weapons -> supply.tools | 49 |
| custom.books_and_manuscripts -> supply.books | 49 |
| custom.reeds_and_thatch -> supply.reeds | 43 |
| custom.guild_manufactured_goods -> supply.manufactured_goods | 37 |
| custom.glassware -> supply.glassware | 37 |
| custom.hunting_trophies -> supply.hunting_trophies | 30 |
| iron -> supply.precious_metals | 29 |
| custom.herbal_remedies -> supply.herbal_remedies | 29 |
| custom.barrels_and_containers -> supply.barrels | 25 |
| arcane_reagents -> supply.planar_access | 24 |
| custom.rare_spices_and_exotic_dyes -> luxury_goods | 23 |
| iron -> supply.extraplanar_goods | 14 |
| custom.quality_tools_and_weapons -> arms | 13 |
| iron -> supply.trade_goods | 13 |
| iron -> supply.contraband | 10 |
| arcane_reagents -> supply.rare_texts | 10 |
| alchemical_goods -> arcane_reagents | 7 |
| textiles -> luxury_goods | 3 |

| Town | Entry | Tip | (i) |
|---|---|---|---|
| r2r-thorp-30 | Contraband goods (transit) | iron 3 chains, rate 18 | supply.contraband 0 chains, rate 3 |
| r2r-hamlet-2 | Quality tools and weapons | custom.quality_tools_and_weapons 1 chains, rate 6 | supply.tools 0 chains, rate 3 |
| r2r-hamlet-2 | Quality tools and weapons | custom.quality_tools_and_weapons 1 chains, rate 6 | arms 0 chains, rate 3 |
| r2r-hamlet-5 | Quality tools and weapons | custom.quality_tools_and_weapons 1 chains, rate 6 | supply.tools 0 chains, rate 3 |
| r2r-hamlet-5 | Quality tools and weapons | custom.quality_tools_and_weapons 1 chains, rate 6 | arms 0 chains, rate 3 |
| r2r-hamlet-17 | Contraband goods (transit) | iron 2 chains, rate 12 | supply.contraband 0 chains, rate 3 |
| r2r-hamlet-26 | Sacred wood | fuel 2 chains, rate 12 | supply.sacred_wood 0 chains, rate 3 |
| r2r-hamlet-32 | Precious metals | iron 1 chains, rate 6 | supply.precious_metals 0 chains, rate 3 |
| r2r-hamlet-36 | Reeds and thatch | custom.reeds_and_thatch 1 chains, rate 6 | supply.reeds 0 chains, rate 3 |
| r2r-hamlet-36 | Sacred wood | fuel 1 chains, rate 6 | supply.sacred_wood 0 chains, rate 3 |
| r2r-hamlet-36 | Quality tools and weapons | custom.quality_tools_and_weapons 1 chains, rate 6 | supply.tools 0 chains, rate 3 |
| r2r-hamlet-36 | Quality tools and weapons | custom.quality_tools_and_weapons 1 chains, rate 6 | arms 0 chains, rate 3 |

## (2) by good (tip id -> keyed id)

| Goods | Links |
|---|---|
| stone -> luxury_goods | 38 |
| iron -> supply.precious_metals | 28 |

| Town | Entry | Tip | (i) |
|---|---|---|---|
| r2r-city-2 | Luxury materials | stone: Sage's quarter | luxury_goods: none |
| r2r-city-3 | Luxury materials | stone: Specialized metalworkers | luxury_goods: none |
| r2r-city-6 | Luxury materials | stone: Parish churches (10-30) | luxury_goods: none |
| r2r-city-8 | Luxury materials | stone: Post relay station | luxury_goods: none |
| r2r-city-9 | Precious metals | iron: Banking houses | supply.precious_metals: none |
| r2r-city-9 | Luxury materials | stone: Specialized metalworkers | luxury_goods: none |
| r2r-city-10 | Luxury materials | stone: Luxury goods quarter | luxury_goods: none |
| r2r-city-10 | Precious metals | iron: Specialized metalworkers | supply.precious_metals: none |
| r2r-city-11 | Precious metals | iron: Specialized metalworkers | supply.precious_metals: none |
| r2r-city-12 | Precious metals | iron: Alchemist quarter | supply.precious_metals: none |
| r2r-city-12 | Luxury materials | stone: Sage's quarter | luxury_goods: none |
| r2r-city-13 | Precious metals | iron: Banking houses | supply.precious_metals: none |
