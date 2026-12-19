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
| S1 the forging screen | 19 | 7 | 10 | 1 | 1 | 0 | 39 | 37 |
| S3 Edit mode's app words, with the town editor's pages | 91 | 49 | 15 | 0 | 21 | 6 | 1,348 | 1,280 |
| S2 the Compendium's new lines | 10 | 8 | 2 | 0 | 0 | 0 | 47 | 46 |
| S4 the lines the hide orders left | 12 | 7 | 1 | 0 | 3 | 1 | 106 | 105 |
| S5 the sign-in dialog (every row held; the drafts' figure) | 15 | 0 | 0 | 0 | 15 | 0 | 287 | 275 |
| THE WHOLE | 147 | 71 | 28 | 1 | 40 | 7 | 1,827 | 1,743 |

(S4's app words do not count the Gallery's two tabs that CURES AFTER 15 hides by its own order. S5's figures are its drafts', which build nothing until ruled. S3's kept count holds its RULED rows; a row with a held note counts as held; a row that is MOVING counts as moving. S3's app words are counted over the table's own line columns, each placeholder one word, the measured lists in parentheses not counted; its change is counted over the changed lines alone, 395 words to 327.

App words: the words the app itself prints in the part's reachable states, counting each line once, a town's name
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
| 17 | Create, the failure note's body, when a forge fails | `en.js` 1082 (`errors.generateFail`), `GenerateWizard.jsx` 240 | error with its remedy | That settlement could not be forged. Try again. | RULED | That settlement could not be forged. Try again. | KEPT BY THE CHAIR'S RULING (Z-22 point 7: kept if the strict pass ruled it so): the strict pass ruled it (strict C, row X2, on `lane/strict-c-2026-12-16`). The draft first offered, struck: C7 and W13: its first sentence says its head ("Forging failed") again, and "That settlement" names a thing that was never made. The remedy stays in the one list's form (T49-4(g)), and the control that cures it, "Forge a settlement", stands below the note on the first forge and in the bar after one (E12: a fact a second time). Create's line, not this screen's. |
| 18 | Create, a recorded refusal in place of the failure note (the daily allowance, a size above the account's) | `primitives/RefusalNotice.jsx`, `en.js` `refusals` | error with its remedy | (the refusal's own lines) | HELD | the same | Not new since the strict pass, and a refusal that names a plan or the sign-in is of the held family (D11): listed, no draft. |
| 19 | The sealed sheet, the seal | `PipelineReveal.jsx` 256 to 297 | NONE | (no words: the seal is a picture, hidden from screen readers, its `alt` empty) | KEPT | the same | A picture that says nothing a reader needs is rightly silent (T48-3(a): no control is a picture alone; the seal is no control). |

THE LETTERS OF S1, measured at the base (both widths alike): the title 17 px, weight 600, ink `rgb(27, 20, 8)` on the
paper; each step 17 px, weight 400, in the paper's tone on the black blot once reached (about sixteen to one by the
drawing `FORGING-BOX.md`) and in the step ink before; the first family named is Crimson Text, the faces as built.
Nothing is under the floor (T49-3(a)).

THE SECOND PEN OVER S1: see its section at the foot of this file.

## S3. EDIT MODE'S APP WORDS ON A SETTLEMENT'S PAGE, FOR THE MAKER

Measured on the base: the dev server in its e2e mode (`npm run dev -- --mode e2e`) with the e2e suite's mock seam for a
signed-in paid maker (`settlement_mock_auth`, as `e2e/edit-mode-verbs-in-the-box.spec.js` does; no real account), a
town forged, saved to the Library and opened from it, at 1440 by 900 and 390 by 844: the draft's page, the saved page,
the Community tab's "Sharing" and "Comments". Pictures: `pictures/s3-draft-*.jpg`, `s3-saved-*.jpg`, `s3-sharing-*.jpg`
(the whole page), `s3-comments-*.jpg`. The lines a press opens (the questions, the failures, the editing page, the
preview) are read from the source and say so. Purchases are closed on the base, so the paid lines of the bookmark are
hidden, and the paid editor's line ("Full editor") is hidden by its switch: by the start file's S4 rule, NOTHING HIDDEN
IS WORDED, and the lines behind the paid editor (its "Stop Editing", "Revert to Raw", "Session mode", "Export dossier")
are listed in row 3 alone.

THE TOWN EDITOR'S PAGES are NOT IN THE BASE. Their rows (S3-F) are read by name on `lane/town-pages-2026-12-19` at
`1398195effaad49c65dda61dc039f565ea206551` (TOWN PAGES 3's closing tip, read on 2026-12-19 before 12:09 UTC): `src/copy/townPages.js`,
`src/copy/townFit.js`, `src/components/townPages/TownAddingPage.jsx`, `AddMark.jsx`, `TradeMarkFold.jsx`. A PERSON'S
PAGE IS NOT BUILT AT THAT SHA (TOWN PAGES 4 had pushed nothing past it when read): no row for it.

Verdicts named for this part: MOVING, a row whose line EDIT TABS 5 moves after the sixteenth merge, by the owner's
orders of 2026-12-19 (a page's actions in the bookmark; "Edit" out of it; the share line on the Sharing form alone; the
section links by their names alone), the order named; RULED, kept as the owner or the chair ruled it, the entry named,
with a draft only where the line fails a test as it stands (start file (d)). HELD rows carry a draft by the two tests
and nothing of their matter. Z-11 point 3 (a): the chair approved, under the owner's deferral, the words of Sharing, of
the eyes and quills, the frozen settlement's line, the report of a regeneration and the town editor's reasons and
warnings, as they stand with this pass applied: those rows name it.

### S3-A. The bookmark (`src/components/organic/DossierRail.jsx`, EDIT TABS 5's file)

| # | Where | File | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|---|
| 20 | The bookmark's two heads, every settlement page, the maker's and the draft's | `DossierRail.jsx` 68, 69 | label | Jump to; Actions | KEPT | Jump to; Actions | The style guide's own names for the bookmark's two folds (section 8). Each a label of what it holds; no word struck. The spoken names are the printed words. |
| 21 | The section links' first entry, every settlement page | `SectionList.jsx` | label | Pages | RULED, MOVING | Pages | The owner's own word (Z-13; Z-16 point 11). MOVING: EDIT TABS 5's order "the section links by their names alone". The chair's note that "Pages" stands where the site elsewhere says "tabs" is the consistency pass's (Z-11 point 4), not this pass's: no word proposed. |
| 22 | The section links, a saved page's tab (measured: "The settlement", "Systems health", "Tensions & conflicts", "Settlement origin" on the Summary page) | `SectionList.jsx` | label | (each the heading the page already prints) | MOVING | (unchanged) | Each link is a heading the dossier prints; the dossier's own headings are not this pass's (start file (a)). MOVING with row 21. |
| 23 | The section links on Sharing (measured at 1440) | `MakerSharing.jsx` 325 to 330 (`data-lk-mark`) | label | Who can see this; Hide all secrets; Gallery title (Title on Private); Summary; Description; Cover image | MOVING | (each as its field's label, rows 31 onward) | Each is its part's own label, so a change of a label is a change of its link. MOVING with row 21. |
| 24 | The maker's saved page, Actions (measured: the one line while purchases are closed) | `DossierRail.jsx` 369 | action | Edit (pressed while Edit mode is on) | MOVING | (out of the bookmark) | EDIT TABS 5's order: "Edit" out of the bookmark everywhere (Z-18, Z-19). No word proposed. |
| 25 | The maker's saved page, Actions, the narration's line while it runs | `DossierRail.jsx` 348, 349 | state | Narrating... | KEPT | (not worded) | Hidden on the base while purchases are closed: listed, not worded (the start file's S4 rule). |
| 26 | The narration's question, from Actions | `DossierRail.jsx` 479 | action (a question) | Regenerate the narrative? | KEPT | (not worded) | Hidden on the base while purchases are closed: listed, not worded. |
| 27 | The draft's page, Actions (measured) | `DraftActions.jsx` (the draft's verbs) | action | Save to Library; Export PDF; How it was made; Forge again; Start over; the two small notes' spoken names "About Forge again", "About Start over" | KEPT | the same | Not Edit mode's and not new since the plain pass of DRAFT ACTIONS 3; listed because the start file asks for the bookmark as it stands. Each names its act (T48-3(a)). |
| 27a | (the paid editor's lines, behind "Full editor") | `editModeVerbs.jsx` 22 to 41 | action | Full editor; Stop Editing; Revert to Raw; Session mode; Export dossier | KEPT | (not worded) | Hidden on the base by its switch (`config/bookmarkLines.js`) and by the closed purchases: by the start file's S4 rule nothing hidden is worded or proposed. Named only so that its Title Case ("Stop Editing", "Revert to Raw") is known if the switch opens. |

### S3-B. The Community tab's sub tabs and the Comments page

| # | Where | File | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|---|
| 28 | Community, its two sub tabs (measured) | `MakerCommunity.jsx` 71, 72; `sharing.js` 9 | label | Sharing; Comments | KEPT | Sharing; Comments | The design's names (EDIT MODE 1's start file, point (6)). A tab's word and its page's heading are one word (T49-3(i)): Sharing prints no heading of its own, and Comments heads its part "Comments", the same word. |
| 29 | Comments, its two parts (measured) | `MakerCommunity.jsx` 54 to 58 | label | Readers say; Comments | KEPT | the same | The Gallery's own parts, reused for the maker whole; not new since the strict pass of the Gallery. |
| 30 | Comments, empty (measured) | the Gallery's `ReadersSay`, `GalleryComments` | state | No picks yet.; No comments yet.; Post comment; 0/2000 | KEPT | the same | The Gallery's lines, not new; listed only. (T48-3(f) asks an empty part for one sentence of how a thing comes to be there; these are the Gallery's to weigh, not this pass's.) |

### S3-C. The Sharing form (`src/components/gallery/MakerSharing.jsx`, its words in `src/copy/sharing.js` and `src/copy/shareSettings.js`)

All measured at 1440 and 390 on a town not yet shared, Public chosen (`pictures/s3-sharing-*.jpg`); the other states
read from the source.

| # | Where | File | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|---|
| 31 | Group label | `sharing.js` 10 | label | Who can see this | KEPT | Who can see this | A label that reads alone; each word needed. Small capitals by its style. |
| 32 | The two choices | `sharing.js` 11, 12 | label (a pick) | Public; Private | KEPT | Public; Private | One word each, the design's own. Note: the old panel's `choiceLink` says "Private link" for the same thing (`shareSettings.js` 13); the form prints "Private", and the old panel is gone from the page (EDIT PAGE 1, U2): no second name reaches a reader on the base. |
| 33 | Under the choices, Public | `shareSettings.js` 12 | promise (what a share shows) | Listed in the Gallery. Anyone can find it. | HELD | Listed in the Gallery, where anyone can find it. | D11: what a share shows. Draft by C7 and W12 (two fragments in a row made one sentence). Approved by the chair under Z-11 point 3 (a). |
| 34 | Under the choices, Private | `shareSettings.js` 14 | promise | For your players. Not listed; anyone with the link can open it. | HELD | Not listed. Anyone with the link can open it. | D11. Draft by C7: "For your players" says whom it is for, which the reader decides; the facts stand. |
| 35 | Public, the chronicle's line | `sharing.js` 17 | promise | Your email stays private. Your settlement's event chronicle (event titles and summaries) is publicly visible on the Gallery page. | HELD | Your email stays private. The Gallery page shows your settlement's chronicle: each event's title and summary. | D11, and ruled kept whole by the chair (Z-9 point 6: "a line that tells a maker what a page shows to others is not dropped"). Draft by C7 and C8: "publicly visible" is said by "The Gallery page shows"; the parenthesis is made part of the sentence. |
| 36 | The way changes, Private to Public | `shareSettings.js` 18 | promise | Your private link will open the public page. | HELD | Your private link will open the public page. | D11. No word struck: each is needed. |
| 37 | The way changes, Public to Private | `shareSettings.js` 19 | promise | It leaves the Gallery. Its Gallery address stops working. | HELD | It leaves the Gallery, and its Gallery address stops working. | D11. W12: two short sentences of one event made one. |
| 38 | Once shared by link, the address and its copy mark | `MakerSharing.jsx` 349, 350; `shareSettings.js` 43, 44 | action, state | (the address, its full text as hover); Copy link / Copied (spoken and hover) | KEPT | the same | The copy mark is a picture with a spoken name and a hover that are its act (T48-3(a)); "Copied" is the state after. |
| 39 | Once shared by link, the new link's control and question | `shareSettings.js` 45, 47, 48, 50 | action; a question; promise; action | New link; Make a new link?; The old link stops working for everyone who has it.; Cancel | KEPT (the note HELD) | New link; Make a new link?; The old link stops working.; Cancel | The note is D11 (what a share does): draft by C7, "for everyone who has it" is what "stops working" already means. The control and question pass both tests. |
| 40 | Once shared by link, the caption | `sharing.js` 25 | promise | It stays the same until you make a new link, and it shows the settlement as of your last update. | HELD | It stays the same until you make a new link. It shows the settlement as of your last update. | D11. Ruled 2026-12-16 (its first sentence). Draft by T48-3(a): one sentence of two points made two (the chair's own proposal in Z-11 point 7: "the private link's caption in two sentences"). |
| 41 | Hide all secrets, its label | `sharing.js` 38 | label | Hide all secrets | RULED | Hide all secrets | The owner's own words for the switch (EDIT PAGE 6's seating). |
| 42 | Hide all secrets, Public, its line | `sharing.js` 39 | promise | Keeps every secret off the shared page. To show one, open its eye. | HELD | the same | D11 (start file: every line under "Hide all secrets"). Both tests pass: no word struck. |
| 43 | Hide all secrets, Private, two lines | `sharing.js` 27, 29 | promise | A private link shows no secrets, even one whose eye is open.; Players who open this link do not see what the settlement hides by default, such as criminal institutions. | HELD | A private link shows no secrets, even one whose eye is open.; Players who open this link do not see what the settlement hides by default. | D11. Draft by C7: the example is struck, since the reader is not helped by one kind named among several; the chair weighs whether the example earns its place for trust. |
| 44 | Hide all secrets, every way, what hiding does not protect | `en.js` 983 (`gallery.hidingIsNotProtection`) | promise | Hiding keeps a thing off the page your players read. It does not protect it from someone who inspects the data. | HELD | the same | D11, and kept until the owner has applied the database change (Z-11 point 3 (a)). No draft. |
| 45 | Hide all secrets, the pair | `sharing.js` 40, 41 | label (a pick) | Yes; No | KEPT | Yes; No | T48-3(a) bars "Yes" and "No" as a control's words, but these are the two values of a switch whose label asks the question, and the owner's design chose them (EDIT PAGE 6, the switch): C9, kept. |
| 46 | The narrated switch's label (a town with a narration only) | `sharing.js` 31 | label | Share the AI-narrated version | REWRITTEN | Share the AI-narrated dossier | A disclosure that AI is used stays (`WORDS-RULES.md` 2.3). C8, the same word everywhere: its lines below say "AI-narrated dossier". Not reached on the base (no narration in a fresh town). |
| 47 | The narrated switch's three lines | `sharing.js` 32 to 35 | promise | The page will show your AI-narrated dossier. Readers see the narrated prose; DM-private content (secrets, hooks, notes) is still removed. / The page will show your AI-narrated dossier. Readers see the narrated prose. / The page shows the settlement as simulated. Your AI {kinds} prose stays private and is not included. | HELD | The page will show your AI-narrated dossier. Secrets, hooks and notes stay removed. / The page will show your AI-narrated dossier. / The page shows the settlement as forged. Your AI {kinds} prose stays private. | D11. Drafts by C7 (the first two sentences of each say one thing twice; "and is not included" says "stays private" again) and C8 ("as simulated" is the machinery's word, T49-3(e); "as forged" is the one list's act). |
| 48 | The title field, its label | `sharing.js` 42, 43 | label | Gallery title (Public); Title (Private) | KEPT | the same | Each names the field in its way's terms. Spoken name as printed. |
| 49 | The title field, its note | `shareSettings.js` 35 | promise (a small note) | Blank uses the settlement name. | REWRITTEN | Left blank, it takes the settlement's name. | C8: a field is not "blank" by its own act; the plainer form. And under Private the label says "Title" while its note is the Gallery's: true of both. |
| 50 | The summary, its label, note and count (Public) | `sharing.js` 44; `shareSettings.js` 36, 37; `MakerSharing.jsx` 400 | label; promise; state | Summary; Shown whole on its Gallery card.; 0 / 160 | KEPT (the note HELD) | Summary; Shown whole on its Gallery card.; 0 / 160 | The note says where the share shows the summary (D11): no word struck. The count is the limit said before it is broken (T48-3(d)). |
| 51 | The description, its label and note (Public) | `shareSettings.js` 38, 39 | label; promise | Description; Shown in its Community tab. | KEPT (the note HELD) | Description; Shown in its Community tab. | As row 50. |
| 52 | The description, its spoken name | `DescriptionOnPaper.jsx` 154 | label | Gallery description | REWRITTEN | Description | T48-2(a): a control's spoken name is written as its printed word, and the field prints "Description". |
| 53 | The description's tools, spoken and hover | `DescriptionOnPaper.jsx` 120 to 147 | label; action | Description formatting (the toolbar); Bold; Italic; Underline; Heading; Bulleted list; Numbered list; Add link; Clear formatting; Link URL; Apply link; Cancel | REWRITTEN (the toolbar's name only) | Formatting; the rest the same | THE SAME WORD EVERYWHERE (C8): the editing page's toolbar is "Formatting" (`EditingPage.jsx` 210) and the tools are the same tools. The tools' names pass both tests. |
| 54 | The description, its count | `DescriptionOnPaper.jsx` | state | 0 / 4,000 | KEPT | 0 / 4,000 | The limit said before it is broken. |
| 55 | The cover, its label | `sharing.js` 46 | label | Cover image | KEPT | Cover image | The name of the thing. |
| 56 | The cover, empty, its drop area | `CoverImageField.jsx` 151, 152 | action; a note | Choose an image; JPEG, PNG, WebP, or GIF · up to 8 MB. | REWRITTEN (the note) | Choose an image; JPEG, PNG, WebP or GIF, up to 8 MB. | A8 (template chrome, "A · B"): the dot becomes a comma. The serial comma goes with it, for the site's own lists print none ("Exports, imports and local produce"). The limit is said before it is broken (T48-3(d)). |
| 57 | The cover, set | `CoverImageField.jsx` (the set state) | action; label | Replace; Remove; the picture's spoken name: the settlement's name, else "Gallery cover" | REWRITTEN (the fallback name) | Replace; Remove; the settlement's name, else "Cover image" | Each names its act; "Remove" takes it out of the form, never deletes (T49-4(f)). Not reached on the base (no upload in a local build). |
| 58 | The cover, a failed upload | `CoverImageField.jsx` 83 | error with its remedy | Upload failed. Try again. (or the uploader's own message) | REWRITTEN | Could not upload the image. Try again. (or the uploader's own message) | C8: the one form of every other failure on the page (row 63). The cropper's own lines (`ImageCropper`) are not new and are not tabled. |
| 59 | The status line, once shared | `sharing.js` 47, 48 | promise (what the shared page shows) | Your shared page is up to date. / You have changes your shared page doesn't show yet. | HELD | Your shared page is up to date. / Your shared page does not show your latest changes. | D11. Draft by C8: the state said of the page the reader asks about, in the present; and "doesn't" is the only contraction on the form. |
| 60 | The status line, a page shared before the rules changed | `sharing.js` 51, 52 | promise | This page was shared before the sharing rules changed. It shows what it showed then, until you update it. Your next update hides every secret. To keep one showing, open its eye first. To keep them all, set Hide all secrets to No. / (Private) the first two sentences | HELD | the same | D11, the chair's words approved under the owner's deferral (U5-C). No draft: each sentence carries a fact a maker needs before the next update. |
| 61 | The presses | `sharing.js` 54 to 56 | action | Share (not yet shared) / Update shared page; Preview as reader | RULED, MOVING | the same | The owner's own words. MOVING: EDIT TABS 5's order, a page's actions in the bookmark ("Share" or "Update shared page", "Preview as reader", then "Stop sharing", Z-18 point 12). |
| 62 | The press that ends a share, and its question | `sharing.js` 57; `shareSettings.js` 28, 16 | action; a question; promise | Stop sharing; Stop sharing this settlement?; Only you can open it until you share it again. | MOVING (the press); KEPT (the question); HELD (the note) | Stop sharing; Stop sharing this settlement?; Only you can open it until you share it again. | The press and the question pass both tests. MOVING with row 61. The note is D11; no word struck. |
| 63 | The presses' failures | `sharing.js` 65, 67; `shareSettings.js` 55 to 59 | error with its remedy | Could not update the shared page. Try again.; Could not open the preview. Try again.; Could not share it. Try again.; Could not save. Try again.; Could not make the private link. Try again.; Could not stop sharing. Try again.; Could not make a new link. Try again. | KEPT | the same | One form for every failure, what happened then one act (T48-3(j)); the one list's "Try again" (T49-4(g)). "Could not save" is the form's own fields kept as typed: true. |
| 64 | The fields' limits, from the server | `shareSettings.js` 60, 61 | error | The summary is over 160 characters.; The description is over 4,000 characters. | KEPT | the same | What happened; the count beside each field is its remedy. |

### S3-D. The preview (`src/copy/sharing.js`, EDIT PAGE 6's unit (V))

| # | Where | File | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|---|
| 65 | The dark bar while the preview stands | `sharing.js` 71 | state | Preview | RULED | Preview | The owner's own word (Z-15). |
| 66 | The bookmark's Actions while the preview stands | `sharing.js` 72 | action | Exit preview | RULED | Exit preview | The owner's own words (Z-15). |

### S3-E. The marks of Edit mode and the editing page (`src/components/editKit/`, EDIT KIT 3's, closed)

Read from the source: the marks draw only while Edit mode is on, and the measure's run did not turn it on.

| # | Where | File | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|---|
| 67 | A part's eye, spoken and hover | `PartMarks.jsx` 49 | action | Hide {part}; Show {part} | KEPT | the same | A verb and its object (T48-3(a)), the object being the part's own label. Approved under Z-11 point 3 (a). |
| 68 | A part's eye where it cannot open (a card held back) | `PartMarks.jsx` 34 | state (what readers see) | Hidden from readers to start with | HELD | Hidden from readers | D11. Draft by C7: "to start with" says a history the eye's closed lid does not need, the eye being inert; the chair weighs whether the maker needs to know it was held back by the forge. |
| 69 | A part's quill, spoken and hover | `PartMarks.jsx` 50 | action | Edit {part} | KEPT | the same | A verb and its object. |
| 70 | An eye's failures | `PartMarks.jsx` 37 | error with its remedy | Could not hide this. Try again.; Could not show this. Try again. | KEPT | the same | The one form (row 63). |
| 71 | Out of Edit mode, the marks left on the page | `PartMarks.jsx` 78, 79 | state (what readers see) | Hidden from readers; Edited: readers see your words | KEPT AS IT STANDS (the chair's word of 12:52 UTC on 2026-12-19: the draft took away the mark's statement of what readers see; weakening such a line is the owner's choice alone) | Hidden from readers; Edited: readers see your words | The draft was: "Edited". D11. Draft by C7: the gold quill says edited; that readers see the edit is what every edit is, and Sharing's status line says when they do. The chair weighs it for trust. |
| 72 | A person's secret's eye | `PartMarks.jsx` 133 to 136 | action; state | Hide {name}'s secret; Show {name}'s secret; Secrets stay hidden on a private link; Hidden from readers | HELD | the same | D11 (what a page withholds), drafted and held for the owner by EDIT KIT 2. No word struck. |
| 73 | The editing page, its state and presses | `EditingPage.jsx` 32 to 35 | state; action | Editing; Cancel; Save / Saving... | RULED | the same | The chair's choices shown to the owner ("Save" with "Cancel" beside it, never "Update"). |
| 74 | The editing page, its spoken name | `EditingPage.jsx` 197 | label | Editing {part} | KEPT | the same | The state and its object. |
| 75 | The editing page, its failure | `EditingPage.jsx` 40 | error with its remedy | Could not save this. Try again. | KEPT | the same | The one form. |
| 76 | The editing page, the question on leaving | `EditingPage.jsx` 36 to 39 | a question; promise; action | Leave this edit?; This edit is not saved and will be lost.; Keep editing; Discard and go back | KEPT | Leave this edit?; This edit is not saved and will be lost.; Keep editing; Discard and go back | An act that destroys names what is lost, in a question of its own with answers of its own (T48-3(e)). Each word struck in turn: "not saved" is the cause, "will be lost" the cost; both needed. |
| 77 | The editing page, the toolbar | `EditingPage.jsx` 210 to 237 | label; action | Formatting; Bold; Italic; Underline; Heading; Bulleted list; Numbered list; Add link; Clear formatting; Link URL; Apply link; Cancel | KEPT | the same | The tools' names (row 53 takes the Description's toolbar to this one's name). |
| 78 | The editing page, the three choices | `EditingPage.jsx` 42 to 44, 223 to 227 | label | Font: Lora, Nunito; Size: Small, Body, Large; Color: Ink, Sepia, Red, Slate | KEPT | the same | Each the name of a thing; the faces keep their names. Ruled with the page (Font, Size and Color, Z-5). |
| 79 | A field's spoken name | `EditingPage.jsx` 47 to 54 | label | {its lead}; Lasting effect {n}; Name; Description | KEPT | the same | The field's own lead where it has one. |
| 80 | A field's control | `EditingField.jsx` 57, 58 | action | Put back the original words | REWRITTEN | Put back the original | T48-3(a): a control is four words at most with its object, and this is five; "words" is struck, the field being words. "Original" is the reader's word for what the forge wrote. |
| 81 | A regeneration's report, its label | `regenerationReportLines.js` (`HAND_LABEL`) | label | Your hides and words | REWRITTEN | Your hidden parts and edits | C8: "hides" as a noun is no reader's word, and "words" is general where the kit's own state says "Edited". Approved under Z-11 point 3 (a); the line fails C8 as it stands (start file (d)). |
| 82 | A regeneration's report, its lines | `regenerationReportLines.js` | state (what readers see) | Still hidden: {name}, new here / a new tie / a new conflict / regenerated; No longer shown: {name}'s secret; Your words kept: {name}; Your words wait: {name} is gone. They return if it does. | HELD | the same, but "Your edit kept: {name}" and "Your edit waits: {name} is gone. It returns if it does." | D11 (what stays hidden). Draft by C8 in step with row 81. Approved under Z-11 point 3 (a). |
| 83 | The frozen settlement's line (a locked town's Library card alone) | `shareSettings.js` 31 | promise (names a plan) | A frozen settlement cannot be shared again until you reactivate it. | HELD | A frozen settlement cannot be shared until you reactivate it. | D11 (it names a plan; owed to the owner, Z-19). Draft by C7: "again" adds nothing a reader of a frozen town needs. |

### S3-F. The town editor's pages (read on `lane/town-pages-2026-12-19` at `1398195effaa`, TOWN PAGES 4's files)

BUILT BY THE TOWN LANE'S BUILDER, NOT ON THIS LANE (the chair's word of 12:34 UTC on 2026-12-19): rows 84 to 99 stand on
TOWN PAGES 4's files; rows 95 to 97 are ruled (with "the town" for the second "it") and TOWN PAGES 4 builds them.

| # | Where | File (on that lane) | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|---|
| 84 | The plus mark on Institutions, Crisis and Economics, spoken and hover; the adding page's heading | `townPages.js` (`addInstitution`, `addCrisis`, `addTrade`); `AddMark.jsx` 53; `TownAddingPage.jsx` 204 | action; label | Add an institution; Add a crisis; Add a trade good | KEPT | the same | A verb and its object; the heading names the page's task (T48-3(h) form). |
| 85 | The adding page's state and presses | `townPages.js` (`adding`, `save`, `saving`, `cancel`); `TownAddingPage.jsx` 270, 271 | state; action | Adding; Save / Saving...; Cancel | RULED | the same | Save then Cancel in the bookmark (Z-18 point 13, B1). |
| 86 | Trade goods, the two sides | `townPages.js` (`exports`, `imports`) | label | Exports; Imports | KEPT | the same | The Economics tab's own words. |
| 87 | A pick, its hook's lead | `townPages.js` (`atTable`) | label | At the table: | KEPT | the same | A label before the town's own hook; the hook is the catalogue's. |
| 88 | A pick, its press | `townPages.js` (`add`); `townFit.js` (`ADD_ANYWAY`) | action | Add; Add anyway | KEPT | the same | One verb; "anyway" names the force (T49-4(f): FORCE is the act; "Add anyway" stands in Z-8). |
| 89 | Institutions, the sizes | `townPages.js` (`size`, `sizes`, `core`, `coreTitle`); `townFit.js` (`ALL_SIZES`, `PEOPLE_LABEL`, `peopleValue`, the size spans) | label; a note | Sizes (the group); Size (the roll's head); Core, its hover "Always appears at this size."; All sizes; People; {n} or more; {Size} and larger; {Size} to {size} | KEPT | the same | Labels of things; the hover says what "Core" means in one sentence. |
| 90 | An institution's facts, as the Compendium's fold prints them | `TownAddingPage.jsx` 75 to 78 | label | Priority slider; Backing; Services; Flows into | KEPT | the same, as S2 rules the Compendium's labels | The Compendium's own labels, printed as that page prints them (another's file). "Priority slider" is judged once, in S2, where the Compendium prints it; this page follows that ruling. |
| 90a | What changes, the summary | `townPages.js` (`changes`, `added`, `changed`, `removed`, `leftAsItWas`); `exportLine`, `importLine` | label | What changes; Added; Changed; Removed; Left as it was; Export: {good}; Import: {good} | KEPT | the same | Labels of lists. |
| 91 | What changes, the lines left as they were | `townPages.js` `leftPlace` | state | {Thing} still stands, with no members.; {Thing} is still listed in a power that no longer stands.; {Thing} stays and is not taken in.; The seat of government in {town} stays empty.; Some words still name what was taken in.; {Thing} is still listed with an institution that is gone.; {Thing} still has no person of its own.; One more thing stays as it was. | KEPT | the same | Each a state in the present, plain. Approved under Z-11 point 3 (a). |
| 92 | What changes, the two warnings of weight | `townPages.js` `leftPlace` (`not_fit`, `larger_hold_most`) | state (a warning) | {Count} institutions are too big for {town}.; Institutions too big for {town} hold most of its power. | RULED | the same | Ruled by the chair and said to the owner (Z-21 point 2 (3)); "too big" is the owner's own word. |
| 93 | The page's refusals | `townPages.js` `refusalLine` | error with its remedy | {town} already has this institution.; This institution is not in the Compendium.; {town} already faces this crisis.; {town} does not face this crisis.; This crisis is not in the Compendium.; {town} cannot be changed here.; {town} already has this trade good.; {town} does not have this trade good.; This trade good is not in the Compendium.; This settlement holds custom content, so nothing can be added to it here.; {town} is canon and cannot be changed here.; {town} was changed somewhere else. Cancel and open it again.; Another edit is open. Save or cancel it first.; Save this settlement to the Library first.; Could not save this. Try again.; Could not add this. Try again. | KEPT | the same | What happened, and the act where there is one (T48-3(j)). "{town} cannot be changed here." has no act because none exists; true. |
| 94 | An institution's reasons | `townFit.js` `reasonSentence`, `sizeNote`, `takesInSentence` | state (a reason) | (the 24 sentences of lines 97 to 145: "{Name} is for a {size}...", "Needs ... in {town}.", "Not found on a ... route.", "Cannot stand beside ...", "Magic does not work in this world.", "Not forged on this route.", "Needs stronger magic.", "Not forged with these settings.", "The land here cannot support it.", "Larger than a {size}.", "Takes in ...", and the rest) | KEPT | the same | Each one fact in the present, the reader's words, the one list's "forged". Approved under Z-11 point 3 (a); every sentence was read against both tests and none fails. |
| 95 | The force warning, an institution (two forms) | `townFit.js` 158, 159 | state (a warning beside a request) | You can add it anyway. The simulator would not place it here, so parts of {town} may stop adding up. / You can add it anyway. The simulator never places it here, even when forced, so parts of {town} may stop adding up. | REWRITTEN | {town} would not be forged with it, so parts of the town may stop adding up. / {town} is never forged with it, even when it is forced, so parts of the town may stop adding up. (As built by the town lane, the chair's form in Z-23: "the town" for the second "it".) | Approved under Z-11 point 3 (a) in the chair's forms, and FAILS AS IT STANDS (start file (d)): "the simulator" is a word of the machinery (COMMON point 15; T49-3(e)), and "You can" is an opener that says nothing (C7), the press "Add anyway" standing directly below it. "forged" is the one list's act (T49-4(a)), a verb, so the theme's Forge is not made a stand-in for the engine (C10); "may" stays, since parts may or may not stop adding up (C9). |
| 96 | The force warning, a crisis, an export, an import | `townFit.js` 161, 163, 166 | state (a warning) | You can add it anyway. The simulator would not bring this crisis here / export this from here / import this here, so parts of {town} may stop adding up. | REWRITTEN | {town} would not be forged with this crisis / exporting this / importing this, so parts of the town may stop adding up. (As built by the town lane, the chair's form in Z-23.) | As row 95. |
| 97 | The cap of exports | `townFit.js` 165 | state (a fact) | {town} already exports twelve goods, the most the simulator writes. | REWRITTEN | {town} already exports twelve goods, the most a settlement is forged with. | As row 95: "the simulator writes" is the machinery's word. The same form as row 98's cap of crises. "twelve" stays a word, as the chair ruled counts in words in these sentences (Z-21 point 2 (3)). |
| 98 | A crisis's reasons and its returns | `townFit.js` 199 to 219 | state (a reason) | {town} already faces this crisis.; Needs a {size} or larger. ...; {town}'s crises were chosen when it was forged.; {town} already has {n} crises, the most a settlement is forged with.; Outside {town}'s themes.; This crisis is not in the Compendium.; Chosen in {town}'s settings.; Added by an event.; An isolated {size} can fall into famine. | KEPT | the same | Each one fact in the present, the one list's "forged". "can fall" is the true modal: an isolated town may or may not. |
| 99 | A trade good's reasons and facts, an export and an import | `townFit.js` 247 to 315 | state (a reason) | No trade produces this.; {town} already exports it.; {town} is an isolated {size}: nothing leaves it.; {town} is under siege: nothing leaves it.; Needs {resources} nearby.; Nothing is left of the {resources} near {town}.; No institution in {town} works the {resource}.; No institution in {town} makes it.; {town} eats all the food it grows.; Its trade is not at work in {town}.; Its trade in {town} exports two goods, and this is not one of them.; Counted under {good}, which {town} already exports.; Under siege, {town} exports at most three goods, by sea.; Under occupation, {town} exports at most five goods, taxed.; and the imports' four ("already imports it", "imports nothing", "Nothing in {town} needs it.", "Counted under ...") | KEPT | the same | Each one fact in the present. The colon in "{town} is under siege: nothing leaves it." gives the cause, not a reveal (W5 not met). |

### S3-G. A person's page (read on `lane/town-pages-2026-12-19` at `bc755f85563c4c08e0247c392d8c905430731560`, TOWN PAGES 4's files)

RULED AS TABLED by the chair at 12:29 UTC on 2026-12-19: row 153 "Choose a role"; row 155 "Edit {its heading}";
row 156 "Pick another." and "has"; every other row kept; row 157 the forms TOWN PAGES 4 built at
`1434a10a5a786785388cbbd718f7182540b9d7e7` stand ("{name}: {part}", "{name}, {role}", "Goal, this season", "Goal, in
life"). TOWN PAGES 4 builds them on the town lane; this lane builds none of S3-G. The name field's limit went to that
builder.

Added by the chair's word of 12:12 UTC on 2026-12-19. Read by name: `src/copy/townPages.js` and
`src/components/townPages/TownPersonPage.jsx` at that sha. Its "What changes" lines for a person are being remade on
that lane ("{name}: {part}", "{name}, {role}"); they are tabled as drafted (row 157).

| # | Where | File (on that lane) | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|---|
| 150 | The plus mark and a new person's heading; an existing person's heading | `townPages.js` (`addPerson`); `TownPersonPage.jsx` 197, 254 | action; label | Add a person; {the person's name} | KEPT | the same | A verb and its object, as rows 84 and 69. |
| 151 | The sections, by the card's own labels | `townPages.js`; `TownPersonPage.jsx` 58 to 64, 281, 282 | label | Name; Temperament, with Flaw; Goal, with This season and In life; Secret; Presentation; Hook; Tie; Standing; Title | KEPT | the same | Each the label the person's card already prints (the chair's ruling (A) for this page, Z-21 point 8), so one word for one thing (T49-4). |
| 152 | Presentation's two notes | `TownPersonPage.jsx` 231, 232 | label | Disposition: {value}; How they deal: {value} | KEPT | the same | Labels before the town's own values, each the label the person's card prints (as row 151); tested, and "Disposition" kept as the card's word. |
| 153 | A new person: the role, the institution, the name | `townPages.js` (`role`, `institution`, `none`, `name`); `TownPersonPage.jsx` 262 to 277 | label | Role (and its empty choice "Role"); Institution, with None; Name | REWRITTEN (the empty choice) | Role (its empty choice "Choose a role"); Institution, with None; Name | C7: the empty choice says its label again; it names the act it waits for instead. The labels pass both tests; their order is ruled (Z-21 point 8 (C)). |
| 154 | The page's presses | `townPages.js` (`rename`, `reroll`, `add`); `TownPersonPage.jsx` 222, 240, 277 | action | Rename; Reroll; Add | KEPT | the same | Each one verb. "Reroll" is the table's own word for a fresh roll. "Add" stands alone at the foot of a page headed "Add a person", the page's one add. |
| 155 | The constraint's press, where the person has one | `townPages.js` (`editConstraint`); `TownPersonPage.jsx` 286 | action | Edit the constraint | REWRITTEN | Edit {its heading} | C8: "constraint" is the engine's word, not the reader's, and the section above the press is headed by the field's own lead; the quill names the same act "Edit {part}" (row 69), so the same form. "Its heading" is the section's own head, the first field's lead of the person's part (`TownPersonPage.jsx` 202, 285; `src/domain/editKit/partFields.js`), which the page already prints above the press. |
| 156 | A person's refusals | `townPages.js` `refusalLine` | error with its remedy | This role is not in the Compendium.; This name cannot be used. Try another.; Someone in {town} already has this name.; A name can be at most {n} characters.; This name holds a character that cannot be used.; This person is no longer in {town}.; This no longer fits. Pick another.; Nothing else fits here.; This cannot be changed here. | REWRITTEN | the same, but "This name cannot be used. Pick another." and "This name has a character that cannot be used." | What happened, then the act where there is one (T48-3(j)); C8: one verb for one remedy ("Pick another", as the next line), and the short common word "has". "here" kept: the town editor's page is one of the places a town is changed, and the line is true of it. NAMED FOR THE CHAIR, NOT A WORD: the name's field takes 80 characters (`maxLength={80}`, lines 221 and 276) while the refusal's limit is 60 where the server gives none, so a limit the field does not keep is said only after it is broken (T48-3(d)); a builder's matter. |
| 157 | What changes, for a person (as drafted) | the town lane (being remade) | label | {name}: {part}; {name}, {role} | MOVING | (as TOWN PAGES 4 remakes them) | Being remade on the town lane when read, with no pushed form: listed as drafted, not judged (C9). |
| 158 | The page's state, presses and question | `townPages.js` (`adding`, `save`, `saving`, `cancel`, `leaveTitle`, `leaveBody`, `keep`, `discard`) | state; action; a question | Adding; Save / Saving...; Cancel; Leave this edit?; This edit is not saved and will be lost.; Keep editing; Discard and go back | KEPT | the same | As rows 76 and 85, one form on every page of the kind; the second pen's marks on it ("This edit is not saved and will be lost.", "Discard and go back") are answered at row 76 and stand for the chair. "Saving" ends in the ellipsis character in the source; the table writes three dots. |

## S2. THE COMPENDIUM'S NEW LINES SINCE THE STRICT PASS

The Compendium's Institutions page (`src/components/compendium/CatalogTabs.jsx`, `InstitutionsTab`, with the roll's
parts in `CompendiumRoll.jsx` and the sizes' words in `src/copy/townFit.js` and `SIZE_LABEL` of
`src/config/tierFacts.js`): the size filter (TOWN FIT 1, F4), the row of the sizes an institution is made for, the
fold's "People", and the folds (TOWN FIT 4, unit F). The Compendium's rows are printed by files CURES AFTER and the
town fit's lanes changed; no catalogue entry is tabled. Read from the source at the base and measured on the dev
server at 1440 and 390 (`pictures/s2-institutions-*.jpg`). A line older than the strict pass is tabled only where a
new line changes whether it is true (row 109).

| # | Where | File | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|---|
| 100 | The size filter, its options | `CatalogTabs.jsx` 521 to 524; `townFit.js` (`ALL_SIZES`); `tierFacts.js` (`SIZE_LABEL`) | label (a pick) | All sizes; Thorpe; Hamlet; Village; Town; City; Metropolis | KEPT | the same | The sizes' own names, smallest first, the smallest a "Thorpe" as the one list has it (T49-4(b)); "All sizes" names what the first pick keeps. The chosen pick is pressed, so a reader's device hears its state. |
| 101 | The roll's head over the sizes | `CatalogTabs.jsx` 544 (`head="Size"`) | label | Size | KEPT | Size | The name of the column. |
| 102 | A row's sizes (its floor, and the largest size it is made for) | `CatalogTabs.jsx` 406, 553; `townFit.js` `sizeSpan` | label (a value) | {Size} (one size); {Size} and larger (up to a metropolis); {Size} to {size} | KEPT | the same | Three plain forms, each exactly true of the catalogue's span (C9). "and larger" says the top is open; "to" names both ends. Struck word by word: each is needed. |
| 103 | The fold's first fact | `CatalogTabs.jsx` 407, 429; `townFit.js` `PEOPLE_LABEL`, `peopleValue` | label; value | People: {n} or more | KEPT | the same | The floor of people a row asks, the reader's word (not "population"); a figure as a figure. |
| 104 | The fold's fact, an institution's priority | `CatalogTabs.jsx` 430 (and the adding page, row 90) | label | Priority slider | REWRITTEN | Priority | C8, THE WORD THE CONTROL PRINTS: Create's form heads its sliders "Priorities" and names each by its value ("Economy", "Military", ...: `generate/PrioritySliders.jsx` 37 to 47), and the value printed after this label is that word. "slider" names the widget, not the thing. The page's lead, older than the pass, keeps its "priority slider" (it names the control); the adding page follows this row. |
| 105 | A row's Core mark and its hover | `CompendiumRoll.jsx` 62; `CatalogTabs.jsx` 550, 551 | label; a note | Core; Always appears at this size. | KEPT | the same | Older than the pass, but now read beside a span of sizes: "this size" could be read as any size of the span. C9: this pass could not prove from the code whether a required institution is required at every size of its span or only at its floor, so no rewording is offered; named for the chair. |
| 106 | The folds | `CompendiumRoll.jsx` 68 to 76 | NONE | (no words: a triangle at the head's right end, down while open and up while folded; the summary speaks the row's name) | KEPT | the same | The fold has no words of its own and needs none: its head is the row's name (the style guide, section 8: FOLDS). |
| 107 | The count line under a size | `CatalogTabs.jsx` 513 to 517 | state | {n} institutions | KEPT | the same | Under a size it counts the size's rows, which is true. Not new; tabled because the filter is. |
| 108 | The filter's spoken group | `CatalogTabs.jsx` 521 | NONE | (the row of options has no group name) | KEPT | the same | Each option says its size and its pressed state; a name for the row would be a new line, which this pass does not propose (the owner's rule of 2026-12-19). No line fails for want of it. |
| 109 | No match, under a search and a size | `CatalogTabs.jsx` 527 to 529 | error with its remedy | No institution matches this search. Clear it to see them all. | REWRITTEN | No institution matches this search. Clear it to see the list. | C9: older than the pass, made untrue by the new filter: with a size picked, clearing the search shows that size's rows, not all of them. The draft is true with or without a size; "again" struck by the second pen (C7). |

## S4. THE LINES THE HIDE ORDERS LEFT: THE LIBRARY, THE GALLERY AND THE HEADER

Measured on the dev server at 1440 and 390, signed out and signed in by the mock seam
(`pictures/s4-settlements-{out,in}-*.jpg`, `s4-gallery-{out,in}-*.jpg`), with the card's and the folder's menus read
from the source (`src/components/settlements/SettlementCard.jsx`, `CampaignFolder.jsx`). NOTHING HIDDEN IS DRAWN AGAIN,
WORDED OR PROPOSED: a hidden line is named only where it explains the line that now stands beside its gap. ON THE BASE
THE GALLERY STILL DRAWS ITS MAPS AND CAMPAIGNS TABS: their hiding is CURES AFTER 15's order of 2026-12-19, not in the
base (row 120). The Guide's paragraph that links to Custom content is drawn only while that door is open
(`HowToUse.jsx` 493), so it stands on no page of the base and has no row.

| # | Where | File | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|---|
| 110 | The header, both widths, signed out and in (measured) | the header's files (unit J's) | label; action | Forge; Library; Realm; Compendium; Gallery; About; Sign in, or the account's menu ("Account menu, {name}"); the footer's Pricing, Terms, Privacy, Guide, Roadmap | KEPT | the same | No hide order took a line out of the header on the base, and no line there names a hidden thing. The painted words are the owner's (T-49 point 8). |
| 111 | The Library's head, signed out (measured) | the Library's page | promise (a plan) | Save up to 3 settlements with a free account. | HELD | Save up to 3 settlements with a free account. | D11: a plan's promise. The line beside the gap where the launch skin's buttons stood. Both tests pass: no word struck; the one list's invite form ("a free account", T49-4(c)). |
| 112 | The Library's head, signed in (measured, a paid maker) | the Library's page | promise (a plan) | Unlimited saved settlements | HELD | Unlimited saved settlements | D11. Kept by both tests as a label of what the plan holds. |
| 113 | The Library's head, signed in | the Library's page | action | New campaign | KEPT | New campaign | A verb and its object. |
| 114 | The Library, empty (measured) | the Library's page | state; a note | No saved settlements; Forge your own from a sample. (signed out) / Save a settlement you forge, or forge your own from a sample. (signed in) | KEPT | the same | An empty page: a title that names what is absent and one sentence of how things come to be there (T48-3(f)). Not new since the strict pass; tabled as the lines around the gap. |
| 115 | A campaign's export menu while the launch controls are hidden (a menu of one) | `CampaignFolder.jsx` 127, 315 | action | Import notes (standing in place of "Books and export") | KEPT | Import notes | The chair's rule: a menu left with one row is not drawn and its row stands in its place (Z-11 point 5 (b)). A verb and its object. |
| 116 | A campaign's line for a plan the viewer lacks | `CampaignFolder.jsx` 217 | promise (a plan) | Available again with Cartographer | HELD | Available with Cartographer | D11 (a plan). Named because it stands beside the hidden export rows. Draft by C9: "again" says the viewer once had the rows, which this pass could not prove of every viewer who reads it. |
| 117 | A saved settlement's card, its menu, where "Canonize" is hidden by its switch | `SettlementCard.jsx` 589 to 640 | action | Move to {campaign} / Add to {campaign}; (a new campaign's row); Remove from campaign; Destroy | KEPT | the same | The rows that stand around the gap; each a verb and its object (T49-4(f)). |
| 118 | A canon settlement's card, its menu's state | `SettlementCard.jsx` 574 | state | Canon. Names locked | REWRITTEN | Canon: names locked | W12: two fragments in a row ("No X. No Y."); one state with its consequence. Reached only by a settlement made canon before the switch closed. |
| 119 | A saved settlement's card, its edit control (measured in S3's run) | `SettlementCard.jsx` 565; `en.js` 1848, 1849 | action | Edit (spoken "Edit {name}") | KEPT | the same | A verb, its spoken name with its object (T48-3(f)). |
| 120 | The Gallery's tabs (measured) | the Gallery's page | label | Settlements; Maps; Campaigns | MOVING | (Maps and Campaigns hidden by CURES AFTER 15; not worded) | When the other two are hidden, "Settlements" stands as a row of one tab: whether a tab row of one is drawn is CURES AFTER 15's to build by the chair's order; no word is proposed. |
| 121 | The Gallery, empty (measured) | `GalleryList.jsx` 152 to 172 | state; action | No settlements yet.; Dismiss (spoken "Dismiss the gallery invitation") | KEPT | the same | Not new since the strict pass; ruled for this page (T-45 point 2 (d)). |

## S5. THE SIGN-IN DIALOG, AS IT STANDS (every row HELD)

Measured on the dev server at 1440 and 390, signed out, the header's "Sign in" pressed (`pictures/s5-signin-*.jpg`);
the dialog's other states read from `src/copy/en.js` (`auth`, lines 187 to 354). The local build prints its own line
("Sign-in is off here."), since it holds no server. EVERY ROW IS HELD (the start file, S5): the drafts are by the two
tests alone, for the chair.

| # | Where | File | Kind | As it stands | Verdict | Draft | Reason |
|---|---|---|---|---|---|---|---|
| 130 | The dialog's title and close | `en.js` 188; the dialog | label; action | Sign in; Close | HELD | the same | One word each; T49-4(d). |
| 131 | The two tabs | `en.js` 219, 218 | label | Sign in; Create account | HELD | the same | The one list's pair. LOOK SITE 4's note stands: the tab and the submit share "Sign in", told apart by what they are and the tab's pressed state (T-48 point 5 (d)). |
| 132 | The fields | `en.js` 326 to 328 | label | Email; Password; Confirm password | HELD | the same | Labels that stay when typed in (T49-3(g)). |
| 133 | The password's mark | `en.js` 209, 210 | action | Show (spoken "Show password"); Hide (spoken "Hide password") | HELD | the same | The printed word begins its spoken name in each state. |
| 134 | Remember me | `en.js` 330 | label | Remember me on this device | HELD | Stay signed in on this device | C8: "Sign in" is the one list's pair, and the draft says what the box does in its words. |
| 135 | The submit, the reset link, the divider | `en.js` 219, 211, 197 | action; label | Sign in; Reset password; OR | HELD | the same | T49-4(d) ("Reset password"). |
| 136 | The other ways (measured) | the dialog | action | Sign in with Discord; Sign in with Google; Email me a sign-in link | HELD | the same | The printed words agree with the one list. The copy file's unused "Continue with Discord" and "Continue with Google" (`en.js` 191, 193) are not printed. |
| 137 | The local build's line | `en.js` 331 | state | Sign-in is off here. | HELD | the same | True of a build with no server; no word struck. |
| 138 | Create account, its line | `en.js` 189 | one reason beside a request | A free account saves your settlements and opens every size. | HELD | the same | T48-2(b): one reason beside the request. |
| 139 | The consent | `en.js` 354 | a consent | By continuing you agree to the Terms and Privacy Policy. | HELD | the same | D11 (a consent): the owner's. |
| 140 | The waits | `en.js` 215, 216 | state | Working...; Sending... | HELD | Signing in...; Sending... | T48-2(c): a wait names the step under way; "Working" names none. |
| 141 | The link sent | `en.js` 261 | state | Check {email} for a sign-in link. It works for one hour. | HELD | the same | Both tests pass. |
| 142 | The link's two follow-ups | `en.js` 220, 221 | action | Resend link; Use a different email | HELD | the same | Both tested: each a verb and its object; no word struck. |
| 143 | The failures | `en.js` 333 to 352, 201 | error with its remedy | Something went wrong. Try again.; That email or password did not work.; Too many attempts. Try again in a few minutes.; No network. Check your connection.; Your email address is not confirmed yet. Check your inbox for the confirmation link.; Your password must be at least six characters.; That email may already have an account. Try signing in, or reset your password.; Those passwords do not match.; Enter a new password to continue.; Enter your email address to continue.; Sign-in did not complete. Try again.; The account was not created. Try again.; Sending the reset link failed. Try again.; The sign-in link was not sent. Try again.; The sign-in did not complete. Try again.; Sign-in failed. Please try again. | HELD | the same, but: "Sign-in did not complete. Try again." for all three forms of that failure (the plain, "The sign-in ..." and "Sign-in failed. Please ..."); "Too many attempts. Try again later."; "Sign in, or reset your password." for "Try signing in, or reset your password."; "Your email is not confirmed. Check your inbox for the confirmation link."; "Enter a new password."; "Enter your email."; "The reset link was not sent. Try again." | T48-3(a) and E12: no "please"; T49-4(g) the one form "Try again"; T48-2(c): no forecast of a wait ("in a few minutes"); T49-4(d): "Sign in" as the pair prints it; C8 one form for one failure, and the field's own word "Email"; C7 "yet" and "to continue" struck. |
| 144 | Reset password, in the dialog | `en.js` 230 to 240 | action; error; state | Continue; No account was found for that email. Check the spelling, or create an account.; This account has no security question, so it cannot be reset this way. Sign in with an email link instead.; Answer your security question to confirm this account is yours.; Answer; Check answer; Check your email for a reset link.; That answer did not match. Check it and try again.; Too many attempts. Try again in a few minutes.; Account recovery is unavailable. Try again later.; Use a different email | HELD | the same, but "Too many attempts. Try again later." and "... Ask for a sign-in link instead." | As row 143 (no forecast); C8, the "sign-in link" of row 136. "Continue" is allowed between the steps of one flow (T48-3(a)). |

Rows 143 and 144 BUILT as ruled but "Too many attempts. Try again in a few minutes.", kept in both by the chair's word of 13:23 UTC on 2026-12-19 (the one list's guard refuses "Try again later."); by the same word the two written copies of "Sign-in failed. Please try again." in `src/lib/auth.js` and `src/lib/authSecurity.js` take "Sign-in did not complete. Try again.".

## THE LETTERS (measured at the base)

Measured on the built page of each part, every visible element with words of its own: its size, its ink and the
contrast of the ink on the nearest opaque ground (the paper `#FBF5E6` where no ground is set), listing what stands
under the floor of T49-3(a) (a sentence 14 px or more, a small capitals label 12 px or more, nothing under 12, quiet
text 4.5 to 1 or better). A reading over a blot's mask is not a true contrast and is named so.

| Part | Where | Size | Ink on ground | Under the floor | Whose |
|---|---|---|---|---|---|
| S1 | The forging screen, title and steps | 17 px | `#1B1408` on the paper; the paper's tone on the black blot (about 16 to 1, by the drawing) | nothing | FORGING 1, done |
| S3 | A settlement's page: the bookmark, Sharing, the marks, the editing page | (a settlement's page keeps its own scale) | | listed, not judged (the start file) | |
| S2 | The Compendium's Institutions page, 1440 and 390 | 14 px the options; 12 px "Size" (small capitals) and the search field's hint at 390 | `#6B5340` on `#F7F0E4`, 6.31 to 1 | nothing. The chosen option's reading of 1.04 to 1 is the paper-tone words measured against the page, not against the black blot they stand on | CURES AFTER 15 |
| S4 | The Library's head, signed out | 12 px | `#4A3B22` on `#F7F0E4`, 9.56 to 1 | a sentence at 12 px: "Save up to 3 settlements with a free account." (old 12 px, new 14 px) | the Library's page; its lane's, through the chair |
| S4 | The Library, empty | 12 px | `#2C2210`, 13.80 to 1 | a sentence at 12 px: "Forge your own from a sample." and, signed in, "Save a settlement you forge, or forge your own from a sample." (old 12, new 14) | as above |
| S4 | The Library's head, signed in | 12 px | `#1B1408`, 16.12 to 1 | "Unlimited saved settlements" at 12 px: a label, so at the floor; passes | |
| S4 | The Library's samples, their label and facts | 12 px | `#9C8068` on `#F7F0E4`, 3.25 to 1 | quiet text under 4.5 to 1: "Samples", and each sample's size and terrain line (old `#9C8068`, new an ink at 4.5 or more, such as `#6B5340` at 6.31) | as above |
| S4 | The Library's samples, their descriptions | 12.5 px | `#4A3B22`, 9.56 to 1 | a sentence under 14 px; but a sample's prose is the town's own voice, so it is listed and not judged | |
| S4 | The Gallery, 1440 | | | nothing measured under the floor | |
| S5 | The sign-in dialog's title, close and first tab | 18, 14 and 12 px | `#C9A24C` (the gold) on `#FFFBF5`, 2.33 to 1 | quiet text under 4.5 to 1 (old the gold, new an ink at 4.5 or more; the style guide's deeper gold `#AE8222` reads about 3.2 to 1, still under) | the sign-in family: HELD, PAPER 4 at work on its edge |
| S5 | The sign-in dialog's second tab | 12 px | `#9C8068` on `#FFFBF5`, 3.57 to 1 | quiet text under 4.5 to 1 | as above |

## THE SECOND PEN

### Over S1

One read-only helper, given the S1 part and sections C to E of the strict file alone, made 10 marks. Each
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

### Over S3

One read-only helper, given the head and the S3 part with sections C to E of the strict file alone, made 28 marks,
counting a mark on two rows twice; each is answered once below:

| Mark | Row | The mark | Answer |
|---|---|---|---|
| 1 | 20 | "Jump to" is a verb phrase, not a name. | KEPT: the style guide's ruled name for the fold (section 8). |
| 2 | 26 | "narrative" beside "narration". | Moot: rows 25 and 26 are hidden on the base and are now listed, not worded (mark 18). |
| 3 | 30 | "0/2000" beside "0 / 160". | KEPT here: the Gallery's own line, not new; named for the consistency pass. |
| 4 | 43 | "by default" is the settings form's word. | KEPT: in a held line, and the plain word a maker reads for what a town hides from the start; the chair's to weigh. |
| 5 | 44 | "a thing" where the kit says "part". | KEPT: held with no draft until the owner's database change (Z-11 point 3 (a)); named for the chair. |
| 6 | 46 | "version" beside "dossier". | TAKEN: "Share the AI-narrated dossier". |
| 7 | 57 | "Gallery cover" beside "Cover image". | TAKEN: the fallback spoken name reads "Cover image". |
| 8 | 58 | "Upload failed." outside the one form. | TAKEN: "Could not upload the image. Try again." |
| 9 | 53, 77 | "Link URL" where the share's link is an "address". | KEPT: the spoken name of a field that takes a web address, the reader's common word; the share's "address" is another thing. |
| 10 | 78 | "Body" is the typesetter's word. | KEPT: ruled with the page (Font, Size, Color; Z-5); named for the chair. |
| 11 | 82 | The draft broke the grammar and narrowed to one edit. | TAKEN: "Your edit kept: {name}" and "Your edit waits: {name} is gone. It returns if it does.": each line names one part's edit, so the singular is true. |
| 12 | 90 | "Priority slider" fails C8 and is still kept. | TAKEN in part: it is judged once, in S2, where the Compendium prints it; this row follows that ruling. |
| 13 | 91 | "Some words" names nothing. | KEPT: the line stands where the words that still name the absorbed institution are many and scattered; this pass could not prove a shorter exact form (C9). |
| 14 | 93 | "custom content" is the system's term. | KEPT: the site's own name for that kind of content; the line is true and its feature's door is hidden, not gone. |
| 15 | 95, 96 | "A forge" makes the theme's word a stand-in for the engine. | TAKEN: "{town} would not be forged with it, so parts of it may stop adding up.", and the same form for the rest. |
| 16 | 97 | "the most a forge gives" beside row 98's form. | TAKEN: "the most a settlement is forged with". |
| 17 | 97, 99 | Numbers as figures. | KEPT: the chair ruled the counts of these sentences in words (Z-21 point 2 (3)); the one form holds. |
| 18 | 25, 26 | Worded, though hidden on the base. | TAKEN: listed, not worded. |
| 19 | 27a | HELD does not follow from "hidden, not worded". | TAKEN: KEPT, listed and not worded. |
| 20 | 47 | "Readers see" claims before the share is updated. | TAKEN: "The page will show" restored. |
| 21 | 28 | Comments does print a part named "Comments". | TAKEN: the reason now says so; the rule is met. |
| 22 | 80 | Five words, not four. | TAKEN: "Put back the original" (REWRITTEN). |
| 23 | 90 | The verdict does not follow. | As mark 12. |
| 24 | head | Row 62 has a held note, so by the head's rule it is held. | TAKEN: counted as held. |
| 25 | head | The app words did not match. | TAKEN: recounted over the changed lines alone (395 to 327), and the part's figure moved by that difference. |

### Over S2, S4, S5 and THE LETTERS

One read-only helper, given the head and those parts with sections C to E of the strict file alone, found every
count true and made 18 marks. Each answered:

| Mark | Row | The mark | Answer |
|---|---|---|---|
| 1 | 109 | "again" earns nothing. | TAKEN: "Clear it to see the list." |
| 2, 3 | 114 | "your own" and "saved" could be struck. | KEPT: lines older than the pass, ruled in the Library's strict unit and tabled only as the lines around the gap; they are not reworded here. |
| 4 | 116 | HELD with "no draft". | TAKEN: a draft given (mark 5). |
| 5 | 116 | "again" unproven of every viewer. | TAKEN: "Available with Cartographer" (C9). |
| 6 | 120 | KEPT does not follow when two of the three tabs are leaving. | TAKEN: MOVING (CURES AFTER 15's order); the counts moved (S4 kept 7, moving 1). |
| 7 | 121 | "yet" forecasts. | KEPT: ruled for the page (T-45 point 2 (d)); older than the pass. |
| 8 | 133 | "Hide password" not covered by the reason. | TAKEN: the row now names both states, each printed word beginning its spoken name. |
| 9 | 139 | "continuing" and "Privacy Policy". | KEPT: a consent, the owner's alone (D11); named for the chair. |
| 10, 12 | 141, 143 | "one hour" and "six" as figures. | KEPT: the one form of counts in words in these sentences, as row 97 follows the chair's ruling (Z-21 point 2 (3)); the chair rules the form once for the site. |
| 11 | 142 | No reason. | TAKEN: the reason written. |
| 13 | 143 | "email address" beside "Email". | TAKEN: "Your email is not confirmed." and "Enter your email." |
| 14 | 143 | "yet" adds nothing. | TAKEN. |
| 15 | 143 | Three forms of one failure. | TAKEN: "Sign-in did not complete. Try again." for all three. |
| 16 | 143 | Two forms of a link not sent. | TAKEN: "The reset link was not sent. Try again." |
| 17 | 143 | "to continue" earns nothing. | TAKEN. |
| 18 | 144 | "email link" beside "sign-in link". | TAKEN: "Ask for a sign-in link instead." |

AFTER THE CHAIR'S RULING OF S1 (Z-22 point 7, 11:58 UTC): row 17 is KEPT, the strict pass having ruled its line
(strict C, row X2); S1's counts moved to 7 kept and 10 rewritten.

### Over S3-G (a person's page)

One read-only helper, given S3-G and the counts' S3 row with sections C to E alone, made 13 marks. Each answered:

| Mark | Row | The mark | Answer |
|---|---|---|---|
| 1 | 153 | The empty choice "Role" says its label again. | TAKEN: "Choose a role". |
| 2 | 154 | The bare "Add" beside "Add a person". | KEPT: the page's one add, under that heading; the reason says so. |
| 3 | 156 | "Try another." and "Pick another." | TAKEN: "Pick another." for both. |
| 4 | 156 | "holds" for "has". | TAKEN. Naming the character is a new line: not proposed. |
| 5 | 156 | "here" hints at another place. | KEPT: true; the reason says why. |
| 6, 7 | 158 | The leaving question's body and "go back". | KEPT: one form with row 76 on every page of the kind; for the chair. |
| 8 | 158 | "Saving..." in which form. | ANSWERED: the source prints the ellipsis character. |
| 9 | 152 | "Disposition" untested. | TAKEN: the reason says it is the card's own label, tested. |
| 10 | 155 | "its heading" unproven. | TAKEN: its source cited (the first field's lead, `partFields.js`, printed above the press). |
| 11 | 157 | Drafted lines cannot be KEPT. | TAKEN: MOVING, listed as drafted and not judged. |
| 12 | 153 | KEPT rested on the order, not the words. | TAKEN: the reason now tests the labels apart from their order. |
| 13 | counts | The S3 label is narrower than its rows. | TAKEN: renamed; the counts moved (S3: 49 kept, 15 rewritten, 6 moving; the whole: 71, 28, 1, 40, 7). |
