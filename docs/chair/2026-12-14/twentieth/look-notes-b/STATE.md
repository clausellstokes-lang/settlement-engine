# LOOK NOTES B 1: STATE (lane `lane/look-notes-b-2026-12-15`)

Written 02:41 UTC on 2026-12-15; unit 2 added 02:49 UTC (clock read by `date -u`). Seat: LOOK NOTES B 1, a builder of the twentieth chair, SECURITY
CLASS BY GUARANTEE. Start file: `docs/chair/2026-12-14/twentieth/prompts/START-LOOK-NOTES-B-1.txt` on the chair's record
at `62fdf36c24518f3e22b99a3bfc8adfe0692ec205` (sha256 `08a85905...a2bf2`, matched), by pointer to
`START-LOOK-NOTES-1.txt` (its unit 1, the notes' own tab, is NOT this lane's) and `LOOK-ALL-COMMON.txt` (its point I.3
replaced by T-32 point 3).

## UNITS

| # | Unit | State |
|---|------|-------|
| 1 | The base | DONE (this push) |
| 2 | The Chronicle (`src/components/new/tabs/ChronicleTab.jsx`) rebuilt in place | DONE (pushed with this STATE) |
| 3 | Its pictures (at most four, new form only, site faces) and its table in `OLD-NEW.md` | DONE (pushed with this STATE) |
| 4 | Versions (`src/components/settlement/VersionsTab.jsx`), the maker's alone | not begun |
| 5 | Section heads' addresses (T-34 point 3 (e) with T-36 point 7 (d)) | not begun |
| 6 | The close | not begun |

## THE BASE (unit 1)

- Branch made at `f6977b10a6c54f15faf19f79d9c02c151ca69727` (the fifth join's tip, batch one, merges 52 to 56, and its
  STATE), read by name at seating and again at 02:33 UTC: unchanged. `npm ci`: exit 0.
- THE THREE GATES (the lane hook's): `typecheck:ratchet` exit 0; `typecheck:domain:strict` exit 0; `lint` exit 0.
- THE NAMED TESTS, 30 files run by name at the base: 7 files red (10 cases), 21 green, 2 skipped whole by their own
  conditions (18 cases skipped in all); 212 cases green.

### Files that name or mount the Chronicle

| File | Under security | Base |
|------|----------------|------|
| `tests/security/veilMarksOnPlayersPage.test.jsx` (imports the tab) | yes | 20 of 20 green |
| `tests/security/capturedHiddenPowerIds.pglite.test.jsx` (mounts it through the public page) | yes | 8 of 8 green |
| `tests/security/houseChosenClausesOnPlayersPage.test.jsx` (names its route as no players' tab) | yes | 15 of 15 green |
| `tests/security/playerFilesAtRest.test.js` (its census reads the tabs' directory) | yes | 8 of 9; 1 red: (f) the census with its count pin |
| `tests/components/publicChronicleTab.test.jsx` | no | 7 of 7 green |
| `tests/design/dossierDeviceCeilings.test.jsx` | no | 1 of 2; 1 red: no cell rose above |
| `tests/design/organicSampleTowns.test.jsx` | no | 2 of 2 green |
| `tests/design/deepCraftKillList.test.js` | no | 2 of 4; 2 red: borderRadius, boxShadow |
| `tests/lint/negativeAssertionAnchor.walker.test.js` | no | 8 of 9; 1 red: no new un-anchored negative |
| `tests/components/dossierPhoneFloorAllViews.test.jsx` | no | 0 of 2; 2 red (a tab's wait times out) |
| `tests/lint/lucideTotality.test.js` (names the map's chain part) | no | 12 of 12 green |

### Files that name or mount Versions

| File | Under security | Base |
|------|----------------|------|
| none under `tests/security` names the tab's path; `houseChosenClausesOnPlayersPage` names its route as no players' tab | yes | (above) |
| `tests/ui/versionsMount.test.jsx` | no | 28 of 28 green |
| `tests/components/versionsTab.test.jsx` | no | 14 of 14 green |
| `tests/components/versionsTab.test.js` | no | 6 of 6 green |
| `tests/components/versionsTabPitchHonesty.test.js` | no | 5 of 5 green |
| `tests/components/versionDiffView.test.jsx` | no | 10 of 11; 1 red: refuses rather than half-renders |
| `tests/components/receiptPrintsNoSeed.test.jsx` | no | 3 of 3 green |
| `tests/components/viabilityTabAdjudication.test.jsx` | no | 7 of 7 green |
| `tests/build/factionRenameDoorLazy.test.js`, `versionDiffLazy.test.js` | no | skipped whole (no build output) |
| `tests/build/gatheredAdjudicationLazy.test.js`, `heraldRegisterDoorsLazy.test.js`, `heraldWanderersLazy.test.js` | no | green, their build arms skipped |
| `tests/lint/copyCorruption.test.js`, `errorCopyBaseline.test.js`, `premiumGateSingleSource.test.js`, `rawColorLiteral.test.js` | no | green |
| `tests/lint/nameListColumns.walker.test.js` | no | 4 of 6; 2 red: totality, no stale rulings |
| `tests/pdf/generationContractsViewModel.test.jsx`, `recordBatteryReceiptOnly.test.jsx` | no | green |

The ten base reds are the base's own: no file of this lane is changed yet. Each is run again by name after each surface
and compared case by case.

## UNIT 2, THE CHRONICLE

- THE MEASURE. The tab is handed its entries by `OutputContainer.jsx :: collectChronicle` and has no face prop of its
  own. The maker's page (the live editor and the saved page) hands it the save's own log (authored and party rows) and the
  world rows with THE NEWS ADDRESS LAW's address block; the maker's player view hands it the same; a public or shared page
  hands it the projected public chronicle (no save entry); the players' link serves no chronicle. Each row prints its day
  ("Day N"), its title, its source word (Party, Edit or World, with its hover words), its summary, and on a world row the
  subject's linked chain, "Affects" with the settlements, and "Because" with the reason. Empty, it prints "No chronicle
  yet.". It prints no section head (chair ruling R6), so unit 5 owes it nothing.
- SHARED PARTS. The old tab mounted the map's `AddressChain` and `AffectedSettlements`
  (`src/components/map/AddressChain.jsx`), which the map mounts too. The file is left as it is; the Chronicle draws the
  same block from the kit (a comma line of the same live links, `RealmEntityLink`, in the look's link form), through the
  parts' own two reads carried unchanged into `chronicleView.js`.
- THE FORM. A kit page (`Surface`, `.lk-page`); each row the kit's `Entry`: the day in the margin key, the title the
  entry's name, the source the clerk's word, the summary beneath, the address lines as the kit's comma lines. The lane's
  own sheet `src/styles/organicChronicle.css` (prefix `.lk-chronicle-`, no colour of its own) carries the annals' key, the
  empty line, and the chain's mark (drawn by the sheet, never printed). Every derivation moved unchanged into
  `src/components/new/tabs/chronicleView.js`.
- RED FIRST. `tests/ui/chronicleLookMount.test.jsx` (new): the maker's page with a world row and its whole address, a
  reader's page, the empty chronicle. Red 3 of 3 on the base; green 3 of 3 after. ONE PLANT (an inline left edge put
  back on a row's summary) reddened 2 of 3; out, the file's sha256 equal
  (`4e87655d...0f0` before and after; the import line was then trimmed of one unused name).
- THE NAMED TESTS AFTER, security first: `veilMarksOnPlayersPage` 20 of 20, `capturedHiddenPowerIds.pglite` 8 of 8,
  `houseChosenClausesOnPlayersPage` 15 of 15, `playerFilesAtRest` 8 of 9 (the base's own (f) red, the same). NO LINE
  UNDER `tests/security` CHANGED. The other named files: every red is the base's own, case for case, with two moves of
  this unit's own: the census walker's two new sites given their verdicts (below), and four device ceilings that FELL
  (below). Also run: `boundBookSubstrate`, `organicVars`, `organicSamples` (1 red, the base's own: the frozen dossier
  sample's motion rule, not touched here), `shippedAssetLicence`, `rawColorLiteral` (the exact count of raw colours
  unchanged: the old tab drew its inks through tokens), `lucideTotality`.
- NO WORD CHANGED, ADDED OR CUT. Every word the old tab printed, the new prints, in the old order: the day, the title, the
  source word, the summary, the chain, "Affects", "Because". The source's hover words stay on the word.

## FOR THE OWNER
- The Chronicle in the new look: four pictures of the new form and the table of what the old one did that the new one
  does not, in `OLD-NEW.md` beside this file.

## FOR THE JOINER
| File | What |
|------|------|
| `src/components/new/tabs/ChronicleTab.jsx` | rebuilt in place, the default export and its one prop unchanged |
| `src/components/new/tabs/chronicleView.js` | new: the tab's reads, moved unchanged |
| `src/styles/organicChronicle.css` | new: the tab's own sheet, imported by the tab's lazy chunk alone |
| `tests/ui/chronicleLookMount.test.jsx` | new: the mount guard |
| `tests/lint/nameListColumns.walker.test.js` | two rows of this lane's own (ChronicleTab.jsx `entries`, `chain`) |
| `src/components/map/AddressChain.jsx` | NOT CHANGED: a shared part the map mounts; the Chronicle no longer mounts it |

## FOR THE READER
- THE CHRONICLE on a reader's page reads only the entries it is handed, the same fields as the old tab: a row's `id` (its
  anchor), `relativeLabel`, `title`, `partyCaused`, `source`, `summary`, and `address.subject`,
  `address.affectedSettlementIds`, `address.affectedSettlements`, `address.reason`; and the realm's entity web from its
  context (`useRealmEntities().web`), which the old tab read through the map's parts. No other field, no raw id printed.

## SIGNED BY THE SEAT (N-96)
| File | Old | New | Cause |
|------|-----|-----|-------|
| `tests/lint/nameListColumns.walker.test.js` | no row for `ChronicleTab.jsx :: entries`, `:: chain` | a verdict each (card; inline-run) | two list sites this unit's own rebuild draws |
| `tests/ui/chronicleLookMount.test.jsx` | none | the guard's box check excepts the live realm link (a bare button whose own edge and ground are none), as History's guard excepts the voice | a test's form, COMMON 16 (b) |

## FOR THE ONE SIGNING
- `tests/design/dossierDeviceCeilings.test.jsx`: four cells FELL, not taken again (T-24 point 5 (c)): look-city and
  look-thorp, owner and players stamped at rest, chronicle: sizes shifted [13] to [base].

## DIFFERENCES FROM THE MOCK (the Notes sample's annals, `samples/look/LookNotes.jsx`; T-32 point 4 (f)), nothing changed for any
1. The mock prints the head "Chronicle" over the annals; the live tab prints none (chair ruling R6: no title under a tab
   already named Chronicle).
2. The mock's empty line sits in the annals' body column, the margin beside it held open; the live empty line is the
   page's own italic line, as History's empty line.
3. One tab of the Notes group at a time (ruled before this seat began).

## NOT BUILT, BY NAME
Units 4 to 6.

## RESUME PLAN (for a successor on another account, alone)
1. Read on the chair's record (`git fetch origin +refs/heads/lane/chair-2026-11-08:refs/remotes/origin/lane/chair-2026-11-08`):
   `docs/chair/2026-12-14/twentieth/COMMON-TWENTIETH.md`, `prompts/LOOK-ALL-COMMON.txt`, `prompts/START-LOOK-NOTES-1.txt`,
   `prompts/START-LOOK-NOTES-B-1.txt`, and in `CHAIR-HANDOFF-TWENTIETH.md` T-19, T-21, T-24 point 5, T-25 points 2 and 3,
   T-31 points 1 and 6, T-32 points 3 and 4, T-34 point 3 (e), T-36 point 7 (d), T-37 and every later entry naming this
   seat or lane.
2. `git fetch origin lane/look-notes-b-2026-12-15`, check out its tip, `npm ci`. The base figures above are yours (COMMON
   point 16 (d)) if the tip is this file's commit or a later one of this lane.
3. Go on from the first unit the table above marks not begun. THE PICTURE HARNESS (scratch, never committed): a
   directory outside the repository holding `index.html`, a `main.jsx` that imports the tree's `src/index.css`,
   `styles/a11y.css`, `styles/organic.css`, `styles/organicVars.css`, calls `emitCssTokens()` and mounts the tab (rows
   built by `collectChronicle`, a `RealmEntityContext` with a small hand web), a `vite.config.mjs` merging the tree's
   `vite.config.js` with `root`, `publicDir` the tree's `public`, `cacheDir`, the alias `@repo` to the tree and
   `server.fs.strict` false; `node_modules` a link to the tree's. A Playwright script shoots at 1366 and 390, scale 2,
   full page, after `document.fonts.ready`, saving only when the faces it uses are loaded by name.
