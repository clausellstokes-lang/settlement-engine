# REMOVING 1, STATE (lane/removing-2026-12-22, cut from 76fdb4ebf0; the governments' tip fafc0881b8 taken in by 4b964a9226; the ground f5dac4e926 by e42d806539; QUILLS 1's ca68044ae3 by the merge after 3c66b9d94a)

BUILT, the order (k) to (p) with the owner's later words of 2026-12-22:
- (k) 7bab10f2fc: "Change institutions", "Change trade goods", "Change crises" in the Actions, one page a kind that adds and takes out
  (`TownAddingPage.jsx`, `heldNames.js`, `WhatChanges.jsx`); "Add NPC" and "Add rumour" stay; no "Remove" line anywhere.
- (l) 614f1160dc: "Delete" is the last section of a person's page (`DeleteChoice.jsx`), "No" chosen; "Yes" shows what follows, Save deletes.
- (m) 19692edd44, 614f1160dc, and the quills in the commit "a quill beside each rumour's eye": each rumour, forged or added, has its own
  quill after its eye and its own page (`rumour:<id>`): its ready words, its NPCs, where it is heard, its truth, "Delete" last. The quill
  at the head of the tab is gone. A deleted made rumour stands in `dmNotes.rumours.removed`; its showing is taken back in the same save.
- (n) 19692edd44: "None" is the first choice of a tie; the person's own tie goes, the other's own tie stays.
- The domain side, as before: 1f906e350a (the seat is held through every removal, the crown goes to the nearest kin, a crisis takes its
  words along), and the commit that lays the ruler's cut of legitimacy once and never mixes shares and sums.
CASES: `removalKeepsTheSeat` 8, `removalLeavesNoWords` 2, `townChangingPage` 5, `townPagesDelete` 3, one each in `rumourEdits` and
`personAttributeTie`, and the re-aimed ones below.
PICTURES at 1280, looked at: `pictures/change-institutions-1280.jpg`, `rumour-1280.jpg`, and the three named under (v).

THE LAST PIECE, (q) to (t), by the chair's order of 09:13 and 09:16 UTC on 2026-12-22:
- (q) `src/domain/townEdit/removeEntry.js`: `remove-event`, `remove-tension`, `remove-tie`, `remove-quarrel`, each `{ kind, id }`, the id the
  card's own. An id that no entry has, or that two share, answers `unknown_entry`. A line said again takes its own writer on a stream keyed
  by the entry, so the same deletion always says the same.
- (r) `src/domain/townEdit/removalStep.js :: removalStepOf(address)`: npc, event, tension, relationship and conflict give a step, else null.
- For the page of one part: `src/components/townPages/useDeletePart.js` gives the question, "Yes" and "No", "What changes" and the save.
- (s) `src/components/townPages/partRemoval.js :: saveRemoval`: the record first, then the maker's words and the hide of what went, through the
  kit's two doors; it hands back both halves as they stood, `held: { record, half }`. Taken back: the record laid again, THEN
  `moveRowHalf(saveId, half, { back: true })` in `editKitState.js`, since an eye closes only on a card the record holds.
- (t) an NPC's page prints "Title" as the person's own card does (a ruler's title for a ruler), and "Title" and "Standing" begin with a capital.
CASES: `removeEntry` 8 (every size), `deletePart` 2, and (t) in `townPagesDelete`.
MEASURE of (q): 90 settlements of every size, 1005 deletions (411 events, 149 tensions, 387 ties, 58 quarrels): none refused, no difference
untold, nothing still names what went; each of the 28 notes between two powers, given its quarrel back, is the note that stood. About 4 ms each.
NOT AS THE LETTER of (q), each told on the page before Save:
- A tie's own goal is dealt again (161 of 387), as "None" does. A goal that speaks of a quarrel stays (9 of 58), since no other person moves.
- A HIGH quarrel had turned the direction of the powers' note; what it was before is not on the record, so it goes back to the one its writer
  gives in a quiet year ("declining" beside a landholding power, else "stable").
- The economy's own sentence of a shortage is the economy's, and stays where a tension that said the same goes.

(u) AND (v), by the chair's order of 09:39 UTC on 2026-12-22, one commit each:
- (u) `leftPlace` says the thing and what it lacks, with no verb ("Merchant guilds, now without an NPC"); a house by its label, without the
  catalogue's figures (`institutionHouseLabelShownIn`; the function of the order keeps them). Four lines the order does not name take the same
  form: `face_not_made`, `handler_house_gone`, `lever_empty`, and "{name}, still named on {pages}". The names pressed under "Add" and
  "Remove" stay as the list prints them, since two sizes of one house share a label.
- (v) `src/components/townPages/NameChoice.jsx`, over `AddingNames.jsx`: "Tie", "Affiliation" and "Role" are names to press in columns, one
  chosen; the search field over more than twelve. Whom a tie stands with now is in the list, on the black blot. The line over the roles is
  the maker's own words and no longer narrows the list; the search field does. No drop-down list is left on the two pages.
CASES: `leftWithoutAVerb` 1; re-aimed: `townPagesNewPersonOrder`, `townPagesPersonDice`, `townPagesDelete`, `noFoldOnASettlementsPage` (its
excuse for the drop-down list is gone). HELD FOR READER 5: `townPagesPersonOneDoor.test.jsx:182`, by the chair's word of 09:55 UTC.
PICTURE: `add-npc-1280.jpg`.
NOT FINISHED: `personAttributePresentation`, `generationForkCensus`, `rulerPlaceLaw` and `editCorpusRatchet` were stopped at 15 minutes, together,
with no result. They are not said to pass.

(w), (x) AND (y), by the chair's order of 10:07 UTC on 2026-12-22:
- (w) Temperament and flaw are names to press through `NameChoice.jsx`, A to Z, the one in use among them on the black blot. A list handed
  no `find` has no search field.
- (x) Goal (both parts), secret, presentation and hook show at most six ready sentences, A to Z. The dealing is
  `src/components/townPages/readyHand.js`: pure, no chance, held by the page for the visit. The die puts in one not shown yet and deals five
  others; nothing comes back until all have been shown. A row pressed, or the maker's own words written, leaves the six standing.
- (y) The people search over a tie says "Search this list: " and the first name of the list. The rumour's page still says "Search people"
  (QUILLS 2 has that page).
DECIDED, open to a word: for these five parts the die now writes the sentence it dealt, where it wrote "ask again" before: the lister's own
draw could have fallen on one already shown. Name, temperament, flaw and tie ask as before. Save is as it was.
TOLD: a sentence the birth wrote for this person alone is not among the ready ones; it stands on the line, and no row is black until one is
pressed. So it was before.
CASES: `townPagesReadyHand` 3 (one for (w), one for (x) on the page, one for the dealing over nine sizes of list).
PICTURE: `npc-page-1280.jpg`, the whole page of a city's ruler: 4,940 px to its end, where it was about 18,000.

AFTER THE GROUND WAS TAKEN IN, a hole of (n) and (q) closed: a tie's sentence may name one of its two people alone, and the Overview went on
printing it after that tie was deleted, changed or set to "None" (one city of the 18 settlements of `removeEntry`). Both of the Overview's
lines are now said again wherever they repeat the old tie's own words. `removeEntry` holds the deletion and "None".

(z) AND TWO LINES OF THE SHEET, by the chair's order of 10:41 UTC on 2026-12-22:
- The constraint is a part of the NPC's page as the hook is: a line, its die, at most six ready lines. It stands only where the saved person
  holds one, before "Delete". No link and no second page.
- `set-person-attribute` takes `constraint` (value, ask, typed; empty words empty it). The lines offered are those the birth chooses among
  (`npcStructure.js :: constraintLinesOf`); the birth's own rule was moved into two named pieces so that both read one home. 253 births
  before and after: the same, byte for byte. On 48 of them all 132 born constraints are among the lines offered.
- No new field in the record. It is written at a birth, on an added person's own card, and where the whole cast is dealt anew: a person that
  dealing keeps is kept whole, and one it does not keep is another person, as with the hook and the goal.
- Words written beside the record before open the line (`townPages/olderWords.js`). Once the line is changed they leave the row with the one
  Save: they first, then the record; where either fails, both stand as they were and the page says it was not saved.
- A town the door refuses shows the refusal alone (the chair's yes of 10:50 UTC). The kit's row for the field stays in the tables; where no
  town page can open at all, the quill still opens the kit's page, as before.
- What is told under a ready sentence stands flush with the sentence, and clear of the black blot.
- Merged with QUILLS 1's ca68044ae3, which clashed in one place of `TownPersonPage.jsx`: a pick keeps UNDO 1's mark of the line it was written
  on. The Save of the line and of the older words beside it is one change to "Undo", with both halves.
CASES: `personAttributeConstraint` 3, `townPagesConstraint` 3. PICTURE: `npc-lower-1280.jpg`, the lower part of the ruler's page.

TOLD, not of this unit: a city's pool of free names now holds about four million (the name maker, from the ground). One "Add NPC" there takes
7 to 20 s, the same before and after (z). `addPerson` and `personAttributeName` do not end within 290 s, each alone, so they are NOT SAID TO
PASS; T2 of the first passes when run by itself with more time (32 s).

MEASURE (`measure/measure.mjs`, 60 settlements, 293 removals; `measure/sequences.mjs`, about 960 removals in runs of seven):
- No error, no refusal. The seat moved by a removal: before, 27 of 56 crises and 2 of 59 institutions; now only where Occupiers leave.
- New findings of the record's battery on single removals: one, "the town can pay" in a city, a line the birth wrote. In the runs: words
  of past events ("the walls held") after the walls are removed; told on the page.
- A removed name still stands: people 0 of 60; institutions 4 of 59 (Resources, Outlook); crises 5 of 56 (History, Services,
  Institutions, Defence); exports 32 of 58 and imports 38 of 60, nearly all on Economics (what is still made here, what is still
  needed) and in words such as "iron tools". Each is told with its page.
- Time of one removal, alone on this machine: city, person 0.03 s, crisis and goods up to 0.6 s, institution up to 0.9 s; metropolis,
  institution up to 1.3 s. While it works the column says "Working...".
- After the governments' tip was taken in: 96 crises removed on 96 more settlements, none refused; the seat moves only when the Occupiers
  leave, and no council outlives its crisis.

DECIDED HERE, each small and open to a word:
- A rumour the share can never show has no eye; it has its quill all the same, else it could be neither edited nor deleted.
- "Add rumour" shows the rumour being added and no longer every other rumour, since each has its own page.
- A new person's and a new rumour's page say only "To keep a way back, take a snapshot first ...": what is added there can now be deleted.
- A name with numbers ("Craft guilds (5-15)") is never parted inside its numbers; the people search on a rumour says "Search people".

LEFT AS IT IS, told:
- Taking out an export can leave an income line that names the good (3 of 58, "Coal Sales"); the page says so before Save.
- Some stored exports are not printed on Economics ("Wild honey"; up to 5 in a city), so they are not on the page either.
- Where the ruler is the only one of the power (thorps mostly) the seat stays empty, and the page says so.
- On a rumour's page who is named and where it is heard are still drop-down lists, as RUMOURS EDIT 1 built them.
- In a settlement of custom content only people can be taken out.

FOR STRIKING (new words): "Also removed"; "Rumour" (the page's heading); "NPCs" (its section); "Working..."; "{name} is still named on
{pages}."; "Your own words on {pages} still name {name}."; the lines of `leftPlace` under WHAT A REMOVAL LEAVES.

RE-AIMED, under the owner's signing of 19:28:49 UTC on 2026-12-20:
- `houseCrisis.test.js`, remove-crisis: the history equal, now but for the founding's line about the removed crisis (cee1df9ccb).
- `townPagesPersonDice`: a tie's list A to Z, now "None" first and then A to Z (2a81989c55).
- `townRumoursPage`: "Remove" on an added rumour, now "Delete", "Yes" on every one (e66ef05bfe); the one quill, now one a rumour.
- `townPagesAddingActions`, `CrisisMark`, `TradeMark`, `OpenList`, `YesNo`, `WeightWarn`: the "Add ..." words and an empty choice, now the
  "Change ..." words and the settlement's own names chosen (2ebcfcef84); `noFoldOnASettlementsPage`: none pressed, now the own names.
- `townPagesPersonDice`, second case: each part's list was the lister's whole list; now temperament and flaw hold the one in use too, and of
  the sentences six at the most stand, ready ones alone; the order, the stakes and the tie as before ((w), (x)).
- `townPagesDelete`, the ruler's case: a temperament is the press itself, no longer a button in a list row ((w)).
- HELD FOR READER 5: `tests/security/townPagesPersonOneDoor.test.jsx:104`, 'Delete' at the end of the list, by the chair's word (387fc5dfdb).
- HELD FOR READER 5: the same file, line 87 alone, by the chair's word of 10:22 UTC on 2026-12-22: the helper also takes a choice that is the
  press itself, as a flaw's now is ((w)). Nothing the six cases claim changes.
- `townPagesPersonQuill` (iii) and (3): the constraint was a link to the kit's page, also under a refusal; now a line of the page, and under
  a refusal nothing ((z)). `personTyped`: the table of bounds has the constraint's too.
- HELD FOR READER 5, by the chair's words of about 10:50 and 11:10 UTC on 2026-12-22: `townPagesPersonOneDoor`, first case, the lines on the link
  and the head's line 10; `editTabsNpcsWordsOneWay`, two entries of PLACES.
- `removalKeepsTheSeat` (my own case): the town with a council is now one whose holder raises it.

RED, NOT SORTED:
- Seen while running (z)'s files, none of them reading what (z) changed, the births being the same before and after it: `bar2PeopleTies` (3),
  `npcStructureBody` (1), `npcConstraintPools` (1), `headOfItsPowerRow` (2), `foundingSeeds.probe` (4), `hookThemeDraws` (1),
  `generatorGoldenMaster`, the driven golden of 360, `heldKeyWriterCensus` A2 and A3, a census of the culture's readers (A4, A7), the layout
  case "Place in Region", `editTabsAgreement` A12, `townPowersSaveFails` (the failure line's words of 51dc918162).
- `townPowersPage` (10 of 12): the ground's own. e47c50436a put "Change powers" in the page's Actions and took the quill "Rename the powers"
  away; the cases still press that quill. This lane changes neither the page nor the test.
- `tests/security/townPagesConnectionsReaders.pglite.test.jsx`, (PC): red at 76fdb4ebf0 too (1 failed, 2 passed there).
- `personAttributeSecret`: "some want is refused beside a new secret", got 0. Looked at once: it counts goals refused on fresh births beside a
  new secret; neither "None" nor a new sentence is on that road. Left here.
- `entropyRootCensus` (2): the count of seeded roots in the domain was past its figure at my base already (41 for 39); two more are mine,
  `goneWords.js` and `removeEntry.js`, each a keyed root of its own. The figure is not moved here.
- `proseWiringCensus` (9), `conflictRelationsTwin` (2), `seatHolderLines` (1): on record as red before this lane (births, STATE); no line they cite was moved.
- `playerFilesAtRest` (f), names `briefs/composers.js`; `finalLinesPrintGate` ARM 3b, names `DossierSearchBar.jsx`; `proseNumerics` (4), names
  `OutputContainer.jsx` and the account pages; `noClampOnDossierText` ARM 2b; `silentFamilyRenders`; `dossierWordsHold`. None of these
  files is changed here.
- `seatChainHolder` (9) and `seatHatsFace127` (3): the births of their seeds; run after the governments' tip was taken in.
- Time run out at 20 s beside other runs, and passed when given longer: `removePerson` (R-7 A3, R-9's pin), `houseRemove` ("a person the
  maker placed there"), `houseAdd` ("a town that took an added person first").

RESUME PLAN: nothing is left to build. At the join take the lane whole; one guarded file is touched, named above.
