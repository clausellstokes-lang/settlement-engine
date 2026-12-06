# The site grammar: measures of the specimen

Served locally (`vite preview` of `/home/user/wt/site-look/house/dist`, port 4180). Each figure comes from `mount.cjs ... --dsf=1 --measure` (scripts `work/measure-all.sh`; raw files `work/m-<painting>-<width>-{summary,measure,tells,anatomy}.json`). Requests to other hosts: 0 on every run. The pictures in `out/` were taken at dsf 2 (`work/capture-final.sh`).

The eight paintings and where each was mounted:

| Painting | Route | Note |
|---|---|---|
| create | /create | not a clean view: the full `.page-bg` scrim (0.54 to 0.59 cream), so more painting shows |
| settlements | /settlements | scrim busy |
| world-map | /realm | `.page-bg`; at 390 the route keeps its shell, so the specimen mounts on it |
| compendium | /compendium | scrim dark |
| about | /about/what-this-is | scrim calm |
| gallery | /gallery | scrim busy |
| pricing | /pricing | scrim calm |
| account | /pricing with `--bg=account` | /account sends a visitor without an account to /signin (the create painting). The account painting was put on the Pricing shell, whose scrim profile (calm) is account's own |

## Type, measure, length (identical on all eight)

| | 1440 | 390 |
|---|---|---|
| Sizes inside the sheet (px) | 14, 16, 18, 22, 32; plus 13 (the product's button) and 10 (the product's "?" mark) | 12 (labels in capitals), 14, 16, 18, 22, 28; plus 13 (button) and 12 ("?") |
| Body (anatomy) | Lora 16 / 1.5 | Lora 16 / 1.5 |
| Characters per full line of reading prose (one Range per character, last line of each block left out) | median 74, range 69 to 76 (6 lines) | median 45, range 38 to 50 (11 lines) |
| Anatomy `type.measure` (whole page, includes card text) | 28 | 33 |
| Screens of height (anatomy) | 4.6 | 6.0 |
| Side scroll | none (1440 = 1440) | none (390 = 390) |

## Text on the sheet: worst pixel

Method as sample 1's: the text is made transparent, each screen photographed while scrolling in steps of 0.6 of the viewport, every third pixel under each line box compared with the text's own colour; boxes under the header, the footer or anything pinned are skipped. 84 of 86 text runs measured (the "?" glyph is left out because its painted ring lies inside its own line box; the specimen labels are scaffolding).

| | 1440 | 390 |
|---|---|---|
| Worst run | 5.97 ("Village · Mountain", ink-secondary on the +1 card) | 5.22 (the help line under the select) |
| Runs under 4.5 (3 for large) | 0 | 0 |

Same on all eight paintings: no text sits on a painting. By token arithmetic: the "?" glyph gold-700 on CARD is 4.59; the focus ring --sf-focus on the page tone 3.77; the select's edge (BORDER_STRONG) 3.17.

## The sheet's edge against each painting, at its worst place

Read on the full-page picture, 3 px outside the sheet against the hairline (left, right and top at 1440: 1,445 points; top only at 390, where the sheet runs edge to edge: 65 points). "Paper" is the sheet's ground against the same outside pixel.

| Painting | 1440 hairline: min / 10th pct / median | 1440 paper: min | 390 hairline: min / median | 390 paper: min |
|---|---|---|---|---|
| create | 1.00 / 1.02 / 1.14 | 1.36 | 1.06 / 1.13 | 1.90 |
| settlements | 1.00 / 1.45 / 1.64 | 1.04 | 1.56 / 1.67 | 1.07 |
| world-map | 1.00 / 1.04 / 1.46 | 1.10 | 1.42 / 1.47 | 1.18 |
| compendium | 1.00 / 1.09 / 1.37 | 1.09 | 1.33 / 1.50 | 1.14 |
| about | 1.00 / 1.02 / 1.14 | 1.16 | 1.58 / 1.58 | 1.13 |
| gallery | 1.00 / 1.10 / 1.57 | 1.05 | 1.68 / 1.68 | 1.07 |
| pricing | 1.00 / 1.01 / 1.05 | 1.22 | 1.50 / 1.52 | 1.17 |
| account | 1.00 / 1.04 / 1.36 | 1.11 | 1.60 / 1.62 | 1.09 |

The edge FAILS the 3 to 1 of a boundary on every painting at every place. The hairline (--oc-ink-hairline, 1.79 against the page tone itself) matches some painted pixel exactly somewhere on each painting (1.00), and on Pricing and Create it sits within 1.05 of the painting at the median. Where the sheet reads as a sheet on the pictures, it is the paper's flatness against the painted texture, not the line, that carries it (paper against painting 1.04 to 1.36 at worst). No shadow was added. Caution: the full-page picture is taken with the viewport as tall as the page, which rescales the fixed painting, so the exact figures are PLAUSIBLE, not the values a visitor sees screen by screen; that the hairline is lost against the scrimmed paintings is CONFIRMED on the first screens by eye.

## The phone's band of painting

The band (64 px under the 23 px header) shows the painting at about 2 to 7 percent: the ground's scrim holds cream at 0.98 to 0.93 over the top of the viewport. Paper against band: 1.07 to 1.18 on the seven clean views; 1.90 on create, the one view with the lighter full scrim. On the pictures the band reads as cream with the feather on it (`out/*-390-first.png`). With the scrim lifted (`out/alt-noscrim-pricing-390-first.png`, a picture for the chair only, not part of the grammar) the band carries the painting.

## Signs (counter version 2, `tell` group), specimen against the route as it is

| Painting | Specimen 1440 | Specimen 390 | Old 1440 | Old 390 |
|---|---|---|---|---|
| every painting | 6 | 7 | | |
| create | | | 8 | 9 |
| settlements | | | 10 | 11 |
| world-map | | | 13 | 5 |
| compendium | | | 19 | 8 |
| about | | | 32 | 33 |
| gallery | | | 7 | 8 |
| pricing, account | | | 40 | 41 |

The specimen's 6 at 1440, by kind: gradients 4 (the painted wrapper's scrim, a header span, the footer, and the "?" mark's painted ring, the only one inside the sheet, drawn as the product draws it); lowContrastOnColour 1 (the shell's "Skip to content" link); triadWords 1 (the product's own prose, "the land, the trade, the trouble"). At 390 add shadows 1: the pinned phone bar. So the grammar itself adds one sign, the product's "?" ring.

Apart from the total: houseLaw tintedBoxes 6 (the counter lists no examples; the sheet, the three +1 cards, the plate's ring and the gold button are the six tinted grounds in the fragment, PLAUSIBLE); boxes nest at most 2 deep (nestMax 2, nest3plus 0); quality lowContrast 1 (the skip link); at 390 tapSmall 36 (the 24 px "?" as the product draws it, and the 24 px checkboxes, each inside a 44 px label row that is its real target).
