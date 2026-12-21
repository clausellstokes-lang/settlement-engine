# MEND 1: STATE of lane/mend-2026-12-21

Base: `9dfdb81e176e7555b9c8b749e53b877ba3c72d84` (join 27). Seat page: `seats/SEAT-MEND-1.txt` on the record lane.

## THE LIST

- (A) any saved settlement can be listed: BUILT (migration 229, the re-aim of logMask). HELD READER 2.
- (B) the Summary on its card: BUILT. HELD READER 2. Picture `B.jpg`.
- (C) a forced service's words: BUILT.
- (D) Basic shows no archetype while the priorities are random: BUILT.
- (E) the campaign chosen on the Forge page: BUILT.
- (F), the chair's message of 22:54 UTC on 2026-12-21; each its own commit with one plant, each told to the chair in one line when pushed:
  - (F1) `src/components/FeedbackWidget.jsx`, signed out: no form; the mail address the page has, and "Sign in to send a message
    here." with the sign-in link. The server's rule is not touched. HELD.
  - (F2) `src/components/editKit/EditingPage.jsx` 263: the placeholder prints an escape letter for letter; print the sign; look for
    other quoted JSX attributes with the fault.
  - (F3) the Library's search (`src/components/library/LibraryToolbar.jsx` 113 to 127) also reads the size's printed name.
  - (F4) a frozen campaign's date (`src/components/settlements/CampaignFolder.jsx` near 206) in the site's own form (21 Mar 2027).
  - (F5) the custom form's trade panel (`src/components/TradeDynamicsPanel.jsx` 241 to 259): one list, "Exports".
  - (F6) the same panel offers only the exports the chosen theme allows; if the generator already refuses it, only the list moves.
  - (F7) "Place in region", while the deity's door is closed: only "Choose the campaign this settlement joins."
  - (F8) a campaign's folder: while doorClosed(DOOR.REALM), `src/components/region/RegionalGraphSummary.jsx` and "Import notes" are
    not drawn (nothing deleted); on a phone the empty folder's line loses "Add one from a settlement's Actions."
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

## RED ON THE BASE

- `tests/lint/moduleScopeCwdRatchet.test.js` A4: `tests/build` holds 30, banked at 29; no file of this lane stands there.
- `tests/lint/netCurrentExtractorAnchor.walker.test.js`: six files of other seats under `tests/security`; none of this lane's.
- `tests/lint/testRatchet.test.js`, the owner-gated row's grant: red in this shallow checkout.

## FOR STRIKING

- none

## NOT BUILT

- none

## RESUME PLAN

1. Read the seat page, COMMON-TWENTY-FIFTH.md and this file.
2. The first unit of THE LIST not marked BUILT is next; one commit a unit, STATE with it, pushed at once.
3. At the end: STATE current, one line to the chair.
