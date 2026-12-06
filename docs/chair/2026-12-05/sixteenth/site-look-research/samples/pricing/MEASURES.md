# Sample 2, Pricing: measures, old and new (second pass)

Second pass, 2026-12-06. Every figure from `grammar/mount.cjs` as it stood at capture (with `--ground`): files in `work2/` (`old-*`, `new-*` on the wash at dsf 2; `m-new-*` on the wash at dsf 1 with `--measure`; `sheet-*` on the sheet, first screens only). Scripts: `work/gen2.cjs` (writes new.html), `work2/capture2.sh`, `work2/pair2.cjs`, `work2/sizes.cjs`. The wash at `--veil=0.62`, outline name `pricing` (the default). Requests to other hosts: 0. The preview on 4180 was running and was not touched.

## Third reading (the chair's three orders): what moved

Retaken on the wash at 0.62 (whole pages and first screens, `work3/new-*`, `work3/m-new-*` with `--measure`) and on the sheet (first screens, `work3/sheet-*`); the pairs again. Today's pictures were not retaken (nothing in them changed).

At 390, tops in CSS px from the page's top (`work3/mount-tops.cjs`, a copy of mount.cjs that reads positions after mounting; the pinned bar's top is 799 of 844):

| | Today | Second pass (wash) | Now (wash) | Now (sheet) |
|---|---|---|---|---|
| Price row ("Free forever") | 495 | 738 | 626 | 575 |
| "Start free" button, top to bottom | 796 to 840 (under the bar) | 817 to 862 | 705 to 750 | 654 to 699 |
| Subscribe button's bottom | | 887 | 775 | 724 |
| The action row's bottom (with "Billed monthly…") | | 989 | 877 | 826 |

Both buttons are inside the first screen on both grounds; the whole action row is not: the "Billed monthly" line under Subscribe ends 78 px below the bar's top on the wash (27 on the sheet). What stands above the price row on the wash: the pinned header, the painting band and the sheet's top space, 171; the head ("Pricing" and the opening line), 96, then 32; the line on the engine, 96, then 48; "What each plan includes", 28, then 15; "Every tier runs the same simulation…", 48, then 16; the tick's key, 21, then 12; the table's heads, 43. Nothing else was cut.

Words 593 / 591 (1440 / 390). Signs 27 / 26, by the same kinds as the second pass. Height 5.5 / 6.7 screens on the wash (5.4 / 6.4 on the sheet). Characters a line unchanged (median 71 / 43). On the wash, 0 pixels off paper under text at both widths; contrast reports as in the second pass (the launch skin's four, and one line at 390 under the bar's shade). No side scroll.

## Type, measure, length (second pass)

| | Today 1440 | First cut 1440 | Second pass 1440 | Today 390 | First cut 390 | Second pass 390 |
|---|---|---|---|---|---|---|
| Body (anatomy) | Nunito 12 / 1.6 | Lora 16 / 1.5 | Lora 16 / 1.5 | Nunito 14 / 1.6 | Lora 16 / 1.5 | Lora 16 / 1.5 |
| Characters a line, `.sg-prose p` | (77 by anatomy) | median 71, 67 to 77 | median 71, 67 to 77 (15 lines) | 40 | median 44 | median 43, 36 to 48 (28 lines) |
| Height in screens, wash | 3.9 | 5.6 (sheet) | 5.5 | 7.0 | 9.0 (sheet) | 6.7 |
| Height in screens, sheet | | 5.6 | 5.4 | | 9.0 | 6.4 |
| First screen in pictures (anatomy) | 100% | 100% | 100% | 37% | 37% | 37% |
| Side scroll | none | none | none | none | none | none (scrollWidth 390) |
| Words | 759 | 652 | 595 | 758 | 797 | 593 |

The anatomy's "first screen in pictures" counts the painting behind the paper; on the wash at 390 the painting shows as a band at the head only.

## Ruling 2: the phone's table (390, measured in the page, `work2/sizes.cjs`)

- One table, three columns: label (130 px of text), Wanderer (104 px, 16 px of air after it), Cartographer (108 px). Table 350 px wide, page scrollWidth 390: no sideways scroll. No cell, button or link overflows. CONFIRMED.
- Sizes in the table: heads and group heads 12 px (capitals); every cell 14 px; prices 20 px; the realm sentence 16 px. One run under 14 px in a cell: the product's own "Available at launch" mark on the locked Subscribe button, 11 px, protected (rule 8). CONFIRMED.
- The tick's key "Included" printed once above the table at both widths. "Not included" fits on one line in its column; "$2.99 per settlement" wraps after "per" in its column.
- One row takes the label-above form: the action row. The locked Subscribe button with its mark needs about 150 px and a value column has 104 or 108; its label is for a screen reader only, so the two buttons share the row's width under the price row. CONFIRMED by eye.
- Height: 6.7 screens on the wash (6.4 on the sheet), against 9.0 for the first cut and 7.0 today.

## Worst contrast of text, and the wash under the text

| | 1440 | 390 |
|---|---|---|
| Text runs measured | all in the fragment | all in the fragment |
| Pixels under text, controls and pictures read on the wash (`groundOffPaper`) | 1,157,087; 0 off paper | 987,153; 0 off paper |
| Reported under 4.5 | 4: the launch skin's gold text ("$4.99", "$9.99", "$19.99", "Subscribe"), 1.33 to 1.44 | the same 4, and "A credit refines one settlement's data..." at 2.76 |

- The four: the method reads `background-clip: text` as transparent ink, as in the first cut. Token arithmetic gives 5.80 at worst. PLAUSIBLE.
- "A credit refines...": every pixel under it is flat paper (groundOffPaper 0), and #4A3B22 on #FBF5E6 is 9.95. The 2.76 is taken where the phone's pinned bar's shade crosses the line in one of the tool's scroll steps, as "30 with the chair" did in the first cut. PLAUSIBLE.
- The sheet's edge against the painting: not applicable on the wash.

## Signs, counter version 2 (`tell` group)

| Kind | Today 1440 | First cut 1440 | Second pass 1440 (wash) | Today 390 | First cut 390 | Second pass 390 (wash) |
|---|---|---|---|---|---|---|
| Total | 42 | 26 | 27 (25 at dsf 1) | 41 | 28 | 26 |
| gradients | 11 | 7 | 7 | 11 | 7 | 7 |
| gradientText | 7 | 4 | 4 | 7 | 4 | 4 |
| animated | 7 | 4 | 4 | 7 | 4 | 4 |
| violetGradients | 4 | 4 | 4 | 4 | 4 | 4 |
| echoHeads | 4 | 3 | 3 | 4 | 3 | 3 |
| benefit ("in seconds") | 2 | 0 | 1 | 2 | 0 | 1 |
| triadWords | 0 | 0 | 0 | 0 | 3 | 0 |
| heroNumbers, arrowLabels, buttonsTitleCase | 1 each | 0 | 0 | 1 each | 0 | 0 |
| headingsTitleCase | 1 | 1 | 1 | 1 | 1 | 1 |
| shadows, glass, lowContrastOnColour | 1, 1, 1 | 1, 1, 1 | 1, 1, 1 (0, 0, 1 at dsf 1) | 1, 0, 1 | 1, 0, 1 | 1, 0, 1 |
| quality: tapSmall | 0 | 0 | 0 | 5 | 1 | 0 |

- benefit 1: "in seconds" printed once, by ruling 3 (the study's sign was the phrase printed twice).
- triadWords 0 at 390: "Custom gods, guilds, and goods" now prints once, not once a plan.
- The 16 signs of the launch skin on the four locked buttons, and the shell's, are as in the first cut.

## The first cut (kept for the record; its figures are the first cut's, not this pass's)

Served locally (`vite preview` of `site-look/house/dist` on port 4180, already running; not started or stopped by this builder). Every figure comes from `grammar/mount.cjs` (anatomy, counter version 2, and `--measure` on the new side), files in `work/` (`old-*`, `new-*` at dsf 2; `m-new-*` at dsf 1 with `--measure`) and `alt/`. Requests to other hosts: 0 on every run. Scripts: `work/gen.cjs` (writes the fragments), `work/capture.sh`, `work/pair.cjs`, `work/words.py`.

## Type, measure, length

| | Today 1440 | Sample 1440 | Today 390 | Sample 390 |
|---|---|---|---|---|
| Body (anatomy) | Nunito 12 / 1.6 | Lora 16 / 1.5 | Nunito 14 / 1.6 | Lora 16 / 1.5 |
| Sizes, share of characters | 12 74%, 11 8%, 15 8%, 13 6%, 20, 17, 24, 16 | 16 84%, 14 6%, 18 3%, 12 3%, 22 2%, 11 1.5%, 32 | 14 62%, 12 23%, 15 8%, 13 4%, 20, 17, 24, 16 | 16 72%, 14 17%, 12 5%, 18 3%, 22 2%, 11 1%, 10, 28 |
| Characters a line of reading prose (`.sg-prose p`, full lines) | not measured by the tool (anatomy `type.measure` 77) | median 71, 67 to 77 (18 lines) | anatomy 40 | median 44, 36 to 48 (34 lines) |
| Screens of height | 3.9 | 5.6 | 7.0 | 9.0 |
| First screen in pictures (anatomy) | 100% | 100% | 37% | 37% |
| Side scroll | none | none | none | none |

Under 14 px inside the sheet, all the product's own drawing: the "Available at launch" pill at 11 px (AvailableAtLaunchPill, kept by rule 8). The 12 px at 1440 and the 10 px at 390 are outside the fragment (the shell); PLAUSIBLE, not traced element by element. Labels in capitals are 14 at 1440 and 12 at 390, as the grammar sets them.

Longer, at both widths. At 1440 the plan table is four columns of seventeen rows (the cards' own lines now sit in it as rows) and the prose runs at 16 px. At 390 each plan prints its own list, so every label prints three times (WORDS.md).

## Worst contrast of text on the sheet

| | 1440 | 390 |
|---|---|---|
| Runs measured | all in the fragment | all in the fragment |
| Reported under 4.5 | 4: "$4.99", "$9.99", "$19.99", "Subscribe" at 1.33 to 1.44 | 5: the same four, and "30 with the chair" at 1.01 |

Both are artefacts of the method, checked:
- The four are the product's launch skin: gold text drawn by `background-clip: text` over purple, which the tool reads as transparent text. By token arithmetic the worst pair (gold #D9B566 or #F3E7C6 on purple #3C3365 to #1C1540) is 5.80. PLAUSIBLE (arithmetic, not pixels).
- "30 with the chair": the pixels under it, photographed alone with the text made transparent at mid-viewport, are one flat colour, #FBF5E6; #4A3B22 on it is 9.95. CONFIRMED. The tool's 1.01 is taken where the phone's pinned bar or its shade crossed the row in one of its steps (PLAUSIBLE).
- Other inks on the paper: ink-secondary 6.57; ink on the gold button 7.61 (arithmetic).

Today's worst text was not measured by this tool (the `--measure` step reads the sheet only). The study's anatomy counts one low-contrast run on both sides (quality `lowContrast` 1, the shell's skip link on the specimen).

## The sheet's edge against the painting (1440, full-page picture)

Hairline: min 1.00, 10th percentile 1.00, median 1.04. Paper against painting at its worst: 1.23. As the grammar's own measures found on Pricing, the line is lost against this painting; the sheet reads by the paper's flatness. At 390 the top edge: hairline 1.52, paper 1.18.

## Signs, counter version 2 (`tell` group)

| Kind | Today 1440 | Sample 1440 | Today 390 | Sample 390 |
|---|---|---|---|---|
| Total | 42 (house/18 counted 40) | 26 (24 on the dsf 1 run) | 41 | 28 |
| gradients | 11 | 7 | 11 | 7 |
| gradientText | 7 | 4 | 7 | 4 |
| animated | 7 | 4 | 7 | 4 |
| violetGradients | 4 | 4 | 4 | 4 |
| echoHeads | 4 | 3 | 4 | 3 |
| benefit ("in seconds") | 2 | 0 | 2 | 0 |
| triadWords | 0 | 0 | 0 | 3 |
| heroNumbers, arrowLabels, buttonsTitleCase | 1 each | 0 | 1 each | 0 |
| headingsTitleCase | 1 | 1 | 1 | 1 |
| shadows, glass, lowContrastOnColour | 1, 1, 1 | 1, 1, 1 (0, 0, 1 at dsf 1) | 1, 0, 1 | 1, 0, 1 |
| house law: tintedBoxes | 2 | 2 | 2 | 2 |
| quality: tapSmall | 0 | 0 | 5 | 1 |

What remains in the sample, by source:
- 16 of the 26 are the launch skin on the four locked buttons to buy (Subscribe and three packs), one gradient, one gradient text, one shimmer and one violet each. The skin is the owner's ruling and protected (rule 8); the shimmer stands still under reduced motion (src/index.css:514). Today the page draws the skin on the same four buttons.
- 3 gradients, the shadow, the glass and the low contrast on colour are the shell's (painted wrapper, header, footer, skip link), as on the grammar's specimen.
- echoHeads 3: "The settlement bundle", "Credit packs", "The task menu", each followed by a product line that uses its word. Each line adds a point; read by eye as not an echo, and left.
- headingsTitleCase 1: "The Founder Charter", a proper name.
- triadWords 3 at 390: the product's own row "Custom gods, guilds, and goods", printed once a plan.
- "in seconds" is gone with line B; with line A (alt/openA) benefit returns at 1 (25 and 29 signs).

alt/words (words in every cell): 26 at 1440, 28 at 390, the same kinds.

## What would read differently on the wash

Nothing in the fragment reads the sheet's edge, width or band. Two things would look different with no hard edge: the plan table and the section rules run the full content width (942 px), so on a wash they end in open paper rather than near a drawn line; and on a phone the plan lists are parted by hairlines that today echo the sheet's top edge. Neither needs the edge to close it.
