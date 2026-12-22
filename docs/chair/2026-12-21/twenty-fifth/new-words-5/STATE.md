# NEW WORDS 5: state (sheet 5, rows 369 to 451)

Cut from `lane/words-base-2026-12-21` at 7d322e6ac9.

## Built

| rows | commit |
|---|---|
| 369 to 399, 402 to 422, 425, 426, 428 to 431, 433, 436 to 445, 449 to 451 | 9a19e65108, 90b6242158 |
| 446 to 448 (HELD) | e6aeacb99c |
| 432 (HELD) | f7d1581087 |
| 427 (HELD) | 344fb7b0dc |
| 434, 435 (HELD) | c20cae952b |

## HELD (a second reader)
- e6aeacb99c rows 446 to 448
- f7d1581087 row 432
- 344fb7b0dc row 427
- c20cae952b rows 434, 435

## NOT BUILT
- 401, 423, 424: order and layout of the adding pages, left to their builder (the chair, 02:37 UTC).
- 400, the adding page only: the same. Built on the Compendium and the page that forges.

## FOR STRIKING (old beside new)
- 385: "Always appears at its size." / "Stands in almost every settlement of its size." (the chair's words).
- 374: with one person the line ends "1 NPC" (the row writes "NPCs").
- 375 with 381: where an institution asks a number of its own the line reads "For a town: 300 people or more."
- 380: the line shows when the typed words are a held name, or its first four letters or more; "Nothing found" is not shown with it.
- 408: the goods left off are listed in `src/domain/townEdit/goodsListed.js` (62). Left ON though nothing works them from the
  land: Honey and beeswax, Foraged goods, Broadsheets, Illuminated manuscripts, Contraband goods, Forged documents.
- 439: the person page's choices take the serif face of the other pages, their ground standing out to the left.

## ELSEWHERE (the Rumours page, `lane/rumours-edit-2026-12-21`, not on this base)
- `TownRumoursPage.jsx` (its ConfirmDialog) asks "Leave this edit?" in a pop-up (row 450's form elsewhere): ask it in the bookmark.
- Rows 369, 370: the shared lines carry by themselves when joined.
- `TownRumoursPage.jsx` also prints "Nothing found." (row 384 names institutions and trade goods only).

## Tests re-aimed (the owner's signing of 19:28:49 UTC on 2026-12-20)
- tests/security/renameOntoHiddenName.test.js:44: "Another power in Orderby already has this name." / "A power in Orderby
  already has this name. Choose another." (row 432; named by the chair)
- tests/security/townPagesPersonOneDoor.test.jsx:244: "This has a character that cannot be used." / "This has a character
  that does not show. Type it again." (row 427; named by the chair)
- the same file :104: 'Presentation' / 'How they deal' (row 434; named by the chair)
- the same file :186: 'Presentation' / 'How they deal', and 'Standing' leaves (rows 434, 435; named by the chair)
- tests/domain/townEdit/personTyped.test.js:41: `presentation.impression` / `presentation.behaviour` (row 434; named)
- tests/ui/townPowersLateHide, townPowersHides: the hide's words (rows 446 to 448)
- tests/ui/townPowersPage: the power's line (row 432)

## RESUME PLAN
1. Re-aim the remaining pins of the old words, a commit for each kind; run those files by name.
2. Lint, then one build.
3. Pictures of rows 402, 429, 439, 445 at 1440 and 390.
4. One line to the chair: tip, counts, held shas.
