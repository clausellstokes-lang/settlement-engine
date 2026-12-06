# Sample 2, Pricing: measures, old and new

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
