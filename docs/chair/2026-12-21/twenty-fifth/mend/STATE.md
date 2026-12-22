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
- (K) a deleted settlement takes its cover's file with it, the chair's ruling of 23:57 UTC. BUILT. READ by READER 4, STANDS: `f9eeaf6308`. SHARE. One function carries both
  of the Library's roads (one settlement, several by "Select"): `src/components/settlements/libraryDeleteHandlers.js`, with
  `coversOfDeleted` in `src/lib/galleryCovers.js`. Case, both roads: `tests/ui/deletedCoverLeaves.test.jsx`.
- The chair's message of 23:29 UTC, three more, all BUILT. READ by READER 4, all three STAND:
  - (G) the paid buyer's return: `8b67f98d23`. MONEY.
  - (H) what one bought PDF opens: `4f76fe2366`. PLANS.
  - (I) a cover leaves with its share: `a5ee13575e`, its re-aim `ad90ce07c3`. SHARE.

- The chair's message of 00:04 UTC on 2026-12-22, two more, BUILT:
  - (L) one settlement's PDF is sold once, and the return waits for its right: `1036d5b9a2`. MONEY. READ by READER 4, STANDS.
  - (M) the card's marks behind the closed switch: the ink of its own line, no ground: `5c181f576b`. Nothing to picture, the switch is closed.

- The chair's messages of 00:27 and 00:32 UTC on 2026-12-22, three more, BUILT, all MONEY. (P), (N) and (R) READ by READER 4, STAND; (O) read, its two faults cured below:
  - (P) a payment is never taken for a right that was not written: `39ecc655e9`; the page's question run by its filters: `4ccdf886d0`.
  - (N) a refunded buyer who buys again gets what they paid for, migration 235: `ef832f3b99`.
  - (R), the chair's message of 00:56 UTC, in 235 itself: a refund that comes first leaves its mark, and a purchase made without an
    account, claimed onto a right that was taken back, follows (N): `e065c71408`. MONEY.
  - (O) no second purchase while the first is still arriving: `f47f5f9b7d`. No picture: the export and its purchase are not drawn
    before launch.

## THE ORDER IN WHICH (G), (L), (N), (O), (P) GO LIVE (the chair, 00:32 UTC)

1. the migrations, 235 among them; 2. the page; 3. `create-checkout`; 4. `stripe-webhook`.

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
- Two findings behind it, both ordered since: (N) and (O).

## (P)

- `supabase/functions/stripe-webhook/index.ts`, `grantDossierEntitlementForSession` and its two comments alone. An error, a throw or no
  answer is thrown on; a refusal by the rule (`save_not_found`, `already_entitled`, `refunded`) is logged as an error and answered.
- EACH STEP BEFORE IT BEARS A SECOND RUN OF THE SAME EVENT:
  - the signature: read only.
  - the event's claim (181): given back when the handler throws; one not given back runs out and is taken again.
  - the test for an unpaid session, and for a transfer's purpose: read only.
  - `apply_redemption` (107): moves a reserved code to applied once; the second run finds none. A credits code's grant follows in the
    first run alone, so the second gives none; its own failure was logged and not tried again before this, and is still.
  - the account's test and the inactive account's refund are not run for this product.
- What stands after it (the delivery's address, the money's row) is not run when it throws, and is written once by the later run.
- Cases, red first (3): the write fails by an error, a throw, or no answer, then the same event again: one right, one money row, one
  address, one credits grant. Refused by each rule: answered, logged once, not run again. 125 green by the edge runner.

## (N)

- `supabase/migrations/235_dossier_bought_again.sql`. RUN FIRST on the whole chain to 234: the second payment is declined, nothing held.
- `tests/security/dossierBoughtAgain.pglite.test.js`, 6 cases. Plants, each red: 108's body (3 cases); a refunded payment not refused;
  the older reference not kept.
- `dossier_entitlements` keeps no history. The smallest place that does: `single_dossier_purchases`, 108's own ledger, where a refunded
  reference already stands as `refunded`. The older reference goes there with its buyer and time. Needed beside the record: without it
  the older payment's event, sent again after both were refunded, would bring the right back. Its sum and refund stand in `money_events`.
- A second payment against a standing right is logged as an error by the webhook, as today.
- No case under `tests/security` pins the old body.
- The three functions against their last bodies, whole; nothing taken out ((N) and (R)):

```diff
# grant_dossier_entitlement, against 108
+  v_prior     public.dossier_entitlements%rowtype;
+  -- A payment's grant and its refund never run at the same moment (235): the second waits, then sees what the first left.
+  perform pg_advisory_xact_lock(hashtextextended('dossier:' || btrim(p_session_id), 0));
+  end if;
+
+  -- A payment that was refunded grants nothing again (235): its own redelivery, after the settlement was bought anew, finds
+  -- the reference the lines below set aside.
+  if exists (
+    select 1 from public.single_dossier_purchases
+    where stripe_session_id = btrim(p_session_id) and status = 'refunded'
+  ) then
+    return jsonb_build_object('ok', false, 'reason', 'refunded');
+  end if;
+
+  -- BOUGHT AGAIN AFTER A REFUND (235): the row whose right was taken back stands again, by the new payment's reference and
+  -- time. The older payment's reference is set aside first, as refunded. The row is locked, so of two payments one wins.
+  select * into v_prior
+    from public.dossier_entitlements
+    where user_id = p_user and save_id = p_save_id and status = 'clawed_back'
+    for update;
+  if v_prior.id is not null then
+    insert into public.single_dossier_purchases (stripe_session_id, buyer_email_lower, status, purchased_at, claimed_by)
+      values (v_prior.stripe_session_id, '', 'refunded', v_prior.created_at, p_user)
+      on conflict (stripe_session_id) do nothing;
+    update public.dossier_entitlements
+       set status = 'active', stripe_session_id = btrim(p_session_id), source = v_source,
+           created_at = now(), clawed_back_at = null
+     where id = v_prior.id;
+    return jsonb_build_object('ok', true, 'already_existed', false, 'entitlement_id', v_prior.id);
# clawback_dossier_entitlement, against 108
+
+  -- A payment's grant and its refund never run at the same moment (235): the second waits, then sees what the first left.
+  perform pg_advisory_xact_lock(hashtextextended('dossier:' || btrim(p_session_id), 0));
+    -- A REFUND THAT COMES FIRST LEAVES ITS MARK (235): neither a voucher nor a right carries this payment yet, so its
+    -- reference is written as refunded, and the grant or the record that comes after finds it.
+    if not exists (select 1 from public.dossier_entitlements where stripe_session_id = btrim(p_session_id)) then
+      insert into public.single_dossier_purchases (stripe_session_id, buyer_email_lower, status)
+        values (btrim(p_session_id), '', 'refunded')
+        on conflict (stripe_session_id) do nothing;
+    end if;
# claim_dossier_purchase_by_session, against 109
+  v_prior     public.dossier_entitlements%rowtype;
+  end if;
+
+  -- BOUGHT AGAIN AFTER A REFUND (235), as the grant above: the row whose right was taken back stands again, by the voucher's
+  -- reference and time; the older payment's reference is set aside as refunded; the voucher is claimed with it. The row is
+  -- locked, so of two claims one wins, and the other finds a right that stands (GUARD 1) with its voucher whole.
+  select * into v_prior
+    from public.dossier_entitlements
+    where user_id = p_user and save_id = p_save_id and status = 'clawed_back'
+    for update;
+  if v_prior.id is not null then
+    update public.single_dossier_purchases
+       set status = 'claimed', claimed_by = p_user, claimed_at = now()
+     where stripe_session_id = v_purchase.stripe_session_id
+       and status = 'unclaimed'
+     returning stripe_session_id into v_claimed;
+    if v_claimed is null then
+      return jsonb_build_object('ok', false, 'reason', 'already_claimed');
+    end if;
+    insert into public.single_dossier_purchases (stripe_session_id, buyer_email_lower, status, purchased_at, claimed_by)
+      values (v_prior.stripe_session_id, '', 'refunded', v_prior.created_at, p_user)
+      on conflict (stripe_session_id) do nothing;
+    update public.dossier_entitlements
+       set status = 'active', stripe_session_id = v_purchase.stripe_session_id, source = 'claim',
+           created_at = now(), clawed_back_at = null
+     where id = v_prior.id;
+    return jsonb_build_object('ok', true, 'entitlement_id', v_prior.id);
```

## (R)

- Cases, red first (5 of 10): `tests/security/dossierBoughtAgain.pglite.test.js`. Refund then grant, grant then refund, each twice; a
  purchase without an account refunded before it is recorded; claimed onto a right taken back; two claims, one voucher kept whole.
- AT THE SAME MOMENT, run once on a real database of this machine, two connections, 235 over 108 and 109: grant with refund and claim
  with refund, in both orders, leave no right standing for refunded money; of two claims, and of two payments, one wins; one payment
  twice grants once. With the locks taken out the same run left the right standing and let both claims win. Not a committed case (the
  suite runs one connection); the locks are pinned by the text.
- Plants, each red: the refund leaves no mark; no taken-back row is raised; no lock.
- The register `functionGrantClasses.js` needs no change; grants and search paths compared with those before 235.
- The refund's function is asked for every refunded charge, whatever was sold, and cannot tell which: so `single_dossier_purchases` also
  holds the references of other refunded sales, as `refunded`, with no address and no sum. No reader counts them.

## (O)

- `src/lib/paidReturn.js` remembers the mark (in the tab's own storage, so the reload the words ask for keeps it) and the settlement
  paid for; `src/lib/awaitPaidPdf.js` holds the wait; the words stay in `src/App.jsx`, one of each for every purchase.
- While it stands: the dossier's "Export" line and the question print "Confirming your purchase..." and sell nothing; once the wait has
  run out, "The payment is not confirmed yet" (the page after checkout's own title), the words with the reference, and "Check again"
  (the account page's own word). The other settlements are untouched.
- It ends with the right; at sign-out; with the payment service's word that nothing was paid, where it never said "paid". After a second
  wait the words send to Support, still with "Check again".
- CURED after READER 4, `2fc71020fb`, HELD, the cure not read yet:
  - O-1: where the payment service itself said "paid", the mark stays in the tab until the right is there or the person signs out, past
    the second wait and every reload; where it never answered, the next load after the second wait is an ordinary one, as before. The
    file's head no longer calls the server's refusal the guard: it refuses only a right already written.
  - O-2: where the wait's own file does not load, the page says its words for a payment not yet confirmed and "Check again" can be pressed.
  - Cases, red first (3), and the two asked for: the mark read back by fresh modules; "Check again" pressed after the second wait. Plants,
    each red: gone after two waits; not read back; "Check again" dead after the second; the failed load unsaid.
- LIMIT, left (more than a line or two): one mark at a time. A second return for another settlement writes over the first one's, whose
  purchase is then offered as on an ordinary visit until its right is written.
- Plants, each red: the question sells; the page sells; the mark over every settlement; no Support after two; lost on a reload; kept
  past a sign-out.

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
- `supabase/functions/stripe-webhook/index.test.ts`, "a grant FAILURE does not break fulfilment (still acks 200)": old, answered 200; new,
  thrown on and tried again (P), in the unit's commit, by the chair's rule of 00:32 UTC.
- `tests/components/paidBuyerReturn.test.jsx`, the saved settlement's buyer: the waiting words first, then the same line (L).
- `tests/components/feedbackWidget.test.jsx` (signed out: no form), `tests/ui/dialogExit.test.jsx` (read signed in) (F1).

## RED ON THIS LANE ALONE, GREEN AT THE JOIN

- `tests/docs/architectureFreshness.test.js` (two, red on the base too): the count and the head move with 229 and 235.
- `tests/docs/docCounts.test.js`: `ARCHITECTURE.md` counts 225 migrations; no lane that adds one moves it, so the join sets it once.
- `tests/security/migrationSequenceAll.pglite.test.js`, "the chain is numerically GAPLESS": 226 to 228 and 230 to 234 stand on other lanes.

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

- (O) two waits, not one, before Support is the way: no other purchase has a number for it.

## NOT BUILT

- none

## RESUME PLAN

1. Read the seat page, COMMON-TWENTY-FIFTH.md and this file.
2. The whole list is built and pushed. What is left: the second reader's word on the cure of (O).
3. At the join: AT THE JOIN above, and the one line under (B).
