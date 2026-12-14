# SITE-DEFECTS D — STATE

Seat: SITE-DEFECTS D, a builder seat of the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3).
Branch: `lane/site-defects-d-2026-12-08`. Base: the words lane A, `lane/words-build-a-2026-12-08` at
`41a47510404003d4bf2274b4a0247ec6efd3c369` (`git rev-parse HEAD` at the start: that sha).
Unit: **P39 only** (by the seating prompt; P40 is not this seat's, the Account page is untouched and unmeasured).

## STATE (2026-12-08T19:08Z): P39 BUILT

Measure pushed at `0abe18a5b47e9a0228212dd4bf7b88ed0900fec8`; the cure is the commit headed `SITE-DEFECTS D BUILT`.

### Measure (CONFIRMED by reading at the base, and by execution where said)

1. **How New decides "unsaved"** (`src/components/GenerateWizard.jsx`, `requestExit`):
   `settlement && !activeSaveId && authTier !== 'anon'` sets `pendingExit` to the kind and returns; otherwise
   `doExit(kind)` at once. New is `requestExit('new')`, Back is `requestExit('back')`. `doExit` clears
   `pendingExit`, calls `clearSettlement()`, hides the output, and for `'new'` sets the mode to null and the step to 0.
2. **The question**: one `ConfirmDialog`, `open={!!pendingExit}`, title "Leave this draft?", its body, confirm label
   `pendingExit === 'new' ? 'Discard and start new' : 'Discard and go back'`, Cancel (the primitive's default label),
   `onConfirm={() => doExit(pendingExit)}`, `onCancel={() => setPendingExit(null)}`. It is mounted ONLY inside the
   branch `settlement && showOutput && !pipelineRevealActive`.
3. **The defect** (CONFIRMED by execution, the red test below): in the branch `settlement && !showOutput`, the
   `ModeSelector` under "Or start a new settlement" calls `clearSettlement()`, `setWizardMode(newMode)`,
   `setWizardStep(0)`, `setShowOutput(false)` at once, with no question, for a signed-in unsaved draft too. The dialog
   is not even mounted in that branch.
4. **Tests that read the wizard's file** (a search for `GenerateWizard` under `tests`, 29 test files and one
   register): tests/architecture/powerKindNameReads, tests/build/loadingJourneyLazy, tests/components/
   {appShellResilience, arrowHeader, createHeadersOnPlates, createWorkflowRail, dossierRegenerateRefusal,
   generateWizardFocus, navFlowArrows, realmDoorPitch, refusalSaysItOnce, routeErrorTitleContract,
   workbenchProseEditor}, tests/config/tierFacts.contract, tests/design/{deepCraftArrival, deepCraftKillList},
   tests/generators/configSeamContract, tests/lint/{copyCorruption, errorCopyBaseline, refusalNoticeCoverage.walker},
   tests/store/{campaignRuntimeCallerCoverage, campaignRuntimeRouteGate, setActiveSaveId, wizardSaveBinding},
   tests/ui/{authMobileReflow, generateWizard.smoke, wizard.smoke, wizardBackOrigin, wizardOutputToolbar}; the register
   tests/lint/presumedThings.widened.register.json (holds "Pick a mode to forge another."), read by
   tests/lint/presumedThings.walker and tests/generators/r3cRekeyedLinesTrue. No existing test covers the dialog.

### The cure as built (no word, no new state hook; `src/components/GenerateWizard.jsx` only)

- The mode click goes through `requestExit(newMode)`: the same test of "unsaved", the same `pendingExit`.
- `pendingExit` carries the clicked mode's id (`'basic' | 'advanced'`) beside `'back' | 'new'`: the mode must be held
  across the question, and this is the one place it can be held without a new state. **For the chair's veto**: the
  prompt's limit was "one more value of `pendingExit`"; the mode click is one more kind, carried as the mode's id.
- `doExit(kind)`: for any kind but `'back'`, sets the mode (`null` for `'new'`, the id for a mode) and the step 0.
  The confirmed mode click thus does exactly what the click did (clear, mode, step 0, output hidden).
- The confirm label reads `pendingExit === 'back' ? 'Discard and go back' : 'Discard and start new'`: New's label
  for the mode click. No string is added or changed.
- The ONE dialog moves out of the output branch to a mount under `settlement &&` after both branches, so the same
  dialog serves the "Or start a new settlement" branch. No second copy of its words.

### Red first (CONFIRMED by execution at the base)

`tests/ui/createModeAsksBeforeDiscard.test.jsx`, four arms: UNSAVED (the question, its words, its buttons;
Cancel changes nothing; confirm does the click's effect with the clicked mode), SAVED (no question), ANONYMOUS
(New's test exempts it: no question), NONE (empty state: no question). At the base: **1 failed | 3 passed (4)**;
the UNSAVED arm reds at `getByRole('dialog')` after its preconditions held ("Or start a new settlement" drawn).

### Walkers (the test file added)

- tests/lint/negativeAssertionAnchor.walker: 9 passed (9) before and after the file. CONFIRMED.
- tests/lint/sovereigntyLightingContract.walker: **red at the base** (1 failed | 33 passed (34)): "the estate's
  file count moved — expected 4159 to be 3996". With this file: 4160. Not re-recorded; pre-existing, not this lane's.

### Reader tests at the base (CONFIRMED, one run by name, the 29 above plus the register's two readers, 31 files)

Test Files 1 failed | 29 passed | 1 skipped (31); Tests 1 failed | 250 passed | 5 skipped (256). The one red is
pre-existing and in another file: tests/lint/presumedThings.walker ARM 1, the literal
`src/components/generate/PlaceInRegionCard.jsx :: house: library :: "No campaigns yet. Create one in the Library,
then return here."` (the words lane's file, not this lane's).

### At the tip (CONFIRMED by execution)

- The red test: **4 passed (4)**.
- The plant: `onModeChange={requestExit}` → `onModeChange={doExit}` (the click skips the question): **1 failed |
  3 passed (4)**, the UNSAVED arm at `getByRole('dialog')`. Restored byte for byte: sha256
  `9d560e7898812b31a28daa1de253c6e9b81f91758807cea3f82600788b5fe208` before and after.
- The 31 reader tests by name: Test Files 1 failed | 29 passed | 1 skipped (31); Tests 1 failed | 250 passed |
  5 skipped (256): identical to the base, the same pre-existing red (presumedThings ARM 1, PlaceInRegionCard.jsx).
- eslint on the two changed files: exit 0.
- No string of the file is added, removed or changed: the dialog's title, body and both confirm labels are the
  same literals, once each.

### What a person no longer sees (for the owner's veto)

A signed-in person with an unsaved draft who picks Basic or Advanced under "Or start a new settlement" no longer
loses the draft at once: they are asked "Leave this draft?" with "Discard and start new" and Cancel, as New asks.
Saved, anonymous, or no settlement: unchanged.

### Counts lowered

None.

### Next

Nothing in this unit. The close is sent to the chair.
