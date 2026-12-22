# PORTS 1: STATE (lane/ports-2026-12-21)

Seat of the twenty-fifth chair. Base `lane/words-base-2026-12-21` at 7d322e6ac9b0323df414b41bdc564c7ddb589a20.

## RESUME PLAN
1. Read `seats/SEAT-PORTS-1.txt` and the common page on the record lane, then this page.
2. Built: (a) to (f), below. Open: Q1, below, the chair's answer. Nothing joins before the owner has seen the three towns.
3. The test list and the reds are under TESTS. Stored test towns are recorded on no lane.

## BUILT
- ddbd405c15 (b): the resources step reads the terrain the route gives, on the random and on the manual road, through
  `terrainHelpers.js :: getResourceTerrain`. Red first: 23 of the 28 cases of the two new files red without the rule.
- 5e9852efe4 (c): the form's list and notes (`ConfigurationPanel.jsx`: the import, the terrain line, the Random note).

## (a) CENSUS
Callers of `getCompatibleResources`, and the terrain each hands in:
- `steps/resolveResources.js`, random and manual road: before, the terrain drawn or chosen, else none; now `getResourceTerrain`.
- `ConfigurationPanel.jsx`: before, the terrain chosen, else none; now `getResourceTerrain`.
- `worldPulse/resourceDynamicsKernel.js`: the record's `terrainType`. Right already.
- `worldPulse/steadingTopography.js`: the steading's own terrain. Right already.
- `edit/pools.js` (`worldFact.resources`): reads `world.terrain` and `world.tradeRoute`; the edit shell hands the settlement,
  whose terrain is in its config. Not changed (CHOICES NOT BUILT).
The one home of a route's terrain: `getTerrainType`, read by resolveConfig, assembleInstitutions, economyReconcilePass,
generateNarratives. Every later step reads the record's `terrainType`.
Others that read `config.terrainOverride` alone (empty on such a town): `aiLayer.js` line 133 (the narrator's terrain),
`new/dailyLifeLogic.js` line 91 (fields that print on no page), `facts/houseInputAtHand.js` and `facts/supplyStory.js` (each
also asks for the port route, so a port is answered). `structuralFingerprint.js` reads `terrainType` first.

THE COUNT. Sixty of each route (twenty villages, twenty towns, twenty cities), the form's own starting choices, before and after:

| Route | One of its own land's | Another land's | Two resources or fewer |
|---|---|---|---|
| Port | 0, 60 | 0, 0 | 60, 0 |
| River | 0, 60 | 0, 0 | 0, 0 |
| Mountain pass | 0, 60 | 0, 0 | 0, 0 |

(28 passes held the Mountain Pass itself before; the row counts pasture, timber and mineral springs.)

## THE SAME TO THE BYTE (the whole record, before and after)
- Road, crossroads, isolated, random route: 60 of 60 each.
- Terrain by hand, 15 of 15 each: port with coastal, riverside, plains; river with riverside, plains; pass with mountain,
  desert; road with coastal, mountain.
- A hand-chosen list on road, crossroads, isolated: 9 of 9 each.

## (d) WHAT IT MOVES (sums over the sixty of each route, before and after)

| | Port | River | Mountain pass |
|---|---|---|---|
| Resources | 71, 274 | 301, 313 | 298, 329 |
| Exports | 489, 683 | 597, 673 | 548, 630 |
| Towns with no export | 6, 0 | 1, 0 | 3, 3 |
| Income lines | 387, 411 | 406, 427 | 355, 378 |
| Supply chains, all | 630, 845 | 1068, 1112 | 790, 794 |
| Chains running or operational | 259, 363 | 518, 515 | 482, 429 |
| Chains vulnerable | 255, 353 | 303, 368 | 235, 308 |
| Chains impaired | 8, 24 | 97, 86 | 65, 54 |
| Institutions | 2277, 2308 | 2336, 2316 | 2158, 2174 |
| Prosperity word, towns up, down | 3, 0 | 2, 2 | 3, 5 |
| Food word, towns up, down | 0, 0 | 0, 0 | 1, 10 |

- Name, population and crisis are the same in all 180.
- Ports: a fish or sea income line in 31 before, 55 after; salted fish sold by 41 (0); a salt works in 43 (0); a mill in 4 (18).
- Rivers: river fish sold by 23 (0); milled flour by 37 (14).
- Passes: live sheep sold by 32 (0); mineral salts by 37 (0); grain fields near 11 (26).

## QUESTIONS SENT
- Q1 (00:12 UTC on 2026-12-22, blocks no unit): the ten passes with worse food. `foodLand.js` lines 150 and 167 count
  `grazing_land` alone as pasture; the other homes count `alpine_pasture` too. Reading it there gave, in a scratch copy: food 4
  down, 2 up; prosperity 4 down, 4 up. It also moves hand-chosen Mountain towns, which the order keeps to the byte. NOT BUILT.

## CHOICES NOT BUILT
- Q1's cure. The narrator's terrain on such a town. The edit pool's terrain. `getDefaultResources` has no row for the pass (a
  manual town with no list at all takes the road's).

## FOR STRIKING
- With the terrain now known, the by-hand note of a desert or mountain resource on these three routes reads "Only available in
  desert terrain"; before, "Requires desert terrain override". It is the note a chosen terrain already gives.
- The route left on Random rules nothing out in the list, since the draw may land anywhere; a chosen terrain still does.

## (f) THREE TOWNS FOR THE OWNER (`pictures/`, old above new, 390 and 1280; the page's fixed bars are hidden in them)
1. All three are made with the form's own starting choices, a size and a route; old and new share one seed.
2. The port, CuilCeibh, a town of 443. It had one resource, the ancient ruins.
3. It now has fishing grounds, salt flats, a deep harbour, coastal timber, the ruins and a spent ley line node.
4. It sold three things and none came from the sea. It sells twelve, with salted fish, fish oil and sea salt first.
5. The river village, Ioannozeugma, 209 people. It had grain, hot springs, a spent quarry and a grove, and bought salted fish.
6. It now has the river's fish beside its grain, springs and quarry, and sells fish instead of buying it.
7. The pass, Praesidiumentum, a town of 1,164. It had grain, a grove, woodland, iron, gems and precious metals, four of them spent.
8. It now has mineral springs, alpine pasture, the pass itself, a quarry and spent grain fields.
9. It sells thirteen things where it sold eight: wool, sheep, tolls, mineral salts. It has lost its iron and its weapons trade.
10. It is also a step poorer: its prosperity reads Moderate where it read Comfortable. The port and the village keep their words.

## TESTS
(being filled: the base's reds, and what moves)
