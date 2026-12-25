# Round 2: Who keeps order, who judges, and what the defence says under a crisis

Each class: the rule that failed, where, its members, how it was seen, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. The law stands or is strong where nobody enforces it (must)

- Rule: The clause about the law beside the safety word is read from a band of legitimacy, government form and law houses that never asks whether anybody enforces the law or whether the rule itself is broken. The sentence under it does ask.
- Where: src/domain/display/safetyShown.js:52-58 (LAW_CLAUSE), chosen by src/domain/facts/lawBand.js :: lawBandOf from src/domain/causalState.js:880 deriveLawOrder. The opposite sentence is src/generators/safetyProfile.js:353.
- Members:
  - safetyShown.js:52-58 'the law is stretched but standing'
  - safetyShown.js:52-58 'the law holds'
  - safetyShown.js:52-58 'the law is strong': {settlement} prints 'Tense day to day; the law is strong.' over 'Whoever holds sway decides what rules apply, and that changes.' The cap in lawBandOf knows only the plain words Unsafe and Dangerous and misses a crisis label such as 'Tense - Political Fracture'
  - The same clause on the Overview page, in the PDF (safetyQualifierLed) and in the Foundations row 'Law & order' ({settlement}: only 'Strained')
  - Changes: watch or garrison taken out; political fracture or an empty seat added
- Seen (how two pages stood beside each other):
  - "Dangerous day to day; the law is stretched but standing." (overview (Safety) and defense (Crime and public order)), beside "Violence and theft are routine. There is no law enforcement to speak of. Residents protect themselves through community networks or tribute paid to whoever controls their street." (defense (the very next line))
- Seen after: watch and garrison taken out.
- Cure proposed: In lawBandOf, hold the band at its lowest ('the law is weak') where orderForceOf says no force is kept, and at 'strained' at most under a fractured rule or an empty seat, whatever the label's wording.
- THE CHAIR'S WORD: Words and the printed mark only; no score moves. A small place whose neighbours keep order themselves has law of its own: the clause agrees with the sentence under it, which already asks.

## 2. No court house read as nobody to judge (must)

- Rule: The lawless clauses ask only for a court house. They never ask whether the government or a person of the place is said to judge quarrels.
- Where: src/generators/safetyProfile.js:355 and :567 (inst.hasCourtSystem alone). The other side is src/data/governmentGrid.js:112 and src/data/dossierStateProse/power.generated.js:2428. The clauses came in when the place was made larger, while the priests' rule was kept.
- Members:
  - safetyProfile.js:355 'With no court, quarrels are settled with fists and knives.'
  - safetyProfile.js:567 'Without a court, there is nowhere to settle a dispute peacefully.'
  - safetyProfile.js:565-569 'Whoever is stronger wins a dispute'
  - safetyProfile.js:432 '...the neighbours or whoever is strongest nearby step in.'
  - safetyProfile.js:438 'There is no watch and nobody in charge of order'
  - safetyProfile.js:740, the hook 'The only "authority" here is...'
  - src/domain/display/guardLineUnderTheLaw.js:47 'settled by whoever is stronger'
  - src/generators/services/serviceRollMaterialization.js:85 'A quarrel goes to whoever can hit harder or pay more for protection.'
  - Governments that judge without a court house: priestly guidance, elders, a lord's manor, an assembly
  - Changes: size made larger, court taken out, ruler changed
- Seen (how two pages stood beside each other):
  - "With no court, quarrels are settled with fists and knives." (defense), beside "People bring their quarrels to the priest, and the priest's word settles them." (power)
- Seen after: a village made a town.
- Cure proposed: One reader for 'who judges quarrels' (a court house, or the government form that says so). Ask it where these clauses print, since the seat is drawn after the safety profile. The twin says that quarrels go to that judge and that there is no court or gaol behind the judgement.
- THE CHAIR'S WORD: By one reader, asked at the print. Priests, elders, a lord's manor and an assembly judge where the government form says so.

## 3. Organized crime named by the safety word alone (should)

- Rule: The sentence for 'Dangerous', and the clauses about tribute, name an organized criminal power from the safety score and never ask whether one is on the roster.
- Where: src/domain/display/threatAssessment.js:352.
- Members:
  - threatAssessment.js:352 'Violence and organized crime are the main danger here.'
  - src/generators/safetyProfile.js:357 '...or tribute paid to whoever controls their street'
  - src/generators/safetyProfile.js:356 '...or by paying whoever is strongest'
  - src/domain/seat/crisisMovesUnsaid.js:201 (the same words)
  - src/generators/safetyProfile.js about :585 '...that keeps organized crime from taking hold'
  - Changes: a village made larger, the watch taken out, a crisis added that lowers safety. Where a criminal power does stand the line is true
- Seen (how two pages stood beside each other):
  - "Safety: Dangerous. Violence and organized crime are the main danger here. There is no court and no gaol." (defense), beside "The seat is not in criminal hands. Nobody at the head of Religion answers to a criminal house, and no criminal power here is strong enough to push it." (power)
- Seen after: a village made a town.
- Cure proposed: Read criminalStructureKeyOf(record), as FOOTHOLD_BY_KEY in guardLineUnderTheLaw.js already does. With no criminal power print 'Violence and theft are the main danger here.' and leave out the tribute.
- THE CHAIR'S WORD: Letter for letter where no criminal power stands: "Violence and theft are the main danger here."

## 4. The danger in force told as one that might come (must)

- Rule: Threat and readiness lines are picked from walls, force and score. They speak in the conditional of a siege, an army or beasts, and do not ask whether that very danger is the crisis in force.
- Where: src/domain/display/threatAssessment.js:326 (and :305, :307, :308, :328, :334); src/data/dossierStateProse/defense.generated.js:1181 (DS-DEF-2, force with NO walls, no marks). The branch at threatAssessment.js:311-318 and the food endurance line do ask, so the pattern exists.
- Members:
  - threatAssessment.js:326 'A professional garrison can deal with raiders, but without walls it could not stand a siege.'
  - threatAssessment.js:305 'Walls and a professional garrison make raiders and most armies think twice.' (also :307, :308, :328, :334)
  - defense.generated.js:1181 'The force answers raiders well, but in a siege it would have nothing to hold.' and vids 2 and 3 of the same pool
  - DS-DEF-2 walls with citizen militia, vid 1 '...would do against raiders but not against professionals with siege gear' and vid 3 '...would see off a raid but not a proper army'
  - DS-DEF-2 militia only, vid 2 '...would not stop a professional army'
  - DS-DEF-1 readiness WEAK vid 10 '{settlement} could turn away a raid, but nothing larger' (src/domain/display/stateProse/postureLineDisqualifiers.js strikes it only where a raid gets through)
  - DS-DEF-1 readiness WEAK vid 4 '{settlement} could not hold off a raid'
  - DS-DEF-1 readiness ADEQUATE vids 1, 3 and 4 (excluded only under an occupation)
  - DS-DEF-1 readiness CRITICAL vids 1 and 4 '...a serious attack'
  - DS-DEF-6 granary with port, vid 1 'a siege would need a fleet as well as an army'
  - threatAssessment.js:270-290, Beasts, 'That is enough for the usual dangers' during a beast crisis (by reading)
  - Changes: siege, occupation, war or beasts added; more than twenty lines in the pools DS-DEF-1, DS-DEF-2, DS-DEF-6 and threatAssessment.js
- Seen (how two pages stood beside each other):
  - "A professional garrison can deal with raiders, but without walls it could not stand a siege." (defense), beside "The settlement can hold out as long as food and water last." (crisis)
- Seen after: a siege laid.
- Cure proposed: Ask crisis.has('under_siege') and 'occupied' in every Invasion branch of threatAssessment.js, and 'monster_pressure' in the Beasts branch, each with a present-tense twin. Mark the listed pool lines 'no crisis: under_siege' and 'no crisis: occupied', as the neighbouring pools already are.
- THE CHAIR'S WORD: Every twin says what is, in the present and in few words. slips-defence works in threatAssessment.js too (lacks explained by distance or thrift): keep to the branches that ask the crisis.

## 5. Only the first crisis of the list is spoken for (should)

- Rule: A reader takes the first stress in the stored order, so a crisis added later is silent beside an older one, whatever its rank.
- Where: src/components/new/tabs/DefenseTab.jsx:305 (stressTypes.find). A crisis added by the maker is appended (famine, under_siege).
- Members:
  - DefenseTab.jsx:305 'Active crisis FAMINE'
  - src/domain/display/stateProse/defenseStateProse.js:1377 activeDefenceStress (the defence override and the viability line speak only of the famine)
  - src/pdf/lib/viewModelBodySlices.js:179 militaryEntry, printed at src/pdf/sections/DefenseSecurity.jsx:113 and src/foundry/journalPages.js:436
  - src/components/OutputContainer.jsx:773 (page header, stress[0])
  - src/components/settlements/SettlementCard.jsx:232 (stress[0])
  - src/components/map/SettlementPalette.jsx:331 and :335
  - src/generators/npcGenerator.js:165 and :1165 (stresses[0] sets the weights and the roles that must be filled)
  - src/generators/steps/resolveStress.js:37, :198, :240 and src/generators/steps/stressConfirmPass.js:153 (config.stressType is the first)
  - src/domain/display/governanceAccount.js:564 (fallback)
  - Changes: any crisis added to a place that has one already
- Seen (how two pages stood beside each other):
  - "Active crisis FAMINE" (defense), beside "ACTIVE CRISES: Famine, Under siege" (daily_life)
- Seen after: a siege laid.
- Cure proposed: Name all crises on the defence page, as Overview and Daily life do. Where one must lead, take it by the rank that exists (src/generators/stressPriority.js :: resolvePrimaryStress) and not by the list's order.
- THE CHAIR'S WORD: At the print only: the page, the book, the exports, the Library. The forge's own readers (the people, the stress steps) stay, so that no draw moves. Leave src/components/map alone.

## 6. Defence measured by houses and never by hands (should)

- Rule: The defence scores, and the lines drawn from them, count which houses stand and how full the purse is, never how many people could man the works. A place that shrinks keeps its military score and can even gain by the small-place bonuses.
- Where: src/generators/defenseGenerator.js computeDefenseScores (population is read only near :557, for a magic or fullness line). Printed by the Defence badge, src/domain/display/threatAssessment.js and the DS-DEF-1 and DS-DEF-2 pools. A city made a village can even rise, to 'Fortress'.
- Members:
  - threatAssessment.js:305 'Walls and a professional garrison make raiders and most armies think twice.'
  - DS-DEF-1 readiness STRONG vid 2 'What {settlement} can field and what {settlement} has built are both in good order' (struck only at war; printed also at {settlement}, which can field nobody)
  - DS-DEF-1 readiness STRONG vid 4, '...its defences would make any attack costly'
  - DS-DEF-2 walls with garrison vid 1 '...an army would pay dearly' and vid 2 '...any attacker would think again about the cost'
  - The line on belief in the defences, '...the soldiers on the walls give them good reason to'
  - threatAssessment.js, Beasts and monsters, 'Walls and a garrison turn most creatures away'
  - The badge words 'Fortress' and 'Well-Defended'
  - Changes: size made smaller, population cut within one size, garrison or walls added to a village
- Seen (how two pages stood beside each other):
  - "Walls and a professional garrison make raiders and most armies think twice." (defense), beside "Full-time keepers of order, about one for every hundred people in the village." (institutions and defense)
- Seen after: a city made a village.
- Cure proposed: In computeDefenseScores scale the watch and garrison parts by the hands they stand for (their share of the population against the works to be manned), or cap the military band by size. The badge and every line drawn from it then follow.
- THE CHAIR'S WORD: No score moves. The printed word (the badge, the posture and every line drawn from them) asks whether the people there are could man the works; where they could not, the place is not told as strong. One reader. slips-defence is bringing the word for defence to one on every page (the class "one subject, three words"): fetch its lane first and lay the question into that one word.

## 7. The hireling hall taken for an adventurers' charter hall (must)

- Rule: A flag for a fighting house matches the hall where torchbearers and porters are hired, although the code's own vocabulary says its people do not fight.
- Where: src/generators/priorityHelpers.js:76 (hasCharterHall includes 'hireling hall'). Against it: src/domain/display/institutionVocabulary.js:57 and src/data/institutionalCatalog.js:1414.
- Members:
  - src/generators/safetyProfile.js:313 'The adventurers' charter hall handles threats the watch cannot.'
  - safetyProfile.js:370 (the hall as the force that keeps order) and :411-412 'The adventurers' charter hall sends people out against threats.'
  - safetyProfile.js:566 'The charter hall deals with threats from outside and leaves this alone.'
  - safetyProfile.js:152 (the force test for order under siege)
  - src/generators/defenseGenerator.js:87 (the hall's part of the scores) and :324 (hired force)
  - src/generators/computeActiveChains.js:1176 (the chain of contracted force accepts it)
  - src/generators/economicsCrisisMarks.js:355 (for hire)
  - src/data/spatialData.js:100 (the mercenary quarter requires it)
  - src/generators/structuralValidator.js:109, :127, :134
  - src/data/crisisMoves.js:52
  - A place with a hireling hall and no charter hall
- Seen (how two pages stood beside each other):
  - "The adventurers' charter hall handles threats the watch cannot." (defense), beside "The town has no specialists. Whatever comes out of the country is met by whoever is there, right for it or not." (defense)
- Seen after: the church taken out. A birth brings it too.
- Cure proposed: Take 'hireling hall' out of hasCharterHall, or let the flag read the defence buckets, which already leave it out. The defence scores of such places will move.
- THE CHAIR'S WORD: Take the hireling hall out of every line and mark that a person reads (the safety lines, contracted force, "for hire"). The defence scores read what they read today: no score moves.

## 8. A paid force's lines for neighbours in arms (should)

- Rule: The lines of a head of arms are keyed by his kind of power and the money stress, and never ask whether the force is on wages or is the householders themselves.
- Where: src/generators/npcStructure.js:253-260 (military, economic_stress). The fact exists: src/domain/facts/orderForce.js :: orderForceOf(record).volunteers. orderForceOf.payCut reads the same condition, so the wrong pay cut also passes on to the lines that read it.
- Members:
  - npcStructure.js:253-260 'Keeps order on less pay than before, and there is more trouble to stop.'
  - npcStructure.js:253-260 'Cannot ask much of people whose pay has been cut.'
  - npcStructure.js:253-260 'Leads a squad that is short of pay, gear and hands.'
  - npcStructure.js:271 (stable) 'Keep the drills, the patrols and the pay going, and the old hands in charge of them.'
  - npcStructure.js:238-243 (corruption) '...some of whom are paid by criminals'
  - DS-DEF-2 Economic Survival WEAK 'The people who would have to hold {settlement} through a long defence know there is nothing laid by to pay them for it'
  - Any hamlet or village with a militia, a household levy or the unpaid village watch, and money short; a change that takes away the garrison or makes the place poorer
- Seen (how two pages stood beside each other):
  - "Keeps order on less pay than before, and there is more trouble to stop. CONSTRAINT: Cannot ask much of people whose pay has been cut." (npcs ({person}, captain of the citizen militia)), beside "It could keep soldiers and does not; the village has decided that arming itself when needed costs less than paying anybody to be armed all year." (defense)
- Seen after: a resource worked out. A birth brings it too.
- Cure proposed: A second set of military lines for a force of volunteers, chosen by orderForceOf(record).volunteers (short of gear, of hands and of time off from the fields, never of pay). Do not derive payCut from the condition where the force is unpaid.
- THE CHAIR'S WORD: The set is chosen by who bears the arms, with the same one draw, so that no later draw moves. A settlement saved before is said otherwise at the print (src/domain/display/linesSaidAnew.js).

## 9. A line about what the eye sees, picked by the score (should)

- Rule: Lines of the weak and critical readiness pools that speak of what stands to be seen are drawn by the score band and do not ask whether walls, gates or a force stand.
- Where: src/data/dossierStateProse/defense.generated.js:260 (DS-DEF-1 readiness WEAK vid 8, marks only 'crisis: any', 'no crisis: threat', 'no crisis: unrest'). It has no row in src/domain/display/stateProse/postureLineDisqualifiers.js.
- Members:
  - WEAK vid 8 'A visitor sees little at {settlement} that is kept for fighting.'
  - WEAK vid 7 'There is something to meet trouble with, but not much' beside walls, gates and a watch
  - CRITICAL vid 1 '...all but undefended. Nothing in the town would stop a serious attack for long.' (asks for no force, never for no walls)
  - Already right: WEAK vid 2 (struck where a force stands), CRITICAL vid 3 (marked 'no walls')
  - Changes: a crisis added or taken away, or a place made poorer, so that a walled place falls into the weak band
- Seen (how two pages stood beside each other):
  - "A visitor sees little at {settlement} that is kept for fighting." (defense (guard assessment)), beside "Coming up to {settlement}, a traveller sees the wall before anything behind it." (defense (armed forces and fortifications))
- Seen after: an occupation taken away. A birth brings it too.
- Cure proposed: Mark WEAK vid 8 'no walls', 'no gate' and 'no guardPresence', and CRITICAL vid 1 'no walls'. WEAK vid 7 the same, or leave it.
- THE CHAIR'S WORD: By marks alone. If a pool would be left without a line that may be said, give it one plain line that any place can bear, and lay it in STATE.

## 10. The garrison's calm line beside a danger that is being armed against (small)

- Rule: A line that says nobody needs to be raised is drawn for any garrison and never asks whether a danger is at hand for which the page calls everyone up.
- Where: src/data/dossierStateProse/defense.generated.js:5515 (DS-DEF-5, garrison PRESENT, vid 4, no fact mark) against src/data/troubleHooks.js:79 (external_threat, asks only guardPresence).
- Members:
  - defense.generated.js:5515 'When trouble comes, {settlement} does not have to raise anyone, because its fighters are already there.' beside any external threat, war or siege
  - troubleHooks.js:79 'Those who keep order are calling for volunteers, and the first to come forward surprised everyone.'
  - troubleHooks.js external_threat 'A stretch of the wall is crumbling, and there are not enough people to mend it' (asks only walls)
  - DS-DEF-8 ACTIVE SIEGE vid 2 'Everyone ... who can hold a weapon has a place in the defence' beside the same garrison line
  - readyLines/tensions.js external_threat 'Everyone has been asked to give something up for the common defence'
- Seen (how two pages stood beside each other):
  - "When trouble comes, {settlement} does not have to raise anyone, because its fighters are already there." (defense), beside "Those who keep order are calling for volunteers, and the first to come forward surprised everyone." (plot_hooks (External threat))
- Seen after: a siege taken away. A birth brings it too.
- Cure proposed: Give the garrison line the marks that exist already: 'no threat', 'no danger coming' and 'crisis: any'. The hook may stay: a garrisoned town can still call volunteers against a great danger.
- THE CHAIR'S WORD: By the marks that exist. The hook stays.

## 11. A plural house, and the next clause still singular (small)

- Rule: Number is mended by fixed rows for the clause that holds the house's name; the pronoun and verb of the next sentence, and any verb without a row, stay singular.
- Where: src/domain/display/oneHouseOrMany.js (saidOfMany). The stored lines are at src/generators/safetyProfile.js:412 and in its purse twins. Proved by running every hall and hospital line of the defence and safety files through saidOfMany.
- Members:
  - safetyProfile.js:412 becomes 'The adventurers' guilds send people out against threats. It deals with monsters and serious trouble, ...'
  - safetyProfile.js 'The adventurers' charter hall takes bounty work against threats, as far as the purse runs.' (left unchanged for a city with several guilds)
  - safetyProfile.js 'The adventurers' charter hall takes bounty work against threats, but the coin for bounties runs short.' (left unchanged)
  - safetyProfile.js 'The adventurers' charter hall takes the jobs that need hunters.' (left unchanged)
  - The desk and threat-row lines tested come out right, including the pool line whose second sentence has its own row ('the guilds never hear of it')
- Seen (how two pages stood beside each other):
  - "The adventurers' guilds send people out against threats. It deals with monsters and serious trouble, but seldom with ordinary crime." (defense (Guard assessment)), beside "Several guilds that compete for the same work." (institutions (Adventurers' guilds))
- Seen after: watch and garrison taken out.
- Cure proposed: Write the sentence whole from the house's number (one form for one, one for many). At the least add rows for 'takes' and for the following 'It deals'.
- THE CHAIR'S WORD: Write the sentence whole, once for one house and once for many.

## 12. 'Embattled' at the head of every page of a safe place (should)

- Rule: The word at the head of a dossier for the setting of beasts and raiders names the settlement, while the setting is about the country round it. Create, the Compendium and the Outlook call the same setting 'Embattled region'.
- Where: src/components/map/settlementThreat.js, THREAT_DISPLAY.plagued.label 'Embattled'. It is printed by src/components/dossier/DossierHeaderRow.jsx, src/components/organic/DossierBar.jsx, src/components/map/SettlementPalette.jsx and src/components/map/HeraldGazetteer.jsx.
- Members:
  - the head of every page of a dossier, on a wide screen and on a phone
  - the settlement's row in the map's palette and in the gazetteer
  - the book and a shared copy, if they print the same word (look)
- Seen (how two pages stood beside each other):
  - "Embattled" (the head of the page), beside "No crisis at present." (crisis)
  - "Embattled" (the head of the page), beside "Very safe" (overview)
- Seen after: a birth brings it.
- Cure proposed: The same word everywhere: 'Embattled region', as Create says it (src/components/generate/choiceWords.js, THREAT_WORD).
- THE CHAIR'S WORD: The word must say that it is the country round about: 'Embattled region' on all four. This one label in settlementThreat.js is the exception to 'leave src/components/map alone'. Look at a phone's width: the word may take a line of its own, it may not push the settlement's name. The stored values do not change.

## 13. A watch that keeps the walls in a war, and was never meant for war (small)

- Rule: The threats list the watch as the force on the walls. The defence desk says of the same watch that it deals with trouble inside the town and was never meant for war. Neither asks for the other.
- Where: src/domain/display/threatAssessment.js:324, milLines 'Walls, and a watch to keep them.' and its twin for a palisade; src/data/dossierStateProse/defense.generated.js:5590 '{settlement} keeps a watch. It deals with trouble inside the town, and it was never meant for war.'
- Members:
  - 'Walls, and a watch to keep them.' and 'A palisade, and a watch to keep it.' under Invasion and war, above all where the word beside it is 'Strong'
  - the other lines of the pool of the watch that say it is no force for a war, against every line of the threats, the badge and the readiness that counts the watch as one
- Seen (how two pages stood beside each other):
  - "Walls, and a watch to keep them." (defense (Invasion and war: Strong)), beside "It deals with trouble inside the town, and it was never meant for war." (defense, the paragraph on the forces)
- Seen after: a birth brings it.
- Cure proposed: The desk's line gives way (the next line of its pool) where the watch is the only force that the threats name on the walls; or the threat's line says what is true: the walls stand, and the watch would have to hold them.
- THE CHAIR'S WORD: Words only: no score, no mark. Together with class 6, which asks for the hands on the works: one question for both.
