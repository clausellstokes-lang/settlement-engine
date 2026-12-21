# GALLERY VISITOR 1: STATE (lane `lane/gallery-visitor-2026-12-15`)

Seat: GALLERY VISITOR 1, a builder (SECURITY CLASS) of the twenty-first chair (session session_019yED1Q88q87QZZumdG6rAK).
Base: THE ONE MERGE, `485cf28e978ad089b517fd3aa19ac9a6a4096063` (the tip of `lane/fifth-join-2026-12-13` read by name at
seating). The seating message is the start file (`docs/chair/2026-12-15/twenty-first/prompts/START-GALLERY-VISITOR-1.txt` on the
chair's record once the chair writes it). Rulings: X-4 point 2 (i) to (k); X-5 point 2 (a) and (b); X-7 point 2 (c) to (i).

## UNIT 1, THE PAGE: BUILT

The visitor's page of a Gallery settlement (`src/components/gallery/GalleryDetail.jsx`) in the ten points of X-5 point 2 (b)
and the comments of X-5 point 2 (a), without their vote.

1. The first card is gone whole, with "Back to gallery" and the "How it was made" strip over the dossier (the strip is not drawn
   on this page alone; every other host of the dossier draws it as before).
2. The settlement's picture is the page's ground: the picture the card drew, by the same precedence (the maker's own, else the
   tier's), a clear band of it above the dark bar and a veil of the paper under the dossier (`gallery/galleryVisit.css`).
3. The dark bar carries the name (the listing's title, as the card's title read), the seal, the bar's own facts, then the terrain
   and "Living world N", with "shared <day>" at its right end.
4. The count of views is not on the bar: it is on the lower sheet, under the reactions.
5. The box: "Jump to" with "Top" first and "Comments (N)" last; "Actions": Import, Vote with its up arrow and count, Copy link,
   How it was made, and Report a little apart.
6. Where the maker allowed no copy the first line reads "Forge your own".
7. Once voted the arrow stands in the page's gold and the count goes bold.
8. Under the dossier, after a gap of the ground, one sheet: "From the maker", the description, the tags, the reactions, the
   views, then the comments, then "more by this creator" as before.
9. and 10. The comments straight on the paper: no box round the list or a comment, a hairline between two; signed out, "Sign in
   to comment" beside the title "Comments" and its count, its press opening the sign-in pop-up that exists; signed in, one ruled
   line to write on and "Post comment"; "Report" at each comment's end.
The two decisions: "Share" becomes "Copy link" (it only copies the address); the box staying in reach all the way down is NOT
built (see TO FIX AFTERWARDS).

A press that needs an account, signed out (Import, Vote, Report, Report on a comment, Sign in to comment), opens the sign-in
pop-up by the store's own `setAuthModalOpen(true)`, the call every other page makes. Not one line of the pop-up, its handler,
the share panel, the Gallery's reader, the sign-in guards of `useGalleryPageState.js` or any part of the stored settlement is
changed.

### THE GUARANTEE (SECURITY CLASS), RED FIRST

`tests/ui/galleryVisitorGuarantee.test.jsx`: one fixture of a shared settlement, rendered signed out and signed in; every text,
spoken name, title, alt, link target and picture the page prints is read and the leaves of the record found there recorded. The
set stands inside the set the page printed on the base (measured by the case itself on `485cf28e`, written in the case). The
body is handed the same record by the same path (the settlement object itself, the player view unless the maker shared the DM's
view, the chronicle the record carries). Each control the ruling moves or renames is named in the case.
- RED ON THE BASE: 12 of 13 cases red (the path case is green on the base, as it must be).
- GREEN ON THE CURE: 13 of 13.
- PLANT: one leaf of the record the old page never printed, put on the lower sheet: both guarantee arms red naming it; taken out,
  the file's sha256 equal.
- ONE FACT NEWLY SEEN BY A SIGNED-OUT READER, BY THE CHAIR'S RULING X-4 POINT 2 (i): where the maker allowed a copy, the first
  line reads "Import" for a signed-out reader too (its press opens the sign-in pop-up). Before, a signed-out reader saw "Forge
  your own" there, and any signed-in reader saw the import. No field of the settlement is printed by it. FOR THE CHAIR TO
  CONFIRM OR STRIKE.

### FILES

- `src/components/gallery/GalleryDetail.jsx` (the page), `src/components/gallery/galleryVisit.css` (new: the ground, the sheet,
  the comments), `src/components/gallery/GalleryComments.jsx` (on the paper; `id` and `onSignIn` from the host; no store read),
  `src/components/gallery/GalleryReportDialog.jsx` (`trigger`: a host may draw the press; the dialog is the same).
- Pass-throughs, each a default that leaves every other host as it was: `src/components/PublicDossierView.jsx` (`rail`,
  `barVisit` handed to OutputContainer), `src/components/OutputContainer.jsx` (`barVisit` to the bar; the strip not drawn where
  `rail.visit` is handed; no line added), `src/components/organic/DossierBar.jsx` (`visit`: name, facts, end),
  `src/components/organic/DossierRail.jsx` (`visit`: acts, tail; a line's `state`, `quiet`, `label`, `apart`, pressed class),
  `src/components/organic/SectionList.jsx` (`tail`: one entry after the page's own, in the list and the phone's select),
  `organic/dossierBar.css`, `organic/dossierRail.css` (a few rules each).
- Tests: `tests/ui/galleryVisitorGuarantee.test.jsx` (new).

## WORDS (old beside new; X-7 keeps words out of the fast track: only the ruling's words are set)

| where | old | new |
|---|---|---|
| the share control | "Share" / "Link copied" | "Copy link" / "Link copied" (the line's state) |
| the vote | "23 votes" on a button (spoken "Upvote (23 votes)") | "Vote" with its arrow, "23" (spoken name unchanged) |
| the comments' count | "7 comments" beside the vote | "Comments (7)" in "Jump to"; the count beside the title as before |
| signed out, the comments | "Sign in to comment." in a dashed box | "Sign in to comment" beside the title, a press |
| the lower sheet's head | (none) | "From the maker" |
| the comment's report | "Comment options" menu holding "Report", "Delete" | "Report", "Delete" at the comment's end |
| "Back to gallery" | printed over the card | not printed |
| the import waiting for launch | "Import (premium)" with the pill "Available at launch" | "Import (premium)" with "At launch" (the box's state) |
LINES OF MONEY OR A PLAN, kept word for word and listed: "Import (premium)"; "Cartographer can import settlements." (the button's
title, now behind the line's "?"). Every other word is today's: "Import", "Imported", "Forge your own", "How it was made",
"Report", "Top", "Post comment", "Add a public comment", "No comments yet.", "No public creator description was added.", "N
views", "Living world N", "shared <day>".

## CHOICES MADE, FOR STRIKING (11)

1. The ground: the picture fixed behind the window, covering it, centred at 30% of its height; the clear band 5 to 13rem (22% of
   the window's height), 6rem on a phone; the veil from clear at 9rem to the paper at 55% by 26rem and 72% at the foot.
2. The bar prints the listing's title in place of the town's name (the card's title read so); the terrain and "Living world N"
   as plain facts after the bar's own (the card's boxed badge is not drawn); "shared <day>" in the bar's quiet ink at its right.
   The card's population word and its tag chips are not on the bar (the bar has its own population figure).
3. "Import" for a signed-out reader where the maker allowed a copy (X-4 point 2 (i); the guarantee's one new fact, above).
4. "Imported" is a quiet line; the buttons' titles become the lines' "?" marks where they said more than the words ("Clone the
   public-safe version into your library"; "Cartographer can import settlements."); "Share this dossier" and "Report settlement"
   titles are not carried.
5. The vote's arrow is the site's small up triangle in the quiet ink, the page's gold (`--color-gold-500`) once voted, the count
   bold once voted.
6. "Link copied" stands as the line's state for 1.6 s, as the button's word did.
7. "How it was made" is the drawer's own press drawn as a line; the drawer is unchanged.
8. "Report" stands 0.7rem below the line above it.
9. "Comments (N)" ends the list only where the list stands (four heads or more); the phone's "Jump to" select ends with it too; a
   pick brings the comments into view and moves focus to them.
10. The lower sheet: the tags as one quiet line joined by a middle dot; the views a quiet line; a hairline before the comments;
    "more by this creator" at its end; the owner's "Your gallery listing" card and the status lines stay above the dossier.
11. The comments: the write field one ruled row, resizable, "N/2000" kept; "Report" for a signed-out reader too (its press opens
    the sign-in pop-up; before, a signed-out reader had no report on a comment); "Delete" beside it for the author.

## SIGNED BY THE SEAT (N-96)

- `tests/ui/dossierBarLive.test.jsx`, the part's signature list: `... 'chip']` to `... 'chip', 'visit']`; the one prop this unit adds.
- `tests/ui/dossierRailLive.test.jsx`, the part's signature list: `... 'draft']` to `... 'draft', 'visit']`; the one prop this unit adds.

## TO FIX AFTERWARDS (reds the hook does not demand; X-7 point 2 (f), (g)). Each was green on the base.

- `tests/ui/galleryDetailRestore.test.jsx` "offers a forge your own next-step": looks for a button named so (now a line in the
  box, which its stubs do not draw).
- `tests/ui/galleryCommentsTombstone.test.jsx` "a signed-in reader can report a comment via the kebab menu": the menu is gone.
- `tests/components/galleryPage.test.jsx` (two cases): "Back to gallery" and the old card's controls.
- `tests/ui/partyLinkView.test.jsx` "control: the listed dossier page keeps its gallery chrome": looks for the old vote's test id.
- `tests/design/galleryCountWords.test.jsx` "the public frame ... its vote box says 0 votes": the vote box is a line now.
- `tests/components/launchLock.upsells.test.jsx` GalleryDetail's "Import (premium)" pill: the line prints "At launch".
- `tests/lint/launchPillHostWrap.walker.test.js` WRAPS: GalleryDetail's one wrapping host is gone (1 to 0).
- `tests/lib/terrainReaderRouting.test.jsx` (two cases): the terrain moved from the card's line to the bar.
- NOT BUILT: the box staying in reach all the way down (X-5 point 2 (b), second decision): the box is pinned inside the dossier's
  card and ends with it; reaching the comments' sheet needs the box's pin to span the page, a change of `dossierRail.css`'s pin.
- NOT LOOKED AT IN A BROWSER: the page was not drawn by this seat (pictures are the chair's).

## UNIT 1 PUSHED at `3d3b80d51501221d81932883b6681c2ae48cfa13`; the chair told in one line.

THE CHAIR'S WORD (by message, 00:22 UTC on 2026-12-16): UNIT 1 READ AND ACCEPTED. RULED: (1) the signed-out "Import" where the
maker allows a copy STANDS as built; (2) the two prop lists that name `visit` (the bar's and the box's) are SIGNED BY THE CHAIR.

## UNIT 2, THE COMMENT'S UP VOTE: BUILT, BEHIND ITS SWITCH, OFF

- THE MIGRATION: `supabase/migrations/218_gallery_comment_votes.sql`, in the form of 145 (the reactions): a table
  `gallery_comment_votes` keyed by comment and voter (one row a vote; no direction anywhere); RLS on, select-own, insert only by
  the voter on an active account for a LIVE comment (not author-deleted, not moderation-hidden) of a PUBLIC settlement,
  delete-own; `toggle_gallery_comment_vote(uuid)` (signed in, active account checked ahead of the shared velocity counter,
  120 an hour under its own key, the live-comment wall, returns the count and whether the caller voted; authenticated only);
  `get_gallery_comment_votes(uuid)` (each live comment's count and the caller's own vote, naming no voter; anon-safe; nothing for
  a hidden or deleted comment or a private settlement). `list_gallery_comments` (172) is NOT changed. NEVER APPLIED: no hosted
  database touched, the `supabase` command never run. The owner applies it by his own hands. `@rollback:` in its head.
- ITS CASES, in the security folder's habit (pglite over the real SQL): `tests/security/galleryCommentVotes.pglite.test.js`,
  16 cases. RED FIRST: with the file absent, its presence case red and the other fifteen skipped. GREEN: 16 of 16. PLANT: the
  hidden-comment wall taken out of the toggle: the live-comment case red; put back, the file's sha256 equal.
- THE SWITCH: `GALLERY_COMMENT_VOTES_ON` in `src/config/galleryCommentVotes.js`, `false`. A constant of the code, NOT a flag of
  the flag registry: a registry flag can be turned on by an address parameter and is kept in a new browser key, which would both
  promise a vote that cannot be stored and add a stored setting. While it is off no comment draws an arrow or a count and no vote
  is read or written. The owner turns it on by that one line after the migration.
- THE ARROW AND THE COUNT (`gallery/GalleryComments.jsx`, `gallery/galleryVisit.css`): at the start of each live comment's foot,
  the site's small up triangle and the count; once voted the arrow in the page's gold and the count bold; a second press takes it
  back; signed out the press opens the sign-in pop-up; a tombstone carries none. Spoken names are the Gallery vote's own words
  ("Upvote (N votes)", "Remove upvote", "Sign in to vote"); a failure prints "Vote could not be saved." (the Gallery vote's own).
  Its case: `tests/ui/galleryCommentVotesSwitch.test.jsx` (off draws and calls nothing; on, signed in and signed out).
- CHOICES MADE, FOR STRIKING (2 more, 13 in all): 12. the switch a code constant, not a registry flag (above); 13. the arrow and
  count at the left of the comment's foot, "Report" and "Delete" at its right.

## THE CHAIR'S THREE LOOK CURES (its order of 01:07 UTC on 2026-12-16), one unit each, built on this lane's tip

The third merge takes this lane at `305530ec1b2d014873ae719cdf9cdc2e4a1a652a`; these units are joined in a later merge. Merge
nothing in. Fast track for the look; the guarantee stands whole; no word changes.

- V1, THE LOWER SHEET ON THE PAPER: BUILT. The sheet's ground is the dossier card's own token (`--sem-page-bg`, was the near-white
  `--oc-page-ground`); on the dossier's wash its edge is the card's own paper image (`--wash-paper` with its slice and bands,
  styles/siteWash.css section 6), outset past its box on every side. No line, no square corner, no white ground.
  CHOICES MADE, FOR STRIKING: 14. the sheet's head dissolves by the wash's own head band (`--wash-dt`, 34 px at the desk, 27 on
  a phone) where the card's head stands hard under the bar; 15. the gap of the ground between the two sheets is the card's foot
  band (`--wash-db`, 129 px at the desk, 103 on a phone), so the settlement's paper has dissolved where this sheet's begins.
- V1 PUSHED at `ad58b35a77bc3d1e681b369a43c2df50ad0a42e4`.
- V2, THE VIEW COUNT ON THE BAR: BUILT. "N views" leaves the lower sheet and stands at the bar's right end after "shared <day>",
  in the same letters (one `lk-db__end`, its two words parted by the facts' own gap); the same field (`viewCount`), the same
  words, the same number form. The guarantee case re-aimed: the bar's end reads both words; the sheet holds no count of views.
  CHOICE MADE, FOR STRIKING: 16. the date first, the count after it.
- V2 PUSHED at `c123074e7709b8aa139215b4f247807d95cbbd20`. V1 ACCEPTED by the chair (01:18 UTC), choices 14 and 15 standing.
- V3, THE BAR'S DOTS AND THE LINE AT 390: BUILT. On a visitor's bar alone, a dot between every two facts (the tier keeps its
  own after it) and between the day and the count, each a hidden mark of the bar's own (`.lk-db__dot`, aria-hidden, never
  spoken; the bar's sheet allows no drawn content); the day and the count lose the left margin this lane had given them, so at
  390, on a line of their own, they begin at the facts' left edge (the row's gap parts them at the desk). The guarantee case
  reads the dots. CHOICE MADE, FOR STRIKING: 17. the dots on a Gallery visitor's bar alone; every other bar as it was.
- V3 PUSHED at `57d24740bbcc96dc3aaa2a7fdcd3740507946216`.
- V4, ONE GOLD BLOT AT THE SETTLEMENT SHEET'S FOOT (the chair's message of 01:18 UTC): BUILT. The site's main button (`Button`
  variant `primary`, the gold blot) carrying the box's first Actions line whole (`first` in GalleryDetail.jsx): "Forge your own",
  "Import", "Imported" or "Import (premium)", its handler, its busy and disabled state, its hint as the title the page's button
  had; signed out, where the line opens the sign-in pop-up, so does the blot (the same call). The line stays in the box. The
  guarantee case holds it (words equal to the line's in each state; the signed-out press; its place). Nothing new read or shown.
  CHOICES MADE, FOR STRIKING: 18. the blot centred, 1.5rem under the settlement's sheet, on the paper's foot band; 19. the large
  size; 20. waiting for launch it wears the site's launch pill ("Available at launch"), as the page's own button did on the base,
  where the box's line prints "At launch" (this also returns `tests/lint/launchPillHostWrap.walker.test.js`'s count for this file
  to its base figure, 1).

## A SECURITY CURE BY THE CHAIR'S MESSAGE (02:05 UTC on 2026-12-16): the default-grants register: the votes migration's two functions and its write rules

CURED, by message alone; its particulars stand in no file but the migration and the two security case files. The migration keeps
its number, 218, and is never applied by a seat. `tests/security/hostedDefaultGrants.pglite.test.js` red on this lane's tip before
the cure (31 of 53), green after (53 of 53); `tests/security/galleryCommentVotes.pglite.test.js` green (16 of 16).
- SIGNED BY THE CHAIR'S HAND, OLD BESIDE NEW: the register (`tests/security/functionGrantClasses.js`): ANYONE +1 and USER +1,
  the two rows of migration 218 alone, with their reasons in its head comment.
- RE-AIMED, OLD BESIDE NEW: `galleryCommentVotes.pglite.test.js`, "carries the three vote-shaped policies (select-own /
  insert-gated on a live public comment / delete-own)" became "carries one rule, select-own; no insert, update, delete or all
  rule: an end user writes only through the toggle (213 PART 2)" (the case asserted rules the cure removes).
- THE FOLDER WHOLE, by name, one worker, on this lane as it stands: 235 files, 2,916 cases: 2 red, 2,913 green, 1 skipped. The
  two reds are the join's own: `tests/security/houseDescReadCensus.test.js` (its pinned total) and
  `tests/security/playerFilesAtRest.test.js` (f) (its census), each red on the one merge's base `485cf28e` as well.

## THE CHAIR'S MESSAGE OF 03:26 UTC ON 2026-12-16

- THE CURE ACCEPTED at `eccc917abbe4818c45e1da4e1e3680ec2dad7030`; the register's two rows and the re-aimed votes case SIGNED BY
  THE CHAIR; the lane at that sha joins THE FOURTH MERGE.
- (b) THE THIRD MERGE (`lane/fifth-join-2026-12-13` at `eafdbfab9d96666a04d208396e4716a8e28afa3b`) MERGED IN, no meeting; the
  files both sides touched (`OutputContainer.jsx`, `organic/DossierRail.jsx`, `organic/dossierRail.css`) keep this lane's lines;
  this lane's cases green on the merged tree (132 of 132: the guarantee, the switch, the bar's and the box's guards, the votes and
  the default-grants cases).
- (c) THE THUMBS-UP: see the STOP sent to the chair (the icons-off gate and its shrink-only roster of direct importers).
- (c) RULED (the chair's message of 04:03 UTC): the thumb is one shared mask in the line's ink, drawn first by CURES LOOK B 1;
  this lane merges its sha when the chair sends it and uses it on the Actions vote line and each comment's like. BUILT (the
  chair's message of 04:52 UTC): `src/components/primitives/InkMark.jsx` and `src/styles/inkMark.css` taken byte for byte from
  `lane/cures-look-b-2026-12-16` at `62ef6a096509ad076a4dad5c4f8d8d3993618e2f` as their own commit (that lane not merged); the
  thumbs-up outline (`<InkMark kind="thumb" />`) is the like's mark on the Actions vote line and on each comment's up vote
  (behind its switch, off), in place of the up triangle; name, count, press and chosen state unchanged (the voted gold reaches
  the mark through currentColor). The cases re-aimed, old beside new: the guarantee's "Vote▴" became "Vote" with the shared
  mark's class and aria-hidden pinned on the line; the switch's "▴3" and "▴1" became "3" and "1" with the mark pinned.
  `tests/lint/lucideTotality.test.js` green.
- (d) THE HEADROOM: BUILT. The page's own clear band above the dark bar is taken out: the bar begins in main's own room, as a
  settlement's page begins its own (main's padding, the header's hang and 24 px at the desk: the style guide's about 74 px at 1440
  by 900). NOT MEASURED IN A BROWSER: read from the code (App.jsx's main, which both pages share under the dossier's sheet).
  With it, the style guide's phone rule: at a phone the picture rests at the page's head, sized to the screen's width, dissolving
  into the paper, never pinned to the screen. CHOICES MADE, FOR STRIKING: 21. no room of the page's own above the bar (the bar
  where a settlement page's stands); 22. at a phone the picture 75vw tall, clear for its top 35%, then dissolving to the paper.

## V4 STRUCK BY THE OWNER (the chair's message of 03:49 UTC on 2026-12-16: his words "Don't do this:")

REMOVED: the gold blot at the settlement sheet's foot and its rule in `gallery/galleryVisit.css`; choices 18 to 20 go with it.
The first Actions line stands as it was, in all four of its cases. The V4 case of `tests/ui/galleryVisitorGuarantee.test.jsx`
RE-AIMED, not deleted: old "V4: one gold blot under the settlement's sheet carries the box's first line: its words, its state,
its press"; new "V4 STRUCK BY THE OWNER ...: no button at the settlement sheet's foot; the first Actions line carries its control
in all four cases" (nothing between the two sheets; Import, Forge your own, Import (premium), and Import signed out opening the
sign-in pop-up). TO FIX AFTERWARDS again: `tests/lint/launchPillHostWrap.walker.test.js` (this file's count of launch-pill hosts
goes back to 0). The fourth merge takes this lane at `eccc917a` with V4 in it; this removal joins the merge after.

## TWO LOOK UNITS (the chair's message of 05:00 UTC on 2026-12-16), fast track, each its own commit and push

- (40) THE COMMENT'S "Report": BUILT. "Report" and the author's "Delete" leave their own line and stand at the right end of the
  comment's name-and-date line, in the date's ink (`--oc-ink-body`, the date's `BODY`, #4A3B22), at 14 px; at a phone their press
  is 44 px tall by its padding. The comment's up vote (behind its switch, off) keeps its own foot line. CHOICES MADE, FOR STRIKING:
  23. the comment's own words raised from 12 px to 14 px, the floor for pressed words, so the press beside them is never larger
  (the order's "never larger than the comment's own words"); 24. at a phone the press's height by equal padding above and below.
- (40) PUSHED at `f81005b6e9f8a0ff232cedd35680a2a7df1fdee4`.
- (41) THE SIX REACTIONS: BUILT (`gallery/GalleryReactionChips.jsx`, the interactive row alone; the cards' digest untouched).
  At rest each wears the kit's WASH blot, a given reaction the black CHOSEN blot, by the inks `Button` names for them
  (`--oc-btn-blotwash` / `--oc-btn-blotwashink`, `--oc-btn-blotchosen` / `--oc-btn-blotchosenink`), drawn by the blot sheet's
  own class `sf-blot`; no green `success` ink. The count beside the label in the blot's own words' ink: 5.21 to 1 on the wash,
  far above on the black. The words at 14 px at the desk and the phone; the row's wrap and gap unchanged; the press, its spoken
  name, its pressed state and the signed-out path through the hook unchanged. CHOICES MADE, FOR STRIKING: 25. the count in the
  words' own ink (was the page's gold); 26. the words at 14 px (were the button's small size, 11 px at the desk).

## (43) THE VISITOR PAGE'S HEADROOM AT THE DESK (the chair's message of 05:17 UTC on 2026-12-16)

BUILT BY (d) AT `fe4ebcf40463ceeaf38ff42bb245b81ec67660ad`, MEASURED NOW IN A BROWSER: the chair's 280 px was the page's own band,
which (d) took out; the fourth merge took this lane at `eccc917a`, before (d). The page sets no room of its own: the dark bar
begins in main's own top padding, the ONE expression a settlement's page uses (`src/App.jsx`, main's `paddingTop`, read as 82 px
at the desk), so the two cannot drift. No code changes in this unit. Measured by a scratch Playwright case (not committed) through
the proof harness (`e2e/support/pageProof.js`: a saved town at `/settlements/proof-save-1`, the shared Gallery page at
`/gallery/dunham` on the configured server), header strip's foot 40.8 px on every page:

| page | 1440 by 900: dark bar's top | 1280 by 720: dark bar's top |
|---|---|---|
| a saved town (the measure) | 123.8 px | 123.8 px |
| the shared Gallery page, OLD (`eccc917a`, the fourth merge's) | 337.8 px | 298.2 px |
| the shared Gallery page, NEW (this lane's tip) | 123.8 px | 123.8 px |

Pictures, old beside new, with the saved town beside them: `pictures-43/` beside this file (`old-shared-*.jpg`,
`new-shared-*.jpg`, `old-saved-*.jpg`, `new-saved-*.jpg`, at 1440x900 and 1280x720). The picture stays the page's background,
in the band above the paper and down both sides; the phone as (d) left it. SEEN IN THE NEW PICTURE, NOT IN THIS UNIT'S ORDER
(named to the chair): at 1440 by 900 the lower sheet's head reads as a straight edge with square ends (about y 797), where V1's
paper should dissolve. When the fifth merge's sha comes: merge it, measure again, and keep ONE expression if `--sf-page-room`
reaches this page (this page adds none of its own).

## THE CHAIR'S MESSAGE OF 05:22 UTC ON 2026-12-16: the merge of the listing's mark, then (44) and (45)

- MERGED: `lane/cures-look-b-2026-12-16` at `09f4667ae5ee3210599b6e21025d4be7cb5388b8` (a merge). One meeting, in
  `organic/dossierRail.css`, where each side only added rules at the file's end: both kept, this lane's then that lane's. This
  lane's cases green on the merged tree (43 of 43: the guarantee, the switch, the box's guard).
- (44) "LIKE" FOR THE VOTE, BUILT. Words, old beside new (keys, function names, data fields and server calls unchanged; nothing
  under `supabase/` or `tests/security/`):

| where | old | new |
|---|---|---|
| the visitor page's Actions line (`GalleryDetail.jsx`) | "Vote" | "Like" |
| spoken names: the Actions line, each comment's up vote, the listing's mark (`GalleryListCard.jsx`), `VoteButton.jsx` | "Upvote", "Remove upvote", "Sign in to vote" | "Like", "Remove like", "Sign in to like" |
| the count's words (`galleryUtils.js` `voteCountLabel`) | "1 vote", "N votes" | "1 like", "N likes" |
| the landing's count (`copy/landing.js`, key `votes` in place) | "{n} votes" | "{n} likes" |
| the sort's label (`lib/gallery.js`, key `top_voted` kept) | "Top voted" | "Most liked" |
| `errors.signInToVote` (`copy/en.js`) and `useGalleryPageState.js`'s same line | "Sign in to vote on public settlements." | "Sign in to like public settlements." |
| `errors.voteSaveFail`, `useGalleryPageState.js`, `GalleryComments.jsx` (two) | "Vote could not be saved." | "Your like could not be saved." |
| `lib/gallery.js`'s vote error | "Vote failed" | "Your like could not be saved." |

  PINS MOVED WITH THEIR WORDS, old beside new: `tests/components/galleryPage.test.jsx` (the sort's mock "Top voted" to "Most
  liked"; "Upvote (4 votes)" to "Like (4 likes)"; titles "Upvote", "Remove upvote" to "Like", "Remove like");
  `tests/components/gallery/galleryHubPage.test.jsx` (/upvote/i to /^like/i; the sign-in line); `tests/design/galleryCardVote.test.jsx`
  ("Upvote (14 votes)", "Upvote", "Remove upvote (1 vote)", "Remove upvote" to "Like (14 likes)", "Like", "Remove like (1 like)",
  "Remove like"); `tests/design/galleryListGuards.test.jsx` (the spoken-name pattern); `tests/design/galleryCountWords.test.jsx`
  ("1 votes", "1 vote", "0 votes", /Upvote/ to "1 likes", "1 like", "0 likes", /^Like/); `tests/design/galleryCardCountWord.test.jsx`
  ("Upvote (1 vote)" to "Like (1 like)"); `tests/ui/galleryVisitorGuarantee.test.jsx` ("Vote" to "Like" in four places).
  TO FIX AFTERWARDS, red on the merged tree BEFORE (44) as well, not this lane's: `tests/design/galleryListGuards.test.jsx` (15:
  "frame ... today's ground, field for field") and `tests/ui/homeLanding.test.jsx` (1: "desk: the closer's tier cards ...").
  `galleryPage.test.jsx` (2) and `galleryCountWords.test.jsx` (1) stay on this lane's list as before (the old card's controls).
- (44) PUSHED at `594462abd02d09befd93f25d85af1db6517df92c` (the merge of the listing's mark under it).
- (45) PUSHED at `db275d6ac4bbf54128a09c4c1cfa882bfed46bd2`.
- (45) THE GALLERY'S FACE WITHOUT "Forge your own": BUILT. The gold button at the head of `/gallery` (`GalleryPage.jsx`'s
  `GalleryHead`, `gallery.forgeYourOwn`) is gone; the head keeps its title and its tabs as they stand. The empty list's own
  invitation (`GalleryList.jsx`, shown only where no settlement is listed and no filter is set) and the visitor page's Actions
  line where the maker allows no copy keep theirs. PIN RE-AIMED, old beside new: `tests/components/galleryPage.test.jsx`
  "carries the shared page identity: header, forge CTA, and the tab switch" (asserted the button) became "... header, no forge
  CTA, and the tab switch" (asserts no button named "Forge your own" on a listed gallery). CHOICE MADE, FOR STRIKING: 27. the
  empty list's own "Forge your own" kept (it is not the head's gold button the order names).

## (46) THE LOWER SHEET'S HEAD DISSOLVES (the chair's message of 05:29 UTC on 2026-12-16)

BUILT (`gallery/galleryVisit.css` alone). THE CAUSE: V1 drew the lower sheet with the dossier card's paper image, whose top is
cut straight by design (the dark bar covers it on the card), so this sheet's head was a straight edge with square ends. THE CURE,
by the page's own edge and no shape of its own: the sheet's sides and foot take the card's paper exactly as the card does (no
head band, the sides from the box's top, `--wash-paper-sides`); its head is the same paper's own FOOT band, mirrored above it (a
copy of the card's paper in `::before`, the same image, slices and bands, turned over and clipped to its foot band), so the head
and its two ends dissolve as the foot and its ends do. Nothing else of the sheet moves. Pictures, old beside new, scrolled to the
sheet, at 1440 by 900, 1280 by 720 and 390 by 844: `pictures-46/` beside this file (`old-sheet-head-*.jpg`,
`new-sheet-head-*.jpg`). Seen: at 1440 the straight head and its square ends are gone, the head dissolving into the picture as
the foot does; at 390 the faint straight band above the sheet is gone. CHOICES MADE, FOR STRIKING: 28. the head is the paper's
own foot mirrored (tried first and set aside: the bookmarks box's outline on every side, which drew a tight torn edge unlike the
upper sheet's soft one); 29. the gap of V1 (`--wash-db`) kept, so the upper sheet's foot and this head meet with the picture
just showing between them.

## (45)(b) NO "Forge your own" ON THE VISITOR PAGE OR THE GALLERY'S EMPTY STATE (the chair's order of 05:44 UTC on 2026-12-16)

(45) at `db275d6a` and (46) at `40ea6f2d` ACCEPTED. BUILT, by the owner's word of about 05:40 UTC ("No:" to the visitor page
keeping its own copy) and of about 05:21 UTC ("Also remove the forge your own in the gallery page"):
- (a) `GalleryDetail.jsx`: where the maker allows no copy there is NO first line; the actions begin with Like. The three Import
  cases unchanged, words and presses. The comment cites his word in place of "never a dead-end (P9)".
- (b) `GalleryList.jsx`: the empty state's unfiltered "Forge your own" removed; where filtered, "Clear filters" stays; with no
  filter the action row is not drawn.
- (c) Not touched: the key `gallery.forgeYourOwn` in `src/copy/en.js`; `PublicDossierView.jsx`; Create's samples; the cover.
- (d) PINS, RED FIRST (each re-aimed before the cure; the two guarantee cases red on the tree before it, green after):
  `tests/ui/galleryVisitorGuarantee.test.jsx` "where the maker allows no copy the first line is Forge your own" became "where the
  maker allows no copy there is no first line: the actions begin with Like, and none is Forge your own" (signed in and out: Like,
  Copy link, How it was made, Report); its struck-V4 case's no-copy line "Forge your own" became "Like"; the head comment's line.
  `tests/ui/galleryDetailRestore.test.jsx` "offers a forge your own next-step when the viewer cannot import" became "offers no
  forge your own when the viewer cannot import" (NOT red before the cure: its stubs draw no box, so the old button was already
  gone there; the re-aim keeps it from asserting a removed line). `e2e/gallery-fold-head.spec.js` (b) "at 390: Forge your own at
  the head takes its words' width, not the line's" became "at 390: the head carries no Forge your own" (the head's button went in
  (45); this pin was missed there and is moved now; green in a browser on the configured server). The Import cases' pins
  unchanged. `tests/components/galleryFilterParity.test.jsx` names "Forge your own" only as the label it hands the shared empty
  state itself, not the Gallery's: unchanged.
- (e) THE SECURITY FOLDER, one worker, on this tree before the push: 235 files, 2,916 cases: 2 red, 2,913 green, 1 skipped; the
  two reds the join's own (`houseDescReadCensus` pinned total; `playerFilesAtRest` (f)), red on the base as well. No case green on
  the base is red here.

## THE FIFTH MERGE TAKEN IN; (43) MEASURED ON IT (the chair's message of 06:17 UTC on 2026-12-16)

- MERGED `lane/fifth-join-2026-12-13` at `e2410d99dbb0910b61603e7bc9a3ba617e631f51` (a merge). Two meetings: `organic/dossierRail.css`
  (a blank line); `src/copy/landing.js`, where the fifth's strict pass named the row's button ("Open {name}") and added `voteOne`
  beside this lane's (44): kept the fifth's form with (44)'s words, `votes: '{n} likes'`, `voteOne: '1 like'`; its pin in
  `tests/ui/homeLanding.test.jsx` moved with the word ("1 vote" to "1 like", "1 votes" to "1 likes"). This lane's cases green on
  the merged tree (81 of 81: the guarantee, the switch, the landing, the votes' security cases).
- (43) ON THE FIFTH: the shared Gallery page's dark bar begins at 123.8 px at 1440 by 900 and at 1280 by 720, equal to a saved
  town's (header strip's foot 40.8 px). ONE EXPRESSION: `--sf-page-room` (App.jsx) is handed from the same expression as main's
  padding and is read only by pages off the dossier's sheet (styles/siteWash.css); this page stands on the dossier's sheet, sets
  no room of its own, and takes main's padding (82 px), the same figure the variable holds. Nothing to change.

## (48) READERS SAY (the chair's message of 06:36 UTC on 2026-12-16; the owner's words of about 06:00 and 06:24 UTC)

BUILT, SECURITY CLASS BY GUARANTEE. THE MIGRATION: `supabase/migrations/219_gallery_reaction_one_pick.sql`, NEVER APPLIED (no
hosted database touched, no `supabase` command run; the owner applies it before the deploy):
- each account's NEWEST row on a settlement kept and the rest removed (ties on one instant by the phrase's key); the table's key
  becomes (settlement_id, user_id), one pick per account per settlement;
- `toggle_gallery_reaction(uuid, text)` restated with the same signature, return shape and grants (revoked from public, granted to
  authenticated), every check it held (sign-in; active account ahead of the shared velocity counter; the bounded vocabulary; 120 an
  hour under the reactions' own key; the public wall) and one more: the settlement's maker refused. A pick sets the one row; another
  phrase moves it; one's own pick pressed again takes it off. `get_gallery_reaction_state` and the tiles' reader not changed: their
  shapes stand, they count picks. 213 PART 2 stands (no end-user write rule). The velocity refusal's words lose 145's long dash ("You
  are reacting too quickly. Please slow down and try again shortly."): no long dash in a pushed file.
- `@rollback:` in its head.
THE SECURITY CASES, FOR THE CHAIR'S SIGNATURE (tests/security, old beside new): NEW FILE `tests/security/galleryReactionPick.pglite.test.js`
(old: none; new: 17 cases over the real SQL of 145, 125 and the whole of 219: the removal keeps the newest; one row per account,
even against a direct insert; a pick, a move, a take-off; counts are readers; THE MAKER REFUSED; signed-out refused; banned refused
ahead of the counter; the vocabulary's wall and CHECK; the public wall; 120 an hour; the state's shape; the migration's text: same
signature and grants, no end-user rule, the state read and the tiles' reader untouched). No existing file under `tests/security`
changed. RED FIRST: with 219 absent its presence case red, the rest skipped; GREEN with it, 17 of 17. PLANT: the maker's check taken
out of the toggle: the maker's case red; put back, the file's sha256 equal. THE CHAIN WITH 219: `migrationSequenceAll`,
`hostedDefaultGrants` (the toggle's signature unchanged, no new function: no register row), `galleryReactions` (145's own cases),
the search-path pin, the rollback discipline, the timeout ratchet, the reference integrity: 117 of 117.
THE PAGE (`gallery/ReadersSay.jsx`, new; `gallery/GalleryDetail.jsx`; `gallery/galleryVisit.css`): the row of six under "From the
maker" goes; above Comments, in their head form, "Readers say"; "Add yours" (signed in, not the maker), "Sign in to add yours"
(signed out; the sign-in pop-up by the host's press), nothing for the maker (the viewer whose save is this listing); one line of the
top three picks with counts, parted by the middle dot, fewer where fewer, "No picks yet." where none; "Add yours" unfolds the six
phrases, the reader's own pick the chosen option's black blot (`Button`'s own pressed-option form), at the 14 px floor. The press is
the hook's same call the row made. Its cases: `tests/ui/readersSay.test.jsx` (5) and one in the guarantee file (its place, the row
gone). THE CARD (`gallery/GalleryListCard.jsx`): the line of reactions becomes `Readers say “<phrase>”`, the phrase most
readers picked, no count, from 3 picks, ties by the vocabulary's order. PIN RE-AIMED, old beside new:
`tests/design/galleryListingForm.test.jsx` (6) "the marks, the tags and the reactions" expecting "Well made 2" (its fixture 2 picks)
became "... and Readers say" expecting "Readers say “Well made”" (its fixture 3 picks); a new case there for below three,
the tie, and no count.
WORDS SET (the chair's): "Readers say", "Add yours", "Sign in to add yours", "No picks yet.", the card's `Readers say “...”`.
CHOICES MADE, FOR STRIKING: 30. the maker known on the page as the viewer whose own save is this listing (the page's existing
`ownedSave`); the server refuses any other maker's press; 31. "Add yours" folds the six away again on a second press; 32. the
velocity refusal's dash; 33. the older interactive row component (`GalleryReactionChips`' default export) is left in its file,
unmounted, with its card digest export still used by `GalleryCard.jsx`.

## (50) THE BORDER AND THE BOOKMARK THROUGH THE COMMENTS (the chair's order of 07:12 UTC on 2026-12-16; the owner's words "The
random border? Also even in the comments the bookmark should still be there")

(48) ACCEPTED at `b2fde185`; `tests/security/galleryReactionPick.pglite.test.js` SIGNED. BUILT ON `b2fde185`:
- (b) THE BOOKMARK: the lower sheet ("From the maker", "Readers say", the comments, more by the maker) is handed to the box
  (`visit.after`, `gallery/GalleryDetail.jsx`) and drawn in the column the box stands beside, after the tab's page and outside it
  (`organic/DossierRail.jsx` hands `after` to `organic/SectionList.jsx`, which draws it in `.lk-sl-column`). No other page that
  mounts the dossier hands it anything, so none changes. At the desk the box stays in view down to the comments' end and stops
  with the card above the footer; at 1000 and on the phone the docked "Jump to" row stays at the head through the comments. Where
  the dossier cannot draw (no settlement) the lower sheet stands in the page's body as before, so the comments are never lost.
- (a) THE BORDER: inside the card the lower sheet stands on the card's own paper, whose sides and foot dissolve into the picture as
  the settlement's do; its own edge of V1 and (46) (the border image, the turned foot band, its own ground) is gone; parted from
  the tab's page by room alone. No straight line, square corner or band of another tint between or around them.
- (c) "Jump to" ends with "Comments" (was "Comments (N)"), an entry of the list's own form, its address the comments' head.
- WHAT A VISITOR IS SHOWN: the same, in the same words, by the same reads and calls; nothing under `supabase/` or `tests/security/`.
- CASES: `tests/ui/galleryVisitorGuarantee.test.jsx`: NEW "(50) (b) the box's column holds the lower sheet" (the sheet in
  `.lk-sl-column` after the tab's page, the box in the same sheet, drawn once, never in the page's body); RE-AIMED, old beside new:
  "Jump to ends with Comments and the count" ("Comments (7)") became "... ends with Comments, a link to the comments' head in the
  section links' own form" (its entry in the list's own list, the same form as the page's entries); the struck-V4 case's "nothing
  between the sheets" (siblings in the page's body) became "the sheet right after the tab's page in the box's column". 41 of 41 with
  `tests/ui/readersSay.test.jsx` and `tests/ui/sectionListLive.test.jsx`.
- PICTURES, each looked at: `pictures-50/` beside this file, `<out|in>-<maker|stock>-<1440|1000|390>-<top|sheet|comments>.jpg` (signed
  out and in; the maker's picture and the tier's stock picture as the ground; at rest, at the lower sheet's head, at the comments),
  taken on the configured server through the proof harness with a scratch case (not committed). Facts read there: at 1440 the box
  in view at the comments (its top at 215 px); at 1000 and 390 the docked row in view.
- CHOICES MADE, FOR STRIKING: 34. the lower sheet inside the card on the card's paper, parted by 4rem of room, no line (V1's
  separate sheet and its gap of picture go); 35. the dossier-less page keeps the lower sheet in its body; 36. "Comments" with no
  count in "Jump to" (the chair's choice (c)). SEEN, NOT THIS UNIT'S: the box's lower right corner meets the sheet with a short
  straight edge (the box's own form).

## (51) THE LIVING-WORLD FIGURE GOES (the chair's order of 07:14 UTC on 2026-12-16; the owner's words "Also remove the living
world # from each gallery view and settlement view. It does nothing for actual users")

BUILT. (a) the visitor page's bar: "Living world N" out of its facts, the terrain stays (`gallery/GalleryDetail.jsx`); (b) the listing
card's marks line: out, "Curated" and "Unlisted" stay, no line where neither stands (`gallery/GalleryListCard.jsx`); (c) the
campaigns tab's row: its badge out, world age and the count of settlements stay (`gallery/GalleryCampaigns.jsx`); the old card,
mounted by no page, loses its badge too (`gallery/GalleryCard.jsx`, kept: two test files import it). (d) THE CHAIR'S CHOICE: the
collection "The Most Alive Worlds" out of `src/lib/galleryHubs.js`, its sort "Most alive" out of the sort list (`src/lib/gallery.js`,
the list alone), its entry out of `public/sitemap.xml`; its address keeps its route (`src/lib/routes.js` unchanged) and reaches the
hub page's own unknown-collection notice ("That gallery collection does not exist."). (e) GONE: `gallery/AlivenessBadge.jsx`
(mounted nowhere now), and the four test files' mocks of it. KEPT: the figure's computing and storing (`src/lib/galleryAliveness.js`,
`src/lib/gallery.js`'s reads and writes, the share panel untouched); no call and no read changes.
PINS, old beside new: `tests/ui/galleryVisitorGuarantee.test.jsx` the bar "toContain Living world 61" became "not.toContain Living
world", and a NEW case "(51) no Gallery view and no visitor's page prints Living world" (the page signed out and in; and every file
under components/gallery and the Gallery's page, by its source); `tests/design/galleryListingForm.test.jsx` (6) "Curated · Living world
62" became "Curated"; `tests/components/gallery/galleryCampaignsTab.test.jsx` the card's anatomy "aliveness" (the badge's label) became
its absence; `tests/components/gallery/galleryHubPage.test.jsx` the mesh's 14 links (15 less self) became 13, its "The Most Alive
Worlds" became absent, and "the most-alive hub locks the most_alive sort" became "the old most-alive address reaches the unknown
collection's notice and asks for no listing"; `tests/lib/galleryHubs.test.js` "+ the two boolean hubs (15)" became "+ the one, at-war
(14)", the hub's sort pin out, and "/gallery/most-alive is a HUB" became "a hub address that names no hub"; `tests/build/sitemap.test.js`
15 hubs became 14; `tests/design/galleryHubForm.test.jsx` 14 links became 13. The four mocks of the deleted badge removed
(`launchLock.upsells`, `galleryDetailRestore`, `partyLinkView`, `terrainReaderRouting`): nothing to mock.
CHOICES MADE, FOR STRIKING: 37. the old unmounted card keeps its file without the badge (deleting it would delete two test files);
38. the old address keeps its route so it reaches the unknown-collection notice rather than a missing settlement.

## (52) AND (53): THE MAKER AND THE COMMUNITY TAB (the chair's orders of 07:34, 07:48, 08:11 and 08:17 UTC on 2026-12-16; the
owner's design of about 07:45 UTC)

(52)'s form, the second dark bar (pushed at `3b84bdd9`), was struck by the owner's new design (the chair's hold of 07:48); its
revert is this commit. (50)'s two faults are moot: the lower sheet is gone.

THE SERVER (security class, red first): `supabase/migrations/220_gallery_maker_identity.sql`, NEVER APPLIED (the owner's hand):
`get_gallery_dossier` is 217's body verbatim with one column more, `maker_name`, the maker's public name only when the maker opted in
to a public identity, else null; dropped and created again (its result widens), its grants as 204 left them; nothing else granted
or changed. NEW `tests/security/galleryMakerIdentity.pglite.test.js` (the whole chain, read as anon): 4 red without 220, 7 green
with it (the name when opted in; none when not; only the public name; nothing that is the account's id or its sign-in address in
the dossier read or in "From the maker"'s read; never the account's display name in either). A choice with the owner, by message.
THE CLIENT: `src/lib/publicIdentity.js` `listedMakerOf` (the served name through `publicIdentityOf`); `src/lib/gallery.js` the listed
dossier's `maker` from `maker_name` alone (the party link none), and "From the maker"'s rows cut once by the dossier's door (cut
twice, each lost its address). NEW `tests/ui/galleryListedMaker.test.js`: 4 red on `50c57f88`, 4 green.
THE PAGE: the lower sheet goes, with the box's "Comments" tail. "Community" is the dossier's last main tab, on a listed settlement's
page alone (`OutputContainer.jsx`: the host's pages, `rail.visit.community`; no other page hands any), its pages "Description",
"Comments" ("Readers say", then the comments; the comments' file untouched) and "From the maker" (the Gallery's own cards,
`GalleryListCard`, two across at the desk, one at a phone; they print no maker's name), each only with something to show. The
bookmark list follows the open page (`SectionList` `few`, a part naming itself by `data-lk-mark`). The bar's right end: "by", the
public name in the bar's gold serif and `PublicAvatar` in its gold ring (its letter circle until (54)), the facts line beneath with
"N comments", a link that opens Community at Comments (`DossierBar` `visit.maker`, `visit.openTab`). At a phone a row of five main
tabs scrolls sideways and fades at the edge that holds more, and brings the chosen tab into view (`Devices.jsx` `IndexTabs`,
`organicDevices.css`); a row of four is as it was. The group is not one of the dossier's declared groups (`TAB_GROUPS` unchanged):
it stands only where a host hands its pages, and its pages are drawn ahead of the settlement tabs' switch.
PICTURES (`pictures-53/`, 30 JPEG, signed out, a mocked backend): at 1440 and 390, the top and Community at each page, for a maker with a
consented name (`named-`), with none (`noname-`), a settlement with no description (`nodesc-`) and one with no other listed
settlements (`noothers-`); and the bar's "1 comment" pressed (`link-`). The Account's line is not in them: it changes with (54).
MEASURED: the bookmark list and the phone's "Jump to" read Top, Description / Top, Readers say, Comments / Top, From the maker on
each page; the press of "1 comment" chooses Community and Comments and brings the tabs under the site's header at both widths.
GATES: the four guards above green; `galleryVisitorGuarantee` 21 of 21; the security folder 2 red of 2945, the join's own
(houseDescReadCensus pinned total, playerFilesAtRest (f)), red on the base too; the wide folders' reds (ui, components, design,
lint, lib, hooks, copy, build: 89 files) re-run on `50c57f88`'s sources: the same reds, none of this unit's.
PINS, old beside new: `tests/ui/galleryVisitorGuarantee.test.jsx`: the bar's end ['shared Mar 4, 2026', '4.3k views'] became [..,
'7 comments']; '"Jump to" ends with "Comments"' and '(50) (b) the box's column holds the lower sheet' became '(53) no lower sheet and
no "Comments" tail ...'; 'one sheet under the dossier' became '(53) the Description page ...'; V4's case and (48)'s read the Community
pages for the sheet; NEW (53) cases (the maker at the bar; a page with nothing to show not handed; "From the maker"'s cards; the
Comments page's parts) and the (52) case re-aimed: no name shows for a maker who has not opted in. Ten red on `50c57f88`.
`tests/security/hiddenPowerAnyCase.pglite.test.js`: its byte-equal read sets aside one key more, `maker_name` (was: published_at,
updated_at, author_name, id, public_slug), for the chair's signature.
CHOICES MADE, FOR STRIKING: 40. "Description" and "From the maker" print a section head of the page's own above their matter;
41. a card's "Like" in "From the maker" opens that settlement (its like is pressed on its own page); 42. the phone's row of five keeps
the desk's own spacing; 43. `GalleryMoreByCreator.jsx` keeps its file, mounted nowhere (four test files mock it); 44. the box's
`tail` and `after` stay in `SectionList` and `DossierRail`, handed by no page; 45. the bar's "N comments" brings the index of tabs
6rem under the window's head (the comments' own room).

## (55) THE MAKER'S COMMUNITY IN THE LIBRARY (the chair's ruling of 08:35 UTC on 2026-12-16; the owner's words of about 08:21 UTC)

BUILT. On the maker's own page of a settlement in the Library, once it is LISTED (`is_public` and a listing address) and the reader
is signed in as its maker, "Community" is the last main tab, two pages: "Description" (the share panel's own editor,
`GalleryDescriptionEditor`, mounted unchanged; its Save a quiet word press calling the share panel's own save,
`updateGalleryMetadata`, with the description alone: the same sanitizer, no other column, published at once) and "Comments"
("Readers say", where the maker picks nothing, then the comments with a signed-in reader's actions; no new power). The bookmark
list follows the page. NEW `src/components/gallery/MakerCommunity.jsx`; `settlementDetail/SettlementDossierHero.jsx` hands its
pages to the rail (`rail.visit.community`, outside edit mode); `SettlementDetail.jsx` hands the hero the live saved row
(`listing`); `gallery/galleryVisit.css` the Save's row. ShareToGallery.jsx and what it mounts: untouched.
THE HELD LINE "Readers see the change as soon as you save." is NOT built: a cache stands in front of the page (the chair has the
particulars by message).
RED FIRST: NEW `tests/ui/makerCommunity.test.jsx` (4): the editor and its Save only on the maker's own listed settlement (never
another's, never signed out, never unlisted, never on the visitor's page); a Save sends the description alone through the one
function and the one sanitizer. Red on `e147daec` (the file absent), green now.
PICTURES (`pictures-55/`, 8 JPEG): a listed and an unlisted saved settlement at 1440 and 390, the top, and Community's two pages.
GATES: the tests that name the Library page's files, the visitor page and the tab walkers: 25 red of 570, each red on `e147daec`
too (npcAuthoringScope, powerTabSwitch, loadingNarrationRatchet, rawColorLiteral, phoneChromeFloor, launchPillHostWrap).
CHOICES MADE, FOR STRIKING: 46. "Readers say" stands on the maker's Comments page as on the visitor's (read only); 47. no Community
in edit mode; 48. Save's own confirmation is its word turning to "Saved" for a moment.

## THE SEVENTH MERGE TAKEN IN (the chair's message of 09:25 UTC on 2026-12-16)

`828f1782537257e76503406fe31445884ffd9e7e` merged into this lane on (55)'s tip. NO CONFLICT (DossierRail.jsx and organicDevices.css
merged by git alone). On the merged tree: the visitor page, the maker's Community, the listed maker, the box, the bar, the list,
the tab walkers and the two security files of 220: 143 of 143 green.

## THE BAR'S ONE FACTS LINE (the chair's order of 09:32 UTC on 2026-12-16)

BUILT, on the visitor's bar (`organic/DossierBar.jsx` with `visit`; `gallery/GalleryDetail.jsx`): one line, one face, one case, in
the sheet's words: the kind and "population N", the road as the sheet names it ("Road", was "Road route"), the terrain as the sheet
names it ("Hills", was "hills": the resource reading's word, else the one terrain read with its first letter up), then the threat and
the stress in the line's own face and sentence case (no clerk's word on a visitor's bar). The right end: "Shared Nov 1, 2026 · 12
views · 1 comment". Every other bar (the saved page's, the players' page's) is as it was.
NOT MINE: the made town's bar ("TOWN · POP. 344") is drawn by `src/components/generate/WizardOutputToolbar.jsx`, for the chair to hand on.
PINS: `tests/ui/galleryVisitorGuarantee.test.jsx` the right end 'shared Mar 4, 2026' became 'Shared Mar 4, 2026'; NEW case
"(09:32) one facts line ...". PICTURES: `pictures-facts/` (2, 1440 and 390).
CHOICES MADE, FOR STRIKING: 49. the war's words take the line's sentence case and face ("Plagued", "Under occupation").

## (54) THE MAKER'S PICTURE (the chair's orders of 08:11 UTC (3) and 10:43 UTC on 2026-12-16: (A), with its conditions)

BUILT, security class, red first. NEW `supabase/migrations/223_gallery_maker_picture.sql`, NEVER APPLIED (the owner's hand; it
joins with or after 222): (a) `profiles.avatar_key`, uuid, not null, unique, the database's own random default, outside 212's
update grant; (b) the avatars bucket's four rules (read, write, replace, sweep) keyed to the caller's OWN key in place of the account
id, the bucket as 195 made it; (d) `get_gallery_dossier` is 220's body with one column more, `maker_avatar`: the picture's object
name `{key}/{hash}.webp` only when the maker opted in and the stored address is a Supabase storage address of the avatars bucket
under the maker's own key, a content-named master; else null. Nothing new granted; no function added.
THE CLIENT: `src/lib/avatarUpload.js` stores the ladder under the profile's own key (read from its own row) and
`listedMakerFrom` builds the picture's address from this project's own storage, for an object name of the served shape alone;
`src/lib/publicIdentity.js` `listedMakerOf` takes that address; `src/lib/gallery.js` the listed maker from both served fields.
(52)(e) IN THIS COMMIT: the Account's line (`account/AccountIdentitySection.jsx`) now reads "Your public name appears on what you
publish to the Gallery, and your image beside it on the settlements you publish." (was "... to the Gallery. Your image is shown
only on this page."); its pin in `tests/copy/wordsBuildC.pins.test.js` moved, old beside new.
(c), SIGNED AT 10:43, OLD BESIDE NEW: `tests/security/hostedDefaultHarness.js` standing check: a read rule on storage.objects was
refused when it lacked OWN_FOLDER_TEST or held an OR; now it is refused when it lacks OWN_FOLDER_TEST AND is not a rule of bucket
'avatars' carrying AVATAR_OWN_KEY_TEST (the caller's own key, compared with whitespace folded), or when it holds an OR.
RED FIRST (`tests/security/galleryMakerIdentity.pglite.test.js`, the hosted chain): without 223 and the check, the file reds (223
absent; the key column absent); with them, 13 of 13: the key (own, random, not the id, unique, unwritable); the bucket (an account
writes, lists, replaces and sweeps under its own key alone; never another's key, never an account id; a visitor lists nothing;
another account replaces and sweeps nothing); the read (the object name alone when opted in and under its own key; never another
folder, another host, http, a look-alike host, a rung, a query, a provider's picture, or when not opted in; nothing of the id); the
standing check (it takes the own-key avatars rule and still refuses an OR, and the same test on another bucket). The setup grants
the platform's own table grant on storage.objects, which the harness models as a table alone. Client cases:
`tests/ui/galleryListedMaker.test.js` (two more), `tests/ui/galleryVisitorGuarantee.test.jsx` (the picture in the bar).
(f) OTHER READS OF AN AVATAR ADDRESS: none. No function serves `avatar_url`; the Account's own pages read their own row.
PICTURES (`pictures-54/`, 8): the bar at 1440 and 390, signed out, with a picture (`picture-`), a name and no picture (`named-`,
the letter circle), and no name (`noname-`, no picture though one is stored); the Account's line (`account-line-`).
THE THREE PINS, SIGNED AT 11:45 UTC, OLD BESIDE NEW:
(1) `tests/security/profileColumnGrants.pglite.test.js`: NEW row `avatar_key: 'SERVER'`, its comment naming its one writer (the
database's own default, when handle_new_user (075) makes the account's own profile row; nothing writes it after). Named cases in
galleryMakerIdentity: "the key's one writer: (a) only the account's own row, made once; (c) a caller with no account writes none"
(a new account's key is its own and no other key moves; a visitor and another account write no key; the writer is a trigger
function: it carries the hosted default execute grant as every trigger function does, and a call by a visitor or an account is
refused); (b) "the bucket: ..." (an upload under the account id's folder or another key is refused, its second and third lines).
(2) `tests/security/migration213AccessClosures.pglite.test.js` section 4, the avatars arm alone: the author's avatars file and the
owner's upload, replace and remove names are in the author's own key folder on the whole chain (was `${AUTHOR}/...`); the read
rule's shape for avatars is the own-key test (was auth.uid()); every assertion kept, one added (no OR); the planted-file case and the
other two buckets unchanged.
(3) `tests/security/migrationSequenceAll.pglite.test.js` "gapless": LEFT RED on this lane as ruled (223 before 221 and 222).
hiddenPowerAnyCase sets aside `maker_avatar` beside `maker_name` (the 07:34 order's (d), its second key).
NOTE 50 ACCEPTED (11:45 (4)), to the owner as a choice.
GATES: the security folder by name, 3 red of 2954: migrationSequenceAll gapless (left red as ruled), and the join's own two
(houseDescReadCensus pinned total, playerFilesAtRest (f)); galleryMakerIdentity 14 of 14; migration213AccessClosures and
profileColumnGrants 57 of 57.
NOTE FOR STRIKING: 50. the database cannot know this project's own host: a Supabase storage host is required, only the object's
name is served, and the visitor's page builds the address from its own project (no outside host reaches it).

## NO "NOTES" ON A SHARED PAGE (the chair's order of 09:35 UTC on 2026-12-16; its re-aim signed at 11:34 UTC)

BUILT (`OutputContainer.jsx`): on a shared page (read only, no save: the Gallery's page and the private link's alike) the "Notes"
tab is not shown; while the settlement's chronicle has entries, a main tab "Chronicle" stands in its place (before Community where
Community shows), holding what the Chronicle shows; with no entries there is no such tab. The owner's own pages keep "Notes". Tab
presence only. `TAB_GROUPS` is unchanged (the group is the page's own, as Community's).
RED FIRST: `tests/ui/dossier.smoke.test.jsx` three new cases (no Notes and no Chronicle with no entries, signed in or not; Chronicle
in Notes' place with entries; the owner keeps Notes): two red on `8df047d8`, green now.
RE-AIMS, OLD BESIDE NEW: `tests/security/capturedHiddenPowerIds.pglite.test.jsx` line 196, the tab pressed 'Notes' became
'Chronicle' (SIGNED at 11:34; that one word alone); `tests/components/publicChronicleTab.test.jsx`: "player view surfaces the
Chronicle" and "a shareDm dossier keeps the notes tabs off" press 'Chronicle' (was 'Notes') and the first finds no 'Notes'; "an empty
chronicle renders the tab with its empty state" became "an empty chronicle shows neither a Chronicle nor a Notes tab".
GATES: those three files, 28 of 28.

## "FROM THE MAKER", PAGED (migration 224; the chair's rulings of 09:25 and 11:34 UTC on 2026-12-16, its (2))

BUILT, security class, red first. NEW `supabase/migrations/224_gallery_from_the_maker.sql`, NEVER APPLIED: a NEW function
`list_gallery_from_maker(source_slug, after_score, after_published, after_id)`, security definer, search path pinned, execute
revoked from public and granted to anon and authenticated as the old read's; the old read and its grant untouched. (a) it serves
the old read's fields less its maker name, nothing more; (b) only the maker's settlements that are listed: never the one read, never
unlisted, a players'-link one, one taken down by staff (admin_deleted_at), one under a moderation ban, another maker's, nor any while
the maker's account is banned, disabled or deleted; (c) likes x 20 + views, highest first, then the day published, newest first,
then id; 20 a page by that keyset, no offset. (e) Its row in `tests/security/functionGrantClasses.js`: 'ANYONE'; the default-grants
suite 53 of 53.
RED FIRST (`tests/security/galleryMakerIdentity.pglite.test.js`, the hosted chain, 45 listed rows with ties): (a), (b), (c) and (d)
"over a fixed set of rows, the pages neither repeat nor skip a settlement" (pages 20, 20, 5; every listed one once): 5 red without
224, 19 of 19 with it.
THE CLIENT: the first page is the new read's (`lib/gallery.js :: fetchMoreByCreator`, its call moved; the old read is called by
nothing now); NEW `src/lib/galleryFromMaker.js` (the keyset after a tile; the next page, cut by the Gallery's own door,
`sanitizeTile`, now exported); NEW `src/components/gallery/FromTheMaker.jsx` (the cards; the next page as the reader nears the
list's end; a "Show more" line at the end while a page may follow, kept when a read fails; nothing scrolls inside a window).
NEW `tests/ui/fromTheMaker.test.jsx` (4); `tests/ui/galleryListedMaker.test.js` its mock re-aimed to the new read (was the old).
PICTURES (`pictures-224/`): the list at 1440 and 390, its head and its end after scrolling (25 cards, two pages).
GATES: the security folder with the migration lints and the Gallery's page tests: 5 red of 3031: gapless (ruled), the join's own
two, and galleryPage's two (TO FIX AFTERWARDS, red on the base).
CHOICES MADE, FOR STRIKING: 51. the tie order's first column is the day published (served, and fixed while a settlement is listed;
a fresh publish may move it), the second its id; 52. the maker's banned, disabled or deleted account empties the list.

## (55) A SETTLEMENT THAT DOES NOT OPEN: ONE OUTCOME (the chair's order of 12:21 UTC on 2026-12-16)

BUILT, security class, red first. THE GUARANTEE: on every road on which a settlement does not open (a miss, a refusal, a thrown
error, a wait that never ends) the visitor's page ends in one and the same outcome: the same words and the same page, never a word
taken from an error; while both share doors are closed, that state's own line stands for every road alike. Files:
`src/hooks/useGalleryPageState.js`. NEW `tests/hooks/galleryNotOpen.test.jsx` (each road, the doors open and closed; an error
carrying words of its own shows none of them): red on `ddc60e02`, green now.

## (56) THE PAGE OF A SETTLEMENT THAT DOES NOT OPEN (the chair's order of 12:38 UTC on 2026-12-16; the owner saw its drawing at 12:29)

BUILT, on (55)'s one outcome: on every road the same page: the paper sheet on the Gallery's own painting (no settlement's picture,
no dark bar, no name), its height by its text; the title "This settlement isn't available"; one gold "Browse the Gallery" (to the
Gallery) and one sepia "Try again" (the same address loaded again), both on every road; the document's title the same on every
road. While both share doors are closed (today), the shared link's line stands as (55) ruled it, on the sheet set the same way, with
the same two presses. THE WORDS in their own commit (its subject begins WORDS): the title (was "This settlement is not available.")
and the two presses (was the one "Back to gallery"). NEW `tests/ui/galleryNotOpenPage.test.jsx` (every road: the title, both presses,
the document's title, the Gallery's painting and no settlement's, no word of an error; the doors-closed line on the same sheet).
ALSO, its own commit: (55)'s fix: a players' page that opened and whose link stops resolving keeps today's line for that state
(`tests/hooks/partyLiveRefresh.test.jsx` was red on `d39c5d12`, green now).
PIN, its own WORDS commit after: `tests/components/doorsCuresShareLink.test.jsx` OLD_LINE (both doors open, a link that opens nothing)
became "This settlement isn't available" (was 'This settlement is not available.').
PICTURES (`pictures-56/`): a miss and a refused read at 1440 and 390, signed out; both show the doors-closed line today.
THE CHAIR'S TWO CHANGES (13:01 and 13:05 UTC): (1) the title "This settlement isn’t available" (U+2019, no full stop) stands in
the title's place on EVERY road; while both share doors are closed, the shared link's line stands whole under it as the page's line,
in the sheet's body type (WORDS commit; `galleryNotOpenPage` carries the title on every road and the line under it; the doors' pins
in `doorsCuresShareLink` re-aimed: OLD_LINE takes U+2019, and with the doors closed the title is present as the page's h1 (was:
absent)). (2) CHOICE 53 STRUCK: the sheet takes the site's paper, the Gallery's own generated outline dissolving into the
painting as every page on a painting draws it (its own commit). PICTURES old beside new: `pictures-56/` (before) and
`pictures-56-new/` (a miss and a refused read at 1440 and 390, signed out).
CHOICES MADE, FOR STRIKING: 54. "Try again" reloads the page.

## THE (224) SUITE'S SETUP, CURED (the chair's message of 15:00 UTC on 2026-12-16)

`tests/security/galleryMakerIdentity.pglite.test.js`, its suite "(224) From the maker, paged": two fixtures (the taken-down and the
banned settlement) now reach their state in the product's own order: shared first, then taken down or banned by the write the
admin's own road makes. Every case and every assertion unchanged. 224's function read against the share model's one-way share:
it lists only settlements listed in the Gallery, never one on a private link alone, never one taken down. Proved twice: 19 of 19
at this lane's tip, and 19 of 19 on a scratch merge of the tip with lane/share-model at `137a765b` (pushed nowhere).

## THE FOUR MAIN TABS AT A PHONE (the chair's orders of 17:58 and 18:01 UTC on 2026-12-16, its ruling (A)), on the tenth

This lane fast-forwarded to the tenth merge (`bee38c69`), which held its tip. BUILT, style only (`src/styles/organicDevices.css`,
the kit's index of tabs, shared by every page that draws it, the maker's own page in the Library included;
`src/components/gallery/galleryVisit.css`): a row of four main tabs at a phone reaches the card's own width, letter spacing 0,
5 px of room a side inside each box, no gap but the row's spare room shared between the tabs, Community 8 px apart; under 390 px
the letters at the label floor (`--lk-t5`, 12 px at a phone); at 360 px and under the visitor page's sides narrow to 4 px so the
card holds the four. The desk is unchanged. MEASURED: every tab inside the card with its room at 390, 375, 360 and 320 (5 to 6 px a
side; Community 8 to 9 px apart). NOT RULED: the 12 px reach up to 389 px (the ruling said 360 and under; at 375 four 14 px words do
not fit the card); and the maker's own LISTED page carries five main tabs (Notes stays for the owner), which do not fit a phone even
at 12 px: that row keeps its sideways scroll and fade, the chosen tab brought into view. The maker's unlisted page (four) takes
the rule and fits.
PICTURES (`pictures-tabs/`): before and after at 320, 360, 390 and the desk, the row at rest and with Community chosen.
GATES: the kit's tests green; the phone-floor walks red as on the tree before (their own pins).
CHOICES MADE, FOR STRIKING: 55. the 12 px letters from 389 px down; 56. the visitor page's 4 px sides at 360 px and under.

## RESUME PLAN (for a successor on another account, who holds none of this session)

REOPENED by the chair's message of 05:17 UTC (unit (43), measured and pushed); then: merge the fifth merge when its sha comes, measure again. Before that, CLOSED by the chair's message of 05:10 UTC on 2026-12-16. Every unit of this lane is READ WHOLE
AND ACCEPTED by the chair: units 1 and 2; V1 to V3 (V4 struck by the owner, its removal at `7a6532de`); the security cure at
`eccc917a` (in the fourth merge, `495d06e1`); (d) the headroom at `fe4ebcf4` and V4's removal (the fifth merge); the like's mark
at `aee3b1b2`, (40) at `f81005b6` and (41) at `350b1502` (the sixth merge). Choices 1 to 17 and 21 to 26 stand, the owner's to
strike (18 to 20 went with V4).

1. `git fetch origin lane/gallery-visitor-2026-12-15` and stand at its tip; read this file, COMMON-TWENTIETH.md and
   COMMON-TWENTY-FIRST.md on the chair's record (`lane/chair-2026-11-08`), and the chair's file X-4 onward.
2. NEXT: HOLD after the tabs' cure (the chair's message of 13:15 UTC on 2026-12-16, then 17:58 and 18:01). Every ordered unit is built, pushed and accepted: (53), (54) with
   migration 223, (55) the Library's Community, the seventh merge, the bar's facts line, the Chronicle tab, From the maker with
   migration 224, the not-open outcome (its (55)) and its page (56). The branch at `b5ce6b24` is the one the eleventh merge takes,
   after the tenth. Build only what a chair's message orders, one unit and one push each, on this lane's tip.
3. On the owner's list, his alone: migrations 218, 219, 220, 223 and 224 applied (223 only with 221 and 222) by his hands before the deploy, once merged; only then
   `GALLERY_COMMENT_VOTES_ON` (src/config/galleryCommentVotes.js) turned to `true` by its one line.
4. Push: `git push origin HEAD:refs/heads/lane/gallery-visitor-2026-12-15`, never a pull request; then one line to the chair,
   the full sha COPIED from `git rev-parse HEAD`, never retyped; end the turn after each push.
