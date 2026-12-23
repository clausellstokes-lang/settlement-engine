# RUN 18: STATE

## REPORT

(at work)

## FINDINGS

1. r2r-town-31, r2r-town-50, r2r-metropolis-2, r2r-metropolis-38, r2s-plague_onset-village-3,
   r2s-politically_fractured-metropolis-1, r2s-wartime-town-3 (7 of 720). The arrival scene prints "A woman sells shea butter by
   the scoop from a mat beneath the market's shade tree." No house there makes it, and neither Produced locally nor the Exports
   nor the Imports name it. Written by src/data/arrivalProse.js:540 (the West African list, first drawn at d4c98b156a): its needs
   ask for a market alone. Smallest cure: the line shows no good ("A woman sells by the scoop from a mat beneath the market's
   shade tree."), or asks for a fact that says the good is there (none stands for shea). A judgement for the owner: the checker
   reads the word "butter" as a dairy's good, and shea is a tree's, so the other cure is the checker's reading of the word.
   The case stays red: tests/domain/bar6ScenesGoods.test.js, "the detector finds no instance in any of the 720".

## FOR THE CHAIR

1. bar4CorpusDefKinds, "THE SPLIT's census towns stay at or under their measured ceiling (20)": 22 of the 720 now. The ceiling is not
   moved. The towns: r2r-town-6, -50, -52, r2r-city-35, r2r-metropolis-6, -21, -49, -55, r2s-under_siege-metropolis-1,
   r2s-famine-town-2, r2s-famine-city-0, r2s-famine-metropolis-1, r2s-recently_betrayed-city-2, r2s-recently_betrayed-metropolis-2,
   r2s-plague_onset-town-2, r2s-monster_pressure-city-3, r2s-monster_pressure-metropolis-1, r2s-insurgency-city-0,
   r2s-slave_revolt-town-0, r2s-slave_revolt-metropolis-3, r2s-wartime-city-1, r2s-mass_migration-metropolis-0. Each prints
   "fished out ... bought in" beside a fishing chain that magic holds up, which BR33 (bar4CorpusEcoKinds) rules true. Of the 720, the
   towns with such a chain were 25 before the six commits, 28 at 3d53e4737e (what stands where) and 35 at 3f08e515fe (the past).
2. bar6ScenesGoods, "B7: no arrival pool ... fewer than three lines": 7 of 60 under the floor. The floor is not moved. Since 3d53e4737e
   five villages have a smith's income among their rows, so the scene reads the smiths' dominant list, whose every line asks for a town
   or larger: r2r-village-1, -2, -3, r2s-infiltrated-village-0, r2s-politically_fractured-village-0 (0 lines of 3; the file's own
   record already holds 0 for r2r-village-4 and four more of the same shape). The herbs' dominant list gives 2 of 3 at
   r2s-monster_pressure-village-1 and r2s-wartime-village-0. No untrue line prints; the scene has fewer to draw from. Two cures: the
   record of the seven counts, or three lines a one-forge village can bear (src/data/arrivalProse.js:69).
