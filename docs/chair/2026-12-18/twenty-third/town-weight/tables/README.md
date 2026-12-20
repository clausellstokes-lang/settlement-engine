# The rule of weight, tried on forged towns

What this is. The chair's rule of weight (Z-9 point 8) as one function (`src/domain/townEdit/townWeight.js`), tried on
twelve forged towns, two of each size, with no crisis. Into each, the forge's own force put one, two and five
institutions one, two and three sizes too big (where the catalogue has such sizes above the town), and two too
small. Every scenario is shown five ways: the town without them; with them as the simulator forges it today; by the
rule; by the rule with the road closed; by the rule under siege. NOTHING OF THE SIMULATOR IS CHANGED: the rule stands
outside it until the owner's word.

Made by `node docs/chair/2026-12-18/twenty-third/town-weight/scripts/w2-tables.mjs <dir>`, 19:51 UTC on 2026-12-18;
run twice, equal. One file a town (`thorp-a.md` to `metropolis-b.md`), `summary.md` (every scenario on one line),
`alternatives.md` (the same scenarios under other settings), `own-size.md` (THE TOWNS AS FORGED TODAY, with no
institution added, under siege and with the road closed: powers and incomes before the rule and after it, and a
proposed rule for an institution of the town's own size that is not working).

## AFTER THE CHAIR'S RULING OF 21:36 UTC (newest)

- A, RULED AND BUILT: a house of defence or order (its family on the catalogue's Defense shelf, or a house of law
  enforcement) and a granary work in full in every state; a mill is self-supplied where the town grows its own grain,
  by the same read a market takes (the general read, unchanged). `OWNER.md` lists the houses of defence and order.
- B STANDS as the simulator reads it, named to the owner as a fault to strike.
- C, RULED AND BUILT: on a road poor or closed, a house that does not work backs no power, one that half works backs
  by half (setting `roadBacking`, on). Under siege, plague and occupation the rule adds nothing to power.
- THE DRY RUN AGAIN: with C, 50 of the 525 golden rows would change (powers 50, incomes 12, prosperity 0), every one
  on an isolated road. Re-recorded: none.
- "weight undefined" in the town files was THE PRINT: the script read a field the function had renamed (`weight`
  became `powerWeight` and `incomeWeight`); the town files now print both.
- The figures in the 21:05 section below are from before A and C.

## AFTER THE CHAIR'S RULING OF 21:05 UTC (read this first; the numbered faults below are as first measured)

The tables are made again with the rule as corrected: only a house that depends on trade stops or is diminished
(siege nothing; road closed, plague, occupied half; the lower where two hold); the defaults are by political weight
(power only), public works to the seat, and houses of passers need the road; income joins the simulator's own line
for a house's kind and is weighed by the share of the backing that trades; the prosperity step is counted from the
town without the institutions. `OWNER.md` is the owner's page. WHERE THINGS STAND:

- Faults 1 to 5 below are CURED in these tables: no public work is a power of its own; hired blades weigh a third;
  income counted beside the simulator's own line: 0 of 80 scenarios (was 30); prosperity two steps: 0 of 80 (was 30).
- Fault 6 as it now comes out: five houses three sizes too big leave the government 18 to 20 in the villages, 27 to 28
  in the hamlets, 56 in the thorps (one of the forced houses is a town council, which the simulator seats as the
  government).
- Fault 7 as it now comes out: two houses one size too big carry Warmgasse's merchant oligarchy from 27 to 42.
- Fault 9 has changed by the ruling: under siege a too-big house that does not depend on trade keeps its weight
  (55 of 80 scenarios keep some own power under siege).
- NEW FAULT A, THE FIRST TO SHOW THE OWNER: walls, the watch, garrisons, mills and granaries carry the simulator's mark
  of needing a traded good (stone, iron, grain). By point 1 they stop under siege, just when they matter: in
  Flachsteig as forged, the watch, the mills and the granary stop. A town's roster holds no farmland row, so its mill
  is never self-supplied. Defence houses may want working in full under siege; the chair's to rule.
- NEW FAULT B: a market counts as self-supplied wherever the town grows grain (its need is "trade access + grain"), so
  a farming village's market keeps working under siege.
- POINT 8, THE MEASURE (`own-size.md`, its head): under siege, plague and occupation the simulator already lowers the
  powers that trade-dependent houses back (111 of 135, 119 of 137 and 74 of 120 pairs), so the rule adds nothing to
  power there. Cut off, it lowers only 35 of 103 (read from the simulator's own isolated town, forged again with another
  roster), so the proposed power rule is shown for the road closed: a house that does not work backs no power, one
  that half works backs by half.
- POINT 10 (iv), THE DRY RUN (`dry-run.json`, made by `scripts/w2c-dry-run.mjs`): of the 525 towns whose
  fingerprints the stored golden master holds, 12 would change if the rule went into the simulator as it stands
  (incomes in 12, powers in 0, prosperity in 0), all of them metropolises on an isolated road. Re-recorded: none.

## Faults first (as first measured, before the ruling of 21:05 UTC)

1. A POWER OF ITS OWN FOR A HOUSE THAT HOLDS NO POWER. Two sizes too big, every institution becomes a power named for
   itself. So an aqueduct, a water system, a customs house or an annual fair becomes one of the town's powers ("Aqueduct
   or water system 18" in Warmmoor, five houses two and three sizes too big). A public work belongs to the government
   that built it, and a fair is a market day, not a party. SETTING I WOULD CHANGE: "public works to the seat" (a house
   whose backing is the government alone feeds the governing power instead). Beside it in `alternatives.md`: in
   Flachbrücke, two houses three sizes too big, the government's share by the rule rises from 8 to 46.
2. THE WEIGHT IS BLIND TO WHAT A HOUSE CAN SWAY. Hired blades three sizes too big weigh 150, as much as a banking
   district. The backing catalogue already gives each house a political weight from 0 to 3 (a well 0, a guild hall 3).
   SETTING I WOULD CHANGE: "by political weight" (the size weight times that weight in thirds). Beside it: in
   Unterwalde, one house three sizes too big holds 33 in place of 60, the elders 67 in place of 40.
3. INCOME COUNTED TWICE, in 30 of 80 scenarios. The simulator already gives a forced house its own fixed line (a
   guild's "Guild Licensing", a bank's "Financial Services"), and the rule adds a line named for the house beside it.
   In Großgasse a city's craft guilds take 60 by the rule and 11 more as "Guild Licensing": 71 of the village's income.
   Under siege the rule's line goes to nothing while the simulator's line stays. PROPOSED, NOT BUILT: the weight joins
   the simulator's own line for that kind of house where the town has one, and that line follows how far the house
   works. It needs the list of which line belongs to which kind of house (the keys in
   `src/generators/economy/economicState.js`), written once where both can read it.
4. INCOME FOR A HOUSE THAT EARNS NOTHING. The aqueduct of point 1 also takes a fifth of the village's income as if it
   traded. PROPOSED, NOT BUILT: the income weight only by the share of the backing that trades (merchant, craft,
   criminal, arcane); a public work adds power to the seat and no line.
5. PROSPERITY MOVES TWO STEPS in 30 of 80 scenarios: once by the simulator itself (a forced market or guild sets its
   flag), once more by the rule. The rule's "one step at most" holds for the rule alone. PROPOSED for the build into
   the simulator: the step counted from the town without the institutions, so the two never add.
6. FIVE HOUSES THREE SIZES TOO BIG LEAVE THE GOVERNMENT 4 TO 5 IN 100 in the hamlets and villages (12 in the thorps).
   That is the owner's casino, five times over, and the government "still governs, in name" only as a name. With
   faults 1 and 2 cured it holds 18 to 28 there. The lighter weights (25, 50, 100) give 5 to 8 only: the weights are
   not the cure.
7. ONE SIZE TOO BIG IN A CITY IS STRONG. Two houses one size too big carry Warmgasse's merchant oligarchy from 27 to
   51. That is the rule as written (the power it backs gains a strong share); named, not judged wrong.
8. "CUT OFF FROM TRADE" RARELY BITES. Only the simulator's 65 marked houses halve; among the forced houses here few
   carry the mark, so the road closed moves little (Großgasse, the city's craft guilds: 60 to 43). A fair, an inn or a
   house of games works in full with the road closed unless the setting "houses of passers need the road" is on
   (W0's proposed list). "A poor road a quarter" moves only the marked houses (Breithafen 43 to 16, against 27 by the
   half).
9. THE SIEGE WORKS AS RULED: in all 80 scenarios the institutions' own powers fall to 0 and their lines go, and the
   simulator's own siege (a War Council, the merchants down, a black market line) stands around them.
10. THE SETTING FOR A KIND THE TOWN LACKS never came up in these towns (each held a power of the backing's kind or the
   fallback's); it is shown in the cases only.
11. THE FORCED HOUSES REPEAT: the script picks by size alone, spread over the shelves, so the same houses come back
   in many towns (hired blades, a customs house, the craft guilds). The tables show the rule's shape, not every house.

WHAT I WOULD SET: keep 25, 75, 150, the ceiling 150 and the half; turn on "by political weight" and "public works to
the seat"; cure the income by fault 3 and fault 4 before the rule goes into the simulator; count the prosperity step
by fault 5. The last column of `alternatives.md` shows the first two together.

## The towns as forged today, and an institution of the town's own size that is not working (as first measured; `own-size.md` is now made by the corrected rule)

FAULT FIRST: THE RULE OF WEIGHT AS RULED CHANGES NOTHING IN A TOWN AS FORGED. In all twelve towns no house stands
above the town's size, so none weighs: by the rule, under siege and with the road closed, the powers and the incomes
are the simulator's own (`own-size.md`, the columns "by the rule"). The owner's "all institutions" is reached only by
a rule for houses of the town's own size, below; that rule would move the stored copies of every forged town under
siege or cut off from trade, which are the owner's to sign.

TODAY (W0): nothing follows. Under siege every income line stays, and only the shares around it move.

THE SMALLEST RULE THAT MAKES THE OWNER'S "ALL INSTITUTIONS" TRUE OF INCOME (`own-size.md`): each line the simulator
makes for a kind of house (markets, guilds, the port, the banks, the court, the gates, the garrison, the churches) is
multiplied by how far the best-working house of that kind works, read as the rule of weight reads it; the lines are
then worked out again to 100. Powers are left alone: a house of the town's own size counts there only as a presence.
WHAT IT SHOWS, FAULTS FIRST: under siege a town's black market or shadow economy then holds 40 to 73 in 100 of its
income (Warmgasse 73), because it is the one line no house makes; the tithes a siege brings vanish, since the churches
are not working; the list of which line belongs to which house is matched by words and misses some (a metropolis's
court fees stay). It may be that "under siege, nothing works" is too hard for a town's own houses, and the half would
read better; the chair's to rule.

## First settings named for the owner

- HOUSES THAT LIVE ON PEOPLE PASSING THROUGH (W0's proposal, standing as a first setting by the chair's word of 19:39
  UTC; the setting "houses of passers need the road", off in the main tables, on in `alternatives.md`). With a poor
  or closed road they work by half, as a house that needs a traded good does.
  - lodging and feeding travellers: Wayside inn; Travelers' inn; Inn (multiple); Coaching inn; Caravanserai; Waystation.
  - serving carriers and their beasts: Caravaneer's post; Pack animal trader; Stable yard; Stable master; Stable
    district; Carriers' hiring hall; Carriers' guild; Post relay station; Barge and river transport company.
  - a crossing that takes tolls: River ferry; Toll bridge.
  - trade that comes for the day: Annual fair; Major annual fairs; Auction house.
  - visitors who come to spend: Gambling den; Gambling halls; Gambling district; Brothel; Brothel (red light
    district); Traveling performers; Fighting pits; Colosseum/arena.
- THE BLACK MARKETS (`black_market`, `black_market_bazaar`) WORK IN FULL IN EVERY STATE: never stopped by a siege, never
  halved by a closed road (the chair's ruling of 19:39 UTC; the simulator itself gives a black market more under
  siege, 11 to 33 in W0). Built in `src/domain/townEdit/weightWorking.js`, with its case.
- The rows `slave_market` and `slave_market_district` have no list and no rule of their own: they follow the general
  rule by what the catalogue marks. They are left out of the forced picks of these tables only.

## Other crises that stop work, in the simulator's own data

- UNDER SIEGE: a house that needs a traded good is marked "critical": "Supply route severed. Operating at minimal
  capacity or shut down." (`economicState.js`); its chains are impaired and the exports of the town's land stop
  (`src/generators/computeActiveChains.js`).
- OCCUPIED: read beside the siege in the exports of `computeActiveChains.js`.
- The economy's output is cut for every crisis by its own factor (`src/generators/priorityHelpers.js :: getInstFlags`):
  siege 0.45, famine 0.60, occupied 0.70, slave revolt 0.72, plague 0.75, in debt 0.85, politically fractured 0.85,
  insurgency 0.88, wartime 0.88, mass migration 0.90, religious conversion 0.92. No house is named in it.
- An isolated road: markets earn no tax (`economicState.js`), and an isolated thorp, hamlet or village exports
  nothing (`computeActiveChains.js`).
