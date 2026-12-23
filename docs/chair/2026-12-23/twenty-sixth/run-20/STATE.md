# RUN 20 - STATE

## REPORT

At work.

## FINDINGS

F1. The food line forgets the herds that still feed the town.
- Seed: r2s-famine-metropolis-3 (Kissoe, 32,388): grain failed, river fished out, herds alive.
- Line: "Meals follow the season and what the household has put by."
- Untrue because: the stored line reads "Meat and milk from the herds and the day's catch anchor the table."; only the catch should go. Also r2s-famine-village-15 (the hunters' game is lost). 2 of 320 famine births read (r2s-famine village, town, city, metropolis, 0 to 79).
- Writer: src/domain/foodways.js, fedLineOf. It reads the stored sentence back over ALL the food sources, but src/generators/foodGenerator.js (sourcesAFamineLeaves) now composes it over the sources a famine leaves, so the sentence is not recognised and the plain line is printed.
- Smallest cure: where readOwnSentence over all sources gives nothing, read once more over the sources less the failed ones, and keep the phrases against that list.
- Not cured here: the identity record is written through the same reader when a town is forged.
- Red stays: tests/domain/r3c9ReaderLinesTrue.test.js, "every surface's line ... names only what still feeds the town".
