# WHAT CHANGES: STATE (lane/what-changes-2026-12-25, from e604dbd5)

The order: every page that adds or edits something says at the right what follows from it, people first.

## THE SECOND ORDER

A second reader and a doubter read the lane at 3aa6058e; the chair sent eight points. All eight are cured. All are held by tests but one part of 3: an event's name in its 0.7 seconds.

1. "Change institutions", the crises, the trade goods, the settlement and the resources did not tell what follows among the NPCs and the powers. This file called those pages "whole", which was not true: they
   told what came and went, who ruled and the prices, and no tie, conflict, place or power. They tell all of it now, through one door for every page (townPages/toldWhole.js), and nothing twice.
2. "Change powers" tells the same under what it told, and "Nothing changes yet." before a choice. That page is closed on the site (powersPageOpen.js); it was looked at with the line opened in the browser alone.
3. From the first letter until the answer the column says "Working out what changes...", with no older line under it: the rumour's page, "Add NPC", an NPC's page, a typed number of people, an event's name.
   Where a name is pressed (institutions, crises, goods, resources, a size), a second press keeps the lines of the first under that line until its answer, as it did before.
4. A name put back is no change, in a settlement with a neighbour too.
5. A tie of the same two and the same kind that is told in other words stands under "Changed ties".
6. "Anna Voss" is not named where only "Anna Voss the Younger" stands (townEdit/namesStanding.js).
7. The labels are shorter: see the sentences 5, 6, 7 and 10.
8. The two tests: the reason beside the 19, and the exact line on an NPC's page.

The chair's answers: "unity rises" and "unity falls" stay. A hidden power is not told of, on whichever side of the change it is hidden. An NPC's new name that moves other pages is told under "Also renamed on".

Found while the proof was made wider, and cured: a power that another size calls otherwise (Gentry, Manor) was told as one that goes and one that comes; it is one power, "Gentry, now Manor", told once.

## WHAT STANDS

- src/components/townPages/followsTold.js: the one reading. Two settlements (as it stands, as the change leaves it, both from the one door) are read by the pages' own readers and held
  against each other: the cards, the ties, the conflicts, how many NPCs an institution has, the places in the powers, the powers' figures (the projection of "Backs"), their unity
  (the forge's own measure, src/generators/people/unity.js), and who has a part in a crisis. No new formula. WhatChanges.jsx draws it between the rulers and what comes and goes besides.
- An NPC's page (TownPersonPage.jsx): adding, editing and deleting. A new NPC is told BEFORE "Add" is pressed, 0.7 seconds after the last letter, and "Add" takes the very answer that was
  told (useForetold.js over useAsked.js). An institution left without an NPC is told once, by the number.
- A rumour's page (TownRumoursPage.jsx, rumourTold.js): added, changed or removed; where it is heard; the NPCs and powers it names; "Nothing else changes."
- Who an institution backs (TownBacksPage.jsx): the same column as the rest, the projection in it, with whatever else moves.
- The pages of a part's words (editKit/EditingPage.jsx): which of the words change; for a tie or a conflict the choice and what follows; for a deletion what goes; for another name of a past
  event the pages that will say it (partTold.js). It stood under the choices at the left; it stands at the right now.
- Over "What changes": what the mouse is on (nameTold.js): a found NPC, institution or power, and on "Backs" the power of a slider. Gone when it has left. A tap leaves what was tapped.
- "Change powers": the rulers, the government and the legitimacy as before; under them a name typed for a power or a government ("Names"), and what follows.
- The pages that add a thing (institutions, crises, goods, a settlement, resources): whoever comes with it stands under "Also added", with the parts of their card, and has no second heading.

## WHAT IS NEXT

Nothing of the two orders is left. For the chair to say: the controls of the second table below, and the points under FOR THE CHAIR.

## THE BREAKER

(Of the first order. The second had none: its readers were the chair's.) One fresh reader looked twice at settlements of its own. First look, 15 points: 12 cured (a line that said nothing changes among the powers under lines that said they did; a refusal that outlived its lines; a
rumour's powers, and an NPC it does not name; a new name read as a new person; two names for one person; the same fact twice, three kinds; two ends exchanged; names the mouse is on that told nothing; a change
put back; a crisis's hook; an event's name told too soon). Second look: all twelve gone or told truly, five leftovers, all cured (the older words over a constraint; a name that begins another's; the ruler's and
the crisis's line after a new name; two refusals). The five were proved by tests and not looked at a third time, the order being for two looks. Left: two under FOR THE CHAIR.
A SLIP TO KNOW OF: in its first look one call of the reader lost its file name, and the whole suite ran for about two minutes in a worktree of its own, the nine closed files among it. It stopped it, says it read
nothing of them, and cannot prove that none was started. Nothing was kept but its log, which names none of them. Every later run named its file.

## EVERY PAGE THAT ADDS, EDITS, REMOVES OR RENAMES

Pages of the dossier with the column (what each had at the start; all have the one column now):

| Page | File | At the right at the start |
| --- | --- | --- |
| Change institutions, crises, trade goods | townPages/TownAddingPage.jsx | what came and went, who rules, prices; no tie, conflict, place or power |
| Change settlement | townPages/TownPlacePage.jsx | what came and went, who rules, prices; no tie, conflict, place or power |
| Change resources | townPages/TownResourcesPage.jsx | what came and went, who rules, prices; no tie, conflict, place or power |
| Change powers | townPages/TownPowersPage.jsx | "What changes" for a ruler and a government; nothing before a choice |
| Add NPC, an NPC's page | townPages/TownPersonPage.jsx | after a step the card's own fields; nothing before a choice |
| Add rumour, a rumour's page | townPages/TownRumoursPage.jsx | refusals alone |
| Who an institution backs | townPages/TownBacksPage.jsx | the powers' figures once a slider moved; nothing before |
| A past event, a tension (words, and the whole deleted) | editKit/EditingPage.jsx | nothing; a deletion's "What changes" at the left, under "Delete" |
| A tie, a conflict (who, what kind, words, the whole deleted) | editKit/EditingPage.jsx | nothing; "What changes" at the left, under the kinds |
| The words of: founding, arrival scene, origin, pressure, character line, a power, the recent conflict, a tie between powers, the guard, order, a crime, an income, a hook of the Outlook or of Defence | editKit/EditingPage.jsx | nothing |

Controls in one line or on pages with no right column, left as they are, for the chair to say:

| Control | File | What it tells today |
| --- | --- | --- |
| The settlement's name in the black bar | organic/DossierBar.jsx | nothing ("Change settlement" has the same name with the column) |
| DM notes, campaign context | new/tabs/NotesTab.jsx | what the context is used for |
| The eyes of a card, a secret, a rumour | editKit/PartMarks.jsx, new/tabs/RumourEye.jsx | "Hide", "Show" |
| Versions: take a snapshot, name it, restore one | settlement/VersionsTab.jsx, VersionPreview.jsx | what Restore brings back |
| Sharing, its title, summary, description, cover; comments | gallery/MakerSharing.jsx, GalleryComments.jsx | a line at each |
| Narration: begin, again, remove | organic/DossierRail.jsx | a question with what goes |
| Undo, Redo | lastChange/useUndoLine.js | the page of the change |
| The settlement deleted, its campaign | settlements/SettlementCard.jsx, BulkActionBar.jsx | a question with what goes; the campaign nothing |

Before it is saved a draft has two dice (all NPCs, the history), which tell what came and went after the press. Everything else that edits stands in the code and is reached from no page.

## THE PROOF

- tests/ui/whatChangesFollows.test.js: 66 settlements, 11 of each of the six sizes, 24 under a crisis, at least 6 of them occupied. For each, every kind of change the pages can make (an NPC added with
  and without an institution and in own words, deleted, each part of a card, own words, a name, a tie chosen and taken away; a tie's kind, its end, the tie deleted; a conflict's kind, the
  conflict deleted; a backing; an institution added and removed, a crisis added and removed, another size): the lines are exactly what a second reader finds in the stored fields, which shares no code of
  the column (tests/helpers/whatChangesRead.js). It asks the site's own readers which of two wants that cross is printed, how an NPC deals under a siege, and which power another size calls
  otherwise. An NPC added and deleted again leaves the ties, places, powers, institutions and crises as they stood; whoever is renamed, a ruler too, is told on their card alone. Nothing is
  written on the settlement the page was opened on.
- tests/ui/whatChangesPages.test.jsx: the pages: before a choice, before "Add", nothing asked while letters follow and one steady line, a refusal and its end, a new name and then "Delete", a name put back with
  and without a neighbour, what the mouse is on, a tap, rumours, backing, an event's name; an institution that brings an NPC, a crisis that moves a conflict; a tie in other words, a hidden
  power, a longer name.
- Run: sh scripts/gate-mutex.sh is asked for by GATE_MUTEX_TIER=shared: GATE_MUTEX_TIER=shared sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 tests/ui/whatChangesFollows.test.js tests/ui/whatChangesPages.test.jsx

## WHAT A CHANGE DOES THAT THE COLUMN DOES NOT TELL

Counted over 18 settlements of six sizes and 832 changes (a change may do several):

1. With an institution, a crisis or another size, the settlement's own figures and words: the income, the food, the prosperity and the state of the economy, the defence, what each power is said to be, the
   recent conflict, the arrival scene, the Overview's pressure sentence. Nearly every crisis and every other size moves most of these. The column tells the goods, the services, the prices and the powers.
2. The words of a tie between two who both stay are told as "Changed ties" by the two and the kind, not by the words. Its strength, which no page prints by itself, is not told.
3. The Relationships page's lead (the prominent tie). It follows a tie or a name that is told.
4. What lies under a want (its family, its target), under a secret (its stakes) and under how they deal: the column names the part.
5. A person's band of importance and their structural rank. Both are read off the place in a power, which is told.
6. The ties between the powers (Power page: easing or growing) where a conflict or an influence moves.
7. A part of a crisis that nobody has, by its reason; who has a part in a crisis that is only now laid, or that goes. The history's character line and notes when some past events are deleted.
8. Who a person answers to in secret. Where it is lost, "What is left" says so, as before.
9. The hold of the criminals on the hall.
10. The record's own bookkeeping (counters, marks of who chose a tie, points carried). No page prints it.

## HOW LONG IT TAKES

The reading of what follows, a metropolis, 367 changes on a busy machine: the middle 25 ms, 19 of 20 under 48 ms, the longest 59 ms; a town 7 ms. The door itself on a metropolis: the middle 16 ms, another size
up to 1.3 seconds. Nothing is worked while
letters follow one another (0.7 seconds of rest, or the line left); a slider's own move is drawn first and the column after it.

## WHAT WAS SEEN (Chromium, 1440 by 900, 768 by 1024 and 390 by 844)

- Institutions, crises, trade goods, the settlement, the resources and the powers, each before a choice and after one; an NPC added (before a choice, with the mouse on a name, foretold, added), one edited (a tie
  chosen, then "Delete"), a rumour added and edited. Nothing cut off, nothing overlapping, no page wider than the window. A long column scrolls on its own at 1440 and at 768; at 390 it stands
  over the list, whole. In the first order, at 1440 and 390: a backing moved, the words of a past, a conflict given another kind and deleted.
- At a phone's width the site opens none of these pages to a maker (its own rule). They were looked at there with that rule put aside: the column stands over the lines, whole.

## RED AND WHY

Run by name: all of tests/lint and tests/architecture but the closed file, all tests/ui/town*, and every other test that names these pages (130 files); all of it again for the second order, with the tests of removing and
renaming. Every red is one the start commit has too, by name. New reds of this lane were five inventories that count readers; the column is written into each with its reason (goalPrintSites, houseDescReader, houseDescReadCensus, editTabsNpcsSecretEye,
editTabsNpcsWordsOneWay). houseDescReadCensus holds a total that the owner signs: it stands at 15, one reading having moved to townPages/houseDesc.js. Outside the walkers, old and red at the start:
suggestionTallyTownPages (the powers' page), powerEconomyFreshness, pairSave (one), pressesCountedDossier (one), pricesOnPages (two), offerStepsServed, priceMoves, readyTexts (one), rumourNames (one),
titleKeyDoor127 (one), chronicleEveryDoor.town (remove-institution). Not run: chronicleEveryDoor.metropolis.
The browser check e2e/town-backs-projection is set to the new column and green at both windows; it was run against the plain page server, for the forge's own server of these checks does not start
here (its bundle lacks applyTownChange), which this lane did not touch. It was run again for the second order. No other check under e2e was run to its end: one call without a file name began
them all and was stopped at the nineteenth.
tests/property/espionageRiderDormancyFence.test.js: green, its number unmoved. Nothing under src/generators was changed; under src/domain only townEdit/namesStanding.js (point 6).

## EVERY NEW SENTENCE FOR A READER

All under "What changes". Words in braces are values of the record.

1. "New ties" (label; NPC, tie, conflict, deletion)
2. "Ended ties" (label)
3. "New conflicts" (label)
4. "Ended conflicts" (label)
5. "Institutions" (label; was "NPCs in an institution")
6. "Places in powers" (label; was "Places in the powers")
7. "Also renamed on" (label; was "The new name is also on"; a past event or an NPC given another name, then the pages: "NPCs, Rumours")
8. "{NPC} and {NPC}: {kind of tie}"
9. "{power} against {power}: {what it is about}"
10. "{institution}: from {n} to {n} NPCs" (under 5; "from 2 to 1 NPC")
11. "{NPC}: first of {power}" ("second", "third", "a member"); several parted by "; "
12. "{NPC}: third of {power}, now a member"
13. "{NPC}: no longer first of {power}"
14. "{power}: unity rises" (under "Powers")
15. "{power}: unity falls"
16. "{part in a crisis}: {name}, now {name}" (under the crisis's name; the parts as the Crisis page has them; "now nobody")
17. "{institution}: held by {NPC}, now {NPC}" (under the crisis's name)
18. "{NPC}: Wants now, Secret, Hook" (under "Added", "Changed", "Removed": the parts of a card in one line, where each had its own)
19. "Changed ties" (label)
20. "Changed conflicts" (label)
21. "{NPC} and {NPC}: {kind of tie}, now {kind of tie}"; where the two changed places "{NPC} and {NPC}: {kind}, now {NPC} and {NPC}: {kind}"; the same of conflicts
22. "No power gains or loses influence." (under "Powers", where NPCs or conflicts move and no power's figure does)
23. "{crisis}: Hook, Stakes" (under "Changed")
24. "{power}, now {power}" (under "Powers"; a power that another size calls otherwise, where "Who rules" does not say it)
25. "{name}, now {name}" (under "Names" on "Change powers"; a name typed there)

All of 1 to 24 can stand now on the pages of institutions, crises, trade goods, the settlement, resources and powers too.

Words that stood already and stand in new places: "Nothing changes yet.", "Nothing else changes.", "Working out what changes...", "Added", "Changed",
"Removed", "Powers", "Rumour", "Heard at", "NPCs", "Nowhere in particular", and the names of the fields.

## FOR THE CHAIR

1. The head of unity.js says nothing of a power's unity is printed. Lines 14 and 15 print that it rose or fell, by this order; no number is printed.
2. Another size moves so much that the column is long: up to 214 lines for a city made a village, most of them powers that come or go, with their influence. It scrolls. Nothing was shortened, for no order says what to
   leave out.
3. On those same pages the income, the food, the prosperity and the defence move and are not told (the first point under WHAT A CHANGE DOES THAT THE COLUMN DOES NOT TELL). No order asks for them.
4. A power whose name holds a colon or a comma, by its maker's hand, makes line 12 hard to read.
5. The add of a person is blank by the door's own rule: it brings no tie, no want and no hook. So the column tells the institution, the places, the powers and their unity before "Add", and ties once one is chosen.
6. A rumour's powers are read from its words as they are written: "Military service is a curse." counts as naming the Military.
