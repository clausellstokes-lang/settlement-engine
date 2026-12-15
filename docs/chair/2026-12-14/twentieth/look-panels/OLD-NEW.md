# LOOK PANELS 1: what changes for a person, part by part

The picture rule of T-32 point 3: the new form alone, at most four pictures a part, each looked at; what the old one
did that the new one does not, in words.

## Part 1: the state's badge (`src/components/primitives/StateBadge.jsx`)

Where a person meets it: on a saved settlement's page head ("Raw" or "Narrated", at the strip's right), and on Home's
demonstration cards ("Draft", "Raw", "Narrated").

What changes: the word no longer stands in a small filled, rounded box with an edge of its own colour. It stands as a
plain word in the page's own inks, the same size and weight, read from the root: Draft and the pre-play state in the
entry's brown, Canon in the deepest ink, a pending event in the rubric's red, Narrated in the strong ink, Raw in the
secondary ink.

Pictures: `pictures/p1-state-badge-page-1366.png` and `pictures/p1-state-badge-page-390.png` (a saved town's page
head; "Raw" at the right; the Draft chip and the strip's box beside it are part 2 and still old here, and the "Back to
list" button is LOOK SITE 1's); `pictures/p1-state-badge-home-1366.png` (Home's demonstration card, "Raw" in its
head). Seen: the word reads at both widths; nothing overlaps; no box is drawn.

| What the old one did | The new one |
|---|---|
| Each state had a tinted ground and an edge of its own colour (six colour sets) | None: the word alone, in one of the page's inks. The word, its role of status, its spoken name, its tip and its suffix are kept. |
| Narrated was drawn in a violet and Raw in a brown of its own | Both in the page's inks (strong and secondary); the word tells them apart. |

No word changed, added or cut.

## Part 2: the saved page's head strip and the phase's chip (`SettlementDetail.jsx`, `settlement/PhaseBadge.jsx`)

Where a person meets it: at the top of every saved settlement's page, above the dossier: "Back to list", the name, the
phase ("Draft" or "Canon", with the count of events in canon, and "Clock-bound" where the world's clock holds it), the
state ("Raw" or "Narrated"), the edited mark ("Edited · n"); on the Edit face also "Mark Canon" or "Reset", "Revert to
Raw" and the toolbar's verbs.

What changes: the strip no longer stands in a filled, edged box; it is a plain line on the page, closed by one hairline.
The phase is a plain word in the page's ink (Draft in the entry's brown, Canon in the deepest ink), no longer a filled
chip; "Clock-bound" and "Edited · n" are plain words too.

Pictures: `pictures/p2-page-head-read-1366.png`, `pictures/p2-page-head-read-390.png` (the read face) and
`pictures/p2-page-head-edit-1366.png` (the Edit face; its buttons are the shared button, LOOK SITE 1's, still rounded on
this lane; the "Apply Saved Configuration" line under it is part 6). Seen: one line at a desk's width, the hairline
under it; at a phone's width the state word stands at the right on the same line; nothing overlaps.

| What the old one did | The new one |
|---|---|
| A filled, edged box held the strip | A plain line and one hairline |
| An arrow drew beside "Back to list"; a turning arrow beside "Revert to Raw"; a pencil beside "Edited · n" | No icon (the look's law); the words and the controls are kept |
| Draft and Canon were filled chips of their own colours (Canon light on dark green); Clock-bound a gold chip; Edited an edged slate mark | Plain words in the page's inks |

No word changed, added or cut.

## Part 3: the export's sheet (`settlement/ExportSheet.jsx`)

Where a person meets it: "Export Dossier" on a saved page, and a made draft's export, once exports are open. IN THIS
RELEASE THE EXPORT STANDS BEHIND THE LAUNCH'S GATE: pressing it opens "Available at launch" (the launch skin, kept by the
owner's ruling, not this lane's), so the sheet is not reached on the page and no picture of it is taken; its form is held
by its guard (`tests/components/lookPanelsExportSheet.test.jsx`).

What changes: the sheet is one sheet of the page's paper over the dimmed page with no shadow, its edges and rules in the
page's hairline. The title and each kind of export lose their icons. The kinds are no longer white boxes: each is an
entry ruled off from the next, the picked one still marked by its tick. The close is the word "Close" in place of an X.

| What the old one did | The new one |
|---|---|
| A shadow under the sheet; tan edges and rules | No shadow; the page's hairline |
| An icon beside the title and one beside each kind (a pencil, a bookmark, a clock, two swords, a page) | None |
| Each kind a white box with an edge, the picked one washed and edged darker | Ruled entries; the pick is its tick and its pressed state, as before |
| An X closed the sheet | The verb "Close" closes it |

WORDS, old beside new (the owner's to strike): ADDED one visible word, "Close", where the X glyph stood; it was already
the control's spoken name. Nothing cut or changed.

## LOOK PANELS 2, part 1: the saved page's head line (T-43 point 6 (c))

Where a person meets it: at the top of every saved settlement's page. In read mode the dark bar under the line already
holds the way back ("‹ Library"), the name and the lifecycle's steps ("Saved" among them).

What changes: IN READ MODE THE LINE IS NOT DRAWN. "Back to list", the name, the phase's mark ("Draft") and the raw or
narrated mark ("Raw", "Narrated") leave the read face; the mark of hand-edited prose ("Edited · n", with its tip) is one
word of the bar's line of facts, after the tier, the population and the route. IN EDIT MODE THE LINE STAYS WHOLE, and its
phase mark prints the lifecycle's own label: "Saved" where it printed "Draft" (Canon stays "Canon").

| Visible word | Old | New (for the owner's veto) |
|---|---|---|
| the read face's head line | "Back to list", the name, "Draft", "Raw" or "Narrated", "Edited · n" | not drawn (the bar holds the way back, the name and the stage) |
| the mark of hand-edited prose, read face | in the head line | "Edited · n" in the bar's line of facts, its tip the same words |
| the phase's mark, edit face | "Draft" | "Saved" (`lifecycle.labels.saved`) |

| What the old one did | The new one |
|---|---|
| In read mode, "Back to list" cleared the open settlement and the neighbour-link state on the page itself | The bar's "‹ Library" goes to the Library by the route, as it did beside the line; the edit face keeps "Back to list" whole |
| In read mode, the tips "No narrative" and "Narrative added" stood on the raw or narrated mark | None on the read face (ruled: the mark leaves); a narrated town's bar keeps its choice of view, "Narrated" and "Raw" |
| In read mode, "Draft" and its tip stood beside the bar's "Saved" | The bar's steps alone |

No proof picture was taken for this part (T-32 point 3 (e): pushed when whole; the chair's own pictures stand).

## LOOK PANELS 2, part 2: the dialog and its close (`primitives/Dialog.jsx`, `primitives/DialogClose.jsx`)

Where a person meets it: every confirm, choice and name prompt of the site (Mark Canon, Revert to Raw, Reset, the
Library's and the account's confirms, the admin's), and every pop-up whose door is the shared one: Feedback & support,
the command palette, the card of next steps after a town is made, the table view, the dossier's ladder, the successor's
prompt, and the "Available at launch" dialog.

What changes: the plate is the page's paper over the dimmed page, its edge and its head's rule the page's hairline; the
head is no longer a tinted band; a choice is an entry ruled off from the next, not a rounded filled box; the name
field is a ruled slip, no fill and no corner. THE CLOSE PRINTS THE WORD "Close" where a cross stood alone (T-42 point 4
(c), (d)): underlined in the page's strong ink, its pressed area the old box's (36 at a desk, 44 on a phone). On the
world map every dialog and door keeps its old form (the map's icons' gate).

| Visible word (for the owner's veto) | Old | New |
|---|---|---|
| the shared dialog's close (spoken "Close") | × | Close |
| the shared door, each caller (spoken "Close", "Close feedback", "Close the command palette", "Close" + the evening's title on the table view) | × | Close |
| the card of next steps' close (it draws the shared door) | × | Close (its place, size and steps unchanged) |
| the "Available at launch" dialog's close (the shared door) | × | Close |

| What the old one did | The new one |
|---|---|
| The head stood in a tinted band | An unfilled head over one hairline |
| A choice was a rounded box of the tinted ground | An entry ruled off by a hairline |
| The name field was a rounded box of the tinted ground | A ruled slip on the paper |
| The cross was hidden from a screen reader and the name came from the label alone | The word is visible and held in the label; the label is unchanged |

No proof picture yet (T-32 point 3 (e)).

## LOOK PANELS 2, part 3 (the shared small parts), the card (`primitives/Card.jsx`)

Where a person meets it: the edit face's provenance block, the narrator's inline card and the world's certification
panel; the temperament picker; the DM screen; the table's ledger; the auspice panel; the surveyor's note; the action
rail's card.

What changes: the card is an entry. Its words stand on the page's paper with one hairline under them, no longer in a
box of its own ground with an edge, a rounded corner and a lift. A suggestion's title takes the entry's brown (it was
an amber of its own), a danger's the rubric (a red of its own), an info's the strong ink (a blue of its own).

| What the old one did | The new one |
|---|---|
| A tinted ground per variant (white, amber, rose, blue), an edge of the same hue, a rounded corner and a shadow | No ground, no edge box, no corner, no shadow; one hairline under the entry |
| Titles in four colours of their own | Titles in the page's inks |

No word changed, added or cut. No proof picture yet (T-32 point 3 (e)).
