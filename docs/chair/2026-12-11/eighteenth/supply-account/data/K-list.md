# K: THE REST OF K5 AND THE ENGINE'S SUPPLIERS, FOR THE CHAIR'S RULING

Machine-made by `tools/k-list.mjs` from `src/data/finishedGoodsCategory.js :: INSTITUTION_FINISHED_GOODS_DEMAND`, the catalogue and the tables as committed; the proposals are the tool's marked data. Nothing of it is built.

## military: the category's goods arms, fine_arms (minTier hamlet)

### Consumers

| Keyword (demand) | By id | The engine also reaches | Recipe today (needs; uses; wants) | Proposed wants | Use changed | Mark | Why |
|---|---|---|---|---|---|---|---|
| citizen militia (1) | citizen_militia READ (the name) | - | [arms | bar_iron]; -; - | - |  | READ | (b) its need [arms | bar_iron] holds the category: the need stays whole |
| palisade or earthworks (1) | palisade_or_earthworks READ (the name) | - | [timber]; -; - | - |  | READ | CAT "Basic wooden palisade or earthwork berm": it takes no arms; its need of timber stands |
| veteran's lodge (1) | veteran_s_lodge READ (the name) | - | [ale | beer | wine]; -; - | - |  | JUDGED | CAT "A drinking hall where retired soldiers ... gather": a hall takes drink, not arms |
| town watch (2) | town_watch READ (the name) | - | [arms | bar_iron]; -; - | - |  | READ | (b) need [arms | bar_iron] |
| professional city watch (3) | professional_city_watch READ (the name) | - | [arms | bar_iron] [charcoal | coal | firewood]; -; - | - |  | READ | (b) need [arms | bar_iron] |
| barracks (3) | barracks READ (the name) | - | [grain | bread | meat] [arms | bar_iron] [charcoal | coal]; -; - | - |  | READ | (b) need [arms | bar_iron] |
| free company hall (3) | free_company_hall READ (the name) | - | [arms | bar_iron] [grain | bread | meat]; -; - | - |  | READ | (b) need [arms | bar_iron] |
| warden's lodge (2) | warden_s_lodge READ (the name) | - | -; -; - | [arms] |  | JUDGED | CAT "A ranger station ... emergency scouts and trackers": it makes defence and holds no need of arms |
| garrison (4) | garrison READ (the name) | multiple_garrisons | [grain | bread | meat] [arms | bar_iron] [charcoal | coal]; -; - | - |  | READ | (b) need [arms | bar_iron] |
| multiple garrisons (5) | multiple_garrisons READ (the name) | - | [grain | bread | meat] [arms | bar_iron] [charcoal | coal]; -; - | - |  | READ | (b) need [arms | bar_iron]; two rows of the engine reach it, counted once (8 (a)) |
| mercenary quarter (4) | mercenary_quarter READ (the name) | - | [arms | bar_iron] [grain | bread | meat]; -; - | - |  | READ | (b) need [arms | bar_iron] |
| citadel (3) | citadel READ (the name) | - | [cut_stone | stone] [arms | bar_iron] [grain | bread]; -; - | - |  | READ | (b) need [arms | bar_iron] |
| massive walls (2) | massive_walls_and_fortifications JUDGED (a fragment: the one name it begins) | - | [cut_stone | stone] [bar_iron]; -; - | - |  | READ | the engine's comment "iron fittings, maintenance": its need [bar_iron] already holds it |
| adventurers' charter hall (1) | adventurers_charter_hall READ (the name) | - | -; [arms | fine_arms] [potions | herbal_remedies]; - | [arms | fine_arms] | [potions | herbal_remedies] | READ | (c) its use [arms | fine_arms] becomes a want; the use of potions stays (no good of the category) |
| multiple adventurers' (2) | multiple_adventurers_guilds JUDGED (a fragment: the one name it begins) | - | -; [arms | fine_arms] [potions | herbal_remedies]; - | [arms | fine_arms] | [potions | herbal_remedies] | READ | (c) as the charter hall |

### Suppliers

| Keyword (supply) | By id, or the ground | The engine also reaches | Of the category (the goods of its import labels and of its export bonus) it makes or gives today | Proposal | Mark | Why |
|---|---|---|---|---|---|---|
| resident smith (1) | resident_smith_part_time JUDGED (a fragment: the one name it begins) | - | tools (all: tools, nails, metal_goods) | not carried (arms) | READ | CAT "Repairs tools, shoes horses. Farms also.": no arms |
| blacksmith (2) | blacksmith READ (the name) | blacksmiths_3_10 | tools (all: tools, nails, metal_goods) | it makes arms | JUDGED | the engine's supplier (supply 2) and its bonus "Quality tools and weapons"; CAT "Full-time metalworker"; the plain arms of the import label "Replacement arms and basic equipment" |
| blacksmiths (3-10) (3) | blacksmiths_3_10 READ (the name) | - | tools (all: tools, nails, metal_goods) | it makes arms | JUDGED | as the blacksmith (supply 3); CAT "Multiple smiths with specializations" |
| smelter (1) | smelter READ (the name) | - | none (all: bar_iron, pig_iron) | not carried (arms) | READ | the engine's comment "additive": it adds the iron (bar_iron, pig_iron) the smiths work |
| specialized metalworkers (5) | specialized_metalworkers READ (the name) | - | fine_arms, arms (all: fine_arms, arms, jewellery) | it makes arms, fine_arms | READ | made today |
| specialized metal (5) | specialized_metalworkers JUDGED (a fragment: the one name it begins) (counted once) | - | fine_arms, arms (all: fine_arms, arms, jewellery) | it makes arms, fine_arms | READ | made today |
| dungeon delving supply (1) | dungeon_delving_supply_district JUDGED (a fragment: the one name it begins) | - | fine_arms (all: fine_arms, hunting_equipment) | it makes fine_arms | READ | made today |

## religious: the category's goods incense, candles, cloth, books (minTier hamlet)

### Consumers

| Keyword (demand) | By id | The engine also reaches | Recipe today (needs; uses; wants) | Proposed wants | Use changed | Mark | Why |
|---|---|---|---|---|---|---|---|
| parish church (1) | parish_church READ (the name) | access_to_parish_church, parish_churches_10_30, parish_churches_2_5, parish_churches_50_100 | -; -; [candles] [incense] | [candles] [incense] |  | BUILT | K-tables 2 (E-101 point 8 (e)) |
| parish churches (2-5) (2) | parish_churches_2_5 READ (the name) | - | -; -; [candles] [incense] | [candles] [incense] |  | BUILT | K-tables 2 (E-101 point 8 (e)) |
| parish churches (10-30) (3) | parish_churches_10_30 READ (the name) | - | -; -; [candles] [incense] | [candles] [incense] |  | BUILT | K-tables 2 (E-101 point 8 (e)) |
| parish churches (50-100+) (4) | parish_churches_50_100 READ (the name) | - | -; -; [candles] [incense] | [candles] [incense] |  | BUILT | K-tables 2 (E-101 point 8 (e)) |
| monastery or friary (2) | monastery_or_friary READ (the name) | - | -; [paper]; [candles] [incense] | [candles] [incense] |  | BUILT | K-tables 2 (E-101 point 8 (e)) |
| major monasteries (3) | major_monasteries_5_10 JUDGED (a fragment: the one name it begins) | - | -; [paper]; [candles] [incense] | [candles] [incense] |  | BUILT | K-tables 2 (E-101 point 8 (e)) |
| great cathedral (4) | great_cathedral READ (the name) | - | [cut_stone | stone]; -; [candles] [incense] | [candles] [incense] |  | BUILT | K-tables 2 (E-101 point 8 (e)) |
| cathedral (10,000+ (3) | cathedral_10_000_only JUDGED (a fragment: the one name it begins) | - | [cut_stone | stone]; -; [candles] [incense] | [candles] [incense] |  | BUILT | K-tables 2 (E-101 point 8 (e)) |
| small hospital (1) | small_hospital READ (the name) | - | [herbs]; -; - | [candles] [incense] |  | READ | the engine's comment "linen, herbs already in dep table; add ritual": the ritual goods, as the houses of prayer |
| major hospital (2) | major_hospital READ (the name) | - | [herbs] [linen | cloth]; -; - | [candles] [incense] |  | READ | as the small hospital; its need [linen | cloth] holds cloth and stays (b) |
| hospital network (3) | hospital_network READ (the name) | - | [herbs] [linen | cloth]; -; - | [candles] [incense] |  | READ | as the major hospital |

### Suppliers

| Keyword (supply) | By id, or the ground | The engine also reaches | Of the category (the goods of its import labels and of its export bonus) it makes or gives today | Proposal | Mark | Why |
|---|---|---|---|---|---|---|
| beekeeper (1) | beekeeper READ (the name) | - | none (all: none) | not carried (candles) | READ | its ground gives beeswax, the chandler's need: a good from land is the land's (E-101 point 4 (d)) |
| chandler (2) | chandler READ (the name) | - | candles (all: candles, soap) | it makes candles | READ | made today |
| apothecary (1) | apothecary READ (the name) | apothecary_district, apothecary_established | none (all: herbal_remedies, medicines) | it makes incense | JUDGED | the engine names it a supplier of the religious goods and incense is the one it could make; CAT "Stocked with herbalism supplies"; no house makes incense today, so every town that wants it buys it |

## maritime: the category's goods rope, canvas, sawn_timber (minTier hamlet; route port or river)

### Consumers

| Keyword (demand) | By id | The engine also reaches | Recipe today (needs; uses; wants) | Proposed wants | Use changed | Mark | Why |
|---|---|---|---|---|---|---|---|
| docks/port facilities (2) | docks_port_facilities READ (the name) | - | [timber | sawn_timber | ship_timber]; -; - | [rope] |  | JUDGED | a dock moors and hoists by rope; its need of timber holds sawn_timber and stays (b) |
| harbour master's office (1) | harbour_master_s_office READ (the name) | - | [harbour | trade_access]; -; - | - |  | READ | CAT "Regulates harbour and river-port traffic, collects anchorage fees": an office takes no vessel supplies |
| barge and river transport (2) | barge_and_river_transport_company JUDGED (a fragment: the one name it begins) | - | -; [river_craft]; - | [rope] |  | JUDGED | CAT "Operates a fleet of river barges": tow and mooring lines; it uses its river craft |
| shipyard (3) | shipyard READ (the name) | - | [ship_timber | timber | sawn_timber] [bar_iron | nails]; -; - | [rope] [canvas] |  | READ | CAT (city) "Multiple dry docks, ropewalk, sail loft": it rigs and sails the ships it makes; its need of timber holds sawn_timber and stays (b) |
| river boatyard (2) | river_boatyard READ (the name) | - | [ship_timber | sawn_timber | timber] [rope]; -; - | - |  | READ | (b) its needs hold rope and sawn_timber |
| river ferry (1) | river_ferry READ (the name) | - | -; [river_craft]; - | [rope] |  | JUDGED | CAT "A flat-bottomed ferry crossing the river": a ferry warped across on its rope |

### Suppliers

| Keyword (supply) | By id, or the ground | The engine also reaches | Of the category (the goods of its import labels and of its export bonus) it makes or gives today | Proposal | Mark | Why |
|---|---|---|---|---|---|---|
| ropemaker (2) | ropemaker READ (the name) | - | rope (all: rope) | it makes rope | READ | made today |
| managed_forest (1) | managed_forest the ground | - | none (all: timber, firewood, yew_wood, ash_wood) | not carried (sawn_timber) | READ | a ground gives timber; sawn timber is the sawmill's (the grounds' table) |

## luxury: the category's goods fine_cloth, luxury_goods, dyes, cloth, clothing (minTier town)

### Consumers

| Keyword (demand) | By id | The engine also reaches | Recipe today (needs; uses; wants) | Proposed wants | Use changed | Mark | Why |
|---|---|---|---|---|---|---|---|
| luxury goods quarter (3) | luxury_goods_quarter READ (the name) | - | [precious_metals] [gems | cut_gems] [fine_cloth]; -; - | - |  | READ | (b) its need [fine_cloth] holds the category |
| slave market district (1) | slave_market_district READ (the name) | - | [enslaved_people]; -; - | - |  | JUDGED | named by its catalogue id only (start file): no want proposed |
| auction house (1) | auction_house READ (the name) | - | -; -; - | - |  | READ | a house of trade (`tradeHouse`): it takes no good of the trade itself (the chair's ruling on A0 (c)) |
| opera house (2) | opera_house READ (the name) | - | -; [candles] [cloth | fine_cloth]; - | [cloth | fine_cloth] | [candles] | READ | (c) its use [cloth | fine_cloth] becomes a want; candles stay a use (no good of the category); the recipe is shared with theaters and multiple_theaters |
| theaters (1) | theaters READ (the name) | multiple_theaters | -; [candles] [cloth | fine_cloth]; - | [cloth | fine_cloth] | [candles] | READ | (c) as the opera house, the same recipe |
| bardic college (1) | bardic_college READ (the name) | - | -; -; - | [clothing] |  | JUDGED | CAT "Formal musical education. Amphitheater": performers' dress, the one good of the category it takes |

### Suppliers

| Keyword (supply) | By id, or the ground | The engine also reaches | Of the category (the goods of its import labels and of its export bonus) it makes or gives today | Proposal | Mark | Why |
|---|---|---|---|---|---|---|
| weavers (1) | weavers_textile_workers JUDGED (a fragment: the one name it begins) | - | cloth (all: cloth) | it makes cloth | READ | made today |
| tailor (1) | tailor READ (the name) | tailor_s_guild | clothing (all: clothing, livery) | it makes clothing | READ | made today |
| dyer (2) | dyer READ (the name) | - | none (all: finished_cloth) | not carried (dyes) | READ | CAT "Applies colour to raw or woven cloth": it needs dyes and makes finished cloth, which the goods' table keeps apart from fine cloth |
| luxury goods (3) | luxury_goods_quarter JUDGED (a fragment: the one name it begins) | - | clothing (all: jewellery, clothing, decorative_items) | it makes clothing | READ | made today |

## alchemical: the category's goods reagents, paper, rare_materials (minTier hamlet)

### Consumers

| Keyword (demand) | By id | The engine also reaches | Recipe today (needs; uses; wants) | Proposed wants | Use changed | Mark | Why |
|---|---|---|---|---|---|---|---|
| alchemist shop (1) | alchemist_shop READ (the name) | - | [herbs]; -; - | [reagents] |  | JUDGED | CAT "Potions and alchemical wares": a potion takes reagents beside its herbs; it makes none |
| alchemist quarter (3) | alchemist_quarter READ (the name) | - | [herbs] [precious_metals | bar_iron]; -; - | [rare_materials] |  | JUDGED | it makes reagents (never wanted); CAT "Multiple alchemical workshops" take rare minerals |
| academy of magic (2) | academy_of_magic READ (the name) | - | [ley_line] [reagents]; [paper | books]; - | [paper] | [books] | JUDGED | (c) its use [paper | books] holds paper, a good of the category: paper becomes a want, books stay a use; its need [reagents] stays (b) |
| scroll scribe (1) | scroll_scribe READ (the name) | - | [paper] [reagents]; -; - | - |  | READ | (b) its needs hold paper and reagents |
| great library (2) | great_library READ (the name) | - | [paper | books] [rare_texts | recovered_artefacts]; -; - | - |  | READ | (b) its need [paper | books] holds paper |
| sage's quarter (1) | sage_s_quarter READ (the name) | - | [paper | paper_materials]; [rare_texts]; - | - |  | READ | (b) its need [paper | paper_materials] holds paper |
| printing house (2) | printing_house READ (the name) | - | [paper | rags]; -; - | - |  | READ | (b) its need [paper | rags] holds paper |
| enchanter's shop (1) | enchanter_s_shop READ (the name) | - | [reagents]; [gems | precious_metals]; - | - |  | JUDGED | (b) its need [reagents] holds the category; its use of gems and precious metals is the rest of its matter |

### Suppliers

| Keyword (supply) | By id, or the ground | The engine also reaches | Of the category (the goods of its import labels and of its export bonus) it makes or gives today | Proposal | Mark | Why |
|---|---|---|---|---|---|---|
| apothecary (1) | apothecary READ (the name) | apothecary_district, apothecary_established | none (all: herbal_remedies, medicines) | not carried (reagents) | READ | CAT "No magical compounds": remedies, not reagents |
| apothecary district (2) | apothecary_district READ (the name) | - | none (all: medicines, herbal_remedies, healing) | not carried (reagents) | READ | CAT (apothecary) "No magical compounds": remedies, not reagents |
| foraging_areas (1) | foraging_areas the ground | - | none (all: herbs, honey, beeswax) | not carried (reagents) | READ | the engine's comment "resource key (herbs)": it gives herbs, carried as herbs, the alchemists' need |
| magical_node (1) | magical_node the ground | - | reagents (all: ley_line, arcane_energy, reagents) | it makes reagents | READ | the ground gives reagents today |
