# UNIT 3A: DOES A READER READ BOTH FORMS? (`tools/u3a-forms.mjs`; nothing changed)

Labels today's goods' table resolves: 632; goods: 214.

## facts/warIronHook.js :: warHoldsIron (warReach :: warTakesOf, tradeAtWork, houseInputAtHand)

| Ask | LOST (a label yes, the printed name no) | GAINED (the printed name yes, no label) |
|---|---|---|
| iron or metal | jewellery ("Jewellery"; "Fine metalwork and jewelry"); tools ("Tools"; "Metal tools") | none |

## facts/supplyStory.js :: importsName

| Ask | LOST (a label yes, the printed name no) | GAINED (the printed name yes, no label) |
|---|---|---|
| clay ("clay") | pottery ("Pottery"; "clay pots") | none |
| grain ("grain") | flour ("Flour"; "Processed grain") | none |
| wool ("wool") | fine_cloth ("Fine cloth"; "Fine wool cloth") | none |

## facts/chainWorking.js :: houseWorksGood

| Ask | LOST (a label yes, the printed name no) | GAINED (the printed name yes, no label) |
|---|---|---|
| charcoal burner for timber /\b(?:timber|wood|lumber)\b/i | firewood ("Firewood"; "Fuel wood") | none |

## A GOOD'S PRINTED NAME, READ BY THE LAWS' `goodsOfListName`

| Kind | Verdict | Count | Names (where it does not resolve to itself) |
|---|---|---|---|
| carried | resolves to itself | 144 |  |
| carried | resolves to nothing | 34 | "Food", "Fruit", "Fuel", "Game", "Herbs", "Precious ore", "Farm produce", "Rags", "Reeds", "Sand", "Copper", "Linen", "Paper", "Reagents", "Rope", "Ale", "Arms", "Arrows", "Baskets", "Books", "Bows", "Candles", "Coin", "Contraband", `enslaved_people`, "Fine arms", "Fine cloth", "Healing waters", "Incense", "Livery", "Maps", "Religious supplies", "Soap", "Spices" |
| condition | resolves to itself | 9 |  |
| condition | resolves to nothing | 9 | "Divine favour", "Harbour", "Hot springs", "Ley line", "Mountain pass", "Pasture", "Planar access", "Sea access", "Strategic position" |
| service | resolves to nothing | 18 | "Adventuring", "Building", "Commerce", "Crime", "Defence", "Entertainment", "Finance", "Governance", "Healing", "Hospitality", "Information", "Justice", "Labour", "Magic", "Teaching", "Tolls", "Transport", "Worship" |

## display/tradeListDisplay.js :: LUXURY_BY_LABEL (the luxury band, `data/tradeListDeclarations.js :: LUXURY_CLASS`)

Rows: 36.

| Read | Rows |
|---|---|
| the label names goods, and a good's printed name is a key: the written form meets the row | 21: "Exotic imports" ("Luxury goods"); "Extreme luxury goods" ("Luxury goods"); "Fine textiles" ("Fine cloth"); "Fine wool cloth" ("Fine cloth"); "Gemstones" ("Gemstones"); "Highest luxury goods" ("Luxury goods"); "Luxury Goods" ("Luxury goods"); "Luxury goods" ("Luxury goods"); "Luxury imports" ("Luxury goods"); "Luxury manufactured goods" ("Luxury goods"); "Luxury materials" ("Luxury materials"); "Luxury textiles" ("Fine cloth"); "Luxury textiles and exotic goods" ("Fine cloth", "Luxury goods"); "Metal ore + gems" ("Iron ore", "Gemstones"); "Rare materials" ("Rare materials"); "Rare spices and dyes" ("Spices", "Dyes"); "Rare spices and exotic dyes" ("Spices", "Dyes"); "Raw gemstones" ("Gemstones"); "Silk, fine dyes, and imported cloth" ("Fine cloth", "Dyes", "Cloth"); "Silk, fine dyes, exotic textiles, and finished luxury garments" ("Fine cloth", "Dyes", "Clothing"); "Spices and exotic dyes" ("Spices", "Dyes") |
| LOST: the label names goods, and no printed name of them is a key: the written form never meets the row | 4: "Cut gemstones" ("Cut gems"); "Dyed cloth" ("Finished cloth"); "Gem appraisal" ("Finance"); "camel_herds" ("Camels") |
| the label names no good: the written form never carries it | 11: "Camel Herds"; "Gem Mining & Lapidary"; "Silk & Luxury Textiles"; "Spices & Dyes"; "Spices"; "Silk"; "Gems"; "Exotic goods"; "Fine cloth"; "Quality textiles"; "Quality textiles and cloth" |

## display/tradeListDisplay.js :: revenuesOffTheLists (`data/revenueHomes.js :: REVENUE_HOMES[].labels`)

Rows: 9.

| Read | Rows |
|---|---|
| the label names goods, and a good's printed name is a key: the written form meets the row | 0: none |
| LOST: the label names goods, and no printed name of them is a key: the written form never meets the row | 9: "Toll revenue" ("Tolls"); "Toll income" ("Tolls"); "Trade access fees" ("Tolls"); "Transit trade" ("Commerce"); "Pass transit trade" ("Commerce"); "Transit trade profit" ("Commerce"); "Overland freight revenue" ("Transport"); "Market taxes" ("Commerce"); "Advanced medical care" ("Healing") |
| the label names no good: the written form never carries it | 0: none |
