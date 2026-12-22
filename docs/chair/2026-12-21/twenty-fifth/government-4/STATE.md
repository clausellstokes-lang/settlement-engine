# GOVERNMENT 4: STATE

Lane `lane/government-4-2026-12-22`, base cb1d721e76 (THE GROUND). Merged in: GOVERNMENT 1 e23158df10, GOVERNMENT 2 11c394720d, GOVERNMENT 6 17b88fd7d9 (with 1 and 5); by the chair's word the governments' one lane 55d5bcb03a and LISTS 1 481198bb72.

## BUILT
- A, B: f2504fb396, rows 1079 to 1081, 1083 to 1094, 1097 to 1100 of sheet 10; LISTS row 36.
- A, C: b926f99573, the head (1082, 1096, 1101), rules and line length (1102, 1103), the government's name as a door, the old link, the search. 5f5f3409a4 its type.
- D, ONE 7: 239bf125f3, db45105b2f. A crown's title stands on no card; the four wizard titles name no mage; the ruler's title is the seat's in the head, the cards, the seat's house and the print's head; a council's first reads First Captain, their own work beside it.
- E, ONE 8: c259c72a86. The government's own field on TownPowersPage, SettlementDetailEditNames and fieldDeclarations; `rename-government`; `domain/seat/governmentNameAside.js`; one marked row and no power under the government's name in recordInvariants; one slider a power.
- 24ffb071e3, e93f1a2ac8. R82, the maker chooses: "Who rules" (`townEdit/rulerChoose.js`), then "Government" (`townEdit/governmentChoose.js`), on TownPowersPage. The seat passes by `seat/changeOfRuler.js :: seatPassedTo` with a gain of 0. The page stays shut (`powersPageOpen.js`); its cases open it for themselves.
- The titles by culture: the reader `data/seatTitles.js`, stored at a birth (`seatDecision.js`) and at a maker's choice; under a council or an assembly on `seat.first`. `data/cultureSeatTitles.js` holds the chair's table, 21 peoples, 1,310 cells.
- 151b36d42d: the reader's second kind of key ('*.crown'); `generators/people/peopleKeyOf.js` (culture, birth), over `peopleOfTown(row, birth)`; a ruler wears one title where the people set theirs before the name (head, card, print).
- The page of names, (a) to (f) of the chair's words of 06:20 and 06:24: Legitimacy and the person under "What changes", read through the door with the end of a step; the heading "Names"; a renamed power's or government's own name behind the new one, `display/powerOwnName.js`; the Elders' or Officials' own weight in the Realm's one function, `seat/changeOfRuler.js`.
- A cure found in the browser: a government renamed no longer rewrites its ruler's title where one word is both (`governmentNameAside.js :: titlesHeld`).
- (f5) as changed: a fixed label at the end of every line of names, the own name, from the start.
- (g): the bookmark lists the parts of the page of names, the rumours, a list in one run and the quill's page. On the quill's page a section link fired the browser's Back; it is now a place of the page (`EditingPage.jsx`), looked at in the browser with a change waiting.
- (h): the reader's order is the box's own words of the people and the culture, then the general ones of both, the older table, the grid. The table is not in the site's first load (read from the import graph; no build was made).
- (i), R89, the half of the maker's choices: `governmentChoose.js :: layBox` lays or lifts a crisis's government by the crises that stand, written against `governmentOfCrisis(kinds, standing, kind)`.

## WAITS FOR GOVERNMENT 1
- `governmentOfCrisis` takes no kind yet, so a War Council still stands over any power in a besieged place. When it takes one, these need a case: the Military seated in a siege, the Officials seated after it, a crown given to the Military's first.
- R90, the ruler's title in place of their trade: `seat/rulerTitleShown.js` is GOVERNMENT 1's; this page prints what it answers and adds nothing.

## BEFORE THE REALM OPENS
- The people's own title is not in `seatPassedTo`: a change of ruler in the Realm lays the grid's titles. The word needs the name rows, which would load with the site's first page.

## HELD
- c1161495b6 (share), row 1095: READER 5.
- e8449a32a2, tests/security/editTabsPowerNoShare and allegianceVeil, by the chair's names: READER 4.

## LEFT
- F: the join with LINKS 2 in PowerTab.jsx, where it draws a house's name.
- G: beside the four of the page of names (`pictures/`), no picture was taken: Power, NPCs, the sliders' page, the renaming page, a town and a city of a named identity, and one page where a stronger power stands above the ruler (the rule of the seat, looked at in code alone).
- The Power page and TownPowersPage were looked at in a browser at 1280; at 390 the quill is not drawn. NPCs, the sliders' page and the print were not looked at.

## FOR GOVERNMENT 1
- Two readers of the head stand: `domain/dossier/seatHead.js` (the page) and `domain/display/governmentHead.js` (the print); both take the ruler's words from `domain/seat/rulerTitleShown.js`.
- `cardPowerLine` takes a fifth argument, what the seat gives the card (`seatTitleOnCard`, `seatedKeeperForm`); the print's viewModel.js line 798 does not hand it yet.
- The declared field `powerSeat.government` has no writer in `editSlice.js :: CASCADE_WRITERS`, as a power's name has none: Edit mode's old card refuses both alike. The two pages above are the roads.

## RED, NOT SORTED
- domainGeneratorsBoundary: 16 files of `townEdit` over its five known edges, two of them mine (governmentChoose, rulerChoose).
- factionRename (2: a power's plain name inside a good's or a house's words), recordInvariants (2: the sample's size), institutionRename (A1), ruinFilterRoster (2), phoneChromeFloor (3), editSlice (A1c), editWorldFactResources (3), personRenameAiCopyHomes (24), powerKindKeepsOnRename (1), worldFactRederive (3), pipelinePinnedMode (5), voicePlan (2), heldKeyWriterCensus (1), observedShapeReaders (6), tuningRegister (7), seatHolderLines (1), hookThemeDraws (1), rosterFinalUnderHeldRoster (1), seatKeeper (Grudino).
- After the merges: oldRosterShapeOnPlayersPage (both cases; sent to the chair), governmentNeverAPower (readerFace.js, 4 to 5), voiceMechanics (readerFace.js, veilHeldHouseFormerLines.js), houseDescReader (AddingNames.jsx), institutionLabelSeam (TownPersonPage.jsx), goodNamesPrinted (e), and the files that pin whole forged towns: bar3ServicesRows, tailCrisisK26, tonightSeatSecret, journalMarksCrisisRows, journalPrintsTheTabsLeaf, sectionLabelsBritish, chainStateThreeSurfaces, and the reader surfaces' hashes.
- Red on the base too: oldRosterShapeOnPlayersPage (CONTROL), powerSeatRender (3), powerTabSupport (T2-18 chips), powerTabSwitch (3), institutionPageInPlace (Power), dossierLabelCase (sweep), dossierWordsHold, seatWordsOnce (N6), kindClaimNotFlat, silentFamilyRenders, handlerNotCrossed, samenessHideable (3), proseNumerics (3), seatChainHolder (9), personRenameGuardWide (25), restoredSubsections (1), powerKindNameReads (2), bar3ServicesRows (1), peopleRollProves (3), institutionsRollProves (1), servicesBillProves (1).
- 120 births of six sizes, laws 1 and 2, were byte for byte the base's at 239bf125f3, before GOVERNMENT 6 was merged; not run again since.

## FOR STRIKING
- "Who rules"; "The Occupiers rule while the occupation lasts."; "The War Council rules for now. What you choose here is the government that comes back after it."; "Merchants, now Religion" (under What changes).
- A name that stands by a fact (a garrison, a city-state's hall, soldiers) is offered only where the fact does.
- The reason under a stronger power: "still trusts them" where legitimacy is Approved or Endorsed, else "is used to it".
- The Elders or Officials join the list at their own weight beside a hundred, without a crisis's factor, which no record stores.
- Where nobody stands first among them, the face of the house a birth would take leads them. Their people keep their place when they leave the list.
- A regency ends when the maker takes the crown away.
- A metropolis's crown reads the city's word (no emperor). Organized Crime reads the folk's word. An occupier's officer reads no word of the older table.
- The seat's strength stands after a dot where the power has its own name behind it: "The Dawn Choir (Religion)", a dot, "minor": two brackets would meet otherwise.
- On a reader's page a renamed power of trade says Merchants or Artisans only where the rename stored which it is.
- Seven peoples of the titles' table sleep until NAMES WIRE 4 joins and gives their cultures blocks: gaelic, brittonic, chinese, japanese, korean, mongol, turkic. A case walks the twelve cultures and holds that the other fourteen are reached, and that a people with a block is.

## NOT BUILT
- A steppe's or an East Asian culture's separate peoples: a town stores no people but the ones that name it (Hausa, Yoruba, the two Slavic). The table may key them; no town would answer to them.
- The words of the place that tell of the old ruler, beyond the government's name, are not written anew.

- A record that names no seat and no power apart prints "Government:" and "Ruler:" alone.
- The renaming page's two labels, "Government" and "Powers", are the words Edit Names has.
- Under a council the ruler reads "the watch captain and First Captain".
- The DM's line on the hall names a council or an assembly; under one ruler it names the power.
- `powerStructure.government` stays among a power's rename surfaces for records that name no seat.

## SIGNED BY THE SEAT (tests re-aimed)
- To their rows' words: nameColumns, powerTabSupport, powerSeatRender, powerStrata, powerTabLadder, whoRunsThisTownPanel, playersCardCategoryWithheld, powerTabSwitch, sectionLinkNames, seatChainHolder (1096).
- newHolderRollsOnce: the powers listed after a coup, all of them; now all but the Elders or Officials deposed where the ranking decided the seat (R-17, one road).
- seatTitles, the case of no emperor: the older table's words alone, for the new table has great khans.
- townPagesOpenList: a list in one run is listed by the page's heading (g4), where it was listed by nothing.
- editDeclarations: 19 declared fields to 20, the government's name.

## CHOICES NOT BUILT
- The old twin `power/PowerStrata.jsx` is not deleted.
