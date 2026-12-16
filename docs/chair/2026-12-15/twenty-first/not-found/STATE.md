# NOT FOUND 1: STATE

Seat: NOT FOUND 1, a builder seat of the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK).
Lane: `lane/not-found-2026-12-16`, made at `903a632d492afbd8ad89d719c424bb52285a719e` (THE EIGHTH MERGE, the tip of
`lane/fifth-join-2026-12-13` read by name at seating). Seated 2026-12-16 about 12:30 UTC.
Orders: the seating message's point 5 (to stand at `docs/chair/2026-12-15/twenty-first/prompts/START-NOT-FOUND-1.txt`
on the record): units (n1) to (n5), each pushed alone, in that order. Fast track for the look (X-7 point 2 (c) to (i));
the words are not fast track: each unit's words in a commit of their own whose subject begins WORDS.

## UNITS

| unit | what | state |
|---|---|---|
| (n1) | the page not found: the address kept as typed, a page of its own; the notice over Create, its mount and its two keys go | BUILT `c2f575509667934c3a8392a8dd4923f68b5ad5b2` (code `b61e0cd37`, WORDS `79a9faa33925043d3e45389030dc00a5416c6ae9`) |
| (n2) | an unknown Gallery collection shows (n1)'s page, "Browse the Gallery" to /gallery | BUILT `81c15954245c655433fcbf78c1cd368104d6340d` (code `90bf8cc2e`, WORDS `5eb0dd38170335e127de621ad682d1ac8fa32191`) |
| (n3) | the bare address goes to /home for everyone | BUILT (code `9d8324e72b7a1c8020ec9f1b15bfd668336f52ca`; no words) |
| (n4) | the two screens when a page fails to draw | not begun |
| (n5) | the update notice, a strip of paper; "Dismiss" becomes "Not now" | not begun |

## UNIT (n1)

- `src/App.jsx`: `notFound` from the router makes the shell's `view` the new `NOT_FOUND_VIEW` (`'not-found'`,
  `src/lib/routes.js`); the canonical-URL effect rewrites legacy `?view=` links only, so an unknown address keeps its
  address; `routeSettled` holds for it, so its painting paints. The header's arrow and the phone's bar light no place
  (no NAV id is `not-found`).
- `src/components/NotFoundPage.jsx` (new): `.sg` > `.sg-sheet.sg-sheet--reading` > `.sg-head`, the title as its h1,
  the line in `.sg-prose`, one Button `primary` (the gold main blot) in `.sg-actions`. Props `action` and `to`; default
  `t('notFound.toHome')` and `/home`. No height set.
- `src/config/pageBackgrounds.js`: `not-found` takes About's painting, a clean view, the `calm` scrim, and About's wash
  at the reading width.
- `src/lib/seo.js`: `headForView('not-found')` is noindex and has `canonical: null`; `applyDocumentHead` then removes
  the canonical link and `og:url` rather than pointing them elsewhere. Title by `titleForView`: "Page not found ·
  SettlementForge". The prerender (known routes only) and the sitemap are unchanged; NOINDEX_VIEWS is unchanged.
- Gone: `src/components/NotFoundNotice.jsx`, `src/hooks/useMissedPath.js`, `REFUSAL_REASONS.PAGE_NOT_FOUND`,
  `refusals.pageNotFound` in `src/copy/en.js`, `tests/components/notFoundNotice.test.jsx`. Replaced by
  `tests/components/notFoundPage.test.jsx` (6 cases) and block (5) of `tests/components/appShellResilience.test.jsx`
  (2 cases).
- MEASURED (dev server, signed out, `/this-page-does-not-exist`): at 1440 and 768 the sheet's top at 184 px, its width
  666, the header's foot at 41; at 390 the sheet's top at 98, width 390. Address kept, title "Page not found ·
  SettlementForge", robots "noindex, nofollow", no canonical, no `aria-current`, one button "Go to Home" with
  `--blot-ink` `#AE8222`.
- Tests run by name, green: notFoundPage, appShellResilience, signinPromisesAccount, underDevelopmentDoors,
  refusalNotice, routes, seo, routeTitleContract, pageBackgrounds, viewGrounds, viewPages, sitemap, copy, localeParity,
  proseLeak, washWrapper, viewPageGround. Red, not this lane's: arrowHeader (g), below.
- `src/App.jsx` at 595 effective lines of its 600.

### WORDS OF (n1), old beside new (commit `79a9faa33`)

| key | old | new |
|---|---|---|
| `notFound.title` | (none) | Page not found |
| `notFound.body` | (none) | The page you're looking for can't be found. Check the address and try again. |
| `notFound.toHome` | (none) | Go to Home |
| `refusals.pageNotFound.rubric` | No such page | (gone) |
| `refusals.pageNotFound.body` | There is no page at {path}. | (gone) |

## UNIT (n2)

- `src/components/gallery/GalleryHubPage.jsx`: for a collection the site does not have (`resolveHub` gives none) it
  returns `<NotFoundPage action={t('notFound.toGallery')} to="/gallery" />`, and an effect names "Page not found" in
  the tab through `setViewStateTitle('gallery', ...)`, given back when it goes. Nothing else of the hub page moves.
- Re-aimed: `tests/components/gallery/galleryHubPage.test.jsx` (two cases) and `tests/design/galleryHubForm.test.jsx`
  (one case) from the notice's line and button to the page's heading and its button; their `useRoute` mocks gain
  `navigatePath`.
- MEASURED (`/gallery/terrain/lava_fields`, signed out): at 1440 and 768 the sheet's top 191, width 666 (the reading
  sheet inside the Gallery's working-width paper); at 390 top 103, width 390. Title "Page not found ·
  SettlementForge"; one button "Browse the Gallery", `--blot-ink` `#AE8222`; the header lights Gallery.
- Tests by name, green: galleryHubPage, galleryHubForm, notFoundPage.
- NAME MEETING: GALLERY VISITOR 1's lane changed the old line to "That gallery collection does not exist."; the joiner
  resolves the meeting to this lane's page (the line and its button are gone here).

### WORDS OF (n2), old beside new (commit `5eb0dd381`)

| where | old | new |
|---|---|---|
| `notFound.toGallery` (`src/copy/en.js`) | (none) | Browse the Gallery |
| `GalleryHubPage.jsx`, a literal | This collection does not exist. | (gone; the page's title and line) |
| `GalleryHubPage.jsx`, a literal | Go to the Gallery | (gone; "Browse the Gallery") |

## UNIT (n3)

- `src/App.jsx`, the front-door effect: `replacePath('/home')` for every tier. The comment above it states the rule
  with the owner's words of about 12:01 UTC on 2026-12-16. KEPT WORD FOR WORD: the `checkout=` deferral and its
  comment. The effect keeps its deps (`authLoading`, `authTier`, `view`), so it re-runs as before once the checkout
  handler has consumed the query.
- Gone with the member redirect: the wait for a stored session to restore and its helper `hasStoredSession` (both
  existed to choose between /home and /create). `src/App.jsx` at 585 effective lines of its 600.
- Comments that named the member redirect: `src/lib/routes.js` (the `home` row) and `src/AppViews.jsx` (the landing's
  mount) now say everyone; `src/components/HomeLanding.jsx`'s header still says "members are sent to /create" and is
  left (CURES LOOK 4's page; TO FIX AFTERWARDS).
- TESTS THAT PINNED THE MEMBER REDIRECT, following the ruling: `tests/components/appShellResilience.test.jsx`, "a
  returning signed-in member at '/' lands on /create, not /home", re-aimed to /home (the one such test found by a
  search of `tests/` and `e2e/`). Added beside it: a member whose session is still restoring goes to /home with no
  wait; a CONTROL that a checkout's return at '/' is not redirected.
- MEASURED: signed out, `/` lands on `/home` (dev server). Signed in was not measured in a browser (no real account is
  signed in); the unit test above holds it.
- Tests by name, green: appShellResilience, singleDossierSuccessVerifyGate, frozenExportRightsFloor,
  landingFooterMigration, pinnedFooter, viewPageGround, washWrapper, noNextStepsCard, realmDoorPitch,
  launchLock.libraryHeaderLanding, navFlowArrows, routeErrorTitleContract, realmPhoneNotice, routes. Red, not this
  lane's: phoneChromeFloor.census (below).

## CHOICES MADE, FOR STRIKING

1. (n1) The page is a view of the shell (`not-found`), not a route: it has no path, so no table the sitemap or the
   prerender reads holds it, and the router's own result for an unknown address (`generate`, `notFound: true`) is
   unchanged, so every test that stubs the router is unchanged.
2. (n1) No canonical link and no `og:url` on the page (both removed if a page before had set them), rather than a
   canonical pointing at the typed address.
3. (n1) The gold main button is the shared Button's `primary` at size `lg` (as the Roadmap's main button): in that
   primitive `primary` is the gold blot and `gold` draws sepia.
4. (n1) The line stands in `.sg-prose` (16 px body), the button in `.sg-actions` under it; no kicker over the title.
5. (n1) The apostrophes are the straight one, as the order says. MEASURED: of the lines of `src/copy/en.js` whose words
   hold an apostrophe, 40 write the curly one and 2 the straight one; the order's parenthesis was followed.
6. (n2) The page stands on the Gallery's own painting and working-width paper, and the header lights Gallery: the view
   is the Gallery's; the sheet inside is the reading sheet.
7. (n2) The tab names "Page not found" (the page's own heading), as (n1)'s does.
8. (n3) The wait for a stored session at the bare root goes with the member redirect: a member is sent to /home at
   once instead of after the session restores (no flash of Create first).

## SIGNED BY THE SEAT (N-96)

| file | old | new | cause |
|---|---|---|---|
| `tests/components/appShellResilience.test.jsx` | test title "legacy / notFound paths still upgrade to their canonical path" | "legacy paths still upgrade to their canonical path (an unknown path keeps its own: block (5))" | the test asserts the legacy path alone; an unknown path no longer upgrades |

## TO FIX AFTERWARDS

1. `tests/components/arrowHeader.test.jsx` (g) "phone: ... a five-seat bar": expects 5 buttons in the phone's bar and
   finds 6 (the back-to-top seat of CURES LOOK 1 unit (22) item 1). RED ON THE BASE `903a632d4` as well, measured in a
   scratch worktree; not this lane's.
2. (n1) The sheet's height: the page sets none; at a tall window the paper runs to the footer as About's does. Unit (65)
   of CURES LOOK B 3 is the rule and reaches this page in a merge.

3. (n2) The unknown collection's head stays indexable with a canonical to its own address (the Gallery view's head);
   (n1)'s noindex and no canonical are not given to it.

4. `tests/components/phoneChromeFloor.census.test.js`: three cases red ("the walk is live", "each surface matches
   its registry row", "no line the rendered walk would call PROSE": `src/components/settlements/SampleCard.jsx:67`).
   RED ON THE BASE `903a632d4` as well, measured in a scratch worktree; not this lane's.
5. (n3) `src/components/HomeLanding.jsx`'s header comment still says members are sent to /create.

## NAME MEETINGS FOR THE JOINER

- `src/copy/en.js`: this lane adds the block `notFound` (before "Narrative drift modal") and removes
  `refusals.pageNotFound`; the word builders edit the same file.
- `src/App.jsx`, `src/AppViews.jsx`: CURES LOOK B 3 and CURES LOOK 4 may touch them. This lane: the route's view, the
  canonical effect, `routeSettled`; AppViews' not-found mount.
- `src/components/gallery/GalleryHubPage.jsx` (unit (n2)): GALLERY VISITOR 1.

## RESUME PLAN

A successor ON ANOTHER ACCOUNT starts here alone. Fetch `lane/not-found-2026-12-16`; its tip must be the sha this
lane last reported to the chair (the table above names each unit's commits). `npm ci`. Read COMMON-TWENTIETH.md and
COMMON-TWENTY-FIRST.md on the record (`lane/chair-2026-11-08`), the chair's file from X-7, the STYLE GUIDE, and the
seating message in `seats/` or `prompts/START-NOT-FOUND-1.txt`. Then build the first unit the table shows "not begun",
in order, each pushed alone by `git push origin HEAD:refs/heads/lane/not-found-2026-12-16`, its words in a WORDS commit
of their own, this file current at each push. The ninth merge's sha comes by message: merge it in (never a rebase),
run the gates, push.
