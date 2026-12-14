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
| (i) the two lines on the cards | BUILT, pushed `e48072d97`. See below |
| (ii) the chapter "Rumors in <town>" | BUILT, pushed `d9d7e0dd9`. See below |
| (iii) case 5, the guarantee for readers | NOT STARTED: the seat stopped at its context line (300,000 by its estimate) before it; the RESUME PLAN's step 4 is the whole of it |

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

### UNIT (ii), THE CHAPTER (written 17:54 UTC)

- THE CURE. `src/utils/generateSettlementPDF.js` builds `townRumors` beside `cardLines`: every rumor of
  `townRumorWordsOf` (the tab's own function), as `{ telling, heard, kind, so, card: { tab, name } }` plain strings; a
  throw prints no chapter. `src/pdf/variants.js` gains the row `rumors`: Draft Brief and Canon Dossier true, Timeline
  Packet and Campaign State false. `src/pdf/SettlementPDF.jsx` prints the new section `src/pdf/sections/TownRumors.jsx`
  after History & Founding, where the row holds and a rumor stands; the contents gain the row with the same words. The
  section: the band headed "Rumors in <town>" (the tab's label), no headline sentence; one block a rumor, in the tab's
  order: the telling; where it is heard; "DM truth"; "<kind>." and what is so; "<tab>: <card>".
- THE CASES: 2. the chapter holds every rumor of the tab in its order with the fold's words, and the head stands in the
  contents and on the chapter: RED at unit (i)'s tip ("one chapter: expected +0 to be 1"), GREEN with the cure. 3.
  widened to the rumors' tellings and places: green; PLANT, Campaign State's `rumors` set true: RED; taken out, sha256
  of `src/pdf/variants.js` `a7e8de74...a108` equal. 4. widened to `src/domain/rumors/` and `src/data/rumors/`: green;
  PLANT, an import of `rumorWords.js` at the head of the section: RED; taken out, sha256 of `TownRumors.jsx`
  `7b05294c...bb74` equal.
- RUN BY NAME (31 files: the PDF suite's files that name the document, its variants or its entry; the export
  controls' components; the build's PDF and voices guards; the edge guard; the view model's golden): 30 GREEN. ONE
  RED, NOT THIS SEAT'S: `tests/lint/writerReach.walker.test.js`, 9 of 52 cases, RED THE SAME ON THE JOIN'S BASE
  `4fca7c8dc6f9` (run in a scratch worktree, 9 failed, 43 passed): its frozen register's counts and digest. Not
  repaired here (CLAUDE.md: no unrelated gate is repaired); told to the chair.
- NO GOLDEN MOVED: the view model's golden is green; nothing passes through the view model.

### WORDS A READER WILL SEE, OLD BESIDE NEW (COMMON point 9), the maker's own document alone

| where | old | new |
|---|---|---|
| a Notable NPCs card, above its quote | (nothing) | the card's roots' line and bond's line, the page's own words |
| the contents, after History & Founding | (nothing) | "18 Rumors in <town>" |
| the contents and the chapters' bands | "18 Faith & War", "19 Timeline", "20 AI Appendix" | "19 Faith & War", "20 Timeline", "21 AI Appendix" |
| a new chapter after History & Founding | (nothing) | the band "18 Rumors in <town>"; a block a rumor: telling, where heard, "DM truth", "<kind>. <what is so>", "<tab>: <card>" |

### WHERE THE SEAT STOPPED (written 17:58 UTC)

At its context line, with units (i) and (ii) pushed green and nothing unpushed. The tip: `d9d7e0dd9` and the push of
this STATE after it.

## SIGNED BY THE SEAT (N-96)

- The print twin `CardRoots` stands in `src/pdf/primitives/CardVoice.jsx` beside the quote's twin, as the screen's
  `CardRoots` stands in `components/primitives/CardVoice.jsx`: one file more than the plan's list was cheaper than a
  new primitive file, and it mirrors the screen.
- The cases 1, 3 and 4 stand in one new test file under `tests/pdf/`; case 4 there rather than in
  `tests/build/pdfWorkerNoVoices.test.js`, so that no existing test file is edited.
- The contents' and bands' numbers of the three chapters after the new one move by one (signed in advance by the
  chair, plan (g)); no test pinned them.
- The chapter's band carries no `sub` and no headline sentence: the tab's section has none (N-90).
- From the report: the tool kept in this folder; the field normalized as a save; the chapter's place by the tabs'
  order.

## FOR THE OWNER'S SIGNING

Nothing yet.

## RESUME PLAN (for a successor on another account, alone)

1. Read COMMON-TWENTIETH, the start file, `REPORT.md` (part 4, row P1, is the signed plan) and this file; fetch the
   record and read T-7 and every entry naming PRINTED MEASURE. `npm ci`.
2. Check out `lane/printed-measure-2026-12-14` at its remote tip; run `tests/pdf/printedCardLinesAndRumors.test.jsx`
   by name: green is the base of the next unit.
3. UNIT (ii) IS BUILT; what follows is how it was built, for a reader. THE CHAPTER: case 2 written red first in the same test file (every rumor the maker's tab shows,
   `townRumorWordsOf`, stands in the chapter with its telling, where it is heard, "DM truth", "<kind>. <so>" and
   "<tab>: <name>", in the tab's order; a town with none has no chapter and no contents row); then the cure: the caller
   builds the rumors' words as plain strings beside `cardLines`; a new section `src/pdf/sections/TownRumors.jsx`
   headed "Rumors in <town>" (the page's own label), placed after History & Founding and before Faith & War; the row
   `rumors` in `src/pdf/variants.js` (Draft Brief and Canon Dossier true, Timeline Packet and Campaign State false);
   the contents' row with the same words. Case 3 widened to the rumors' words, case 4 to `src/domain/rumors/` and
   `src/data/rumors/`; one plant each. The contents' numbers after the chapter move by one: a pin that moves by it is
   the seat's to sign (N-96 (a)); a golden is a STOP.
4. UNIT (iii), CASE 5, THE ONE THING OWED: a new file under `tests/security/` beside `playerFilesAtRest.test.js`
   (read its head for how it makes a Player Book: `generateWorldBook` in mode 'player', the saves handed through
   `printRecordOf(..., { audience: 'owner' })` as `CampaignFolder.jsx` line 16 hands them). THE GUARANTEE: A THING THE
   READERS' RECORD WITHHOLDS STANDS ON NO PRINT FOR READERS: over a field of born towns, the Player Book's collected
   model and its text carry no roots' line, no bond's line (`rootsLineOf`, `bondLineOf` of the maker's record), no
   rumor's telling or place, and no rumor's kind, what is so or card (`townRumorWordsOf`). Green on this tip; ONE PLANT
   (the maker's lines or rumors handed into the Player Book's town entry in `src/utils/generateWorldBook.js`): red;
   taken out, sha256 shown equal. `tests/security` is an enforcer folder of `tests/lint/mutationCoverage.shared.mjs`,
   so the new file needs a row in `scripts/mutation-coverage-manifest.json`: of the kind the security proof files
   beside it take (for instance `tests/security/veilMarksOnPlayersPage.test.jsx`: `rationale` with a `ref`), never
   `uncovered`, saying what is proven and where its red-first proof stands (T-2 point 3 (a)'s precedent). That row
   counts a file the unit adds (N-96 (a)); if the manifest's form asks more than one row, it is a stop for the chair.
   Run by name before the push: the new file, `tests/security/playerFilesAtRest.test.js`,
   `tests/lint/mutationCoverageManifest.test.js` (its totality case may already be red on the join for the veil's
   eight rows, T-2 point 3: then only this file's row is this unit's).
5. Push each unit alone by `git push origin HEAD:refs/heads/lane/printed-measure-2026-12-14`, one line to the chair.
   Close: `PRINTED MEASURE 1 BUILT <sha>` or `PRINTED MEASURE 1 STOP <where>`.
