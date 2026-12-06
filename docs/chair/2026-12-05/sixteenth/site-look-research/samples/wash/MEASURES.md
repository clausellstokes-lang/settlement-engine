# The wash: measures

Served locally by `vite preview` of `/home/user/wt/site-look/house/dist` on port 4180 (sample 1's config; restarted twice when it stopped). Every request to a host other than localhost or 127.0.0.1 aborted: 0 were attempted in any run. Owner pictures at deviceScaleFactor 2, measures at 1. Phone = 390 x 844, isMobile, hasTouch. Desk = 1440 x 900; 1920 x 1080.

## What is built (after the owner's ruling)
- `wash.css`: replaces today's three-stop cream veil on `.page-painted` with ONE even veil of the page tone #FBF5E6 at `--wash-veil` (boards: 0.50, 0.62, 0.75), and draws the paper as `main#main-content::before`: flat #FBF5E6, opaque over the core (the page frame plus 28 px; phone 16 px), dissolving outward through the seeded SVG mask. Its own layer (`will-change: transform`). Nothing rounded, no shadow, no motion.
- `gen-wash.cjs` writes `svg/wash-<page>-A.svg` (+ `-phone.svg`) and `css/wash-<page>-A.css`. Seeds: FNV-1a of `"<page>:wash"`: terms 72041, pricing 95294, gallery 11246. The seed also sets the band widths and the noise frequency. Parameters: slope 2.0, amplitude 2.6, base frequency 0.0022 (jittered per page), 3 octaves; side bands 300 to 360 px, head 110 to 140 px (lying mostly under the header strip at desk widths), foot 170 to 210 px; phone head band min(96, 0.8 x head).
- How the mask works: field = (horizontal ramps) x (vertical ramps); envelope 4f(1-f); alpha = clamp(slope (f - 0.5 + amp env (2 noise - 1)) + 0.5). The envelope is 0 over the core and at the box's outer end, so noise can neither hole the core nor cut the box edge (try A3 in `tries/` shows the hole it prevents).
- `wash-grammar.css`: the same wash in place of the grammar's block 1 for the specimen (942 px content; core = the 1040 px sheet box).
- Wash B (deckle) dropped by the chair; its files are in `tries/B/`. The full-strength first cuts and the 35 percent "lighter" variant are in `tries/A-full-strength/` and `tries/AL-35/`.

## Laws (scripts `work/measure.cjs`, `work/outline.cjs`, `work/motion.cjs`)
| Page, width | Ground under every text, control and picture box: pixels read / off paper | Worst text contrast, wash (50 / 62 / 75) | Same with the painting removed (flat paper) | Today |
|---|---|---|---|---|
| Terms 1440 | 1,357,612 / 0 (each strength) | 9.95 / 9.95 / 9.95 | 9.95, all 59 nodes identical | 3.42 (2 nodes under 4.5) |
| Terms 390 | 1,346,451 / 0 | 9.95 / 9.95 / 9.95 | 9.95, identical | 3.27 (7 under 4.5) |
| Pricing 1440 / 1920 / 390 (62) | 1,195,234 / 0; 1,251,490 / 0; 1,220,528 / 0 | 1.00 | 1.00; per node within 0.011 | 1.00 |
| Gallery 1440 / 390 (62) | 244,170 / 0; 159,315 / 0 | 4.35 | 4.35, identical | 4.01 / 4.04 |
Pricing's 1.00 and Gallery's 4.35 are the pages' own content (text the colour of its own card, e.g. "$0.17/ea", "34% off" on the credit-pack cards; Gallery's empty-state line), identical on flat paper, so not the wash. Boxes under the header, footer, phone bar or any fixed control, plus 24 px for their own shadows, are skipped on that screen.
- Words: main's whitespace-normalised innerText sha256, today = every variant: Terms 303b4a8d... (59 text nodes), Pricing c107ac41... (161), Gallery 1d716ca7... at 1440, 70c6f240... at 390. CSS only, no DOM change.
- Painting files: sha256 of create, pricing, gallery (.webp, .jpg) identical before and after.
- Header and feather NOT veiled: of the pixels the header draws opaquely (65,078 at 1440, 11,725 at 390; found as those identical over a black and a white ground), 0 to 283 differ by at most 1 level (edge antialiasing). What changes is only what shows through the strip's gaps (around the shaft, nock, head and feather): today a 97 percent cream; on the wash the veiled painting at the chosen strength. At 75 it is close to today; at 50 the gaps show the painting plainly.
- Reduced motion: no animation on the wash; two pictures 1.5 s apart identical (1440 and 390).

## How visible the clearing is (muted painting against the paper, WCAG ratio, first screen between header and footer)
| | darkest | 5th pct | median | 95th pct | lightest |
|---|---|---|---|---|---|
| Terms today (cream veil) | 2.17 | 1.84 | 1.32 | 1.16 | 1.08 |
| Terms, 50 | 3.89 | 3.06 | 1.70 | 1.37 | 1.17 |
| Terms, 62 | 2.67 | 2.26 | 1.49 | 1.27 | 1.13 |
| Terms, 75 | 1.84 | 1.66 | 1.29 | 1.17 | 1.08 |
| Pricing 1440 / 1920, 62 | 2.68 / 2.68 | 2.46 / 2.50 | 2.05 / 2.07 | | 1.12 / 1.14 |
| Gallery 1440 / 390, 62 | 2.66 / 2.65 | | 1.59 / 1.39 | | 1.02 / 1.01 |
At 75 the create painting's town, scroll and book are still recognisable by eye at 1440, faint.

## The dissolving zone (`work/zone.cjs`, wash opacity read with the painting set to black)
- Sides, Terms 1440 mid-page: 5 to 95 percent paper over 32 to 212 px (median 62 left, 66 right); the 50 percent outline wanders over 173 px (left) and 290 px (right) of the band.
- Pricing 1920: 26 to 293 px (median 50 / 129); wander 166 / 260.
- Gallery and Pricing at 1440: the core plus bands overrun the screen; no full-strength veil at the sides mid-page.
- Head (desk): the band lies mostly under the header strip, so the clearing reaches the strip's foot in the middle of the page.
- Phone head: 12 to 40 px from 5 to 95 percent, outline wanders over 71 px.

## First line of text from the window's top (css px, scroll 0; the first line is the kicker: Legal / Plans / From the community)
| | Today | Wash |
|---|---|---|
| Terms 1440 | 143 | 169 |
| Terms 390 | 93 | 181 |
| Pricing 1440 / 1920 | 143 / 143 | 161 / 161 |
| Pricing 390 | 93 | 175 |
| Gallery 1440 / 390 | 143 / 93 | 186 / 181 |
| Grammar specimen 1440 (sheet / wash) | 187 | 162 |
| Sheet, Terms 1440 / 390 | 132 / 102 | |

## Cost
- Bytes: one SVG per page, 1,989 bytes (about 600 gzip); as CSS with desk and phone outlines inline about 7,030 bytes (about 990 gzip) per page; `wash.css` 3,511 (1,518 gzip). No raster image.
- Scroll, processor slowed 4x, rAF scroll 30 px a frame top to foot, three passes (`work/perf.cjs`, final run):
| | frames | dropped (over 25 ms) | Paint events / ms | raster tasks / ms |
|---|---|---|---|---|
| Terms 1440 today / wash | 150 / 315 | 0 / 1 | 333 / 174; 1271 / 428 | 6,903 / 1,843; 15,219 / 3,367 |
| Terms 390 today / wash | 324 / 480 | 0 / 0 | 1299 / 469; 1780 / 461 | 4,950 / 1,159; 8,064 / 2,108 |
| Pricing 1440 today / wash | 270 / 297 | 1 / 2 | 589 / 901; 946 / 978 | 12,562 / 3,658; 15,949 / 3,731 |
| Pricing 390 today / wash | 513 / 531 | 0 / 4 | 1839 / 1471; 2172 / 1320 | 8,230 / 2,191; 10,614 / 2,967 |
The wash pages are longer (Terms uses sample 1's column), hence more frames. Runs vary: earlier repeats gave 3 to 27 dropped of 327 on Terms 1440 and 5 to 44 of 309 on Pricing 1440 (today 1 to 14 of 270). Without the own-layer rule the filter re-ran on every frame: 324 of 327 frames dropped, 59 s of raster (`tries`: noted, not kept as a picture).
