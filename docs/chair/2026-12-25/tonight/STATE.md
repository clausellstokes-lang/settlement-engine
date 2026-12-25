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
- Tests: tests/domain/tonightPressing.test.js (23) and tests/components/tonightPressesWhole.test.jsx (3), both new;
  tests/components/lookPanelsSession.test.jsx and tonightSheetOnce.test.jsx set to the new truth, the reason in a line.

## 2. How to run the proof again (from the root of the checkout)

- node docs/chair/2026-12-25/tonight/proof.mjs 0 3 110 (and 1 3 110, 2 3 110, side by side, about half a minute; one JSON line each)
- node docs/chair/2026-12-25/tonight/proof.mjs sheets a:town b:village:famine c:city:famine,under_siege (whole sheets to read)
- node docs/chair/2026-12-25/tonight/pages.mjs OUTDIR a:town b:city:famine (the PDF chapter, one file a settlement)

On 329 settlements of all six sizes, a third under one or two forced crises, at the final code: crises on the page 237 of 237, tensions
with their sides 583 of 583, safety as the Overview says it 329 of 329, reasons true by the record 1889 of 1889 people, nobody twice, no
empty label, 2578 hooks and none twice. About thirty sheets were read whole by eye in this second half. The PDF chapters of five places
were turned into pictures and looked at: no person cut, no column running over, the notes there.

## 3. The gates and the walkers, here and over the base

Every comparison is by the names of the failing tests, this lane against e604dbd5 in a second checkout.
- tests/lint, all 250 files but the one the order forbids. What was red only here was cured or registered:
  - cured in the source: goalPrintSites, economyReadModelCoverage, factLayers.
  - registered, each with its reason: noLegacyFactionReaders (a tension's sides), samenessHideable (the page reads the sides table's keys
    and prints none of its words; any other importer still reds), presumedThings (two reasons, two moved lines, ten list reads).
  - left red, and red on the base too, for the next refreeze, which is the chair's: tuningRegister (PRESSING_COUNT beside HOOK_COUNT, its
    growth row now cites 29fbb001; WANT_MAX_WORDS lost one importer) and sovereigntyLightingContract (two more test files).
  - at the final code (fa013810), every file again: 108 tests red here, 109 there, and none red only here.
- tests/pdf, tests/copy, tests/architecture, 186 files (at e77cfb8d, before the second look's cures): 19 tests red on the base, the same 19 here. One more was red only here and is set to
  the new truth in 78b2bc8e: restoredSubsections said a tension prints once in an export; the order puts it on Tonight as well.
- 78 named files that read the sheet, the crisis page, the stores or the journal (at 00831485): 20 tests red on the base, the same 20 here (historyTab 1,
  crisisStoppedRows 3, tollNamePrintedEverywhere 5, crisisRenameCascade 2, famineStoresOneRounding 1, settlementQuickGuide 1,
  storedTitleHonorific127 1, tailCrisisBatch2 2, tonightConcreteFirst 1, seatChainHolder 3).
- At fa013810 again, all green: the lane's own tests, the sheet's nearest neighbours, restoredSubsections and layerBoundaries (9 files, 97 tests).
- The type gates, as the push hook runs them: full config 167 errors, ceiling 167; domain-strict 1113, ceiling 1113. eslint: no error.

## 4. The breaker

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

FOR THE CHAIR TO RULE ON:
- T1 and the quarrels. Under "Tensions & Conflicts" the Overview prints, after the tensions, the powers' quarrels ("Merchants
  against Artisans", with "High tension" or "Moderate tension"). 329 of 480 settlements have some. Decision 1 leaves them out of
  "What is urgent", as they have no sentence of their own and no sides line.
- tonight-proof-27 (two forced crises, town) is not born: the forge throws "Power intent replay changed the generated faction identity
  roster" (generators/power/economyReconciliation.js). Not this lane's file; not looked into.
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
10. Whoever the pressure sentence names stands on the page, after the people of the sides: the sentence is part of what is urgent, and
   it named people the page never introduced. Nobody is tied to them for it.
11. A tie's own sentence, where it names the other person, is the reason, and is not announced first ("Has a tie to X. X and Y ...").
12. A house whose name only says the office again is not printed ("the brewer", found at "Brewer").
13. The holder of the seat and the senior cleric say their tie where they have one, and their place in the line under the name.
14. A person is named for the criminal network only by a card that is held whole.
15. The dead: the page's first line and the hooks are the old readers' own and can still speak of someone killed. Left as they were.

## 6. Every new sentence or label a reader sees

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
who does not lead it) 24. Has hopes that involve {x}. (the tie is in a want in life) 25. Is named above. (the pressure sentence names them)
Labels: 26. Sides (under a tension). 27. Safety (what the players see first). 28. Plot hook: 29. Wants in life: (both under a
person). In a sentence: 30. the quarrel over heresy; 31. the tension, 32. the crisis (one of no known kind).

## 7. Three sheets, whole

(The middle dot between words is written | here.)

proof.mjs sheets v3-31:town

    Tzinacanatoyac (town)
    WHAT IS URGENT
      Tyranny: Whether one person is taking more power than anyone granted is the quarrel of the day, and every new rule is read as a step towards tyranny.
        Sides: Those who want a strong hand | Those who fear a tyrant in the making | Those who will serve whoever wins
      Ix Cahum Canche and Ix Copocab Tun both want the same office, and the alliance cannot survive one of them winning it.
    PEOPLE TO VOICE
      Ix Cahum Canche (the gang boss | Street gang)
        Is named above.
        Wants to meet Ah Paal Uech where no one will see them together.
      Ix Copocab Tun (the granary keeper | Town granary)
        Is named above.
        Secret: Owes Ix Kukul Tep a debt from before either of them held their current position: one that Ix Kukul Tep has never formally called in.
      Ah Xupan Dzay (Mayor | Docks and wharves)
        Holds the seat.
        Wants to pay every hand at the docks and wharves in full and on time this season.
      Ix Kukul Tep (the senior priestess | Temples)
        Is the senior cleric.
        Secret: Knows something about Ix Kauil Coh that Ix Kauil Coh believes no one else knows, and has been deciding for months whether to use it.
    WHAT THE PLAYERS SEE FIRST
      Food: Secure. Stores: a granary, about six months of grain.
      Defence: Town walls, Barracks, Town watch.
      Safety: Moderate.
    PLOT HOOKS
      Tyranny
        Someone close to authority is gathering powers no one granted, and keeps the papers that show it locked away.
        A household that spoke out against the new rules has had its goods seized on a pretext, and wants them back.
        Someone is paying for praise of a strong hand in the street, and stands to profit if it comes.
      Ix Cahum Canche
        They moved a thing for a client without asking what it was, and the client has since come back to ask them what it was.
      Ix Copocab Tun
        Someone has been leaving anonymous notes in their office pointing to a colleague's corruption. The notes are accurate.
      Ah Xupan Dzay
        They have been asked to choose between two old friends who no longer speak, and both have set the same day.
      Ix Kukul Tep
        They received a directive from the hierarchy that contradicts their own theology. Compliance is expected.
      Nachi Mo
        A local family has been feeding the people under their command for free, and now expects a favour in return.

proof.mjs sheets v3-12:hamlet:indebted

    Kotylikon (hamlet)
    ACTIVE CRISIS
      Indebted to outside power. Every coin Kotylikon earns is spoken for before it arrives, and the creditor decides what is left. Megiste is the one who would come to terms.
    WHAT IS URGENT
      External debt: The settlement owes a heavy debt to an outside power, and the power is preparing to collect.
        Sides: Those who took the loans | Those who will bear the cost | Those who profited and want no questions asked
      The Military took the loans and the Free Elder Council is repaying them: a distinction that has not gone unnoticed and is not forgotten.
    PEOPLE TO VOICE
      Megiste (Elder | Fisher's landing | Holds the seat)
        Would come to terms to end the debt crisis.
        Wants to win more time from the creditor, and pledge nothing the place needs to live.
      Asklepiodoros son of Lysistratos (the dairy farmer)
        Is hiding something about the debt crisis.
        Secret: The original contract that created the debt was based on projections they knew were false at the time of signing.
      Plangon daughter of Aristonoos of the Glaukonidai (the lady | Manor)
        Has plans that involve Megiste.
        Wants to keep the friendship with Megiste quiet, where it does the most good.
      Kallisto (the creditor's agent | Creditor's Representative)
        Has hopes that involve Megiste.
        Wants to put away more coin this season than last.
        Wants in life: Settle things with Megiste for good, one way or another.
      Xenokles son of Ephippos (the militia captain | Citizen militia)
        Megiste and Xenokles son of Ephippos owe their standing to the same friends, and defend those friends in the same breath.
        Wants to collect what is owed to the citizen militia before the season is out.
    WHAT THE PLAYERS SEE FIRST
      Food: Secure. No granary; about a month and a half in household stores.
      Defence: Palisade or earthworks, Citizen militia.
      Safety: Tense.
    PLOT HOOKS
      Indebted to outside power
        In the debt crisis, Megiste of the Elders, who holds the seat, is the one who would come to terms.
      External debt
        A family that would bear the cost is quietly moving its goods out of the place, cart by cart.
        A creditor's agent is in town conducting a quiet assessment before enforcement.
        The creditors have taken a household's goods against the debt, and the household wants them back before they leave.
      Megiste
        They found a name scratched into their door overnight, and it belongs to someone who died last winter.
      Asklepiodoros son of Lysistratos
        A customer paid them with a ring that someone else has reported stolen.
      Plangon daughter of Aristonoos of the Glaukonidai
        Their best worker has asked for wages in advance three times this season and has begun to flinch at callers.
      Kallisto
        Their apprentice has been offered a partnership by a rival, on condition that the apprentice brings the recipes.

proof.mjs sheets v3-78:metropolis:religious_conversion

    Enda Seraw (metropolis)
    ACTIVE CRISIS
      Religious conversion. Each faith in Enda Seraw watches the other for an insult, and the next feast day could end in a fight. It is aimed at Bilen Saba daughter of Walda Gaber.
    WHAT IS URGENT
      Legitimacy crisis: The right of the current authority to rule is openly and widely questioned, and no one can agree on who, if anyone, holds a legitimate claim.
        Sides: The sitting authority | Those who deny its mandate | Pragmatists who want any stable answer
      Magical controversy: Debate over the role and regulation of magic divides the community.
        Sides: Pro-magic | Anti-magic | Regulation advocates
      The conversion order in Enda Seraw was accepted within the week, faster than anyone expected, and nobody in authority is asking whether the old rites still go on behind closed doors.
    PEOPLE TO VOICE
      Bilen Saba daughter of Walda Gaber (First Magnate | Foreign merchants' exchange | Holds the seat)
        The conversion is aimed at them.
        Wants to give way just enough to stay in the seat.
      Del Samra daughter of Aron (the customs collector | Customs house)
        Is hiding something about the conversion.
        Secret: Was a senior figure in the old faith and surrendered its secrets (its finances, its sanctuary lists, its private sins) to the new one to secure a place.
      Seble Maryam daughter of Yohannes (the lady | Nobility)
        Has plans that involve Bilen Saba daughter of Walda Gaber.
        Wants to beat Bilen Saba daughter of Walda Gaber at something this season, in front of people who matter.
      Ehta Krestos daughter of Za Amanuel (the banker | Banking district)
        Has plans that involve Bilen Saba daughter of Walda Gaber.
        Wants to win two more people in the Merchants over to their side before Bilen Saba daughter of Walda Gaber notices.
      Lazab Warqa daughter of Gabra Heywat (the bath-keeper | Public bathhouse)
        Has plans that involve Bilen Saba daughter of Walda Gaber.
        Wants to quietly learn one thing this season from watching Bilen Saba daughter of Walda Gaber at work.
      Walda Gaber son of Abreham (the pawnbroker)
        Bilen Saba daughter of Walda Gaber told Walda Gaber son of Abreham a secret in a weak hour and has regretted it since. Walda Gaber son of Abreham has kept it, and has not forgotten it.
        Wants to take one thing from a person they resent.
      Giyorgis son of Pawlos (the mine captain | Mine)
        Belongs to the Merchants, one side in the legitimacy crisis.
        Wants to keep the quarrel between the Merchants and the Artisans from turning into open trouble this season.
      Amata Giyorgis daughter of Awsabyos (the chief priestess | Grand temple)
        Is the senior cleric.
        Secret: Has a second family elsewhere that neither family knows about.
    WHAT THE PLAYERS SEE FIRST
      Food: Secure. Stores: a granary, about 15 months of grain.
      Defence: Massive walls and fortifications, Citadel, Garrisons, Professional city watch, Mercenary quarter, Adventurers' guilds.
      Safety: Suspicious day to day; the law holds.
    PLOT HOOKS
      Religious conversion
        In the conversion, it is aimed at Bilen Saba daughter of Walda Gaber of the Merchants, who holds the seat.
        The conversion turns on the shrines, run by Tesfaye son of Alemu: if it gives way, the Merchants lose most, because their own people feel the crisis first.
      Legitimacy crisis
        One of those who deny the mandate has been offered a post by those in charge, and has not yet answered.
        A speaker who questions the right to rule is due at a gathering tonight, and those in charge mean to stop the gathering.
        A preacher of the new faith is telling crowds that those in charge rule without blessing.
      Magical controversy
        A recent magical accident was covered up and the victims silenced.
        An anti-magic agitator is secretly using magic themselves.
      Bilen Saba daughter of Walda Gaber
        A sum is missing from their strongbox, and the only other key is held by the person they trust most.

## 8. What is next

Nothing is open in this lane but the rulings of section 4, the refreeze named in section 3 and the chair's reading of section 6.
