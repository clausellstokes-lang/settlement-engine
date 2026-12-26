# STATE: round 2, persons, ties and voices that deny another page

## STOPPED 2026-12-26 07:22 UTC

For somebody who knows nothing of the work so far. The owner's stop reached this lane after its end line; nothing was under way.

- Finished and proved: all thirteen classes of persons.md, at 294b141953 (first line "R2 PERSONS END:"), pushed through the hook. "What stands" says how and where, class by class.
  Run on 294b141953 or on the same tree before it was committed: types, strict types, lint, the build, the boot smoke, both sweeps, tests/domain/people,
  espionageRiderDormancyFence, and the tests that the last merge touched.
  Run on f439e9a579 only, the merge before it: the long list of named tests under "What is red, and why", and the wider measurement of the classes.
  Between the two lie eight small commits of lane/join-7-2026-12-25 and one count in tests/lint/presumedThings.shared.mjs.
- Half done: nothing. No patch is laid by, and nothing of this lane is unpushed.
- Red, and why: see "What is red, and why". No red was found that is this lane's alone.
- The sweeps know the phrases listed in tests/helpers/round2Persons.js and no others. A slip said in other words would pass them.

Open questions, each with advice:

1. A to F under "More than words" wait for the owner. Advice: keep all six. F must stay: without the pins the built site did not start.
2. The lists that only shrink and the recorded settlements still hold the old state. Advice: close them once, on the joined copy, when every lane is in, and not on a lane.
3. If lane/join-7-2026-12-25 has moved past 9211ccf979: merge it, make the census anew (node scripts/wiring-census.mjs, then npm run gen:dossier-prose), and run both sweeps.
   Advice: look first at linesThatFit.js, historyShown.js and moodOfPlace.js, where every merge so far has met. Keep both sides' lines.
4. A saved settlement is told rightly on every page, and its stored words are not written over. Advice: leave it so.

Words of the chair that stood nowhere on this lane: finished lanes are read by a second chair, whose board was to be docs/chair/2026-12-26/reads/BOARD.md on
lane/reads-2026-12-26 (the file was not there when it was looked for). A lane that is sent back cures the points as classes and ends again; one that is cleared
is taken into the joined copy without more. No reading of this lane is known here.

Lane lane/r2-persons-2026-12-25. The list is persons.md beside this file; how to work is ORDER.md. lane/slips-people-2026-12-25 is merged in at its end,
and lane/join-7-2026-12-25 up to 9211ccf979 (the round of seven with it).

## What stands

- 1 cured: one function for what a rising asked for and one for how somebody took power (src/generators/historyTemplate.js :: demandsOf, methodOf), read by both writers.
  The tension of today reads every word of its own event back (src/data/historyData.js :: ownEventWords). At the print a stored "armed negotiation" is "armed coercion",
  and a tension told anew takes the event's words (src/domain/display/historyShown.js). The print knew the old sentences only where they said "town"; it knows them in a place of any size now.
- 4 cured: the three scenes as the chair gave them (src/data/narrativeData.js); a stored one is said so at the print (src/domain/display/moodOfPlace.js).
  What a war stops is read off the line of the paddocks (src/domain/facts/warReach.js): it knows the line as it is said now and as it was.
  Where no dog barks, no line of the same scene meets a dog, at the birth (src/generators/narrative/arrivalScene.js, no draw) and at the print.
- 7 cured: what stands beside the name already is not said again (src/domain/people/cardDoor.js :: saidBeside; peopleView.js and the older card, npcComponents.jsx).

- 2, 5, 10 cured: one entry at the end of TIE_LINE_ASKS (src/domain/people/linesThatFit.js), whose body is src/domain/people/tieBesideTheRest.js.
  Every line of every kind of tie was read and marked by its number. The kind of a tie stands. The money marks are src/data/people/secretsOfMoney.js.
- 2, the clerk's two lines: refuted. The reader of that rung (src/domain/people/patronage.js, hallOf) has said its first line alone since the
  words of 2026-12-25, and the first is true beside a friendly tie. The sweep holds that the other two are never said.
- 3 cured: src/domain/crisis/speakerOfTheSplit.js. FOR R2-AFTER, the one question: `blocOfTheSplitStands(settlement, card)`.
  The pages ask it at every print, so the record need not be written for them to be right. Under the law of the governments no split raises a
  bloc, so a birth makes the dissenters' speaker; in an older settlement the bloc's own first keeps the title while the bloc is listed.
- 6 cured: eleven secrets and one way of dealing have their needs (TITLE_LINE_DECLARATIONS), with one new kind of house to ask for, `institution: brewery`.
  The miller's secret had its twin already (TITLE_LINE_TWINS); the twin is asked at every print now as well (linesThatFit.js :: secretsThatFit).
  FOR R2-AFTER: the needs are asked at every print of the secrets listed in linesSaidBefore.js :: newlyDeclared; the record's own secret is yours.
- 8 cured: src/domain/people/tieToldAlone.js, with a mark for every row (src/data/people/tensionsThatStandAlone.js); at the birth, after a change and at the print.
- 9 cured: one line in src/generators/people/goals.js (R1-TIES holds the file): the wants of one who hopes to enter are marked refused, as the charters are.
  A want that is stored already is asked the same at the print, by one line in src/domain/people/wantsThatFit.js (R1-TIES made the file), and the next want that fits is said.
- 11 cured: at the weave alone (src/domain/display/stateProse/weaveBlock.js).
- 12 cured: one function at the end of src/domain/display/powerSaysNeeds.js (R1-VOICES holds the file), `andTheHunt`, and the one line of powerSays.js that asks it.
  That lane was fetched and read, not merged: its lines are added to the same files and none of the marked ones moved.
- 13 cured: what a way of dealing shows is marked in the words of the one table of contraries (src/data/people/dealingsShow.js), and linesThatFit.js asks it.
  A title's row gives way whole, its first look with it, as a birth takes it; of the other pools the way alone. No pair was added to the table.
  R2-ROAD asks a keeper's way of dealing whether the trade is at a stand (dealingThatFits); that is asked first and this after it, and both hold.

- The built site did not start on the commit this lane began on: a ring of chunks, through src/domain/display/standsToday.js. It starts now
  (vite.config.js, three leaves pinned beside linesThatFit.js). R2-ROAD has a pin of its own there now. Two of the pins came in with lane/join-7-2026-12-25 as well; the third, tieToldAlone.js, is this lane's own.

## More than words, or than asking a fact again: for the owner to strike

A. A title's row of first look, temper and way of dealing gives way whole (13). Where the way of dealing denies the flaw, the person gets the next row of the same title.
B. One who hopes to enter a power and leads another gets another want at a birth (9). So does one whose stored want is that one, on every page; the stored want itself is not written over.
C. A new kind of house that a line may ask for: the brewery (6). No house is new, only the question.
D. A lender in a tie needs a bank, and the landlord's steward needs the lord's steward's house, before a line says so (2, 5, 10).
E. Where no line of a kind of tie fits with the same trust, a line that says nothing of trust is taken (2, 5, 10).
F. The pins in vite.config.js (above).

## What is next

Nothing is left to do on this lane. The owner may strike A to F.

## What is red, and why

Every red below was found on f439e9a579 and is red on lane/join-7-2026-12-25 at 9df3f0578b too, by the same name; the texts were laid side by side as well.
Run by name on the merged tree: every test that names a file of this lane, every test that reads the whole of src, tests/domain/coherence, tests/domain/townEdit,
tests/domain/people, and the tests of the pressing line. espionageRiderDormancyFence is green and its number has not moved.

- The files that hold one: appVoice, bar3CorpusGuards, bar5SafetyLawBand, barePopulationComparison, builderModeName, composeStateProse,
  crisisStoppedRows, defenceFactReaders, dossierStateProseProjection, dossierWordsHold, economicStructure, economicsLedgerProves,
  economicsNeedSentence, editCorpusRatchet, espionageDormancyFence, factLayers, finalRecordCensus, generationCertificationCorpus,
  generationForkCensus, generatorGoldenMaster, generatorGoldenMasterLit, goldenViewModel, houseDescEyeClosed, labelJoins, layerBoundaries,
  magicAudience, nameHeldThroughAssembly, organicHousesTowns, pageClashCensus, pdfCureIncomeMixServed, personRenameReachesSentences,
  powerEconomyFreshness, powerKindNameReads, powerVerbAgreement, presumedThings, presumptionClasses, priceLines, proseComposed, proseCorpusBytes,
  proseEntryContradiction, proseWaveGate, proseWiringCensus, rosterFinalUnderHeldRoster, ruinFilterRoster, samenessHideable, searchCardAudience,
  seedNeverRendered, settlementMapSurfaceAllowlist, sovereigntyLightingContract, stateProseKernel, storedTitleHonorific127, strategyMoveVocabulary,
  tailNarrativeRows, titleKeyDoor127, troubleHooksPools, voiceMechanics, worldFactRederive, writerReach.

- The recorded settlements (generatorGoldenMaster, dmLayerGoldenIsolation, espionageDormancyFence's driven golden, worldFactRederive's A7, heraldKnowledgeDeskGolden)
  were red before and are not recorded again. What this lane moves in them, laid beside the start commit seed for seed: words, the number of the chosen
  wording of a tie, and the kind of the one want of 9. No person, house, tie, kind of tie, power or figure. In a rare birth the receipt of coherence asks for a
  look where it did not, since the brickmaker's next secret names the walls.
- The lists that only shrink, for the chair to close. This lane adds: to factLayers one file, src/domain/people/tieBesideTheRest.js (two lines that read a card's kind),
  and src/generators/historyTemplate.js reads by its two new functions what it read in four places; to presumedThings the copies that are compared and never printed
  (src/data/people/dealingsShow.js, secretsOfMoney.js, linesSaidBefore.js) and four rows of titleSecretsPresentations.js whose lines now declare what they need;
  to presumptionClasses one line of dealingsShow.js, and it takes one line out of each of two files.
- Not moved by this lane at all: domainAnyCast, tuningRegister, seedLoopTotality, samenessCensus, proseComposed, proseEntryContradiction, proseWiringCensus,
  defenceFactReaders, pageClashCensus. The loose types counted in rumorWords.js, rumourEdits.js, personGrounds.js and roots.js came with slips-people.
- Moved by a little inside a test that was red already: editCorpusRatchet (A3, A7), generationForkCensus (A1), sampleRecords: this lane's words in what they count.
- Green here and red on the start commit: vendorPdfLazy, dailyLifeOffice (the eager graph), the boot smoke.

## Where other lanes meet this one

With r1-ties in, two things of that lane were set to the words and rules of this one: the line of a truce in wantsThatFit.js takes the wording the lists have now,
and two witnesses of a vote line in tests/generators/tailTies2Batch1.test.js are the next hamlets that print it. In linesThatFit.js both sides' asks are asked of every line of a tie.
Tests set to the new truth, each with its reason beside it: suggestionWords (a pressing line that is a tie's own two sentences is filed once, under the tie),
bar3PeopleTies and tailTies2Batch1 (hamlets), crisisMovesUnsaid (armed coercion), and one count in presumedThings.shared.mjs (a secret of the grove declares its market).
Trial merges with slips-people, r1-voices, r1-ties, r1-crisis and r1-magic conflict in powerSays.js, crisisHooks.js, linesThatFit.js and historyShown.js.
Those looked at are lines that stand side by side: keep both. The census of the wired prose is made anew by its own script.

## How to run the proof again

- npx vitest run tests/domain/coherence/round2Persons.test.js tests/domain/coherence/round2PersonsChanged.test.js
- The detectors are tests/helpers/round2Persons.js, by lists of their own; each class was found by them on the start commit.

## Every new sentence

src/data/narrativeData.js, the arrival scene:

1. No dog barks on the way into {settlement}, and nobody in the settlement will talk about it.
2. Most of {settlement}'s young men have left. The stalls and the fields are worked mostly by the old, the very young and the women, and the recruiting notice at the gate has gone soft with weather.
3. Most of the horses in {settlement}'s paddocks are old, or lame, or foals. Where the sound ones stood there is a receipt now, and the receipts do not say when the army returns them.

src/generators/historyTemplate.js, how somebody took power:

4. armed coercion (where the past event said "armed negotiation")

src/domain/crisis/speakerOfTheSplit.js, the voice of a split where no bloc stands:

5. the dissenters' speaker
6. speaks for those who no longer accept the seat
