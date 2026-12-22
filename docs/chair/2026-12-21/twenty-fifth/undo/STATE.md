# UNDO 1: "Undo", then "Redo", in the bookmark's Actions

Lane `lane/undo-2026-12-22`, cut from `lane/removing-2026-12-22` at 1beb496fa6. The ground is NOT merged in yet (HELD, below).

BUILT
- 5419302842: the line, the memory, the four roads, the open pages.
  - `src/store/lastChange.js`: one held change under the key `lastChange`: what stood before, what stands after; remembers, compares, forgets.
  - `src/components/lastChange/`: `useUndoLine.js` (the line), `pressLastChange.js` (the press), `takeBack.js` (the writers, loaded at the
    first press).
  - `writeSavedRecord` in `townEditSession.js`: the one write of a record, for Save, Undo and Redo. A failed write no longer leaves the copy at work.
  - `townPages/useLastPress.js` and `useChosenSteps.js`: the last press not yet saved; the very steps are laid back, never made again.
  - `townPages/carryHides.js`: the carry of a renamed power's hides, moved whole out of the powers' page, used by both.
- ce23d2eb5d: one sentence at the head of every page that adds or takes out (the chair, 09:16 UTC). It is drawn on a new rumour's page too,
  where no line stood.
- aaae3b47d9: the re-aim that goes with it.
- f34c4c84df: REMOVING 1's tip 46135c75c8 merged in. cc4df36ed3: its deletion (`townPages/partRemoval.js`) is one change with two halves.
  "Undo" lays the record, closes the card's eye again where it was closed, then lays the words; where the eye cannot be closed the card does
  not come back. "Redo" leaves the closed eye on the row, where no page draws it.
- ed8d0aff55: a part's words go back through the kit's one door (`tests/security/editKitPage.test.jsx` asks it).
- HELD FOR READER 5, 2dc4310e79: a settlement of an older shape is written once before its first eye closes. Case:
  `tests/components/eyeOnAnOlderShape.test.jsx`, red before the cure; its plant reds it.

SEEN IN A BROWSER at 1280, on a forged town saved on the device: Undo gave the record from before letter for letter, Redo the one from after;
on a text's page the field's own undo took typed words back, and "Put back" was one press. PICTURE: `pictures/institutions-redo-1280.jpg`.

HELD: THE MERGE OF THE GROUND (d8a1a1d27a).
- The commit check refuses it: packet EM-R3 in `docs/implementation/PACKET_MANIFEST.json` names
  `function assertStableGeneratedRoster(currentFactions, projectedFactions) {`; d25acbb09b gave that function a third argument.
- Proposed: that one line of the manifest takes the function's new head, on the ground, by its keeper. Not cured here, and no check passed by.
- Two files meet: `TownBacksPage.jsx` and `TownPowersPage.jsx`. Settled already: `two-files-on-the-ground.patch` holds both as they stand on
  the ground with this lane's lines (`git checkout d8a1a1d27a -- <the two>`, then `git apply` it). With it `undoLine`, `lastChange` and the
  pages' cases passed on the merged tree; only `townPowersPage` (10) and one pin of `townPowersSaveFails` were red there.

FOR STRIKING
- "Undo the last change on {page}", "Redo the last change on {page}": the page is the tab the change was made on.
- "This was not undone. Try again." and "This was not brought back. Try again.", under the line in its quiet ink.
- OUTSIDE, neither counted nor cleared: the eyes, the Sharing page.
- OUTSIDE, and a held record is dropped: a page forged again, a snapshot restored, marked as in play, an event of the Realm.
- A rename is taken back by a rename (the chair, 09:12 UTC), in play too, with its line in the chronicle. It is not letter for letter: the record
  keeps its mark that the maker named it.
- On an open page the letters written into one field are one press until the field is left. Of a text's own field the browser's undo decides.
- Notes typed and not saved are taken back before any saved change, so that Undo never writes over them.
- A power hidden after its rename is hidden under its old name too once the rename is taken back; where that cannot be done nothing is undone.
- A press after which the row holds another record takes the line away without a word.

RE-AIMED, under the owner's signing of 19:28:49 UTC on 2026-12-20
- `tests/ui/townPagesYesNo.test.jsx` (G7) and `townChangingPage.test.jsx:87`: the old sentences, now the chair's one (aaae3b47d9).
- `tests/build/townEditSessionLazy.test.js`: one case added, none changed.

STOP, WAITING FOR THE CHAIR'S WORD
- `tests/security/printedFiguresOnPlayersPage.test.js`, "a hidden power has one writer": the line it names under `TownPowersPage.jsx` stands
  letter for letter in `townPages/carryHides.js` now. Proposed: that row's file name moves with it. Two other rows of the same red,
  `rumorLift.js` and `foldSeat.js`, are not of this lane.

RED, NOT SORTED (none names a file changed here, unless said)
- `townPowersSaveFails`, last case: expects "Could not save this. Try again.", the page's word is "This was not saved. Try again.".
- `townBacksProjection`, the city: figures one apart (23 to 20, now 24 to 21).
- `townRenameReachesCampaign` (e), (h): the corpus towns of the premise are missing. The rename's file is changed here by one handed function.
- `idlessRecordKeepsItsId` (b): Daily Life re-deals after a rename. The same file.
- `lifecycleRoundTrip`: `gallery_summary` not registered; a cleared anonymous draft.
- `libraryDetailNoApplyRegenerate`: a word of `NextActionRail.jsx`. `forcedHouseNotes`: the picker's help line.
- `observedShapeReaders` (6): the frozen inventory; its own list names no file changed here.
- `tests/security`: `editKitCarryFold` (a kept person keeps the same id), `editTabsAgreement` A12 (the Officials where the Town Council stood),
  `printedFiguresOnPlayersPage`, the two twins (nine towns). None reads a file changed here.
- `townPagesPersonQuill`, "Add NPC": red once beside 55 other files, green alone and in a second run of 17.
- On the merged tree alone: `townPowersPage` (10), which presses a quill the ground no longer draws.

NOT RUN: the whole suite; `tests/build/vendorPdfLazy.test.js` (it needs a build): two first-paint files grew by one argument each.

RESUME PLAN
1. When the manifest's line is cured on the ground, merge it: the two files by the patch, everything else meets by itself.
2. Run `undoLine`, `lastChange`, `townPowersPage`, `townBacksPage`, `townRumoursPage` by name; push.
3. QUILLS 1 and REMOVING 1 hold by message how a press that writes two things is one change (`asOneChange`) and how a page hands its last press.
