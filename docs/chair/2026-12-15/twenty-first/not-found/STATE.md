# NOT FOUND 1: STATE

Seat: NOT FOUND 1, a builder seat of the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK).
Lane: `lane/not-found-2026-12-16`, made at `903a632d492afbd8ad89d719c424bb52285a719e` (THE EIGHTH MERGE, the tip of
`lane/fifth-join-2026-12-13` read by name at seating). Seated 2026-12-16 about 12:30 UTC.
Accepted by the chair (X-18): (n1) at `c2f575509667`, (n2) at `81c15954245c`, (n3) at `ae2b83f22fa1`. Orders since: X-18
point 1 (g) (the unknown collection's head as (n1)'s) and (i) (the curly apostrophe), BUILT below; THE NINTH MERGE merged.
Orders: the seating message's point 5 (to stand at `docs/chair/2026-12-15/twenty-first/prompts/START-NOT-FOUND-1.txt`
on the record): units (n1) to (n5), each pushed alone, in that order. Fast track for the look (X-7 point 2 (c) to (i));
the words are not fast track: each unit's words in a commit of their own whose subject begins WORDS.

## UNITS

| unit | what | state |
|---|---|---|
| (n1) | the page not found: the address kept as typed, a page of its own; the notice over Create, its mount and its two keys go | BUILT `c2f575509667934c3a8392a8dd4923f68b5ad5b2` (code `b61e0cd37`, WORDS `79a9faa33925043d3e45389030dc00a5416c6ae9`) |
| (n2) | an unknown Gallery collection shows (n1)'s page, "Browse the Gallery" to /gallery | BUILT `81c15954245c655433fcbf78c1cd368104d6340d` (code `90bf8cc2e`, WORDS `5eb0dd38170335e127de621ad682d1ac8fa32191`) |
| (n3) | the bare address goes to /home for everyone | BUILT `ae2b83f22fa14c5f219a8f610bf9a7ee6fbebbec` (code `9d8324e72`; no words) |
| (n4) | the two screens when a page fails to draw | BUILT (code `052baa43945d6c18124ac2b756b4ad420a4a9cf2`, WORDS `3b7ed7eb66dba1f6bc2682286bf31034dc569c14`) |
| (n5) | the update notice, a strip of paper; "Dismiss" becomes "Not now" | BUILT (code `ba5bf441717db97835bd056ed3ea8f826254d0a8`, WORDS `8e7d7194a450fdc2bccccd9c5f069468b7754e1e`) |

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

### (n2)'s HEAD, by the chair's X-18 point 1 (g) (commit `8d6d20ac32f172c1fed11b832df0cf27a48e6f7d`)

- The listed choice that the unknown collection keep an indexable head is STRUCK. `src/lib/seo.js` (the head's one
  writer) takes `setViewStateNotFound(view, on)`, beside `setViewStateTitle`: while set for the view in the head,
  `applyDocumentHead` writes robots noindex and removes the canonical and `og:url`; cleared, the route's head returns.
  `GalleryHubPage.jsx` sets it for an unknown collection and clears it on unmount.
- Tests: `tests/components/gallery/galleryHubPage.test.jsx`, the unknown collection's head while shown and after it
  goes, and a CONTROL that a known collection keeps its canonical and stays indexable. Green.

### THE CURLY APOSTROPHE, by the chair's X-18 point 1 (i) (WORDS commit `99f789b89bde3b64ea8320e41fb620cbc7529c70`)

| key | old | new |
|---|---|---|
| `notFound.body` | The page you're looking for can't be found. Check the address and try again. (straight) | The page you’re looking for can’t be found. Check the address and try again. (curly) |

## THE NINTH MERGE, MERGED

`6dcff43aab6f363d059e4f1f43eeda53231f1f86` merged into the lane (a merge) at `ffef9550bf86e9b319a2e6379ccf312e554733d3`, without a conflict. After it:
`npm ci`; by name, green (163 cases): notFoundPage, pageFailed, appShellResilience, galleryHubPage, galleryHubForm,
routeErrorTitleContract, copy, seo, routes, viewGrounds, staleDeployNotice. The hook's three gates run at the push.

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

## UNIT (n4)

- `src/components/PageFailed.jsx` (new, eager; it imports only the shared Button and the words). (i) without
  `ground`: `.sg` > `.sg-sheet.sg-sheet--reading` > `.sg-head` h1, the line in `.sg-prose`, Button `primary` "Reload"
  (window.location.reload) and Button `secondary` "Try again" (the boundary's `retry`) in `.sg-actions`; on mount it
  tells App (`onShown`) and asks for `styles/siteGrammar.css`, `styles/siteWash.css` and `styles/wash/wash-about.css`
  by dynamic import (best effort). (ii) with `ground`: `.root-error-boundary`, the paper ground
  `var(--sem-page-bg, #FBF5E6)` over the whole screen, the sheet's box and type as inline values, one gold "Reload".
- `src/App.jsx`: the route boundary's fallback is `<PageFailed onRetry={retry} onShown={setRouteFailed}>` with
  `<RouteErrorTitle view={view} />` inside, unchanged; a state `routeFailed` makes the wrapper's ground About's
  (`resolveViewBackground` with the view `not-found`) while the sheet shows. `src/App.jsx` at 575 effective lines.
- `src/main.jsx`: the root boundary renders `<PageFailed ground>` with the dev build's stack as its child, as before.
  `src/index.css`: the old box rule (red border, tint, corner, monospace) goes; the stack's rule stays.
- `tests/components/lookSiteRouteErrorBox.test.js` (the box's old look, a rubric rule at the left) goes, replaced by
  `tests/components/pageFailed.test.jsx` (5 cases: both screens, both mounts, the words).
- MEASURED. (i) `/pricing` with the Pricing page's chunk refused: at 1440 and 768 the sheet's top 184 (the page not
  found's), width 666; at 390 top 98, width 390; About's painting and paper; title "This page could not be shown ·
  SettlementForge"; Reload `--blot-ink` `#AE8222`, Try again `#A08060`. (ii) `/about/what-this-is` with the header's
  module made to throw: the paper ground, no header; the sheet's top 135 at 1440 and 768 (width 666), 127 at 390
  (width 358); one button, Reload.
- BUDGETS, on a production build of this tree beside one of the base `903a632d4` (both RED ON THE BASE, the carried
  reds of X-7 point 2 (k); no ceiling edited): the first-paint static closure 1,312,279 to 1,313,183 B raw (+904),
  412,828 to 413,125 B gzip (+297), 345,913 to 346,089 B Brotli (+176); render-blocking CSS 21,807 to 21,648 B (-159).
  The same six cases of `tests/build/vendorPdfLazy.test.js` and `tests/build/firstPaintNonJs.test.js` red on both.
- Tests by name, green: pageFailed, appShellResilience, routeErrorTitleContract, mainStrictMode, featureErrorBoundary,
  notFoundPage.

### WORDS OF (n4), old beside new (commit `3b7ed7eb6`)

| screen | old | new |
|---|---|---|
| (i) the route's | This page could not be shown. / (no line) / Reload / Try again | This page could not be shown. / Reload the page to try again. / Reload / Try again |
| (ii) the whole site's | This page could not be shown. / Reload the page to try again. / (no button) | This page could not be shown. / Reload the page to try again. / Reload |

### (n4) AMENDED, by the chair's ruling of 13:11 UTC (code `68a5e70e1d0310cb2115fa1accfb4de44d01fe7f`, WORDS `66f06a7093098a6c94e474c500ad0f06bf18bf5f`)

- (n4) at `030a806da2ad` accepted. NO SECOND LINE on either screen: each is the heading, then the presses. The
  heading without its full stop: 'This page could not be shown'.
- Pins that follow: `tests/components/pageFailed.test.jsx` (the heading as control, no "Reload the page" on either
  screen); `tests/copy/wordsBuildC.pins.test.js` rows RULED-9 RT1 and RT3, re-aimed to `src/components/pageFailedCopy.js`
  (RT3 a cut row; both were red since (n4) moved the literals out of `src/main.jsx`, missed at the time);
  `tests/ui/rootCardProduction.test.jsx`.
- Red, not this lane's: `wordsBuildC.pins` RULED-4 DS4 (`CampaignImportPanel.jsx`), the string absent on the base and
  on the ninth merge.

| screen | old | new |
|---|---|---|
| both | This page could not be shown. | This page could not be shown |
| both | Reload the page to try again. | (cut) |

## UNIT (n5)

- `src/components/StaleDeployNotice.jsx`: the same fixed strip at the screen's foot, now `className="sf-stale-strip"`,
  the paper's tone `var(--sem-page-bg)` and the body's ink (was ink with cream words and a hairline); "Reload" Button
  `secondary` (the sepia blot; was `primary`, the gold); "Not now" the ghost in the strong ink (was cream). Every
  press, `STALE_DEPLOY_EVENT` and `isStaleDeployNoticeShown` unchanged.
- `src/styles/staleDeployNotice.css` (new, 4,848 B, not render-blocking: asked for by a dynamic import at the module's
  start, as Button asks for `blot.css`, so a stale tab holds it before the notice is raised): `--wash-strip-dt` and
  `--wash-strip` copied letter for letter from the generator's output (identical in all 14 wash files) and a
  `::before` of the paper masked by it above the strip's box: the footer strip's own torn head. Before the sheet
  arrives the top is straight.
- `tests/components/staleDeployNotice.test.jsx`: the strip's look; its mask held equal to
  `outline('about')`'s `--wash-strip` from `scripts/generate-wash-outlines.mjs`; the one word.
- MEASURED (the notice forced on over `/gallery` by serving its flag as true): at 1440 and 768 the strip's top 839,
  height 61 (a window 900 high); at 390 top 737, height 107; the torn top 35 px over the page, masked; Reload
  `--blot-ink` `#A08060`.

### WORDS OF (n5), old beside new (commit `8e7d7194a`)

| key | old | new |
|---|---|---|
| `STALE_DEPLOY_COPY.dismiss` | Dismiss | Not now |

## CHOICES MADE, FOR STRIKING

1. (n1) The page is a view of the shell (`not-found`), not a route: it has no path, so no table the sitemap or the
   prerender reads holds it, and the router's own result for an unknown address (`generate`, `notFound: true`) is
   unchanged, so every test that stubs the router is unchanged.
2. (n1) No canonical link and no `og:url` on the page (both removed if a page before had set them), rather than a
   canonical pointing at the typed address.
3. (n1) The gold main button is the shared Button's `primary` at size `lg` (as the Roadmap's main button): in that
   primitive `primary` is the gold blot and `gold` draws sepia.
4. (n1) The line stands in `.sg-prose` (16 px body), the button in `.sg-actions` under it; no kicker over the title.
5. STRUCK by X-18 point 1 (i), built (the curly one). Was: (n1) The apostrophes are the straight one, as the order says. MEASURED: of the lines of `src/copy/en.js` whose words
   hold an apostrophe, 40 write the curly one and 2 the straight one; the order's parenthesis was followed.
6. (n2) The page stands on the Gallery's own painting and working-width paper, and the header lights Gallery: the view
   is the Gallery's; the sheet inside is the reading sheet.
7. (n2) The tab names "Page not found" (the page's own heading), as (n1)'s does.
8. (n3) The wait for a stored session at the bare root goes with the member redirect: a member is sent to /home at
   once instead of after the session restores (no flash of Create first).
9. (n4) (i) A failed page stands on About's painting and paper outline (as the drawing), not on its own: the failed
   page's own wash sheet is in its chunk, which is often what failed, and without it there is no paper at all
   (measured: Pricing's veiled painting, no paper).
10. (n4) (i) The heading is the page's h1 (today an unstyled div), at the grammar's 36 px.
11. (n4) (ii) The sheet stands 15 percent of the screen's height below its top; its heading 28 to 36 px by width.
12. (n5) The strip's torn top is the footer strip's mask (`--wash-strip`), copied from the generator's output into a
    sheet of the notice's own, held equal by a test; "Not now" stays a ghost (plain words) in the strong ink.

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

3. (n2) The unknown collection's head: CURED by X-18 point 1 (g), above.

4. `tests/components/phoneChromeFloor.census.test.js`: three cases red ("the walk is live", "each surface matches
   its registry row", "no line the rendered walk would call PROSE": `src/components/settlements/SampleCard.jsx:67`).
   RED ON THE BASE `903a632d4` as well, measured in a scratch worktree; not this lane's.
5. (n3) `src/components/HomeLanding.jsx`'s header comment still says members are sent to /create.
7. `tests/copy/wordsBuildC.pins.test.js` RULED-4 DS4 (`src/components/settlements/CampaignImportPanel.jsx`): red on the
   base `903a632d4` and on the ninth merge; not this lane's.

6. (n4) (i) If the grammar's or the wash's style sheet cannot load (a stale deploy whose chunks are gone), the sheet
   stands unstyled on the veiled painting: the words and the presses still stand, the paper does not.

## NAME MEETINGS FOR THE JOINER

- `src/copy/en.js`: this lane adds the block `notFound` (before "Narrative drift modal") and removes
  `refusals.pageNotFound`; the word builders edit the same file.
- `src/App.jsx`, `src/AppViews.jsx`: CURES LOOK B 3 and CURES LOOK 4 may touch them. This lane: the route's view, the
  canonical effect, `routeSettled`; AppViews' not-found mount.
- `src/components/gallery/GalleryHubPage.jsx` (unit (n2)): GALLERY VISITOR 1.
- `src/main.jsx`, `src/index.css` (unit (n4)): the root boundary's screen and its old rule.

## THE TENTH MERGE, MERGED; THE PHONE'S SIDEWAYS SCROLL CURED (the chair's order of 17:57 UTC)

- All five units accepted (the chair, 13:26 UTC). THE TENTH MERGE `bee38c692d10f8d1583fa44f755318dc8404be5c`, which
  holds this lane's `e69720d2c`, merged into the lane (a merge, no conflict) at `bee38c692d10f8d1583fa44f755318dc8404be5c`.
- THE CURE (commit `69f5d5aca692d2db1adb52c551cd0eb23fb44260`): `/gallery/no-such-town` ("This settlement isn’t available", GALLERY VISITOR 1's page)
  scrolled sideways at 390 (scroll width 467). Found by hiding elements in turn: `div.page-wash.gv-gone__wash`, whose
  paper `::before` reaches the outline's side bands past a sheet that runs edge to edge at a phone, on a page whose
  `main` keeps the dossier's ground and does not clip. Cured in `src/styles/siteGrammar.css`, a section headed NOT
  FOUND 1 at its foot: `.sg.gv-gone { overflow-x: clip; }` (as siteWash.css's section 4 clips the side bands at a
  phone). `components/gallery/galleryVisit.css` untouched; no word changed.
- Also: the whole-site failure screen scrolled to 491 at 390 in a dev build, by its dev stack alone (a production build
  prints none); `src/index.css` `.root-error-boundary pre` wraps long addresses (`overflow-wrap: anywhere`).
- MEASURED after, scroll width equal to the screen's: `/gallery/no-such-town` at 390, 320, 768 and 1440; the page not
  found and the Gallery's unknown collection at 390 and 320; the route's failure screen and the whole-site screen at
  390 and 320.
- Tests by name on the merged tree, green (45): galleryNotOpenPage, notFoundPage, pageFailed, appShellResilience,
  galleryHubPage, galleryHubForm, staleDeployNotice, rootCardProduction.
- NAME MEETING: `src/styles/siteGrammar.css`, this lane's section at the foot (no other section's line changed).

## UNIT (n6), ORDERED AND NOT BEGUN (the chair's message of 18:04 UTC on 2026-12-16)

By the owner's word at 18:03 UTC ("the phone set your password also needs to be redesigned" / "and confirm email"), on
the accepted tip `0610630773e5c31d09280cd4570ea266d36ac62d`: `src/components/auth/SetNewPasswordPage.jsx`
(/set-new-password, 189 lines), `VerifyEmailPage.jsx` (/verify-email, 72) and `ConfirmEmailPage.jsx` (/confirm-email, 90)
take the new look at phone and desk, as the not-found family has it: their own paper sheet with the same headroom, height
by text; the title in Lora; fields as underlines (as the Account and the share settings draw them); the main button a
gold blot, a second action a sepia blot or a quiet ink link; "Show" a quiet word. FOUR LIMITS: (1) THE SIGN-IN POP-UP
DOES NOT MOVE BY A PIXEL: the three pages import `SignInSheet.jsx`, `sheetControls.jsx` (SheetInput, SheetButton,
SheetAlert) and `authUI.jsx` (FooterLink), all shared with the pop-up, so scope the new look to the three pages (for
example a class on each page's own root, or page-own controls) and picture the pop-up before and after; (2) NO WORD
CHANGES (propose any to the chair old beside new, do not build); (3) STYLE AND MARKUP ONLY: no line reading the link,
the recovery session, the password, the confirmation or a redirect changes; no test loosened, skipped or removed; (4)
EVERY STATE pictured at 320, 390 and desk, before and after: the set-password form empty, with Show, its error when the
two passwords differ, its success; the confirmation's checking, confirmed and did-not-confirm states (and the verify page).
Push on the lane, send the chair the sha with the picture list; it joins a merge only after the chair reads it whole and
the owner sees it. NOT BEGUN by NOT FOUND 1: its session stood at its context line when the order came (COMMON point 11).

## RESUME PLAN

UNITS (n1) TO (n5) ARE BUILT AND ACCEPTED; (n6) IS ORDERED AND NOT BEGUN (its section above is its brief). A successor ON ANOTHER ACCOUNT starts here alone. Fetch `lane/not-found-2026-12-16`; its tip
must be the sha this lane last reported to the chair (the units' table names each commit). `npm ci`. Read
COMMON-TWENTIETH.md and COMMON-TWENTY-FIRST.md on the record (`lane/chair-2026-11-08`), the chair's file from X-18,
the STYLE GUIDE, and the seating message in `seats/SEAT-NOT-FOUND-1.txt` and `prompts/START-NOT-FOUND-1.txt`. What
remains: build (n6) as its section above says, from the tip named there; and the chair's: its reading of (n4) and (n5) and their WORDS commits, any ruling on the CHOICES MADE, and the
next merge's sha by message, which is merged in (never a rebase), its gates run, and pushed by
`git push origin HEAD:refs/heads/lane/not-found-2026-12-16`, this file current at each push.
