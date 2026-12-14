# ENGINE STEP 9, unit 2 (a2) (i): the chain reads' residue, traced (tool `tools/u6-a2-i-residue.mjs`)

Births: 720 (the corpus `r2`), in 120 pools of six. Old tree `the tip `077fbe38eb``; new tree `the (i) tree (the switch and the door's cure)`.

Producers counting fewer: 515. Counting more: 295.

## (1) THE PRODUCERS COUNTING FEWER CHAINS, BY PAIR: every written good of a lent chain

### arcane_reagents -> arcane_reagents: 113 producers in 103 towns

Entries asked (keyed ids): "Ritual components" (arcane_reagents); "Alchemical reagents" (arcane_reagents); "Arcane reagents" (arcane_reagents); "Ritual components (taxed by occupation)" (arcane_reagents); "Alchemical reagents (taxed by occupation)" (arcane_reagents)

| Written good of the lent chain | Loose id | Keyed ids | Towns | Houses |
|---|---|---|---|---|
| output: "Magical entertainment" | arcane_reagents | supply.entertainment | 84 | Theater; Traveling performers; Bardic college |
| output: "Magical identification" | arcane_reagents | arcane_services | 73 | Wizard's tower; Mages' guild; Mages' district |

WORKED: r2r-town-0, entry "Ritual components" (loose arcane_reagents; keyed arcane_reagents): the tip counts 1 chain (rate 6), the keyed read 0 (rate 3). LENT: Theater (chain performance) writes output "Magical entertainment" (loose arcane_reagents; keyed supply.entertainment)

### fuel -> supply.sacred_wood: 106 producers in 106 towns

Entries asked (keyed ids): "Sacred wood" (supply.sacred_wood); "Sacred wood (taxed by occupation)" (supply.sacred_wood)

| Written good of the lent chain | Loose id | Keyed ids | Towns | Houses |
|---|---|---|---|---|
| output: "Peat fuel" | fuel | fuel | 78 | Charcoal burner; Peat cutter; Thatcher; Fishmonger; ... |
| resource: "Managed woodland" | fuel | fuel | 53 | Carpenter (part-time); Sawmill; Bowyer & fletcher; Carpenter; ... |
| output: "Coal" | fuel | fuel | 43 | Charcoal burner; Peat cutter |
| output: "Fuel wood" | fuel | fuel | 5 | Sawmill; Charcoal burner |
| output: "Charcoal" | fuel | fuel | 5 | Sawmill; Charcoal burner |

WORKED: r2r-hamlet-26, entry "Sacred wood" (loose fuel; keyed supply.sacred_wood): the tip counts 2 chains (rate 12), the keyed read 0 (rate 3). LENT: Charcoal burner (chain petty_mining) writes output "Coal" (loose fuel; keyed fuel); LENT: Charcoal burner (chain fuel) writes output "Coal" (loose fuel; keyed fuel), output "Peat fuel" (loose fuel; keyed fuel)

### iron -> iron: 65 producers in 59 towns

Entries asked (keyed ids): "Iron ore" (iron); "Refined iron ingots" (iron); "Iron ore (taxed by occupation)" (iron); "Pig iron" (iron)

| Written good of the lent chain | Loose id | Keyed ids | Towns | Houses |
|---|---|---|---|---|
| output: "Contraband goods" | iron | supply.contraband | 44 | Fence (word of mouth); Front businesses; Smuggling network; Black market |
| output: "Baked goods" | iron | provisions | 30 | Mill; Mills (2-5); Bakers (5-15); Maltster |
| output: "Foraged goods" | iron | supply.foraged_goods | 16 | Subsistence farming; Elder Grove Council; Beekeeper |
| output: "Goods storage" | iron | transport_services | 12 | Barge and river transport company; Caravan masters' exchange |
| output: "Basket goods" | iron | supply.basket_goods | 12 | Chandler; Ropemaker; Merchant guilds (3-8) |
| output: "Caravan trade goods" | iron | supply.trade_goods | 6 | Caravan masters' exchange |
| output: "Extraplanar goods" | iron | supply.extraplanar_goods | 2 | Planar traders |

WORKED: r2r-hamlet-40, entry "Iron ore" (loose iron; keyed iron): the tip counts 4 chains (rate 24), the keyed read 2 (rate 12). LENT: Subsistence farming (chain forage) writes output "Foraged goods" (loose iron; keyed supply.foraged_goods); LENT: Mill (chain grain) writes output "Baked goods" (loose iron; keyed provisions); KEPT: Mine (open cast) (outputs [Quality tools and weapons]), Mine (open cast) (outputs [Iron ore])

### alchemical_goods -> arcane_reagents: 59 producers in 59 towns

Entries asked (keyed ids): "Alchemical trade (potions, reagents)" (alchemical_goods, arcane_reagents)

| Written good of the lent chain | Loose id | Keyed ids | Towns | Houses |
|---|---|---|---|---|
| output: "Potions and elixirs" | alchemical_goods | alchemical_goods | 59 | Apothecary |

WORKED: r2r-town-1, entry "Alchemical trade (potions, reagents)" (loose alchemical_goods; keyed alchemical_goods, arcane_reagents): the tip counts 1 chain (rate 6), the keyed read 0 (rate 3). LENT: Apothecary (chain herbalism) writes output "Potions and elixirs" (loose alchemical_goods; keyed alchemical_goods)

### arms -> arms: 45 producers in 36 towns

Entries asked (keyed ids): "Weapons and armour" (arms); "Advanced weapons and armor" (arms)

| Written good of the lent chain | Loose id | Keyed ids | Towns | Houses |
|---|---|---|---|---|
| output: "Weapons training" | arms | education_services | 36 | Town watch; Garrison |
| output: "Weapon enchantment" | arms | arcane_services | 20 | Enchanter's shop; Wizard's tower; Scroll scribe; Academy of magic |

WORKED: r2r-town-5, entry "Weapons and armour" (loose arms; keyed arms): the tip counts 3 chains (rate 18), the keyed read 2 (rate 12). LENT: Town watch (chain garrison) writes output "Weapons training" (loose arms; keyed education_services); KEPT: Blacksmiths (3-10) (outputs [Quality tools and weapons; Advanced weapons and armor; Master-crafted weapons]), Blacksmith (outputs [Quality tools and weapons; Advanced weapons and armor; Master-crafted weapons])

### iron -> supply.precious_metals: 29 producers in 29 towns

Entries asked (keyed ids): "Precious metals" (supply.precious_metals)

| Written good of the lent chain | Loose id | Keyed ids | Towns | Houses |
|---|---|---|---|---|
| output: "Contraband goods" | iron | supply.contraband | 18 | Front businesses; Black market; Thieves' guild (powerful) |
| resource: "Iron ore deposits" | iron | iron | 15 | Mine (open cast); Stone quarry; Specialized metalworkers; Blacksmith; ... |
| output: "Baked goods" | iron | provisions | 14 | Mill; Bakers (5-15); Mills (2-5); Butchers (3-8) |
| output: "Foraged goods" | iron | supply.foraged_goods | 13 | Subsistence farming; Elder Grove Council |
| output: "Refined iron ingots" | iron | iron | 10 | Smelter |
| output: "Pig iron" | iron | iron | 10 | Smelter |
| output: "Basket goods" | iron | supply.basket_goods | 8 | Merchant guilds (3-8); Chandler; Peat cutter; Ropemaker |
| output: "Iron ore" | iron | iron | 2 | Mine (open cast) |
| output: "Extraplanar goods" | iron | supply.extraplanar_goods | 2 | Planar traders |

WORKED: r2r-hamlet-32, entry "Precious metals" (loose iron; keyed supply.precious_metals): the tip counts 1 chain (rate 6), the keyed read 0 (rate 3). LENT: Subsistence farming (chain forage) writes output "Foraged goods" (loose iron; keyed supply.foraged_goods)

### arcane_reagents -> supply.planar_access: 24 producers in 24 towns

Entries asked (keyed ids): "Planar trade access" (supply.planar_access)

| Written good of the lent chain | Loose id | Keyed ids | Towns | Houses |
|---|---|---|---|---|
| output: "Magical identification" | arcane_reagents | arcane_services | 24 | Mages' district |
| output: "Magical entertainment" | arcane_reagents | supply.entertainment | 24 | Theater |

WORKED: r2r-metropolis-11, entry "Planar trade access" (loose arcane_reagents; keyed supply.planar_access): the tip counts 2 chains (rate 12), the keyed read 0 (rate 3). LENT: Mages' district (chain spellcasting) writes output "Magical identification" (loose arcane_reagents; keyed arcane_services); LENT: Theater (chain performance) writes output "Magical entertainment" (loose arcane_reagents; keyed supply.entertainment)

### timber -> timber: 19 producers in 19 towns

Entries asked (keyed ids): "Shipbuilding timber" (timber); "Milled lumber" (timber)

| Written good of the lent chain | Loose id | Keyed ids | Towns | Houses |
|---|---|---|---|---|
| output: "Ship construction" | timber | supply.building | 19 | Harbour master's office; Docks/port facilities |

WORKED: r2r-town-25, entry "Shipbuilding timber" (loose timber; keyed timber): the tip counts 2 chains (rate 12), the keyed read 1 (rate 6). LENT: Harbour master's office (chain harbour_trade) writes output "Ship construction" (loose timber; keyed supply.building); KEPT: Shipyard (outputs [Ocean-going vessels; River barges; Coastal craft])

### iron -> supply.extraplanar_goods: 14 producers in 14 towns

Entries asked (keyed ids): "Extraplanar goods" (supply.extraplanar_goods)

| Written good of the lent chain | Loose id | Keyed ids | Towns | Houses |
|---|---|---|---|---|
| output: "Contraband goods" | iron | supply.contraband | 14 | Front businesses; Smuggling network; Black market; Thieves' guild (powerful) |
| resource: "Iron ore deposits" | iron | iron | 8 | Specialized metalworkers; Blacksmith; Stone quarry |
| output: "Refined iron ingots" | iron | iron | 7 | Smelter |
| output: "Pig iron" | iron | iron | 7 | Smelter |
| output: "Baked goods" | iron | provisions | 6 | Mills (2-5); Bakers (5-15) |
| output: "Foraged goods" | iron | supply.foraged_goods | 5 | Elder Grove Council |
| output: "Basket goods" | iron | supply.basket_goods | 4 | Chandler |
| output: "Precious metals" | iron | supply.precious_metals | 2 | Specialized metalworkers |
| output: "Refined ingots" | iron | iron | 2 | Specialized metalworkers |
| output: "Goods storage" | iron | transport_services | 2 | Barge and river transport company |

WORKED: r2r-metropolis-11, entry "Extraplanar goods" (loose iron; keyed supply.extraplanar_goods): the tip counts 2 chains (rate 12), the keyed read 1 (rate 6). LENT: Front businesses (chain black_market) writes output "Contraband goods" (loose iron; keyed supply.contraband); KEPT: Planar traders (outputs [Extraplanar goods; Planar travel information; Diplomatic access])

### iron -> supply.trade_goods: 13 producers in 13 towns

Entries asked (keyed ids): "Caravan trade goods" (supply.trade_goods)

| Written good of the lent chain | Loose id | Keyed ids | Towns | Houses |
|---|---|---|---|---|
| output: "Goods storage" | iron | transport_services | 12 | Caravaneer's post; Caravan masters' exchange |
| output: "Contraband goods" | iron | supply.contraband | 7 | Smuggling operation; Fence (word of mouth); Front businesses |
| resource: "Iron ore deposits" | iron | iron | 3 | Blacksmiths (3-10); Blacksmith; Mine; Stone quarry |
| output: "Baked goods" | iron | provisions | 2 | Mills (2-5); Bakers (5-15) |
| output: "Basket goods" | iron | supply.basket_goods | 2 | Merchant guilds (3-8) |
| output: "Refined iron ingots" | iron | iron | 1 | Smelter |
| output: "Pig iron" | iron | iron | 1 | Smelter |
| output: "Foraged goods" | iron | supply.foraged_goods | 1 | Elder Grove Council |

WORKED: r2r-town-15, entry "Caravan trade goods" (loose iron; keyed supply.trade_goods): the tip counts 4 chains (rate 24), the keyed read 1 (rate 6). LENT: Smuggling operation (chain smuggling) writes output "Contraband goods" (loose iron; keyed supply.contraband); LENT: Caravaneer's post (chain warehouse_logistics) writes output "Goods storage" (loose iron; keyed transport_services); LENT: Fence (word of mouth) (chain black_market) writes output "Contraband goods" (loose iron; keyed supply.contraband); KEPT: Caravaneer's post (outputs [Caravan trade goods; Exotic imports; Overland freight revenue])

### furs -> furs: 10 producers in 10 towns

Entries asked (keyed ids): "Furs and pelts" (furs)

| Written good of the lent chain | Loose id | Keyed ids | Towns | Houses |
|---|---|---|---|---|
| output: "Tailored garments" | furs | textiles | 10 | Tailor; Fuller |

WORKED: r2r-village-6, entry "Furs and pelts" (loose furs; keyed furs): the tip counts 2 chains (rate 12), the keyed read 1 (rate 6). LENT: Tailor (chain textile_finishing) writes output "Tailored garments" (loose furs; keyed textiles); KEPT: Hunter's lodge (outputs [Furs and pelts; Leather goods])

### arcane_reagents -> supply.rare_texts: 10 producers in 10 towns

Entries asked (keyed ids): "Rare texts" (supply.rare_texts)

| Written good of the lent chain | Loose id | Keyed ids | Towns | Houses |
|---|---|---|---|---|
| output: "Magical entertainment" | arcane_reagents | supply.entertainment | 10 | Bardic college; Theater |
| output: "Magical identification" | arcane_reagents | arcane_services | 7 | Mages' guild; Wizard's tower; Mages' district |
| output: "Alchemical reagents" | arcane_reagents | arcane_reagents | 1 | Alchemist |

WORKED: r2r-city-2, entry "Rare texts" (loose arcane_reagents; keyed supply.rare_texts): the tip counts 2 chains (rate 12), the keyed read 0 (rate 3). LENT: Mages' guild (chain spellcasting) writes output "Magical identification" (loose arcane_reagents; keyed arcane_services); LENT: Bardic college (chain performance) writes output "Magical entertainment" (loose arcane_reagents; keyed supply.entertainment)

### iron -> supply.contraband: 5 producers in 5 towns

Entries asked (keyed ids): "Contraband goods (transit) (taxed by occupation)" (supply.contraband); "Contraband goods (transit)" (supply.contraband)

| Written good of the lent chain | Loose id | Keyed ids | Towns | Houses |
|---|---|---|---|---|
| output: "Baked goods" | iron | provisions | 3 | Mill; Bakers (5-15); Mills (2-5) |
| output: "Foraged goods" | iron | supply.foraged_goods | 2 | Subsistence farming; Elder Grove Council |
| resource: "Iron ore deposits" | iron | iron | 1 | Blacksmiths (3-10); Blacksmith |

WORKED: r2r-thorp-1, entry "Contraband goods (transit) (taxed by occupation)" (loose iron; keyed supply.contraband): the tip counts 3 chains (rate 18), the keyed read 2 (rate 12). LENT: Subsistence farming (chain forage) writes output "Foraged goods" (loose iron; keyed supply.foraged_goods); KEPT: Local fence (outputs [Contraband goods; Import/export bypass; Safe houses]), Local fence (outputs [Contraband goods; Forged documents; Fencing stolen goods; Illegal services])

### textiles -> luxury_goods: 2 producers in 2 towns

Entries asked (keyed ids): "Raw gemstones" (luxury_goods)

| Written good of the lent chain | Loose id | Keyed ids | Towns | Houses |
|---|---|---|---|---|
| output: "Dyed cloth" | textiles | textiles | 2 | Tailor's guild; Tailor |
| output: "Fine textiles" | textiles | textiles | 2 | Tailor's guild |
| output: "Finished clothing" | textiles | textiles | 2 | Tailor |

WORKED: r2s-infiltrated-metropolis-0, entry "Raw gemstones" (loose textiles; keyed luxury_goods): the tip counts 2 chains (rate 12), the keyed read 0 (rate 3). LENT: Tailor's guild (chain textiles) writes output "Dyed cloth" (loose textiles; keyed textiles), output "Fine textiles" (loose textiles; keyed textiles); LENT: Tailor (chain textile_finishing) writes output "Finished clothing" (loose textiles; keyed textiles), output "Dyed cloth" (loose textiles; keyed textiles)

### textiles -> textiles: 1 producers in 1 towns

Entries asked (keyed ids): "Raw wool" (textiles)

| Written good of the lent chain | Loose id | Keyed ids | Towns | Houses |
|---|---|---|---|---|
| output: "Raw gemstones" | textiles | luxury_goods | 1 | Jeweller |

WORKED: r2r-town-53, entry "Raw wool" (loose textiles; keyed textiles): the tip counts 3 chains (rate 18), the keyed read 2 (rate 12). LENT: Jeweller (chain precious_metals_mining) writes output "Raw gemstones" (loose textiles; keyed luxury_goods); KEPT: Tailor's guild (outputs [Processed textiles; Guild-manufactured goods; Dyed cloth; Fine textiles]), Tailor (outputs [Finished clothing; Dyed cloth; Tailored garments; Livery and uniforms])

## THE CHAINS THE LOOSE MATCH LENT (a producer that now holds NO chain for a good its own row says it makes)

| Keyed good | Entry | The lent chain (house: written good) | Towns | Rate, tip to keyed (producers) |
|---|---|---|---|---|
| arcane_reagents | "Alchemical trade (potions, reagents)" | Apothecary: "Potions and elixirs" | 58 | 6 to 3 (58) |
| arcane_reagents | "Ritual components" | Theater: "Magical entertainment" | 51 | 6 to 3 (12); 12 to 3 (39) |
| supply.sacred_wood | "Sacred wood" | Charcoal burner: "Coal", "Peat fuel" | 40 | 12 to 3 (16); 24 to 3 (6); 6 to 3 (7); 18 to 3 (8); 30 to 3 (3) |
| supply.sacred_wood | "Sacred wood" | Craft guilds (5-15): "Managed woodland" | 36 | 12 to 3 (9); 6 to 3 (4); 24 to 3 (8); 18 to 3 (13); 30 to 3 (2) |
| supply.sacred_wood | "Sacred wood" | Sawmill: "Managed woodland" | 33 | 6 to 3 (2); 12 to 3 (10); 24 to 3 (7); 18 to 3 (11); 30 to 3 (3) |
| supply.sacred_wood | "Sacred wood" | Chandler: "Peat fuel" | 30 | 6 to 3 (13); 12 to 3 (6); 30 to 3 (2); 24 to 3 (4); 18 to 3 (5) |
| supply.planar_access | "Planar trade access" | Mages' district: "Magical identification" | 24 | 12 to 3 (24) |
| supply.planar_access | "Planar trade access" | Theater: "Magical entertainment" | 24 | 12 to 3 (24) |
| arcane_reagents | "Ritual components" | Wizard's tower: "Magical identification" | 22 | 6 to 3 (10); 12 to 3 (12) |
| arcane_reagents | "Ritual components" | Mages' district: "Magical identification" | 19 | 12 to 3 (19) |
| arcane_reagents | "Ritual components" | Mages' guild: "Magical identification" | 17 | 12 to 3 (12); 6 to 3 (5) |
| arcane_reagents | "Alchemical reagents" | Theater: "Magical entertainment" | 15 | 6 to 3 (5); 12 to 3 (10) |
| supply.sacred_wood | "Sacred wood" | Charcoal burner: "Coal" | 13 | 12 to 3 (7); 24 to 3 (2); 30 to 3 (2); 18 to 3 (2) |
| arcane_reagents | "Ritual components" | Traveling performers: "Magical entertainment" | 11 | 6 to 3 (11) |
| supply.sacred_wood | "Sacred wood" | Merchant guilds (3-8): "Peat fuel" | 8 | 6 to 3 (7); 24 to 3 (1) |
| supply.rare_texts | "Rare texts" | Theater: "Magical entertainment" | 8 | 12 to 3 (7); 6 to 3 (1) |
| arcane_reagents | "Alchemical reagents" | Wizard's tower: "Magical identification" | 7 | 12 to 3 (6); 6 to 3 (1) |
| supply.precious_metals | "Precious metals" | Subsistence farming: "Foraged goods" | 6 | 6 to 3 (2); 24 to 3 (2); 12 to 3 (2) |
| arcane_reagents | "Alchemical reagents" | Mages' guild: "Magical identification" | 6 | 12 to 3 (5); 6 to 3 (1) |
| supply.sacred_wood | "Sacred wood" | Carpenters (5-15): "Managed woodland" | 5 | 12 to 3 (2); 24 to 3 (2); 18 to 3 (1) |
| supply.sacred_wood | "Sacred wood" | River boatyard: "Managed woodland" | 5 | 18 to 3 (3); 24 to 3 (2) |
| supply.sacred_wood | "Sacred wood" | Barge and river transport company: "Managed woodland" | 5 | 24 to 3 (3); 30 to 3 (2) |
| arcane_reagents | "Ritual components" | Bardic college: "Magical entertainment" | 5 | 6 to 3 (1); 12 to 3 (4) |
| supply.sacred_wood | "Sacred wood" | Bowyer & fletcher: "Managed woodland" | 4 | 12 to 3 (4) |
| supply.sacred_wood | "Sacred wood" | Carpenter: "Managed woodland" | 4 | 12 to 3 (2); 6 to 3 (2) |
| supply.sacred_wood | "Sacred wood" | Peat cutter: "Coal" | 4 | 12 to 3 (4) |
| supply.sacred_wood | "Sacred wood" | Sawmill: "Fuel wood", "Charcoal" | 4 | 12 to 3 (1); 24 to 3 (1); 30 to 3 (1); 18 to 3 (1) |
| supply.sacred_wood | "Sacred wood" | Peat cutter: "Peat fuel" | 3 | 6 to 3 (3) |
| supply.precious_metals | "Precious metals" | Mill: "Baked goods" | 3 | 24 to 3 (2); 12 to 3 (1) |
| supply.sacred_wood | "Sacred wood" | Peat cutter: "Coal", "Peat fuel" | 3 | 6 to 3 (1); 12 to 3 (2) |
| supply.sacred_wood | "Sacred wood" | Thatcher: "Managed woodland" | 3 | 6 to 3 (2); 12 to 3 (1) |
| supply.sacred_wood | "Sacred wood" | Ropemaker: "Peat fuel" | 3 | 18 to 3 (1); 6 to 3 (1); 12 to 3 (1) |
| supply.rare_texts | "Rare texts" | Wizard's tower: "Magical identification" | 3 | 12 to 3 (3) |
| supply.rare_texts | "Rare texts" | Mages' district: "Magical identification" | 3 | 12 to 3 (3) |
| supply.precious_metals | "Precious metals" | Mine (open cast): "Iron ore deposits" | 2 | 24 to 3 (2) |
| supply.precious_metals | "Precious metals" | Mine (open cast): "Iron ore" | 2 | 24 to 3 (2) |
| supply.rare_texts | "Rare texts" | Bardic college: "Magical entertainment" | 2 | 12 to 3 (1); 6 to 3 (1) |
| arcane_reagents | "Alchemical reagents (taxed by occupation)" | Mages' guild: "Magical identification" | 2 | 6 to 3 (1); 12 to 3 (1) |
| luxury_goods | "Raw gemstones" | Tailor's guild: "Dyed cloth", "Fine textiles" | 2 | 12 to 3 (2) |
| luxury_goods | "Raw gemstones" | Tailor: "Finished clothing", "Dyed cloth" | 2 | 12 to 3 (2) |
| supply.sacred_wood | "Sacred wood" | Carpenter (part-time): "Managed woodland" | 1 | 6 to 3 (1) |
| supply.sacred_wood | "Sacred wood" | Thatcher: "Peat fuel" | 1 | 6 to 3 (1) |
| supply.sacred_wood | "Sacred wood" | Fishmonger: "Peat fuel" | 1 | 6 to 3 (1) |
| arcane_reagents | "Alchemical reagents" | Traveling performers: "Magical entertainment" | 1 | 6 to 3 (1) |
| supply.rare_texts | "Rare texts" | Mages' guild: "Magical identification" | 1 | 12 to 3 (1) |
| supply.rare_texts | "Rare texts" | Alchemist: "Alchemical reagents" | 1 | 12 to 3 (1) |
| arcane_reagents | "Alchemical reagents" | Bardic college: "Magical entertainment" | 1 | 12 to 3 (1) |
| supply.sacred_wood | "Sacred wood (taxed by occupation)" | Craft guilds (5-15): "Managed woodland" | 1 | 18 to 3 (1) |
| supply.sacred_wood | "Sacred wood (taxed by occupation)" | Carpenters (5-15): "Managed woodland" | 1 | 18 to 3 (1) |
| supply.sacred_wood | "Sacred wood (taxed by occupation)" | Merchant guilds (3-8): "Peat fuel" | 1 | 18 to 3 (1) |
| arcane_reagents | "Ritual components (taxed by occupation)" | Theater: "Magical entertainment" | 1 | 6 to 3 (1) |
| arcane_reagents | "Alchemical reagents (taxed by occupation)" | Theater: "Magical entertainment" | 1 | 12 to 3 (1) |
| supply.precious_metals | "Precious metals" | Peat cutter: "Basket goods" | 1 | 12 to 3 (1) |
| supply.sacred_wood | "Sacred wood" | Charcoal burner: "Fuel wood", "Charcoal" | 1 | 12 to 3 (1) |
| supply.precious_metals | "Precious metals" | Blacksmiths (3-10): "Iron ore deposits" | 1 | 24 to 3 (1) |
| supply.precious_metals | "Precious metals" | Blacksmith: "Iron ore deposits" | 1 | 24 to 3 (1) |
| supply.precious_metals | "Precious metals" | Smelter: "Refined iron ingots", "Pig iron" | 1 | 24 to 3 (1) |
| supply.precious_metals | "Precious metals" | Charcoal burner: "Iron ore deposits" | 1 | 24 to 3 (1) |

## THE PRODUCERS COUNTING MORE, one worked example per pair

- luxury_goods -> luxury_goods: 67. r2r-town-14, entry "Cut gemstones": tip luxury_goods 1 chains (rate 6), keyed luxury_goods 2 (rate 12); the chain the keyed read finds and the tip did not: Merchant guilds (3-8) (spices_dyes), outputs [Rare spices and exotic dyes], exportable resource "null"
- custom.rare_spices_and_exotic_dyes -> luxury_goods: 51. r2r-town-14, entry "Rare spices and exotic dyes": tip custom.rare_spices_and_exotic_dyes 1 chains (rate 6), keyed luxury_goods 2 (rate 12); the chain the keyed read finds and the tip did not: Jeweller (precious_metals_mining), outputs [Raw gemstones; Cut gemstones; Gem appraisal], exportable resource "Precious metal veins"
- custom.quality_tools_and_weapons -> arms: 51. r2r-town-47, entry "Quality tools and weapons": tip custom.quality_tools_and_weapons 0 chains (rate 3), keyed arms 1 (rate 6); the chain the keyed read finds and the tip did not: Craft guilds (5-15) (bowyer_fletcher), outputs [Bows and crossbows; Arrows (sheaf); Crossbow bolts; Hunting equipment], exportable resource "Managed woodland"
- custom.fine_metalwork_and_jewelry -> luxury_goods: 48. r2r-city-4, entry "Fine metalwork and jewelry": tip custom.fine_metalwork_and_jewelry 1 chains (rate 6), keyed luxury_goods 3 (rate 18); the chains the keyed read finds and the tip did not: Luxury goods quarter (spices_dyes), outputs [Rare spices and exotic dyes], exportable resource "null" / Luxury goods quarter (silk_luxury_textiles), outputs [Fine textiles; Luxury manufactured goods], exportable resource "null"
- custom.candles_and_wax -> supply.beeswax: 30. r2r-village-48, entry "Candles and wax": tip custom.candles_and_wax 1 chains (rate 6), keyed supply.beeswax 2 (rate 12); the chain the keyed read finds and the tip did not: Beekeeper (forage), outputs [Honey and beeswax; Foraged goods]
- textiles -> textiles: 12. r2r-hamlet-2, entry "Raw wool": tip textiles 0 chains (rate 3), keyed textiles 1 (rate 6); the chain the keyed read finds and the tip did not: Dairy farmer (alpine_wool), outputs [Fine wool cloth; Aged cheese; Luxury dairy products], exportable resource "Alpine Pastures"
- arms -> arms: 10. r2r-village-7, entry "Weapons and armour": tip arms 0 chains (rate 3), keyed arms 1 (rate 6); the chain the keyed read finds and the tip did not: Blacksmith (iron), outputs [Quality tools and weapons], exportable resource "Iron ore deposits"
- custom.pine_planks -> timber: 8. r2r-village-17, entry "Pine planks": tip custom.pine_planks 0 chains (rate 3), keyed timber 2 (rate 12); the chains the keyed read finds and the tip did not: Sawmill (timber), outputs [Barrels and containers; Milled lumber], exportable resource "Managed woodland" / Sawmill (mountain_timber_harvest), outputs [Structural timber; Fuel wood; Charcoal], exportable resource "Mountain Timber"
- textiles -> luxury_goods: 7. r2r-metropolis-29, entry "Raw gemstones": tip textiles 1 chains (rate 6), keyed luxury_goods 3 (rate 18); the chains the keyed read finds and the tip did not: Specialized metalworkers (luxury_goods), outputs [Luxury manufactured goods; Fine metalwork and jewelry; Extreme luxury goods; Master-crafted weapons], exportable resource "Precious metal veins" / Merchant guilds (3-8) (spices_dyes), outputs [Rare spices and exotic dyes], exportable resource "null"
- custom.bows_and_crossbows -> arms: 5. r2r-town-58, entry "Bows and crossbows": tip custom.bows_and_crossbows 1 chains (rate 6), keyed arms 3 (rate 18); the chains the keyed read finds and the tip did not: Blacksmiths (3-10) (weapons_armor), outputs [Quality tools and weapons; Advanced weapons and armor; Master-crafted weapons], exportable resource "Iron ore deposits" / Blacksmith (iron), outputs [Quality tools and weapons; Advanced weapons and armor; Master-crafted weapons], exportable resource "Iron ore deposits"
- custom.arrows -> arms: 4. r2r-town-58, entry "Arrows (sheaf)": tip custom.arrows 1 chains (rate 6), keyed arms 3 (rate 18); the chains the keyed read finds and the tip did not: Blacksmiths (3-10) (weapons_armor), outputs [Quality tools and weapons; Advanced weapons and armor; Master-crafted weapons], exportable resource "Iron ore deposits" / Blacksmith (iron), outputs [Quality tools and weapons; Advanced weapons and armor; Master-crafted weapons], exportable resource "Iron ore deposits"
- custom.fine_wool_cloth -> textiles: 2. r2r-town-12, entry "Fine wool cloth": tip custom.fine_wool_cloth 1 chains (rate 6), keyed textiles 2 (rate 12); the chain the keyed read finds and the tip did not: Tailor's guild (textiles), outputs [Processed textiles; Guild-manufactured goods; Dyed cloth; Fine textiles], exportable resource "Grazing land"

## THE LINKS THAT LOSE THEIR INSTITUTION

- iron -> supply.precious_metals: 2. r2r-metropolis-37, import "Precious metals (local gold and silver veins exhausted)" (loose iron; keyed supply.precious_metals): the tip finds Specialized metalworkers through Specialized metalworkers (chain weapons_armor, resource "Iron ore deposits": loose iron, keyed iron; dependency "Iron + fuel" of Blacksmiths (3-10): loose iron, keyed iron, fuel) / Specialized metalworkers (chain luxury_goods, resource "Precious metal veins": loose custom.precious_metal_veins, keyed custom.precious_metal_veins; dependency "Metal ore + fuel" of Specialized metalworkers: loose iron, keyed iron, fuel) / Mine (chain iron, resource "Iron ore deposits": loose iron, keyed iron; dependency "Iron + fuel" of Blacksmiths (3-10): loose iron, keyed iron, fuel) / Smelter (chain smelting, resource "Iron ore deposits": loose iron, keyed iron; dependency "Metal ore + fuel" of Specialized metalworkers: loose iron, keyed iron, fuel) / Garrison (chain garrison, resource "null": loose null, keyed (none); dependency "Iron + fuel" of Professional city watch: loose iron, keyed iron, fuel); keyed, no chain names supply.precious_metals || r2s-wartime-city-0, import "Precious metals (local gold and silver veins exhausted)" (loose iron; keyed supply.precious_metals): the tip finds Specialized metalworkers through Specialized metalworkers (chain luxury_goods, resource "Precious metal veins": loose custom.precious_metal_veins, keyed custom.precious_metal_veins; dependency "Metal ore + fuel" of Specialized metalworkers: loose iron, keyed iron, fuel) / Garrison (chain garrison, resource "null": loose null, keyed (none); dependency "Iron + fuel" of Professional city watch: loose iron, keyed iron, fuel); keyed, no chain names supply.precious_metals
- stone -> luxury_goods: 2. r2r-metropolis-46, import "Luxury materials" (loose stone; keyed luxury_goods): the tip finds Post relay station through Post relay station (chain intelligence, resource "null": loose null, keyed (none); dependency "Paper materials" of Sage's quarter: loose stone, keyed supply.paper_materials) / Merchant guilds (3-8) (chain spices_dyes, resource "null": loose null, keyed (none); dependency "Luxury materials" of Luxury goods quarter: loose stone, keyed luxury_goods) / Citadel (chain fortification, resource "Stone quarry": loose stone, keyed stone) / Stone quarry (chain stone, resource "Stone quarry": loose stone, keyed stone); keyed, no chain names luxury_goods || r2s-wartime-metropolis-1, import "Luxury materials" (loose stone; keyed luxury_goods): the tip finds Post relay station through Post relay station (chain intelligence, resource "null": loose null, keyed (none); dependency "Paper materials" of Sage's quarter: loose stone, keyed supply.paper_materials) / Merchant guilds (3-8) (chain spices_dyes, resource "null": loose null, keyed (none); dependency "Luxury materials" of Luxury goods quarter: loose stone, keyed luxury_goods) / Citadel (chain fortification, resource "Stone quarry": loose stone, keyed stone) / Stone quarry (chain stone, resource "Stone quarry": loose stone, keyed stone); keyed, no chain names luxury_goods

## THE LINKS THAT FIND ONE WHERE THE TIP FOUND NONE, one worked example per pair

- luxury_goods -> luxury_goods: 36. r2r-city-2, import "Luxury textiles and exotic goods" (loose luxury_goods; keyed textiles, luxury_goods): the tip finds none; keyed, Luxury goods quarter through Luxury goods quarter (chain luxury_goods, resource "Precious metal veins": loose custom.precious_metal_veins, keyed custom.precious_metal_veins; dependency "Luxury materials" of Luxury goods quarter: loose stone, keyed luxury_goods) / Merchant guilds (3-8) (chain spices_dyes, resource "null": loose null, keyed (none); dependency "Luxury materials" of Luxury goods quarter: loose stone, keyed luxury_goods) / Luxury goods quarter (chain silk_luxury_textiles, resource "null": loose null, keyed (none); dependency "Luxury materials" of Luxury goods quarter: loose stone, keyed luxury_goods)
- arcane_reagents -> supply.herbs: 15. r2r-city-12, import "Herbs" (loose arcane_reagents; keyed supply.herbs): the tip finds none; keyed, Alchemist quarter through Alchemist (chain alchemy, resource "Magical ley line node": loose custom.magical_ley_line_node, keyed custom.magical_ley_line_node; dependency "Herbs + metals" of Alchemist quarter: loose iron, keyed supply.herbs, iron) / Major hospital (chain hospital, resource "null": loose null, keyed (none); dependency "Medicinal herbs + supplies" of Major hospital: loose medical_services, keyed supply.herbs, supply.medicines)
- fuel -> fuel: 14. r2r-city-29, import "Coal and fuel (local seams exhausted)" (loose fuel; keyed fuel): the tip finds none; keyed, Garrison through Garrison (chain garrison, resource "null": loose null, keyed (none); dependency "Iron + fuel" of Professional city watch: loose iron, keyed iron, fuel)
- luxury_goods -> textiles: 13. r2r-city-3, import "Luxury textiles and exotic goods" (loose luxury_goods; keyed textiles, luxury_goods): the tip finds none; keyed, Tailor's guild through Tailor's guild (chain textiles, resource "Grazing land": loose custom.grazing_land, keyed supply.pasture; dependency "Wool / flax" of Weavers/Textile workers: loose textiles, keyed textiles, supply.flax)
- iron -> iron: 1. r2s-politically_fractured-city-3, import "Iron" (loose iron; keyed iron): the tip finds none; keyed, Mercenary quarter through Mercenary quarter (chain mercenary, resource "null": loose null, keyed (none); dependency "Iron + grain" of Mercenary quarter: loose grain, keyed iron, grain)
