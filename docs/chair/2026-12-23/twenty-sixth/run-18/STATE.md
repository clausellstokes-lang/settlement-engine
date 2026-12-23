# RUN 18: STATE

## REPORT

- 91 of the 94 red cases of my 29 files are green. Three stay red on purpose: one finding on the site, two rulings for the chair.
- THE SITE IS WRONG in one place: seven towns sell shea butter that no house makes and no list names (FINDINGS 1).
- 27 files are re-keyed, 26 to the lowest seed that shows the same thing and one by a new name alone; old, new and cause stand in each.
- Nine rows went to a later family or a forced house, because no seed of 400 shows them: they are named under RE-KEYED.
- Three recorded counts and four recorded sentences are measured again, each count's old figure, new figure and cause in its commit.
- No question was softened: no expect removed, no condition widened, no list shortened. Premises were added, asserted first.
- Nothing in src was changed. No letter of a forged settlement moves.
- FOR THE CHAIR: the split's ceiling (22 against 20) and the floor of the scenes' lines (7 of 60 towns).
- Run by name at the end: the 29 files hold 488 cases green and the 3 red; typecheck:ratchet ends 0 (167 of 167); lint ends 0.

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

## RE-KEYED (file: old to new; the cause stands beside each row in the file)

- `bar3Defecon2Lines`:
  - r2r-metropolis-32, r2r-city-54 to r2r-metropolis-9, r2r-city-1
  - r2r-town-18, r2r-thorp-1 to r2r-town-10, r2r-thorp-136
  - r2s-occupied-town-28 to r2s-occupied-town-0
  - r2r-thorp-12 to r2r-thorp-2
  - r2r-metropolis-14, r2r-metropolis-2, r2s-insurgency-city-3 to r2r-metropolis-40, r2r-metropolis-115, r2r-metropolis-33
  - r2r-city-4 to r2r-city-18
- `bar3DefeconLines`:
  - r2r-hamlet-19, bar0-thorp-calm-rand-8 to r2r-hamlet-139, bar0-thorp-calm-rand-27
  - r2s-occupied-town-199 to r2r-town-58
  - r2r-town-24 to r2r-town-286
- `bar4CorpusDefKinds`:
  - bar0-hamlet-calm-rand-23 to bar0-hamlet-calm-rand-2
- `bar4CorpusEcoKinds`:
  - r2r-town-38, r2s-recently_betrayed-metropolis-0 to r2r-town-3, r2s-recently_betrayed-metropolis-212
  - r2r-metropolis-11 to r2r-metropolis-6
- `bar4MarkPromise`:
  - r2r-village-1 to r2r-village-11
- `bar4PeopleKinds`:
  - r2r-hamlet-62 to r2r-hamlet-2
  - r2r-village-30 to r2r-village-109
  - r2s-infiltrated-town-16 to r2s-infiltrated-town-183
  - bar0-town-calm-rand-21, bar0-metropolis-calm-rand-21 to bar0-town-calm-rand-3, bar0-metropolis-calm-rand-8
  - r2r-hamlet-97 to r2r-hamlet-52
  - r2r-village-335 to r2r-village-46
- `bar4SafetyKinds`:
  - bar0-village-famine-rand-21 to bar0-village-famine-rand-2
- `bar5ChainsLaw3`:
  - r2r-city-32 to r2r-city-1
- `bar5LawBandFloor`:
  - bar0-hamlet-calm-rand-36 to bar0-hamlet-calm-rand-8
  - r2r-hamlet-54 to r2r-hamlet-9
  - C dp-city-12, -140, -143 to r2r-city-5, r2r-city-11, r2r-city-12
- `bar5PowersStanding`:
  - bar0-town-calm-rand-2 to bar0-town-calm-rand-0
- `bar5SafetyLawBand`:
  - bar0-village-famine-rand-24 to bar0-village-famine-rand-0
- `bar6CrimeOneReading`:
  - bar0-village-calm-rand-27 to bar0-village-calm-rand-24
  - bar0-city-wartime-rand-28 to bar0-city-wartime-rand-42
- `bar6EconStateShown`:
  - r2r-town-12 to r2r-town-54
- `bar6HousesSovereign`:
  - r2r-village-2, r2r-village-6 to r2r-village-87, r2r-village-208
  - r2r-town-1 to r2r-town-0
- `bar6PowersCards`:
  - bar0-hamlet-calm-rand-106 to bar0-hamlet-calm-rand-1
  - r2r-hamlet-29, r2r-hamlet-39 to r2r-hamlet-0, r2r-hamlet-13
  - r2s-politically_fractured-hamlet-3, r2s-politically_fractured-village-3, r2s-religious_conversion-hamlet-1, r2s-under_siege-thorp-0 to r2s-politically_fractured-hamlet-4, r2s-politically_fractured-village-376, r2s-religious_conversion-hamlet-4, r2s-under_siege-thorp-1
  - bar0-metropolis-calm-rand-8 to bar0-metropolis-calm-rand-22
- `bar6SeamEcon`:
  - r2r-town-57 to r2r-town-63
- `bar7OrderUnderTheLaw`:
  - r2r-hamlet-88, r2r-village-197, r2s-famine-hamlet-50, r2s-insurgency-hamlet-8, r2s-politically_fractured-village-2, r2s-under_siege-thorp-3 to r2r-hamlet-156, r2r-village-119, r2s-famine-hamlet-97, r2s-insurgency-hamlet-28, r2s-politically_fractured-village-13, r2s-under_siege-thorp-6
  - bar0-thorp-calm-rand-39 to bar0-thorp-calm-rand-1
  - bar0-hamlet-under_siege-rand-11 to bar0-hamlet-under_siege-rand-6
  - r2r-hamlet-82, bar0-hamlet-under_siege-rand-11 to r2r-hamlet-54, bar0-hamlet-under_siege-rand-30
  - r2r-village-105 to bar0-village-famine-rand-111
- `bar8DesksDef`:
  - r2r-hamlet-4 to r2r-hamlet-11
  - r2r-town-25 to r2r-town-15
- `bar8DesksEco`:
  - r2r-village-16 to r2r-village-24
  - bar0-town-calm-rand-136 to bar0-town-calm-rand-184
  - bar0-metropolis-calm-rand-45 to bar0-metropolis-calm-rand-21
  - bar0-town-calm-rand-136 to bar0-town-calm-rand-184, bar0-metropolis-calm-rand-21
  - bar0-town-occupied-rand-45, bar0-town-calm-rand-31 to bar0-town-occupied-rand-11, bar0-town-calm-rand-10
  - bar0-city-wartime-rand-32 to bar0-city-wartime-rand-12
- `bar8Marks2`:
  - r2s-under_siege-city-2 to r2s-under_siege-city-0, r2s-under_siege-city-9
  - r2r-village-21 to r2s-under_siege-city-7
  - r2s-indebted-village-2 to r2s-indebted-village-45
  - r2s-under_siege-thorp-1, r2s-under_siege-hamlet-2 to r2s-under_siege-thorp-9, r2s-under_siege-hamlet-11
- `birthKindsLaw`:
  - r2r-town-18 to r2r-town-22
  - r2r-city-1 to r2r-city-9
- `calmBesideWave`:
  - V dp-city-143 to V dp-city-18
- `chainWorking`:
  - agree-village-1 to r2read-village-284
- `close7FoodFact`:
  - the name of dm24-hamlet-1 to Maygebeya (by identity, d4c98b156a)
- `close7Mirror`:
  - dp-village-54 to bar0-village-famine-rand-1
- `corpusCureGuards`:
  - w5-village-under_siege-1 to w5-village-under_siege-0
  - w5-hamlet-occupied-104 to w5-hamlet-occupied-63
  - rww-city-under_siege-1 to rww-city-under_siege-0
  - w5-hamlet-occupied-104 to w5-hamlet-occupied-8
  - w5-village-wartime-1, w5-thorp-famine-2 to w5-village-wartime-2, w5-thorp-famine-0
  - w5-city-occupied-101 to w5-city-occupied-6
  - w5-city-under_siege-4 to w5-city-under_siege-13
  - w5-city-under_siege+famine-1 to w5-city-under_siege+famine-0
  - w5-city-under_siege-3, w5-hamlet-calm-2, w5-thorp-calm-9 to w5-city-under_siege-9, w5-hamlet-calm-0, w5-thorp-calm-1
  - w5-town-famine-4 to w5-town-famine-31
  - w5-hamlet-occupied-104 (a third row) to w5-hamlet-occupied-0
- `corpusEcoTailGuards`:
  - r2r-city-49 to r2r-city-13
  - r2s-occupied-town-2 to r2s-occupied-village-0
  - r2s-under_siege-town-0 to r2s-under_siege-town-4
  - r2r-city-44 to r2r-city-29
  - r2r-city-14 to r2r-city-50
  - r2r-village-30, r2s-plague_onset-village-3 to r2r-village-71, r2s-plague_onset-village-137
  - r2r-city-14 to r2r-city-5
  - r2r-metropolis-16 to r2r-metropolis-10
  - r2r-metropolis-19 to r2r-metropolis-23
  - r2r-metropolis-113 to r2r-metropolis-93
  - r2r-metropolis-122 to r2r-metropolis-182
  - r2r-city-14 to r2r-city-17
  - r2s-under_siege-city-25 to r2s-under_siege-city-3
  - r2r-hamlet-51 to r2r-hamlet-143
- `bar4PeopleKinds`, bar0-hamlet-calm-rand-11: the same town, by identity; its people have new names (d4c98b156a).
- `bar3DefeconLines`, C20434: 1978 of 2560 to 1975 of 2556, by identity.

No seed of 0 to 399 shows the case, so a later family or a forced house was taken:

- `bar3Defecon2Lines`, the dates: r2r-city-39 again, on the ground it had, set by the form's own resource settings.
- `bar5LawBandFloor`: C dp-city to r2r-city for a plain "Unsafe"; and the control r2r-hamlet-9, which holds no crime wave (none is critical,
  Dangerous and under a wave together).
- `close7Mirror`: C dp-village-54 to a famine ticked on the form, bar0-village-famine-rand-1.
- `bar8Marks2`, `chainWorking`, `corpusEcoTailGuards` (r2s-occupied-town-2), `bar3Defecon2Lines` (r2s-insurgency-city-3),
  `bar3DefeconLines` (r2s-occupied-town-199) and
  `bar7OrderUnderTheLaw` (r2r-village-105): the next family the file already uses.

## RECORDED AGAIN

- `basePowerNames`, four sentences of the stored record (S15). 97d9633bf.
- `bar5SafetyLawBand`: 7 to 28 places lowered (3d53e4737e, d2c40b09df, 3f08e515fe); 7 to 6 lifted (3d53e4737e). 82804ed25.
- `birthKindsLaw`: 289 to 292 calm connected towns (3f08e515fe). 66eb3c87d.

## CURED ON THE SITE

Nothing. The one finding is a line the forge writes.

## LEFT

- `bar6ScenesGoods`, two cases: FINDINGS 1 and FOR THE CHAIR 2.
- `bar4CorpusDefKinds`, one case: FOR THE CHAIR 1.
- No file of mine is named under RE-AIMED by DIAL 5 or DIAL 7; DIAL 6 had no lane on GitHub when I ended.
- lint/seedLoopTotality is red here by domain/townEdit/bookOfWorkings alone; DIAL 7 cured it on its own lane. No loop of mine is named.
