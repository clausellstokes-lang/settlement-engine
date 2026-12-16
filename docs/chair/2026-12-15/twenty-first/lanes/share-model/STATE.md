# SHARE MODEL 1: STATE (lane/share-model-2026-12-16)

Seated 2026-12-16 by the twenty-first chair (security class). Base `828f1782537257e76503406fe31445884ffd9e7e` (the seventh merge).

## Where it stands

- S0, the drawing: pushed at `dd5146587387f8901cc4f8b7423e9b81ee23c55e` (24 pictures in `drawing/`). Ruled by the chair's message of 09:56 UTC.
- S1, the database half: COMPLETE AND ACCEPTED (the chair, 12:57 UTC) at `bfef787cb6994b6e439cbebe6bc391b3b2596ce5`: migration
  `222_share_one_way.sql`, `tests/security/shareOneWay.pglite.test.js` (G1 to G10), the fixtures and callers re-aimed.
- The TABLE: pushed at `8793914f22ce944d0b6047b08bd3c1a2c09e10e3` (`WORD-TABLE.md`), RULED by the chair's message of 13:18 UTC
  (the rulings are in the RESUME PLAN below).
- The ninth merge (`6dcff43aab6f363d059e4f1f43eeda53231f1f86`, named accepted on the chair's record) merged in plainly at the
  tip of this push; one conflict, the grants register's two lane notes, both kept. On the merged tree `shareOneWay`,
  `hostedDefaultGrants`, `migrationSequenceAll` (gapless now), `serverOwnedColumns` and `migrationSearchPathPin`: 105 of 105.
- S2, the page half: SHARE MODEL 1 closed at its context line (COMMON point 11) after the merge, at `7616e702`.
  SHARE MODEL 2 (seated 2026-12-16, security class) holds the lane from there.

## SHARE MODEL 2

- S2 (a), THE WORDS: BUILT at `d53dc31412f4ef798ec2d05cfee53ca69e742777`, sent to the chair to read whole. Every ruled row
  that stands on a line the page draws today, changed in place; the words of controls not yet drawn in
  `src/copy/shareSettings.js`; the pins moved with their strings; `tests/components/shareSettingsWords.test.js` new.
- S2 (b), THE PANEL: BUILT at `9efff2d5b7c79921df9c224a1956bc49dd2bd2fe`. Three choices (Stop sharing only while shared);
  only the chosen option's controls drawn; one apply button by the choice; each way by its own write (publish,
  `share_settlement_unlisted`, `stop_sharing_settlement`); the old remove path gone; the Summary read with the saved row and
  written with the details. Red first: `shareSettingsPanel` and `gallerySummaryPatch`, 10 red of 17 on the base; two plants
  (the old remove path in Stop sharing; the Description cut at 4,000), each red on its case, taken out, sha256 equal.
  Every share test by name: 140 of 140. No new red by name in the wider set against the base.
- Reds of the base tree, measured at `7616e702` in a scratch worktree and unchanged by this lane (not this seat's):
  `phoneChromeFloor.census` (3), `wordsBuildC.pins` (RULED-4 DS4, `CampaignImportPanel.jsx`), `galleryPage` (2),
  `voiceMechanics` (2), `errorCopyBaseline` (2, the same two files), `oneList.walker`, `presumedThings.walker` (4),
  `sourceCitationIntegrity.walker` (2), `styleLaw.walker`, `playerFilesAtRest` (f), `partyLinkView` (the control).

### CHOICES MADE BY SHARE MODEL 2, FOR STRIKING

1. The words of controls not yet drawn stand in one copy file (`src/copy/shareSettings.js`); words on lines drawn today stay
   in their components, as the code holds them. The promise line (row 10) stays in `ShareToGallery.jsx`, where a contract
   of the security folder reads its chronicle clause.
2. Rows 53 and 54 (the server's two limits): 222 is not touched; the page maps the server's message to the ruled line.
   A settlement taken down keeps the server's words (row 56, held); every other failed share write shows the page's own
   error (rows 31, 55, 57), never the server's message.
3. Row 61: the base reads "Only unlisted" (beside "Only yours"), not the table's "My unlisted only"; built as "Only private
   links", in the form of its neighbour.
4. Row 50: the upload keeps its form (`e.message ||` the page's words); a bare literal there would raise the error-copy ratchet.
5. Row 52: the count "0 / 4,000" is the editor's own, so the Description's editor wherever it is mounted (the Community
   tab's From the maker included) shows it.
6. Row 24 and 27's lines under the name: `Field` gains a `hint` line under its name; its look is unit (c)'s.
7. Not in the table and left as they read, for the chair: CurateMode's own heading "Curate for visitors" (the region the
   button "Choose what’s hidden" opens) and its rows "Hidden from visitors, by default / by you"; the rotate error "Could
   not rotate the link"; the editor's "At the 4000-character limit. Trimmed to fit."; the Guide's "Manage gallery" (STRICT I's).

8. Not shared, nothing is chosen at first (as drawn); the two ways only.
9. "Hidden from readers" is drawn under the way it is shared, once shared, not while another way is being chosen
   (its writes act on the live share).
10. The Mark Canon gate stays on Public alone; a Private link needs no canon, as the unlisted link did.
11. Under Private link, "Save" writes the narrated switch alone (the one choice drawn there that the share keeps); a first
    private link writes it before the link when the settlement has a narrative.
12. Snapshot or Live is drawn under Public before the first share too (it chooses the first share's mode); "Refresh
    snapshot now" only once Public.
13. The Description's raw bound in the details write widened (input 64,000 characters, no cut after the sanitizer), so a
    description the editor allows (4,000 visible) is written whole; the server refuses past 4,000 visible.
14. One error line, above the apply button; the private link's bar prints none of its own.
15. The client's cached row follows 222: a Public share sets `unlisted_slug` null and `visibility` public; Stop sharing
    the same with `is_public` false.
16. The three choices are one radio group named "Share", the panel's heading word.

### SIGNED BY SHARE MODEL 2 (N-96)

- `src/store/settlementSliceHelpers.js` SAVED_SETTLEMENT_PATCH_KEYS and `tests/store/updateSavedSettlementAllowlist.test.js`
  CENSUS_KEYS: + `gallery_summary` (the panel writes the Summary to the cached row).
- The old flows' tests (`doorsGuideShareCanon`, `exportGalleryException`, `galleryPostingFree`, `lookPanelsSharePanel`,
  `shareHiddenHousesNotice`, `shareHidingSaidPlainly`, `shareToGalleryHeldCopy`, `shareToGalleryPublicWords`,
  `shareToGalleryReloadSeed`): "Export to gallery" becomes choosing Public and its "Share"; "Manage gallery" clicks gone
  (the controls are drawn at once); every behaviour assertion kept. `partyLinkShareDialog` rewritten to one way at a time
  (SW-B7 row (g), "both at once", repealed by ruling (a)). `shareToGalleryReloadSeed`'s X-24b remove test replaced by
  Stop sharing's: nothing cleared (G8, G9).

- `tests/components/doorsGuideShareCanon.test.jsx`: the Button double found the export control by its title (row 3, gone);
  now by its words "Export to gallery". The lines REST and PUBLIC_LINE re-aimed to the ruled row 10 and rows 11 to 14 gone.
- `partyLinkShareDialog`, `shareHiddenHousesNotice`, `shareHidingSaidPlainly`, `galleryPostingFree`, `shareToGalleryHeldCopy`,
  `shareToGalleryReloadSeed`, `galleryDescriptionEditor`, `shareToGalleryPublicWords`: each query or sentence re-aimed to its
  ruled row ("Copy link", "New link", "Save", "Choose what’s hidden", "Hidden from readers", "5 / 100", row 35, row 10);
  where both links stand at once the two "Copy link" buttons are counted (two). Every behaviour assertion kept.

## S1 evidence (all runs by name, through `scripts/gate-tail.sh`)

- Red first on the base (222 moved out of the tree): 13 failed, 2 passed of 15 (G8, which compares the base with itself, and a positive control).
- With 222: 15 of 15 passed. With the three censuses it touches (`hostedDefaultGrants`, `migrationSearchPathPin`, `serverOwnedColumns`): 89 of 89 passed.
- Plants, each in 222, each taken out with the file's sha256 shown equal, each red on its guarantee: G1 the constraint made `true`; G2 a minted players' link reusing the Gallery address; G3 Stop sharing leaving the parked link; G4 publish ending the link instead of parking it; G5 a switch deleting the readers' phrases; G6 the voter's own-row read rule without the Public test; G7 markup counted; G8 a write changing a served field; G9 a switch clearing the import switch.

## THE CURE OF THE SECOND PUSH (G4, against any account)

- `settlement_link_slugs` (slug primary key, the settlement it belongs to) and the trigger `_settlement_link_namespace` on every write
  of either link column: a slug one row holds is held by no other, in either column; a row moves its own slug freely. Publish's mint
  loop retries only a taken public slug and raises any other collision.
- Four cases in `shareOneWay` under "G4, against any account", red on `62268e6a`'s 222 and green on the cure (19 of 19). The publish
  case runs in a child process (`shareOneWayPublishCollision.child.mjs`) the test bounds at 60 seconds, since PGlite honours no
  statement timeout; on `62268e6a` it did not end.
- The security folder with the cure: red only in the fifteen files of the four fixtures below, `migrationSequenceAll` (the join's
  gap) and two that read `src` alone (`houseDescReadCensus`, `playerFilesAtRest`), which 222 does not touch.

## THE FOUR FIXTURES, RE-AIMED (third push; old beside new)

- `servedRecordPglite.js :: roads()`: OLD one row inserted Public and with its link, the three roads read. NEW the row inserted
  Public without a link; the Gallery and map roads read; the same row read on its link (`onLink`), then left in the Gallery.
- `logMask` boot: OLD rows inserted with both. NEW rows inserted Public (or not shared); `link(slug)` and the version read run
  inside `onLink`, which moves the same row to its link and back.
- `servedReadCost`: OLD seed with both. NEW seed Public; each measured link read runs inside `onLink`, its moves outside the
  read's own transaction, so no count includes them.
- `servedVeilHelperGrants`: OLD seed with both. NEW seed Public; the party-link road's read runs inside `onLink`.
- Every assertion is kept; no case is removed or loosened. `logMask`, `servedReadCost`, `servedVeilHelperGrants` and the
  harness's own files are green.

## THE SIX CALLERS, RE-AIMED (fourth push, by the chair's leave of 11:26 UTC; old beside new)

Third push accepted by the chair (11:26 UTC). Six files that call the harness read the link road after `roads()` returns
(`servedVeilWhole`, `servedVeilAddresses`, `servedStaleAddresses`, `servedHeldCopies`, `servedUnmarkedShare`,
`capturedHiddenPowerIds`); 48 cases were red, each a link read of a row the harness had left in the Gallery.

- The direct link read (five files): OLD `served.anon(() => q('select public.get_unlisted_dossier($1)', [`${slug}-link`]))`.
  NEW the same read inside `served.onLink(`${slug}-link`, ...)`.
- The production door's answer for `get_unlisted_dossier` (all six, in each file's stubbed client): OLD the same read by
  `args.p_slug`. NEW the same read inside `served.onLink(args.p_slug, ...)`; every `fetchPartyLinkDossier` goes through it.
- Every assertion as it was; no case removed, skipped, loosened or given more time; none of the six counts calls.
- The six by name: 99 of 99 green. `shareOneWay`, the fifteen and the grants register by name: 603 of 604, the one red the
  gap of 220 and 221.
- The security folder once, one worker: 3 red of 2962 (`houseDescReadCensus` and `playerFilesAtRest`, the join's own two, which
  read `src` alone; `migrationSequenceAll`, the gap of 220 and 221). Nothing else red.

## RED ELSEWHERE BECAUSE OF 222 (the first STOP, kept for the record)

- Four fixture sites store one settlement as Public and with a players' link at once, which 222 refuses (G1): `tests/security/servedRecordPglite.js` (`roads()`), `tests/security/logMask.pglite.test.js` (its boot), `tests/security/servedReadCost.pglite.test.js` and `tests/security/servedVeilHelperGrants.pglite.test.js` (their seeds). Fifteen security files read through them and are red with 222, green on the base (528 of 528). The cure proposed, not built (not this seat's files): each fixture writes the row Public, reads the Gallery and map roads, then moves the same row to a Private link and reads the link road; the served record is computed from the same stored town, so nothing is weakened.
- `tests/security/migrationSequenceAll.pglite.test.js` (the chain is gapless): red on this lane because 220 and 221 stand on other lanes; it closes at the join.

## THE MODEL (222)

Public is `is_public`; Private link is not Public with `unlisted_slug`; not shared is neither. A constraint refuses both. Made Public, a players' link is parked in `parked_unlisted_slug`, which no read of the players' page finds; `get_private_link_target(slug)` answers the public slug of the Public settlement whose parked link it is, and nothing else. Made Private link again, the parked link comes back. Stop sharing (`stop_sharing_settlement`), Remove from gallery (`unpublish_settlement`) and ending the link (`revoke_settlement_unlisted`) end the parked link. The Summary is `gallery_summary` (160, plain text), served for Public settlements by `get_gallery_summaries`; the Description stays `gallery_description` (4,000 visible). A trigger refuses a longer text when it changes, on every write.

## CHOICES MADE, FOR STRIKING

1. The parked link has its own column, so the players' page's reads (`get_unlisted_dossier`, its version read, the owner's list, the live stamp) are not re-created.
2. A settlement shared both ways today keeps Public, and its link is parked (it opens the public page).
3. The Summary is served by its own read, keyed by public slug (at most 200 a call), so neither page's read changes.
4. The Summary counts every character (plain text); the Description counts what the editor counts: markup removed, an entity one character.
5. After Stop sharing, a later Public share does not bring the old link back; a later Private link is a new one.
6. A re-publish dates the share anew, as before 222 (`published_at`); it is no share choice.
7. While not Public an author's own rows are not read, and `delete_gallery_comment` refuses (the ruling's letter: every write refused). Staff moderation is not gated.
8. The owner's own row (its view count) reads as before; the owner is no reader of the community.
9. `_settlement_is_public(uuid)` is granted to visitors and signed-in users: the read rules call it as the reader.
10. Stop sharing needs a sign-in, not an active account, as ending a link does today.

## SIGNED BY THE SEAT (N-96)

- `tests/security/functionGrantClasses.js`: + 8 rows, each by the grants 222 states (ANYONE 3, USER 1, NOBODY 1, TRIGGER 3), and its header's line.
- `tests/security/serverOwnedColumns.pglite.test.js`: + 2 rows, `parked_unlisted_slug` and `gallery_summary`, OWNER (as `unlisted_slug` and `gallery_description`).
- `tests/lint/.migration-searchpath-baseline.json`: - 2 entries (`delete_gallery_comment`, `unpublish_settlement`): 222 re-creates both with the pinned search path; the baseline only shrinks.

## FOR THE OWNER

- THE DEPLOY NEEDS 222 FIRST (added by SHARE MODEL 2): the saved settlements' read now names `gallery_summary`; against a
  database without 222 that read fails. His list already puts 218 to 224 before the deploy.

- He applies 222 himself, after 220 and 221. Rollback steps stand in the file's head.

## RESUME PLAN (a successor on another account starts here alone)

1. Fetch `lane/share-model-2026-12-16` (its tip is this push's merge) and the record; read COMMON (twentieth and twenty-first),
   the seating message in `seats/`, this file, `WORD-TABLE.md`, and the chair's entries naming SHARE MODEL newer than 13:18 UTC.
   Your messages go to the chair's session alone. Run `shareOneWay` by name once to confirm the tree (105 of 105 with the four
   named above).
2. S2, in this order, each step pushed with this plan current:
   (a) BUILT by SHARE MODEL 2 at `d53dc31412f4` (above). THE WORDS COMMIT FIRST, its sha to the chair, read whole by it before the rest joins. Every displayed apostrophe is
       U+2019 (write the character itself). The words are `WORD-TABLE.md` as offered, EXCEPT what the chair changed at 13:18 UTC:
       - row 17: "Can’t share yet: {count} consistency {issues} to resolve: {details}";
       - row 20: "Share the AI-narrated version" (row 21's lead "instead of the settlement as simulated." stays with it);
       - row 10: first sentence GONE; the second becomes "Your email stays private."; the third (the event chronicle) KEPT;
       - row 12: GONE (the bar's line says it);
       - row 18: "The page will show your AI-narrated dossier. Readers see the narrated prose; DM-private content (secrets,
         hooks, notes) is still removed.";
       - row 19: "The page shows the settlement as simulated. Your AI {kinds} prose stays private and is not included.";
       - row 21: "instead of the settlement as simulated. Readers see your narrated prose; DM-private content is removed
         unless you enable the option below." (its last sentence GONE);
       - rows 22, 23, 38, 44, 48, 56: KEPT word for word;
       - row 35: first sentence GONE; second "It stays the same until you make a new link, and it shows the settlement as it
         changes."; third GONE; fourth KEPT word for word;
       - row 40: "Live: the Gallery page follows every save." / "Snapshot: the Gallery page shows the last copy taken.";
       - the Actions hint "Change how it’s shared, or stop sharing."; row 43 "Choose what’s hidden".
       NOT YOURS: rows 58 to 60 (the Guide, `HowToUse.jsx`): STRICT I 1 builds them; do not touch that file.
       YOURS: rows 61 and 62 (the Gallery's sidebar and card) and 63 and 64 (the Account's shares, "Private link", "End the
       private link to {name}?", the same label for maps' links).
       A sentence and its pinning test move in one commit (N-96 (c)).
   (b) BUILT by SHARE MODEL 2 at `9efff2d5b7c7` (above). The panel: three choices (Public, Private link, Stop sharing only while shared), the ruled notes on a switch, the apply
       button ("Share", "Save", "Switch to Public", "Switch to private link", "Stop sharing"), the Summary (plain text, 160,
       counted as typed, stops at its limit) and the Description (today's editor, 4,000). Under Public only: title, Summary,
       Description, cover image and its description, tags, Reveal DM-private content, Allow import, per-member visibility,
       Snapshot or Live. Under Private link only: Copy link, "New link", Update open pages live. Under both: the narrated switch
       and "Hidden from readers" with its "Choose what’s hidden". Only the chosen option's controls are drawn. Writes:
       Public by `publish_settlement`; Private link by `share_settlement_unlisted` (it ends Public itself); Stop sharing by
       `stop_sharing_settlement`; never the old remove path (`useGalleryShareControls :: handleRemove` clears the hides, the
       import switch and the mode: G8, G9). The Summary saved with the other details (`gallery_summary`); read on the card and
       the page by `get_gallery_summaries`.
   (c) The look (the chair, 09:56 point 3): the panel on paper of its own, no word on the painting; every field an underline;
       the chosen option marked by the black blot as Create marks its chosen size; Snapshot or Live two words, the chosen in
       the black blot; field names in sentence case with their hint lines under them.
   (d) The Actions line "Edit share" when shared either way (`editModeVerbs.jsx`, `NextActionRail.jsx`, fed by
       `is_public || unlisted_slug` from `SettlementDetail.jsx`); a just-saved draft's "Share" unchanged.
   (e) A unit of its own, listed with its pins: the Gallery cards read the Summary (`get_gallery_summaries`), the card's cut
       from three lines to four; Community's Description page (GALLERY VISITOR 1's, merged) keeps reading the Description.
   (f) The client's private-link page: a link answered by `get_private_link_target` opens the public page.
3. The drawing's scratch build (S0) is a reference only: it is not the ruled form.

