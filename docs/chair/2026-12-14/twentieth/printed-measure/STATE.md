# PRINTED MEASURE 1: STATE (the build of row P1)

THE CHAIR'S WORD of after 17:34 UTC on 2026-12-14 (to be written as T-7): the plan of `REPORT.md` part 4, row P1, (a) to
(g), IS SIGNED, AND THIS SEAT BUILDS IT on its own lane, to its line. THE ORDER, each unit red first with one plant,
pushed alone with one line to the chair: (i) the two lines on the cards (case 1; cases 3 and 4 as far as they reach);
(ii) the chapter (case 2; cases 3 and 4 whole); (iii) case 5, the kept guarantee for readers. ROW P5 stays cut at rest
and gains nothing; rows P2 to P4 are not built. The find of 17:20 UTC is the veil's lane's; nothing of it is here.

STATE LINE: branch `lane/printed-measure-2026-12-14`; the report at `5f71dec6e622`; base of the build the same tree
(the join at merge 46, `4fca7c8dc6f9`).

## UNITS

| unit | status |
|---|---|
| (i) the two lines on the cards | BUILT (this commit). See below |
| (ii) the chapter "Rumors in <town>" | NEXT |
| (iii) case 5, the guarantee for readers | after (ii) |

### UNIT (i), THE TWO LINES (written 17:39 UTC)

- THE CURE. `src/utils/generateSettlementPDF.js` builds, on the caller's thread beside the quotes, `cardLines`: the
  person card's id (`personCardId`) to `{ roots, bond }`, the very `rootsLineOf` and `bondLineOf` the maker's page
  prints from (taken through `voicePlan.js`, which already re-exports both, so no new module enters the export's
  graph but `cardIds.js`); a person with neither has no entry; a throw prints none. `SettlementPDF.jsx` takes the
  prop `cardLines` and hands it to Notable NPCs alone. `src/pdf/primitives/CardVoice.jsx` gains `CardRoots`, the
  print twin of the screen's, beside the quote's twin (as the screen keeps both in one file): the roots' line, then
  the bond's line, plain type in the quote's size and colour, no label. `NotableNPCs.jsx` stands it directly above the
  quote on both card forms (the full card and the compact card); the name rows and the quick reference gain nothing.
- THE CASES, `tests/pdf/printedCardLinesAndRumors.test.jsx`, over three born towns (seeds `pm1-lines-village`,
  `pm1-lines-town`, `pm1-lines-city`), the document taken from the export's own entry point with the renderer's
  `pdf()` caught: 1. every printed person card carries the maker's two lines letter for letter, or none, and no other
  card's: RED ON THE BASE ("Predojka Karpov's card ... to include 'Old family in the place.'"), GREEN WITH THE CURE.
  3. the Timeline Packet and the Campaign State print no such line: green; PLANT, Campaign State's `notableNpcs` set
  true in `src/pdf/variants.js`: RED; taken out, sha256 `9ade49ea...5410` equal. 4. the render worker's closure
  reaches neither `roots.js` nor `bonds.js`: green; PLANT, an import of `roots.js` at the head of the print primitive:
  RED; taken out, sha256 `e37cb2b6...0ec1` equal.
- RUN BY NAME, GREEN: `tests/pdf/cardVoicePdf.test.jsx`, `tests/build/pdfWorkerNoVoices.test.js`,
  `tests/architecture/engineCoreLazyEdge.test.js`, `tests/pdf/notableNpcsByteRender.test.js`,
  `tests/build/voicesLinesLazy.test.js`, `tests/lint/finalLinesPrintGate.walker.test.js`,
  `tests/pdf/pdfFieldManifest.walker.test.js` (35 cases).
- NO GOLDEN, NO CEILING, NO STORED PICTURE MOVED. Nothing passes through the view model.

## SIGNED BY THE SEAT (N-96)

- The print twin `CardRoots` stands in `src/pdf/primitives/CardVoice.jsx` beside the quote's twin, as the screen's
  `CardRoots` stands in `components/primitives/CardVoice.jsx`: one file more than the plan's list was cheaper than a
  new primitive file, and it mirrors the screen.
- The cases 1, 3 and 4 stand in one new test file under `tests/pdf/`; case 4 there rather than in
  `tests/build/pdfWorkerNoVoices.test.js`, so that no existing test file is edited.
- From the report: the tool kept in this folder; the field normalized as a save; the chapter's place by the tabs'
  order.

## FOR THE OWNER'S SIGNING

Nothing yet.

## RESUME PLAN (for a successor on another account, alone)

1. Read COMMON-TWENTIETH, the start file, `REPORT.md` (part 4, row P1, is the signed plan) and this file; fetch the
   record and read T-7 and every entry naming PRINTED MEASURE. `npm ci`.
2. Check out `lane/printed-measure-2026-12-14` at its remote tip; run `tests/pdf/printedCardLinesAndRumors.test.jsx`
   by name: green is the base of the next unit.
3. UNIT (ii), THE CHAPTER: case 2 written red first in the same test file (every rumor the maker's tab shows,
   `townRumorWordsOf`, stands in the chapter with its telling, where it is heard, "DM truth", "<kind>. <so>" and
   "<tab>: <name>", in the tab's order; a town with none has no chapter and no contents row); then the cure: the caller
   builds the rumors' words as plain strings beside `cardLines`; a new section `src/pdf/sections/TownRumors.jsx`
   headed "Rumors in <town>" (the page's own label), placed after History & Founding and before Faith & War; the row
   `rumors` in `src/pdf/variants.js` (Draft Brief and Canon Dossier true, Timeline Packet and Campaign State false);
   the contents' row with the same words. Case 3 widened to the rumors' words, case 4 to `src/domain/rumors/` and
   `src/data/rumors/`; one plant each. The contents' numbers after the chapter move by one: a pin that moves by it is
   the seat's to sign (N-96 (a)); a golden is a STOP.
4. UNIT (iii), CASE 5: a new file under `tests/security/` beside `playerFilesAtRest.test.js`: over a field of towns
   the Player Book carries no roots' line, bond's line, rumor's telling, kind, truth or card of the maker's; green;
   one plant (the maker's lines handed to it) red. If the coverage manifest
   (`tests/lint/mutationCoverageManifest.test.js`) asks a row for the new file, the row counts a file the unit adds
   (N-96 (a)).
5. Push each unit alone by `git push origin HEAD:refs/heads/lane/printed-measure-2026-12-14`, one line to the chair.
   Close: `PRINTED MEASURE 1 BUILT <sha>` or `PRINTED MEASURE 1 STOP <where>`.
