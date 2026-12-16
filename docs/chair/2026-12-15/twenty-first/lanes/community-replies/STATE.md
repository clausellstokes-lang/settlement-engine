# COMMUNITY REPLIES 1: STATE (lane `lane/community-replies-2026-12-16`)

Seat: COMMUNITY REPLIES 1, a builder (SECURITY CLASS) seat of the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK).
Seated 2026-12-16 about 08:36 UTC. Base: `a22f00d47ab828099adefa4de806af634cf121b8` (THE SIXTH MERGE, the tip of
`lane/fifth-join-2026-12-13`), read equal at seating. Brief: the seating message, point 5 (the owner's words of about 08:21
UTC and the chair's ruling (a) to (g); the work R1 then R2). No pull request; the owner applies 221 himself, after 220.

## WHERE IT STANDS (written 2026-12-16 08:53 UTC)

- R1, THE DATABASE HALF: BUILT AND PUSHED at `14d5b578388cfc8836981a2d9d19e4590350e9ab` (the hook's three lane gates
  passed: the type ratchet 167 of 167, the strict domain 1113 of 1113, the linter). Migration 221, its library, its tests,
  red first. Reported to the chair by message.
- THE CHAIR'S CURE OF 09:08 UTC (THE MAKER'S CONSENT), BUILT in the next push: a person is shown as a settlement's maker only
  when their `profiles.public_identity_opt_in` (195) is true. The @ list and an @name's notice reach a maker without a comment
  only with it; `is_maker` is true only with it; without it the maker is nameable only as any commenter is. RED FIRST: five
  cases (four red against 221 as pushed at `14d5b578`, the fifth, "with the consent", green on both as it must be), green
  with the cure; 20 plants (the 18 again, the MAKER anchor re-aimed to the cured line, and the two consent checks each taken
  out) each red; 221's sha256 `46cf91cd33325fb8a726e2074ef5b257ca6344f3b15e67628858e8c2ed7fd4bc` before and after. The
  security suite stands at 52 cases. The chair's other rulings: R1 otherwise stands as built; the base's reds go TO FIX
  AFTERWARDS; the count and the waves go on the owner's checklist with 218 to 221.
- R1 ACCEPTED by the chair at 09:25 UTC (dcca39d9, the consent cure read whole).
- R1b, ORDERED by the chair at 09:25 UTC BEFORE R2 (the owner's words of about 09:11 UTC: top liked comments pool to the top,
  the maker pins one comment, the comments load as the reader scrolls): the list takes an order, "top" (likes, ties newest,
  then id) or "newest"; the maker pins one live top-level comment, first in both orders; keyset pages of 20 top comments, each
  with its first 20 replies and its reply count; a comment's further replies 20 at a time. BUILT: its cases PUSHED RED first
  at `ee4a27b192945997aa2ffce3cbdc2d7ba1c3c327` (21 red in the security suite, 2 in the client's: the window-of-100 case
  REPLACED by a paging case, the column and grant cases re-aimed to the new columns and functions); the build in the push
  after it. Security suite 70 of 70, client 7 of 7. PLANTS: 18 of the build (order, ties, replies' order, the pin first,
  pin by anyone, pin a hidden comment, pin without moving, shown pinned while hidden, unpin by anyone, both cursors, a page
  of 21, the pin on every page, 25 replies, the replies' count and page of the unshown, the replies' page of a removed or a
  private comment, the last two planted with the shared `_gallery_comment_shown` hold that also holds them), each red; the
  R1 plants rerun on the rebuilt reader, all red (three re-aimed to its new lines); 3 client plants red (one each after two
  cases were tightened). 221's sha256 `b09a3c76428ad6c337f0036b6ec0135a1badff7ea6cdb1bf03d476698b0ba874` equal after every
  plant. 221 now also stands on 218 (the likes). Words for R2, drafted, held to
  the chair's ruling: "Top", "Newest", "Pinned", "Pin", "Unpin", "Show more comments", "Show more replies".
- R1b CHANGED by the owner's word of about 09:34 UTC ("The maker can pin any comments their document:"), the chair's message
  of 09:35 UTC: the maker pins ANY live comment or reply shown on their settlement, one at a time across both; a pinned reply
  comes first in both orders headed by the name it answers as the page shows it ("A DM" where it shows none) and keeps its
  place in its thread. BUILT at `6df1e2b30`: its cases pushed RED first at `31595f936` (5 red: the pinned reply, its "A DM"
  head, one pin across both, a hidden or removed pinned reply never shown pinned, the reader's new column; the client's 1
  red), then the build: the pin takes any live comment or reply shown on the settlement (the top-only check is gone); the
  first page is headed by a pinned reply's own row (`is_pinned`, and `answering_label`: the answered one's name as the page
  shows it, "A DM" for a tombstone or no name), the same reply unmarked in its thread. 74 of 74, client 7 of 7. PLANTS: 7
  new, each red; the R1b plants rerun (one re-aimed), red but the known double-held pair, which red planted together; 221's
  sha256 `c0b50f06cd3cf548e48c77d392c16376f9a8dd2188c81ab5db0c348b45fe0b43` equal after every plant. Draft word for R2, held:
  "Reply to {name}" above a pinned reply.
- R1b AND THE PIN OF ANY COMMENT OR REPLY ACCEPTED by the chair at 10:03 UTC for the ninth merge, read whole from dcca39d9
  to 28540689af09; the two pushes (red, then build) stand, history not rewritten; choices (16) to (25) stand for the owner.
- R2 STEP 1 DONE (the chair's message of 10:27 UTC): GALLERY VISITOR 1's Community tab merged at `e147daec787483604f2c7bdb96d13e24a6da6124`
  by a plain merge (`749076ede`): two meetings, `src/copy/landing.js` (a source comment, both sides GALLERY VISITOR 1's, its
  newer wording kept) and `src/lib/gallery.js` at 801 code lines merged (ceiling 800: `fetchGalleryComments` now maps through
  221's `normalizeGalleryCommentRow`, a superset of its fields). R2's word table goes to the chair BEFORE the build; the build
  is one unit and one push after the ruling.
- R2, THE PAGE HALF: BUILT in one unit and one push after the chair's approval of 10:44 UTC (the word table as drafted; the two
  touches outside this lane's files). Upon the merge of GALLERY VISITOR 1's Community tab. What a reader sees: on every comment
  and reply "Reply" (with the maker's "Pin"/"Unpin"); a ruled reply line under the one answered, starting with its @name (none
  for "A DM" or "Creator"), "Post reply", "Cancel"; typing @ offers the page's names (`GalleryCommentLine.jsx`), the one under
  the keyboard in the kit's black blot; replies indented under their comment by a thin ink rule, a list named "Replies to
  {name}"; "MAKER" in small gold capitals beside the maker's name (the server's consented `is_maker`); "Pinned" above the pinned
  comment, and above a pinned reply "Pinned" and "Reply to {name}", the reply also in its thread; "Show more comments" and "Show
  more replies"; "Top"/"Newest" only while likes are on (the first order "top" always); the heading's count is the stored count
  (comments and replies), moved by the reader's own posts and deletes; on a phone, Like, Reply, (Pin,) Report, (Delete) under
  the words. In Messages, under the site's messages, "Replies and mentions": each notice's line ("{name} replied to your comment
  on {settlement}" / "{name} mentioned you on {settlement}") a link to the settlement's page (opening marks it read), its first
  words, "Unread", "Clear"; the account badge counts the site's messages and the notices together.
  RED FIRST: `tests/ui/galleryCommentThreads.test.jsx` (13) and `tests/ui/galleryCommentNotices.test.jsx` (5), 16 red on the
  merged tree before the build (the two "nothing drawn" guards green on both, as they must be); green after. 12 plants on the
  page half (no @name in a reply, "A DM" named, Pin to every reader, the pinned reply out of its thread, the count of the
  loaded, MAKER on every comment, Report before Reply on a phone, the first order "newest", an @ list of any name, two badges,
  Clear clearing the wrong notice), each red; every planted file's sha256 equal after. The wider gallery, comment and messages
  suites (75 files, 468 cases): the same three reds as on the base, nothing more (`galleryPage` two, the kebab report one).
- R2 READ by the chair at 11:08 UTC (d2ff5d68f0); choices 26 to 36 stand for the owner. TWO CURES ORDERED, built in one push,
  red first: (c1) the notice's link takes the house's page-link form (a plain click is held, marks the notice read, then opens
  the settlement's page in place by the app's `navigate`; a click with a modifier key is the browser's); (c2) a failed pin says
  "Comment could not be pinned.", a failed unpin "Comment could not be unpinned." (no unapproved fallback). 2 cases red, then
  green; 4 plants each red. THE PICTURES the chair asked for, at 1440 and 390, in `pictures-r2/` beside this file: a thread
  with three replies and "Show more replies", the pinned reply's head ("Pinned", "Reply to {name}") (`comments-*`); the reply
  line open with the @ list (`reply-line-*`); Messages' "Replies and mentions", one unread and one read (`messages-*`). Drawn
  from a scratch harness outside the repository (the real components, fixed rows, the site's sheets). THE PICTURES FOUND TWO
  FAULTS, both cured in this push: the reply line took the keyboard with its caret BEFORE its @name, so typing went in front
  of it (a case added red first: the caret stands after the @name); "Show more replies" printed larger than the other actions
  (now 14 px in the body ink, as the foot's actions). Seen and not changed: the open @ list lies over "Post reply" and "Cancel"
  until a name is chosen or Escape is pressed.
- THE CHAIR ACCEPTED those cures at 11:24 UTC (33f258e8) and ORDERED THREE LOOK CURES, fast track, one push: (c3) the @ list's
  chosen name in the kit's black blot exactly as the chosen sub tab draws it (the same chosen ink, the same tight outline
  `--blot-tight-2`; each name as wide as its words and as tall as the sub tab's 2.75rem press, so the outline holds the white
  word: drawn on a full-width row it left the name half on the pale ground, seen in the first picture and cured before the
  push); (c4) a notice's plain click opens the page AT ONCE by `navigate` and sends the mark-read call alongside (one case red
  first: the page opens while the call has not answered; a plant putting the call first reds it); (c5) an unread row in BOTH
  Messages lists ("Messages from SettlementForge" in `AccountMessagesSection.jsx` and "Replies and mentions") has no ground of
  its own: its bold line and "Unread" mark it, on the paper under its hairline as a read row; no word changed. Pictures at
  1440 and 390 in `pictures-r2/` as `reply-line-*-c3c5.jpg` and `messages-*-c3c5.jpg`. Then HOLD for the tenth merge; nothing
  else is ordered.

## R1: WHAT IS BUILT

| File | What |
|---|---|
| `supabase/migrations/221_gallery_comment_replies.sql` | NEW. The comment a reply answers and its thread's top (two columns on `gallery_comments`, both or neither); the notices table (a deny-all wall: RLS on, no rule, no client grant); `reply_gallery_comment`; `add_gallery_comment` re-made (195's body whole, then its notices); `list_gallery_comments` re-made (172's columns and tombstone, with the threads and the maker's mark); the @ list; the caller's own notices (list, unread count, mark read, clear); three helpers no client role executes. |
| `src/lib/galleryCommentReplies.js` | NEW. The client of 221: the reply, the @ list, the notices. |
| `src/lib/gallery.js` | One line: a comment's row carries `replyToId`, `threadId`, `isMaker` (never on a tombstone). |
| `tests/security/galleryCommentReplies.pglite.test.js` | NEW. 52 cases (47, then the consent's 5) on the REAL 221 run whole (twice: idempotent), upon the real 125 counter, 169 report and hide, 059 delete. |
| `tests/lib/galleryCommentReplies.test.js` | NEW. 5 cases on the client. |
| `tests/security/functionGrantClasses.js` | 9 rows by the grants 221 states (signed below). |

## THE GUARANTEES, EACH HELD BY ITS BLOCK OF THE SECURITY SUITE

G1 a reply answers a comment of the same settlement, stored under its thread's top comment, never deeper. G2 a reply is
written only by a signed-in account, under every rule of a comment (length, the SHARED 20-an-hour counter, the civility
guard, report, hiding, the author's delete). G3 a reply is never shown without the comment it answers. G4 a notice is read,
marked read and cleared only by its account. G5 a notice carries only the settlement's public name and link, the writer's
name as the page prints it and the first words. G6 no notice for your own reply or @name; one a comment for each account.
G7 an @name makes a notice only for an account that may be named on that settlement. G8 a hidden or removed comment or
reply leaves no notice that shows its words. Plus the MAKER mark (never on a tombstone) and the reader's columns.

## RED FIRST, AND THE PLANTS

- On the base: the security suite RED (the presence case fails, 46 held); the client suite RED (its module missing).
- With 221 as first pushed: security 47 of 47, client 5 of 5 with `tests/lib/gallery.test.js` (55 of 55 together).
- 18 plants in 221, each reds the security suite, one guarantee at least each (G1 1, G2 3, G3 2, G4 3, G5 2, G6 2, G7 2, G8 2,
  the MAKER mark 1); run again on 221 as pushed, all 18 red; its sha256
  `543166f99d68ca9c3e372b54349ac2298d4e91b04700c8e7b274e37b1a16838d` before and after.
- 3 plants in the client (the mark on a tombstone, an open notice kind, an @ list of any string), each red; each file's sha256
  equal after.

## THE GUARDS THAT READ EVERY MIGRATION, ON THE BASE AND ON THIS TREE (by name)

Green on both: hostedDefaultGrants (53, with the 9 rows), migrationSearchPathPin, migrationGrantPosturePin, actionVelocity
(it reads `add_gallery_comment`'s own body for its gates: 221 keeps them in it), galleryCommentModeration,
migration213AccessClosures, moneyRpcNetCurrentGuards, migrationRollbackDiscipline (221 carries `-- @rollback:`),
migrationRefIntegrity, galleryCommentVotes, civilityGuard, tests/lib/gallery.

RED ON THE BASE AND STILL RED, NOT REPAIRED (not this lane's): `tests/docs/docCounts.test.js` (ARCHITECTURE.md's migration
count), `tests/ops/migrationRehearsal.test.js` (218 stands outside its waves), `tests/lint/netCurrentExtractorAnchor.walker`
(two other lanes' files), and three UI cases: `tests/components/galleryPage.test.jsx` (two: the detail page opens, a
signed-in report) and `tests/ui/galleryCommentsTombstone.test.jsx` (the report through the kebab menu); the same three on the
base.

## FOR THE OWNER'S SIGNING (figures this lane does not sign)

| Where | Old | New | Held by |
|---|---|---|---|
| `ARCHITECTURE.md` "migrations/** (N)" | 217 (the base already has 218 files) | the count when 219 and 220 join, 221 included | `tests/docs/docCounts.test.js` |
| `scripts/ops/migrationRehearsalCore.mjs` repository head and its waves | 217, pending 96 | 221 with 218 to 221 in waves, pending 100 | `tests/ops/migrationRehearsal.test.js` |
| The owner's list of migrations to apply | through 220 | 221 after 220 | the owner's hand |

## SIGNED BY THE SEAT (N-96)

- `tests/security/functionGrantClasses.js`: + 3 NOBODY (`_gallery_comment_shown(uuid)`, `_gallery_comment_nameable(uuid)`,
  `_gallery_comment_notify(uuid)`), + 6 USER (`reply_gallery_comment(uuid,text)`, `list_gallery_comment_mention_names(uuid)`,
  `list_my_gallery_comment_notices(integer)`, `get_my_gallery_comment_notice_unread_count()`,
  `mark_gallery_comment_notice_read(uuid)`, `clear_gallery_comment_notice(uuid)`), each by the grant 221 states, and its
  header's note. Counts: NOBODY +3, USER +6; SIGNED_IN_ONLY unchanged (4).
- `tests/security/functionGrantClasses.js`, R1b: + 2 ANYONE (`list_gallery_comments(uuid,text,integer,timestamp with time
  zone,uuid)`, `list_gallery_comment_replies(uuid,timestamp with time zone,uuid)`), + 2 USER (`pin_gallery_comment(uuid)`,
  `unpin_gallery_comment(uuid)`), each by the grant 221 states; the 172 row `list_gallery_comments(uuid)` kept ANYONE; and its
  header's note.

## CHOICES MADE, FOR STRIKING
R2 (26 to 37):
26. After a reply is posted, its thread is read again from its start (the new reply is its newest); after a comment is posted,
    deleted, pinned or unpinned, the list is read again from its first page (pages loaded beyond it are dropped).
27. The count is the stored count read once a settlement (what the bar prints), plus or minus the reader's own posts, replies
    and deletes; with no stored count, the rows loaded.
28. A reply line opened from the pinned reply's head row opens under the head; from its thread row, under that row.
29. "Creator" (the maker shown with no public name) is never written as an @name, as "A DM" is not.
30. The @ list offers at most eight names, those starting with what is typed (any letter case), read once a line on the first @.
31. The order words are two action lines beside the heading, the chosen one in the deepest ink and bold.
32. A notice's link is the settlement's own page (`/gallery/<slug>`, the site's route builder); it opens the page, not its
    Comments tab (the tab has no address of its own).
33. A notice row shows its date as a site message's row does; a notice that fails to load leaves the site's messages and their
    count as they were and shows no error of its own.
34. The notices are read with the site's messages (on the section's open, on the window's focus) and are not paged (the
    server's newest 50).
35. On the desk "Report" and "Delete" stay at the name line's right end ((40)); on a phone they follow Reply under the words.
    The maker's Pin stands after Reply in the foot.
36. `fetchGalleryComments` (gallery.js) takes the order and the cursor and reads through `fetchGalleryCommentPage`; a row with no
    `replyToId` is a top comment (older callers and tests give none).
37. WITHDRAWN at the chair's order of 11:08 UTC: the pictures are drawn (`pictures-r2/`).
R1b (16 to 25):
16. `list_gallery_comments(uuid)` (172's signature) stays, as the default first page ("top"): the register matches every chain,
    and chains before 221 hold that signature. The paged reader is `list_gallery_comments(uuid, text, integer, timestamptz,
    uuid)`, its order REQUIRED so a one-argument call always means the default.
17. Until R2, today's page (`fetchGalleryComments`) asks for "newest" and so shows its first 20 top comments with their first
    20 replies each (before R1b, 100 with every reply); R2 adds "Show more comments" and "Show more replies".
18. The pin is a column on the comment (`pinned_at`), one a settlement by a unique index (top-level only until the owner's
    word of 09:34 UTC; the check is gone). A pinned
    comment that is hidden keeps its pin unshown and is shown pinned again if the hide is lifted; one its author removes is
    never shown. Pin and unpin refuse with the comment's own "Comment is not available"; no rate limit (the maker alone).
19. Unpinning a comment that is not pinned does nothing and refuses nothing (the maker's own settlement).
20. The pin stands beside the page's 20, on the first page only, and is never met in the stream.
21. "Top" counts a comment's likes live at each page. A like given or taken between two pages may move a comment across
    the cursor (so the client drops an id it has already shown, in R2); comments that ARRIVE between pages make no repeat
    and no gap (the cases' walk).
22. A tombstone carries no likes (0), as 218's read gives it none, so it sorts as 0 in "top".
23. The reply count is of the replies that stand (none under a removed comment), as the page shows them.
24. A replies' page takes a top comment's id only; given a reply's id it is empty.
25. A pinned reply is the page's head row ONLY on the first page and in addition to its thread's row; only the head row says
    `is_pinned`. A pinned reply whose answered comment is a tombstone is headed "A DM".
R1:

1. The notices stand in their own table, read only through their own functions, not inside the site's messages; R2 shows
   both in Messages under one unread badge (the client adds the two counts).
2. A notice keeps no words: they are read live, so a notice whose comment is hidden, removed, off the page, or whose
   settlement is no longer public, is neither listed nor counted (if a hide is lifted, it shows again).
3. A reply to a reply tells the one answered, not the thread's top author.
4. A hidden comment cannot be answered; the replies already under it stand under its tombstone. A comment its author
   removed takes every reply under it off the page (their rows are kept, as a removed comment's are).
5. STRUCK BY THE CHAIR (09:08 UTC), now as its cure reads: the maker may be named without a comment only with their consent
   to be shown (`public_identity_opt_in`) and a public name; otherwise as any commenter, once a live comment of theirs
   stands on the page.
6. At most ten accounts are told of @names in one comment, in the order first named.
7. "The first words": the first 140 characters.
8. The page's window: the newest 100 top comments, each with its replies oldest first, at most 500 replies in all.
9. The @ list leaves out the caller; a signed-out reader gets none.
10. `add_gallery_comment` is now also revoked from visitors by name (it already refused them inside).
11. A comment's row deleted outright (an account's deletion) takes the replies under it (a reply is never shown without
    what it answers).
12. The stored comment count (the dark bar's) already counts replies, as (d) asks; it also counts a reply under a comment
    its author removed, which the page does not show. Not changed here (it lives in the 217 tile reader): an optional
    follow-up.
13. No new server words: a reply's refusals are a comment's ("Comment cannot be empty", "Comment is too long", the
    civility line, the rate line, 169's "Comment is not available"). The rate line keeps its long dash, written as
    `chr(8212)` so the pushed file holds none.
14. A notice is marked read or cleared one at a time; no "mark all" (not in the ruling).
15. Developer-facing guard strings in the client (never printed by a page today): "Messages require a page limit from 1 to
    100." is new; "Messages are unavailable in this environment.", "Messages returned an invalid unread count." and "A
    message id is required." are the site's messages client's own.

## WORDS A VISITOR WILL READ

None added or changed in R1 or R1b. R2 adds, every one approved by the chair at 10:44 UTC as drafted and no existing line
changed: "Top", "Newest" (only while likes are on); "Pinned"; "Reply to {name}"; "Reply"; "Pin", "Unpin" (the maker); "MAKER";
"Add a reply", "Post reply" ("Cancel" existing); "Show more comments", "Show more replies"; the spoken names "People you can
mention" and "Replies to {name}"; in Messages "Replies and mentions", "{name} replied to your comment on {settlement}", "{name}
mentioned you on {settlement}", "Clear" ("Unread" existing). The Comments heading's count now counts replies.

## RESUME PLAN (a successor on another account starts here alone)

1. `git fetch origin lane/community-replies-2026-12-16` and check out its tip; `npm ci`. Read COMMON-TWENTIETH,
   COMMON-TWENTY-FIRST and this lane's seating message in `docs/chair/2026-12-15/twenty-first/seats/` on the record
   branch `lane/chair-2026-11-08`, then the chair's file for entries naming COMMUNITY REPLIES.
2. R1 and R1b are done. Re-run `npx vitest run tests/security/galleryCommentReplies.pglite.test.js tests/lib/galleryCommentReplies.test.js`
   (74 and 7 green) before building on it.
3. R1, R1b and R2 and its two cures are built and pushed. Re-run, by name, `tests/ui/galleryCommentThreads.test.jsx` (14)
   and `tests/ui/galleryCommentNotices.test.jsx` (7). The lane HOLDS for the tenth merge (the chair's order of 11:24 UTC). Next: the chair's reading of R2 and any cure it orders; nothing else is
   open. Yours: the comment box, the comment list, the replies, the @ list, the notices, Messages' new kind. Not yours: any
   composer of a shared settlement, any reader of the stored settlement, the share panel, the sign-in pop-up, the Community
   tab's frame, the From the maker list (GALLERY VISITOR 1's), the share settings, the paper's look.
