# Round 3, copies: STATE

## Taken up again, 08:05 UTC, 2026-12-26

The owner's line of this morning holds: a fault is cured where somebody who forges, reads and makes one change or two meets it; the rest is left for after the opening. No new search.

- Class 6, the reader's face: cured on every copy, the one saved before the stamp of the save as well as the one that carries it. The sweep read a copy without the stamp and the security test pinned the old line for it; both now hold one line.
- The sweep of the doors stands (tests/domain/coherence/round3CopiesDoors.test.js): green here, red on 9211ccf979 in every class. Its three wrong checks are mended.
- 8 was red because the sweep looked for a heading that the export keeps as the page's name; mended. 21 is refuted: since round 2 the defence page lists no finding of a house's size at all, so the line cannot stand there. Its cure was dead code and is out.

- The sweep of names stands (round3CopiesNames.test.jsx: 1, 3, 4), red on 9211ccf979. It found one hole in the cure of 3, a power whose own name bears an article; closed in src/domain/shortNames.js.
- 22 is refuted: on 9211ccf979 no single change of any kind leaves the notable connection behind its tie any more. It was read before the join. Its cure was dead code and is out (leadTieToday.js).
- 23: cured at the change, src/domain/townEdit/rulersPushedOut.js, asked by houseCrisis.js: the line of the crisis and the recent conflict speak of who ruled until today. No draw, no new word. Sweep: round3CopiesChanges.test.js, red on 9211ccf979.
- 24: cured on the joined copy already (src/domain/facts/groundsStanding.js): crossroads made a river's settlement print no crossroads as a ground or a trade on any page or in the export.
- The two tests of 17 are set to the new words.
- "The village" in a place that became a town: no fault on the page or in the export as it is handed its record (printRecordOf). What still says it is a house's own name (the village watch) and the past.

Next: the proof on the merged copy, then the end line.

### Left for after the opening

- 11: a truth in the export that sends the reader to a card the export does not print.
- 12: supply chains of the page that the export leaves out.
- 18: a steward's government counts as a lord's rule. Leave it.
- 20: given to lane/r2-force-2026-12-25.
- 25: a new name for a power told in "What changes" as one power's rise and another's fall.
- 26: a person who leaves with their house is told in "What changes" by the parts of their card.
- The part "Finds not checked yet" of the list (copies.md), whole.
- A name that a maker gives a government in the plural takes the verb of one ("still meets").

## STOPPED 07:25 UTC, 2026-12-26

Written for somebody who knows nothing of the session that worked here.

The field: one settlement seen through every door. A settlement saved before and opened now, the players' link, the page in the Gallery with and without its secrets, the exports, six changes in a row, the phone, and the search inside a dossier.

### Read, and not read

- Read: eight new settlements through every door; eight saved by an older copy, opened, and changed once; eight changed six times in a row, after each step or each second step. The phone against the desk for three. The search inside a dossier.
- Not read: undo and redo in a real browser. The six changes on the joined copy (they were read on the head of lane/r2-after-2026-12-25). The book, whose faults go to the list alone.
- The list is docs/chair/2026-12-26/round-3/copies.md, with the finds not checked at its end.

### Finished in the code; the proof is not finished

Commits 3896ba5848 and the one after the list. By the numbers of the list: 1, 2, 3, 4, 5, 7, 8, 9, 10, 13, 14, 15, 16, 17, 19, 21, 22, and of 6 the people, the powers and the feasts.

- 1: src/components/editKit/eventsNamed.js, asked by DailyLifeTab.jsx, PlotHooksTab.jsx, CardVoice.jsx.
- 2: src/components/new/tabs/PowerTab.jsx. 3 and 4: src/domain/shortNames.js, asked by src/domain/factionRename.js.
- 5, 8, 9, 10: src/foundry/journalPages.js; 9 also src/domain/display/strategicValuePrinted.js.
- 6: peopleView.js, NPCsTab.jsx, stressPowerFaces.js, hiddenHouseClauses.js, defenseDisplay.js, traditionDescription.js. 7: peopleView.js.
- 13: toldAtSize.js, placeWords.js. 14: the pool DS-ECO-12, line 5, with its row in scripts/generate-dossier-state-prose.mjs. 15: economicsView.js. 16: coherenceNotePrinted.js.
- 17: outlookShown.js. 19: linesSaidAnew.js. 21: defenseDisplay.js. 22: src/domain/people/leadTieToday.js, asked by linesThatFit.js.

Tests run by name on the first of the two commits or just before it, and green: tests/foundry, houseChosenClausesOnPlayersPage, the tests of traditions, nobodySpeaksLine, peopleRollProves, editTabsNpcs, the tests of names and renames, economyStateProseDesk, listsInOrder, supplySaidOnce, slipsEconomyClasses, siegeLines, placeWords, corpusEcoTailGuards. The first commit went through the push's own checks (types, strict types, lint).
NOT run: any test on the second commit (17, 19, 21, 22) but lint; tests/domain/coherence and tests/domain/townEdit as a whole; the spies' fence; the build; the boot smoke.

### Half done

- The sweep of the doors: docs/chair/2026-12-26/stopped/r3-copies.patch (one new file, tests/domain/coherence/round3CopiesDoors.test.js). It is red. Its checks of 6 (people), 15 and 6 (the feast) are written wrongly, not the code: a power whose kind has a line of its own keeps it; "active" counts Running, Transit and Magically sustained together; the births hold their traditions in another place.
- 6, THE WAYS IN: IN DOUBT. The sweep still finds the old line on the reader's face where the guard and the safety line are asked directly (defenseDisplay.js :: guardLineAsPrinted, deriveSafetyLine; hiddenHouseClauses.js :: wayInForReaders). The security test by name is green. Why the two differ is not known. Look here first, and take 6 for not cured until it is.
- 8 and 21 of the sweep are red as well, and the reason was not read.
- The heads of src/domain/shortNames.js and src/domain/people/leadTieToday.js name tests that are not written: tests/domain/coherence/round3CopiesNames.test.js and round3CopiesChanges.test.js. tests/docs/enforcedByExists.test.js is probably red for it.

### Next, in this order

1. Settle the ways in (6), then 8 and 21.
2. Lay the patch, mend its three wrong checks, and see it red on 9211ccf979 and green here.
3. Write the two missing sweeps: names (3, 4 and 1) and changes (22), sixty changed settlements each.
4. Set the two tests that hold the old words of 17 to the new truth: tests/domain/coherence/round1MagicAfter.test.js and tests/domain/sheet10OutlookLines.test.js.
5. Cure 11, 12, 23, 25, 26, asking the lanes that hold their files first.
6. Merge the newest joined copy, then the whole proof of ORDER.md (docs/chair/2026-12-25/round-2/ORDER.md).

### Red, and why

- tests/domain/personRenameReachesSentences.test.js, the case K12-S10: red on the start commit 9211ccf979 too. Its premise asks for a line that this birth no longer writes.
- The two tests of step 4 above are expected to be red: they hold the old words of 17. Not run.
- Registers that name the old words are not edited: tests/lint/presumedThings.widened.register.json holds the old line of 16.

### Open questions, with advice

- Where a person was born and who is married to whom turn round after a change of size, road, name or neighbours. Advice: keep both in the record at the first change. That is new, so it is the owner's.
- "What changes" (25, 26): src/components/townPages/toldWhole.js is held by r2-after. Advice: after the join.
- 20: r2-force's field. 18: leave it.

### Words of the chair that stand nowhere else on this lane

- No pull request, ever. Plain pushes to this lane alone, with the hooks. Never master, never forced.
- Nine test files are closed to every tool, a search included: tests/edgeFunctions/{autoReloadLifetime,autoReloadWebhookRace,checkoutAsyncPaymentFailure,sessionGateCensus,edgeClientIp}.test.js, tests/lint/negativeAssertionAnchor.walker.test.js, tests/security/{edgeLogRedaction,migrations100to102AccessGates.pglite}.test.js, tests/docs/abuse-model-paths.test.js.
- Every fault is a class until proven otherwise. Words are cured, not figures; no draw moves; no row, heading, page or feature is new. What a maker wrote is never touched. The dark look, the torn edges, the vellum, src/components/map, src/data/powerSays and src/data/samples are left alone; src/pdf belongs to three other lanes.
- Of anything withheld from a reader the record says "the reader's face" and no more. Such a find is cured first of all.
- The number of tests/property/espionageRiderDormancyFence.test.js never moves. No test is deleted, skipped or weakened.
- New words are short and plain, British with -ize, curly quotation marks, no long dash, under twenty-five words, and stand here letter for letter.
- Each class ends with its sweep (tests/domain/coherence/round3Copies*.test.js, under a minute a file), red on the start commit.
- The list's commit begins "R3 COPIES LIST:", the last "R3 COPIES END:". Then the second chair's board on lane/reads-2026-12-26 is watched until the row says CLEARED or SENT BACK. This lane has not come so far.

## For the owner

1. "Everyone else", the last heading of People on the reader's face, stands for the two that stood there. The maker's page keeps its own.
2. In the export a maker's own words on an income, a kind of crime, a constraint and the recent conflict now print. A constraint takes a line of its own.
3. "No rumours at present." on the reader's face is the owner's sentence and was left.
4. The search inside a dossier does not find an income, a supply chain, a resource or a threat. A new reach.
5. The memory of births and marriages, above.

## Every new sentence

1. "Everyone else" [People, the reader's face; peopleView.js]
2. "Everyone who comes by road comes through the gates." [Defence, the reader's face; hiddenHouseClauses.js; the words stood already]
3. "Everyone who comes by road comes in by the gates, where the guard sees them." [as 2]
4. "One source of income carries {settlement}, and nothing else comes near it." [Economics; DS-ECO-12, line 5]
5. "The settlement is under siege. Little or no trade gets through now." [Overview; coherenceNotePrinted.js]
6. "Magic without arcane houses" [Outlook, the name of two rows; outlookShown.js]
7. "A {size} is too small for an arcane house." [Outlook]
8. "magic is hard to buy here." [Outlook, the impact of 7]
9. "No arcane house stands here." [Outlook]
10. "No one holds a firm grip on the leadership, and those who would take it have not won it yet" [Overview, History; linesSaidAnew.js]
11. "Rival claimants, none of whom has won" [the sides of 10]
