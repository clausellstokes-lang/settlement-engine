# Round 3, the crises: where this lane stands

Lane: lane/r3-crises-2026-12-26, cut from the joined copy at 9211ccf9. No pull request, by the order.
Field: the five crises no round had read (recently_betrayed, infiltrated, insurgency, slave_revolt, wartime), two crises at once, and a crisis taken away again.

## STOPPED 08:32 UTC, 2026-12-26, at commit 9bacc8db43

The chair paused all work on contradictions until the site is open. The lane has NOT ended and is not proved; nothing of it goes into the release. The commit that adds this section changes this page alone. Whoever goes on needs this file, crises.md beside it, and docs/chair/2026-12-25/round-2/ORDER.md.
The owner's line binds this lane: what somebody meets who forges with the button, reads and makes one change or two is cured; the rest stands under "Left for after the opening". No new search.

### Done and proved
- The cures of classes 1 to 43. The newest head of the joined copy, b2d019e5, is merged in.
- The three sweep files are green at 9bacc8db43. On 9211ccf979 each of the forty questions they hold is red in at least one of the three. Run them: `npx vitest run --maxWorkers=2 tests/domain/coherence/round3Crises`. Each file takes under a minute.
- Question 18 was asked too widely and is set right: rounds that were changed are walked still, so a night watch stands beside them; it is denied only by patrols that have stopped. The sweep of changed settlements is two files now, round3CrisesChanged.test.js (a crisis laid on) and round3CrisesTaken.test.js (one taken away); no birth and no question was dropped.
- Types, strict types and lint: green at 9bacc8db43 (the push hook).
- The two finds of other readers were asked in a run and fall outside the owner's line (see "Left for after the opening", 1 and 2).

### Half done: the named tests
395 test files, the ones that name a touched file with the folders tests/domain/coherence and tests/domain/townEdit, were cut into eight parts. ONE part, 49 files, came to its end. Of the other seven NO RESULT IS KNOWN. The list is made anew by searching tests for the names of the files in `git diff --name-only b2d019e5 HEAD -- src` (leave out the nine closed files). A part takes ten minutes and more with one worker.

### Red, and why
Of the part that ended, over the joined copy b2d019e5:
1. OURS, A TRUE FAULT, NOT CURED: tests/build/engineChunkLazy.test.js, "the law is out of vite's own eager first-paint derivation". src/domain/crisis/crisisHooks.js takes rowMarkText from src/domain/display/crisisStoppedRow.js (class 11, a stopped house is passed over), and that file takes in src/domain/fortune/fortuneLaw.js, so the law loads with the first page. With that one import out the test is green. Cure: ask for a stopped house without that import, or let the caller hand it in; then run the sweeps, for question 10 holds class 11.
2. OURS, THE GROUND CHANGED ON PURPOSE: tests/domain/crisisPage.test.js, R1 C, still holds "one of a power that loses by the crisis"; the sentence is now "one of a power that the crisis hits" (class 31; "New words", 15). Set the test to it, the reason in one line.
3. OURS, THE GROUND CHANGED ON PURPOSE: tests/domain/dailyLifeNewLines.test.js (a), the lines N31 and N34 of the gathering places have an exclusion more, for an outbreak and a slave revolt (class 27). Set the two rows, the reason in one line.
4. NOT OURS: tests/domain/editWorldFactResources.test.js, A2 and A6, red on the joined copy too.

### Open
- Not asked at all: tests/property/espionageRiderDormancyFence.test.js, the recorded settlements and view models, the build, boot-smoke, the lists that only shrink.
- What comes next, in this order: reds 1 to 3; the fence; the seven parts, two workers, their reds over the joined copy; the newest head of the joined copy and the sweeps again; build, boot-smoke, types, strict types, lint; the end commit, "R3 CRISES END:".

### After the join: THEIRS
Six questions of tests/helpers/round3CrisesFaults.js (3, 12, 35, 37, 38, 40) are counted by nobody here, because other lanes cure their classes. When those lanes are joined: set `THEIRS = Object.freeze([])`, run `npx vitest run --maxWorkers=2 tests/domain/coherence/round3Crises`, and a question that is red then is open again. 35 stays in the list (below, 3).

## Left for after the opening
1. A revolt laid on a settlement under an insurgency gives the insurgency's power another name, and its person leaves with the old one; when the revolt is taken away the power is back and nobody is named for it. No line denies another. Root: src/domain/townEdit/houseCrisis.js, the faces of powers that a crisis raises are made when one is laid on alone.
2. After an occupation is laid and lifted the notable connection on Overview may be another one than before. It is a true tie of the same settlement. The memory would be new.
3. The pressure line of an occupation can name the old government wrongly (question 35). Seldom; its root was not found. Look first at src/generators/narrativeGenerator.js :: townsRulersOf.
4. src/data/powerSays has lines that contradict a betrayal without a known culprit and an infiltration nobody knows of (crises.md, "After the join"). Left alone by the order.
5. The claimants of an empty seat and the creditor's agent stay when their crisis is taken away: decided, they are members of a standing power.

## What stands
- crises.mjs beside this file forges sixteen settlements of the field and changes twelve of them. Their pages were read, one reader each.
- crises.md beside this file: the classes, their roots, the cures meant.
- THE CURES of classes 1 to 43 are laid, but for the ones named under "Left".
- THE SWEEPS: tests/domain/coherence/round3Crises.test.js (births under each of the five and under eight pairs), round3CrisesChanged.test.js (a crisis laid on, and a second one) and round3CrisesTaken.test.js (the first or the second of two taken away). The questions, one a class, stand in tests/helpers/round3CrisesFaults.js; their numbers are the helper's own, not the list's. Red on 9211ccf9, green here. The helper also counts six classes that a lane still at work cures (THEIRS), which the sweeps leave to that lane.

## Where each cure stands
- The crisis page, its cast and its hooks: src/domain/crisis/{crisisCast,crisisPage,crisisHooks}.js. The record's words stay the keys; what is printed for them stands beside them.
- The notes of two crises: src/data/stressTypes.js :: STRESS_TYPE_PRINT_SIBLINGS, read at the print alone.
- The arrival, the pressure and the order line: src/domain/display/crisisLinesHere.js, asked where the pages print them.
- The defence lines: src/domain/display/stateProse/defenceLineDisqualifiers.js, its facts in src/domain/display/defenceTruths.js. The rounds after a betrayal: src/generators/safetyLineTruth.js.
- The seat: src/domain/seat/{whyThisGovernment,seatState}.js, seatLineDisqualifiers.js, governanceAccount.js, stabilityWords.js, tieLineShown.js.
- History: historyBesideItself.js, historyShown.js, tensionOfToday.js. Daily life: src/data/dailyLife/{unspokenTopics,gatheringPlaces,dawnWork,commonerResentmentsDm}.js.
- People: src/domain/people/linesThatFit.js, src/domain/voices/roots.js, npcInteriorityRead.js.
- A crisis taken away: src/domain/townEdit/{houseCrisis,goneWords}.js.

## Left
- "Left for after the opening", above, and whatever stands under "After the join, or not this lane's" in crises.md.

## New words
1. "Food is short already, and every newcomer has to be fed. There will not be work for everyone, and some newcomers will steal." Crisis and Overview, the newcomers beside a famine or a siege; the second sentence stood.
2. "No one can earn a normal living while the famine lasts, and what coin people still have goes on food." Crisis, a famine beside a war, a debt or an occupation.
3. "People are afraid, and more is spent on defence." Crisis, the raids beside a siege; the first half of the old line is gone.
4. "Taxes are disputed, and some households no longer pay at all. Only force keeps the government going." Crisis, a rising beside an occupation; the first sentence stood.
5. "... has grown bolder: beasts go missing from the fields, and ..." Crisis, the account of the raids beside a siege; the forge's own words where nothing is brought in.
6. "The opposition to {seat} in {place} is patient. It keeps to the rules where it can, and it means to take the settlement over whole." Overview, the pressure of a rising; "It is not far off." stands after it.
7. "Some of those who defy the government are armed. Patrols have changed their routes, and nobody is sure whose side a neighbour is on." Defence, public order; in a small place without the patrols.
8. "{place}'s gate stands open. Further in ..." Overview, the arrival; "and unmanned" is gone where a guard stands.
9. "From the gate of {place} you can see the market, deserted and ringed by guards. Chains lie on the ground, but nobody is in them." Overview, the arrival in a slave revolt.
10. "Many of {place}'s young men have left. Much of the work at the stalls and in the fields falls to the old, the very young and the women, and ..." Overview, the arrival in a war that took a third of them.
11. "Sooner or later they will have to bargain, and neither will say so first." Overview, the pressure of a slave revolt.
12. "Whoever has food is listened to now." Defence, public order in a famine.
13. "it already carries more weight than whoever holds the seat", "they already carry ...", "it holds what the crisis makes scarce", "they hold ..." Crisis, the stakes; the subject is new.
14. "the outsiders are using it", "the outsiders are using them". Crisis, the stakes of an infiltration.
15. "the one with the least say in a power that the crisis hits", "the only one named here of their own power, which the crisis hits", "one of a power that the crisis hits". Crisis, Plot hooks.
16. "a merchant, while the right to the seat is in dispute", "a member of a power that lives by trade, while the right to the seat is in dispute". The same.
17. "The {crisis} is aimed at {name}, who holds the seat." Plot hooks; "it" was the subject.
18. "In the {crisis}, the defence rests on the {house}, and no one is named to lead it." Plot hooks.
19. "... if they give way ..." Plot hooks, of houses that are many.
20. "The {force} has changed its rounds since the betrayal." and "have changed their". Defence, the guard; "is well paid and well equipped, but" may stand before it.
21. "(beasts and raiders in the country around)" after the word for stability. Overview, Power.
22. "The {event} is the one great event in its past, and travellers remember the place kindly". The headline, in a young place or under a rising.
23. "Since the {event} the local clergy have been careful to put everything in writing". The headline, where the clergy govern.
24. "{The force} still answers to {the seat}, but while the war lasts the crown's orders come first." Power, the tie of the two.
25. "Whether those in charge have any right to rule is argued openly here, but never with outsiders." Daily life.
26. "People argue about the present rulers among themselves, and change the subject when an outsider joins in." Daily life.
27. "An outsider who takes a side over who has the right to rule here is not thanked for it." Daily life.
28. "People do not talk openly about what the place is short of, least of all with outsiders." Daily life.
29. "People argue in private over what to do if the war reaches them." Daily life.
30. "The enemy stands outside, and the people are divided over whether to hold out, bargain or give in". History and Overview, a tension under a siege.
31. "What was feared has happened, and the people are divided over whether to resist, bargain or lie low". The same, under an occupation.
32. "they approve every decision of weight, or undo it". Power, the Occupiers' entry.
33. "held the seat", "kept the seat", "was appointed to the seat", "was trusted to decide", "One old family led". Power, why this government, while the seat is empty.

## For the owner
1. Who stirs a crisis, who gains by it and who wavers may be another person than before, in a settlement forged from now on: whoever holds the seat gains nothing by the seat's weakness, and neither the ruler nor an occupier's officer wavers. No draw moves.
2. Everybody whom an infiltration brings leaves with it, as the inquiry's leader and the newcomers' speaker already do. Two more kinds stay as they were, by the rule that a member of a standing power is that power's own: the claimants whom an empty seat brings stay as lords, and the creditor's agent as a merchant. If they too should leave when the crisis is taken away, say so.

## Red, and why
See STOPPED, at the head.
