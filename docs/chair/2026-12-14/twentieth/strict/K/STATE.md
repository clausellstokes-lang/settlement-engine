# STRICT K 1: STATE (the import of campaign notes, its reconciliation, the regional system)

Seat: STRICT K 1, a builder of the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK). Lane:
`lane/strict-k-2026-12-16`, made at `e2410d99dbb0910b61603e7bc9a3ba617e631f51` (THE FIFTH MERGE). Seated 2026-12-16;
the seating message stands in `docs/chair/2026-12-15/twenty-first/seats/` on the record. Start file
`docs/chair/2026-12-14/twentieth/prompts/STRICT-F-LIBRARY.txt` (sha256 c3b78f95...f91, matched) with
`START-STRICT-PASS.txt` beside it; the brief is part 3 of STRICT F 1's table at `fe2cf189`.

## Where it stands

1. THE TABLE: `TABLE.md` beside this file, 166 rows, second pen answered (part 4). Pushed alone first at
   `6b5d70527e01aad195cef40d1b708a83832d2639`; the chair told by message.
2. THE BUILD: every KEPT, REWRITTEN and GONE row at `d32da082a4752a0ae018db7230de0c358bd74905`. Then the 28 HELD rows,
   ruled by the chair by message, built as ruled in the next commit; row 160's visibility kept as it stands.

## Base figures (run once on the base, by name, 2026-12-16 06:50 UTC)

`tests/components/campaignImportPanel.test.jsx`, `tests/ui/regionalGraphSummaryDiscoverToggle.test.jsx`,
`tests/ui/regionalGraphSummaryNoAdvance.test.jsx`, `tests/lib/importReconciliation.test.js`, `tests/copy/proseLeak.test.js`,
`tests/lint/appVoice.walker.test.js`: green. `tests/lint/proseNumerics.test.js`: 2 RED ON THE BASE, NOT MINE (other
lanes' line moves in its baseline; live total 182 over its ceiling 181, floatInterpolation 124 over 123). TO FIX
AFTERWARDS. After the build it holds exactly those two reds; my files' rows match the live tree.

## Moves of pins (section H), old beside new, for the signing

| file | old | new |
|---|---|---|
| campaignImportPanel.test.jsx | dialog name /bring your campaign/i | 'Import notes' |
| campaignImportPanel.test.jsx | /Nothing is written until you say so/i | /Nothing changes until you say so/i |
| campaignImportPanel.test.jsx | label /Your campaign notes/i | /^Campaign notes$/ |
| campaignImportPanel.test.jsx | /joined your chronicle/i | /added to the chronicle, marked as from your table/i |
| campaignImportPanel.test.jsx | button /reconcile a SettlementForge export/i (x3) | 'Add settlements' |
| campaignImportPanel.test.jsx | label /SettlementForge export file/i (x3) | /^Export file$/ |
| campaignImportPanel.test.jsx | label /Decision for .../i (x3) | /Choice for .../i |
| campaignImportPanel.test.jsx | button /Preview exact changes/i | /^Preview changes$/ |
| campaignImportPanel.test.jsx | getByText /No changes have been written yet/i | queryByText(...) null, and heading 'Changes to apply' present |
| campaignImportPanel.test.jsx | /Applying a reconciliation is not available/i | /These changes cannot be applied\./i |
| campaignImportPanel.test.jsx | button /Apply this reconciliation/i | /^Apply changes$/ |
| campaignImportPanel.test.jsx | /Reconciliation applied/i (x2) | /^Changes applied$/ |
| campaignImportPanel.test.jsx | /Reconciliation needs attention/i | /^Some changes were not applied or could not be checked$/ |
| campaignImportPanel.test.jsx | button /Check 1 durable outcome/i | /Check 1 unconfirmed change/i |
| regionalGraphSummaryDiscoverToggle.test.jsx | button name 'Discover'; title 'Hide discovered channels' / 'Discover regional channels' | name /^(?:Suggest links|Hide suggestions)$/; its text 'Hide suggestions' / 'Suggest links'; no title |
| regionalGraphSummaryNoAdvance.test.jsx | button /Delayed: matures in 2 ticks/; text /· matures in 2 ticks/ | 'Delayed: ready in 2 weeks'; /· ready in 2 weeks/; and no "tick" or "advance the realm" |

THE HELD ROWS, built as ruled (their lines in `TABLE.md`), moved these pins in their own commit:

| file | old | new |
|---|---|---|
| campaignImportPanel.test.jsx | /file is reviewed locally first/i (x2) | /^The file is read on this device\.$/ |
| campaignImportPanel.test.jsx | /bounded private recovery record/i | /Your choices and their results are kept on this device/i |
| tests/lib/importReconciliation.test.js | the two dropped custom-content records told apart by their messages (/living-content roster/, /custom-content provenance/), and every message /carries no content archive/ | the two messages pinned in order, 'the record of which custom content appears in it.' and 'the list of custom content in play when it was forged.', and two different (row 110's last form); the two also told apart by their issue ids' record index (0 provenance, 1 roster), each pushed only when its own field is present. PLANTED: the roster's report taken out, the case red (1 against 2); restored, sha256 equal. A second plant gave both one sentence: red; restored, sha256 equal. Not weakened: the count of 2, the unique ids and the persisted entry's two absences stand above it. |

## SIGNED BY THE SEAT (N-96)

- `RegionalGraphSummary.jsx`: its "prose-leak-allowance: tick 2" header struck with the two counters it allowed (rows
  148, 149); `tests/copy/proseLeak.test.js` requires it (an allowance may not outlive its sites). Its register's
  ceilings are "at most" and are left.
- `tests/lint/.prose-numerics-baseline.json`: eight rows of my two regional files re-addressed (Viewer 125 to 146 x2,
  148 to 169 x2; Summary 177 to 174 x4, 216 to 213 x2), path, category and snippet byte for byte; the two
  `RegionalCausalChainViewer.jsx` "wave" rows cured out; none added. The reviewed ceilings (181, floatInterpolation 123)
  are left: they are "at most", the base is already over them, and lowering them is the joiner's with the base's red.
- A choice between two honest readings: the shared icon button's printed word given as "Apply all", "Ignore all" and
  "Details" where its first word would read alike (rows 140, 141, 158).

## FOR THE OWNER'S SIGNING

None: no size, no ink, no golden, no stored figure.

## TO FIX AFTERWARDS (reds not mine)

`npm run check:tail` (07:01 UTC, on the build's tree): stops at its third step, `validate:packets`, on
`src/components/settlement/VersionsTab.jsx` (DA-A4) and `src/components/primitives/BottomSheet.jsx` (EM-D0c), files not
mine; the same stop STRICT A 1 found on its base (X-11 point 2 (f)). The steps after it were not reached by that run;
the push hook's own gates ran on the push.

`tests/lint/proseNumerics.test.js`: "path + line + category + snippet debt exactly matches the committed baseline" and "a
regenerated exact baseline cannot make an executed +1 leak green", red on the base.

## RESUME PLAN (for a successor on another account, alone)

1. `git fetch origin lane/strict-k-2026-12-16` and stand at its tip; read COMMON (twentieth and twenty-first), the
   seating message in `docs/chair/2026-12-15/twenty-first/seats/`, the start files, then this file and `TABLE.md`.
2. If the HELD rows' commit is on the lane (the table's rows read "HELD, BUILT AS RULED"): the unit is whole; send the
   close line. If only the build's commit is: the HELD rows' lines as built stand in `TABLE.md`; build them, moving the
   pins listed above.
3. If only the table's commit is on the lane: build every non-HELD row of `TABLE.md` (its "As it will stand"), move the
   pins listed above, re-address `.prose-numerics-baseline.json` for the two regional files, run the named tests and
   `npm run check:tail`, push by `git push origin HEAD:refs/heads/lane/strict-k-2026-12-16`.
4. Close line: `STRICT K 1 BUILT <sha>`.
