# TOWN FIT 1 (F4): the Compendium's Institutions page with its size line, its people line and its filter

Taken at 20:30 UTC on 2026-12-18 from the BUILT site (`npx vite build --mode e2e`, then `npx vite preview`), at the
path `/compendium/institutions`, by a scratch Playwright script at twice the pixel density. At 1440 px each picture
is cut to the page's column; at 390 px it is the whole screen.

FAULTS FIRST:
- At 390 px the seven size words take two lines ("All sizes" to "Town", then "City" and "Metropolis").
- "People" on Wizard's tower reads "1,000 or more" under a size of "Town and larger": the catalogue asks that
  population of the town's row alone, and a city holds more than that anyway. The line prints what the row asks, as
  ruled.
- The pictures show the rows of the Criminal class around Magic. Neither of the two rows the chair named stands in
  any picture.

THE PICTURES:
- `size-line-1440.png`, `size-line-390.png`: rows of one class with the "Size" column printing the span: one size
  alone ("Village"), a span to the largest ("Town and larger"), a span between two ("Hamlet to village").
- `people-line-1440.png`, `people-line-390.png`: Wizard's tower opened, its fold's first fact line "People",
  "1,000 or more".
- `filter-metropolis-1440.png`, `filter-metropolis-390.png`: the filter in use, "Metropolis" chosen in the black
  blot: the count line reads 144 and the index's counts add to it.
