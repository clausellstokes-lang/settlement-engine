# STRICT I: STATE (the Guide; lane `lane/strict-i-2026-12-16`)

Seat: STRICT I 1, seated 2026-12-16 at 05:19 UTC by the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK). Base:
`495d06e12fc2e5ebfe31d9e8d95f475a71c91dfd` (THE FOURTH MERGE, the tip of `lane/fifth-join-2026-12-13`). Start file
`docs/chair/2026-12-14/twentieth/prompts/STRICT-I-GUIDE.txt` with `START-STRICT-PASS.txt` beside it (record at
`ab376dbc3b3b55dea3ecc125e61b022785a6ff02`); the start file's sha256 matched (`0ead0016...6ba`).

## Done
1. TABLE.md (this folder): every line of `/about/guide` measured on the running page at 1,440 and 390 (120 rows: 14
   kept, 90 rewritten, 13 gone, 3 held); the letters measured (nothing under the floor, part 2); the second pen read and
   answered (part 6). Pushed at 8db2d5126dd68d396c892915bc90ed4e17c25494 before the build; sent to the chair 05:41 UTC.

2. THE BUILD: every REWRITTEN and GONE row built, in `src/components/HowToUse.jsx`,
   `src/components/howto/HandbookVoiced.jsx` (the essay gone; the header alone), the Guide's four headings in
   `src/lib/aboutMapping.js` and its key in `src/lib/seo.js`; X-12 2 (j) built (the custom content link reads "Custom
   content", behind its door). No style changed. THE GUARD: `tests/lint/guideControls.guard.test.js` (8 cases) with its
   register `tests/lint/guideControls.register.json` (10 rows, ceiling 10, each a lane: STRICT C's four Create words,
   STRICT E's six Compendium words); its plant (the "Export PDF" row aimed at the wrong file) red 1 of 8, taken out,
   the file's sha256 equal. Run by name: the 32 Guide test files and the guard, 545 cases, every red one of the four
   base reds with its base message; the app-voice walker green; eslint clean on every changed file.
   `npm run check:tail` (once, 05:45 UTC): exit 1 at its third step, `validate:packets`, on files this lane never
   touched (`DA-A4` symbols missing from `src/components/settlement/VersionsTab.jsx`; `EM-D0c` from
   `src/components/primitives/BottomSheet.jsx`), the red STRICT E 1 met: TO FIX AFTERWARDS, not mine; the gate stops
   there, so its later steps were not reached by this run.

## Pins moved with their strings (old beside new; for the one signing, N-96 (c): words, no plant owed)
- `tests/lib/doorsCuresSearchLines.test.js`: the Guide's description, both door states: "How to use SettlementForge
  from a first town on, with a reference and the common questions." to "How to forge, keep and share settlements in
  SettlementForge."; the open form "..., from a first town to the living world, with a reference and the common
  questions." to "How to forge, keep and share settlements in SettlementForge, from a first settlement to the living
  world."
- `tests/components/handbookVoice.test.jsx`: each arm that proved a register's essay present now proves it absent,
  anchored on a line the same render prints; the steps' anchor "Your first settlement" to "Forge your first
  settlement"; the first-paint arm reads the steps' section where it read the essay.
- `tests/components/howToInversion.test.jsx`: "steps lead, essay under 'Why it works this way'" to "the steps lead the
  first section; the essay and its coda heading are absent".
- `tests/components/aboutSplit.test.jsx`: the two `SECTION_BLURBS` pins (the index's second line, keyed and rendered)
  to "each index row is its section's heading, exactly" and "no index row carries a second line".
- `tests/components/aboutCurrent.test.jsx`: the h3 "Navigation" to "Find each page"; the source anchor
  `<strong>Edit Names</strong>` to `<Q>Edit Names</Q>`.
- `tests/components/guideGrammar.test.jsx`: arm 3, the index link's first child to the link's text; arm 4, "the Guide's
  questions equal the Account FAQ's" to "the Guide prints none of them, points to Pricing, and the Account still prints
  each".
- `tests/components/doorsCuresGuide.test.jsx`: the DM Screen row (Realm shut) to row 71's line; its anchor "the session
  ledger" to "session ledger".
- `tests/components/doorsGuideHowToUse.test.jsx`: anchors "Every catalog the simulator uses is in the Compendium." to
  "Look it up in the Compendium", "On the Account page" to "Manage your account", "Power user" to "Shape a settlement";
  the opened door's link "My Custom Content" to "Custom content".
- `tests/components/forcedHouseHelp.test.jsx`: the forced institution's line to row 42's three sentences.
- `tests/ui/howToUseLivingWorld.test.jsx`: "Power user" to "Shape a settlement"; "Dossier tabs" to "Read a dossier";
  "the five sliders compete for institutional probability" to "make institutions of that kind more likely"; "suit the
  relationship type" to "suit the relationship".

## Reds on the base, before any change of mine (TO FIX AFTERWARDS, not mine)
Of the 32 test files that read the Guide or its manifest, four were red on the base, and are red with the same messages
on my tree: `tests/design/deepCraftKillList.test.js` (2: rgbaLiterals 123 and tintedCallouts 138, the ceilings not
lowered), `tests/components/phoneChromeFloor.census.test.js` (4), `tests/lint/rawButtonBaseline.test.js` (2),
`tests/lint/sourceCitationIntegrity.walker.test.js` (2). `tests/lint/appVoice.walker.test.js` green on the base and on
my tree.

## The fifth merge (the chair's message of 06:17 UTC)
`e2410d99dbb0910b61603e7bc9a3ba617e631f51` merged into the lane, no conflict. Every quoted control checked by the
guard against its printing file on the merged tree: NONE MOVED, no register row landed (8 of 8). The Guide's 33 test
files: red only `phoneChromeFloor.census` (3), `rawButtonBaseline` (2), `sourceCitationIntegrity.walker` (2), none
mine; `deepCraftKillList` green after the merge.

## The seventh merge and the Library's words (the chair's message of 09:25 UTC)
`828f1782537257e76503406fe31445884ffd9e7e` merged into the lane: a fast-forward, NO CONFLICT. Every quoted control
checked by the guard against its printing file on the merged tree; five had moved and moved with it, old beside new
(the guard red on each first; its registry keys moved with them; no Library line changed):
- "Has neighbours" to "Has neighbors" (`LibraryToolbar.jsx`, STRICT F 1)
- "More" to "Actions" (`SettlementCard.jsx`, the card's menu, STRICT F 1)
- "Import" to "Import notes" (`CampaignFolder.jsx`, the folder's menu item, STRICT F 1); its line "reads notes you
  paste or upload" to "reads what you paste or upload" (notes said once)
- "Save & verify" to "Save and verify" (`AccountAiKeysSection.jsx`, STRICT G 1: not the Library, the same kind of move)
- "Settlement stress" to "Stress" (`ConfigurationPanel.jsx`, STRICT C 1's word as it joined)
No quoted control is gone; nothing named to stop. The DM Screen: the Guide quotes none of its controls.
THE REGISTER IS EMPTY: STRICT C's and STRICT E's ten words all stand in their files; its ceiling 10 to 0.
Run by name on the merged tree: the guard 8 of 8; the 33 Guide test files and the Library filters' pin: red only
`doorsCuresAboutCausal` (2), `doorsGuideAboutManifesto` (2), `wordsBuildC.pins` (1), `deepCraftKillList` (1),
`phoneChromeFloor.census` (3), `rawButtonBaseline` (2), `sourceCitationIntegrity.walker` (2); the first four red the
same on a clean worktree at 828f1782 (the About pages' words, not mine), the last three red on my base: TO FIX
AFTERWARDS.

## Create's controls by state, and the index's width (the chair's message of 09:30 UTC)
Read in the merged tree's code: signed out, Create's first screen prints the one size and the hero's button "Forge a
town" (`HomeHero.jsx`, `hero.v2.ctaTemplate` "Forge a {tier}" with the town); signed in, every size, its "Forge a
<size>", and "Designer mode" beside it (`WizardEmptyState.jsx`), which opens the form with its "Basic" and
"Advanced" switch (`ChangeModeBar.jsx`), "Size", "Trade route", "Terrain" and "Forge a settlement". No step names a
control no state prints; nothing to stop. Old beside new:
- step 1: Open "Create" and choose "Basic" or "Advanced". / to: Open "Create" and press "Forge a town". Without an
  account, every settlement is a Town. (the old step 2's limit joined to it)
- step 2: Choose a "Size". Without an account, every settlement is a Town. / to: Signed in, choose any size first, or
  press "Designer mode" to set the details yourself.
- steps 3 and 4: Choose a "Trade route" and a "Terrain". / Press "Forge a settlement". / to one step: In the designer,
  choose a "Size", a "Trade route" and a "Terrain", then press "Forge a settlement".
- Shape a settlement, its first paragraph: In "Advanced", the "Priorities" ... / to: Signed in, press "Designer mode"
  on "Create", then "Advanced". There the "Priorities" ...
- The guard: "Basic" leaves its registry (no longer quoted); "Advanced" now names the form's switch
  (`ChangeModeBar.jsx`); "Designer mode" added; "Forge a town" added as a word built from a template (the template
  printed by `src/copy/en.js`, its fill the signed-out size, read from `ANON_SIZES` by a case of its own); plant (the
  fill "city") red 2 of 9, taken out, sha256 equal; 9 of 9.
- Pin moved: `tests/components/howToInversion.test.jsx`, the first step's anchor "and choose" to "and press" (red
  first).
- THE LOOK: the index's rows were a grid of 11rem and a column the second line left empty; each row is now its link
  alone across the measure (`src/styles/guidePage.css`, the Guide's own sheet), one line each at 1,440 (552 px) and at
  390 (350 px). `tests/design/siteGrammarSheet.test.js` green.

## Phase A of the latest changes (the chair's message of 10:09 UTC, on the owner's word of about 10:07 UTC)
`TABLE-2.md` (this folder): 24 rows, 5 wrong, 4 stale, 9 missing, 5 checked, 1 no line; 6 HELD; 9 MERGED, 15 COMING.
NO SOURCE CHANGE. RULED at 10:19 UTC (TABLE-2 part 4): B1 after the ninth merge, B2 after the share panel's and the
comments' words are ruled and merged; the chair names each. Holding.

## B1 on the ninth merge (the chair's message of 13:03 UTC)
`6dcff43aab6f363d059e4f1f43eeda53231f1f86` merged into the lane, a plain merge, NO CONFLICT. BUILT (TABLE-2 part 5):
rows 4, 7, 10, 11, 13, 19, 20, 21. WAITING: row 3 (`SaveToLibraryButton.jsx` must print "Save to library"), row 8 (no
file prints "Edit share" yet). STOPPED to the chair: row 16 (the maker cannot pick; the pick's count is the server's).
Row 1 re-ruled; built on the tenth. Rows 25 to 27 added for ruling, none built.
The guard: new words "Top", "Import", "Like", "AI model", "Save"; "Actions" now names two files (the Library card's
menu and the rail's actions), each must print it; plant (the rail's file swapped for another) red 1 of 9, out, sha256
equal; 9 of 9. No pin moved: none held the lines changed.
Run by name on the merged tree: the 32 Guide test files and the guard, 546 cases: 13 red in 7 files, the same 13 on a
clean worktree at `6dcff43a` (`doorsCuresAboutCausal` 2, `doorsGuideAboutManifesto` 2, `phoneChromeFloor.census` 3,
`wordsBuildC.pins` 1, `deepCraftKillList` 1, `rawButtonBaseline` 2, `sourceCitationIntegrity.walker` 2): none mine; the
app-voice walker green. `npm run check:tail`: exit 1 at `validate:packets` on `VersionsTab.jsx`, `BottomSheet.jsx`
and now `src/copy/pricingPage.js` (DOM-3), none mine: TO FIX AFTERWARDS.

## Rows 1 and 25 on the tenth merge (the chair's messages of 14:42 and 17:43 UTC)
`bee38c692d10f8d1583fa44f755318dc8404be5c` merged (a fast-forward, no conflict). Row 1 built from the signed-out page's
own sources; row 25 kept (TABLE-2 part 8). THE GUARD'S FAULT, CURED: its "Forge a town" entry had checked a template
string standing in `en.js` while the hero no longer read it; entries may now name `{ file, key }`, the file rendering
`t(key)` and the key reading the word; pin "THE FIRST STEP'S BUTTON IS THE SIGNED-OUT BUTTON". Guard 9 of 9. The Guide's
test files on the tenth's tree: 12 red in 6 files, each a file red on the clean ninth (`doorsCuresAboutCausal`,
`doorsGuideAboutManifesto`, `phoneChromeFloor.census`, `wordsBuildC.pins`, `rawButtonBaseline`,
`sourceCitationIntegrity.walker`), none mine.

## The 12 reds in 6 files on the tenth (the chair's message of 17:51 UTC): NONE IS THE GUIDE'S OWN; each named, left
Measured by name on this lane at the tenth (`5860624f`), against this lane's base `495d06e1` (the fourth merge) and
clean worktrees at the seventh (`828f1782`) and the ninth (`6dcff43a`).
- `tests/components/phoneChromeFloor.census.test.js` (3): red since before the fourth merge (red on `495d06e1`). Its
  liveness case says the walk "judged almost no sub-floor sizes" (1,345 against 2,000): the census's own reading of
  the source changed shape. Of its 54 moved rows one is the Guide's (`/about/guide` floored 9 to 0, ruled 3 to 0), and
  it reads 9 to 0 on the untouched base too, so the fall is the walker's, not the page's: lowering the Guide's row
  would lock a reading the census itself calls dead. The cure is the census's: left.
- `tests/lint/rawButtonBaseline.test.js` (2): red since before the fourth merge; the files it adds are
  `SettlementDetail.jsx`, `ServicesTab.jsx` and others; none of the Guide's (the Guide has no raw button). Left.
- `tests/lint/sourceCitationIntegrity.walker.test.js` (2): red since before the fourth merge. ARM 1's two citations
  point into `MagicTab.jsx` and `EconomicsTab.jsx` (from `houseNameCallers.scan.test.js` and `economicsTabFlow.test.js`);
  ARM 2's 81 are dated documents. None into the Guide. Left.
- `tests/components/doorsCuresAboutCausal.test.jsx` (2) and `tests/components/doorsGuideAboutManifesto.test.jsx` (2):
  green on `495d06e1`, red on the clean seventh: the About page's paragraph the doors' marks end (`howto/AboutManifesto.jsx`,
  About's words, unit H's), not the Guide's. Left.
- `tests/copy/wordsBuildC.pins.test.js` (1), RULED-4 DS4: green on `495d06e1`, red on the clean seventh: the Library's
  campaign import panel (`CampaignImportPanel.jsx`, STRICT F's surface) no longer holds the ruled line. Left.

## For the chair
- HELD rows 34, 98 and 111: ruled by message, and built as ruled (34: the price read from `SINGLE_DOSSIER_PRICE`; 98:
  one sentence first, "Share" quoted, then the panel's sentences word for word; 111: the quotation marks alone).
- Second pen mark 20: ruled by message; rows 44 and 65 stand.
- Rows that are another's: part 3 of the table.
- Left the Guide by the unit's file (d), not moved by me: "Why it works this way" (both registers), the food paragraph
  (row 38), the six questions of the Account FAQ (row 120: its keys hold "Export to gallery", "Narrative Refinement"
  and "tier", out by the one list: the Account's to cure).
- Part 4: the sections behind the Realm's and custom content's doors, unchanged but for the custom content link.
- Pin moved for row 98: `tests/components/doorsGuideHowToUse.test.jsx`, the sharing entry's two pins, the panel's
  sentences to the ruled lead sentence and then the panel's sentences.

## SIGNED BY THE SEAT (N-96)
- The Guide's four rows of `src/lib/aboutMapping.js` (their `heading` alone) read as the Guide's own words: the file
  prints them only in the Guide's sections and index; the About rows untouched.
- The FAQ section kept as a pointer with its anchor `#faq` (every old link lands), rather than a manifest unit removed
  (which would move a redirect): the cheaper honest reading.
- The War and Faith rows stay in `DOSSIER_TAB_GROUPS` (it mirrors the dossier's groups, pinned both ways) and are not
  drawn (`GUIDE_UNNAMED_TABS`), by the owner's word (the seating's (ix)).
- The Realm-open form of the Guide's description moved with the closed one (row 2), one sentence for both.

## RESUME PLAN (for a successor on another account)
1. `git fetch origin lane/strict-i-2026-12-16` and stand at its tip; read COMMON-TWENTIETH, COMMON-TWENTY-FIRST, the
   seating message in the chair's `seats/`, the start file, START-STRICT-PASS, and the chair's file X-11 and newer.
2. The build is on the lane if the tip's log holds "STRICT I 1: the Guide built". If not: the table is the order. Build every REWRITTEN and GONE row in the files of
   "Next", move each red pin with its string (never delete one), run the 32 Guide test files and the guard by name
   (`grep -rlE "HowToUse|howto/|about/guide|aboutMapping" tests`), the app-voice walker, then `npm run check:tail` once.
3. Push by `git push origin HEAD:refs/heads/lane/strict-i-2026-12-16`, the hook's gates; then the close line
   `STRICT I 1 BUILT <sha>` to the chair.
5. THE FORGE RENAME (TABLE-2 part 9) IS NOT THIS LANE'S TO BUILD (the chair, 18:05 UTC): STRICT L 1 merges this lane's
   `396833d2` into its rename and moves the first step, its pin and its guard row to "Forge". Build nothing for it here;
   after its merge, rerun the guard on the merged tree.
4. WHERE PHASE B STANDS (TABLE-2.md): B1 built and accepted (rows 4, 7, 10, 11, 13, 16, 19, 20, 21, 26); rows 1 and 25
   built on the tenth merge (part 8); rows 2, 5, 6, 17, 22, 24, 25, 27 kept; 15 no line; 18 held.
   WAITING, each built only once the merged tree prints its words and the chair names the merge: row 3 ("Save to
   library"), row 8 ("Edit share"); B2 after the ELEVENTH MERGE (the share settings' words): rows 9 and 23 (the share
   panel's own words), 12 and the sharing entry's five sentences (part 7, word for word), 14 (the comments' words).
   Each new quoted word joins `GUIDE_CONTROLS` with the file that prints it, or `{ file, key }` where the page renders a
   copy key. At each merge: rerun the guard; a quoted word its file no longer prints moves to the word it prints, never
   invented; one that is gone is a STOP to the chair. The register is empty and its ceiling 0.
