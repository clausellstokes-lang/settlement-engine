SITE-PAGE CREATE-FIRST ONE CONTROL BUILT 06a6c4692 (seat 6); the lane's join and close still wait for the ground's cure on the join (STOP (5) stands)

## SITE-PAGE CREATE FIRST 6

`git rev-parse HEAD` at the start: 51b98ff90ddd052bf1e8d5c15e5c07a80de67d1d (the lane's tip; the container's checkout stood
at 8954094bc and was fast-forwarded to it, the worktree clean, nothing local lost). THE UNIT: the owner's word of
2026-12-09, typed: "Okay then new button for create page, we are replacing the two options of basic and advance to one
option since we now have a toggle option on the actual page". ONE control on a member's first screen opens the form in
Basic; the form's own Basic | Advanced switch (`generate/ChangeModeBar.jsx`, not this lane's) is the only place a mode
is chosen. The lane's join and close still wait for the ground (STOP (5) stands; seat 5's RESUME PLAN below is the
closing seat's, unchanged). The container had no `node_modules`: `npm ci` (exit 0), nothing in the tree changed.

### UNIT 0, THE MEASURE (2026-12-09 03:10 UTC, at 51b98ff90, before any change)

(a) WHO RENDERS `ModeSelector` AT THE BASE, AND WHERE A PERSON MEETS IT

| Caller | Where, when | Its act |
|---|---|---|
| `generate/WizardEmptyState.jsx:51` (from `GenerateWizard.jsx:359`) | Create's first screen: no mode chosen, no town made, a member only (`showModePicker = !wizardMode && !settlement && authTier !== 'anon'`, `GenerateWizard.jsx:345`), `plain` on the paper | `onModeChange = setWizardMode` |
| `GenerateWizard.jsx:655` | a town is made and the reader went back from it (`settlement && !showOutput`, :619): "Or start a new settlement" / "Pick a mode to forge another." under the last town's clerk's note | `onModeChange = requestExit`, behind the "Leave this draft?" confirm |

So ModeSelector KEEPS A CALLER WITH TWO OPTIONS (the second row). By the prompt: the component is left as it is (file,
`generate.mode-cards` entry of `src/design/boundBook.js:104`), and the first screen stops using it.

(b) WHAT EACH BUTTON MAKES TODAY. "Basic" calls `setWizardMode('basic')`, "Advanced" `setWizardMode('advanced')`
(`ModeSelector.jsx:57`, `onModeChange(id)`); `setWizardMode` (`src/store/configSlice.js:208-216`) writes `wizardMode`
and sets `wizardStep = 0`, nothing else. The form: `GenerateWizard.jsx:392` `ChangeModeBar mode={wizardMode}
onChangeMode={setWizardMode}` (its switch calls the SAME setter, `ChangeModeBar.jsx:51`), then the intro plate (:412,
its subtitle by mode, :417), `LayeredConfigurationPanel mode={basic|advanced} showPlaceInRegion={wizardMode ===
'advanced'}` (:441-442), `WizardCloseout` in Advanced only (:449). The generation action never reads `wizardMode` or
`wizardStep` (`src/store/settlementGenerateAction.js`: no occurrence; the only reader of the mode on the act is the
analytics line `GenerateWizard.jsx:216`, `mode: st.wizardMode || 'basic'`). THE MODE IS NOT KEPT BETWEEN VISITS: it is
not in the persisted projection (`src/store/persistProjection.js`: no `wizardMode`), and on every load
`src/store/index.js:164-168` (`onRehydrateStorage`) sets `state.wizardStep = 0; state.wizardMode = null;`
(`operationRegistry.js:540`: "wizard mode; deliberately not persisted").

(c) WHAT NAMES THE TWO BUTTONS OR THEIR LINES ON THE FIRST SCREEN, AND WHAT WILL MOVE

| Holder | What it names | Moves? Why |
|---|---|---|
| `tests/components/createFirstScreen.guards.test.jsx:118-127` (this lane's census by name) | a member: 12 controls, `[7,9)` = "Basic", "Advanced" | YES, its member row: 11 controls, `[7]` = "Designer mode" (the unit itself); the visitor's row and every other name equal |
| the same file :299 (the walk over the paper) | a member's words "For full control, pick a mode below.", "Basic", "Advanced" | YES: the new heading, line and button |
| `tests/ui/generateWizard.smoke.test.jsx:110-111`, `tests/ui/wizard.smoke.test.jsx:115-116` | `findByText('Basic')`, `findByText('Advanced')` on the signed-in first screen | YES: no element's text is "Basic" or "Advanced" there after; the reader's table |
| `tests/ui/wizardEmptyState.proofPair.test.jsx:85` | the heading "For full control, pick a mode below." | YES: the new heading; the reader's table |
| `tests/components/publicChromeFloor.census.test.js:91-98` | rows for `WizardEmptyState.jsx` and `ModeSelector.jsx`, chrome 0 prose 0 ruled 0 | to be measured after the build (no size below the floor is added) |
| `tests/components/phoneChromeFloor.census.test.js:393` `/create` | `floored 624, ruled 5` recorded; RED at the base (`floored 624 -> 622`, `ruled 5 -> 4`, seat 4's cause, the owner's to sign) | to be measured after the build; re-recorded by none |
| `src/design/boundBook.js:104` `generate.mode-cards` | `ModeSelector.jsx`, plate | NO: the component keeps a caller and is not changed |
| `src/copy/en.js:1687`, `presumedThings.widened.register.json:515` | a comment; `WizardEmptyState.jsx`'s "Forge a settlement" | NO: neither names the buttons; the register's string stays in the file |
| this lane's `tools/words.mjs:20-21` | swaps "Basic Generate" / "Advanced Generate" (print nothing at this base) | NO: the tool reads the product's printed lines; the new words print as product lines (listed old beside new below, the owner's veto) |
| this lane's `tools/pictures.mjs`, the proof tool | no name of the buttons | NO; the member's first screen's height and words move (measured in unit 2) |
| stored pictures, goldens, snapshots of /create | none found (`find` for png/snap naming create, wizard or generate: none) | NO |

THE GATES AT THE BASE (by name, `sh scripts/gate-tail.sh npx vitest run <file>`): createFirstScreen.guards 28 of 28,
generateWizard.smoke 1 of 1, wizard.smoke 2 of 2, wizardEmptyState.proofPair 2 of 2, wizardEmptyStateReplay 1 of 1,
refusalSaysItOnce 11 of 11, publicChromeFloor.census 12 of 12, phoneChromeFloor.census 8 of 9 (the /create row above).

### UNIT 1, THE BUILD (one control; `src/components/generate/WizardEmptyState.jsx` only)

THE CHANGE. The first screen's mode section no longer mounts `ModeSelector`: a heading, ONE line under it, and ONE
control, the product's `Button` in its plain face (`variant="secondary" size="lg"`, `minHeight: 44`), whose act is
`setWizardMode('basic')`, the old "Basic" button's act to the character. Not a raw `<button class="sg-btn
sg-btn--plain">` as the two were: the lint (`jsx-hygiene/no-raw-button`) bars a new raw button (the two old ones were
raw under the burn-down baseline), so the control is drawn as this screen's other plain action, the note's "Restore",
is. The screen's one gold action stays "Forge a town". `ModeSelector.jsx` is UNCHANGED (its other caller,
`GenerateWizard.jsx:655`, under a made town, keeps the two modes); its `generate.mode-cards` entry stays. THE WORDS ARE
THE OWNER'S OWN, sent by the chair at 03:07 UTC after the prompt (they replace the prompt's point 4): the heading
"Want full control?", one line "Set the details yourself.", the button "Designer mode", and NO other line: nothing on
the first screen speaks of Basic or Advanced. (The prompt's words, built first in 48984170e and replaced in the next
commit: "For full control, build it by hand.", "Starts in Basic: character and foundations. Switch to Advanced on the
form for every dial.", "Open the form".)

THE ARMS (`tests/components/createFirstOneControl.test.jsx`, NEW; a real store where it matters: the config slice's own
`setWizardMode`/`setWizardStep`, a live `createAuthSlice` for the gate, the real `generateSettlementAction` with the
engine stubbed at `lib/generationClient.js` and the request captured; tiers `free` and `premium`; the choices fixed at
DEFAULT_CONFIG with `settType: 'village'`, `customName: 'Fixedham'`):
(i) a member's first screen: between "Forge a town" and the first "Visit <name>" exactly `['Designer mode']`; no
button named "Basic" or "Advanced"; the control is the product's Button in the plain face (its `--sf-btn-bg` that of a
`secondary` Button), no `aria-pressed`, and the gold actions are exactly `['Forge a town']`; the heading and the line
printed, and no word of the screen matches `\bBasic\b|\bAdvanced\b` (anchored on the same text's positive
reads). A visitor: no "Designer mode".
(ii) the press: the store's data after equals the data before with `wizardMode: 'basic', wizardStep: 0` and nothing
else; the form drawn (`layered-configuration-panel`), its switch "Generation mode" with exactly "Basic" pressed; the
request reaches the engine with the fixed choices.
(iii) from that form the switch's "Advanced": the store's data equals before with `wizardMode: 'advanced', wizardStep:
0` and nothing else; the form drawn with exactly "Advanced" pressed; the request reaches the engine.

RED AT THE BASE (51b98ff90 product, the new file only): 6 failed, 1 passed (the visitor's arm, true at the base too):
(i) "expected [ 'Basic', 'Advanced' ] to deeply equal [ 'Designer mode' ]"; (ii) "the first screen draws "Open the
form"" (undefined; the arms then named the prompt's button; with "Designer mode" the same reds); (iii) "Unable to fire a "click" event". GREEN AT THE TIP: 7 of 7.

"EXACTLY", BY EXECUTION ACROSS THE TWO TREES. With `CF6_BASE=1` the same file takes the base's path ((ii) the first
screen's "Basic", (iii) its "Advanced") and holds the same expectations: at the base 5 passed, (i) 2 red as it must
be. With `CF6_DUMP=<file>` each arm of (ii) and (iii) writes what it observed: the store's whole data after the press,
the form (the panel, the switch's chosen mode, the intro's words, every control's name in order) and the request
handed to the engine (less `requestId` and `payload.seed`, which are a counter and a fresh roll on every press, the
same at the base). THE BASE'S FILE (the old "Basic", the old "Advanced", free and paid, 21116 bytes) AND THE TIP'S FILE
(the one control, then the switch) ARE BYTE-EQUAL (`cmp`: no difference). So the one control makes the "Basic"
button's store, form and request exactly, and the switch's "Advanced" the "Advanced" button's, free and paid.

THE PLANTS (each in the product, restored byte for byte, `cmp` and `git diff` clean after): a second plain button
"Advanced" beside the control: (i) red, free and paid, only (i); the control's act `setWizardMode('advanced')`: (ii)
red, free and paid, only (ii); ChangeModeBar's switch sending 'basic' for 'advanced' (not this lane's file; a plant
only): (iii) red, free and paid, only (iii). A fourth, for the owner's "no other line": " Starts in Basic." added to the line: (i) red, free and
paid, at "the first screen speaks of a mode", restored byte for byte.

THE GATES AT THE TIP (by name, `sh scripts/gate-tail.sh`): createFirstOneControl 7 of 7; createFirstScreen.guards
28 of 28; generateWizard.smoke 1 of 1; wizard.smoke 2 of 2; wizardEmptyState.proofPair 2 of 2;
wizardEmptyStateReplay 1 of 1; refusalSaysItOnce 11 of 11; publicChromeFloor.census 12 of 12 (its rows for
WizardEmptyState and ModeSelector equal: 0, 0, 0); phoneChromeFloor.census 8 of 9, the /create row EXACTLY as at the
base (`floored 624 -> 622`, `ruled 5 -> 4`; `files`, `bare`, `roots` equal; nothing new moved; re-recorded by none);
presumedThings.walker 43 of 43, r3cRekeyedLinesTrue 3 of 3, wordsBuildC.pins 169 of 169 (the readers of the register
that names WizardEmptyState.jsx); boundBookSubstrate 10 of 10; copyCorruption 6 of 6; eslint on the six files clean.
THE NEW FILE'S WALKERS: `negativeAssertionAnchor.walker` 9 of 9 without the file (seat 5's record) and 9 of 9 with
it (a first draft held one bare `not.toContain` at its line 205, red at 8 of 9; the line was struck, not anchored);
`sovereigntyLightingContract.walker -t "EACH-FAMILY PARK DEBT"` 1 passed 33 skipped with it, as seat 5 recorded
without it. No census row of another control, no golden, no snapshot, no stored picture moved; who sees the control
is as before (a member; a visitor never; at the cap as before, a visitor's state).

MODESELECTOR KEEPS A CALLER: `GenerateWizard.jsx:655` ("Or start a new settlement", under a made town). Nothing deleted.

### UNIT 2, THE PROOFS AND THE PICTURES

THE PICTURES: d75113b90, pushed alone (`create-first/pictures-one-control/`, its README in a visitor's words): a member
at 1440 and 390, Before (51b98ff90) beside After (06a6c4692), whole and cut to the section under the gold rule; the
form's top at 1440 after "Designer mode", the switch on Basic (read on the page: the switch's pressed `["Basic"]`).
Taken by a scratch script (not kept) with the same helpers as `tools/pictures.mjs` (e2e/support/pageProof.js) on the
proof tool's builds of the two trees. The tip's first build was of 48984170e (the tool builds the commit, not the
worktree): rebuilt at 06a6c4692 and checked ("Designer mode" in the bundle, "Open the form" absent) before any picture.

THE HEIGHTS, a member, the whole page by the same script: 1440 by 900, 1655 px before, 1628 after (27 px shorter; the
towns' foot 1220 to 1193); 390 by 844, 2736 before, 2693 after (43 px shorter; the towns' foot 2206 to 2163).

THE PROOF TOOL (`rebuild-guard/tools/proofPages.mjs`, build and take of 51b98ff90 and of 06a6c4692, then compare):
150 page-widths. 138 EQUAL TO THE PIXEL with their text and word counts equal (among them a visitor's first screen
`create`, the day's cap `create-anon-cap`, the made town `create-made`, the landing, every other page). 8 MOVED, all
of them a member's first screen and nothing else: `create-member`, `create-member-back`, `account-menu` (its menu
drawn over a member's first screen) and `surveyor` (the same), each at 1440 (height 1655 to 1628; the surveyor's 390
2769 to 2726) and 390 (2736 to 2693); text "5 lines out, 5 in"; the page's words 168 to 157. 4 NOT TAKEN at the tip by
the tool as it stands: `create-basic` and `create-advanced` at 1440 and 390, because the tool's driver presses the
first screen's "Basic" / "Advanced" (`e2e/support/pageProof.js:273-274`, a shared file, not this lane's: it is not
changed). Taken again with that driver pointed, in the worktree alone, at "Designer mode" (and, for Advanced, then
the form's switch "Advanced"), restored byte for byte after (`git diff` clean): ALL FOUR EQUAL TO THE PIXEL to the
base's (text equal; words 251, 251, 349, 333 both sides). So the form a member reaches is the same form, Basic and
Advanced, at both widths. FOR THE CHAIR: when this lane joins, `pageProof.js`'s `modeBasic` / `modeAdvanced` need the
new path (a line for the tool's owner; the pages themselves are equal).

THE LANE'S TOOLS ON THE FIRST SCREEN: the census by name (`createFirstScreen.guards`, "the census of the first
screen's controls, by name"): a visitor's row equal (green, untouched); a member's row moved at the picker only (12
names to 11, `[7,9)` "Basic", "Advanced" to `[7]` "Designer mode"; the six stations, "Forge a town" and the three
"Visit <name>" equal); at the day's cap a visitor, equal. THE WORDS (`tools/words.mjs <run> create create-anon-cap
create-member`, base beside tip, `diff`): a visitor and the cap EQUAL; a member's 43 lines to 41 (174 words to 163 by
that count): out "For full control, pick a mode below.", "Basic", "Character + foundations. The rest is rolled.",
"Advanced", "Every dial: institutions, services, trade."; in "Want full control?", "Set the details yourself.",
"Designer mode".

WHETHER ANY TEST OR CENSUS PINS THE OLD HEADING (the chair's question): at the base two tests did, both edited
(the reader's table): `createFirstScreen.guards` (the walk's must-list, "For full control, pick a mode below.") and
`wizardEmptyState.proofPair` ("For full control, pick a mode below."). No census, registry or stored figure names
it. The release line's "Want full control?" / "Use one of the modes below." are pinned by nothing in this tree.

### CLOSE (seat 6)

`SITE-PAGE CREATE-FIRST ONE CONTROL BUILT 06a6c4692` (the product and its tests; pictures d75113b90; this STATE after).
The lane's join and close still wait for the ground (STOP (5) and seat 5's RESUME PLAN below stand, unchanged, for the
closing seat). ADD TO THAT PLAN: (1) at the proofs, Create's first screen for a member now has one control: expect
`create-member`, `create-member-back`, `account-menu`, `surveyor` to move against the join by this unit too, and take
`create-basic` / `create-advanced` with `pageProof.js`'s driver on "Designer mode" (see above) or after its owner
changes it; (2) `create-first/pictures-one-control/` leaves the lane with the other pictures before its close; (3)
the gates by name add `tests/components/createFirstOneControl.test.jsx` (7 of 7).

## SITE-PAGE CREATE FIRST 5

`git rev-parse HEAD` at the start: ade106e53c2c62b3410d80ed32d066b1ceca7d36 (the lane's tip; the container's checkout stood
at 8954094bc and was fast-forwarded to it, the worktree clean, nothing local lost). The plan: seat 4's RESUME PLAN below,
in the chair's order of 2026-12-09 01:31 UTC: unit 1 the arrowHeader re-cast and its browser proof, unit 2 R2 (the
walker), unit 3 R1 (the scroll button, a row for the owner), unit 4 R3 (the record), unit 5 the join (only when it holds
the ground's cure ebb3d3b308), unit 6 the proofs and the close.

### UNIT 1, THE SHELL'S HANG ON A PAGE OF TODAY'S GROUND, AND ON THE WASHED FIRST SCREEN IN A BROWSER

THE RE-CAST (`tests/components/arrowHeader.test.jsx`): arms (f) "main reserves the hang on every view but the landing,
which pulls its hero up under the header" and (g) "640 to 1023 px: the compact arrow, a six-seat bar in the painting's
order, desktop paddings, and the page clears the bar" take as their example THE MADE SETTLEMENT (the route `generate`
with a settlement in hand, `wizardMode` null: `viewPage` names it `settlement`, the dossier's view, which no lane lists
and no wave washes), by one line each, `H.storeState = makeState({ settlement: MADE })`, `MADE` a frozen `{ name:
'Ashford' }` (App reads the settlement only for truthiness; GenerateWizard is mocked in this file). The first choice of
the ruling reached cheaply; `settlements` was not needed. (f) gains one anchor: "the example stands on today's ground"
(the wrapper carries no `page-wash`); planted by taking the settlement out of (f): red, "the example stands on today's
ground: expected true to be false"; restored, `cmp` equal. BY EXECUTION: the tip before, 2 failed 26 passed (28), (f)
`expected '' to be 'calc(var(--sf-arrow-hang, 0px) + 16px)'`, (g) `expected [ '', '', '' ] to deeply equal [ '24px',
'16px', '24px' ]`; after, 28 passed (28).

THE VISITOR'S GUARANTEE ON THE WASHED FIRST SCREEN: no browser case held it (`e2e/arrow-header.spec.js` "below the band
the feather is painted, a click reaches the page, and main starts clear of it" reads it on /terms at 1440 only, and
reads main's first child's box, not the first word). ADDED: `e2e/create-first-screen.spec.js`, "Create's first screen on
the wash (Chromium) > at ${width} px a visitor's first word or control stands clear of the header's hang", at 1440 (the
full arrow) and at 800 (the compact arrow): on /create as a visitor, at the top of the page, the topmost visible word or
control inside main starts at or below the header's bottom plus the hang the header writes; presence controls: the
wrapper is `page-wash` on the outline `create`, the header wrote a hang, a word was found. BY EXECUTION (Chromium
/opt/pw-browsers/chromium, through a scratch config that adds only the executable and the one dev server, the repository's
config untouched): the tip 2 passed; THE PLANT, `src/styles/siteWash.css` the `.page-wash .sg` head room
`calc(var(--wash-band) + var(--wash-dt))` set to `0`: 2 failed ("the first thing ("The town is simulated, so each piece
exp") at 85.796875 px; the hang ends at 106.796875 px", at 1440); restored, `cmp` equal, `git diff` empty.
THE NEW FILE'S WALKERS: `negativeAssertionAnchor.walker` 9 of 9 green without the file and with it;
`sovereigntyLightingContract.walker -t "EACH-FAMILY PARK DEBT"` 1 passed 33 skipped, the same without and with it.
eslint on both files: 0 errors, 0 warnings.

### UNIT 2, R2: THE REFUSAL WALKER'S REACH PUT BACK (`tests/lint/refusalNoticeCoverage.walker.test.js`, in the walker)

WHAT IS HELD: THE WALKER CONVICTS ON THE TIP EVERY FAULT OF ARMS 3 AND 6a THAT IT CONVICTS AT THE BASE. A HOOK CALLER IS
FOUND BY THE MODULE IT IMPORTS, NOT BY ITS LOCAL NAME. 6a CREDITS THE HOOK'S COMPARISON ONLY TO THE REFUSAL THE HOOK
RETURNS, AND JUDGES A COMPONENT'S OWN READS OF THE RECORD BY ITS OWN CODE.
THE BUILD, in the walker alone (no component touched): `hookNamesIn(rel, src)` reads a file's static imports (through
`commentsOnly`, which keeps the specifier) and gives the names under which it imports the module
`src/hooks/useSampleFork.js` (a relative specifier resolved against the file's own folder; a default binding, a named one
with or without `as`, a namespace's `.default`); `callsSampleFork(rel, src)` is true when the file's code (`codeOnly`)
calls one of those names. `refusalSurfacesIn` takes a hook caller by `callsSampleFork` in place of the literal clause.
6a's rule moves into `unattributedIn(files, exempt)`: a component whose own code compares a key is attributed; a
component whose own code reads `lastRefusal` or binds `.generateSettlement` is judged by its own code alone; only a
component that reaches the record through the hook alone is judged with the hook's code. ADDED: "6c. GUARD-THE-GUARD: a
hook caller is found by the module it imports, and the hook clears only the refusal it returns" (planted sources: a
caller that renders the hook's refusal, three callers under another name (a default, a named, a namespace), a caller
that reads the record itself, a caller that binds the entry point itself, and three that are not callers: another
module, an import never called, prose).
BY EXECUTION: the tip before, 13 of 13 green on the real tree, and 13 of 13 green WITH EACH of the reader seat's two
plants laid as a real file under `src/components/generate/` (the hole). After: 14 of 14 green on the real tree; THE
PLANT OF 6a's FORM red on 6a ("6a. no store-fed mount goes unattributed without a named reason", naming the planted
file); THE PLANT OF 3's FORM red on 3 ("3. RENDERED: the notice is mounted on every surface that can receive a
refusal", naming the planted file; it renders nothing, and what the hook would hand it the hook compares, so 6a does
not name it); each taken out byte for byte, the worktree clean. 6c red when either half is undone: the literal clause
put back, "the denominator no longer finds a hook caller by the module it imports: expected [ ...(4) ] to deeply equal
[ ...(6) ]"; the credit given regardless of the component's own reads, "the hook's comparison cleared a record the
component read, or bound, itself: expected [] to deeply equal [ ...(2) ]"; each restored, `cmp` equal.
THE COUNT ON THE REAL TREE, UNCHANGED: 8 surfaces walked before and after (GenerateWizard, HomeHero, SettlementsPanel,
edit/EditModeShell, generate/FoundingWorlds, generate/FoundingWorldsCards, home/LandingArtifacts, howto/ForgeExactDemo;
read by a probe written into a scratch copy and taken out). Tests that read the walker's file: three name it in prose
(refusalNotice, invitationOnlyTiers.census, refusalDoesNotTravel), and `scripts/mutation-coverage-manifest.json` keeps a
rationale row with no count: none moves. eslint: 0 errors, 0 warnings.

### UNIT 3, R1: THE SHELL'S "Scroll to bottom" ON THIS SCREEN, RE-TAKEN AT THIS TIP (nothing built)

THE SHELL'S RULE (`src/App.jsx`, the scroll effect and the button stack): the button shows while more than 400 px of
page lies below the window (`innerHeight + scrollY < scrollHeight - 400`), read on every scroll and resize, and never
on a phone (`!isMobile`, under 640 px). THE TAKE: `create-first/tools/pictures.mjs --heights` (it now also reads the
button at the top of the page after one scroll event, before the footer is laid in place; pushed in 644655055), "Today"
the join 4945e44954 (the pictures' Today) beside "On paper" this tip's product (the content of 512aa6eca; units 1 and 2
touched tests alone), both built by `proofPages.mjs build`, 1440 by 900 and 390 by 844. The heights equal seat 4's
table to the pixel.

| State | 1440, today | 1440, on paper | 390, today | 390, on paper |
|---|---|---|---|---|
| a visitor | hidden (1188 px page, 288 below the window) | SHOWS (1552, 652 below) | hidden (the shell's phone rule) | hidden (the same) |
| a member | hidden (1223, 323) | SHOWS (1655, 755) | hidden | hidden |
| the note of an interrupted save | hidden (1244, 344) | SHOWS (1710, 810) | hidden | hidden |
| at the day's cap | SHOWS (1548, 648) | SHOWS (1903, 1003) | hidden | hidden |

The reader seat's "nine states" were the proof tool's pages that draw this screen; on the four states of this table
the button newly shows at 1440 on three (a visitor, a member, the note) and already showed at the cap.

### UNIT 4, R3: THE RECORD (nothing built)

Struck from the join's reds: `observedShapeReaders` (green 47 of 47; `writerReach` stays, red at base and tip alike),
in "REDS AT THE BASE THAT ARE NOT MINE". The scroll reading (ii) at 1440 now states the rule's own bound (the worse of
/terms and /pricing, 1.28%) and passes by the one-frame clause, in "THE PROOFS ON THE CORRECTED TREE". In "FOR THE
OWNER, AT THE CLOSE": the row of the note's `role="note"` (today the clerk's note carried no role), and THE BASE'S OWN,
NOT BUILT: a fork whose script cannot be fetched after the click prints no sentence.

### UNIT 5, THE JOIN: NOT MERGED (a right close)

2026-12-09 02:05 UTC: `git fetch origin lane/fourth-join-2026-12-06` gives cdd43784ba505aab9a3b9dbe4c02002aa6e83abd;
`git merge-base --is-ancestor ebb3d3b3082f7dda55ca47ebfa69820e9a3c62f7 FETCH_HEAD` fails (the commit is not in the
join's history; the fetch does not even bring the object). The ground's cure for how a washed page paints its fixed
layers (the wait, the coach: both on this screen) is not on the join, so the join is not merged and the proofs are not
taken. CLOSED `SITE-PAGE CREATE-FIRST STOP (5), waits for the ground's cure on the join`. (Seat 4's first line was:
"SITE-PAGE CREATE-FIRST STOP (the 01:06 ruling (1), then R2), seat 4 at its context line; units (1) 5ff96fafd, (2) 512aa6eca, (3) pictures bd8fd9bd8 pushed; seat 3 closed SITE-PAGE CREATE-FIRST BUILT 12974fd508f7c275712ccd6e2b914f9b8de862be".)

### RESUME PLAN (seat 5's; a successor starts from this file alone)

DONE by seat 5, pushed: unit 1 2e13ce330 (arrowHeader (f), (g) on the made settlement; `e2e/create-first-screen.spec.js`),
unit 2 6910868d9 (the walker, R2), unit 3 644655055 and d7f654f9b (R1's row), unit 4 028b53de6 (R3's record). LEFT:
(A) THE JOIN, ONLY WHEN IT HOLDS THE GROUND'S CURE: `git fetch origin lane/fourth-join-2026-12-06 && git merge-base
--is-ancestor ebb3d3b3082f7dda55ca47ebfa69820e9a3c62f7 FETCH_HEAD`. Not an ancestor: do not merge, close STOP (5) again
with this file whole. An ancestor: merge the join at its tip, named by its sha (`git merge --no-ff --no-edit <sha>`),
then seat 4's plan (4) below (a conflict in a file not this lane's: `git merge --abort` and STOP; step 9: `WASH_NAMES`
and `VIEW_GROUNDS` keep every lane's entries, the generator and `--check`).
(B) THE PROOFS AND THE CLOSE: seat 4's plan (5) and (6) below, with these added: the scroll proof a three-run sitting,
and if a middle run fails the ruled ten-run sitting with BOTH LISTS OF TEN to the chair, judged by the record's rule (a
real finding when the page's mean exceeds the reference's by more than twice the standard error of the difference); a
real finding is a STOP. The gates by name add `e2e/create-first-screen.spec.js` and
`tests/lint/refusalNoticeCoverage.walker.test.js` (14 of 14; 8 surfaces walked). THE E2E HERE: the repository's
pinned Playwright finds no browser in these containers; run a spec through a scratch config outside the tree that
imports `playwright.config.js` and adds only `launchOptions: { executablePath: '/opt/pw-browsers/chromium' }`, the
`chromium` project and the first dev server with `cwd` set to the tree (seat 5's, at
`<scratchpad>/pw.local.config.mjs`, not kept). The pictures' tool reads the shell's "Scroll to bottom" arrow now
(`--heights` prints it): take it again on the merged tree for the owner's row of R1. In "FOR THE OWNER, AT THE CLOSE"
at the close: strike the row "three cards in the grammar on one sheet of paper ..." for "the screen on the wash's paper,
no box of its own: the hero bare, the two modes plain square buttons, the note on the paper, the towns three columns
with no sheet and no card"; the height rows old beside new from the merged tree; the census rows. Then the pictures
leave the lane in their own commit, and the first line `SITE-PAGE CREATE-FIRST BUILT <sha>`.
(C) COMING AFTER THIS LANE, NOT ITS OWN: the owner's new colour for the paper (#EADDBA, one step lighter than his tan)
and the seat changing where the paper ends on short pages are built on lanes of their own; when they are joined, a
later seat scans this screen's own inks (its "?" marks, its chips, its fields) on the new paper. Build nothing for either.
KNOWN ON THE JOIN, NOT THIS LANE'S: one case of `e2e/pinned-footer.spec.js` (the generation reveal over the phone footer,
cured by ebb3d3b308); the phone census's rows, `engineServiceStoreParity`, `engineBundleReplay`, `proseNumerics` 1 of 29.

## SITE-PAGE CREATE FIRST 4

`git rev-parse HEAD` at the start: 04ac31df2b2264f2a3bfc1283d60c235b88f5976 (the lane's tip; the container's checkout stood at
8954094bc and was fast-forwarded to it, nothing local lost: the worktree was clean).

THE OWNER'S WORD (2026-12-09 about 00:01 UTC): "It seems that the create page didn't really change that much. What about
the background, removing the boxes etc?" THE CHAIR'S RULING, under his veto on the pictures: CREATE'S FIRST SCREEN TAKES
THE PAPER GROUND, LIKE THE BASIC FORM, AND ITS BOXES GO. This REPLACES the chair's 22:24 ruling "the first screen is listed
nowhere on the ground" (the paragraphs above that say so are seat 3's record, kept; they no longer hold).

### UNIT (1), MEASURE FIRST (2026-12-09, before any change to the product)

THE OTHER LANE'S LISTING (`lane/site-page-create-2026-12-08` at 9ab494b9d7): `WASH_NAMES` reads
`Object.freeze(['terms', 'privacy', 'first-hundred', 'about', 'roadmap', 'guide', 'create'])`; its `generate` row is
`generate: Object.freeze({ pages: Object.freeze({ basic: ..., advanced: ... }) }),` after `'about-guide'`. This lane writes
the same `WASH_NAMES` line, byte for byte, and its own row in the same form with `first` as its one page.
THE GENERATOR'S BYTES: `node scripts/generate-wash-outlines.mjs` on this tree with `create` added writes
`src/styles/wash/wash-create.css` (seed 42542, sides 211/202, head 115, foot 206); sha256
cbc51e029b654aca82b6c99aaa8aa7edc5c596828a64f41140fefe479ea0143b; the other lane's file (`git show
origin/lane/site-page-create-2026-12-08:src/styles/wash/wash-create.css | sha256sum`):
cbc51e029b654aca82b6c99aaa8aa7edc5c596828a64f41140fefe479ea0143b. EQUAL: the file is taken as the generator writes it.
`--check`: "OK: 7 outline(s) are the generator's own (terms, privacy, first-hundred, about, roadmap, guide, create)".

WHAT `bare` CHANGES (`src/components/HomeHero.jsx` lines 306 to 313, the hero's `<section>` only): `maxWidth` LANDING_MAX
(720) to none, `margin` 20 px auto 24 px to 0, `padding` 24 px 20 px to 0, `background` the cream gradient
(#FBF5E6 to #F4EAD0) to transparent, `border` 1 px BORDER to none. Nothing else in the file reads it: the double rule,
the gauge (its gold top rule), the seal at the foot and every word are the same with it or without it. The hero has
no shadow. The member's first screen ALREADY renders the hero `bare` inside WizardEmptyState's merged plate (the
gradient, the border and 24/20 px padding are that plate's); a visitor's hero is the hero's own plate. In the 720 px
column WizardEmptyState gives the hero, `maxWidth: none` moves nothing: `bare` takes off 44 px of margin, 48 px of
padding, 2 px of border and the fill.

WHAT THE LISTING ALONE MOVES (the row and the outline on the starting tip, nothing else), BY NAME, beside the start
(`viewGrounds`, `viewPages`, `pageBackgrounds`, `siteGrammarSheet`, `createFirstScreen.guards`,
`phoneChromeFloor.census`, `viewPageGround`, `washWrapper`, `washOutlines`): start 427 passed 1 failed 2 skipped (430);
listing 427 passed 2 failed 2 skipped (431). THE ARMS THAT MOVED:
(i) `viewGrounds`: "a view that is not listed keeps today's ground > generate resolves exactly as on the base, with
today's ground" LEAVES the table (its loop skips a listed view: green before, absent after). THE PROMPT NAMED
`generate:null`: that row is NOT the first screen. Its resolver call is `{ view: 'generate', wizardMode: null,
settlement: {} }` (the helper `resolve` hands a settlement when the mode is `null`), so `viewPage` names it `settlement`,
the wait; it stays green and today's under the listing. The first screen is the bare `generate` row (no mode, no
settlement): that is the row that leaves. `generate:basic`, `generate:advanced`, `generate:custom` and `generate:null`
stay, green, untouched. The arm under "a listed view stands on the wash" for `first` is to be ADDED (the loop skips
an entry listed by its pages; `viewPages.test.js` gains "generate: each named page is one viewPage names, on a known
wash and width, with today's painting", green).
(ii) `createFirstScreen.guards` arm 6 "the product's own table lists no `first`" goes RED: it is the chair's 22:24
ruling held as a test, which the owner's ruling replaces; re-cast with arm 4 (below).
(iii) `washOutlines` gains its arm for `wash-create.css` (green). The one red of the start
(`phoneChromeFloor.census`, "each surface matches its registry row ...") is red under the listing with every row of
its message identical (diffed: /create "floored 624 -> 622", "ruled 5 -> 4"; the other 19 rows the join's).
No other arm of these nine files moved. THE GUARDS' ARM 5 (the note "stands on the house paper", `CARD` inline) does
not move under the listing alone; it is contradicted by the ruling's form (d) (the note "with no surface of its own")
and is re-cast with arm 4.

THE PROOF TOOL ON THE LISTING ALONE (`rebuild-guard/tools/proofPages.mjs`, the starting tip 04ac31df2 beside the same
tree with the row, the outline and nothing else; 150 page-widths): 129 equal to the pixel with their text equal; 21
differ: the 20 that draw Create's first screen (create, create-anon-cap, create-member, create-member-back, auth-modal,
account-menu, palette, feedback, surveyor, not-found, each at 1440 and 390), every one with its printed text equal and
its words equal (167, 256, 168, 196), each 98 px shorter at 1440 and 214 to 247 px shorter at 390 (main's padding leaves
under the wash; e.g. a visitor 1566 to 1468 and 2889 to 2654); and gallery-hub-tier@1440, 4,440 px and one line ("↓")
with the title read at another moment ("Town Settlements" to "Gallery"): RE-TAKEN on both trees alone, 0 px, text
equal (a moment of the take, not the change). Create's forms (create-basic, create-advanced, create-made) 0 px at both
widths: the listing washes `first` alone.


### UNIT (2), THE BUILD (a) TO (e), WITH THE GUARDS

(a) THE GROUND. `src/config/pageBackgrounds.js`: `WASH_NAMES` gains `create` (the forms lane's line, byte for byte);
`VIEW_GROUNDS` gains, after `'about-guide'`, `generate: Object.freeze({ pages: Object.freeze({ first: Object.freeze({
wash: 'create', width: 'working' }) }) }),` (the forms lane's form; `basic` and `advanced` NOT listed here).
`src/styles/wash/wash-create.css` from the generator (sha256 above); `--check` OK. GenerateWizard imports
`siteGrammar.css`, `siteWash.css`, `wash/wash-create.css` in the forms lane's three lines and place (after the
WizardCloseout import), so the join meets one set of lines.
(c) THE ONE ROOT. GenerateWizard's first-screen branch returns ONE `<div className="sg">` with ONE `<div
className="sg-sheet">` (working, 1040 px), holding the note, WizardEmptyState and the cards, each mounted `onPaper`.
`FoundingWorldsCards onPaper`: no `.sg` root, no sheet, no CARD; the section `sg-fw-paper`; each town an
`<article className="sg-fw-col">` (no fill, no frame). Mounted without `onPaper` (any other page) its markup is the
same as before, root, sheet, CARD and `sg-card` (the guards' default-mount arms hold it). The landing's old strip
(`generate/FoundingWorlds.jsx`) is not touched.
(d) THE BOXES. Visitor: `HomeHero bare` (WizardEmptyState passes `bare={onPaper}`). Member: WizardEmptyState's merged
section keeps its sections, its gold rule and its column with no fill, no border, no padding. The two modes:
`ModeSelector plain` gives each button the grammar's `sg-btn sg-btn--plain` face (square, no shadow), name in
`--oc-ink-strong`, line in `--oc-ink-secondary`, inline `flexDirection: column`, `whiteSpace: normal`; `onClick`,
`aria-pressed`, `aria-label` unchanged. The note: `InterruptedSaveNote onPaper` renders `<div role="note"
className="sg-save-paper">` inside the root, no CARD, no frame (`.sg .sg-save-paper { margin: 0 0 var(--space-7) }`);
its rubric head over its hairline and its two buttons as they were. New rules, each under `.sg`:
`foundingWorldsCards.css` (`.sg-fw-paper`, `.sg-fw-col`, `.sg-fw-col .sg-plate`, `.sg-fw-col p`),
`interruptedSaveNote.css` (`.sg-save-paper`); `siteGrammarSheet` green (no breach). The foot of each town keeps its
one hairline over "Visit" (a rule, not a frame). "Forge a town" stays the one gold action.
(e) THE PHONE: the grammar's own phone rules (the sheet edge to edge under the painting's band); nothing added.
NOT CHANGED, LISTED: `home/WelcomeBackCard.jsx` (a returning member's card above the hero) is a box with a shadow and
its own gold "Open"; it renders only under `flag('welcomeBack')`, which is off by default, so it never draws today.

THE GUARDS (`tests/components/createFirstScreen.guards.test.jsx`), BY EXECUTION: the starting tip 6 red of 28, the tip
28 of 28. PLANTS: `.sg .sg-fw-col { border: 1px solid ... }` appended to the cards' sheet: 2 red (a visitor, a member;
"a frame (.sg .sg-fw-col top, right, bottom, left)"); WizardEmptyState `bare={false}`: 1 red (a visitor; "inline
background-image linear-gradient(...)" on the hero's section). Each restored, `cmp` equal.
THE READER'S TABLE, THIS SEAT'S ROWS (old beside new, word for word):

| Test (file, title) | Before | After |
|---|---|---|
| guards, describe "the new cards stand on an opaque house surface, never bare on the painting", two arms "${tier}: the strip on the first screen is the new cards, and every word of it is on the paper" | every word of the strip on the first screen has an ancestor carrying CARD inline | REMOVED from that describe (it keeps "with a refusal raised: the notice is drawn inside the strip, on the paper", unchanged, the cards' own mount); RE-CAST as the describe "the first screen stands on the paper: one root of the grammar, and no box of its own under a word": "the first screen resolves to the wash: ground "wash", the outline "create", the width "working"" and "${tier}: one root; no element between it and a word of the strip, the hero or the note carries a background, a border or a shadow" (a control's own face excepted; a border on one side alone is a rule; read from the inline style and the matching rules of siteGrammar.css, foundingWorldsCards.css, interruptedSaveNote.css) |
| guards, "${tier}: "Forge a town" is the one gold action, and the note's "Restore" is plain" (title unchanged) | `expect(note.style.backgroundColor, 'the note stands on the house paper').toBe(probe.style.backgroundColor);` | `expect(note.style.backgroundColor, 'the note has no surface of its own on the paper').toBe('');` |
| guards, describe "the first screen keeps today's painting when the forms are listed on the ground" | its title; arm "the product's own table lists no `first`" | describe "the first screen stands on the wash by its own line in the ground's table"; arm "the product's own table lists `first` by its pages, on the outline `create` at the working width, and not `settlement`" (its first arm, on a table of the two forms alone, unchanged) |
| `tests/config/viewGrounds.test.js`, "a view that is not listed keeps today's ground > generate resolves exactly as on the base, with today's ground" | present (the bare `generate` row: the first screen) | absent: the loop skips a listed view (the test's text unchanged); `generate:null` (the wait), `generate:basic`, `generate:advanced`, `generate:custom` stay, green |
| the same file, "a listed view stands on the wash" | (none) | ADDED "generate, the page `first`: the wash `create`, the width `working`, and today's painting" |

THE TESTS THAT READ A CHANGED FILE (64 files found by search, with `viewPageGround`), by name, start beside tip:
start 836 passed 6 failed 1 skipped; tip 837 passed 8 failed 1 skipped. Same reds at both: phoneChromeFloor.census
(its rows identical, diffed), powerKindNameReads (2), dossierProseManifest (3): the join's. MOVED: the guards' and
viewGrounds' rows above; `viewPages` gains its `generate` arm (green); `washOutlines` gains `wash-create.css` (green);
AND TWO ARMS NOT NAMED IN MY PROMPT, RED, OPEN (asked of the chair 2026-12-09 about 00:50 UTC):
`tests/components/arrowHeader.test.jsx` "(f) ... main reserves the hang on every view but the landing, which pulls its
hero up under the header" (line 460: `expected '' to be 'calc(var(--sf-arrow-hang, 0px) + 16px)'`) and "(g) ... 640
to 1023 px: the compact arrow, a six-seat bar in the painting's order, desktop paddings, and the page clears the bar"
(line 516: `expected [ '', '', '' ] to deeply equal [ '24px', '16px', '24px' ]`). Both render App at the route
`generate` with no mode (the first screen), which the wash takes main's padding from. PROPOSED: their example route
re-cast to a view no lane lists, old beside new (the recipe's step 7 does the same for washWrapper). NOT EDITED.
eslint on the changed files: 0 errors, the start's 24 warnings.

THE CONTRAST, BY EXECUTION on the build (`create-first/tools/pictures.mjs --contrast`: every text of main hidden, the
page taken whole with the footer laid in its place and the screen's fixed layers hidden, each text's boxes sampled,
its 2nd-percentile pixel): the smallest on the first screen 5.97:1 ("Character + foundations. The rest is rolled.",
the Basic button's line, rgb(107,83,64) on the plain face; a member, 1440 and 390); a visitor and the note 6.57:1 (a
town's tier line); at the cap 6.07:1 ("Sign in (free)"). None under 4.5.


### UNIT (3), THE PICTURES: bd8fd9bd818a5a5931f501b0888779e95038d25f (sent to the chair at once)

`pictures/` (README in a visitor's words): eight files, each three panes "Today" (the join 4945e44954), "Built before"
(04ac31df2), "On paper" (the tip's build, the content of 512aa6eca), the whole first screen to the towns' foot; and
`9-visitor-1440-towns-framed.jpg` (On paper beside "Towns framed", each town in the grammar's framed card by a style
laid at the take: kept for the owner, not built). Builds: `proofPages.mjs build` into the scratch work dirs; taken by
`create-first/tools/pictures.mjs`. THE PICTURES LEAVE THE LANE in the commit before its close (the start file).
On the join's tree the note of an interrupted save is not raised from the draft the tool lays down (5 and 6, Today).

THE HEIGHTS (f), the whole page, Today (the join) / the starting tip / this tip, by `pictures.mjs`:

| State | 1440 | 390 |
|---|---|---|
| a visitor | 1188 / 1566 / 1552 | 2329 / 2889 / 2651 |
| a member | 1223 / 1628 / 1655 | 2332 / 2932 / 2736 |
| the note | 1244 / 1758 / 1710 | 2442 / 3153 / 2869 |
| at the cap | 1548 / 1926 / 1903 | 2945 / 3504 / 3275 |

THE AIM (the join's height or less) IS NOT MET. Where the height is: the towns' foot stands at 1051 / 1430 / 1118 px
(a visitor, 1440): the content is 67 px below the join's; the rest is the wash's room under the paper (the outline's
foot, 206 px for `create`, plus `--wash-fband` 44 px, plus the sheet's 56 px foot padding), which every washed page
carries. Lowering it is the wash's or the grammar's (not a page lane's): listed for the chair.

### RESUME PLAN (seat 4's; a successor starts from this file alone)

THE CHAIR'S RULINGS (01:06 UTC 2026-12-09, received after this seat's stop; NOT YET BUILT): (2) and (3) ACCEPTED
(the `generate:null` row is the wait; arms 5 and 6 re-cast with arm 4, as built). (1) YES, re-cast the example route of
arrowHeader (f) and (g), old beside new, ON TWO CONDITIONS: FIRST, prefer a state kept on today's ground for good, the
made settlement (the dossier's view, never washed), if the test reaches it cheaply; `settlements` only as second
choice, said in STATE (the Library is to be rebuilt and listed, and the arm would move again). SECOND, the visitor's
guarantee those arms hold (the page clears the bar and the hang) keeps a proof on the washed first screen: name in
STATE a browser case that reads, at 1440 and at one width between 640 and 1023, that the first thing of the page stands
clear of the header's hang; if none holds it, add that one case to this lane's own e2e, red first by a plant.
THE CHAIR'S THREE MORE RULINGS (01:19 UTC 2026-12-09, from the reader seat PAGE CHECK CREATE FIRST on 04ac31df2b;
received after this seat's stop; NOT YET BUILT). ORDER: the arrowHeader re-cast above, then R2, R1, R3, then (4) to (6).
R1. EVERY CONTROL THE REBUILT SCREEN SHOWS OR LOSES, THE SHELL'S INCLUDED, IS NAMED FOR THE OWNER'S VETO BESIDE THE
FIGURE THAT BRINGS IT. The shell's "Scroll to bottom" button now shows at 1440 on nine states (the screen grew past
the shell's rule, more than 400 px below the window). Re-take that row at this lane's tip: on which states it shows at
1440 and at 390, today beside on paper, into "FOR THE OWNER, AT THE CLOSE". Build nothing for it.
R2. A GUARANTEE OF THE REFUSAL WALKER (`tests/lint/refusalNoticeCoverage.walker.test.js`) TO PUT BACK, red first, in
the walker (not the components): THE WALKER CONVICTS ON THE TIP EVERY FAULT OF ARMS 3 AND 6a THAT IT CONVICTS AT THE
BASE. IT FINDS A HOOK CALLER BY THE MODULE IT IMPORTS, NOT BY ITS LOCAL NAME. 6a CREDITS THE HOOK'S COMPARISON ONLY TO
THE REFUSAL THE HOOK RETURNS, AND JUDGES A COMPONENT'S OWN READS OF THE RECORD BY ITS OWN CODE. A GUARD-THE-GUARD
PLANTS EACH FORM. Both plants red, taken out; the walker's count on the real tree unchanged (8 surfaces walked); old
beside new in the reader's table. THE PLANTS' PARTICULARS ARE THE CHAIR'S, BY MESSAGE ONLY (not written here): a
successor asks the chair for them.
R3. THE RECORD: strike `observedShapeReaders` from the join's reds (green 47/47 at 5d8f21c642 and at the tip;
`writerReach` red at both alike stays). The scroll reading (ii) at 1440: write the rule's own bound, not "under
twice the worse reference". In the owner's table: the note of an interrupted save gains `role="note"` (what a screen
reader now says). And, as THE BASE'S OWN, NOT BUILT: when the act's script cannot be fetched after the click, the fork
prints no sentence (the chair carries it to the owner).
THE ASK AS IT WAS (asked about 00:50 UTC): `tests/components/arrowHeader.test.jsx` arms (f) and (g) red on the
tip (above, unit (2)). On a yes: in that file re-cast the two arms' route from `generate` to a view no lane lists
(`settlements` is in viewGrounds' TODAY and listed by no lane: check `VIEW_GROUNDS` on the join first), with old
beside new in the reader's table; run it by name red on the tip before, green after.
(4) THE JOIN: `git fetch origin lane/fourth-join-2026-12-06 && git merge --no-ff --no-edit
4945e44954647be866e0e7238b57006b961229eb`. A conflict in a file of this lane's: resolve and say how; in any other
file: `git merge --abort` and STOP. Then the recipe's step 9: `WASH_NAMES` / `VIEW_GROUNDS` keep every lane's
entries; `node scripts/generate-wash-outlines.mjs` and `--check`; then the gates by name below.
(5) THE PROOFS (base = the merge's first parent's merge-base with the join, i.e. the merged join 4945e44954, built
beside the tip): `T=docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs; node $T build --tree <base
worktree> --work <wb>; node $T build --tree . --work <wt>; node $T take --work <w> --out <run> --chromium
/opt/pw-browsers/chromium` (each); `node $T compare <run-base> <run-tip> --md <file>`. Expect only Create's first
screen's 20 page-widths to move (create, create-anon-cap, create-member, create-member-back, auth-modal,
account-menu, palette, feedback, surveyor, not-found, at 1440 and 390); name the wait (create-made), create-basic and
create-advanced among the equal; re-take a stray alone on both before calling it a move. Words: 167 / 256 / 168
(not-found 196). Contrast: `node create-first/tools/pictures.mjs --work "tip=<wt>" --chromium
/opt/pw-browsers/chromium --contrast` (unit (2): 5.97:1). The scroll proof by the recipe's item 11
(`site-ground/tools/scrollCost.mjs ... --frames --ref`); at 1440 the base page is under two screens, so the
references are /terms and /pricing on the tip; at 390 the base page itself. The print: `site-ground/tools/printMeasure.mjs`
base beside tip at 1440 and 390. The gates by name: the guards, viewGrounds, viewPages, viewPageGround, pageBackgrounds,
washWrapper, washOutlines, siteGrammarSheet, phoneChromeFloor.census (rows diffed against the start's), arrowHeader,
contrast, pageClashCensus.walker, and the 64 readers (`grep -rlE "FoundingWorldsCards|InterruptedSaveNote|
WizardEmptyState|ModeSelector|HomeHero|GenerateWizard|foundingWorldsCards\.css|interruptedSaveNote\.css|
pageBackgrounds" tests`, the `.test.` files): at the start 836 passed 6 failed (phoneChromeFloor 1, powerKindNameReads
2, dossierProseManifest 3, the join's).
(6) THE CLOSE: the pictures leave the lane in their own commit; "FOR THE OWNER, AT THE CLOSE" corrected in place (the
row "three cards in the grammar on one sheet of paper ..." struck and replaced by "the screen on the wash's paper, no
box of its own: the hero bare, the two modes plain square buttons, the note on the paper, the towns three columns with
no sheet and no card"; the height rows old beside new from the table above; the census rows); this paragraph; then
the first line `SITE-PAGE CREATE-FIRST BUILT <sha>`.
FOR THE JOINER: the two `generate` rows are ONE row at the join, `generate: Object.freeze({ pages: Object.freeze({
first: ..., basic: ..., advanced: ... }) })` (all `create`, `working`), and `WASH_NAMES` is one line (identical in both
lanes); `wash-create.css` is the same bytes in both. The forms lane's comment "`first` (the first screen) and
`settlement` ... keep today's ground" is then wrong and is corrected there (`settlement` alone keeps it). The forms
lane's tree does not carry this lane's first screen (its GenerateWizard still has the ClerkNote and `FoundingWorlds`
there: it was cut before this lane joined); a three-way merge keeps this lane's first-screen branch and the forms
lane's form branch; the three sheet imports are the same lines in both. The guards'
arm 6 table (the two forms alone) stays true at the join.

SITE-PAGE CREATE-FIRST BUILT 12974fd508f7c275712ccd6e2b914f9b8de862be

# SITE-PAGE CREATE FIRST: STATE (seat 3 started at `git rev-parse HEAD` = bed672b49b353655b52518e0a5f733f0b469b863; seat 2 started at 8954094bcf; base `be48e037e3faa304a1d468331358c342d1ddeec4`)

The first screen is listed nowhere on the ground: it keeps today's painting. (The chair, 22:24 UTC; held by arm 6 of
`tests/components/createFirstScreen.guards.test.jsx`: on a `generate.pages` table listing `basic` and `advanced`, no
mode resolves to ground 'today', a form to the wash; `first` planted into the table: 1 red; restored.)

CLOSED `SITE-PAGE CREATE-FIRST STOP proofs` by seat 2 at its context line (2026-12-08 22:52:19 UTC by its commit bed672b49b3, `git log -1 --format=%cd --date=iso-strict`; the "about 23:20" once written here was ahead of the clock, the chair's ruling (C)), as the chair's
22:40 message allows. BUILT AND PUSHED by seat 2: (D), (E1), (E2), (E3), (F), the chair's correction of the picture
(a8e454026), the pictures (19c5cc3e5, sent; the first set 110c09b00 is superseded). NOT DONE: the proofs on the
corrected tree, the pictures' removal, the close. A successor starts from the RESUME PLAN below.
SEAT 3 (the chair's three rulings of 22:42 UTC): unit (1), THE PROOFS ON THE CORRECTED TREE, DONE and all passing (the
section of that name below); unit (2), the join 5d8f21c642 merged (THE JOIN, MERGED AGAIN); unit (3), the close: the pictures left in 12974fd50; CLOSED BUILT (first line; FOR THE OWNER, AT THE CLOSE, last).
SEAT 2's merges of the join: 25593112d2 at fe923b10cc (bd50d18cc HELD by ancestry), then its new tip 069debb206 at
f86847db28 (the Guide; `WASH_NAMES` and `VIEW_GROUNDS` taken whole, nothing of this lane's in them; the outline
generator's `--check` green).

THE GROUND, HELD (asked of the chair about 22:15 UTC; ANSWERED 22:17: `first` is listed nowhere on the ground): the chair's item 4 lists the page
`first` in `VIEW_GROUNDS.generate.pages`; any line there puts the first screen ON THE WASH (the veil and the paper's
outline), against the sixteenth chair's ruling 4 on Create ("it stays a full painting"), this file's "A FULL PAINTING"
and the recipe's item 7(b). NO LINE IS ADDED; the first screen stands on today's ground. If the chair names an outline
and a width, the line to add is one of its own in the forms lane's entry:
`first: Object.freeze({ wash: '<name>', width: '<width>' }),`

A BUILDER seat of the seventeenth chair: Create's first screen (what a visitor or a member sees at /create before a
mode is chosen), as the accepted sample draws it. A FULL PAINTING: no wash. Branch
`lane/site-page-create-first-2026-12-08`, cut from the join `lane/fourth-join-2026-12-06` at be48e037e3. The two forms
are `lane/site-page-create-2026-12-08`'s. The measure of this screen is that lane's
`docs/chair/2026-12-08/seventeenth/site-pages/create/part0/first.md` (its (a), (ii), (g), (h)) and `part0/common.md`
(its (iv), the Founding Worlds); they are not repeated here.

## UNITS

| Unit | What | Commit |
|---|---|---|
| (A) | Tables (c) to (f) of the first screen | c932dd2c7 |
| (B) | Guards: the census, the act, the old component's markup (`tests/components/createFirstScreen.guards.test.jsx`, fixtures `tests/components/__fixtures__/foundingWorlds.{idle,refused}.html` recorded at the base) | 28d51db2e |
| (C) | The hook `src/hooks/useSampleFork.js`; FoundingWorlds.jsx on it, its markup unchanged | 5a115e8ff (sent to the chair) |
| (D) | The cards in the grammar on the hook (`generate/FoundingWorldsCards.jsx`), mounted on this screen | this push (seat 2) |
| (E) | (E1) the arrow 7e6d7b35f; (E2) the trailing "Sign in" e9a2935a8; (E3) one gold action, the note in the grammar 9ac4540da | seat 2 |
| (F) | At 390, the gauge's names alternate under a gold-700 leader (one row held since P17) | dbcc8089f (seat 2) |
| (1) | Seat 3: the proofs on the corrected tree (scroll by the chair's ruling (A), 22:42 UTC) | seat 3, see THE PROOFS ON THE CORRECTED TREE |

## PART 0, THE FIRST SCREEN'S TABLES (c) TO (f)

Taken on the base by the proof tool (`node docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs build
--tree ../base --work <w>`, then `take --work <w> --out <run> --chromium /opt/pw-browsers/chromium`), 2026-12-08 about
21:40 UTC. Printed words, proof tool: a visitor 169 (1440 and 390), a member 168, a visitor at the day's cap 258. The
landing 1080 at 1440, 48 at 390.

### (c) IDS AND ANCHORS

The first screen carries NO element id and no in-page anchor (searched: `id=` in HomeHero.jsx, WizardEmptyState.jsx,
ModeSelector.jsx, FoundingWorlds.jsx: none). It carries one test id, `data-testid="founding-worlds-plate"`
(FoundingWorlds.jsx), read by no e2e file; and named regions: `section[aria-label="Founding worlds"]`,
`section[aria-label="Anonymous settlement generator"]` (a visitor's hero), `section[aria-label="Welcome back. Instant
generator"]` inside `section[aria-label="Forge a settlement"]` (a member), `[role=group][aria-label="Settlement size"]`
(the gauge). Links into /create: every one is the bare path `/create` (or `onNavigate('generate')`), never a hash; the
list of sites is the measure's `part0/basic.md` (c) (31 sites). All resolve to this screen when no mode is held, and
keep doing so: no route, path or id is changed by this lane.

### (d) THE PINS (tests that read a file this lane changes)

By `grep -rlE <name> tests e2e scripts`. "Moves" says whether this lane's change moves it.

| File changed | Pins | Moves |
|---|---|---|
| `generate/FoundingWorlds.jsx` (unit C: the act leaves; the markup stays) | foundingWorlds, foundingWorldsForkRefusal, createHeadersOnPlates (first-screen part), refusalDoesNotTravel, refusalSaysItOnce, tierStockImageCards, silentRefusalSurfaces: RENDER it, stay green. phoneChromeFloor and publicChromeFloor censuses (rows for the file: the markup is unchanged, figures unchanged). observedShapeReaders baseline (names the file) | `tests/store/generateStrayConfigSeed.test.js:104`, `tests/store/sampleForkPriorities.test.js:109`, `tests/data/sampleSettlements.test.js:329` READ ITS SOURCE for the fork's code; `tests/lint/refusalNoticeCoverage.walker.test.js` finds surfaces by their store reads. These four follow the code to the hook: the assertion of each unchanged, the path re-targeted (unit C; listed for the chair) |
| `GenerateWizard.jsx` (its first-screen branch only, units D and E) | refusalSaysItOnce:233 (`/<FoundingWorlds/` in the source: the new cards are `FoundingWorldsCards`, which it still matches, and they are the sample strip, so its meaning holds unedited), createModeAsksBeforeDiscard and wizardBackOrigin (mock FoundingWorlds.jsx to null), generateWizard.smoke, wizard.smoke, createHeadersOnPlates (forms' part: not mine) | at unit D |
| `HomeHero.jsx` (units E, F) | homeHeroAnonGauge (names `hero.v2.ctaTemplate`), homeHeroGaugeOneRow, homeHeroEngineRefusal, homeHeroInstantOrigin, homeHeroStageBackdrop, homeHeroStaleDeploy, rawButtonBaseline, lucideTotality, deepCraftKillList, phoneChromeFloor, publicChromeFloor, signInUnlocks, tierFacts.contract, e2e flow-a, flow-b, mobile-pointer-targets | at units E, F |
| `src/copy/en.js` (`hero.v2.ctaTemplate`, unit E) | homeHeroAnonGauge:86 (reads the key, not the string) | no |

### (e) WHO ELSE RENDERS IT

`generate/FoundingWorlds.jsx`: Create's first screen (GenerateWizard.jsx:375, static) AND the landing's commons fallback
(home/LandingBelowFold.jsx:69 lazy, :301 warmed, :329 mounted when the gallery is thin). The proof build's landing shows
it ("Founding Worlds" prints once in landing@1440). `HomeHero.jsx`: only WizardEmptyState. `WizardEmptyState.jsx`: only
GenerateWizard. `ModeSelector.jsx`: GenerateWizard and WizardEmptyState. So a change inside FoundingWorlds.jsx moves the
landing; a change inside HomeHero, WizardEmptyState or the first-screen branch of GenerateWizard moves only /create.

### (f) THE WORDS (by `tools/words.mjs <run> create create-member`)

The fragment is the product's own screen with the chair's record's `samples/create/first-edits.js` applied, so (f) is
the product's printed lines with that file's swaps. Every row not shown below is SAME (70 rows: 27 a visitor's, 43 a
member's). No SAMPLE-NEW row. No GONE row that no ruling names. Of the file's eight swaps, six print nothing at this base
(their words were already ruled and built: "Generate a <size>", "Basic Generate", "Advanced Generate", the "Pick a
size" line, "Start somewhere already alive.", ": no two the same").

| The product prints (a visitor) | The fragment prints | Mark |
|---|---|---|
| Forge a town → | Forge a town | RULED: the seventeenth chair, ruling 2 (the arrow cut, a visitor); unit E |
| Free anonymous generations are capped at town size. Sign in to push further. Sign in . | Free anonymous generations are capped at town size. Sign in to push further. | RULED: the seventeenth chair, ruling 2 (the trailing "Sign in" cut, a visitor); unit E |

A member's screen: every row SAME.

## THE GUARDS (unit B), BY EXECUTION

`tests/components/createFirstScreen.guards.test.jsx`, 12 arms, GREEN at the base: the census by name (a visitor 6:
"Town 300–2,500", "Forge a town →", "Sign in", "Visit Cnocby", "Visit Mossgate", "Visit Black Crag"; a member 12: six
stations, "Forge a town", "Basic", "Advanced", three "Visit"); the act on each mount of the cards (a visitor and a member
times three samples: `updateConfig` gets `{...migrateSettlementConfig(forkConfigFor(sample)), _forkedFromSample: id}`,
`generateSettlement` gets `forkSeedFor(sample, forkIdentity(user id))` with `{intent: sampleFork, at: FOUNDING_WORLDS}`,
then `onNavigate('generate')` once; a refusal and a throw never navigate); the old component's markup, idle and with a
refusal, equal to the files recorded at the base. PLANT (the seed salted by the constant 'anon' and one margin changed in
FoundingWorlds.jsx): 8 of 12 red; restored byte for byte (`git diff` empty).

## THE HOOK (unit C), BY EXECUTION

`src/hooks/useSampleFork.js` holds the act of "Visit <name>" (the store reads, the busy id, the fork, the refusal's
attribution), moved unchanged from FoundingWorlds.jsx with its history; it returns `{ forkSample, busyId, refusal }`.
FoundingWorlds.jsx keeps its markup line for line (only `refusal={refusal}` in place of the inline `raisedHere(...)`).
Its store reads are the hook's only: `generateSettlement`, `updateConfig`, `auth.user?.id`, `lastRefusal`,
`clearRefusal`. The landing's lazy edge pulls nothing new (the hook's imports were FoundingWorlds.jsx's own).

PROOF. The guards: 12 of 12 green on the tip (the markup files equal). The proof tool, the base beside the tip's tree
(built dirty, 6 files): landing@1440 and @390, create@1440 and @390, create-member@1440 and @390: 0 pixels changed,
text equal, words equal (1080, 48, 169, 168). The landing at 1440 shows the commons (prints "Founding Worlds").
Green by name: foundingWorlds, foundingWorldsForkRefusal, createHeadersOnPlates (both arms), refusalDoesNotTravel,
refusalSaysItOnce, tierStockImageCards, silentRefusalSurfaces, generateStrayConfigSeed, sampleForkPriorities,
sampleSettlements, refusalNoticeCoverage.walker (13 of 13). eslint clean on the changed files.

FOUR GUARDS FOLLOW THE CODE TO THE HOOK (assertion unchanged; for the chair's veto). Each read FoundingWorlds.jsx's
SOURCE for the fork's code, which now lives in the hook:
- `tests/store/generateStrayConfigSeed.test.js:104` and `tests/store/sampleForkPriorities.test.js:109`: the path read
  is `src/hooks/useSampleFork.js`.
- `tests/data/sampleSettlements.test.js:329` (guard-the-guard: door 1 of the fork doors): `src/hooks/useSampleFork.js`.
- `tests/lint/refusalNoticeCoverage.walker.test.js`: a component that calls `useSampleFork(` counts as a surface that
  can be handed a refusal (else the floor of 7 falls to 6 and the cards leave the walk), and in arm 6a the hook's code
  is judged with such a component's. PLANT (the hook renders `lastRefusal` unattributed): arms 6 and 6a red; restored.

## THE CARDS (unit D), BY EXECUTION

`src/components/generate/FoundingWorldsCards.jsx` (new): takes `{ onNavigate }`, calls `useSampleFork({ onNavigate })`,
reads nothing else of the store, brings its own `.sg` root and both stylesheets (`siteGrammar.css`, and its own
`src/styles/foundingWorldsCards.css`, every selector under `.sg`). Drawn in the grammar: a working sheet with the house
hairline on the CARD surface (inline, ruling 5: never bare on the painting); `sg-head` with the h2 "Founding Worlds" and
the lead as `sg-deck`; the RefusalNotice under the lead; `sg-cards` (three across, one at 900 px and under), each an
`sg-card` with the picture as THE OLD STRIP in the house ring (the chair, 22:40 UTC, correcting "square" to square
corners: the card's full width at FoundingWorlds.jsx's SAMPLE_PLATE_IMAGE_H, cover, the same crop; the new file holds
the constant and `tests/components/foundingWorldsCardsPlate.test.jsx` holds it equal to the old file's, read from its
source, at 1440 and at 390: 2 of 3 red on the 1:1 tree, green after; the 1:1 rule planted back: 2 red), the h3 name, "tier · terrain" capitalised by class, the teaser, the
tags as a list, and "Visit <name>" ("Visiting…" while busy) in the PLAIN face (Button `variant="secondary"`) at the
card's foot. Every word is the old component's, to the character. `generate/FoundingWorlds.jsx` is unchanged byte for
byte (the landing keeps it; the guards' markup files equal).
GenerateWizard.jsx, the two lines changed (the first-screen branch only): line 36 `import FoundingWorlds from
'./generate/FoundingWorlds.jsx';` became `import FoundingWorldsCards from './generate/FoundingWorldsCards.jsx';`, and
line 375 `<FoundingWorlds onNavigate={onNavigate} />` became `<FoundingWorldsCards onNavigate={onNavigate} />`.
The strip is in GenerateWizard's lazy chunk: the render-blocking sheet stays free of the grammar.

GUARDS ADDED (`tests/components/createFirstScreen.guards.test.jsx`, 12 to 23 arms): the new cards in `CARD_MOUNTS`
(the act's 8 arms run on both mounts); arm 4, a visitor and a member, the strip on the first screen is the grammar's
cards (not the old plate) and every word of it (heading, lead, each name, teaser, tag and "Visit") has an ancestor on
the CARD surface; and with a refusal shown, the notice on the paper too. PLANT (the sheet's inline CARD removed): the 3
surface arms red, 20 green; restored (cmp equal). `tests/design/siteGrammarSheet.test.js`: one arm, the cards' own sheet
under `.sg` with no breach (the recipe's step 6).
GREEN BY NAME on the tip: the guards (23), siteGrammarSheet, createHeadersOnPlates (its first-screen arm renders the
old component, unedited), refusalSaysItOnce, refusalNoticeCoverage.walker, createModeAsksBeforeDiscard,
wizardBackOrigin, generateWizard.smoke, wizard.smoke, deepCraftKillList, lucideTotality, rawButtonBaseline,
publicChromeFloor, negativeAssertionAnchor.walker, sovereigntyLightingContract.walker `-t "EACH-FAMILY PARK DEBT"`;
eslint clean on the four files. refusalNoticeCoverage.walker: the new cards call `useSampleFork(`, so they count as a
surface handed a refusal (its surfaces 7 to 8, by its rule at line 150; the floor `>= 7` at line 311 unedited; green).
PHONE CHROME FLOOR, A FIGURE FOR THE OWNER'S SIGNING (not re-recorded): `/create` floored 625 at the base (row 624,
red at the base already) to 622 on the tip, and `ruled` 5 to 4: the old cards' inline sizes left Create, the new cards
carry theirs by class (14 px and up, the grammar's floor). Every other row of that census is the base's red, unchanged.

HOW ANOTHER PAGE MOUNTS THE CARDS (the empty Gallery, the landing's commons):
1. `import FoundingWorldsCards from '<path>/generate/FoundingWorldsCards.jsx';` (it imports its own two stylesheets).
2. Render `<FoundingWorldsCards onNavigate={onNavigate} />`; it needs nothing else, and the act is the hook's.
3. It is its own `.sg` root with its own room (`.sg.sg-fw`): do not wrap it in another `.sg`; on a wash it may drop the
   inline CARD only by a ruling (ruling 5 holds it on a painting).
4. Add the mount to `CARD_MOUNTS` in `tests/components/createFirstScreen.guards.test.jsx` (the act held on it).
5. The landing's reserve (SAMPLE_PLATE_H) need not move: the picture is the old strip's height (the chair, 22:40 UTC).

## THE CUTS, ONE GOLD ACTION, THE GAUGE (units E and F), BY EXECUTION

(E1) `src/copy/en.js` `hero.v2.ctaTemplate` 'Forge a {tier} →' to 'Forge a {tier}' (only HomeHero reads it; the
landing does not draw HomeHero). The guards' visitor census 'Forge a town →' to 'Forge a town' in the same commit.
(E2) `src/components/HomeHero.jsx`, the anon footnote: the `{onSignIn && (...Sign in ...)}` block and its full stop
removed, the unused `GOLD_TXT` import with it; "Sign in to push further." stays (it is `hero.note`), the header's
"Sign in" stays. The visitor's census 6 to 5 in the same commit: "Town 300–2,500", "Forge a town", "Visit Cnocby",
"Visit Mossgate", "Visit Black Crag". A member's census: 12, unchanged.
(E3) ONE GOLD ACTION: "Forge a town". The interrupted save's note is `src/components/generate/InterruptedSaveNote.jsx`
(its own `.sg` root and `src/styles/interruptedSaveNote.css`), mounted by GenerateWizard's first-screen branch in place
of the ClerkNote block (GenerateWizard: the block of 18 lines from `{restorableDraft && (` to its `)}` became one
`<InterruptedSaveNote draft={restorableDraft} onRestore={handleRestoreDraft} onDiscard={handleDismissDraft} />`, and
one import line). Every word kept ("A save was interrupted", "Your unsaved <tier> \"<name>\" is still here.",
"Restore", "Discard"). Drawn: the CARD surface inline with the house hairline (ruling 5); the left stripe becomes a
rubric head over a hairline (oxblood, Nunito 14 px capitals); "Restore" plain (Button `secondary`), 44 px, ink-deepest,
weight 800; "Discard" ghost, 44 px, weight 600. Arm 5 of the guards (a visitor and a member): the note drawn with its
words on the paper, "Restore" 44 px and 800, "Discard" not 800, and the gold buttons of the screen exactly ["Forge a
town"]. PLANT (Restore back to primary): 2 red; restored (cmp equal). The note's place on the first screen at 1440 and
at 390 is MEASURED in the pictures' run (a browser arm; jsdom cannot hold a place).
AT THE DAY'S CAP: "Create free account →" stands where "Forge a town" stood and is then the screen's one gold action;
the cap's button keeps its arrow (the chair's answer (iii); the arrow's cut is ruled for "Forge a town" alone).
(F) HomeHero's `GaugeStation` takes `lower` (every second station); at phone width only: a station's minimum width 0
with its overflow shown, the lower names' mark 38 px above them with a hairline leader (an `aria-hidden` span, the
rule's GOLD_DEEP = gold-700 #8C6F32), names and figures `nowrap`. The figures were already 12 px (the phone floor, by
`chromeFontSize`): nothing to sign. Desk width unchanged (the control arm). New file
`tests/ui/createFirstGaugeAlternates.test.jsx`: on the base 2 of 3 red (the control green); green on the tip.
GREEN BY NAME (E and F): the guards (25), siteGrammarSheet, homeHeroAnonGauge, homeHeroGaugeOneRow,
homeHeroEngineRefusal, homeHeroInstantOrigin, homeHeroStageBackdrop, homeHeroStaleDeploy, signInUnlocks,
tierFacts.contract, rawButtonBaseline, lucideTotality, deepCraftKillList, publicChromeFloor; eslint clean.
THE NEW TEST FILE'S WALKERS: negativeAssertionAnchor.walker 9 of 9 green before and after; sovereigntyLightingContract
`-t "EACH-FAMILY PARK DEBT"` 1 green before and after. (That walker's arm "THE CENSUS IS AN ASSERTION" is red on the
base and on the tip alike: not mine.) phoneChromeFloor: /create 625 at the base to 622 (unit D, listed for signing),
F and E move it no further.

## FOR THE OWNER'S VETO (old beside new, in a visitor's words; wave 1)

| Where | Today | Rebuilt |
|---|---|---|
| A visitor's button | "Forge a town →" | "Forge a town" |
| A visitor's footnote | "Free anonymous generations are capped at town size. Sign in to push further. Sign in ." | "Free anonymous generations are capped at town size. Sign in to push further." (the header's "Sign in" stays) |
| The sample towns' "Visit <name>" (three) | gold | plain |
| The interrupted save's "Restore" | gold | plain, told by ink and weight |
| The sample towns' cards | plates bare on the painting | three cards in the grammar on one sheet of paper, today's picture strip |
| The first screen's length | 1188 px at 1440, 2329 at 390 | 1566 at 1440, 2889 at 390 on the corrected tree (the grammar's type and room, the old strip's picture height; 1453 and 2532 on the 1:1 tree) |
| The size gauge at 390 (a member) | six names on one line, figures wrapping | names alternate on two lines under a gold leader, nothing wraps |
| At the day's cap | "Create free account →" | the same, the screen's one gold action; the cap's button keeps its arrow |

## FOR THE OWNER'S SIGNING

`tests/components/phoneChromeFloor.census.test.js`, the row `/create`: recorded 624, the base 625 (red already), the
tip 622, and `ruled` 5 to 4 (unit D: the old cards' inline sizes left Create; the new cards set theirs by class, 14 px
and up). Not re-recorded: the figure is the owner's to sign.

## REDS AT THE BASE THAT ARE NOT MINE (same at base and tip, said once)

`tests/components/phoneChromeFloor.census.test.js` (/create floored 624 to 625, /settlements 869 to 870),
`tests/lint/writerReach.walker.test.js` (stressTypes on _config). Compared failure text base beside tip: identical.
STRUCK (seat 5, the chair's R3): `tests/lint/observedShapeReaders.walker.test.js` (once written here "2 arms: reads 2198
against 2197") is GREEN, 47 of 47, at 5d8f21c642 and at the tip: it is not a red of the join's. `writerReach` stays,
red at the base and the tip alike.
Seat 2 adds: `tests/lint/sovereigntyLightingContract.walker.test.js`'s arm "THE CENSUS IS AN ASSERTION" (red at
fe923b10cc and on the tip alike); the phone census's rows for /about/guide, /roadmap, /terms, /privacy, /refunds,
/about/what-this-is, /account, /gallery, /realm, /map, /settlements (the join's, unchanged by this lane).

## THE PROOFS SO FAR (ON THE 1:1 TREE dbcc8089f, BEFORE THE CORRECTION: A REFERENCE, NOT THE PROOF)

The proof tool, fe923b10cc beside dbcc8089f, 150 page-widths: 130 equal to the pixel (the landing, create-basic,
create-advanced, create-made among them); the 20 that moved are all /create's first screen: create, create-anon-cap,
create-member, create-member-back, and auth-modal, account-menu, palette, feedback, surveyor (overlays on /create) and
not-found (/no-such-page draws the first screen under its notice), each at 1440 and 390. Words: a visitor 169 to 167,
at the cap 258 to 256, a member 168 to 168. contrast.test.js and pageClashCensus.walker green.
SCROLL (scrollCost.mjs, 3 runs, worst share, max raster a frame; dropped/frames per run), same served builds:
/create 1440 base 9.09% 21.3 ms (3/33, 1/33, 1/33), tip 15.48% 21.0 ms (13/84, 12/84, 12/84); /create 390 base 0.00%
5.2 ms (0/153 x3), tip 0.00% 5.1 ms (0/246 x3); /terms 1440 base 6.17% 21.7 ms (2, 20, 2 of 324), tip 27.47% 29.5 ms
(38, 89, 4 of 324); /pricing 1440 base 9.26% 19.1 ms (4, 8, 25 of 270), tip 2.22% 18.1 ms (3, 1, 6 of 270); /terms
390 0.43% / 0.22%; /pricing 390 0.39% / 0.59%. /terms and /pricing are unchanged pages: their spread (6% to 27%) is
the run's noise. Read by the rule: /create at 1440 is under two screens on the base (1188 of 900), so it is held
against the worse of /terms and /pricing in the same run (27.47%): 15.48% passes; at 390 0.00% beside 0.00% passes.
THESE ARE ON THE 1:1 TREE: retake them on the corrected tree.

## THE PROOFS ON THE CORRECTED TREE (seat 3, unit (1); tip bed672b49b3, base 069debb206)

THE BASE is 069debb2065260b4c44dc2e4e6b44e11acb382b9, the join's commit this lane last merged (f86847db28) and the
merge-base of the tip with the join: base beside tip differ by this lane alone. (The 1:1 run above used fe923b10cc, the
join before the Guide; with the Guide merged, 069debb206 is the base.) Builds by `proofPages.mjs build`, the e2e builds
served by `npx vite preview --outDir <run>/e2e --port 4181` (base) and `4182` (tip).

THE PROOF TOOL (`rebuild-guard/tools/proofPages.mjs`, base beside tip): 150 page-widths compared; 130 EQUAL TO THE PIXEL
with their printed text equal; 20 moved, ALL /create's first screen: create, create-anon-cap, create-member,
create-member-back, and the overlays on /create (auth-modal, account-menu, palette, feedback, surveyor) and not-found
(which draws the first screen under its notice), each at 1440 and 390. No page that is not Create's first screen moved.
THE LANDING still mounts the old strip (`FoundingWorlds.jsx`, markup unchanged): landing@1440 and landing@390 0 pixels,
text equal, words 1080 and 48 unchanged. Create's forms (create-basic, create-advanced, create-made) 0 pixels at both.
Text on the screen: only the two ruled cuts move ("Forge a town →" to "Forge a town"; the footnote's trailing "Sign in ."
gone) and three blank lines added; words: a visitor 169 to 167, at the cap 258 to 256, a member 168 to 168, not-found 198
to 196. Heights (base to tip): a visitor 1188 to 1566 at 1440, 2329 to 2889 at 390; a member 1223 to 1628 and 2332 to
2932; at the cap 1548 to 1926 and 2945 to 3504.

THE SCROLL, BY THE CHAIR'S RULING (A), ONE SITTING 2026-12-08 23:22:17 to about 23:24 UTC, page and reference turn
about, one run each a round, three rounds (`create-first/tools/scrollCostByPass.mjs`, a copy of
`site-ground/tools/scrollCost.mjs` that names each dropped frame by pass and place; its counting unchanged: the diff
adds only the record of [pass, place] and the derived figures). THE REFERENCES, MEASURED: the base's first screen is
1188 px at 1440 by 900 (under two screens, 1800): references /terms and /pricing on the tip; at 390 by 844 it is 2329 px
(over two screens, 1688): the reference is /create on the base. Frames are 3 passes a run; "rest" = places 5 on.

| Row | Raster ms a frame, runs 1 2 3 (worst) | Rest: dropped/frames, runs 1 2 3 (worst share) | First four: dropped of 12, runs 1 2 3 (middle) | Dropped frames [pass, place] |
|---|---|---|---|---|
| /create 1440, tip | 16.20 15.08 14.38 (16.20) | 0/60 1/60 0/60 (1.67%, one frame) | 3 1 1 (1) | [1,4] [2,3] [3,3]; [1,4] [3,17]; [1,4] |
| /terms 1440, tip | 19.47 18.51 18.15 (19.47) | 4/312 0/312 0/312 (1.28%) | 1 2 1 (1) | [1,4] [3,21] [3,22] [3,75] [3,98]; [1,4] [2,3]; [1,4] |
| /pricing 1440, tip | 18.23 17.94 17.96 (18.23) | 1/258 3/258 0/258 (1.16%) | 2 3 2 (2) | [1,4] [2,17] [3,3]; [1,4] [1,5] [1,52] [1,78] [2,2] [3,2]; [1,4] [2,2] |
| /create 390, tip | 5.07 5.12 4.93 (5.12) | 0/198 x3 (0.00%) | 0 0 0 (0) | none |
| /create 390, base | 5.14 5.19 4.92 (5.19) | 0/141 x3 (0.00%) | 0 0 0 (0) | none |

READ AT 1440 (against the worse of /terms and /pricing): (i) 16.20 against 19.47 (/terms; /pricing 18.23): at most 24.34
allowed: PASSES. (ii) the worst run drops ONE frame after the fourth (1 of 60, 1.67%); the rule's own bound against /terms and
/pricing is the worse of them on its worst run, /terms 4 of 312, 1.28% (/pricing on its worst run 3 of 258,
1.16%), which 1.67% exceeds; it passes by the rule's one-frame clause alone ("a worst run of no more than one dropped
frame passes whatever the reference read"): PASSES. (Corrected by seat 5, the chair's R3: the words once here, "under
twice the worse reference, 2.56%", were a bound the rule does not give at 1440; twice applies only against a page's own base.) (iii) middle run 1 dropped in the first four of each pass,
against 1 (/terms) and 2 (/pricing): PASSES. READ AT 390 (against its own base): (i) 5.12 against 5.19: PASSES. (ii) 0
against 0: PASSES. (iii) 0 against 0: PASSES. No reading failed; no ten-run sitting was owed.

THE PRINT (`site-ground/tools/printMeasure.mjs`, default print, /create's first screen, base beside tip): at 1440 PDF
pages 2 to 2 (bytes 1044760 to 1054866; ground share with background graphics on 0.7935 to 0.7901); at 390 PDF pages 2
to 3 (bytes 1056599 to 1079529; ground share 0.7177 to 0.7684). THE COUNTS DIFFER AT 390 (2 to 3: the screen is longer,
2025 to 2584 px of main): written here; NO PRINT RULE ADDED. The screen keeps today's painting (no wash), as at the base.

THE GUARDS ON THE TIP (each by name through `sh scripts/gate-tail.sh npx vitest run <file>`):
createFirstScreen.guards 27 of 27; foundingWorldsCardsPlate 3 of 3; createHeadersOnPlates 2 of 2; refusalSaysItOnce 11
of 11; the refusal walker (`tests/lint/refusalNoticeCoverage.walker.test.js`) 13 of 13; `tests/design/contrast.test.js`
78 of 78; `tests/lint/pageClashCensus.walker.test.js` 4 of 4; `tests/config/viewPages.test.js` 283 of 283;
`tests/components/viewPageGround.test.jsx` 12 of 12; `tests/components/publicChromeFloor.census.test.js` 12 of 12 at
base and tip (it prints no figure); `tests/components/phoneChromeFloor.census.test.js` 8 of 9 at base and tip, its red
arm's rows OLD BESIDE NEW: every row identical at base and tip but /create: base "floored 624 -> 625", tip "floored 624
-> 622" and "ruled 5 -> 4" (FOR THE OWNER'S SIGNING); the other rows are the join's (REDS AT THE BASE).

## THE JOIN, MERGED AGAIN (seat 3, unit (2))

The join `lane/fourth-join-2026-12-06` had moved past 89a900ebd9 (the chair's writing) to 1c63d4508c and then
5d8f21c642 (JOINER 14). MERGED 5d8f21c642590382221dc428b338929791104c3d at a1edaaefe (clean, no conflict); HELD by
ancestry: `git merge-base --is-ancestor 5d8f21c642 HEAD` prints true. THE RECIPE'S STEP 9: `WASH_NAMES` and
`VIEW_GROUNDS` are the join's whole (`git diff 5d8f21c64 HEAD -- src/config/pageBackgrounds.js` empty; the join added
`first-hundred`); this lane adds none; `node scripts/generate-wash-outlines.mjs --check` OK ("6 outline(s) are the
generator's own (terms, privacy, first-hundred, about, roadmap, guide)"); `tests/build/washOutlines.test.js` 11 of 11.
THE MERGE TOUCHED NO FILE OF THIS SCREEN (it brings the Founders' Hall files, `settlementContentRuntime.js`,
`wash-first-hundred.css` and the one line above): the proof tool is not run again.
THE GATES ON THE MERGE, by name: createFirstScreen.guards 27/27; foundingWorldsCardsPlate 3/3;
createFirstGaugeAlternates 3/3; createHeadersOnPlates 2/2; refusalSaysItOnce 11/11; refusalNoticeCoverage.walker
13/13; contrast 78/78; pageClashCensus.walker 4/4; viewPages 283/283; viewPageGround 12/12; publicChromeFloor.census
12/12; siteGrammarSheet 20/20 (the join's arms and this lane's together); sampleSettlements 23/23;
generateStrayConfigSeed 6/6; sampleForkPriorities 3/3; phoneChromeFloor.census 8/9, its rows identical to the tip's
before the merge (/create "floored 624 -> 622", "ruled 5 -> 4"; the rest the join's).

## FOR THE READER SEAT: EVERY TEST WHOSE TEXT A SEAT OF THIS LANE EDITED (guarantee before and after, word for word)

Read from `git diff 069debb206 HEAD -- tests` (the lane's own changes against the join it last merged). A test's
guarantee is its title; where the title is unchanged, the line that changed is quoted.

| Test (file, title) | Before | After |
|---|---|---|
| `tests/data/sampleSettlements.test.js`, "guard-the-guard: the scan actually finds the fork doors" (title unchanged) | `expect(files).toContain('src/components/generate/FoundingWorlds.jsx'); // door 1` | `expect(files).toContain('src/hooks/useSampleFork.js'); // door 1 (the act of every sample-town card; moved from generate/FoundingWorlds.jsx, ruling 1, 2026-12-08)` |
| `tests/store/generateStrayConfigSeed.test.js`, "neither fork surface puts `seed` into its config patch" (title unchanged) | `const landing = read('src/components/generate/FoundingWorlds.jsx');` | `const landing = read('src/hooks/useSampleFork.js') // the act moved here from generate/FoundingWorlds.jsx (ruling 1, 2026-12-08);` |
| `tests/store/sampleForkPriorities.test.js`, "both fork doors pass the sample-fork intent (the condition is reached from each)" (title unchanged) | `const create = read('src/components/generate/FoundingWorlds.jsx');` | `const create = read('src/hooks/useSampleFork.js') // the act moved here from generate/FoundingWorlds.jsx (ruling 1, 2026-12-08);` |
| `tests/lint/refusalNoticeCoverage.walker.test.js`, `refusalSurfacesIn` (read by "3. RENDERED: the notice is mounted on every surface that can receive a refusal", "3a. no stale admission: every named exception is still a generation surface", "3c. GUARD-THE-GUARD: the detector convicts a planted silent caller", "6a") | a surface is a component under src/components/ that names the generation entry or `lastRefusal` | the same, OR one that calls `useSampleFork(` ("A component that runs the sample towns' act through its hook (hooks/useSampleFork.js, which binds the entry point on its behalf; ruling 1, 2026-12-08) is handed the same refusal.") |
| the same file, "6a. no store-fed mount goes unattributed without a named reason" (title unchanged) | a surface is unattributed when its own code does not compare the surface key | the same, with the hook's code judged with a component that calls `useSampleFork(` ("A card that runs the sample towns' act asks through the hook that owns the act (hooks/useSampleFork.js; ruling 1, 2026-12-08): the hook's code is judged with it.") |
| `tests/design/siteGrammarSheet.test.js`, two arms ADDED (the census arms) | (none) | "src/styles/foundingWorldsCards.css: the sample towns' cards' own rules (SITE-PAGE CREATE FIRST), under .sg and the same law" / "carries its rules, and every one is under .sg with no breach"; "src/styles/interruptedSaveNote.css: the note of an interrupted save's own rules (SITE-PAGE CREATE FIRST), under .sg and the same law" / the same arm title |
| `tests/components/createFirstScreen.guards.test.jsx`, NEW (unit B, arms added by D, E, F and the chair's 22:24 ruling) | (none) | "the census of the first screen's controls, by name": "a visitor: the hero's station and its action, and the three "Visit <name>" (five: the trailing "Sign in" is cut)"; "a member: the six stations, "Forge a town", the two modes and the three "Visit <name>"". "the act of "Visit <name>" on %s": "${tier}: "Visit ${name}" forks that sample's identity, configuration and seed, then navigates"; "a refusal (no town made) never navigates"; "a throw never navigates". "the old component's markup (the landing's commons fallback) does not move": "idle"; "with a refusal raised on this surface". "the new cards stand on an opaque house surface, never bare on the painting": "${tier}: the strip on the first screen is the new cards, and every word of it is on the paper"; "with a refusal raised: the notice is drawn inside the strip, on the paper". "one gold action on the first screen, with and without the note of an interrupted save": "${tier}: "Forge a town" is the one gold action, and the note's "Restore" is plain". "the first screen keeps today's painting when the forms are listed on the ground": "no mode and no settlement: ground "today", no wash; a form on the same table: the wash (the control)"; "the product's own table lists no `first`" |
| `tests/components/foundingWorldsCardsPlate.test.jsx`, NEW (the chair's correction, 22:40) | (none) | "the new cards' picture is the old strip: full width, the old height, cropped by cover": "the old component still names its height"; "at ${label}: every picture's height is the old component's constant, its width the card's, cover" |
| `tests/ui/createFirstGaugeAlternates.test.jsx`, NEW (unit F) | (none) | "the six-station gauge at phone width: the names alternate on two lines": "every second station drops its name below a gold hairline leader; the others stay on the rule"; "neither a name nor a figure wraps, and a station claims no width of its own text"; "CONTROL: at desk width no name drops and no leader is drawn" |
| `tests/components/__fixtures__/foundingWorlds.{idle,refused}.html`, NEW (recorded at the base, unit B) | (none) | the old component's markup, read by the guard "the old component's markup ... does not move" |
| `tests/components/arrowHeader.test.jsx`, "(f) ... main reserves the hang on every view but the landing, which pulls its hero up under the header" (title unchanged; seat 5) | its example the route `generate` with no settlement (Create's first screen), `const view = render(<App />);` | the made settlement: `H.storeState = makeState({ settlement: MADE });` before the render, and the anchor `expect(...classList.contains('page-wash'), 'the example stands on today\'s ground').toBe(false)` |
| the same file, "(g) ... 640 to 1023 px: the compact arrow, a six-seat bar in the painting's order, desktop paddings, and the page clears the bar" (title unchanged; seat 5) | its example the route `generate` with no settlement | the made settlement, `H.storeState = makeState({ settlement: MADE });` before the render |
| `e2e/create-first-screen.spec.js`, NEW (seat 5) | (none) | "at 1440 px / at 800 px a visitor's first word or control stands clear of the header's hang" (on the wash `create`) |
| `tests/lint/refusalNoticeCoverage.walker.test.js`, `refusalSurfacesIn` (read by arms 3, 3a, 3c, 6a) (seat 5) | a component enters when its code matches the literal `useSampleFork(` | a component enters when it calls, under any local name, what it imports from the module `src/hooks/useSampleFork.js` (`callsSampleFork`) |
| the same file, "6a. no store-fed mount goes unattributed without a named reason" (title unchanged; seat 5) | a component calling `useSampleFork(` is judged with the hook's code joined to its own | `unattributedIn`: the hook's code is judged with a component only when the component's own code neither reads `lastRefusal` nor binds `.generateSettlement`; otherwise its own code alone |
| the same file, "6c. GUARD-THE-GUARD: a hook caller is found by the module it imports, and the hook clears only the refusal it returns", ADDED (seat 5) | (none) | planted sources, every form named in unit 2 |
| `tests/components/createFirstScreen.guards.test.jsx`, "a member: the six stations, "Forge a town", the two modes and the three "Visit <name>"" (seat 6) | title as quoted; `expect(names).toHaveLength(12);` and `expect(names.slice(7, 9).map((n) => n.split(/(?<=[a-z])(?=[A-Z])/)[0])).toEqual(['Basic', 'Advanced']);` | "a member: the six stations, "Forge a town", the one "Designer mode" and the three "Visit <name>""; `expect(names).toHaveLength(11);` and `expect(names.slice(7, 8)).toEqual(['Designer mode']);` (the Visits from index 8) |
| the same file, "${tier}: the strip on the first screen is the new cards, and every word of it is on the paper" (title unchanged; seat 6) | `if (who === MEMBER) must.push('For full control, pick a mode below.', 'Basic', 'Advanced');` | `if (who === MEMBER) must.push('Want full control?', 'Set the details yourself.', 'Designer mode');` |
| `tests/ui/generateWizard.smoke.test.jsx`, "mounts without throwing and renders the mode selector" (seat 6) | title as quoted; `expect(await screen.findByText('Basic')).toBeTruthy(); expect(await screen.findByText('Advanced')).toBeTruthy();` | "mounts without throwing and renders the way to the form"; `expect(await screen.findByRole('button', { name: 'Designer mode' })).toBeTruthy();` |
| `tests/ui/wizard.smoke.test.jsx`, "mounts without throwing and renders the mode selector" (seat 6) | the same as the row above | the same as the row above |
| `tests/ui/wizardEmptyState.proofPair.test.jsx`, "the signed-in landing merges both cards into ONE, split by a gold divider (order 15)" (title unchanged; seat 6) | `expect(within(card).getByText('For full control, pick a mode below.')).toBeTruthy();` | `expect(within(card).getByText('Want full control?')).toBeTruthy();` |
| `tests/components/createFirstOneControl.test.jsx`, NEW (seat 6) | (none) | "(i) a member's first screen holds one control in the old picker's place": "${who}: "Designer mode" stands alone between "Forge a town" and the sample towns; no "Basic", no "Advanced"" (free, paid); "a visitor: no "Designer mode" (who sees the control is as before)". "(ii) the press makes what "Basic" made: the store, the form, the request": "${who}: the store gains only wizardMode 'basic' (step 0), the form opens on Basic, the request is the choices'". "(iii) the form's "Advanced" makes what the first screen's "Advanced" made": "${who}: the store gains only wizardMode 'advanced' (step 0), the form is the Advanced form" |

## RESUME PLAN (seat 3's; from this file alone)

1. DONE (seat 3, unit (1)): the proofs on the corrected tree, above.
2. DONE (seat 3, unit (2)): 5d8f21c642 merged at a1edaaefe. A later move of the join is the joiner's. THE JOIN: `git fetch origin lane/fourth-join-2026-12-06`; merge it if this lane does not hold its tip (by ancestry:
   `git merge-base --is-ancestor <sha> HEAD`); the recipe's step 9 on the merge (keep every lane's `WASH_NAMES` and
   `VIEW_GROUNDS` lines; this lane adds none; the outline generator and its `--check`); the gates by name again (the
   list under THE GUARDS ON THE TIP above, with `tests/ui/createFirstGaugeAlternates.test.jsx`,
   `tests/design/siteGrammarSheet.test.js` and the four edited tests in the reader table); the proof tool again ONLY if
   the merge touched a file of this screen (the files of `git diff 069debb206 HEAD --stat -- src`). Say the sha merged.
3. DONE (seat 3, unit (3)): pictures removed 12974fd50; closed BUILT. THE CLOSE: `git rm -r docs/chair/2026-12-08/seventeenth/site-pages/create-first/pictures` in a commit of its own;
   STATE's first line `SITE-PAGE CREATE-FIRST BUILT <sha>`; a last section FOR THE OWNER (every veto row with its wave,
   every figure that moved old beside new); report to the chair (session_019yED1SKqbHW8cJMgVvEVp3), the sha first.

## THE OLDER RESUME PLAN (seat 1's; steps 1 to 4 are DONE, kept for the record)


0. SET UP. `git checkout lane/site-page-create-first-2026-12-08 && npm ci`. A base worktree:
   `git worktree add --detach ../base be48e037e3 && ln -s ../settlement-engine/node_modules ../base/node_modules`. The
   base's proof run (about 15 minutes, background it): `T=docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs;
   node $T build --tree ../base --work <pb> && node $T take --work <pb> --out <run-base> --chromium /opt/pw-browsers/chromium`.
   Read, and no more: the chair's prompt (the seating message's rulings 1 to 7), the start files
   (`git show origin/lane/chair-2026-11-08:docs/chair/2026-12-08/seventeenth/prompts/START-SITE-PAGE-SAMPLED.txt` and
   `START-SITE-PAGE.txt`), the grammar `docs/chair/2026-12-05/sixteenth/site-look-research/samples/grammar/GRAMMAR.md`
   (chair's record) with `src/styles/siteGrammar.css` and `src/components/legal/LegalPage.jsx` (the worked example), the
   sample `samples/create/first-edits.js`, `first-in.css`, `extra.css`, and `src/components/generate/FoundingWorlds.jsx`
   (the markup the cards redraw), `src/hooks/useSampleFork.js`, `tests/components/createFirstScreen.guards.test.jsx`.

1. UNIT (D), THE CARDS. A new file `src/components/generate/FoundingWorldsCards.jsx` (THE NAME IS CHOSEN: the wiring
   pin `tests/components/refusalSaysItOnce.test.jsx:233` asks GenerateWizard's source for `/<FoundingWorlds/`, which
   `<FoundingWorldsCards` meets, and the cards are the sample strip, so that pin holds unedited). It takes
   `{ onNavigate }`, calls `useSampleFork({ onNavigate })` and reads NOTHING else of the store and no page's class (the
   empty Gallery and the landing will mount it later). Draw, in the grammar, every word FoundingWorlds.jsx prints, to
   the character: "Founding Worlds" (h2); "Fork one of these curated settlements into your own draft, all deterministic
   from their seed."; per sample (from `SAMPLE_SETTLEMENTS`) the picture (`tierStockImage(sample.tier)`, alt
   `A ${sample.tier} of the kind ${sample.name} is`) as a PLATE in a hairline frame, square, no shadow; the name (h3);
   `${sample.tier} · ${sample.terrain}` (capitalised by class, no word changed); the teaser; the tags as a list;
   "Visit <name>" ("Visiting…" while busy) in the PLAIN face (Button primitive `variant="secondary"`, the sample's
   `--oc-btn-*` face; NOT primary). The `<RefusalNotice refusal={refusal}>` above the cards, as today. ON PAPER THAT IS
   OPAQUE: the header and the cards stand on a house surface (inline `background` of a theme token such as CARD or
   CARD_HDR, so the plates test's walker would find it) and never bare on the painting (ruling 5). A rule the grammar
   lacks goes in a stylesheet of this component's own under `.sg` (never `siteGrammar.css`). Keep a fixed picture
   height only if the landing's reserve will need it (it is not mounted there yet; say so in STATE).
   MOUNT: in `src/components/GenerateWizard.jsx`, the first-screen branch ONLY (today line 375,
   `<FoundingWorlds onNavigate={onNavigate} />`, and its import at line 36) becomes `<FoundingWorldsCards ...>`; say in
   STATE every line changed (the forms' lane changes the form's section of the same file).
   GUARDS: add `['generate/FoundingWorldsCards.jsx (Create\'s first screen)', FoundingWorldsCards]` to `CARD_MOUNTS` in
   the guards file (the act must hold on both); the census arms stay as they are (6 and 12). Add an arm of your own
   that the new cards' header and every card's text stand on an opaque house surface (the same walk as
   `createHeadersOnPlates.test.jsx`'s `bareTexts`; THAT FILE IS NOT YOURS: it stays green as written because it renders
   the old component). Then, by name: the guards; createHeadersOnPlates; refusalSaysItOnce; refusalNoticeCoverage.walker
   (its denominator rises by one, 7 to 8: say it); createModeAsksBeforeDiscard and wizardBackOrigin (they mock
   FoundingWorlds.jsx to null: once the cards are mounted they render the real cards; if red for a store field, the
   mock list is theirs to keep: STOP and send the case rather than editing them); generateWizard.smoke, wizard.smoke;
   deepCraftKillList; lucideTotality; rawButtonBaseline; phoneChromeFloor and publicChromeFloor censuses (a new file
   with chrome sizes may need a row: that is a figure for the owner's signing, list it, do not sign); the anchor walker
   `tests/lint/negativeAssertionAnchor.walker.test.js` (6 files red at base and tip today, the same six) and the
   sovereignty walker `-t "EACH-FAMILY PARK DEBT"` (green). Push with STATE.

2. UNIT (E). Each its own commit, the census in the guards file moving in the commit that moves it.
   (E1) THE ARROW: the visitor's button prints `t('hero.v2.ctaTemplate')` = `'Forge a {tier} →'` (`src/copy/en.js:80`);
   the arrow is in that string, not the icon (the `trailingIcon` ArrowRight does not render: the signed-in button
   prints none). Cut ` →` from the string; `tests/ui/homeHeroAnonGauge.test.jsx:86` finds the button by the key, so it
   follows. Census: 'Forge a town →' becomes 'Forge a town'.
   (E2) THE TRAILING "Sign in": `src/components/HomeHero.jsx`, the anon footnote, the block `{onSignIn && (<> {' '}
   <Button variant="ghost" ...>Sign in</Button> . </>)}` after `{t('hero.note')}` (about lines 526 to 552): remove it
   and its full stop; "Sign in to push further." stays (it is `hero.note`). Census: the visitor's 6 becomes 5.
   (E3) ONE GOLD ACTION (ruling 3): "Forge a town" stays `variant="primary"`; on the first screen every other action is
   plain: the three "Visit" are plain on the cards already (D); ALSO, in GenerateWizard's first-screen branch, the
   interrupted-save note's "Restore" (`<Button variant="primary" size="sm" onClick={handleRestoreDraft}>`, about line
   355) is a second gold action when it shows: make it `variant="secondary"` and list it for the veto. At the day's cap
   the hero shows "Create free account →" (primary) in place of "Forge a town": it is then the screen's one gold
   action; leave it, and say so in STATE (a state for the chair to confirm).
   Rows for the owner's veto (wave 1): "Forge a town →" to "Forge a town" (the visitor's button); "Free anonymous
   generations are capped at town size. Sign in to push further. Sign in ." to "... Sign in to push further." (the
   header's "Sign in" stays); the three "Visit <name>" gold to plain; "Restore" gold to plain.

3. UNIT (F), AT 390 THE GAUGE ON ONE ROW (the measure's item 21; the sample's `first-in.css`). FIRST LOOK: HomeHero's
   `GaugeStation` already carries "SIX ON ONE ROW AT PHONE WIDTH (P17, measured 2026-12-06)" (a station's minimum width
   `auto` on a phone) and `tests/ui/homeHeroGaugeOneRow.test.jsx` exists: take `create-member@390` on the base and see
   whether the six stand on one row. What the sample adds beyond that: the names alternating on two lines below the rule
   with a hairline leader in gold-700, and the figures 10 px to 12 px. Build only what the base lacks, in HomeHero (Create
   only) or a stylesheet of the first screen's own under `.sg`; the 12 px figure is a size: if a token table pins it,
   list it for the owner's signing.

4. PICTURES FIRST (after D to F): the screen for a visitor and for a member, at 1440 and at 390, the base beside the
   build, the accepted sample as a third panel in the first picture of each width (mount the fragment by
   `samples/grammar/mount.cjs`, GRAMMAR.md says how); at most eight; JPEG 70, each under 200 KB, in
   `docs/chair/2026-12-08/seventeenth/site-pages/create-first/pictures/` with a README in a visitor's words; committed
   and pushed ALONE; send the chair that sha at once.

5. THE PROOFS: `node $T build --tree . --work <pt> && node $T take --work <pt> --out <run-tip> --chromium /opt/pw-browsers/chromium`,
   `node $T compare <run-base> <run-tip> --md <proof.md>`: every page outside the first screen equal to the pixel at
   both widths, the two forms (create-basic, create-advanced) and a made settlement (create-made) among them, the
   landing equal (the commons fallback is the old component). Then `tests/design/contrast.test.js` and
   `tests/lint/pageClashCensus.walker.test.js` by name; text off the paper 0; the measures beside the sample's
   (`samples/create/MEASURES.md`). Merge the join (`git fetch origin lane/fourth-join-2026-12-06 && git merge --no-edit
   FETCH_HEAD`), gates again, the pictures removed in the commit before the close, close `SITE-PAGE CREATE-FIRST BUILT
   <sha>` and report to the chair (session_019yED1SKqbHW8cJMgVvEVp3): the sha first, at most fifteen lines, ending with
   the rows for the owner's veto, old beside new.

6. THE CHAIR, 2026-12-08 21:57 UTC (arrived after the STOP; for the successor):
   (a) THE SCROLL PROOF IS READ AS A SHARE, NOT A COUNT: the share of frames dropped among the frames the run scrolled,
   on the WORST of at least three runs, with the raster time a frame beside it where the tool gives it. A page PASSES
   when the tip's worst share is no more than twice the base's worst share AND its raster time a frame is no more than a
   quarter above the base's. Where the base's page is shorter than two screens, the tip is held, in shares, against
   /terms and /pricing measured in the same run, and passes when its worst share is no more than the worse of those
   two. Write the counts and the frames beside every share.
   (b) WHAT THE JOIN HOLDS IS READ BY ANCESTRY, never by a search of its text. The ground for Create's pages (unit 1b,
   bd50d18cc) is held since the join's merge a87d69e4c0 (tip 741fe2e3c0): `git fetch origin lane/fourth-join-2026-12-06
   && git merge-base --is-ancestor bd50d18cc FETCH_HEAD && echo HELD`. With it the view's page `first` can be listed on
   the ground by the recipe's item 7: merge the join before listing it, and say the sha.

## FOR THE OWNER, AT THE CLOSE (every veto row old beside new with its wave; every figure that moved)

THE VETO ROWS:

| Wave | Where | Today | Rebuilt |
|---|---|---|---|
| 1, words | A visitor's button | "Forge a town →" | "Forge a town" (the arrow cut) |
| 1, words | A visitor's footnote | "... Sign in to push further. Sign in ." | "... Sign in to push further." (the trailing "Sign in" cut; the header's "Sign in" stays) |
| 3, one meaning for each hue | The sample towns' "Visit <name>" (three) | gold | plain |
| 3, one meaning for each hue | The interrupted save's "Restore" | gold | plain, told by ink and weight |
| the page's own rebuild | The sample towns' cards | plates bare on the painting | three cards in the grammar on one sheet of paper, the old strip's picture (full width, the old height, cropped by cover) |
| the page's own rebuild | The size gauge at 390 (a member) | six names on one line, figures wrapping | names alternate on two lines under a gold leader, nothing wraps |
| the page's own rebuild | The note of an interrupted save, to a screen reader | a plain block with no role (the clerk's note was given none) | `role="note"`: a screen reader that names roles may say "note" as it enters it; its words and its two buttons are the same |
| (unchanged) | At the day's cap | "Create free account →" | the same, the screen's one gold action; the cap's button keeps its arrow |

THE FIGURES THAT MOVED, OLD BESIDE NEW:

| Figure | Old | New | Held by |
|---|---|---|---|
| phoneChromeFloor, /create `floored` | 625 at the base (recorded 624) | 622 | `tests/components/phoneChromeFloor.census.test.js` (not re-recorded; the owner's to sign) |
| phoneChromeFloor, /create `ruled` | 5 | 4 | the same |
| The first screen's height, a visitor, 1440 by 900 | 1188 px | 1566 px | the proof tool |
| The first screen's height, a visitor, 390 by 844 | 2329 px | 2889 px | the proof tool |
| A member's first screen, 1440 / 390 | 1223 / 2332 px | 1628 / 2932 px | the proof tool |
| At the cap, 1440 / 390 | 1548 / 2945 px | 1926 / 3504 px | the proof tool |
| Words on the screen, a visitor / at the cap / a member | 169 / 258 / 168 | 167 / 256 / 168 | the proof tool (the two ruled cuts) |
| The default print at 390, PDF pages | 2 | 3 | `site-ground/tools/printMeasure.mjs` (no print rule added); at 1440 2 and 2 |

THE SHELL'S "Scroll to bottom" ARROW (seat 5, the chair's R1; taken at this lane's tip, nothing built): at 1440 it
now shows at the top of Create's first screen for a visitor, a member and the note of an interrupted save (today
hidden on all three) and, as today, at the day's cap; at 390 it shows on none, today or on paper (the shell never shows
it on a phone). Why the screen is taller than today's: the content itself ends only 67 px lower (the foot of the
sample towns at 1118 px against 1051, a visitor at 1440); the rest is the paper's own foot, the room every washed page
keeps under its paper before the painting shows again (the outline's foot, the band of painting above the footer and
the sheet's own bottom margin, about 300 px together). That room is the wash's, the same on every washed page; lowering
it is the ground's lane, not this page's.

| Where | Today | Rebuilt |
|---|---|---|
| The shell's "Scroll to bottom" arrow at 1440, a visitor / a member / the note / at the cap | hidden / hidden / hidden / shows | shows / shows / shows / shows |
| The same at 390 | hidden on all four | hidden on all four |

THE BASE'S OWN, NOT BUILT (seat 5, the chair's R3, carried to the owner by the chair as a thing he may order): when
the act's script cannot be fetched after a click on "Visit <name>" (the network drops between the click and the
load), the fork prints no sentence: the reader is told nothing. It was so before this lane and is so after; no lane has
built a sentence for it.

THE LANDING still mounts the old strip (`FoundingWorlds.jsx`, its markup unchanged) and is equal to the pixel at 1440
and at 390. Every page that is not Create's first screen is equal to the pixel (130 of 150 page-widths).

THE ONE CONTROL (seat 6; the owner's word of 2026-12-09: "we are replacing the two options of basic and advance to one
option since we now have a toggle option on the actual page"):

| Wave | Where | Today | Rebuilt |
|---|---|---|---|
| the owner's word | A member's first screen, under the forge | two buttons, "Basic" (its line "Character + foundations. The rest is rolled.") and "Advanced" (its line "Every dial: institutions, services, trade.") | ONE button, "Designer mode", which opens the form in Basic; both buttons and both lines are GONE from this screen (the two buttons are still shown under a made town, "Or start a new settlement", unchanged) |
| the owner's words | The heading over it | this tree: "For full control, pick a mode below."; the release line (`origin/master`): "Want full control?" | "Want full control?" |
| the owner's words | One line under the heading | this tree: none (each button had its own line, above); the release line: "Use one of the modes below." | "Set the details yourself." (no other line: nothing on the screen speaks of Basic or Advanced) |
| the owner's words | The button | "Basic" and "Advanced" (above) | "Designer mode" |
| the owner's word | Reaching Advanced | one press on the first screen ("Advanced") | two presses: "Designer mode", then "Advanced" on the form's own Basic / Advanced switch (one more press per visit); what it opens is the same form, to the control |
| (unchanged) | Remembering the mode | not remembered between visits: every load starts at the first screen with no mode (`src/store/index.js:164-168`) | the same: not remembered, and nothing new is stored |
| (unchanged) | Who sees it | a member (free or paid); never a visitor | the same |
| (figure) | A member's first screen, height (1440 / 390) | 1655 / 2736 px | 1628 / 2693 px (the proof tool and the pictures' script agree) |
| (figure) | A member's first screen, words (the proof tool) | 168 | 157 |
