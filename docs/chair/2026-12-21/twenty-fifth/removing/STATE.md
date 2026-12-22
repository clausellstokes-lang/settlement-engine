# REMOVING 1, STATE (lane/removing-2026-12-22, cut from 76fdb4ebf0; the governments' tip fafc0881b8 taken in by 4b964a9226)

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
PICTURES at 1280, looked at: `pictures/change-institutions-1280.jpg`, `npc-delete-1280.jpg`, `rumour-1280.jpg`.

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
- HELD FOR READER 5: `tests/security/townPagesPersonOneDoor.test.jsx:104`, 'Delete' at the end of the list, by the chair's word (387fc5dfdb).
- `removalKeepsTheSeat` (my own case): the town with a council is now one whose holder raises it.

RED, NOT SORTED:
- `tests/security/townPagesConnectionsReaders.pglite.test.jsx`, (PC): red at 76fdb4ebf0 too (1 failed, 2 passed there).
- `personAttributeSecret`: "some want is refused beside a new secret", got 0.
- `playerFilesAtRest` (f), names `briefs/composers.js`; `finalLinesPrintGate` ARM 3b, names `DossierSearchBar.jsx`; `proseNumerics` (4), names
  `OutputContainer.jsx` and the account pages; `noClampOnDossierText` ARM 2b; `silentFamilyRenders`; `dossierWordsHold`. None of these
  files is changed here.
- `seatChainHolder` (9) and `seatHatsFace127` (3): the births of their seeds; run after the governments' tip was taken in.
- Time run out at 20 s beside other runs, and passed when given longer: `removePerson` (R-7 A3, R-9's pin), `houseRemove` ("a person the
  maker placed there"), `houseAdd` ("a town that took an added person first").

RESUME PLAN: nothing is left to build. At the join take the lane whole; one guarded file is touched, named above.
