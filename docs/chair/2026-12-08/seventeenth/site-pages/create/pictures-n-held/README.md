# Create, "Designer mode": the one search held in view (SITE-PAGE CREATE N, commit 3)

Taken 2026-12-11 about 13:52 UTC with `../tools/shootHeld.mjs`, a local production build of each tree, a stand-in member
(no real account), the form switched to Designer mode, 1440 wide and 900 high. In both pictures "Available Services"
is opened and every house in it expanded (the section's longest list), and the page is scrolled 3,000 px past the
section's title, deep in that list.

Which tree each picture is of:
- `base-1440-scrolled-3000.jpg`: BEFORE, this lane at 8b28637c9 (the one search as commit 2b left it). The search
  field stayed at the top of the section, about 2,900 px above the window: to change the text a person scrolls back up.
- `built-1440-scrolled-3000.jpg`: BUILT, this lane at 89571cab1 (commit 3). The same place in the list; the field
  "Search institutions, services and goods" stands just under the site's header, on the page's paper, and the rows
  pass under it as the page scrolls. Nothing shows through it.

What a visitor sees changed: while working down a long list in "Institutions, services and trade", the search field
stays at the top of the window; it goes away with the section once the section is passed. With the page not scrolled
nothing has moved, and on a phone nothing changes.
