# Lines that do not fit together: people, their ties, hooks and rumours

Found on 2026-12-25 by reading every page of fourteen settlements against every other page and against the record. Names are written without their marks. The numbers run over five lists (power, defence, economy, people, place); this list holds its own part of them.

The settlements, with size and seed to forge them again: Kholbookhongor = city:sl-city-1; May Golgol = city:sl-city-2; Sonneholt = hamlet:sl-hamlet-1; Altaorium = hamlet:sl-hamlet-2; Batn al-Qasab = metropolis:sl-metropolis-1; Barr Geal = thorp:sl-thorp-1; Ksad Beles = town:sl-town-1; Cellaepirum = town:sl-town-2; Tudun Tsamiya = town:sl-town-3; Lacusfanum = village:sl-village-1; Kholbookul = village:sl-village-2; Dolnapolyana = village:sl-village-3. Mossgate and Black Crag are the site's own examples (scripts/sample-words.mjs, forgeSample).

How to forge one and to print its pages stands in FORGE-AND-PRINT.md beside this file.

## 1. sweetheart called false, card says courting
Barr Geal; plain contradiction.
- A, 18 rumors: False. What Be Fail Ni Flaherty has to hide is on their card.
- B, 13 npcs (Be Fail Ni Flaherty): Courting.
- The rumour is "Be Fail Ni Flaherty has been seen with a sweetheart, and keeps it quiet." The clerk's own note calls it false, yet her card says she is courting. The card is the settlement's fact, so the off-the-record note misleads the game master.

## 2. a place open above the ruler
Barr Geal; plain contradiction.
- A, 14 relationships (also 01 overview): A place above them both has come open. Their side would rather not choose between Be Fail Ni Flaherty and Cennetig Cam, and may have to.
- B, 13 npcs (Cennetig Cam): Holds the seat in a small place, where most quarrels end at its door. Still the head shepherd as well.
- Cennetig Cam is the ruler and first of the Elders, and Be Fail heads the second power. No place stands above them both. The record bears out the seat (Cennetig rank 1 in the Elders, government stable).

## 3. incomer expected the hereditary lady's place
Barr Geal; does not fit together.
- A, 14 relationships: Be Fail Ni Flaherty got the place that Cennetig Cam expected. They work side by side, and their own people have learned not to seat them together.
- B, 13 npcs (Be Fail Ni Flaherty): Heads an old family whose name still opens doors here.
- Her place is head of her own old family, "here for generations". A shepherd who came by road, in his mid-twenties by the record, could not have expected it. He also holds the higher place himself.

## 18. newcomer who mentored someone for years
Sonneholt; plain contradiction.
- A, 13 npcs (Rattrudis): Came by road on a posting, not long ago.
- B, 14 relationships: Spothild Gisalrich spent years at Rattrudis's side. Half of the people Spothild Gisalrich deals with came to Rattrudis first.
- Rattrudis is a recent arrival, but Spothild, who was born here, spent years at her side. By the record both are in their early twenties, and one is a militia captain, the other an alewife, so the mentorship fits neither the time nor the trades.

## 25. nobody knows the name of a first settler
Sonneholt; does not fit together.
- A, 05 institutions (Fence): Stolen property passes through the hamlet without fuss. People know the go-between by sight but not by name.
- B, 13 npcs (Liutbirg): One of the first settlers.
- In a hamlet of 65, everyone knows the name of someone who has lived there since the founding 47 years ago. The record bears out Liutbirg as the fence and as a first settler.

## 33. mentor far younger than the pupil
Altaorium; does not fit together.
- A, 14 relationships: Quintus Julius Laevus taught Secunda everything, including how to get the better of him.
- B, record: npcs[0].physical.age = late sixties (Secunda); npcs[2].physical.age = early fifties (Quintus Julius Laevus)
- The pupil and successor is about fifteen years older than the man who taught her everything. She keeps a stable and he is a lord. Anyone who gives them ages from the record trips over it.

## 55. ruler by birth taught the smith everything
Lacusfanum; does not fit together.
- A, 14 relationships (MENTOR AND SUCCESSOR): Poetelia Aventina taught Philumina everything, including how to get the better of Aventina.
- B, 09 power; record npcs[].physical.age: Poetelia "late forties", Philumina "mid-fifties": One family rules the village, parent to child, and the temple stands behind it.
- Philumina is the blacksmith, first of the Artisans. She cannot succeed to an inherited religious seat, and a priestess cannot have taught her the forge. The record also makes the pupil older than the teacher.

## 56. carpenter promised the midwife's post
Lacusfanum; does not fit together.
- A, 14 relationships (OLD QUARREL): Thoria Procula took the post Vitalio son of Zmaragdus had been promised.
- B, 13 npcs: Thoria ProculaBirth-AttendantMidwife | third of Religion
- The only posts she holds are midwife and third of Religion. He is the carpenter, second of the Artisans, so neither could have been promised to him.

## 57. cobbler and lord as professional rivals
Lacusfanum; does not fit together.
- A, 14 relationships (PROFESSIONAL RIVALRY): Whatever Decius Facilis gains, Marcus Claudius Corvus has matched within the season.
- B, 14 relationships, line above: the cobbler | the lord
- They share no trade, no power and no office. A game master has nothing to say they compete for.

## 72. brewer sells to taverns not there
Kholbookul; does not fit together.
- A, 13 npcs (Qoaqchin of the Ayiri'ud): HOW THEY DEAL: Sells by the barrel to taverns and by the jug to anyone.
- B, 05 institutions (Alehouse): Run from the home. Ale is brewed and sold under the same roof.
- The village has one alehouse, which brews its own, and no tavern. Ale is not among the exports, so the brewer's barrels have no buyer.

## 74. favour never asked back, and asked back
Kholbookul; plain contradiction.
- A, 14 relationships (OUTSTANDING DEBT): Tumelun of Buduuntokhoi has never been asked for anything in return.
- B, 14 relationships, next line: Qutlugh daughter of Buqa has asked Tumelun of Buduuntokhoi to speak up for someone else, as the cartographer once spoke up for the priestess.
- The second line is the asking that the first says never happened. Nothing such as "until now" joins them.

## 75. young miller taught the old map maker
Kholbookul; plain contradiction.
- A, 14 relationships (MENTOR AND SUCCESSOR): Dokuz daughter of Oljeitu once told a full room that Qutlugh daughter of Buqa was the best pupil they had taught.
- B, record; trades on 13 npcs: record npcs[].physical.age: Dokuz (miller) "mid-twenties", Qutlugh (cartographer) "early sixties"
- A miller cannot have trained the map maker. By the record the teacher is also some 35 years younger than her pupil. The next line has Qutlugh teaching the miller's methods "as the cartographer's own".

## 76. "the contest" named with no contest told
Kholbookul; reads wrongly by itself.
- A, 01 overview (Tensions & conflicts): Erene is thinking of breaking an unwritten rule of the contest, as Toghan of the Salji'ud already has.
- B, 14 relationships: Erene PROFESSIONAL RIVALRYToghan of the Salji'ud
- On the first page neither person nor any contest has been introduced. It reads as if the village held a competition, and only the thirteenth and fourteenth pages explain it as a rivalry.

## 78. fishing boats in an inland village
Dolnapolyana; does not fit together.
- A, 13 npcs (Miroshka): SECRET: Owes the boats a month of fish and has told each one the others were paid first.
- B, 05 institutions (Water sources); Terrain: Farmland, 08 resources: Wells and springs across the village.
- No river, lake, landing or fisher is named anywhere, and fish is listed as wanting. The debt also runs oddly: a fishmonger would owe the boats money, not fish.

## 82. newcomer heads the old local family
Dolnapolyana; plain contradiction.
- A, 13 npcs (Evpraksia Verkhogorodskaya): Came by road on a posting, not long ago.
- B, 13 npcs, same card: Heads an old family whose name still opens doors here.
- She is the local lord's household, whose claim is "the land and the old duties owed on it", yet she arrived lately on a posting. Another of her lines has fewer people each year waiting for the family's word.

## 83. carpenter made the lady's career
Dolnapolyana; does not fit together.
- A, 14 relationships (MENTOR AND SUCCESSOR): Iosif made Evpraksia Verkhogorodskaya's career, and she rarely says so.
- B, 14 relationships, line above; 13 npcs: "Came by road on a posting, not long ago.": the carpenter | the lady
- A village carpenter of an old local family cannot have made the career of a boyarina by birth who came here lately. Neither can succeed the other. The record has her in her early twenties.

## 105. newcomer who has embezzled three years
Ksad Beles (sl-town-1); does not fit together.
- A, 13 npcs (Berhan Zamada daughter of Gabra Iyasus): Arrived by road not long ago, for a fresh start.
- B, 13 npcs (same card): SECRET: Has embezzled for three years from the place they run.
- She came 'not long ago', yet has run the watch for at least three years. The tavern keeper also owes her a debt 'from before either of them held their present position'. The record makes it worse: she is in her 'early twenties'.

## 106. in-laws who share one father's name
Ksad Beles (sl-town-1); does not fit together.
- A, 14 relationships: Walatta Dengel daughter of Gabra Iyasus married into Berhan Zamada daughter of Gabra Iyasus's family. Berhan Zamada daughter of Gabra Iyasus opposed the match and still calls Walatta Dengel daughter of Gabra Iyasus by surname.
- B, record: npcs[].physical.age, culturalNotes: physical.age: Walatta Dengel daughter of Gabra Iyasus 'late fifties'; Berhan Zamada daughter of Gabra Iyasus 'early twenties'; culturalNotes: 'a person is known by the father's name'
- Both are 'daughter of Gabra Iyasus', so they read as sisters, not in-laws, and people named by their father have no surname to be called by. By the record's ages, Berhan opposed the marriage of a woman some 35 years older, whose child is now of an age to marry.

## 107. patron far younger than her protege
Ksad Beles (sl-town-1); plain contradiction.
- A, 14 relationships: When Berhan Zamada daughter of Bakuera Seyon was starting out and had no friends, Madhin Zamada daughter of Tawalda Madhen paid the fees, settled the debts and found the first work.
- B, record: npcs[].physical.age: physical.age: Madhin Zamada daughter of Tawalda Madhen 'late twenties'; Berhan Zamada daughter of Bakuera Seyon 'late forties'
- When the wizard was starting out, the gang boss was a small child or not yet born. By the pages alone it also jars: the wizard was 'Born and raised here' and the boss came by road later. The boss is likewise said to have arranged the rise of the granary keeper, who is in his 'mid-forties'.

## 108. children older than their named father
Ksad Beles (sl-town-1); does not fit together.
- A, 13 npcs: Masqal Kebra daughter of Gabra SelusStablemasterStable district | third of the Merchants
- B, 13 npcs; record physical.age: Gabra Selus 'mid-twenties', Masqal Kebra 'late twenties', Marqos son of Gabra Selus 'early thirties': Gabra SelusMaster MillerMills | second of the Gentry
- In a place where people carry the father's name, a reader takes the living miller for the father of the stablemaster and the scribe, yet he is younger than both. The same happens with Gabra Masih ('mid-twenties') and Walatta Dengel daughter of Gabra Masih ('early forties'). No page says they are unrelated.

## 109. never asked a favour, already asked one
Ksad Beles (sl-town-1); does not fit together.
- A, 14 relationships: Abreham son of Matewos has never been asked for anything in return.
- B, 14 relationships (the next line): Ermyas son of Gabra Krestos has asked Abreham son of Matewos to speak up for someone else, as Ermyas once spoke up for the apothecary.
- Read one after the other, the favour has never been called in and has been called in. The second is meant as the new turn, but nothing such as 'until now' says so.

## 110. gang boss with a vote
Ksad Beles (sl-town-1); does not fit together.
- A, 14 relationships: Samuel son of Aron needs Madhin Zamada daughter of Tawalda Madhen's vote next week. Madhin Zamada daughter of Tawalda Madhen has named a new price for it.
- B, 09 power: Criminal network operating in shadows; it keeps out of the law's sight and takes what it can from illicit trade.
- The boss of a street gang has no seat on a council filled by guildmasters, so there is no vote for the priest to need. The open contest over 'Who is to host an important visitor' between the gang and the priests also supposes a public standing the gang does not have.

## 111. priest offered the tanner's post
Ksad Beles (sl-town-1); does not fit together.
- A, 14 relationships: Samuel son of Aron has been offered Zara Buruk's post by people who want the tanner gone.
- B, 13 npcs: Samuel son of AronSenior PriestShrines | first of Religion
- The head of the faith, first of the second strongest power, is offered a job tanning hides. The line suits two office holders, not a priest and a craftsman who owns his trade.

## 112. butcher embezzling civic funds
Ksad Beles (sl-town-1); does not fit together.
- A, 13 npcs (Takla Hawaryat son of Awsabyos): SECRET: Has been embezzling civic funds to pay a debt of their own, owed to the same creditors.
- B, 13 npcs: Takla Hawaryat son of AwsabyosButcherButchers | member of the Artisans
- A butcher with no office holds no civic funds to embezzle, and nothing says how he reaches them. The tailor has the same trouble: he expects 'a default they will have to answer for', though he answers for no public money. Both secrets belong to an official.

## 113. commercial secret belonging to Religion
Ksad Beles (sl-town-1); reads wrongly by itself.
- A, 13 npcs (Masqal Kebra daughter of Gabra Selus): SECRET: Sold commercial information that Religion considers confidential to a foreign merchant house, to cover an interest payment.
- B, 13 npcs: Masqal Kebra daughter of Gabra SelusStablemasterStable district | third of the Merchants
- A stablemaster of the Merchants has no trade secrets of the priests to sell, and the priests keep none on any page. The Merchants seem to be meant. The record has the same words, so the wrong power was filled in when it was made.

## 114. a spirit nothing else mentions
Ksad Beles (sl-town-1); reads wrongly by itself.
- A, 13 npcs (Gabra Krestos son of Zara Buruk): WANTS: Bring the spirit the one gift it asked for, and ask for nothing more.
- B, 13 npcs: Gabra Krestos son of Zara BurukGranary KeeperTown granary | member of the Artisans
- 'The spirit' is named as if already known, but no page or record field has one: not faith, magic, the ancient grove, history or rumour. The game master cannot tell what the granary keeper wants.

## 115. trader's hook on someone who trades nothing
Ksad Beles (sl-town-1); does not fit together.
- A, 04 plot_hooks (Gabra Masqal son of Awsabyos): A new trader keeps undercutting them, and nobody can say where the money for it comes from.
- B, 13 npcs: Gabra Masqal son of AwsabyosAgentThe Creditors | first of the Creditors
- The creditor's agent sells nothing, so no trader can undercut him. The same fault is on other hooks: the innkeeper has 'Two buyers' coming 'to collect the same order', the stablemaster has a shipment 'in their warehouse', and the carriers' master has a 'master craftsman'.

## 117. wholly false rumour called half right
Ksad Beles (sl-town-1); reads wrongly by itself.
- A, 18 rumors: Half right. The debt profits Organized Crime and costs the Artisans.
- B, 18 rumors: The debt has been a good season for the Artisans, they say.
- The rumour makes one claim, that the Artisans profit, and the answer says they lose. That is false, not half right. The rumour about the Merchants has the same verdict and the same fault. The record bears out the loss (stress.cast.stakes: Artisans 'loses', Merchants 'loses').

## 130. debt denied that another page records
sl-town-2; does not fit together.
- A, 18 rumors, off the record, on "Onesimus son of Erastus has a debt and has been hiding from it.": Half right. It runs the other way: Pedia owes Onesimus son of Erastus.
- B, 14 relationships: Albucius Vindex has written down what Onesimus son of Erastus owes and left a sealed copy with a third party.
- The truth note tells the game master that Onesimus is owed, not owing, but he also owes Albucius Vindex and it is written down. The record holds both ties (tie_npc_craft_guilds_5_15, tie_npc_cobbler_s_guild), so the note corrects a rumour that is really true.

## 149. innkeeper and cobbler trained together
sl-town-2; does not fit together.
- A, 14 relationships: Homonoea daughter of Auctus and Onesimus son of Erastus trained together and have competed ever since.
- B, 14 relationships (the line above it): the innkeeper | the cobbler
- They have different trades, no shared training is named, and they are called professional rivals for one post. The record bears out the separate trades (Inn, Cobbler's guild). Their ages are early twenties and early thirties, so this is not the known age slip.

## 150. cobbler offered the master smith's post
sl-town-2; does not fit together.
- A, 14 relationships: Onesimus son of Erastus has been offered Prima daughter of Zmaragdus's post by people who want her gone.
- B, 14 relationships (the same tie): the master smith | the cobbler
- Her only post in the record is Smith-Master of the blacksmiths, which a shoemaker cannot fill. Only her unlisted lead of the Artisans could make sense of it, and the line does not say so.

## 157. ruler and magistrate bid for contracts
Tudun Tsamiya; reads wrongly by itself.
- A, 14 relationships: Haruna son of Sabo and Altine daughter of Isa bid for the same contracts, and each keeps count of what the other wins.
- B, 13 npcs (Haruna son of Sabo, Wakili; Altine daughter of Isa is Justice at the Courthouse): Holds the seat, and leaves judging to the court.
- This is a tradesmen's rivalry given to the head of the hall and the magistrate, who hold offices and have no trade to bid for work with. Nothing in the record gives either a business.

## 168. father in his early twenties, marriageable child
Tudun Tsamiya; plain contradiction.
- A, 14 relationships: Danjuma son of Bako's child wants to marry into Altine daughter of Danasabe's household. Neither parent has given an answer.
- B, record (no page shows the age): npcs[name 'Danjuma son of Bako'].physical.age = "early twenties"
- A man in his early twenties cannot have a child old enough to ask to marry. The tie takes no account of his age.

## 169. retired adventurer in his early twenties
Tudun Tsamiya; does not fit together.
- A, record (no page shows it): npcs[name 'Gajere son of Danjuma'].presentation.impression = "A retired adventurer, friendly and full of stories about the old days."
- B, record (no page shows it): npcs[name 'Gajere son of Danjuma'].physical.age = "early twenties"
- The Chartermaster of the region's chief hall is retired and full of the old days at about twenty-two. Page 13 also has him coming to the town for work 'years ago'. The two facts sit in the same person's record.

## 170. mentor and successor, both in their seventies
Tudun Tsamiya; does not fit together.
- A, 13 npcs (Mariamma daughter of Umaru, Master Wright): MENTOR AND SUCCESSOR: Hauwa daughter of Danasabe
- B, record; the trades, master carpenter and gaoler, are on 14 relationships: npcs[name 'Mariamma daughter of Umaru'].physical.age = "seventies"; npcs[name 'Hauwa daughter of Danasabe'].physical.age = "seventies"
- The successor is as old as the mentor, and a gaoler does not succeed a carpenter. Neither age nor work supports the name of the tie.

## 171. childhood betrothal hangs over an old married man
Tudun Tsamiya; does not fit together.
- A, 04 plot_hooks (Sabo son of Danlami): A promise of marriage made for them as a child has been remembered by the other family.
- B, 13 npcs (Sabo son of Danlami; record physical.age = "early sixties"): Married to Hasana daughter of Danasabe.
- The hook supposes someone young and free to marry. He is in his early sixties and married to the Granary Keeper, second of the Officials, whom the hook never mentions.

## 172. rumour's truth is a debt, tie is blackmail
Tudun Tsamiya; does not fit together.
- A, 18 rumors (Off the record): Half right. It runs the other way: Barau son of Abubakar owes Maitama son of Sabo.
- B, 14 relationships (HELD OVER THEM; 09 has 'held over them: a secret'): Maitama son of Sabo holds letters Barau son of Abubakar wrote years ago, in the post's master's own hand.
- The off-the-record answer should be the truth, but no page has Barau owing money: he is held by letters. The record files the tie as type 'debtor_creditor' under archetypeKey 'handler_leverage_secret', and the rumour read only the type. The rumour also gives no direction for 'the other way' to reverse.

## 175. workshop hook given to a storekeeper
Tudun Tsamiya; does not fit together.
- A, 04 plot_hooks (Hauwa daughter of Abubakar): Someone is paying their workers to say what is made and who it is for.
- B, 05 institutions (Merchant warehouses, her house): Warehouses where traders keep stock awaiting sale, shipment, or seasonal release.
- Nothing is made in her warehouses, so there is nothing for the workers to tell. The hook belongs to a maker.

## 192. fresh fish on ice at a salt-fish market
sl-city-1 Kholbookhongor; does not fit together.
- A, NPCs, Sochigel of Khamarairag (secret): Sells yesterday's fish as this morning's, washed and packed in fresh ice, and has made people sick more than once.
- B, Institutions, Fish market: Salted, smoked and dried fish come in by cart whenever fish can be had, sold by weight and inspected for rot.
- The market sells only preserved fish carted in, so there is no morning's catch to fake. The record bears out the second (fish bought in; the only service is Preserved fish). The secret does not contradict an official claim about her; it supposes goods the market does not have.

## 196. debt of gratitude confirmed as money owed
sl-city-1 Kholbookhongor; plain contradiction.
- A, Rumours (Off the record: 'True. Batu of the Jadaran owes Kokochin daughter of Jelme.'): Kokochin daughter of Jelme has a hold on Batu of the Jadaran because of money owed.
- B, Relationships: Kokochin daughter of Jelme nursed Batu of the Jadaran through a winter fever when no one else would come, and he still feels in debt.
- The game master's own note calls the money rumour True, but the tie is gratitude for nursing and no coin is owed. The record bears out the nursing. The verdict should be 'half right'.

## 197. toll-keeper with a judgement to give
sl-city-1 Kholbookhongor; does not fit together.
- A, Plot hooks, Wershi son of Temur: Qachiun of Arkum repeated to them, word for word, a judgement they have not yet given.
- B, Institutions, Toll bridge (Toll-Keeper Wershi son of Temur): The keeper collects passage fees and performs basic maintenance. It is small money, but steady.
- Wershi son of Temur collects bridge tolls and gives no judgements; the hook belongs to a magistrate, and the city has one. The record bears out the toll-keeper (role 'the toll-keeper', filed under government).

## 198. judge, toll-keeper and butcher fighting over clients
sl-city-1 Kholbookhongor; does not fit together.
- A, Relationships: Every client Wershi son of Temur wins is one that Al-Altan of the Olqunu'ud has lost. They keep a polite distance.
- B, NPCs: Al-Altan of the Olqunu'udChief MagistrateJudges' courts | second of the Artisans
- A bridge toll-keeper and the chief magistrate have no clients to take from each other. The butcher's tie repeats it: 'Al-Altan of the Olqunu'ud has been telling clients that Toqiyatai daughter of Bayan's work is slipping.' The record's roles bear out the judge.

## 199. head of the city offered a theatre manager's job
sl-city-1 Kholbookhongor; does not fit together.
- A, Relationships: Subetei son of Berke has been offered Nomoqan of the Aruqai's post by people who want the theatre manager gone.
- B, Power: RULER: / Subetei son of Berke, Yeke Jarghuchi
- The man who holds the seat of a city would not be offered the running of a playhouse. His own plot hook also treats him as a small shopkeeper ('Half the street bought on credit through a hard season'). The record bears out the ruler (first of the Artisans, who hold the seat).

## 202. mentor younger than the man he raised
sl-city-1 Kholbookhongor; does not fit together.
- A, Relationships (Mentor and successor): Nobody else would vouch for Subetei son of Berke. Timetei of the Harigan did, and that is how Subetei son of Berke got a first post.
- B, the record, npcs[].physical.age: Timetei of the Harigan physical.age: mid-twenties; Subetei son of Berke physical.age: early thirties
- The mentor is five to ten years younger than the pupil and would have been a boy, or barely grown, when he vouched for that first post. The record's ages make the tie run the wrong way.

## 203. a dragon that is nowhere else
sl-city-1 Kholbookhongor; does not fit together.
- A, NPCs, Toqiyatai daughter of Bayan (wants): Find the thing the dragon sent them to find, and tell no one why.
- B, Defence, Beasts and monsters: Very little reaches Kholbookhongor out of the wild country, because its defences can be seen from a long way off.
- 'The dragon' is named as a known thing, but no dragon stands in the crisis, history, threats, powers, rumours or anywhere else in the record. The butcher's own family has been here for generations. The game master has nothing to hang the want on.

## 209. this morning's fish where only cured fish comes
May Golgol (sl-city-2); plain contradiction.
- A, 13 npcs (Seble Maryam daughter of Kiros): SECRET: Sells yesterday's fish as this morning's, washed and packed in fresh ice, and has made people sick more than once.
- B, 05 institutions (Fish market): A covered fish market under the market wardens. Salted, smoked and dried fish come in by cart whenever fish can be had, sold by weight and inspected for rot.
- The secret needs a daily fresh catch; the market's only fish is preserved and carted in, and fish is on the import list. The record bears out the cart (fish 'bought', hasPort false).

## 210. a rower where there is no water
May Golgol (sl-city-2); does not fit together.
- A, 18 rumors: A rower at the fish market tells it.
- B, 07 economics: Fact of the record: compound.inst.hasPort is false, terrain is Plains, tradeAccess is road; on the page: "Trade route: / Road"
- The place has no port, no boats and no fishing water, and its fish comes by cart, so there is no rower for the players to find.

## 218. hook about a spouse her card lacks
May Golgol (sl-city-2); does not fit together.
- A, 04 plot_hooks (Del Debaba daughter of Tsaga Zaab): Their spouse has been paying someone every month for years.
- B, 13 npcs: Del Debaba daughter of Tsaga ZaabBeastmasterBeast trainers | member of the Merchants / Arrived by road years ago, to leave trouble behind. / FLAW: manipulative
- Other cards say 'Married.' or name the spouse where there is one; hers says nothing. The hook hangs on a husband nobody can find, and the record holds none.

## 222. young adviser who has seen it all before
May Golgol (sl-city-2); does not fit together.
- A, 14 relationships: Zara Seyon has seen most of Desta daughter of Bekele's troubles before, in other people, and says how they ended.
- B, record, npcs: Fact of the record: npcs[Zara Seyon].physical.age 'late twenties'; npcs[Desta daughter of Bekele].physical.age 'early sixties'
- The one with a lifetime's experience is some thirty-five years the younger. Told the other way round it would hold.

## 223. shared calling between two different trades
May Golgol (sl-city-2); does not fit together.
- A, 14 relationships (Shared calling): If a job is beyond Gabra Amlak son of Walda Gaber's skill, he names Walatta Giyorgis daughter of Tasfa Hawaryat, and she names him in turn.
- B, 13 npcs: Walatta Giyorgis daughter of Tasfa HawaryatMaster of GranariesCity granaries | third of the Artisans
- The head of the craft guilds and the keeper of the grain stores do not do the same work, so neither can pass a job to the other. This tie is also the 'Notable connection' on the overview.

## 227. bowyer lost a finger, record a hand
May Golgol (sl-city-2); does not fit together.
- A, 13 npcs (Gabra Maryam son of Samuel): SECRET: Lost a finger and much of their skill to a drunken accident, and an apprentice has made the good bows ever since.
- B, record, npcs: Fact of the record: npcs[Gabra Maryam son of Samuel].physical.feature 'a false hand, very well made'
- A bowyer with a false hand has lost more than a finger, and nobody would need the secret to know he cannot make fine bows. The pages I read do not print the feature; it bites wherever a card shows a person's looks.

## 235. pawnbroker cleared, yet in the ring
Batn al-Qasab; plain contradiction.
- A, 18 rumors (Off the record): Half right. It is the whisper market; nothing ties the pawnbroker to the crime.
- B, 09 power (Who answers to whom, under Organized Crime); also 13 npcs: "member of Organized Crime": through Afrah al-Arja, the pawnbroker (Pawnbroker)
- This is the clerk's own true answer, not the rumour, and it is wrong. The record makes Afrah a member of Organized Crime and the handler who holds the master furrier's debt, and the Pawnbroker backs Organized Crime on page 05.

## 236. commander held by debt or secret
Batn al-Qasab; does not fit together.
- A, 18 rumors (Off the record): True. Khawla al-Ammariyya owes Yaish al-Judhami.
- B, 09 power; also 14 relationships: "Yaish al-Judhami knows something about Khawla al-Ammariyya that would end her standing here, so he has never had to threaten.": Khawla al-Ammariyya, the garrison commander (Garrisons) | brings protection and decisions | held over them: a secret
- The rumour page confirms a debt she is hiding from; every other page says he holds a secret, not a debt. The record's tie has type debtor_creditor but archetype handler_leverage_secret, so the secret is right and the rumour read the type.

## 245. fresh fish where only salt sells
Batn al-Qasab; does not fit together.
- A, 13 npcs (Rabia bint Jarir, secret): Sells yesterday's fish as this morning's, washed and packed in fresh ice, and has made people sick more than once.
- B, 05 institutions (Fish market); its services are "Preserved fish, Wholesale trade": The market wardens keep a roofed fish market where, whenever fish can be had, carted barrels of salt fish are weighed out and inspected before sale.
- The secret needs a morning catch; this road city sells only carted salt fish. The record bears out the salt fish: road access, no port, fish marked "bought".

## 252. new here, indebted here years ago
Batn al-Qasab; does not fit together.
- A, 14 relationships: Years ago Fawz al-Nahriyya did Talib ibn Juda a favour too large to repay, and he has been paying it back in small ways ever since.
- B, 13 npcs (Talib ibn Juda): Arrived by road not long ago, on a posting.
- Fawz is "Of an old family here" and Talib has only just come, so there were no years in which to repay her. By the record he is also only in his early twenties.

## 253. newcomer priest raised the local smuggler
Batn al-Qasab; does not fit together.
- A, 14 relationships: Muhammad al-Walidi taught Arib al-Labidiyya everything, including how to get the better of him.
- B, 13 npcs (Muhammad al-Walidi); Arib's card: "Born and raised here.": Arrived by road not long ago, for work.
- A chief priest who came lately cannot have been the lifelong teacher of a woman born and raised here. She heads the smuggling network and is in her late thirties by the record, against his mid-forties.

## 254. too young for the family match
Batn al-Qasab; does not fit together.
- A, 14 relationships: Afiya bint Bashshar's child wants to marry into Inan bint Abbad's household. Neither parent has given an answer.
- B, record, npcs[].physical.age (no page prints it); also 14 relationships: "Inan bint Abbad opposed the match": the record: Inan bint Abbad, physical.age "mid-twenties"; Afiya bint Bashshar, physical.age "early forties"
- Afiya's child is of an age to marry, so if it is a child of that marriage, Inan was a small child when she "opposed the match". She is also spoken of as a parent on the other side of a wedding in her mid-twenties.

## 256. never asked, and just asked
Batn al-Qasab; plain contradiction.
- A, 14 relationships: Amra al-Labidiyya has never been asked for anything in return.
- B, 14 relationships (the next line): Ilham al-Asimiyya has asked Amra al-Labidiyya to speak up for someone else, as the master smith once spoke up for the senior craft-guild master.
- The debt has never been called in, and in the next sentence it is. Other ties of this kind turn with "at last" or "for the first time"; this one does not.

## 257. one judge under two titles
Batn al-Qasab; reads wrongly by itself.
- A, 14 relationships: Fawz al-Nahriyya has found out about a precaution that Umm Adi Layal took against the chief magistrate and meant to keep from the chief magistrate.
- B, 14 relationships (the heading of the same tie); 13 npcs: "Chief Justice": the woodcarver | the chief judge
- The sentence reads as if the chief magistrate were a third person; it is Fawz herself. The record's title is "the chief magistrate", and the page renames her "chief judge" everywhere but in this sentence.

## 258. assassin and brothel-keeper, same work
Batn al-Qasab; does not fit together.
- A, 14 relationships: Rashida al-Sulamiyya and Safwan al-Thaghri do the same work and have never undercut each other. Each sends the other what they cannot take on themselves.
- B, 05 institutions (Assassins' guild, Rashida); Safwan's house is the Pleasure quarter, "Large organized prostitution quarter.": Killing for hire, arranged through go-betweens. Nobody in office admits that it exists.
- The tie supposes one shared trade where there are two unlike ones. The same kind of slip on page 14: the senior priest "wants Zubiya bint Bulqasim's position" (she is the pit boss) and has "clients"; a weaver and the academy's chancellor compete for one post; the network's spider is offered the master baker's post.

## 259. bearded midwife
Batn al-Qasab; reads wrongly by itself.
- A, record, npcs[].gender (page 14: "the midwife"): the record: Afiya bint Bashshar, the midwife, gender "female"
- B, record, npcs[].physical.feature (not printed on the pages I was given): the record: physical.feature "a full beard, very neatly trimmed"
- The feature seems to be drawn without regard to the person's sex. It would show wherever the look of a person is printed.

## 261. midwife and carpenter trained together, one post
Mossgate; does not fit together.
- A, 13-relationships: Josefine Fleischhauer and Ansa Schnitter trained together and have competed ever since.
- B, 13-relationships (same entry): the midwife | the master carpenter
- The next line says "Only Josefine Fleischhauer or Ansa Schnitter can fill the post that opens at midsummer." No training and no post suits both a midwife and a carpenter. Their ages agree (both mid-fifties), so this is the trade, not the known age slip. The record's roles are right; the tie text assumes one trade.

## 262. pawnbroker and salt master share clients
Mossgate; does not fit together.
- A, 13-relationships: Every client Nordewin Hecht wins is one that Osterhild Sonntag has lost. They keep a polite distance.
- B, 04-institutions (Salt works, Osterhild Sonntag): Broad evaporation pans, where salt is won from brine whenever brine can be had.
- A pawnshop and a salt works do not compete for the same clients. The same family of tie text gives the watch captain "clients" ("Autberta Brandt has been telling clients that Mergardis Sigewin's work is slipping") and has the cobbler send "difficult cases" to the shipwright.

## 278. hook about a shrine that is not there
Mossgate; does not fit together.
- A, 03-plot_hooks (Meithildis Hartmanns): The shrine has been sealed since someone began leaving offerings there that should not be possible.
- B, 04-institutions (Small hospital, her workplace): Care for the sick poor. Usually kept by the faith.
- Meithildis keeps the hospital. No shrine is named anywhere in the town's institutions, and the only other shrine mentioned is a rival one elsewhere.

## 280. early twenties, posted here years ago
Mossgate; does not fit together.
- A, 12-npcs (Mergardis Sigewin, Master of the Harbour): Arrived by sea years ago, on a posting.
- B, record.json, npcs[].physical.age (the page does not show the age): record: Mergardis Sigewin, physical.age "early twenties"
- She would have been posted to a harbour office as a child or a young teenager, and she is already its master.

## 291. chief magistrate wants the glassmaker's position
Black Crag; does not fit together.
- A, 13-relationships: Ellanswind Munsterfelder wants Tobias Grunbrunner's position, and he would like her good name.
- B, 13-relationships (same entry): the chief magistrate | the glassmaker
- A chief magistrate in her mid-sixties has no use for a young glazier's post. The entry goes on to speak of the "clients" they share. The tie text assumes one trade.

## 292. quarrel older than anyone recalls, party aged twenty-odd
Black Crag; does not fit together.
- A, 13-relationships: The quarrel between Engilger Schuster and Gertrud Hofer is so old that nobody else remembers how it began.
- B, record.json, npcs[].physical.age (the page does not show the age): record: Engilger Schuster, physical.age "early twenties" (Gertrud Hofer "late forties")
- A quarrel with a man in his early twenties can be a few years old at most, so half the city would remember it.

## 293. half-siblings some forty-five years apart
Black Crag; does not fit together.
- A, 13-relationships: Richar Becherer is Merehilt Osterhausener's half-sibling, and the two were left out of the same will.
- B, record.json, npcs[].physical.age (the page does not show the age): record: Merehilt Osterhausener, physical.age "early twenties"; Richar Becherer, physical.age "late sixties"
- A gap of about forty-five years between half-siblings is barely possible, and only through a very old father. She also came by road years ago while he is "Local born".

## 294. child would marry into own family
Black Crag; does not fit together.
- A, 13-relationships: Frieda Krause's child wants to marry into Richar Becherer's household. Neither parent has given an answer.
- B, 13-relationships (same entry): Frieda Krause married into Richar Becherer's family. Richar Becherer opposed the match and still calls Frieda Krause by surname.
- Frieda already belongs to that family by marriage, so her child would be marrying kin. Her card in the NPCs page also shows no marriage, though other cards say Married or Widowed.

## 300. rumour corrected for a thing not said
Black Crag; reads wrongly by itself.
- A, 17-rumors (Off the record): Half right. It runs the other way: Daganolt Bottcher owes Hunolt Leupold.
- B, 17-rumors: Ask Daganolt Bottcher about Hunolt Leupold and you will hear about a debt.
- The rumour never says who owes whom, so there is no direction for the correction to reverse. The debt itself is right in the record.
