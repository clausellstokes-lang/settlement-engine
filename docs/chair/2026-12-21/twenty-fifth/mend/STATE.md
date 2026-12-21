# MEND 1: STATE of lane/mend-2026-12-21

Base: `9dfdb81e176e7555b9c8b749e53b877ba3c72d84` (join 27). Seat page: `seats/SEAT-MEND-1.txt` on the record lane.

## THE LIST

- (A) any saved settlement can be listed: BUILT (migration 229, the re-aim of logMask). HELD, READER 4: `bc8789f46b`, `02e6658762`, `a0cf3447d1`.
- (B) the Summary on its card: BUILT. HELD, READER 4: `b3663e93b9`, `4c8a0c2605`. Picture `B.jpg`.
- (C) a forced service's words: BUILT, `5180e81391`. Picture `C.jpg` (the form is not drawn at 390).
- (D) Basic shows no archetype while the priorities are random: BUILT, `0eea8cd4de`. Picture `D.jpg` (not drawn at 390).
- (E) the campaign chosen on the Forge page: BUILT, `ec16a38d2b`, `27bc088ac0`. Picture `E.jpg`, with (F7). Tried whole in a browser: forged, saved, joined, once.
- (F), the chair's message of 22:54 UTC on 2026-12-21, all BUILT, a case in each, red without its cure:
  - (F1) signed out, `src/components/FeedbackWidget.jsx` draws no form: the site's support address (`src/copy/support.js`; the page
    itself printed none) and "Sign in to send a message here." HELD, READER 4: `90a3586e70`, `7117edabaa`. Picture `F1.jpg`.
  - (F2) `src/components/editKit/EditingPage.jsx`: the sign is printed; the case reads every component, no other holds the fault.
  - (F3) the Library's search also reads the size's printed name.
  - (F4) a frozen campaign's date in the site's own form. Picture `F8.jpg`.
  - (F5) one list, "Exports". Picture `F5.jpg`, with (F6). The fold's own title still reads "Exports and imports" (asked of the chair).
  - (F6) the panel offers what the chosen theme allows. MEASURED: the generator did NOT refuse a force (9 towns of 12 under the
    first theme carried it), so `src/generators/steps/resolveConfig.js` drops a force of a catalogue's good the theme refuses.
  - (F7) while the deity's door is closed: "Choose the campaign this settlement joins."
  - (F8) while the Realm's door is closed neither the links' panel nor "Import notes" is drawn; on a phone the empty folder's line
    is its first sentence alone.
  - Not faults, left: a drawn heresy that misses its number; the eleven traditions of the random draw.

## (A)

- Red without 229 (4 of 6 cases), green with it: `tests/security/shareAnySavedSettlement.pglite.test.js`.
- `src/components/ShareToGallery.jsx` still asks for canon; no file under `src` imports it (tests alone do). LEFT.
- No other lane's migration (226 to 228, 230, 231) holds `publish_settlement`.
- Plants, each red: 229 without the lock's test; without the owner's test; without the account's test (the case on the text alone reds, as the table's own write guard refuses that account too).
- The register `functionGrantClasses.js` needs no change: `hostedDefaultGrants` green; the file's own case compares the grants with 225's.
- The function against 225's body, whole:

```diff
-  state         jsonb;
-  select public_slug, campaign_state into existing_slug, state
+  select public_slug into existing_slug
-  end if;
-
-  -- Canon gate (018, restored by 105): a settlement with a campaign lifecycle
-  -- may only be shared once canonized. Mirrors the client's isCampaignCanonized:
-  -- NULL campaign_state = no lifecycle = publishable.
-  if state is not null
-     and coalesce(state->>'phase', '') <> 'canon'
-     and coalesce(state->>'canonizedAt', '') = ''
-     and coalesce(state->'worldState'->>'canonizedAt', '') = ''
-  then
-    raise exception 'Only canonized settlements can be shared publicly';
```

## (B)

- `src/lib/gallerySummaries.js`: one call for the rows just served; the Gallery, the hubs, "My settlements", the featured list and
  "From the maker" (both reads). `src/components/gallery/GalleryListCard.jsx` prints it whole, as plain text.
- AT THE JOIN, one line: `src/lib/galleryByMaker.js` stands on the makers lane alone; its `settlements` go through
  `withSummaries(...)` before `sanitizeTile`, as in `src/lib/galleryFromMaker.js`.
- The home page's row draws its own plate, without the Gallery's card and without a Description: no Summary is printed there and
  none is asked for (`summaries: false`); the chair's ruling of 23:04 UTC. `src/components/gallery/GalleryCard.jsx` is drawn by nothing: LEFT.
- Case: `tests/ui/gallerySummaryOnCard.test.jsx`.

## (E)

- `src/store/joinChosenCampaign.js`, asked by the bookmark's Save and by the save after signing in, at the first save alone; it
  calls the store's `addToCampaign`. Case: `tests/store/joinChosenCampaign.test.jsx`.
- Refused, or the campaign gone: the chair's sentence of 23:04 UTC on 2026-12-21 in the save's own line (`onboardingNudge`).
- Not hooked: the save before a purchase (`src/components/BuyThisDossier.jsx`) is drawn only for a plan that holds no campaign; the
  Library's sample fork is not forged on the Forge page.

## TESTS RE-AIMED (the owner's signing of 19:28:49 UTC on 2026-12-20)

- `tests/security/logMask.pglite.test.js`, "216 carries 105's condition": reads the last `publish_settlement` before 229; old, the
  last of all. Named by the chair in the seating message.

- `tests/ui/fromTheMaker.test.jsx`, 'a full first page shows "Show more"': the last call of all is now the summaries'; it reads the
  last `list_gallery_from_maker` call, against the same value.

- `tests/components/createFormFrame.test.jsx`: the hint under "Services" (C), and the outcome line of "Place in region" (E), old and
  new the chair's words.

- `tests/components/sectionSearch.test.jsx`: Trade's two lists are one (F5).
- `tests/components/createAdvancedCensus.expected.json` and its head: the "Imports" head and its 57 presses out (F5); one good fewer,
  57 to 56 allowed (F6).
- `tests/fixtures/sectionSearchBase.json`: town's exports 16 to 15; `tests/components/toggleGridBulkControls.test.jsx`: the same good (F6).
- `tests/components/createFormFrame.test.jsx`: the help line of "Place in region" (F7).
- `tests/components/launchControlsHidden.library.test.jsx`: its cases read the Realm's door open (F8).
- `tests/design/galleryListGuards.test.jsx`, `tests/components/galleryListErrorSurface.test.jsx`: the listing's own calls, the summaries
  answered beside them (B).
- `tests/components/createFormFrame.test.jsx` (Basic) and `tests/components/createBasicCensus.expected.json`: "Balanced" not pressed on
  arrival, pressed once chosen (D). `tests/components/lookPanelsCreateFoldMark.test.jsx`: Trade's list heads 2 to 1 (F5).
- `tests/components/feedbackWidget.test.jsx` (signed out: no form), `tests/ui/dialogExit.test.jsx` (read signed in) (F1).

## RED ON THIS LANE ALONE, GREEN AT THE JOIN

- `tests/security/migrationSequenceAll.pglite.test.js`, "the chain is numerically GAPLESS": 226 to 228 stand on other lanes.

## TOLD TO THE CHAIR, NOT BUILT

- The Guide (`src/components/HowToUse.jsx`): its sharing entry still says a settlement is canonized before it is shared (untrue once 229
  is applied), and its "Import notes" entry tells of a control (F8) no longer draws.
- "Import notes" also compared settlements of an earlier export with the campaign; while the door is closed that is not offered either.

## AT THE JOIN

- (F1) meets `lane/makers-2026-12-21` in `src/components/FeedbackWidget.jsx` and its test: that lane makes the panel a page. Keep its
  frame, and this lane's signed-out branch before `sent ?`; no email field, no `email` state.

## RED ON THE BASE

- `tests/components/createAdvancedCensus.test.jsx` (both), `tests/components/campaignFolderAdvanceInterval.test.jsx`,
  `tests/ui/libraryLivingSurface.test.jsx` (one): the same four on the base.
- Of the page files run by name, compared case by case with the base: the same reds there in deepCraftKillList,
  createFirstOneControl, createFirstScreen.guards, createFormFrame, layeredConfigurationPanel,
  terrainReaderRouting, presumptionClasses, campaignRuntimeCallerCoverage, evictedSaveRenewalOrder, createBasicCensus.
- `tests/ops/migrationRehearsal.test.js`: red on the base (its manifest ends at 217); here it stops first at the gap from 225 to 229.
- `tests/lint/moduleScopeCwdRatchet.test.js` A4: `tests/build` holds 30, banked at 29; no file of this lane stands there.
- `tests/lint/netCurrentExtractorAnchor.walker.test.js`: six files of other seats under `tests/security`; none of this lane's.
- `tests/lint/testRatchet.test.js`, the owner-gated row's grant: red in this shallow checkout.

## FOR STRIKING

- none

## NOT BUILT

- none

## RESUME PLAN

1. Read the seat page, COMMON-TWENTY-FIFTH.md and this file.
2. The whole list is built and pushed. What is left: READER 4's findings on (A), (B) and (F1), and the chair's word on the fold's
   title in (F5) and on the Guide's two entries.
3. At the join: AT THE JOIN above, and the one line under (B).
