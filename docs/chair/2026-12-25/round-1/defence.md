# Round 1: Order, walls, the way in, and the reasons of the defence

Each class: the rule that failed, where, its members, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. A ring that keeps the peace for fear of a law that is absent (must)

- Rule: The text for one organized ring is fixed by the structure key. It gives fear of the law as the reason and quiet streets as the result, and asks neither whether there is any law nor what the safety label on the same page says.
- Where: src/domain/display/defenseDisplay.js 188-191 CRIM_STRUCTURE_DATA.organized.note and 696-706 ORGANIZED_RING_NOTES RING-1 to RING-4 (only RING-2 asks tier and excludes the crime wave); against src/generators/safetyProfile.js 349-359, the Dangerous line.
- Members:
  - src/domain/display/defenseDisplay.js:191 'it puts down random violence because that brings the law, and it lives on protection money and on any official it can buy'
  - src/domain/display/defenseDisplay.js:696-706 RING-1, RING-3, RING-4, the same claim in other words
  - src/domain/display/defenseDisplay.js RING_AMONG_RIVAL_GANGS_NOTE 'any official it can buy'
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-4 'structure organized' 1 'random violence is put down because it draws attention' (excludes unrest and famine, not the crime wave or a Dangerous label)
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-4 'structure organized' 4 'put down any violence that would bring the law on them ... before the law does'
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-4 'structure organized' 3
  - src/generators/safetyProfile.js:490, 530, 577 'no reliable court (or prison)' where none stands at all, so an unreliable one is hinted at
- Cure proposed: Declare on the note, the four RING lines and DS-DEF-4 organized 1 and 4: needs a force or 'court or gaol', excludes 'crime wave' and the labels Unsafe and Dangerous; one twin without law and officials ('Its rules are predictable and it can be bargained with; it lives on protection money'). At safetyProfile 490, 530, 577 write 'no court or prison' where the record has none.

## 2. Any criminal power, even one pawnbroker, holds routes and territories (should)

- Rule: The structure key 'semi-organized' is given to every criminal power whatever its share, houses, heads and place size, and its texts are written for a town with gangs.
- Where: src/domain/facts/criminalStructureKey.js :: criminalStructureKeyOf; text at src/data/dossierStateProse/defense.generated.js:4619, DS-DEF-4 'structure semi-organized' 1, which carries no marks.
- Members:
  - src/data/dossierStateProse/defense.generated.js:4619 'work together well enough to hold routes and territories, but they do not run the whole {town} yet'
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-4 'structure semi-organized' 2 'someone takes a cut'
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-4 'structure semi-organized' 7 'Whoever works a route keeps it'
  - src/domain/display/defenseDisplay.js CRIM_STRUCTURE_DATA['semi-organized'].note 'organized enough to hold routes and streets'
  - src/domain/display/defenseDisplay.js headedPowerAmongRivals 'holds routes and territories'
- Cure proposed: Give the key a floor in criminalStructureKeyOf: semi-organized needs a gang or smuggling house on the roster, or a crime share of 5 or more; below that, the key for scattered or small dealing. The five texts then need no change. If the key must stand, mark lines 1, 2, 7 and both notes 'organised crime' and 'tier: >= town', with a twin for one or two dealers.

## 3. Gates told as the only way in, and a land verdict deaf to the harbour (must)

- Rule: Lines and verdicts for a walled place count walls, gates, garrison and watch and never ask whether the place has a port, while the naval line on the same page says any ship can sail in.
- Where: src/domain/facts/beneathTheWalls.js (gatesSmugglersLine, verySafeGatesClause, GATES_SEEN_BY_THE_GUARD), chosen in src/generators/safetyProfile.js about 305 and 383-387; the strong posture in src/data/dossierStateProse/defense.generated.js:53, DS-DEF-1 STRONG. Against: DS-DEF-6 'Naval Defense: Port only' (generated 7181) and defenseDisplay.js about 451.
- Members:
  - src/domain/facts/beneathTheWalls.js 'Everyone comes and goes by the gates, so smugglers have to get past the {force}'
  - src/domain/facts/beneathTheWalls.js 'Everyone comes in by the gates, where the guard sees them'
  - src/generators/safetyProfile.js:387 'The walls leave few ways in, so smugglers have to get past the {force}.'
  - src/generators/safetyProfile.js:524-526 'They get past the gates and walls' under Smuggling
  - src/data/safetyDescLines.js MODERATE_WALLS and UNSAFE_WALLS; 'The walls keep most trouble outside.'
  - src/data/dossierStateProse/defense.generated.js:53, DS-DEF-1 STRONG 3 'does not spend much time thinking about being attacked, because its defences are in good order'; also STRONG 2 and 4
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-2 'Invasion & War: walls AND professional garrison' 2, 3
  - src/domain/display/threatAssessment.js milLines 'Walls and a professional garrison make raiders and most armies think twice.'
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-5 'walls PRESENT' 1, 3 ('its day starts when the gates open') and 10 ('brings every road in through its gates'); only number 2 already carries 'no port'
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-5 'garrison PRESENT' 3 'Everyone who comes through the gate is counted'
- Cure proposed: One reader beside beneathTheWalls (has a harbour or quay, with or without a navy) and the mark 'no port' on the gate lines, with twins that say 'by road' ('Everyone who comes by road comes through the gates; what comes by water is another matter'). For 29 put 'no port' or 'navy' on DS-DEF-1 STRONG 2-4 and the walls-and-garrison row, with a twin 'Its walls are in good order on the land side'. The score itself need not move.

## 4. The way in told from one missing house (should)

- Rule: 'No gate' is read off the absence of a gatehouse house, and 'nobody met on the way in' off the absence of walls; neither asks whether a ring of stakes must have an opening, nor whether a toll house, ferry or customs house stands on the road.
- Where: src/data/dossierStateProse/defense.generated.js:5342, DS-DEF-5 'walls PRESENT' 5 (mark 'no gate'), and :5460, 'walls ABSENT' 2 (marks only no siege, no occupation).
- Members:
  - src/data/dossierStateProse/defense.generated.js:5342 'nobody counts who comes in, because there is no gate to count them at'
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-5 'walls PRESENT' 4, 7 ('because it has no gate'), 8, 9
  - src/data/dossierStateProse/defense.generated.js:5460 'You can walk into {settlement} from any direction and pass nobody on the way in'
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-5 'walls ABSENT' 1 'no narrow place to stop them at' (a toll bridge is one)
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-1 CRITICAL 3 'without being stopped, challenged or counted by anybody at all'
  - src/generators/safetyProfile.js:526 'There are no gates, so goods come and go easily.'
  - src/generators/spatialGenerator.js:422 stores 'Isolated (one gate, poor road)' for the same place that has no gate (stored in the record, not on the pages read)
- Cure proposed: Reword the 'no gate' lines from 'there is no gate' to 'there is only a gap in the stakes, and nobody stands at it to count'. Add one atom 'toll taken' (toll bridge, toll road, ferry, customs house, harbour master, by the institution readers) and exclude it from walls ABSENT 1 and 2, CRITICAL 3 and safetyProfile 526, with the twin 'Nobody guards the way in; only the toll is asked for'.

## 5. A force on the works, or strong enough for raiders, that was never asked for (must)

- Rule: Lines about a threat or a score band presume that somebody fights; the first asks only for walls and a threat, the second only for the band, which magic, faith and quiet ground can lift to Adequate with nobody armed.
- Where: src/data/dossierStateProse/defense.generated.js:887, DS-DEF-2 'Beasts: settled, defenses beyond the need' 5; src/domain/display/threatAssessment.js:333 (the last milLines sentence) and raidSeenOff at the end of the same file, true for ADEQUATE and STRONG by band alone.
- Members:
  - src/data/dossierStateProse/defense.generated.js:887 'works are manned against a real danger now, though they were built against nothing in particular'
  - src/data/dossierStateProse/defense.generated.js, the same pool 4 'the threat now at hand is testing them' and 6
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-2 'plagued, perimeter but NO force' 3
  - src/domain/display/threatAssessment.js:333 'No walls or garrison. There is enough here to turn away raiders, but not an army.'
  - src/domain/display/threatAssessment.js:325-327 'They would stop a raid and no more' for walls with nobody on them
  - src/domain/display/threatAssessment.js raidSeenOff, read by the DS-DEF-1 posture lines
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-1 WEAK 10 'could turn away a raid'
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-1 ADEQUATE 1-4 (in the settlement 'looks well enough defended')
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-5 divine 'clergy ... among its defences'
- Cure proposed: Mark pool line 5 'guardPresence' with the twin 'There is a real danger now for {settlement}'s works to meet, and nobody is set to man them'. Let raidSeenOff and line 333 ask for an armed body of any kind (watch, militia, garrison, hired company, or fighting magic above a hedge caster); without one the sentence reads 'No walls, and nobody under arms. Raiders would have to be bought off or hidden from', and the mark is held at Weak.

## 6. One militia, two answers to the alarm (should)

- Rule: The safety sentence and the readiness sentence are drawn separately, and both judge how many of the same people turn out.
- Where: src/data/safetyDescLines.js 199-202 SAFE_FORCE.militia (with src/domain/display/guardLineUnderTheLaw.js MILITIA_TURNS_OUT) and src/data/dossierStateProse/defense.generated.js:11183, DS-DEF-11 WALLED-STRAINED 2, which carries only 'guardPresence'.
- Members:
  - src/data/safetyDescLines.js:199-202 'The militia can be counted on to turn out.' / 'turns out when it is called' / 'is called out now and then, and comes'
  - src/domain/display/guardLineUnderTheLaw.js MILITIA_TURNS_OUT, the same claim at the print step
  - src/data/dossierStateProse/defense.generated.js:11183 'Fewer people turn out each season to man {settlement}'s defences' (also printed for the settlement's paid watch, retinue and hired companies, who do not turn out by the season)
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-11 WALLED-STRAINED 1, the same readiness for any force
- Cure proposed: Mark WALLED-STRAINED 2 'militia' and 'no garrison', with a twin for a paid force ('Fewer are kept on {settlement}'s walls each season'); and let SAFE_FORCE.militia fall to a neutral twin ('The militia keeps the peace') where the readiness is strained or the military gate is below 1.

## 7. A lack told as a free choice (must)

- Rule: The sentence for a place with a levy and no garrison, and its kin, give thrift or decision as the reason and never ask whether the place has the money or the people.
- Where: src/data/dossierStateProse/defense.generated.js:5580, DS-DEF-5 'militia PRESENT (no garrison)' 3, mark 'militia' only.
- Members:
  - src/data/dossierStateProse/defense.generated.js:5580 'It could keep soldiers and does not; ... has decided that arming itself when needed costs less than paying anybody'
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-11 UNWALLED-LARGE 1 'whether from confidence or thrift'
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-11 UNWALLED-LARGE 2 'The money a place its size would put into stone goes to other needs' (printed for Poor Atruolu)
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-2 no-court lines 'spends nothing on judgement'
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-3 Safe 6 'has so far had little use for one'
- Cure proposed: Declare 'prosperity: >= moderate' and 'tier: >= village' on militia 3 and the prosperity mark on UNWALLED-LARGE 1 and 2, with the twin 'It cannot keep soldiers; when arms are needed, the households take them up themselves.'

## 8. The small-place line without a watch hears size and not the crisis (should)

- Rule: The guard line for a thorp, hamlet or village without a watch is drawn on size alone, though a crisis may have filled the place with strangers; and the crisis line beside it supposes a keeper of order who does not exist.
- Where: src/generators/safetyProfile.js:1028-1034 NO_WATCH_SMALL, chosen at 434-438; only the occupied twin exists.
- Members:
  - src/generators/safetyProfile.js:1033 'A thief is known by name within a day, and everyone shuns them until they make it right.'
  - src/generators/safetyProfile.js:877-879 'Whoever keeps order cannot tell one stranger from the next' where nobody keeps order
  - src/generators/safetyProfile.js:901 'Those who keep order have trouble telling them from residents.'
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-8 MIGRATION 2 'nobody can tell who has just arrived', which is the other half of the pair
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-3 Safe 1 'everyone knows who would make a habit of it'
- Cure proposed: Give the NO_WATCH_SMALL draw a migration twin on the path NO_WATCH_OCCUPIED already uses ('There is no watch. The old families settled quarrels before, and they do not know half the faces now'), exclude 'migration' from DS-DEF-3 Safe 1, and mark 877-879 and 901 'guardPresence' with a twin 'Nobody can tell one stranger from the next.'

## 9. The mark reckoned from the stores, the sentence from the healer (should)

- Rule: The mark for Disasters and famine comes from food resilience, while the only sentence under it speaks of healing.
- Where: src/domain/display/threatAssessment.js about 116-123 disasterReadinessScore (capped under famine alone) and about 160-181 careSentence.
- Members:
  - src/domain/display/threatAssessment.js careSentence 'Nobody here treats the sick, and a plague would run until it burned out.'
  - src/domain/display/threatAssessment.js careSentence 'Clergy dress wounds here, but can do less than a hospital'
  - src/domain/display/threatAssessment.js careSentence 'The hospital can isolate the sick'
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-2 the Disasters pool 'granary, NO medical provision'
- Cure proposed: As the famine ceiling already does, put a ceiling below Adequate on disasterReadinessScore where nobody treats the sick, and one below Strong where only the clergy do. The owner's word of 2026-11-03 keeps stored food out of the sentences of the Defence tab, so cure the mark, not the sentence. For the hospital under Weak a twin: 'The hospital can isolate the sick, but the place could not feed itself through a disaster' (needs the owner's leave; else leave it).
