> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

SITE-PAGE PRICING 3 STOP <(b), pins: 9 of 19 cured in wip-L.patch, 10 left; pictures pushed 51f02abe8> | SITE-PAGE PRICING 2 STOP <Pricing, L (the layout) composed but NOT committed to the product: 20 pins to re-cast; the work is `wip-L.patch`> (first seat: STOP <part 0>) — base `ea155aa2ad4ceaf3ef29589b1842a4b0f01c5b25` (the join's tip, `lane/fourth-join-2026-12-06`)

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


# SITE-PAGE PRICING 2

HEAD at start: `3edb2ea7668d61b31f0a5a47b6878a2bdf1a639f` (base of the lane: the join `ea155aa2ad`). The chair's answers to Q1-Q3
are in this seat's seating prompt (the chair's session); their substance is carried below where it binds.
NOTHING OF THE PRODUCT IS CHANGED ON THE BRANCH YET. The layout L is written and saved as `wip-L.patch` (beside this file):
`git apply docs/chair/2026-12-08/seventeenth/site-pages/pricing/wip-L.patch` from the root reproduces it exactly.

## (i) THE MEASURES PART 0 LEFT (base build of `3edb2ea766` = the base's product; 2026-12-08)

Scroll cost (`scrollCost.mjs --runs 3`), dropped frames: 1440: 12, 13, 6 (worst 13; frames 270, paints ~590);
390: 12, 2, 13 (worst 13; frames 507, paints ~1826). THE STOP LINE: twice the worst, 26 at each width.
Print (`printMeasure.mjs`): 1440: 3 PDF pages, 625,422 bytes, ground share 0.2915; 390: 5 pages, 656,171 bytes, 0.2823.
Body size and line length: NOT TAKEN (UNVERIFIED; the proof tool's page text at the tip is the place).
The not-yet-run files of (d) at the base: 19 files, 168 tests, ALL GREEN (CONFIRMED, `gate-tail`, exit 0).

## WHAT `wip-L.patch` DOES (the layout, L)

Files: `src/components/PricingPage.jsx` (the page on `.sg` / one working sheet `sg-sheet pr`; head kicker "Plans" + h1 + deck
with the Realm's mark; the anti-AI line as `sg-prose` lead; the failed checkout as `sg-notice` role alert with its rubric word
"Checkout" as `sg-label` and "Try again" in `sg-actions`; the plan section; the riders under the price paragraph; Charter;
one-time; Surveyor + task menu; FAQ), `pricing/PricingBands.jsx` (ComparisonTable = THE PLAN TABLE; FounderCharterBand;
SurveyorBand with TaskMenu under it; PricingFaq; the CLOSED_* tables kept), `pricing/PricingTierCards.jsx` (TierCard and PackTile
GONE; `PlanLines`, `unstatedLines`, `STATED_ELSEWHERE`, `PackRow`), `src/styles/pricingPage.css` (from `extra.css`, colour
fallbacks stripped, `.pr-ghost` and `.pr-key-top` not carried, section F added), `src/config/pageBackgrounds.js` (`WASH_NAMES`
+ `pricing`; `VIEW_GROUNDS.pricing = { wash: 'pricing', width: 'working' }`), `src/styles/wash/wash-pricing.css` (GENERATED,
seed 95294; `--check` OK), `tests/design/pricingGround.test.jsx` (RED FIRST, new: 4 arms), `tests/design/siteGrammarSheet.test.js`
(the `pricing` arm at its END). NOT YET: the manifest rows (`scripts/mutation-coverage-manifest.json`), the plants.
Behaviour held in the code (to be proven by the pins): every button is the product `Button`; Subscribe keeps its lock, pill
(on GOLD_SOFT), `ctaDisabled` hydration gate, "Redirecting…", Manage subscription; the gold is Subscribe while purchases are
open and Start free (kind navigate) while closed; packs keep lock, pill, aria-label with the pill's words, `!isConfigured`;
"Visit the Founders’ Hall →" is the product's ghost Button. Numbers: tierPriceSlot, ENTITLEMENT_LADDER, getActivePacks,
SURVEYOR_SURFACE + resolveLiveStandardCost, approxDollarsForCredits, FOUNDER_SEAT_CAP, SINGLE_DOSSIER: none typed.

RED FIRST: `tests/design/pricingGround.test.jsx` at the base: 4 failed of 4 (CONFIRMED); with the patch: 4 of 4 green, and
`siteGrammarSheet` 13 of 13 green (CONFIRMED, this seat's runs).

## THE PINS WITH THE PATCH APPLIED (verbose run, all of (d) + the 19): 21 failing; each with its cure

- `pricingPageBands`: "same-engine missing" (RE-CAST: the ruled cut; the walker skips `LADDER_ROWS_NOT_PRINTED`); "says where
  Surveyor went" (RE-CAST: the note is cut, 3(d)); "tier-row cards: CTA last" (GOES: no cards).
- `pricingPageVariant`: flag OFF expects "unlimited saves" (a card bullet now stated by the ladder's row; RE-CAST to the row's cell).
- `sellingDoors` rows 33/35 (TierCard import: RE-CAST onto `PlanLines`), rows 37/38 (a `td` query: the row label is now `th`).
- `sellingDoorsPricingPage` row 36 (subtitle/service line: the query shape; the marks are rendered: check its selector).
- `launchLock.pricing` "the ladder marks its priced cells": the cell query (the tick cells now hold no text).
- `buttonLaunchSkin` "a locked credit-pack tile": imports PackTile (RE-CAST onto `PackRow`).
- `invitationOnlyTiers.census`: wants `isInvitationOnly(` in PricingPage: it IS there (`rowTiers`); its row-shape regex wants
  the old line; re-read its census row.
- `publicChromeFloor.census` (3 arms): PricingPage/PricingBands no longer call the floor helpers: the roster's baselines FALL
  (rows for those files to be removed; figures to be said old beside new).
- `launchPillHostWrap.walker` (2 arms): the hosts moved (PackTile/TierCard gone; PlanButton, PackRow new): re-cast WRAPS and
  OTHER_HOSTS by name.
- `premiumGateSingleSource`: a file no longer spells a raw premium comparison: delete its EXEMPTIONS row (a fall).
- `deepCraftKillList` tintedCallouts: 160 -> 157 (A CEILING THAT FALLS: lower it to 157 in L's commit; base 160, tip 157, -3).
- `copyRawKeyRender`/`featureErrorBoundary`: "Element type is invalid ... undefined" = an import of a removed export: re-cast.
- Selling doors' table (`tests/helpers/doorSites/selling.js`): the row for `PricingTierCards.jsx` ("tier bullets and pitch lines")
  now holds `PlanLines` (the kept lines, marked); PricingBands' row holds the plan table's rows, the service line (MOVED from
  PricingPage) and the task menu; PricingPage's row now holds only the subtitle. Walker count: say it before and after.

## 3(a), THE CARDS' LINES BESIDE WHAT NOW STATES THEM (default copy; the variant's in `STATED_ELSEWHERE.variant`)

| Card line | Stated now by |
|---|---|
| W lead "Generate any size, from hamlet to metropolis" | ladder row "Every settlement size" |
| W "3 saved settlements" | ladder row "Library saves" ("3 saves") |
| W "Keep any dossier’s PDF for $2.99, yours to re-download" | row "The settlement export bundle" ($2.99 per settlement) + the bundle section |
| W "Pay-per-use narrative refinement (credit packs)" | the one-time section's "Credit packs" (no subscription required) |
| C lead "Advance time and run the region for years" | row "The living Realm (advance time, neighbours)" |
| C "Custom content" | row "Custom gods, guilds, and goods" |
| C "Unlimited saves" | row "Library saves" ("unlimited") |
| C "Unlimited PDF and JSON export of every settlement" | row "The settlement export bundle" ("included") |
| W tagline "For the curious DM trying things out." | NOTHING: KEPT (in the Wanderer's column, row `pr-lines`) |
| C tagline "For the DM running a campaign." | NOTHING: KEPT |
| W "Share your settlements to the community Gallery" | NOTHING (the ladder holds viewing only): KEPT |
| C "Campaigns: link settlements into one living world" | NOTHING: KEPT |
| C "The self-ending war layer + the living pantheon" (Realm's mark) | NOTHING: KEPT, mark kept |
| C "Import settlements from the Gallery" | NOTHING: KEPT |
| C "30 narrative credits every month, then pay-per-use packs" | NOTHING: KEPT |

FOR THE CHAIR: the seven KEPT lines stand in the plan table's third row, each plan's in its own column, until ruled. PROPOSAL,
one for all: ladder rows (the sample draws exactly these: "Share your settlements to the community Gallery", "Import
settlements from the Gallery", "Campaigns + a chronicle that writes itself", the war layer, the pantheon, "Narrative credits
every month", "Credit packs"); BUT THE ENTITLEMENT LADDER HOLDS NONE OF THEM (its rows: every-size, saves, custom-content,
gallery-viewing, same-engine, living-realm, map-chains, export-bundle, surveyor-stages), and a ladder row needs an
`enforcement` (`entitlementLadder.enforcement.test`): that is the owner's, not a layout. So Q2's cells under "Narrative credits
every month" have NO ROW to stand in today. The taglines carry no entitlement: proposed CUT.

## 7(b), THE FLAG AND THE AUDIENCE LINE (inferred from source by search, UNVERIFIED at runtime)

`pricingSimulationCopy` is read once in PricingPage (`useFlag`); it switches the DECK (`pricing.variant.pageSubtitle` vs
`pricing.pageSubtitle`: a visitor reads it) and, with the patch, the kept lines and taglines in `PlanLines`. The audience line
(`useCopy().audience`) is read per plan; for an anonymous visitor ('new') it is null; for a known archetype it replaces the
tagline. No send or count found in `src/lib/flags.js` or `src/hooks/useCopy.js` (searched for track/emit/exposure/send).
Both reads are LEFT AS THEY ARE.

## FOR THE OWNER (once L lands; nothing has landed): the page becomes one sheet on the wash; the two cards and the comparison
become one table; the Surveyor and its task menu move below the packs; the price paragraph moves under the table; the realm
sentence moves under the Simulation group; the redeem and referral fields (configured builds) move under the price paragraph:
a person holding a code types it there, and the server attaches it to the next checkout (the checkout offers no code field).
CUT: "MOST POPULAR", "The full deterministic engine" row, "17% OFF"/"34% OFF", the Surveyor's body line, "See the task menu",
"FOUNDER" badges, "A seated chair carries 30 credits.", the Surveyor note, the two seat meters (bars, no words). MOVED: the
estimate line under the task table, before "What a month actually costs" (now h3, was h4).

## RESUME PLAN (SITE-PAGE PRICING 3 starts here)

1. `git apply` the patch; run `tests/design/pricingGround.test.jsx` (green) and the pins (lists: (d) above, this seat's 19).
2. Cure the 21 by the list above, each re-cast named old beside new in STATE; add the manifest rows; the plants for the
   red-first arms. Measure 3(c): at 390 on the wash, do Start free and Subscribe end above the pinned bar (sample: 775 vs 799)?
   Keep or cut the kicker by that figure.
3. Commit L (layout + the kill-list ceiling 160 -> 157 together), push, STATE. Then the pictures (one commit, sha to the chair
   at once), then W1 (only the heads and cells the ladder holds: see 3(a)'s note), W2 (check the Billed-monthly words against
   the Terms and the Account page's cancel answer), the proofs, the join's merge.


# SITE-PAGE PRICING 3

HEAD at start: `735f454c23a4438923a8ccf53a66e585554c4903` (the expected tip; SITE-PAGE PRICING 2's STOP). This seat is the lane's one writer.

## THE CHAIR'S RULINGS ON 3(a) (the seating prompt of SITE-PAGE PRICING 3, 2026-12-08; they bind this lane)

- THE TWO TAGLINES ARE KEPT: each plan's one line stands under its name in the table's head; for a visitor of a known kind
  the audience line stands in its place, exactly as today. The copy flag's reads stay as they are. (The accepted sample has no
  such line: named for the owner as his to strike.)
- THE FIVE LINES A PLAN CARD STATES THAT NOTHING ELSE STATES ("Share your settlements to the community Gallery"; "Campaigns:
  link settlements into one living world"; "The self-ending war layer + the living pantheon" with its mark; "Import
  settlements from the Gallery"; "30 narrative credits every month, then pay-per-use packs") ARE KEPT, words and marks
  unchanged, in each plan's column as the patch has them, PROVIDED NO NEW WORD IS PRINTED TO HOLD THEM (no new row label; if
  one is needed: a stop for the chair). NO ROW IS ADDED TO THE ENTITLEMENT LADDER by this lane (the ladder is the paid
  surface's configuration, each row with its enforcement: the owner's). Named for the owner: five facts a plan card states
  have no ladder row.
- W1's ROW "Narrative credits every month" ("Not included" and the monthly figure) is composed BY THE PAGE from the pricing
  configuration; it is not a ladder row. Its figure's source: `TIERS.cartographer.monthlyCredits` (`src/config/pricing.js`,
  30). (The card line today prints the figure as a literal inside its copy string, `src/copy/en.js` ~614 and the variant ~702;
  the configuration is the number's home, so the row reads it there.) When W1 lands, the card line "30 narrative credits every
  month, then pay-per-use packs" goes in the same commit. If a pin requires every row of the plan table to be a ladder row:
  a stop for the chair, not loosened.

## (a) THE PICTURES (2026-12-08T21:17Z)

Committed alone in `51f02abe8` (`pictures/`: 14 JPEG at quality 70, 67-140 KB each, and a README). Taken from this tree with
`wip-L.patch` applied and built (proofPages `build`, both builds), beside the base's build of `735f454c2`; the code field's
screens from the configured build with "Have a code?" opened; signed in on the free tier by the proof support's `prepare`
(`who: 'free'`). The sample mounted on this lane's own tip build (e2e) by a scratch copy of `samples/grammar/mount.cjs`
whose only change is its hiding rule: on the tip the page's own root is `.sg`, so the drawing's `:not(.sg)` hid nothing and
the fragment stacked under the product (11 screens); the copy hides every child of `main` but the mounted fragment.
Figures seen on the way (for (f), not yet the measures): page height at 1440, base 3546 px, patch 5142, sample 5.5 screens
(~4950); at 390, base 5857, patch 6032, sample 6.7 screens (~5650). In the pictures the taglines stand in the plan table's
third row (the patch's place); the chair's ruling moves them under each plan's name in the head: done in (c).
The patch is NOT applied to the committed tree (reverted after the build; `git apply` reproduces it).

## (b) THE PINS (2026-12-08T21:25Z): 9 OF 19 CURED, IN `wip-L.patch` (RE-SAVED BY THIS SEAT; NOT LANDED)

With the predecessor's patch applied, the pin list (the 34 files of part 0 (d), the 19, `pricingGround` and `siteGrammarSheet`)
ran 19 red, not 21: `copyRawKeyRender` and `featureErrorBoundary` no longer fail (CONFIRMED, verbose run). After this seat's
cures: 10 red, 354 green of 364 (CONFIRMED). The patch now also holds THE TAGLINE MOVE (the chair's ruling): `PlanLines` split
into `PlanTagline` (the tagline, or the audience line for a known visitor, under the plan's name in the table's price row,
the head) and `PlanLines` (the kept lines only, in the `pr-lines` row); CSS `.pr-price-row .pr-standing`. The patch's
long dashes (78; the predecessor's 71) are the repository's own lines carried in the diff, none written by this seat.

| Pin | Guaranteed | Guarantees now (same sentence) | What moved |
|---|---|---|---|
| `sellingDoors` row 33/35, closed | every closed bullet and pitch line wears the mark; the open ones do not | the same | host `TierCard` -> `PlanTagline` + `PlanLines` (cartographer). The bullets the ladder now states ("Advance time and run the region for years", "Custom content"; variant "Advance time and the region runs for years") are printed and marked by ladder rows (row 37/38's list). Marked lines: default 3 -> 1 (war layer), variant 6 -> 4 (tagline, war, pantheon, chronicle); audience line still first |
| `sellingDoors` row 33/35, open | no mark, every line as it reads | the same | the same host |
| `sellingDoors` rows 37/38, closed | the three rows and the two tasks wear the mark | the same | the plan table now also hosts row 36's service line (`tr.pr-note`); the rows are read without it. Rows marked: 3 -> 3 |
| `sellingDoorsPricingPage` row 36 (both) | each line ends with the two words / no mark when open | the same | `lineOf` reads `p, tr.pr-note td` (the service line's host: a paragraph -> the note row) |
| `launchLock.pricing` ladder cells | the ladder marks its priced cells and only its priced cells | the same | the scan reads the ladder's own rows (`tr:not(.pr-price-row):not(.pr-act-row):not(.pr-lines):not(.pr-note) td`); priced cells 1 -> 1 (the bundle) |
| `buttonLaunchSkin` locked pack | a locked credit-pack tile gives its parchment inks to the skin (the price shimmers, the rest is gold) | the same | host `PackTile` -> `PackRow`'s buy button, whose own text IS the price (the skin clips its shimmer to it); the rest of the control (the pill) keeps the skin's gold. FOR THE READER: the per-credit figure has LEFT the control (the row's "each" cell, the page's text ink, as the sample draws it) |
| `invitationOnlyTiers.census` | PricingPage filters its row by the shared predicate | the same, TEST UNCHANGED | cured in the product: a comment's `components/founders/*` opened a block comment for the census's stripper and hid the call; the comment now reads `components/founders/` |
| `deepCraftKillList` tintedCallouts | a ceiling that may only fall | the same | CEILING LOWERED 160 -> 157 (base 160, tip 157, -3) in the layout's commit |

Door sites (`doorSites.walker`): GREEN with the patch; its count before and after NOT YET SAID (left).

LEFT, 10 reds, each with its cure:
- `publicChromeFloor.census` (3 arms): the three Pricing files ARE the whole prose-floor roster (PricingPage 9, PricingBands 12,
  PricingTierCards 3 floored); with the layout they carry 0 (every size is now in `pricingPage.css` under `.sg`), so the roster
  rows fall and the anti-vacuity floor (">= 20" judged, roster ">= 3") cannot hold. A FLOOR THAT MOVES: for the owner's signing,
  old beside new, or re-point the prose arm to the page's stylesheet (no font-size in it below the phone prose floor). The
  chrome roster rows for the same files also fall (its diff shows PricingPage's row). Not decided: the chair's or the owner's.
- `launchPillHostWrap.walker` (2): WRAPS and OTHER_HOSTS by name: PackTile/TierCard gone, PlanButton (PricingBands) and
  PackRow (PricingTierCards) new; both wrap (`flexWrap: 'wrap'` while locked).
- `premiumGateSingleSource`: delete the EXEMPTIONS row of the file that no longer spells a raw premium comparison (a fall).
- `pricingPageBands` (3): "same-engine missing" (re-cast: the walker skips `LADDER_ROWS_NOT_PRINTED`, the ruled cut); "says
  where Surveyor went" (the note is cut by ruling: re-cast or retire with its ruling named); "tier-row cards: CTA last" (no cards:
  re-point to the action row: each plan's button stands in the row after its name and price).
- `pricingPageVariant` flag OFF "unlimited saves": now the ladder's "Library saves" cell ("unlimited"): re-point to that cell.

## RESUME PLAN (SITE-PAGE PRICING 4 starts here)

1. `git apply docs/chair/2026-12-08/seventeenth/site-pages/pricing/wip-L.patch`; run the pin list by name (part 0 (d), the
   19, `tests/design/pricingGround.test.jsx`, `tests/design/siteGrammarSheet.test.js`): expect 10 red, the LEFT list above.
2. Cure the 10 (the publicChromeFloor one may need a ruling first); say `doorSites.walker`'s count before and after; add the
   manifest rows (`scripts/mutation-coverage-manifest.json`) and the plants for the red-first arms.
3. (c) Land L and the re-casts in ONE push, separate commits; then the view on the wash (`pricing` is listed by the patch:
   `WASH_NAMES` + `VIEW_GROUNDS.pricing`); say the phone position kept.
4. (d) W1 (the row "Narrative credits every month" from `TIERS.cartographer.monthlyCredits`, the card line going with it), W2.
5. (e) the proofs; (f) the measures (the patch's page: 1440 5142 px against the sample's ~4950, +4%; 390 6032 against ~5650,
   +7%: within the tenth, to be measured properly), the merge of the join, the pictures removed, close.
   Before any push, revert the patch from the tree (`git apply -R`): the push hook gates the working tree.

SITE-PAGE PRICING 3 STOP <(b), pins: 9 of 19 cured in the patch, 10 left>


# SITE-PAGE PRICING 4

HEAD at start: `e014024dea1bcb7de7e813d3033e4313e6d35c32` (SITE-PAGE PRICING 3's STOP). The lane's one writer.

## THE CHAIR'S RULINGS THIS SEAT WAS SEATED WITH (2026-12-08; they bind this lane)

- The rulings of 3(a) stand (taglines under each plan's name; the five kept lines, no new word; no ladder row added;
  "Narrative credits every month" composed by the page from the pricing configuration, the card line going in the same commit).
- `publicChromeFloor.census`: THE RE-POINT IS ACCEPTED. The prose arm reads the page's own stylesheet: no size declared
  there is under the phone's prose floor. Its guarantee sentence stays word for word; its anchor against a vacuous pass is
  the count of size declarations it judges, pinned as a floor at the stylesheet's actual count; a plant proves it live.
- A pin that guards a selling door, a lock, a launch state or a premium gate keeps its guarantee word for word and is only
  re-pointed. A reader seat reads every re-cast before this lane joins: the table below.

## (A) THE TEN REDS LEFT: CURED (2026-12-08T21:49Z), with the patch applied in the working tree

The pin list (part 0 (d)'s 32 files, `pricingGround`, `siteGrammarSheet`): 34 files, 362 passed, 2 skipped, 0 failed
(CONFIRMED, `gate-tail`, exit 0; the 10 red at the seat's start, CONFIRMED by the same run before the cures).
One product change in the cure: `src/styles/pricingPage.css` drops `.sg .pr-plans .sg-group th { font-size: 12px; }` (phone
media query): the grammar's own rule (`siteGrammar.css` section 4, the same 600 px query, the more specific selector
`.sg .sg-table .sg-group th`) already sets those group heads to 12 px, so the computed size is unchanged (INFERRED from the
cascade; the 390 picture of (B) is the check). The sheet then declares 10 sizes, none under 14 px.

Door sites (`tests/components/doorSites.walker.test.js`): GREEN before and after. Its count: 47 rows over 36 files in the
four tables, BEFORE AND AFTER (CONFIRMED, a scratch count over `tests/helpers/doorSites/*.js`); the three Pricing files ask
the registry at the base and at the tip (base/tip `doorClosed(`/mark sites: PricingPage 3/2, PricingBands 4/5,
PricingTierCards 2/2). The selling table's three Pricing rows keep their doors and cure; their `what` words are re-said for
the plan table (PricingTierCards: the pitch lines under each name and the kept lines; PricingBands: the ladder rows, the
service line, the task menu; PricingPage: the subtitle alone, its service line moved to PricingBands).

Added for the new test file: `scripts/mutation-coverage-manifest.json` row `tests/design/pricingGround.test.jsx` (rationale,
four plants executed: below). `tests/lint/mutationCoverageManifest.test.js`: its one red is the base's (`siteGrammarSheet`'s
totality, named in part 0 as not this lane's); NOT cured here, so as not to write a row another lane may write: its pricing
arm's two plants are recorded below for whoever does.
The anchor walker (`negativeAssertionAnchor.walker`): this lane's new negative assertions carry `anchored:` markers; its one
red is the base's (`tests/build/washOutlines.test.js` lines 78, 79, red at the base, CONFIRMED in a scratch worktree of
`e014024de`). The sovereignty walker (`sovereigntyLightingContract.walker`): red at the base (estate 4165 against the
pinned 3996); at the tip 4166 (+1: `tests/design/pricingGround.test.jsx`). NOT this lane's to re-pin (a census figure that
rises: named for the owner, below). `sovereigntyKindPools.walker`: green.

## FOR THE READER SEAT: EVERY RE-CAST PIN (SITE-PAGE PRICING 3's nine and this seat's), one row each

Plants: each by a harness (`plants.py`, the seat's scratchpad) that asserts its anchor occurs once in the product file,
runs the pin by name, restores the file and checks its sha1 equal before and after (all 25: "restored=same", CONFIRMED).

| # | File | Guarantee sentence (unchanged unless said) | Old pointer | New pointer | Figure moved | Plant that shows it live |
|---|---|---|---|---|---|---|
| 1 | `tests/components/sellingDoors.test.jsx` row 33/35 | door closed: every closed bullet and pitch line wears the mark; the open ones do not | `TierCard` (cartographer) | `PlanTagline` + `PlanLines` (cartographer) | marked lines default 3 -> 1, variant 6 -> 4 (the others are now ladder rows, marked there: row 3) | `<LineMark>` removed from `PlanLines`: red |
| 2 | same, row 33/35 open | doors opened by the double: no mark, every line as it reads | `TierCard` | the same as row 1 | none | the mark's closed-door check removed (`UnderDevelopmentMark.jsx`): 5 open arms red |
| 3 | same, rows 37/38 | door closed: the three rows and the two tasks wear the mark | every `tr` of the comparison | every `tr` but `tr.pr-note` (the moved service line) | rows marked 3 -> 3 | the ladder row's mark removed (`PricingBands.jsx`): red |
| 4 | `tests/components/sellingDoorsPricingPage.test.jsx` row 36 (both arms) | the Realm's door closed: each line ends with the two words / open: no mark | `p` | `p, tr.pr-note td` | none | the service line's mark removed: the closed arm red |
| 5 | `tests/components/launchLock.pricing.test.jsx` | the entitlement ladder marks its priced cells and only its priced cells | every `td` of the section | `tr:not(.pr-price-row):not(.pr-act-row):not(.pr-lines):not(.pr-note) td` | priced cells 1 -> 1 (the bundle) | the ladder cell's pill removed: red (and row 9's OTHER_HOSTS red) |
| 6 | `tests/components/buttonLaunchSkin.test.jsx` | a locked credit-pack tile gives its parchment inks to the skin (the price shimmers, the rest is gold) | `PackTile`'s `pack-price` / `pack-per-credit` spans | `PackRow`'s buy button: its own text IS the price | NOTE FOR THE READER (SITE-PAGE PRICING 3's): the per-credit figure has LEFT the control (it is the row's "each" cell), so "the rest is gold" now covers the pill alone | the price wrapped in a `<span>`: red |
| 7 | `tests/components/invitationOnlyTiers.census.test.jsx` | every admitted reader really filters, and the way its row says | TEST UNCHANGED | cured in the product: a comment's `components/founders/*` opened a block comment for the census's stripper | none | the `/*` restored in the comment: red |
| 8 | `tests/design/deepCraftKillList.test.js` tintedCallouts | a ceiling that may only fall | 160 | 157 | A FALL: base 160, tip 157, -3 | one `SLATE_BG` added in `PricingTierCards.jsx`: red (`count <= 157`) |
| 9 | `tests/lint/launchPillHostWrap.walker.test.js` (2 arms) | WRAPS is exact: a new wrapping host or a lost wrap both red / OTHER_HOSTS is exact | WRAPS `PricingTierCards` 2 (TierCard Subscribe, PackTile); OTHER_HOSTS `PricingBands` 2 (two ladder cells) | WRAPS `PricingBands` 1 (`PlanButton`), `PricingTierCards` 1 (`PackRow`); OTHER_HOSTS `PricingBands` 1 (one `valueCell` site, rendered per column) | WRAPS sites 2 -> 2; OTHER_HOSTS sites 2 -> 1 (a fall; still two cells on the page) | `flexWrap` removed from `PlanButton`: red; from `PackRow`: red |
| 10 | `tests/lint/premiumGateSingleSource.test.js` | the census equals the set of src files spelling a raw premium comparison | EXEMPTIONS holds `PricingTierCards.jsx` | the row struck (its `tier.key === 'founder'` left with the cards) | EXEMPTIONS 34 -> 33 (a fall) | `k === 'founder'` added to `PricingTierCards.jsx`: red |
| 11 | `tests/components/publicChromeFloor.census.test.js` roster baselines | the roster baselines are exact in both directions | PricingPage 0/2/0, PricingBands 2/2/0, PricingTierCards 3/1/0 (chrome/prose/ruled) | 0/0/0 each | A FALL (named for the owner) | a bare 12 px paragraph size written into `PricingBands.jsx`: red |
| 12 | same, the prose floor | THE PROSE FLOOR: every prose-shaped size on a rostered surface passes through proseFontSize (WORD FOR WORD) | the JSX of the three files; anchor ">= 20 judged" | ALSO `src/styles/pricingPage.css` (`PROSE_FLOOR_STYLESHEETS`): every `font-size` there a px figure >= 14; anchor: >= 10 declarations judged (its actual count) | judged in JSX 24 -> 0; stylesheet 10 | 14 px -> 12 px on `.pr-per`: red; a declaration removed (9 < 10): red; a size in rem: red |
| 13 | same, prose-floor roster | the prose-floor roster baselines are exact in both directions | 9, 12, 3 floored | 0, 0, 0 | A FALL (named for the owner) | as row 11 |
| 14 | `tests/ui/pricingPageBands.test.jsx` ladder walker | every ruled entitlement row renders in the table | every ladder row | every row but the product's `LADDER_ROWS_NOT_PRINTED`, pinned `['same-engine']` (the sample's ruling 5); its label absent, the engine sentence present | rows walked 9 -> 8 | `surveyor-stages` added to the skip list: red |
| 15 | same, Surveyor | the comparison table says where Surveyor went | the table's note (`band4.surveyorNote`) | the ladder's `surveyor-stages` row ("per task") in the table, the note absent (cut by the chair's Q1), the Surveyor section following the table | none | the skip list plant: red; the note printed again: red |
| 16 | same, CTA | tier-row cards: the CTA is last and the spare height sits directly above it, never mid-card | each card's last child | the action row directly after the prices row; each plan's button alone in its cell | none | a `<span>` beside `PlanButton`: red |
| 17 | `tests/ui/pricingPageVariant.test.jsx` flag OFF | flag OFF renders the default tier framing under the unified subtitle | "unlimited saves" (a default card bullet; now the ladder's cell under both flags) | the default line "Campaigns: link settlements into one living world" present, the variant's "A chronicle that writes itself" absent | none | `PlanLines` forced to the variant: red |
| 18 | `tests/design/pricingGround.test.jsx` (new, red first) | the four arms (root, own look, ids, ruled tables) | (new) | (new) | (red 4 of 4 at the base) | a reading sheet: red; an inline corner: red; `task-menu` renamed: red; the plan table without `sg-table`: red |
| 19 | `tests/design/siteGrammarSheet.test.js` pricing arm (new) | every rule is under .sg and breaks none of the grammar's laws | (new) | (new) | none | a rule outside `.sg`: red; a `box-shadow` under `.sg`: red |

Old beside new for the owner (a fall at the final tree, ruling 4): the prose-floor roster's floored lines 9, 12 and 3 are 0,
0 and 0; the prose arm now judges the page's stylesheet (10 declarations, none under 14 px).

## (B) THE LANDING (2026-12-08T21:55Z)

`66d543bcf` the layout (product files, the wash, `pricingGround`, `siteGrammarSheet`'s pricing arm, the kill-list ceiling
160 -> 157, the manifest row); `a5af67628` the nineteen re-casts (the reader table above) and the selling table's words.
`wip-L.patch` is landed and removed in this STATE commit (`git show e014024de:docs/chair/2026-12-08/seventeenth/site-pages/pricing/wip-L.patch` keeps it).
Gates before the commits (the tree equal to the two commits): the pin list 34 files green; `mutationCoverageManifest` red on
the base's row only; `negativeAssertionAnchor` red on the base's `washOutlines` only; `npm run lint` 0 errors (41 warnings),
`typecheck:ratchet` and `typecheck:domain:strict` exit 0 (CONFIRMED, `gate-tail`). Long dashes on the lines this lane adds: 0
(the patch's 11 new comment lines re-said with a hyphen; carried lines of the repository untouched).

## FOR THE OWNER'S SIGNING (old beside new; this seat signs nothing)

- `sovereigntyLightingContract.walker`, the estate's file count: pinned 3996; the base 4165 (red there, not this lane's);
  the tip 4166 (+1, `tests/design/pricingGround.test.jsx`, the page's red-first arm).

## FOR THE OWNER (falls, at the final tree)

- The public floor's census: the prose-floor roster's floored lines 9, 12 and 3 (PricingPage, PricingBands,
  PricingTierCards) are 0, 0 and 0; its chrome roster's Pricing rows 0/2/0, 2/2/0, 3/1/0 are 0/0/0; the prose arm now
  also reads `src/styles/pricingPage.css` (10 size declarations, none under the 14 px phone prose floor).
- The premium census's exemptions 34 -> 33; the launch pill's other hosts in PricingBands 2 -> 1 source site.

## (B) THE PICTURES AND ONE CURE THEY SHOWED (2026-12-08T22:06Z)

`53ffa57dd`: two pictures alone (`pictures/1440-08-top-landed.jpg` 197 KB, `390-08-top-landed.jpg` 84 KB, JPEG q70, one
viewport each, base `e014024de` beside the tip, the proof tool's `build` and `prepare`, anon, the e2e build) and the README's
rows. The 390 picture first showed a DEFECT of the landing: the Cartographer's tagline mark "Under development" ran past its
column and was clipped (the mark is `nowrap` with no break before it). Cured in `f7f56b8c6`, before the pictures: the page's
own sheet sets the mark in the plan head `display: inline-block`, so it takes the next line whole (`!important` was tried
first and refused by `siteGrammarSheet`'s law). Measured at the tip, 390: the group heads' computed size 12 px (CONFIRMED,
the cure of (A) changed no pixel there). Gates after the cure: `siteGrammarSheet`, `publicChromeFloor`, `pricingGround`,
`sellingDoors` 52 of 52 green.

## RESUME PLAN (SITE-PAGE PRICING 5 starts here; unit (C) NOT STARTED: this seat's context would not carry it)

Builds for the proofs exist only in this seat's container; rebuild: base = `e014024de` (a scratch worktree with
`node_modules` linked), tip = the lane's tip, `node docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs build
--tree <tree> --work <dir>` (about 3 minutes each, one at a time).
1. (c) THE WORDS. W1, as the chair ruled: the row "Narrative credits every month" composed by the PAGE in `ComparisonTable`
   (`src/components/pricing/PricingBands.jsx`, under the AI group or after the ladder: say which), cells "Not included" (the
   ladder's `band4.notIncluded`) and `TIERS.cartographer.monthlyCredits` (`src/config/pricing.js`, 30); NOT a ladder row
   (`ENTITLEMENT_LADDER` is the owner's). In the SAME commit the card line "30 narrative credits every month, then
   pay-per-use packs" leaves the Cartographer's kept lines: add its index to `STATED_ELSEWHERE` (`PricingTierCards.jsx`, base
   and variant; the line is `src/copy/en.js` ~614 and the variant ~702) and say it in table 3(a). The row's label
   "Narrative credits every month" is the page's own words (the sample's third pass, item 11): check the label's home in
   `src/copy/pricingPage.js` before writing it; if no ruled string exists, STOP for the chair (a new word). Re-run the pin
   list (`pins.txt` = part 0 (d)'s 32 files + `pricingGround` + `siteGrammarSheet`): `sellingDoors` 33/35 counts the kept
   lines and `pricingPageBands`' ladder walker reads the table; plants for any arm that moves.
   OPEN, ASK THE CHAIR before building: whether "the heads and cells the ladder holds" (Q2: the head "Wanderer" for "Free";
   "3"/"Unlimited" for "3 saves"/"unlimited") are W1's. The saves cells are the ladder's own strings and
   `pricingPageBands`' walker pins them: changing them is the ladder's (the owner's), so this seat would build only the head.
   W2: compare the sample's "Billed monthly. Cancel at any time; access continues to the end of the period paid for." against
   the Terms and the Account page's cancel answer; SAMPLE-NEW until ruled (not built).
2. (d) THE PROOFS: text off the paper 0 at both widths with its plant; `scrollCost.mjs --runs 3` base beside tip, READ AS A
   SHARE (the chair's ruling, 2026-12-08T21:57Z, replacing the count of 26 wherever it is written): the share of frames
   dropped among the frames scrolled, on the WORST of at least three runs, with the raster time a frame beside it where the
   tool gives it; PASS when the tip's worst share is at most twice the base's worst share AND its raster time a frame at most
   a quarter above the base's; write the count and the frames beside every share. Base (SITE-PAGE PRICING 2's runs): 1440
   worst 13 of 270 (4.8%), 390 worst 13 of 507 (2.6%); its raster time a frame NOT TAKEN (take it in the same run as the
   tip). The base page is longer than two screens at both widths, so /terms is not the reference. The print (base 3 pages at 1440, 5 at 390); the proof tool `take` and
   `compare` base beside tip on the fixed set (every page but Pricing equal to the pixel at both widths) and Pricing's printed
   text and words; `tests/design/contrast.test.js`, `tests/lint/pageClashCensus.walker.test.js`; door tables before/after.
3. (e) THE MEASURES beside the sample's `MEASURES.md` (page length: at the patch, 1440 5142 px against ~4950, 390 6032
   against ~5650; re-measure on the landed page: more than a tenth over is a STOP).
4. (f) THE CLOSE: merge the join (COMMON-REBUILD point 11), the recipe's step 9 on the merge (`WASH_NAMES`, `VIEW_GROUNDS`:
   keep every lane's entries, run the wash generator and its `--check`), the gates again, the pictures removed in the commit
   before the close, FOR THE OWNER'S VETO (every string old beside new, wave 5), close `SITE-PAGE PRICING BUILT <sha>`.

NOT THIS LANE'S, left red: `mutationCoverageManifest` (siteGrammarSheet's totality), `negativeAssertionAnchor`
(`washOutlines`), `sovereigntyLightingContract` (the estate count), and the base's reds listed in part 0.

SITE-PAGE PRICING 4 STOP <(C), the words: not started>

----
# SITE-PAGE PRICING 5

HEAD at start: `cb7c3160918b786d01cf1597c00bbfa3185df884` (`git rev-parse HEAD`). The lane's one writer.
Seated with the chair's rulings on the words (unit (c), (a) to (g)); they bind this lane and are not repeated here.

## (C) THE WORDS (2026-12-08T22:31Z): three commits, the last two each one revert

- `3ebd9d037` (a) (b) (d: the packs) (e) (f) (g): the plan table's head is each plan's name (printed once, from
  `getTierDisplayName`, the id `tier-<key>-name` on the head cell); the price row keeps the tagline, then the price;
  the buttons' row has a header cell "Action" spoken only (`sg-vh`; the sample's is `sg-vh` too, so no visible
  word: FOUND HIDDEN); the AI group's first row, the page's own (not a ladder row): "Narrative credits every
  month", cells `band4.notIncluded` and `TIERS.cartographer.monthlyCredits` (30), where the sample draws it (first
  in the AI group); the card line leaves (`STATED_ELSEWHERE` base cartographer `[0,3,5,6]` -> `[0,3,5,6,7]`,
  variant `[0,5,7,8]` -> `[0,5,7,8,9]`; TABLE 3(a) GAINS: base 7 / variant 9 "30 narrative credits every month,
  then pay-per-use packs": stated by the row "Narrative credits every month"); the packs' heads; "A one-time
  purchase." directly under the packs' table (above the kept expiry note); the billing line under the button of
  the plan whose `billing` is `'monthly'` (the Cartographer). `.pr-name` (its 16 px rule) left the sheet.
- `ee34dc9f7` (d: the task menu): heads Task / Credits / Estimate; the one cell "3 credits · ≈ $0.60" is two
  cells "3" and "≈ $0.60", as the sample draws them under its heads (WORDS.md row 82, "changed"). A JUDGMENT CALL
  OF THIS SEAT: the chair's "build the heads exactly as the sample prints them" against "nothing else of the
  words changes"; three heads cannot stand over one cell, so the cell split is the heads' consequence; in a
  commit of its own so that a veto is one revert. `band3.taskMenu.perTask` is gone from the copy.
- `bb8a109bd` (c): `entitlementLadder.js` display strings only: `${saveLimit} saves` -> `${saveLimit}` (still
  read from the tier facts), `'unlimited'` -> `'Unlimited'`, `'per task'` -> `'Per task'`. No pin read those
  strings (the pin list green before and after unchanged); every entitlement pin untouched and green. The
  `PricingBands.jsx` comment now says "3" (the free plan's 3 saves) and stays true. Left as written: three
  comments in pins (`launchLock.pricing`, `lockedPriceSlots.census`, `entitlementLadder.enforcement`) cite
  "3 saves" / 'per task' as historical examples; no assertion reads them.

(f) THE TERMS, to the letter (`src/components/legal/TermsPage.jsx` 182-187): "The Cartographer plan is billed
monthly through Stripe. You can cancel at any time from your account. When you cancel, your access continues to
the end of the billing period you have already paid for, and you are not charged again." Both halves said:
BUILT. The Account page's cancel answer (`src/copy/en.js` accountFaq `cancelAnytime`): "Cancellation takes effect
at the end of your current billing period; you keep access until then." Nothing against it.

Gates: the pin list (29 files by name: part 0 (d) + `pricingGround`, `siteGrammarSheet`, the reader table's files)
323 passed, 2 skipped, 0 failed after each commit (CONFIRMED, `gate-tail` exit 0); eslint on the changed files 0;
`negativeAssertionAnchor` red on the base's `washOutlines` 78/79 only. Door sites: no `doorClosed(`/mark site
added or removed (the walker green in the pin list). Long dashes added: 0.

## READER TABLE, CONTINUED (rows 20 to 24; plants by `tools/plant.py` in this seat's scratchpad: anchor once,
run by name, restore, sha1 equal: all "restored=same")

| # | File | Guarantee sentence | Old pointer | New pointer | Figure moved | Plant |
|---|---|---|---|---|---|---|
| 20 | `tests/ui/pricingPageBands.test.jsx` CTA arm (row 16 re-cast again) | tier-row cards: the CTA is last and the spare height sits directly above it, never mid-card (UNCHANGED) | the plan from the price row's `.pr-name` id; the button the cell's only child | the plan from its head cell's id (`tier-<key>-name`); the button the cell's first child and its only control; whatever follows only `p.pr-terms` | none | a `<span>` after the button: red; an `<a>` after it: red |
| 21 | `tests/components/publicChromeFloor.census.test.js` prose arm's anchor | (unchanged) | `judged: 10` | `judged: 9` (`.pr-name` left the sheet) | A FALL 10 -> 9 | `.pr-per`'s size removed (8 < 9): red |
| 22 | `tests/ui/pricingPageBands.test.jsx` (new arm) | the narrative-credits row: the page composes it from the pricing configuration, and the card line is gone | (new) | (new) | none | the row's group renamed: red; the variant's card line restored: red |
| 23 | `tests/ui/pricingPageVariant.test.jsx` flag OFF (two lines added) | (unchanged) | (none) | the row's label present, the card line's tail absent | none | the base card line restored: red |
| 24 | `tests/ui/pricingPageBands.test.jsx` task-menu walker | every configured task renders with its exact cost + ≈$ (UNCHANGED) | the text contains `perTask`'s line | one row per task; its two cells equal `[credits, approxDollarsForCredits(credits)]` | none | a typed `+ 1` on the credits: red; the estimate cell dropped: red |

None of the five guards a selling door, a lock, a launch state or a premium gate.

## FOR THE OWNER'S VETO, WAVE 5 (every string the tip prints that the base did not, and the reverse)

| Where it prints | Old (base `cb7c31609`) | New | Mark |
|---|---|---|---|
| The plan table's head, first plan column | FREE | Wanderer | RULED (the chair's (b); the sample) |
| The price row, over each tagline | Wanderer / Cartographer (the name's second printing) | (gone: the name prints once, in the head) | RULED (b) |
| The buttons' row, its label | (nothing) | "Action", heard by a screen reader only, no visible word | NEW |
| The plan table, AI group, first row | (none) | Narrative credits every month: Not included / 30 | RULED (third pass, order 11) |
| The Cartographer's column, its kept lines (both copy flags) | 30 narrative credits every month, then pay-per-use packs | (gone: the row above states it) | RULED (a) |
| Under Subscribe | (nothing) | Billed monthly. Cancel at any time; access continues to the end of the period paid for. | NEW (the Terms' two halves, above) |
| The packs' table, its heads | (none) | Pack / Each / "Buy" heard only | NEW ("Each" stands over the kept "$0.20/ea": the sample prints "$0.20"; the cell's "/ea" not changed, as nothing ruled it) |
| ~~Under the packs' table~~ | ~~(nothing)~~ | ~~A one-time purchase.~~ | ~~NEW~~ STRUCK (SITE-PAGE PRICING 8, `5b3caa7e4`) |
| The task menu, its heads | (none) | Task / Credits / Estimate | NEW (`ee34dc9f7`) |
| The task menu, each task's cost | 3 credits · ≈ $0.60 (eleven rows) | 3 / ≈ $0.60, two cells | CHANGED with its heads (`ee34dc9f7`, one revert) |
| Library saves | 3 saves / unlimited | 3 / Unlimited | RULED (order 12; `bb8a109bd`, one revert) |
| The Surveyor AI stages, Cartographer | per task | Per task | RULED (the sample's casing; `bb8a109bd`) |

PUT BY THE CHAIR, WITHDRAWN BY THE CHAIR ON THE OWNER'S SELLING PIN; IF HE WANTS A LINE THERE HE WRITES IT.

NOT BUILT, FOR THE OWNER, one line each: "forever" after "Free" in the price row (the sample's; a promise about
the price). "AI · early access" over the Surveyor (the sample's; a claim about the Surveyor; the page prints "AI").
"Price", the sample's visible label of the price row (ruling 9 lists it; no table the chair named prints it).
"Credit packs", a row the sample draws in the AI group (a row the ladder does not hold; no ruling builds it).

## THE PICTURES (before 2026-12-08T22:46Z by `date -u`): `ad640fea8`, alone

`pictures/1440-09-plan-table-words.jpg`, `390-09-plan-table-words.jpg`: the plan table whole, `cb7c31609` beside
`44bb96996` (`tools/shot.mjs` on the proof tool's e2e builds, anon, its `prepare`/`settle`/`bringToRest`, the footer laid
in its place as the tool lays it, and bars fixed to the screen hidden for the shot). The `08-top-landed` pair is removed
there to hold the page at sixteen pictures (kept in `53ffa57dd`).

## (d), BEGUN: ONE CURE THE 390 PICTURE SHOWED (before 2026-12-08T22:46Z by `date -u`): `65a399f03`

A defect of the landing, before the words and after: five door marks in the plan table ran past their cells at 390
(the Cartographer's kept lines; the labels of three ladder rows), 8 to 70 px. The phone rule that f7f56b8c6 wrote for the
tagline's mark now names every mark in the plan table's kept lines and row labels. Measured by `tools/markclip.mjs`
(committed in the lane's tools folder with `serve.mjs` and `shot.mjs`): base 5, tip 5, tip with the rule injected 0
(INFERRED for the committed sheet until a rebuild: THE SUCCESSOR RUNS `node tools/markclip.mjs <tip work dir>` ON ITS
FIRST TIP BUILD AND WRITES THE 0). Gates: 5 pins 54 of 54 green.

## FOR THE OWNER'S SIGNING (unchanged by this seat): the estate count 3996 pinned; base 4165; tip 4166 (+1, `pricingGround`).
## FOR THE OWNER (falls this seat adds): `publicChromeFloor`'s prose arm judges 9 size declarations in the page's sheet (was 10).

## RESUME PLAN (SITE-PAGE PRICING 6 starts here; units (d) to (f) NOT DONE but the one cure above)

Builds: `node docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs build --tree <tree> --work <dir>`, one at
a time (about 3 minutes each). BASE for the proofs = `e014024de` (the page before the layout; SITE-PAGE PRICING 2's figures
were taken there); the pictures' "before the words" = `cb7c31609`. Serve a build: `node tools/serve.mjs <work>/e2e <port>`.
1. (d) THE PROOFS, on a fresh tip build: `markclip.mjs` 0 (above); `site-ground/tools/offPaper.mjs` 0 at 1440 and 390
   with its `--plant`; `site-ground/tools/scrollCost.mjs --runs 3`, base beside tip, READ AS A SHARE (the resume plan of
   SITE-PAGE PRICING 4, the chair's ruling of 21:57Z) WITH THE CHAIR'S SENTENCE OF THIS SEAT'S PROMPT, word for word:
   "Where a run scrolled so few frames that ONE dropped frame is by itself a larger share than the bar, the share cannot
   be read. Such a page passes when its worst run dropped no more than one frame, the middle run of its three dropped
   none, and its raster time a frame is no more than a quarter above the base's." Take the base's raster time in the same
   sitting. PRINT (`site-ground/tools/printMeasure.mjs`): the default print is the measure (base 3 pages at 1440, 5 at
   390); if the print with background graphics on differs from the base, write the figures and add NO print rule. The
   proof tool `take` and `compare` base beside tip on the fixed set (every page but Pricing equal to the pixel at both
   widths) and Pricing's printed text and words; `tests/design/contrast.test.js`, `tests/lint/pageClashCensus.walker.test.js`;
   `tests/components/doorSites.walker.test.js` with the sites counted (47 rows over 36 files before; this seat added no
   site). Push with STATE.
2. (e) THE MEASURES beside the sample's `MEASURES.md`, on the tip: the page's length (a tenth over the sample's is a STOP:
   at the patch 1440 5142 px against ~4950, 390 6032 against ~5650; the words added two rows' height and three lines).
3. (f) THE CLOSE: WHAT THE JOIN HOLDS IS READ BY ANCESTRY OF A NAMED SHA, never by a search of text. The join's tip was
   `25593112d2` at the chair's writing: fetch it, merge it (COMMON-REBUILD point 11), say the sha merged; the recipe's step
   9 on the merge (`WASH_NAMES`, `VIEW_GROUNDS`: keep every lane's entries; run the wash generator and its `--check`); the
   gates again; RE-RUN `mutationCoverageManifest` and `negativeAssertionAnchor` (green on the join since its merges of the
   ground and lane C) and the estate count, and say what each reads; the pictures removed in a commit of their own before
   the close; FOR THE OWNER'S VETO (this seat's table above, wave 5, plus anything the close moves); close
   `SITE-PAGE PRICING BUILT <sha>` with the join's sha merged and the reader's table whole (rows 1 to 24).
NEVER PUSH THE JOIN. The pin list: part 0 (d)'s files + `pricingGround`, `siteGrammarSheet` and the reader table's files
(29 files by name; this seat's list is `pins.txt` in its scratchpad, rebuilt from those three sources).

## AFTER THE STOP: THE CHAIR'S RULINGS OF 22:40 AND 22:52 UTC, DONE (by `date -u`, 2026-12-08T22:56Z)

- 22:40 (1): the task menu's two cells ACCEPTED, a veto row (above). ITS CONDITION, read: the only guard that reads a
  figure from the task menu is `pricingPageBands`' task-menu walker (row 24): it reads the same two figures from the same
  sources (`SURVEYOR_SURFACE.taskCosts` and the narrative schedule; `approxDollarsForCredits`) with an exact `toEqual`, not
  loosened; no price-slot census reads the task menu (`lockedPriceSlots.census` reads the ladder and the tier slots, green
  and untouched). The sentence stands: rows 20 to 25 re-cast or added, each planted, none a door, lock, launch or premium guard.
- 22:40 (2): the spoken-only head "Action" ACCEPTED, a veto row (above).
- 22:40 (3), the pictures of the packs and the task menu with their heads: NOT TAKEN (the 22:52 message took `ad640fea8` to
  the owner). THE SUCCESSOR TAKES THEM with `tools/shot.mjs` (change its selector to `table.pr-packs` / `table.pr-tasks`).
- 22:52 (1): the marks' cure is `65a399f03`, the page's sheet only (the mark's own file untouched); ITS ARM `4d2e35eae`: row 25 below.
- 22:52 (2): THE SAMPLE PRINTS THE CELL OTHERWISE, so the sample is followed (the chair: "follow the sample and tell me"):
  WORDS.md rows 50 and 96 draw the export bundle's Cartographer cell as THE TICK ("Included / Not included / included" ->
  "the tick / Not included", one form a meaning). `4ccdb3b89`, alone: in `entitlementLadder.js` the cell `'included'` ->
  `true`, the ladder's own form for an included entitlement (drawn as the tick, its spoken key "Included"). No row, id,
  axis or enforcement moves; the paywall predicate (`free !== cartographer`) reads the same; the entitlement pins green
  and untouched (30 files, 330 tests).

| # | File | Guarantee sentence | Old pointer | New pointer | Figure moved | Plant |
|---|---|---|---|---|---|---|
| 25 | `tests/design/siteGrammarSheet.test.js` pricing (new arm) | at 390 every door mark in the plan table stands whole inside its column | (new) | the phone block sets the mark `inline-block` for `.pr-standing`, `.pr-also`, `tbody th` in `.pr-plans` (jsdom lays nothing out; the page is measured by `tools/markclip.mjs`) | none | the `.pr-also` host dropped: red; `inline` for `inline-block`: red |

FOR THE OWNER'S VETO, WAVE 5, ADDED: The export bundle row, Cartographer: "included" (a word) -> the tick, spoken
"Included" (`4ccdb3b89`, one revert). "Action" (spoken only) stands above as NEW: a head a screen reader says and the page
does not print.

SITE-PAGE PRICING 5 STOP <(d), the proofs: the marks' cure and its arm landed, the measures not begun>

# SITE-PAGE PRICING 6

HEAD at start: `c854830fcfea186594e276dc58da6f849ef8e522` (`git rev-parse HEAD` after a fast-forward of the container's stale
checkout `3edb2ea76` to the lane's tip; the tree was clean). The lane's one writer. Seated with the chair's rulings (A), the
scroll proof re-ruled (22:42 UTC), and (B), the export row's cell; they bind this lane and are summarized where used.
The container had no `node_modules`: `npm ci` (lockfile unchanged). Builds by `proofPages.mjs build`, one at a time:
the tip (`c854830fc`), `cb7c31609` (before the words), `e014024de` (the proofs' base), each in a scratch worktree of the
seat's scratchpad (detached, `node_modules` linked), all three exit 0.

## (1) THE PICTURES: `75394d218`, alone (pushed 2026-12-08, before 23:24Z by `date -u`)

`pictures/1440-10-packs-and-export-row.jpg`, `390-10-...`: the packs' table with its heads and the lines under it ("A one-time
purchase.", the kept expiry note), and under it the plan table's export bundle row; `1440-11-task-menu.jpg`, `390-11-...`:
the task menu with its heads and two cells. Left `cb7c31609`, right `c854830fc`, by `tools/shot.mjs` (now taking a selector
and a text, and a second element to run on to: `62c461e7f`, `7edb19c7b`). The `05` and `06` pairs (the unlanded layout)
removed to hold the page at sixteen; kept in `c854830fc`. The chair has the sha.

## RULING (B): EVERY READER OF THE EXPORT ROW'S CELL (`export-bundle`.cartographer; `4ccdb3b89`: `'included'` -> `true`)

Searched in `src/`, `supabase/`, `tests/` for `export-bundle`, `ENTITLEMENT_LADDER`, `entitlementLadder`, `'included'`,
`.cartographer`, and the ladder's accessors (`flatMap((g) => g.rows)`, `group.rows`). `supabase/`: NO reader (no hit for any).

| Reader | What it does with the value | 'included' | `true` | Kind |
|---|---|---|---|---|
| `src/components/pricing/PricingBands.jsx` `ComparisonTable` `cell`/`valueCell` | prints it: `true` -> `<Tick/>` (the mark, `aria-hidden`, and `band4.included` "Included" in `sg-vh`); a string -> the string | the word "included" | the tick, spoken "Included" | PRINTS (the change the owner vetoes, wave 5) |
| same, `lockedCell` | the lock pill when purchases are closed and the cell's TEXT quotes money (`/[$£€]/`) | no currency: no pill | text `null`: no pill | reads the same |
| `tests/config/entitlementLadder.enforcement.test.js` `claims = row.free !== row.cartographer` | ENFORCES: a claiming row must resolve to a driven gate (`TIER_GATE.export`: free refused, premium granted); the claiming list is pinned `[..., 'export-bundle', ...]` | `'$2.99 per settlement' !== 'included'`: claims | `'$2.99 per settlement' !== true`: claims | ENFORCES, READS `true` AS IT READ 'included': NOT A STOP |
| same, rule B (`parity` rows: both cells `toBe(true)`) | only non-claiming rows | not reached | not reached | reads the same |
| `tests/components/lockedPriceSlots.census.test.js` (line 204) | lists string cells that quote money; pinned to `export-bundle.free` alone | a string, no currency: not listed | not a string: not listed | compares by pattern; reads the same |
| `tests/ui/pricingPageBands.test.jsx` ladder walker (line 184) | COMPARES WITH A STRING: every string cell must appear in the table's text | asserted "included" printed | `typeof` not string: SKIPPED | NAMED: the cell is no longer asserted by this walker; no other assertion pins that a `true` cell draws the tick (no file in `tests/` names `sg-tick` or `band4.included`). A coverage fall, not a failure |
| same, line 267 | `some(r => r.cartographer === 30)` (the narrative row is the page's, not the ladder's) | false | false | reads the same |
| same, line 147 | `surveyor-stages` only | not reached | not reached | |
| `src/copy/pricingPage.js` | the row's LABEL by its key (`'export-bundle': 'The settlement export bundle'`); not the cell | | | not a reader of the cell |
| `src/domain/interior/interiorExport.js`, `tests/interior/interiorExport.test.js` | name the "export-bundle" lane in a comment and a title; read `exportAccess.allowed`, never the ladder | | | not a reader |
| `src/store/authSlice.js` | `TIER_GATE[tier].export === true` (the gate itself; the ladder named in a comment) | | | not a reader |
| `tests/lint/settlementMapSurfaceAllowlist.walker.test.js`, `tests/lint/sovereigntyLightingContract.walker.test.js` | the file's path in an allowlist; comments | | | not a reader |

VERDICT: no reader enforces by the cell otherwise for `true` than for 'included'. `4ccdb3b89` STANDS (not reverted).

| # | File | Guarantee sentence | Old pointer | New pointer | Figure moved | Plant |
|---|---|---|---|---|---|---|
| 26 | `src/config/entitlementLadder.js` `export-bundle`.cartographer (`4ccdb3b89`; no test file changed) | the claim predicate `free !== cartographer` and its driven gate `TIER_GATE.export` (UNCHANGED) | `'included'` | `true` | `pricingPageBands` ladder walker: one string cell fewer asserted ("included"); the tick is asserted by no test | none planted (no test changed); the enforcement pin green and untouched |

FOR THE OWNER'S VETO, WAVE 5 (row, as the chair asked): The export bundle row, Cartographer: old "included" (a word) beside
new the tick, spoken "Included". `4ccdb3b89`, one revert.

## (2) (d) THE SCROLL, BY RULING (A): THE FIRST SITTING (2026-12-08 23:24:03Z to 23:26:26Z by `date -u`)

Tool: `tools/scrollCostByPass.mjs` (a copy of `site-ground/tools/scrollCost.mjs`, its counting unchanged; it names each
dropped frame [pass, place, ms]). Reference = `/pricing` at `e014024de` (the page before the layout), served from its
proof build on :4182; the page = `/pricing` at `c854830fc` on :4181. One sitting, turn about (base run, tip run), three
runs each, 1440 then 390. Place 0 is the first frame interval of a pass; "start" = places 0 to 3, "rest" = places 4 on.

| Width | Row | Run | Frames | Dropped | Raster ms a frame | Start dropped / frames | Rest dropped / frames |
|---|---|---|---|---|---|---|---|
| 1440 | base | 1 / 2 / 3 | 270 each | 4 / 9 / 15 | 15.721 / 17.312 / 16.318 | 2 / 4 / 6 of 12 | 2 / 5 / 9 of 258 |
| 1440 | tip | 1 / 2 / 3 | 444 each | 16 / 17 / 13 | 19.596 / 19.622 / 18.851 | 5 / 4 / 6 of 12 | 11 / 13 / 7 of 432 |
| 390 | base | 1 / 2 / 3 | 507 each | 2 / 3 / 2 | 4.905 / 4.895 / 4.887 | 1 / 1 / 1 of 12 | 1 / 2 / 1 of 495 |
| 390 | tip | 1 / 2 / 3 | 531 each | 8 / 6 / 3 | 2.374 / 2.321 / 2.150 | 3 / 3 / 3 of 12 | 5 / 3 / 0 of 519 |

Each dropped frame by pass and place is in the seat's scratchpad `scroll.log` and is the tool's own line; the shape: at 1440
the tip drops the first frame of passes 1 and 2 (the jump from the foot back to the top) at 56.7 to 89.8 ms in every run,
the base never at place 0; at 390 both drop at places 1 to 3, the tip three a run, the base one.

READINGS:
- (i) RASTER TIME A FRAME: 1440 tip worst 19.622 against base worst 17.312: +13.3% (against the base's best 15.721:
  +24.8%); PASSES. 390 tip worst 2.374 against base 4.905: below; PASSES.
- (ii) THE REST OF A PASS: 1440 tip worst 13/432 = 3.01% against twice base worst 9/258 = 6.98%: PASSES. 390 tip worst
  5/519 = 0.96% against twice base worst 2/495 = 0.81%: FAILS (the worst run dropped more than one frame).
- (iii) THE START OF A PASS: 1440 tip middle run 5 (1.67 a pass) against base middle 4 (1.33 a pass): FAILS. 390 tip
  middle 3 (1.00 a pass) against base middle 1 (0.33 a pass): FAILS.
THREE READINGS FAIL: A FINDING. By the ruling: one fresh sitting of ten runs of every row (below), the figures to the chair;
it holds the close.

## (2) THE SCROLL: THE FRESH SITTING OF TEN RUNS OF EVERY ROW (2026-12-08 23:26:40Z to 23:34:35Z by `date -u`)

The same tool, servers and order (turn about, base then tip, ten runs each, 1440 then 390); nothing else ran on the machine.
Runs in order; the whole lines are the seat's scratchpad `scroll10.log`.

| Width | Row | Frames | Dropped, runs 1 to 10 | Raster ms a frame, runs 1 to 10 | Start dropped (of 12) | Rest dropped |
|---|---|---|---|---|---|---|
| 1440 | base | 270 | 6 7 10 3 4 3 3 6 12 3 | 15.341 15.520 15.626 15.376 15.328 15.247 14.802 15.042 15.750 15.662 | 3 2 4 2 2 2 1 3 2 3 (middle 2) | 3 5 6 1 2 1 2 3 10 0 (of 258) |
| 1440 | tip | 444 | 12 13 8 8 7 13 16 8 13 14 | 17.872 18.758 18.795 17.271 17.637 18.557 19.230 18.190 18.358 18.996 | 4 5 5 4 4 6 7 4 6 5 (middle 5) | 8 8 3 4 3 7 9 4 7 9 (of 432) |
| 390 | base | 507 | 3 4 1 9 3 3 2 2 3 3 | 5.330 5.423 4.608 5.206 5.537 4.714 4.854 4.850 5.190 5.115 | 2 1 1 1 1 1 0 1 1 0 (middle 1) | 1 3 0 8 2 2 2 1 2 3 (of 495) |
| 390 | tip | 531 | 6 5 6 2 4 5 3 3 7 4 | 2.274 2.316 2.325 2.350 2.231 2.369 2.251 2.306 2.493 2.452 | 2 4 4 2 2 1 1 2 2 2 (middle 2) | 4 1 2 0 2 4 2 1 5 2 (of 519) |

WHERE THE START'S DROPS FALL (pass, place: count over ten runs): 1440 tip (1,0) 10, (2,0) 10, (1,2) 6, (0,2) 5, (0,3) 5,
(2,1) 5, (1,1) 4, (2,2) 2; 1440 base (0,3) 8, (1,1) 4, (2,1) 4, (1,2) 4, (2,2) 3, (0,2) 1, NEVER place 0. 390 tip (1,1) 6,
(0,3) 6, (2,1) 4, (0,2) 2, (2,0) 2, (1,2) 1, (1,0) 1; 390 base (0,3) 5, (0,2) 2, (1,3) 1, (1,1) 1.

READINGS (ten runs):
- (i) 1440 tip worst 19.230 against base worst 15.750: +22.1%, PASSES (against the base's middle 15.36: +25.2%; against
  its best 14.802: +29.9%: the ruling's "the reference's" read as its worst run, as the page's is). 390: tip below base, PASSES.
- (ii) 1440 tip worst 9/432 = 2.08% against twice base worst 10/258 = 7.75%: PASSES. 390 tip worst 5/519 = 0.96%
  against twice base worst 8/495 = 3.23%: PASSES. (The first sitting's 390 fail is not repeated.)
- (iii) 1440 tip middle 5 against base middle 2: FAILS. 390 tip middle 2 against base middle 1: FAILS.
THE FINDING THAT HOLDS: (iii) at both widths. Its place: at 1440 the rebuilt page drops THE FIRST FRAME OF EVERY PASS AFTER
THE FIRST (the jump from the foot back to the top), in all ten runs, at 56.7 to 89.8 ms in the first sitting; the base never
drops place 0. The close is held (the ruling); this seat changes nothing for it (no cure is ruled; the page is built).

## (2) (d) THE OTHER PROOFS (2026-12-08, after 23:35Z by `date -u`), on the tip build of `c854830fc` (the lane's later commits touch only this folder)

- `tools/markclip.mjs` on the first tip build: `{"marks_past_their_cell":0}` (base 5 at SITE-PAGE PRICING 5). The 0 is now MEASURED.
- OFF THE PAPER (`site-ground/tools/offPaper.mjs`, /pricing on the tip): 1440: 194 boxes measured, 10 screens, 1,233,984 px,
  0 off paper; 390: 230 boxes, 12 screens, 1,090,049 px, 0 off paper. THE PLANTS: 1440 `section:has(.pr-packs){transform:
  translateX(-200px)}` (the packs' section moved over the painting): 20 boxes, 44,844 px off paper. At 390 the paper fills the
  width (no place beside it: a move of -30 px, a tinted wash and a painted `main` each read 0, as the paper is the page's own
  ground there), so the plant lays a dark ground under the packs' section (`section:has(.pr-packs)::before{content:'';
  position:absolute;inset:0;background:#3a2a6a}`): 41 boxes, 247,992 px off paper. The measure bites at both widths.
- PRINT (`site-ground/tools/printMeasure.mjs`), base `e014024de` beside the tip. THE DEFAULT PRINT (the PDF, background graphics
  off): 1440 base 3 pages, 625,422 bytes; tip 4 pages, 607,975 bytes. 390 base 5 pages, 656,171 bytes; tip 5 pages, 640,768
  bytes. WITH BACKGROUND GRAPHICS ON (the screenshot, inside main): 1440 base ground share 0.2915 (1,420,633 of 4,872,960 px),
  tip 0.0099 (69,090 of 6,966,720); 390 base 0.2823 (611,272 of 2,165,280), tip 0.0545 (117,097 of 2,148,120). It differs from
  the base (less ground printed); figures written, NO print rule added. NAMED: at 1440 the default print is one page longer
  (3 -> 4; main 3384 -> 4838 px tall: the table and the words); no bar was ruled for the page count.
- `tests/design/contrast.test.js` 78 passed; `tests/lint/pageClashCensus.walker.test.js` 4 passed;
  `tests/components/doorSites.walker.test.js` 4 passed (each by `gate-tail.sh`, exit 0). THE SITES COUNTED (the walker's own
  tables, `tests/helpers/doorSites/*.js`, `DOOR_SITES`): 4 tables, 47 rows over 36 files at the tip and at `e014024de` alike.

## (3) (e) THE MEASURES, BESIDE THE SAMPLE'S `MEASURES.md` (chair's record branch, `samples/pricing/MEASURES.md`, the second pass on the wash)

By the seat's scratchpad `meas.mjs` on the tip build (viewport 1440 x 900, 390 x 844; fonts ready):

| | Sample 1440 | Tip 1440 | Sample 390 | Tip 390 |
|---|---|---|---|---|
| Height in screens (wash) | 5.5 (~4950 px) | 5.88 (5288 px): +6.8% | 6.7 (~5655 px) | 7.23 (6102 px): +7.9% |
| Side scroll | none | none (scrollWidth 1440) | none (390) | none (scrollWidth 390) |
| Characters a line of `.sg-prose p` (ESTIMATED: a paragraph's characters over its lines less a half) | median 71, 67 to 77 | median 69 (18 paragraphs) | median 43, 36 to 48 | median 47 (20 paragraphs) |
| Words in main | 595 | 703 | 593 | 703 |

THE BAR (a tenth over the sample's length is a STOP): +6.8% and +7.9%: UNDER IT. The words: 703 against the sample's 595: the
page prints today's words to the character (the guarantee), the sample did not; NAMED, no bar.

## (2) (d) THE PROOF TOOL, `e014024de` (A) BESIDE `c854830fc` (B) (take both, compare; 2026-12-08, ended about 23:58Z)

Whole report: `proof-compare-e014024de-c854830fc.md` in this folder (the tool's own output). 150 page-widths compared; 9 differ.
THE FIXED SET: `create`, `compendium-entry`, `public-frame`, `terms` at 1440 and 390: 0 pixels changed, text equal, EVERY ONE;
`pricing` moved (1440: height 3546 -> 5288, 80.9% of pixels, text -97 +59 lines; 390: 5857 -> 6102, 82.8%, -96 +69 lines;
page words 754 -> 641 at both). THE GUARANTEE'S SECOND SENTENCE HOLDS ON THE FIXED SET.
OUTSIDE THE FIXED SET, NAMED, NOT CHASED: `stale-deploy`, `route-loading`, `route-error` at both widths (62.8% to 83.7% of
pixels, text EQUAL, words equal: the pictures of the shell's own waiting and error screens) and `create-member-back@1440`
(4,440 px, one line "↓" added: the scroll button). This lane changed no file those screens read (its diff from `e014024de` is
the Pricing page, its sheet, its copy, the ladder's display strings and pins); the tip's take ran while a push's hook ran its
gates, the base's alone: INFERRED a timing difference, UNVERIFIED (not re-taken). Pricing's printed words: the report's
`pricing@1440` and `pricing@390` sections, kept whole for the reader seat; NOT checked line by line against the veto
tables (waves 1 to 5) by this seat.

## (2) THE SCROLL: THE CHAIR'S THIRD SITTING (the chair's message of 2026-12-08 23:39Z), 2026-12-09 00:03:15Z to 00:16:53Z by `date -u`

Asked: the tip's /pricing beside /terms and /about/guide as they stand in the tree (pages already accepted), ten runs, turn
about, 1440 and 390; for each page its height in screens, reading (iii) on the middle run, and place 0 of each pass after the
first (the jump from the foot to the top): in how many runs it drops, and its time. A first attempt was cut at 17 of 60 runs by
a container restart (`scroll3-cut.log`, not read); the sitting was taken again whole. All three pages from the tip build.
Heights from the frames a pass (30 px a frame plus one viewport; 1440 x 900, 390 x 844), within 30 px.

| Width | Page | Height (screens) | Start dropped, runs 1 to 10 (of 12) | (iii) middle run | Jump frame dropped (of 20 jumps) | Its time, least to most (ms) |
|---|---|---|---|---|---|---|
| 1440 | /pricing | 5.90 (148 frames a pass) | 5 5 4 4 5 5 5 5 5 3 | 5 | 20, in 10 runs of 10 | 45.5 46.7 48.4 55.9 56.0 57.8 57.8 58.0 58.0 58.1 58.4 64.1 64.2 70.3 71.8 73.8 74.2 78.7 78.7 80.1 |
| 1440 | /terms | 5.07 (123) | 1 0 1 2 2 2 2 2 1 1 | 1 / 2 (median 1.5) | 2, in 2 runs | 27.3 31.8 |
| 1440 | /about/guide | 5.37 (132) | 2 2 0 1 1 1 1 3 1 1 | 1 | 0 | |
| 390 | /pricing | 7.26 (177) | 2 3 4 3 2 2 3 3 1 4 | 3 | 7, in 7 runs | 25.2 26.3 27.8 31.2 32.0 40.0 73.0 |
| 390 | /terms | 7.01 (170) | 0 1 1 1 0 0 0 0 0 0 | 0 | 1, in 1 run | 25.4 |
| 390 | /about/guide | 12.16 (315) | 1 0 1 1 0 0 1 0 0 0 | 0 | 0 | |

THE CHAIR'S CASE (2): THE ACCEPTED LONG PAGES DO NOT PAY AT THE JUMP AS THE TIP DOES (tip middle 5 against the worse of the two,
2, at 1440; 3 against 0 at 390; /about/guide at 390 is twice the tip's length and drops no jump frame). Something at the top of
the rebuilt page costs more than a long page's top does. THE CLOSE STAYS HELD; THE CHAIR RULES. Nothing was changed.

THE TRACE OF THE JUMP'S FRAME (`tools/jumpTrace.mjs`: throttle 4, scrolled to the foot, traced across `scrollTo(0,0)`; the
second requestAnimationFrame after the jump is the jump's frame; one trace a line, so single readings):

| Page, 1440 | Jump frame (ms) | RasterTask (count, ms) | Paint (count, ms) | Largest paints |
|---|---|---|---|---|
| tip /pricing | 99.3 / 82.9 / 82.2 (three traces) | 138, 292.8 / 138, 223.4 | 50, 98.5 / 50, 53.4 | the whole-document layer (1440 x 4900) 4.2 to 6.1 ms, `main` 4.2 to 5.4 ms, each frame |
| /terms | 44.2 | 70, 131.3 | about 1 ms each (document 1.06) | |
| base /pricing (`e014024de`) | 32.4 | 94, 58.3 | 50, 67.6 | |
| tip, PLANT `.sf-btn{animation:none}` | 82.2 | 96, 229.4 | 11, 4.8 | |
| tip, PLANT `table.pr-plans{visibility:hidden}` | 82.8 | 83, 218.1 | 50, 63.9 | |
| tip, PLANT `.page-wash{background-image:none}` | 82.8 | 108, 211.9 | 50, 65.7 | |

WHAT IT NAMES, AND WHAT IT DOES NOT: (1) Pricing runs four infinite `sf-goldShimmer` animations (Subscribe and the three pack
buttons; `tools/animations.mjs`); /terms none; the base seven. They repaint the document layer every frame (50 paints in the
window). BUT PAUSED, the paints fall to 11 and the jump's frame stays at 82 ms: THE SHIMMER IS NOT THE JUMP'S COST. (2) The
cost is RASTER: about 220 to 290 ms of raster tasks in the window on the tip against 58 on the base and 131 on /terms. (3) Not
the plan table (hidden: unchanged) and not the wash's gradient (removed: unchanged). THE LAYER THAT RASTERS IS NOT YET NAMED.

## RESUME PLAN (SITE-PAGE PRICING 7 starts here; this seat stopped at its context line)

STATE is whole to here. Units (1) pictures `75394d218` DONE; (2) (d) the proofs DONE but the scroll, whose reading (iii) is a
finding (the chair's case (2)): THE CLOSE IS HELD UNTIL THE CHAIR RULES; (3) (e) the measures DONE (+6.8%, +7.9%).
1. FIRST read the chair's ruling on the scroll (it may come to the successor's prompt). If asked to name the layer further: the
   tip build is `proofPages.mjs build --tree <tree> --work <dir>` (about 3 minutes); serve it by `tools/serve.mjs <work>/e2e
   4181`; `PLANT='<css>' node tools/jumpTrace.mjs http://127.0.0.1:4181 /pricing 1440`. Candidates not yet planted: the
   painting layer (`.parchment-bg.page-painted` and its pictures), the sheet's own shadow or filter, the scroll buttons and
   anything sticky or fixed, the page's other sections hidden in turn (halving). CHANGE NOTHING of the page.
2. (f) THE CLOSE, only when the chair releases it: as SITE-PAGE PRICING 5's resume plan item 3 and this seat's prompt say (the
   join merged at the sha its tip then has, read by ancestry of a named sha; the recipe's step 9; the gates again; the three
   reds re-run and said; the pictures removed in a commit of their own; the veto table whole, wave 5 with row 26's line; the
   reader's table whole, rows 1 to 26; close `SITE-PAGE PRICING BUILT <sha>`). NEVER PUSH THE JOIN.
3. For the reader seat: the re-cast pins and the ladder's cell first (rows 20 to 26; ruling (B)'s census above).

SITE-PAGE PRICING STOP <(f), the close: held by the scroll's reading (iii), the chair's case (2); the layer not yet named>

# SITE-PAGE PRICING 7

HEAD at start: `37aafe2af32e4d8fb16695edcdc29e898c5e71c8` (`git rev-parse HEAD` after a fast-forward of the container's stale
checkout `3edb2ea76` to the lane's tip; the tree was clean). The lane's one writer. `npm ci` (lockfile unchanged); the tip
built by `proofPages.mjs build --tree . --work <scratch>/pt` (exit 0) and served by `tools/serve.mjs` on 4181. Nothing of the
product was changed by this seat.

## UNIT 1, THE LAYER NAMED (2026-12-09, 00:42Z to 00:48Z by `date -u`): IT IS THE PAPER

New tool, measure only: `tools/jumpLayers.mjs <base> <route> <width>` (env `PLANT=<css>`), the jump of `jumpTrace.mjs`
(throttle 4, scrolled to the foot, traced across `scrollTo(0,0)`, the second requestAnimationFrame is the jump's frame) with
the window's `RasterTask`s summed by the compositor layer that owns their tiles (`tileData.layerId`), each layer named by the
LayerTree domain (its element, its size in px, its compositing reasons). Three takes a row, one trace a take.

THE LAYER: `.page-wash main#main-content::before`, `src/styles/siteWash.css:53` (the wash's paper, the ground lane's file),
composited on its own by `will-change: transform` (reason `WillChangeTransform`). Its mask is an SVG data address holding one
filter (`feTurbulence`, four `feComposite`, one `feFlood`) and four linear gradients. At 1440 on Pricing the layer is 1427 x
5123 px (the 1040 working sheet with the mask's side bands); at 390, 777 x 5736. At the jump about 30 of its tiles (12 at 390)
are rastered fresh at the top of the page: 160 to 170 ms of the window's 217 to 230 ms of raster at 1440.

| Row (Pricing unless named) | Width | Jump frame, three takes (ms) | Raster in the window (ms) | The costliest layer in the window |
|---|---|---|---|---|
| unplanted | 1440 | 81.9 82.8 82.8 | 217.4 229.7 225.1 | the paper 1427 x 5123: 160.2 169.5 163.2 ms, 30 tiles |
| (a1) the paper's mask off | 1440 | 32.6 32.5 32.5 | 64.3 59.9 66.6 | header band `div` 1440 x 107: 24 to 26 ms (no paper layer left) |
| (a2) its `will-change` off | 1440 | 99.5 98.7 132.8 | 390.7 453.8 517.5 | the document 1440 x 5288: 352.0 398.6 472.9 ms, 106 to 114 tiles (the mask re-rastered in it) |
| (a3) the paper not drawn | 1440 | 32.9 49.1 48.5 | 63.5 79.3 71.9 | the document: 32 to 38 ms |
| (b) the painting not drawn (`.page-wash.page-painted.parchment-bg{background-image:none!important}`) | 1440 | 82.1 97.6 81.1 | 220.4 253.6 215.9 | the paper: 180.4 200.0 168.1 ms |
| (c) header, arrow hang, footer hidden (the three sticky elements; no fixed one at rest) | 1440 | 97.9 81.8 82.5 | 209.4 204.8 205.5 | the paper: 178.3 173.4 169.7 ms |
| (d) the sections halved | | NOT RUN | | with the mask off the jump stands at the base's figure (32.4 ms, raster 58.3, SITE-PAGE PRICING 6's trace): nothing left to halve |
| unplanted | 390 | 65.1 81.6 65.7 | 121.4 182.5 141.8 | the paper 777 x 5736: 99.2 151.8 116.8 ms, 12 tiles |
| (a1) the paper's mask off | 390 | 31.8 32.3 30.4 | 21.7 22.3 21.5 | `main` 390 x 5798: 12 to 13 ms |
| /terms unplanted | 1440 | 83.0 68.1 59.1 | 206.0 185.6 175.7 | ITS paper 1057 x 4383: 150.0 134.9 126.2 ms, 25 tiles |
| /terms unplanted | 390 | 69.4 68.0 58.4 | 160.7 138.2 124.8 | its paper 781 x 5539: 147.8 127.6 111.3 ms, 12 tiles |
| /about/guide unplanted | 1440 | 21.7 17.4 24.4 | 52.4 60.2 42.8 | the document; NO PAPER: its `main::before` computes `auto`, mask `none` (not on the wash in this tree) |

WHAT IT NAMES. (1) The paper's mask, rastered tile by tile on its own layer, is the cost: the mask off brings the jump to the
base's figure at both widths. (2) Its `will-change` is not the cure: off, the same mask is rastered inside the document layer
and the frame grows (the comment at `siteWash.css:66` records the sample's 324 of 327 frames dropped without it). (3) The
painting and the sticky header and footer are not the cost. (4) /terms pays the same paper, smaller (4.63 Mpx against
Pricing's 7.31 Mpx at 1440, the working sheet against the reading sheet): its ten-run figure (2 of 20) sits under the chair's
bar while Pricing's (20 of 20) does not. (5) /about/guide is not a like-for-like reference: it has no paper in this tree.

THE SEAT'S READING FOR THE CHAIR (inferred, not measured): the cure is the paper's, built once by the ground lane (a mask
rastered once at a fixed size and stretched, or the filter's noise as a raster tile, or the side bands' mask split from the
core's flat fill); every page on the wash at the working width pays it most.

## UNIT 2, THE CURE: STOP (the three conditions; the first and the third fail)

| Condition | Holds? | Why |
|---|---|---|
| the cause is in a file of THIS lane | NO | `src/styles/siteWash.css`, the paper's rule: the ground lane's file, named in the start file's NOT YOURS (the wash's veil and paper) |
| the cure moves no pixel at 1440 and 390 | NOT REACHED | the one lever on Pricing's side is the sheet's width (1040, the working width the start file rules), which sets the paper's width: it moves every pixel of the page |
| one plain change, not a restructuring | NO, on this lane's side | taking the mask or the `will-change` off is in the ground lane's file and changes the paper as drawn (mask off) or doubles the cost (`will-change` off) |

Built nothing. RULING (B)'s arm (the export cell's spoken "Included" where the ladder grants it, empty where not, red first by a
plant, in the lane's own test file) is NOT built: it waits for unit 3 by the seat's prompt ("IF ANY OF THE THREE FAILS: build
nothing"). Print at a desk 3 pages to 4: named for the owner, no bar ruled (the chair's prompt).

## THE CHAIR'S RULING OF 01:04Z (2026-12-09), AND WHAT FOLLOWED

The ruling: the finding moves to the ground's lane (A REAL FINDING WHOSE NAMED CAUSE, PROVED BY TAKING IT AWAY, LIES IN
ANOTHER LANE'S FILE MOVES TO THAT LANE); it no longer holds this lane's joining, it holds the release until the ground's cure
is joined and this page is re-read on the join. Asked of this seat: (2) reading (iii) with the mask planted off; (3) ruling
(B)'s one arm; (4) the close.

RULING (B)'S ARM, `1654260bf` (pushed): `tests/design/pricingGround.test.jsx`, a fifth arm: the export bundle row's cell is
the tick spoken "Included" (`.sg-tick` and text exactly "Included") in each column where the ladder's value is `true`, and
carries no tick and no "Included" where it is not (READ: "empty" as no tick and no "Included"; the free cell prints the
ladder's "$2.99 per settlement" today). Green 5 of 5 at the tip. Two plants in `PricingBands.jsx`, sha256 checked before and
after: the tick's cell left empty (red: "cartographer: no tick"), a tick given to the free column (red: "free: a tick where
the ladder grants none"); each 1 failed, 4 green. The manifest's rationale for the file names the fifth arm.
`mutationCoverageManifest`: 1 red, the base's (`siteGrammarSheet` totality, row 507 above), not this seat's.

### (2) READING (iii) WITH THE MASK OFF (2026-12-09 01:08:37Z to 01:12:16Z by `date -u`)

`tools/scrollCostByPass.mjs` (a `PLANT` sheet added, its counting unchanged). Base `/pricing` at `e014024de` (it has NO paper:
its `main::before` computes `none`) on :4182; the tip `37aafe2af` build on :4181 (the lane's later commits touch no product
file) unplanted and with `.page-wash main#main-content::before{-webkit-mask:none!important;mask:none!important}`. Turn
about (base, tip, mask off), three runs each, 1440 then 390. Whole lines: the seat's scratchpad `scroll-maskoff.log`.

| Width | Row | Start dropped (of 12), runs 1 2 3 | Middle | Sum | Place 0 dropped | Raster ms a frame | Rest dropped |
|---|---|---|---|---|---|---|---|
| 1440 | base | 2 3 1 | 2 | 6 | 0 | 14.620 17.823 14.905 | 1 7 1 of 258 |
| 1440 | tip, unplanted | 3 5 5 | 5 | 13 | 6 of 6 jumps, 53.1 to 97.7 ms | 18.575 17.336 17.434 | 13 1 5 of 432 |
| 1440 | tip, MASK OFF | 1 2 4 | 2 | 7 | 0 | 13.976 14.188 15.523 | 1 2 1 of 432 |
| 390 | base | 1 1 0 | 1 | 2 | 0 | 4.799 5.187 4.267 | 1 2 0 of 495 |
| 390 | tip, unplanted | 2 1 1 | 1 | 4 | 0 | 2.297 2.285 2.310 | 1 0 1 of 519 |
| 390 | tip, MASK OFF | 3 0 0 | 0 | 3 | 1 (44.5 ms) | 0.704 0.627 0.666 | 0 0 1 of 519 |

READING: with the mask off the page stands within the proof's bound of its base at both widths (1440: middle 2 against 2;
390: 0 against 1). At 1440 the place-0 drop, every jump unplanted, is gone. THE START OF A PASS IS THE PAPER'S TOO. Caveat,
said plainly: three runs a row; at 390 the unplanted tip also read within the bound in this sitting (1 against 1), so 390
does not separate the plant here as the ten-run sitting did (22 against 9); 1440 separates it (13 against 7 and 6).

## RESUME PLAN (SITE-PAGE PRICING 8 starts here; unit 3, the close, NOT STARTED: this seat's context would not carry it)

STATE is whole to here. DONE by this seat: unit 1 (the layer named: the paper); unit 2 STOP (not this lane's); the chair's
ruling of 01:04Z points 2 (reading (iii) with the mask off: the start of a pass is the paper's too) and 3 (ruling (B)'s arm,
`1654260bf`). NOTHING OF THE PRODUCT WAS CHANGED BY THIS SEAT. Left: point 4, THE CLOSE.
1. THE JOIN: `lane/fourth-join-2026-12-06`, tip `fd12d5678d0e1b9b91db4d7effe7d6af42b4bf39` at 01:13Z (it holds the chair's
   `4945e4495` by ancestry; 202 commits not in this lane). Fetch it, read its tip again, say the sha merged. A trial
   (`git merge-tree --write-tree`) shows TWO CONFLICTS: `src/config/pageBackgrounds.js` (the recipe's step 9 shared lists,
   `WASH_NAMES` / `VIEW_GROUNDS`: keep every lane's entries, then the wash generator and its `--check`) and
   `tests/design/siteGrammarSheet.test.js` (keep every lane's arm, this lane's `pricing` arm at its END). Auto-merged:
   `scripts/mutation-coverage-manifest.json` (this seat's rationale edit), `deepCraftKillList`, `doorSites/selling.js`.
   NEVER PUSH THE JOIN; merge it INTO this lane.
2. Then, as SITE-PAGE PRICING 6's resume plan point 3 (above): the T-2 gates by name (the pin list: part 0 (d)'s files +
   `pricingGround` + `siteGrammarSheet` + the reader table's files); RE-RUN `mutationCoverageManifest` (red at this tip ONLY by
   `siteGrammarSheet`'s totality, the base's), `negativeAssertionAnchor` and the estate count, and say what each reads on the
   merge; the pictures (`pictures/`) removed in a commit of their own; the veto table whole (wave 5 with row 26's line); the
   reader's table whole (rows 1 to 26; this seat added no re-cast pin: its arm is NEW, row 27 if the reader seat wants it:
   `pricingGround` fifth arm, the export cell, plants as above).
3. THE CLOSE LINE THE CHAIR RULED (01:04Z), since point 2 left nothing of this lane's own:
   `SITE-PAGE PRICING BUILT <sha>; THE START OF A PASS AND THE JUMP ARE THE GROUND'S (the paper), RE-READ ON THE JOIN AFTER ITS CURE`.
4. Tools for the re-read after the ground's cure: `tools/jumpLayers.mjs` (the jump, by layer) and `tools/scrollCostByPass.mjs`
   (`PLANT` env), on a build served by `tools/serve.mjs`.

SITE-PAGE PRICING STOP <unit 3, the close: not started (context); the join fd12d5678 named, two conflicts named>

# SITE-PAGE PRICING 8

HEAD at start: `eb4ddd78a58e9333c883910170ae1a91b86ab691` (`git rev-parse HEAD` after a fast-forward of the container's stale
checkout `3edb2ea76` to the lane's tip; the tree was clean). The lane's one writer. `npm ci` (exit 0). Seated by the chair
with rulings (a) the finding moves to the owning lane, (b) the mask-off sitting accepted with its caveat, (c) the close line.

## UNIT 1, THE JOIN MERGED (2026-12-09, before 01:32Z by `date -u`): `6791fbcb8bc6b9fc986347012ac01f5f6710d3a9`

The join `lane/fourth-join-2026-12-06` at its tip when fetched: `cdd43784ba505aab9a3b9dbe4c02002aa6e83abd` (one commit past
`fd12d5678`: the phone census's /first-hundred and /founders rows put back; 203 commits not in this lane). Merged INTO this
lane, never pushed to the join. CONFLICTS: exactly the two the resume plan named, no third.

| File | Resolution |
|---|---|
| `src/config/pageBackgrounds.js` | `WASH_NAMES`: the join's six (`terms`, `privacy`, `first-hundred`, `about`, `roadmap`, `guide`) then `pricing`. `VIEW_GROUNDS`: the join's `first-hundred`, `about-what-this-is`, `roadmap`, `about-guide` (reading) then `pricing` (working). Nothing else in the file differs from the join's. |
| `tests/design/siteGrammarSheet.test.js` | the join's arm (`guidePage.css` under the law) then this lane's `pricing` arm (two cases) at the END; nothing else differs from the join's. |

Auto-merged without conflict: `deepCraftKillList.test.js`, `doorSites/selling.js`, the mutation manifest (this lane's
rationale edit kept). THE RECIPE'S STEP 9 ON THE MERGE: the two lists whole as above; `node scripts/generate-wash-outlines.mjs`
exit 0, wrote no change to any file (`git status` clean after); its `--check` exit 0: "OK: 7 outline(s) are the generator's
own (terms, privacy, first-hundred, about, roadmap, guide, pricing)".
Pushed with this STATE: `bb20bf1cc` (hook exit 0).

## UNIT 2, THE GATES ON THE MERGE (2026-12-09, 01:33Z to 01:40Z by `date -u`): STOP, ONE RED THE LANE'S OWN

THE LIST, 71 files by name in one run through `sh scripts/gate-tail.sh npx vitest run <files>`: every test under `tests/`
that reads a file this lane changed against the join (`git diff --name-only cdd43784b 6791fbcb8`: `PricingPage.jsx`,
`pricing/PricingBands.jsx`, `pricing/PricingTierCards.jsx`, `entitlementLadder.js`, `pageBackgrounds.js`,
`copy/pricingPage.js`, `pricingPage.css`, `wash/wash-pricing.css`, the mutation manifest; 59 files by a grep of their names),
every test the lane edited, the recipe's step 7 (`viewGrounds`, `pageBackgrounds`, `washOutlines`, `washWrapper`,
`siteGrammarSheet`), the kill list (`deepCraftKillList`), the 35 test files STATE names, `contrast`,
`mutationCoverageManifest`, `negativeAssertionAnchor`, `sovereigntyLightingContract`. The join's tip and the lane's tip
before the merge each run in a detached worktree of their own (no commit there) for the reds' figures.

| Run | Files | Tests |
|---|---|---|
| the merge `6791fbcb8`, as merged | 10 failed, 61 passed (71) | 14 failed, 1185 passed, 2 skipped |
| the merge with this seat's three cures | 7 failed, 64 passed (71) | 10 failed, 1189 passed, 2 skipped |

| Red on the merge | Whose | The join's own figure (`cdd43784b`) | On the merge, after the cures |
|---|---|---|---|
| `washWrapper` "pricing (desk)", "pricing (phone)" (2) | THIS LANE'S: the recipe's step 7 (Pricing is the view the TODAY table used; also red at the lane's tip `eb4ddd78a`) | green | CURED: the TODAY example moved to `account` (no lane lists it); 12 of 12 |
| `viewPages` "a page of a `pages` entry is never taken from another view" (1) | THE MERGE'S: the join's test (SITE-GROUND 4) took `/pricing` as a view no entry lists | green | CURED the same way: `/account`; 283 of 283 |
| `negativeAssertionAnchor` (1) | THIS LANE'S: `pricingGround.test.jsx` line 98, the fifth arm's negative without its marker (red at the lane's tip too) | green | CURED: an `// anchored:` line above it, no assertion changed; green |
| `founderPurchasePathAbsent` "renders none of the abolished sale sentences" (1) | THIS LANE'S, NOT CURABLE IN ITS FILES: the ruled words of `3ebd9d037` (SITE-PAGE PRICING 5 (C)) print "A one-time purchase." under the packs; the pin's list of a founder chair's sale sentences holds `'one-time'` and reads the whole page's text. Red at the lane's tip `eb4ddd78a` too; never run by a seat before | green | RED: THE STOP (below) |
| `sovereigntyLightingContract` (the estate count, pinned 3996) | the join's | 4187 | 4188 (+1, `pricingGround`; the lane's tip read 4166) |
| `aiCharterBundle`, `aiOutputSchemaBundle`, `intentAtlasBundle` freshness (4) | the join's | the same 4 red | the same 4 |
| `dossierProseManifest` (3) | the join's | the same 3 red | the same 3 |
| `implementationPackets` (1) | the join's | the same 1 red | the same 1 |

`mutationCoverageManifest` reads GREEN on the merge (red at the lane's base by `siteGrammarSheet`'s totality; the join's
manifest and this lane's rationale edit, auto-merged, carry it). `deepCraftKillList` green. The recipe's step 7 all green.
Not run here, named as the join's by the chair: `e2e/pinned-footer.spec.js`, the phone census, `engineServiceStoreParity`,
`engineBundleReplay`, `proseNumerics`.

THE STOP (the prompt's point 6: "a word, a price or a selling pin would move"). The two ways to green both move what this
lane may not: (1) take "A one-time purchase." off the page (a ruled word, the veto table's row "Under the packs' table |
(nothing) | A one-time purchase. | NEW"), or (2) narrow `founderPurchasePathAbsent`'s `'one-time'` (a selling pin: it reads
the whole of /pricing's text for a chair's sale sentence). The sentence is the packs', not the charter's: the pin's
`'one-time'` was written when the only "one-time" on the page sold the chair. FOR THE CHAIR'S RULING. Units 3 and 4 NOT
STARTED.

## THE CHAIR'S RULING ON THE STOP (received 2026-12-09 01:55Z), DONE (by 02:05Z by `date -u`)

RULED: cure (1). "A one-time purchase." comes off the page; the pin is not touched; ruling (C) to SITE-PAGE PRICING 5 is
withdrawn for that sentence. The three other cures are accepted (each an example or an anchor, no assertion changed).

(a) `5b3caa7e4`, a commit of its own: the line `<p className="pr-terms">{tp('band3.packs.oneTime')}</p>` out of
`PricingPage.jsx` and the key `band3.packs.oneTime` out of `src/copy/pricingPage.js` (both added by `3ebd9d037`, nothing else
read them: a grep of `src`, `tests`, `e2e`). No layout rule and no arm of the lane named that line, so nothing is re-cast for
it. Read for the change: the one-time section of `PricingPage.jsx` and the packs' block of the copy file, not each whole.
(b) The veto table's row is struck above, with the chair's line under the table.
(c) The 71 files again, by name (`founderPurchasePathAbsent`, `sellingDoors`, `sellingDoorsPricingPage`, `launchLock.pricing`,
`lockedPriceSlots.census`, `invitationOnlyTiers.census`, `pricingP9`, `tierWord.census`, `landingClaimsParity`,
`pricingPageBands`, `pricingPageVariant`, `pricingPageHydrationGate`, `copyRawKeyRender`, `pricingGround` among them):
6 files failed, 65 passed; 9 tests failed, 1192 passed. The nine are the join's (the estate count 4188 beside the join's 4187;
the four bundle-freshness cases; `dossierProseManifest` 3; `implementationPackets` 1). `founderPurchasePathAbsent` GREEN.
(d) THE BOX UNDER THE PACKS' TABLE MOVES: measured by `pics.mjs measure` (this seat's scratchpad, on `shot.mjs`'s harness,
signed out) on the build of `b59b36631` (with the line) beside `5b3caa7e4` (without):

| Width | The note "Credits bought..." top (px) | The one-time section's bottom | The page's height |
|---|---|---|---|
| 1440 | 3090 -> 3061 (29 up) | 3207 -> 3179 (28 up) | 5288 -> 5259 (29) |
| 390 | 3570 -> 3541 (29 up) | 3752 -> 3723 (29 up) | 6102 -> 6074 (28) |

(The packs' table itself does not move: its bottom 3053 at 1440, 3533 at 390, in both.) THE PICTURES, re-taken ON THE MERGE
and pushed alone: `064ef88c3`: `1440-01-top`, `390-01-top`, `1440-10-packs`, `390-10-packs` (today's page, the join's build,
beside the merge `5b3caa7e4`; JPEG 70, each under 200 KB; the two `10-packs-and-export-row` files replaced, the folder still
sixteen pictures; the README says which is which).

## READER TABLE, CONTINUED (rows 27 to 31; this seat's; no plant was needed for 28 to 30: no assertion changed)

| # | File | Guarantee sentence | Old pointer | New pointer | Figure moved | Plant |
|---|---|---|---|---|---|---|
| 27 | `tests/design/pricingGround.test.jsx` fifth arm (SITE-PAGE PRICING 7's, `1654260bf`) | the export bundle row speaks "Included" where the ladder grants it, and nowhere else (NEW) | (new) | (new) | none | as SITE-PAGE PRICING 7 wrote: the tick left out (red), a tick in the free column (red) |
| 28 | `tests/design/pricingGround.test.jsx` line 98 | (unchanged) | an un-anchored `not.toMatch` | the same assertion with `// anchored:` above it | `negativeAssertionAnchor` red 1 -> green | none (a comment) |
| 29 | `tests/components/washWrapper.test.jsx` TODAY table | a view on today's ground keeps today's wrapper and main (UNCHANGED) | `pricing`, `/pricing` | `account`, `/account` (same classes) | none | none (an example moved, the recipe's step 7) |
| 30 | `tests/config/viewPages.test.js` "never taken from another view" | (unchanged) | `/pricing` is today's | `/account` is today's | none | none (an example moved) |
| 31 | `founderPurchasePathAbsent.test.jsx` | (unchanged, NOT TOUCHED) | red at the lane's tip (the page printed "one-time") | green (the sentence off the page) | red 1 -> 0 | the sentence itself was the plant: red with it, green without |

## FOR THE OWNER (this seat's moves, old beside new)

The line "A one-time purchase." under the packs' table is gone: the place prints nothing, as today's page does; the page
below it stands 28 to 29 px higher at both widths. The estate count reads 4188 on the merge (pinned 3996; the join 4187; the
lane's tip before the merge 4166). `mutationCoverageManifest` green on the merge. The phone census's rows for /pricing:
NOT READ by this seat (unit 3 not started).

## RESUME PLAN (SITE-PAGE PRICING 9 starts here; units 3 and 4's tables NOT DONE: this seat's context would not carry unit 3)

DONE: unit 1 (the merge `6791fbcb8`, the join `cdd43784b`); unit 2 (the gates; the stop; the chair's ruling done,
`5b3caa7e4`); the pictures of the place that moved, on the merge (`064ef88c3`). LEFT:
1. UNIT 3 on a build of the tip (`proofPages.mjs build --tree . --work <dir>`, about 3 minutes; the join's build likewise from
   a detached worktree of `cdd43784b` with `node_modules` linked): the proof tool `take`/`compare`, the join beside the tip
   (the fixed set equal to the pixel save Pricing; Pricing's text and words equal to `eb4ddd78a` save the struck line);
   `offPaper.mjs` 0 at 1440 and 390 with its plant; print; THE SCROLL PROOF readings (i) and (ii) at 1440 and 390 (three runs;
   a failing middle run: the ruled ten-run sitting, both lists of ten to the chair); reading (iii) and the jump measured by
   `tools/scrollCostByPass.mjs` and `tools/jumpLayers.mjs` and written beside the mask-off figure (SITE-PAGE PRICING 7), as
   the ground's.
2. UNIT 4: the start file's pictures beyond the four re-taken (if the chair wants the whole set on the merge); the reader's
   table whole (rows 1 to 31); FOR THE OWNER whole with the phone census's /pricing rows by name.
3. THE CLOSE LINE (the chair's 3(c)): `SITE-PAGE PRICING BUILT <sha>; THE START OF A PASS AND THE JUMP ARE THE GROUND'S (the
   paper), RE-READ ON THE JOIN AFTER ITS CURE`.
4. COMING AFTER, NOT THIS LANE'S: the owner picked a new colour for the paper (one step lighter than his tan, #EADDBA),
   built on a lane of its own; once it is joined, a later seat scans this page's own inks on it. Build nothing for it here.

SITE-PAGE PRICING STOP <unit 3, the proofs on the merge: not started (context); the stop's ruling done, pictures 064ef88c3>
