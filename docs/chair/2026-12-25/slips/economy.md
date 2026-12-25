# Lines that do not fit together: trade, food, goods and prices

Found on 2026-12-25 by reading every page of fourteen settlements against every other page and against the record. Names are written without their marks. The numbers run over five lists (power, defence, economy, people, place); this list holds its own part of them.

The settlements, with size and seed to forge them again: Kholbookhongor = city:sl-city-1; May Golgol = city:sl-city-2; Sonneholt = hamlet:sl-hamlet-1; Altaorium = hamlet:sl-hamlet-2; Batn al-Qasab = metropolis:sl-metropolis-1; Barr Geal = thorp:sl-thorp-1; Ksad Beles = town:sl-town-1; Cellaepirum = town:sl-town-2; Tudun Tsamiya = town:sl-town-3; Lacusfanum = village:sl-village-1; Kholbookul = village:sl-village-2; Dolnapolyana = village:sl-village-3. Mossgate and Black Crag are the site's own examples (scripts/sample-words.mjs, forgeSample).

How to forge one and to print its pages stands in FORGE-AND-PRINT.md beside this file.

## 4. just enough land, yet far more food
Barr Geal; plain contradiction.
- A, 05 institutions (Subsistence farming): Every household works just enough land to stay alive.
- B, 07 economics: Barr Geal grows far more than it eats, though little of it is kept for a bad year.
- One page has bare survival, the other a large surplus and a Comfortable thorpe. The record bears out the surplus (27 lbs grown against 20 needed, prosperity Comfortable).

## 5. far more than it eats, or near enough
Barr Geal; does not fit together.
- A, 07 economics: Barr Geal grows far more than it eats, though little of it is kept for a bad year.
- B, 07 economics: In an ordinary season Barr Geal has enough to eat, or near enough.
- The two lines are almost side by side. One gives a third more than is needed, the other hints at falling just short. The record bears out the surplus (foodRatio [value], Secure).

## 6. lives on trade, yet all income is harvest
Barr Geal; plain contradiction.
- A, 01 overview, 17 history: Some here say that the trade the settlement lives on is about to fail and that buyers are going elsewhere, and others say it is only rumour.
- B, 07 economics (Harvest, 100): What the households grow and raise on their holdings. Most people here live by it.
- The major tension rests on a trade the thorpe lives on, but the income table gives harvest [share] and trade nothing. The record bears out the harvest (incomeSources has one entry, 100), so nobody could say which trade is failing.

## 8. wages where nobody is paid any
Barr Geal; does not fit together.
- A, 01 overview (17 history adds "Wages late again."): SIDES: Traders who fear the buyers are going elsewhere | Workers afraid for their wages | Rivals who would gain if the trade moved
- B, 07 economics (Harvest, 100): What the households grow and raise on their holdings. Most people here live by it.
- Ten people live off their own holdings and a flock held in common. No house here hires, so there are no workers with wages to be late.

## 13. a flock that yields nothing
Barr Geal; does not fit together.
- A, 05 institutions (Summer pasture): The flock is held and worked in common, and the thorpe keeps time by the grazing calendar.
- B, record (07 economics lists only foraged goods, honey and beeswax, medicinal herbs as produced): economicState.foodSecurity.foodRecord.staple.kinds.bought[0] = animal
- The thorpe's one workplace and its ruler's trade is sheep, but the economics page shows no wool, meat, milk or beasts made or sold. The record counts animal food as bought in, and the thorpe imports cloth. The institution is in the record, so the food and goods side has missed it.

## 26. grows for own table, sells grain
Sonneholt; does not fit together.
- A, 07 economics (Food security): Each holding grows for its own table, and beyond that its food is game from the woods.
- B, 07 economics (Exports): Grain surplus
- If each holding grows only for its own table, there is no grain to sell and little to pay the rents with. The record bears out the surplus (151 against 130, and grain among the exports).

## 27. more than it eats, or near enough
Sonneholt; does not fit together.
- A, 07 economics: Sonneholt grows more than it eats, though little of it is kept for a bad year.
- B, 07 economics: In an ordinary season Sonneholt has enough to eat, or near enough.
- A surplus and a possible shortfall for the same ordinary season, almost side by side. The record bears out the surplus (foodRatio [value], Secure).

## 39. plentiful food, or near enough
Altaorium; does not fit together.
- A, 15 daily_life: Food is plentiful, and a guest is fed without anyone counting the cost.
- B, 07 economics: In an ordinary season Altaorium has enough to eat, or near enough.
- Plenty without counting on one page, just about enough on the other. The record bears out plenty (137 against 108, foodRatio [value]).

## 46. drink called cheap at a raised price
Lacusfanum; plain contradiction.
- A, 06 services: Wine and common spirits. Often the house's own. Cheap.
- B, 06 services, two lines below: Price: one and a half times the usual. Short of places to eat and drink.
- The game master cannot tell the players whether a cup is cheap or dear. The same fixed word "Cheap." stands in all three villages above a raised price.

## 48. workshops fed by cart, yet by own ground
Lacusfanum; does not fit together.
- A, 07 economics: Much of the work in Lacusfanum's workshops begins with unloading a cart.
- B, 07 economics: Local ore feeds the smithy, so metalwork here does not depend on the trade route.
- Smith and carpenter both work what the village's own ground gives (iron ore, managed woodland). The record marks only the cobbler as buying in, and Viability says the place "feeds itself and pays its own way".

## 49. trade-dependent cobbler, leather in no list
Lacusfanum; does not fit together.
- A, 05 institutions: Cobbler Trade dependent
- B, 07 economics (Trade profile): Imports: Ale / Incense and ritual oil / Incense and votive candles / Meat / Salt
- The record says the cobbler's leather is bought in. The page shows leather neither made here, nor imported, nor missing, so nobody can say what trade he depends on.

## 50. small trade called a good part
Lacusfanum; does not fit together.
- A, 16 traditions (The Great Forge Vigil): Lacusfanum takes in a good part of its living from iron and metalwork.
- B, 07 economics (Iron & metalwork): Contributes [share] of income.
- Harvest is 89 of 100. The tradition gives the forge a weight the income table denies.

## 51. plenty, and barely enough
Lacusfanum; does not fit together.
- A, 07 economics: In an ordinary season Lacusfanum has enough to eat, or near enough.
- B, 15 daily_life: Food is plentiful, and a guest is fed without anyone counting the cost.
- "Near enough" allows a shortfall in an ordinary year. The table shows 215 grown against 180 needed, and the line above says the village grows more than it eats. The same first line stands in the other two villages.

## 60. rents are all the income
Kholbookul; does not fit together.
- A, 07 economics (Income sources): Agricultural rents / Payments in kind or coin from tenant farmers, the main income of a place this small. / 100
- B, 12 viability: Kholbookul can stand, but only while timber keeps arriving and the routes that bring it stay open.
- If rents are 100 of 100, tannery, sawmill, brewer, map maker and pack animal trader earn nothing, and timber could stop without harm. Yet the village exports sawn timber and is said to fall without it. "Main" also clashes with 100.

## 61. leather finished, and only half finished
Kholbookul; plain contradiction.
- A, 07 economics (Leatherworking & cordwaining, via Tannery): Outputs: Boots and shoesLeather armourSaddles and harness
- B, 08 resources (Export potential: Leather): Worked here only as far as half-finished goods.
- One page has the tannery turning out armour and saddles; the next says leather leaves half worked. The village has a tannery and a cobbler, but no saddler or armourer, which bears out the second.

## 62. broadsheets from a map workshop
Kholbookul; does not fit together.
- A, 07 economics (Supply chains): News & public information Running / Via: Cartographer's workshop / Outputs: Broadsheets
- B, 05 institutions (Cartographer's workshop): Here a craftsman draws and sells maps: regional roads, land surveys, and crude wilderness charts made from what travellers report.
- A village of 166 has no printer and no news house. The workshop's own entry and its two services (Copying and reproduction, Map making) know only maps.

## 63. closed trade route that is running
Kholbookul; plain contradiction.
- A, 04 plot_hooks (The Trade Collapse): The route could be reopened, but someone with power prefers it stay closed.
- B, 07 economics (Supply chains); Trade route: Road: Caravan & overland trade Running
- The hook needs a dead road. Every other page has a working one, with timber, salt and felt arriving on it. The collapse was 57 years ago.

## 71. drink called cheap at a raised price
Kholbookul; plain contradiction.
- A, 06 services: Ale, cider, and common spirits. Often home-brewed. Cheap.
- B, 06 services, two lines below: Price: a quarter more. Short of places to eat and drink.
- The same line calls the drink cheap and then raises its price.

## 77. fish not brought in, yet it must be
Dolnapolyana; plain contradiction.
- A, 07 economics (Trade profile): Needed, and not brought in: fish, stone.
- B, 07 economics: Everyone at Dolnapolyana who works with fish knows the country here does not give enough of it, and that the rest must come from outside.
- The ruler himself is the fishmonger and sells salted fish at the usual price. If none is caught here and none is brought in, he has nothing to sell. The record says the house "runs on imported fish".

## 85. coin to spare, nothing set aside
Dolnapolyana; does not fit together.
- A, 13 npcs (Miroshka): CONSTRAINT: There is coin to spare, but every new cost has to be argued for before those who pay it.
- B, 15 daily_life: The village lives comfortably from year to year, with no money set aside for a bad one.
- The ruler has spare coin on his card and none in daily life. Defence adds that money has been "short ... for years". The record's Weak economic resilience bears out the empty purse.

## 86. small trade called a good part
Dolnapolyana; plain contradiction.
- A, 16 traditions (The Great Forge Vigil): Dolnapolyana takes in a good part of its living from iron and metalwork.
- B, 07 economics (Income sources): Iron & metalwork / Metal is smelted or worked here. / 8
- It is the smallest of three incomes: harvest 66, market taxes 26, metal 8.

## 90. all its yield, yet half the trade
Dolnapolyana; does not fit together.
- A, 07 economics: It gets all that its work could yield.
- B, 08 resources (Animal hides Partially exploited): The village takes the easy half of this trade and sells the rest of it to whoever will do the hard half.
- Raw hides leave unworked for want of a tannery, so the work here could yield more. The record goes further and lists the hides as unexploited.

## 91. trade-dependent cobbler, leather in no list
Dolnapolyana; does not fit together.
- A, 05 institutions: Cobbler Trade dependent
- B, 07 economics (Trade profile): Imports: Ale / Amber and beeswax / Incense and votive candles / Iron ore / Timber*
- The record says his leather is bought in. The page shows raw hides going out, no tannery and no leather coming in, made or missing.

## 92. sells honey, buys beeswax
Dolnapolyana; does not fit together.
- A, 07 economics (Trade profile): Exports: Furs / Grain surplus / Honey / Raw hides / Ritual components / Sacred wood
- B, 18 rumors (marked True); Imports: Amber and beeswax: The big folk here cannot get enough amber and beeswax.
- A village with honey enough to export has the wax from the same combs, so a true shortage of beeswax makes no sense here.

## 94. drink called cheap at a raised price
Dolnapolyana; plain contradiction.
- A, 06 services: Ale, cider, and common spirits. Often home-brewed. Cheap.
- B, 06 services, two lines below: Price: one and a half times the usual. Short of places to eat and drink.
- The same line calls the drink cheap and then raises its price by half.

## 98. wool carted out that is only bought in
Ksad Beles (sl-town-1); does not fit together.
- A, 01 overview: Bolts of cloth and bales of wool fill the carts waiting on the road out.
- B, 07 economics: Cloth made here from wool that is bought in sheep country. The work stops when the wool does not come.
- The arrival scene has wool leaving a town that must buy all its wool. The record bears out page 07: Wool is first in primaryImports, it is not among the exports, and the grazing land is depleted.

## 99. good times at taverns that stand empty
Ksad Beles (sl-town-1); does not fit together.
- A, 13 npcs (Gabra Heywat son of Tsaga Zaab): WANTS: Make the most of the good times at the taverns, and put something by.
- B, 06 services (Drink service, Taverns; Meals, Taverns): Price: a quarter less. The debt crisis lowers demand.
- The tavern keeper wants to profit from a boom while both things his house sells are marked down for want of customers. The record bears out the slump: the town is under the 'indebted' stress.

## 102. harvest running from exhausted ground
Ksad Beles (sl-town-1); does not fit together.
- A, 07 economics: Reed & marsh harvest Running
- B, 08 resources: Little is left worth taking from the marshlands at Ksad Beles this year, and it will be some seasons before there is more.
- The town also imports 'Reeds, peat, and marsh herbs (local wetlands exhausted)', so there is no harvest to run. The record marks marshlands depleted and resourceInputAvailable false, yet status 'running'. The livestock and horse chains, 'From: Grazing land (depleted)', have the same fault.

## 103. chain credits a house with other work
Ksad Beles (sl-town-1); does not fit together.
- A, 07 economics (Livestock & dairy; Outputs: Leather goodsPreserved foods): Via: Stable district
- B, 05 institutions (Stable district): Stabling, horse-dealing, and farriery, all in one quarter. Merchants, soldiers, and travellers look here for a fresh mount.
- The stables are said to turn out leather goods and preserved foods, while the horse trade is run 'Via: Merchant guilds'. In the same way the Taverns chain gives out 'Lodging' and 'Stabling', but on page 05 the Taverns offer only drink and meals and the Inns do the rest.

## 132. leather only half-finished, yet boots sold
sl-town-2; plain contradiction.
- A, 08 resources, Export potential: Leather / Worked here only as far as half-finished goods.
- B, 07 economics, Produced locally (also "Boots" under Exports; the leatherworking chain also gives armour, saddles and harness): Boots and shoes
- A cobbler's guild turns the town's leather into finished boots that it exports, so the leather is not left half-finished. The record holds both: resourceAnalysis.exports says semi-finished, while primaryExports has Boots and the leather_goods chain runs.

## 133. yields all it could, yet work idle
sl-town-2; plain contradiction.
- A, 07 economics, under the prosperity: It gets all that its work could yield.
- B, 07 economics, last line: There is work held up in Cellaepirum until somebody finds a supply that nothing here provides.
- A place with work standing idle, stone lacking, wool sold raw ("The town does part of the work its wool could support") and its wealth down since the betrayal does not get all it could. The record bears out the second: prosperityStanding Comfortable, prosperity Moderate, wool unexploited.

## 134. wool worked, though no house works it
sl-town-2; plain contradiction.
- A, 08 resources (also "The town does part of the work its wool could support, then sells the raw material on."): Wool Partially exploited
- B, record: resourceAnalysis.gaps: chain wool, missing Weavers' guild, Dyers' guild, Fulling mill, "Raw resource available but not being processed"; wool is listed under resourceAnalysis.exploitation.unexploited
- Players who look for the spinners or weavers will find none on any page, and the town imports its clothing. The record says wool is not processed at all.

## 135. lives on bread, or on livestock
sl-town-2; does not fit together.
- A, 06 services, Fresh bread: Daily bread, which most people live on. Some of it is better than the rest.
- B, 07 economics, Food security: A bad season for the livestock is felt at every table in Cellaepirum, which leans first on its livestock for food.
- If a blight or a murrain strikes, the game master must know which one starves the town. The record is split: foodSources is livestock alone and the grain chain is false, yet the staple is all bread grain, grain is exported and the granary holds six months of it.

## 136. all trades would stop, one depends
sl-town-2; does not fit together.
- A, 12 viability: Cellaepirum's trades run on goods brought in from elsewhere; if that supply stopped, they would stop with it.
- B, 07 economics: Supply chains (10 active, 1 trade dependent)
- Viability has every trade die with the road, while Economics counts one chain in eleven as dependent. Mills, bakers, tanners, cobblers and the apothecary work local goods. The record's viability note rests on one import, metals (dependencyCount 1).

## 137. timber brought in, yet from local wood
sl-town-2; does not fit together.
- A, 07 economics, Timber chain: Construction, furniture and barrel making here depend on timber brought in.
- B, 07 economics, the next line of the same chain (the Bowyer & fletcher chain also runs from it): From: Managed woodland (depleted)
- The chain names as its source the cleared woodland that makes the imports needed. The record says the woodland input is not available (resourceInputAvailable false) and timber is a primary import, so the source line is wrong.

## 138. hides bought in, own hides unused
sl-town-2; does not fit together.
- A, 07 economics, Imports: Raw hides and animal products
- B, 08 resources (also "Animal hides" under 07 Produced locally): Animal hides Partially exploited
- A herding town that sells livestock and does not use all its own hides pays to bring raw hides in. A caravan carrying hides here makes no sense. The record holds both (primaryImports, and localProduction with animal hides).

## 139. the same incense imported twice
sl-town-2; reads wrongly by itself.
- A, 07 economics, Imports: Incense and ritual oil
- B, 07 economics, Imports (the next line): Incense, ritual oil, sacred texts, and vestment cloth (bulk)
- The list names the same goods twice in a row, once inside a longer entry. In the record both stand in primaryImports, the shorter also in factionWants.

## 140. gems and precious veins nobody works
sl-town-2; does not fit together.
- A, 08 resources, Nearby resources, Available (with "Precious metal veins"; both also under Raw commodities): Gemstone deposits
- B, 08 resources: What the land offers: / Livestock / Wool and textiles
- Gems and precious metal lie at hand, yet they are missing from what the land offers, from produced goods, exports and income, and no line says they are unworked. Every table will ask who mines them. The record has them available and only suggests adding a Jeweller.

## 158. herders' diet in a bread and grain town
Tudun Tsamiya; plain contradiction.
- A, 07 economics: Its own food is meat and milk from the herds.
- B, 06 services: Daily bread, which most people live on. Some of it is better than the rest.
- Page 07 also lists 'Grain surplus' as an export, [share] of income from grain sales and a granary with seven months of grain, and the town has several mills and bakers. The record bears out the bread. The herd line comes from culturalIdentity.foodways, and 'leans first on its livestock for food' (07) repeats it.

## 160. no timber comes in, she buys it at market
Tudun Tsamiya; plain contradiction.
- A, 08 resources: The carpenters stand abandoned, a venture of an earlier time: no timber lies near and none is brought in.
- B, 13 npcs (Mariamma daughter of Umaru, Master Wright): WANTS: Buy timber at the market in bulk this season, while the price is still fair.
- The market cannot sell her timber if none is brought in, and her workshop is a failed venture. The record bears out the first (resourceAnalysis.gaps: timber, missing). The abandoned carpenters are also still listed among the Officials' institutions on page 09, and the town exports 'Sacred wood'.

## 161. leather only half finished, yet boots and saddles
Tudun Tsamiya; plain contradiction.
- A, 08 resources (Export potential, Leather): Worked here only as far as half-finished goods.
- B, 07 economics (Leatherworking & cordwaining, Running): Outputs: Boots and shoesLeather armourSaddles and harness
- The town has tanners and a cobbler's guild that sells marked boots, and 'Leather goods' stands under Produced locally. The institutions and the running chain bear out the finished goods.

## 162. works its wool, with no one to work it
Tudun Tsamiya; plain contradiction.
- A, 08 resources (also 'Wool Partially exploited'): The town does part of the work its wool could support, then sells the raw material on.
- B, record, against the roster on 05 institutions: resourceAnalysis.exploitation.unexploited lists wool; resourceAnalysis.gaps: wool, missing "Weavers' guild", "Dyers' guild", "Fulling mill"
- The page has the wool part worked, but no weaver, dyer or fuller stands on the roster and no chain on page 07 uses wool. The record says it is not worked at all.

## 163. nearly all the yield, little of it stays
Tudun Tsamiya; does not fit together.
- A, 07 economics: It gets nearly all of what its work could yield.
- B, 08 resources: The powers around Tudun Tsamiya know what its ground is worth. Little of that worth stays in the town.
- One page has the town reaping nearly everything it could, and the next has the worth of its ground going elsewhere. The record bears out the first more nearly: Prosperous, with strong economic scores.

## 173. copper must come from outside, yet does not
Tudun Tsamiya; does not fit together.
- A, 07 economics: Everyone at Tudun Tsamiya who works with copper ore knows the country here does not give enough of it, and that the rest must come from outside.
- B, 07 economics: Needed, and not brought in: copper ore, stone.
- The first line supposes some local copper, people who work it and a supply for the rest. The record has no copper among resourceAnalysis.availableResources, the pages name no copper worker, and the smelter works the town's iron.

## 174. mine nearly spent, yet more ore than needed
Tudun Tsamiya; does not fit together.
- A, 13 npcs (Abdulahi son of Dauda, Mine-Master; his secret repeats 'what ore the workings still give'): HOW THEY DEAL: Sells ore by the cart, from what the workings still give, and hires by the week.
- B, 06 services (Raw extraction, Mine): Price: a quarter less. More of it than needed.
- The mine-master speaks as if the workings were failing, while ore is in glut, iron ore is exported and the smelter runs. The record bears out the plenty: iron_deposits condition is 'available' and nothing is depleted.

## 190. marsh harvest running from an exhausted marsh
sl-city-1 Kholbookhongor; plain contradiction.
- A, Economics, Supply chains: Reed & marsh harvest Running / From: Marshlands (depleted)
- B, Economics, Imports: Reeds, peat, and marsh herbs (local wetlands exhausted)
- The harvest is said to be running from a marsh that no longer yields, while the same goods are bought in for that very reason. The record bears out the import (marshlands depleted, the chain's resourceActive false). Livestock, horse, cloth and leather chains also read 'Running / From: Grazing land (depleted)'.

## 191. iron lacking for tools, yet in glut
sl-city-1 Kholbookhongor; does not fit together.
- A, Plot hooks, Outlook: The iron carts are three weeks late and the carters will not say why. Broken tools stay broken, and work waits.
- B, Services, Iron refining: Smelt raw ore into pig iron and refined ingots ready for smithing. / Smelter / Price: a quarter less. More of it than needed.
- The hook stands on a shortage, while the price list says there is more iron than the city needs and Exports lists Iron. The record bears out the glut (bar_iron: quarter_less, much).

## 193. yields nearly all, yet little worth stays
sl-city-1 Kholbookhongor; does not fit together.
- A, Economics, headline: It gets nearly all of what its work could yield.
- B, Resources: The powers around Kholbookhongor know what its ground is worth. Little of that worth stays in the city.
- One page says the city makes almost everything it could of its work, the other that the worth leaks away. Resources itself says 'Grain Fully exploited' and 'Every step of the work is done here', and the record bears out the full use.

## 194. news and proclamations made by the mapmakers
sl-city-1 Kholbookhongor; does not fit together.
- A, Economics, Supply chains: News & public information Trade dependent / Via: Cartographer's guild / Outputs: BroadsheetsPublic proclamations
- B, Institutions, Town crier: Employed by the city or a guild to call proclamations, prices, and news in the market squares at fixed times.
- The city has a crier for exactly this, but the chain runs only through a guild that makes maps and surveys. The record holds both houses and links the chain to cartography. The dairy chain has the same fault, running through the Cooper and the Stable district and yielding leather goods.

## 213. little care for the sick, healing adequate
May Golgol (sl-city-2); does not fit together.
- A, 15 daily_life: Those who fall ill here cannot count on much care.
- B, 07 economics (Apothecary & alchemy): Reagents, remedies, and healing potions. People come from nearby settlements to buy them.
- Page 03 gives 'HEALING CAPACITY: Adequate', page 05 a whole apothecary district with chirurgery and surgical supplies, and page 11 'HEALING: Common' magic, yet the sick get little care. Page 10 also counts only clergy as medical readiness. The record has no hospital, but the apothecaries and alchemists are real.

## 219. mint lives on trade beside local precious metals
May Golgol (sl-city-2); does not fit together.
- A, 05 institutions: Mint (official) Trade dependent
- B, 07 economics (Supply chains): Mining & coinage Running / From: Precious metal veins / Via: Specialized metalworkers / Outputs: Coin mintingPrecious metalsRefined ingots
- Precious metals are 'Produced locally' and the veins 'Available', and no import of them is listed, yet the mint is marked as hanging on trade. Coin is also struck 'Via: Specialized metalworkers' and not by the mint. The record contradicts itself: supplyMarks has the mint and the banks buying precious_metals, localProduction has 'Precious metals'.

## 220. the city watch sold abroad as mercenaries
May Golgol (sl-city-2); does not fit together.
- A, 07 economics (Supply chains): Military contracts RunningExport / Via: Mercenary quarter, Professional city watch / Outputs: Armed escort & mercenary hire
- B, 05 institutions: Professional city watch / Keeps the law full-time. About one officer for every hundred people.
- About sixty-five officers who keep the law full-time, in a city where crime outruns them, are also hired out as an export. The watch offers only 'Law enforcement' among its services; hire belongs to the garrison and the mercenary quarter.

## 221. mapmakers put out broadsheets and carry messages
May Golgol (sl-city-2); does not fit together.
- A, 07 economics (Supply chains): News & public information Trade dependent / Via: Cartographer's guild / Outputs: BroadsheetsMessage relay
- B, 05 institutions: Printing house Trade dependent / Books and broadsheets, printed on a press.
- The city has a printing house for broadsheets and a post relay for messages, and the cartographers' services are only maps and surveys. Players looking for the news would be sent to the wrong door.

## 224. herbs gone from the land, yet grown here
May Golgol (sl-city-2); does not fit together.
- A, 07 economics (Imports): Herbs and forage (local gathering areas exhausted)
- B, 07 economics (Trade profile): Produced locally / Candles and wax / Fine metalwork and jewellery / Honey / Luxury manufactured goods / Medicinal herbs
- Remedies and honey are drawn 'From: Wild foraging areas (depleted)', while honey and herbs are listed as local goods. The record seems to explain it by the ancient grove (medicinal_herbs and honey follow ancient_grove in availableResources), but no page says so.

## 225. ground's worth leaves, yet nearly all is kept
May Golgol (sl-city-2); does not fit together.
- A, 08 resources: The powers around May Golgol know what its ground is worth. Little of that worth stays in the city.
- B, 07 economics: It gets nearly all of what its work could yield.
- The city mines, refines, coins and works its own metals and is Comfortable, and nothing in the record names an outside power that takes the profit. A strict reader could part 'ground' from 'work', so this is a soft one.

## 226. supply chains do not add up, two stateless
May Golgol (sl-city-2); reads wrongly by itself.
- A, 07 economics: Supply chains (22 active, 5 trade dependent) / All (29)
- B, 07 economics: Fortifications / From: Stone quarry / Via: City walls and gates
- 22 and 5 make 27, not 29: 'Fortifications' and 'Stone & construction' carry no state at all, though the quarry is Available and the walls are sound. The record has both as running.

## 239. lives on livestock, lives on bread
Batn al-Qasab; does not fit together.
- A, 07 economics: A bad season for the livestock is felt at every table in Batn al-Qasab, which leans first on its livestock for food.
- B, 06 services (Fresh bread): Daily bread, which most people live on. Some of it is better than the rest.
- The staple is told two ways. The record says livestock is the only food source grown here and all the grain is bought, so both halves have a cause, but the reader is told that the same people live first on herds and mostly on bread.

## 240. harvest city that grows no grain
Batn al-Qasab; does not fit together.
- A, 01 overview (terrain "Farmland"; also The Harvest Vigil, 16 traditions): Its warehouses fill after the harvest and empty through the year as the metropolis trades out of them.
- B, 07 economics (Grain sales): Grain bought in farming country, to be sold again or made into other goods here. It earns only while supplies keep coming.
- The city stands on farmland, keeps a harvest vigil and fills its stores at harvest, yet no page lists a crop among what the land offers or what is produced, and its grain comes from "farming country" elsewhere. The record's grain chain is false and only livestock feeds it.

## 241. wool stops half-way, clothing runs
Batn al-Qasab; plain contradiction.
- A, 08 resources (also "Worked here only as far as half-finished goods."): Work on the wool here stops half-way: no fulling mill finishes it.
- B, 07 economics (Supply chains); also "Local flocks provide raw wool, and cloth is woven or finished here.": Cloth finishing & clothing Running
- One page says that no wool is finished here; the other runs a cloth-finishing and clothing chain through a dyer and a tailor's guild. The record has both the missing fulling mill and "Finished clothing" among local goods.

## 242. earns nearly all, keeps little
Batn al-Qasab; does not fit together.
- A, 07 economics: It gets nearly all of what its work could yield.
- B, 08 resources (with Animal hides and Wool "Partially exploited"): The powers around Batn al-Qasab know what its ground is worth. Little of that worth stays in the metropolis.
- The first says there is almost nothing left to gain, the second that most of the worth goes elsewhere and two of its three resources are half used. The record marks wool as only partially exploited.

## 243. dead iron mine still feeds smelter
Batn al-Qasab; plain contradiction.
- A, 05 institutions (Smelter, "Services: Iron refining"): Charcoal furnaces reduce raw ore to refined metal. The mine sends its ore here, and the smithy buys the metal.
- B, 07 economics (Imports): Iron ore (local iron mines exhausted)*
- The smelter's only work is iron, and the local iron is gone, so the mine cannot be sending it. The record bears out the import: iron_deposits depleted, and the smelter's iron ore marked "bought".

## 244. mint waits on metal made here
Batn al-Qasab; does not fit together.
- A, 05 institutions: Mint (official) Trade dependent
- B, 07 economics (Produced locally); also 08 resources, available: "Precious metal veins": Precious metals
- The mint and the banks are marked as waiting on trade for precious metal, which the city mines itself and never lists among its imports. The record marks the mint's metal "bought" and also has precious_metals available, so it contradicts itself.

## 268. freshwater catch from a fished-out sea
Mossgate; plain contradiction.
- A, 06-economics (Fishing & seafood, Outputs): Freshwater catch
- B, 06-economics (Imports): Salted fish (local sea fisheries exhausted)
- The chain draws on the town's own sea fishing grounds, which are depleted, yet it puts out fresh river fish. The record has only depleted coastal fishing grounds and no river or lake fishery.

## 269. imports magic goods nobody can use
Mossgate; does not fit together.
- A, 06-economics (Imports): Arcane reagents and energy (local ley node exhausted)
- B, 09-defense: Nobody here works arcane magic, so nobody can ward the place, detect magic or counter a spell.
- The Magic page has every use absent and reliance none, so no one is there to buy the reagents or the "energy". The record bears out the absence of magic workers.

## 270. savings at a bank the town lacks
Mossgate; does not fit together.
- A, 01-overview: Townsfolk at Mossgate keep their savings at the bank and go there when they need to borrow.
- B, 04-institutions (Money changers): They change coin from abroad, and do some simple banking.
- The roster has no bank. The money changers' listed services are coin appraisal and currency exchange, with no deposits or loans, and only the pawnbroker lends. The record counts the money changers as the bank (hasBank true).

## 271. salt trade missing from the income table
Mossgate; does not fit together.
- A, 12-npcs (Balduin Fruhauf); Himiltrud Wamser heads "the leading house in a trade that sends sea salt out of the place": Holds the seat in a place that sends out sea salt and is paid for it.
- B, 06-economics (Income sources; record key economicState.incomeSources): No one trade earns half of what Mossgate makes, so a bad year in any one of them would hurt without ruining it.
- The ten income sources add to [share] and none is salt or ships, though both are exports and salt is the trade the two leading people live by. The record's income list lacks them too.

## 282. mine worked out, yet still selling ore
Black Crag; plain contradiction.
- A, 12-npcs (Eberhard Schreiber, Mine-Master): Sells ore by the cart, from what the workings still give, and hires by the week.
- B, 07-resources: There is nothing left to sell from the iron ore deposits at Black Crag. Until somebody pays to open new workings, the hands that worked there are idle or gone elsewhere.
- The Services page also sells "Raw extraction" ("Ore cut underground by the crews") at the usual price, and the iron chain runs through the Mine. The record has the iron deposits depleted and ore imported.

## 283. lean year still has bread, or leaves people short
Black Crag; plain contradiction.
- A, 06-economics: In a lean year Black Crag would give up a few comforts and still have its bread.
- B, 06-economics (Food security): Between them, nearly every household is fed, and a bad season would leave some of them short.
- The record is 541 lbs a day short already, and grain and bread are both imports. The second line is right. Daily life ("simple food, and enough of it") also sits beside "Portions have got smaller, and people have noticed."

## 286. leather made here, yet leather runs short
Black Crag; plain contradiction.
- A, 05-services (Military boots, Standard boots): Price: a quarter more. Needs leather from outside.
- B, 06-economics (Produced locally; also Outputs of Livestock & dairy): Leather goods
- The city makes leather goods and has hides, livestock and dairy of its own, and leather is not among its imports. Tallow ("Needs tallow from outside") has the same trouble in a city of herds.

## 287. carted-in fish missing from the imports
Black Crag; does not fit together.
- A, 04-institutions (Fish market): Covered stalls under the wardens' eye, selling salt fish and dried fish carted in by the barrel whenever fish can be had, each checked for rot.
- B, 06-economics (Imports; record key economicState.primaryImports): Imports: Ale, Bread, Clay and raw materials, Coal and fuel, Grain, Iron ore, Luxury materials, Luxury textiles and exotic goods, Medicinal herbs, Precious metals, Replacement arms and basic equipment, Salt (the list, shortened)
- The mountain city has no fishery and the fish comes by road, but the trade profile names no fish coming in. Leather and tallow, both said to come from outside, are missing too.

## 288. beeswax candles need tallow
Black Crag; reads wrongly by itself.
- A, 05-services (Beeswax candles): The better candles. They burn cleaner and give more light.
- B, 05-services (same entry): Price: a quarter more. Needs tallow from outside.
- Beeswax candles are the ones made without tallow. The shortage of the shop has been laid on every one of its goods. A room to let in a private house "Needs bread from outside" in the same way.

## 290. secret needs an apothecary the city lacks
Black Crag; does not fit together.
- A, 12-npcs (Fridwald Rothard): Sells the hospital's medicines to an apothecary and treats the poor with cheaper ones.
- B, 04-institutions; record key institutions: record: institutions hold no apothecary or herbalist (the word stands on no other page)
- The players will ask which apothecary bought the medicines, and there is none.

## 297. coal output from exhausted seams
Black Crag; plain contradiction.
- A, 06-economics (Fuel & heating, Running, via Charcoal burner): Outputs: Coal
- B, 06-economics (Imports): Coal and fuel (local seams exhausted)
- The chain runs from depleted coal deposits through a charcoal burner, who makes charcoal from wood, and still gives coal. The record has the seams exhausted and coal bought in.

## 298. news printed by the mapmakers
Black Crag; does not fit together.
- A, 06-economics (News & public information): Via: Cartographer's guild
- B, 06-economics (same entry, Outputs); 04-institutions (Town crier): BroadsheetsPublic proclamations
- No printer stands on the roster, and proclamations belong to the Town crier, who is not named here. The mapmakers' own services are only maps and surveys.
