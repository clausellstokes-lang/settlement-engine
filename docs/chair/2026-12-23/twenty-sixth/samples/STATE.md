# SAMPLES: STATE
Lane lane/samples-2026-12-23, cut from the chair's page. Written 2026-12-23 13:23 UTC. The context of this seat has begun with a summary more than once; both pages were read again after the latest.
Figures are sealed (samples/sealed/); this file holds rules, files, row numbers and times alone. One row again: node scripts/forge-sample/run.mjs --row N

## DONE
- The tool: plan, forging, changes (every kind of kindTable.js), judges, counts, figures, runner, merger, slider sweep, comparison with the usage totals (scripts/forge-sample/)
- Every judge caught its planted fault: node scripts/forge-sample/judgesProof.mjs
- The plan's cover: every value by row 1,000, every pair by row 10,000 except what the page keeps apart: node scripts/forge-sample/coverage.mjs
- 100 rows (0 to 99): whole, 96 s. 1,000 rows (0 to 999): whole, 875 s. 4 processes on this machine
- The five sliders from 0 to 100 at 24 seeds each: every one moves its own figures in its own direction, none stands still, 84 s
- The events of each step through the server's own check, the whole chain of migrations, the roll-up and the reports: every event stored, no statement of the chain failed

## WHAT IS BROKEN (rows are the first ten of rows 0 to 999; a file named is where the seat saw the fault come from or be thrown; the mending is not tried)
1. A power named by the maker gets its old name back when an institution is added (tried on rows 21 and 190 with each power that does not rule: lost every time; kept when an import is added) and when a crisis is removed (row 190). The working of a change takes powerStructure.factions whole: src/domain/townEdit/houseWorking.js (UNIT_RULES). Rows 190
2. Choosing a ruler takes the Elders or the Officials off the list (so ordered) and leaves people, quarrels and printed lines naming them, and says neither in its delta: src/domain/townEdit/rulerChoose.js. Rows 2, 15, 18, 28, 34, 36, 43, 49, 56, 69
3. Nobody holds the seat after a change took its holder, and it is not said to stand empty: src/domain/townEdit/houseRemove.js, houseCrisis.js. Rows 0, 169, 222, 244, 247, 254, 338, 400, 442, 444
4. A crisis is added, taken as done, moves many parts and does not stand: src/domain/townEdit/houseCrisis.js. Rows 10, 474, 610, 690
5. After the ruling power is renamed, later changes fail inside with "Power intent replay changed the generated faction identity roster". Again: row 190, rename The Occupiers, then add an institution or an import; without the renaming both are taken. In the five rows opened (15, 268, 369, 446, 468) a renaming came first, in three of them the renamed power was then chosen to rule. A renamed ruler does not always bring it: row 21 renames the Elders and goes on. Thrown in src/generators/power/economyReconciliation.js. Rows 15, 268, 369, 446, 468, 485, 494, 594, 635, 766
6. A power the forge made at nought is given one point as a carried shift by the first step of any kind; the next step that leaves it at nought takes it for one a slider raised and drops it, with its person and its quarrel still there. Again: row 216, the first two changes; Manor goes: src/domain/townEdit/pushedPowers.js (settlePushed). Rows 216
7. A slider moved on a house changes which power leads the house's kind, and the stored moves are then laid on another power than the page showed. Again: row 506, Multiple garrisons, any power to 80; the Military falls behind The Shield Compact and the house backs that one: src/domain/dossier/powerSupport.js (powerIndex, leaderOf). Rows 506
8. A rumour of the maker's own that names a house no longer standing stops every later save on the Rumours page until that rumour is changed: src/domain/townEdit/rumourEdit.js, and TownRumoursPage.jsx keeps the added ones as they are. Rows 809
9. A second person of one house is offered and taken, and the site's own receipt calls it a fault: src/components/townPages/TownPersonPage.jsx against src/generators/generationReceiptJudgments.js. For the chair: which of the two is meant. Rows 20, 23, 43, 45, 49, 80, 116, 129, 134, 146
10. A crisis added carries no line that explains it, by the site's own receipt: src/domain/townEdit/houseCrisis.js. Rows 0, 8, 16, 20, 22, 30, 32, 36, 42, 44
11. A crisis added brings a theme the content setting shuts out (slavery): src/domain/townEdit/houseCrisis.js. Rows 36, 72, 120, 126, 158, 176, 312, 430
12. Dealing the people again leaves the prominent relationship on people who are gone: src/store/settlementRegenAction.js. Rows 2, 23, 33, 63, 82, 83, 92, 103, 113, 142
13. A forced service of a standing house is not offered: the later rolls do not read that it was forced: src/generators/services/serviceRollMaterialization.js. Rows 2, 28, 30, 40, 46, 62, 66, 76, 78, 84
14. A forced Shipyard does not stand where the trade route forbids it, and nothing says so: src/data/institutionalCatalog.js. Rows 12, 66, 130, 330, 394, 518, 542, 662, 708, 794
15. An excluded institution of elders stands. Rows 706, 938
16. Magic is off, and a power of the Arcane, its people and their aims stand all the same. Rows 8, 12, 20, 30, 31, 42, 66, 76, 90, 104
17. A good is sold and bought at once. Rows 5, 14, 180, 221, 299, 309, 314, 328, 330, 420
18. A good is brought in and made here at once: src/generators/economy/economicState.js. Rows 10, 27, 29, 41, 59, 106, 127, 128, 129, 131
19. A good stands beside its own longer name in the exports. Rows 4, 38, 42, 62, 120, 126, 145, 170, 178, 186
20. Two powers are described by one sentence (a bloc has the words of the power it leans on). Rows 4, 8, 10, 12, 20, 23, 27, 29, 30, 35
21. A man is "the madam" in his own secret (the keeper of the house). Rows 12, 29, 35, 42, 43, 61, 62, 66, 67, 75
22. A name with one word twice in a row. Rows 59, 101, 163, 238, 712, 986
23. An empty line in print under a threat and under the criminal structure: src/pdf/sections/DefenseSecurity.jsx. Rows 4, 10, 14, 23, 24, 27, 29, 32, 35, 38
24. More people are named than live there. Rows 244, 766
25. A settlement of constant monsters has neither wall nor force, by the site's own receipt. Rows 156, 302, 414, 808, 848
26. The powers do not add up after an institution was added. Rows 966
27. An added export cannot be removed again. Rows 232, 585
28. An added crisis does not say it changes other people and ties. Rows 610
29. The record saved opens as another record. Rows 741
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

## NOT FOUND
- A limit in the code on the size of a saved settlement. The size of each save is counted.

## NOT BUILT
- The maker's own words on a part (the editing page's stored lines) as a kind of change
- A neighbour, a DM's own institutions, resources and trade routes, faith and its gods: the site itself has these pages closed, and a forge drops them

## THE TOOL'S OWN ERRORS, FOUND IN THE 1,000 AND CURED (1000-report and 1000-usage were made before the cure; the 10,000 is made after it)
- It offered what the page does not: sliders on fabric houses; edits of rumours no longer made; a tie of a person with themselves; the name a government already has; a role that is not the house's own. So the refusals not_an_option and unknown_rumour in those two sealed files are the tool's, not the site's

## HELD
- The large runs: .github/workflows/forge-sample.yml listens to scripts/forge-sample/large-run.json on lane/samples-* alone. The file is not there. It is pushed only on the chair's word.

## RESUME PLAN
1. node scripts/forge-sample/run.mjs --from 0 --to 9999 --jobs 4 --out DIR --events (a stopped run goes on where it was; about two and a half hours)
2. merge.mjs, usage.mjs, seal.sh for 10000-report and 10000-usage; STATE and faults.txt; push
3. "SAMPLES READY FOR THE LARGE RUNS:" and end the turn
4. On the chair's word: push large-run.json, such as {"from":0,"to":99999,"shard":2500,"print":10,"changes":1}
