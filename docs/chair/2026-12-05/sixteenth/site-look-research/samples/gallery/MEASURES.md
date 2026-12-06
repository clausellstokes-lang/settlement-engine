# MEASURES: sample 5, second pass (2026-12-06)

The first cut's figures are in `first-cut/MEASURES.md`. All figures here are from the runs in `work/out/` (`node work/runall.cjs`), Playwright Chromium, dsf 2. Every request to a host other than localhost was aborted, and the count of aborted requests was 0 on every run. No run scrolls sideways.

Ground: the sample is captured on THE WASH at veil 0.62 (the pair), and again on the sheet (`alt-sheet/`, first screens only). The wash is laid by `work/washlib.cjs`, which is the grammar `mount.cjs`'s own wash code copied unchanged (outline from `ground/gen-wash.cjs`, `wash.css`, `wash-grammar.css`, the clearing widened only if content passes it: it was not widened on any page). Outline names are the route's first segment. The listed Gallery, the empty Gallery and the frame use "gallery". The players' link is also "gallery", because its route is /gallery/<unlisted slug> (GalleryDetail.jsx:145). The notice uses "no-such-page".

The listed Gallery, the frame and the players' link ran on my own copy of the configured build on port 4181 (served from `srv/` and stopped at the end), with stub data. The empty Gallery and the notice ran on the shared preview on 4180, which I left alone.

## The top of the dossier's own bar (CSS px from the top of the page; orders 2 and 3)

| Page | Width | Today | First cut | Second pass, wash 0.62 | Second pass, sheet | Limit | Met (wash) |
|---|---|---|---|---|---|---|---|
| Public frame | 1440 | 523 | 773 | 484 | 485 | no lower than today | yes |
| Public frame | 390 | 906 | 1211 | 857 | 800 | no lower than today | yes |
| Players' link | 1440 | 225 | 401 | 248 | 249 | today + 24 = 249 | yes |
| Players' link | 390 | 192 | 306 | 275 | 218 | today + 24 = 216 | no, 59 px over |

At 390 the wash's paper is opaque only from 145 px down (the head band of painting, 26 px, plus its 96 px dissolve, under the 23 px header strip). The players' head starts on that line with no padding: title 28 px, then the sentence on three lines. To meet 216 the title would have to sit on the dissolving painting, which is a fault. So I did not do it. The sheet's own figure at 390 is 218, 2 px over.

The first cut's "today" picture of the frame at 390 was taken scrolled 406 px down (the build scrolls on load). Every picture is now taken from the top.

## Paper under the content (the wash's measure: pixels read under .sg's text, controls and pictures with them hidden, against #FBF5E6 within 2)

| Page | 1440: pixels off paper / read (boxes) | 390 |
|---|---|---|
| Gallery, listed | 0 / 1,462,530 (59 of 59) | 0 / 843,920 (37 of 38) |
| Gallery, empty | 0 / 1,826,668 (66) | 0 / 1,607,238 (49) |
| Public frame, dossier included | 0 / 3,047,618 (145) | 0 / 2,717,438 (154) |
| Players' link, dossier included | 0 / 2,811,808 (121) | 0 / 2,185,156 (131) |
| Notice | 0 / 105,066 (5) | 0 / 153,110 (6) |

The dossier lies inside `.sg`, so its boxes are among those read. The paper is opaque under the whole dossier.

## Height, words, first-screen picture share

| Page | Width | Screens old → first cut → second (wash) | Words old → second | Picture share of first screen, second |
|---|---|---|---|---|
| Gallery, listed | 1440 | 1.6 → 1.3 → 1.5 | 224 → 127 | 1 |
| | 390 | 3.8 → 2.0 → 2.3 | 169 → 112 | 0.51 |
| Gallery, empty | 1440 | 1.6 → 1.5 → 1.7 | 146 → 203 | 1 |
| | 390 | 1.4 → 2.7 → 3.0 | 91 → 194 | 0.40 |
| Public frame | 1440 | 2.3 → 2.8 → 2.7 | 499 → 500 | 1 |
| | 390 | 4.5 → 4.6 → 4.4 | 498 → 497 | 0.49 |
| Players' link | 1440 | 1.9 → 2.4 → 2.4 | 467 → 473 | 1 |
| | 390 | 3.5 → 3.5 → 3.7 | 466 → 470 | 0.37 |
| Notice (on Create) | 1440 | 1.4 → 1.7 → 1.9 | 207 → 242 | 1 |
| | 390 | 2.8 → 3.1 → 3.4 | 206 → 239 | 0.37 |

The wash adds height at the head (the dissolve) and at the foot (its foot band before the footer).

## Type sizes (the sample's own parts; unchanged from the first cut except the frame's head)

| Use | 1440 | 390 |
|---|---|---|
| Page title h1 (Lora 700) | 32 | 28 |
| Deck (Lora italic) | 18 | 18 |
| h2 / card name h3 (Lora) | 22 / 18 | 22 / 18 |
| Prose, players' sentence, notice (Lora) | 16 | 16 |
| Search field, select, view switch (Nunito) | 16 | 16 |
| Button labels (Nunito 800) | 14 | 14 |
| Fold heads, notice rubric (Nunito capitals) | 14 | 12 |
| Card facts, figures, frame's Shared line (Nunito) | 14 | 14 |

## Characters per line

Empty Gallery lead: 73 at 1440, 42-46 at 390. Players' sentence: 74 on its first line at 1440 (read from the picture; the counter now finds no prose block there).

## Worst text contrast, the sample's own text

Gallery 5.97 (card facts). Notice 7.64. Frame and players' own text: none failing. The dossier's own lines still fail (18-20 per page: "?" marks, "Tensions & Conflicts" 2.84 and others), as today. The counter's 1.0 on the phone's "Filters" button (listed and empty Gallery) and on two dossier lines at 390 is the shell's arrowhead. At one scroll step it overhangs the sticky header's box and lies over the line. In the first screen the button reads clear.

## Signs (study's tell group), old → second pass

| Page | 1440 wash | 1440 sheet | 390 wash | 390 sheet |
|---|---|---|---|---|
| Gallery listed (old 8 / 10) | 6 | 4 | 7 | 5 |
| Gallery empty (old 9 / 8) | 6 | 4 | 5 | 5 |
| Frame (old 37 / 35) | 37 | 35 | 35 | 35 |
| Players' link (old 36 / 35) | 37 | 35 | 35 | 35 |
| Notice (old 8 / 9) | 10 | 8 | 9 | 9 |

On the wash, shadow 1 and glass 1 are added at 1440. They belong to the shell's floating scroll button, which shows on the longer page. The frame's and players' signs are the dossier's and the shell's.

## The Gallery's painting at three strengths (strengths/)

At 1440 the painting shows only at the two sides (about 150 px each) and across the head.
- 0.62: the sides still read as a picture: half-timbered houses, the woman with a basket at the left, the banner at the head.
- 0.70: still a picture, fainter. The figures can be made out.
- 0.76: the sides read as a pale drawing. The figures are barely there. The banner at the head still reads.

At 390 the band at the head shows the banner and the shell's arrow. The three strengths differ little there.

## What reads differently without a hard edge

- The frame and players' link: on the wash, the head, the dossier and the comments run on one paper. Only the dossier's dark bar and a 20 px gap divide the head from the dossier.
- The notice sits on the wash's reading-width paper above Create's own card. Below the notice, about 330 px of empty paper and veiled painting runs to Create's card at 1440 (read from the picture). It is the wash's foot room on `.sg`, which I may not change.
- On the sheet (alt-sheet), the players' head has no top padding, so the title sits against the sheet's top hairline. That is the cost of order 3 on the sheet.
