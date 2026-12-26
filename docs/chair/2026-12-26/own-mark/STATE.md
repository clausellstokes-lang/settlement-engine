# STATE: the signature beside words the maker typed (lane own-mark, 2026-12-26)

## The shape of point 4, and why

- An entry of `dossier_edits`: `typed: true`, absent where it is not so. Named in ENTRY_KEYS, read by `readEdit` alone, sent by the editing page's Save.
- A person's lines, and the role of one who was added: `dmNotes.typed`, `{ <person's id>: { <the line's place on the card>: <code> } }`. The code (11 signs, the
  one the count of suggestions makes) is of the words the line had before its first typing, so that they are known again when they are put back.
- A rumour: `typed: ['words', 'truth']` (those of the two that were) on the maker's choice, beside the words, in `dmNotes.rumours`.
- Why the maker's notes (`dmNotes`): every reader's road drops them whole today, on the client and on the server, the whole share and the import among
  them (the rumours' ruling of 2026-12-21). A key on the person's card would have to be cut on each road by itself, and one forgotten road would tell it.
  It is part of the record, so undo, redo, versions and a copy of one's own carry it with no line of theirs changed. It is kept by the person's id, so no
  new name moves it. At a new forging of the people it goes with whoever is kept, under the id they have then, and with nobody else.
- The door (domain/townEdit/door.js) lays it and takes it off: a line that another choice or its own re-dealing moved is typed no more.
- Read beside these: a prose field of the record's edit ledger (`_userEdits`: an institution's own description would stand there; no page writes one today), and
  things made in the Compendium.
- THE ONE FUNCTION: `typedParts(saved, shown)` in src/domain/editKit/typedByMaker.js, by address, each with its fields.
- `wordsCompared`, `namesOf` and `suggestionCode` moved letter for letter to src/domain/editKit/wordsCompared.js; src/lib/suggestionTally.js hands them on.

## Done

- The mark, its places (every part's own group, a rumour's row, a phone), the Save, the person's page, the rumour's page, the enhanced text, the Guide's sentence,
  the brand book, 273 with supabase/rollback/273_typed_by_the_maker.down.sql, held on the whole chain (tests/security/typedByTheMaker.pglite.test.js).
- 273 also restates the maker's own answer on whether the shared copy is up to date: the copy holds no `typed`, so entries are compared with it aside.
- The columns, measured at 1180 on History, NPCs, Rumours and Economics: signature 1023, eye 1059, quill 1095, the last two the same with it and without it.
- The photographs were seen by the first chair and are out of the tree again (they stand in the lane's second commit).
- The first chair's word on the pictures: whoever was added with no house had their role printed twice on their card, by the page as in the sample. It stands once now, on
  NPCs and on the shared page (NPCsTab.jsx); the PDF's lists had it once already. tests/components/roleSaidOnce.test.jsx.

## For the merger

- Before the page: 271, 272, 273. The page's Save is refused by 259's check.
- The pins of the migration head (docs/CURRENT_STATE.md, docs/DEPLOY.md, scripts/ops/migration-rehearsal.mjs and its test) stand at 270: they move once 271 and 272 are in.
- The engine bundle (supabase/functions/_shared) carries the town editor's door and is to be made anew: `npm run build:edge-shared`. Not this seat's files.

## Open, or as it is on purpose

- An own thing of the Compendium has its signature where a row has a column for marks: an institution's and a power's. The one function names a resource, a service and a
  crisis too (`own:<kind>:<name>`), but Resources, Services and Crisis have no marks and no "Hide marks" today; there the star stands as before. Custom content is closed
  at present, so nobody meets it.
- A person's line put back to words the forge wrote for that person alone is known again where it was typed over directly. Where a suggestion was saved in between, those
  words are no longer kept anywhere but in "Undo" and the versions, and typing them out by heart counts as typing.
- Red, and of this lane by its order: the pins of the migration number and head (architectureFreshness, docCounts, deployRunbookFreshness, testRatchet's owner-gated row,
  migrationRehearsal), until 271 and 272 are in and the head's pages are written.
- Red on the join's own head in the same way, run there to know it: the engine bundle's cases (engineTownChange, engineGenerateRecordOpsRest), appVoice, guideControls,
  sourceCitationIntegrity, writerReach, storedTitleHonorific127, printedFiguresOnPlayersPage, organicPeopleTowns, dossierWordsHold, ruinFilterRoster by seatKept.js alone.
- The size check of the build is red as on the join: the first paint is 40 bytes heavier with this lane, 376,979 against 376,939 zipped; its style sheet is the same.
- Past their 20 seconds beside other work: logMask on the map road (on the join's head too, alone), foodBroughtIn, balanceCodes, houseChosenClauses. Alone, foodBroughtIn and
  houseChosenClauses are green here. rumourNames' longest case takes 14 seconds where it took 10: it saves hundreds of rumours, and each Save now asks who typed them.
- A breach of the rules, told at once: one early search over tests/ left out two of the nine files only. None was opened or run, and none was listed.
