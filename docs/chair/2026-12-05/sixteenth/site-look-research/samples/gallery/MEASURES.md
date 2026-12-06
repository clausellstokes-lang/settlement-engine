# MEASURES: sample 5

All figures from the runs in `work/out/` (`node work/runall.cjs`), Playwright Chromium, dsf 2, every request to a host other than localhost aborted (count of aborted requests: 0 on every run, so nothing tried to leave). Gallery listed, frame and players' link ran on my own copy of the configured build on port 4181 (served from `srv/`, stopped at the end), its data address rewritten to a localhost path answered from the study's own stub (house/scripts/cap.cjs figures, house/scripts/seed-storage.json town). Empty Gallery and notice ran on the shared preview on 4180, which was already running and was not touched.

## Height, words, first-screen picture share, sideways scroll

| Page | Width | Screens old → new | Words old → new | First-screen picture share old → new | Sideways scroll |
|---|---|---|---|---|---|
| Gallery, listed | 1440 | 1.6 → 1.3 | 224 → 125 | 1 → 1 (painted ground fills the screen in both) | none |
| | 390 | 3.8 → 2.0 | 169 → 112 | 0.53 → 0.51 | none |
| Gallery, empty | 1440 | 1.6 → 1.5 | 146 → 203 | 1 → 1 | none |
| | 390 | 1.4 → 2.7 | 91 → 196 | 0.37 → 0.46 | none |
| Public frame | 1440 | 2.3 → 2.8 | 499 → 504 | 1 → 1 | none |
| | 390 | 4.5 → 4.6 | 498 → 503 | 0.68 → 0.37 | none |
| Players' link | 1440 | 1.9 → 2.4 | 467 → 471 | 1 → 1 | none |
| | 390 | 3.5 → 3.5 | 466 → 470 | 0.37 → 0.37 | none |
| Notice (on Create) | 1440 | 1.4 → 1.7 | 207 → 246 | 1 → 1 | none |
| | 390 | 2.8 → 3.1 | 206 → 245 | 0.39 → 0.37 | none |

## Type sizes on the new side (the sample's own parts; the dossier is untouched)

| Use | 1440 | 390 |
|---|---|---|
| Page title (h1, Lora 700) | 32 | 28 |
| Deck (Lora italic) | 18 | 18 |
| Section head h2 (Lora) | 22 | 22 |
| Card name h3 (Lora 700) | 18 | 18 |
| Prose, field values, notice (Lora) | 16 | 16 |
| Search field, select, view switch (Nunito) | 16 | 16 |
| Button labels (Nunito 800) | 14 | 14 |
| Fold heads, field labels, notice rubric (Nunito caps) | 14 | 12 |
| Card facts, figures, count, maker (Nunito) | 14 | 14 |

The dossier keeps its own sizes, down to 10 px (buttons and chips), as today.

## Characters per line (prose only)

| Page | 1440 | 390 |
|---|---|---|
| Gallery, empty (Founding Worlds lead) | 73 | 42-46 |
| Players' link sentence | 74 | 47 |
| Gallery listed, frame, notice | no full prose line (the counter needs two or more full lines) | same |

## Worst text contrast, the sample's own text

| Page | Worst | Where |
|---|---|---|
| Gallery listed, empty | 5.97 | card facts, ink-secondary on the card ground |
| Notice | 7.64 | |
| Frame, players' own text | above 4.5, no failure | |
| Dossier (untouched) | 1.0 to 3.98, 18-21 lines fail | "?" buttons, "Tensions & Conflicts" 2.84, chevrons, "How this was simulated" 3.47 |

One failure the counter reports on the sample's own text, 1.02 on the Cnocby teaser at 390, is the shell's arrow head: at one scroll step the steel point overhangs the sticky header's box and lies over the line; the counter excludes the header's box but not that overhang (seen in a check frame). Two players' link lines at 390 (1.01, 1.87) are in the dossier at a scroll step of the same kind.

## Signs by kind (study's tell group), old → new

| Page | 1440 | 390 |
|---|---|---|
| Gallery listed | 8 → 4: shadows 3→0, gradients 3→3, glass 1→0, low contrast on colour 1→1 | 10 → 7: shadows 4→2, gradients 3→3, rounded boxes 1→0, glass 1→1, low contrast 1→1 |
| Gallery empty | 9 → 6: shadows 3→1, gradients 3→3, glass 1→1, low contrast 1→1, same primary 1→0 | 8 → 5: shadows 3→1, gradients 3→3, rounded 1→0, low contrast 1→1 |
| Frame | 37 → 37 (nest 12, left stripes 10, gradients 9, reveal 2, shadow, glass, low contrast, arrow label: all in the dossier or shell) | 35 → 35 |
| Players' link | 36 → 37 (nest 11→12) | 35 → 35 |
| Notice | 8 → 10 (shadow 0→1, glass 0→1: the shell's floating button, which appears on the longer page) | 9 → 9 |

The remaining gradients, shadow, glass and low contrast on colour belong to the shell (header arrow, floating scroll button, footer).

## The sheet's edge against the painting

| Page | Hairline vs ground outside, median | Sheet ground vs ground outside, worst |
|---|---|---|
| Gallery listed 1440 | 1.46 | 1.05 |
| Gallery listed 390 | 1.68 | 1.07 |
| Frame 1440 | 1.65 | 1.06 |
| Players' link 1440 | 1.66 | 1.06 |
| Notice 1440 | 1.19 | 1.48 |

## What would read differently without a hard edge (the "wash" ruling)

- Frame and players' link: two sheets with the dossier standing on the bare ground between them. With a wash and no edge, the first sheet, the dossier and the comments sheet would run together; what separates them would then be the dossier's own dark title bar and the 32 px gap only.
- Phone: the second sheet's top edge is removed where it meets the dossier; the dossier's bottom edge alone ends it.
- Notice: it is a sheet of its own above Create's sheet, with the painted ground showing between. Without an edge or the visible ground, the notice would read as the first lines of Create.
- Gallery cards: each card's edge and the painting at its head mark it off. Without the card edge, the 132 px picture strip is what keeps two cards apart.
- Nothing in the sample's content depends on the sheet's width or a band: the layouts are grids inside the sheet's padding.
