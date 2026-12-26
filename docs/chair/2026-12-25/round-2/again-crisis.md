# Round 2: Met again, and wider: for lane/r1-crisis-2026-12-25

Each class: the rule that failed, where, its members, how it was seen, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. The house or wall stands, and its stated want is not read (should)

- Rule: Defence lines ask whether a wall or a force stands and never the state the same record prints for it: short of arms, less than its full upkeep, repairs put off. For the walls it is worse: the pool WALLED-STRAINED is chosen because the upkeep is short, and four of its lines say the wall is kept in repair, a fifth that the town still mends it.
- Where: src/domain/display/stateProse/defenseStateProse.js:1271 wallRationalePoolKey (military gate below 1 gives WALLED-STRAINED) with the pool DS-DEF-11 in src/data/dossierStateProse/defense.generated.js, beside src/domain/display/defenseDisplay.js:484 '...% of their upkeep'. For arms: threatAssessment.js:335 and guardLineUnderTheLaw.js, where supplyOfHouse(record, name) is read for one phrase only; src/generators/economy/viability.js:336 reads only the priority and the names.
- Members:
  - WALLED-STRAINED vid 2 '...though it keeps its {defwork} in repair.' beside an upkeep that is a good way short of whole, in many places
  - WALLED-STRAINED vid 7 '...the town does keep its {defwork} in repair.' beside a short upkeep, where a crisis also puts repairs off
  - WALLED-STRAINED vid 1 '{settlement} can pay to keep its {defwork} in repair but not much more'
  - WALLED-STRAINED vid 5 '{settlement} keeps its {defwork} in repair and pays nobody to stand guard there.'
  - WALLED-STRAINED vid 6 '...though the town still mends its {defwork}.'
  - DS-DEF-5 walls PRESENT vid 1 '{settlement} keeps the line around it in repair.' (never asks the upkeep)
  - DS-DEF-1 readiness STRONG vid 1 '...the works are kept up.' (never asks the upkeep)
  - src/domain/display/guardLineUnderTheLaw.js, the funded lines, 'Fortification is kept in repair' (by reading)
  - threatAssessment.js:335 'There is enough here to turn away raiders' and the 'looks well enough defended' line beside a watch 'Short of weapons and armour'
  - viability.js 'Set on Arms Without Defences' beside the same watch
  - src/generators/safetyProfile.js, about l.413: 'The town watch is well paid, well equipped and patrols properly.' is printed by strength and wealth alone, beside 'Short of weapons and armour' at that watch (the lines on its pay and arms of every rung, by reading)
  - src/data/dossierStateProse/defense.generated.js, about l.53: 'The town does not spend much time thinking about being attacked, because its defences are in good order.' asks only that no danger is near
  - no crisis is needed: an import of iron or arms taken off leaves the watch, the castle and the hired company short of arms, and the Defence page does not change by a word
  - Changes: iron, arms or horses taken off; the place made poorer; a crisis added that stops repairs
- Seen (how two pages stood beside each other):
  - "The town is set on arms, but it has no walls, garrison or barracks. IMPACT: money spent on arms alone buys little safety." (viability), beside "Short of weapons and armour. Part-time guards. Night patrols through the lanes." (institutions (Town watch))
  - "Only {settlement}'s own people would stand on the defences, but the village does keep its palisade or earthworks in repair." (defense (Armed forces and fortifications)), beside "Money is short: the palisade or earthworks and the citizen militia get 76% of their upkeep." (defense (Invasion and war); crisis: 'Nothing gets decided, so repairs are put off and ...)
  - "The town watch is well paid, well equipped and patrols properly." (defense), beside "Short of weapons and armour. Part-time guards." (institutions (Town watch))
- Seen after: an import of food and a mill taken off; a resource worked out; an import of iron taken off.
- Cure proposed: One atom for the state of the works and one for the force (upkeep share below 1, or a crisis that stops repairs; supplyOfHouse 'short'), declared by these lines. Reword WALLED-STRAINED to what chose it, for example 'keeps its {defwork} standing as far as the money goes'. Print the want of arms beside the force on the defence page, as Institutions does.
- THE CHAIR'S WORD: Only the lines: WALLED-STRAINED says what chose it ("keeps its {defwork} standing as far as the money goes"), and a line on the force asks whether it has its arms. No new mark on the page. The question is the same with and without a crisis: does the force that the line praises stand as short of arms? slips-defence works in the same files (it now says the guard's line at the print, through deriveGuardAssessment): fetch its lane first. r2-after sweeps all pages after an import is taken off and waits for this one.

## 2. A quarrel's matter is asked of one side only (should)

- Rule: Most matters of a quarrel require a kind for one party and take anybody for the other. They do not ask which power holds the thing, nor whether the house or service they speak of exists.
- Where: src/generators/power/conflictIssues.js, the rows' cast and needs; admitted in src/generators/power/conflicts.js:291-317 and :332-336; used again by townEdit/setQuarrel.js and houseWorking.js
- Members:
  - conflictIssues.js:153 'Who may take on apprentices', cast economy; forged: Merchants and Organized Crime, Merchants and Religion, Military and Merchants, Elders and Merchants
  - conflictIssues.js:190 'Stolen goods sold openly', cast criminal, no need of a fence or black market, no question how open the crime is
  - conflictIssues.js:82 'Military conscription of guild apprentices'; forged: Elders and Manor, Religion and Organized Crime, Religion and Manor; seen Military and Organized Crime in {settlement}
  - conflictIssues.js:165 'Who buys the raw materials first'; forged: Artisans and Religion, Merchants and Organized Crime
  - conflictIssues.js:303 'A craft secret carried from one shop to the other'; forged: Merchants and Gentry, Elders and Merchants
  - conflictIssues.js:161 'Rights to the best market stalls'; seen Military and Artisans
  - conflictIssues.js:311 'Use of a shared yard and cart-way'; seen Artisans and Organized Crime at {settlement}
  - conflictIssues.js:323 'Strangers trading without paying their dues'; seen Artisans and Arcane
  - conflictIssues.js:200 'Who commands when danger comes'; Arcane and Military
  - conflictIssues.js:244 'The right to raise a new levy'; seen Merchants and Creditors
  - conflictIssues.js:403 'An inheritance with two claimants'; Religion and Manor
  - also single-sided: :145, :149, :216, :295, :299, :307, :319, :386
- Seen (how two pages stood beside each other):
  - "MODERATE TENSION Merchants against Organized Crime | Who may take on apprentices" (power (Active conflicts), also overview), beside "The trades regulate their own production and apprenticeships; a reliable secondary presence in civic life." (power (Artisans))
  - "MODERATE TENSION Religion against Organized Crime | Stolen goods sold openly" (power (Active conflicts), overview), beside "Criminal network operating in shadows; it keeps out of the law's sight and takes what it can from illicit trade." (power (Organized Crime))
- Seen after: watch and garrison taken out; an import of food and a mill taken off. A birth brings it too.
- Cure proposed: Give those rows a second slot in cast (the kinds that can have a claim), with a kind 'craft' for apprentices, craft secrets and conscription, and give 'Stolen goods sold openly' a need of a fence, a black market or a stolen-goods service. Admission already reads both fields, so only the table changes.
- THE CHAIR'S WORD: The table only. The choice of a matter is one draw whatever the number of rows: prove that no later draw moves. Who stands in a conflict belongs to conflict-people.
