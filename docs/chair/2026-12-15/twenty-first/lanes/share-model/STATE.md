# SHARE MODEL 1: STATE (lane/share-model-2026-12-16)

Seated 2026-12-16 by the twenty-first chair (security class). Base `828f1782537257e76503406fe31445884ffd9e7e` (the seventh merge).

## Where it stands

- S0, the drawing: pushed at `dd5146587387f8901cc4f8b7423e9b81ee23c55e` (24 pictures in `drawing/`). S0 ruled by the chair's message of 09:56 UTC.
- S1, the database half: migration `supabase/migrations/222_share_one_way.sql` and `tests/security/shareOneWay.pglite.test.js` (G1 to G9).
  First push `62268e6a`, read whole by the chair: one cure ordered by message (10:35 UTC), built in the second push: players'
  links are one namespace (G4, against any account), and a publish raises a collision no new public slug cures.
  Third push: the chair's leave for the four fixtures (by message, 10:44 UTC) and G10, measured first: a settlement an
  admin has taken down is read through no road and shared again by no switch. Banned was green as measured (171); soft
  deleted was red on two cases and is cured by `_settlement_takedown_guard` (at the take-down the players' link is parked;
  while taken down no write makes the row Public or gives it a players' link). A plant of the refusal reds both cases.
  STOPPED: the harness's callers, named below.
- The TABLE of the share panel's words: not begun (after S1).
- S2, the page half: not begun (after S1 is accepted and the TABLE is ruled).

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

- He applies 222 himself, after 220 and 221. Rollback steps stand in the file's head.

## RESUME PLAN (a successor on another account starts here alone)

1. Fetch `lane/share-model-2026-12-16` and the record; read COMMON, the seating message in `seats/`, this file and the chair's entries newer than 2026-12-16 09:56 UTC naming SHARE MODEL.
2. S1 is complete at the fourth push; hold for the chair's word on it.
3. Then the TABLE of the share panel's words (S1's words first) (the chair's 09:56 message, point 4), pushed beside this file; stop for the chair's word.
4. Then S2 upon the merge and the Community commit the chair names: the panel (three choices, the ruled words, the look of point 3), the Actions line "Edit share", the card's four lines, the Summary read, "private link" everywhere.
5. Scratch, never pushed: the drawing's build is reproduced by editing `ShareToGallery.jsx`, `NextActionRail.jsx`, `editModeVerbs.jsx` and `SettlementDetail.jsx` in a scratch worktree and driving `vite --mode e2e` with the mock sign-in (`settlement_mock_auth`).
