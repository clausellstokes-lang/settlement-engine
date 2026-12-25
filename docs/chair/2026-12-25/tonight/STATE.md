# TONIGHT: the state of the lane

Lane: lane/tonight-2026-12-25, from lane/coherence-2026-12-24, joined again at e604dbd5 (the base every comparison below is held
against). The chair's order stands in place of a packet. No pull request, ever.

## 1. What stands

- The composer. src/domain/summary/tonightSheet.js: composeTonightSheet(settlement, { audience: 'owner' }) is the maker's
  own sheet: crises, tensions with sides, the pressure sentence; up to eight people, each with a reason; food, defence, safety;
  up to eight hooks. Any other audience, none, or a veiled copy (veilGroupingsOf) gets the page as it was.
- src/domain/summary/tonightPressing.js (new): the tensions, the first person of each power a side names, whoever the pressure
  sentence names, the record's ties, all reason sentences in TONIGHT_REASONS. src/domain/summary/foodStoresWords.js (new):
  foodStoresWords moved whole out of tonightSheet.js to avoid an import cycle, and re-exported there.
- The printers: components/TonightSheet.jsx (callers TableView.jsx and session/SessionMode.jsx), pdf/sections/TonightAtTheTable.jsx
  (SettlementPDF.jsx hands it the variant's audience), foundry/journalPages.js (tonightPage and crisisJournalPage).
- The three other readers read the maker's page: domain/coherence/crisisFactFindings.js, scripts/audit/soak-review/renderHarness.mjs,
  scripts/census/sameness-census.render.census.jsx.
- Tests: tests/domain/tonightPressing.test.js (26) and tests/components/tonightPressesWhole.test.jsx (4), both new, their settlements
  born as the Forge button makes them, but two under the older law;
  tests/components/lookPanelsSession.test.jsx and tonightSheetOnce.test.jsx set to the new truth, the reason in a line.

## 2. How to run the proof again (from the root of the checkout)

- node docs/chair/2026-12-25/tonight/proof.mjs 0 3 130 (and 1 3 130, 2 3 130, side by side, about a minute; one JSON line each)
- node docs/chair/2026-12-25/tonight/proof.mjs sheets a:town b:village:famine c:city:famine,under_siege d:city::rolled (whole sheets)
- node docs/chair/2026-12-25/tonight/pages.mjs OUTDIR a:town b:city:famine (the PDF chapter, one file a settlement)

EVERY SETTLEMENT OF THE PROOF IS BORN AS THE FORGE BUTTON MAKES IT (the chair's word, 2026-12-25): loadGenerationLawPayloads() once, then
birthConfig() round the form's config; half with the priorities rolled. The first proof (329 settlements) was born bare, under the older law of
government; its figures are struck.

390 settlements of all six sizes, a third under one or two forced crises: crises on the page 284 of 284, every kind at least 12 times;
tensions with their sides 670 of 670; crime waves 49, 40 of them in towns, cities and metropolises; safety as the Overview says it 390 of
390; reasons true by the record 2210 of 2210 people; nobody twice, no empty label, 3082 hooks and none twice; none unborn.
Read whole by eye: 31 sheets, 15 of them crime waves. The PDF of five places looked at as pictures: nobody cut, no column over another.
100 more chapters counted: two pages at most, but 3 of the 60 with two crises or more, where the notes box alone goes over.

WHAT THE REAL BIRTHS SHOWED THAT THE OLD ONES HID, and what was cured:
1. The criminals are a power of their own (Organized Crime), with a first person: "the criminal network" stands for lone people in 3 places
   out of 390. So the page names who leads the crime, even where that is the acting mayor (tonight-proof-339).
2. A cleric who rules wears the ruler's title over their own office, and a lesser cleric was called the senior one. Now the ruler is both.
3. A crisis brings its own people (a creditor's agent, a new preacher, an investigator, a bloc's speaker): "Has a say in" is said 144 times.
4. One person is cast in two crises: the page told the lesser part ("Profits from the siege" of the one behind the succession crisis). It
   tells the part a crisis's own first line may name.
5. The pressure sentence points back at a tie ("has asked for those reasons at last"): the tie now stands under the person and explains it.
6. One of no office and no house printed "()" in the journal. No more.
7. The print left a page half empty where a block fitted and the space under it did not. The space is the block's own now.
The sides (data/tensionSideMeanings.js) hold under the grid: every side that is a power, or that the table opens to a name, found its first
person, but where the settlement has two merchant powers (rule 0: nobody is named) or a small place names nobody of the faith.

DOES THE PAGE SAY, OF A CRIME WAVE: who is behind it: yes, the one who leads Organized Crime, and their people by tie. Who would end it: yes,
the Military's or the garrison's first person as the other side, and the watch commander or the prison warden by their own wants
("bring X in before the season is out"). Who suffers: only in the hooks (the household robbed, the carter), as the record holds no person
who does; nobody is guessed. The page does not say that the leader ordered it: the record does not, and one hook hints at another hand.

## 3. The gates and the walkers, here and over the base

Every comparison is by the names of the failing tests, this lane against e604dbd5 in a second checkout.
At the final code of the source and the tests (76a719a4), every file again. NONE IS RED ONLY HERE:
- tests/lint, all 250 files but the one the order forbids: 108 tests red here, 109 there.
  - registered in this lane, each with its reason: noLegacyFactionReaders (a tension's sides), samenessHideable (the page reads the sides
    table's keys and prints none of its words; any other importer still reds), presumedThings (two reasons, two moved lines, ten list reads).
  - red on the base too and moved a little by this lane, for the next refreeze, which is the chair's: tuningRegister (PRESSING_COUNT beside
    HOOK_COUNT, its growth row now cites 29fbb001; WANT_MAX_WORDS lost one importer) and sovereigntyLightingContract (two more test files).
- tests/pdf, tests/copy, tests/architecture, 186 files: 19 red, the same 19 there. restoredSubsections is set to the new truth: it said a
  tension prints once in an export; the order puts it on Tonight as well.
- 80 named files that read the sheet, the crisis page, the stores or the journal (78 of them on the base): 20 red, the same 20 there
  (historyTab 1, crisisStoppedRows 3, tollNamePrintedEverywhere 5, crisisRenameCascade 2, famineStoresOneRounding 1, settlementQuickGuide 1,
  storedTitleHonorific127 1, tailCrisisBatch2 2, tonightConcreteFirst 1, seatChainHolder 3).
- The type gates, as the push hook runs them: full config 167 errors, ceiling 167; domain-strict 1113, ceiling 1113. eslint: no error.

## 4. The breaker

(Its own settlements were born under the older law; its scripts were run again on real births, below. It has not read what was cured since.)
One fresh reader was given the diff and the order alone, and tried 480 settlements of its own, hand-made records, the program's own
kill, rename and import, 160 printed chapters and a fuzz of 2403 changed records. Cured since, each held by a test or by its own
script run again:
1. On a copy brought in from the Gallery this page says no more of a person than the copy itself does.
2. A power the maker renamed keeps its people on the page (58 of 60 lost them before the cure, 0 since).
3. Nobody dead, exiled, jailed or removed is voiced on the maker's page (554 of 554 before, 0 since).
4. Three crises print in three columns: 52 of 53 such chapters on two pages (one metropolis runs to three).
5. The senior cleric of a small place, whose card has no category, is found by the power of the faith.
6. A place kept for the seat or the cleric is given back once they stand.
7. A crisis's hook that says only a person's part and their power is not said again.
8. A name that is a common word too is no tie at the head of a sentence, after an article, or before another capital.
9. The force that keeps order is its house and its officers, not every trade with the word in it.
10. A tension with no sentence keeps its name and its sides; a cast part no vocabulary holds no longer throws; many long tensions run on
    to the next page in place of over one another.
The same reader looked once more at the cures, on 400 fresh settlements. It found and we cured: a midwife called the senior cleric once the
priest was dead (a cleric now, by office); a seat holder's or cleric's own tie not told; a hook dropped though its fact was said of
another crisis; an old save's renamed power without a kind. The reader's page: no line lost or gained against the base.
Known and left: with one name of a single word at the head of a sentence a true tie is not read (hand-made records only); three pages
still for some places with four crises (the base had more of them).

THE SAME SCRIPTS ON 480 REAL BIRTHS: nobody killed is voiced (561 of 561 left out), nobody is lost by a rename (645 renames of people and
powers), and
of 240 copies brought in no one is named by more than the copy's own words.

RULED BY THE CHAIR: the Overview's quarrels between powers stay where the Overview prints them, not under "What is urgent".
SEEN, NOT THIS LANE'S:
- The Crisis page can print one power twice in its stakes with two verdicts ("The Merchants lose", "The Merchants are split"). Not this
  lane's; the base does the same.

## 5. Decisions taken

1. Tensions are history.currentTensions, what the Overview prints as tensions. The Overview's "X against Y" quarrels
   (conflicts) are not among them; their hooks rank with the rest.
2. A side names a power by the power's own name, or by the table (data/tensionSideMeanings.js) where exactly one power of that kind
   stands. "The criminal network" with no criminal power on the roster is the strongest criminal person. Crowds and camps name nobody.
3. Names are matched whole and in their own letters: "the merchants" is not the power Merchants.
4. In a calm settlement the holder of the seat and the senior cleric keep two of the eight places, so nobody the old page
   voiced is lost. With a full cast of a crisis no place is kept.
5. The whole cast of a crisis is voiced, not three; each role has its sentence.
6. A want in life that ties a person is printed beside the nearer want, under the People page's own label.
7. A power is named in the reason as the person's own words name it ("the Noble Governorship").
8. The reader's page is unchanged: every audience but the maker's own is given the page as it was.
9. Two crises: the notes field has four lines in place of six; three or more: two lines, and the crises stand in three columns.
10. Whoever the pressure sentence names stands on the page, after the people of the sides. Their line is their tie (to the other one named,
   else to someone on the page), else a want, a secret or a hook that ties them, else the seat, else their own plot hook under its label;
   with none of these no line is printed (the chair's word). A tie of two is said once: the second "Has ties to" the first.
11. A tie's own sentence, where it names the other person, is the reason, and is not announced first ("Has a tie to X. X and Y ...").
12. A house whose name only says the office again is not printed ("the brewer", found at "Brewer").
13. Where the seat's holder is the senior cleric, one person stands for both. The holder of the seat and the senior cleric say their tie where they have one, and their place in the line under the name.
14. A person is named for the criminal network only by a card that is held whole.
15. The dead: the page's first line and the hooks are the old readers' own and can still speak of someone killed. Left as they were.

## 6. Every new sentence or label a reader sees

The chair has read these 32 and they stand, but number 25. No new sentence since.
All reasons are in one constant (src/domain/summary/tonightPressing.js :: TONIGHT_REASONS) and print under a person's office on the
table view, the session screen, the PDF chapter and the journal's page. {x} is a person, house or power; {it} the crisis or tension.
1. Takes the worst of {it}. (unchanged; the crisis page's own words)
2. Holds the key to {it}. (was: The outcome of {it} depends on them. The crisis page already says "holds the key")
3. Stands to gain from {it}. (was: Exploits {it}.)
4. Is behind {it}. (was: Is the instigator of {it}.)
5. {it} is aimed at them. (was: Is the target of {it}. The page's first line already says "is aimed at")
6. Leads the defence in {it}. (unchanged)
7. Would come to terms to end {it}. (was: Would come to terms in {it}.)
8. Passes on the occupier's orders. (unchanged)
9. Profits from {it}. (unchanged)
10. Works with those behind {it}. (was: Collaborates in {it}.)
11. Is blamed for {it}. (unchanged)
12. Could take either side in {it}. (unchanged)
13. Has a say in {it}. (was: Has a voice in {it}.)
14. Leads {x}, one side in {it}. (was: one side of)
15. Stands with {x}, one side in {it}. (was: one side of; now only the criminal network and the force that keeps order)
16. Is hiding something about {it}. (was: Keeps a secret of {it}.)
17. Has plans that involve {x}. (was: What they want concerns {x}.)
18. Has a secret to do with {x}. (was: Their secret concerns {x}.)
19. Has ties to {x}. (was: Has a tie to {x}. Printed only where the tie's own sentence does not name the other; else that sentence is the reason)
20. Has a plot hook to do with {x}. (was: Their plot hook concerns {x}.)
21. Holds the seat. (unchanged; the page's own label)
22. Is the senior cleric. (unchanged)
NEW: 23. Belongs to {x}, one side in {it}. (a member of that power who wants something of their own power; the first person of a power
who does not lead it) 24. Has hopes that involve {x}. (the tie is in a want in life) 25. STRUCK by the chair (Is named above.).
Labels: 26. Sides (under a tension). 27. Safety (what the players see first). 28. Plot hook: 29. Wants in life: (both under a
person). In a sentence: 30. the quarrel over heresy; 31. the tension, 32. the crisis (one of no known kind).

## 7. Three sheets, whole

(The middle dot between words is written | here.)

proof.mjs sheets tonight-proof-38:city:

    May Awlie (city)
    WHAT IS URGENT
      Claimed miracle: A claimed miracle is splitting the settlement: some would proclaim it and welcome the pilgrims it could bring, others call it a fraud that will bring nothing but strangers.
        Sides: Temple beneficiaries | Overwhelmed old residents | Sceptics who doubt the miracle
      Crime wave: Crime is rising faster than those in charge can answer it, and some talk of taking the law into their own hands.
        Sides: Military | Those who would take the law into their own hands | Organized Crime
      Tyranny: Whether one person is taking more power than anyone granted is the quarrel of the day, and every new rule is read as a step towards tyranny.
        Sides: Those who want a strong hand | Those who fear a tyrant in the making | Those who will serve whoever wins
      A third party has asked Abreham son of Takla Iyasus, quietly, whether Negus Bekele son of Tesfaye can be trusted. The answer took too long.
    PEOPLE TO VOICE
      Amata Giyorgis daughter of Tasfa Hawaryat (the watch commander | Professional city watch)
        Leads the Military, one side in the crime wave.
        Wants to do Anorewos son of Tansea Krestos a favour big enough to count against what is owed.
      Masqal Kebra daughter of Tasfu (the black marketeer | Black market)
        Leads Organized Crime, one side in the crime wave.
        Wants to get the black market through the season without borrowing.
      Negus Bekele son of Tesfaye (Negusa Nagast | Holds the seat)
        Abreham son of Takla Iyasus taught Negus Bekele son of Tesfaye everything, including how to get the better of the senior charter master.
        Wants to lure one capable person away from Organized Crime to work for the Nobility.
      Abreham son of Takla Iyasus (the senior charter master | Adventurers' guilds)
        Has ties to Negus Bekele son of Tesfaye.
        Wants to take one piece of business from Organized Crime and bring it to the Nobility.
      Seble Maryam daughter of Galawdewos (the pawnbroker)
        Has plans that involve Amata Giyorgis daughter of Tasfa Hawaryat.
        Wants to do Amata Giyorgis daughter of Tasfa Hawaryat one useful favour this season, unasked.
      Azmach Masqal Kebra daughter of Pawlos (the garrison commander | Garrison)
        Has plans that involve Masqal Kebra daughter of Tasfu.
        Wants to bring Masqal Kebra daughter of Tasfu of the black market in before the season is out.
      Rom Ganayala daughter of Abreham (the prison warden | Large prison)
        Has plans that involve Masqal Kebra daughter of Tasfu.
        Wants to find one person willing to speak against Masqal Kebra daughter of Tasfu, and keep them safe until they do.
      Anorewos son of Ermyas (the senior priest | Shrines)
        Is the senior cleric.
        Wants to collect what is owed to the houses of worship before the season is out.
    WHAT THE PLAYERS SEE FIRST
      Food: Pressured. Stores: a granary, about nine months of grain.
      Defence: City walls and gates, Garrison, Professional city watch, Adventurers' guilds.
      Safety: Moderate day to day; crime is rising faster than those in charge can answer it.
    PLOT HOOKS
      Claimed miracle
        The miracle can be explained mundanely, and the person who can explain it is being kept quiet.
        The pilgrim trade made one family rich enough to buy the office that authenticates relics.
        A rival shrine claims the relic is theirs, stolen, and has sent someone to recover it.
      Crime wave
        A household woke to find its door forced and nothing taken, and wants to know what the thieves were looking for.
        A boy who runs errands for half the place has started carrying more coin than any errand pays.
        A guard captain is on the payroll of the criminal network.
      Tyranny
        Someone close to authority is gathering powers no one granted, and keeps the papers that show it locked away.
        A household that spoke out against the new rules has had its goods seized on a pretext, and wants them back.

proof.mjs sheets tonight-proof-141:city:occupied,politically_fractured:rolled

    Enda Harmaz (city)
    ACTIVE CRISES
      Under occupation and politically fractured. The occupiers take what Enda Harmaz earns, and the people who once shared in it now fill someone else's purse. In the occupation, the occupier's orders come through Asmeret daughter of Abebe; in the split between the powers, Madhin Zamada daughter of Zara Seyon is stirring it.
    WHAT IS URGENT
      Resource scarcity: The occupiers are fed from local stores, so the food has to stretch about a fifth further than before.
        Sides: Those hoarding what they can | Those who cannot pay the prices | Those who would fix a fair price
      Crime wave: Crime is rising faster than those in charge can answer it, and some talk of taking the law into their own hands.
        Sides: Military | Those who would take the law into their own hands | Organized Crime
      The occupation of Enda Harmaz has lasted long enough to split it: some families now work with the occupiers and some hide the people who fight them, often on the same street.
    PEOPLE TO VOICE
      Asmeret daughter of Abebe (Shum | Mayor and council | Holds the seat)
        Passes on the occupier's orders.
        Wants to learn who is working against the occupation before they find more friends here.
      Berhan Zamada daughter of Ermyas (the mine captain | Mine)
        Works with those behind the occupation.
        Wants to do exactly what Rom Ganayala daughter of Marqos asks this season, and give no cause for complaint.
      Madhin Zamada daughter of Zara Seyon (the network's head | Smuggling network)
        Is behind the split between the powers.
        Wants to learn exactly what Organized Crime and the Military have agreed in private, and who agreed it.
      Anorewos son of Takla Maryam (the bloc's speaker)
        Has a say in the split between the powers.
        Wants to be treated as an equal by whoever ends up in the seat.
      Bilen Saba daughter of Endreyas (the castellan | Citadel)
        Leads the Military, one side in the crime wave.
        Wants to find out where Berhan Zamada daughter of Ermyas's money comes from.
      Anorewos son of Estifanos (the senior guild master | Merchant guilds)
        Is hiding something about the occupation.
        Secret: Their position under the occupation exists because they helped legitimize the takeover (a public statement they made in the first week).
      Takla Iyasus son of Gabra Heywat (the lord | Nobility)
        Has plans that involve Asmeret daughter of Abebe.
        Wants to bring Asmeret daughter of Abebe together with someone who can help them.
      Walatta Giyorgis daughter of Galawdewos (the miller | Mills)
        Has plans that involve Asmeret daughter of Abebe.
        Wants to stand by Asmeret daughter of Abebe in their next quarrel, whoever it is with.
    WHAT THE PLAYERS SEE FIRST
      Food: Pressured. Stores: a granary, about nine months of grain.
      Defence: City walls and gates, Citadel, Garrison, Professional city watch, Mercenary quarter, Adventurers' guilds.
      Safety: Controlled day to day; the ruling seat is partly in criminal hands, and crime is rising faster than those in charge can answer it.
    PLOT HOOKS
      Under occupation
        The occupation turns on the mayor and council, run by Asmeret daughter of Abebe: whoever wins it over decides how the occupation goes.
      Politically fractured
        In the split between the powers, Madhin Zamada daughter of Zara Seyon of Organized Crime, who speaks for the power that gains from the crisis, from a house that power backs, is stirring it.
        The split between the powers turns on the mayor and council, run by Asmeret daughter of Abebe: whoever wins it over decides how the split between the powers goes.
      Resource scarcity
        The scarcity was engineered. Someone destroyed the competing supply route.
        An alternative source exists but the information is being suppressed.
        A store of the scarce goods is being kept off the market on purpose.
      Crime wave
        A stallholder at the market has stopped reporting thefts, and will not say why.
        The crime wave is coordinated. Someone is directing it to create a pretext.

proof.mjs sheets eye-2:village:mass_migration

    Chersambelos (village)
    ACTIVE CRISIS
      Mass migration. Chersambelos's leaders are caught between their duty to the newcomers and a place that cannot house or employ them all. The worst of it falls on Phaino daughter of Anaxarchos.
    WHAT IS URGENT
      Resource scarcity: Newcomers keep arriving, and every one of them has to be fed from the same fields and stores.
        Sides: Those hoarding what they can | Those who cannot pay the prices | Those who would fix a fair price
      Demographic pressure: Newcomers have come faster than they can be housed or given work, and the old families and the new now compete for the same jobs.
        Sides: Established residents | The newly arrived or departing | Those profiting from the churn
      Every season brings more households to Chersambelos and no more work. The newcomers camp where they can, and the Lady of the Manor is counting heads it has no plan for.
    PEOPLE TO VOICE
      Phaino daughter of Anaxarchos (the archdruid | Grove circle)
        Takes the worst of the migration.
        Secret: Named the circle's next keeper of the rites for the gift the family gave, not for any gift of their own.
      Kallikles son of Athenodoros (the priest | Temple | Senior cleric)
        Holds the key to the migration.
        Wants to give Phaino daughter of Anaxarchos one task this season that will show whether they can be trusted.
      Kynegeiros of Prasipyle (the newcomers' spokesman | The Newcomers)
        Has a say in the migration.
        Wants to find the newcomers work and a roof before people here lose patience.
      Diagoras son of Nikodemos (the wildfowler)
        Is hiding something about the migration.
        Secret: Knows the migration was triggered by something upstream (a failed harvest, a war, a purge) that Religion helped cause and has been concealing.
      Meso daughter of Agasias (the stable keeper | Stable master)
        Has plans that involve Kallikles son of Athenodoros.
        Wants to do Kallikles son of Athenodoros one useful favour this season, unasked.
      Eupraxia daughter of Agamemnon of the Antigenidai (Anassa | Holds the seat)
        Has plans that involve Kynegeiros of Prasipyle.
        Wants to beat Kynegeiros of Prasipyle at something this season, in front of people who matter.
      Lysimachos son of Hippomedon (the steward | Lord's steward)
        Lysimachos son of Hippomedon wants Kynegeiros of Prasipyle's position, and the newcomers' spokesman wants the steward's reputation. They are civil in public and unforgiving in private.
        Wants to find room for the newcomers without the old residents feeling passed over.
    WHAT THE PLAYERS SEE FIRST
      Food: Pressured. No granary; about two months in household stores.
      Defence: Village watch, Citizen militia.
      Safety: Tense.
    PLOT HOOKS
      Mass migration
        In the migration, Phaino daughter of Anaxarchos of Religion takes the worst of it: one of a power that loses by the crisis.
        The migration turns on the temple, run by Kallikles son of Athenodoros: if it gives way, Religion loses most, because its own people feel the crisis first.
      Resource scarcity
        A carter offers to fetch what is short from elsewhere, if someone will pay half the price before he sets out.
        A family that cannot pay the prices asked is selling its last good tools to buy what it needs.
        An alternative source exists but the information is being suppressed.
      Demographic pressure
        The relief meant for the newcomers is being skimmed, and the shortfall is being blamed on the newcomers.
        The newcomers fled something, and that something has followed them here.
      Phaino daughter of Anaxarchos
        A tally they keep for a neighbour's trade shows the neighbour is failing, and the neighbour has just asked them for a loan.

## 8. What is next

Nothing is open in this lane but the refreeze named in section 3.
