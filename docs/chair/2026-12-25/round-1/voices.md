# Round 1: Rumours, the clerk's answers, voices and the quote on a card

Each class: the rule that failed, where, its members, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. Half-right rumours clear or blame somebody without asking the record (must)

- Rule: The verdict of a half-right rumour states a second fact ('nothing ties X to the crime', 'not X', 'not with X') that the draw never checked against every record that could deny it.
- Where: src/domain/rumors/townRumors.js mattersOf. Crime loop: inTheRing reads only memberships in criminal powers, not the hidden allegiance shown under WHO ANSWERS TO WHOM. Cold-power loop: w is any power with a 'close' tie to p, and coldBetween (about l.156-159, reads ties and s.conflicts) is asked only for false rumours. Words: src/data/rumors/rumorLines.js:314 and :332.
- Members:
  - src/data/rumors/rumorLines.js:308 '{person} holds the secret, not {wrong}.' (wrongPerson does not ask whether the wrong person has a secret too)
  - src/data/rumors/rumorLines.js:314 'nothing ties {wrongHouse} to the crime' (where the keeper of that house answers to the gang)
  - src/data/rumors/rumorLines.js:326 'not with {wrong}' (cold-tie: the wrong person's own ties are not asked)
  - src/data/rumors/rumorLines.js:332 'The bad blood is between {power} and {rightPower}, not {otherPower}.' (at the settlement the only open conflict is with the power the verdict clears)
- Cure proposed: In mattersOf, give each half one guard and draw the next candidate where it fails: add the houses of everyone with a criminal allegiance to inTheRing; filter 'close' by !coldBetween (s,p,w) and by the powers the recent conflict names; let wrongPerson refuse a person who has a secret (secret) or a cold tie to the first (cold-tie).
- THE CHAIR'S WORD: One cure for this class and the two after it that speak of half-right tales: a verdict corrects the TALE and clears nobody. "Half right. The secret in this tale is {person}'s." No "not {wrong}", no "nothing ties {house} to the crime", no "not with {wrong}", in any of its lines, old saves included. For the powers' cold tie name the two between whom it stands and stop there.

## 2. 'Everyone is worse off except X' where several gain (must)

- Rule: A line that says 'only' or 'except' is laid for each gainer, and nobody counts the gainers.
- Where: src/data/rumors/rumorLines.js:80 (RUM.tell.trouble.4), laid by the trouble loop of src/domain/rumors/townRumors.js, which pushes one entry for every stake 'gains'.
- Members:
  - src/data/rumors/rumorLines.js:80 'Everyone is worse off for {trouble} except {power}.' (marked True beside other gainers)
  - src/data/rumors/rumorLines.js:78 'If anyone has done well out of {trouble}, it is {power}.' (13; softer, but it also says one alone)
- Cure proposed: Tell .4 (and .2) only where exactly one stake of that trouble is 'gains'; otherwise draw another line of the same pool.
- THE CHAIR'S WORD: As the cure says: only where exactly one power gains; else the next line of the pool.

## 3. The Rookery is told as a house of stolen goods and described as a loft of unsigned messages (should, a one-off)

- Rule: The table that says which crime a house stands for disagrees with the house's own description and services.
- Where: src/domain/voices/houseFamily.js CRIMINAL_KINDS: rookery: 'theft'. Nouns at src/data/rumors/rumorLines.js:235-251 ('the trade in stolen goods'). Description at src/data/institutionDescVariants.js:880 'An undeclared loft in the roofs. Unsigned messages in and out'; src/data/houseNamesByCulture.js:40 names it 'Message loft'.
- Members:
  - Every line that reads CRIMINAL_KINDS for rookery, in every culture (the description is the same under its own name): the crime rumours true, half and false, and the voices that choose by that kind
- Cure proposed: rookery: 'secrets' in CRIMINAL_KINDS.

## 4. A house's stored name prints with its bracket (must)

- Rule: A printer used the name reader that keeps the catalogue's bracket, where the page Institutions uses the house label.
- Where: src/domain/rumors/rumorWords.js:232 uses institutionDisplayNameShownIn for the link under a rumour's verdict; the Institutions page prints the label without the bracket ('Thieves' guild', 'Fence').
- Members:
  - 'Institutions: Thieves' guild (powerful)'
  - and 11 l.1947 'Institutions: Fence (word of mouth)'
  - src/domain/crisis/crisisHooks.js houseInProse: strips only ' (district)', so 14 prints 'The outbreak turns on the apothecary (established), run by Vera Iosifova'
  - The label itself keeps the bracket for a few houses on every page: 'Apothecary (established)' , 'Tanner (established)' , 'Bowyers and fletchers (guild)' , 'Priest (resident)' , 'Mint (official)' 
- Cure proposed: Print the rumour's house by institutionHouseLabelShownIn, and let houseInProse drop any trailing bracket in a sentence.
- THE CHAIR'S WORD: At the print, on every surface that names a house in a sentence.

## 5. A stranger's complaint heads the ruler's own card as its voice (should)

- Rule: The quote on a power's card may be spoken by somebody who is not of that power, and nothing on the card says so.
- Where: src/data/voices/saidLines.js:1022-1056, pool power.seat-doubted (speaker: ['not-member']).
- Members:
  - saidLines.js 'Somebody should help the ones the rulers wronged, so we do.' 
  - saidLines.js 'We got tired of waiting, so we're mending things ourselves.'
  - saidLines.js 'We don't ask them any more. We sort it out ourselves.'
  - saidLines.js 'They can say what they like, we still help each other.'
  - saidLines.js 'It'll all come out again one day, that.' 
- Cure proposed: Print the pool with its speaker as an outsider ('said of them by a baker'), or let the seat's own card quote members only.
- THE CHAIR'S WORD: A power's card quotes its own people only. Where a pool has too few lines that one of its own could say, write twins (few and plain). An outsider's line keeps its place only where the page prints who says it.

## 6. Voices do not know who is in the two powers (should)

- Rule: What a power says of another is chosen by kind, by weight and by the tie. It never asks whether the other is one of the crisis powers, whether the two share a member or a marriage, or which crafts stand here.
- Where: src/domain/display/powerSays.js cellsAbout and cellsOfToday: every general kind falls to other.more or other.less, and only the occupiers have a cell of their own.
- Members:
  - src/data/powerSays merchants, other.less 'They're hoping to be taken seriously...' (07, the Merchants of the Creditors, without whom nothing is spent)
  - src/data/powerSays nobility, other.more 'They've risen a long way here...'
  - src/data/powerSays/general.js, none.less.none 'They get kept waiting longer than we do.' and 'None of us could tell you their names, either'
  - other.* 'They always want to know what we're planning' and 'They don't get heard much, but they turn up to everything' (10, of the Grain Holders)
  - nobility of the artisans, none.more.none 'They nod to our neighbours, and to us if we happen to be standing there.' (07, the two heads are married)
  - src/data/powerSays/artisans.js:465 'People want carving on everything. Somebody wanted it on a bucket.' (04, where the one craft member heads the Elders)
  - src/data/powerSays/artisans.js:81 'They've got people thinking a carved chair's a sin.'
  - src/data/powerSays/artisans.js:392 'They're waiting for their shoes.'
  - src/data/powerSays/artisans.js:488 'pull up their own floors for the wood'
  - src/data/powerSays/artisans.js:231 'the pots they bring back'
  - The whole other.* pool of every speaker, for Creditors, Grain Holders, Newcomers, Breakaway Faith and rebels
- Cure proposed: In cellsAbout add one cell for a power the crisis raised ('they have come in with this trouble'), as the occupiers have, and skip the none.* 'strangers' cells where the two powers share a member or their heads are kin.

## 7. The house is renamed for its people's rite, the words are not (must)

- Rule: The church twins reword a stored description first (sexton to keeper of the grounds), so the culture's own lines, which are keyed to the stored words, no longer match; and the voices, rumours and scenes never ask which rite the people keep.
- Where: src/domain/display/institutionDescShown.js, institutionDescShown: churchLineShown(cultureWordsOf (...)), where cultureWordsOf (institutionDescChurchTwins.js l.58-66) runs before HOUSE_NAME_LINES_BY_CULTURE (src/data/houseNameLinesByCulture.js, south_asian, Parish burial grounds, about l.142-154). Voices: src/data/powerSays/religion.js
- Members:
  - 'Each congregation keeps its own burning ground'; 'A ground for each congregation, and pyres out beyond the houses where a ground has filled'; 'Each congregation burns its own'; 'Hallowed burning ground.'; 'Consecrated earth about the pyre-place.'
  - 'Multiple water sources', renamed 'Wells and tanks' (src/data/houseNamesByCulture.js), prints 'Wells and fountains, or water carried in by pipe'; no line is written for it
  - src/data/powerSays/religion.js:199, 207, 355, 441, 539, 554, 559, 564, 568, 613, for instance 'They come to a burial hoping there'll be something to eat.', 'they still walk home with us from burials nobody else came to'
  - src/data/powerSays/military.js:138, 562; crime.js:123; elders.js:32 ('run a road over our parents' graves'), 85, 86; nobility.js:432; mages.js:117
  - src/data/dailyLife/rumorLines.js:198 the teller 'a gravedigger'; src/data/historyData.js:1040 the role 'Gravedigger'
  - src/data/arrivalProse.js:642, the stone for the plague's dead
  - src/data/narrativeData.js:379, 410, 445-446, scenes with graves
  - src/data/npcData.js:1476, 1484, 1496, 1655, 1696, 1744, 1772
  - src/data/dossierStateProse/general.generated.js:252, 263, 306, 312
  - About 87 pool lines carry burial words. Only south_asian is renamed to cremation; the Norse 'Grave fields' and 'Burial mounds' still hold graves and are sound.
- Cure proposed: In institutionDescShown, try the culture's own house lines on the line before cultureWordsOf (or key the set to both wordings), and add a test that every row of HOUSE_NAME_LINES_BY_CULTURE reaches a page. For voices, add one atom 'rite: burns its dead' from the house-name table and give the spoken lines a neutral word ('funerals', 'the last rites', 'a keeper of the ground').
- THE CHAIR'S WORD: The house's name on the page decides the words: a house of cremation burns its dead, a burial ground buries them. The sweep reads every people.

## 8. A siege saying that puts the graves behind the enemy (should, a one-off)

- Rule: A power's saying under siege places a house outside the lines, while the crisis table keeps that same house's service open.
- Where: src/data/powerSays/religion.js:564, 'crisis.under_siege' ; src/data/crisisServices.js l.46-57 (burial under siege: stops false, stopped only at the charnel house and the cemetery network)
- Members:
  - src/data/powerSays/religion.js:564 'The graves are out there, on their side. We're burying people in the gardens.' No other line fails this way.
- Cure proposed: Let the saying ask for the houses whose burials the crisis table stops (Cemetery network, Burial grounds and charnel house) or for no burial house at all; elsewhere the pool's other siege line stands.

## 9. The clerk's 'False' denies what the card or a tie bears out (must)

- Rule: A dead wrong rumour is held against the record for three matters only (debt, courting, bad blood); the others are printed 'False' without reading the person's secret, hook or secret ties.
- Where: src/domain/rumors/townRumors.js:453-458, holds () inside the 'false' fill; FALSE_MATTERS :69; the answer 'What {target} has to hide is on their card.' src/data/rumors/rumorLines.js:380
- Members:
  - src/data/rumors/rumorLines.js false.short-weight.1-5 (scales, measures, watered goods) beside the secrets of butcher, fishmonger, fuller, miller, chandler and the hook 'Their scales were found to weigh in their favour'
  - rumorLines.js false.night-goods.1-5 beside 'Cuts timber in someone else's woods and floats it down at night', 'Sells some of the stolen goods back to their owners', 'Buys livestock at half price from a man who steals it'
  - rumorLines.js false.favour-bought.1-5 beside 'The thing they are known for was someone else's work', 'offered a higher place, if they say nothing', 'Records lower duties than were paid'
  - rumorLines.js false.sweetheart.1-5 (walks late, not alone) beside a covert tie such as handler_patron or handler_partnership
  - rumorLines.js false.trouble and false.cold-power are read against the record and are safe
- Cure proposed: Let holds () answer for every small matter: short-weight against secret and hook by the words of measure; night-goods against secret by the words of stolen or night goods and against any covert tie; favour-bought against secret and hook by bribe, cut, place; sweetheart also against any covert tie of the target. The list then passes to its next matter as it does today.

## 10. 'X holds the secret, not Y' where Y has a secret too (must)

- Rule: The half-right secret rumour picks as wrong person anyone but the holder, and never asks whether that person has a secret of their own.
- Where: src/domain/rumors/townRumors.js:307-318, mattersOf -> wrongPerson ('secret::id', [id]); words src/data/rumors/rumorLines.js:308 'RUM.so.half.secret.1'
- Members:
  - src/data/rumors/rumorLines.js:308 '{person} holds the secret, not {wrong}.'
  - src/domain/rumors/townRumors.js:368 the cold-tie half names a wrong person who may have real bad blood with the first
  - src/domain/rumors/rumourEdits.js: the same words when the maker chooses the people
- Cure proposed: Say what is so of the tale, not of the person: 'Half right. The secret told here is {person}'s.' No choice moves. (Choosing only a person without a secret would leave no half at all in most towns.) For the cold tie, leave out of wrongPerson anyone the first person has a rival tie with.
- THE CHAIR'S WORD: See the first class: the verdict speaks of the tale.

## 11. 'Nothing ties the house to the crime' while its keeper works with criminals (should)

- Rule: The wrong house of a crime rumour is cleared by its keeper's memberships alone; the keeper's secret is not read.
- Where: src/domain/rumors/townRumors.js:~321-345, inTheRing in mattersOf; words src/data/rumors/rumorLines.js:314
- Members:
  - src/data/rumors/rumorLines.js:314 '{house}; nothing ties {wrongHouse} to the crime.'
  - with the innkeeper's 'Tells a band on the road which coaches carry money and when they leave' (titleSecretsPresentations.js)
  - with the ferry keeper, harbour master, customs collector, warehouse factor 'Rents out a locked bay at night to people who never sign the books'
  - with the fishmonger 'Buys fish from boats that fished where they are forbidden to, and never asks'
  - The keeper's secret is only seldom of a like kind
- Cure proposed: Print the answer about this one crime only: '{house} runs it, not {wrongHouse}.' Or let inTheRing also take a house whose keeper's secret speaks of thieves, a band, stolen or smuggled goods; the draw passes to the next house already.
- THE CHAIR'S WORD: See the first class.

## 12. A false tale of scales or a back door, on a trade that has none (should)

- Rule: The dead wrong rumour of a trade's fault is drawn without asking whether the person sells or measures anything.
- Where: src/domain/rumors/townRumors.js:~447-470 (false fill: the target and the matter are drawn apart); FALSE_MATTERS :69
- Members:
  - src/data/rumors/rumorLines.js false.short-weight.1 '{target} gives short weight, if you do not watch the scales.'
  - rumorLines.js false.short-weight.2-5 ('{target}'s measures are a thumb short', '{target} waters what is sold')
  - rumorLines.js false.night-goods.1-5 (goods in at the back door by night) on a priestess, a circle-keeper, a gaoler
  - src/data/voices/saidLines.js person.whisper-short-weight and person.whisper-night-goods (20 versions each), which speak of the same matters
  - It falls on the watch captain (3), the watch commander, the charter master (2), the keeper of the houses (2), the stable keeper (2), the bath-keeper (2), the innkeeper
- Cure proposed: In the false fill pass over 'short-weight' unless sellsWares (card) or the work is ale, wine, grain or bread, and 'night-goods' unless the card keeps a house. The list's next matter is taken, as it already is for a matter the record holds.

## 13. A rumour's teller holds a post the place does not have (should)

- Rule: The teller is picked by the family of the house where the tale is heard, not by whether that house has such a person.
- Where: src/domain/rumors/rumorWords.js:226 and :303-306 (pool teller.<family>); src/data/rumors/rumorLines.js:193-207; src/data/rumors/rumorLineDeclarations.js:17-29 (only comes-and-goes, church bell, gate and water are asked)
- Members:
  - src/data/rumors/rumorLines.js:194 'a caretaker' (a burial ground kept by households in turn)
  - rumorLines.js teller.temple 'a gravedigger', 'a candle-seller'
  - rumorLines.js:201 teller.watch.1 'a guard off duty' (a palisade with no watch)
  - rumorLines.js teller.watch 'a sentry', 'a recruit', 'a watch sergeant'
  - rumorLines.js teller.market 'a stallholder', 'a weigher'
  - rumorLines.js:222 teller.learning.1 'a scribe', 'a student', 'a copyist' (a lone hedge teacher or scribe)
  - rumorLines.js:229 teller.care.1 'a nurse', 'an orderly' (one midwife or healer)
  - rumorLines.js teller.grain 'a sack-carrier', 'a threshing hand'
  - rumorLines.js teller.inn 'a serving hand' (a one-room alehouse)
  - Rumours at a house of the watch family; tellers in thorps, hamlets and villages
- Cure proposed: Two words in rumorLineDeclarations.js: the four watch tellers need a watch, militia or garrison; caretaker, gravedigger and candle-seller need a staffed house of worship (the bell-ringer's 'church' word). Where none is left use teller.none ('a neighbour').
- THE CHAIR'S WORD: Build on what src/data/rumors/rumorLineDeclarations.js already holds (the water, the gate, the bell).

## 14. A stallholder's words from the head of the guilds (small)

- Rule: The quote is chosen by the family of the house ('market'), so the head of a merchant guild speaks the lines written for one who stands at a stall.
- Where: src/data/voices/saidLines.js:475-481 SAID.inst.market-ordinary.4 (speaker keeper, works-there); the family from src/domain/voices/houseFamily.js
- Members:
  - src/data/voices/saidLines.js:478 'Somebody passed me a bad coin. That was my day's profit.'
  - saidLines.js market-ordinary.1 'They count their change in front of me.'
  - saidLines.js market-ordinary.2 'They sell cheap rubbish from elsewhere and undercut me.', 'Fixed prices. No haggling.'
  - saidLines.js:470 'Pay me next week. I know where you live.'
  - saidLines.js:477 'My weights are honest. Check them if you like.'
  - saidLines.js:479 'I bite the coins before I take them.'
  - saidLines.js market-ordinary.5 'They'd argue over a button.'
  - saidLines.js market-ordinary.6 'Whoever opens first sweeps in front of the other doors too.'
  - the pool: market-ordinary, 32 versions; workshop-ordinary, 32 versions, for the head of the craft guilds
- Cure proposed: In houseFamily.js give the merchant and craft guilds (and the banks and great trading houses) the family 'hall', whose 32 lines already speak of meetings and members.

## 15. A bystander's words from one who is in the quarrel (must)

- Rule: A crisis quote is refused only to the seat's own people; the contenders and others the crisis casts are not asked.
- Where: src/data/voices/saidLines.js:1853-1887 crisis.seat, speaker ['not-seat']; src/domain/voices/voicePlan.js:194 speakerAdmits; src/domain/voices/cardsOf.js:276 (exclude: only the cause)
- Members:
  - src/data/voices/saidLines.js:1860-1865 'I say good morning to all of them, to be safe.', 'They all want to lead.', 'They've all promised me something.'
  - saidLines.js:1853-1858 'They keep asking me which side I'm on.', 'Nobody's in charge.'
  - saidLines.js:1867-1872 'I've had orders from all of them. I'll do whichever pays.'
  - saidLines.js:1874-1887 'If you're robbed now, there's nobody to go to.', 'Who would I complain to?'
  - saidLines.js crisis.rising.1 'I'm not on a side.', .3 'I haven't said which side I'm on.', .5 'I've stopped paying any of them.'
  - saidLines.js crisis.hunger.5 'How much? For one loaf?' and crisis.hunger.4 by the one who profits (the settlement)
  - saidLines.js crisis.infiltrated.4 'A few people here have money they never had before.' by the collaborator himself 
  - saidLines.js crisis.newcomers 'I said good morning. They looked at the ground.' by the newcomers' own spokesman 
  - Crisis quotes are mostly spoken by a cast person
- Cure proposed: In cardsOf.js:276 add to the crisis card's exclude the persons cast as voice, face, instigator, target, exploiter, profiteer and collaborator for the groups seat, rising, newcomers, hunger and infiltrated; the card passes to the next who may speak.
- THE CHAIR'S WORD: The people of a conflict belong to another builder; here only who may speak a bystander's line.

## 16. Praise of a second whom the same card doubts (should)

- Rule: The head's quote about the second in the power is drawn by rank alone, not beside the head's want or tie about that same person.
- Where: src/domain/voices/personGrounds.js:131-141 (ground 'members' -> person.head-member); lines src/data/voices/saidLines.js:3027-3060; want src/data/people/goalFamilies.js:254
- Members:
  - src/data/voices/saidLines.js:3043 'I don't worry about our people while {other} is about.'
  - saidLines.js:3036 'I couldn't manage half of it without {other}.' 
  - saidLines.js:3037 '{other} has earned every bit of what they get.'
  - saidLines.js:3044 'I'd put {other} up against anyone for getting things done.'
  - saidLines.js:3045 '{other} would make a good successor, though I'm in no hurry.'
  - saidLines.js person.member-head , warm ones beside 'Win two more people in {power} over to their side before {above} notices'
  - Some such quotes stand beside a want or a tie about the same person, a few of them against it
- Cure proposed: In personGrounds.js:137 and :140 leave the ground out where the person's want names {other}, or the two have a tie of the rival or family-trouble kind; the tie's own ground then speaks.
