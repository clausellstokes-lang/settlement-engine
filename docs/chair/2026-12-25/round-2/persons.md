# Round 2: Persons, ties and voices that deny another page

Each class: the rule that failed, where, its members, how it was seen, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. One past event told twice, its facts filled from two tables (must)

- Rule: The tension of today and the event of the past are one story, but the slots for how and over what are filled by two functions with different words. Place and length are read back from the own event; method and demands are not.
- Where: src/generators/historyTemplate.js:85-86 buildCurrentTensionTokens ('armed coercion') against src/generators/history/historyEventStrands.js:139-140 generateTradeNarrative2 ('armed negotiation'); laid in src/generators/historyGenerator.js:582-595 with src/data/historyData.js:1891-1896 placedTensionTokens, which reads back only quarter, location and duration
- Members:
  - src/data/historyData.js:1608 '{method}', tyranny
  - src/data/historyDescVariants.js:119 'took power by {method} and did as they pleased'
  - src/data/historyDescVariants.js:120 'Through {method}, a single ruler took control'
  - src/data/historyData.js:1589 and :1597 '{demands}', popular uprising
  - src/data/historyDescVariants.js:115 'The matter of {demands}, over which the common people rose'
  - src/data/historyDescVariants.js:116 'after a revolt over {demands}'
  - historyTemplate.js about l.77 against historyEventStrands.js about l.112: a dock counts as a harbour in one table ('docking rights and fair tariffs') and not in the other
  - historyTemplate.js:85 also reads a garrison, historyEventStrands.js:139 only the military, so a garrison town gets two answers
  - historyGenerator.js about l.250-262: where the event's kind gives no demands, a default is drawn for the event alone
- Seen (how two pages stood beside each other):
  - "The city has been careful about its rulers since the season when one person took power by armed coercion and did as they pleased." (history (Current tensions, Tyranny) and overview), beside "The city has been careful about its rulers since the season when one person took power by armed negotiation and did as they pleased." (history (Past events, 440 years ago, The Tyranny))
- Seen after: a desert city moved to a river. A birth brings it too.
- Cure proposed: placedTensionTokens reads method and demands back from the own event, as it already does place and length (or both writers call one function), and 'armed negotiation' becomes 'armed coercion'. The step that picks another wording for the second telling (apartFromOwnEvent) then does the rest.
- THE CHAIR'S WORD: One function for both writers, read back from the event. "armed negotiation" goes.

## 2. The verdict on the hall and the criminals is not held against the ties (should)

- Rule: Whether the hall fights the criminals is read from shares, safety and membership. The personal ties of the ruler and of the captain to the criminals' people are drawn by another table and by another measure of strength, and neither is asked about the other.
- Where: src/generators/factionDynamics.js:337 govCriminalRelation and the last branch of criminalMilitaryRelation; src/data/people/dmPowerLines.js:251-253 CAPTURE_LINES.adversarial; against src/generators/power/relationshipArchetypes.js:19-22 and :72-94 (the weighted roll) and src/domain/people/linesThatFit.js:130 (wary_alliance asks who rules and who is criminal for line 6 only)
- Members:
  - dmPowerLines.js:252 '... are openly at odds ... nobody in ... protects them.'
  - dmPowerLines.js:253 '... has no friend among the head, the second and the third of ...', false beside any friendly tie
  - dmPowerLines.js:240 'Nobody at the head of ... answers to a criminal house'
  - factionDynamics.js criminalMilitaryRelation: 'The Military is making real arrests in the hunt for ...' beside the tie of the Military's first person: 'Whenever {r} needs results, {s} names someone to arrest. The rest of the time {r} leaves {s}'s crew alone'
  - npcData.js:2671 '... back each other in public and check each other's work in private.'
  - npcData.js, genuine_respect: '... they trust each other completely.', the ruler and a criminal beside 'Fighting the criminals'
  - The ruler and a criminal: 'would sooner have ... word than a written contract'; 'has listened to ... ever since'
  - The kinds of tie that were found between a ruler or the first of the Military and a criminal while the state is 'adversarial' or 'none': pragmatic alliance, genuine respect, silent partnership, corrupt arrangement, trusted counsel, the patron no one names
- Seen (how two pages stood beside each other):
  - "{person} and {person} back each other in public and check each other's work in private." (relationships), beside "Fighting the criminals. Organized Crime works against the Elder Council and has not got the better of it. Nobody at its head answers to the criminals." (power (also: "The Elders are hunting Organized Crime in earnest but not catching all of ...)
- Seen after: a salt works and a famine laid in a hamlet. A birth brings it too.
- Cure proposed: In linesThatFit.js, a pair of a ruler (or the first of the Military) and a criminal, where the capture state is 'adversarial' or 'none', takes no line of open support, full trust or arranged arrests: such a kind gives way to leverage, a secret or rivalry. The clerk's lines at dmPowerLines.js:252-253 are passed over where a friendly tie stands. Milder than the reader had it: an ally out of need does not 'answer to' the criminals, but he cannot be openly backed by the one who hunts him.
- THE CHAIR'S WORD: The kind of a tie is drawn at the birth and stays in the record. The line that may be said of such a pair is chosen where TIE_LINE_ASKS chooses, for new and saved settlements alike. The clerk's two lines give way where a friendly tie stands. slips-power has the officer who arrests, and r1-ties works in the same table: one entry each, at the end of the table.

## 3. The voices of a split speak for blocs nobody raised (should)

- Rule: A split always casts 'the bloc's speaker' and 'the neutrals' broker', whether or not a bloc is on the list of powers, and makes them members of none. When a bloc leaves in a change, only its stakes go, not its voice.
- Where: src/generators/people/crisisPeople.js:65 PEOPLE_OF_A_CRISIS.politically_fractured, with titles from src/generators/people/mintTitles.js:73 and :81; after a change src/domain/townEdit/crisisCastsAnew.js keeps whoever the crisis brought, and gonePowers.js crisesWithout drops only stakes and roles
- Members:
  - crisisPeople.js:65 'speaks for those who claim the right to govern by other means'
  - mintTitles.js:73 'the bloc's speaker'
  - mintTitles.js:81 'the neutrals' broker'
  - crisisPage.js:229 'they claim the right to govern by other means'
  - the speaker's want: an agreement 'that their own side can live with'
  - at birth with no bloc on the list, before and after a change
  - after a change that takes the bloc off the list; even before, the speaker was no member of it
  - crisisPeople.js, wartime 'the peacemaker', recently_betrayed 'the investigator', migration 'the emigrants' spokesman': the same casting, but their titles name no power, so they stay true
- Seen (how two pages stood beside each other):
  - "{person}the bloc's speakerthe bloc's speaker" (npcs), beside "The powers (7)" (power (Religion, Merchants, Military, Arcane, Manor, Artisans, Organized Crime))
- Seen after: a city made a village. A birth brings it too.
- Cure proposed: Where a bloc of the split stands, the speaker is its member and named for it. Where none stands, the title and the reason name none ('the dissenters' speaker', 'speaks for those who no longer accept the seat'). crisisCastsAnew.js asks the same question after every change.
- THE CHAIR'S WORD: Letter for letter where no bloc stands: "the dissenters' speaker", and "speaks for those who no longer accept the seat". Where one stands, the speaker belongs to it and is named for it, if no draw moves. The broker names no power and may stay. A settlement saved before is said otherwise at the print. r2-after holds the end of a change: give it the one question to ask.

## 4. The arrival scene says a thing is gone, and other lines still have it (should)

- Rule: A crisis's opening scene takes something ordinary out of the whole place in absolute words. The sayings and beats that suppose it are not asked about the scene that was drawn.
- Where: src/data/narrativeData.js:237 (famine): 'There are no dogs in ... any more, and nobody in the settlement will talk about it.'; the sayings in src/domain/display/powerSaysNeeds.js:48-51 ask only for a church and streets
- Members:
  - powerSays/nobility.js:195 'Our dogs go quiet for them, and those dogs bark at our own cousins.'
  - powerSays/crime.js:397 'There's us and a dog, and the dog gets asked in.'
  - powerSays/crime.js:27 and :157, powerSays/military.js:366, 373, 408, 419, powerSays/merchants.js:249, 268, powerSays/officials.js:133, powerSays/artisans.js:483, powerSays/elders.js:88, 100, 256, powerSays/nobility.js:280: dogs in the present
  - data/arrivalProse.js:203 'The dogs here still run to meet anyone coming up from the water, and get little for it these days.', the hunger twin, on the same page as the scene
  - data/arrivalProse.js:233 'A dog drives a handful of animals across the road'
  - data/npcData.js:1762 'The dogs here all bark at one doorway and nowhere else.'; :1667 'A dog that is not theirs waits at their door each morning'
  - voices/saidLines.js:660, 1221, 3783, 5345
  - narrativeData.js:418 (war) 'young men have left. The stalls and the fields ... are worked by the old, the very young and the women' beside a roster with men of that age in those very houses
  - narrativeData.js, war: 'The horses in ... paddocks are old, or lame, or foals.' beside the nobles' and merchants' sayings of their horses
  - the other scenes say what is seen on the way in ('no children are playing outside') and contradict nothing
- Seen (how two pages stood beside each other):
  - "There are no dogs in {settlement} any more, and nobody in the settlement will talk about it." (overview (arrival scene)), beside ""Our dogs go quiet for them, and those dogs bark at our own cousins."" (power (Manor on the Military; also Organized Crime on itself: "There's us and a dog, and ...)
- Seen after: a salt works and a famine laid in a hamlet.
- Cure proposed: Say what the traveller meets, not what the place lacks: 'No dog barks as you come into ..., and nobody in the settlement will talk about it.' In the same way 'Most of the young men of ... have left.' One wording each, no filter on the sayings.
- THE CHAIR'S WORD: Letter for letter. Famine: "No dog barks on the way into {settlement}, and nobody in the settlement will talk about it." War: "Most of {settlement}'s young men have left. The stalls and the fields are worked mostly by the old, the very young and the women, and the recruiting notice at the gate has gone soft with weather." and "Most of the horses in {settlement}'s paddocks are old, or lame, or foals. Where the sound ones stood there is a receipt now, and the receipts do not say when the army returns them." No filter on the sayings; but arrivalProse.js:203 is not said on a page whose scene says that no dog barks.

## 5. A tie puts somebody above the one who rules (should)

- Rule: The lines of rivals suppose two equals under a patron or a chooser. The table that asks whether a line fits asks 'does either rule here' for two kinds of tie, not for this one, so the line is wrong at birth and stays wrong when the seat passes.
- Where: src/data/npcData.js:2529 (peer_rivalry); src/domain/people/linesThatFit.js TIE_LINE_ASKS.peer_rivalry, which asks only 4 and 9; read at every print by withPeopleShown, so it would also cure a passed seat
- Members:
  - npcData.js:2529 'A patron they share means to keep only one of them, ... or ...'
  - npcData.js:2520 'All year ... and ... have been after the same patron's favour.'
  - npcData.js:2532 'Only ... or ... can fill the post that opens at midsummer.'
  - npcData.js:2531 region, 'A decision next season will favour either ... or ...'
  - npcData.js:2695 '... both want the same office, which the alliance will not survive.'
  - npcData.js:2513 region, '... wants ...'s position', where the first is the ruler
  - data/people/widenedTieLines.js:88 '... has been offered a place above ... in the same work', where the second is the ruler
  - The other changes: choose-ruler, choose-government, a crisis's council that takes the seat, a removed crisis that gives it back
  - The wants of the new ruler are the house's own and deny nothing: not a fault
- Seen (how two pages stood beside each other):
  - "A patron they share means to keep only one of them, {person} or {person}." (relationships), beside "RULER: {person}" (power)
- Seen after: the ruler removed.
- Cure proposed: In TIE_LINE_ASKS.peer_rivalry ask 'neither of the two rules here' of the lines with a patron, a post or a place above; the pair then takes the next line that fits. One entry in one table cures birth and change alike.
- THE CHAIR'S WORD: One entry in TIE_LINE_ASKS cures birth and change alike.

## 6. A trade's secret names another keeper and does not declare the need (should)

- Rule: A line in a trade's own pool names a second trade by its common noun ('the miller', 'a brewer') without declaring the house it needs. So neither the birth nor the taking out of that house can refuse it.
- Where: src/data/people/titleSecretsPresentations.js:347, the master baker: 'Pays the miller to send the best flour to the bakery and the poorer flour to every other oven'. No declaration stands for it, though the file's own rule says that no line names another institution. src/domain/townEdit/houseRemove.js searches only for the name and id of the keeper who left.
- Members:
  - titleSecretsPresentations.js:60, stakes: 'The bakers would turn on the miller'
  - titleSecretsPresentations.js, the maltster: 'Owes a great deal to a brewer who has been taking the debt in cheap malt', with the stakes 'The brewer decides when it is enough'
  - titleSecretsPresentations.js, the ropemaker: 'paying the landlord's steward'
  - titleSecretsPresentations.js, the grove elder: 'sells them in the market'
  - titleSecretsPresentations.js, the master fishmonger: 'Holds the best stalls in the market'
  - titleSecretsPresentations.js, the watch commander: 'the people who complain loudest about the watch'
  - titleSecretsPresentations.js, the hospitaller, stakes: 'The healer who warned them still lives nearby'
  - titleSecretsPresentations.js, the brickmaker: 'a lender'
  - titleSecretsPresentations.js, the maltster's ways of dealing: 'Talks about the harvest and the brewers who buy from the malthouse.'
  - Declared, but not asked again after the mill goes: the driftwood that 'belongs to the mill upstream'
  - No birth has the baker's line without a mill; it stays when the mill is taken out
- Seen (how two pages stood beside each other):
  - "SECRET: Pays the miller to send the best flour to the bakery and the poorer flour to every other oven." (npcs ({person})), beside "406 people live here, and there is no mill." (viability)
- Seen after: an import of food and a mill taken off.
- Cure proposed: Give each of these rows its need (institution: mill, tavern, market, watch and so on) in TITLE_LINE_DECLARATIONS, and have a test refuse any row that names another keeper without one. The asking after a change is the cure of the class on declarations.
- THE CHAIR'S WORD: Give the needs and the test. That they are asked again after a change is r2-after's work.

## 7. The card of a person with no house and no power prints the post twice (should)

- Rule: The entry prints the person's title where there is no house, and then the person's role in the place of house and power. Where the two are the same words, they stand side by side.
- Where: src/components/new/tabs/NPCsTab.jsx:130 prints npc.title when there is no cardDoor, and l.141 prints c.nativeRole, made in src/components/new/tabs/peopleView.js (nativeRole = the role where there is no cardDoor). Nothing compares them.
- Members:
  - 'the lord' twice; 'the neutrals' broker' twice; 'the bloc's speaker' twice: at a birth and after a change
  - The older card, src/components/new/npcComponents.jsx:311-316 and :414, prints the role by the same rule
- Seen (how two pages stood beside each other):
  - "{person}the lordthe lord" (npcs (OUTSIDE THE POWERS)), beside "{person}BakerBakers | member of the Artisans" (npcs (the usual line: name, post, house, power))
- Seen after: an import of food and a mill taken off.
- Cure proposed: In peopleView.js make nativeRole empty when its words equal the title that the line already prints.
- THE CHAIR'S WORD: Only the second print of the same words goes.

## 8. The second sentence of a tie printed alone as the overview's pressing line (small)

- Rule: The overview may take the tension of a tie as its pressing sentence without the description that explains it, and does not ask whether the sentence can stand alone.
- Where: src/generators/narrativeGenerator.js:901-903 :: generatePressureSentence returns genRelNarrative(...).phrasing, which can be the tension alone; the sentence is src/data/npcData.js:2699, wary_alliance.
- Members:
  - npcData.js:2699 '{s} has asked {r} why at last, and {r} has not decided how much to say.'
  - npcData.js old_debt: '{s} is about to call it in.'
  - npcData.js wary_alliance: '...a precaution that {r} took and meant to keep quiet. It was against {s}.'
  - npcData.js econ_crim_exploitation: 'The fee went up this quarter without a word to {r}.'
  - npcData.js mag_crim_market: '{r} is thinking of stopping, because the last commission left traces that someone could find.'
  - npcData.js precedence_rivals: 'Who comes first is to be looked at again this season...'
  - npcData.js money_on_account: 'The note falls due again this season, and {s} has said this renewal will be the last.'
  - npcData.js mutual_leverage: '{r} wants the arrangement with {s} written down and witnessed.'
  - npcData.js family_complication: 'The family has taken sides in a quarrel between {r} and {s}, and has pleased neither.'
  - src/data/people/widenedTieLines.js:236 '...asked for a small favour, the first...'
- Seen (how two pages stood beside each other):
  - "{person} has asked {person} why at last, and the circle-keeper has not decided how much to say." (overview (Tensions and conflicts, under Religion against Organized Crime)), beside "{person} and {person} want the same thing for the settlement but have not told each other why." (relationships)
- Seen after: an import of food and a mill taken off. A birth brings it too.
- Cure proposed: In genRelNarrative hand out a tension alone only if its row is marked as able to stand alone; else give the description first, or pass to the next candidate, as the function already does for a shared sentence.
- THE CHAIR'S WORD: The description first, unless the row is marked as able to stand alone. Mark by reading every row, not by a pattern.
