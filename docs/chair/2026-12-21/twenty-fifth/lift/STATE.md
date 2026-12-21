# LIFT LANE STATE (lane/lift-2026-12-21)

Seat: LIFT 1, twenty-fifth chair. Base: lane/fifth-join-2026-12-13 at 9dfdb81e176e7555b9c8b749e53b877ba3c72d84 (join 27).
Order: entry N-145, the lift (a maker may show players one rumour at a time). A HELD lane: joins only after the chair
and a second reader.

## BUILT, BY SHA
- aeab3b00 the lane opened, STATE
- 87a79d54 (b) the arm, tests/security/liftedRumorServed.pglite.test.jsx, NEW: RED ON THE BASE (2 of 4 red: no lifted
  rumour is served; the cases that nothing unlifted is served and the address's one form are green)
- b163c2d6 (c)1 src/domain/display/rumorLift.js NEW (which rumours a share lifts; the eye; the screen's rows), with
  tests/domain/display/rumorLift.test.js NEW (red on the base: no module; 7 green after). galleryVeil.js is untouched (its
  line cap): the lift's veil code stands in the new file.
- (next) the arm corrected: it read the stamp off the page's wrapper, not the page's record, so its two "no site" checks
  could not fail; now read off the record. Stronger, not looser.
- (next) (c)2 the stamp's site `town:rumors` in src/components/new/publicProseCompose.js, with
  tests/components/publicProseLift.test.js NEW (red on the base, green after). THE ARM GREEN, 4 of 4. THE PLANT (the
  composer stamps every rumour whatever the lift and the judge) reds the arm by name (an unlifted rumour served on the
  gallery road); taken out, the file byte-identical. Also green by name: tests/domain/publicProse.test.js (10),
  tests/components/publicProseVeilInvariance.test.js (4), tests/components/pdfCureBoughtInRoutes.test.js (5),
  tests/domain/corpusCureGuards.test.js (118). PUSHED at 86f92d9f.
- (next) (c)3 the save reads the row's stored overrides before it stamps (src/lib/saves.js, about 20 lines, no new
  import), with tests/lib/saves.rumorLift.test.js NEW (red on the base, green after). Every tests/lib/saves*.test.js and
  tests/lib/printedLawOnPlayersRoads.test.js green by name. PUSHED at ca9e0320.
- (next) (c)4 THE PRESS: in Sharing, "Choose what's hidden", section "Rumours & News", one row a liftable rumour of the
  maker's record (its telling over where it is heard), the existing eye; the hidden list says a hidden one by its telling.
  Files: src/hooks/useGalleryShareControls.js (the rows, read by a dynamic import), src/components/gallery/CurateMode.jsx,
  src/components/gallery/ManageGallery.jsx, src/components/ShareToGallery.jsx. Test tests/components/curateModeRumorLift.test.jsx
  NEW (red on the base, green after). Of the 33 test files naming those four files, 22 green; 11 red WITH THE FOUR FILES
  AT THEIR BASE TOO (so not this unit's), listed under RED AND WHY. PUSHED at 182d9005.
- (next) (c)5 A READER'S RUMOURS TAB prints the lifted rumours off the stamp's one site of the record it is handed
  (src/components/new/tabs/RumorsTab.jsx), with tests/components/rumorsTabLifted.test.jsx NEW (red on the base, green
  after). Of the 10 test files naming the tab, 9 green; tests/components/silentFamilyRenders.test.jsx red with the tab at
  its base too (not this unit's). PUSHED at ed645d06.
- (next) (c)6 THE CLOSING EYE: Done that takes a lifted rumour back writes the share's overrides, then saves the town (the
  stamp composed again from them), then presses the shared page, in that order (src/hooks/useGalleryShareControls.js),
  with tests/hooks/galleryShareClosingEye.test.jsx NEW (red on the base, green after). The 22 green files of (c)4 green
  again by name.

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
- THE KEPT STOP, at once: a rumour taken back stops being served the moment its hide is written, without a save and a
  press. Needs 225's shared veil read at serve time to read the rumour rows, and the rumours' ids in the stamp's site.
  Size: about 10 lines of SQL in one function, and the site's rows carrying their ids. Not written. The client's cure
  (the closing eye, (c)6) is built.

## LINES NEWLY SEEN BY A MAKER OR A READER (old beside new)
- MAKER, Sharing, "Choose what's hidden", section "Rumours & News": old: one row ("What the DM knows to be true"); new:
  that row, then one row a liftable rumour: its telling over where it is heard, with the existing eye and its existing
  state words ("Hidden from readers, by default" / "Shown, by you"). No new words.
- READER (the shared page on every road, and the player view), the Rumours tab: old: no rumour of the town; new: where
  the maker lifted any, a section headed "Rumours in <town>" (the maker's own head, letter for letter) and one entry a
  lifted rumour, its telling over where it is heard. No new words.
- MAKER, Sharing, "Hidden from readers (N)": old: N and its list without rumours; new: each liftable rumour not lifted is
  a line, its telling and " (by default)", and is counted in N. No new words.

## NOT FOUND
- Q1 (sent to the chair): the screen the design names for the press ("Choose what's hidden", src/components/gallery/
  CurateMode.jsx, drawn by ShareToGallery.jsx) is mounted by nothing under src at this base; the live Sharing page is
  MakerSharing.jsx, which draws no such screen. The rows are built where the design names them (step (c)4). PROPOSED
  SMALLEST ANSWER: draw the same Rumours rows (the curate screen's own Row and eye, telling over where heard) on the live
  Sharing page, writing the share's overrides as Done does today. Not built until ruled.
## NOT BUILT
## NOT RUN HERE
- the first-paint byte ratchet (needs a build): src/lib/saves.js, in the first-paint chain, gains about 20 lines and no
  import; the rumour words reach the save only through the composer's lazy import.
## FOR STRIKING
- The stamp fails closed beyond the judge: a lifted rumour is stamped only where every person, power and house it names
  stands on the page the share serves (old: no rumour served; new: this). The judge's own text leaves that check to the
  save; it is the smallest closure of it.
## CHOICES NOT BUILT
## TESTS RE-AIMED
- (none)

## RESUME PLAN
1. Read the seat file and COMMON-TWENTY-FIFTH on lane/chair-2026-11-08; the design is the chair's private second message.
2. If no design is held: ask the chair for it in one line; build nothing.
3. (a) the measure of rumorLiftable over the design's corpus; its count here.
4. (b) the new arm under tests/security, red on the base, with a plant that reds it, then taken out.
5. (c) the build in the design's order, a step red first and pushed alone.
6. (d) supabase needs named here by label and size only; (e) new lines listed here old beside new.
7. Then one line to the chair: the list is done, with the tip.
