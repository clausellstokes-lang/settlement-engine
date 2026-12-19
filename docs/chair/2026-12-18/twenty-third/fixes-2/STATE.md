# FIXES 2: STATE (a builder of the twenty-third chair)

Lane `lane/fixes-2-2026-12-19`, made at the seventeenth merge `e194d5ee4a664675130be0dfd1dfc492131a8cfe`. The table built
from is FIXES.md at `46e94ce556223b12da93b9c1a4da7dac0877f952` on `lane/census-2026-12-19` (never changed here). Start
file `docs/chair/2026-12-18/twenty-third/prompts/START-FIXES-2.txt` on the chair's record (sha256 `4241da34...d858`,
matched). Written 14:29 UTC on 2026-12-19; class (iv) added 14:46 UTC; the chair's rulings to 14:53 UTC added 14:58 UTC.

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

CLASS (iii) STANDS (the chair, 14:37 UTC; Z-27 point 8). The credits row (iii-52) is a money row's spoken name: read
first by the chair, it stands; FROM NOW ON A MONEY ROW COMES TO THE CHAIR AS A STOP FIRST.

### Rows of (iii) not built, as the chair ruled them

- iii-12, iii-23, iii-24, iii-25, iii-26: page names are proper names and keep their capitals: NOT A FIX, for striking.
- iii-39: needs a guard's register row: NOT NOW, held, for striking.
- iii-48 to iii-51: money fields (the account's AI caps): NOT NOW, held for the owner (the chair's correction of 14:43).
- iii-56: on a page ruled out: OUT.
- NOTHING TO BUILD (FOR STRIKING): iii-42 (the field's spoken name already is its printed words, less the mark);
  iii-54 (the field's printed label is "Name", and its spoken name is "Name"); iii-9 with v-14 (the map is tabled, and
  the words are not in the source).
- iii-27: no fix proposed by the table.

### Class (iv): the marks (push 2, reverted by push 3, restored by push 4)

THE CHAIR'S RULING, CORRECTED BY ITSELF AT 14:53 UTC: the marks take ONE form, THE CURLY ONE, wherever a name is drawn
or spoken (FOR STRIKING): the census counted curly in 106 rows and straight in 31, so the smallest change makes the 31
curly. Its earlier word (Z-24 point 7, the start file, Z-27 point 8) said the straight form; push 3
(`74ea900b87d1b03841fd07874cbd0d3b4a9aef19`) reverted push 2 on that word, and push 4 restores push 2 whole by a new
commit (no forced push). Class (iv) at push 2 (`68483706cd4a12f6ac6af7ca11cc31f27377653b`) STANDS (the chair, 14:53).

| row(s) | where | old | new |
|---|---|---|---|
| iv-32 | the Guide, the forced institution's note, `src/components/HowToUse.jsx` | "the world's rules", "the settlement's other text" | "the world’s rules", "the settlement’s other text" |
| iv-40 | the Guide, the Power entry | "the people's standing" | "the people’s standing" |
| iv-41 | the Guide, the Realm entry | "the region's Pulse" | "the region’s Pulse" |
| iv-35 | Create's Basic form, a preset, `src/components/generate/characterPresets.js` | "Merchants' haven" | "Merchants’ haven" |
| iv-34, iv-39 | the Founders' Hall page's title, `src/lib/routes.js` (the Go-to dialog's row and its spoken name) | "The Founders' Hall" | "The Founders’ Hall" |
| the chair's word, 14:53 ("curly in every place") | the chair's line field's spoken name, `src/components/account/FounderChairBio.jsx`; the page's description for search engines, `src/lib/seo.js`; the subject of a letter asking for a chair, `src/lib/foundersHall.js` (push 4) | "Founders' Hall" | "Founders’ Hall" |

Cases moved: `tests/components/forcedHouseHelp.test.jsx` (the Guide's line, with a note);
`tests/components/createBasicCensus.expected.json` and `tests/components/createAdvancedCensus.expected.json` (the
preset's printed and spoken name, four and ten places; the two stored lists hold controls' words and carry no notes,
so the note is here; edited by hand, not re-recorded); push 4: `tests/components/founderChairBio.test.jsx` (five lookups,
one note) and `tests/lib/foundersHall.test.js` (with a note).

Pictures, old beside new, device scale 1: `pictures/iv-guide-{forced,power,realm}-{1440,390}-{old,new}.png` (crops at
the changed lines), `pictures/iv-create-basic-*`, `pictures/iv-go-to-dialog-*` (its new picture also carries class
(iii)'s change).

### Rows of (iv) not built

- iv-36 ("Monster hunters' lodge"): the presumed-things register banks the literal; the curly form leaves its row stale,
  so the register would have to change: NOT NOW, held, as the chair ruled iii-39's kind.
- iv-31: a settlement's page: NOT NOW (the chair, 14:37).
- iv-43: the table's slip, and the Pricing page's words are the owner's: NOT A FIX (the chair, 14:37).
- The American spelling: no row is left for this lane (iv-44 and iv-45 are on a settlement's page, NOT NOW).
- The colon after a label and the ellipsis: the table holds no TAKEN row of either.

## CHOICES MADE, FOR STRIKING (N-96 point 16 (b))

1. Where a row says "the chair picks the word", the table's own proposal was built, in the printed case: "{printed},
   {the old spoken name}" (the Go-to dialog, the sort field, the health word).
2. iii-52: the table's proposal said the label twice; built as the printed words then "left".
3. iii-34, 37, 63, 64: the table's proposals were cut short or misspelt; built as "{name}, Account menu".
4. v-15: the rows became options of the shared Button's pick (the secondary kind), so the chosen row wears the chosen
   blot and the hint's gold gives way to the blot's ink on that row only.
5. iv-32: the census's text of the line stopped short; the line's second straight apostrophe ("settlement's") is
   turned too, the smallest thing that closes the row.
6. iv-34, iv-39: the title's apostrophe is turned; its capitals stay (the page names' ruling). By the chair's word "curly
   in every place" the name's three other printed or spoken places are turned too; comments are left.

## SIGNED BY THE SEAT (N-96)

- The test pins named above, re-aimed to the new spoken names.

## FAILS ON THE BASE TOO

- `tests/lint/presumedThings.walker.test.js`: two fresh literals in `src/domain/townEdit/institutionFit.js` ("Harbour
  master's office"), red on `e194d5ee` alike, not this lane's.
- `tests/design/deepCraftKillList.test.js` (borderRadius 46 over 44, boxShadow 50 over 48, rgbaLiterals 115 under 118),
  `tests/components/aboutCurrent.test.jsx`, `tests/lint/guideControls.guard.test.js`,
  `tests/lint/sourceCitationIntegrity.walker.test.js` (two arms): the same seven reds, the same counts, on `e194d5ee`.

## FOR THE MERGER

- `src/components/HowToUse.jsx`: three lines (270, 344, 370) take a curly apostrophe; EDIT TABS 7's unit (c2) changed
  the Guide's line on sharing in the same file, on other lines.

## RESUME PLAN (for a builder on another account, holding none of this account's messages)

1. `git fetch origin lane/fixes-2-2026-12-19` and stand at its tip. Read COMMON (the four files on the chair's record),
   the start file, the chair's file from Z-24 on (`docs/chair/2026-12-18/twenty-third/CHAIR-HANDOFF-TWENTY-THIRD.md`
   on `lane/chair-2026-11-08`), and this file. Rulings newer than this file that name FIXES 2 bind first.
2. Classes (iii) and (iv) are pushed and stand; every TAKEN row is built or ruled. NOTHING IS LEFT TO BUILD. The chair's
   order of 14:53 UTC: send one message with the full sha and stop at the line, with this plan current.
3. A successor builds only what a newer ruling orders (the chair's file, entries after Z-27 naming FIXES 2), each its
   own push with its cases moved, pictures at 1440 and 390 (device scale 1; the Guide as crops at the changed lines),
   one message to the chair with the full sha; a money row goes to the chair as a STOP first.
4. Run cases by name through `sh scripts/gate-tail.sh` with `--maxWorkers=3`, never through a pipe. `npm ci` first.
