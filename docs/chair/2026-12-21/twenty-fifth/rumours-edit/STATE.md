# RUMOURS EDIT LANE STATE (lane/rumours-edit-2026-12-21)

## RUMOURS EDIT 2 (taken up at 4c44c66305, about 23:00 UTC on 2026-12-21)
- THE THREE REDS OF (3)'S RUN ARE THE BASE'S: run by name at 4634dfc17b in a tree of its own, the same four cases are red
  there: dossierPhoneFloorAllViews 2 of 3, economyReadModelCoverage.walker 1 (EXACT SET), and
  tests/security/printedFiguresOnPlayersPage 1 (the named limit F5-H). NO STOP. None re-aimed.
- CONDITION (a) PROVED BY A RUN: tests/store/rumourEditsKept.test.js ADDED, green 3 of 3: the account's save, the row
  written, and a fresh read on another device (the list's and the one row's); a save made offline, the outbox's payload, the
  page reloaded, the replay and the row; the device's own library, saved and reloaded. Red 2 of 3 with `dmNotes` cut from
  the cloud write (a plant in lib/saves.js, taken out); the third road does not pass that line. No source file changed.
- (4) THE PICTURES, from the site itself (the whole app on its dev server, a maker's stored save of the test town
  rr-germanic-town-5, Niederbrunn; old 4634dfc17b, new this tip), in pictures/, old above new in one image:
  tab-maker-edit (desk: the tab without and with its quill and "Add rumour"), tab-edited-rumour (desk: the first rumour in
  the maker's words, the fourth with another person chosen), tab-maker (phone 390: no quill; the two are the same image,
  byte for byte). The page has no old one: page-new, page-edited-new, page-add-rumour-new (desk).
- FOUR FAULTS THE PICTURES SHOWED, CURED (TownRumoursPage.jsx, townPages.css): each rumour ran straight into the next (now
  apart by the person's page's own gap); the search of people showed no words ("Search people", its label, now stands in
  it); "Heard at" stood above its field where "Named" stands beside (now both beside); the pool's found lines stood centred
  and bold, and its search drew the browser's own cross (now drawn as the person's page draws options and the adding page
  its search). One case ADDED to tests/ui/townRumoursPage.test.jsx (a pool line found, pressed, added), 7 of 7 green.
- READER 4's THREE CURES, the cases and the nits, with the chair's order on "Named" (each read by READER 4, and stands):
  - F1 and F2: d9253651e0. rumourTakeBack.js reads the row first; what the row or the store's copy still lifts and the
    record no longer holds is taken back, the row's own hides and eyes kept; a row not read is a refusal. What is owed is kept
    past the page's closing and tried again at its next Save, alone; the page says it in the chair's words. 12 cases, 11 red
    before it. The record's own save refused now also leaves Save live (it was disabled under "Try again").
  - F2's LAST ROAD (READER 4 on 69fb849154): 4324b2cad6.
    A take-back owed and a press owed are kept side by side; the press owed is cleared by a press that landed, or where the
    town is no longer shared. 2 cases, both red before it (the two removals; the same with a refusal between them).
  - F3 and "Named" beside the maker's own words: 6651f55d79. The people named there change no word; they are the "NPCs:"
    line of the DM's truth; a place may be left empty, and with none the line goes; they are what is checked. Cases red before.
  - THE CASES: f6af0acec0, tests/security/rumourEditsServed.pglite.test.jsx, 8 of 8; the quill for a reader stands in
    tests/ui/townRumoursPage.test.jsx (d9253651e0), the fact of an added rumour in tests/domain/rumors/rumourEdits.test.js.
    PLANTS, each red and taken out: the name check off; the house check off; the people check off; F3 undone (added, edited);
    a showing left behind told; the quill on every face.
  - THE NITS: the maker's PDF leaves out an empty kind and card (ed31ded263); one person stands in one place of a telling (both
    lists leave out the other's; a line of two is not offered in a town of one) (6651f55d79).
  - THE CHAIR'S RULING beside F3: the words a maker writes are the maker's own; nothing is built on them.
- tests/design/boxedPanels.test.js 1 red (townPages.css 0, listed 1): red the same at 4634dfc17b; not re-aimed.
- THE RELOAD: the browser's persisted projection (persistProjection.js) holds no saved row; a reload reads the row again
  (saves.list) and replays the outbox. So the outbox and the row are the whole of it.

Seat: RUMOURS EDIT 1, twenty-fifth chair (seats/SEAT-RUMOURS-EDIT-1.txt). Order: the quill on the Rumours tab and its page
(the owner's words of about 21:07 UTC on 2026-12-21). Base: lane/lift-2026-12-21 at the first tip whose STATE records O1
and O2 pushed: CUT at 4634dfc17b (the chair's sha; O1 to O3 in).

## BUILT
- (0) the census, below: 43f684bbbe.
- (1) THE STORED CHOICES (pure, through the one door): kind `edit-rumours` (src/domain/townEdit/rumourEdit.js, one line in
  kindTable.js); the overlay's reader and the truth reader (src/domain/rumors/rumourEdits.js); laid over the made set at
  view time in rumorWords.js :: townRumorWordsOf (fill extracted to fillOf, no line of the made words changed); the made
  set (townRumors.js) untouched. tests/domain/rumors/rumourEdits.test.js NEW: red 8 of 9 on the base (unknown_kind), green
  9. aeba4109d7.
- (2) 1c3730f68f (the page) and 9f5d90893f (RumorsTab.jsx, one small commit). (1b) the added rumour's id form (rumourEdits.js OWN_RUMOUR_ID: the prefix and up to 32 small letters and digits); the
  door refuses another (bad_change). With (2).
- (2) THE PAGE AND THE QUILL: src/components/townPages/TownRumoursPage.jsx (NEW), RumoursQuill.jsx (NEW), rumourTakeBack.js
  (NEW); TownAddingPage.jsx routes `rumours` and `rumours:add`; AddMark.jsx: "Add rumour" with the adding actions on the
  Rumours tab; copy/townPages.js: the drafted words below. tests/ui/townRumoursPage.test.jsx NEW, green 6; red 2 with the
  quill taken out of the tab (a plant), put back. RumorsTab.jsx in ONE SMALL COMMIT of its own: the quill at the tab's head
  on the maker's face, and Q3 (the truth leaves out an empty kind and an empty card line).
- (3) THE SHARE (read, and stands; a commit of its own): rumorWords.js :: rumorLiftable judges an added rumour (told, each
  person chosen one the lift's name check admits) and an edited one (the same of its chosen people); rumourNamesOf (NEW)
  reads what a rumour names after the maker's choices; publicProseCompose.js :: liftedRumorRowsOf stamps from the told
  words (the maker's where edited, an added rumour at its own address) where all it names stands on the share's page.
  tests/security/rumourEditsServed.pglite.test.jsx ADDED: green 4 of 4; on (2)'s code alone (rumorWords.js and
  publicProseCompose.js at 9f5d90893f) the opened case is red (the added rumour not liftable); each road's check is shown
  able to fail by an in-file plant (the store on a top-level key: gallery with the Reveal on, the client's full mode, the
  DM export; a truth copied into the stamp: gallery at rest, map member, link, import, client public, player export).
  Committed as a594282398.

## RED ON THE BASE, BEFORE ANY CHANGE (4634dfc17b; the 82 files naming rumorWords, townRumors.js, kindTable or door.js)
- (2)'s 55 files (naming RumorsTab, AddMark, TownAddingPage, copy/townPages): red, each traced to the base: proseNumerics 3,
  playerFilesAtRest (f), noClampOnDossierText ARM 2b, silentFamilyRenders (LIFT 2's base list); houseDescReadCensus pinned
  total (its own table sums 21 against the pin 19 at the base); soakProseRepetition sourcePoolOf (the sentence it seeks is
  not in RumorsTab.jsx at the base).
- tests/copy/sectionLabelsBritish.test.jsx: 1 red (the PDF arm: "Defence & Security" count 0). Every other file green.
- After (1): the same 82 plus the new file: only that red.

## (0) THE CENSUS (read at lift tip 08726f646f, 2026-12-21 21:16 UTC)
- THE SET AT VIEW TIME: townRumors.js :: townRumorsOf, memoised per record object; nothing stored. Draws on the stored seed by
  the one door (seedDrawOf), else on the town key (then nothing lifts). Rumour id `rumor.<n>.<8 hex>` where seeded (the hex a
  draw on the rumour's own body), `rumor.<n>` where not. Kinds true / half / false; sources secret, crime, trouble, cold-tie,
  cold-power, debt, want, bond, and the false matters.
- THE WORDS: rumorWords.js :: townRumorWordsOf gives { id, telling, heard, kind, so, card }; telling from the pool
  rumorFrameOf names (tell.<open matter>, true.<matter>, half.crime, false.<matter>) at a keyed place, the first line of the
  pool from that place whose filled words the town has not yet said. heard: pool `heard` (place, teller) or `heard.none`.
- WHICH NAME PEOPLE, BY SLOT: true.secret {person}; tell.cold-tie {person},{other}; tell.debt {person},{other}; true.bond
  {person},{other}; false.short-weight / night-goods / favour-bought / sweetheart {target}. Fill: a half secret puts
  {wrong} in {person}; a half cold-tie puts {wrong} in {other}; a false open matter puts {target} in {person}. Powers:
  tell.trouble {trouble},{power}; tell.cold-power {power},{otherPower}. Houses: true.crime.* {where}; half.crime
  {crime},{house}. Goods: true.want {good}.
- THE POOL OF A RUMOUR'S LINE: RUMOR_LINES[rumorFrameOf(s, r).pool]; 5 lines each (tell.debt 10). The die draws another line
  of that pool.
- THE TRUTH (maker's fold): `so` from pool so.<kind>.<matter> (so.false.* for a false one), filled with the RIGHT names;
  `kind` and `card` labels. For a pool rumour with people chosen, its truth is read from the record for those people (to
  build in (1)).
- HOW THE TOWN PAGES WRITE: store/townEditSession.js holds the working copy (store key townEdit, never browser storage),
  each change through domain/townEdit/door.js :: applyTownChange (a kind module in kindTable.js: { kind, apply,
  leftOnRow? }); Save writes the record (settlement) and timestamp only, via updateSavedSettlement then persistSaveUpdate.
  powerRename.js is one kind (`rename-powers`, a list of pairs) and writes through the record by cascade.
- THE EYE ADDRESS: rumorLift.js, `card:rumor:<id>` written shown in gallery_member_overrides.$veil. Client parseVeilAddress
  takes any `card:<kind>:<id>` within the address cap; the server's check is `^card:[^:]+:.+$` plus its address check. AN
  ADDED RUMOUR'S ADDRESS IS TAKEN BY THE HIDE ROAD WITH NO SERVER CHANGE.
- WHAT A READER IS SERVED: only the stamp's one site publicProse 'town:rumors', composed at the maker's save
  (publicProseCompose.js :: liftedRumorRowsOf): { telling, heard } for each lifted rumour that rumorLiftable admits and
  whose names stand on the share's page. Kind, so, card, id never stamped. The tab's reader face reads that site alone
  (RumorsTab.jsx :: LiftedRumors).
- WHERE A STORED CHOICE MAY LIVE (the storage finding, SENT to the chair 21:16 UTC as a STOP on step (1)): a new top-level
  record key is dropped on the default road (fail-closed allowlist) but SERVED on a Reveal-DM share (the server's full
  projection drops a fixed list). Keys dropped on every road today: dmNotes, dossierNotes, narrativeNotes, _seed,
  _regenSeed, _config. Proposed: the whole overlay under `dmNotes.rumours` (unused on the record today). Alternative: a new
  key and a migration (owner-gated).
- THE FOUR SECURITY FILES ON RUMOURS: editTabsRumors.test.jsx (the tab draws no kit mark but the lift's eye rows; its
  file scan allows exactly one line naming editKit/ in RumorsTab.jsx); hideAllTakesRumours.pglite.test.jsx;
  liftedRumorServed.pglite.test.jsx; privateLinkNoRumour.pglite.test.jsx. editTabsRumors draws with no TownPagesOpen
  provider, so a quill that draws nothing without the door leaves it as it is (to prove by run in (2)).

- Q1 RULED by the chair (about 21:25 UTC): `dmNotes.rumours`, no server change, no migration; conditions (a) to (e).
- (a) WHO READS OR WRITES `dmNotes` TODAY (git grep over src, supabase, scripts at the lift tip): no reader or writer of
  the RECORD's `dmNotes`; only its strips: publicSafe.js (client full mode delete; the default allowlist omits it; the deep
  denylist's `\bdm`), lib/gallery.js :: stripImportConfidential (delete), the server's full projection (217's
  `- 'dmNotes'`, as since 031) and the sanitizers' `\m(dm|gm)` token; a sentinel in scripts/audit/town-scene-local-matrix.mjs
  and in supabase/functions/og-image/index.test.ts (both test that it does NOT leak). NotesTab.jsx and
  aiDossierPinActions.js read a DIFFERENT `dmNotes`: the row's aiData.dossierNotes.dmNotes (a string), not the record's.
  The maker's own roads (save, reload, the outbox, a fresh read on a second device): persistSaveUpdate hands the record
  whole as the outbox payload; TO BE PROVED BY A RUN in step (1) (a round trip: the working copy's Save, the outbox op's
  payload, saves.update's data, a fresh read from the row), not by reading alone.
- (d) THE LIMIT: the maker's own export (exportSeedStrip.js) and import (accountImport.js, importScrub.js) KEEP `dmNotes`
  (neither names it; importScrub drops dmLayer and decrees only). BUT BOTH DROP THE SEED, and a town with no seed deals
  its rumours on the town key, with ids that carry no mark (`rumor.<n>`) and lifts none: so after an export and import the
  edits stand in the file and FIND NO RUMOUR of the re-dealt set; each falls back to the one the town makes. The added
  rumours (keyed by their own ids) would still stand. Sent to the chair in one line. RULED (chair): a limit named
  here, nothing built; the seed stays dropped on export; the chair tells the owner.

## (3)'S NAMED RUN: WHOLE
- The 138 files naming publicProseCompose, rumorWords or liftedRumor, at 4c44c66305: 1886 green, 17 red. Each red run by name at
  4634dfc17b and red there with the same words (dossierWordsHold: the same 1296 rows). NO STOP; none re-aimed:
  dossierPhoneFloorAllViews 2, economyReadModelCoverage.walker 1, printedFiguresOnPlayersPage 1, playerFilesAtRest 1 (f),
  organicHousesTowns 2, veilMarksPerProducer 1, pdfCureIncomeMixServed 2, pdfCureTradeListRoutes 1, pdfCureLeadingExportRoutes 1,
  governmentNameTwinPage127 3, sectionLabelsBritish 1, dossierWordsHold 1.
- After F1 to F3 and the nits, the files nearest the change run again by name (the rumours' own, the lift's, the four security
  files on rumours, the one door's): 103 green, none red. Not run again after them: the other files of the 138.

## THE CHAIR'S RULINGS TO THIS SEAT, letter for letter
- (about 21:25 UTC) "STOP ruled: `dmNotes.rumours`, no server change, no migration. Conditions: (a) In the census, prove that
  nothing reads or writes `dmNotes` today (src, supabase, scripts). Prove the maker's own save keeps it on every road the
  maker's page takes: save, reload, the outbox, a fresh read on a second device. (b) Readers get rumour words only through
  the lift's own stamp (the words and where heard). Nothing else of the overlay is ever copied into a field that is
  served. (c) The security file you ADD covers every road the census named: the default share, the Reveal-DM share's full
  projection, the client's full mode, the players' link page, export and import. One plant per road, each red: put the
  overlay on a top-level key, or copy a truth or the people chosen into the stamp. (d) A limit, named in STATE: say whether
  the maker's own export and import keep the edits. If the import strip drops them, say so in one line to me. (e) HELD for
  READER 2. Stay on (0) until I send you the lift sha."
- "(d) ruled: YES, a limit named in STATE, nothing built (the seed stays dropped on export). I tell the owner. Stay on (0)
  until the lift sha."
- "O1 to O3 are in: cut your lane lane/rumours-edit-2026-12-21 from lane/lift-2026-12-21 at
  4634dfc17b360ccff2b5221e3135d2056166d3bb. LIFT 2 goes on there with L1e2 and L1f (other writers of the overrides); you do
  not follow its later tips. READER 2 is reading O2 and O3 now; if a FAULT touches the tab I send it to you. Your dmNotes
  ruling and the limit stand. Go on: (1), (2), (3), (4)."
- (22:09 UTC) "(1) seen at aeba4109d7. Q2 RULED. An edited made rumour: as you propose (it keeps its eye; stamped with the
  maker's words; where people were chosen, only if each passes the lift's own name check and stands on the share's page).
  An ADDED rumour is NOT left without an eye: it carries the same eye as every other rumour, at its own address
  (card:rumor:<its own id>), CLOSED until the maker opens it, and is stamped by the same rule (telling and where it is
  heard only; each chosen person passes the name check and stands on the share's page; never its truth). Your census says
  the hide road takes that address with no server change, so build it so. Its id must never be able to equal a made
  rumour's id; removing an added rumour takes its showing out in the same save. If any of this turns out to need a server
  change, stop that part only, write it under NOT BUILT, tell me in one line, and go on. The security file you ADD covers
  it: an added rumour not opened is served nowhere; opened, its telling and place are served and its truth is not;
  removed, nothing is left of it; each with a plant. HELD READER 2. Q3: YES. The truth leaves out an empty kind and an
  empty card line, in the quill's one small commit to RumorsTab.jsx. Go on with (2) and (3)."
- (22:52 UTC) the hand-over to RUMOURS EDIT 2 on the owner's order (every seat onto the newest model).

## TRAPS MET
- The push hook lints the WORKING TREE (eslint src/ tests/ scripts/): an untracked half-written file fails the push. Write
  new src or test files only while no push runs.
- console.log is silent under this vitest config: a probe writes to a file.
- In the chain, `set role authenticated` cannot select public.settlements directly (permission denied): read the row as
  the superuser for the stored copy.
- The players' link road (get_unlisted_dossier) is sanitized even with the Reveal on: a top-level-key plant does not red it.
- The town rr-germanic-town-5 gives every person a secret: a secret rumour cannot show an untrue choice there; the cases use
  a cold tie.
- dossierWordsHold runs about 15 minutes; a named run with it takes about 20.

## NOT FOUND
- none yet.

## NOT BUILT (CHOICES NOT BUILT)
- none.

## FOR STRIKING (old beside new)
- The pools an added rumour is picked from: none (new) / the eight whose every slot names a person: true.secret,
  tell.cold-tie, tell.debt, true.bond, false.short-weight, false.night-goods, false.favour-bought, false.sweetheart.
- Bounds: none / the maker's words for a telling 200, the maker's truth 200, at most 40 added rumours.
- A pool rumour whose people the maker chose: its truth read from the record with the town's own truth lines (no new
  words): a bond not held but another held reads "<a> and <their pair> are a pair." with the kind False; no bond at all
  reads "Nothing stands against <a>." with the kind False.
- A rumour in the maker's own words: its fold's kind empty, its truth the maker's (Q3 asks how the tab draws it).
- An added rumour naming a person who has left the town is not told (the made-set rumour goes back to the town's own).
- New words (copy/townPages.js), none before: rumoursHeading "Rumours"; rumoursQuill "Edit the rumours"; actRumour "Add
  rumour"; rumourWords "Words"; rumourLine "Another line" (the die); rumourNamed "Named"; rumourAlsoNamed "Also named";
  rumourHeard "Heard at"; rumourTruth "DM truth" (the tab's own label); rumourFromPool "From the pool"; rumourOwnWords
  "Your own words"; findRumour "Search the pool"; searchRumours "Search this list: debt"; findPerson "Search people";
  rumourRemove "Remove".
- A pool pick fills its people slots with the town's first people A to Z (the maker then chooses).
- A removed added rumour the share lifts: after the record's save, the lift's own order (save with the next overrides,
  then the row, then the press), as useRumorLiftPress takes a rumour back. A seventh writer of the overrides: told to the
  chair for LIFT 2's L1e2/L1f census.
- "NPCs:" under the maker's own words: the made rumour's one card / the people named there, both where two are, a place the
  maker has not touched as the town's rumour tells it (and so checked too: closed where one is not on the share's page).
- Two sentences: none / "The rumour is removed, but readers may still see it. Try again." and the existing "Could not update the
  shared page. Try again."
- A rumour of the maker's own with its words cleared: left the page at once / stays, and Save waits for words.
- On the page: a found pool line already added is shown chosen (none before); pressed again it adds another.
- An added rumour's eye address reads `card:rumor:rumour.own.<hex>`, a form apart from a made rumour's: it tells a reader
  of the address that the maker added it, nothing of its kind or truth.

## RE-AIMED TESTS
- none.

## QUESTIONS
- Q1 (sent 21:16 UTC): where the overlay is stored (dmNotes.rumours, proposed; or a migration).
- Q2 (to send with (1)): may an added or edited rumour be lifted, and by which judge? Proposed: the maker's own words are
  liftable by the maker's eye; a pool rumour with chosen people is judged by rumorLiftable on its made form plus the
  page's names check on the people chosen.

- Q3 (to send): the tab's fold draws "<kind>." and "<card tab>: <card name>"; a rumour in the maker's own words has no kind
  and no card. Proposed smallest: in the quill's one commit to RumorsTab.jsx, the fold leaves out the kind and the card line
  where they are empty.

## LIMIT
- The press alone refused, then the browser reloaded: the page no longer remembers that the press is owed (kept in memory
  only); the maker's own "Update shared page" sends it. A take-back owed is found again from the row by itself. RULED (chair,
  00:16 UTC on 2026-12-22): a limit truly named, no build; the Sharing page says there that the shared page is behind.

## RESUME PLAN
1. CLOSED (the chair, 00:32 UTC on 2026-12-22). The order's list is built, (0) to (4), with F1 to F3, the cases, "Named" and the
   nits. READ BY READER 4 AND STANDING, every unit: a594282398, d9253651e0, 6651f55d79, f6af0acec0, ed31ded263, 4324b2cad6.
   Nothing is held and nothing is owed.
2. FOR THE JOIN: the one limit above stays named; the lines under FOR STRIKING are the owner's; the 17 reds of the named run are
   the base's.
