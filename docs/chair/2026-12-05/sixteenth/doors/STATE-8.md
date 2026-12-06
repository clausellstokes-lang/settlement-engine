# DOORS 8 — the draw, continued (STATE)

Seat: DOORS 8, a builder of the sixteenth chair. Branch: `lane/doors-draw-2026-12-06`.
Parent HEAD: `7a0b0c124a3c6d2158d3011affd8c96cce2d1d93` (DOORS 4's tip 7a0b0c124a, CONFIRMED held). Opened: 2026-12-06 22:25 UTC.
Plants: C-5 onward. Sites table: `tests/helpers/doorSites/customContent.js`.

## Progress (written 2026-12-06 22:29 UTC)

### PART 1 — ROW 17 AND PATH E'S REST: BUILT
- Already there (DOORS 4): `EventComposerDeityField` withheld while closed; `canStageDeityEvent` stages no assign (removal still stages); the store's `setPrimaryDeityImpl` / `imposeCultImpl` give no deity.
- Added: `EventComposer.jsx` asks `customContentMayDraw()`: while closed the library is not read for the institution catalog, the faction compendium, the stressor picker or a staged event's deity resolution. The town's own entities (the remove/impair/resolve targets) are untouched. `EventComposerTargetField.jsx` asks the helper: while closed the faction empty state's second sentence, the stressor hint's "(incl. custom)" and the stressor picker's Custom filter are not rendered.
- Test `tests/components/customContentDrawComposer.test.jsx` (4: three closed arms, one opened arm by the shared helper). Plants C-5 (the composer ignores the door: 1 red) and C-6 (the field ignores the door: 1 red), each restored, sha256 equal (CONFIRMED).

### PART 2 — WizardCloseout: BUILT (measured shape differs from the brief)
- Measured: `WizardCloseout.jsx` renders no picker; it NAMES the stored patron in its summary ("Placed in … · patron <name>"). Cure: while closed the summary is built from a copy of the config without the patron (no patron named; a summary steered only by it reads "Fully procedural"); the stored config is neither written nor cleared; a chosen campaign is still named.
- Test `tests/components/customContentDrawCloseout.test.jsx` (3: two closed, one opened). Plant C-7 (the close-out ignores the door): 2 red, restored sha256 equal (CONFIRMED). The four existing close-out test files green with it (18).

### Next: Part 3 (the component re-casts).
