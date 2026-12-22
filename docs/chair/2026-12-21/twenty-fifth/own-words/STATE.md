# OWN WORDS 1: STATE of lane/own-words-2026-12-22

Seat: OWN WORDS 1, seated by the second chair (SEAT-OWN-WORDS-1.txt). Base: 7db15a069c on lane/server-base-2026-12-22 (the chain 225 to
242, no hole); lane/fix-lists-6-2026-12-22 at 7ba58724f8 merged in (243). Order: row 1223 of sheet 10, migration 248. Everything here is HELD for READER 4 and READER 1.

## A. THE ROADS (measured on the base, before 248)
| road | the read | what forged words pass before they are served | the maker's words, by 248 |
|---|---|---|---|
| the listed page | get_gallery_dossier (233) | _shared_row, _gallery_sanitize_public_json (or the full read with the switch off), _gallery_apply_member_overrides, _gallery_veil_fields, _secrets_by_eye, _shared_veil_now (_shared_veil_whole, the closed cards at the ids drawn, _page_door_cut) | the last step of _shared_veil_now, with their markup and look |
| the players' page | get_unlisted_dossier (225), _party_link_served (227) | the same steps, never the switch and never a secret's eye | the last step of _party_link_served, likewise |
| "Preview as reader", both ways | preview_shared_page (225) | presses, then reads by the road of its way | as its road |
| the import | import_gallery_dossier (226) | the listed page's steps with _shared_veil_whole, without the page's door | the last step of the read, as plain words |
| the Gallery's lists | _gallery_public_tile_rows, get_gallery_summaries (234) | the tile: the Sharing fields and nine labels | none: no part a maker edits is on a tile |
| the Gallery's tile | _gallery_tile_of over _gallery_served_record (234) | the listed page's steps | the record takes the step through _shared_veil_now; no label moves |
| a shared map's member | get_gallery_map (225) | the settlement as saved, not a pressed copy: the sanitizer, the hides, _closed_cards_cut | not placed: NOT BUILT, below |
| the print, the Foundry module | the maker's own record; no server read | printRecordOf | laid last by withOwnWords (src/domain/editKit/ownWords.js) |

## BUILT
- ef66558a70 and the last 248 commit (B, E) HELD: 248_makers_own_words.sql. Seven functions, new, NOBODY: _own_words_text, _own_words_link, _own_words_signs, _own_words_names_house, _own_words_served,
  _own_words_cards, _own_words_placed. Restated from their last bodies: update_shared_page (228) and _dossier_edits_guard (234), one line each, the copy's
  mark; _shared_veil_now and _party_link_served (243) and import_gallery_dossier (226), one call each, the last step of the read; _dossier_edits_check
  (242), one check more, the length of an entry and of a link. The forged record runs the whole chain untouched; the words are placed after it.
  makersOwnWords.pglite.test.js (10 cases), red on the base; makersOwnWordsHeldBack.pglite.test.js (10 cases); makersOwnWordsBench.js.
- 3eac1468eb (C) HELD: the readers' page draws the words served to it: openOwnWords at the page's door (src/lib/gallery.js, the import too), OwnWordsContext.jsx, provided by
  PublicDossierView.jsx alone, read by PartMarks.jsx (editFor). tests/components/readersOwnWords.test.jsx (4 cases).
- ded3038cb4, 5e169f3c9b (C) HELD: the print and the Foundry module lay the words last, over the record and the narrated one (withOwnWords): handed in by SettlementDetail.jsx,
  SettlementCard.jsx, CampaignFolder.jsx.
- 69eb3edc7b (D) HELD: the cases "RE-AIMED (5b)", in a commit of their own.
- 6debabb27c (the account's import) HELD: a settlement restored from the account's own file takes its maker's words back, part by part, by save_dossier_part.

## THE STEPS THAT JUDGE A FORGED STRING BY ITS WORDS, and the maker's words
| the step | the maker's words |
|---|---|
| the hidden powers' mask (_gallery_mask_text in the sanitizer) | run over them: on the private link always, on the page and the import where the switch is on |
| the line rule of a house held back whole (_closed_strings_cut in _closed_cards_cut) | run over them at every read; a house's name of two words or more in any letter case |
| a reference to a thing not kept (_gallery_unwrap_unkept_refs) | every reference is read as its name |
| a closed card's ids and names (_closed_ids_cut, _closed_names_cut) | cannot meet one: they cut ids, and the rows of houses |
| the lines of a kind (_closed_cards_cut over publicProse) | cannot meet one: no part a maker edits is there |

## THE COST, measured before 243 was merged in, on a metropolis of 428 KB with all its 222 fields rewritten
- The listed read 1.6 to 2.3 s, with no edit 1.4 to 2.2 s; the players' read 2.1 to 2.7 s, with no edit 2.4 to 2.6 s. The cards' ids are read once a read.

## THE PLANTS (each laid, seen red, taken out)
| the plant | cases red |
|---|---|
| the names never looked for as a reader reads them | 2 |
| the mask not run | 5 |
| the house rule not asked | 3 |
| a link's address not read | 1 |
| the private link not told apart from the page | 1 |
| the mark of the press not asked | 1 |
| a list's line by its place alone | 1 |
| a renamed event keeps no id | 3 |
| a withheld name of a closed card leaves the forged one | 1 |
| the words served whether or not the forged words are | 5 |
| the length not held | 1 |
| the signs a keyboard writes not read as the plain ones | 1 |
| a house of two words found by its own capitals alone | 2 |

## THE CASES RE-AIMED (row 1223; tests/security/editModeSharedCopy.pglite.test.js)
Their five groups stand on the whole chain now, where before they stood on 225 alone.
| the case | old | new |
|---|---|---|
| E2, listed and players' | the copy holds the edit, no read sends it | the words in place of the forged, no list |
| E1 E3 E7, listed and players' | the open part's words sent nowhere | the open part's words in place; every held word still held |
| N1, N2 | the kind's words sent nowhere | the kind's words in place; the five of no kind still sent nowhere |
| D (f), three lines | no word sent | each entry on its own part; the lost part's on none |
| L4 (a) | no written word | the written word, no forged word, no list |
| L4 (d2), (e) | no written word | the written word on exactly the roads that send the forged |
| S1, two lines | the preview sends no word; 1 round differs | the preview gives the words; 4 rounds differ |
| (5b) (2) | the plain words sent on no road | in place on the five roads of a pressed record, on no other |
Unmoved, and green on the whole chain: (5b) (1), whose words are on no road and the forged not in their place, and (3), L4 (b), (c), (d1), PRESENCE.

## SIGNED BY THE SEAT
- tests/security/functionGrantClasses.js: NOBODY +7, by the seven rows 248 adds.
- tests/security/partyLiveVersion.pglite.test.js, PRESENCE: the last file that states _party_link_served, 243 to 248, by the second chair's word.

## RED AND WHY
- tests/ops/migrationRehearsal.test.js: the hole below.

## RED, NOT SORTED (met in the by-name run, stopped at the second chair's word; each red on 7db15a069c too)
- tests/lint/finalLinesPrintGate.walker.test.js, ARM 3b; tests/lint/terrainReadSingleSource.test.js, GalleryDetail; tests/lint/loadingNarrationRatchet.test.js, bare "Loading";
  tests/lint/writerReach.walker.test.js, nine cases (not run on the base).
- tests/security/gallerySeedLeak.pglite.test.js, "an explicitly provided empty value"; tests/security/ledgerLeakSql.pglite.test.js, LL-6;
  tests/security/playerFilesAtRest.test.js, (f).
- tests/build/vendorPdfLazy.test.js, two cases; tests/design/deepCraftKillList.test.js, rgbaLiterals and tintedCallouts; tests/copy/sectionLabelsBritish.test.jsx, the PDF;
  tests/store/campaignRuntimeCallerCoverage.test.js; tests/lib/savesColumnParity.test.js, writer census; tests/lib/terrainReaderRouting.test.jsx, two cases.
- tests/components: campaignFolderAdvanceInterval, doorsCuresShownTraditions (two), frozenExportReadsItsRow, launchLock.upsells, silentFamilyRenders,
  libraryDetailNoApplyRegenerate.
- tests/ui: frozenExportRightsFloor, libraryLivingSurface, settlementDetailPdfThreading, partyLinkView (control), dossierWordsHold, powerTabSwitch (three).

## FOR STRIKING (both kept, by the second chair's word)
- The kind's word for a closed event whose name is withheld is "Event".
- The account import's line for a part the server does not take: "Your words for one part could not be restored."

## NOT BUILT
- A shared map's member: it reads the settlement as saved and no press; its words stay the forged ones.
- The retiring frozen page, which a copy taken by a share that began may hold until its maker presses: as it was.
- PartMarks.jsx's sentence: ruled not brought back; the line of lane/new-words-16-2026-12-21, "Edited by you", stands at the join. src/copy/sharing.js: no line moved.
- The arrival scene of a print that is not narrated stays out, as before.

## A HOLE IN THE COUNT
- 244 to 247 are not on this lane. It closes at the join.

## RESUME PLAN
1. `npm ci`; the lane stands on 7db15a069c with 243 merged in.
2. The list is built and green by name; wait for the two readers.
3. A finding on 248: change it where it stands, a case in makersOwnWordsHeldBack red first, a plant after.
4. A later file that restates one of the six functions 248 restates takes its body from 248.
