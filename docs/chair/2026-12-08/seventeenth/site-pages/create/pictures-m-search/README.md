# Create, "Designer mode": the one search for "Institutions, services and trade" (SITE-PAGE CREATE M)

Taken 2026-12-09 about 06:50 UTC with `../tools/shootSearch.mjs`, a local production build of each tree, a stand-in
member (no real account), the form switched to Designer mode, the section's title scrolled to just under the site's
header (on a phone, the notice that stands in its place).

Which tree each picture is of:
- `today-1440-at-rest.jpg`: TODAY, tree 934b5fc4d, 1440 wide. The section in its band, the three folds shut, no search
  until a fold is opened (each fold has its own box inside it).
- `rebuilt-1440-at-rest.jpg`: REBUILT, this lane at 44ea5f708 (commit 2b), 1440 wide. The section on the sheet, the
  three folds shut, and above them the one field "Search institutions, services and goods", seen without opening
  anything.
- `rebuilt-1440-typed-blacksmith.jpg`: REBUILT (44ea5f708) alone, 1440 wide, "Blacksmith" typed in the field. Institutions
  and Available Services opened by the search, each line saying "2 matches" and showing only those rows; Trade Dynamics
  shut, its line saying "No matches". The boxes that used to sit inside each fold are gone; every button of each fold
  (Force All, Reset, Exclude All, Expand All, Collapse All, All, Forced, Excluded) is where it was.
- `today-390-at-rest.jpg` and `rebuilt-390-at-rest.jpg`: TODAY (934b5fc4d) beside REBUILT (44ea5f708), a phone 390 wide.
  On a phone the three folds are not drawn, today or rebuilt: the notice "Hard constraints are best set on desktop"
  stands in their place, word for word the same, and no search field is added. What differs around it (the paper, the
  widths) is the lane's earlier commits, not this one.

What a visitor sees changed: one search field for the whole section, in place of the three boxes inside the folds.
Typing in it filters the institutions, the services and the goods at once, each by the rule its own box used; each fold
says how many match; folds with matches open, a fold with none shuts; clearing the text puts the folds back as they
were.
