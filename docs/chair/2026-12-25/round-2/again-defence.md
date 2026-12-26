# Round 2: Met again, and wider: for lane/slips-defence-2026-12-25

Each class: the rule that failed, where, its members, how it was seen, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. Daily life judges the government by an inner mark, Power by the printed word (should)

- Rule: The grievances of the townsfolk open on a hidden band of legitimacy and the visitors' lines on a hidden mark for the services of the hall. The Power page speaks from the printed standing and from how well the seat governs. The two are not compared.
- Where: src/domain/dailyLife.js:615 (GRIEVANCE_BANDS.includes(ctx.causal.bands.public_legitimacy)) and :806-816 (VISIBLE_CAPACITY_LENSES, services.administrative); against src/domain/display/stateProse/powerStateProse.js about l.455-472 legitimacyReadingPoolKey and power.generated.js:3392, :2324
- Members:
  - data/dailyLife/commonerResentments.js:58-73, the whole legitimacy pool, e.g. 'Many here feel that ... no longer listens to people like them.' and 'People do as ... says, but few of them think well of it.'
  - power.generated.js:3392 '... has no strong opinion of the ... either way.'
  - data/dailyLife/outsiderImpressions.js:180-187 'Any business with ... means a long wait, and visitors are warned of it.'
  - outsiderImpressions.js:180-187 'Matters ... pile up faster than they are settled'
  - outsiderImpressions.js:180-187 'Petitions and permissions take a long time ...'
  - outsiderImpressions.js:180-187 'Getting anything decided here takes time ...'
  - outsiderImpressions.js:180-187 'A visitor who needs a ruling ...' expects to wait
  - power.generated.js:2324 'Small matters are settled ... in one visit to the hall.'; about :2298 '... still answers quickly'; about :2245 'Nobody ... waits long for an answer'
  - seen, a grievance beside Tolerated
  - seen, a long wait beside one visit
- Seen (how two pages stood beside each other):
  - "{settlement} has no strong opinion of the Guild Council either way." (power), beside "Many here feel that the Guild Council no longer listens to people like them." (daily_life)
  - "Any business with the Lady of the Manor means a long wait, and visitors are warned of it." (daily_life), beside "Small matters are settled at {settlement} in one visit to the hall. Anything larger takes longer." (power)
- Seen after: the road cut; another government chosen. A birth brings it too.
- Cure proposed: In dailyLife.js the legitimacy branch opens on the printed word (Contested or Legitimacy crisis), and the lens for the hall's services is silent where the Power page says the hall is quick. The food and healing lenses of the same function already read the shown word (fareBandOf, foundationBandShown), so it is the same step.
- THE CHAIR'S WORD: The shown word on both pages, as the food and the healing of the same function do it.

## 2. Order among the powers is reckoned from one share (small)

- Rule: The mark asks only what share the strongest power has. It does not ask whether that power is the seat, whether it obeys, or what the ties and the legitimacy say. A Military with more than half the influence that ignores the hall would even raise the mark.
- Where: src/domain/causalState.js:718-749 deriveFactionPower (dominantShare >= 0.55 gives +8, <= 0.30 gives -8, plus conditions); printed by src/domain/display/foundationRowsShown.js:30
- Members:
  - 'ORDER AMONG THE POWERS: Adequate' beside 'The Military no longer takes the hall's orders', three ties with rising tension and a Legitimacy crisis
  - causalState.js:738 'The strongest power holds more than half of all the influence here.' counted as good whoever it is
  - Adequate beside two ties with rising tension and a Legitimacy crisis
  - Adequate beside a tie with rising tension
  - all other pages with 'no longer takes orders' are Strained only because no share passes 0.30
  - every change or crisis that lifts a power above the seat to between 30 and 55 in the hundred: siege, beasts, occupation, a removed house of the seat
  - compendiumData.generated.js:27 explains the mark as 'Whether one power clearly leads', which the label 'Order among the powers' does not say
- Seen (how two pages stood beside each other):
  - "ORDER AMONG THE POWERS: Adequate" (substrate), beside "The Military no longer takes the hall's orders. The hall still gives its orders, but it can no longer enforce them alone." (power)
- Seen after: a plagued land and a monster crisis laid.
- Cure proposed: In deriveFactionPower count the lead as good only where the strongest power is the seat, and take the same 8 off where the tie of the seat with the strongest other power is 'competitive' (it no longer takes orders). The label and the ties then agree.
- THE CHAIR'S WORD: The printed mark only, and the score does not move: the lead counts as good only where the strongest power holds the seat and is obeyed.

## 3. Rival gangs that belong to the power they are said to fight (should)

- Rule: Any house of rival gangs beside a headed criminal power is told as its opponent. Nobody asks which power that house backs, or whether its keeper is a member of that power.
- Where: src/domain/display/defenseDisplay.js about :921-947 (headedPowerAmongRivals, headedPowerOf: rivals = factsOf(settlement).rivalRings).
- Members:
  - defenseDisplay.js '...but rival gangs contest its ground: nobody rules all the crime here.'
  - defenseDisplay.js:990 RING_AMONG_RIVAL_GANGS_NOTE 'Who runs crime here depends on the street. Rival gangs dispute the turf...'
  - defenseDisplay.js, the semi-organized note 'Gangs may be at odds...'
  - src/generators/safetyProfile.js about :547 'Gangs hold some districts ... They fight now and then'
  - DS-DEF-4, semi-organized pool, 'Rival crews at {settlement} are fighting over who runs the streets' (printed at {settlement})
  - src/domain/facts/factVocabulary.js, the atom rivalRings, for every desk line that declares it
- Seen (how two pages stood beside each other):
  - "Organized Crime answers to one head and is held down, keeping what routes it can, but rival gangs contest its ground: nobody rules all the crime here." (defense (Crime and public order)), beside "{person}BossRival gangs | second of Organized Crime" (npcs (and Institutions: Rival gangs "Backs: Organized Crime"; Power: "through {person}, ...)
- Seen after: a city made a village. A birth brings it too.
- Cure proposed: Let rivalRings count a gang house as a rival only if it does not back the headed power and its keeper holds no membership there.
- THE CHAIR'S WORD: As proposed: a gang house that backs the power at the head of the crime is no rival of it.
