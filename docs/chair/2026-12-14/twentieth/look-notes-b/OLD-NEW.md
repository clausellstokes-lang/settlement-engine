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
