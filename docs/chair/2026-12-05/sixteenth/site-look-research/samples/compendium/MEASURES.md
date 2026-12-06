# Sample 3: measures, today and sample

Served locally (`vite preview` of `house/dist` on port 4180, already running; not restarted). Every figure from `work/mount-top.cjs`, the grammar's `mount.cjs` with one added option, `--top` (scroll to the page's head before the first picture: today the entry address scrolls itself to the tier list). Measures at dsf 1 (`work/raw/*-oldm-*`, `*-m-*`), pictures at dsf 2. Requests off localhost: 0 on every run.

| | Entry 1440 old / new | Entry 390 old / new | Section 1440 old / new | Section 390 old / new | Hub 1440 old / new | Hub 390 old / new |
|---|---|---|---|---|---|---|
| Body (anatomy) | Nunito 12 / Lora 16 | Nunito 12 / Lora 16 | Nunito 12 / Lora 16 | Nunito 12 / Lora 16 | Crimson 15 / Lora 18 | Crimson 12 / Lora 16 |
| Sizes on the page (px) | 12 11 10 17 13 16 28 / 16 14 12 22 32 | 12 14 17 13 16 28 10 / 16 12 14 22 28 10 | 12 12.5 11 16 28 / 16 14 12 22 18 32 | 12 14 12.5 16 28 10 / 16 12 14 22 18 28 10 | 15 12 10 11 16 28 / 18 12 14 16 32 | 12 15 16 11 28 10 / 16 12 18 14 28 10 |
| Characters a line, reading text (median) | - / 72 | - / 42 | - / 70 | - / 45 | - / none counted | - / none counted |
| Worst text contrast on the sheet | - / 6.57 | - / 1.01 (b) | - / 6.57 | - / 1.01 (b) | - / 7.64 | - / 7.64 |
| Height in screens | 1.7 / 3.1 | 2.8 / 4.1 | 19 / 16.8 | 95.3 / 18.4 | 1.2 / 1.2 | 1.4 / 1.8 |
| First screen in pictures | 1 / 1 | 0.37 / 0.37 | 1 / 1 | 0.37 / 0.37 | 1 / 1 | 0.75 / 0.64 |
| Signs (V2 `tell` total) | 7 / 9 | 6 / 8 | 4 / 4 | 5 / 5 | 19 / 4 | 8 / 5 |

Sizes 12 and 10 on the new side at 390 are the label capitals (12, the phone chrome floor) and the shell's own 10 px; 12 at 1440 is the shell. On the sheet nothing is under 14 at 1440 or under 12 at 390. Side scroll: none at either width on all six.

(b) The pixels under right-hand words at 390 (a tier figure, a size) read 1.01 to 1.5: the shell's floating round button sits over the right edge of the column (seen on `work/q/s390mid-first.png`). The button is the shell's, not the sample's; roadmap 4.J2 already takes it out. That this is the only cause is PLAUSIBLE: it is the cause on the one screen looked at.

The section with every fold open (`alt/section-allopen.html`, for this table only): 79.7 screens at 1440 and 115.3 at 390, longer than today at 390, because today's five columns become one. That is why the rows fold.

Signs by kind.
- Entry new: gradients 3, shadows 1, glass 1 (1440 only), lowContrastOnColour 1, roundClaim 1 ("15,000+ pop.", the product's figure), and echoHeads 2, which today's page did not count: its section heads were `div`s and are now `h2`. The two matches are "Trade route access" over "Standard land access..." and "Monster threat" over "The regional threat set at generation." Both lines are the product's own; the counter matches a shared word.
- Section new: gradients 3, lowContrastOnColour 1 (the shell's skip link), shadows 1 at 390 (the phone bar). Same as today.
- Hub new: the same shell four or five. Gone: nesting three deep 12, gradient text 1, motion 1, one gradient (the tile scrims).
- Drawer labels (`alt/`): 4 and 5, the same shell signs.

Anything that would read differently without a hard sheet edge (the wash):
- The hub's tiles: each painting has its own hairline ring and stands on paper. On a wash a tile near the dissolving edge would lie against painting.
- The path line, the Back button and the search field start at the sheet's left padding. No device is aligned to the sheet's edge, but the hub's four columns fill the 942 px content box, so the hub's paper must reach that width under a wash.
- The section's index and the roll need nothing from the edge.

The sheet's edge, as the grammar found it: the hairline against the painting is 1.00 to 1.39 at worst and 1.26 to 1.62 at the median on these three routes (`*-m-*-measure.json`). Fails the 3:1 of a boundary everywhere.

## Second pass (wash at 0.62; sheet in `alt-sheet/`)

Through `work/mount-wash-top.cjs` (the grammar's `mount.cjs` as it now stands, with the wash, plus `--top` and `--probe`); script `work/final2.sh`; raw `work/raw2/`. Outline: the default name, `compendium`, on all three routes. Requests off localhost: 0 on every run. Side scroll: none.

| | Entry 1440 | Entry 390 | Section 1440 | Section 390 | Hub 1440 | Hub 390 |
|---|---|---|---|---|---|---|
| Height in screens, today | 1.7 | 2.8 | 19 | 95.3 | 1.2 | 1.4 |
| Wash 0.62 | 3.2 | 4.1 | 17 | 18.7 | 1.3 | 2.0 |
| Sheet | 3.1 | 3.9 | 16.8 | 18.4 | 1.2 | 1.8 |
| Content off the paper (wash, `groundOffPaper`) | 0 px, 0 of 91 boxes | 0 of 111 | 0 of 982 | 0 of 990 | 0 of 49 | 0 of 50 |
| Worst text contrast, wash / sheet | 6.57 / 6.57 | 4.86 / 6.55 | 1.04 (c) / 6.57 | 1.01 (c) / 1.01 (b) | 7.64 / 7.64 | 7.64 / 7.64 |
| Signs (dsf 1) | 9 | 8 | 4 | 5 | 4 | 5 |

(c) The lines read are ones the tool's scroll step left half under the shell's sticky footer bar (and at 390 the floating round button): `elementFromPoint` at those lines returns the `FOOTER` (sticky) or the shell's `button.sf-btn` (`work/q2/cover-1440-probe.json`). Not text on painting: the off-paper count for the same page is 0.

Ruling 1, the hub's pictures at 1440 (`work/q2/hubw-1440-probe.json`): content box 942 px, four to a row in every row, each picture 221 x 88.4 CSS px (220.5 on the sheet). Every source is 800 x 320; at scale 2 the box is 442 x 177 device px, so no picture is drawn above its own size. The first cut already measured 220.5 (`work/q2/hub-1440-probe.json`); in the pair the picture is shown at 1200/1440 of its size, about 184 px.

Ruling 2, today's entry at 390 (`work/q2/oldentry-390-probe.json`; `src/components/compendium/CatalogTabs.jsx`:70, 77, 84, 91): label beside value in every row; label column 96 px for the tiers (label and figure), 110 px for routes, threat and terrain, gap 10 px; value column 184 to 198 px. Sample: 112 px label column, gap 12, value 226 px, where the label fits one line of the column (19 of 22 rows; the longest that fits, "Mountain Pass", 106 px). Safe Heartland, Active Frontier and Embattled Region (113 to 129 px in capitals at 12) sit above their values.

Strengths (hub, first screen, `strengths/`): off the paper 0 at 0.50, 0.62 and 0.72, both widths (`work/raw2/hub-vm*-measure.json`). Heights and signs unchanged across the three.

## Retake at 390 (the grammar's new phone head, 2026-12-06)

Through `work/mount-wash-top.cjs`, raw `work/raw3/`; second-pass state remeasured with the grammar's `*.before-phone-head` files copied to `work/ground-before/` (`work/mount-wash-before.cjs`). Top of the first line of content, CSS px, today / second pass / now: entry 107 / 186 / 166 (Back), section 107 / 186 / 166 (Back), hub 93 / 170 / 150 (today the small capitals line, sample the title). Off paper now: 0 px of 489,563 (entry), 6,632,808 (section), 598,831 (hub). Entry worst text 1.11 on two right-hand values ("Isolated", "Hills"): with 0 off paper, the shell's floating round button is the likely cause, as in (b) (PLAUSIBLE). Screens unchanged: 4.1, 18.7, 2.0.
