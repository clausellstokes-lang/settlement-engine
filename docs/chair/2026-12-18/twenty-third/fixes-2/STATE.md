# FIXES 2: STATE (a builder of the twenty-third chair)

Lane `lane/fixes-2-2026-12-19`, made at the seventeenth merge `e194d5ee4a664675130be0dfd1dfc492131a8cfe`. The table built
from is FIXES.md at `46e94ce556223b12da93b9c1a4da7dac0877f952` on `lane/census-2026-12-19` (never changed here). Start
file `docs/chair/2026-12-18/twenty-third/prompts/START-FIXES-2.txt` on the chair's record (sha256 `4241da34...d858`,
matched). Written 14:29 UTC on 2026-12-19.

## WHAT IS BUILT

### Class (iii): one case per kind, and spoken names that begin with their printed words (push 1)

| row(s) | where | old | new |
|---|---|---|---|
| iii-1, 4, 10, 11, 16, 19, 21 | the Go-to dialog, `src/copy/en.js` `palette.pageHint` | "Page" (drawn in small capitals) | "page" (drawn the same) |
| iii-30, 35, 38, 40, 44, 53, 55, 61 | the Go-to dialog, a page's spoken name, `palette.goTo` | "Go to About" | "About page, go to About" |
| v-15 (the line of iii-38) | the Go-to dialog's rows, `src/components/CommandPalette.jsx` | the chosen row a parchment box | the chosen row drawn by the chosen blot, its words in the blot's own ink; the other rows rest as words; nothing moves |
| iii-34, 37, 63, 64 | the header's account plate, `src/components/AccountMenu.jsx` | "Account menu, Wanderer" | "Wanderer, Account menu" (a nameless member keeps "Account menu") |
| iii-52 | the account menu's credits row | "Plan & credits, 0 left" | "Plan & credits, 0 credits left" ("1 credit left") |
| iii-59 | the Gallery's sort field, `src/components/gallery/GalleryTopbar.jsx` | "Sort settlements by" | "Sort by, sort settlements by" |
| iii-62 | the Library's health word, `src/components/guidance/SurveyorGlossary.jsx` (used by `HealthPip.jsx` alone) | "What is “Vulnerable”?" | "Vulnerable, what is “Vulnerable”?" |

Cases moved to the new words, each with a note naming the census row (no assertion deleted, skipped or weakened; the
plate's two lookups by name keep their anchor as `(^|, )Account menu`): `tests/components/accountMenuRows.test.jsx`,
`tests/components/accountMenuMessages.test.jsx`, `tests/components/launchLock.libraryHeaderLanding.test.jsx`,
`tests/components/launchControlsHidden.test.jsx`, `tests/components/arrowHeader.test.jsx`,
`tests/ui/CommandPalette.test.jsx`, `tests/components/doorsWorksRows.test.jsx`, `tests/design/galleryListGuards.test.jsx`,
`e2e/arrow-header.spec.js` (four lookups).

Pictures, old beside new, device scale 1: `pictures/iii-go-to-dialog-{1440,390}-{old,new}.png`. The other rows change
spoken names only; nothing on their pages is drawn differently.

### Rows of (iii) not built

- SENT TO THE CHAIR AS STOPS: iii-12, iii-23, iii-24, iii-25, iii-26 (the names of pages); iii-39 (needs a register
  row); iii-48 to iii-51 (the AI caps' money fields); iii-56 (on a page ruled OUT).
- NOTHING TO BUILD (FOR STRIKING): iii-42 (the field's spoken name already is its printed words, less the mark);
  iii-54 (the field's printed label is "Name", and its spoken name is "Name"); iii-9 with v-14 (the map is tabled, and
  the words are not in the source).
- iii-27: no fix proposed by the table.

## CHOICES MADE, FOR STRIKING (N-96 point 16 (b))

1. Where a row says "the chair picks the word", the table's own proposal was built, in the printed case: "{printed},
   {the old spoken name}" (the Go-to dialog, the sort field, the health word).
2. iii-52: the table's proposal said the label twice; built as the printed words then "left".
3. iii-34, 37, 63, 64: the table's proposals were cut short or misspelt; built as "{name}, Account menu".
4. v-15: the rows became options of the shared Button's pick (the secondary kind), so the chosen row wears the chosen
   blot and the hint's gold gives way to the blot's ink on that row only.

## SIGNED BY THE SEAT (N-96)

- The test pins named above, re-aimed to the new spoken names.

## FAILS ON THE BASE TOO

- `tests/lint/presumedThings.walker.test.js`: two fresh literals in `src/domain/townEdit/institutionFit.js` ("Harbour
  master's office"), red on `e194d5ee` alike, not this lane's.

## FOR THE MERGER

- Nothing shared with another lane's lines so far.

## RESUME PLAN (for a builder on another account, holding none of this account's messages)

1. `git fetch origin lane/fixes-2-2026-12-19` and stand at its tip. Read COMMON (the four files on the chair's record),
   the start file, the chair's file from Z-24 on (`docs/chair/2026-12-18/twenty-third/CHAIR-HANDOFF-TWENTY-THIRD.md`
   on `lane/chair-2026-11-08`), and this file. Rulings newer than this file that name FIXES 2 bind first.
2. Class (iii) is pushed. The STOPs above wait for the chair's word on the record.
3. NEXT: class (iv), the marks, as its own push: iv-32, iv-40, iv-41 (the Guide's apostrophes, `src/components/HowToUse.jsx`);
   iv-35, iv-36 (two presets' names, `src/components/generate/characterPresets.js`); iv-34 and iv-39 (the Founders' Hall
   title's apostrophe, `src/lib/routes.js`, FOR STRIKING with the page names' STOP). Not built: iv-31 (a town's own
   prose on a reader's page), iv-43 (the table's spelling is a slip; the page is the Pricing page). Each with its cases
   moved, pictures at 1440 and 390, one message to the chair with the full sha.
4. Run cases by name through `sh scripts/gate-tail.sh` with `--maxWorkers=3`, never through a pipe. `npm ci` first.
