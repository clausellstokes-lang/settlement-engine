# WHO HOLDS THE SEAT, BY THE RANKING OF THE POWERS AND BY LEGITIMACY

Filed by the chair, 2026-12-22, for the six builders of the governments. How the holder comes about today, the rule step by step, what legitimacy does to it, and four forged towns told by it. Tree read: cb1d721e76. Measured on 2,520 forged places.
WHERE THIS FILE AND ANOTHER DIFFER the rulings R-1 to R-16 at the head of `GOVERNMENT-PLAN.md` stand: a merchants' hall makes the Merchants the old order and a guilds' hall the Artisans (R-2); the Mages gain weight where magic is strong (R-3, R-16); a forced house binds the way alone (R-6); movements and blocs are not counted (R-7); the seat is decided once and held (R-8).

## 1. HOW THE HOLDER COMES ABOUT TODAY
Files: RS = `src/generators/power/rulingStructure.js`, SF = `src/generators/power/stressFactions.js`, FD = `src/generators/factionDynamics.js`.
1. A government house is drawn, one of the group `government` (`src/data/institutionalCatalog.js` 1027 to 1130; the draw in
   `src/generators/steps/assembleInstitutions.js` 430 to 553). Many places draw none.
2. The powers are weighed (RS 76 to 113): the government 30 / 31 town / 33 city / 35 metropolis; Merchants 25, Military 23, Religion 22,
   Nobility 22 (x1.7 with a noble house, x1.9 with a royal seat), Artisans 17, Mages 14 (9 in a town, only above 55 magic with a mages'
   house; none below a town), Organized Crime 12, each times its own strength over 50. The five sliders enter here, and rightly.
3. The FORM is named (RS 117 to 139, 149 to 300): the first government house in a fixed list names it (a royal seat gives Royal Authority,
   a guild consortium gives Merchant Guild Council ...); with no house the highest slider over 65 (55 in a town) names a council of its
   kind if that power has a house (`rulerKin.js` `drawCouncilOfAKind`); else the size names it (Elder Council, Town Council ...).
4. The government row gets the form's own weight (RS 405 to 423): +8 for the grand forms, -4 for elders and lords' men, else +2, and then
   +6, +12 or +18 for the highest slider, WHATEVER that slider is. So a maker who raises Military strengthens the council against the
   Military. A slider added to the government row in 1,221 of 2,520 places.
5. The form then bends the other weights: Merchants x1.25 under a merchants' form (RS 440), Merchants held at 88 hundredths of the government in a
   wealthy place (RS 468; it bit in 11 of 1,332), Military held at 85 hundredths of the Merchants under a merchant oligarchy (RS 562), Mages lifted
   to 12 or more under an Arcane Council (RS 646).
6. The crisis multiplies (SF 60 to 449; RS 671). The government: siege x1.5, occupied x0.6, fractured x0.4, betrayed x0.7, succession x0.5,
   insurgency x72 hundredths, conversion x88 hundredths, slave revolt x65 hundredths, departures x85 hundredths. It adds bodies: War Council 25, Occupation Authority 20,
   Quarantine Council 15, Grain Holders 20, claimants 15 to 22, movements 7 to 22.
7. Legitimacy is worked out (RS 726; FD 129 to 170) from prosperity, safety, defence and food; then the government row is multiplied by its
   band (RS 733; FD 859 to 905: 1.30 / 1.15 / 1.00 / 80 hundredths / 60 hundredths), crime by the reverse, Military x1.10 in a legitimacy crisis, Religion
   x1.08, Merchants x1.05, and all is brought to 100.
8. Steps 2 to 7 run three times on the same frozen houses: at the power step, after the last economy (`powerEconomyReconcilePass`), and at
   assembly with the real defence (`power/economyReconciliation.js` 184 to 294). The list of powers must stay the same or the forge throws.
9. The HOLDER is only then READ off the finished record (`src/domain/seat/holderOfSeat.js` 263 on): the taker of a transfer; else the
   power whose first member the ruler is; else the strongest open power of the form's own kind; else nobody. No step asks who is strongest.

**In how many places the strongest open power does not hold the seat**

| | places with an open power | strongest does not hold | and stands above the council's own figure |
|---|---|---|---|
| hamlet | 49 | 34 (69 in 100) | 5 |
| village | 356 | 308 (87 in 100) | 156 |
| town | 414 | 241 (58 in 100) | 135 |
| city | 418 | 220 (53 in 100) | 117 |
| metropolis | 420 | 261 (62 in 100) | 118 |
| all | 1,657 | 1,064 (64 in 100) | 531 |

Default form, no crisis forced: 277 of 496 (56 in 100). Random sliders: 277 of 474 (58 in 100). Every crisis in turn: 510 of 687 (74 in 100). (Thorps have no open power.)
Why, of the 1,064: 355 no house and no slider over the line, so the size names a plain council (284 with no power behind it, 71 read off the
ruler's own first power); 251 a civic house stands (147 with no power behind it, 104 read off the ruler); 157 a lord's or royal house;
153 a merchants' or guilds' house; 138 a slider named the council's kind (86 with no house, 52 over a civic house); 10 the ruler belongs to
a power of another kind than the form. In an occupied place the occupier holds the seat in 0 of 87.

## 2. THE RULE, STEP BY STEP
Let `own[p]` be a power's own weight and `office` the office's.

**Step 1. The old order.** `old` = the Nobility if a lord's or royal house stands (Lord's reeve, Lord's steward, Lord's appointee, Noble
governor, Royal seat); else the Elders (thorp, hamlet, village) or the Officials (town and larger).

**Step 2. The weights, before any government exists.** `own[p]` = the forge's weight (RS 76 to 113) times the crisis (SF), with NOTHING of
the form in it: drop the x1.25, the 88 hundredths, the 85 hundredths, the lift to 12 and the slider's +6/+12/+18, and the +8/-4/+2. In raw points, not in
shares of 100: a share moves whenever a body joins the list. `office` = 24 / 25 / 26 / 28 (small / town / city / metropolis; today's 30 / 31 / 33 / 35
times 0.8) times the crisis's own factor on the government. The five sliders feed `own` and nothing else.
Only a power with a house that someone stands in counts (`settleHouselessPowers`' own test): today a hamlet's list can hold Military with no house
behind it, which the assembly drops afterwards. The test changes the seat in 10 in 100 of thorps and 8 in 100 of hamlets, in 0 of 1,260 towns and
larger. Organized Crime needs no house (as today).

**Step 3. Legitimacy.** The score of FD 129 (prosperity, safety, defence, food) and its band's factor `f`. It is known at this moment: the
economy has been worked out, and the score reads no ruler and no share. `f` weighs ONLY the old holder.

**Step 4. The contest.** `held = (own[old] or 0) + office`. `best` = the strongest other power's `own`.
If no other power stands, or `held x f >= best`: `old` keeps the seat. Else `best` takes it. A tie keeps the old holder. Two challengers
level: the forge's own order (Merchants, Nobility, Military, Religion, Artisans, Organized Crime, Mages). Exact ties between the two strongest came in 1.4 in 100 of places and decided
the seat in 0.5 in 100. The coup's coercion factors (`rulingPowerCoup.js` 40: Military 1.25, Nobility 1.1 ...) are NOT used: a birth is not a coup. The factors
proposed in `seatCircumstances.js` stay at 1: by the owner's correction nothing leans on the seat.

**Step 5. The seat.** `own[seat] += office` (one power, one number). The Officials or Elders leave the list when another power holds the seat;
when they hold it they stand on it with the office alone. Then all is brought to 100.

**Step 6. The way of ruling** is rolled out of the seat's own row (`MAP-the-one-roll.md`). The form changes no weight.

**Step 7. The score is finished** as today: the merits of rule (`assembleSettlement.js` 570), then, last of all, the ruler's place and its cut
(`rulerPlace.js` 23, 30; `legitimacyPlace.js` 113; called in `generateSettlementPipeline.js` 211).

**No circle.** Economy -> score -> `f` -> contest -> seat -> shares -> ruler's place -> cut on the score. The cut comes after the contest and
never re-opens it. Two back roads to close: (i) `applyLegitimacyMultipliers` must no longer multiply the GOVERNMENT's share at birth (keep the small
shifts of the others): legitimacy is already in the contest, and today every coup in the Realm counts it a second time, since `coupContenders`
(94) multiplies a share that already carries it. (ii) `factionCorrelation.js` 40 to 93 lets a power over a line (28, 35, or its own kind's)
draw a house into the town, and skips the government row. It must read `own`, never the seat's summed figure, or the seat would buy houses.

**When.** Decide ONCE, after the last economy (`powerEconomyReconcilePass`), and keep the answer in the frozen intent for the assembly replay;
the power step needs a first answer for its own readers, so it runs the same contest and the later pass settles it. Between the first and the
last of the three runs the powers' own weights never moved; the band moved in 3.5 in 100 of places, and the seat would have flipped in 0.6 in 100
(0.3 in 100 between the last economy and assembly). A flip at assembly would break the leader already made, and would throw in
`assertStableGeneratedRoster` (`economyReconciliation.js` 233), so the decision must be held there. If the
later pass changes the first answer (0.1 to 0.5 in 100 of places) the roster changes too: the guard has to accept that one change by name.

**Organized Crime.** It enters the contest and may win by its own weight (R-5). What another reader's page shows there is ONE 4's. `coupContenders` keeps it out of an open contest in the Realm, and that stays.

**An occupation.** The occupier holds the seat while it lasts; no contest. Its figure is its own 20 plus the office. That sum was the first in 87 of 87 occupied
places (20 alone in only 67), so "it outranks everyone" is true with no raised number. A Nobility that held it stays on the list with its own weight; Officials or Elders leave it.

**Crisis offices.** War Council and Quarantine Council are WAYS of ruling, not powers: their weight joins the seat's figure AFTER the contest and
the way of ruling is held to that name while the crisis lasts. If the War Council were lent to the Military BEFORE the contest, the seat would change in 68 of
310 such places; I would not: the siege already doubles the Military, and the council would count it twice.

**Movements, blocs, claimants, creditors, uprisings.** They never take the seat; only a power may. Each is tied to its power and does its
work through the crisis's factor on the office (a slave revolt cuts it to 65 hundredths and raises the Military x1.5). Not counted when the ruler's place is read: counting them
would put 3 to 14 in 100 of small places' rulers below first and no town's.

**Only the folk.** 378 of 420 thorps, 250 of 420 hamlets and 9 of 420 villages have no other power with a house: Elders, 100. No town.

**A house the maker forces.** A forced house takes the same road as a drawn one: forced lord's or royal houses make the Nobility the old order,
and it nearly always holds (12 of 12 forced Royal seats in towns and larger). It can still fall (drawn royal seats fell in 19 in 100, governors' in 33 to 35 in 100,
a village lord's steward in 10 in 100, the occupied ones counted): then the forced house binds the WAY,
a crown, under whoever holds it. A forced Merchant oligarchy, by the chair's reading, seats the Merchants in 0 of 12 (Military 5, Officials 5, Religion 2): see open point 2.

## 3. WHAT LEGITIMACY DOES TO THE SEAT, MEASURED
**What legitimacy does to the seat** (four fifths): it keeps a weaker old holder in 2.3 in 100 of all places (58) and
brings down one who was strongest in 7.9 in 100 (200, of 1,109 that fall). By band, the default form's towns and larger with no crisis forced: Approved 95 in 100 keep the seat, Tolerated 67 in 100, Contested 10 in 100, Legitimacy Crisis 14 in 100.

**By crisis** (72 places each, 36 of them towns or larger, at four fifths): siege, war, monsters and a slave revolt seat the Military (24 to 29 of 36);
plague, famine, succession, insurgency and migration seat Religion (21 to 29 of 36); a betrayal seats the Merchants (24 of 36); a fractured place spreads out.
Religion is thus the great winner of a bad year (26 in 100 of all crisis places).

**Four forged towns, told by the rule**
1. Clochloch (town, river, forest, default form): the Military strongest at 32; the Officials' 25 at Approved (x1.15) weigh 29, so the MILITARY holds
   the seat. Today: Town Mayor, the seat read as the Merchants'. (With the office whole, 31 x 1.15 = 36, the Officials keep it.)
2. BailFearn (town, port, forest, default form): the Military strongest at 32; the Officials' 25 at Endorsed (x1.30) weigh 32.2 and
   just keep the seat: the OFFICIALS rule from second place and legitimacy falls from 90 to 87. The rule at its clearest.
3. Ulfoy (metropolis, isolated, riverside, default form): the Officials strongest at 28 but Contested (x0.8, 22.4); the MILITARY takes it with 24.
   Today: Grand Council, the seat read as the Merchants'.
4. Nayamau (metropolis, river, coast, plague): the Nobility strongest at 65 with a governor's house, in a Legitimacy Crisis (x0.6, 39); RELIGION, at 45, takes it.
   Today: Ducal Governorship, the Nobility, in fourth place; legitimacy 18 today, 28 by the rule.
