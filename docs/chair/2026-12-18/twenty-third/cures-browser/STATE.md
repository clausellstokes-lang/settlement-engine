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
   CURED or NAMED, most red first.

## PUSHES

| # | commit | what |
|---|---|---|
| 1 | (this commit) | STATE: the measure of the base (B0) |

## (B0) THE MEASURE ON THE BASE

The whole e2e suite (463 tests in 60 files), the Chromium project, the container's Chromium through the scratch
config, traces off, on `38128474a62f`, 16:03 to 16:39 UTC on 2026-12-18 (35.5 min): 337 passed, 118 failed in 34
specs, 8 skipped. (The first measure, on the twelfth merge: 313 passed, 142 failed in 35 specs, 8 skipped.) Gone since
the first measure: `arrow-header` 3 and `library-folder-head` 5 (cured on the lane), and 18 of `signin-one-container`.
New: `saved-bar-name-first` 1.

## THE TABLE (red specs on the base, most red first; each re-run alone before it is called red)

| spec | red | first reading of the cause | status |
|---|---|---|---|
| signin-one-container | 30 | `/create` is `/forge` (STRICT L 1 unit (F)); the Guide's "Create a free account"; refused-link landings; two pop-up word reaches | |
| flow-b-auth-credits-ai | 10 | the pop-up's heading words | |
| phone-horizontal-overflow | 7 | `/create` to `/forge`; the Guide's cards; the Compendium's "Back"; the draft's menu | |
| draft-actions-box | 5 | "Forge a town"; "Unlock exports" | |
| box-action-lines | 5 | the saved page's actions; widths | |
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

(none yet)

## NAMED TO THE CHAIR

- `e2e/engine-remote-flagged.spec.js` (4): the engine's flagged client; touched by no one (start file).
- `e2e/edit-mode-verbs-in-the-box.spec.js` (2): EDIT PAGE 1's (Y-3 point 5; start file).

## FOR THE OWNER'S SIGNING

(none yet)

## FOR THE MERGER

(none yet)

## CHOICES MADE, FOR STRIKING

(none yet)

## SIGNED BY THE SEAT (N-96)

(none yet)
