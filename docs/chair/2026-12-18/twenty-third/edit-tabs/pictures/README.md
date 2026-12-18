# Pictures: Edit mode on the NPCs and Relationships tabs (EDIT TABS 1)

Taken from the BUILT site (`vite build --mode e2e`, then `vite preview`), at 1440 and 390 px wide, twice the pixels. A town is
forged and saved by the site's own mock sign-in, then its own page is opened. Each tab has three pictures: Edit mode on; after
one eye is pressed; and the page after Edit mode is turned off. The towns differ between the two widths (each is forged afresh).

## Faults first

1. AN EYE CANNOT HIDE ON THIS BUILD. In the e2e build there is no server to write the hide to, so the press fails, the eye stays
   open and the kit's line "Could not hide this. Try again." shows by the part (the `2-one-hidden` pictures). This is the kit's
   failure line working as built; the closed lid cannot be pictured here until the server half is in the combined copy.
2. ON THE NPCs TAB THE FAILURE LINE BREAKS THE CARD'S HEAD. The line stands inside the person's head line (the fold's summary), so
   the fold's small triangle drops to a line of its own under it (`npcs-*-2-one-hidden`). The kit places the line; named to the
   chair, not changed here.
3. AT 390 PX A TIE'S EYE FALLS BELOW THE TIE'S FIRST LINE. The tie's head ("A, kind, B") wraps on a phone and the eye floats at the
   right of the wrapped line, leaving a gap above the role line (`relationships-390-1-edit-mode`).
4. The quills on the NPCs tab stand only on people who carry a constraint (as ruled); a tie shows no quill (its quill waits).

## The pictures

| file | what it shows |
|---|---|
| `npcs-1440-1-edit-mode.jpg`, `npcs-390-1-edit-mode.jpg` | Edit mode on: an eye on every person, a quill on each person with a constraint, in the marks' column (desk) or floated right (phone) |
| `npcs-1440-2-one-hidden.jpg`, `npcs-390-2-one-hidden.jpg` | the first person's eye pressed: the failure line (fault 1) |
| `npcs-1440-3-after-edit-mode.jpg`, `npcs-390-3-after-edit-mode.jpg` | Edit mode off: no mark on the page |
| `relationships-1440-1-edit-mode.jpg`, `relationships-390-1-edit-mode.jpg` | Edit mode on: an eye on every tie and conflict; no quill |
| `relationships-1440-2-one-hidden.jpg`, `relationships-390-2-one-hidden.jpg` | the first tie's eye pressed: the failure line (fault 1) |
| `relationships-1440-3-after-edit-mode.jpg`, `relationships-390-3-after-edit-mode.jpg` | Edit mode off: no mark on the page |

A census made beside the pictures on the built site (two towns): every person carries one eye; a quill stands on exactly the people
whose card prints a constraint (3 of 11 and 4 of 11); out of Edit mode no mark stands.
