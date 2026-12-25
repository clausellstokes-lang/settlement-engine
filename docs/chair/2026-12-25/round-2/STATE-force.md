# Round 2, force: STATE

Lane lane/r2-force-2026-12-25, cut at 72c291af. Merged in: lane/slips-defence-2026-12-25 at 4edfd825 and lane/join-7-2026-12-25 at 14e1cbe8. The list is force.md beside this file.

## What stands

- 1: cured. lawBand.js holds the band at "weak" at most where nobody enforces the law and the safety word is below Moderate, and at "strained" at most where a crisis has split the rule or the seat stands empty. The clause, the Foundations row and the lines that ask the band read it. No score moves.
- 2: cured. src/domain/display/whoJudges.js is the one reader of who settles a quarrel where no court sits: the government's own box, the reeve's house, or a card that says so. The lines ask it where they are printed (defenceTruths.js, guardLineUnderTheLaw.js).

- 3: cured. forceTruths.js names organized crime only where the page says that crime is organized; the chair's line stands letter for letter.
- 4: cured. Under a siege, an occupation or a press of creatures the threats say what is (forceTruths.js :: invasionNow, beastsNow). The pool lines in the conditional carry the marks no crisis: under_siege, occupied, and five plain lines speak in a siege.
- 5: cured at the print (crisesShown.js): the Defence page, the book and the journal name every crisis; the head of a dossier, the Library's line and the desk take the one that leads by rank. src/components/map is left alone, and so are the forge's readers.
- 6: cured in print. facts/worksManned.js asks whether the people there are could man the works; where they could not, the badge reads "Lightly defended" at most and the marks for creatures and war Weak at most. The record is not written and no score moves.
- 7: cured. The hireling hall is out of the safety lines, the card of military contracts and "for hire". The scores read what they read. Left: a mercenary quarter still asks for a hireling hall before it (spatialData.js), the ladder of the halls, and whom a crisis moves (crisisMoves.js): none of them says that the hall fights.
- 8: cured. people/linesOfVolunteers.js holds one twin for every line of a paid force, chosen by orderForceOf after the same draw, and asked again at the print. No pay is cut where nobody is paid.
- 9, 10: cured by marks alone.
- 11: most of it stood cured by lane/slips-place-2026-12-25; the lines of the safety profile are now written whole for the many, and one that had no row ("Offenders the hall catches") has one. The rows stand in oneHouseOrMany.js, which that lane holds.
- 12: cured, the one label.
- 13: cured by the threat's line, and the desk's line gives way in a siege.

## What is next

The sweep tests/domain/coherence/round2Force.test.js, the tests of the touched files against the start commit, the look at a phone's width.

## What is red and why

- Being read now against the start commit.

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
