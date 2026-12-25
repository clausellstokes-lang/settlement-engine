# TRAIT CHOICES: STATE (lane/trait-choices-2026-12-25, from 3aa6058e)

The order: on an NPC's page several temperaments and several flaws can be chosen at once, and nothing contrary to a chosen one is suggested.

## WHAT STANDS

- THE LIST: src/data/people/contraryTraits.js, the chair's, vetoable by the owner. No imports. Every word the forge's own, every pair of FLAWS_DENIED_BY_TEMPERAMENT in it.
- THE READER: src/data/people/traitWords.js. A trait's line ("honest, pious") by its words. No imports. One word reads as itself.
- EVERY RULE THAT LOOKS A TRAIT UP reads every word of the line: corruption.js, officialsInPay.js, npcData.js (how they deal), goals.js, rareSecrets.js, factionLeaderSecret.js,
  relationshipArchetypes.js, personGrounds.js, warSeatBooks.js, npcLadderContest.js, npcLadderGoals.js, npcLadderChallenge.js, npcGrowthKernel.js, disposition.js, momentum.js, clergyTraitPlane.js,
  roads/state.js, thirdPartyRansom.js, crisisCast.js, npcBank.js, personAttribute.js. Where the first word that names a family decides, the flaw's come before the temperament's.
- THE DOOR (townEdit/personAttribute.js :: writeTraits): a line is written whole, one string where it always stood. The other line is never touched. How they deal, a want and its crisis
  note are dealt again only where they fit none of the chosen words any more; where no chosen word speaks of them they stand. The lister leaves out what stands, what is contrary to a
  word of either line, what the secret denies (temperament alone) and what finds no room. The bound is 120, eight of the longest words; a line written without spaces is not refused for them.
- THE PAGE (TownPersonPage.jsx, TraitField.jsx, readyHand.js, ReadyTexts.jsx): a press adds, a press on a chosen one takes out; the five keep their places, one that becomes contrary gives
  its very place to another; the die brings five others, none chosen, none contrary. The line is written in like any other: the mark behind its words, a letter right behind a finished word
  begins a new one, a space and a comma go in as they are, the matches look for what is typed between two commas.
- ONE LINE IS ONE STEP of the working copy, however often it is changed: it is laid where the line was first changed and what was done since is done again after it. So a word put in and
  taken out again is no change, and nothing is dealt twice. Where something done since cannot be done again, the line is a step of its own at the end and nothing done is lost.
- THE COUNT (lib/suggestionTally.js): each word is a suggestion of its own, kept where it stands in the line when the page is saved.
- THE GUIDE: one sentence, its two names in guideControls.js.

## WHAT IS NEXT

Nothing to build is left. For the chair: births by the new list (below).

## BIRTHS ARE AS THEY WERE: THE SPIES MOVED (for the chair)

Births by the new list were built in a commit of their own, 63e95a61, measured, and taken back by the next one, e45a4c5d. To have them: `git revert e45a4c5d`.
npcData.js :: temperamentAdmitting and temperamentYieldsToSecret read the new list there in place of the 43 pairs. No draw moves.
- WHY TAKEN BACK: tests/property/statecraftExposureBand.test.js, green at the start and on this lane, is red with it. Twenty years of real births tell of 41 spy scandals where the band asks for 51 at the least, and of 172 mobilizations
  where it asks for 211. The band was not touched. tests/property/espionageDormancyFence.test.js, red at the start already, meets another hash again.
  The test the order names, tests/property/espionageRiderDormancyFence.test.js, stands with it and without it; it reads no birth.
- WHAT IT MOVES at birth, over 402 real births (67 of each size, at war, 12,584 NPCs): 245 NPCs in 153 settlements take another temperament, the next of the pool's own order that is no contrary; the other
  249 settlements stand byte for byte. Nothing else of any settlement moves: no flaw, want, secret, tie, "How they deal", nobody else's card.
- WITHOUT IT 245 of the 12,584 are born beside a contrary flaw by the list; with it, none. What the page suggests for them is right either way.
- Every other test that forges a settlement and keeps a record of it (the 314 of the rules and generators, 205 more) was run with it: no other new red.

## THE LIST READ ONCE MORE (over lane/join-7-2026-12-25 at eebbefedfb)

By the chair's order after the second reader, six pairs: compassionate with vengeful and vindictive; warm-hearted with vengeful and vindictive; gracious with imperious and domineering.
By the reading of the whole list, four of the same kind, FOR THE CHAIR to veto:
1. forthright and hypocritical, candid and hypocritical: honest and plain-dealing have it already.
2. compassionate and dismissive: warm-hearted and gracious have it already.
3. magnanimous and cruel: merciful, compassionate and gracious have it already.
Read and left alone, since a person can well be both: gracious and ruthless, loyal and deceitful, generous and petty, stalwart and volatile, protective and cruel, courteous and arrogant.
All ten stand in tests/data/contraryTraits.test.js, both ways round. The door of an NPC's page alone reads the list; no birth does, so births do not move. The figures of 63e95a61 above are of the list before these ten.
tests/ui/townPagesTraits.test.jsx: one line set to the joined search, which finds a word from its head ("pi" no longer finds "hospitable"); it was red on the joined lane without this turn's change.

## CHOICES MADE HERE, FOR THE CHAIR

1. Coming to a line that holds words, those are among the five from the start, first and on the black blot ("as many as are chosen"). Before, the one that stood was left out of the five.
2. The die takes the chosen ones off the five (they stay in the line), as ordered: "none chosen".
3. A word typed whole goes in when Enter is pressed or the line is left; before, a whole word went in at its last letter. So "vainglorious" can be written though "vain" is one of the forge's.
4. A suggestion that ends the word being typed ("wis", then a press on "wise") takes its place.
5. A flaw chosen beside a temperament no longer moves how they deal where that line still fits the temperament. Before, the flaw always won.
6. Emptying a line moves how they deal or a want only where a word of the other line speaks of it and what stands does not fit it. Before, an emptied line never moved anything.
7. At a phone's width, where the site opens none of these pages, "What changes" stands over the lines, so the lines move down by what it tells, as before this lane.

## THE PROOF

- tests/data/traitWords.test.js, tests/data/contraryTraits.test.js, tests/domain/townEdit/personTraitLines.test.js, tests/ui/townPagesTraits.test.jsx,
  tests/components/traitLinesPrinted.test.jsx (a reader's page, the public copy and the print: the words, and nothing more; a hidden personality leaves none)
- Run: npx vitest run --maxWorkers=2 <the five files>
- 402 real births (67 of each of the six sizes, at war, 12,584 NPCs), this lane against the start: the same byte for byte.
- In the browser (Chromium, 1440 by 900 and 390 by 844): empty Temperament beside "paranoid", three chosen, the die, a flaw line of eight words. No line moved at 1440 while words were chosen, nothing
  was cut, no page wider than the window. Then random presses, dice,
  typing, undoing and deleting, three runs, 1,092 acts: no contrary word offered among the five (the last run read the typed matches too), and no press moved the other line.

## EVERY NEW SENTENCE FOR A READER

1. "You can choose several for Temperament and Flaw." (the two names in the Guide's own quote marks; the Guide, "Change an NPC or a name", behind "The die beside that heading brings others.")

## RED AND WHY

Run by name: every test that names a file this lane touches (456 files), all of tests/lint and tests/architecture but the closed file, and the Guide's (23 files). Every red was run again on the start
commit and its message held against this lane's: the same names, the same messages. 57 less 3 in the pages, stores and inventories, 98 in the generators and rules, 44 and 18 in the other inventories.
Two walkers count files and say so in the figure (sovereigntyLightingContract, mutationCoverageManifest; the new tests have their entries). The 3 were this lane's or the machine's:
- proseTasteCorruption: the reader of a trait's line joins what corruption.js brings with it; set to the new truth.
- balanceCodes, flavorFields.census: out of time on a full machine; green when run alone.
Set to the new truth, each with its reason in a line or two: personTyped, personAttributeTemperament, townPagesReadyHand, townPagesPersonDice, townPagesPersonOneDoor.
tests/property/espionageRiderDormancyFence.test.js: green, its number unmoved.
The first page (verify:dist) is within its budget. Two later chunks are over their ceilings at the start by the same tests (the engine 1,071,334 B, then 1,071,339; the lazy data 811,081 B, then 811,688).
A SLIP TO KNOW OF: one run named a list that was not yet written, and the whole suite ran for about two minutes in a scratch worktree, the nine closed files perhaps among it. It was stopped; it had
printed nothing, nothing of them was read, and the runner now refuses an empty list. Every other run named its files.
supabase/functions/_shared/engineBundle.js was older than its source at the start; this lane did not build it, so the server's copy of the forge reads a line's words only once it is built.
