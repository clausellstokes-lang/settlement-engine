# RUN 17, THE STATE

## REPORT

- Under way. 36 files, 90 red cases. One finding about the site so far (an occupied place's ruler).

## FINDINGS

1. MEDIUM. An occupied place is told of a ruler it does not have. Seeds: r2r-city-228, r2r-village-181, r2s-occupied-metropolis-10 (37, 46, 50, 62, 91).
   - Lines, on the current succession quarrel: "The ailing ruler wants a final errand completed before naming a successor" and "Someone is poisoning the
     ruler slowly, and someone in the household knows".
   - Why untrue: the same page says the government is the Occupation Authority, held by The Occupiers, "External administrative body; all significant
     decisions require approval or reversal". No one person rules there, has a household there, or names a successor.
   - Written by: src/data/historyData.js:1146-1147 (the two rows) and src/data/troubleHooks.js, succession_crisis, at 1 and at 2 (their second home).
     Both refuse a council, an elder and an empty seat, and not an occupier.
   - Measured: 8 of the 277 occupied places in my cache (27 of random crises, 150 hamlets, 100 metropolises).
   - Smallest cure: 'ruler: occupier' added to the excludes of the two rows in both homes; the next line of the pool prints. It moves letters of forged
     places, so it is not cured here.

## RE-KEYED (file, old seed, new seed)

- tailCrisisIronHooks: r2r-town-113 to town-2; town-1 to town-15; town-31 to town-1; town-64 to r2r-city-181; KEEP town-26 to r2r-city-8.
- tailDefeconBatch3Lines: r2s-politically_fractured-city-2 to 53; r2r-metropolis-9 to 12; r2s-famine-city-0 to 30; KEEP r2r-town-1 to 15, r2r-city-49 to 13.
- tailDefeconBatch4Lines: r2r-city-1 to 17.
- tailDefeconExportSide: r2s-succession_void-village-1 to 87; r2r-city-31 to 26 (GONE) and to 4 (coal); r2s-famine-town-2 to 17; r2r-town-10 to 21; r2r-city-1 to 4; r2r-hamlet-2 to 5; r2r-metropolis-9 to 12, 44 to 34, 21 to 83; r2s-indebted-metropolis-1 to 298; r2s-mass_migration-metropolis-2 to 21.
- tailDefeconMadeListTableRows: r2r-metropolis-19 to 25; r2r-town-12 to 42.
- tailDefeconMadeListWhole: r2r-town-21 to 47, 19 to 49; r2r-village-14 to 130, 55 to 297.
- tailDefeconSafetyLines: r2r-village-49 to 79, 53 to 23; r2s-wartime-town-154 to 117; KEEP r2r-village-10 to r2r-city-9, r2s-recently_betrayed-town-3 to 1.
- tailDefeconServiceLines: r2r-city-7 to 9.
- tailDisplayCivic3V3: r2r-town-9 kept; its force is the town watch alone now, and both sentences name it.
- tailNarrativeRows: r2s-under_siege-town-2 to 162, 52 to 196; r2r-hamlet-37 to 143; r2r-thorp-59 to 101; r2r-city-37 to 3, 16 to 12; r2r-town-14 to 55, 12 to 129; r2r-village-0 to 23; r2r-metropolis-14 to 3, 34 to 66, 46 to 141, 52 to 217; r2s-infiltrated-metropolis-1 to 19; r2s-famine-metropolis-2 to 18. Same seed, another name, event or line of the pool: r2r-hamlet-8, r2r-thorp-46, r2s-wartime-city-11, r2r-town-57, r2r-metropolis-36.
- tailTies2Batch1: r2r-village-163 to 244; r2r-town-275 to 57; r2r-town-260 to r2r-village-305; r2r-hamlet-12 to 41, 10 to 15, 1 to 52; r2s-occupied-hamlet-1 to 4 (older law).
- tailTies3Batch1: r2r-town-2 to 101; r2r-village-47 to 9; r2r-town-113 kept, the card's name of today.
- tailTies4Batch1: r2r-city-6 to 35.
- tailTies4Batch2: r2r-city-49 to 249, 30 to 112, 25 to 20, 26 to 30, 46 to 68; r2r-town-44 to 142, 45 to 145; r2r-metropolis-47 to 133, 25 to 30; r2s-famine-city-119 to 25 (Hired blades to Gladiatorial school).
- tailTies4Batch3: r2r-hamlet-32 to 11; r2r-town-17 to 16.
- tailTiesBatch1: r2r-town-3 to 10; r2r-city-6 to 7; r2r-village-45 to 53, 0 to 1.
- tailTiesBatch2: r2r-city-8 to 9, 7 to 10; r2r-metropolis-167 to 166.
- timberManagedFelling: r2r-city-38 to 9.

## CURED ON THE SITE

None.

## FOR THE CHAIR

1. tailDefeconSafetyLines #16568 r2r-hamlet-54 stays red. A thorp or a hamlet can no longer read Dangerous: since d2c40b09df its neighbours'
   hold gives at least 0.75 and the band begins under 0.6 (safetyProfile.js, communityOrderBonus). None of 400 thorps, 400 hamlets and 150 hamlets under
   each of fifteen crises prints the small places' line; none of 120 each does with the form's own settings (no force, crime at 90 and 100, a plagued land).
   The line "or by paying whoever is strongest" (safetyProfile.js, selfHelp) is out of reach at birth. To rule: the row goes, or the band moves.

## LEFT, AND WHY

- Under way: the files not named above.
