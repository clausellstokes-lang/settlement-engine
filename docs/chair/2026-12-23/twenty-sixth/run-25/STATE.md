# RUN 25, STATE

## REPORT

Under way.

## FINDINGS

1. F1. The name on the form was of another people than the settlement. Seeds: any birth whose culture is left to chance. Since d4c98b156a the
   forge draws one tradition of thirteen (src/generators/steps/resolveConfig.js, cultureLeftToChance), and the form still foretold it from the
   eleven, so a name drawn on the form could be of a tradition that the settlement did not have, and the two newer traditions were never drawn.
   Written by src/lib/formName.js, traditionRolled and drawFormName. Smallest cure: read the draw as the forge reads it. CURED (below).
2. F2. The Overview named the sides of a tension bare, where the History page links the same names. Seed links-village: "Merchants who trade with
   the partner"; links-city: "Nobility". Written by src/components/new/tabs/OverviewTab.jsx (the line "Sides"). CURED (below).
3. F3. The Defence page named the gang bare. Seeds links-own and links-crisis: "Street gang activity", though the Street gang stands on the
   Institutions page. Written by src/components/new/tabs/DefenseTab.jsx (the heads of the crimes). CURED (below).

## RE-KEYED

## CURED ON THE SITE

1. F1: src/lib/formName.js (red before: tests/lib/formName.test.js, "letter for letter").
2. F2: src/components/new/tabs/OverviewTab.jsx (red before: tests/ui/everyNameIsALink.test.jsx).
3. F3: src/components/new/tabs/DefenseTab.jsx (red before: the same file).

## FOR THE CHAIR

## LEFT
