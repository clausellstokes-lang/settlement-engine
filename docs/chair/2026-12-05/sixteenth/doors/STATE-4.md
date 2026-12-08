# DOORS 4 — the draw (STATE)

Seat: DOORS 4, a builder of the sixteenth chair. Branch: `lane/doors-draw-2026-12-06`.
Parent HEAD: `1cdf61283be4c006ddfda19b86e7abfecc80a4c4` (the doors lane at 1cdf61283be4, confirmed). Opened: 2026-12-06 21:45 UTC.
Plants: C-1 onward. Sites table: `tests/helpers/doorSites/customContent.js`.

## Progress (written 2026-12-06 22:14 UTC)

### PART 1 — BUILT (helper and path A)
- Helper `src/lib/customContentDraw.js :: customContentMayDraw` (asks only `doorClosed(DOOR.CUSTOM_CONTENT)`).
- Path A `src/store/settlementContentRuntime.js :: settlementContentRuntimeOptions`: while closed, the switch on or unset answers DEEP-EQUAL to the answer for an account holding nothing (vanilla stamp included; campaign pins and account environments draw nothing); the switch off answers as today (nothing drawn, no stamp). DEVIATION from the brief, measured: closing the switch-off state onto the vanilla stamp moved the pin `engineServiceStoreParity` "custom content turned off — neither side stamps" at its line 113 (CONFIRMED); the switch-off answer is kept so the edge mirror reads the same rule. Deep-equal, not key order: the empty buckets' key order differs from the store's (`customContentEmpty.js` order).
- `settlementGenerateAction.js`: a stored patron, cult list or snapshot is not given to a new town (first birth or whole-town re-roll) while closed; the stored config is untouched. The analytics field `custom_content_active` now reports a draw (false while closed) rather than the switch.
- Tests: `tests/store/customContentDrawRuntime.test.js` (74: 36 states closed, 36 opened against the parent's function line for line), `tests/store/customContentDrawRemote.test.js` (4: the request the store builds, first birth and re-roll, names nothing for the service while closed; names `customContent, contentTunables, contentEnvironment` opened; the stored patron).
- Plants (each red, restored by sha256, CONFIRMED): C-1 path A ignores the door (32 red; and the remote closed arm 1 red); C-2 the helper answers yes (34 red); C-3 the stored patron rides (1 red); C-4 path E's store entries ignore the door (2 red).
- The four pins: parent 1cdf6128 and tip both 7 red of 11 in the two test files, the SAME seven by name (stale committed bundle); fixture and `supabase/**` untouched.
- `tests/store` whole: 199/200 files, 1683/1684 (the one red was this lane's own test at an intermediate state, cured since); the 21 files naming the changed store modules re-run at the tip: 4 re-cast (below), then green.

### PART 2 — BUILT IN PART (rows 9, 10, 11, 12, 13, 14, 15, 16; path E's store entries)
- 12 ConfigurationPanel switch withheld. 9 PlaceInRegionCard teaser + Upgrade withheld while D1 or D2 is closed (the card renders nothing for that member). 11 the deity picker and its line withheld; the footer names no stored patron. 10 the sentence names the Library (old/new in the final message). 13/14 EventComposerDeityField withheld; `canStageDeityEvent` stages no assign while closed (removal still stages). 15/16 DeityAssignmentPanel: picker, empty state and upgrade lines withheld; what the town carries shows with its remove controls. Path E store: `setPrimaryDeityImpl` / `imposeCultImpl` give no deity while closed; clearing still dispatches (`tests/store/customContentDrawEntries.test.js`, 4).
- Re-cast (opened by the shared helper, every assertion held): `tests/store/customContentTunablesRuntime.test.js`, `activeCustomContentContext.test.js`, `deityRefCollision.test.js`, `deityRestoreFromWorld.test.js`, `deityWriteGate.test.js`.
- NOT RUN: tests/components, tests/ui, tests/lint, tests/security, type and lint checks beyond the push hook, the build. Component re-casts for the UI rows are NOT made (likely: placeInRegionCard, launchLock.upsells, deityAssignmentPanel, deityClearCultsControl, deityPanelManifestParity, deityRestoreFromWorldPanel).

### LEFT (context limit reached)
Part 2 row 17 (EventComposerTargetField sentence; EventComposer's library offers); component re-casts and their gates; Part 3 (readers' walker); Part 4 (measures B, C, D); the sites walker test over `tests/helpers/doorSites/customContent.js`.
