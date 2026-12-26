# STATE, round 1: secrets, hooks, origins and titles of people

Lane lane/slips-people-2026-12-25. The list is people.md beside this file; how to work is ORDER.md on lane/r1-voices-2026-12-25. The first list of
this lane and its page are docs/chair/2026-12-25/slips/people.md and STATE-people.md.

## What stands

All twelve classes are cured, and the three of round 2, on the joined copy at 7f91d9aa. No draw moves: the same seed gives the same people, ties, houses, powers and figures. What moves is words, and the
temper of a person whose secret denies it (class 5), with the wants and manners that follow a temper.

1. A member told as second with nobody first: cured where it is printed (PowerTab.jsx, power/PowerStrata.jsx). A power with no first tells its
   member by name alone; the record keeps the place.
2. One born to their place who arrived: cured in src/domain/voices/roots.js. The first three of any power of birth, and the first of the
   Elders, are of the place, with their kin.
3. A secret that hides what the post shows: cured in SECRET_ASKS (src/domain/people/linesThatFit.js). The next secret of the list takes its
   place. The holder tag of the contraband line stands as it was: taking a class out of it would deal every such person another secret. The rare
   secret of the court wizard is no longer dealt to a caster (src/data/rareSecrets.js).
4. A line that needs years, on one who came not long ago: cured by one test of the line's words, laid over secrets and hooks alike
   (`yearsAllow` in linesThatFit.js), with the lines of a life before named as exempt. It runs at the birth and on every page.
5. A temper beside the secret that is its opposite: cured at the table. A secret is marked by the kind of its deed
   (src/data/people/deedsOfSecrets.js: sells people out, cheats those who pay, robs those in their care), and SECRETS_DENIED_BY_TEMPERAMENT
   refuses kinds. Principled, fair-minded, equitable, conscientious and dependable have rows now. At a birth the temper yields; in a saved
   settlement the secret is said as the next of its list, since what the maker may have typed is the temper.
6. A great lord's word for the lord of a small place: cured in src/data/faceHonorifics.js. Four peoples read the small word of their own
   ladder in a thorp, a hamlet or a village. A Norse lord and headman read Jarl at every size: that word was chosen by hand, and the chair has ruled it stays.
7. Where a person comes from, against name or post: cured in roots.js. Those who speak for the newcomers came not long ago; one whose name
   tells of another place came, unless they were born to their seat. The draws for years and reason are the same.
8. A council of the oldest with members who are not: the sentence is the chair's (src/data/governmentGrid.js), and nobody of the Elders is told as
   newly come (roots.js).
9. A hook that asks nothing of the trade: cured in workOf.js (the face of a power and a criminal have no shop) and HOOK_ASKS. A soldier's line
   asks a command unless it is one of any soldier; a strongroom asks a tower or a school; a front, a ring; a punishment, one who judges or commands.
10. A role in a hook filled with any neighbour: cured in src/domain/dossier/hookNames.js. A lender, a dealer and a rival of the same work are asked
    for by the form; where the place has none, the stored words stand. The official was asked for already, and one who wishes them ill was
    already nobody with a friendly tie to them.
11. The captain who cannot step in, whose soldiers hold the streets: the sentence is worded so that both hold, in every place
    (src/generators/npcStructure.js). "Cannot admit in public how hard it is" stands: it speaks of taking sides, not of keeping order.
12. Counted among the nobles for the house one keeps: the sentences that call a power "families" are widened, in
    src/generators/power/rulingStructure.js, claimStanding.js, src/domain/seat/majorPowers.js and src/data/blocNames.js. The Manor is told as a lord's
    household, and "the people who hold land here" says no more than it holds: both stand.

A saved settlement prints the new sentences of 8, 11 and 12 through src/domain/display/linesSaidAnew.js. That file, claimStanding.js, rulingStructure.js,
majorPowers.js, blocNames.js and governmentGrid.js belong to the lane of power: single lines were changed there.
wantsThatFit.js belongs to the lane of ties: single lines were changed there, so that it asks the one mark of a maker's line (slips/STATE-people.md), the
list of a truce holds its line as it is now said, and the row on the family trouble looks for today's words. Where the two lanes meet in linesThatFit.js, a shared copy keeps the saying it was served,
and the lines are laid again until nothing moves, so that a second reading says the same.

FORGE-AND-PRINT.md gives a printed settlement its own id now, as the order asks.

## Round 2, met again (docs/chair/2026-12-25/round-2/again-people.md on lane/r2-after-2026-12-25)

1. An open rival of one who holds what is scarce: cured by class 9, since the face of a power keeps no shop; and asked for by itself in linesThatFit.js
   (OPEN_RIVAL, `holdsTheScarce`), so that it holds as well where the first of the Grain Holders, the Quarantine or the Occupiers keeps a house.
2. A bad batch of one who sells none: the row asks for food, drink or a remedy (SELLS_WHAT_IS_TAKEN). The other rows of a ware were looked
   through: each asks for one who sells or makes already.
3. Everybody came by the river: a place on the water with a road into it has two ways, and a family came by one of them, drawn on the
   settlement's key and the family's name, as its years and reason are, so that kin who came together came one way. A place with water alone
   keeps its one way. The wordings are unchanged.

All of round 1 and round 2 is read again after a change: crises laid and taken away, roads, sizes, rulers and one step of every other kind.

## What is next

Nothing of this list is open.

## How to run the proof again

- npx vitest run tests/domain/coherence/round1People.test.js tests/domain/coherence/round2People.test.js tests/data/lordOfASmallPlace.test.js tests/components/powerWithoutAFirst.test.jsx
- The sweep reads births of every size as the Forge button sends them (tests/helpers/buttonBirths.js) and one under each crisis; what cannot stand
  together is in tests/helpers/round1People.js. It is red on 2ae8965e for every class but the first, which the component test holds.

## What is red and why

Tests set to the new truth, each with its reason on the line or here:

- tests/generators/power/claimRungReadsRoster.test.js, claimRungsCommanding.test.js, tests/generators/powerDescClaimLabel.test.js,
  nobleLineNamesTheSeat.test.js, tests/domain/townEdit/powerCards.test.js, powerRename.test.js: the sentences of class 12 as they are now said.
- tests/domain/bar6SeamDesks.test.js: honest refuses the deceit words of candid and forthright, and those who cheat besides.
- tests/domain/voices/voicesRoots.test.js: one named for another place came, in an isolated place too; the law of few newcomers is asked of the others.

What the lane moves in lists that only shrink, for the chair to close: see "What is red and why" in docs/chair/2026-12-25/slips/STATE-people.md; this list
adds no new row to the scans of presumed things and classes. The goldens named there hold the words of births, the tempers of class 5 among them.

## New sentences, letter for letter

1. The heads of the old households decide things together, and people follow them out of custom. (src/data/governmentGrid.js)
2. Cannot keep order without being said to take a side in the fight over the seat. (src/generators/npcStructure.js)
3. Noble families with land and old privileges, and those who live by their favour; active in local politics. (claimStanding.js, rulingStructure.js)
4. Gentry families with land nearby, and those who live by their favour; active in local politics, but not as rich as the merchants. (the same)
5. Minor landed families with limited political reach, and those who live by their favour; present in civic life but rarely decisive. (the same, majorPowers.js)
6. Landed noble families, and those who live by their favour; hereditary rights, land rents, and marriage networks give them structural influence the elected council cannot easily override. (claimStanding.js, rulingStructure.js; "the seat" for "the elected council" where there is none)
7. Militarized noble families, and those who live by their favour; their landholdings double as fortified estates, and they provide the settlement's heavy cavalry and expect political weight in return. (the same)
8. Hereditary great families with land grants, court appointments, and dynastic marriage networks, and those who live by their favour; structurally embedded in governance even when not formally in power. (the same)
9. Landed families and those who live by their favour, who act together to keep their rights and want more of a say in the place. (src/data/blocNames.js)
