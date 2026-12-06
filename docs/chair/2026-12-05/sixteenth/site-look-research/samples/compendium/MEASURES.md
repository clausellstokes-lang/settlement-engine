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
