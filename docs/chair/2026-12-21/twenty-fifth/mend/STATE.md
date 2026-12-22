# MEND 1: STATE of lane/mend-2026-12-21

Base: `9dfdb81e176e7555b9c8b749e53b877ba3c72d84` (join 27). Seat page: `seats/SEAT-MEND-1.txt` on the record lane.

## THE LIST

- (A) any saved settlement can be listed: BUILT (migration 229, the re-aim of logMask). READ by READER 4, STANDS: `bc8789f46b`, `02e6658762`, `a0cf3447d1`.
- (B) the Summary on its card: BUILT. READ by READER 4, STANDS: `b3663e93b9`, `4c8a0c2605`. Picture `B.jpg`.
- (C) a forced service's words: BUILT, `5180e81391`. Picture `C.jpg` (the form is not drawn at 390).
- (D) Basic shows no archetype while the priorities are random: BUILT, `0eea8cd4de`. Picture `D.jpg` (not drawn at 390).
  OVERRULED by the owner at 23:48 UTC: AT THE JOIN the side of `lane/form-2026-12-21` stands over `0eea8cd4de` and its re-aims
  `4c170d7d30` and `40b9cb69fc`.
- (E) the campaign chosen on the Forge page: BUILT, `ec16a38d2b`, `27bc088ac0`. Picture `E.jpg`, with (F7). Tried whole in a browser: forged, saved, joined, once.
- (F), the chair's message of 22:54 UTC on 2026-12-21, all BUILT, a case in each, red without its cure:
  - (F1) signed out, `src/components/FeedbackWidget.jsx` draws no form: the site's support address (`src/copy/support.js`; the page
    itself printed none) and "Sign in to send a message here." READ by READER 4, STANDS: `90a3586e70`, `7117edabaa`. Picture `F1.jpg`.
  - (F2) `src/components/editKit/EditingPage.jsx`: the sign is printed; the case reads every component, no other holds the fault.
  - (F3) the Library's search also reads the size's printed name.
  - (F4) a frozen campaign's date in the site's own form. Picture `F8.jpg`.
  - (F5) one list, "Exports". Picture `F5.jpg`, with (F6). The fold's own title still reads "Exports and imports" (ruled, below).
  - (F6) the panel offers what the chosen theme allows. MEASURED: the generator did NOT refuse a force (9 towns of 12 under the
    first theme carried it), so `src/generators/steps/resolveConfig.js` drops a force of a catalogue's good the theme refuses.
    No stored reference town reads it: none carries a forced good.
  - (F7) while the deity's door is closed: "Choose the campaign this settlement joins."
  - (F8) while the Realm's door is closed neither the links' panel nor "Import notes" is drawn; on a phone the empty folder's line
    is its first sentence alone.
  - Not faults, left: a drawn heresy that misses its number; the eleven traditions of the random draw.

- (J) the Library's card, the chair's message of 23:55 UTC: what a link does to a settlement and the counts of changes stand behind the
  Realm's door, as the links do; no comma before a campaign's name. BUILT. Picture `J.jpg`.
- (K) a deleted settlement takes its cover's file with it, the chair's ruling of 23:57 UTC. BUILT. HELD: SHARE. One function carries both
  of the Library's roads (one settlement, several by "Select"): `src/components/settlements/libraryDeleteHandlers.js`, with
  `coversOfDeleted` in `src/lib/galleryCovers.js`. Case, both roads: `tests/ui/deletedCoverLeaves.test.jsx`.
- The chair's message of 23:29 UTC, three more, all BUILT. READ by READER 4, all three STAND:
  - (G) the paid buyer's return: `8b67f98d23`. MONEY.
  - (H) what one bought PDF opens: `4f76fe2366`. PLANS.
  - (I) a cover leaves with its share: `a5ee13575e`, its re-aim `ad90ce07c3`. SHARE.

- The chair's message of 00:04 UTC on 2026-12-22, two more, BUILT:
  - (L) one settlement's PDF is sold once, and the return waits for its right: `1036d5b9a2`. MONEY. HELD, not read yet.
  - (M) the card's marks behind the closed switch: the ink of its own line, no ground: `5c181f576b`. Nothing to picture, the switch is closed.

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

## (G)

- `supabase/functions/create-checkout/index.ts`: the mark (dt) goes on the return address only where no saved settlement was verified.
  `src/App.jsx` reads the mark alone; an old stash says nothing. The no-account road is unchanged.
- Cases: `supabase/functions/create-checkout/index.test.ts` (37 green by the edge runner, one red without the cure) and
  `tests/components/paidBuyerReturn.test.jsx` (both buyers, with and without an old stash; signed in during the payment).
- The page and the function may be deployed in either order: until the function is, the buyer reads what they read today.

## (H)

- `src/components/SettlementDetail.jsx`: the module is handed to the sheet only where the plan holds exports.
  Case: `tests/ui/onePdfOpensThePdf.test.jsx`.
- WHAT EACH HOLDER IS OFFERED (before launch every row marked * opens only for staff):
  - without an account: no export of a draft; after a one-time purchase, that dossier's PDF on the landing page.
  - free: the share picture of a saved settlement; their account's own data file; * the Library's Select bar "Export" (a data file of
    the chosen settlements); * a frozen settlement's PDF. No PDF of a live settlement, no module, no campaign book.
  - free, with one settlement's PDF bought: the same, and * that settlement's PDF in every variant. The module no longer.
  - a plan (Cartographer): * the PDF of every settlement and of a draft; * the module; * a campaign's World book, Player book and PDF.
  - staff: all of it, now.
- FOUND, NOT CHANGED: the Select bar's data file and a frozen settlement's PDF ask no plan.

## (I)

- FOUND: two places of one settlement can hold a cover's address, the maker's row and the copy readers are served. An import carries no
  cover; a private link's page serves none; a shared map's cover is an upload of its own; no mail carries one.
- `src/lib/galleryCovers.js`: after a write the server confirmed, both places are read again; a file held before and by neither now is
  removed, tried once more where it fails. Where a read fails nothing is removed. So on a shared settlement "Remove" and a new cover
  take the old file away at "Update shared page", when readers stop being served it; on one not shared, at once.
- "Stop sharing" also clears the cover from the maker's row (else the page would draw a file that is gone): sharing again asks for a
  new cover. A locked settlement whose row refuses the write keeps its cover.
- Cases: `tests/lib/galleryCovers.test.js`, `tests/ui/coverLeavesTheForm.test.jsx`.
- `src/components/gallery/MakerSharing.jsx` is also changed on the lift and rumours-edit lanes: tried, both merge clean.
- NOT BUILT: a settlement moved from Public to a private link keeps its cover, on the maker's row and in its file.

## (L)

- (L1) `supabase/functions/create-checkout/index.ts`: after the settlement is found to be the buyer's own, the right the PDF is opened
  with (`has_dossier_entitlement`, 108) is read as that buyer. Held: 409, `already_entitled`, before any payment session. Unreadable:
  nothing is sold. `src/components/dossier/ExportUnlockDialog.jsx`, told so, reads the right again and closes; the page offers the PDF.
- (L2) `src/App.jsx` sends this return through the wait every other purchase has (`src/lib/checkoutReconcile.js`), with its words. A yes
  is this payment's own row (`src/lib/dossierEntitlements.js`), then the right the PDF is opened with. While the mark stands
  `src/store/authSlice.js` keeps no "no"; where the wait ends without a yes the mark stands for the visit.
- The page and the function may be deployed in either order.
- Cases: `supabase/functions/create-checkout/index.test.ts` (39 green by the edge runner), `tests/components/dossierNotSoldTwice.test.jsx`,
  `tests/components/paidBuyerReturn.test.jsx`.
- Plants, each red and taken out: the server does not refuse; the page ignores the code; a "no" is kept; the line said at once; the wait
  ends in a yes; the right not read again.
- Two findings behind it were sent to the chair by message. NOT CHANGED.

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
- `tests/components/settlementCardRealmName.test.jsx`: the campaign's name with no comma before it (J).
- `tests/lib/gallery.test.js`, two metadata cases: the first read is the covers' (I).
- `tests/components/paidBuyerReturn.test.jsx`, the saved settlement's buyer: the waiting words first, then the same line (L).
- `tests/components/feedbackWidget.test.jsx` (signed out: no form), `tests/ui/dialogExit.test.jsx` (read signed in) (F1).

## RED ON THIS LANE ALONE, GREEN AT THE JOIN

- `tests/docs/docCounts.test.js`: `ARCHITECTURE.md` counts 225 migrations; no lane that adds one moves it, so the join sets it once.
- `tests/security/migrationSequenceAll.pglite.test.js`, "the chain is numerically GAPLESS": 226 to 228 stand on other lanes.

## RULED, NOT THIS LANE'S

- The title of the fold in (F5) becomes "Exports" from the Forge page's sheet; the Guide's two entries (sharing, "Import notes") are
  rewritten whole by another run (23:41 UTC). The limit READER 4 named on (A) is cured in 233 by FIX 4; if 229 is touched again, one
  line of its head names 233.

## AT THE JOIN

- 195 test files that name what (E) and (F) touched, compared case by case with the base: 48 reds, all the base's own, but the count
  above and one roster row (`src/domain/goods.schema.js`, added).

- (F1) meets `lane/makers-2026-12-21` in `src/components/FeedbackWidget.jsx` and its test: that lane makes the panel a page. Keep its
  frame, and this lane's signed-out branch before `sent ?`; no email field, no `email` state.

## RED ON THE BASE

- `tests/components/createAdvancedCensus.test.jsx`, the walk asked for by name: all 1357 and 1358 requests are the expected ones; it is
  red on printed names alone (spelling, capitals, the curly mark, "Clear"), which the base's words lanes moved.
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
2. The whole list is built and pushed. What is left: the second reader's findings on (K) and (L).
3. At the join: AT THE JOIN above, and the one line under (B).
