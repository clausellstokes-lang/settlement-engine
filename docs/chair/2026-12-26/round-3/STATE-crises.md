# Round 3, the crises: where this lane stands

Lane: lane/r3-crises-2026-12-26, cut from the joined copy at 9211ccf9. No pull request, by the order.
Field: the five crises no round had read (recently_betrayed, infiltrated, insurgency, slave_revolt, wartime), two crises at once, and a crisis taken away again.

## STOPPED 07:25 UTC, 2026-12-26

All work was stopped by the chair. Whoever goes on needs only this file, crises.md beside it, and docs/chair/2026-12-25/round-2/ORDER.md.

### Finished and proved
- The reading, the list (crises.md) and crises.mjs, which forges and changes the settlements that were read.
- The cures of classes 1 to 43, at commits 53b9e60538 and ff4ced4aa5; the joined copy is in at its head 096f81229c.
- Their sweeps, tests/domain/coherence/round3Crises.test.js and round3CrisesChanged.test.js: written red on 9211ccf9 and green here for the helper's questions 1 to 40. Types, strict types and lint: green at ff4ced4aa5 (the push hook).
- Compared with the start commit on seven of the settlements that were read, the stored record moved in the words of a tie (class 19) and in nothing else. That is a look at seven, no proof.

### Half done
1. The questions 41 to 46 in tests/helpers/round3CrisesFaults.js and the births added for them at the end of TOWNS in round3Crises.test.js were run by hand, by a script outside the repository, and not yet as the test files. Run both files again on this head and on 9211ccf9: `npx vitest run --maxWorkers=2 tests/domain/coherence/round3`.
2. The named tests of the touched files against the start commit: started twice, never finished (the machine ran out of memory with a type check beside three workers). NO RESULT IS KNOWN. Expect reds where a test holds an old sentence letter for letter; "New words" below says each new one.
3. Not asked at all yet: tests/property/espionageRiderDormancyFence.test.js, the recorded settlements and view models, the build, boot-smoke, the ring check, the lists that only shrink.
4. The time of each sweep file alone (it must stay under a minute; two at once beside other work took longer).

### What was to come next, in this order
1. Point 1 and the fence. 2. The named tests in eight parts, two workers, nothing beside them; then the red files over 9211ccf9 in a second worktree. 3. Set the tests whose ground was changed on purpose to the new sentence, with one line of reason. 4. Fetch and merge the newest head of lane/join-7-2026-12-25, run the sweeps again. 5. Build, boot-smoke. 6. The end commit, "R3 CRISES END:".

### Red, and why
Nothing is known to be red. That is because the named tests have not been read, not because they are green.

### Open questions, each with advice
- The claimants of an empty seat and the creditor's agent stay when their crisis is taken away (see "For the owner", 2). Advice: let them stay; they are members of a standing power by the rule in src/generators/people/crisisPeople.js.
- src/data/powerSays has lines that contradict a betrayal without a known culprit and an infiltration nobody knows of (crises.md, "After the join"). The order leaves that folder alone. Advice: ask the owner, for a reader meets them on the Power page.
- The six questions in THEIRS (the helper) wait for other lanes. Advice: when those lanes are joined, empty THEIRS and run the sweeps; a question that is red then is open again.
- An occupation laid on a settlement can name the old government wrongly in the pressure line (question 35). Seldom, and its root was not found. Look first at src/generators/narrativeGenerator.js :: townsRulersOf.

### The chair's words for this lane that stand nowhere else on it
- The second half: merge the joined copy's newest head before the last run, and again before the end; what the other lanes cured falls off the list. A class whose root lies in a file that a lane still at work holds waits under "After the join", unless the cure is one line there.
- Musts first: a line that is plainly false, a page that breaks, a maker's word that is lost, a contradiction a reader meets on the first pages.
- Each class ends with its sweep over fresh births and changed settlements, under a minute a file, red on the start commit.
- src/pdf is being given a new look by three other lanes: a fault that stands only in the book goes into the list and is not cured here.
- Words are cured, not figures; no draw moves; nothing new is built. What is more than words stands under "For the owner".
- The last commit begins "R3 CRISES END:". The closing message has at most 30 lines: first what is still wrong, then the classes with their share before and after, which stand there and nowhere on the lane. After it a second chair reads the lane: docs/chair/2026-12-26/reads/BOARD.md on lane/reads-2026-12-26.

## What stands
- crises.mjs beside this file forges sixteen settlements of the field and changes twelve of them. Their pages were read, one reader each.
- crises.md beside this file: the classes, their roots, the cures meant.
- THE CURES of classes 1 to 43 are laid, but for the ones named under "Left".
- THE SWEEPS: tests/domain/coherence/round3Crises.test.js (births under each of the five and under eight pairs) and round3CrisesChanged.test.js (a crisis laid on, a second one, and the first or the second of two taken away). The questions, one a class, stand in tests/helpers/round3CrisesFaults.js; their numbers are the helper's own, not the list's. Red on 9211ccf9, green here. The helper also counts six classes that a lane still at work cures (THEIRS), which the sweeps leave to that lane.

## Where each cure stands
- The crisis page, its cast and its hooks: src/domain/crisis/{crisisCast,crisisPage,crisisHooks}.js. The record's words stay the keys; what is printed for them stands beside them.
- The notes of two crises: src/data/stressTypes.js :: STRESS_TYPE_PRINT_SIBLINGS, read at the print alone.
- The arrival, the pressure and the order line: src/domain/display/crisisLinesHere.js, asked where the pages print them.
- The defence lines: src/domain/display/stateProse/defenceLineDisqualifiers.js, its facts in src/domain/display/defenceTruths.js. The rounds after a betrayal: src/generators/safetyLineTruth.js.
- The seat: src/domain/seat/{whyThisGovernment,seatState}.js, seatLineDisqualifiers.js, governanceAccount.js, stabilityWords.js, tieLineShown.js.
- History: historyBesideItself.js, historyShown.js, tensionOfToday.js. Daily life: src/data/dailyLife/{unspokenTopics,gatheringPlaces,dawnWork,commonerResentmentsDm}.js.
- People: src/domain/people/linesThatFit.js, src/domain/voices/roots.js, npcInteriorityRead.js.
- A crisis taken away: src/domain/townEdit/{houseCrisis,goneWords}.js.

## What is next
- The named tests against the start commit; the newest head of the joined copy; the last run.

## Left
- Whatever stands under "After the join, or not this lane's" in crises.md.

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
