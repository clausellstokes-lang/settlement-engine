# Sample 6, the landing: measures

Served locally (`vite preview` of `house/dist` on port 4180, already running; not started or stopped by this sample). Tool: `work/land.cjs`, a copy of the grammar's `mount.cjs` with four differences: the landing is edited in place (it stays a full painting, so nothing is hidden and re-drawn); the page is scrolled through once before any picture, on both sides, so its lazy parts mount (`mount.cjs` waited without end on the landing's lazy images and was stopped); whole-page pictures are stitched from real 900 or 844 px screens (a viewport as tall as the page grows the journey, which is sized in viewport heights, to 81,708 px); measures read all of `main`. The counter (`tells.cjs`, V2) and the anatomy tool are the study's own, unchanged. Raw files: `work/m/*` (dsf 1), pictures `work/cap/*` (dsf 2). Requests off localhost: 0 on every run. Opening line A unless marked B.

## Type, measure, length

| | Old 1440 | New 1440 | Old 390 | New 390 |
|---|---|---|---|---|
| Sizes of text in main (px) | 10, 11, 12, 12.5, 13, 14, 14.5, 15, 16, 17, 18, 20, 22, 26, 34, 44, 58 (17) | 14, 14.5, 15, 16, 17, 18, 20, 22, 26, 34, 58 (11) | 12, 13, 18, 34 | 14, 16, 18, 22, 34 |
| Smallest text in main | 10 | 14 | 12 | 14 |
| Characters a full line, every `p` in main (median, range) | 56, 47 to 109 | 56, 36 to 88 | 40, 40 to 43 | 40, 32 to 46 |
| Text colours, whole page (anatomy) | 20 | 16 | 4 | 9 |
| Height in screens | 12.1 | 12.2 | 1.3 | 3.1 |
| First screen in pictures (anatomy) | 100% | 100% | 37% | 37% |
| Side scroll | none | none | none | none |

The 109 today is the closing tier text; at 88 the longest line on the new side is inside 45 to 90. Lines under 45 are inside the cards and the plates (two columns at 1440), not reading prose. On a phone the road's reading text is Lora 16 at 32 to 46 characters.

## Worst contrast of text (method of `mount.cjs`: text made transparent, pixels under each line box, screen by screen)

| | Old 1440 | New 1440 | Old 390 | New 390 |
|---|---|---|---|---|
| Runs measured | 143 | 138 | 5 | 30 |
| Runs under 4.5 (3 large) | 32 | 2 | 0 | 0 |
| Worst | 1.34 "See Cartographer"; then 2.33 "Advance time" (gold), 30 runs at 3.40 to 3.42 (the product's pale ink on paper) | 1.32 "See Cartographer"; 3.67 one paragraph | 4.91 "Sign in" | 4.56 "Sign in" (on the painting, as drawn) |

The two left at 1440: "See Cartographer" is the protected launch skin with gradient letters; its letters are transparent by their own drawing, so the method cannot read them (PLAUSIBLE that the figure means nothing). "Then advance time ..." read 3.67 at one place; on screen it is ink on opaque paper (CONFIRMED by eye, `work/cap` and a crop); the cause of the low reading was not found.

## Signs (counter V2, `tell` group)

| | Old 1440 | New 1440 | B 1440 | Old 390 | New 390 | B 390 |
|---|---|---|---|---|---|---|
| Total | 51 | 18 | 19 | 5 | 5 | 6 |
| Shadows | 17 | 1 (the shell's floating arrow button) | 1 | 1 (phone bar) | 1 | 1 |
| Rounded boxes | 16 | 0 | 0 | 0 | 0 | 0 |
| Gradients | 5 | 5 | 5 | 3 | 3 | 3 |
| Motion | 3 | 3 | 3 | | | |
| Low contrast on colour | 2 | 1 (the shell's skip link) | 1 | 1 | 1 | 1 |
| Runs of three | 2 | 2 | 2 | | | |
| Echoed heading | 1 | 1 | 2 | | | 1 |
| Gradient text, three-deep nesting, glass, violet gradient, title-case button | 1 each | 1 each | 1 each | | | |
| Apart, house law | pills 6, tinted boxes 6 | tinted boxes 12 | tinted boxes 12 | none | tinted boxes 2 | tinted boxes 2 |
| Apart, quality | low contrast 32 | low contrast 1 | 1 | 1 | 1 | 1 |

The study counted 49 at 1440 (house/01); this run of the same counter reads 51 today. The tinted boxes rise (6 to 12 at 1440) because the six pills became square chips in hairline frames, which the counter then reads as tinted boxes; at 390 the two are the road's paper and the town plate (PLAUSIBLE: the counter lists no examples for this field). The stops' own cream wash is left as drawn, so the film reads through around the plates as today; only the panels and plates that carry text are opaque paper.

Whole-page pictures are stitched from screens: where two screens meet over the film, the film's frame changes, and a seam shows across the painting. The film is scroll-driven; a visitor sees one frame at a time.

## What would read differently on the wash (ruling 0)

Nothing in the sample is aligned to a sheet edge or a sheet width. On a phone the road sits on paper laid edge to edge under the painted first screen; the paper's top meets the painting in a straight line where the hero ends, not at a sheet hairline (that edge is the hero's own, today's). On the wash, that line would become the irregular edge. The road's oxblood rule runs inside the content and needs no frame. At 1440 the panels and plates are opaque paper in hairline frames over the film: they are cards, not the sheet, and do not depend on it.

## Second pass (work/all2.sh; raw `work/m2/*`, pictures `work/cap2/*`; requests off localhost 0 on every run)

The road is withdrawn (alt/road/); the phone's new side is today's first screen with the pointer to prices. Rulings 1 and 5 change words at 1440 only.

| | Old 1440 | New 1440 | Old 390 | New 390 | B 390 (alt) |
|---|---|---|---|---|---|
| Words (anatomy) | 1,175 | 1,131 | 77 | 79 | 74 |
| Sizes of text in main (px) | 17 sizes, 10 to 58 | 14 to 58 (11), as the first cut | 12, 13, 18, 34 | 12, 13, 18, 34 (unchanged) | 12, 13, 18, 34 |
| Smallest text in main | 10 | 14 | 12 | 12 | 12 |
| Characters a full line (median, range) | 56, 47 to 109 | 56, 36 to 88 | 40, 40 to 43 | 40, 40 to 43 | 40, 40 to 43 |
| Height in screens | 12.1 | 12.2 | 1.3 | 1.3 | 1.3 |
| Runs under 4.5 / worst | 32 / 1.34 | 2 / 1.32 "See Cartographer", 3.67 the Realm paragraph (ink on opaque paper by eye, as in the first cut) | 0 / 4.91 "Sign in" | 0 / 4.91 | 0 / 4.68 |
| Signs (V2 tell group) | 51 | 18 | 5 | 5 | 6 (echoed heading: "A living town in one click." over "One click makes a town") |
| House law apart | pills 6, tinted 6 | tinted 12 | none | none | none |

On the phone the only text under 12 px on the whole page is the shell's "Sign In" in the header (10 px), today and on the sample; rule 2 keeps the shell as drawn.

## After the chair's orders 1 and 2 (1440 only; `work/m2/new-1440-*`, `work/cap2/new-1440-*`)

| | New 1440 |
|---|---|
| Words (anatomy) | 1,109 (1,131 less the 22 of order 1) |
| Signs (V2) | 18, unchanged |
| Characters a full line (median, range) | 56, 36 to 88 |
| Runs under 4.5 / worst | 1 / 1.32 "See Cartographer" (the launch skin, unreadable by the method); the Realm paragraph's 3.67 no longer appears |
| First screen | unchanged in content: 40 pixels differ, in the pinned arrow button's corner; the pair is not retaken |
