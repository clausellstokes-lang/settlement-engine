# LOOK NOTES B 1: the new forms, and what the old ones did that the new ones do not

Pictures of the new form only (T-32 point 3 (c)), at most four a surface, on this lane's own tree, drawn in the site's
own faces: a scratch page outside the repository that takes the tree's `src/index.css`, `a11y.css`, `organic.css`,
`organicVars.css` and `public/`, and mounts the real tab with rows built by the real `collectChronicle`. Before each
shot the page waits for its faces and checks by name that the faces it uses are loaded (Lora; Nunito where a label is
drawn); a shot whose check fails is not saved. No console error on any of the four.

## The Chronicle

| Picture | What it shows | What I saw |
|---|---|---|
| `pictures/01-chronicle-maker-1366.png` | The maker's Chronicle on a desk: a world row with its whole address, two authored rows and a party row | The day in the margin at the left; each title bold with its source word in red small capitals beside it; the summary beneath; on the world row the chain of three links parted by the chain's mark, "AFFECTS" with four linked towns and "+2", "BECAUSE grain shortage"; a hairline between rows; no box, stripe or icon |
| `pictures/02-chronicle-maker-390.png` | The same on a phone | The day folds in above each title; every line wraps inside the page; the address lines read whole |
| `pictures/03-chronicle-reader-1366.png` | A reader's public page: the projected chronicle | Two rows with no day (the projected rows carry none), the margin held open; titles, source words and summaries as handed; no address line |
| `pictures/04-chronicle-empty-390.png` | The empty Chronicle on a phone | The one italic sentence "No chronicle yet." on the page |

What changes for a person: the Chronicle reads as the annals of a book page, like the rebuilt tabs: the day stands in the
margin, the event's name leads each entry with who drove it said once in a small red word, and the links of the
address are drawn as the page's own links. Every word it printed it still prints, in the same order.

### WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT

From my reading of the old and the new markup and one mounted walk of each (`tests/ui/chronicleLookMount.test.jsx`; the
old tab at the base `f6977b10a6c5`):

| What the old one did | The new one |
|---|---|
| Coloured each row by its source: a coloured left edge and the source tag in that colour (oxblood for the party, gold for an authored change, sepia for the world) | One ink: the source is said by its word alone (Party, Edit, World), which always carried it; no edge. The look has no stripe and no new colour |
| Drew the source word inside a small square-edged tag | The word stands bare as the kit's clerk's word; its hover words are kept |
| Parted the levels of the address chain with a small chevron icon | The same parting drawn by the page's sheet as a mark (never printed, as the icon was not); the look has no icon that is not a logo |
| Drew the linked names in the old link's gold and bold | Drawn in the look's link form (the words' own ink and weight, the hairline underline); the same links, the same press |
| Set the empty sentence centred | Set at the page's left, as History's empty line |
| Raised its own type sizes on a phone (the phone floors) | The kit's five sizes of writing, which set the phone's sizes for every rebuilt tab |

No word, control, link, anchor or hover line is lost.

## Versions

The maker's alone: Versions has no reader's face. Taken through the same scratch page, mounting the real tab with a
saved town's history (two snapshots and four milestones) and its generation receipt, and an unsaved town.

| Picture | What it shows | What I saw |
|---|---|---|
| `pictures/05-versions-saved-1366.png` | Your town's version history on a desk | "Timeline" as the page's head with "6 entries" beside it; the name field as one ruled line with its label above and "Take a snapshot" beside it; each moment with its kind and time in the margin and its name bold; each snapshot's two actions as underlined words; the receipt after a hairline, its title in the page's red where it needs review, its findings in red |
| `pictures/06-versions-saved-390.png` | The same on a phone | The kind and time fold in above each name; the field takes the width and the verb goes under it; nothing runs off |
| `pictures/07-versions-confirm-1366.png` | The revert's confirm open on one snapshot | "Confirm? Reverting creates a new snapshot first." in red, then "Revert" and "Cancel"; the other snapshot keeps its two actions |
| `pictures/08-versions-unsaved-390.png` | An unsaved town on a phone | "0 entries"; the two italic lines (save to start snapshots; no history yet); the receipt, coherent, in the page's ink |

What changes for a person: version history reads as a page of the book. The moments stand as entries of the annals,
with their kind and time in the margin, and the actions are plain underlined words. Every word, every action and every
step of a revert is as it was.

### WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT

From my reading of the old and the new markup and one mounted walk of each (`tests/ui/versionsLookMount.test.jsx`; the
old tab at the base `f6977b10a6c5`):

| What the old one did | The new one |
|---|---|
| Drew a vertical rule down the timeline with a round dot at each moment, the dot coloured by kind (gold snapshot, green canon, amber export, slate edit, body ink save), and the kind and time in that colour | The kind and time in the margin key in one ink; no rule, no dot; the kind's word always carried it |
| Drew the actions as boxed buttons: "Revert" as a warning button, a picked "Comparing this" as a filled button | Every action the kit's verb; a picked compare is the kit's pressed verb (its rubric underline) and says "Comparing this" |
| Drew the name field as a bordered box | The kit's ruled slip (one line under the typed words) |
| Set the errors and the confirm's words in amber | In the kit's rubric ink |
| Drew the generation receipt as a filled box with an edge, green when coherent and red when it needed review | The kit's entry after a hairline, in the page's ink; when it needs review its title and its findings are in the rubric ink |
| Raised its own type sizes on a phone | The kit's five sizes of writing |

No word, action, step of a restore or its confirm is lost. NOT REBUILT: the comparison panel the two "Compare" picks
open (`VersionDiffView.jsx`) still draws in the old look (see STATE, NOT BUILT).
