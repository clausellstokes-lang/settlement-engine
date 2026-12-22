# GOVERNMENT 1: STATE

Lane `lane/government-1-2026-12-22`, base cb1d721e76 (THE GROUND). Order: `seats/SEAT-GOVERNMENT-1.txt` on the record branch.

## BUILT
- A, ONE 1: `src/domain/seat/governmentRecord.js`, `tests/domain/seat/governmentRecord.test.js` (26 cases green; the chair's word of 04:17 UTC, a holder that is not first, has cases of its own).
- B, ONE 3: `src/domain/seat/foldSeat.js`, `src/domain/openSettlement.js`, `src/lib/settlementDoor.js` (the door's handle for what first paint reaches), every door of the plan; `holderOf` reads the stored seat first; `weighedRecord` in the leaf is asked by causalState, deriveSystemState, capacityModel, districtProfile, rulerPlace, rulingPowerCoup, importFit, cartographyMorphology. Tests: `foldSeat.test.js`, `savedTownKeepsItsFigures.test.js` and `.large` (66 stored places and 240 forged: no figure moves, none is owed to the chair by name).

- C, ONE 11: `powersBesideGovernment` (densityBands), the roll, the trim, the cadence; criminalCapture, crimeReading, incomeShares, weightPass (`layCriminalPower` lays a seated criminal power's points on its own part), narrativeGenerator, npcGenerator, npcStructure, neighbourGenerator, headlines. Test `tests/generators/laterStepsOneSeat.test.js`. The bands of the seat's share (powerStateProse, coupRiskLabel) are still to be read under law 3.
- D, ONE 14: `tests/lint/governmentNeverAPower.walker.test.js` with its register; arm (c) waits for the reader's face to stand beside it on the one lane.

## FOR THE OTHER FIVE SEATS (what the leaf does beyond the signature in the plan)
- `layGovernment`: a marked row that is not `decision.power`, on a structure with no `seat`, is the old council: its figure joins the power's and it goes. With no such row the row's figure is the power's OWN weight and the whole is own / (1 less the parts). A power with no weight of its own (`officePart: 1`) must be handed in as a row with the office's points on it.
- It makes ties and quarrels name the power, drops one of a power with itself, keeps one tie a pair (the power's own), and sets every power's word again from its share.
- `legitimacyCrisis` and `crisisNote` stay on the marked row and move with the mark.
- `seat.born` stands only on a folded record: the rows the fold took off, as they were born. Never served to a reader, printed by no page (GOVERNMENT 3: it is not in the closed list of keys, and a served copy drops it).
- `weighedRecord(s)`: a whole settlement as it was weighed at its birth, for a reader of figures that takes a settlement; `seat.holder` names the holder there. A reader of the page never asks it.
- `foldSeat(s, { audience, twin })`: 'reader' for a served page; `twin` is a folded copy of the same place (a narrated copy, a list an undo brings back, a town worked out again).
- A folded seat's `title` is null: no box was rolled, and the ruler's own card says what they are called (GOVERNMENT 4: print the person's post there).
- A War Council or a Quarantine Council that stood on an old list is the crisis's government (`seat.crisis`), an Occupation Authority makes The Occupiers the seat with the town's own beneath (`seat.standing`). An office that held itself keeps its row (Elders, Officials) under an occupation.
- Hides (GOVERNMENT 3): the fold puts the old council's name into the row's `formerNames` and closes the merged row where either was `hidden`; carrying a share's hides on the council's card to the power and to `card:government:seat` belongs in `openSave` (`domain/openSettlement.js`), which holds the whole entry.
- For GOVERNMENT 2, who holds `vite.config.js` and `settlement.schema.js`: `/src/domain/seat/foldSeat.js` and `/src/domain/openSettlement.js` belong with `/src/domain/factionRename.js` in FIRSTPAINT2_LAZY_DOMAIN; the shape of `powerStructure.seat` is `SeatRecord` of the leaf.
- The Realm's saved keys (`fac.*`, faction states, pair ledgers) and `authorityTransferEpochFor`, keyed by a row's place, are not touched by the fold (GOVERNMENT 5, ONE 12).
- Beside the plan's names it exports `decisionOf(ps)`, `withCrisis(ps, crisis)`, `withoutCrisis(ps)`, `withStandingBack(ps)`: a crisis or an occupation that begins or ends (GOVERNMENT 5, GOVERNMENT 6). `withStandingBack` leaves the Occupiers' row on the roster; its caller takes it off afterwards.
- `standingGovernmentOf` under an occupation is the government the town goes back to; `rulerTitleOf` keeps the title under a crisis unless the crisis's government has one (a regent).

- E, the one lane: `lane/governments-2026-12-22` holds the tips of 1 to 6. Clashes settled by the owner of the file as the plan names it; `tests/helpers/seatedTown.js` keeps this seat's side, since the leaf takes an old council's row off at a fold alone.
- F, the four pictures, `government-1/pictures/`, the new page alone (the owner, about 05:32 UTC), at 1280, device scale 2, the whole Power page, forged by the one lane under law 3: `merchants-under-mages` (city, Mages 26, Merchants 21 in the seat), `strongest-rules` (town, the Gentry), `village` (the Elders under a Headwoman, Religion a little stronger), `wizard-queen` (city), `besieged-city` (the Officials under a War Council, the Military stronger; the council is no row). The site's foot and the developer's button are left out of the picture.
- Cured on the one lane while drawing: the tenth of its backing that every house owes whoever governs put 82 houses, the Mages' guild among them, behind the Merchants on the page (42 now, no share moves); three lines of "Rule and succession" said that the rulers weigh most where another power does; a plural power takes a plural verb in the power desk's lines ("the Elders keep it").

- G, the four words seen in the pictures (abba8f13ad): the seat's key is read again from the last shares (`seatKeyOnTheShares`), at the birth and when the line is laid: 400 places forged under law 3 in all six sizes, 137 with a stronger power than the holder, none without the seat's sentence, none that says nobody is stronger where somebody is; council and open vote have lines of their own for the Nobility and the Gentry, Religion and the Military; Organized Crime rules by "Its leaders" (the chair, 06:21 UTC); "it" for Religion and Organized Crime; "the hall's orders". No draw moved. A copy that stores no key for the seat keeps what it said before.

- H (the chair, 06:44 UTC): a crisis's lean alone puts no house behind a power on the Power page, for every crisis and every power (`deriveFactionSupport`): Rhodochorion's Military 70 houses to 10, no house left without a power; no share moves, the sliders and the Institutions card read as before.
- H: no possessive on a possessive (`withPossessiveTurned`): "the right of the Headwoman's Authority to rule", and the same turn in the lines of Power, Defence and Hooks and in a birth's "council meetings"; 284 places under law 3, 59 naming such a government, none left with one.

- J (R89), a crisis's government is the expression of one power: the War Council the Military's, the Quarantine Council Religion's, over every way but a crown (`governmentOfCrisis` takes the holder's kind). `changeOfRuler.js :: withCrisesRead(ps, kinds)` lays or lifts it by the crises that stand (GOVERNMENT 4: this is the one to call after a choice). A maker's added or removed crisis keeps the seat and its way (`seatHeldThrough`) and "What changes" names the council. When a crisis of a kind ends and another that fits stands, its council follows.
- J5, old places, done: no council over another power; its points go to the power it expresses, else stay with the seat's; `born.rows` says on whose row and what part (`on`, `part`), and every figure is weighed as it was born (the stored places and 240 forged ones).
- K (R90), who the ruler is: `representatives.js` gives a crown a face of its own, minted from the power, or the Royal seat's; the Regent is chosen from a house. `rulerTitleShown.js`: `rulerTitleOn`, `personShownOf`, `peopleShownOf` (the ruler as printed: the title in place of the trade), `bornToTheTitle` ("Born to the title."). Asked by the Power page, NPCs, the search, Relationships, Institutions' Connection row, Hooks, the account, the DM's lists, Tonight, the quick guide, the voices, the prints, the module and the sentences of a birth. NO NEW FIELD on a card or a seat.
- K5: a ruler whose only work was the seat goes by their own power after it ("the head of the Nobility", "the commander"); one a maker crowns is made, not born.
- The count over 400 places under law 3 (200 of them in a siege, a war or a plague): 32 crowns, none with a house of a trade, all born; no trade beside a title in the account, the head, the DM's lists, Tonight, the quick guide, the ties or the pressure line; 83 councils, none over another power or a crown.
- H again: the lean and the part owed to whoever governs together put no house behind the power in the seat (Ingi-strom's Military 81 to 24).
- Pictures: `besieged-city-the-military-rules`, `a-queen-and-her-entry` (the page's top, and under it her entry on NPCs).

## STALE IN THE PICTURES
- After H, J and K the five older ones are stale: the besieged city says War Council over the Officials, and rulers stand beside their trades in the lower parts. All five were shot again after G and after GOVERNMENT 4's tip; the ruler's title is now the culture's own (Lampikon: Demarch; Yerapatti: Nagarsheth; Xiaoyuan: Toshiyori; EasMadra: Queen under the Wizard Queen's name).

## THE ONE GROUND (`lane/ground-2026-12-22`, kept here until the builders close)
- CLOSED. Joined, in this order at the end: the server's lane to 0ea99c7fc0; REMOVING 1 a77c532a2e; UNDO 1 241343b3de; QUILLS 2 ad16e41c53; QUILLS 1 ca68044ae3; FIX 9 cb164ec45c; the chair's small lane 25109d1176.
- Built on it: a government named for the one who rules takes "her" or "his" (`governmentPerson.js`, `seatRead.js :: ruleSaidOf`; eleven by the one in the seat, "the office of" where nobody is seen there); one born to the title is of the old family; the ruler's entry in the form of every other; who holds the seat for one power is first of no other (`rulerOfOnePower.js`), not at a change of ruler in the Realm; the packets' record follows two heads.
- HELD for the readers: a14c9784af and 821abc64a3 (READER 4 and READER 5); 373641307c, 28c018c4d7 and 5f990131a3 (READER 5).
- On the last tip: the app builds; the reader's face is green file by file (Whole 1 to 3, the server's, Cases, TwoPages, Beside, Names, Hides).
- 260 states `_reader_face_ids`, `_reader_face_told` and `_reader_face_record` of 254 anew: a later change of one of them is made in both. The next free number is 262.

## RED, NOT SORTED
- On the ground, red at d8a1a1d27a too, the same cases: dailyLifeDawn (1), dailyLifeOffice (2), dailyLifeMagicPractitioner (1), dailyLifeSickCareClergy (1), powersReadTheRosterP31 (4), proseWiringCensus (9). Red without the five cures of the ruler's page too: voicePlan (2), goalSentencesOnceInTown (thorp, hamlet, village), npcCardAllegianceHandler, hallDecidesUnderOccupation, seatHatsFace127, voicesPlaceGrounds, nameRowsLatin, seatHolderLines, printedCardLinesAndRumors, peopleRollProves.
- On the ground, red and not compared: councilSeatsOfTheKind (3), heldKeyWriterCensus (2), castPowers' case over 525 towns (the machine was out of memory).
- printedFiguresOnPlayersPage (1), "a hidden power has one writer and one category": it finds two lines more that write `hidden`, `src/domain/display/rumorLift.js: keep.push({ address, hidden: true });` and `src/domain/seat/foldSeat.js: if (council.hidden === true) target.hidden = true;`.
- NOT READ: the 401 test files that name what ONE 3 and ONE 11 touched were started once and the run was stopped at its time limit with no result. Read by name and green: governmentRecord, foldSeat, savedTownKeepsItsFigures (both), laterStepsOneSeat, governmentNeverAPower.walker (its arms in three runs, never in one).

- Run by name after G. Green: whyThisGovernment with its three new cases and birthContest (29), governmentRecord, seatRead, governanceAccount, powerGovernanceAccount, laterStepsOneSeat, readersFaceCases, tailPowers3Labels, tailDisplayCivic3V1, vocabularyPageFindings, bar7Lines, and the governance account's case of powerKindKeepsOnRename (its other 48 were not run).
- Red after G, none of them on a word of G by the text each one prints; the base was not run, so where each began is not known:
  - tests/domain/r3c9ReaderLinesTrue: two cases of n240 (Berg-holt has no faith tie or voice now) and n15 (Ereendelger hunts nobody now).
  - tests/generators/power/occupiedSeatReads: r2r-metropolis-15 (the place is named Madhuadam, the case asks for Nandamala).
  - tests/components/tailDisplayCivicBatch1: the cured account sentences (4 seeds) and the true siblings (3 seeds).
  - tests/domain/tailDisplayCivicBatch3: the truce rows (3 seeds; each asks for a sentence with the place's name in it).
  - tests/generators/bar3PowersLines: C51168 r2r-town-34.
- After the merge of GOVERNMENT 2 at bbc059d96c and GOVERNMENT 3 at 181c0daf18: 400 places again, none without the seat's sentence; ten besieged cities, no council in the list; the besieged city's page is the same to the last point. Green: crisisAddsNoPower, laterStepsOneSeat, whyThisGovernment, governmentRecord, readersFaceCases, readersFace.pglite.
  - tests/security/readersFaceTwoPages (new with GOVERNMENT 3's tip): red, a STOP; red at GOVERNMENT 3's own tip too, so not from this join. Its cure is the second chair's; the particulars went there by message.
  - tests/lint/governmentNeverAPower.walker (d) and the case of (e) that counts on it: `readerFace.js` reads the marked row's name five times, the list holds four. A held file: neither it nor the list was touched. `crisisPeople.js`, `governmentChoose.js` and `rulerChoose.js` were cured (they ask `seatPowerOf` now). The other 37 cases passed before GOVERNMENT 4's tip; after it only the census was run again.
- After the merge of GOVERNMENT 4 at 55e228ed3b (the maker's two choices, the titles by culture, LISTS 1): 400 places again, none without the seat's sentence. Green: governmentChoose, rulerChoose, governmentRename, seatTitles, whyThisGovernment, governmentRecord, crisisAddsNoPower, readersFaceCases. The rest of its files were not run here. After H, green: powerSupport, supportAboveNought, houseBacksPush, houseBacks, houseBacksHiddenTie, institutionsInverted, bar6PowersCards, criminalHouseNoDefault, governanceAccount, powerSentenceName, powerStateProseDesk. Red: powerTabSupport T2-18 (GOVERNMENT 4 lists it as red on the base) and generatorGoldenMaster (its list of towns and its bytes are both older than this lane; not recorded). The app builds (before H; one build, no error; the pages after it were not laid out).

- After J and K, every red below is red at 76fdb4ebf0 too (run there, the same cases): nameHoldsItsRole, roleHandOver127 (4), seatHatsFace127 (3), seatKeeper (1), powerKindKeepsOnRename (1), seatChainHolder (9), seatWordsOnce (N6), powerSeatRender (3), tailDisplayCivicBatch1 (2), titleKeyDoor127 (2), ruinFilterRoster (2), representatives (1), dossierSearchWords (1), hallDecidesUnderOccupation (2), patronageStyledTitle (1). readersFaceTwoPages and the guard's (d) and (e) as before.
- Green after J and K: rulerBornChosenSent (new, 5), governmentGrid, governmentChoose, rulerChoose, houseCrisis, houseCrisisPeople, foldSeat, governmentRecord, savedTownKeepsItsFigures (.large not run), newHolderRollsOnce, seatOffice, seatHead, seatHolder, dualHatReaders, castPowers, governmentInPrint, governanceAccount, crisisAddsNoPower, laterStepsOneSeat, seatDecidedAfterTheLastEconomy, readersFaceCases, powerSupport.

## NOT FOUND / NOT BUILT / CHOICES NOT BUILT
- none

## FOR STRIKING
- A pulse's own siege, one that begins in play, lays no War Council; the chair named the maker's hand alone. A Regency comes with a birth alone.
- Under a War Council the ruler keeps the title of the standing government.
- A tie's sentence written at a birth keeps the title it was born with after the ruler changes; the printed role beside it changes.
- An old place's own ruler, too, goes by the office alone ("Mayor", not "the miller and Mayor").
- The one who keeps an empty seat is named without the trade.
- In an entry the title stands after the name, and the standings follow without it: "Demarch, Mill, first of Elders".
- The Compendium and the crisis's page name neither council today, so no sentence there was changed.
- An old town besieged or occupied opens with the crisis's government in the government's place (War Council; Occupation Authority under The Occupiers) and its own beneath; old: the council it was born with, and the crisis's as a power on the list. The plan names only the birth.
- A criminal government that no power holds folds into Organized Crime, not into the Officials (the plan names no case; the veil stays closed).

## SIGNED BY THE SEAT (tests re-aimed)
- On the ground: removeEntry (the writer of a pair's note is handed the seat, as a birth does); rulerBornChosenSent ("born to the title" as a part of a line); basePowerNamesWords ("The Arcane rules"); by the chair's named word, printedFiguresOnPlayersPage (the seat's row by its mark).
- For J and K: governmentGrid (whose council, over which ways), governmentChoose (the council over the Military, and a crown that ends it), newHolderRollsOnce (a vote for another power ends the council, one for the Military raises it), foldSeat (a siege over the Officials), dualHatReaders, seatHead, seatOffice, seatHatsFace127 and seatChainHolder's words (the office alone, never beside the trade), savedTownKeepsItsFigures (the clock of a split is told of the two strongest rows of the list, so it is left out with the rows; that case was red before).
- To the new value of the same line, for G: whyThisGovernment (two lines that were silent where another power is stronger), tailPowers3Labels, occupiedSeatReads, tailDisplayCivic3V1, r3c9ReaderLinesTrue (n15) and powerKindKeepsOnRename ("the hall's orders" for "its orders").
- For H: supportAboveNought, the town under three crises at once: the two houses they lean are listed behind neither the Military nor the Noble Families.
- The guard's list of readers of the marked row's name was taken again at the merge: 72 files to 73, 130 readings to 136. The ten that rose were written by the other seats before the guard reached them; they are read, not cured.

## LEFT
- Under law 2 three stored sentences of a birth still put a possessive on "the Headman's Authority" (seats, rule); under law 3 none does.
- GOVERNMENT 3's 181c0daf18 stands in the one lane since 52f9403d9f, merged before the chair's word to wait; the second chair's cured tip merges on top of it.
- The dial stays at 2. The bands of the seat's share (powerStateProse, coupRiskLabel) are not read under law 3. The guard's arm (c) is not laid here: the reader's face has GOVERNMENT 3's own tests. The cases of plan 5 and the test files of the plan's appendix are for the one full run.
- `vite.config.js`: whether `foldSeat.js` and `openSettlement.js` stand in FIRSTPAINT2_LAZY_DOMAIN is to be seen in a build; no build was run on this lane.

- Seen on the besieged city and not touched: a siege lends the Military a part of every house's backing, so the page lists 70 houses behind it (the power law's own rule for a siege, older than this lane).

## RESUME PLAN
1. Merge a new tip of 2 to 6 into `lane/governments-2026-12-22` (only where `git ls-files node_modules` prints nothing), forge a few dozen places under law 3, types and lint, push. 2. The chair's one full run; its reds sorted by the chair.
