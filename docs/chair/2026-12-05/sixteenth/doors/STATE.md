# DOORS 14 — state (opened 2026-12-08 15:55 UTC)

- Seat: DOORS 14, a builder of the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3). Branch `lane/doors-2026-12-06`. STATE: HEAD at seating `0d894f38670af5ec1799d3eddaca2b936d47c0fd` (`git rev-parse HEAD`, CONFIRMED). Plants number from D-35. Set up as COMMON-FOURTEENTH point 4 (`npm ci` exit 0; unshallowed; `review-fixes-2026-07-08` fetched).
- THE BROWSER: the repository's Playwright (1.60.0) asks for Chromium revision 1223; the container holds 1243 under `/opt/pw-browsers`. Every e2e run here points `PLAYWRIGHT_BROWSERS_PATH` at a scratch folder of links naming the installed build by the asked revision (`tools/e2e-five.sh` does it). Nothing installed, no configuration changed. The `mobile-safari` project (WebKit) cannot launch in this container: its rows read red by "Executable doesn't exist" on any tree, door or no door (only `regional-causality` has rows that do not skip there).
- TOOLS (committed beside this file, COMMON-SEVENTEENTH point 3): `tools/plant.mjs` (one plant, the arm run, the file restored and its sha256 checked); `tools/e2e-five.sh <outdir>` (the five specs and the helper's spec, each alone by the start file's command, the capture spec once more with its flag, its two public files copied aside and back); `tools/accountLoad.mjs` (Part 2's figures from `dist/`, the size gate's arithmetic).

## PART 1, THE FIVE SPECS BEHIND THE REALM'S DOOR — BUILT
MEASURED FIRST (each spec alone, `npx playwright test e2e/<spec> --trace off`, at 0d894f3867, the door closed). RED FIRST is this run:

| spec | Chromium on the closed door | what was red |
|---|---|---|
| `landing-realm-capture` | 2 skipped as it stands (it runs only with `CAPTURE_LANDING_REALM=1`); with its flag: 1 red | the capture: no "Set the rest aside", the page closed at the test's limit |
| `realm-herald-gate` | 4 red of 4 | every arm: the toolbar's campaign select / Layers never appears |
| `regional-causality` | 3 red, 1 green | the three that reach `/realm` or `/map`; "discovers and confirms suggested regional channels" stays in the Library and is green |
| `visual-polish` | 2 red, 5 green | both "(a) the Realm sidebar's locked gate" arms |
| `pinned-footer` | 1 red, 20 green | "/realm: the map shell ends above the band" (318). Its every-route `/realm` row is GREEN on the door page |

THE HELPER, `e2e/support/openDoors.js` (one file): `openDoors(page, names)` routes the test's own browser's request for `/src/lib/underDevelopment.js` on the dev server, fetches the dev server's own answer and serves it with the named entries struck from `CLOSED_DOORS` (the registry's own way to reopen a page). Nothing under `src/` changes for it; no build switch, environment variable, address, query or stored flag. It throws rather than open nothing: a name that is not a door, no name, or a registry that does not list the door once. Its own spec, `e2e/open-doors.spec.js` (6 arms): a page that names no door meets all four closed (the Realm shows the door; the page's own registry answers closed for all four); the Realm opened and no other; two named doors opened and the other two closed; the browser runs the dev server's own registry with exactly the named line struck, and the registry's bytes on disk are unchanged (sha256 before = after); it throws on an unknown name, no name, a missing entry, a missing list; its code reads no environment, storage, address, query, cookie or init script.

THE RE-CASTS (the diff adds lines only: one import, one `openDoors(page, [DOOR.REALM])` per arm that reaches the Realm, comments; no assertion dropped or loosened): `realm-herald-gate` (a `beforeEach` in its describe: all four arms reach `/realm`); `regional-causality` (the three arms that reach `/realm` or `/map`; the Library arm names no door); `visual-polish` (the two (a) arms); `pinned-footer` (row 318 only; its every-route `/realm` row names no door and measures `/realm` as a visitor meets it, the door closed: OFFERED to the chair whether that row should instead measure the Realm page); `landing-realm-capture` (before its `goto('/realm')`).

GREEN (each alone, Chromium; CONFIRMED): `open-doors` 6 of 6; `landing-realm-capture` 1 of 1 with its flag (it wrote its two public files as it always does; both copied back, sha256 equal to the committed ones); `realm-herald-gate` 4 of 4; `regional-causality` 4 of 4 (its 4 `mobile-safari` rows red for want of WebKit, as above); `visual-polish` 7 of 7; `pinned-footer` 21 of 21.

| plant | fault | red |
|---|---|---|
| D-35 | the helper opens nothing (serves the dev server's answer unchanged) | every re-cast arm: 10 of 10 (pinned-footer 1, herald-gate 4, regional-causality 3, visual-polish 2) and the capture with its flag 1 of 1 (exits 1 and 1). The tool printed "NOT caught" because its wrapper exited 0 when both runs were red, which inverts the tool's reading: named, the arms' own exits are the receipt |
| D-36 | the helper opens every door, not only the named | the helper's spec 4 of 6: the Realm and no other; two named and two closed; the served registry; it opens nothing silently. The two that must stay green did |
Each restored byte for byte (sha256 `02819b6a3a0f…` before = after, CONFIRMED by the tool).

GATES OF PART 1 (the files that read `e2e/` or the door, by name; CONFIRMED): 13 files, 178 of 178: `tests/lint/deadCodeDisposition.walker`, `settlementMapSurfaceAllowlist.walker`, `chainPrintSites.walker`, `domainStrictBaseline`, `sourceCitationIntegrity.walker`, `tests/build/ciGateHardening`, `engineGenerateBodyCap`, `tests/docs/enforcedByExists`, `tests/components/pinnedFooter`, `landingFooterMigration`, `underDevelopmentDoors`, `doorMounts.walker`, `tests/ui/homeLanding`.

## PART 3, THE DESIGN SUITE'S RED (T-4 (c)) — BUILT
MEASURED: the kill list (`tests/design/deepCraftKillList.test.js`, read whole) counts LINES matching `borderRadius` (a zero value excepted) in `.js`/`.jsx` files under `src/components`; it reads no stylesheet. So the theme's token on a script line (`borderRadius: R.sm`, 4) is still counted. The theme's same token as a CSS custom property, `--radius-sm` (4 px, `design/tokens.js` `radius.sm`, set on the root at boot by `emitCssTokens()` in `src/main.jsx`), is not. RED FIRST, at 0d894f3867 in a detached worktree outside the tree: `borderRadius` 83 against 82 (CONFIRMED).
THE CURE: the inline `borderRadius: 4` is struck from the door's panel, and the door imports its own stylesheet, `src/styles/underDevelopment.css` (new; the precedent is `SurveyorTextIntentShell.jsx` importing `styles/surveyorChat.css`): `[data-under-development] { border-radius: var(--radius-sm); }`. THE SAME CORNER: 4 px either way, now from the theme's token. NAMED for the chair: the corner still exists; it now stands where the kill list does not read. The door's exact-import arm reads `from '…'` only, so a side-effect import is not on its list; it is unchanged and green.
GREEN: `tests/design` whole, 18 files, 243 of 243; with the door's two test files and the four lint files that read stylesheets (`launchPillHostWrap.walker`, `observedShapeSentinel`, `shippedAssetLicence`, `bottomAnchoredChrome.walker`): 24 files, 345 of 345 (CONFIRMED).

| plant | fault | red |
|---|---|---|
| D-39 | the literal back (`borderRadius: 4,` on the panel) | the kill list 1 (83 against 82); restored, sha256 `a9a5ab690470…` equal |

## PART 2, THE ACCOUNT PAGE'S LOAD (T-4 (a); RULED BY THE CHAIR'S T-14) — BUILT
MEASURED: the three listing and revoking calls live in `src/lib/galleryUnlisted.js`, which imports only `./supabase.js`; `unshareMap` lives in `src/lib/gallery.js` and uses its `track`/`EVENTS`. TAKEN: THE FALLBACK (accepted, T-14 (1)). `unshareMap` stays where it is and is imported when the person first confirms a removal (`await import('../../lib/gallery.js')` inside the act's own `try`). Why, in one line: the take-down's component test doubles `unshareMap` only on `gallery.js` (its double of `galleryUnlisted.js` carries no `unshareMap`), so a call read from any leaf would leave that test red; under the fallback the test's double still answers the lazy import. No other importer changed; `gallery.js` and `galleryUnlisted.js` are not changed.

THE SOURCE ARM (`tests/build/accountGalleryLazy.test.js`, new): no static path from `src/components/AccountPage.jsx` to `src/lib/gallery.js` (its walk is shown live: it reaches the take-down and `galleryUnlisted.js`). RED FIRST at 0d894f3867: AccountPage → AccountDataPrivacySection → AccountShareTakeDown → gallery.js (CONFIRMED); green on the cure.

THE ONE ARM RE-CAST (T-14 (2); `tests/components/accountShareTakeDown.test.jsx`, "the section mounts it beside the bulk delete, and it imports nothing of the closed features"; nothing else in the file changes). OLD: the exact static list `'../../copy/accountShares.js', '../../design/proseScale.js', '../../hooks/useIsMobile.js', '../../lib/gallery.js', '../../lib/galleryUnlisted.js', '../primitives/Button.jsx', '../theme.js', 'react'`. NEW: the same list without `'../../lib/gallery.js'`, then `src.match(/import\('\.\.\/\.\.\/lib\/gallery\.js'\)/g)` has length 1, then (anchored on it) no `from '../../lib/gallery.js'`. RED on the source at 0d894f3867 (the base's take-down beside the re-cast test, in a detached worktree outside the tree: that arm red, the other 10 green; CONFIRMED); green on the cure.

THE FAILED IMPORT (T-14 (3); `tests/components/accountShareTakeDownImport.test.jsx`, new, one arm). MEASURED FIRST on the cure: the import stands inside the same `try` as the call, so a rejected import lands in the same `catch` as a failed call. The arm, its double of `gallery.js` refusing the first load: the take-down's own sentence (`removeFailed`, "Could not remove it. Try again."; no new sentence), the row and its question stay, the status line says nothing, no call is made (`unshareMap`, `revokeMapUnlisted`); the second try loads, calls `unshareMap('m-1')` once, says "Removed from the gallery." and drops the row. Green on the cure: it was already handled, so no red first is owed; the plant stands in.

THE BUILD (T-14 (4); ONE build, `npm run build -- --manifest`, exit 0; `tools/accountLoad.mjs`). By the build's own manifest: the Account page's chunk (`_AccountPage-yqVYvSFy.js`) reaches 40 entries by static `imports`, and the gallery's chunk (`_gallery-DwGEOxr3.js`) is not among them; it is among the page's `dynamicImports`. The chunk holding `gallery.js` is `gallery-DwGEOxr3.js`, read from the build itself: the Account page's lazy import whose module namespace carries `unshareMap`. (A local build has no backend address, so the call bodies are folded away and their names are not in the build; the arm reads the namespace, not the names.) The Account page does not fetch it at rest: it is not in the page's static closure, and only `import()` names it. The build arm (VERIFY_DIST=1): the Account page's static closure names none of the six (`gallery`, `galleryVeil`, `coherence-lazy`, `fortune-law`, `fortune-merits`, `ageBands`), all six are still in the build, exactly one lazy import of the page holds `gallery.js`, and the static closure does not hold it. 2 of 2 with `accountImportLazy` beside it.

FIGURES (the size gate's arithmetic: raw, gzip level 9, Brotli quality 11, per file summed; nothing re-recorded, no ceiling moved):

| | before: DOORS 11, HEAD 5a376f3c1 | after: this tree (2606a29d52 + Part 2) | named |
|---|---|---|---|
| opening the Account page, beyond first paint | 36 files, 2,827,338 / 788,875 / 635,741 | 32 files, 2,402,909 / 638,125 / 509,731 | −4 files, −424,429 raw / −150,750 gzip / −126,010 Brotli |
| the Account page's own chunk | 132,364 / 37,322 / 31,585 | 132,610 / 37,403 / 31,723 | +246 / +81 / +138 (the lazy import's preload wrapper) |
| FIRST PAINT, raw | 1,219,435 | 1,219,587 | +152 |
| FIRST PAINT, gzip | 390,200 | 390,223 | +23 |
| FIRST PAINT, Brotli | 327,194 | 327,211 | +17 |
First paint is 8 files on both. Against DOORS 2's tip before the take-down (32 files, 2,399,276 / 637,059 / 508,851) the load is +3,633 raw / +1,066 gzip / +880 Brotli, the take-down itself. NAMED, not traced file by file: first paint moved by +152 raw between 5a376f3c1 and this tree. That span holds this seat's three parts and DOORS 11's last commits (the entry carries the lazy chunks' hashed names and their preload lists; the door now has a stylesheet of its own). The size gate's four reds stand as DOORS 11 found them (the base's). Not re-run whole here (the joiner's).

| plant | fault | red |
|---|---|---|
| D-37 | the static import back in the take-down | the source arm 1; restored, sha256 `02a0e706caab…` equal |
| D-38 | the built Account chunk given a static `import"./gallery-DwGEOxr3.js"` | the build arm 1 (six named); restored, sha256 `12c40718814b…` equal |
| D-40 | the static import back in the take-down | the re-cast arm 1 (10 others green); restored, sha256 equal |
| D-41 | the rejection swallowed (`.catch(() => ({ unshareMap: async () => {} }))`) | the failed-import arm 1; restored, sha256 equal |

GATES OF PART 2 (by name; CONFIRMED): 16 files, 94 passed, 1 skipped (the build arm without VERIFY_DIST, run green with it): `tests/build/accountGalleryLazy`, `accountImportLazy`; `tests/components/accountShareTakeDown`, `accountShareTakeDownImport`; `tests/lib/accountShareCalls`; `tests/security/accountShareEnd.pglite`; `tests/lint/premiumGateSingleSource`, `negativeAssertionAnchor.walker` (it first caught one bare negative in the new build arm, anchored on its line), `mutationCoverageManifest`; `tests/store/phantomQuota`; `tests/ui/accountDataPrivacySection`, `accountPage.deleteAllCampaigns`, `accountPage.deleteAllScrub`, `accountPage.deleteAllSettlements`, `accountPage.smoke`, `accountW4d`.

## T-17, THE DOOR WALKER LEAVES THE EACH-FAMILY PARK — BUILT
THE CURE (the lighting walker's own prescription; `tests/components/doorMounts.walker.test.js` only). OLD: `test.each(Object.entries(MOUNTS))('door %s has its mount: it asks the registry and mounts the door', (door, files) => …)`, two `expect`s per file. NEW: one plain test, its callback with no parameter, `'every door has its mount: it asks the registry and mounts the door'`, looping over `MOUNTS` and gathering per-door problems: `door <name>: <file> does not ask doorClosed(DOOR.<KEY>)`, `door <name>: <file> does not mount the door`, and, newly, `door <name>: no mount file listed` (the `each` passed an empty list in silence). Then `checked` equals every listed file, and `problems` equals `[]`. The file reads 9 tests where it read 12: the four `each` instances are one test now, which is the cost the prescription names. Green 9 of 9 (CONFIRMED).

| plant | fault | red |
|---|---|---|
| D-42 | the share-maps mount line removed (`<UnderDevelopment door={DOOR.SHARE_MAPS} />` → `null` in `GalleryPage.jsx`) | 1: "door share-maps: src/components/GalleryPage.jsx does not mount the door" |
| D-43 | a file dropped from one door's list (`[DOOR.SHARE_CAMPAIGN]: []`) | 1: "door share-campaign: no mount file listed" |
Each restored byte for byte (sha256 checked by the tool).
THE LIGHTING WALKER, BEFORE AND AFTER (`tests/lint/sovereigntyLightingContract.walker.test.js` whole, each run once; BEFORE at b5d9a7860b in a detached worktree outside the tree, AFTER at 1e3593a5bb; CONFIRMED): BEFORE 2 red of 34: "THE EACH-FAMILY PARK DEBT ONLY SHRINKS" reads 107 against its ceiling 106, and the census. AFTER 1 red of 34: the park arm GREEN (106 or under, the ceiling not moved), the census red. NAMED, NOT MOVED: (1) on the joined tree the draw lane's `tests/store/customContentDrawRuntime.test.js` still parks; it is not on this branch, so this tip reads within the ceiling without it and the join will read one over (107 by this arithmetic, inferred, not run). (2) THE CENSUS: the arm stops at its first figure, the estate's file count: 4100 against the stored 3996 both BEFORE and AFTER (a re-cast adds no file). `parked` falls by one and `credited` rises by one (INFERRED from the park arm's move; the arm did not reach those figures). Nothing re-pinned, no ceiling touched: the census is the owner's figure.

## THE FINAL RUN (`sh docs/chair/2026-12-05/sixteenth/doors/tools/e2e-five.sh`, at b5d9a7860b with all three parts; CONFIRMED)
`open-doors` 6 of 6; `landing-realm-capture` 2 skipped as it stands, 1 of 1 with its flag (its public files restored, sha256 equal); `realm-herald-gate` 4 of 4; `regional-causality` Chromium 4 of 4 (its 4 `mobile-safari` rows red: no WebKit in this container); `visual-polish` 7 of 7; `pinned-footer` 21 of 21.

## CLOSED: DOORS 14 BUILT 1e3593a5bb (2026-12-08)
Parts 1, 2 and 3 and the chair's T-14 and T-17 built; nothing left to build on this lane by this start file. Offered to the chair: whether `pinned-footer`'s every-route `/realm` row should measure the Realm page (today it names no door and measures the door page a visitor meets). Not run here, as T-2 rules: the whole directories, the size gate whole tip beside base (the joiner's).

# DOORS 11 — state (opened 2026-12-06 22:41 UTC)

- Seat: DOORS 11, a builder of the sixteenth chair, taking over from DOORS 6. Branch `lane/doors-2026-12-06`. HEAD at seating d7ab90d9456ecf96efc04c562077362b9f15653b (the local branch fast-forwarded from d7cff3c6d4 to the remote's d7ab90d945; CONFIRMED). Opened 2026-12-06 22:41 UTC. Plants numbered on from D-30 (D-31 onward).

## PART 1, THE ANCHOR WALKER — BUILT
The walker `tests/lint/negativeAssertionAnchor.walker.test.js` is not changed (its logic read whole; its frozen roster between lines 205 and 769 is a data literal, checked by search to hold no row for the file). The four sites in `tests/components/doorMounts.walker.test.js` are anchored by a positive assertion on the same source in the same arm, with a one-line `// anchored:` marker above each negative. Both files green together, 21 of 21 (CONFIRMED).

| site | anchor (the same source read live) | plant | fault | red |
|---|---|---|---|---|
| the registry imports nothing | the registry's one question, its body whole (`export function doorClosed(name) { return CLOSED_DOORS.includes(name);`) | D-31 | the registry imports a module | 1 arm ("the registry is code") |
| the registry reads no environment, global, address or storage | the same | D-32 | the registry reads a global | 1 arm (the same) |
| the outlines import nothing | both of the outline file's exports, in order | D-33 | the outlines import a module | 1 arm ("the lettering's outlines are data") |
| the shell has no eager import of the door | the arm's own positive one line up (the lazy import) | D-34 | the shell takes the door eagerly | 1 arm ("the eager shell takes the door lazily") |
Each plant made in place, the walker run alone, the file restored byte for byte (sha256 before = after, CONFIRMED by the plant script).

## PART 2, THE SIZE GATE — MEASURED (nothing re-recorded, no ceiling moved)
WHY 14 ARMS SKIPPED: each is `it.skipIf(!requireDistRead)`, run only with `VERIFY_DIST=1` after a build (the file's stale-dist policy: presence, size and budget arms read the fresh build only). Run here after `npm run build` at 5a376f3c1 with `VERIFY_DIST=1`: 55 arms, 0 skipped, 51 passed, 4 red. The same four are red on the base build (d7cff3c6d4) and on DOORS 2's tip (0c700b19c6), each built here in a detached worktree outside the tree and run by the same command (CONFIRMED). None names a file this lane touched.

| red arm | base d7cff3c6d4 | DOORS 2 tip 0c700b19c6 | HEAD 5a376f3c1 | ceiling (unchanged) |
|---|---|---|---|---|
| the engine chunk's size | 939,443 | 939,443 | 939,443 | under 909,928 |
| first paint, raw | 1,219,003 | 1,219,536 | 1,219,435 | 1,175,492 |
| first paint, gzip | 390,005 | 390,218 | 390,200 | 373,999 |
| first paint, Brotli | 327,047 | 327,089 | 327,194 | 313,994 |
First paint is 8 files on all three builds. NAMED, base to HEAD: raw +432, gzip +195, Brotli +147 (the entry carries the hashed names of the lazy chunks it points at, and the door's chunk name). DOORS 2 recorded 1,219,476 / 390,208 / 327,144 at 16cd433dd against 1,219,476 / 390,211 / 327,004 at 1cdf61283b; those builds are not this seat's and are not re-measured here.

THE ACCOUNT PAGE'S CHUNK (`AccountPage-*.js`, the same arithmetic: raw, gzip level 9, Brotli quality 11), and what opening the Account page fetches beyond first paint (its static closure less the first-paint closure):

| build | chunk raw / gzip / Brotli | beyond first paint: files, raw / gzip / Brotli |
|---|---|---|
| base d7cff3c6d4 | 127,686 / 35,960 / 30,395 | 31 files, 2,396,631 / 636,172 / 507,859 |
| DOORS 2 tip 0c700b19c6 | 129,279 / 36,403 / 30,840 | 32 files, 2,399,276 / 637,059 / 508,851 |
| HEAD 5a376f3c1 | 132,364 / 37,322 / 31,585 | 36 files, 2,827,338 / 788,875 / 635,741 |
NAMED, DOORS 2 tip to HEAD (DOORS 6's take-down): the chunk +3,085 raw / +919 gzip / +745 Brotli; beyond first paint +428,062 raw / +151,816 gzip / +126,890 Brotli. The static import of `src/lib/gallery.js` brings six chunks onto the Account page's load (`gallery`, `galleryVeil`, `coherence-lazy`, `fortune-law`, `fortune-merits`, `ageBands`) and folds `galleryUnlisted` and `civility` into them. No test holds a ceiling on this figure (none read red); it is the chair's to rule whether the take-down takes `gallery.js` lazily. Not changed by this seat (the take-down is ACCEPTED AS BUILT).

- A SLIP, NAMED: a check of the Account page's build tests was started as `vitest run $(grep ...)` whose search matched no file, so it ran with no path (the whole suite) for about twelve minutes beside a push; it was stopped by hand (23:04 UTC), wrote nothing, and its result was not read or used. The check was then run by name: `tests/build/accountImportLazy.test.js` with `VERIFY_DIST=1`, 2 of 2 (CONFIRMED).

## PART 5, THE RE-CASTS — BUILT
Both folders run whole at 5a376f3c1 (only comments changed in `src/` since the base), each to its own JSON file: `tests/hooks` 13 files, 65 of 65, no red; `tests/ui` 184 files, 1,287 passed, 2 red.

| file | arm | why red | re-cast |
|---|---|---|---|
| `tests/ui/compendiumCatDeepLink.test.jsx` | "opens the custom workspace on the named bucket" | the custom content page is behind its door (no search field) | a module double by `tests/helpers/openDoors.js` opening `DOOR.CUSTOM_CONTENT` only; every assertion held; 2 of 2 green (CONFIRMED) |
| `tests/ui/safetyReaderBytes.test.jsx` | "each town's every reader surface hashes as pinned" | red alike on the base d7cff3c6d4, run there in a detached worktree (1 failed, 1 passed): the base's, reaches no door | none (not this lane's) |
DOORS 1's likely list (`tests/ui/compendium*`, `tests/ui/customContentRestore`, `tests/hooks/*Gallery*`) is green as it stands: none of those reaches a closed branch.

## PART 7, THE GATES — PARTIAL; PAUSED BY THE OWNER'S ORDER (2026-12-06 23:33 UTC, relayed by the chair: weekly usage at 95%)
| gate | result |
|---|---|
| own tests (mounts walker with the anchor walker; notices page, shipped-asset licence, the section's test; the re-cast file) | 21 of 21; 46 of 46; 2 of 2 (CONFIRMED) |
| `tests/hooks` whole | 13 files, 65 of 65 (CONFIRMED) |
| `tests/ui` whole | 184 files, 1,287 passed, 2 red before the re-cast: `compendiumCatDeepLink` (re-cast, now green) and `safetyReaderBytes` (red on the base) |
| `tests/lint` whole | 240 files, 3,455 passed, 18 red, in 8 files: `ledgerCitationIntegrity` (needs the local `review-fixes-2026-07-08` ref, absent in this checkout), `proseComposed.walker`, `proseCorpusBytes`, `proseWiringCensus.walker`, `siteCoherenceRatchet`, `sovereigntyLightingContract.walker`, `tuningRegister.walker`, `writerReach.walker`. None names a file this lane touched; `negativeAssertionAnchor.walker` is GREEN. Whether each is the base's was NOT run here (UNVERIFIED) |
| the build with its size gate | build exit 0; `vendorPdfLazy` with `VERIFY_DIST=1` 51 of 55, the base's four reds (Part 2); `accountImportLazy` 2 of 2 |
| the push hooks (type ratchet, domain strict, whole lint) | passed for 26ed3c53a and d3f002873 |
| `tests/components` whole | STARTED, KILLED at the pause (not read) |
| `tests/security` whole | NOT RUN |

## LEFT, IN ORDER (to resume)
1. PART 6 whole, NOT STARTED: the one shared spec-side helper under `e2e/` (a Playwright route serving `src/lib/underDevelopment.js` to the page with the door's name removed; dev server only), shown red first, then the five specs (`e2e/landing-realm-capture.spec.js`, `e2e/realm-herald-gate.spec.js`, `e2e/regional-causality.spec.js`, `e2e/visual-polish.spec.js`, `e2e/pinned-footer.spec.js`) each run alone: `npx playwright test e2e/<spec> --trace off`.
2. PART 7's rest: `sh scripts/gate-tail.sh npx vitest run tests/components --reporter=json --outputFile=<scratch>/comp.json`; the same for `tests/security`; the eight `tests/lint` reds each run on the base d7cff3c6d4 in a detached worktree outside the tree (`git worktree add --detach <scratch>/wt d7cff3c6d4`, node_modules linked) to place them.
3. The chair's ruling asked by Part 2: whether the take-down takes `src/lib/gallery.js` lazily (+428,062 raw on the Account page's load).

## PART 3, THE TWO STALE COMMENTS — BUILT
`src/components/account/AccountDataPrivacySection.jsx` read whole; comments only: the header's bullet now says "Shared maps and campaigns" (each listed or linked map and campaign, by title, kind and state, one control per share, remove from the gallery or end the link, each behind a confirm step); the mount comment says a listing is removed and a party link ended, and that nothing renders when nothing is shared. No code line changed (`git diff` shows comment lines only).

## PART 4, THE NOTICE — BUILT
Both files read whole first (the long table rows of §1.2, §3.2, §3.3 and §6 in the page checked against the Markdown's by the page test, not line by line). One row added to §2's table in each, after Nunito, in the other rows' four columns: IM FELL English SC; none served, the closed pages' two words drawn as one vector path (`src/components/doorLetteringOutline.js`) set in this face, version 3.00; SIL Open Font License 1.1; `Copyright (c) 2007 Igino Marini, with Reserved Font Name "IM FELL English SC".`, said to be read from the npm package `@fontsource/im-fell-english-sc` 5.3.1 and not from a font file here, the credit standing in `public/fonts/OFL.txt` (the same line, byte for byte). No font file added or changed; no link added (the page keeps its one href). `tests/build/thirdPartyNoticesPage.test.js`, `tests/lint/shippedAssetLicence.test.js`, `tests/ui/accountDataPrivacySection.test.jsx`: 46 of 46 (CONFIRMED).

# DOORS 6 — state (opened 2026-12-06 21:53 UTC)

- Seat: DOORS 6, a builder of the sixteenth chair, taking over from DOORS 2. Branch `lane/doors-2026-12-06`. HEAD at seating 0c700b19c63252ded1308a8de22cd49d40c1a824 (holds 667e0e2ba0, CONFIRMED). Opened 2026-12-06 21:53 UTC. Plants numbered on from D-17 (D-18 onward).

## THE CHAIN'S VERIFICATION — CONFIRMED (executed in pglite, each function as its latest definition stands)
| what | latest definition | executed result |
|---|---|---|
| `revoke_map_unlisted(target_id)` | 168 | owner: visibility 'public', slug cleared, is_public untouched; the by-slug read answers nothing; the owner's link list omits it; name and map data untouched. Another person and a visitor: refused, nothing changes |
| `unpublish_map(target_id)` | 059 | owner: is_public false; `list_gallery_maps` (148) omits the row; everything else untouched. Another person and a visitor: refused, nothing changes |
| one row listed AND linked | `share_map_unlisted` (168) then `publish_map` (148) | YES: publish_map leaves visibility and the slug as they were. Each call then ends only its own share, so such a row gets both controls |
| the listed read (saved_maps, is_public = true) | policy "Users read own maps" (002, the only SELECT policy) | owner: own rows; another person filtering by the owner's id: none; a visitor: none |
The chair's reading AGREES with the chain on every point.

## PART 1, THE TAKE-DOWN COMPLETED — BUILT (63e68bb35)
- `src/lib/galleryUnlisted.js`: `revokeMapUnlisted(id)` (one call, `revoke_map_unlisted`, the id alone); `fetchMyListedMaps(userId)` (the person's own `saved_maps` rows with `is_public = true`: id, name, share_kind, published_at, no more; throws on a failure); `fetchMyUnlistedMaps({ throwOnError })` (default unchanged).
- `AccountShareTakeDown.jsx`: one row per map, listed ones first, by title, kind and state; one control per share; a row both listed and linked has both. Confirm in place after the Account page's deletion pattern (the bordered panel, the question, the act's button, Cancel); focus goes to Cancel. Done line in a `role="status"` `aria-live="polite"` region. Nothing renders with no person, while reading, or with nothing shared (after the last share is ended the heading stays with its done line until the page is left). Rotation and its strings are gone.
- Tests: `tests/components/accountShareTakeDown.test.jsx` 11 of 11; `tests/lib/accountShareCalls.test.js` 4 of 4; `tests/security/accountShareEnd.pglite.test.js` 8 of 8 (its mutation-manifest row added: rationale, pglite-executed). Every negative assertion anchored.

| plant | fault | red |
|---|---|---|
| D-18 | the control calls the act at once | component 4 |
| D-19 | "End link" calls the gallery removal | component 2 |
| D-20 | a failure drops the row | component 1 |
| D-21 | the listed read left out | component 7 |
| D-22 | the link shown beside the title | component 5 |
| D-23 | a failed read shown as nothing shared | component 1 |
| D-24 | Cancel makes the call | component 1 |
| D-25 | the done line not said | component 3 |
| D-26 | the listed read selects every column | lib 1 |
| D-27 | the end call sends more than the id | lib 1 |
| D-28 | the read policy without its owner predicate | chain 1 |
| D-29 | `revoke_map_unlisted` without its owner check | chain 1 |
| D-30 | `unpublish_map` ends the link as well | chain 1 |
Each restored byte for byte (sha256 checked by the plant script). D-24 was first planted inside a callback that never saw the open step (green: a dead plant, not a pass) and re-planted on the Cancel button. The component plants were re-run at the final component (sha256 ecfafcfbb90d…).

| copy key (`src/copy/accountShares.js`) | words |
|---|---|
| heading | Shared maps and campaigns |
| kindMap / kindCampaign | Map / Campaign |
| stateListed / stateLinked | In the gallery / Party link |
| untitled | Untitled map |
| removeControl / endControl | Remove from the gallery / End link |
| removeQuestion(name) / endQuestion(name) | Remove {name} from the gallery? / End the party link to {name}? |
| confirmNote | It cannot be shared again while sharing is under development. |
| removeConfirm / endConfirm / cancel | Remove / End link / Cancel |
| working | Working… |
| removed / ended | Removed from the gallery. / Link ended. |
| removeFailed / endFailed | Could not remove it. Try again. / Could not end the link. Try again. |
| loadFailed / retry | Could not load your shared maps. / Try again |
| controlLabel(control, name) | "{control}: {name}" (each control's accessible name) |

- LEFT IN THE SECTION FILE: `AccountDataPrivacySection.jsx`'s header line and its mount comment still say the take-down "rotates the link" / "Party links" (comments only; the file is not changed by this seat).
- NAMED, NOT MINE: `tests/lint/negativeAssertionAnchor.walker.test.js` is red on `tests/components/doorMounts.walker.test.js` (4 un-anchored sites, DOORS 1's, on the branch at seating).

## PART 2, THE PICTURES — BUILT (7a30a1e39)
`pictures/account-shares-desk.jpg` (1440 by 900, 273 KB), `account-shares-phone.jpg` (390 by 844, 128 KB), `account-shares-confirm-desk.jpg` (273 KB), `account-shares-confirm-phone.jpg` (128 KB): device scale 2, the e2e's configured dev server (port 5174, mode e2e), every Supabase route stubbed, a stubbed session; one listed campaign ("The Ashen March") and one party link ("Saltreach"); the confirm step opened on the campaign. Read in the browser: the section's text exactly as the table above; no page error; page width equal to the viewport at both sizes (no horizontal scroll). The pale box at the left edge and the "flags" chip are the dev server's own furniture, there before the Data tab is opened.

## PART 3, THE NOTICE — NOT DONE (measured)
`THIRD-PARTY-NOTICES.md` is 47,729 bytes and `public/third-party-notices.html` 62,667 bytes; each must be read whole before it is changed, which this seat's remaining context could not hold beside the gates. Left whole for the next seat: the face's row in §2 of both, in the form of the other faces; the credit already stands in `public/fonts/OFL.txt`.

## THE GATES (CONFIRMED, each run to its own file through `scripts/gate-tail.sh`)
| gate | result |
|---|---|
| own tests (component, lib, chain) | 23 of 23 |
| G3, the Account page's twelve files | 131 of 131 (unchanged) |
| `tests/security` whole | 206 files passed, 1 skipped; 2,634 tests passed, 1 skipped |
| eslint, touched files | 0 problems |
| `typecheck:ratchet` | OK, 167 of ceiling 167 |
| push hooks for ef8d818cc (type ratchet, domain strict, whole lint) | passed |
| `tests/lint/mutationCoverageManifest.test.js` | 10 of 10 (the new row) |
| `tests/lint/negativeAssertionAnchor.walker.test.js` | red on DOORS 1's `doorMounts.walker.test.js` only (4 sites); this seat's files anchored |
| `npm run build` | exit 0 |
| `tests/build/vendorPdfLazy.test.js` (the size gate) | exit 0: 41 passed, 14 skipped. DOORS 2 recorded four reds there on the base; why 14 arms skipped on this run was NOT read: the first-paint figures are NOT CONFIRMED by this seat and nothing was re-recorded |
| a whole `tests/security` run collided with a scratch run (memory); its result above was read after both ended | |

## STOPPED AT THE CONTEXT LINE (2026-12-06 22:31 UTC) — what is left, in order
1. Part 3, the notice row (above).
2. The size gate: read why 14 arms skip, and measure the first-paint figures against DOORS 2's (the take-down now imports `lib/gallery.js` for `unshareMap`).
3. The section file's two stale comments (`AccountDataPrivacySection.jsx`: "rotates the link", "Party links").
4. Not this seat's, as the chair listed: the re-casts of `tests/ui` and `tests/hooks`, the end-to-end helper and its five specs, the whole-suite gates; DOORS 1's four un-anchored negatives.
- Findings on what a share serves and on deleting a campaign: sent by the final message only.

# DOORS 2 — state (opened 2026-12-06 21:30 UTC)

- Seat: DOORS 2, a builder of the sixteenth chair, taking over from DOORS 1. Branch `lane/doors-2026-12-06`. HEAD at seating 1cdf61283be4c006ddfda19b86e7abfecc80a4c4 (holds 1cdf61283b, CONFIRMED). Opened 2026-12-06 21:30 UTC.

## PART A, THE LETTERING — BUILT (16cd433dd, pushed)
- The chair's file `under-development.svg` (lane/chair-2026-11-08 at 2eae2ff185), sha256 `2b877d1a4b3c3866decb68833a9970f3374c8ce7e04cba8390e01504cc3d4f97`, 29,409 bytes, viewBox `0 0 18036 1474`, one path of 29,263 characters, copied verbatim into `src/components/doorLetteringOutline.js` (data only; its one importer is the door, held by a walker arm).
- `DoorLettering` draws one `<svg role="img">` named by its own `<title>` (the copy key `doors.underDevelopment`) through `aria-labelledby`, `fill="currentColor"`, no `aria-label`, no text beside it. THE LOOK: the theme's GOLD, flat; 520 px at a desk, 300 px on a phone (the app's own phone flag, `useIsMobile`), `max-width: 100%`; a 1 px hairline above and below, 64 per cent wide, fading out at both ends, 26 px / 15 px from the lettering. The panel of INK stands as DOORS 1 left it.
- THE DOOR'S OWN TESTS: every arm green as it was, ONE selector excepted and NAMED: "shows the two words and nothing else" listed `svg` among forbidden elements; it now forbids `a, button, input, form, img` and holds EXACTLY ONE svg, the lettering's, with exactly a title and one path (no weaker). The walker's exact import list of the door gains `react`, `../hooks/useIsMobile.js`, `./doorLetteringOutline.js`. New arms: "the drawn lettering carries the accessible name, once" (doors test); "the lettering's outlines are data, imported by the door alone" (walker).
- FIRST PAINT (`tests/build/vendorPdfLazy.test.js`'s closure, measured by the same arithmetic on both builds): raw 1,219,476 -> 1,219,476; gzip 390,211 -> 390,208; Brotli 327,004 -> 327,144 (the entry carries the door chunk's hashed name; the outlines ride only `UnderDevelopment-*.js`). NOT re-recorded. The test's four reds (the engine chunk's size; the raw, gzip and Brotli budgets 1,175,492 / 373,999 / 313,994) are red alike on the base build at 1cdf61283b: the base's, not this lane's.
- THE LICENCE NOTE: the repository credits a face in `public/fonts/OFL.txt` (copyright line, Reserved Font Name, the licence body) and in THIRD-PARTY-NOTICES.md §2 with its served mirror. A section "A FACE DRAWN AS OUTLINES, NOT SERVED" was added to `public/fonts/OFL.txt` (the copyright line with the Reserved Font Name, the licence's own sentence on documents). THIRD-PARTY-NOTICES.md §2 and `public/third-party-notices.html` were NOT changed (each over 45 KB, not read whole in this seat): offered to the chair.

- THE CHAIR'S ADDITION (fits its container), CONFIRMED with no code change: the lettering is `width: 520/300 px; max-width: 100%`, the hairlines 64 per cent of it. In a 330 px box at 1440 by 900 (`pictures/door-in-330px-box-desk.jpg`, the door's panel moved into the box on the local preview): panel 330 px, lettering 298 by 24 px with 16 px either side, one line, hairlines 191 px, no overflow in the panel, no horizontal scroll on the page.

## PART B, THE TAKE-DOWN ON THE ACCOUNT PAGE — BUILT IN PART (this commit)
- `src/components/account/AccountShareTakeDown.jsx`, mounted in `AccountDataPrivacySection.jsx` just before the bulk delete: each map or campaign of the person's that has a party link, by its title, with ONE control that calls `rotateMapUnlistedSlug(id)`; the saved map is not touched; nothing rendered with no person or no link. It imports nothing of the closed features (held by an arm) and stands with every door open or closed.
- MEASURED: `fetchMyUnlistedMaps` lists the person's party links. NO existing client call ends a map's party link outright, and NO existing call reads which of a person's maps are listed in the gallery (the campaign list does not select the listing; no owner listing of gallery maps exists on the server). So the gallery half is NOT built and `unshareMap`, `fetchCampaignGalleryFields`, `shareMapUnlisted` are not called. Rotating is the one act the existing calls allow on a party link: the old link stops; the server issues a new one this page does not show. The chair rules whether that is the take-down, and what read the gallery half needs.
- No confirmation exists in either share editor for this act (measured: no confirm in ShareToGallery, ManageGallery, MapShareEditor, the share hook); none was invented.

| copy key (`src/copy/accountShares.js`) | words | new / reused from |
|---|---|---|
| `accountShares.heading` | Party links | new |
| `accountShares.untitled` | Untitled map | new |
| `accountShares.rotate` | Rotate link | reused, `gallery/UnlistedShareBar.jsx` |
| `accountShares.working` | Working… | reused, `UnlistedShareBar.jsx`, `MapShareEditor.jsx` |
| `accountShares.rotated` | Rotated | new |
| `accountShares.rotateFailed` | Could not rotate the link | reused, `ShareToGallery.jsx`, `lib/galleryUnlisted.js` |
| `rotateLabel(title)` | "Rotate link: <title>" (the control's accessible name) | new composition |
The words live in their own small copy module, not in `src/copy/en.js` (125 KB, not read whole in this seat); moving them is the chair's call.
- Tests `tests/components/accountShareTakeDown.test.jsx` (6): the list; the control's call and its argument and nothing else called; the empty case; no person; a failed call says so (fixed words, never the server's) and changes nothing else. RED FIRST: the mount arm red on the section without the mount; plants D-14 (the control passes the link, not the id) 2 red, D-15 (a failure drops the row) 1, D-16 (the empty case renders a heading) 1, D-16b (no guard without a person) 1, D-17 (the link shown beside the title) 2, each restored by sha256.
- ALSO MEASURED (a campaign's delete, the Library and the bulk delete): reported by message only.

## PART C, THE PICTURES — the four doors BUILT; the Account picture NOT YET
- `pictures/` beside this file: `<door>-desk.jpg` (1440 by 900) and `<door>-phone.jpg` (390 by 844), device scale 2, a visitor on a local preview of the build at 16cd433dd; 65 KB to 250 KB each. The lettering measured 520 px at a desk and 300 px on a phone on all four, inside panels of 1,166 to 1,168 and 332 to 334 px.
- CONTRAST (in the browser: the glyphs' own pixels masked, the ground under them read with the lettering hidden; the lowest ratio along the letters):

| page | on the panel (INK) | on the page's own ground |
|---|---|---|
| realm | 7.61 desk, 7.61 phone | 1.80, 1.80 |
| custom content | 7.61, 7.61 | 2.33, 2.33 |
| share maps | 7.61, 7.61 | 1.27, 1.30 |
| share campaign | 7.61, 7.61 | 1.27, 1.30 |
No page's own ground under the lettering is dark: none could carry the lettering without the panel (all under 3 to 1). CONFIRMED.

## PART D, THE PROOFS — G3 and G5 DONE; the re-casts and the gates NOT DONE
- G3 CONFIRMED (no export or deletion code touched; the take-down only mounts beside them): 12 files, 131 of 131 green at e9b1501bf: `tests/ui/accountDataPrivacySection.test.jsx`, `tests/ui/accountPage.deleteAllCampaigns.test.jsx`, `tests/ui/accountPage.deleteAllScrub.test.jsx`, `tests/ui/accountPage.deleteAllSettlements.test.jsx`, `tests/ui/accountPage.smoke.test.jsx`, `tests/lib/accountData.test.js`, `tests/lib/accountImport.test.js`, `tests/store/accountImportSlice.test.js`, `tests/build/accountImportLazy.test.js`, `tests/edgeFunctions/accountDeletionDurableWorker.test.js`, `tests/security/accountDeletionCleanupQueue.pglite.test.js`, `tests/security/accountDeletionProcessing.pglite.test.js`.
- G5, a visitor on the local preview of the build at 16cd433dd (desk width): at each of the four doors no request left the page's own origin, and the Maps and Campaigns tab clicks fetched nothing at all; no Realm workspace chunk was fetched. PLAUSIBLE only for "no data": this local build carries no backend address, so no data request could have been made either way. The chunks are named in the final message.

## STOPPED AT THE CONTEXT LINE (2026-12-06 21:43 UTC) — what is left, in order
1. Part C: the Account page picture with two listed party links (the e2e's configured dev server and its stubbed routes, `rpc/list_my_unlisted_maps` returning two rows).
2. Part D: the re-casts of `tests/ui`, `tests/hooks` and elsewhere through `tests/helpers/openDoors.js` (DOORS 1's likely list: `tests/ui/compendium*`, `tests/ui/customContentRestore`, `tests/hooks/*Gallery*`; none read here); the gates whole, each to its own file (`tests/components` with `silentFamilyRenders` laid against d7cff3c6d4, `tests/ui`, `tests/hooks`, `tests/lint`, `tests/security`, the pre-commit's type and lint checks, the build with its size gate). Run here: the two pushes' hooks (typecheck ratchet, domain strict, whole lint) passed for 16cd433dd.
3. Part E whole: the shared e2e helper (a Playwright route serving the registry with no closed door, dev server only), its test against the registry, the five specs re-cast and run.
4. Offered, not built: the face's row in THIRD-PARTY-NOTICES.md §2 and its served page; the gallery half of the take-down (needs a read that does not exist); moving `accountShares` words into `src/copy/en.js`.

# DOORS 1 — state (written 2026-12-06 21:15 UTC)

- Seat: DOORS 1, a builder of the sixteenth chair. Branch `lane/doors-2026-12-06`, cut from the release join at d7cff3c6d4 (HEAD at seating d7cff3c6d42001225b5b8ef65e509c53fc7e77fc, CONFIRMED). Seated 2026-12-06 20:49 UTC.

## PART 1, THE DOORS — BUILT
| door | registry name | mount (asks `doorClosed`) | what stands in the page's place |
|---|---|---|---|
| D1 the map | `realm` | `src/AppViews.jsx` (views `realm`, `map`, every width) | the door, in the page frame; neither `WorldMap` nor `RealmPhoneNotice` is imported. `src/App.jsx :: handleNavClick`'s `map_clicked` pitch asks it too |
| D2 custom content | `custom-content` | `src/components/CompendiumPanel.jsx` (section `custom`, desk and phone) | the door in place of the search, the manager, the phone's gate and its read-only list; the page's Back and header stay |
| D3 share maps | `share-maps` | `src/components/GalleryPage.jsx` (Maps tab body) | the door; `GalleryMaps` never mounts, its fetchers never run |
| D4 share campaign | `share-campaign` | `GalleryPage.jsx` (Campaigns tab body; the party-link branch) + `src/hooks/useGalleryPageState.js` | the door; `GalleryCampaigns`/`CampaignPlayerView` never mount; the hook keeps only the fact that the address is a campaign |
- Registry `src/lib/underDevelopment.js` (a leaf, code only; the owner's order verbatim in its header); door `src/components/UnderDevelopment.jsx` (the two words from copy key `doors.underDevelopment`; one swappable `DoorLettering` child; lazy in AppViews). No closed feature's file was edited.
- The world map's workspace (`WorldMap` → `MapOverlay`) is mounted from AppViews only (CONFIRMED by search). Realm parts mounted on open pages (not the workspace): `map/PantheonPanel` (dossier Faith tab, lazy), `map/ChroniclersLetterPanel` (DM screen), `map/RealmEntityContext` (dossier) — not doored; for the chair.
- THE GROUND: the door stands on one plain panel of the theme's darkest ground (INK #1B1408) with the gold (GOLD #C9A24C) on all four. By arithmetic, gold on the light parchment grounds is about 2.2 to 1 and on INK about 7.6 to 1: PLAUSIBLE — the in-browser measurement was NOT done (below).
- CHUNKS: the Realm's chunk is lazy and not fetched behind the door (CONFIRMED in jsdom: the import is not called). `GalleryMaps`, `GalleryCampaigns`, `CampaignPlayerView` and `CustomContent` are STATIC imports of the Gallery and Compendium chunks today, so their code rides those page chunks (no separate chunk exists to request); never mounted, no fetcher called. A lazy split behind the door is offered to the chair, not built.

### Tests (new): `tests/components/underDevelopmentDoors.test.jsx` (24), `tests/components/doorMounts.walker.test.js` (11), `tests/components/realmDoorPitch.test.jsx` (2); the one helper `tests/helpers/openDoors.js`; the walker's manifest row (rationale) in `scripts/mutation-coverage-manifest.json`.
RED-FIRST PLANTS (each planted, the arm run, the file restored by sha256 — CONFIRMED):
| plant | fault | red |
|---|---|---|
| D-1 | AppViews realm branch without the door | walker 2, doors D1 4 |
| D-2 | App's pitch unguarded | walker 1, pitch 1 |
| D-3 | Compendium custom branch without the door | walker 2, doors D2 2 |
| D-4 | Maps tab without the door | walker 2, doors D3 2 |
| D-5 | Campaigns tab without the door | doors D4 tab 2 |
| D-6 | party-link branch without the door | doors D4 link 2 |
| D-7 | the hook keeps the campaign's answer | walker 1 |
| D-8 | the door says one sentence more | door itself 1 |
| D-9 | the registry reads a global | walker 1 |
| D-10 | the helper fails to open | the open-door arms 11 |

### Re-cast (opened by the shared helper, no assertion dropped): `tests/components/gallery/galleryCampaignsTab.test.jsx`.
### E2E (measured, not run): the e2e app is Vite's dev server in `--mode e2e` (`.env.e2e`). Specs that reach a closed page: `e2e/landing-realm-capture.spec.js`, `e2e/realm-herald-gate.spec.js`, `e2e/regional-causality.spec.js` (`/realm`, `/map`), `e2e/visual-polish.spec.js` (`/realm`), `e2e/pinned-footer.spec.js` (its `/realm` row). They cannot reach the Realm without opening the door and no build switch was added: STOP on this row. Offered: a spec-side module double over the dev server (Playwright `page.route` serving the registry with no names), which no production build can carry.

## G1–G5
| row | result |
|---|---|
| G1 nothing stored changes | HOLDS by construction (CONFIRMED by diff: no store, persisted shape or write touched; the hook drops a value it held in memory only) |
| G2 take-down | the chair's reading CONFIRMED by search (one caller of the take-down seam, inside the closed Realm); particulars in the final message |
| G3 Account export / deletion | NOT RUN (context); no file of theirs touched |
| G4 Gallery settlement side | the doors test's arm (the Settlements tab after a closed tab) green; galleryPage/galleryPageErrorBoundary/galleryListErrorSurface within tests/components (below) |
| G5 network log on the built app | NOT DONE (context) |

## Gates
- New tests 37 of 37 green; mutationCoverageManifest 10 of 10; `tsc -p tsconfig.full.json`: no error in any touched file (the push hook's ratchet named one in the registry; cured).
- tests/components whole: running at this commit; partial read (5 files red so far: dossierPhoneFloorAllViews 2 and pdfCureIncomeMixServed 2 and phoneChromeFloor.census 1, the base's by the join's state; galleryCampaignsTab 2, mine, RE-CAST since; silentFamilyRenders 1, NOT YET LAID). The result is in the final message.

## PART 2, THE CENSUS — `CENSUS.md` beside this file (56 rows; 2 withheld to the final message under rule 13).
## PART 3, THE DRAW — `DRAW.md` beside this file: NO one seam (five paths; only one reads the switch).

## NOT DONE
Pictures; the in-browser contrast measurement; G3's runs; G5; tests/lint and tests/security whole; the build and its size gate; tests/ui, tests/hooks re-cast reads (`tests/ui/compendium*`, `tests/ui/customContentRestore`, `tests/hooks/*Gallery*` are the likely re-casts).

## THE CHAIR'S TWO MESSAGES (read 21:24 UTC)
- The registry now names, beside each door, what is owed before it reopens (the chair's words, verbatim).
- G2 CONFIRMED by two searches: the three share calls are made only from `src/components/gallery/MapShareEditor.jsx`; `MapShareEditorOverlay` mounts it and `WorldMap.jsx` mounts the overlay.
- PART 1b (the take-down on the Account page): NOT STARTED. This seat is at its context limit; the part is left whole for a successor.
