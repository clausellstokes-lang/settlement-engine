# Terms page: measures, today and sample

Served locally: `vite preview` of `/home/user/wt/site-look/house/dist` on port 4180, route `/terms`, loaded and settled as `house/scripts/cap.cjs` does (non-localhost requests aborted: 0 attempted). Measured at deviceScaleFactor 1 with cap.cjs's context settings (390 wide: isMobile, hasTouch). Sample = the same page with `terms-new.css` injected; the 14 px variant adds only `:root { --sample-body: 14px; }`. Script: `work/run.cjs`; raw output `work/results-measure.json`, `work/tells-*.json`, `work/anatomy-*.json`.

| Measure | Old 1440 | New 1440 | Old 390 | New 390 at 16 | New 390 at 14 |
|---|---|---|---|---|---|
| Body size (px, computed on body paragraphs) | 13 | 16 | 13 | 16 | 14 |
| Face rendered (Chromium's platform font for a body paragraph) | Nunito-Regular | Lora-Regular | Nunito-Regular | Lora-Regular | Lora-Regular |
| Leading (line-height / size) | 1.7 | 1.5 | 1.7 | 1.5 | 1.5 |
| Median characters to a rendered line (a) | 132 | 70 | 54 | 40 | 48 |
| Same, anatomy tool's `type.measure` | 115 | 65 | 52 | 40 | 46 |
| Worst contrast, body text against what is behind it (b): minimum / 1st percentile | 4.65 / 5.39 | 9.95 / 9.95 | 3.28 / 5.04 | 5.60 / 9.27 | 6.03 / 9.61 |
| First screen in pictures (anatomy `firstScreenMediaShare`) | 1.00 | 1.00 | 0.37 | 0.37 | 0.37 |
| Length in screens (anatomy `layout.screens`) | 2.6 | 4.1 | 4.8 | 6.4 | 5.3 |
| Words, whole page (tells `w.words`) | 1077 | 1077 | 1076 | 1076 | 1076 |
| Words, main content root | 1055 | 1055 | 1055 | 1055 | 1055 |
| Signs, second census, total of the `tell` group | 15 | 14 | 16 | 15 | 15 |
| Four largest kinds | echoHeads 5, triadWords 4, gradients 3, leftStripes 1 (also lowContrastOnColour 1, headingsTitleCase 1) | echoHeads 5, triadWords 4, gradients 3, lowContrastOnColour 1 (also headingsTitleCase 1) | echoHeads 5, triadWords 4, gradients 3, shadows 1 (also leftStripes 1, lowContrastOnColour 1, headingsTitleCase 1) | echoHeads 5, triadWords 4, gradients 3, shadows 1 (also lowContrastOnColour 1, headingsTitleCase 1) | same as new 390 at 16 |

(a) One DOM Range per character in every body `p` and `li` of the sections. Each character is assigned to the line box its rectangle sits in. Characters per line are counted with spaces, and the last line of each block is left out. Full lines counted: 31, 69, 95, 127 and 110.
(b) A pixel sample. Body text is made transparent, then each screen is photographed while scrolling in steps of 0.6 of the viewport. Every third pixel inside each body line box is read and compared (WCAG ratio) with the text's computed colour, #4A3B22. Line boxes under the header, the footer or anything pinned are skipped. Old: the lows sit over the painting. New at 390: the only values under 8 come from line boxes 0 to 80 px above the pinned phone bar. That they come from that bar's shadow is PLAUSIBLE, not confirmed. The paper alone gives 9.95.

The old figures reproduce the roadmap's: 1,077 words, 12 headings, 13 px sans, 115 characters (anatomy measure), first screen 100%, signs 15 and 16. My own per-line count of the old page at 1440 is 132, not 115. Both are given above; the two methods differ.

The three gradients still counted on the sample are not in the reading column. They are: the painted wrapper `.page-painted`, now covered by the paper of `main` and showing only behind the header strip; a header span; and the footer (at 390, the phone bar). The remaining `lowContrastOnColour` is the "Skip to content" link. The remaining word signs are in the text, which is not changed.

## What the sample did not change
- Header: the 1440 header band (0 to 41 px) and the 390 header band are identical pixel for pixel, old against new (max channel difference 0). The feather that hangs below the strip now lies on paper, not on the painting.
- Footer and the pinned phone bar: the visible footer band in the first screens is identical pixel for pixel.
- Every word: the main content root's whitespace-normalised `innerText` has sha256 257c7b056bdf6ef516ace121edd065aea2bac49becd3eb64e9d1b4df2cbc3cd3 on all five. The ordered list of its 63 text nodes has sha256 9e4ccb93b6ef76e975a5ed9eecfe0fea44e4328b2769665df5bbbabbf8451f6e on all five (`work/text-*.txt`, `work/nodes-*.json`).
- No DOM change. CSS alone did all five things.

## What a builder would have to change in the product
- `src/App.jsx` (the `page-painted scrim-${scrimProfile}` class) and `src/config/pageBackgrounds.js` (`CLEAN_VIEWS` holds 'terms', with profile 'calm'): the terms view gets `.page-painted scrim-calm` and `--page-bg`. Legal views would need no painting, only a ground of `semantic.pageBg` (parchment-50).
- `src/index.css`: the `.page-painted` and `.scrim-calm` rules; `body` falls back to the untokenised `#f7f0e4`, not the token `#FBF5E6`.
- `src/components/legal/LegalPage.jsx`: `LegalP` and `LegalList` use `sans`, `FS.md` and lineHeight 1.7. `LegalSection` h2 uses `serif_` and `FS.xl`. The `role="note"` banner uses CARD fill, a BORDER box and a 4 px GOLD_DEEP left border (`borderLeft`). The frame's width comes from `Page max={PROSE_MAX}`.
- `src/components/primitives/PageHeader.jsx`: an uppercase gold Nunito eyebrow, the title at `FS['28']` and an italic subtitle. This is shared by every page, so legal would need its own head or a variant.
- `src/design/tokens.js`: `fontFamily.serif` and `legacy.serif_` name "Crimson Text". The built CSS maps the "Crimson Text" face to the Lora files, so headings already render in Lora-Bold today. `organic.css --_serif` names Lora directly.
- Link colour: legal links set no colour and fall to the browser's #0000EE. A rule is needed for links in legal prose: body ink and underlined.
