# LOOK CHROME 1: old beside new, for the owner

Each picture is one file: OLD on the left (the app built from the join's tip `374158f6`), NEW on the right (this lane).
The same born town in both: the fixed village of the browser cases (`e2e/support/pageProof.js :: makeSettlement`),
saved in the maker's Library ("Oxtetzal") and shown in the Gallery as "Dunham" (the cases' fixed listing). No hosted
service and no real account: the maker is the cases' mock account, the reader is a visitor who is not signed in.
Every picture was looked at before it was pushed. Taken at 22:30 to 22:34 UTC on 2026-12-14, one device pixel a pixel.

## SURFACE 1: THE INDEX OF TABS (`pictures/index-*.png`)

1. `index-1-maker-1366.png`, the maker's saved town at a desk, the Summary group open.
2. `index-2-maker-390.png`, the same on a phone.
3. `index-3-reader-1366.png`, the Gallery's page of the town (a visitor) at a desk.
4. `index-4-reader-390.png`, the same on a phone.
5. `index-5-maker-390-world.png`, the maker's town on a phone with the World group open (its row runs past the screen).
6. `index-6-reader-1366-world.png`, the Gallery's page at a desk with the World group open: Rumors & News and War are
   still "Available at launch" and wear the launch colours. (Its tab's own page was still loading in both pictures; it is
   the same grey outline in both.)

WHAT CHANGES FOR A PERSON. The four groups (Summary, Systems, World, Notes) are no longer four big buttons: they are
tabs cut into a ruled line, in capitals, the open one drawn as a raised tab. Under them the tabs of the open group are
plain words with no little picture above each one, the open tab underlined. The labels, their order, which tabs a
person sees, the Crisis tab's black and red, the launch tabs' purple and gold, the arrow keys, Home and End, and what a
press opens are all as before. On a phone the tab row still scrolls sideways and still brings the open tab into view.

WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT.
- The little picture above each tab's name (sixteen different pictures among the tabs). The owner's law: no icon that
  is not a logo.
- At a desk, the two arrow buttons at the ends of the tab row ("Scroll tabs left", "Scroll tabs right"), which moved the
  row 120 pixels. Ruled by the chair before this lane (E-57 point 6 (e)): the kit draws none, and every tab stays
  reachable by the arrow keys, by pressing it, and by scrolling the row. Measured on the maker's page at 1366 and at
  1024 wide: every group's row fits whole, so nothing scrolls there.
- On a phone, the fading arrow ("‹", "›") drawn over the row's edge where more tabs lie beyond it (drawn only, never a
  control). The new row shows the next tab cut at the edge instead (picture 5).
- The launch tabs' shimmering gold letters: the gold letters stay, without the shimmer. Ruled by the chair before this
  lane (E-57 point 6 (e)).
- The Guidance tab's faint purple wash at a desk (the phone's strip never drew it). The kit draws no colour for it.

SEEN IN THE PICTURES, NOT CHANGED. At 390 the open group's word touches its raised tab's edge (picture 4): the kit's own
rule for a phone's width (`organicDevices.css`, `.lk-tabs__group` under 40rem), not this lane's to change.

## SURFACE 2: THE SEARCH (`pictures/search-*.png`)

The same town and pages as surface 1, with "Hau" typed into the search (two of the village's people bear the name).
Taken at 22:55 to 23:08 UTC; the new pair taken again after the cure named at the end of this section.

1. `search-1-maker-1366.png`, the maker's saved town at a desk.
2. `search-2-maker-390.png`, the same on a phone.
3. `search-3-reader-1366.png`, the Gallery's page of the town (a visitor) at a desk.
4. `search-4-reader-390.png`, the same on a phone.

WHAT CHANGES FOR A PERSON. The search field is a ruled line on the page (the look's slip) instead of a white box; what
is typed into it is set in the page's italic. The "×" that clears it stands bare beside it. In the results, each tab's
name heads its found things in the page's own large heading, underlined as a link, and a ruled line closes each group.
On the maker's page the floating list beside the page now lists the groups found ("Plot Hooks", "NPCs", ...), since
each is a heading of the page. What is found, in what order, the found cards themselves, Enter, Escape, the "×", a
press on a group's name, "N more on ..." and the line when nothing is found are as before.

WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT. Nothing. (The found cards are each tab's own card, by the owner's
standing ruling that a found person is the person's card; they change when their tabs are rebuilt, not here.)

A FAULT FOUND IN THE FIRST NEW PICTURE AND CURED BEFORE THE PUSH: the "×" stood in a grey box (the browser's own button
border, which the sheet had not undone). The sheet now undoes it, and the guard reads that rule.

## THE INDEX'S ROW ALONE MOVES (LOOK CHROME 2, 2026-12-15; no picture, by the picture rule of T-32 point 3)

WHAT CHANGES FOR A PERSON. A settlement's page can be wheeled down to its end again on every tab: the window is no
longer thrown back to the tabs when the floating controls appear or the page draws again. Choosing a tab that stands
out of sight in its row (at a phone's width) still slides the row so the tab shows; the page itself does not move for it.

WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT. One thing, by the chair's ruling (T-34 point 3 (a)): when the tabs had
scrolled out of the window, choosing a tab no longer pulls the window back up to the tabs; the window stays where the
reader left it. (Read from the old and new device and one mounted walk of each, the case `e2e/dossier-wheel.spec.js`.)
