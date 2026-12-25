# TONIGHT: the state of the lane (PAUSED, half done, by the chair's word)

Lane: lane/tonight-2026-12-25, from lane/coherence-2026-12-24 at 70f48e47. The order asks for a last commit whose first line
begins "TONIGHT ENDS:"; that commit is NOT made. The chair's order stands in place of a packet. No pull request, ever.

## 1. Done

- The composer. src/domain/summary/tonightSheet.js: composeTonightSheet(settlement, { audience: 'owner' }) is the maker's
  own sheet: crises, tensions with sides, the pressure sentence; up to eight people, each with a reason; food, defence, safety;
  up to eight hooks. Any other audience, none, or a veiled copy (veilGroupingsOf) gets the page as it was.
- src/domain/summary/tonightPressing.js (new): the tensions, the first person of each power a side names, the record's
  ties, all reason sentences in TONIGHT_REASONS. src/domain/summary/foodStoresWords.js (new): foodStoresWords moved whole
  out of tonightSheet.js to avoid an import cycle, and re-exported there; tensionDescriptionShown.js imports the new file.
- The printers: components/TonightSheet.jsx (callers TableView.jsx and session/SessionMode.jsx), pdf/sections/TonightAtTheTable.jsx
  (SettlementPDF.jsx hands it the variant's audience), foundry/journalPages.js (tonightPage and crisisJournalPage).
  In the PDF people stand two to a row, a source's hooks stay together, the notes stand whole, and two crises stand side by
  side (pdf/sections/CrisisSections.jsx).
- Tests: tests/domain/tonightPressing.test.js (13) and tests/components/tonightPressesWhole.test.jsx (3), both new;
  tests/components/lookPanelsSession.test.jsx and tonightSheetOnce.test.jsx set to the new truth, the reason in a line.

## 2. Proved

- node docs/chair/2026-12-25/tonight/proof.mjs 0 3 110 (and 1 3 110, 2 3 110, side by side, about half a minute; one JSON line
  each). 329 settlements of all six sizes, a third under one or two forced crises: crises on the page 237 of 237, tensions
  with their sides 583 of 583 (before this lane: 0), safety as the Overview says it 329 of 329, reasons true by the record
  1819 of 1819 people, nobody twice, no empty label. 168 sheets are full at eight. No reason of the kind "Their plot hook
  concerns" occurred in the forge's settlements; only the hand-built test holds it. Run before the veil gate was added.
- One of the 330 was not born: tonight-proof-27 (two forced crises) throws in the forge ("Power intent replay changed the
  generated faction identity roster", generators/power/economyReconciliation.js). Not this lane's file; not looked into.
- One sheet whole: node docs/chair/2026-12-25/tonight/proof.mjs print friday-game town
- Real PDF chapters: 144 of 144 towns, cities and metropolises with two crises, and the friday-game town and one village, print
  on two pages. The pages of friday-game, a village and three two-crisis places were turned into pictures and looked at: no person cut,
  no column running over, the notes there. That was the chapter alone, not the whole document.
- Green: the four test files above; tonightSeatSecret; tests/architecture/layerBoundaries; tests/lint/sizeBaseline. The hooks of the push of
  29fbb001 passed (typecheck ratchet, domain strict, lint).
- Of about 50 more named files run before the last edits (sheet, crisis, food, security, foundry), 15 tests are red, and the same 15 are
  red on the base commit: historyTab 1, crisisRenameCascade 2, famineStoresOneRounding 1, seat/seatChainHolder 3, tailCrisisBatch2 2,
  tonightConcreteFirst 1, tollNamePrintedEverywhere 5.

## 3. Half done: the lint walkers

- Two thirds of tests/lint were run: 87 tests red, in the files below. THEY WERE NOT RUN ON THE BASE, so how many are this lane's is
  not known.
  appVoice, arcaneClassifierCensus, barePopulationComparison, clampPrimitiveBaseline, defenceFactReaders, 
  domainAnyCastBaseline, economyReadModelCoverage, entropyRootCensus, factLayers, goalPrintSites, 
  governmentNeverAPower, heldKeyWriterCensus, nameListColumns, newsHeadlineContract, newsVoiceContract, 
  noLegacyFactionReaders, observedShapeReaders, oneList, oneSpelling, pageClashCensus, partyPlacingLines, 
  presumedThings, presumptionClasses, proseComposed, proseDrawnAnchors, proseEntryContradiction, proseNumerics, 
  proseWiringCensus, samenessHideable, serviceCategoryRegistration, siteCoherenceRatchet, sourceCitationIntegrity, 
  sovereigntyLightingContract, stablePickIds, tuningRegister, writerReach
- The output names this lane's files in rows of at least: the tuning register (PRESSING_COUNT, the moved words), presumedThings
  (foodStoresWords.js "Stores: a granary", tonightPressing.js "Passes on the occupier's orders." and "Is the senior cleric."),
  nameListColumns (urgent.tensions, moreLinesOf(p), sheet.hooks), economyReadModelCoverage, factLayers or its like
  (tonightPressing.js reading factions and TENSION_SIDE_MEANINGS). Those registers need their new rows, each with its reason.

## 4. Not begun

- The last third of tests/lint, all of tests/pdf, tests/copy and tests/architecture (but the one file named).
- The passing of { audience: 'owner' } in crisisFactFindings.js (line about 205), scripts/audit/soak-review/renderHarness.mjs (165)
  and scripts/census/sameness-census.render.census.jsx (271): they still read the reader's sheet.
- Reading 12 sheets whole by eye (seven or so were read) and three of them into this file; the breaker's read by one fresh
  agent and its second look; the full gates at the end.

## 5. Decisions taken

1. Tensions are history.currentTensions, what the Overview prints as tensions. The Overview's "X against Y" quarrels
   (conflicts) are not among them; their hooks rank with the rest.
2. A side names a power by the power's own name, or by the table (data/tensionSideMeanings.js) where exactly one power of that kind
   stands. "The criminal network" with no criminal power on the roster is the strongest criminal person. Crowds and camps name nobody.
3. Names are matched whole and in their own letters: "the merchants" is not the power Merchants.
4. In a calm settlement the holder of the seat and the senior cleric keep two of the eight places, so nobody the old page
   voiced is lost. With a full cast of a crisis no place is kept.
5. The whole cast of a crisis is voiced, not three; each role has its sentence.
6. A want in life that ties a person is printed beside the nearer want, under the People page's own label.
7. A power is named in the reason as the person's own words name it ("the Noble Governorship").
8. The reader's page is unchanged, because a card's category outlives the veil and naming the criminals would leak it.
9. Two crises: the notes field has four lines in place of six.
10. Whoever the pressure sentence names stands on the page, after the people of the sides: the sentence is part of what is urgent, and
   it named people the page never introduced. Nobody is tied to them for it.
11. A tie's own sentence, where it names the other person, is the reason, and is not announced first ("Has a tie to X. X and Y ...").
12. A house whose name only says the office again is not printed ("the brewer", found at "Brewer").

## 6. Every new sentence or label a reader sees

All reasons are in one constant (src/domain/summary/tonightPressing.js :: TONIGHT_REASONS) and print under a person's office on the
table view, the session screen, the PDF chapter and the journal's page. {x} is a person, house or power; {it} the crisis or tension.
1. Takes the worst of {it}. (unchanged; the crisis page's own words)
2. Holds the key to {it}. (was: The outcome of {it} depends on them. The crisis page already says "holds the key")
3. Stands to gain from {it}. (was: Exploits {it}.)
4. Is behind {it}. (was: Is the instigator of {it}.)
5. {it} is aimed at them. (was: Is the target of {it}. The page's first line already says "is aimed at")
6. Leads the defence in {it}. (unchanged)
7. Would come to terms to end {it}. (was: Would come to terms in {it}.)
8. Passes on the occupier's orders. (unchanged)
9. Profits from {it}. (unchanged)
10. Works with those behind {it}. (was: Collaborates in {it}.)
11. Is blamed for {it}. (unchanged)
12. Could take either side in {it}. (unchanged)
13. Has a say in {it}. (was: Has a voice in {it}.)
14. Leads {x}, one side in {it}. (was: one side of)
15. Stands with {x}, one side in {it}. (was: one side of; now only the criminal network and the force that keeps order)
16. Is hiding something about {it}. (was: Keeps a secret of {it}.)
17. Has plans that involve {x}. (was: What they want concerns {x}.)
18. Has a secret to do with {x}. (was: Their secret concerns {x}.)
19. Has ties to {x}. (was: Has a tie to {x}. Printed only where the tie's own sentence does not name the other; else that sentence is the reason)
20. Has a plot hook to do with {x}. (was: Their plot hook concerns {x}.)
21. Holds the seat. (unchanged; the page's own label)
22. Is the senior cleric. (unchanged)
NEW: 23. Belongs to {x}, one side in {it}. (a member of that power who wants something of their own power; the first person of a power
who does not lead it) 24. Has hopes that involve {x}. (the tie is in a want in life) 25. Is named above. (the pressure sentence names them)
Labels: 26. Sides (under a tension). 27. Safety (what the players see first). 28. Plot hook: 29. Wants in life: (both under a
person). In a sentence: 30. the quarrel over heresy; 31. the tension, 32. the crisis (one of no known kind).

## 7. The next three steps, in order

1. The walkers: copy the base (git archive 70f48e47) beside the checkout with a link to node_modules, run the files of section 3 and the
   last third of tests/lint there and here, and compare the FAIL lines. Cure or register each red that is only here. Do the same with
   tests/pdf, tests/copy, tests/architecture. Never open or run the nine files the order forbids.
2. Hand { audience: 'owner' } to the three readers of section 4, run the proof again, read 12 sheets, put three here.
3. Give the diff and the order to one fresh agent to break, cure what it finds, let it look once more; then npm run lint,
   npm run typecheck:ratchet, npm run typecheck:domain:strict, the named tests, the push, and the commit "TONIGHT ENDS:".
