# Round 3, copies: the classes

One settlement seen through every door: the maker's page, the players' link, the page in the Gallery, the exports, the phone, the search inside a dossier; settlements saved before and opened now; six changes of different kinds in a row, read after each. Each class below is a rule, not an incident: what shows, its root, its cure.

(must) a line that is plainly false, a page that breaks, a maker's word that is lost, a contradiction met on the first pages; (should); (small).

## A maker's words

1. (must) A PAST EVENT GIVEN ANOTHER NAME KEEPS ITS OLD ONE elsewhere: over its hooks, in Daily life, in the voices' sources. Root: DailyLifeTab.jsx, PlotHooksTab.jsx and CardVoice.jsx read the stored event. Cure: one reader of an event's name as the maker gave it (src/components/editKit/eventsNamed.js).
2. (must) A MAKER'S WORDS ON THE RECENT CONFLICT DISAPPEAR when the forge's own line is left out. Root: PowerTab.jsx asks the forge's line first. Cure: the maker's words always print.
3. (must) A POWER'S NEW NAME RUNS INTO THE NAME OF ANOTHER POWER that holds the old name inside it. Root: src/domain/factionRename.js :: tokenMoveOf held only the names of governments. Cure: every other power's name is held aside too.
4. (must) A PERSON'S OLD SHORT NAME STAYS in a sentence that names them in full and then short. Root: factionRename.js :: withLaterMentions follows only what the forge's own composition gives back. Cure: a short name nobody else bears follows too.
5. (must) A MAKER'S WORDS ON AN INCOME, A CRIME, A CONSTRAINT OR THE RECENT CONFLICT DO NOT REACH THE EXPORT. Root: src/foundry/journalPages.js prints no line for those parts. Cure: where a maker wrote one, it prints.

## The reader's face

6. (must) WHAT IS SAID OF PEOPLE, POWERS, GATES AND FEASTS IS FALSE WHERE SOMETHING IS LEFT OUT. A heading over a group, a line on who speaks for a power, a line on the ways in, the host of a feast. Roots: src/components/new/tabs/peopleView.js, src/domain/people/stressPowerFaces.js, src/domain/display/hiddenHouseClauses.js, src/domain/traditions/traditionDescription.js. Cure: on the reader's face each says only what is true of what stands there.
7. (should) A POST IS PRINTED TWICE on a card with no house. Root: peopleView.js, the role beside the title. Cure: once.

## The exports

8. (must) A HOUSE OR AN INCOME BEARS ANOTHER NAME IN THE EXPORT than on the page and elsewhere in the export. Root: journalPages.js prints the stored name, the page the culture's. Cure: the page's own readers of names.
9. (must) A STRATEGIC VALUE FOR SHIPS OF WAR WITH NO HARBOUR, OR HARD TO BESIEGE WITH NO WALLS. Root: src/domain/display/strategicValuePrinted.js. Cure: the reason is left out where the record does not bear it.
10. (small) SENTENCES WITHOUT THEIR STOP: the character of the past, past events. Root and cure: journalPages.js.
11. (should) A TRUTH THAT SENDS THE READER TO A CARD THE EXPORT DOES NOT PRINT. Root: journalPages.js prints the cards of the most influential alone, the truth asks for any card. Cure: the truth names the page People only where the card stands in the export.
12. (should) SUPPLY CHAINS OF THE PAGE MISSING IN THE EXPORT. Root: src/pdf/lib/viewModel.js and journalPages.js. Cure: the list the page prints, if the export can read it without the book.

## Every door

13. (must) A PLACE'S OWN HOUSE OF WORSHIP STANDS A FEW MILES OFF FROM IT. Root: the words of size take the place's own name for another village (toldAtSize.js, placeWords.js). Cure: the neighbour's words are recognized with every measure of the way.
14. (must) "THE REST ARE SMALL BESIDE IT", OF A PLACE WITH ONE INCOME. Root: one line of the pool DS-ECO-12. Cure: a line that names no others.
15. (should) THE HEAD COUNTS FEWER SUPPLY CHAINS AT WORK THAN THE FILTER BELOW. Root: src/components/new/tabs/economicsView.js, a card with no word is counted by one of the two. Cure: both count it alike.
16. (must) "THE TRADE INCOME DATES FROM BEFORE THE SIEGE", WHERE THE PAGE SHOWS TODAY'S. Root: src/domain/display/coherenceNotePrinted.js. Cure: the clause goes.
17. (must) "MAGIC RUNS STRONG HERE", WHERE THERE IS NONE TO SPEAK OF. Root: src/generators/economy/viability.js asks what was wished for, not what stands. Cure at the print: src/domain/display/outlookShown.js says what the note is about, the place's size.
18. (must) "RUN BY ITS ESTATES", UNDER THE ELDERS. Root: src/domain/summary/settlementQuickGuide.js :: scopeAgainstRule, any landed power that is not suppressed bears it. Cure: only a lord who rules, or the landed power in the seat.
19. (must) "EACH TOO WEAK TO WIN IT", WHERE A CONTENDER COULD TAKE THE HALL NOW. Root: src/data/historyData.js, the tension of an empty leadership, does not ask how the powers stand. Cure at the print by the next line of the tension.
20. (must) NO FORCE AND NOBODY TO NAME, WHERE A HIRED COMPANY KEEPS THE GATES. Root: the defence lines count a garrison, a militia and mercenaries by their own names, not a company's hall. Cure: the reader the guard's own line uses.
21. (should) A WARNING THAT NAMES NOTHING, TWICE OVER: "Usually found in a city; here it stands in a town." Root: the defence page's list of warnings drops the house's name. Cure: the line names the house.

## Several changes in a row

22. (must) A CHANGED TIE KEEPS ITS OLD WORDS AS THE NOTABLE CONNECTION. Root: the lead tie is stored by value and asked again only where a change names it. Cure at the print: the lead says what the tie of the two says today.
23. (must) AN OCCUPATION LAID ON LATER SPEAKS OF THE GOVERNMENT AT BIRTH. Root: src/generators/narrativeText.js reads the government of the birth. Cure at the change, or at the print.
24. (must) RIVER GROUND THAT STILL LISTS THE CROSSROADS. Root: the change of the route leaves the old route's resource. Cure: at the print of the resources, by the route.
25. (should) A NEW NAME FOR A POWER TOLD AS THE RISE OF ONE POWER AND THE FALL OF ANOTHER. Root: src/components/townPages/toldWhole.js. Cure: told as a name.
26. (should) A PERSON WHO LEAVES WITH THEIR HOUSE IS TOLD BY THE PARTS OF THEIR CARD, never as gone. Root and cure as 25.

## After the join, or not this lane's

- WHERE A PERSON WAS BORN, AND WHO IS MARRIED TO WHOM, TURN ROUND AFTER A CHANGE of size, road, name or neighbours (src/domain/voices/roots.js, bonds.js): both are drawn at the view from the place as it stands. The cure is a memory in the record, and that is new. For the owner.
- A rumour whose truth denies the one open quarrel: the lanes of people cure it (powersAtOdds.js).
- The leaders' cards, population and ties after a change of size: r2-after. Houses at work while their trade is stopped: slips-economy.
- A tie of a settlement saved before reads otherwise to a reader than to the maker, for the reader's copy is stamped when it is shared.
- A steward's government beside a house that says there is no lord above it; a seat that rules by habit and is hardly accepted; a government that gains the backing of nearly every house: the seat's field.
- Money's shares on the defence page that never move; an income of tolls that vanishes while the tolls are levied; a trade that comes and goes with a change that has nothing to do with it: figures, or the goods' field.
- "No rumours at present." on the reader's face: the owner's own words. For the owner.
- The search inside a dossier finds people, houses, services, powers and events, and does not find an income, a supply chain, a resource or a threat. A new reach. For the owner.
- The phone says what the desk says. No page breaks on a settlement saved before.
- In the book alone: its headline counts fewer powers than the page, by an earlier ruling.

## Finds not checked yet

Met by one reader each, not put over many settlements and not compared with the lanes at work. The six changes in a row were read on the head of r2-after before the join; the joined copy may answer some of them already.

- 18 above: the steward's government counts as a lord's rule, and a steward answers for an estate. My advice: leave it.
- 20 above: r2-force holds this field. Ask on its head first.
- 24 above: the joined copy has one reader of the grounds that stand (src/domain/facts/groundsStanding.js). Ask there first; it is probably cured.
- Exports: a truth that sends the reader to a card not printed; supply chains missing; the timeline export holds only the foundations; the headline counts fewer powers; bare kinds of crime.
- A crisis page says that no house holds a famine, where a store of grain stands. A new cellar is not named on the food page.
- The cause of a famine turns from the hunt to the harvest when the hunting grounds are spent.
- A new resource stands as used up after the road is cut, though the land did not change.
- The overview says that people live on goods brought by magic, or that nothing depends on it, against the page Magic, after the road is cut.
- "The work done here earns all that it should", where most crafts are short.
- An officer of a lifted occupation keeps the occupier's title and stands in a power.
- The rule is still called a church's rule after criminals take the seat.
- A strong power, a gain by a crisis, "bound to" a power and "could contend for" it: told one way in "What changes" and another on Power.
- A power named with a capital "The" in the middle of a sentence; "Religion have not yet moved".
- "The village" or "villager" left in a place that became a town; "the city" in one that became a town.
- A house by its plain name on Outlook and in the incomes, by the culture's name on Institutions (the root of 8).
- "What changes" leaves out: prosperity, food, safety and services that fell; imports and exports that came; yearly feasts. It tells exports that no page shows.
- A straight apostrophe in a name on the phone's People page.
- The land's gifts after a change of size: a market day in a place without a market; the pay of an unpaid watch cut.
- Small rewordings of the same fact after a change, on many pages.
