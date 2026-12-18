# CURES BROWSER 1: STATE (lane `lane/cures-browser-2026-12-18`)

Seated by the twenty-third chair (session_01FE9mEubYxA8vXKc7fexbKy) on 2026-12-18, Z-1 point 5 (d). Start file
`docs/chair/2026-12-18/twenty-third/prompts/START-CURES-BROWSER-1.txt` on the record at `5c11f8da0b1d`, sha256
`ec1fe01cd4b3a30f9386ed78a8cd2ac0b1515d862879ebfa38bbe7cac12dd7f6` (matched at seating). Base: the tip of
`lane/cures-after-2026-12-17`, `38128474a62f0ab2963f634ce97d7bd8e16359e2` (the branch was made there; checked letter
for letter at seating). CURES AFTER 5 works beside this lane on `lane/cures-after-2026-12-17`: unit, design and lint
files are its; browser specs are this lane's.

## RESUME PLAN (kept current at every push)

A successor on another account starts here alone.

1. Read the seating message (the chair's `seats/` folder on the record), the four COMMON files, the start file above
   and this file whole. Fetch the record and read the Z entries newer than 15:52 UTC on 2026-12-18 that name CURES
   BROWSER or this lane.
2. `git fetch origin lane/cures-browser-2026-12-18` and check the tip equals the last commit named under PUSHES.
3. `npm ci`. Browser cases run through a scratch config OUTSIDE the repository (never committed) that imports
   `playwright.config.js` and overrides: `testDir` the checkout's `e2e`, `use.trace` and `use.video` `'off'`,
   `use.launchOptions.executablePath` `/opt/pw-browsers/chromium`, each `webServer` entry's `cwd` the checkout, and a
   json reporter beside `list`. Run a spec by name with `--project=chromium`.
4. THE TABLE below is the measure of the base; each row's status says what is done. NEXT: the first row not marked
   CURED or NAMED, most red first (after push 4: `pinned-footer`, then `gallery-card-foot`, `create-search-held`,
   `create-search-echo`).
5. A plant is made on a scratch copy: copy the file to scratch, plant, run, copy back, show sha256 equal. Never `git
   checkout` a file.

## PUSHES

| # | commit | what |
|---|---|---|
| 1 | `ced7eeb30` | STATE: the measure of the base (B0) |
| 2 | `6206122e9`, `4177c3c5a`, `392f7b431` | `signin-one-container` 27 of 30; `flow-b-auth-credits-ai` 10 of 10 |
| 3 | `1fa43108c7` | `signin-one-container`'s last 3, by the chair's ruling of 17:03 UTC |
| 4 | `43ac8c5282`, `b88499156e`, `7eb09f5d06`, (this STATE commit) | `phone-horizontal-overflow` 7 of 7; `draft-actions-box` 5 of 5; `box-action-lines` 4 of 5 (R2's fit named) |

## (B0) THE MEASURE ON THE BASE

The whole e2e suite (463 tests in 60 files), the Chromium project, the container's Chromium through the scratch
config, traces off, on `38128474a62f`, 16:03 to 16:39 UTC on 2026-12-18 (35.5 min): 337 passed, 118 failed in 34
specs, 8 skipped. (The first measure, on the twelfth merge: 313 passed, 142 failed in 35 specs, 8 skipped.) Gone since
the first measure: `arrow-header` 3 and `library-folder-head` 5 (cured on the lane), and 18 of `signin-one-container`.
New: `saved-bar-name-first` 1.

## THE TABLE (red specs on the base, most red first; each re-run alone before it is called red)

| spec | red | first reading of the cause | status |
|---|---|---|---|
| signin-one-container | 30 | `/create` is `/forge` (STRICT L 1 unit (F)); the Guide's "Create a free account" behind the Realm's door; two pop-up word reaches | CURED 27 (push 2), 3 (push 3, the chair's ruling of 17:03 UTC) |
| flow-b-auth-credits-ai | 10 | the pop-up's old opening lines | CURED 10 (push 2) |
| phone-horizontal-overflow | 7 | accepted rulings (CURES) | CURED 7 (push 4) |
| draft-actions-box | 5 | the visitor's forge; the purchase line hidden by its switch | CURED 5 (push 4) |
| box-action-lines | 5 | hidden lines; the box's width; the sign's fade | CURED 4 (push 4); R2's fit NAMED |
| pinned-footer | 4 | | |
| gallery-card-foot | 4 | a foot control on two lines | |
| engine-remote-flagged | 4 | NOT MINE (the engine's flagged client): named, untouched | NAMED |
| create-search-held | 4 | "Advanced" not found | |
| create-search-echo | 4 | "Advanced" not found | |
| visual-polish | 3 | the Surveyor card; the tablet landing | |
| footer-strip-fade | 3 | | |
| dossier-ground | 3 | | |
| saved-head-strip | 2 | the phase chip | |
| regional-causality | 2 | "Between Your Towns"; "Discover regional channels" | |
| link-sign-census | 2 | the active tab's ink on its ground | |
| library-phone-controls | 2 | the card's heading | |
| flow-d-export | 2 | the generator section | |
| edit-mode-verbs-in-the-box | 2 | NOT MINE (EDIT PAGE 1 rebuilds the bookmark's Edit line; Y-3 point 5): named, untouched | NAMED |
| draft-bar-name | 2 | the name in the bar | |
| draft-bar-name-first | 2 | the name's left edge 33 px off the search line | |
| create-first-screen | 2 | three stations on a drop line | |
| change-settings-line | 2 | "Create" to "Forge" in a pill's tip; "Basic" | |
| bookmarks-one-spot | 2 | | |
| war-tab-column | 1 | the War tab hidden by the owner's word: to re-aim to its switch | |
| saved-bar-name-first | 1 | the search line | |
| notes-tab-column | 1 | | |
| look-buttons-guarantees | 1 | `/pricing` G3, a blot cut by `div.sg-table-wrap` | |
| frame-floating-panel | 1 | "Forge a town" | |
| flow-f-single-dossier | 1 | "Still confirming your purchase" | |
| flow-c-save-journey | 1 | "Export dossier" | |
| flow-a-generate-save-export | 1 | the hero's words | |
| dossier-bookmarks | 1 | "Forge a town" | |
| dossier-bookmarks-box | 1 | | |

## CURES (each red by name, its cause, its cure, its commit)

| spec | red | cause | cure | commit |
|---|---|---|---|---|
| `e2e/signin-one-container.spec.js` | 12 | a member's landing, a refused link's landing and Create's address read `/create`; Create's page is `/forge` since STRICT L 1 unit (F) (the owner's word of 2026-12-16; `/create` still forwards) | RE-AIMED: each landing and `CREATE_PAGE` read `/forge`; every other assertion kept | `6206122e9` |
| `e2e/signin-one-container.spec.js` | 15 | the cases pressed the Guide's "Create a free account", which stands in the ladder of the living-world section; that section is drawn only while the Realm's door is open (PLAIN LAST 3, section 3, the chair's ruling (iii) of 2026-12-14; `src/components/HowToUse.jsx` `isPublished('living')`) | RE-AIMED TO THE DOOR'S SWITCH, as the session view's spec was re-aimed to its switch (Y-3): `GUIDE_ROAD_OPEN = isPublished('living')` (`src/lib/aboutMapping.js`); while the door is shut each case proves on the Guide that the Guide stands to its "Find your way around" section, the living world's heading is not drawn and the road is not drawn; opened, each case runs exactly as it stood. PLANT: the section drawn with the door shut (`HowToUse.jsx`, `true \|\| isPublished('living')`) reds "(d)" with "the Realm's door is shut: its section is not drawn" (received 1); restored from a scratch copy, sha256 equal (`f3424284a196ff63`). The spec: 95 of 98 | `6206122e9` |
| `e2e/signin-one-container.spec.js` | 3 | the pop-up's words, changed by PLAIN BUILD 3, unit 3 (`3752a228a4`, the sign-in rows S1 to S27 by rulings (i), (j), (m) and (cc); its OLD-NEW section 0): SIGNIN 11 unit 0 (at 1440 and 390), the forgot flow's button back to the start, OLD "Start over with a different email", NEW "Use a different email" (`src/copy/en.js` `auth.recovery.startOver`); SIGNIN 14 P6, the step after creating an account, OLD "We sent a confirmation link to {email}. Check your inbox and click the link to activate your account.", NEW "Check {email} for a confirmation link." (`AuthPanel.jsx`) | THE CHAIR'S RULING OF 17:03 UTC: RE-AIMED to the present words (unit 0 by the button's exact name, its test title with it; P6 by the step's exact line), every other assertion kept, the pop-up and its copy untouched. PLANT: each old word put back (`en.js` `startOver`; `AuthPanel.jsx` the verify line) reds all three; restored from scratch copies, sha256 equal (`9d170b1e19cd0374`, `7aafcdd85f955ab4`). The four cases green | push 3 |
| `e2e/phone-horizontal-overflow.spec.js` | 7 | (a) the anti-vacuity's Create page `/create` (STRICT L 1 unit (F)); (b) NEGATIVE CONTROL 2 counted +3 page controls, the third the "Scroll to top" arrow, which on a phone is the bottom bar's last seat since CURES LOOK 1 unit (22) item 1 (the chair's order of 01:18 UTC on 2026-12-16), so not a page control; (c) P42 sought the Guide's index cards "Quick start" and "Power user", renamed by STRICT I 1 to the units' headings; (d) P42-B (390, 430, 360) tapped the Compendium's "Back", now "Back to the Compendium" (STRICT E 1), and a made draft's "Back", which a made draft no longer draws (DRAFT ACTIONS 8, S4); (e) SIM-FOCUS opened the toolbar's "More draft actions", where on a phone the draft's actions stand in the docked row's "Actions" (DRAFT ACTIONS 7 S3), the control now "How it was made" (PLAIN DOSSIER 1 unit 2, row D1, `b9e2d2e627`) | RE-AIMED, every other assertion kept: (a) `/forge`; (b) +2, and the arrival at the grown end read from the bar's seat (hidden at the clean end, shown at the grown one); (c) the headings read from `ABOUT_UNITS`; (d) "Back to the Compendium"; a made settlement's "Back" asserted absent, as the saved one's is; (e) the docked row's menu opened and walked by the keyboard to "How it was made". PLANTS on (b): the seat always shown reds the presence control; never shown reds the arrival; `App.jsx` restored, sha256 equal (`cf1c6eceaad69cfd`). 59 of 59 | `43ac8c5282` |
| `e2e/draft-actions-box.spec.js` | 5 | (a) the visitor's case pressed "Forge a town"; signed out the title is the one gold button "Forge a settlement" (CURES LOOK 3 unit (27)); (b) four cases waited for the purchase line "Unlock exports" after a save; it is "Buy this dossier"'s, hidden for release by `src/config/buyThisDossier.js` (CURES LOOK B 3 unit (64), the owner's word of 2026-12-16) | RE-AIMED: (a) the forge's word by who forges; (b) TO THE SWITCH: off, no line is drawn and the saved lines are measured; on, as it stood. PLANT: the line drawn with the switch off (`BuyThisDossier.jsx`, `DraftActions.jsx`) reds it; restored, sha256 equal (`0853a5f09959caa8`, `3b0dc3f305d8d8ea`). 10 of 10 | `b88499156e` |
| `e2e/box-action-lines.spec.js` | 4 of 5 | (a) at 1440 and 1920 the saved page drew one action, "Share": on a maker's page what cannot be used yet is hidden (CURES LOOK 4 unit (k), the owner's word of about 17:43 UTC on 2026-12-16; `DossierRail.jsx` `hideNotYetUsable`) until `purchasesOpen()` turns on; (b) R3 found no line with a quiet word, for the same cause; (c) R5 read the section link's underline mid-fade (the link's sign fades in over 120 ms, LINK REACH 1); (d) R2's ruled width: the box's painted edge stands 0.5rem off the window's edge, taken from the box's own width (CURES LOOK 2 unit (30), the owner's word of 2026-12-16) | RE-AIMED: (a) and (b) TO THE SWITCH (`purchasesOpen` read from the runner's environment, which the dev servers take): closed, (a) measures the open line "Share", (b) asserts no quiet line is drawn; open, both as they stood; (c) each reading waits for the element's own transitions to end; (d) the width `min(13.5rem, max(12rem, margin) - spill - 0.5rem)`. PLANT: the hidden lines shown (`hideNotYetUsable` passing all) reds (b); restored, sha256 equal (`af0882c0e00e0084`). 5 of 6 (R2 left, named) | `7eb09f5d06` |
| `e2e/flow-b-auth-credits-ai.spec.js` | 10 | every case waited for the pop-up's old opening lines "Sign in to save your work" and "Create a free ... account", which no page prints; two read the password field by a placeholder the words digest took out; one pressed the tab by its old word "Create Account" | RE-AIMED to the pop-up's ruled form: its band `#auth-modal-title` reads "Sign in" or "Create account" (SIGNIN 11 step 2, the chair's ruling (ii), held by `signin-one-container`); the cap's "Create account" opens create account (SIGNIN 16, E-32 point 3); the password field by its one visible label (section g of the words-by-page digest, 2026-12-06); the tab "Create account" unpressed. Every other assertion kept; no word on a page changed. 12 of 12 (2 skipped: the live money suite) | `4177c3c5a` |

## NAMED TO THE CHAIR

- `e2e/engine-remote-flagged.spec.js` (4): the engine's flagged client; touched by no one (start file).
- `e2e/edit-mode-verbs-in-the-box.spec.js` (2): EDIT PAGE 1's (Y-3 point 5; start file).
- `e2e/signin-one-container.spec.js` (3), the pop-up's words: named by message after push 2; RULED by the chair at 17:03
  UTC (re-aim to the pop-up's present words, the pop-up and its copy untouched to the byte); BUILT in push 3 (CURES).

- `e2e/box-action-lines.spec.js` (R2), NAMED: at 1280 the box is 184 px (CURES LOOK 2 unit (30) took the window's edge gap
  and the painted spill from its width; it was 216 px under the chair's ruling of 20:17 UTC on 2026-12-15), and three of
  the four named lines no longer fit on one line: "Narrate again + 5 credits + mark", "Buy this dossier + At launch",
  "Apply your first event + mark" ("Export + Save first + mark" fits). All three are hidden today (purchases closed, the
  buy switch off, the Realm's door shut). The two rulings meet here: for the chair (the fit asserted only where the box
  reaches 13.5rem, R3's second line serving below it; or a look cure; or the case left red).

## FOR THE OWNER'S SIGNING

(none yet)

## FOR THE MERGER

(none yet)

## CHOICES MADE, FOR STRIKING

(none yet)

## SIGNED BY THE SEAT (N-96)

- `e2e/signin-one-container.spec.js`: `/create` to `/forge` in 12 landings and `CREATE_PAGE`; cause: STRICT L 1 unit (F).
- `e2e/signin-one-container.spec.js`: SIGNIN 11 unit 0's test title "Start over" to "Use a different email"; cause: the chair's ruling of 17:03 UTC.
- `e2e/phone-horizontal-overflow.spec.js`, `e2e/draft-actions-box.spec.js`, `e2e/box-action-lines.spec.js`: the re-aims of
  push 4 (CURES); the SIM-FOCUS block's title to "How it was made".
- `e2e/flow-b-auth-credits-ai.spec.js`: the pop-up's old opening lines to its band's "Sign in" / "Create account"; the
  password field by its label; the tab's word; cause: SIGNIN 11 step 2, E-32 point 3, the words digest's section g.

OPTIONAL FOLLOW-UP, NOT BUILT: `e2e/flow-b-auth-credits-ai.spec.js` line 320, the live money suite (skipped without its
operator's settings), still reads the password field by a placeholder; it is not among the reds.
