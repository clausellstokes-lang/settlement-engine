# RUN 9, STATE

## REPORT
- Lane lane/run-9-2026-12-23, cut from f829cd2ad8. List: 43 red cases in 32 files. Green by name now: 40. Left, for the chair: 3 in 3 files.
- Most of them have one cause: 81215189b0 (R126, every major power for every settlement; R128, a crisis adds no power of its own).
- Cured on the site: 1 (the names under "Holding back" stand in a block). Mended in the instrument: 1 (the page census read a panel of three as fewer).
- Left: a Latin settlement prints "churches" (2 cases); the smallest settlement's Power page has a second size of writing, its quotes (1 case).
- Found beside the list: an NPC's goal says "the druid circle" where the house prints "Grove circle".
- No forged letter moved. No register, ceiling or baseline raised. No test deleted, skipped or weakened.

## RE-AIMED, BY CAUSE
81215189b0, R126 and R128 (green on its parent, red on it, both run, but where said):
- 7df53212ef: townBacksPage, townBacksProjectionPage, townBacksSliders (2): the sliders are the eight major powers, was the two or three of the list.
- f3048f2a9f, seeds: townChangingPage rm-council-under_siege to -2; tonightSeatSecret 14 to 3; publicProseVeilInvariance soak1k-107 to 40, and 3 to 4
  (3 moved first at 59e25f41d9); powerStrata dp-town-0 to 2, dp-thorp-19 to 12; tailDisplayCivicBatch4 r2r-city-39 to r2r-hamlet-1; publicProseLift (2)
  and rumourEyeInEntry rr-germanic-town-5 to 0; groveCircleSixSurfaces (2) sa1r-village-hills to -511; npcCardStanding: the curled apostrophe.
- f160db212b, births of law 2, since no birth of today read shows the thing: historyOpenThreadGated C:dp-hamlet-26 (38 towns read);
  displayEconStoresFacetTimber (2) r2r-town-1 (120 read); npcCardAllegianceHandler rand-18 (60 read; the two named are now Oljetei and Subetei);
  pdfCureIncomeMixServed pdfcure-city-66 (248 read; its parent and HEAD run, not the commit itself).
- a5824413a8: peopleRollProves (2) 63 to 64 people; servicesBillProves 125 to 121 services.
- 30b2225c79: everyNameIsALink "village": the byline of a quote on Traditions (green on the parent; the commit itself not run). One selector joins the
  row "a person's trade or title" of the list of what stays bare, by 9a7ccd2f2f's ruling for History's byline; nine rows, as before.
59e25f41d9, R123 (green on its parent, red on it): powerStrata, the "Uncontested" chip: dp-thorp-0 under law 2 (in f3048f2a9f). See FOR THE CHAIR 4.
a9e5406c50, words and names:
- townPowersSaveFails: "This was not saved. Try again." (51dc918162). surveyorAutonomyPanel: "Food security in Ashford" (ad17650fca).
- createAdvancedCensus (2): "Great arena", "Docks and wharves" (3faa094465). editPagesSections: the rumour's three lines (d50eaba603).
- npcLifecycleControls: a secret not open to editing is found by its words (d50eaba603). howToUseLivingWorld: the lookup's "Neighbours" (8181d66595).
9c1d8692c2: hamperInstitutionWord, the two bundles' sums (97552ced9c).

## CURED ON THE SITE
- a6598429f1: src/components/new/tabs/PowerTab.jsx, institutionLinkBlockContainer: a house's link stood in a span in a paragraph (81215189b0). Words as before.

## MENDED IN THE INSTRUMENT
- 23a747bd5f: src/domain/coherence/pageCensusFindings.js, pageCensus.walker (3): a face's own line stands between it and the next. Three new controls in
  tests/domain/coherence/pageCensusFindings.test.js. The register's grid is as it was; its "banked" figure for P16three (179) is now an upper bound.

## FOR THE CHAIR
1. cultureTrueGrid.owner and .players, dp-town-1 (latin): the Power page prints "Merchants pay for churches, charities and indulgences"
   (src/generators/factionDynamics.js:775). The line is old; 81215189b0 brought it to this town. Its sister two branches up ("Church land exemptions")
   stands on the grid's list of allowances; this one does not, and that list only shrinks. Smallest cure in the forge: "temples" for "churches" in that line
   (it moves stored letters). The other way: a row beside 'church-land' in tests/components/cultureTrueGrid.shared.mjs.
2. powerRegisterProves (g), look-thorp / owner: sizes of writing 1 to 2. The thorp's powers now carry quotes (CardVoice, the size the city's page has on
   record). The record, tests/design/dossierDeviceCeilings.base.json, only shrinks and is RUN 8's file (its own case is red on two cells). Proposed: that one cell is
   taken anew, base and var(--oc-type-uiL), with 81215189b0 as the reason.
3. "the druid circle" in a goal of an NPC, in settlements whose house prints "Grove circle" (sa1r-village-hills-327, -366, -496, NPCs page and print).
   Smallest cure, at print: the phrase joins src/domain/display/churchLinesElsewhere.js, if the goal's line is read through it. Not built: no red case asks it.
4. The coup chip's word "Uncontested" is read on no dp-thorp of 0 to 599 today: a ruler always has someone beside them. Is that meant?
5. Red beside my files, on RUN 8's list, not touched: tests/lint/seedLoopTotality, tests/lint/proseDrawnAnchors.

## LEFT
- cultureTrueGrid.owner 1, cultureTrueGrid.players 1 (point 1); powerRegisterProves 1 (point 2).
