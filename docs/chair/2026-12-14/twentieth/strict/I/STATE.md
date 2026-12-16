# STRICT I: STATE (the Guide; lane `lane/strict-i-2026-12-16`)

Seat: STRICT I 1, seated 2026-12-16 at 05:19 UTC by the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK). Base:
`495d06e12fc2e5ebfe31d9e8d95f475a71c91dfd` (THE FOURTH MERGE, the tip of `lane/fifth-join-2026-12-13`). Start file
`docs/chair/2026-12-14/twentieth/prompts/STRICT-I-GUIDE.txt` with `START-STRICT-PASS.txt` beside it (record at
`ab376dbc3b3b55dea3ecc125e61b022785a6ff02`); the start file's sha256 matched (`0ead0016...6ba`).

## Done
1. TABLE.md (this folder): every line of `/about/guide` measured on the running page at 1,440 and 390 (120 rows: 14
   kept, 90 rewritten, 13 gone, 3 held); the letters measured (nothing under the floor, part 2); the second pen read and
   answered (part 6). Pushed with this STATE, before the build.

## Next
2. THE BUILD, pushed upon the table: `src/components/HowToUse.jsx`, `src/components/howto/HandbookVoiced.jsx`, the
   Guide's four headings in `src/lib/aboutMapping.js`, the Guide's key in `src/lib/seo.js`; the guard
   `tests/lint/guideControls.guard.test.js` with its register `tests/lint/guideControls.register.json` (10 rows); X-12 2 (j): the custom content link reads "Custom content"; the
   pins moved with their strings (listed below once pushed).

## Reds on the base, before any change of mine (TO FIX AFTERWARDS, not mine)
Of the 32 test files that read the Guide or its manifest, four were red on the base, and are red with the same messages
on my tree: `tests/design/deepCraftKillList.test.js` (2: rgbaLiterals 123 and tintedCallouts 138, the ceilings not
lowered), `tests/components/phoneChromeFloor.census.test.js` (4), `tests/lint/rawButtonBaseline.test.js` (2),
`tests/lint/sourceCitationIntegrity.walker.test.js` (2). `tests/lint/appVoice.walker.test.js` green on the base and on
my tree.

## For the chair
- HELD rows 34 (the PDF's purchase clause in step 8), 98 (the sharing entry, the share panel's own sentences), 111
  (what a code does at checkout): each drafted, none built beyond its ruled part.
- Rows that are another's: part 3 of the table (the header, the footer, the scroll controls, a settlement's page's
  controls; "Link a Neighbouring Settlement" and "Edit Names" keep their capitals and British spelling on that page).
- Second pen mark 20: whether linking settlements needs Cartographer is not proved from the code I read; rows 44 and 65
  stand as they stood.
- Left the Guide by the unit's file (d), not moved by me: "Why it works this way" (both registers), the food paragraph
  (row 38), the six questions of the Account FAQ (row 120: its keys hold "Export to gallery", "Narrative Refinement"
  and "tier", out by the one list: the Account's to cure).
- Part 4: the sections behind the Realm's and custom content's doors, unchanged.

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
2. If the build's commit is not on the lane: the table is the order. Build every REWRITTEN and GONE row in the files of
   "Next", move each red pin with its string (never delete one), run the 32 Guide test files and the guard by name
   (`grep -rlE "HowToUse|howto/|about/guide|aboutMapping" tests`), the app-voice walker, then `npm run check:tail` once.
3. Push by `git push origin HEAD:refs/heads/lane/strict-i-2026-12-16`, the hook's gates; then the close line
   `STRICT I 1 BUILT <sha>` to the chair.
4. When the chair sends the fifth merge's sha: merge it into the lane before building further, rerun the guard, and take
   out every register row whose word now stands in its file.
