# Round 2, force: STATE

Lane lane/r2-force-2026-12-25, cut at 72c291af. Merged in: lane/slips-defence-2026-12-25 at 4edfd825 and lane/join-7-2026-12-25 at 14e1cbe8. The list is force.md beside this file.

## What stands

- 1: cured. lawBand.js holds the band at "weak" at most where nobody enforces the law and the safety word is below Moderate, and at "strained" at most where a crisis has split the rule or the seat stands empty. The clause, the Foundations row and the lines that ask the band read it. No score moves.
- 2: cured. src/domain/display/whoJudges.js is the one reader of who settles a quarrel where no court sits: the government's own box, the reeve's house, or a card that says so. The lines ask it where they are printed (defenceTruths.js, guardLineUnderTheLaw.js).

## What is next

Classes 3 to 13, the sweep tests/domain/coherence/round2Force.test.js, the tests of the touched files against the start commit.

## What is red and why

- tests/domain/bar5LawBandFloor.test.js and bar5SafetyLawBand.test.js: the ground of class 1 changed on purpose; they are set to the new truth in the next step.

## How to run the proof again

npx vitest run tests/domain/coherence

## Every new sentence

Written at the end of the lane from the sources; so far:
1. "Quarrels go to the priest, but no court or gaol stands behind the judgement." (or "no court"; the one who judges by the page's own word) Defence, crime and public order.
2. "A dispute can go to the elders, but no court stands behind the answer." Defence, kinds of crime.
3. "Not everyone waits for a judgement, and people keep only what they can defend." The same.
4. "When a quarrel turns violent, the neighbours step in, and the lord settles it." Defence, the guard.
5. "There is no watch. Quarrels go to the assembly; for the rest, people look after themselves and their own." The same.
6. "A quarrel can still go to the headman, but few heed the answer." The same.
7. "A quarrel goes to the priest, and most are settled before they come to blows." The same ("the priest has the last word" in its neighbour).
8. "The law here is slow and easily outbid. Whoever pays for protection gets a quicker answer." Services.
9. "Someone wants a dispute settled, and does not trust the guild to do it fairly." Plot hooks.
