# THE ONE ROLL: how a settled seat rules

Filed by the chair, 2026-12-22, for the six builders of the governments. The base weights, the leanings with their factors, where each is read, the crisis, the houses and the line that says why. Tree read: cb1d721e76, paths start at its `src/`. Measured on 5,760 forged places, outside the code: nothing here has been built.
WHERE THIS FILE AND ANOTHER DIFFER, `GOVERNMENTS.json` (names, boxes, the shares of the ways) and the rulings R-1 to R-16 at the head of `GOVERNMENT-PLAN.md` stand. Two differences are known: the names in the examples below are an earlier draft's; and no sentence says or denies that a ruler casts, prays, fights or trades (the reason `lone_tower` is therefore worded anew by TWO 9).

## 1. The rule in short

1. The seat is settled first, by `MAP-the-seat.md`. No roll, no leaning.
2. The holder's row for that size gives five weights (section 2). A closed way is 0 and stays 0.
3. Each leaning that holds multiplies the five weights (section 3). For each way, the product of all leanings is kept between two fifths and two and a half.
4. The five are made to sum to 1. An open way never falls below 2 in 100.
5. ONE number is drawn from the settlement's seed, on a stream of its own: `createPRNG(seed + '::generatePower::way-of-ruling')`. Being a named fork, it moves no other draw.
6. Power, way, reasons and any crisis government are stored beside the government. The name comes from the grid.

**When.** Once, at `powerEconomyReconcilePass`, where the seat is settled. There the houses, the crises, walls, garrison and port, and prosperity equalled the finished town's in 5,760 of 5,760 places. At `generatePower` 73 places still had other walls, garrison or port and 80 another prosperity.
**The past.** History is written later, so its events are asked for early, on history's own stream. They equalled the finished history in 5,742 of 5,760; in the 18 others no leaning differed. History itself stays where it is.
**Never again.** Replays read the stored answer. Behind a new law version; a saved place keeps the government it was born with.

## 2. The base weights: each power's own taste, by size

In 100 places where nothing leans.

| Power | Size | Crown | Office | Council | Assembly | Steward |
| --- | --- | --- | --- | --- | --- | --- |
| Nobility (Manor, Gentry) | thorp | closed | closed | closed | closed | 100 |
| Nobility (Manor, Gentry) | hamlet | 32 | 8 | closed | closed | 60 |
| Nobility (Manor, Gentry) | village | 46 | 12 | closed | closed | 42 |
| Nobility (Manor, Gentry) | town | 38 | 16 | 16 | 6 | 24 |
| Nobility (Manor, Gentry) | city, metropolis | 42 | 18 | 18 | 6 | 16 |
| Merchants | hamlet | closed | 36 | 44 | closed | 20 |
| Merchants | village | 8 | 32 | 42 | closed | 18 |
| Merchants | town | 8 | 22 | 42 | 18 | 10 |
| Merchants | city, metropolis | 8 | 22 | 42 | 18 | 10 |
| Religion | hamlet | closed | 52 | 26 | 8 | 14 |
| Religion | village | 8 | 48 | 24 | 8 | 12 |
| Religion | town | 10 | 43 | 29 | 8 | 10 |
| Religion | city, metropolis | 12 | 40 | 30 | 8 | 10 |
| Military | hamlet | closed | 52 | 30 | closed | 18 |
| Military | village | 10 | 48 | 22 | 8 | 12 |
| Military | town | 13 | 41 | 26 | 8 | 12 |
| Military | city, metropolis | 14 | 40 | 26 | 8 | 12 |
| Mages | village | 14 | 36 | 34 | closed | 16 |
| Mages | town | 12 | 27 | 43 | 12 | 6 |
| Mages | city, metropolis | 12 | 25 | 44 | 13 | 6 |
| Artisans | village | closed | 30 | 50 | closed | 20 |
| Artisans | town | 5 | 17 | 40 | 30 | 8 |
| Artisans | city, metropolis | 5 | 17 | 40 | 30 | 8 |
| Organized Crime | hamlet | closed | 30 | 55 | closed | 15 |
| Organized Crime | village | closed | 28 | 54 | 10 | 8 |
| Organized Crime | town | closed | 24 | 52 | 12 | 12 |
| Organized Crime | city, metropolis | closed | 24 | 52 | 12 | 12 |
| Elders, Officials | thorp | 6 | 31 | 33 | 24 | 6 |
| Elders, Officials | hamlet | 6 | 30 | 37 | 18 | 9 |
| Elders, Officials | village | 5 | 30 | 38 | 18 | 9 |
| Elders, Officials | town | closed | 29 | 43 | 18 | 10 |
| Elders, Officials | city, metropolis | closed | 26 | 43 | 22 | 9 |

- A size a power has no row for was never seen. If a maker's hand makes one, use the next larger row without its crown and assembly.
- A thorp nearly always has one power, so its three common ways are held near a third each: else one government would swamp the size.

### The closed boxes, and why

| Closed | Why |
|---|---|
| Any king outside a city or metropolis | The owner's word. The box is open below that, but a crown there is a lord. The grid's names do this; the roll does not |
| Crown: Officials, at every size from a town up | A family that rules a town by blood is the Nobility |
| Crown: Organized Crime, everywhere | its boxes equal the Officials' |
| Crown: every power in a hamlet but the Manor and the Elders | A hamlet has one lord's house, and that is the Manor |
| Crown: Artisans in a village | They own a workshop, not the land |
| Council: Nobility below a town | One manor, one family |
| Assembly: Nobility, Merchants, Artisans, Mages below a town; the Military and Organized Crime in a hamlet | Too few of them to fill a room |
| Nobility in a thorp: all but the steward | Its only road there is the Lord's reeve |

**Against the grids.** They closed boxes by three hands; where they differ I took two of three. That opened the Elders' crown (Chieftain) and closed the noble council in a village. If the chair's final grid opens or closes a box, only that row's figures are shared out again. The Occupiers are not rolled here (section 4); two grids give them a row of their own.

## 3. The leanings

### The factors

In hundredths: 100 is no lean, and so is a dash. 150 makes a way half as likely again.

| Leaning | Crown | Office | Council | Assembly | Steward |
| --- | --- | --- | --- | --- | --- |
| far_ahead | 150 | 130 | 70 | 65 | - |
| near_equal | 55 | - | 150 | - | - |
| many_small | 60 | - | - | 200 | - |
| walls | 115 | 115 | - | 80 | - |
| garrison | 120 | 120 | - | 75 | - |
| monsters | 125 | 130 | - | 60 | - |
| port | - | - | 130 | - | 65 |
| crossroads | - | - | 130 | - | 65 |
| wealth | - | - | 135 | - | 60 |
| tyranny | 30 | - | 145 | 220 | - |
| siege_held | 135 | 140 | - | 60 | - |
| academy | - | - | 160 | - | - |
| lone_tower | 220 | - | 75 | - | - |
| magic_disaster | 40 | 75 | - | - | - |

**How the past fades.** A past event counts in full to 100 years, at three quarters to 250, at half beyond (the factor raised to the power of one, of three quarters or of a half).

### Where each is read

| Leaning | What it reads, at `powerEconomyReconcilePass` | When it holds |
| --- | --- | --- |
| far_ahead | the shares the Power page will print, the office's weight added to the seat | the next power has 40 in 100 of the seat's share, or less |
| many_small | the same | not far ahead; five powers or more; the largest at 25.5 or less |
| near_equal | the same | neither of the two; the next power has 75 in 100 of the seat's share, or more |
| walls | to a town: `hasWalls` (`generators/priorityHelpers.js` :77). City and metropolis: the house Citadel (`data/institutionalCatalog.js` :1286) | stands |
| garrison | `hasGarrison` (`priorityHelpers.js` :67), to a town only | stands |
| monsters | `effectiveConfig.monsterThreat` (`steps/resolveConfig.js` :204), or the crisis `monster_pressure` | `plagued`, or the crisis stands |
| port | `hasPort` (`priorityHelpers.js` :50, :88): the harbour house, not the route | stands |
| crossroads | `effectiveConfig.tradeRouteAccess` (`resolveConfig.js` :201) | `crossroads` |
| wealth | `economicState.prosperity` (names at `data/constants.js` :207) | Prosperous or Wealthy |
| tyranny | history event of type `tyranny` (`data/historyData.js` :1600) | any severity; the nearest one counts |
| siege_held | history event of type `external_threat` (`historyData.js` :1205), printed The Siege | severity `major`. `catastrophic` is read as a siege that did not hold, and leans on nothing |
| academy (Mages only) | houses Academy of magic, Mages' district | either stands |
| lone_tower (Mages only) | houses Wizard's tower, Hedge wizard | one stands, and no academy, district or Mages' guild |
| magic_disaster (Mages only) | history events `wild_magic` (:1620), `magical_controversy` (:1260) | severity `major`; the nearest one counts |

**Three choices behind that table**
- *Walls in a city.* Walls and a garrison stand in every city and metropolis, so there they tell nothing apart. The Citadel speaks for both (64 in 100 cities, 76 in 100 metropolises).
- *Makeup is one of three, never two.* It is read from the printed shares, so the page and its reason agree. Where one power stands alone (1,887 places) it says nothing.
- *Strong magic* leans on nothing here. It makes the Mages strong enough to take the seat, and that is its only road.

## 4. A crisis now

The standing government is rolled for every place and stored. The crisis government stands in front of it.

| The crisis | The government now | Whose it is | How long | What the page says |
| --- | --- | --- | --- | --- |
| `occupied` | the occupiers' own (Occupation Authority) | the Occupiers, who hold the seat | while the entry stands | "The occupiers rule because they took the town by force." |
| `under_siege` | War Council | the power that holds the seat | the same | "A war council governs until the siege is lifted.", then the seat and the standing way |
| `wartime` | War Council | the same | the same | "A war council governs until the war is over.", then the same |
| `plague_onset` | Quarantine Council | the same | the same | "A quarantine council governs until the sickness passes.", then the same |
| `succession_void` | Regency, only over a crown, an office or a steward | the same; a council or an assembly rules on with its first chair empty | the same | "A regent governs until an heir is agreed.", then the same |
| every other crisis | none: the standing government rules on | - | - | nothing |

- **How long.** No timer. It stands while the crisis entry stands in the record. When the entry leaves (`crisisResolve`, `domain/crisisLifecycle.js` :541, or `resolveCrisisLocally`) the standing government comes back with no new roll.
- **Two at once:** occupation, siege, war, plague, empty seat. Seen in 2 of 5,760 places.
- **The number.** The War Council's 25 and the Quarantine Council's 15 join the seat's figure after the seat is settled. They are never powers on the list.
- **The regent's title** follows `caretakerFormOf` (`domain/people/cardPowers.js` :104): Regent for a crown, else "Acting" and the office.
- **How often**, default form, no crisis forced: none 90.1, war council 4.7, quarantine council 2.8, regency 2, occupier 0.5 in 100.
- The grids also offer a government for famine, uprising and insurgency. The owner was not told of them, so they are left out.

## 5. The house on the Institutions tab

**The smallest thing that keeps page and house in agreement: a government house gives way only when its own words deny the government.** Then the house that speaks for the government takes its place, else the plain house of the size (Village reeve, Town council, City administration). A thorp and a hamlet have no plain house, so there it leaves. Where no house stands, none is added.

- Never moved, since their words fit any ruler: Village reeve, Village elder, Town council, Mayor and council, City administration.
- Measured: a government house stands in 4,034 of 5,552 places; 1,635 of them change (29.5 in 100 of all places), 206 by leaving. By size, of those with a house: thorp 439 of 732, hamlet 327 of 517, village 122 of 398, town 169 of 577, city 275 of 883, metropolis 303 of 927.
- **What it moves** (90 swaps, the economy worked out twice on one stream): prosperity and the food figures in 1, the name of an income in 4, the exports in none. So the economy is worked out once more after the swap, and the way is NOT rolled again.
- **Order matters.** The seat reads the old house (a royal house makes the Nobility the old order). Store the seat before the swap, or a Merchant King's new Royal seat would hand the seat to the Nobility at the next reading.
- Rejected: leaving every house to speak for itself. Three places in ten would then show a house that contradicts the page.

### A house the maker forces

It is never changed. It binds the WAY, whoever holds the seat, and nothing is rolled:
Royal seat: crown. Noble governor, Lord's appointee, Household elder, Village headman: office. Merchant oligarchy, Guild governance, Guild consortium, Informal elder consensus: council. Democratic assembly, Head-of-household consensus: assembly. Lord's steward, Lord's reeve: steward. The plain houses and City-state government bind nothing. A closed box stays closed: there the roll goes on as usual.
- Measured on 480 places with one forced house each: its way was open to the holder in 480; its own power held the seat in 411 (86 in 100); a free roll would have given that way in only 198 (41 in 100), so the binding is needed.
- It does not seat its power against the ranking. In the other 69 places the way agrees and the power does not.
- Two binding readings are mine: a Lord's appointee is an office (one grid files it there), and a forced Royal seat is always a crown, though the Nobility's steward could sit in it.

### A government the maker renames

Only the name changes. Power, way, reasons and house stay, nothing is rolled, and the line still holds, because it speaks of the way and never quotes the name. Today the only road is renaming the power's row, which rewrites both (`domain/factionRename.js`); the government needs a field of its own on `components/townPages/TownPowersPage.jsx`.

## 6. The line that says why

Two short sentences: who holds the seat and why, then how they rule and why. While a crisis governs, one sentence stands before them.

**The seat's sentence** (stored key: words)
- `alone`: The elders rule because no other power stands here.
- `strongest`, `none_stronger`, `old_order`: The merchants rule because no other power here is as strong.
- `good_name`: The elders rule because the village still trusts them, though the merchants are stronger.
- `bad_name`: The merchants rule because the town lost its trust in the officials.
- `occupied`: The occupiers rule because they took the town by force. (Nothing follows.)

**The way's words**
- Crown: One family keeps the seat (Elders: One old family leads). Office: One priest, commander, merchant, mage, master, official holds the seat (Nobility: One noble is appointed to the seat; Elders: One of them is trusted to decide).
- Council: They rule as a council. Assembly: They decide by open vote. Steward: A steward rules here for a lord (a company, a temple, a guild) elsewhere.

**Choosing the reasons**
1. For each leaning that holds, ask the odds again without it. Its worth is the points it added to the way that was drawn.
2. Only a leaning that speaks FOR that way may be named (the way in its "toward" column, section 7).
3. It must be worth 2 points or more. The best two are named, the stronger first.
4. A steward gets no reason. None left and the way is the power's favourite: "as merchants like to", "as soldiers like it". Else the plain statement.

**The reasons' words**

| Leaning | Words after "because" |
|---|---|
| far_ahead | there is no one they must share it with |
| near_equal | the military is nearly as strong (beside `good_name`: the merchants are too strong to be left out) |
| many_small | no power here is much stronger than the rest |
| walls | the walls need one commander (or the palisade, the citadel) |
| garrison | the garrison takes its orders from one voice (with walls: the walls and the garrison need one commander) |
| monsters | the monsters are too near for long debate (crisis: the raids leave no time for debate) |
| port | the port brings in more business than one ruler can judge |
| crossroads | the crossroads brings in too many interests for one ruler |
| wealth | there is money enough here for many to want a say |
| tyranny | a tyrant ruled here 26 years ago (over 150 years: a tyrant once ruled here) |
| siege_held | one voice brought them through the siege 30 years ago (over 150 years: long ago) |
| academy | the academy has many masters |
| lone_tower | there is one tower here, and one master in it |
| magic_disaster | the Wild Magic (or the Arcane Incident) taught them not to trust one mage alone |

**Another reader's page.** The line there is worked out on the face of ONE 4.
**When it goes.** Not printed once the seat or the government differs from the birth's.
**Measured:** median 23 words, longest 48. Of 5,552 rolled places, 1,251 name two reasons, 1,405 one, 2,896 none (562 of those have a steward).

### Ten towns and a crisis

Names of governments are the chronicler's grid.

1. **Superillum**, metropolis (`way-default-forced-65`). Today: Grand Council. The seat: Mages. Drawn: council, 65 in 100, so Arcane Senate.
   "The mages rule because no other power here is as strong. They rule as a council because the academy has many masters, and the port brings in more business than one ruler can judge."
2. **Heptaskala**, city (`way-sliders-forced-1372`). Today: Council of Syndics. The seat: Mages. Drawn: crown, 28 in 100, so Wizard King.
   "The mages rule because no other power here is as strong. One family keeps the seat because there is one tower here, and one master in it, and the citadel needs one commander."
3. **Amdih**, town (`way-default-forced-93`). Today: Merchant oligarchy. The seat: Merchants. Drawn: council, 63 in 100, so Merchant Council.
   "The merchants rule because no other power here is as strong. They rule as a council because the clergy are nearly as strong, and there is money enough here for many to want a say."
4. **AlltLiag**, town (`way-default-forced-111`). Today: Town Council. The seat: Merchants. Drawn: council, 49 in 100, so Merchant Council.
   "The merchants rule because the town lost its trust in the officials. They rule as a council because the port brings in more business than one ruler can judge."
5. **Pratavetum**, town (`way-default-natural-981`). Today: Town Council. The seat: Military. Drawn: office, 48 in 100, so Garrison Command.
   "The military rules because the town lost its trust in the officials. One commander holds the seat because the walls and the garrison need one commander."
6. **Majdalal-Mashati**, village (`way-default-natural-1088`). Today: Elder Council. The seat: Elders/Officials. Drawn: assembly, 23 in 100, so Household Council.
   "The elders rule because the village still trusts them, though the merchants are stronger. They decide by open vote because a tyrant ruled here 26 years ago."
7. **AberTrian**, village (`way-default-forced-638`). Today: Elder Council. The seat: Religion. Drawn: office, 57 in 100, so Priestly Guidance.
   "The clergy rule because no other power here is as strong. One priest holds the seat because one voice brought them through the siege 30 years ago."
8. **Khoyorkol**, town (`way-default-natural-1347`). Today: Feudal Appointee. The seat: Nobility. Drawn: crown, 42 in 100, so Hereditary Lord.
   "The gentry rule because no other power here is as strong. One family keeps the seat because the garrison takes its orders from one voice."
9. **Lyssogorsk**, metropolis (`way-default-natural-149`). Today: Grand Guild Consortium. The seat: Artisans. Drawn: assembly, 40 in 100, so Grand Guild Assembly.
   "The artisans rule because no other power here is as strong. They decide by open vote because no power here is much stronger than the rest."
10. **Teotiinchan**, thorp (`way-default-forced-24`). Today: Elder Council. The seat: Elders/Officials. Drawn: office, 44 in 100, so Headman's Authority.
   "The elders rule because no other power stands here. One of them is trusted to decide because the monsters are too near for long debate, and the palisade needs one commander."
11. **Lisinmor**, town (`way-sliders-forced-327`). Today: Merchant Council. The seat: Military. Drawn: crown, 18 in 100, so Warrior Lord; a war council governs meanwhile.
   "A war council governs until the siege is lifted. The military rules because no other power here is as strong. One family keeps the seat because there is no one they must share it with."
## 7. Measured

5,760 places: 960 of each size, every route and land in turn; 2,880 on the default form, 2,880 with the five sliders at random; in each half 1,440 with the crisis left to the forge and 1,440 with 15 crises forced in turn. 208 were occupied and not rolled.

### Each way by size, in 100: drawn (expected)

| Way | thorp | hamlet | village | town | city | metropolis | all |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Crown | 6.5 (5.8) | 9.5 (9.4) | 7.3 (8.4) | 14.3 (12.1) | 16.1 (14.6) | 16.8 (16.3) | 11.8 (11.1) |
| Office | 31.4 (30.8) | 31.6 (32.2) | 45.7 (44.2) | 33.8 (35.9) | 31.3 (33.3) | 31.7 (31.6) | 34.2 (34.7) |
| Council | 31.2 (31.6) | 32.9 (32.3) | 30.3 (30.2) | 36.2 (34.9) | 35.1 (33.8) | 33.3 (35.2) | 33.2 (33) |
| Assembly | 17.9 (18.3) | 10.4 (11.7) | 6.4 (7.4) | 7.8 (9.3) | 11.3 (10.7) | 10.6 (9.6) | 10.7 (11.2) |
| Steward | 13.1 (13.4) | 15.6 (14.5) | 10.4 (9.8) | 7.9 (7.8) | 6.3 (7.6) | 7.6 (7.3) | 10.1 (10.1) |

### The commonest governments (power and way), in 100 places of the size

| Size | Commonest government | Next | Third |
| --- | --- | --- | --- |
| thorp | Elders/Officials, office: 31.4 | Elders/Officials, council: 31.2 | Elders/Officials, assembly: 17.9 |
| hamlet | Elders/Officials, council: 30.7 | Elders/Officials, office: 21.6 | Elders/Officials, assembly: 10.4 |
| village | Religion, office: 26.7 | Elders/Officials, council: 13.5 | Religion, council: 11.4 |
| town | Merchants, council: 12.6 | Religion, office: 12.6 | Military, office: 7.8 |
| city | Military, office: 10.2 | Merchants, council: 9.7 | Religion, office: 8.1 |
| metropolis | Military, office: 9.7 | Nobility, crown: 9.1 | Religion, office: 8.1 |

No government passes a third at any size. In a **village** the office as a way reaches 45.7, because Religion holds half the villages by `MAP-the-seat.md` and likes one priest. That is right for a village: it is four powers' offices, not one name.
On the default form alone with no forced crisis (1,440 places) the Elders' council reaches 37.8 in a hamlet and their office 34 in a thorp. I would leave it: such places have one power and nothing that leans.

### Each power's own way, all sizes, in 100: drawn (expected)

| Power | Places | Crown | Office | Council | Assembly | Steward |
| --- | --- | --- | --- | --- | --- | --- |
| Elders/Officials | 2088 | 5.3 (5) | 31.3 (31.3) | 39.1 (39.3) | 17.6 (18.1) | 6.7 (6.2) |
| Nobility | 626 | 36.6 (34.9) | 15 (15.6) | 12.6 (14) | 3 (3.2) | 32.7 (32.4) |
| Merchants | 657 | 10 (8.4) | 26.6 (27.5) | 46.1 (45.5) | 9.6 (10.5) | 7.6 (8.2) |
| Religion | 1026 | 11.5 (11.4) | 50.1 (51.2) | 24.6 (23.6) | 4.6 (5.3) | 9.3 (8.5) |
| Military | 691 | 13.9 (13.8) | 54.1 (53.3) | 22.1 (20.8) | 3.3 (3.3) | 6.5 (8.8) |
| Artisans | 272 | 4.4 (4.5) | 15.4 (18.6) | 52.2 (49.5) | 20.2 (22.3) | 7.7 (5.2) |
| Mages | 150 | 14.7 (8.9) | 18.7 (22.6) | 52 (56.6) | 11.3 (8.3) | 3.3 (3.6) |


