# Round 3, crises: the classes

Sixteen settlements in states nobody had read (the five crises, eight pairs and more, laid on and taken away) were forged as the button sends them, twelve were changed through the one door, and every page was read against every other page. Each class was then put over fresh births of every size and over changed settlements (tests/helpers/round3CrisesFaults.js), here and on a trial copy with the lanes still at work merged in. What such a lane cures already stands at the end, and is not in the list.

(must) a reader meets it on the first pages, or something is left of a crisis taken away; (should); (small).

## A crisis taken away

1. (must) THE PERSON A CRISIS BROUGHT STAYS WHEN IT GOES. The hidden person of an infiltration carries no mark of the crisis, for the mark would tell a reader who it is, and the removal looks for the mark alone. Shows on People, Ties, Plot hooks. Root: src/domain/townEdit/houseCrisis.js, the loop of who leaves. Cure: the forge's own id of such a person (crisisPeople.js) is asked too.
2. (must) A SECRET THAT ONLY THE CRISIS TAKEN AWAY CAN BEAR STAYS. A line for the siege stands in the famine's table, and the removal asks the table of the crisis that goes. Shows on People. Root: src/domain/townEdit/goneWords.js :: linesOfCrisis. Cure: every table's line that needs the crisis is its line. Where a secret is dealt again, a line another person holds is not given twice.
3. (should) "WITH THE SEAT ITSELF IN DISPUTE", WHERE NOBODY CLAIMS THE SEAT. The one who would come to terms is said so whenever the right to rule is doubted; after an empty seat is filled it reads as left over. Shows on Crisis, Plot hooks. Root: src/domain/crisis/crisisCast.js, the two treater reasons. Cure at the print (crisisHooks.js :: castReasonShown): the words the other parts use for that doubt.

## Two crises at once

4. (must) FOOD WILL RUN SHORT, WHERE IT HAS. The newcomers' note tells hunger as coming, beside a famine or a siege. Shows on Crisis, Overview. Root: src/data/stressTypes.js, the note of the arrivals. Cure: a twin in STRESS_TYPE_PRINT_SIBLINGS.
5. (must) EVERY COIN GOES ON FOOD, AND THE WAR TAKES MOST OF THE MONEY. Two notes on one page. Root and cure as 4.
6. (must) CARTS STOP COMING AND CARAVANS GO MISSING, WHERE A SIEGE LETS NOTHING THROUGH. The note and the account of the raids. Root: stressTypes.js; src/generators/stressNarrative.js has a twin for no trade that a siege laid on later does not reach. Cure: a twin for the note; the account's own twin read at the print.
7. (must) WORK GOES ON AS BEFORE, beside a crisis that has stopped it. Shows on Defence. Root: DS-DEF-8, the one line for an infiltration asks of no other crisis. Cure: struck beside any other (src/domain/display/stateProse/defenceLineDisqualifiers.js), and the lines for a crisis in the open may speak.
8. (must) A HARM THAT NOBODY KNOWS OF IS TOLD AS THE CAUSE OF A POORER PLACE. "Before the betrayal and the infiltration"; the infiltration lowers nothing. Shows on Overview, Economics, the cover. Root: src/domain/display/prosperityInCrisis.js names every crisis. Cure: only those that lower the word.
9. (must) WHOEVER HOLDS THE SEAT GAINS BECAUSE NOBODY FOLLOWS THE SEAT. The Occupiers, or a faith that governs. Shows on Crisis, Rumours, and in who is cast. Root: src/domain/crisis/crisisCast.js :: deriveStakes, the two gains of a weak seat do not ask who sits in it. Cure there (no draw is taken); a saved settlement keeps its stake and prints another reason.
10. (must) THE ONE A CRISIS IS AIMED AT COULD GO EITHER WAY. With occupiers in the seat of a rising, their officer is target and waverer. Shows on Crisis. Root: crisisCast.js, the waverer's candidates. Cure: neither the seat's holder nor the occupiers' face wavers.
11. (should) A HOUSE THAT ONE CRISIS HAS STOPPED IS WHAT THE OTHER TURNS ON. "If it gives way", of a market the siege has shut. Shows on Plot hooks, Crisis. Root: crisisHooks.js :: leverAndLoserOf takes the first house. Cure: a stopped house is passed over at the print.

## One crisis

12. (must) A RISING OF CLERKS ON ONE PAGE, ARMED REBELS ON ANOTHER. Shows on Overview against Defence, Power. Root: src/generators/safetyProfile.js, the line of an insurgency, against the pressure sentences (narrativeText.js) and the vignette. Cure: the order line reads which of the two the pressure tells; the crimes and the note stand with both.
13. (must) A GATE THAT NOBODY KEEPS, WHERE A GUARD KEEPS IT. The arrival in an insurgency. Root: src/data/narrativeData.js asks for a gate alone. Cure at the print, as crisisLinesHere.js does it: the gate stands open, and the notices stay.
14. (must) A SLAVE MARKET THAT STANDS NOWHERE. The arrival in a slave revolt. Root: narrativeData.js asks for any market. Cure as 13: the market is shut and ringed by guards, with no auction platform.
15. (must) THE RIGHT TO RULE IS QUESTIONED OPENLY AND WIDELY, AND NEVER ARGUED BEFORE OUTSIDERS. Shows on Overview, History against Daily life. Root: src/data/dailyLife/unspokenTopics.js, the doubt about the ruler. Cure: the pool speaks only where most accept the rule (the twin of the tension says "some question it openly", so the three lines ask that too).
16. (should) A LONG AND STEADY PAST IN A YOUNG PLACE, OR UNDER A RISING. The headline. Root: narrativeText.js, the row 'stable: long and steady'. Cure at the print, with the twin that stands under the five hard crises.
17. (should) THE USUAL ROUNDS, WHERE THE CRISIS HAS CHANGED OR STOPPED THEM. Defence against itself, betrayal and slave revolt. Root: src/generators/safetyProfile.js, the guard's clause; DS-DEF pools of the watch. Cure as the insurgency's own clause.
18. (must) THE RULER "WAS PLACED HERE BEFORE THE PRESENT LEADERS TOOK POWER". A secret of the infiltration dealt to whoever holds the seat. Root: src/data/stressInstitutionEffects.js, the line asks nothing of its bearer. Cure at the print by the next line of the table, as src/domain/people/linesThatFit.js does for others.
19. (must) THE ONE WHO STIRS IT AND THE ONE IT IS AIMED AT WANT THE SAME THING. A tie between the two. Root: the ties are dealt before the cast. Cure at the print of the tie, by the next line of its kind.
20. (should) A HARM THAT NOBODY KNOWS OF IS FELT BY THE PEOPLE FIRST. The stakes of an infiltration. Root: crisisPage.js, one reason for every loss. Cure: a reason of its own.
21. (should) A REASON WITHOUT ITS SUBJECT. "The Merchants gain: already carry more weight ..." Root: crisisPage.js, two reasons of a gain. Cure: "they", "it".
22. (should) "IT IS AIMED AT", WITH NOTHING FOR "IT" TO BE. The hook of a target. Root: crisisHooks.js :: LINE_ROLE_CLAUSE. Cure: the crisis is the subject.
23. (should) "IT" OF HOUSES THAT ARE MANY. "The courthouses ...: if it gives way". Root: crisisHooks.js :: leverSentence. Cure: "they give way".
24. (should) WHAT NOBODY LEADS IS SAID TO LEAD. "The palisade leads the defence: ... no one named to lead it." Root: crisisHooks.js, the defender's clause of a house. Cure: the house is what the defence rests on.
25. (must) THE SPEAKER OF THE NEWCOMERS WAS BORN HERE. Shows on People. Root: src/domain/voices/roots.js deals everybody's origin alike. Cure: the first of the Newcomers came here, and not long ago.
26. (must) NOBODY COMES AND NOBODY LEAVES, WHERE A FEW STILL DO. An outbreak on Defence against Services, Crisis, Economics. Root: DS-DEF-8, a line of the quarantine. Cure: struck where a ferry, an inn or a gate still works or food is brought in.
27. (should) PEOPLE KEEP APART FOR THE SICKNESS, AND FETCH WATER IN COMPANY. Daily life against itself. Root: src/data/dailyLife/dawnWork.js and gatheringPlaces.js, lines that do not ask for an outbreak, as their neighbours do. Cure: they ask. The same rows under a curfew and under a slave revolt.
28. (should) A SHORTAGE THAT IS KEPT QUIET, WHERE FOOD IS SECURE AND NOTHING IS SAID TO BE SHORT. Daily life. Root: unspokenTopics.js, "the shortage". Cure: the lines that say it stands ask for a want of food or a dear good.
29. (must) A CRISIS BY THE NAME THE MACHINE GIVES IT. "monster pressure from surrounding region", Overview and Power. Root: src/generators/power/governanceNarrative.js. Cure at the print: "beasts and raiders in the country around".
30. (should) A SECRET WORK OF CELLS, WITH WHOM THE HALL BARGAINS. Power, under an occupation. Root: src/domain/display/governanceAccount.js, the twin for an occupied hall takes any power at odds. Cure: not of a power that works in secret.
31. (should) ONE POWER LOSES BY IT, AND GAINS AND LOSES BY IT AT ONCE. Whoever bears the brunt is "of a power that loses", beside "is split" for that power. Root: crisisCast.js :: bruntCandidates takes both kinds with one reason. Cure at the print: "which the crisis hits".
32. (should) ALL THE YOUNG MEN ARE GONE, AND A THIRD OF THEM. The arrival of a war against its account. Root: narrativeData.js. Cure at the print: "Many of the young men have left".
33. (should) IN A WAR THE CROWN SENDS THE MILITARY ITS ORDERS, AND THE HALL GIVES THEM. Power against itself. Root: src/generators/factionDynamics.js, the tie of the two has a twin for an occupier and none for a war. Cure at the print of the tie.
34. (should) EVERY WANT ENDS IN A STOP, BUT THOSE A SIEGE GIVES. People. Root: src/generators/npcGenerator.js. Cure at the print.
35. (should) THE CLERGY AND THE CIVIC AUTHORITY WRITE TO EACH OTHER, WHERE THE CLERGY GOVERN. The headline. Root: narrativeText.js. Cure at the print.
36. (small) A SPY CRISIS MAKES CRIME PAY BETTER THAN WORK. Daily life. Root: src/domain/conditionPromotion.js turns an infiltration into a pressure of crime. The figure stays; the line asks for a gang.

37. (must) THE PLACE SETTLES ITS OWN WRONGS, WHERE OCCUPIERS KEEP ORDER OR NOBODY DOES ANY MORE. Defence against itself. Root: DS-DEF-2, a line for no court. Cure: struck in either state (defenceLineDisqualifiers.js).
38. (should) A SECRET ABOUT THE STORES OR THE SEAT, OF SOMEBODY WHO ANSWERS FOR NEITHER. A boatwright under-declares the stores; a peacemaker hands over an authority they have not. People. Root: src/domain/people/linesThatFit.js, the secrets that rest on public office. Cure: two more of them.
39. (must) NOBODY HAS MOVED AGAINST AN OCCUPIER WHOM A RESISTANCE FIGHTS. Power against Defence. Root: DS-POW-4, a line on the hold of the seat. Cure: struck (seatLineDisqualifiers.js).
40. (must) A RISING BESIDE AN OCCUPATION KEEPS "THE GOVERNMENT" GOING OUT OF HABIT, where occupiers rule by force. Crisis. Root and cure as 4.
41. (should) WHOEVER CONTROLS THE FOOD "NOW HAS THE SAY", where the holders of the food are the weakest power; AND NEITHER SIDE OF A REVOLT WANTS TO BARGAIN, where both look for talks. Defence, Overview. Cure at the print, worded so that both hold.
42. (must) PEOPLE MAY FLEE THROUGH A SIEGE, AND ARE WARNED OF A WAR THAT HAS COME. History, Overview, Daily life. Root: src/domain/display/tensionOfToday.js, one line for a war, a siege and an occupation; unspokenTopics.js. Cure: one line each.
43. (must) SOMEBODY HOLDS THE SEAT, AND NO ONE DOES. The line that says why this government, over an empty seat. Power. Root: src/domain/seat/whyThisGovernment.js. Cure: told as past while the seat is empty.

## After the join, or not this lane's

- A lane at work cures it already: a card that says the seat fails after it holds again, or that an unseated ruler holds it still; hooks that need a road the siege has shut; "nobody keeps order" beside an occupier's checkpoints; households that get by where most go short; houses counted behind the Rebels; who keeps the stores in a famine; the watch sergeant where there is no watch; the rumour that all are worse off "except" one.
- src/data/powerSays is left alone by the order: in a betrayal whose culprit nobody can name, three powers speak of one known person; under an infiltration nobody knows of, four speak of spies; with a siege, the merchants still hire drivers; in an outbreak the faith keeps people at home while its priest opens the door; the merchants lower the price of what is dear.
- A price is "a quarter less, more than needed" on a row that is "Short of" its stuff (goods and prices: slips-economy, r2-trade).
- Figures, which no word of the chair's allows: labour stays Adequate in a slave revolt that has downed tools; "Internal security Strong" beside street fighting; a hidden infiltration takes the purse below its level; "Disasters and famine Adequate" beside hunger.
- The origin of a person and of the settlement, and a courtship, are told otherwise after a crisis comes or goes: the draw reads the powers as they stand (roots.js, bonds.js, the arrival's settlement line). The cure is a memory in the record, and that is new.
