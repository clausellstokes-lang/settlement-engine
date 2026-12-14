# The reader's faces: counts (by rule)

Tree: b595eb48f196. Towns: 12. A face's OWN line: printed on that face and not on the owner's page of the same town.

| face | lines read | own lines (distinct per town) | the app's | the town's | tabs that failed |
|---|---|---|---|---|---|
| free | 27499 | 12 | 12 | 0 | 0 |
| visitor | 27211 | 12 | 12 | 0 | 0 |
| players | 20796 | 419 | 0 | 419 | 0 |
| shared | 18742 | 510 | 23 | 487 | 0 |
| owner | 27235 | (the baseline) |  |  | 0 |

## The app's own words that only a face shows (distinct; towns of twelve; census row)

### free

- "Save this settlement to unlock its exports" (12; opening; SELLING-HOME src/copy/en.js:1656)

### visitor

- "Save this settlement to unlock its exports" (12; opening; SELLING-HOME src/copy/en.js:1656)

### players


### shared

- "Forge your own" (12; opening; ACTION src/copy/en.js:1053)
- "Merchant" (4; tab:World/NPCs; LABEL src/components/new/tabs/power/PowerStrata.jsx:72)
- "This place leans on its spellcasters: some of what it eats or makes, or some of the trouble it keeps at bay, depends on their work. Lose them to war, plague or politics and the gap would show at once." (3; tab:Systems/Magic; UNSURE src/components/new/tabs/MagicTab.jsx:197)
- "NPC Relationships (54)" (1; tab:World/Relationships; LABEL src/components/new/tabs/RelationshipsTab.jsx:216)
- "NPC Relationships (57)" (1; tab:World/Relationships; LABEL src/components/new/tabs/RelationshipsTab.jsx:216)
- "NPC Relationships (72)" (1; tab:World/Relationships; LABEL src/components/new/tabs/RelationshipsTab.jsx:216)
- "NPC Relationships (75)" (1; tab:World/Relationships; LABEL src/components/new/tabs/RelationshipsTab.jsx:216)

## Lines the census may not hold: a face's own line of the town's content, the same in ten or more towns

### players

- "Hook: Something is slightly wrong: a decision that doesn't make sense, a face seen in too many places, a piece of information that reached the wrong hands." (12; opening; src/data/stressTypes.js:98)
- "Income Sources: shares of the income listed" (12; tab:Systems/Economics; src/data/printedFigureWords.js:9)

### shared

- "Income Sources: shares of the income listed" (12; tab:Systems/Economics; src/data/printedFigureWords.js:9)

## The twenty sorts in a face's own lines of the town's content (lines; towns)

| # | sort | free | visitor | players | shared |
|---|---|---|---|---|---|
| 1 | C1 | 0 | 0 | 36 (12) | 24 (12) |
| 2 | F1 | 0 | 0 | 26 (12) | 47 (12) |
| 3 | L1 | 0 | 0 | 0 | 28 (6) |
| 4 | D1 | 0 | 0 | 292 (12) | 329 (12) |
| 5 | B2 | 0 | 0 | 13 (12) | 29 (12) |
| 6 | N6 | 0 | 0 | 0 | 22 (12) |
| 7 | B1 | 0 | 0 | 15 (5) | 15 (5) |
| 8 | V1 | 0 | 0 | 0 | 0 |
| 9 | S1 | 0 | 0 | 41 (5) | 41 (5) |
| 10 | C2 | 0 | 0 | 0 | 0 |
| 11 | N5 | 0 | 0 | 0 | 0 |
| 12 | A1 | 0 | 0 | 0 | 0 |
| 13 | V2 | 0 | 0 | 0 | 0 |
| 14 | G2 | 0 | 0 | 0 | 0 |
| 15 | A2 | 0 | 0 | 0 | 4 (4) |
| 16 | T1 | 0 | 0 | 0 | 0 |
| 17 | V3 | 0 | 0 | 0 | 0 |
| 18 | P1 | 0 | 0 | 0 | 0 |
| 19 | O1 | 0 | 0 | 218 (6) | 212 (6) |
| 20 | N2 | 0 | 0 | 0 | 0 |

### Three examples each, as printed (met in most towns)

- players, sort 1 (C1): "Hook: Something is slightly wrong: a decision that doesn't make sense, a face seen in too many places, a piece of information that reached the wrong hands." (12); "Income Sources: shares of the income listed" (12); "Food endurance: Under siege the outlying fields would be lost; the granary would carry the city for about nine months at full rations, more than a year on half,…" (2)
- players, sort 2 (F1): "What Khanqala has heard from the rest of the realm, true or not, as the news reaches it.Under development" (6); "What Schwarzwalde has heard from the rest of the realm, true or not, as the news reaches it.Under development" (6); "Contributes to Spellcasting Services - 4% of the income listed" (3)
- players, sort 4 (D1): "Houses of worship · first of Religious Authorities" (6); "Beast trainers · member of Merchant Guilds" (4); "Brewery · member of Merchant Guilds" (4)
- players, sort 5 (B2): "The Powers (1): shares among the powers listed" (4); "The Powers (2): shares among the powers listed" (2); "The Powers (4): shares among the powers listed" (2)
- players, sort 7 (B1): "Inns and taverns (district) · member of Merchant Guilds" (3); "Bowyers & fletchers (guild) · member of Merchant oligarchy · member of Military/Guard" (2); "Tanner (established) · member of Merchant oligarchy" (2)
- players, sort 9 (S1): "Hired blades · member of Military/Guard · member of Merchant Guilds" (4); "Veteran's lodge · member of Military/Guard" (4); "Bowyers & fletchers (guild) · member of Merchant oligarchy · member of Military/Guard" (2)
- players, sort 19 (O1): "Beast trainers · member of Merchant Guilds" (4); "Brewery · member of Merchant Guilds" (4); "Cartographer's guild · member of Merchant Guilds" (4)
- shared, sort 1 (C1): "Income Sources: shares of the income listed" (12); "Food endurance: Under siege the outlying fields would be lost; the granary would carry the city for about nine months at full rations, more than a year on half,…" (2); "Food endurance: Under siege the outlying fields would be lost; the granary would carry the metropolis for more than a year at full rations, more than two years …" (2)
- shared, sort 2 (F1): "What Khanqala has heard from the rest of the realm, true or not, as the news reaches it.Under development" (6); "What Schwarzwalde has heard from the rest of the realm, true or not, as the news reaches it.Under development" (6); "Government Dominant Uncontested" (4)
- shared, sort 3 (L1): "mild · the garrison commander" (2); "mortal · the watch commander" (2); "the sage · unbreakable" (2)
- shared, sort 4 (D1): "Houses of worship · first of Religious Authorities" (6); "Beast trainers · member of Merchant Guilds" (4); "Brewery · member of Merchant Guilds" (4)
- shared, sort 5 (B2): "The Powers (1): shares among the powers listed" (4); "In no power (6)" (2); "Leverage (12)" (2)
- shared, sort 6 (N6): "Disaster - 13y ago" (4); "Infiltration Fear - 31y ago" (2); "Infiltration Fear - 33y ago" (2)
- shared, sort 7 (B1): "Inns and taverns (district) · member of Merchant Guilds" (3); "Bowyers & fletchers (guild) · member of Merchant oligarchy · member of Military/Guard" (2); "Tanner (established) · member of Merchant oligarchy" (2)
- shared, sort 9 (S1): "Hired blades · member of Military/Guard · member of Merchant Guilds" (4); "Veteran's lodge · member of Military/Guard" (4); "Bowyers & fletchers (guild) · member of Merchant oligarchy · member of Military/Guard" (2)
- shared, sort 15 (A2): "↳19 members · first" (1); "↳20 members · first" (1); "↳25 members · first" (1)
- shared, sort 19 (O1): "Beast trainers · member of Merchant Guilds" (4); "Brewery · member of Merchant Guilds" (4); "Cartographer's guild · member of Merchant Guilds" (4)
