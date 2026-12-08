# DOORS 7 — the Guide's, the About page's and the Compendium's lines

Seat: DOORS 7, builder of the sixteenth chair. Branch: `lane/doors-guide-2026-12-06`. Base HEAD: `748421724ac5` (the mark's commit). Opened: 2026-12-06 22:14 UTC.

## STATE at 2026-12-06 22:24 UTC — HEAD before this commit c2b304922 (CONFIRMED: base 748421724ac5 is its ancestor)

### Rows built (each: the cure, a closed arm and an opened arm by tests/helpers/openDoors.js in one test file)
| row | file | door | cure | test |
|---|---|---|---|---|
| 5 | howto/LivingWorldTab.jsx | realm | W: button "See the Realm" not rendered | doorsGuideLivingWorld |
| 6 | howto/LivingWorldTab.jsx | realm | W: button "See what the Realm unlocks" not rendered; B at the end of the rung's text | doorsGuideLivingWorld |
| 47 | howto/LivingWorldTab.jsx | realm | B block under the thesis head, ground dark | doorsGuideLivingWorld |
| 45 | HowToUse.jsx | custom-content | W: the link becomes the plain words "My Custom Content"; B at the sentence's end | doorsGuideHowToUse |
| 42 | HowToUse.jsx | realm | B at the end of the map-placement sentence and at the end of Step 6 "World Map" | doorsGuideHowToUse |
| 43 | HowToUse.jsx | realm | B at the end of the Navigation row for the Realm | doorsGuideHowToUse |
| 44, 46 | HowToUse.jsx | realm | B block under "World Map" (Reference) and "The Living World" | doorsGuideHowToUse |
| 20 | HowToUse.jsx; ShareToGallery.jsx | realm | B after "Start the World Clock before sharing the dossier publicly." (both prints); the gate unchanged | doorsGuideHowToUse; doorsGuideShareClock |
| 48 | howto/AboutManifesto.jsx | custom-content | B at the end of the sentence on a member's own institutions and gods | doorsGuideAboutManifesto |
| 4 | edit/DecreeRegistryPage.jsx | realm | STOPPED, cure withdrawn (file restored to HEAD): its pin `tests/components/decreeRegistryPage.test.jsx` "A10 … its static imports are the declared four" reads the file's static imports; the mark needs two more (4 → 6). The pin is not changed; the chair rules. | — |
| 50, 51 | compendium/RegistryHubs.jsx, CatalogTabs.jsx | — | NOT STARTED (context) | — |

### Judgments (vetoable)
- Row 6: the mark is set at the end of the rung's whole text (after "Off by default, opt-in, reversible."), the row's words being "the end of the text"; no string split.
- Row 42: Step 6 is one step of three map sentences; the mark is set at the step's end.
- Row 43: the Realm's Navigation line is two sentences, both on the map; the mark is set at the line's end. `NAV_DESCRIPTIONS` is unchanged.

### Splits (no word, space or punctuation changed; with every door open the text is byte-identical, asserted)
| where | old | new |
|---|---|---|
| HowToUse.jsx :: SHARE_ENTRY | `SHARE_ENTRY_SENTENCES.join(' ')` (one string) | `SHARE_ENTRY_HEAD` (sentences 1–3 joined) · the mark · `SHARE_ENTRY_TAIL` (' ' + sentences 4–6 joined) |
| HowToUse.jsx :: Reference, the custom content paragraph | JSX text "`…under <a>My Custom Content</a>. Custom items appear…`" | "`…under {link or words}.`" · the mark · "` Custom items appear…`" |
No string in `src/copy/**` was changed.

### Withheld controls (old → new while closed)
| file | old | new |
|---|---|---|
| LivingWorldTab.jsx | Button "See the Realm" → navigate('realm') | not rendered |
| LivingWorldTab.jsx | ladder rung Button "See what the Realm unlocks" → navigate('realm') | not rendered (the other rungs keep theirs) |
| HowToUse.jsx | link "My Custom Content" to the custom content page | the same words as plain text in the sentence |

### Red first (plant, the arm run, the file restored byte for byte by sha256; CONFIRMED)
| plant | file | run | tests | restore |
|---|---|---|---|---|
| P-1 | src/components/howto/LivingWorldTab.jsx | red | 1 failed | 1 passed (2) | restored OK 2e66348d3160 |
| P-2 | src/components/howto/LivingWorldTab.jsx | red | 1 failed | 1 passed (2) | restored OK 2e66348d3160 |
| P-3 | src/components/howto/LivingWorldTab.jsx | red | 1 failed | 1 passed (2) | restored OK 2e66348d3160 |
| P-4 | src/components/howto/LivingWorldTab.jsx | red | 1 failed | 1 passed (2) | restored OK 2e66348d3160 |
| P-5 | src/components/howto/LivingWorldTab.jsx | red | 1 failed | 1 passed (2) | restored OK 2e66348d3160 |
| P-6 | src/components/HowToUse.jsx | red | 1 failed | 3 passed (4) | restored OK 7d990d79f046 |
| P-7 | src/components/HowToUse.jsx | red | 2 failed | 2 passed (4) | restored OK 7d990d79f046 |
| P-8 | src/components/HowToUse.jsx | red | 2 failed | 2 passed (4) | restored OK 7d990d79f046 |
| P-9 | src/components/HowToUse.jsx | red | 2 failed | 2 passed (4) | restored OK 7d990d79f046 |
| P-10 | src/components/HowToUse.jsx | red | 2 failed | 2 passed (4) | restored OK 7d990d79f046 |
| P-11 | src/components/HowToUse.jsx | red | 2 failed | 2 passed (4) | restored OK 7d990d79f046 |
| P-12 | src/components/HowToUse.jsx | red | 2 failed | 2 passed (4) | restored OK 7d990d79f046 |
| P-13 | src/components/HowToUse.jsx | red | 2 failed | 2 passed (4) | restored OK 7d990d79f046 |
| P-14 | src/components/HowToUse.jsx | red | 2 failed | 2 passed (4) | restored OK 7d990d79f046 |
| P-15 | src/components/HowToUse.jsx | red | 2 failed | 2 passed (4) | restored OK 7d990d79f046 |
| P-16 | src/components/ShareToGallery.jsx | red | 1 failed | 1 passed (2) | restored OK 89dc1210dd9c |
| P-17 | src/components/ShareToGallery.jsx | red | 1 failed | 1 passed (2) | restored OK 89dc1210dd9c |
| P-18 | src/components/howto/AboutManifesto.jsx | red | 1 failed | 1 passed (2) | restored OK 0ee020bcf6e1 |
| P-19 | src/components/howto/AboutManifesto.jsx | red | 1 failed | 1 passed (2) | restored OK 0ee020bcf6e1 |
| P-20 | src/components/edit/DecreeRegistryPage.jsx | red | 1 failed | 1 passed (2) | restored OK 130fd5b61a32 |
| P-21 | src/components/edit/DecreeRegistryPage.jsx | red | 1 failed | 1 passed (2) | restored OK 130fd5b61a32 |
P-20 and P-21 were red on row 4's arms before row 4 was withdrawn.

### Re-cast tests: none (every existing test that reads these files stayed green with the doors closed).

### For the chair's ruling
- Row 20: ShareToGallery.jsx :: handlePublish sets the error `errors.shareCanonFirst` ("{action} before sharing this dossier publicly." — "this", not "the"), printed in the dialog's error line. Not the census's sentence word for word; not marked.
- Row 4: the A10 pin above.

### Gates (each to its own file)
- Own tests + every existing test that names a touched file (22 files, 170 tests): green, exit 0 (CONFIRMED).
- Pre-push hook at 301670e33: typecheck ratchet OK (167, ceiling 167), domain-strict OK (1113, ceiling 1113), eslint 0 errors (CONFIRMED). c2b304922's first push was refused by the hook's eslint step: ENOENT on the withdrawn row-4 test, moved out of the tree while that step read it (never committed); re-pushed with this commit.
- NOT RUN (context): tests/components whole, tests/copy, tests/lint whole, the build and its size gate.
- The mark's contrast in a browser: NOT MEASURED. Pictures: NOT TAKEN.

### Left, exactly
Rows 50 and 51; row 4 on the chair's ruling; the in-browser contrast table; the pictures; tests/components, tests/copy, tests/lint whole; the build with its size gate.

## DOORS 10 (seat of the sixteenth chair) — opened 2026-12-06T22:41Z
- Branch: lane/doors-guide-2026-12-06. Base HEAD: 65663c3ef16649efb83a41392d274c19cee35a84 (DOORS 7's last commit). Plants number on from P-22.

### Rows built (each: the cure, a closed arm and an opened arm by tests/helpers/openDoors.js in one test file)
| row | file | door | cure | test |
|---|---|---|---|---|
| 20 (ruled again) | ShareToGallery.jsx; HowToUse.jsx | — | the publish error, the private-state line and the Guide's sharing entry print `canon.markCanon` in place of `canon.startWorldClock`; DOORS 7's two marks removed; row 20's two table rows removed | doorsGuideShareCanon (replaces doorsGuideShareClock) |
| 4 (ruled again) | edit/EditModeShell.jsx (asks); edit/DecreeRegistryPage.jsx (prop) | realm | W: the page takes one optional boolean `realmRung` (default true); the shell hands `!doorClosed(DOOR.REALM)`; outside a campaign the rung's two lines are not rendered while closed | doorsGuideDecreeRung |
| 50 | compendium/RegistryHubs.jsx | realm | B at the end of "…the living world then runs the region for years." | doorsGuideRegistryHubs |
| 51 | compendium/CatalogTabs.jsx | custom-content, realm | B at the end of the generated entry `faith.authorship` (picked by key; the generated file untouched); shows while either door is closed | doorsGuideCatalogFaith |
Also: `tests/components/doorsGuideSites.test.js` holds every row of the table to the walker's first rule.

### Row 20's measure (CONFIRMED, executed)
The gate reads `campaignState` as the store writes it (`settlementSliceHelpers.js :: pickleCampaignState`): a draft town's export control is disabled, the town marked canon enables it — that arm passed on the base already, agreeing with the chair's reading. On the base the new test was red 3 of 4 (the line and the error said "Start the World Clock"). After the cure: the line reads "Mark Canon before sharing the dossier publicly.", the control disabled; marked canon, enabled; the error "Mark Canon before sharing this dossier publicly.". The error is printed only by the publish handler, which a click cannot reach while the control is disabled: the arm reaches it through a double of the Button primitive that drops `disabled` on that one control.

### Strings changed (old → new), for the chair's ruling
| where | old | new |
|---|---|---|
| ShareToGallery.jsx private-state line | `${t('canon.startWorldClock')} before sharing the dossier publicly.` + mark | `${t('canon.markCanon')} before sharing the dossier publicly.` |
| ShareToGallery.jsx :: handlePublish error | `errors.shareCanonFirst` with action `canon.startWorldClock` | with action `canon.markCanon` |
| HowToUse.jsx :: SHARE_ENTRY_SENTENCES[2] | `${t('canon.startWorldClock')} before sharing the dossier publicly.` | `${t('canon.markCanon')} before sharing the dossier publicly.` |
| HowToUse.jsx :: SHARE_ENTRY | DOORS 7's split (HEAD · mark · TAIL) | its own form again: `SHARE_ENTRY_SENTENCES.join(' ')` |
| RegistryHubs.jsx :: SystemsHub lead paragraph | one JSX text | split after "for years." (mark, then `{' '}`); no word changed, byte-identical with the door open (asserted) |
No string in `src/copy/**` changed.

### Withheld controls (old → new while closed)
| file | old | new |
|---|---|---|
| DecreeRegistryPage.jsx via EditModeShell.jsx | outside a campaign: the rung `detail.sendToRealmCta` + `detail.sendToRealmHint` | not rendered |

### Re-cast tests
- `tests/components/aboutCurrent.test.jsx` "every sentence appears verbatim in the share panel": its probe strips the key's value `Mark Canon ` in place of `Start the World Clock ` (the panel interpolates the key); the assertion is unchanged.
- `tests/components/doorsGuideHowToUse.test.jsx` (DOORS 7's): the row-20 arm now asserts the whole entry with no mark; mark counts 9 → 8 (closed) and 8 → 7 (custom content opened alone).
- `tests/components/doorsGuideShareClock.test.jsx` (DOORS 7's) removed, its row's marks being removed by the ruling; replaced by doorsGuideShareCanon.

### Red first (plant, the arm run, the file restored byte for byte by sha256; CONFIRMED)
| plant | file | fault | run | restore |
|---|---|---|---|---|
| P-22 | ShareToGallery.jsx | the line back to the World Clock key | red, 3 failed of 4 | OK b8d46108557a |
| P-23 | ShareToGallery.jsx | the error back to the World Clock key | red, 1 failed of 4 | OK b8d46108557a |
| P-24 | HowToUse.jsx | the entry back to the World Clock key | red, 1 failed of 4 | OK 171e88534b83 |
| P-25 | EditModeShell.jsx | the shell hands `realmRung={true}` | red, 1 failed of 3 | OK 254ce0dadc8d |
| P-26 | DecreeRegistryPage.jsx | the page ignores the prop | red, 2 failed of 3 | OK c8dba2b680ff |
| P-27 | RegistryHubs.jsx | the mark removed | red, 1 failed of 2 | OK d6dcdac4029b |
| P-28 | RegistryHubs.jsx | the mark on the wrong door | red, 1 failed of 2 | OK d6dcdac4029b |
| P-29 | CatalogTabs.jsx | the mark removed | red, 3 failed of 4 | OK 2291c5617591 |
| P-30 | CatalogTabs.jsx | custom-content alone | red, 1 failed of 4 | OK 2291c5617591 |
| P-31 | CatalogTabs.jsx | realm alone | red, 1 failed of 4 | OK 2291c5617591 |
| P-32 | tests/helpers/doorSites/guide.js | a row whose file asks nothing | red, 1 failed of 1 | OK a099e205b1f6 |
Each new test was also run on the base files (a detached worktree at 65663c3ef1): 20 red 3/4, 4 red 2/3, 50 red 1/2, 51 red 3/4.

### Row 4: the shell's priced row
`tests/build/vendorPdfLazy.test.js` "the raw, gzip and Brotli closure budgets are unmoved" (the editor-train membership arm, which names EditModeShell.jsx and DecreeRegistryPage.jsx): passed before the cure and after (1 passed, 54 skipped by `-t`). No movement: the shell stays out of the first-paint closure. A10 (`decreeRegistryPage.test.jsx`) unchanged and green.

### PAUSED at 2026-12-06T23:35Z by the owner's order relayed by the chair (weekly usage at 95%). Every run killed; nothing new started.

### The mark's contrast, measured in a browser (CONFIRMED: Chromium on `vite preview` of this lane's build at 3e9b27ed1, a visitor, 1440 by 900; the ground read from the mark's nearest painted ancestor, the worst stop of a gradient taken)
| page | site (the words before the mark) | mark on ground | ratio |
|---|---|---|---|
| /about/guide | row 42, "…map placement come with Cartographer." | rgb(106,81,31) on rgb(247,240,228) | 6.60 |
| /about/guide | row 42, Step 6 "…from the map toolbar." | same | 6.60 |
| /about/guide | row 46, under "The Living World" | same | 6.60 |
| /about/guide | row 47, the Living World thesis head (dark ground) | rgb(201,162,76) on rgb(28,20,9) / rgb(45,31,14) | 6.66 |
| /about/guide | row 6, the rung "…Off by default, opt-in, reversible." | rgb(106,81,31) on rgb(247,240,228) | 6.60 |
| /about/guide | row 45, "…presets under My Custom Content." | same | 6.60 |
| /about/guide | row 43, the Navigation line on the Realm | same | 6.60 |
| /about/guide | row 44, under "World Map" | same | 6.60 |
| /about/what-this-is | row 48 | same | 6.60 |
| /compendium?tab=living | row 50 | rgb(106,81,31) on rgb(255,251,245) | 7.25 |
| /compendium?tab=arcane | row 51 | same | 7.25 |
Every site is at 4.5 to 1 or better; no page error. Rows 4 and 20 carry no mark (row 4 is a withheld control; row 20's marks were removed); both are proven by their tests.

### Pictures: TAKEN, NOT COMMITTED
Fourteen JPEGs (seven sites, 1440 by 900 and 390 by 844, scale 2, a visitor on the preview, no horizontal scroll at either width). The seven at 1440 measure 324 to 523 KB at quality 70, over the 300 KB line; none was committed. They were in the session's scratch, which does not survive the session.

### Gates (each whole, each to its own file; CONFIRMED)
| gate | result | whose |
|---|---|---|
| own tests (8 files) | 22 of 22 green before the anchor edits below | — |
| tests/copy | 1 red: landingProseGrounding "the realm body narrates the advance timeline" | the base's (red alike on 65663c3ef1) |
| tests/components | 6 red in 4 files: phoneChromeFloor.census, dossierPhoneFloorAllViews (2), pdfCureIncomeMixServed (2), silentFamilyRenders | the base's: the same 11 red files run on 65663c3ef1 and here gave 22 failed, 336 passed on both |
| tests/lint | 20 red in 10 files | 8 files the base's (same comparison). THIS LANE'S: negativeAssertionAnchor.walker (un-anchored negatives in doorsGuideDecreeRung, doorsGuideHowToUse, doorsGuideShareCanon, and DOORS 7's doorsGuideLivingWorld) and sovereigntyLightingContract.walker (the test.each in doorsGuideCatalogFaith) |
| pre-push (typecheck ratchet, domain strict, eslint) | green on each of the three pushes (1933538cb, 663caf5e6, 3e9b27ed1) | — |
| build | green (built in 44.68 s) | — |
| tests/build/vendorPdfLazy.test.js | 41 passed, 14 skipped: the skipped arms read dist only with VERIFY_DIST=1 | — |

### UNFINISHED, committed as it stands
The anchor cure: the flagged negatives rewritten with `expectAbsentWithAnchor` (tests/helpers/anchoredNegatives.js) in the four files named above, and the test.each in doorsGuideCatalogFaith turned into a plain loop. The 8 doorsGuide files are green with it (61 passed). The two walkers were STILL RED on the re-run (3 failed). The cause was NOT read before the pause. PLAUSIBLE: the walkers' other offenders, such as DOORS 1's doorMounts.walker.test.js, which the sovereignty list names beside doorsGuideCatalogFaith.

### Left, exactly
1. Read the two walkers' reds: `sh scripts/gate-tail.sh -n 200 npx vitest run tests/lint/negativeAssertionAnchor.walker.test.js tests/lint/sovereigntyLightingContract.walker.test.js`. Cure the lane's own offenders. Name the others; do not touch them.
2. The first-paint figures, old and new (NOT MEASURED): `npm run build` here and on the base, then `VERIFY_DIST=1 sh scripts/gate-tail.sh -n 300 npx vitest run tests/build/vendorPdfLazy.test.js` on each.
3. The pictures: re-take them with `npx vite preview --port 4317` (the script was scratch; it is lost), each JPEG under 300 KB (a lower quality or a tighter clip at 1440). Commit them under pictures/guide/.

## DOORS 15 (seat of the seventeenth chair) — opened 2026-12-08T15:50Z
- Branch: lane/doors-guide-2026-12-06. STATE: `git rev-parse HEAD` = e9142f83fb12c792f8213b0b065fe440f21dfe59 at the seat's start (DOORS 10's STOP). Plants number on from P-33.
- The unit (start file `docs/chair/2026-12-08/seventeenth/prompts/START-DOORS-15.txt` on the chair's record): the two walkers name no file of this lane; every negative still bites.

### Outcome: DOORS 10's anchor cure was already complete. No file changed by this seat but this STATE.
The walkers' three reds at e9142f83fb name no file of this lane. The cause DOORS 10 did not read: every remaining offender belongs to another owner.

### The walkers, measured (CONFIRMED, executed: `sh scripts/gate-tail.sh -n 200 npx vitest run tests/lint/negativeAssertionAnchor.walker.test.js tests/lint/sovereigntyLightingContract.walker.test.js`, exit 1, 3 failed, 40 passed)
| arm | offender named | owner |
|---|---|---|
| anchor walker, "no NEW un-anchored negative" | `tests/components/doorMounts.walker.test.js`, lines 111, 112, 124 (ceiling 0) | DOORS 1's doors lane (the file came with the base commit 819b47fe65; it meets this lane at the join) |
| sovereignty, "EACH-FAMILY PARK DEBT ONLY SHRINKS" | 107 against the ceiling 106; the one file above the ceiling is `doorMounts.walker.test.js` | the doors lane |
| sovereignty, "THE CENSUS IS AN ASSERTION" | the estate's file count 4104 against 3996 | the owner's signing |
The each-family message prints only its first twelve files. The full list was read through a temporary copy of the walker with the print widened and the ceiling set to 0 (`tests/lint/zzDoors15Probe.walker.test.js`, `-t "EACH-FAMILY PARK DEBT"`, deleted at once, `git status` clean after): 107 files, no `doorsGuide` file among them.

### Before and after DOORS 10's anchor cure (CONFIRMED; "before" = a detached worktree at 3e9b27ed1e, the commit before the cure)
| file | anchor walker before | after | each-family list before | after |
|---|---|---|---|---|
| doorsGuideDecreeRung | 2 lines (71, 72) | not named | — | — |
| doorsGuideHowToUse | 2 lines (73, 90) | not named | — | — |
| doorsGuideLivingWorld | 3 lines (49, 50, 73) | not named | — | — |
| doorsGuideShareCanon | 3 lines (79, 90, 98) | not named | — | — |
| doorsGuideCatalogFaith | — | — | named (108 files) | not named (107) |
Nothing dropped or loosened (read from `git show e9142f83fb -- tests/`): each bare `not.toContain` became `expectAbsentWithAnchor`, which asserts the anchor present and the member absent; ShareCanon's separate `toContain(ERROR)` became the anchor of the same call; CatalogFaith's two-row `test.each` became one test looping the same two rows with both assertions, each labelled by its door, `cleanup()` between rows.

### Own tests (CONFIRMED, the eight files: the seven doorsGuide*.test.jsx and doorsGuideSites.test.js)
- before (3e9b27ed1e): 8 files, 22 passed. After (e9142f83fb): 8 files, 21 passed. 22 → 21 is the `test.each` of two rows made one test; both rows still run. DOORS 10's "61 passed" is not this count; the seat did not find how it was taken.

### Mutants, one per cured file (plant, the file's run, restored byte for byte by sha256; CONFIRMED)
| plant | file | fault put in | run | the arm's own message | restore |
|---|---|---|---|---|---|
| P-33 | src/components/edit/DecreeRegistryPage.jsx | the rung's CTA words printed in the rewind note (`{t('detail.sendToRealmCta')}` at the head of `decree-registry-rewind`) | red, 1 failed of 3 | EXCLUSION [the rung CTA] | OK c8dba2b680ff |
| P-34 | src/components/HowToUse.jsx | the words "Under development " before "With Cartographer, build your own institutions" | red, 2 failed of 4 | EXCLUSION [the opened Guide] (and the closed arm's exact text) | OK 171e88534b83 |
| P-35 | src/components/howto/LivingWorldTab.jsx | `{!doorClosed(DOOR.REALM) && (` → `{true && (` (See the Realm drawn while closed) | red, 1 failed of 2 | EXCLUSION [the Guide button] | OK 2e66348d3160 |
| P-36 | src/components/ShareToGallery.jsx | `<span>World Clock</span>` before the dialog's `{aiOverlayNote}` | red, 2 failed of 4 | EXCLUSION [the draft dialog]; EXCLUSION [the error] | OK b8d46108557a |
| P-37 | src/components/compendium/CatalogTabs.jsx | the mark's doors `[CUSTOM_CONTENT, REALM]` → `[CUSTOM_CONTENT]` | red, 1 failed of 3 | the loop's row labelled `custom-content` | OK 2291c5617591 |
The runner was scratch (`plant.mjs`: one exact substitution, `npx vitest run <the test file>`, original bytes written back, sha256 compared); each plant's old and new text is in this table.

### Gates (CONFIRMED)
- The two walkers by name: red 3 of 43, none naming this lane (above). The lane's eight test files: 21 of 21 green.
- No whole directory run (T-2). The pre-push hook's three gates on this push.

### Left, exactly
- Not this lane's: `doorMounts.walker.test.js` (3 un-anchored negatives; its each-shape park, 107 against 106) to the doors lane at the join; the census figure 4104 against 3996 to the owner.
- Not this seat's (COMMON-SEVENTEENTH 2 and 4): the first-paint figures and the pictures, at the join.
