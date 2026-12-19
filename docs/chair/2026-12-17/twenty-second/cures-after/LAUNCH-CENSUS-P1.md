# UNIT P1: THE CENSUS OF THE LAUNCH SKIN (CURES AFTER 9; a measure, nothing built)

The owner's order of about 23:30 UTC on 2026-12-18 ("For now we can hide the purple buttons because that's for launch"),
as the chair ruled it at 23:50 UTC: every control that wears the launch skin (the purple ground, the gold letters) is drawn
no more until launch, by one switch in `src/lib/launchGate.js`; the purchase gate and the checkout's refusal stand as they
are. Read at the lane's tip `deadeb0db735` (the code of the twelfth merge plus this lane's cures), with the combined copy's
four files read by `git show` at `lane/blot-2026-12-18` `e1df7a8c6cf0` and `lane/cures-browser-2026-12-18` `4c0eb39904d2`:
`Devices.jsx` (blot adds `data-blot-set` to the two tab rows, nothing of the skin), `ActionLine.jsx` (cures browser adds
`data-wrap`, nothing of the skin), `CampaignFolder.jsx` (neither changes it), `blot.css` (blot brings it whole, with its
rules `.sf-blot[data-skin='launch']` and the `:not(.is-launch)` / `:not(.lk-verb--launch)` exclusions: all keyed to a
skinned element, so they draw nothing once the element is not drawn). Every row is read from the code; P2's pictures prove it.

## HOW THE SKIN IS DRAWN (three ways, and one way it is NOT)

- S1. THE SHARED BUTTON (`primitives/Button.jsx`): purple when `variant="launch"` or when an `AvailableAtLaunchPill` is a
  DIRECT child (`carriesLaunchPill`); it then carries `data-skin="launch"`. `LaunchGatedExport` hands a Button child
  `variant="launch"`.
- S2. KIT CLASSES (`organicDevices.css`): `.lk-verb--launch` (Verb), `.lk-tabs__sub.is-launch` (IndexTabs).
- S3. HAND-DRAWN `launchSkin`: the Account's credit-pack tiles, `MobileTabStrip`'s launch tab, `ActionRail`'s launch row,
  the map's `IconButton`, the Compendium tile's `data-skin`.
- NOT SKINNED: `lk-act--launch` has NO rule in any sheet: an ActionLine marked launch prints its words and the state "At
  launch", no purple. So the dossier's Actions box, the forge's box and the edit verbs draw NO purple today. The pill alone
  (`AvailableAtLaunchPill`) is the soft gold chip, not purple: a pill inside a raw `<button>`, a label, a table cell or a
  nested span (not a direct child of a Button) does not skin its host.

## THE CENSUS (D = drawn on today's site; C = behind a closed door or a constant off, not drawn; X = no caller)

THE LAST COLUMN (CURES AFTER 10, the chair's word of 02:06 UTC on 2026-12-19, (3) (c)): what a reader sees now with the switch
off, P2 built: hidden; drawn in its own kind; unchanged; not reachable. Read from the code and from the pictures in
`pictures/launch-p2/` beside STATE.

| # | page | the control's words | skin | what a press does today | what stands round it only for it | hidden: can the reader still do or learn it? | what a reader sees now (P2, pushes 41 to 44) |
|---|---|---|---|---|---|---|---|
| 1 | Library, a frozen row at the limit (`SettlementCard` 383-392) D | "Upgrade" + pill | S1 | nothing (disabled) | the line "You have N active settlements, the limit." in the same row | the line stays true alone (a state); nothing lost that works | hidden (the button; the line "You have 3 active settlements, the limit." stays) |
| 2 | Library, a frozen row (`SettlementCard` 535-547) D | "Export PDF" | S1 gated | opens the launch dialog | none | yes for staff (not gated); a reader loses only the dialog | hidden |
| 3 | Library, bulk bar (`BulkActionBar` 151) D | "Export" | S1 gated | the launch dialog | none | as 2 | hidden |
| 4 | Library, a campaign's "Books and export" menu (`CampaignFolder` 270-293) D | "World book", "Player book", "Campaign PDF" | S1 gated | the launch dialog | the menu's own button "Books and export" stays, holding only "Import notes" | Import stays; the menu's name then speaks of exports it no longer holds: FOR THE CHAIR (no word may change) | hidden for a viewer whose exports are closed: the menu is not drawn and "Import notes" stands in its place, drawn in its own kind |
| 5 | Account, Subscription, free (`AccountSubscriptionSection` 143-152) D | "See Cartographer" + pill | S1 | nothing (disabled) | its own wrapper div | the plan is still read on Pricing | hidden |
| 6 | Account, Subscription, credit packs (`AccountSubscriptionSection` 204-233) D | three raw tiles: credits, price, "each", pill | S3 `data-skin` | nothing (disabled) | the packs' heading and intro above the three tiles | all three hidden leaves the heading over nothing: FOR THE CHAIR (hide the block whole by the same switch) | hidden (the block whole, heading and intro with it) |
| 7 | Account, auto-reload (`AccountAutoReloadPanel` 180-184) D | "Save auto-reload" + pill | S1 | nothing (disabled) | the panel's fields above it | the panel stays with fields and no save: FOR THE CHAIR | hidden (the panel whole), except for an account whose stored setting is on: the panel stays, its save once the box is unticked |
| 8 | Account, seat transfer (`AccountSeatTransferPanel` 288-315) D only for a nominee | "Accept: email me a code"; "Verify and pay $99" + pill | S1 | nothing (disabled) | the incoming transfer's card and the code field | the card stands with no act: FOR THE CHAIR | hidden (the code field with its button); the statement of the offer stays |
| 9 | Account, referral accepted (`ReferralRedeemBlocks` 233-242) D | t('account.redeemChoosePurchase') + pill | S1 | nothing | the accepted line above it | the line stays true alone | hidden |
| 10 | header account menu (`AccountMenu` 497-500) D, free tier | "Upgrade" + pill (MenuRow is a Button) | S1 | nothing (aria-disabled) | none | "Plan & credits" stays above it | hidden ("Plan & credits" stays) |
| 11 | Pricing, the plan's CTA (`PricingBands` 88-107) D | Cartographer's purchase label + pill | S1 | nothing (disabled) | the plan's column | the plan is still read; its column ends with no button | hidden (the button; the plan's column stands) |
| 12 | Pricing, credit packs table (`PricingTierCards` PackRow 92-107) D | "Buy for $N" + pill | S1 | nothing (disabled) | the row's pack and per-credit cells | the prices stay read; the buy cell is empty | hidden (the buy cells and the buy column's head; the prices stay) |
| 13 | Pricing, a money cell / an "also" line (`PricingBands` 140, `PricingTierCards` 75) D | the pill alone in a text cell | pill, no skin | none | none | not a control: NOT HIDDEN unless the chair rules the pill too | unchanged |
| 14 | Pricing moment card (`PricingMomentCard` 193-205) D | "See Cartographer" + pill | S1 | nothing (disabled) | the card's pitch above it | the card stands with no act: FOR THE CHAIR | hidden (the card whole) |
| 15 | Purchase pop-up, three pack tiles (`PurchaseModal` 281) D | raw `<button>`s with the pill | pill, no skin | nothing | none | NOT SKINNED | unchanged |
| 16 | Purchase pop-up, auto-reload consent (`PurchaseModal` 308) D | label with the pill | pill, no skin | none | none | NOT SKINNED (a consent: the chair's) | unchanged |
| 17 | Purchase pop-up, "Subscribe to Cartographer" (`PurchaseModal` 351) D | raw `<button>` + pill | pill, no skin | nothing | the sentence "Buying credits often? ... for N credits a month." | NOT SKINNED | unchanged |
| 18 | dossier export unlock (`ExportUnlockDialog` 64-71) D | "Continue to checkout" + pill nested in a span | pill, no skin | nothing | the dialog | NOT SKINNED | unchanged |
| 19 | export ladder (`DossierLadderModal` 169) D | a rung's label + pill nested | pill, no skin | nothing | the rung's description | NOT SKINNED | unchanged |
| 20 | dossier AI error, credits (`DossierSessionNotices` 61-64) D | "View plans" + pill | S1 | nothing (disabled) | the error line stays (it has its own words) | the error stays readable | hidden (the button; the error line stays) |
| 21 | a dossier: AI pass (`DossierNarrativeButtons` 54, 108) D | "Generate Narrative (N credits)", "Regenerate (N credits)" | S1 `variant="launch"` BY DESIGN (X-39) | IT WORKS: runs the narrative and spends credits | the free toggle "View Narrative" beside Regenerate | NO: hiding it removes a working paid feature. NOT LAUNCH-LOCKED: FOR THE CHAIR (my reading: out of the order) | drawn in its own kind (`variant="ai"`) |
| 22 | a dossier: welcome card (`WelcomeCreditCard` 173) D | "Narrate this settlement" | S1 `variant="launch"` | IT WORKS: the one free narrative | the card "One free narrative", "Cost: 5 credits / This one: free", "Maybe later" | NO: the card is there only for it. NOT LAUNCH-LOCKED: FOR THE CHAIR | drawn in its own kind (`variant="ai"`; the card whole) |
| 23 | a dossier, Actions box: the export (`DossierRail` 289 via `editModeVerbs`/`computeItems`) D | "Export dossier" / t('export.primaryCta'), state "At launch" | NOT SKINNED (lk-act) | the launch dialog | none | FOR THE CHAIR: no purple, so outside the order as written | unchanged |
| 24 | a dossier, Actions box: "Edit dossier" (`editModeVerbs` 22, `NextActionRail` 237) D, free tier | "Edit dossier", "At launch" | NOT SKINNED | nothing (disabled) | none | if hidden, a free reader cannot learn Edit mode exists: FOR THE CHAIR | unchanged |
| 25 | a dossier, Actions box: a purchase rung (`NextActionRail` lockForLaunch 269) D | the rung + pill on its hint | NOT SKINNED | nothing | none | as 23 | unchanged |
| 26 | forge box: "Export PDF" (`ExportDraftButton` with `BoxVerb`) D | "Export PDF", "At launch" | NOT SKINNED | the launch dialog | none | as 23. With a plain Button host (`Control`) it would be S1 | unchanged |
| 27 | a dossier, tab strip: Rumors and News as a teaser (`useLaunchTones`, `IndexTabs` `is-launch`, `MobileTabStrip`) D | the tab "Rumors" | S2 / S3 | opens the tab: for the maker THE TOWN'S OWN RUMORS, then the Realm's mark | the whole tab | NO: hiding the tab hides the town's own rumors from the maker. FOR THE CHAIR (my reading: draw the tab in its ordinary ink, not hide it) | unchanged (the row was wrong: see 27a) |
| 27a | CORRECTION (the chair's word of 00:43 UTC on 2026-12-19) | row 27 was wrong: the Rumors tab is drawn in plain ink already (CURES LOOK 2 unit (28)); only War and Faith take the launch tone, and both are hidden by their constants | | | | nothing built | unchanged |
| 28 | War, Faith tabs as teasers (same) C | (WAR_TAB_SHOWN, FAITH_TAB_SHOWN false) | S2 | | | not drawn | not reachable |
| 29 | Faith upsell `Verb launch` (`FaithSection` 277) C | "Awaken the pantheon" | S2 | | its sentence | Realm door closed | not reachable |
| 30 | deity upsells (`DeityAssignmentPanel` 196, 211; `EventComposerDeityField` 102) C | "Upgrade..." Buttons + pill INSIDE A SENTENCE | S1 | | the sentence around it ("... to author and assign deities.") | Custom content door closed; the day it opens, rule (b) hides the sentence with it | not reachable |
| 31 | Create, place in region (`PlaceInRegionCard` 74) C | "Upgrade" | S1 | | | Realm/custom doors closed | not reachable |
| 32 | Landing, Realm CTA (`LandingBelowFold` 717) C | t('realm.cta') | S1 | | its caption | Realm door closed | not reachable |
| 33 | Realm gate, map export, instant world (`RealmLockedGate`, `IconButton`, `InstantWorldEntry`) C | | S1/S3 | | | Realm door closed | not reachable |
| 34 | Custom content (`CustomContentGate`, `CustomContentEditor`, `ContentPackBar`, `CampaignContentBindingLifecycle`, Compendium tile) C | | S1/S3 | | | Custom content door closed | not reachable |
| 35 | `LaunchGatedExport` with `gated` and an engine-absent `sentence` (`CustomContentPanel`, `InstantWorldEntry`, binding sample) C | | S1 | the dialog with that sentence | | these are NOT purchases but unbuilt paths in the skin; behind closed doors today | not reachable |
| 36 | `BuyThisDossier` C | | S1 | | | `BUY_THIS_DOSSIER_ON` false | not reachable |
| 37 | `SettlementDetailActions` X | | S1 | | | no caller draws it | not reachable |
| 38 | `ActionRail` launch row X | | S3 | | | its one host (`NextActionRail`'s panel) is drawn through `DossierRail`, which uses ActionLine (row 23) | not reachable |
| 39 | the launch dialog's own "OK" (`AvailableAtLaunchDialog` 86) | "OK" | S1 `variant="launch"` | closes the dialog | the dialog | opens only from a gated control: unreachable once they are hidden | drawn in its own kind (`variant="primary"`); its doors are gated controls, hidden, so not reached from any page drawn today |
| 40 | samples (`samples/look/*`) X | | `--lk-launch-` | | | not routed | not reachable |

## WHAT THE CHAIR RULES BEFORE P2

1. Rows 21, 22: the AI pass wears the skin by the owner's own X-39 word and WORKS. Hidden, a working paid act goes. My
   reading: they are not "for launch" and stay.
2. Rows 23 to 26: drawn with no purple. My reading: outside the order as written; they stay.
3. Row 27: the Rumors tab: hide (and lose the town's rumors) or keep the tab in its plain ink.
4. Rows 4, 6, 7, 8, 11, 12, 14: what stands round each (rule (b)).
5. Rows 13, 15 to 19: the pill on an unskinned host: stays.
6. THE SWITCH'S NAME: proposed `launchControlsShown(env = import.meta.env)`, true only for `VITE_LAUNCH_CONTROLS_SHOWN ===
   'true'`. It need not be `VITE_PURCHASES_OPEN`: the order hides the controls while purchases are closed, and at launch
   both turn on.

## THE TESTS AND STORED FIGURES THAT READ THE PILL OR THE SKIN

- Unit and component (vitest), 42 files: `tests/components/` buttonLaunchSkin (20 reads), launchLock.dossier (19),
  launchGatedExport (12), exportGalleryException (11), dossierTabStripTone (11), oneDoorOneMark (10), galleryPostingFree (8),
  useLaunchTones (6), launchLock.pricing (6), launchLock.upsells (6), engineAbsentContentSample (6), exportLaunchTeaser (5),
  createFormFrame (5), launchLock.account (4), launchLock.libraryHeaderLanding (4), exportLaunchTeaserMapPack (4),
  engineAbsentBindingSample (4), engineAbsentInstantWorld (4), draftActionsInTheBox (4), lookSiteButtonCorner (4),
  accountMenuRows (2), actionsPanelRelocation (2), primitives/editorHalo (2), buttonInkBlot, creditsRecoveryOpensNoFreeNarrative,
  doorsCuresTeasers, lockedPriceSlots.census (1 each); `tests/ui/` dossierRailLive (9), organicVerb (8), organicIndexTabs (4),
  compendiumPanel.smoke (2), lookChromeIndexTabs (2), organicDevices (2), compendiumGrammar, editModeVerbsInTheBox (1 each);
  `tests/design/` contrast (9), pricingGround (1); `tests/lint/launchPillHostWrap.walker` (16); `tests/store/settlementEditorGate`
  (3); `tests/copy/wordsBuildC.pins` (2); `tests/lib/launchGate` (1); `tests/build/vendorPdfLazy` (2).
- THE SEAM: 45 test files read `purchasesOpen`; 24 mock `launchGate.js` with `importOriginal` (the new function would then
  answer false in tests and the pills vanish), 2 mock it WITHOUT `importOriginal` (the new export would be missing). So every
  case that proves the pill or the skin needs the switch ON by one seam. Smallest: one setup file beside the two in
  `vite.config.js` `test.setupFiles` that stubs `VITE_LAUNCH_CONTROLS_SHOWN=true`, and the new cases stub it off. That is a
  change to the test config: FOR THE CHAIR.
- Browser (Playwright, built with `--mode e2e`): `e2e/look-buttons-guarantees.spec.js` (waits for `[data-skin="launch"]` on
  Pricing), `e2e/flow-d-export.spec.js`, `e2e/visual-polish.spec.js`, `e2e/box-action-lines.spec.js`. With the switch off in
  the e2e build they red. Smallest: the switch's one line in `.env.e2e`: FOR THE CHAIR.
- STORED PICTURES: none (no spec stores a screenshot).
- STORED SIZES: the first-paint closure ceiling in `tests/build/vendorPdfLazy.test.js` (the account menu's launch-locked
  Upgrade brings `Button.jsx` and `launchGate.js` into first paint) and `verify:dist`'s budgets: the switch adds some tens of
  bytes; any rise is named FOR THE OWNER'S SIGNING, never re-recorded.
