# THE APPLE PASS OVER THE NEW PAGES AND THE NEW LINES: THE TABLE

WORDS NEW 1, a words builder of the twenty-third chair, on `lane/words-2026-12-19`, made at the sixteenth merge
(`f3ae7b029160aeb61be317c4ff56032ce4948952`). The owner's order of about 23:30 UTC on 2026-12-18: "Make sure to do the
apple pass on all new pages." The rules: the strict pass's common file (`START-STRICT-PASS.txt`), T-48 points 2 and 3
and T-49 of the twentieth chair's file, `WORDS-RULES.md`, the style guide, and this seat's start file. NOTHING IN THIS
TABLE IS BUILT until the chair rules it row by row. Every row is the owner's to strike.

Columns: # | where (the page, the state, the element) | the file that prints it | the kind of line (a label, an action,
a state, an error with its remedy, a promise, one reason beside a request, or NONE) | the line as it stands | the
verdict (KEPT, REWRITTEN, GONE, HELD, MOVING) | the line as it will stand | the reason, by the rule's letter.

Rule letters: C7 earns its place; C8 the best word; C9 where the two tests pull apart, the truer line; E12 what a page
leaves out; T48-3(x) the writing rule of that letter; T49-4(x) the one list; W1 to W13 the signs of `WORDS-RULES.md`
rule 3; D11 a held kind.

The parts, in the order the start file pushes them: S1 the forging screen; S3 Edit mode's app words; S2 the
Compendium's new lines; S4 the lines the hide orders left; S5 the sign-in dialog; then THE LETTERS.

## THE COUNTS

| Part | Lines | Kept | Rewritten | Gone | Held | Moving | App words before | App words after |
|---|---|---|---|---|---|---|---|---|
| S1 the forging screen | 19 | 6 | 11 | 1 | 1 | 0 | 39 | 31 |

(App words: the words the app itself prints in the part's reachable states, counting each line once, a town's name
not counted; a line reached only in the source is counted apart and named in its row.)

## S1. THE FORGING SCREEN

Measured on the built site at the base (`vite build`, then `vite preview`), signed out, `/create`, "Forge a
settlement" pressed, at 1440 by 900 and at 390 by 844: as it opens (0.4 s), while it forges (2.5 s), when every step
is reached (the sealed sheet). Pictures for the chair: `pictures/s1-forging-open-1440.jpg`, `-forging-1440.jpg`,
`-done-1440.jpg`, and the same at `390`. The screen is drawn by `src/components/generate/PipelineReveal.jsx`; its steps'
words are `pipelineSteps` in `src/copy/en.js` (lines 1503 to 1514). The screen mounts only after the forge has
returned a settlement (`GenerateWizard.jsx` lines 518 to 521), so it has NO FAILED STATE OF ITS OWN: when a forge
fails, the screen never opens and Create's form prints its failure line in its place (rows 15 to 18). The screen has
no control: it plays to its end by the owner's signed rule (no skip). Nothing on it names the machinery.

The pattern of the ten steps: each is a present participle and its object, ending in an ellipsis; as a step is
reached it is brushed onto a black blot, and at the end every step stands on one, with the house seal below.

| # | Where | File | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|---|
| 1 | Title, every state | `PipelineReveal.jsx` 243 | state | Forging {name}... (the dots cycle one, two, three) | KEPT | Forging {name}... | T48-2(c): a wait names the step under way, and this one does, with no forecast; "Forging" is the one list's act (T49-4(a)). Struck word by word: each is needed. The cycling dots are the only sign the screen is alive under reduced motion's still; they stay. |
| 2 | Title, spoken | `PipelineReveal.jsx` 243 | state | Forging {name}... (spoken once, the dots hidden from screen readers) | KEPT | the same | The spoken name is the printed one (T48-2(a)). |
| 3 | Title, where the settlement has no name | `PipelineReveal.jsx` 103 | state | Forging this settlement... | KEPT | the same | Source only: the screen mounts after a settlement is made and every made settlement carries a name; not reached on the built site. True if reached. 3 words, counted apart. |
| 4 | Step 1 | `en.js` 1504 | state | Reading the land... | REWRITTEN | Reading the land | C7: the ellipsis is struck and nothing is lost: the title's cycling dots carry the wait, and the blot marks the step reached. Kept, it says a second time on every line that the work is under way (E12: a fact a second time), and on the sealed sheet it says ten times that work is under way which is done. The words themselves pass both tests: plain, particular to the subject, the theme kept (C10). |
| 5 | Step 2 | `en.js` 1505 | state | Reading the pressure... | REWRITTEN | Reading the pressure | The ellipsis, as row 4. "Pressure" is a general word where the dossier says "Crisis"; C9: kept, since this step runs on every forge and this pass could not prove from the code that every town it reads holds a crisis, and a shorter or more exact word that is less true is not better. |
| 6 | Step 3 | `en.js` 1506 | state | Binding neighbors... | GONE | (none: the step's label taken out of `pipelineSteps`, which the screen then skips, as it already skips the passes with no label, `PipelineReveal.jsx` lines 108 to 117) | C9 and the strict file's A 9: a line stays exactly true of the product. The step `resolveNeighbour` runs on EVERY forge (`src/generators/steps/resolveNeighbour.js` 25 to 31: no condition) and binds a neighbor only where one was linked; MEASURED on the built site: a plain forge with no neighbor linked prints "Binding neighbors..." at 1440 and at 390 (`pictures/s1-forging-done-1440.jpg`). Cut, a forge that did bind a neighbor loses its line; to print it only then would be a new condition, which this pass does not propose (the owner's rule of about 04:50 UTC on 2026-12-19). |
| 7 | Step 4 | `en.js` 1507 | state | Founding the institutions... | REWRITTEN | Founding the institutions | The ellipsis, as row 4. The words pass: "institutions" is the dossier's own tab word. |
| 8 | Step 5 | `en.js` 1508 | state | Building the market... | REWRITTEN | Building the market | The ellipsis, as row 4. The words tested: each is needed; "market" is the plain word for what the step builds. |
| 9 | Step 6 | `en.js` 1509 | state | Naming the powers... | REWRITTEN | Naming the powers | The ellipsis, as row 4. "Powers" is the dossier's own word for its factions. |
| 10 | Step 7 | `en.js` 1510 | state | Finding alliances... | REWRITTEN | Finding alliances | The ellipsis, as row 4. The words tested: "Finding" names a search, which is true on a forge that finds none, unlike row 6's "Binding", which names a deed done to a neighbor. |
| 11 | Step 8 | `en.js` 1511 | state | Casting the people... | REWRITTEN | Casting the people | The ellipsis, as row 4. The words tested: "Casting" is particular to the subject (the people are the dossier's cast); kept. |
| 12 | Step 9 | `en.js` 1512 | state | Knotting hooks... | REWRITTEN | Knotting hooks | The ellipsis, as row 4. "Knotting" kept against the plainer "Writing": a hook is tied to the town's people and powers, and the word is particular to the subject (rule 3 of `WORDS-RULES.md`: a device particular to our subject is kept). "Hooks" is the tab's word. |
| 13 | Step 10 | `en.js` 1513 | state | Assembling the dossier... | REWRITTEN | Assembling the dossier | The ellipsis, as row 4. "Dossier" is the one list's word for the page (T49-4(b)). |
| 14 | The step lines, spoken | `PipelineReveal.jsx` 121 to 125, 252 | state | each step's words, read in the live region | REWRITTEN | each step's words as rows 4 to 13 give them | The spoken name follows the printed line (T48-2(a)). |
| 15 | Create, the forge control while the forge runs (the moment before the screen opens) | `GenerateWizard.jsx` 472 | state | Forging... | KEPT | Forging... | A busy control names the act under way (T48-2(c)); "Forging" is the one list's act. Create's line, tabled here because it stands in the screen's opening moment; not new since the strict pass. |
| 16 | Create, the failure note's head, when a forge fails (in place of the screen) | `en.js` 166 (`generate.notes.errorRubric`), `GenerateWizard.jsx` 459, 507 | label | Forging failed | KEPT | Forging failed | It says what happened in two words (T48-3(j)). Create's line, not new since the strict pass; tabled for the failed state the start file names. |
| 17 | Create, the failure note's body, when a forge fails | `en.js` 1082 (`errors.generateFail`), `GenerateWizard.jsx` 240 | error with its remedy | That settlement could not be forged. Try again. | REWRITTEN | Try again. | C7 and W13: its first sentence says its head ("Forging failed") again, and "That settlement" names a thing that was never made. The remedy stays in the one list's form (T49-4(g)), and the control that cures it, "Forge a settlement", stands below the note on the first forge and in the bar after one (E12: a fact a second time). Create's line, not this screen's. |
| 18 | Create, a recorded refusal in place of the failure note (the daily allowance, a size above the account's) | `primitives/RefusalNotice.jsx`, `en.js` `refusals` | error with its remedy | (the refusal's own lines) | HELD | the same | Not new since the strict pass, and a refusal that names a plan or the sign-in is of the held family (D11): listed, no draft. |
| 19 | The sealed sheet, the seal | `PipelineReveal.jsx` 256 to 297 | NONE | (no words: the seal is a picture, hidden from screen readers, its `alt` empty) | KEPT | the same | A picture that says nothing a reader needs is rightly silent (T48-3(a): no control is a picture alone; the seal is no control). |

THE LETTERS OF S1, measured at the base (both widths alike): the title 17 px, weight 600, ink `rgb(27, 20, 8)` on the
paper; each step 17 px, weight 400, in the paper's tone on the black blot once reached (about sixteen to one by the
drawing `FORGING-BOX.md`) and in the step ink before; the first family named is Crimson Text, the faces as built.
Nothing is under the floor (T49-3(a)).

THE SECOND PEN OVER S1: see its section at the foot of this file.

## THE SECOND PEN

### Over S1

One read-only helper, given the S1 part and sections C to E of the strict file alone, made 10 marks (12:02 UTC). Each
answered:

| Mark | Row | The mark | Answer |
|---|---|---|---|
| 1 | 1 | On the sealed sheet the title still says "Forging" when the work is done. | KEPT, with the reason: the forge is not done for the reader until the settlement's page opens; the sealed sheet stands 0.8 s and fades into that page, and the title is true while the screen stands. |
| 2 | 3 | "2 words" is a wrong count. | TAKEN: 3 words. |
| 3 | 4 to 13 | The -ing form still says the work is under way, so the cure does only part of what its reason says. | KEPT, with the reason: the ellipsis is struck because it says the wait a second time (the title's dots); the -ing form is the step's name, the theme's narration of the work, and the blot marks it reached. |
| 4 | 6 | GONE, and the reason ends "the chair's to rule". | TAKEN: that clause struck; every row is the chair's, and the row's verdict is GONE. |
| 5 | 8 | The words not recorded as tested. | TAKEN: recorded. |
| 6 | 10 | The words not tested; does every town have alliances? | TAKEN: recorded. "Finding" names a search, true where none is found; "Binding" names a deed done. |
| 7 | 11 | The words not recorded as tested. | TAKEN: recorded. |
| 8 | 17 | "W13" is not a letter of sections C to E. | KEPT, with E12 added: W13 is a sign of `WORDS-RULES.md` rule 3, named in this file's head. |
| 9 | 17 | REWRITTEN, and the reason says "the chair's to rule". | TAKEN: that clause struck. |
| 10 | 18 | Listed and not judged, in the held family: HELD, not KEPT. | TAKEN: HELD; the counts moved (kept 6, held 1). |
