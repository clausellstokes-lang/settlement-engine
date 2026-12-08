SITE-PAGE PRICING STOP <Pricing, part 0 pushed; part 1 not begun: waiting on the chair's rulings Q1-Q3> — base `ea155aa2ad4ceaf3ef29589b1842a4b0f01c5b25` (the join's tip, `lane/fourth-join-2026-12-06`)

# SITE-PAGE PRICING: STATE

Seat: SITE-PAGE PRICING, seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3). Branch `lane/site-page-pricing-2026-12-08`,
cut from the join at `ea155aa2ad`. One page: Pricing (`/pricing`, view `pricing`). Sample 2 (the chair's record,
`docs/chair/2026-12-05/sixteenth/site-look-research/samples/pricing/`: `new.html`, `extra.css`, `SECOND-PASS.md`).
NOTHING IN THE PRODUCT IS CHANGED ON THIS BRANCH YET. This commit is part 0 only.

Tools (committed, `tools/` beside this file): `wordsTable.mjs` (table (f); its output at the base is `words-base.tsv`).
Proof runs used the guard's `rebuild-guard/tools/proofPages.mjs` (`build --tree <base worktree>`, `take --only pricing,moment-card`).

## PART 0, MEASURED AT THE BASE (2026-12-08, 20:36 UTC by `date -u`)

### (a) The page today (signed out, purchases closed, Supabase not configured: the proof build)

| | 1440 | 390 |
|---|---|---|
| Page words (proof tool) | 754 (+13 shell) | 754 (+18 shell) |
| Height, screens | 3546 px, 3.94 screens of 900 | 5857 px, 6.94 screens of 844 |
| Headings | h1 Pricing; h2 (sr-only) tiers; h3 Wanderer, Cartographer, Surveyor, The Founder Charter; h2 One-time purchases; h3 bundle, Credit packs, task menu; h4 worked month; h2 comparison; h2 Questions | same |
| Body text size, line length, signs | NOT MEASURED (UNVERIFIED): the next step's first job, by `site-ground/tools/scrollCost.mjs`, `printMeasure.mjs` and the roadmap's sign count (V2: 40 and 41; gradients 18) | |

Printed text: `words-base.tsv` (side P) and the proof run's `pricing@1440.txt`. The page already prints the currency and tax
line (words lane): "The price on this page is the price at checkout, before tax. Prices are in US dollars."

### (b) THE MAP (top to bottom, the visitor's words, the device it becomes)

| # | Today | Device (sample's order) |
|---|---|---|
| 1 | "PLANS" kicker | sg-kicker if kept: the sample prints none (GONE, Q1) |
| 2 | "Pricing" | sg-head h1 |
| 3 | "Generate a town in seconds. Then run the region for years." + Realm's mark | sg-deck, product's words and the mark (door) |
| 4 | the anti-AI line, gold left stripe, italic | sg-prose lead (stripe goes) |
| 5 | the price-at-checkout line | sg-prose directly under the plan table (chair's order 3, MOVED) |
| 6 | (state) checkout failed, "Try again" | sg-notice, role alert, its button in sg-actions |
| 7 | (configured builds) redeem code field, referral field, redeem notice | A QUESTION (Q3): proposed sg-field pair above the table |
| 8 | two tier cards: name, tagline, price, lead line, ticked bullets, button; "MOST POPULAR" | the plan table: head row of plan names, Price row, action row; "MOST POPULAR" cut by ruling; taglines and bullets GONE (Q1) |
| 9 | the Surveyor card ("AI", lead, body, own-key line, "See the task menu") | the Surveyor section under a rule after the packs; body line and the menu link GONE (Q1, Q3) |
| 10 | the service line ("Set a realm to living...") + mark, gold stripe | a note row under the plan table's Simulation group (ruling 4), mark kept |
| 11 | Founder Charter band ("FOUNDER" badge, four lines, chairs held, "Request a chair") | h3 section under the table: one line + chairs held, sg-actions; badge and two lines GONE (Q1) |
| 12 | "Visit the Founders' Hall →" ghost button | in the Charter's actions: A RULE OF THE PAGE'S OWN (`pr-ghost`: the product's ghost Button as drawn) |
| 13 | the one-time band (tinted box): heading, bundle h3 + three lines + "Forge a settlement" | section under a rule, h2, h3, sg-prose, sg-actions plain button (tint goes) |
| 14 | three pack tiles (bordered, launch skin, % off marks) | a ruled table Pack / Each / locked buy button (A RULE OF THE PAGE'S OWN for the buy cell's width); % marks cut (ruling 7) |
| 15 | the packs' expiry line | `pr-terms` line under the table (A RULE OF THE PAGE'S OWN, 14 px working text) |
| 16 | task menu (list: name, credits, dollars), anchor line, worked month, estimate and failure lines | ruled table Task / Credits / Estimate; h3 + sg-prose |
| 17 | (state) "Payments are not available in local mode..." | sg-notice at the foot of the one-time section |
| 18 | comparison table (gold rule under head, uppercase groups) + engine line + Surveyor note | merged into the plan table (sg-table, sg-group heads); engine line as sg-prose under the h2; Surveyor note GONE (Q1) |
| 19 | the questions (details) | `pr-faq`: native details on hairlines (A RULE OF THE PAGE'S OWN) |

### (c) Ids and anchors

On the page: `pricing-tiers-heading`, `tier-wanderer-name`, `tier-cartographer-name`, `tier-cartographer-recommended`
(the "MOST POPULAR" badge's, goes with it), `tier-surveyor-name`, `founder-charter-name`, `one-time-heading`, `task-menu`,
`comparison-heading`, `pricing-faq-heading`, the redeem and referral fields' `pricing-*` ids. Links INTO a section from `src`:
none (searched for each id and `/pricing#`); every link into the page is the page itself (`/pricing`, `setView('pricing')`:
14 files). The one in-page link: "See the task menu" scrolls to `#task-menu`. Each id stays on the element that carries
its words after the change (`task-menu` on the task menu's heading), so the `#task-menu` scroll keeps resolving.

### (d) The pins (files read: `PricingPage.jsx`, `pricing/PricingTierCards.jsx`, `pricing/PricingBands.jsx`)

Run at the base, all green, CONFIRMED: 13 files, 179 tests: `tests/copy/pricingP9.test.js`,
`tests/copy/landingClaimsParity.test.js`, `tests/copy/tierWord.census.test.js`, `tests/components/sellingDoors.test.jsx`,
`tests/components/sellingDoorsPricingPage.test.jsx`, `tests/components/doorSites.walker.test.js`,
`tests/ui/pricingPageBands.test.jsx`, `tests/components/launchLock.pricing.test.jsx`,
`tests/components/lockedPriceSlots.census.test.js`, `tests/ui/pricingPageHydrationGate.test.jsx`,
`tests/ui/pricingPageVariant.test.jsx`, `tests/design/contrast.test.js`, `tests/lint/pageClashCensus.walker.test.js`.
Also read these files, NOT YET RUN (the next step runs them by name): `tests/components/accountReferralRedeem.test.jsx`,
`buttonLaunchSkin.test.jsx`, `copyRawKeyRender.test.jsx`, `featureErrorBoundary.test.jsx`, `founderPurchasePathAbsent.test.jsx`,
`invitationOnlyTiers.census.test.jsx`, `launchLock.account.test.jsx`, `publicChromeFloor.census.test.js`,
`referralFunnelTelemetry.test.jsx` (all `tests/components/`); `tests/config/entitlementLadder.enforcement.test.js`,
`tests/config/tierFacts.contract.test.js`, `tests/design/deepCraftKillList.test.js`, `tests/lint/launchPillHostWrap.walker.test.js`,
`tests/lint/premiumGateSingleSource.test.js`, `tests/lint/rawButtonBaseline.test.js`, `tests/store/campaignRuntimeRouteGate.test.js`,
`tests/ui/accountSubscriptionSectionCta.test.jsx`, `tests/ui/founderTileRestore.test.jsx`, `tests/ui/howToUseLivingWorld.test.jsx`;
registers `scripts/.observed-shape-readers-baseline.json`, `scripts/mutation-coverage-manifest.json`; `e2e/support/pageProof.js`.
The door table naming these files: `tests/helpers/doorSites/selling.js`. Expected to move: the kill list's counts (they fall
with the cards' gradients and borders) and any test pinning the cards' DOM (`pricingPageBands`, `lockedPriceSlots`): figures
to be said before and after.

### (e) Who else renders it

`PricingPage.jsx`: only the `pricing` view. `PricingTierCards.jsx` (`TierCard`, `PackTile`): only `PricingPage.jsx`.
`PricingBands.jsx`: only `PricingPage.jsx`. `FounderTile.jsx`: the Account page (`AccountSubscriptionSection.jsx`), NOT
rendered on Pricing: not changed. `closedLines.js`: also `AnonTierTeaser.jsx` (Create): not changed.
THE MOMENT CARD (`PricingMomentCard.jsx`) renders on every view EXCEPT Pricing (`src/App.jsx:1036`,
`view !== 'pricing'`): it is not on this page and is not changed by this lane.

### (f) The words (by `tools/wordsTable.mjs`; whole output `words-base.tsv`)

106 of the sample's strings SAME. 29 not printed verbatim; 69 product lines the sample prints nowhere. Classed:
- RULED, cut by ruling: "MOST POPULAR" (the base STILL PRINTS IT: the chair's prompt, 5(b)); the row "The full
  deterministic engine" (sample ruling 5); the packs' "17% OFF" and "34% OFF" (ruling 7).
- THE CURRENCY AND TAX LINE: PROVEN as to the currency (the owner, 2026-12-08) and tax (2026-12-06). The base prints
  "The price on this page is the price at checkout, before tax. Prices are in US dollars."; the sample's version adds
  "No setup fees, no seat math, no surprise renewals.", which the base does not print: THE PRODUCT'S holds.
- THE PRODUCT'S (words ruled after the sample; the product holds): the deck ("Generate a town in seconds. Then run the
  region for years."); the bundle's three lines; the packs' subhead ("...Credits bought in a pack do not expire.") and
  expiry line; the task menu's intro; "Credits are $0.20 each in the starter pack..."; "A task that fails refunds its
  credits automatically."; the FAQ's heading "Questions" and its answers; the Charter's lines.
- SAMPLE-NEW (not built until ruled): "Free forever"'s "forever"; "Billed monthly. Cancel at any time; access continues
  to the end of the period paid for."; "A one-time purchase."; "AI · early access"; the heads "Pack", "Each", "Task",
  "Estimate", "Price", "Action"; the plan table's "Per task" casing.
- CELL WORDS the chair's third-pass orders set (Q2): "3" and "Unlimited" (product "3 saves", "unlimited"); "Not
  included" and "30" under "Narrative credits every month"; the head "Wanderer" (product "Free").
- GONE, no ruling names them (they STAY until ruled, Q1): kicker "PLANS"; both tier taglines; both cards' lead lines and
  their bullets (13 lines, 7 with the Realm's or Custom content's mark); the Surveyor's body line; "See the task menu";
  "FOUNDER"; "The Hall is a place in the credits, not a revenue lane."; "The chairs are not for sale. A seated chair
  carries 30 credits."; the comparison's Surveyor note.

### (g) The controls

| Control today | What it does (by state) | Where the sample puts it |
|---|---|---|
| Wanderer button | signed out / paid: "Start free", to Create; a free member: "Current plan" | action row, column 1 (`sg-btn--main`) |
| Cartographer button | "Subscribe" + "Available at launch", LOCKED while purchases are closed; open: gold, to checkout; disabled while the session loads; "Redirecting…" in flight; premium or staff: "Manage subscription" (billing, never locked) | action row, column 2 (launch skin as drawn) |
| "Request a chair" | to the Founders' Hall; a Founder: "Founder active" | Charter section |
| "Visit the Founders' Hall →" | to the Hall | Charter section (`pr-ghost`) |
| "Forge a settlement" | to Create | one-time section |
| three pack buttons | locked while closed; open: checkout for the pack | pack table, third column |
| "See the task menu" | scrolls to `#task-menu` | NOT SHOWN: A QUESTION (Q3) |
| redeem code field, referral field | configured builds only; attach to the next checkout | NOT SHOWN: A QUESTION (Q3) |
| "Try again" | on a failed checkout, repeats it | NOT SHOWN (a state): sg-notice |
| the FAQ's five questions | open and close | `pr-faq` |

### (h) The states

Signed out (the sample's); a free member ("Current plan"); premium or staff ("Manage subscription"); a Founder ("Founder
active"); the session loading (Subscribe disabled); checkout in flight ("Redirecting…"); checkout failed (notice + "Try
again"); a redeem notice (a status line); purchases open (gold buttons, no pill); Supabase not configured (buttons
disabled, the local-mode line); the seat count resolved or not (chairs held, or the fallback line); the simulation-copy
flag on or off (the cards' taglines and bullets switch). Each is served by the action row's cells, an sg-notice or a
status line, EXCEPT the flag's two copies of the bullets, which depend on Q1.

## QUESTIONS SENT TO THE CHAIR (part 1 waits on them)

- Q1. The GONE rows no ruling names (list in (f)): cut with the cards, or kept (in which device)?
- Q2. The cell words the third-pass orders set ("3"/"Unlimited", "Not included"/"30", the head "Wanderer"): build them
  (a word change in a layout commit), or keep the product's ("3 saves"/"unlimited", "Free")?
- Q3. The three controls the sample does not show (the redeem and referral fields, "See the task menu"): where?

## REDS ON THE BASE THAT ARE NOT THIS LANE'S (not chased)

`presumedThings.walker` (Privacy's row); `phoneChromeFloor` (rows waiting on the owner's signing); `voiceMechanics` (two);
`architectureFreshness` doc counts; `tests/copy/hallWordsPin.test.jsx`; the manifest's totality for
`tests/design/siteGrammarSheet.test.js`.

## FOR THE OWNER: nothing changed on the page yet.
## FOR THE OWNER'S SIGNING: nothing.
## FOR THE OWNER'S VETO: nothing yet (part 1 lists every line old beside new).

## RESUME PLAN (a successor starts here)

1. Read the chair's answers to Q1-Q3 (by message to this seat, or the chair's record).
2. Measure (a)'s missing rows at the base: build the base (`git worktree add --detach <dir> ea155aa2ad`, link
   `node_modules`, `npm run build`, `npx vite preview --outDir <dist> --port 4181`), then `site-ground/tools/scrollCost.mjs`
   and `printMeasure.mjs` at 1440 and 390; the body size and line length from the proof run's page; the signs.
3. Run (d)'s not-yet-run files by name at the base; write their figures here.
4. Red first: `tests/design/pricingGround.test.jsx` (new): the page's root is `.sg`; no element in it carries an inline
   size, border-left, radius, shadow or background except the launch skin's buttons; each id of (c) present. Red at the base.
5. The recipe, steps 3-6: `WASH_NAMES` + `'pricing'`; generate `src/styles/wash/wash-pricing.css`; `VIEW_GROUNDS.pricing =
   { wash: 'pricing', width: 'working' }`; compose in `PricingPage.jsx` (the plan table from `ENTITLEMENT_LADDER`, prices
   from `tierPriceSlot`, packs from `getActivePacks()`, tasks from `TaskMenu`'s sources: no number typed); the page's own
   stylesheet `src/styles/pricingPage.css` from `extra.css` under `.sg`; one arm at the END of
   `tests/design/siteGrammarSheet.test.js` under a `// pricing` heading. The locks, the pills and the doors' marks as they are.
6. Pictures (one commit under `pictures/`, sha to the chair at once), then the proofs (steps 7-8), then the join's merge.
