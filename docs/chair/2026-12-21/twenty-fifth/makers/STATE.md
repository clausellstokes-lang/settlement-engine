# MAKERS 1: STATE (lane/makers-2026-12-21)

Seat: MAKERS 1, of the twenty-fifth chair. Order: a person's settlements by their public name (the owner's order of about
18:10 UTC on 2026-12-21). Base: `lane/pop-ups-2026-12-20` at `90c5eb90c6c84ef75b75b8bcc644f4291879fe8a`, unmoved at the
cut (checked 18:22 UTC). `npm ci` done.

## RESUME PLAN
0. Done: (b), (a), (c), (d1) to (d4), (d2b), (d1b), the re-aim (all STAND); (f); (T) READER 1's nit (HELD). The whole
   list is built. STANDING BY for the chair's word; nothing else is owed.
1. Read the seat page (record lane, `seats/SEAT-MAKERS-1.txt`), the common page, this STATE; then the chair's second
   message, held by label only: PRIVATE-1 (an older read's field: not ours, not changed, not drawn anywhere new, never
   named on the remote; our read serves the name only as the answer to (b)(i) and the rows with 224's fields alone),
   PRIVATE-2 (the ruling below, under RULINGS), PRIVATE-3 (two census entries, below under CENSUS).
2. Order of work: (b) migration 231 + its security file, then (a) the address, (c) the page, (d) the links surface by
   surface, (f) the pictures. Push each whole step.
3. HELD: the commit with the migration and its security file; the commit with the page's words; the grant register row.
4. Open question to the chair: the grant register row (see QUESTIONS).

## QUESTIONS SENT
- Q2 (sent at about 18:47 UTC, not blocking): the Hall's plates, the Replies and mentions line, and "Reply to {name}",
  each with its proposed smallest answer above in CENSUS.

## RULINGS (the chair's, written here in its plain words)
- THE OWNER'S WORD (about 19:47 UTC on 2026-12-21), overriding the chair's fault F-M1: "This is fine, if they chose to
  reply they chose to show there name in that single instance". So the link appears wherever the person's public name
  already prints (the comment head, the reply head, the players' link page keep their links); the person's page lists
  only what they chose to show. F-M1's (A) was built and never pushed: discarded on the chair's order; (B) not begun.
- (T) READER 1's nit: a removed or moderated comment's or reply's head draws no link even if a name arrives with it.
- Q2 ruled (about 18:58 UTC): the Hall's plates and drawer NOT linked; Replies and mentions NOT linked; "Reply to {name}"
  linked, the name alone, where it heads a posted reply, NOT where it heads the box in which a reply is being written;
  the About credits linked.
- READER 3: (b), (a), (c) STAND. The title's words stay in the JSX: the hub pages' words are not in a copy file (their
  titles in `src/lib/galleryHubs.js`, their lines in `GalleryHubPage.jsx`), so nothing moves.
- A commenter who has not chosen to be shown as a maker leads to the title and the empty line: that is why (b)(i)
  answers whether a name is someone's public name. That a typed name exists is answered to anyone; the Account page's
  rename already says "That name is taken", so this tells nothing new.

## MIGRATIONS CENSUS (highest per lane, 1,941 lanes read at 18:24 UTC)
- 230: `lane/first-hundred-2026-12-21` (230_first_hundred_roll.sql)
- 227: `lane/limits-cure-2026-12-21`, `lane/rename-chain-2026-12-21`
- 225: 53 lanes; 224: 17 lanes; 222, 221, 219 one each; 218 seven; the rest lower.
- No lane holds 231 or more: 231 is ours.

## STOPS
- STOP-1 RULED (the chair): the named re-aim made in 6abb7aeb8d, the link in a04f2ec441. Was: "Reply to {name}" as text and link splits the head's text, and the existing case
  `tests/ui/galleryCommentThreads.test.jsx` ("a pinned comment is headed ...", `getByText('Reply to BenOfTheHill')`) goes
  red. Proposed smallest answer: the chair names that one line's re-aim (to read the head's whole text), then the link
  goes in as built and reverted at 2763951a55's parent.

## BUILT
- (b) migration 231 `list_gallery_by_maker_name` + `tests/security/galleryByMakerName.pglite.test.js`: red on base 19/19,
  green 19/19 (a plant per road: consent, listed, ban, taken down, banned, disabled, deleted, the name's rule, capitals,
  the id, the keyset; the listing is held twice, by the read and the tile rows of 225, so its plant takes out both). HELD.
- (b) the register row (the chair's order): hostedDefaultGrants 53/53 (red 31/53 without the row). HELD.
- (a) 93c9112a3f: `/gallery/by/<name>` in `src/lib/routes.js` (+ `isPublicName`); `tests/lib/galleryMakerRoute.test.js`
  red 3/4 on base, green 4/4; routes 49/49.
- (c) c660eba984: `GalleryMakerPage.jsx` (lazy, its own chunk), `src/lib/galleryByMaker.js`, GalleryPage and AppViews
  wired; `tests/design/galleryMakerPage.test.jsx` red (no page), green 8/8. HELD (the page's words).
- (d1) 7fbfece470: `MakerLink.jsx`, the maker's line (GalleryDetail hands DossierBar a wrapper; the bar imports nothing
  new). (d2) 2763951a55: comment heads. (d3) 325aa4907d: the About credits. (d4) 9738e6612f: the players' link page.
  Each red first on the tip, green; the neighbours' reds are the base's (listed below).
- 6abb7aeb8d: the chair's named re-aim (below). a04f2ec441 (d2b): "Reply to {name}", the name alone one link, on a
  posted reply's head. f493fff825 + the next (d1b): READER 1's rule: the maker's line links only a maker built from the
  served public name (`servedMakerName`, lib/publicIdentity.js); each caller has the case "no public name, a display
  name shaped like one: no link" (red 1/4 before: the maker's line; the other three take a served public name alone).
- (f) THE PICTURES, old beside new (old left), 390 and 1440 px: `docs/chair/2026-12-21/twenty-fifth/makers/pictures/`
  `{dossier,comments,byname,notshown}-old-new-{390,1440}.png`. Taken from this lane's own copy on a scratch dev server
  (never committed), the database stubbed with sample rows, a town born from seed makers-pictures-1. STALE or SAMPLE:
  every row is a sample (names Ashen_Quill, Ben_Hill, Quiet_Hand; three sample settlements with the stock paintings); the
  comments are drawn alone on the Gallery's sheet, not inside the settlement's page; OLD for the two new pages is the
  base's page not found (the base's router names nothing at that address); the pinned reply's head is not pictured.
- (T): the removed row keeps no name (normalizeGalleryCommentRow) and its head draws words; red 1/5, green 5/5; plant
  reds. HELD for READER 1.
- (c) THE BUDGET (tests/build/vendorPdfLazy.test.js, VERIFY_DIST=1 after a fresh build; red on base 10/59 both times):
  before (at (a)) closure 4,913,129 B, gzip 1,442,595 B, Brotli 1,173,205 B; after (c) 4,913,161 B, 1,442,630 B,
  1,173,112 B. +32 B raw: the one prop `routeMaker` in the app's eager view switch; the page is its own chunk.

## RED ON BASE (before any change; run by name)
- tests/ops/migrationRehearsal.test.js (the file fails to load)
- tests/docs/deployRunbookFreshness.test.js (DEPLOY.md names an older head)
- tests/lint/testRatchet.test.js (the same DEPLOY.md head)
- tests/lint/moduleScopeCwdRatchet.test.js (A4)
- tests/config/viewPages.test.js (the /forge row of the equality arm)
- tests/components/phoneChromeFloor.census.test.js (3: /feedback has no row; five floored figures moved)
- tests/lint/sourceCitationIntegrity.walker.test.js (3: past-end citations)
- tests/ui/dossierBarLive.test.jsx (2: the owner's face; the bar's users) and tests/ui/dossierFrameSwitch.test.jsx (2)
- tests/components/launchLock.upsells.test.jsx (1), tests/lib/terrainReaderRouting.test.jsx (2),
  tests/ui/galleryCommentsTombstone.test.jsx (1), tests/ui/partyLinkView.test.jsx (1)
- tests/build/vendorPdfLazy.test.js with VERIFY_DIST=1 (10: the first-paint closure far over its budget)

## RED BY THE RESERVED NUMBER (231 with 226 to 230 on other lanes; not re-aimed)
- tests/docs/architectureFreshness.test.js: CURRENT_STATE.md "contiguous to 225" (the filesystem says head 231); the
  migration count in ARCHITECTURE.md (225 files, now 226).
- tests/docs/docCounts.test.js: the same count.
- Proposed: the figures move once at the join, when 226 to 230 are in; writing "contiguous to 231" here would be false.
  The First Hundred lane (230) left the same pins red.

## QUESTIONS
- Q1 ANSWERED (the chair, 18:27 UTC): one row in `tests/security/functionGrantClasses.js` for the new read, class ANYONE,
  in a commit of its own, HELD with the migration for the second reader. Under the chair's order.

## CENSUS (where a person's public name or picture is drawn for others)
- The players' link page: the maker's name from its share; takes the link like every other place.
- The campaigns gallery's "by" line: behind a closed door; CLOSED, left as it is.
- The maker's line on a listed settlement's page (DossierBar, from GalleryDetail): name and picture together. LINKED (d1).
- A comment's head and a reply's head (GalleryComments, the author's public name). LINKED (d2); never "A DM", a hidden or
  removed comment, an @name in a comment's words.
- A posted reply's head, "Reply to {name}": ruled linked (Q2); STOPPED (STOP-1), drawn as it was.
- The About page's credits (FoundersRoll, `founders_roll`, the public name). LINKED (d3).
- The players' link page, "Shared with the players by {name}". LINKED (d4); not in the maker's own preview.
- The Founders' Hall plates and drawer: the seat's own approved display name, not the public name. Proposed: NOT
  linked (Q2).
- Account, Replies and mentions: the replier's name inside a line that is already one link. Proposed: NOT linked (Q2).
- The signed-in person's own name (the top bar's menu, the Account page): NEVER a link (the order).
- "Creator" (the party link view's fallback) and "A DM": never a link.

## JOIN LIST
- The First Hundred's roll (another lane): its names and pictures take the same link at the join.

## FOR STRIKING
- (d4) the players' link page's link takes the line's own ink by `color: inherit` on the one link (old: plain words; new:
  the words as a link in their own ink, underlined as a browser draws a link): the page has no link rule above it.
- (d4) the maker's own preview of the players' page draws the name unlinked (a press there would leave the preview).
- (c) the page names its head through the existing page-not-found seam of lib/seo.js (robots noindex, no canonical), so
  no byte is added to the eager head writer (old: a collection's head with a canonical; new: noindex, no canonical).
- (c) "Show more" is the action line FromTheMaker uses (old: a collection's "Load more" button; new: "Show more", the
  order's words).
- (b) one read answers both (i) and (ii) as one object; it also carries `settlement_count` for the page's count (old:
  no count in 224's read; new: the count of the listed settlements, nought when not shown).

## SIGNED BY THE SEAT / RE-AIMED TESTS
- tests/ui/galleryCommentThreads.test.jsx, "a pinned comment is headed Pinned; a pinned reply Pinned and Reply to {name}":
  old `getByText('Reply to BenOfTheHill')`; new the head span's whole text, the same words, and the name one link to
  /gallery/by/BenOfTheHill. Cause: the owner's order (the name a link); THE CHAIR'S NAMED RE-AIM. Commit 6abb7aeb8d.

## NOT FOUND
- (none)

## CHOICES NOT BUILT
- (none)
