# STATE of CHOICES, `lane/pdf-choices-2026-12-26`

## What the other two can take now

**SECTIONS: the marks on goods stand in `src/domain/display/goodsMarksShown.js`** (pure; `src/pdf` may read it).

- `isTransit(line)`: an export brought in and sold on (dagger, "Brought in and sold on").
- `isTerrainCritical(line, list)`: an import the land gives too little of. The list is
  `terrainCriticalsShown(settlement, trade)`, where `trade` is what `tradeListsAsPrinted` gave. `terrainCriticalsOf` alone, which the
  draft used, misses a raw good that is both won here and brought in.
- `isNecessity(line, settlement.economicState)`: "The settlement cannot do without it". On the site it stands only on a good without the
  land's mark.
- `shownCriticalsOf(list, imports)`: whether the key's line has a good to stand for.

`economicsView.js` hands the three tests on, so the site's readers did not move.

## What stands

- The leaf above with `tests/domain/display/goodsMarksShown.test.js`.

## What is next

1. The leaf that decides the sheet's size by region; the kept choice in `displayPrefs`; the two groups on the panel.
2. The leaf that fetches the pictures; `generateSettlementPDF.js` hands over `sheetSize`, `paper`, `art`, `magic`, `traditions`.
3. Magic and Traditions composed in `src/lib`, then their two sheets in the draft's look.
4. The Guide's sentence, the site's search; the comments of the campaign PDF and the World Book.

## What is red and why

Nothing known.

## Decided here

Nothing yet.

## Asked of the others

Nothing yet.

## How to run the proof again

`npx vitest run tests/domain/display/goodsMarksShown.test.js tests/ui/economicsLedgerProves.test.jsx tests/pdf/pageAccountsInPrint.test.jsx`
