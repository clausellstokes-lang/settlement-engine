# The "Visit" buttons: their tests and their last loose ends

Lane: lane/visit-tests-2026-12-25. Start commit: e604dbd5d4. Its parent, for comparing: 481a67fd.

## What stands

1. THE TESTS hold the new truth. Beside those the start commit names: refusalSaysItOnce, sampleSignInFirst, freshSaveSharingPage
   (tests/components), landingClaimsParity, landingProseGrounding, wordsBuildC.pins (tests/copy), curatedForgeOwnChoices,
   generateStrayConfigSeed, sampleForkPriorities (tests/store), libraryLivingSurface (tests/ui), landingFixtureForgeRoad (tests/build,
   a comment), e2e/engine-remote-flagged.spec.js. The two recorded pages foundingWorlds.idle and .refused moved by the three
   buttons' words alone. No test was deleted, skipped or made weaker: the two Library cases that held the row a fork wrote now hold
   that a visit writes none. anonForkSalt was green and is unchanged.
2. NEW, tests/components/visitSample.test.jsx, the real buttons over the real store and forge: each opens the same settlement twice in
   a row, for two visitors and for a member; the Cnocby of the home page, of About, of the cards on the home page and on Forge and of
   the empty Library is one settlement; no row is written; the Chronicle's line stands by each of the three ways of saving.
   tests/data/foundingWorldBones.test.js also holds every promise of a card in the settlement its button opens.
3. THE CHRONICLE says "From the sample settlement Cnocby." again. The three ways of saving still hand over "forged"; the writer
   (src/components/changeLog/createdLines.js) asks lib/sampleVisit.js :: sampleOf. The seed decides, because the buttons of the home
   page and of About lay no mark. The mark alone is not believed: an older visit left it in the form's stored settings, and a
   settlement of the reader's own forged there later would have been called a sample. The three cases are red without the cure.
4. THE COMMENTS that named the old button are right, in the files of the order and in scripts/generate-landing-fixture.mjs,
   src/data/sampleSettlements.js and SettlementsPanel.jsx (there two imports nobody used left too).
5. THE GUIDE AND THE COMPENDIUM do not name the old button; nothing to set.
6. docs/BRAND_AND_STYLE.md is not on this lane. On lane/guidelines-2026-12-24 (d6c940dcae) no line names the old button; lines 726
   and 727 already have the three new ones.

## The browser walk

Chromium, the site as released (the forge answered by the real function), each press in a browser of its own.
How to run: e2e/visit-samples.spec.js. 14 of 14 passed. The answer was the same at 1440 by 900 and at 390 by 844:

| Page | Button | Signed out | Signed in |
|---|---|---|---|
| Home page, the brief | Visit Cnocby | Cnocby | Cnocby |
| Home page, the cards | Visit Cnocby, Visit Mossgate | Cnocby, Mossgate | Cnocby, Mossgate |
| Home page, the cards | Black Crag | the sign-in | Black Crag |
| Forge | Visit Cnocby, Visit Mossgate | Cnocby, Mossgate | Cnocby, Mossgate |
| Forge | Black Crag | the sign-in | Black Crag |
| About, both buttons | Visit Cnocby | Cnocby | Cnocby |
| Empty Library | Visit Cnocby, Visit Mossgate | Cnocby, Mossgate | Cnocby, Mossgate |
| Empty Library | Black Crag | the sign-in | Black Crag |

Cnocby: village, 82 people, 8 named, seed lf-033. Mossgate: town, 2046 people, 31 named, seed mossgate-004.
Black Crag: city, 6327 people, 56 named, seed blackcrag-045. Nothing was saved by any press.
The home page on a phone draws none of these buttons: it ends with its first screen (seen in the browser, signed out and signed in).
The committed supabase/functions/_shared/engineBundle.js is older than the function that imports it (applyTownChange,
placeChangeFault, withWorkings, WORKING_KINDS are missing), so e2e/support/engineServer.mjs does not start from this tree. The walk
used a bundle built fresh in another worktree by scripts/build-edge-shared.mjs; the committed one is untouched.

## For the chair

A. The village the home page prints is no longer quite the one "Visit Cnocby" opens. The name, the size, the number of people and the
   people's names agree; a person's goal, a hook, the pressure's sentence and parts of the twelve weeks do not. The engine moved
   after the page's record was made: `node scripts/generate-landing-fixture.mjs --check` says STALE, at the start commit too.
   It asks for a new record and a new narration, which is not this order's.
B. The Privacy page (src/components/legal/PrivacyPage.jsx, about line 290) still says that a code makes what a visitor forges from a
   sample differ from what others get. No button makes that code any more. The page's words are not changed here.
C. A premium member's visit has its faiths told from the first day, as every settlement they forge has. All else is the same.

## For the cleanup

forkSeedFor (src/data/sampleSettlements.js) and src/lib/anonForkSalt.js have no caller left; tests still hold them.
The register: tests/lint/presumptionClasses.register.json has two rows gone stale by the new words (SampleCard,
SampleDashboard) and one line not banked, "Save a settlement you forge, or visit a sample."; its door banks no new line.
Before the start commit it already had 27 such lines and 8 stale rows, so its two cases are red as they were.

## New sentences for a reader

None from this lane. The one it brings back, letter for letter, in a settlement's Chronicle under "Created the settlement.":
1. "From the sample settlement Cnocby." (or Mossgate, or Black Crag; src/components/changeLog/createdLines.js)

## What is red, and why

The named run (named-tests.txt beside this file, 161 files, 2176 tests) has 30 red cases; every case of this order is green. All 30
are red at the start commit too. The tests that scan the whole tree were compared line by line, not by name alone: they list what
they listed at the start commit. The one difference is the count of test files, one more (sovereigntyLightingContract).
- tests/build/landingFixtureFreshness (2) and tests/ui/homeLanding, "the exact forge" (2): point A above.
- tests/components/adminMobileGate (1), createHeadersOnPlates (1), tests/domain/contentSamplePreview (1): red at the parent too.
- tests/ui/newCampaignSwitch (1), tests/lint: noGreenWords (1), observedShapeReaders (8), oneList (1), presumedThings (4),
  presumptionClasses (2), proseDrawnAnchors (1), proseNumerics (3), sovereigntyLightingContract (2): registers of the whole tree that wait
  for the close. The two rows and the one line named under the cleanup came with the start commit.
tests/property/espionageRiderDormancyFence.test.js is green, its number unmoved.
The type gates (typecheck:ratchet, typecheck:domain:strict) and the lint run in the push hook; a commit of this lane on GitHub has
passed them. Not run: the build and verify:dist.

## How to run the proof again

    npx vitest run $(cat docs/chair/2026-12-25/visit-tests/named-tests.txt)
    npx playwright test e2e/visit-samples.spec.js --project chromium --trace off

The second needs a fresh engine bundle first (see the browser walk).

## What is next

Nothing on this lane. Points A and B and the cleanup are the chair's.
