# DOORS 20 — STATE (lane `lane/doors-cures-b-2026-12-08`, base 42626583b7)

THE GUARANTEE (the start file's): while custom content is closed, a town shows only what its own record
holds. Nothing of the account's library is added to what a town shows, on any page, search or export.
The closed door is asked of the registry (`src/lib/underDevelopment.js`), through the helper
`customContentMayDraw` (`src/lib/customContentDraw.js`), never of a flag of this lane's own.

STATE LINE: base `git rev-parse HEAD` = 42626583b7535db1098c9b16f2c7da27aa54f4ef (as the seating prompt
gives). Part 0 written 2026-12-08 19:00 UTC, before any change to the product. The particulars the
reader sent the chair stay in the chair's private file; this file says what is guaranteed.

## PART 0 — MEASURED (CONFIRMED by reading the tree at the base; walkers run green at the base)

### (a) Every join, by family

The library holds twelve families (`src/store/customContentSlice.js`, `EMPTY`): institutions, services,
resources, stressors, tradeGoods, deities, factions, traditions, supplyChains, tradeRoutes, powerPresets,
defensePresets.

| family | joins what a town shows after its making? | the function that joins | where the library is read |
|---|---|---|---|
| traditions | YES | `src/domain/traditions/shownTraditions.js` (`shownTraditionsOf`, `descriptionSetOf`) through `customFounding.js :: mergeCustomFoundingTraditions`; the voices plan (`src/domain/voices/voicePlan.js`, `cardsOf.js`); the dossier search (`src/domain/dossier/dossierSearch.js`); the printed rites and quotes (`src/utils/generateSettlementPDF.js`) | eight inline reads of the store's `customContent.traditions`, listed below |
| deities | NO display join. The pickers that offer the library to a town (the deity panel, the composer's field, Create's patron) are DRAW readers and already ask the door (the readers' walker holds it) | — | — |
| the other ten | NO. No page, search or export outside the closed page reads them for a town | — | — |

The eight reads of the traditions family (every join of the family passes through one of them):

| # | file (line at base) | shows | how it reads |
|---|---|---|---|
| 1 | `src/components/new/tabs/TraditionsTab.jsx` (156) | the Traditions tab | `useStore(s => s.customContent?.traditions)` |
| 2 | `src/components/session/SessionMode.jsx` (196) | the table view and its voices | `useStore(s => s.customContent?.traditions)` |
| 3 | `src/components/settlements/SettlementCard.jsx` (120) | a saved town's printed export | `useStore(state => state.customContent?.traditions)` |
| 4 | `src/components/dossier/DossierSearchBar.jsx` (38) | search over a town | `useStore((s) => s.customContent?.traditions)` |
| 5 | `src/components/dossier/DossierSearchResults.jsx` (197) | search results over a town | `useStore((s) => s.customContent?.traditions)` |
| 6 | `src/components/generate/ExportDraftButton.jsx` (72) | a draft's printed export | `s.customContent?.traditions ?? null` (a `getState()` read) |
| 7 | `src/components/OutputContainer.jsx` (452) | the town page's voices | `useStore(s => s.customContent?.traditions)` |
| 8 | `src/components/SettlementDetail.jsx` (438) | the town page's printed export | `liveStore.customContent?.traditions ?? null` (`liveStore = useStore.getState()`) |

Row 8 is CONFIRMED as an eighth site of the same read. The readers' walker does not see it today
(its pattern names the receivers `s`, `st`, `state`, `get()`, `getState()`, not `liveStore`), which is
why its register lists seven DISPLAY rows of this family and not eight. `src/pdf` holds no read of the
library; `src/components/primitives/CardVoice.jsx` takes the traditions from the context rows 2 and 7
provide. The other caller of the PDF (`SingleDossierSuccessPage.jsx`) passes no traditions.

### (b) The seam

ONE selector of the store's state, beside the helper, in the helper's own file
`src/lib/customContentDraw.js`: `shownCustomTraditions(state)` answers `state.customContent?.traditions`
while the door is open, and while it is closed a module-level frozen empty array: what an account
whose library holds none gives today (`EMPTY.traditions`, `Object.freeze([])`, before a load; `[]`
after one), and `mergeCustomFoundingTraditions` returns the record's own set unchanged for an empty
list. One stable value, so a component selecting it never re-renders on it.

WHY THAT FILE: it is the doors' sites walker's named helper (`DRAW_HELPER`, exempt by name), so a
selector there that asks `customContentMayDraw()` adds no row to a door table (a new store file that
asked would need a row in `tests/helpers/doorSites/customContent.js`, a file DOORS 19's lane changes);
it stays a leaf (no import added); and the one question and its one display answer sit side by side.

Each of the eight sites then reads through the selector: one equal substitution a site, and the
import line the substitution needs. Files changed in the product: 9 (8 sites + the helper's file).
Nothing under `src/domain` or `src/pdf` changes. DOORS 19's lane (`lane/doors-cures-2026-12-08`)
changes none of the nine.

### (c) What changes for a town already made

A town's record holds its traditions in one of two ways: a lit mirror (`settlement.traditions`), or
none, in which case what is shown is the founding set derived from the record itself. The record
holds nothing of the library's traditions in either case. While the door is closed, a town without
a mirror shows the founding set its record gives and nothing more, on all eight surfaces; the
library's traditions it showed only through the join it shows no longer. Its record is not touched,
and with the door opened it shows them again. A town with a lit mirror: the set the tab shows is the
mirror (`shownTraditions.js`), and the print adds the library's rites only where there is no mirror
(`src/pdf/sections/Traditions.jsx`, line 68), so for it the change is nil on those surfaces (read,
CONFIRMED); whether the voices' plan joins the library beside a mirror is UNVERIFIED, and either way it
is cut by the same seam. Every town the generator makes today carries no mirror.

### (d) The pins (figures at base)

- The readers' walker `tests/store/customContentReaders.walker.test.js`: 5 tests green at base;
  register DRAW 6, DISPLAY 9, CLOSED 16, MEASURED 9 (40 rows). After the cure, as predicted: rows 1–7
  are no longer readers (each file's only read is the substituted line), so their seven DISPLAY rows
  go stale; the helper's file becomes a reader that asks: one DRAW row. Predicted DRAW 7, DISPLAY 2,
  CLOSED 16, MEASURED 9 (34 rows). Moved only by the walker's own red, in its own commit.
- The doors' sites walker `tests/components/doorSites.walker.test.js`: 4 tests green at base; does
  not move (no site calls `customContentMayDraw(` itself; the helper's file is exempt by name).
- Every existing test that reads one of the nine files: 123 test files under `tests/` by a name
  search (per file at base: TraditionsTab 20, SessionMode 22, SettlementCard 19, DossierSearchBar 3,
  DossierSearchResults 8, ExportDraftButton 8, OutputContainer 62, SettlementDetail 28,
  customContentDraw 9, overlapping); plus non-test readers: `e2e/flow-d-export.spec.js`,
  `scripts/.observed-shape-readers-baseline.json` (its source-tree manifest records each file's hash:
  the hashes of the nine files move; named for the joiner, not re-recorded here),
  `scripts/.raw-button-baseline.json`, `scripts/hazard-registry.json`, `scripts/lib/style-law-scan.mjs`,
  `scripts/mutation-coverage-manifest.json`, three census renderers and one soak harness under
  `scripts/`. The list is in `tools/pins.txt`.

## PART 1 — BUILT (64608819b the cure and its test; bf43fe8b9 the register; 6ce5f80dc the anchor)

- The selector `shownCustomTraditions` in `src/lib/customContentDraw.js`; the eight sites read through it
  (each: the inline read replaced, and the import appended to the line that imports `useStore`, so no
  file's line count moves).
- RED FIRST (CONFIRMED): `tests/components/doorsCuresShownTraditions.test.jsx` at the base: 5 red
  (the closed tab shows the library's tradition; the closed draft export is handed the library; the
  selector absent twice; the census finds the eight sites), 3 green (the registry closed; both opened
  arms). At the tip: 8 of 8 green.
- The readers' walker reds at the tip exactly as part 0 (d) predicted (one unknown reader, the
  helper's file; seven stale DISPLAY rows), and its register moved by that red in its own commit:
  DRAW 6→7, DISPLAY 9→2, CLOSED 16, MEASURED 9. The doors' sites walker: 4 of 4, unmoved.
- THE PINNED TESTS (the 119 test files of `tools/pins.txt`, four runs, a JSON report; CONFIRMED):
  20 red tests in 16 files at the tip before the re-casts.
  - SIX FILES RED AT THE BASE TOO, the failure detail identical at both trees (not this lane's; named
    for the joiner): `tests/docs/docCounts.test.js`, `tests/components/dossierPhoneFloorAllViews.test.jsx`,
    `tests/components/phoneChromeFloor.census.test.js`, `tests/components/silentFamilyRenders.test.jsx`,
    `tests/lint/observedShapeReaders.walker.test.js`, `tests/lint/proseNumerics.test.js`.
  - TEN FILES that pin the library's traditions on a town's pages with the door at its real state:
    RE-CAST by the shared helper to the opened custom content door (the rule of a re-cast, W-126; the
    precedent 28a86f5fe), every assertion held, 36 of 36 green on the base and on the tip (49a4a1dc2):
    cardVoiceSessionPlan, customRiteNoInventedSeason, exportDraftButton, sessionModeCustomRites,
    traditionsTabCustomMerge, voicesFollowRiteEdit, voicesShareSilent (under tests/components);
    frozenExportNoLiveRites, frozenExportRightsFloor, settlementDetailPdfThreading (under tests/ui).
    Two arms of the last group pin `customTraditions: null` for a mocked store with no library key;
    closed, the tip hands the frozen empty list, which is what the real store holds for an account
    with none (`loadAll` fills every family with `[]`), and the print is the same for both (no rites).
- THE PLANT (CONFIRMED): `ExportDraftButton.jsx` back to its inline read: the closed export arm and
  the census red; restored, sha256 equal (e19f7306…).
- THE DOORS' TESTS (every test file naming the registry, 58 files): 413 of 413 green at the tip.
- `node scripts/check-domain-strict.mjs`: exit 0. No file under `src/domain` or `src/pdf` changed.
- THE ANCHOR WALKER (`tests/lint/negativeAssertionAnchor.walker.test.js`): green at base and tip (the
  new negative is anchored). THE SOVEREIGNTY WALKER (`tests/lint/sovereigntyLightingContract.walker.test.js`):
  one arm red at BOTH, the estate's file count, recorded 3996: base 4159, tip 4160 (the new test file).
  Not re-recorded: the chair's.
- Not done: an end-to-end spec with the e2e helper; the opened arm is held by the shared unit double.

## CLOSE

DOORS 20 BUILT. Nothing left in this unit. The joiner's runs: the whole directories, once.
