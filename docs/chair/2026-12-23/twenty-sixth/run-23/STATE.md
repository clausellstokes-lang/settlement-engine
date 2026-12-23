# RUN 23, STATE (lane/run-23-2026-12-23)

## REPORT
In work. Reproduced on this machine: 62 red cases in 38 files, the same as GitHub's run.

## FINDINGS
F1 (cured, a page's line only). hl-1204-hamlet-slavic-11 and hl-1204-hamlet-south_asian-2: the PDF's Defence head says "palisade or
   earthworks, and no one trained to hold it" over a chapter that prints a travelling hedge wizard among its forces. Written by
   src/pdf/lib/headlines.js, defenseHeadline, the branch with a wall and no paid force. Cure: the clause is withheld where a force prints,
   as the branch without a wall already does.
F2 (not cured, the case stays red: components/publicProseEquality, "defense, soak1k-10"). The guard line of the reader's face and of the
   owner's own player view differ on the watch's pay: one says well paid, the other says the pay is being cut. The record bears out the
   second. Read by src/domain/facts/orderForce.js:60 (payCut), printed by src/domain/display/guardLineUnderTheLaw.js:296. Smallest cure:
   the save ships the finished sentence, as it ships the other defence lines. That changes what a share shows: the chair's to order.
F3 (not cured, the case stays red: components/tabSentencesOnce). x50-trim-20, Services tab: "Failing: a venture going under." stands three
   times, once on each row of the Blacksmith (Armour repair, Horseshoeing, Tool repair). True of each row, but said three times on one tab.
   Written by src/domain/facts/supplyStory.js, ventureMarkText. Two orders meet: a sentence once a tab (X-50), and every row of a failing
   house wears the mark (D-6). Smallest cure: the first row says the whole mark, the later rows "Failing." alone.

## RE-KEYED (file, old seed, new seed)

## CURED ON THE SITE
- F1, src/pdf/lib/headlines.js.

## FOR THE CHAIR
- F2 and F3 above: which way.

## LEFT and why
- None yet named by DIAL 5, 6 or 7: DIAL 7 names none of these files so far; DIAL 5 and DIAL 6 had no lane at the start.
