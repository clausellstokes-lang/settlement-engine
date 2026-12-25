# Old reds: the files directly in tests/domain

Lane lane/old-reds-domain-2026-12-25, cut from lane/join-7-2026-12-25 at 073c3e9ae0. The list is domain.md beside this file. No pull request, by the order.

The first run of the whole list on the lane (13:26 to 13:50 UTC): 127 red of 1023 in 56 files. Green by then already: bar4SafetyKinds, bar7DesksLines,
tailCrisisBatch7 and, of tailCrisisBatch8, the Nobility of r2s-under_siege-metropolis-0 (the join had aimed them again).

How to run the proof again: npx vitest run --maxWorkers=4 $(grep '^## ' docs/chair/2026-12-25/old-reds/domain.md | sed 's/## //')

## Real faults

Cured, each in a commit of its own:

1. 4d706b1870. A wartime settlement in a legitimacy crisis was called loyal: r2s-wartime-town-0 (Medri Nebri), -city-14 and -city-34, 3 of 240 wartime births.
   The ruler's place cuts the legitimacy after the pressure line is written, and the line was not asked again. src/generators/narrativeGenerator.js,
   settlePressureToLegitimacy. No new words, no draw; nothing else of 560 births moves.
   Before: "Medri Nebri is losing people and resources to a war it had no say in. ... The settlement is loyal, but it is running thin."
   After, the pool's next row: "What Medri Nebri sees of the war is demands, for men, for timber and for coin, and none of them can be refused. ..."
2. 9f19f10953. The head of a cathedral stayed in their twenties where the culture says "the senior priest" or "the senior priestess": 15 of some 114000 people
   (r2r-town-90, r2r-town-160). src/generators/people/yearsForOffice.js reads the title through the door (CULTURE-TRUE 127). Only physical.age of those people moves,
   which no page prints.

## For the close

Nothing written yet.

## The table

| File | Case | Kind | What was done |
|---|---|---|---|
| tailCrisisBatch1 | the plague's two lines of the faith | W | the words of 6b022ba5f2; the false lines do not print |
| tailCrisisBatch1 | "caravans go missing" beside no trade | S | thorp-1 buys salt and cloth in since ea2fd379bd, so the caravans are true there; thorp-8 |
| tailCrisisBatch2 | seven rows of the scope line | W | the frames and "on a hillside" of 6b022ba5f2, the clause the same |
| tailCrisisBatch2 | "run by its estates" at r2r-village-21; the KEEP at r2r-town-17 | S | 21 is ruled by a Lord of the Manor since 63a3c7d1b0; village-27 and town-82 |
| tailCrisisBatch3 | the treater of two towns | S | their ranks moved (befb22eda6, ad7bff3717); thorp-0 and city-2 |
| tailCrisisBatch4 | three quarrels under a famine | S | quarrels come from people at odds since 8dc9096ff4; town-1, city-8 with its rival of today, metropolis-34 |
| tailCrisisBatch7 | all | green | the join had aimed it again |
| tailCrisisBatch8 | five powers with a drawn name | S | the names are drawn for other powers since befb22eda6; the lowest of each family |

## What is next

The rest of the list, in the order of the files.
