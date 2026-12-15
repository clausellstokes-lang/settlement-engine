# ENGINE STEP 15, (a5) the category bridge, measured first: label beside printed name beside bucket

The tree `.`. The bridge's function: `finishedGoodsCategoryOf` (`src/data/finishedGoodsCategory.js`), read by `deriveTradeLinks` (`src/domain/region/tradeLinks.js`) on our side and the neighbour's. An entry names goods by `goodsOfEntryName`. AGREE: every good the entry names reads, by its printed name, the category the entry's label reads.

| Item | Read |
|---|---|
| (A) names the goods' table reads | 750; DIFFER 47 |
| (A) of them, the label reads a category | 58; DIFFER among them 17 |
| (B) births; entries on the two lists; entries that name a good | 720; 11297; 10623 |
| (B) towns with any trade link at birth; towns with a bridged link (`viaCategory`); bridged links | 0; 0; 0 |
| (B) distinct (side, entry) that name a good | 238; DIFFER 27 (entries 757) |
| (B) of them, the label reads a category | 35; DIFFER among them 16 |

## (B) EVERY (SIDE, ENTRY) OF THE 720 WHERE LABEL AND PRINTED NAME DIFFER

| Side | Entry | Label reads | Each good: printed name reads | Bucket(s) | | Entries | Towns |
|---|---|---|---|---|---|---|---|
| import | "Luxury textiles and exotic goods" | luxury | Fine cloth (`fine_cloth`): luxury; Luxury goods (`luxury_goods`): (none) | luxury; luxury | DIFFER | 161 | 161 |
| export | "Candles and wax" | (none) | Candles (`candles`): religious; Beeswax (`beeswax`): (none) | finished_good; raw_material | DIFFER | 71 | 71 |
| export | "Rare spices and exotic dyes" | (none) | Spices (`spices`): (none); Dyes (`dyes`): luxury | luxury; luxury | DIFFER | 71 | 71 |
| import | "Timber (local managed woodland cleared)" | (none) | Timber (`timber`): maritime | raw_material | DIFFER | 59 | 59 |
| export | "Fine metalwork and jewelry" | luxury | Jewellery (`jewellery`): (none) | luxury | DIFFER | 54 | 54 |
| export | "Weapon enchantment" | military | Magic (`magic`): (none) | arcane | DIFFER | 49 | 49 |
| import | "Ritual wood and herbs (ancient grove damaged)" | religious | Sacred wood (`sacred_wood`): religious; Herbs (`herbs`): (none) | raw_material; raw_material | DIFFER | 48 | 48 |
| import | "Incense, ritual oil, sacred texts, and vestment cloth (bulk)" | religious | Incense (`incense`): religious; Books (`books`): (none); Cloth (`cloth`): religious | finished_good; finished_good; finished_good | DIFFER | 42 | 42 |
| import | "Gemstones (local gem deposits exhausted)" | luxury | Gemstones (`gems`): (none) | luxury | DIFFER | 34 | 34 |
| import | "Alchemical reagents and scribal supplies" | alchemical | Reagents (`reagents`): alchemical; Paper (`paper`): (none) | arcane; finished_good | DIFFER | 33 | 33 |
| import | "Cordage, tar, timber fittings, and bulk vessel supplies" | maritime | Rope (`rope`): maritime; Sawn timber (`sawn_timber`): (none) | finished_good; raw_material | DIFFER | 33 | 33 |
| export | "Potions and elixirs" | (none) | Potions (`potions`): alchemical | arcane | DIFFER | 33 | 33 |
| import | "Arcane reagents and energy (local ley node exhausted)" | (none) | Reagents (`reagents`): alchemical; Arcane energy (`arcane_energy`): (none) | arcane; arcane | DIFFER | 13 | 13 |
| import | "Timber (local mountain timber cleared)" | (none) | Timber (`timber`): maritime | raw_material | DIFFER | 13 | 13 |
| export | "Arcane reagents" | (none) | Reagents (`reagents`): alchemical | arcane | DIFFER | 9 | 9 |
| import | "Alchemical reagents, rare minerals, and imported inks" | alchemical | Reagents (`reagents`): alchemical; Rare materials (`rare_materials`): (none) | arcane; luxury | DIFFER | 8 | 8 |
| export | "Hewn timber" | (none) | Timber (`timber`): maritime | raw_material | DIFFER | 5 | 5 |
| import | "Alchemical reagents, rare minerals, inks, and binding materials (bulk)" | alchemical | Reagents (`reagents`): alchemical; Rare materials (`rare_materials`): (none) | arcane; luxury | DIFFER | 4 | 4 |
| export | "Rare spices and exotic dyes (taxed by occupation)" | (none) | Spices (`spices`): (none); Dyes (`dyes`): luxury | luxury; luxury | DIFFER | 3 | 3 |
| import | "Raw cloth" | (none) | Cloth (`cloth`): religious | finished_good | DIFFER | 3 | 3 |
| export | "Alchemical reagents (taxed by occupation)" | (none) | Reagents (`reagents`): alchemical | arcane | DIFFER | 2 | 2 |
| export | "Fine metalwork and jewelry (taxed by occupation)" | luxury | Jewellery (`jewellery`): (none) | luxury | DIFFER | 2 | 2 |
| export | "Salted fish (naval route only)" | maritime | Salted fish (`salted_fish`): (none) | food | DIFFER | 2 | 2 |
| export | "Ship passage (naval route only)" | maritime | Transport (`transport`): (none) | transport | DIFFER | 2 | 2 |
| export | "Fish oil (naval route only)" | maritime | Fish oil (`fish_oil`): (none) | raw_material | DIFFER | 1 | 1 |
| export | "Maritime trade access (naval route only)" | maritime | Sea access (`sea_access`): (none) | condition | DIFFER | 1 | 1 |
| export | "Smoked seafood (naval route only)" | maritime | Salted fish (`salted_fish`): (none) | food | DIFFER | 1 | 1 |

## (B) EVERY (SIDE, ENTRY) OF THE 720 WHERE THEY AGREE AND THE LABEL READS A CATEGORY

| Side | Entry | Label reads | Each good: printed name reads | Bucket(s) | | Entries | Towns |
|---|---|---|---|---|---|---|---|
| export | "Sacred wood" | religious | Sacred wood (`sacred_wood`): religious | raw_material | agree | 279 | 279 |
| export | "Ritual components" | religious | Ritual components (`ritual_components`): religious | arcane | agree | 279 | 279 |
| import | "Incense and votive candles" | religious | Incense (`incense`): religious; Candles (`candles`): religious | finished_good; finished_good | agree | 265 | 265 |
| import | "Timber" | maritime | Timber (`timber`): maritime | raw_material | agree | 158 | 158 |
| export | "Alchemical trade (potions, reagents)" | alchemical | Potions (`potions`): alchemical; Reagents (`reagents`): alchemical | arcane; arcane | agree | 123 | 123 |
| import | "Incense, ritual oil, and vestment materials" | religious | Incense (`incense`): religious; Cloth (`cloth`): religious | finished_good; finished_good | agree | 103 | 103 |
| import | "Replacement arms and basic equipment" | military | Arms (`arms`): military | military | agree | 101 | 101 |
| export | "Quality tools and weapons" | military | Tools (`tools`): military; Arms (`arms`): military | finished_good; military | agree | 90 | 90 |
| export | "Weapons and armour" | military | Arms (`arms`): military | military | agree | 60 | 60 |
| import | "Advanced weapons and armour (bulk contract)" | military | Fine arms (`fine_arms`): military | military | agree | 52 | 52 |
| import | "Cordage, canvas, and vessel-maintenance supplies" | maritime | Rope (`rope`): maritime; Canvas (`canvas`): maritime | finished_good; finished_good | agree | 39 | 39 |
| import | "Quality weapons and armour" | military | Arms (`arms`): military | military | agree | 29 | 29 |
| export | "Alchemical reagents" | alchemical | Reagents (`reagents`): alchemical | arcane | agree | 23 | 23 |
| export | "Fine textiles" | luxury | Fine cloth (`fine_cloth`): luxury | luxury | agree | 20 | 20 |
| import | "Rope, oakum, and rigging supplies" | maritime | Rope (`rope`): maritime | finished_good | agree | 13 | 13 |
| export | "Advanced weapons and armor" | military | Fine arms (`fine_arms`): military | military | agree | 13 | 13 |
| export | "Sacred wood (taxed by occupation)" | religious | Sacred wood (`sacred_wood`): religious | raw_material | agree | 7 | 7 |
| export | "Ritual components (taxed by occupation)" | religious | Ritual components (`ritual_components`): religious | arcane | agree | 7 | 7 |
| export | "Fine wool cloth" | luxury | Fine cloth (`fine_cloth`): luxury | luxury | agree | 2 | 2 |

## (A) EVERY NAME OF THE GOODS' TABLE WHERE LABEL AND PRINTED NAME DIFFER

| Name | Label reads | Each good: printed name reads | Bucket(s) | |
|---|---|---|---|---|
| "Alchemical reagents and scribal supplies" | alchemical | Reagents (`reagents`): alchemical; Paper (`paper`): (none) | arcane; finished_good | DIFFER |
| "Alchemical reagents, rare minerals, and imported inks" | alchemical | Reagents (`reagents`): alchemical; Rare materials (`rare_materials`): (none) | arcane; luxury | DIFFER |
| "Alchemical reagents, rare minerals, inks, and binding materials (bulk)" | alchemical | Reagents (`reagents`): alchemical; Rare materials (`rare_materials`): (none) | arcane; luxury | DIFFER |
| "Arcane reagents" | (none) | Reagents (`reagents`): alchemical | arcane | DIFFER |
| "Arcane reagents and energy (local ley node exhausted)" | (none) | Reagents (`reagents`): alchemical; Arcane energy (`arcane_energy`): (none) | arcane; arcane | DIFFER |
| "Armour warding" | military | Magic (`magic`): (none) | arcane | DIFFER |
| "Candles and soap" | (none) | Candles (`candles`): religious; Soap (`soap`): (none) | finished_good; finished_good | DIFFER |
| "Candles and wax" | (none) | Candles (`candles`): religious; Beeswax (`beeswax`): (none) | finished_good; raw_material | DIFFER |
| "Cordage, tar, timber fittings, and bulk vessel supplies" | maritime | Rope (`rope`): maritime; Sawn timber (`sawn_timber`): (none) | finished_good; raw_material | DIFFER |
| "Fine glass sand" | luxury | Glass sand (`glass_sand`): (none) | raw_material | DIFFER |
| "Fine metalwork and jewelry" | luxury | Jewellery (`jewellery`): (none) | luxury | DIFFER |
| "Fishing + timber" | (none) | Fish (`fish`): (none); Timber (`timber`): maritime | food; raw_material | DIFFER |
| "Gem appraisal" | luxury | Finance (`finance`): (none) | service | DIFFER |
| "Gemstones (local gem deposits exhausted)" | luxury | Gemstones (`gems`): (none) | luxury | DIFFER |
| "Hewn timber" | (none) | Timber (`timber`): maritime | raw_material | DIFFER |
| "High-altitude wood" | (none) | Timber (`timber`): maritime | raw_material | DIFFER |
| "Incense, ritual oil, sacred texts, and vestment cloth (bulk)" | religious | Incense (`incense`): religious; Books (`books`): (none); Cloth (`cloth`): religious | finished_good; finished_good; finished_good | DIFFER |
| "Luxury textiles and exotic goods" | luxury | Fine cloth (`fine_cloth`): luxury; Luxury goods (`luxury_goods`): (none) | luxury; luxury | DIFFER |
| "Master-crafted weapons" | (none) | Fine arms (`fine_arms`): military | military | DIFFER |
| "Metal tools" | (none) | Tools (`tools`): military | finished_good | DIFFER |
| "Mountain timber" | (none) | Timber (`timber`): maritime | raw_material | DIFFER |
| "Potions and elixirs" | (none) | Potions (`potions`): alchemical | arcane | DIFFER |
| "Quality cloth" | (none) | Fine cloth (`fine_cloth`): luxury | luxury | DIFFER |
| "Quality cloth and clothing" | (none) | Fine cloth (`fine_cloth`): luxury; Clothing (`clothing`): (none) | luxury; finished_good | DIFFER |
| "Rare spices and dyes" | (none) | Spices (`spices`): (none); Dyes (`dyes`): luxury | luxury; luxury | DIFFER |
| "Rare spices and exotic dyes" | (none) | Spices (`spices`): (none); Dyes (`dyes`): luxury | luxury; luxury | DIFFER |
| "Raw cloth" | (none) | Cloth (`cloth`): religious | finished_good | DIFFER |
| "Ritual wood and herbs (ancient grove damaged)" | religious | Sacred wood (`sacred_wood`): religious; Herbs (`herbs`): (none) | raw_material; raw_material | DIFFER |
| "Silk, fine dyes, and imported cloth" | luxury | Fine cloth (`fine_cloth`): luxury; Dyes (`dyes`): luxury; Cloth (`cloth`): religious | luxury; luxury; finished_good | DIFFER |
| "Silk, fine dyes, exotic textiles, and finished luxury garments" | luxury | Fine cloth (`fine_cloth`): luxury; Dyes (`dyes`): luxury; Clothing (`clothing`): (none) | luxury; luxury; finished_good | DIFFER |
| "Specialized tools" | (none) | Tools (`tools`): military | finished_good | DIFFER |
| "Spices and exotic dyes" | (none) | Spices (`spices`): (none); Dyes (`dyes`): luxury | luxury; luxury | DIFFER |
| "Structural timber" | (none) | Timber (`timber`): maritime | raw_material | DIFFER |
| "Timber (local managed woodland cleared)" | (none) | Timber (`timber`): maritime | raw_material | DIFFER |
| "Timber (local mountain timber cleared)" | (none) | Timber (`timber`): maritime | raw_material | DIFFER |
| "Timber + iron" | (none) | Timber (`timber`): maritime; Iron (`bar_iron`): (none) | raw_material; raw_material | DIFFER |
| "Timber/rags (paper)" | (none) | Timber (`timber`): maritime; Rags (`rags`): (none) | raw_material; raw_material | DIFFER |
| "Weapon enchantment" | military | Magic (`magic`): (none) | arcane | DIFFER |
| "antidotes" | (none) | Potions (`potions`): alchemical | arcane | DIFFER |
| "building timber" | (none) | Timber (`timber`): maritime | raw_material | DIFFER |
| "candle wax" | religious | Beeswax (`beeswax`): (none) | raw_material | DIFFER |
| "healing potions" | (none) | Potions (`potions`): alchemical | arcane | DIFFER |
| "luxury" | luxury | Luxury goods (`luxury_goods`): (none) | luxury | DIFFER |
| "mountain_timber" | (none) | Timber (`timber`): maritime | raw_material | DIFFER |
| "rough timber" | (none) | Timber (`timber`): maritime | raw_material | DIFFER |
| "tinctures" | (none) | Potions (`potions`): alchemical | arcane | DIFFER |
| "woolen cloth" | (none) | Cloth (`cloth`): religious | finished_good | DIFFER |
