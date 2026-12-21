# Gallery list `/gallery`: part 0, measured before the layout change

Base `ea155aa2ad4ceaf3ef29589b1842a4b0f01c5b25` (both builds; `build.json` of the proof build names it). HEAD moved to `8eed9cb06` during the work by two commits that add only `site-pages/gallery/STATE.md` (`git diff --stat ea155aa2ad HEAD`: 1 file): no product file differs. Taken Tue Dec  8 20:39:43 UTC 2026 (`date -u`). Every figure below CONFIRMED (executed in this container); none estimated.

- **L (LISTED)**: the proof tool's configured build (`rebuild-guard/tools/proofPages.mjs build`, mode e2e, `VITE_SUPABASE_URL=https://mock.supabase.co`), copied to `/home/user/base-dist-configured`, served by `vite preview` on **4183**. Cards: the proof tool's fixture `e2e/support/pageProof.js :: stubGalleryBackend` (six listings: Dunham, Cnocby, Mossgate, Black Crag, Harrowmere, Ashford, on the village `makeSettlement`, seed `proof-guard-1`), through `tools/lib/backend.mjs`.
- **E (EMPTY)**: the plain local build (`npm run build`, not configured: `src/lib/gallery.js` lists nothing), copied to `/home/user/base-dist`, served on **4181**. Not the mock.
- **F (FILTERED-NOTHING)**: L, then `zzzz` typed in `#gallery-search`, waited for "0 public settlements" and no card. The proof fixture ignores the search, so `tools/lib/backend.mjs` adds one layer: a search naming none of the six is answered with no rows.
- Pages set up as the proof tool sets one (fixed clock, seeded random, requests off the machine refused: 0 refused, 0 page errors in all six). 1440 x 900 and 390 x 844 (isMobile, hasTouch), dsf 1. Command: `tools/README.md`. Raw: `measure.json`, `text-<state>-<width>.txt`, `siteTools.log`.

## 1. Printed words (main#main-content)

| Measure | L 1440 | L 390 | E 1440 | E 390 | F 1440 | F 390 |
|---|---|---|---|---|---|---|
| Page words | 201 | 144 | 124 | 67 | 111 | 54 |
| Shell words (outside main) | 13 | 18 | 13 | 18 | 13 | 18 |
| Cards | 6 | 6 | 0 | 0 | 0 | 0 |

## 2. Headings (inside main; none outside main in any state)

| Measure | L 1440 | L 390 | E 1440 | E 390 | F 1440 | F 390 |
|---|---|---|---|---|---|---|
| h1 | Gallery | Gallery | Gallery | Gallery | Gallery | Gallery |
| h2 | Filters | none | Filters | none | Filters | none |
| h3 | SIZE, TERRAIN, MAGIC, CULTURE, PROSPERITY, SURFACE, Dunham, Cnocby, Mossgate, Black Crag, Harrowmere, Ashford | Dunham, Cnocby, Mossgate, Black Crag, Harrowmere, Ashford | SIZE, TERRAIN, MAGIC, CULTURE, PROSPERITY, SURFACE | none | SIZE, TERRAIN, MAGIC, CULTURE, PROSPERITY, SURFACE | none |

## 3. Screens (scroll height / viewport height)

| Measure | L 1440 | L 390 | E 1440 | E 390 | F 1440 | F 390 |
|---|---|---|---|---|---|---|
| Scroll height px | 1587 | 3155 | 1587 | 1156 | 1587 | 1125 |
| Screens | 1.8 | 3.7 | 1.8 | 1.4 | 1.8 | 1.3 |

## 4. Text sizes (computed font-size)

| Measure | L 1440 | L 390 | E 1440 | E 390 | F 1440 | F 390 |
|---|---|---|---|---|---|---|
| Card name (h3) | 15px | 15px | none | none | none | none |
| Card meta line (tier / pop. / terrain) | 11px | 12px | none | none | none | none |
| Card tags | 10px | none | none | none | none | none |
| Card vote badge / vote button | 10px/11px | 12px/12px | none | none | none | none |
| Card date | 10px | 12px | none | none | none | none |
| Empty-state sentence | none | none | 15px | 15px | 15px | 15px |
| Empty-state button | none | none | 12px | 12px | 12px | 12px |
| Filter panel title ("Filters") | 12px | 12px | 12px | 12px | 12px | 12px |
| Filter section heads | 11px | none | 11px | none | 11px | none |
| Filter chips | 11px | none | 11px | none | 11px | none |
| Filter checkbox labels | 11px | none | 11px | none | 11px | none |
| Search box | 16px | 16px | 16px | 16px | 16px | 16px |
| Sort select | 16px | 16px | 16px | 16px | 16px | 16px |
| Count line | 11px ("6 public settlements") | 12px ("6 public settlements") | 11px ("0 public settlements") | 12px ("0 public settlements") | 11px ("0 public settlements") | 12px ("0 public settlements") |

At 390 the card tags print at 12px with the meta line (same size, weight 800: one group); at 1440 they are 10px. Card name px: the h3 sits in a ghost Button whose own text node is the name: read from the card region. At 390 the filter facets are inside a closed bottom sheet: only its trigger "Filters" is printed.

## 5. Line length (paragraphs of 3 lines or more: characters / lines)

| Measure | L 1440 | L 390 | E 1440 | E 390 | F 1440 | F 390 |
|---|---|---|---|---|---|---|
| Paragraphs | 0 | 0 | 0 | 1 | 0 | 0 |
| Median chars/line | none | none | none | 28 | none | none |
| Largest chars/line | none | none | none | 28 | none | none |

E 390's one paragraph: the empty-state sentence, 3 lines, 85 chars.

## 6. Signs inside main (paper = rgb(247, 240, 228), on `div.parchment-bg`)

| Measure | L 1440 | L 390 | E 1440 | E 390 | F 1440 | F 390 |
|---|---|---|---|---|---|---|
| Elements with any sign | 97 | 63 | 46 | 12 | 45 | 11 |
| Left border stripe | 0 | 0 | 0 | 0 | 0 | 0 |
| Gradient background | 0 | 0 | 0 | 0 | 0 | 0 |
| Border-radius > 0 | 58 | 25 | 42 | 9 | 42 | 9 |
| Box-shadow | 2 | 2 | 2 | 2 | 2 | 2 |
| Tinted background | 83 | 49 | 43 | 9 | 43 | 9 |

Five biggest offenders (by area):

- **L 1440**: `div > div:nth-of-type(3) > div.gallery-main-layout > aside.gallery-sidebar-panel` 260x1074 [tint rgb(250, 246, 239)]; `div.gallery-main-layout > main > div > article.oc-m-inkdarken.sf-gallery-card` 276x340 [tint rgb(255, 251, 245)]; `div.gallery-main-layout > main > div > article.oc-m-inkdarken.sf-gallery-card` 276x340 [tint rgb(255, 251, 245)]; `div.gallery-main-layout > main > div > article.oc-m-inkdarken.sf-gallery-card` 276x340 [tint rgb(255, 251, 245)]; `div.gallery-main-layout > main > div > article.oc-m-inkdarken.sf-gallery-card` 276x340 [tint rgb(255, 251, 245)]
- **L 390**: `div.gallery-main-layout > main > div > article.oc-m-inkdarken.sf-gallery-card` 302x345 [tint rgb(255, 251, 245)]; `div.gallery-main-layout > main > div > article.oc-m-inkdarken.sf-gallery-card` 302x345 [tint rgb(255, 251, 245)]; `div.gallery-main-layout > main > div > article.oc-m-inkdarken.sf-gallery-card` 302x345 [tint rgb(255, 251, 245)]; `div.gallery-main-layout > main > div > article.oc-m-inkdarken.sf-gallery-card` 302x345 [tint rgb(255, 251, 245)]; `div.gallery-main-layout > main > div > article.oc-m-inkdarken.sf-gallery-card` 302x345 [tint rgb(255, 251, 245)]
- **E 1440**: `div > div:nth-of-type(3) > div.gallery-main-layout > aside.gallery-sidebar-panel` 260x1074 [tint rgb(250, 246, 239)]; `div:nth-of-type(3) > div.gallery-main-layout > main > div:nth-of-type(1)` 860x114 [tint rgb(251, 245, 230)]; `div.gallery-main-layout > div.gallery-topbar > label > input#gallery-search` 622x44 [tint rgb(255, 251, 245)]; `div > div:nth-of-type(2) > div` 283x40 [radius+tint rgb(250, 246, 239)]; `div:nth-of-type(3) > div.gallery-main-layout > div.gallery-topbar > select` 230x44 [tint rgb(255, 251, 245)]
- **E 390**: `div:nth-of-type(3) > div.gallery-main-layout > main > div:nth-of-type(1)` 302x151 [tint rgb(251, 245, 230)]; `div > div:nth-of-type(2) > div` 283x52 [radius+tint rgb(250, 246, 239)]; `div.gallery-main-layout > div.gallery-topbar > label > input#gallery-search` 302x44 [tint rgb(255, 251, 245)]; `div:nth-of-type(3) > div.gallery-main-layout > div.gallery-topbar > select` 302x44 [tint rgb(255, 251, 245)]; `div:nth-of-type(3) > div.gallery-main-layout > div:nth-of-type(2) > button.oc-m-press.sf-btn` 302x44 [radius+tint rgb(244, 234, 208)]
- **F 1440**: `div > div:nth-of-type(3) > div.gallery-main-layout > aside.gallery-sidebar-panel` 260x1074 [tint rgb(250, 246, 239)]; `div:nth-of-type(3) > div.gallery-main-layout > main > div:nth-of-type(1)` 860x109 [tint rgb(251, 245, 230)]; `div.gallery-main-layout > div.gallery-topbar > label > input#gallery-search` 622x44 [radius+tint rgb(255, 251, 245)]; `div > div:nth-of-type(2) > div` 283x40 [radius+tint rgb(250, 246, 239)]; `div:nth-of-type(3) > div.gallery-main-layout > div.gallery-topbar > select` 230x44 [tint rgb(255, 251, 245)]
- **F 390**: `div:nth-of-type(3) > div.gallery-main-layout > main > div:nth-of-type(1)` 302x113 [tint rgb(251, 245, 230)]; `div > div:nth-of-type(2) > div` 283x52 [radius+tint rgb(250, 246, 239)]; `div.gallery-main-layout > div.gallery-topbar > label > input#gallery-search` 302x44 [radius+tint rgb(255, 251, 245)]; `div:nth-of-type(3) > div.gallery-main-layout > div.gallery-topbar > select` 302x44 [tint rgb(255, 251, 245)]; `div:nth-of-type(3) > div.gallery-main-layout > div:nth-of-type(2) > button.oc-m-press.sf-btn` 302x44 [radius+tint rgb(244, 234, 208)]

## 7. Filter values shown at once (no click), focusable controls, tab stops

| Measure | L 1440 | L 390 | E 1440 | E 390 | F 1440 | F 390 |
|---|---|---|---|---|---|---|
| Filter values visible (chips + checkboxes) | **40** (34 + 6) | **0** (0 + 0) | **40** (34 + 6) | **0** (0 + 0) | **40** (34 + 6) | **0** (0 + 0) |
| ... of which in the first screen | 26 | 0 | 26 | 0 | 26 | 0 |
| Filters behind a trigger | no | "Filters" button | no | "Filters" button | no | "Filters" button |
| View switch buttons (not counted) | 3 | 3 | 3 | 3 | 3 | 3 |
| Sort options (in a closed select, not counted) | 10 | 10 | 10 | 10 | 10 | 10 |
| Visible focusable controls in main | 70 | 31 | 48 | 9 | 47 | 8 |
| Tab stops in main (walked) | 70 | 31 | 48 | 9 | 47 | 8 |
| Tab stops, top of main to first card | 47 | 8 | no card | no card | no card | no card |

Chips: 6 size, 7 terrain, 4 magic, 11 culture, 6 prosperity; checkboxes: 6 surface. Tab order at 1440: Forge your own, 3 view buttons, search, sort, 34 chips, 6 checkboxes, then the first card. At 390: Forge your own, 3 view buttons, search, sort, Filters, then the first card.

## 8. Ids and hrefs inside main

| Measure | L 1440 | L 390 | E 1440 | E 390 | F 1440 | F 390 |
|---|---|---|---|---|---|---|
| Element ids | `gallery-search` `_r_2_` `_r_3_` `_r_4_` `_r_5_` `_r_6_` `_r_7_` | `gallery-search` | `gallery-search` `_r_2_` `_r_3_` `_r_4_` `_r_5_` `_r_6_` `_r_7_` | `gallery-search` | `gallery-search` `_r_2_` `_r_3_` `_r_4_` `_r_5_` `_r_6_` `_r_7_` | `gallery-search` |
| hrefs | none | none | none | none | none | none |

`_r_2_` to `_r_7_` are React `useId` ids of the six Surface checkboxes (1440 only; generated, not stable names).

## 9. scrollCost (worst of 3) and printMeasure (site-ground tools, unchanged)

| Measure | L 1440 | L 390 | E 1440 | E 390 |
|---|---|---|---|---|
| Dropped frames, worst of 3 (runs) | **10** (5, 10, 5) | **2** (1, 1, 2) | **4** (4, 2, 1) | **0** (0, 0, 0) |
| Frames a run | 72 | 237 | 72 | 36 |
| p95 ms, worst | 49.9 | 16.8 | 33.3 | 16.8 |
| Paint ms, worst | 269.2 | 883 | 122.8 | 64.4 |
| Raster ms, worst | 1219.1 | 1453.3 | 1106.2 | 174.4 |
| Print: ground share in main | 0.6409 | 0.6875 | 0.5143 | 0.5716 |
| Print: ground px / main px | 1315137 / 2052000 | 764395 / 1111890 | 1055271 / 2052000 | 189925 / 332280 |
| Print: PDF pages | 2 | 2 | 2 | 2 |
| Print: PDF bytes | 1369251 | 1335830 | 561631 | 562740 |

L ran on 4183 under `node --import tools/withMockBackend.mjs` (the tools abort every request off localhost, mock.supabase.co included: without the preload the page showed 0 cards and an empty count line, 3 requests aborted; with it, 6 cards, 0 aborted: CONFIRMED). E ran on 4181 plainly. F not run (cheap only for L and E).

Screenshots (full page, JPEG q70, dsf 1; not in the repo): `/home/user/gallery-shots/gallery-<L|E|F>-<1440|390>.jpg`. The sticky footer row floats over the middle of each full-page picture (the proof tool lays it in place; this one does not).
