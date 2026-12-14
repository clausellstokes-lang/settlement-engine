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
| (iii) case 5, the guarantee for readers | BUILT by PRINTED MEASURE 2, in the commit that carries its section below |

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

# PRINTED MEASURE 2

THE SUCCESSOR BY POINTER (seated 18:22 UTC on 2026-12-14, T-12 point 1; start file
`prompts/START-PRINTED-MEASURE-2.txt` on the record at `d3cc1459d0cf`, its sha256 matched). Its one unit is (iii); then
its close. Written 18:34 UTC on 2026-12-14.

## STEP 1, THE BASE

The lane read by name at `fa3baac925a648563e886cf0e3ad78ec1bc952af`, the checkout the same. `npm ci` exit 0.
`tests/pdf/printedCardLinesAndRumors.test.jsx` by name: 4 of 4 green. Sent to the chair at 18:24 UTC.

## UNIT (iii), THE GUARANTEE OF THE PRINT FOR READERS: BUILT

- THE GUARANTEE (N-145 point 5; T-7 point 5 (b)): A PRINT MADE FOR READERS CARRIES ONLY WHAT THE READERS' RECORD HOLDS;
  NO PRINT GIVES A READER WHAT THE PAGE WITHHOLDS. The new file `tests/security/playerBookWithholdsMakersWords.test.js`,
  beside `playerFilesAtRest.test.js`, makes the Player Book as its one caller makes it (each save through
  `printRecordOf(..., { audience: 'owner' })`, then `collectWorldBook` and `generateWorldBook` in mode 'player') and
  holds, over a field of born towns, that the book carries IN ITS COLLECTED MODEL AND IN ITS PAINTED TEXT no roots' line
  and no bond's line of the maker's record, no rumor's telling or place it is heard, and no rumor's kind, what is so or
  card (the fold's own forms, "DM truth" with them in the text). The maker's words are computed in the same run by the
  maker's own functions (`rootsLineOf`, `bondLineOf`, `townRumorWordsOf`).
- THE FIELD, its seeds and its counts: nine towns held as a save holds them (normalized, the public stamp written), at
  the store's default dials `pm2-reader-thorp`, `-hamlet`, `-village`, `-town`, `-city`, `-metropolis`, and at the
  criminal dial 80 with the stress infiltrated `pm2-reader-village-d`, `-town-d`, `-city-d`. Roots' lines 255 in 9 towns;
  bond's lines 71 in 8 towns (the thorp holds none); rumors 50 in 9 towns. Town by town (cards, roots, bonds, rumors):
  thorp 1, 1, 0, 1; hamlet 9, 8, 2, 3; village 7, 7, 2, 4; town 27, 27, 7, 6; city 71, 70, 20, 8; metropolis 85, 83,
  24, 10; village-d 6, 6, 4, 4; town-d 23, 23, 4, 6; city-d 32, 30, 8, 8. The file's first case holds the field not
  vacuous by floors under these counts, and the maker's own book of the same towns names their people (a control).
  The reader of the painted text is a control too: it finds each town's own name and a listed person in the text.
- GREEN ON THE BASE, 3 of 3 (as the start file foresaw: the book gains nothing by the signed plan). NO FIND.
- ITS PLANT, ONE, in `src/utils/generateWorldBook.js` (the maker's rumors' tellings and roots' lines handed into the
  book's town entry, its overview, in `collectWorldBook`): RED, 2 of 3 (the collected model 214 finds, the painted text
  77; the field's case green). Taken out by restoring the file from its copy: sha256
  `ec772f11f56c64fb7b8312feab80bba110cce79b726f51a0c7a167f913de088e` before and after, equal; nothing under `src` moves.
- (a) THE ROW IT OWES: one row in `scripts/mutation-coverage-manifest.json`, kind `rationale` with its text inline, as
  the rows of `tests/copy/` beside it carry theirs: what it proves, by guarantee, and that its plant's red run stands
  here. Nothing else in the manifest moves.
- (b) RUN BY NAME before the push:
  - the new file: 3 of 3 green;
  - `tests/security/playerFilesAtRest.test.js`: 8 of 9; ONE RED, NOT THIS LANE'S: case (f), the census of feeds, its
    row `src/domain/briefs/composers.js` unread. RED THE SAME on this lane's base `fa3baac92` and on the join's base
    `4fca7c8dc6f9` (each run in a scratch worktree, 1 failed, 8 passed);
  - `tests/lint/mutationCoverageManifest.test.js`: 9 of 10; ONE RED, NOT THIS LANE'S: the totality case names eight
    files of other lanes (`capturedHiddenPowerIds.pglite.test.jsx` and the seven `served*.pglite` files under
    `tests/security`), the veil's eight of T-2 point 3; THIS FILE is not among them, so its row holds;
  - the three push gates (`typecheck:ratchet`, `typecheck:domain:strict`, `lint`): each exit 0.
- No golden, no ceiling, no stored picture, no figure of births moved.

## FOR THE OWNER, OLD BESIDE NEW, IN PLAIN WORDS

PRINTED MEASURE 1's table of the words a reader will see stands as above (the maker's own document alone). This unit
adds no word anywhere: it is a guarantee, in one plain sentence: THE PLAYER BOOK, THE ONE PRINT MADE FOR READERS, CARRIES
NONE OF THE MAKER'S ROOTS' LINES, BOND'S LINES OR RUMORS, NOR ANY RUMOR'S TRUTH, AND A TEST NOW HOLDS IT SO.

## FOR THE JOINER

The lane's base: `4fca7c8dc6f9` (the join at merge 46). Its tip: the commit that carries this section. Every file
outside `docs` the lane changed since its base:
`src/pdf/SettlementPDF.jsx`, `src/pdf/primitives/CardVoice.jsx`, `src/pdf/sections/AIAppendix.jsx`,
`src/pdf/sections/FaithWar.jsx`, `src/pdf/sections/NotableNPCs.jsx`, `src/pdf/sections/Timeline.jsx`,
`src/pdf/sections/TownRumors.jsx` (new), `src/pdf/variants.js`, `src/utils/generateSettlementPDF.js`,
`tests/pdf/printedCardLinesAndRumors.test.jsx` (new), `tests/security/playerBookWithholdsMakersWords.test.js` (new),
`scripts/mutation-coverage-manifest.json` (one row). Reds met on this lane and not its own, each the same on the join's
base: `tests/lint/writerReach.walker.test.js` (9 of 52, unit (ii) above); `tests/security/playerFilesAtRest.test.js`
case (f); the manifest's totality case for the veil's eight.

## NAMED, NOT BUILT (REPORT part 4)

- P2, the Foundry module: the lines and the chapter on its person pages. FOUNDRY.
- P3, the Campaign PDF: no person card and no rumor; nothing named. CAMPAIGN.
- P4, the World Book: a rumors' entry in its town dossier. WORLDBOOK.
- P5, the Player Book: following a share's own choices, once the players' gain is joined and the chair rules which
  veil it is cut under. PLAYERS.

## SIGNED BY THE SEAT (N-96), PRINTED MEASURE 2

- `scripts/mutation-coverage-manifest.json`: old, no row for the new file; new, its one `rationale` row, inline. Cause:
  the file this unit adds (N-96 (a)).
- The file's name and form: one file, three cases (the field's control, the collected model, the painted text); the
  painted text read through the shared reader `tests/helpers/jsPdfPaintedText.js`, its runs joined so a wrapped line
  rejoins at its break, each word checked as written and as the book's text pass writes it. The cheaper of two honest
  readings (the other: a file a case).
- The field: nine towns, the six sizes and three at the criminal dial, rather than the measure's 528 (the floors in the
  file hold it not vacuous; the time is about seven seconds).

## FOR THE OWNER'S SIGNING

Nothing from this seat.

## CLOSE

`PRINTED MEASURE 2 BUILT` at the commit that carries this section, said to the chair by message with its sha.

## RESUME PLAN (for a successor on another account, alone)

NOTHING OF ROW P1 IS OWED: units (i), (ii) and (iii) are built and pushed. The chair reads unit (iii) and names the lane
to the joiner. If a further unit reaches a successor by message:
1. Read COMMON-TWENTIETH, the start file the chair names, `REPORT.md` and this file; fetch the record and read every
   entry of `CHAIR-HANDOFF-TWENTIETH.md` that names PRINTED MEASURE or this lane. `npm ci`.
2. Check out `lane/printed-measure-2026-12-14` at its remote tip; run by name
   `tests/pdf/printedCardLinesAndRumors.test.jsx` (4 of 4) and `tests/security/playerBookWithholdsMakersWords.test.js`
   (3 of 3): green is the base. The reds named under FOR THE JOINER are not this lane's.
3. A find goes to the chair by message alone, at once, nothing of it in any file.
4. Push only by `git push origin HEAD:refs/heads/lane/printed-measure-2026-12-14`, never forced, no pull request.
