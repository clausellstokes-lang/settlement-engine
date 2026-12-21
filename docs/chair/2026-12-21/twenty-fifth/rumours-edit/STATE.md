# RUMOURS EDIT LANE STATE (lane/rumours-edit-2026-12-21)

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
- (1b) the added rumour's id form (rumourEdits.js OWN_RUMOUR_ID: the prefix and up to 32 small letters and digits); the
  door refuses another (bad_change). With (2).
- (2) THE PAGE AND THE QUILL: src/components/townPages/TownRumoursPage.jsx (NEW), RumoursQuill.jsx (NEW), rumourTakeBack.js
  (NEW); TownAddingPage.jsx routes `rumours` and `rumours:add`; AddMark.jsx: "Add rumour" with the adding actions on the
  Rumours tab; copy/townPages.js: the drafted words below. tests/ui/townRumoursPage.test.jsx NEW, green 6; red 2 with the
  quill taken out of the tab (a plant), put back. RumorsTab.jsx in ONE SMALL COMMIT of its own: the quill at the tab's head
  on the maker's face, and Q3 (the truth leaves out an empty kind and an empty card line).
- (3) THE SHARE (HELD for READER 2, a commit of its own): rumorWords.js :: rumorLiftable judges an added rumour (told, each
  person chosen one the lift's name check admits) and an edited one (the same of its chosen people); rumourNamesOf (NEW)
  reads what a rumour names after the maker's choices; publicProseCompose.js :: liftedRumorRowsOf stamps from the told
  words (the maker's where edited, an added rumour at its own address) where all it names stands on the share's page.
  tests/security/rumourEditsServed.pglite.test.jsx ADDED. NOT YET PUSHED at this STATE.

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

## NOT FOUND
- none yet.

## NOT BUILT (CHOICES NOT BUILT)
- none yet.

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

## RESUME PLAN
1. Base fixed: 4634dfc17b (do not follow later lift tips). Read the chair's messages in STATE.
2. npm ci; run the RED ON THE BASE list if empty.
3. Q1 RULED: dmNotes.rumours. Next unit by the RESUME line below.
4. Steps (1) to (4) as the seat page orders; STATE current at every push.
