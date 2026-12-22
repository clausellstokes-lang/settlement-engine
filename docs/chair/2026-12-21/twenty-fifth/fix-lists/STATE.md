# FIX 5: STATE of lane/fix-lists-2026-12-22

Seat: FIX 5, seated by the twenty-fifth chair (SEAT-FIX-5.txt). Base: b25ce6b73b (lane/fix-after-2026-12-21, FIX 4). Read FIX 4's STATE
beside this one. All of it is HELD for a second reader (READER 4; READER 1 for 237). Order: A, B1, B2, B3, C, 237.

## BUILT
- d81f074263 (A) HELD: the merge of lane/makers-2026-12-21 (18fa5491fe). One clash, tests/security/functionGrantClasses.js: both sides'
  rows stand. The pinned count of ANYONE rows 58 -> 59 (231 adds one); USER's visitor set unmoved: 55, digest
  c2603f224310fa52e21101ba4bd1730495db6163def56554c2e87a27a3ce67e4.
- 3fc08dfa0f (B1) HELD: 236_server_owned_columns_named.sql: _guard_server_owned_columns from 212, its last body, with added lines alone; seven
  columns named, the Gallery's date held, a date ahead of today brought to today once. tests/security/serverColumnsNamed.pglite.test.js
  (16 cases): 9 red without 236, 16 green with it; four plants red, taken out. serverOwnedColumns: seven columns OWNER -> SERVER.
- 7faeba780b (B1) the re-aim the chair named (RE-AIMED below).
- ba0c438a4b (B2) HELD: 232 changed where it stands: the age term at most 30; the size word, the description, the picture's address, a map's tags
  and cover to a length. Three cases red without the lines; a fourth holds each of the nine labels alone. registerClassesMadeTrue 32 of 32.
- 9fe09a26c0 (B3) HELD: 233 changed where it stands: get_gallery_dossier from 231, its last body, with one condition: the chronicle by the stored
  row's own lifecycle, as the shared map's member read has it. sharedChronicleByLifecycle.pglite.test.js (11 cases): 5 red without it.

## WHO WRITES THE SEVEN COLUMNS, AND THE GALLERY'S DATE (B1; every caller under src)
| caller | what it writes | answer |
|---|---|---|
| src/lib/gallery.js updateGalleryMetadata (:145, patch :1051) | the Sharing fields, gallery_updated_at | open; the date is held to now |
| src/lib/gallery.js setPartyLive (:473), updateMapGalleryMetadata (:1419) | party_live; a map's Sharing fields | open; none of the seven |
| src/lib/saves.js supabaseSave (:749), Upsert (:781), Update (:825), mutate_settlement_batch | the record and its own columns | open; none of the seven |
| src/lib/campaigns.js supabaseUpsert (:615) | the campaign's own columns | open; none of the seven |
| publish, unpublish, stop sharing, private link, new link, end link, Update shared page, the preview; the map's five | the addresses, the day | the server's functions: open |
| ShareToGallery.jsx, MakerSharing.jsx, LockedShareStop.jsx updateSavedSettlement | the page's own store, never the table | no write |
| src/lib/accountImport.js, a restore of a version | through savesService: none of the seven | open |

## RED AND WHY
- moduleScopeCwdRatchet A4 (tests/build 30 against 29) and testRatchet's owner-gated row: red on the base; no file of theirs is touched here.
- (A) run by name: the 180 files of tests/security that read the chain or the register, with migrationSearchPathPin, boxedPanels and
  editModeVerbsInTheBox: green but one case, migrationSequenceAll "gapless": the chain runs 225, 231 here (225, 232 on fix-after; 225, 231 on
  makers: red on both parents). 226 to 230 come from other lanes at the join.
- editModeSharedCopy runs alone, by itself; its answer stands with the next push.
- FIX 4's base reds stand as its STATE names them (docCounts, architectureFreshness, migrationRehearsal, by the migrations' number).

## NOT BUILT, WAITING
- C (234), built and in proof: a ruling is asked on three existing cases (the threat's cell, the fold count). Then 237.
- The wide run by name of the chain's files on B1 to B3 is at work; its answer stands with the next push.

## FOR STRIKING
- none yet.

## CHOICES NOT BUILT
- (B1) reading the new row after the role test in _guard_server_owned_columns, a saving for the server's own writes (READER 1's draft): the order
  gives added lines alone.

## RE-AIMED
- hostedDefaultGrants: ANYONE 58 -> 59, in the merge, by the order (A).
- 7faeba780b, by the chair's word: registerClassesMadeTrue, "a stored time that is not finite ...": its one write laid as the server lays it.

## RESUME PLAN
1. Read SEAT-FIX-5.txt, COMMON-TWENTY-FIFTH.md, this file and FIX 4's STATE; `npm ci`; work at this lane's tip.
2. The words of B, of C's conditions and of 237 are in the chair's and READER 1's messages; ask the chair for them again.
3. B1, B2, B3, C, 237, each a commit of its own, red first, pushed at once, one line to the chair with its sha.
4. When the chair says that FIX 4 has closed, merge its tip (tests and STATE alone), a plain merge commit.
5. Memory: at most three heavy test processes at once; editModeSharedCopy alone.
