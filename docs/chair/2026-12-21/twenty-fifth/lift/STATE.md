# LIFT LANE STATE (lane/lift-2026-12-21)

Seat: LIFT 1, twenty-fifth chair. Base: lane/fifth-join-2026-12-13 at 9dfdb81e176e7555b9c8b749e53b877ba3c72d84 (join 27).
Order: entry N-145, the lift (a maker may show players one rumour at a time). A HELD lane: joins only after the chair
and a second reader.

## LIFT 3 (seated 2026-12-21 22:08 UTC; base d56bbb23e2 checked; SEAT-LIFT-3.txt)
Order: H1, the hide goes first, with READER 3's amendment of 22:14 UTC (the last write reads the row again and takes out no hide).
### H1 BUILT (HELD for READER 3)
- 6c997cf924 THE CURE. src/store/shareVeilFirst.js NEW (lazy): closeShareFirst (read the row, write the closed set, await; a refused
  read or write refuses the change), writeCarried (the last write). src/domain/display/veilClosedFirst.js NEW, pure: closedSetOf,
  withRowHides; tests/domain/display/veilClosedFirst.test.js NEW (6). settlementRenameHelpers.js :: renameFactionImpl works the
  rename on a copy and closes first; settlementSliceHelpers.js :: foldRegeneratedRoster closes first, answers { refused: true }.
- 45db3e075d RE-AIMED alone: tests/ui/overridesWritersKeepRowHides.test.jsx "the rename's carry: a refused read writes nothing to the
  row" (old: the record is sent and the row is not written; new: neither is). Cause: the chair's order H1.
- 428f125e18 THE CASES: tests/security/hideGoesFirst.pglite.test.jsx ADDED (10), nine more in the UI file (19 in all).
- FAILURE LINES, existing words: the rename, the queue's "Nothing was applied. The changes remain here for review."; the
  regeneration, refusals.rerollFailed ("Reroll failed"), taken back by a later re-roll that lands, as the service's is.
- RED ON THE BASE: the security file 6 of 10 (both roads: read refused, first write refused, last write refused then a press); the
  two controls and the two cases of the amendment are green there. The UI file 8 of 19 at its first cut.
- PLANTS, each in a scratch copy, each red by name, none in this tree: a refusal ignored (4, and 3 in the UI file); the closed set
  without the new name (the rename's last write refused); the closed set keeping the row's showings (the regeneration's); the old
  name's hide taken out, and the last write not reading the row (the amendment's two); no cloud not asked; the plain road made to
  wait; the second rename not waiting; the town moved meanwhile, one on each road.
- THE PLAIN ROAD: no share overrides, or no cloud: no read and no wait (the roster lands in the same turn), proved by case.
### RED ON THE BASE, BEFORE ANY CHANGE (by name, 22:15 to 22:40 UTC)
- tests/security/editKitCarryFold.test.js 1 of 3: red since L1f (its saves.js fixture has no cloud and no row read; L1f read
  all the same). GREEN AFTER H1, the file untouched.
- tests/build/engineServiceStoreParity.test.js 4 red; tests/lint/densityCreateBoundary.walker.test.js 1 red (townEditSession.js);
  tests/lint/negativeAssertionAnchor.walker.test.js 2 red (none names this unit's files). Red here and on the base alike; the
  parity file is the same 4 red after H1.
- Green after H1: the 27 other files naming the two roads that were run (store, lib, lint, security, ui).
### OTHER ROADS, LOOKED AT ONCE (a name or key a share's hide is keyed on)
- Two more roads carry the hides the same way: BUILT (H2, H3, below).
- A person renamed: no; people are keyed by id (36 born towns, 1,254 people, none without one; no key moved). An old save's
  people with no id: not measured.
- A town renamed: no key moved in the same 36 towns. A house or a place renamed: no road renames one.
- The renaming page's Save (TownPowersPage.jsx) on this tip: the hides go first, its own way. The rename lane has since moved it to
  record first: that lane's matter and its reader's; not touched.
- An import: it makes new rows, never writes over a saved town. No.
### H2 AND H3 BUILT (the chair's order of 22:57 UTC; HELD)
- 6eaf267bfe H2, a power renamed in the Library's "Edit names": src/components/settlements/libraryRenameHides.js NEW; SettlementsPanel.jsx ::
  applyRename closes each moved town that holds share overrides, then the batch, then the last write.
- f7e51b22a9 H3, a snapshot restored: settlementVersionHistoryActions.js :: restoreClosedFirst; src/domain/display/veilRestore.js NEW,
  pure, tests/domain/display/veilRestore.test.js NEW (5); VersionsTab.jsx takes an answer that comes later, one restore at a time.
- 76610704db THE CASES: tests/security/hideGoesFirstRoads.pglite.test.jsx ADDED (11: the Library's page and the store's action whole),
  tests/ui/hideGoesFirstRoads.test.jsx ADDED (7: the plain roads, no read and no wait, and the Versions page).
- FAILURE LINES, existing words: errors.persistFail (the Library), errors.snapshotRestoreFail (the Versions page; the Change Dock's
  own failed state). The Library draws its line on the shelf, not over the open town, as it does today for a batch not saved.
- RED ON H1's TIP: 9 of 11 and 3 of 7; the others are controls, the plain roads and the refused batch. PLANTS, in scratch copies,
  each red by name: a refusal ignored (each road), the carry left out (each road, and the people's), no cloud or no overrides not
  asked (each road), a second press.
- FOR STRIKING: (a) the renamed town itself refused, the rename is refused whole and no neighbour moves (H1's rule); a neighbour
  refused stays and the others go on (the order's words). (b) A snapshot restored knows a person as the same by their name, where
  one alone bears it; a showing made for a person renamed since the snapshot is dropped, and the maker shows it again.
- RED BEFORE AND AFTER ALIKE, of the 76 files naming the changed files: settlementWorkbenchMount (M1), versionDiffView (1),
  versionsTab (1 to 4 by the machine's load), pdf/recordBatteryReceiptOnly (1), campaignRuntimeCallerCoverage (1). evictedSaveRenewalOrder
  (5).
### H4 BUILT (the chair's order of 23:21 UTC; HELD): a showing goes no further than the person or the name it was made for
- 5017ec70cb THE CURE, four parts, in the leaves every road shares (veilRename.js :: carryWritingsTo NEW; veilRegeneration.js;
  veilClosedFirst.js :: withoutShowingsNotHeld NEW; shareVeilFirst.js :: writeCarried, the one leaf that waits for the record's own
  save on all four roads); settlementSlice.js :: persistActiveSaveEdit hands back its save's answer.
  Fixtures of tests/ui/overridesWritersKeepRowHides.test.jsx say the record landed; no check changed.
- b338378f9e THE CASES: tests/security/showingKeepsToItsOwn.pglite.test.jsx ADDED (14; 8 red before the cure; the control and the
  guards green), with the three guards the order names.
- 59ce82645e H3's three cures, READER 4's list. 517f256ea4 the cases of both roads and the five guards
  (tests/security/hideGoesFirstRoads.pglite.test.jsx, now 22; tests/domain/display/veilRestore.test.js, now 8).
- PLANTS, in scratch copies, each red by name: one for each part of the cure, each guard, each of READER 4's five.
- NO EXISTING CASE under tests/security moved; the page's carry still agrees with the server's rule.
- RED BEFORE AND AFTER ALIKE: densityCreateBoundary.walker (1), deadOperationRatchet (1: two town pages), personRenameHeldForms (1).
- FOR STRIKING: a record whose save did not land at its first try leaves the closed set, on the row and in this store, though the
  outbox lands the record later: more is hidden, never less, until the maker shows it again.
### F5 BUILT (the chair's order of 00:27 UTC on 2026-12-22; HELD): a showing of a tie stands for its two people
- dfca60681e veilRegeneration.js: a showing of a tie stands where the tie at its key joins the same two people before and after, one of a
  rumour where the rumour at its key says the same words; a hide of either stays. Cases in
  tests/security/showingKeepsToItsOwn.pglite.test.jsx (now 22: six on a tie, one on a rumour, one on a re-roll that ends with no
  record sent), red before the cure but the controls; each red under its own plant.
- THE OTHER KINDS OF KEY, looked at once: a person's parts, their hooks and secret among them, H4; a tie's hooks, with the tie; a
  power, a house, a quarrel, a thing of the town's history: keyed by what they are called, not touched.
### F6 BUILT (the chair's two rulings on F5's questions, 2026-12-22; HELD): a showing stands for the words it was made on
- d1482bad7b veilSameWords.js NEW, pure: a showing of an event, a tension, a house's people or a power's capture reading, whole or one
  part, stands only where it says the same before and after; a hide stays. veilRegeneration.js: a tie must join the same two people,
  be of the same sort and say the same. settlementSliceHelpers.js :: foldRegeneratedHistory NEW: the history's roll, the hides
  first and the last write after the record, by the leaves the people's roll uses; it reads events and tensions alone.
- HISTORY, looked at first: an event's and a tension's description and lasting effects are served to readers on every road, so the
  step is built.
- POINT 3: a house's people and a power's capture reading can change their words in a roll and keep their name; no other part of a
  house or a power did (292 towns), so none other is read.
- CASES: tests/domain/display/veilSameWords.test.js NEW (11); tests/security/showingKeepsToItsOwn.pglite.test.jsx, now 30 (8 of the
  new ones red before the cure). F5's case of a tie whose two people stayed is re-aimed by the ruling (old: it keeps its showing;
  new: it keeps it where the tie says the same, and loses it where not). PLANTS red by name, in scratch copies.
- editKitCarryFold's (c) is untouched and green.
- RED BEFORE AND AFTER ALIKE: tests/components/npcAuthoringScope.test.jsx (16), densityCreateBoundary.walker (1).
- FOR STRIKING: the history's roll of a town that holds share overrides now reads and writes the row first, and is refused where
  the row cannot be written, as the people's.
### F7 BUILT (the chair's order of 02:00 UTC on 2026-12-22, ruling R39; HELD for READER 4)
- 803e273845 veilSameWords.js reads every part of a house, a power and a quarrel, so a showing of one stands only while it says the
  same; a card a restore puts back under another key is read against itself, at the key it had (veilRestore.js hands the keys).
- CASES: tests/domain/display/veilSameWords.test.js, now 18; tests/security/showingKeepsToItsOwn.pglite.test.jsx, now 34: a
  tension in the history's roll (a guard: green before, red with the tension left out of the kinds read), and a house, a power and
  a quarrel across a restore (3 red before the cure). PLANTS red by name, in scratch copies.
- RULED, nothing to build: a maker who opens a whole section opens it for whoever comes later; a re-roll whose row cannot be
  written is refused.
### LIMITS AND FOR STRIKING
- A town with share overrides that was never shared is closed first too (its first share would serve the words); a town never
  shared that holds none is untouched.
- A cloud read that sees NO row refuses the change (the save holds overrides, so its row is there and the session cannot see it).
- The town moved while the row was written (another town opened, an edit, a canonization): the change is refused, nothing laid.
- The last write also writes the showings the change carries (a kept person's, moved with them), as today; the closed set held them
  back. A second change of the same save waits for the first's last write.
- The condition is the store's copy of the overrides, as the order gives it; its limit was sent to the chair.
- The read then the write is still not one step (L1e's limit).

## LIFT 2 (seated 2026-12-21 about 17:20 UTC; base cc81b73e23a0f8dbb05d18de03455353cf26b968 checked; SEAT-LIFT-2.txt)
Order, in order: R1, U, S, R5, E2; then pictures; then one line with the tip.
### RED ON THE BASE cc81b73e, BEFORE ANY CHANGE (U's files, run by name 17:27 UTC)
- tests/lint/proseNumerics.test.js: 3 red (the committed baseline)
- tests/security/playerFilesAtRest.test.js: (f) red (the census, as LIFT 1 listed)
- tests/lint/noClampOnDossierText.walker.test.js: ARM 2b red
- tests/components/silentFamilyRenders.test.jsx: red (as LIFT 1 listed)
- tests/ui/dossierWordsHold.test.jsx: 1 of 3 red (line 194; the file runs about 15 minutes)
- 22 other files naming the tab or the door marks: green
### R1: A STOP told to the chair 17:33 UTC; RULED YES (see the RESUME PLAN)
- tests/security/hideAllTakesRumours.pglite.test.jsx line 102 moved alone to ['save', 'switch', 'update_shared_page'] cannot
  go green under any code: lines 103 to 105 read writes[0] as the switch and writes[1].patch.data as the save, by position.
- PROPOSED SMALLEST ANSWER: lines 103 and 104 read writes[1] (the switch), line 105 reads writes[0].patch.data (the save);
  each check's value unchanged. Then R's code (MakerSharing.jsx :: pickHideAll) saves first with the next overrides, by
  L1c's path. Nothing built until ruled.
- R1 BUILT: 4511039f4d the arm's lines 102-105 (old ['switch','save','update_shared_page'], switch writes[0], save writes[1];
  new ['save','switch','update_shared_page'], switch writes[1], save writes[0]), red on today's code. 81dedf07d9 R's cure (HELD):
  MakerSharing.jsx :: pickHideAll saves first with the next overrides, then the switch's one update, then the press; a refused
  save writes nothing (the write-back gone; withLiftOf no longer imported there). Arm 4 of 4; the plant (the save from the
  row's old overrides) reds it, taken out. ec079e5973 RE-AIMED tests/ui/makerSharingRumorLift.test.jsx, its "Hide all secrets"
  refused case (old: two writes, the take-back then the write-back; new: no write, the rumours stay shown, the alert, no press).
  The 13 files naming MakerSharing green.
- READER 2 on R1: 81dedf07d9 STANDS. e7cdba5430 the arm's title says the save first (title only, the chair's named change).
  f90b59a0cf (b) HELD: pickHideAll, On that takes shown rumours back with no record handed, writes nothing and shows the error line
  (was: the overrides written without the save). Case ADDED (tests/ui/makerSharingRumorLift.test.jsx), red first; the plant
  (the record required for the take-back again) reds it, taken out.
### E2
- 3c40bc689d RumorsTab.jsx :: TownRumors draws "No rumours at present." on the maker's page only where the tab shows no
  rumour at all (no rumour of the town, no word of a campaign's ledger). tests/components/rumorsTabNoneE2.test.jsx NEW: red
  1 of 3, green 3. The tab's 29 files: only the base's reds.
### L1d (READER 3)
- 4f99781a26 HELD for READER 3: useGalleryShareControls.js :: handleCurateDone, a refused press after a good save and write
  says SHARING.updateFailed (was SHARE_SETTINGS.saveFailed, untrue). The dialog (ShareToGallery.jsx, not live) draws no
  status line, so no out-of-date words. Case ADDED in tests/hooks/galleryShareClosingEye.test.jsx, red first; plant red.
  The 32 files naming the hook or the dialog: only LIFT 1's listed base reds.
### THE OWNER'S ORDERS of about 20:55 UTC (through the chair), on the Rumours tab's picture
- O1 ("Remember there are no collapsible in the dossier."): 62d73a645e no fold on the Rumours tab; each DM truth open under its
  rumour (the town's and the realm's), "DM truth" a quiet label, never a toggle (organicWarFaith.css: the fold's head and body
  types for the label and body). tests/components/rumorsTabNoFold.test.jsx NEW: red (14 folds), green. ab590b6ddf RE-AIMED:
  tests/components/rumorsTabFaces.test.jsx (summary 'DM truth' and details' text -> the quiet label and the open body);
  tests/ui/rumorsLookMount.test.jsx (details.lk-fold counts, twice -> the quiet label's counts).
- O2 ("Also remove the hide section in the picture. Each hide button should be the eye outline."): 1031121957 the hiding
  section gone; each liftable rumour carries one eye in its own entry, the kit's eye mark (src/components/new/tabs/RumourEye.jsx;
  MARK_DRAWN exported from editKit/PartMarks.jsx), in Edit, not at a phone's width, the lift's one press; RumorsTab.jsx keeps
  one kit line. tests/ui/rumourEyeInEntry.test.jsx NEW: red, green. d907f99a62 RE-AIMED tests/ui/rumorsTabLiftEye.test.jsx (row
  with state words -> the eye in the entry, no state words); the walker's verdict for the gone list site taken out.
  11e54ebdd2 HELD for READER 2: G-T1 arm (3) in tests/security/editTabsRumors.test.jsx (the section's strip -> each eye's).
  FOR STRIKING: the old state words ("Hidden from readers, by default" / "Shown, by you") are no longer drawn on the tab.
- O3 ("The player view shows only the rumor not the truth. Ever"): HEAD tests/security/rumoursReaderNoTruth.test.jsx ADDED,
  HELD for READER 2: green on today's code (no cure owed); plants (a truth field in a stamp row; TownRumorCard on a reader's
  face) red by name, taken out.
- 2750f6e68d O2's placement: .lk-rumors-entry is the eye's place (organicWarFaith.css), so each eye stands at its entry's right.
- THE OWNER'S PICTURES (old 08726f646f, the picture the owner saw; new 2750f6e68d), the part mounted alone in the lane's look on
  rr-germanic-town-5 with one rumour lifted, the Edit root marked as the app marks it: pictures/o-maker-edit-{old,new}-
  {phone-390x844,desk-1280}.png (the maker's tab in Edit: no fold, no hiding section, an eye in each liftable rumour at a desk's
  width, none at a phone's); pictures/o-reader-lifted-{old,new}-{phone-390x844,desk-1280}.png (a reader's tab, one lifted:
  the rumour alone, unchanged).
- dossierWordsHold ALONE (19:5x UTC, about 17 minutes): 1 of 3 red, the stored record's case (red on the base too; its rumours
  rows were already off the record there, and U moves them by the mark's words); 2 green. Not re-recorded.
- personRenameAiCopyServerBar on the base copy: the same 2 red. Not this lane's.
### L1e (READER 3)
- 4edd3515a7 HELD for READER 3: before each write of the overrides on the lift's three paths (RumorsTab eye via
  useRumorLiftPress, MakerSharing :: pickHideAll, useGalleryShareControls :: handleCurateDone) the row is read as it stands
  (lib/saves.js :: readRowOverrides; the writer census allows saves.js and gallery.js, and gallery.js stands at its line cap)
  and rumorLift.js :: keepRowHides keeps every explicit hide this page did not open and lifts no rumour the row no longer lifts
  unless this page lifts it now; the save's stamp uses the same overrides. A refused read refuses the write (fail closed); no
  row seen gives nothing to keep. NO SERVER FUNCTION NEEDED. tests/ui/liftKeepsRowHides.test.jsx NEW: red 5 of 5, green 5;
  the plant (nothing kept) reds 4 (the refused-read case stands apart), taken out.
- b91d5fa057 FIXTURES answer the row read, no check changed: tests/hooks/galleryShareClosingEye.test.jsx (its saves.js mock),
  tests/components/shareToGalleryReloadSeed.test.jsx (its two supabase chains).
- Run: the lift's 63 files: only base reds. Of the 294 files naming saves.js, red here and red on the base copy alike:
  lifecycleRoundTrip, personRenameHeldForms, evictedSaveRenewalOrder, crisisTripleSync, handlerNotCrossed, versionDiffView,
  saveToLibraryImportFailure; NOT YET READ ON THE BASE: tests/store/personRenameAiCopyServerBar.test.js (2 red; ten minutes).
### PICTURES (LIFT 2), by the lane's own vite over two scratch trees (old cc81b73e, new 5f4eef8548), each part mounted alone
on the born town rr-germanic-town-5 with one rumour lifted, in pictures/ (old beside new by name):
- U: u-tab-maker-{old,new}-{desk-1280,phone-390x844}.png (the maker's face with rumours); u-tab-maker-none-... (with none);
  u-tab-reader-... (a reader's face, none lifted on the page's record): no "Under development" in the new.
- S: s-sharing-{old,new}-desk-1280.png (the Sharing form: the old "Rumours & News" group gone); s-tab-edit-{old,new}-desk-1280.png
  (the Rumours tab in Edit: the new draws the eye rows under the town's rumours).
- R5: r5-sharing-private-{old,new}-desk-1280.png (the Sharing form with Private chosen and a rumour lifted; no drawn change: R5
  acts at the press).
### L1e2 and L1f (READER 3)
- fd16f8cf23 L1e2 HELD for READER 3: three cases in tests/ui/liftKeepsRowHides.test.jsx (the Sharing page's refused read writes
  nothing; the closing eye's refused read writes nothing and says so; a hide this page opens stays open, with its control), each
  red under its own plant, taken out.
- e0b1a9b77a L1f HELD for READER 3: the five older writers read the row just before the write and keep the hides it holds that the
  write did not open; a refused read writes nothing: useGalleryShareControls.js handleMode, handleRefreshSnapshot;
  ShareToGallery.jsx's first export (the dialog is not live: nothing imports it); settlementRenameHelpers.js :: carryShareVeil
  (exported for its case); settlementSliceHelpers.js :: carryShareVeilAfterRegen. tests/ui/overridesWritersKeepRowHides.test.jsx
  NEW: red 10 of 10 on the tip before, green 10. The 63 files naming the writers: only base reds (the density walker's one and
  the observed-shape walker's six red on the base too).
- LIMIT (written as ordered): THE READ THEN THE WRITE IS NOT ATOMIC; a hide set between them can still be lost. The atomic cure
  (a server function) is not ordered.
- A FINDING FOR THE CHAIR: on a refused read the two carries write nothing to the row, so a hide carried across a rename or a
  regeneration reaches the row only at the next share write (the store keeps the carried copy meanwhile).
### FINDING (2), LOOKED AT ON THE CHAIR'S ORDER: THE ORDER EXISTS (not built; LIFT 2 at its context line)
- A power's card is keyed by its NAME (domain/display/veilRename.js: a rename re-keys it, and the carry writes the hide again
  under the new key). settlementRenameHelpers.js :: renameFactionImpl calls get().persistActiveSaveEdit() (the renamed record
  to the save outbox) BEFORE carryShareVeil, which is not awaited by the save. If the carry's row read is refused (L1f) or its
  overrides write is refused (true before this lane too: it only warned), the row holds the new name while its overrides hide
  only the old key; the next press (update_shared_page) serves the renamed power's hidden parts. The regeneration path has the
  same shape: settlementSliceHelpers.js :: foldRegeneratedRoster runs the carry beside the pin and identity writes, not before.
- PROPOSED SMALLEST CURE (fails closed; for the next seat, red first, HELD READER 3): in renameFactionImpl, await the carry
  (read the row, keep its hides, write the carried overrides) BEFORE persistActiveSaveEdit, and call the save only when that
  write landed; on a refused read or write keep a per-save "carry owed" mark in the store that persistActiveSaveEdit checks
  first (it writes the owed carry, then the save; refused, the save waits and the save's own failure line stands), so no later
  edit's save carries the new name ahead of the hide. The same mark for foldRegeneratedRoster. Case: a rename, the row read
  refused, then any save: the renamed record is not written and the failure line shows; plant: the save before the carry.
### R5 (a private link shows no rumour; the chair's ruling: the client cure, no migration)
- d9be39580a the arm tests/security/privateLinkNoRumour.pglite.test.jsx ADDED: red on today's code 3 of 4 (the press to
  private saved nothing and the link served the lifted rumours; a refused save did not refuse the press; a private row's save
  stamped them), the control (a Gallery row's save stamps them) green.
- 568881ee85 THE CURE (HELD): src/lib/saves.js :: rowHidesOf reads the row's way with its overrides (the way alone where the
  save is handed overrides) and the stamp lifts no rumour on a private link or where the save is handed `privateLink`;
  MakerSharing.jsx :: press, to the private way with a rumour lifted, saves first with `privateLink`, then moves the row, then
  presses; a refused save refuses the press (the status reads SHARING.changes; on a town never shared the share's failure line).
  update_shared_page and get_unlisted_dossier unchanged: THE SERVER SERVES WHAT THE MAKER'S OWN SAVE STAMPED. Arm 4 of 4; the
  plant (the stamp whatever the way) reds the link's served copy and the private save, taken out.
- 41cb7b66ae RE-AIMED tests/lib/saves.rumorLift.test.js: the select read (old 'gallery_member_overrides'; new
  'gallery_member_overrides, is_public, public_slug, unlisted_slug'); with overrides handed (old: no select equal to
  'gallery_member_overrides'; new: no select naming it). The 33 files naming saves.js's lift or the Sharing page green.
- READER 2 on R5: d9be39580a and 41cb7b66ae STAND; 568881ee85 a FAULT (fail-open: an unread way read as the Gallery's).
  898f51a242 CURED, HELD for READER 2: an unread or missing way reads as a private link (no rumour stamped). Case ADDED in
  tests/lib/saves.rumorLift.test.js, red first; the plant (privateLink false again) reds it. R5's 33 files green.
- NOT RUN: the first-paint byte ratchet (saves.js gains about 12 lines, no import).
### U ("Remove under development from rumors tab")
- the cure: src/components/new/tabs/RumorsTab.jsx, the teaser drawn only while the Realm's door is open (as it stood).
  Door registry, the mark, every other mark untouched.
- tests/components/rumorsTabNoMark.test.jsx NEW: red on the base (9 of 10; the reopened case green), green after (10);
  THE PLANT (the teaser drawn whatever the door) reds 9, taken out byte-identical. BUILT 2b71edcd62.
- RE-AIMED 3c74cc8b3c (each the same line's new value; cause: the owner's words above):
  tests/components/rumorsTabFaces.test.jsx (maker: teaser text MARK -> no teaser; readers: outline
  'article(p(),div[rumors-teaser](p(span[mark])))' -> 'article(p())', text 'No rumours at present.Under development' -> 'No rumours at present.');
  tests/components/dossierDepthTabs.test.jsx (teaser text 'Under development' -> no teaser, no mark, no press; text as above);
  tests/ui/rumorsLookMount.test.jsx (the launch skin's mark drawn -> no teaser, no mark, twice; text as above);
  tests/components/doorsCuresTeasers.test.jsx (Rumours' three faces while closed: the teaser holding the mark once -> no teaser,
  no mark; the reopened cases unchanged).
- After: the 27 files of the base list green but the same 7 base reds; dossierWordsHold's rumours rows were red on the base
  and stay red (its stored record; not re-recorded).
- NOT CHANGED: tests/helpers/doorSites/works.js keeps its row for RumorsTab.jsx (the file still holds the mark for the open door).
### S ("So remove the rumors and news section from share")
- MEASURED on cc81b73e: nothing under src imports ShareToGallery.jsx (comments alone name it); CurateMode.jsx's screen is
  mounted only by ManageGallery.jsx, imported only by ShareToGallery.jsx. The curate screen is not live. No other live place.
- STOP at 18:58 UTC: tests/security/editTabsRumors.test.jsx (G-T1, the tab imports nothing of the kit) went red on the cure;
  told to the chair; THE CHAIR RULED its named change (G-T1 for the Rumours tab: exactly one line of the kit; with a saved
  row every face but the maker in Edit at a desk's width equals the tab with no kit; that face adds the eye rows alone).
- 3a76d68bbd G-T1 re-aimed, HELD for READER 2: tests/helpers/editTabsNoMarks.jsx (import check: old no line naming the kit;
  new exactly the lines `kitImport` names, none for every other tab) and tests/security/editTabsRumors.test.jsx (kitImport
  and six saved-row cases ADDED). Red on today's code; three plants (a second kit import; the eye on a reader's face; the eye
  at a phone's width) each red by name, taken out byte-identical. 13 of 13 green after the cure.
- 70679dfcea THE CURE: MakerSharing.jsx draws no rumours group (its press gone); RumorsTab.jsx :: LiftEyes draws the curate
  screen's Row and eye per liftable rumour on the maker's face, kit owner and editing, a saved row, not at a phone's width
  (useIsMobile(601)); the press src/hooks/useRumorLiftPress.js (pickLift moved whole, L1c's order; a refused press draws
  SHARING.changes and SHARING.updateFailed under the rows, existing words). tests/ui/rumorsTabLiftEye.test.jsx NEW: red on
  the base 3 of 7, green 7. tests/lint/nameListColumns.walker.test.js: the walker's verdict for the new list site (card).
- 72ac881f15 RE-AIMED tests/ui/makerSharingRumorLift.test.jsx: the group's case (old: the group "Rumours & News" with one
  row a rumour; new: no group, no rumour row, no state words); six press cases mounted on the tab in Edit (old: on the
  Sharing page), each check unchanged. 9 of 9.
- Of the 39 files naming the changed files: green but the base's reds (proseNumerics, playerFilesAtRest (f), noClamp ARM 2b,
  silentFamilyRenders, and on the base copy also red: soakProseRepetition, sectionLabelsBritish (the PDF), dossierPhoneFloorAllViews).
- READER 2 on S: 3a76d68bbd STANDS; 72ac881f15 STANDS with a nit; 70679dfcea a FAULT (the press saved the record the tab was
  shown, the narrated copy when the narrated view is on). CURED 95d65d7649 (HELD for READER 2): LiftEyes reads the store row's
  own stored record for its rows and its press. Red first: tests/ui/rumorsTabLiftEye.test.jsx, two cases ADDED (the tab shown
  "ZQ NARRATED COPY": the data written equals the stored record; and the narrated view off); red with the copy, green after; the
  plant (the shown copy handed again) reds it, taken out. Fixtures given the stored record a saved row holds, no check changed:
  tests/security/editTabsRumors.test.jsx (its saved-row arms' ROW), tests/ui/makerSharingRumorLift.test.jsx (mountTab).
  45e683012e THE NIT: that file's first case retitled for what it asserts.
- FOR STRIKING: in Edit the rumour's telling stands twice on the maker's tab (its entry, then its eye's row), as the order
  gives "the same row". CHOICES NOT BUILT: the eye inside each rumour's entry.

## BUILT, BY SHA
- aeab3b00 the lane opened, STATE
- 87a79d54 (b) the arm, tests/security/liftedRumorServed.pglite.test.jsx, NEW: RED ON THE BASE (2 of 4 red: no lifted
  rumour is served; the cases that nothing unlifted is served and the address's one form are green)
- b163c2d6 (c)1 src/domain/display/rumorLift.js NEW (which rumours a share lifts; the eye; the screen's rows), with
  tests/domain/display/rumorLift.test.js NEW (red on the base: no module; 7 green after). galleryVeil.js is untouched (its
  line cap): the lift's veil code stands in the new file.
- (one commit before 86f92d9f) the arm corrected: it read the stamp off the page's wrapper, not the page's record, so its two "no site" checks
  could not fail; now read off the record. Stronger, not looser.
- 86f92d9f (c)2 the stamp's site `town:rumors` in src/components/new/publicProseCompose.js, with
  tests/components/publicProseLift.test.js NEW (red on the base, green after). THE ARM GREEN, 4 of 4. THE PLANT (the
  composer stamps every rumour whatever the lift and the judge) reds the arm by name (an unlifted rumour served on the
  gallery road); taken out, the file byte-identical. Also green by name: tests/domain/publicProse.test.js (10),
  tests/components/publicProseVeilInvariance.test.js (4), tests/components/pdfCureBoughtInRoutes.test.js (5),
  tests/domain/corpusCureGuards.test.js (118). PUSHED at 86f92d9f.
- ca9e0320 (c)3 the save reads the row's stored overrides before it stamps (src/lib/saves.js, about 20 lines, no new
  import), with tests/lib/saves.rumorLift.test.js NEW (red on the base, green after). Every tests/lib/saves*.test.js and
  tests/lib/printedLawOnPlayersRoads.test.js green by name. PUSHED at ca9e0320.
- 182d9005 (c)4 THE PRESS: in Sharing, "Choose what's hidden", section "Rumours & News", one row a liftable rumour of the
  maker's record (its telling over where it is heard), the existing eye; the hidden list says a hidden one by its telling.
  Files: src/hooks/useGalleryShareControls.js (the rows, read by a dynamic import), src/components/gallery/CurateMode.jsx,
  src/components/gallery/ManageGallery.jsx, src/components/ShareToGallery.jsx. Test tests/components/curateModeRumorLift.test.jsx
  NEW (red on the base, green after). Of the 33 test files naming those four files, 22 green; 11 red WITH THE FOUR FILES
  AT THEIR BASE TOO (so not this unit's), listed under RED AND WHY. PUSHED at 182d9005.
- ed645d06 (c)5 A READER'S RUMOURS TAB prints the lifted rumours off the stamp's one site of the record it is handed
  (src/components/new/tabs/RumorsTab.jsx), with tests/components/rumorsTabLifted.test.jsx NEW (red on the base, green
  after). Of the 10 test files naming the tab, 9 green; tests/components/silentFamilyRenders.test.jsx red with the tab at
  its base too (not this unit's). PUSHED at ed645d06.
- 8c66d30e (c)6 THE CLOSING EYE: Done that takes a lifted rumour back writes the share's overrides, then saves the town (the
  stamp composed again from them), then presses the shared page, in that order (src/hooks/useGalleryShareControls.js),
  with tests/hooks/galleryShareClosingEye.test.jsx NEW (red on the base, green after). The 22 green files of (c)4 green
  again by name.
- d8bf5aab THE LIST (a) to (e) DONE; Q1 sent.
- 9f9f98ed (c)7 Q1 AS THE CHAIR RULED: the Sharing page (src/components/gallery/MakerSharing.jsx) draws, with its other
  choices and above a phone's width, a group "Rumours & News": one row a liftable rumour, the curate screen's own Row and
  eye (Row now exported from CurateMode.jsx); an eye's press writes the share's overrides alone, as Done does; taking a
  lifted rumour back then saves the town and presses. The rows are read by src/hooks/useLiftableRumorRows.js NEW (a
  dynamic import); the overrides after a press by rumorLift.js :: overridesAfterLift, so the page holds no veil reading
  of its own. Test tests/ui/makerSharingRumorLift.test.jsx NEW: red on the base (3 of 4), green after; THE PLANT (one
  press lifts every rumour) reds it (2 of 4), taken out byte-identical. tests/security/editPageSwitch.test.jsx went red
  on the first cut (the page read the veil itself) and is green on the cure as pushed; every file naming the page green
  but tests/copy/sectionLabelsBritish.test.jsx (red before, the PDF's case).
- 457bf7e3 PICTURES, by the lane's dev server, the page mounted alone on a born town (rr-germanic-town-5), the Sharing form
  only: docs/chair/2026-12-21/twenty-fifth/lift/pictures/sharing-{old,new}-{desk-1280,phone-390x844}.png. At a phone's
  width old and new are byte-identical (the group is not drawn there).
- A SECOND READER read the lane at 457bf7e3; three labels to cure, each red first, a commit of its own, HELD again:
- f3cc4081 L1 (guarantee: a rumour the maker takes back is never served again, whatever the share's state): case added
  to tests/ui/makerSharingRumorLift.test.jsx, red before the cure (1 of 5), green after (5 of 5); the guarded Sharing
  cases (editPageSwitch, editPageSharing, editPageLockedShare, editTabsBookmarkActions) and makerSharingLive green.
- 4b15320f L2 (guarantee: a lifted rumour that names a power the maker keeps hidden is never served): case added to
  tests/components/publicProseLift.test.js; red with the composer's check taken out (1 of 3), the file restored byte for
  byte, green (3 of 3). Test only; no source changed.
- L3 (guarantee: a lifted rumour never carries the name of a person, power or house the maker has hidden, by any later
  hide): MEASURED, NO SHAPE SERVES A HIDDEN NAME, so nothing built. Over the 528 towns, 0 of 1,276 liftable rumours stand
  on a house that can be hidden whole; on the chain (3 towns, 5 lifted rumours naming a power), the power's own eye closed
  after the lift leaves the power named on the served page; a power hidden by name changes the record, so the save stamps
  again and L2's check refuses the rumour; a person's eye hides no name. Particulars by message only.
- THREE MORE UNITS by the owner's orders of 2026-12-21 (P, E, R), and L1b, after 37dcc84d:
- 0b580a34 P (at a phone's width no "Export dossier" on a settlement's page, in the reading rail or in Edit mode's verbs;
  the desk unchanged; no gate, price or purchase word moved): one place, src/components/organic/DossierRail.jsx (PHONE
  VIEW 1's own check, useIsMobile(601)). Test tests/ui/exportDossierPhone.test.jsx NEW: red on the base (the two phone
  cases), green after. Of 40 files naming the rail, 36 green; 4 red WITH THE RAIL AT ITS BASE TOO (not P's):
  tests/components/libraryDetailNoApplyRegenerate.test.js, tests/components/exportDraftButton.test.jsx,
  tests/ui/editModeVerbsInTheBox.test.jsx, tests/ui/dossierFrameSwitch.test.jsx.
- f03ccc1c L1b (guarantee: a take-back whose save is refused writes the lift back, so the eye tells the truth and the
  error line stands): case added to tests/ui/makerSharingRumorLift.test.jsx, red (1 of 6), green after (6 of 6).
- 38cf3043 E ("No rumours at present." beside the crisis page's own words; on a reader's face when no rumour is shown,
  the same line whether the town holds none or none is shown; on the maker's page when the town has none). Test
  tests/components/rumorsTabNone.test.jsx NEW: red (4 of 6), green after. HELD.
- 8480b39c PICTURES of P and E, by the lane's dev server, each part mounted alone (STALE: not the combined site; P's on a
  hand-made town with staff rights so export is drawn; E's on a born town's shared page with no rumour shown):
  pictures/bookmark-actions-{old,new}-phone-390x844.png, pictures/rumours-reader-none-{old,new}-phone-390x844.png.
- 060d9cbc R, THE ARM: tests/security/hideAllTakesRumours.pglite.test.jsx NEW, red on the base (4 of 4).
- 033d2528 R (the owner's words: "Hide all secrets" hides the rumours too): On takes back every shown rumour in the switch's
  one update of the row (editKit/editKitState.js :: overridesAfterSwitch); while any rumour is shown the switch draws Off on
  the listed way (switchDrawn); Off shows none; the page then saves the town and presses where it is shared, and a save
  refused writes the rumours back (rumorLift.js :: withLiftOf) so the switch draws Off and the error line stands. THE ARM
  GREEN 4 of 4; the write-back case in tests/ui/makerSharingRumorLift.test.jsx red at its base, green after; every file
  naming the kit or the Sharing page green (34), the guarded Sharing cases among them. No word changed. HELD.
- 0fad4060 R's PICTURES at a desk's width, by the lane's dev server, the Sharing form alone on a born town with one rumour
  shown (STALE: not the combined site; the third is the row as a successful On leaves it, drawn, not pressed live):
  pictures/sharing-hideall-old-desk-1280.png (switch On), sharing-hideall-new-desk-1280.png (switch Off),
  sharing-hideall-new-after-on-desk-1280.png (the rumour hidden, switch On).
- R (5) MEASURED, nothing built: on a private link the switch reads On and cannot be pressed, AND A SHOWN RUMOUR IS SERVED
  there (the first arm reads the site on the private link's road). Told to the chair before any cure.
- c80714de L1c (guarantee: whatever write is refused, the eye never reads hidden while players are served the rumour): a
  take-back SAVES FIRST, its stamp composed from the next overrides handed to the save (src/lib/saves.js reads them in
  place of the row's); the row is written only after; then the press; a press refused sets the page's own status "Your
  shared page does not show your latest changes." and the press's own failure line (no new words). L1b's write-back is
  gone (dead). The Sharing page and the dialog's closing eye alike. Cases, red at the base (6 of 9), green after: the
  save refused, the overrides write refused after a good save, the press refused, each reading the eye on the page.
  Re-aimed in this commit (order pins, the chair's order): makerSharingRumorLift two order cases and L1b's case;
  tests/hooks/galleryShareClosingEye.test.jsx (save, overrides, press; was overrides, save, press).
- STOP (R in L1c's order): tests/security/hideAllTakesRumours.pglite.test.jsx pins the switch's update before the save;
  moving the save first reds that existing case, so R keeps its pushed order until the chair rules. Told to the chair.
- STOP (R (5), the private link): the link's copy is made by the server's press and served by its reader, both last
  defined in 225 here and on HIDING 2's lane (226 and 227 do not touch them). Nothing built. Told to the chair.

## RED ON THE BASE, BEFORE ANY CHANGE (run by name, 2026-12-21 13:01 UTC)
- tests/domain/rumors/rumorLiftable.test.js: green (5)
- tests/domain/rumors/rumorWords.test.js: green (8)
- tests/domain/rumors/rumorsKeyReach.test.js: green (5)
- tests/domain/rumors/rumorsKindBlind.test.js: green (7)
- tests/domain/rumors/townRumors.test.js: green (12)
- tests/security/editTabsRumors.test.jsx: green (7)

## THE MEASURE (a)
- rumorLiftable over the design's field (528 born towns, rr-<culture>-<tier>-<0..7>, 11 cultures, 6 tiers, birthConfig):
  1,276 of 2,811 rumours liftable; 373 of 528 towns hold one. Equal to the design's figure.

## RED AND WHY
- Red at this lane's tip with the four files of (c)4 put back to their base, so not (c)4's; NOT RUN on 9dfdb81e itself;
  the two read show causes outside this lane's files: tests/security/playerFilesAtRest.test.js (case (f): its census names
  src/domain/briefs/composers.js, untouched here), tests/copy/sectionLabelsBritish.test.jsx (the PDF's label case);
  not read: tests/components/shareToGalleryReloadSeed.test.jsx, tests/components/launchLock.upsells.test.jsx,
  tests/components/phoneChromeFloor.census.test.js, tests/ui/partyLinkView.test.jsx, tests/ui/lookChromeIndexTabs.test.jsx,
  tests/lint/terrainReadSingleSource.test.js, tests/lint/economyReadModelCoverage.walker.test.js,
  tests/store/savedSettlementPatchKeysWalker.test.js, tests/lib/terrainReaderRouting.test.jsx.

## NEEDS A CHANGE UNDER supabase (for the owner's hand; not written here)
- THE KEPT STOP, AT ONCE (by its label, as the chair's message names it): about 10 lines of SQL in one function of 225's
  line, and the stamp's rows carrying their ids. Not written. The client's cure, the closing eye ((c)6), is built.

## LINES NEWLY SEEN BY A MAKER OR A READER (old beside new)
- MAKER, Sharing, "Choose what's hidden", section "Rumours & News": old: one row ("What the DM knows to be true"); new:
  that row, then one row a liftable rumour: its telling over where it is heard, with the existing eye and its existing
  state words ("Hidden from readers, by default" / "Shown, by you"). No new words.
- MAKER, the Sharing page above a phone's width: old: no rumours; new: after "Hide all secrets" (and the narration's
  pair), a group headed "Rumours & News", one row a liftable rumour (its telling over where it is heard, the eye "Hidden" /
  "Shown" and its state words); the bookmark's "Jump to" list gains "Rumours & News" as it holds the page's other groups.
  At a phone's width nothing changes.
- READER and MAKER, the Rumours tab where no rumour is shown (or the town has none, on the maker's page): old: nothing
  above the realm's mark; new: "No rumours at present." in the body's own type and ink, no head.
- MAKER, Sharing, "Hide all secrets" on the listed way: old: On while a rumour was shown; new: Off while any rumour is
  shown; On hides every rumour. No word changed.
- MAKER at a phone's width, the bookmark's Actions: old: "Export dossier" among them; new: not drawn.
- READER (the shared page on every road, and the player view), the Rumours tab: old: no rumour of the town; new: where
  the maker lifted any, a section headed "Rumours in <town>" (the maker's own head, letter for letter) and one entry a
  lifted rumour, its telling over where it is heard. No new words.
- MAKER, Sharing, "Hidden from readers (N)": old: N and its list without rumours; new: each liftable rumour not lifted is
  a line, its telling and " (by default)", and is counted in N. No new words.

## NOT FOUND
- Q1 ANSWERED by the chair (built at 9f9f98ed): the screen the design names for the press ("Choose what's hidden", src/components/gallery/
  CurateMode.jsx, drawn by ShareToGallery.jsx) is mounted by nothing under src at this base; the live Sharing page is
  MakerSharing.jsx, which draws no such screen. The rows are built where the design names them (step (c)4). PROPOSED
  SMALLEST ANSWER: draw the same Rumours rows (the curate screen's own Row and eye, telling over where heard) on the live
  Sharing page, writing the share's overrides as Done does today. Not built until ruled.
## NOT BUILT
## NOT RUN HERE
- the first-paint byte ratchet (needs a build): src/lib/saves.js, in the first-paint chain, gains about 20 lines and no
  import; the rumour words reach the save only through the composer's lazy import.
## FOR STRIKING
- The chair's ruling on one class of liftable rumour stands as the owner's to strike (its particulars by message only).
- The stamp fails closed beyond the judge: a lifted rumour is stamped only where every person, power and house it names
  stands on the page the share serves (old: no rumour served; new: this). The judge's own text leaves that check to the
  save; it is the smallest closure of it.
## CHOICES NOT BUILT
## TESTS RE-AIMED
- E, in its own commit (the line's pins moved with the line): tests/components/rumorsTabFaces.test.jsx (two faces: old the
  teaser alone, new the line then the teaser, node for node and by text); tests/ui/rumorsLookMount.test.jsx (old text the
  mark alone, new the line then the mark); tests/components/dossierDepthTabs.test.jsx (the same, on a reader's two faces).
  Cause: the owner's order of 2026-12-21.

## RESUME PLAN (LIFT 3, current at each push)
1. Read SEAT-LIFT-3.txt and COMMON-TWENTY-FIFTH on the record lane, then the LIFT 3 and LIFT 2 sections at the head of this file.
2. LIFT 2's list and LIFT 3's H1, H2, H3, H4, F5, F6 and F7 ARE DONE AND PUSHED. FINDING (2) of LIFT 2 is cured by H1.
3. HELD for READER 4: H1 (6c997cf924, 428f125e18), H2 (6eaf267bfe), H3 (f7e51b22a9), their cases (76610704db), H4 (5017ec70cb,
   b338378f9e), F5 (dfca60681e), F6 (d1482bad7b), F7 (803e273845), H3's three cures (59ce82645e) and the cases of both roads (517f256ea4). For READER 3: L1d, L1e, L1e2, L1f. For READER 2: as the
   LIFT 2 section lists.
4. OPEN: nothing ordered; LIFT 3's list is done.
5. Not run here: the first-paint byte ratchet, the whole suite, the whole security run.
6. A successor waits for the chair's next order; it changes nothing held without a reader's finding sent through the chair.
