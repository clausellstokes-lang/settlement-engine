# WHAT CHANGES: STATE (lane/what-changes-2026-12-25, from e604dbd5)

The order: every page that adds or edits something says at the right what follows from it, people first.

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
- "Change powers" keeps its column as it is, by the order: it says nothing before a choice, and nothing of a name typed.

## WHAT IS NEXT

1. One fresh reader breaks it; what it finds is cured. 2. Lint, the type gates, the named tests, the last push.

## EVERY PAGE THAT ADDS, EDITS, REMOVES OR RENAMES

Pages of the dossier with the column (what each had at the start; all have it whole now, but "Change powers", see above):

| Page | File | At the right at the start |
| --- | --- | --- |
| Change institutions, crises, trade goods | townPages/TownAddingPage.jsx | "What changes", whole |
| Change settlement | townPages/TownPlacePage.jsx | "What changes", whole |
| Change resources | townPages/TownResourcesPage.jsx | "What changes", whole |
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
  conflict deleted; a backing): the lines are exactly what a second reader finds in the stored fields, which shares no code of the column (tests/helpers/whatChangesRead.js). An NPC added and
  deleted again leaves the ties, places, powers, institutions and crises as they stood. The settlement the page was opened on is never written.
- tests/ui/whatChangesPages.test.jsx: the pages: before a choice, before "Add", nothing asked while letters follow, a refusal, what the mouse is on, a tap, rumours, backing, an event's name.
- Run: sh scripts/gate-mutex.sh is asked for by GATE_MUTEX_TIER=shared: GATE_MUTEX_TIER=shared sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 tests/ui/whatChangesFollows.test.js tests/ui/whatChangesPages.test.jsx

## WHAT A CHANGE DOES THAT THE COLUMN DOES NOT TELL

Counted over 36 settlements of six sizes and 1269 changes (a change may do several):

1. The words of a tie: 228. The column tells the two and the kind; a tie that keeps both may take other words. Its strength, which no page prints by itself: 129.
2. The Relationships page's lead (the prominent tie): 72. The Overview's pressure sentence: 16. Both follow a tie or a name that is told.
3. What lies under a want (its family, its target), under a secret (its stakes, printed on the card: 169) and under how they deal: the column names the part.
4. A person's band of importance: 79, and their structural rank: 78. Both are read off the place in a power, which is told.
5. The stakes of a crisis for a power, and a part of it that nobody has: 11.
6. Who a person answers to in secret: 3. Where it is lost, "What is left" says so, as before.
7. The hold of the criminals on the hall: 1.
8. The record's own bookkeeping (counters, marks of who chose a tie, points carried): on every add and many ties. No page prints it.

## HOW LONG IT TAKES

The reading of what follows, a metropolis: the middle 23 ms, the longest 50 ms; a town 1 ms. The door itself on a metropolis: the middle 10 ms, the longest 49 ms. Nothing is worked while
letters follow one another (0.7 seconds of rest, or the line left); a slider's own move is drawn first and the column after it.

## WHAT WAS SEEN (Chromium, 1440 by 900 and 390 by 844)

- An NPC added (before a choice, a name found with the mouse on it, foretold, added), one edited (a tie chosen, then "Delete"), a rumour added and edited, a backing moved, the words of a past, a conflict
  given another kind and deleted. Nothing cut off, nothing overlapping, no page wider than the window. The column stands at the same place and measure on all of them; the longest (a deletion,
  783 px) scrolls on its own at 1440 by 900.
- At a phone's width the site opens none of these pages to a maker (its own rule). They were looked at there with that rule put aside: the column stands over the lines, whole.

## RED AND WHY

- tests/ui/suggestionTallyTownPages.test.jsx, "who rules and by what government": past its 60 seconds on this machine; the same on the start commit. Old.

## EVERY NEW SENTENCE FOR A READER

All under "What changes". Words in braces are values of the record.

1. "New ties" (label; NPC, tie, conflict, deletion)
2. "Ended ties" (label)
3. "New conflicts" (label)
4. "Ended conflicts" (label)
5. "NPCs in an institution" (label)
6. "Places in the powers" (label)
7. "The new name is also on" (label; a past event given another name, then the pages: "NPCs, Rumours")
8. "{NPC} and {NPC}: {kind of tie}"
9. "{power} against {power}: {what it is about}"
10. "{institution}: from {n} to {n}" (under 5)
11. "{NPC}: first of {power}" ("second", "third", "a member"); several parted by "; "
12. "{NPC}: third of {power}, now a member"
13. "{NPC}: no longer first of {power}"
14. "{power}: unity rises" (under "Powers")
15. "{power}: unity falls"
16. "{part in a crisis}: {name}, now {name}" (under the crisis's name; the parts as the Crisis page has them; "now nobody")
17. "{institution}: held by {NPC}, now {NPC}" (under the crisis's name)
18. "{NPC}: Wants now, Secret, Hook" (under "Added", "Changed", "Removed": the parts of a card in one line, where each had its own)

Words that stood already and stand in new places: "Nothing changes yet.", "Nothing else changes.", "Working out what changes...", "Nothing changes among the powers." (NPC, tie, conflict), "Added", "Changed",
"Removed", "Powers", "Rumour", "Heard at", "NPCs", "Nowhere in particular", and the names of the fields.

For the chair: the head of unity.js says nothing of a power's unity is printed. Lines 14 and 15 print that it rose or fell, by this order; no number is printed.
