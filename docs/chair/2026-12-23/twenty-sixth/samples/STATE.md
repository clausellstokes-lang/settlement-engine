# SAMPLES: STATE
Lane lane/samples-2026-12-23, cut from the chair's page. Written 2026-12-23 16:02 UTC. The context of this seat has begun with a summary more than once; both pages were read again after the latest.
Figures are sealed (samples/sealed/); this file holds rules, files, row numbers and times alone. One row again: node scripts/forge-sample/run.mjs --row N

## DONE
- The tool: plan, forging, changes (every kind of kindTable.js), judges, counts, figures, runner, merger, slider sweep, comparison with the usage totals (scripts/forge-sample/)
- Every judge caught its planted fault: node scripts/forge-sample/judgesProof.mjs
- The plan's cover: every value by row 1,000, every pair by row 10,000 except what the page keeps apart: node scripts/forge-sample/coverage.mjs
- 100 rows (0 to 99): whole, 96 s. 1,000 rows (0 to 999): whole, 875 s. 10,000 rows (0 to 9,999): whole, 7454 s, two hours and four minutes. 4 processes on this machine, none fell
- In the 10,000 nothing threw outside the changes named below, no row forged twice gave two records, and every save opened unchanged
- The chair's lines of 12:32 to 13:45 UTC were read at 15:44, after the 10,000: a line without priority waits for the end of the turn
- Then built as ordered: every figure as a histogram with its sum of squares, by size and sample and by crisis, route, terrain, threat, magic, prosperity, ruler and century; what people hold among themselves; how alike two settlements are. The 1,000 again with them: whole, 731 s, sealed as 1000-report (it takes the first one's place). The 10,000 again with them runs now
- How a report is read: in 1000-report, "read" has each figure's mean, spread, median and ends; "spreads" the bins themselves; "bins" where each begins; "variety" how alike the settlements are
- The five sliders from 0 to 100 at 24 seeds each: every one moves its own figures in its own direction, none stands still, 84 s
- The events of each step through the server's own check, the whole chain of migrations, the roll-up and the reports: every event stored, no statement of the chain failed

## WHAT IS BROKEN (rows are the first ten of rows 0 to 9999; a file named is where the seat saw the fault come from or be thrown; the mending is not tried)
1. A power named by the maker gets its old name back when an institution is added (tried on rows 21 and 190 with each power that does not rule: lost every time; kept when an import is added) and when a crisis is added, a crisis removed or a house taken out; a government named by the maker likewise. The working of a change takes powerStructure.factions whole: src/domain/townEdit/houseWorking.js (UNIT_RULES). Rows 20, 43, 60, 69, 76, 88, 126, 130, 178, 190
2. Choosing a ruler takes the Elders or the Officials off the list (so ordered) and leaves people and printed lines naming them, and says neither in its delta: src/domain/townEdit/rulerChoose.js. Rows 2, 15, 18, 23, 28, 34, 36, 43, 49, 56
3. Nobody holds the seat after a change took its holder, and it is not said to stand empty: src/domain/townEdit/houseRemove.js, houseCrisis.js. Rows 0, 28, 169, 222, 244, 247, 254, 334, 338, 369
4. A crisis is added, taken as done, moves many parts and does not stand: src/domain/townEdit/houseCrisis.js. Rows 10, 474, 610, 690, 1542, 1656, 2106, 2146, 2232, 2396
5. After the ruling power is renamed, later changes fail inside with "Power intent replay changed the generated faction identity roster". Again: row 190, rename The Occupiers, then add an institution or an import; without the renaming both are taken. In the five rows opened (15, 268, 369, 446, 468) a renaming came first, in three of them the renamed power was then chosen to rule. A renamed ruler does not always bring it: row 21 renames the Elders and goes on. Thrown in src/generators/power/economyReconciliation.js. Rows 15, 268, 369, 468, 485, 494, 594, 635, 766, 846
6. A power the forge made at nought is given one point as a carried shift by the first step of any kind; the next step that leaves it at nought takes it for one a slider raised and drops it, with its person and its quarrel still there. Again: row 216, the first two changes; Manor goes. Row 2012: Merchants is renamed at the second change and is gone. The other rows were not opened and show the sign of this rule or of the next: src/domain/townEdit/pushedPowers.js (settlePushed). Rows 216, 2012, 3594, 4428, 5082, 5470, 6046, 6408, 6652, 7076
7. A rumour of the maker's own that names a house no longer standing stops every later save on the Rumours page until that rumour is changed: src/domain/townEdit/rumourEdit.js, and TownRumoursPage.jsx keeps the added ones as they are. Rows 809, 3102, 5744, 6406, 6622, 8638, 9166
8. A crisis added carries no line that explains it, by the site's own receipt: src/domain/townEdit/houseCrisis.js. Rows 0, 8, 16, 20, 22, 30, 32, 36, 42, 44
9. Dealing the people again leaves the prominent relationship on people who are gone: src/store/settlementRegenAction.js. Rows 2, 23, 33, 63, 82, 83, 92, 103, 113, 142
10. A forced service of a standing house is not offered: the later rolls do not read that it was forced: src/generators/services/serviceRollMaterialization.js. Rows 2, 28, 30, 40, 46, 62, 66, 76, 78, 84
11. An excluded institution of elders stands. Rows 706, 938, 2352, 2690, 3630, 4214, 4770, 4844, 5370, 6014
12. Magic is off, and a power of the Arcane, its people and their aims stand all the same. Rows 8, 12, 20, 30, 31, 42, 66, 76, 90, 104
13. A good stands beside its own longer name in the exports. Rows 4, 38, 42, 62, 120, 126, 145, 170, 178, 186
14. Two powers are described by one sentence (a bloc has the words of the power it leans on). Rows 4, 8, 10, 12, 20, 23, 27, 29, 30, 35
15. A man is "the madam" in his own secret (the keeper of the house). Rows 12, 29, 35, 42, 43, 61, 62, 66, 67, 75
16. A name with one word twice in a row. Rows 59, 101, 163, 238, 712, 986, 1207, 1287, 1381, 1563
17. An empty line in print under a threat and under the criminal structure: src/pdf/sections/DefenseSecurity.jsx. Rows 4, 10, 14, 23, 24, 27, 29, 32, 35, 38
18. A settlement of constant monsters has neither wall nor force, by the site's own receipt. Rows 156, 302, 414, 626, 808, 848, 1284, 1380, 1584, 1650
19. An export whose name is longer than 80 characters is sold by the site and can never be taken out: "Captive trade: ..." and "Slave trade: ..." (rows 2624, 3252): src/domain/townEdit/houseGoods.js (bad_good). Rows 2624, 3252
20. The last person can be taken out, and nobody is named in the place. Rows 1533, 4559, 5464, 5678, 6466, 7906
21. What a maker took out or put in comes back or goes at a later change: an export or an import removed is back, an added one is gone. Rows 174, 643, 1624, 1662, 2050, 2085, 2547, 3872, 3964, 4090
22. The name of the ruler is not the name of the power in the seat. Rows 2894, 5464, 6284, 8400
23. Two people of one settlement have the same name. Rows 973, 2184, 3221, 6636, 7876, 7940
24. A person's change or a power's new name moves the maker's own rumour and does not say so: dmNotes.rumours. Rows 2018, 2415, 3638, 4882, 5042, 5314, 5464, 5886, 7683, 9644
25. A service is excluded and offered all the same. Rows 6322, 7636, 9354
26. No crisis was asked for, and one stands. Rows 6338, 6984, 9114
27. The trade line says the opposite of the prosperity beside it. Rows 536, 715, 974, 998, 2307, 2334, 2447, 2670, 2706, 2870
28. A sentence on a tie begins with a small letter. Rows 518, 1641, 2759, 3494, 6120, 6194, 6842, 9738
29. The powers do not add up after an institution was added. Rows 966, 3102, 4977, 6178, 7599, 8757, 9387
30. An added crisis does not say it changes other people and ties. Rows 388, 610, 868, 1524, 1774, 1813, 1962, 2446, 2474, 2566
- Every other kind, by its rule and its rows: samples/faults.txt

## AGAINST THE USAGE TOTALS (figures sealed)
Forgings, saves, saved changes, visits, people, the values forged and chosen, and the names picked agree with the tool's own count, except:
- A change that is refused is counted by no report: src/store/townEditSession.js counts only a Save
- A section dealt again is sent (regeneration_triggered) and shown by none of the reports of report_usage
- Goods the site itself sells, such as the services sold as goods, are said as "other" in the picks: src/components/townPages/pickedNames.js
- The report of picks and of the pairs ends at its two hundredth line and does not say that more follows: supabase/migrations/262_usage_totals.sql
- A ready-made character of the priorities lays a monster threat on the page, and the report of what is chosen says the person chose it: src/lib/forgedValues.js
- A government chosen is said by the name of the list; the settlement may print another form of it
- Shown by no report: how large a save is, what a change moved, whether what was forced stands, a red name taken
- By design: what fewer than three people did is folded; a name typed by hand is said as "other"

## THE TEN READ BY EYE (rows 3, 9, 11, 12, 16, 18, 27, 41, 61, 91; the text itself sealed as 100-ten)
Row 16 was read whole by the seat; the nine others whole by three readers of the seat's own, whose findings the seat then looked up in the text.
Looked up and standing:
- One institution says no lawful slave market stands here, and one stands: row 12
- Magic asked away, and still: a gambling house kept honest by a spell of truth, warded weapons, "the arcane orders", a power of the Arcane: row 12
- Magic said to be relied upon where nobody works it: row 18
- A noun of the wrong sex: a man who keeps the house is "the madam" in his own secret: rows 12, 61
- A person wants to find out whether another meets anyone of a power that other belongs to: row 9
- A town at iron mines and iron deposits says its iron is brought in: row 61
- A secret about "their product" on a garrison commander; a buyer and a slate of prices on a first citizen: rows 61, 12
- "The merchants are closing the gap" on a power the Merchants have already passed: rows 3, 41
- The fire "left the buildings standing ... the place was rebuilt afterwards": rows 9, 61
- Two powers side by side with one and the same description: rows 12, 27
- "Each tension is described in chapter 16", and the quarrels between powers under it are not there: row 41
- Medicinal herbs both brought in and made here: row 41. Precious metals sold and brought in: row 91
- No prison stands, and a prisoner died in the cells: row 91
- Coal out of a charcoal burner's kiln: row 11
- The place grows less food than it eats and sells an agricultural surplus: row 18
- Nobody treats the sick, and the readiness for sickness is called adequate: row 41
- "Has gone quiet", and is a person to voice tonight: rows 41, 9
- A line about today glued behind an old event ("Talk here still comes back to ... A leading figure is gone"): rows 27, 16
- An Elder Council protests in a thorp that has none: row 16
- A duel in their youth between people a generation apart: row 27. A mapmaker wants the monarch's position: row 12
- A hall settlement on the best shoreline, printed of a desert metropolis: row 12
Struck: the count beside "The powers" leaves the blocs out by design (src/pdf/sections/PowerStructure.jsx)

## BUILT, BY SHA
- 6c7a0eaf6 the tool and the 100; 69b0f65ce the 1,000, the comparison, the sweep, the workflow file; 90c0f2d27 the tool offers only what the page offers; f432c546e the 10,000 and its comparison
- Tests re-aimed: none. Red: none known; the hook of each push passed. Nothing under src, supabase, tests or public is touched

## NOT FOUND
- How many of a settlement's people come from elsewhere: the record names nobody's origin, and every named person is given the settlement's own culture. The figure the first reports called heritage said nothing and is taken out
- A limit in the code on the size of a saved settlement. The size of each save is counted.

## NOT BUILT
- The maker's own words on a part (the editing page's stored lines) as a kind of change
- A neighbour, a DM's own institutions, resources and trade routes, faith and its gods: the site itself has these pages closed, and a forge drops them

## THE TOOL'S OWN ERRORS, FOUND IN THE 1,000 AND CURED AND THE 10,000
- 1000-report and 1000-usage: it offered sliders on fabric houses, edits of rumours no longer made, a tie of a person with themselves, the name a government already has, a role that is not the house's own. So the refusals not_an_option and unknown_rumour there are the tool's. Cured before the 10,000
- 10000-report: "add-import did not do what it was asked" and "added and then not removable (good_not_held)" are not faults: the change itself tells that the good is folded under another or beyond the list. The refusals good_held are the tool's. Both kinds are left out of this file and of faults.txt, and cured for the large runs
- 10000-usage: two forgings are missing from the reports: the tool went on before the site's own event had left (rows 162 and 7971 hold a late one). Cured; the site loses none
- Row 741 of the 1,000 opened as another record (mapEdits); after the cure of the offers the row has other changes and no row of the 10,000 does so

## RULED NO FAULT BY THE CHAIR (still counted in the sealed files)
- A good brought in and made here, or sold and bought; a second person of a house; more people named than live in a tiny place; a forced house its trade route forbids; a crossroads as a chain's resource; a conflict that names a power that left; a slider that changes which power leads its kind (row 506); what a maker adds in red or takes out by hand and what follows from that. The tool counts them apart from now on, under "let be"; the 10000-report sealed before that holds them among the faults
- Being cured on lane/sample-cures-2026-12-23: see the chair's page for that seat. The tool goes on counting those kinds, so that the same rows show them gone


## HELD
- The large runs: .github/workflows/forge-sample.yml listens to scripts/forge-sample/large-run.json on lane/samples-* alone. The file is not there. It is pushed only on the chair's word.

## RESUME PLAN
1. The 10,000 with the new figures: run.mjs --from 0 --to 9999 --jobs 4 --out DIR --events, merge, usage, seal as 10000-report and 10000-usage, push
2. Rows 0 to 9,999 once more on the cured forge when the chair says so, to hold before against after; then the chair's word on the large runs
3. The word given: write scripts/forge-sample/large-run.json, commit it alone, push. The 100,000: {"from":0,"to":99999,"shard":2500,"print":10,"changes":1}. The million: {"from":0,"to":999999,"shard":4000,"print":10,"changes":10}
4. The measure is on this machine with 4 processes: a hundred rows take 76 s with "changes":1 and 33 s with "changes":10, both with "print":10. So a shard of the 100,000 is about 32 minutes, one of the million about 22, twenty at once. A shard of GitHub's may take longer; a job ends at 350 minutes
5. Each shard's sealed file is an artifact of its own; the chair opens them and adds them up with merge.mjs --in DIR --out report.json
6. The runs forge what stands on this lane: join the cures first if they are to be tried
