# THE RULE OF THE SEAT (R-17), 2026-12-22

It takes the place of the first rule of the plan's TWO 3, and of every line of the plan that makes the holder first by adding the
office to its figure. R-2 (who held it before), R-3 with R-16 (the Mages), R-5, R-6, R-8 to R-15 stand.

**The owner's words.** 04:14 UTC: "Not necessarily the strongest power has the seat. There's a correlation. ... I weak ruling seat
compared to a stringer other power that also affects legitimacy? So a merchant council could be the government but the arcane power
is still stronger than it and ranks higher creating interesting dynamics right?" 04:25 UTC: "Make it 6 out of 10". So: in about six
new settlements of ten the strongest power holds the seat; in the other four a stronger power stands over the rulers, and that costs
them legitimacy.

## 1. A figure is a power's own strength, and nothing else
- Holding the seat adds NOTHING to any figure. The seat is a mark on a row, and that row may stand first, second or lower.
- Every power's own weight is worked out as planned (the forge's own weight times what the crisis does to it; the Mages' extra by R-16).
- The Elders or the Officials have an own weight too: 22 from a thorp to a village, 23 in a town, 24 in a city, 26 in a metropolis,
  times what the crises do to the government today (siege up, occupation, fracture, betrayal, succession and the rest down). They stand
  on the list while they hold the seat, and leave it when another power takes it, as planned.
- The Occupiers, while they stay: 20 more than the Elders' or Officials' own at that size, and never less than the strongest other power.

## 2. The contest (`seatOf`)
- Who held it before: as R-2 says it, by the government house that stands (a lord's or royal house the Nobility, a merchants' hall the
  Merchants, a guilds' hall the Artisans; else the Elders or the Officials; no Nobility in a thorp).
- THE OFFICE counts here and nowhere else: 22 points where a government house stands (the house that `rulingStructure.js` 133 to 139
  finds), 6 where none stands; times the same factor of the crises.
- They KEEP the seat while (their own weight + the office) times the legitimacy band's factor (Endorsed 130, Approved 115, Tolerated 100,
  Contested 80, Legitimacy Crisis 60, of a hundred) is not below the strongest other power's own weight. A tie keeps it. Otherwise the
  strongest other power takes it. Nothing is rolled, nothing leans, no coup factor.
- The band is the one BEFORE the cut for the ruler's place. The cut comes after the contest, so nothing goes round in a circle.
- Decided once, after the last economy, and stored (R-8).

## 3. The record
- A place born under law 3: `seat.officePart` 0 and `seat.crisis.part` 0. A War Council and a Quarantine Council add no points (today's
  25 and 15 are not laid). A folded saved place keeps its parts, its figures and `weighedRows` as built.
- The least and most powers of a size, the one row of a thorp, the trims: as planned.

## 4. Legitimacy
- The owner's cut of 2026-12-20 stays as it is (`rulerPlace.js`: 3, 6, 10, 15, 21 by how many powers stand more than 3 points above;
  a hidden or criminal power is not counted). It was nearly idle under the first rule. Now three new places of ten pay it.

## 5. The Realm
- For a seat born under law 3, `coupContenders` counts the office beside the ruler's share as a constant: 10 of a hundred where a
  government house stands, 3 where none stands, before legitimacy's factor. The challengers are weighed as today. A change of ruler moves
  the mark, no figure. Nothing else of the Realm's odds is tuned.
- Measured on 987 new places: Holding 69, Contested 28, Critical 3 of a hundred; today 70, 22, 9. As many places at risk as today.

## 6. Why they rule (the stored key, and its sentence)
- `alone`: no other power stands. `strongest`: nobody's figure is as high. `none_stronger` or `old_order`: another figure is equal.
- `good_name`: they held it before, a power on the page is stronger, and the band is Endorsed or Approved. The sentence stands as built:
  "because the town still trusts them, though the Mages are stronger."
- NEW `old_order_over`: they held it before, a power on the page is stronger, and the band is any other: "{power} {rules} because the
  {place} is used to it, though {rival} {are} stronger."
- `bad_name`: another power holds it, and the old holder would have kept it at a factor of 100. Else `strongest`.
- `good_name` and `old_order_over` will be among the commonest: four new places of ten. For a reader `{rival}` is the strongest power on
  the reader's own page.

## 7. What it gives (987 new places with more than one power, no occupation, half on the form's defaults, half on random sliders)
- A higher figure than the ruler's stands on the page in 40 of a hundred: 40 on the defaults, 40 on random sliders; hamlet 48,
  village 32, town 45, city 38, metropolis 42; by 3 points or more in 31. With a crisis forced on every place: 22.
- An old holder weaker than another power keeps the seat in 84 of a hundred when Endorsed, 87 Approved, 74 Tolerated, 41 Contested,
  1 in a Legitimacy Crisis.
- Who holds it, of a hundred places of the size: the Elders or Officials 99 in a thorp, 82 hamlet, 62 village, 45 town, 26 city, 33
  metropolis; the Nobility 13, 3, 5, 19, 20 from hamlet to metropolis; the Merchants 1, 5, 16, 15, 12; the Artisans 12, 14, 12 from town
  to metropolis; Religion 24, 14, 9, 8 from village; the Military 3, 5, 7, 12, 7 from hamlet; the Mages 4 and 7 in a city and a
  metropolis; Organized Crime under 1.
- Who stands under whom, most often: the Elders or Officials under the Merchants, the Military, Religion; the Artisans under the
  Merchants or the Military; the Merchants under the Military or the Mages (the owner's own example).
- Legitimacy as a whole stays: the mean moves by less than half a point.

## 8. What each of you does with it
- GOVERNMENT 1: section 3 in the leaf and at the doors: nothing in it may take the marked row for the first row or the largest. The three
  towns you draw hold ONE whose rulers a stronger power outranks: best a merchants' government under stronger Mages.
- GOVERNMENT 2: TWO 3 is free, by sections 1 and 2; `seatOf` gives back the holder, whether it was kept, and the key of section 6. TWO 5's
  makeup (far ahead, near equal, many small) reads the powers' OWN weights without the office. TWO 6 lays no points. TWO 11 has one bound
  more, on the PRINTED figures: the strongest power holds the seat in 60 of a hundred, never under 55 nor over 65, on the defaults and on
  random sliders alike; run it again after the siege's rule (`lane/siege-2026-12-22`, 6652f9def7). `applyLegitimacyMultipliers` still
  leaves the seat alone at birth, and `factionCorrelation.js` still reads `own`.
- GOVERNMENT 3: the reader's face with a holder that is not first (the rest by message).
- GOVERNMENT 4: the list of powers stays by figure, largest first; "Holds the seat" stands on its row wherever that is; a contender may
  be stronger than the ruler, and the page says so in the sentence it has for it today.
- GOVERNMENT 5: section 5 in ONE 12, with the risk words measured before and after; `facts/seatOutranked.js` and `powerStrata.js` 502 to
  533 stay alive and are now often true.
- GOVERNMENT 6: `old_order_over` and section 6; the words for a ruler under a stronger power in print, module and Compendium; no sentence
  anywhere says that the strongest power rules, or that whoever rules is the strongest.
