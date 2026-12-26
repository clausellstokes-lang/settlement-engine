# STATE: ties, wants, votes and debts

## STOPPED 2026-12-26 07:22 UTC

All work was stopped on the owner's order. Nothing stands unsaved, nothing is half done, and nothing runs. The rest of this file tells each order in turn; this section is enough to go on from.

WHAT THIS LANE IS. The lines that say how two people of a settlement are tied, what each wants, who votes and who owes, made true beside the rest of the settlement, at a birth and after a change; and
the rule that a want its maker picked or typed stands word for word.

FINISHED AND PROVED
- Round 1, sixteen classes, and round 2, one class: ade4a197.
- What a maker picked or typed stands, in three orders: 5f9e7437, cf9afd11, and 7dc1f759 with the last code. The commits after 7dc1f759 change this file alone. The one question is mayDealAgain in
  src/domain/townEdit/personAttribute.js; tests/domain/townEdit/wantWriters.walker.test.js names every file that writes a want.
- Proved on 7dc1f759: the tests of townEdit, people, npc and rounds 1 and 2, both type gates, lint, the build and the boot smoke. How to run them is under "How to run the proof again".

THE SECOND READING IS NOT DONE. The board on lane/reads-2026-12-26 showed this lane as READING at e1901f71. No verdict is known here. No other hand had laid anything on this lane at the stop.
What stands after e1901f71 is this section alone, so a verdict for e1901f71 holds for the code of this commit.

HALF DONE: nothing.

RED, AND WHY. The list by file is under "The fifth order", near its end ("Red on this lane and not of this order"). In short: goldens that hold the words of births, registers that only shrink, and the
bundle of the edge, all the close's to do. One is of r1-voices' mark (tests/ui/townPagesTraits), one count of tests/lint/presumedThings comes with the merge of r1-voices.

OPEN, WITH ADVICE
1. A power born with a share of nought is lost after any two steps, with the wants and the conflicts that hang on it ("FOUND BESIDE IT", below). It is older than this lane, and no lane is known here to
   have it. Advice: cure it before the release, for it takes things out of a settlement by itself. Look first at why feedBacks gives a point where no institution holds a push (backsFeed.js: the largest
   remainder over a floor of one is a guess, not proved), and only then at settlePushed (pushedPowers.js). The case: one want set twice, and the list of powers is as it was.
2. The next merge. join-7 at 096f8122 and r1-voices at 8bbaccb9 each clash with this lane in two files. src/domain/townEdit/houseKept.js: import lines only, keep both sides.
   docs/content/wiring-census.json: write it anew with node scripts/wiring-census.mjs. Tried as a merge on paper alone; no test was run on it.
3. Taking a conflict out deals a dealt want again too, not only a picked one (removeEntry.js). That goes one step past the order, for a dealt want cannot be better kept than a picked one. Advice: keep it.
   To take it back, let goalsFollow there pass over whoever has no mark.
4. When a house goes, a picked want that the record's own check finds speaking of what is gone, by another noun than the house's name, is dealt again. Advice: keep it, for the words are untrue.
5. A memory of an institution saved before cf9afd11 holds the whole ledger of marks under one seal. The chair has said that it stays so.
6. tests/ui/townPagesTraits: advice, set it to the new truth, since a typed hook bears its mark now.

THE CHAIR'S WORDS HELD HERE
- A want that was picked is dealt again, and loses its mark, only where its own words name a person, a house, a power or a dispute that is gone. A typed one always stands, and the maker is told.
- Words are cured, not figures; no draw of a birth moves; no new row, heading or feature; no test is weakened; stored lines are said otherwise where they are printed and never written over.
- The number in tests/property/espionageRiderDormancyFence.test.js never moves. The nine closed files are named in ORDER.md beside this file: no tool opens, runs or searches them.
- slips-people waits for this lane and takes it in once it is cleared.
- Plain pushes to this lane alone, never forced and never past the hooks, and no pull request.
No word of the chair's is left undone here, but the second reading.

Lane lane/r1-ties-2026-12-25, cut from 686072c3. The joined copy is merged in at 4d0642eb again at 5a4a0a8f, at 666032f1, at d86fb4d2, at be706a27, at 7f91d9aa and at 23da231a. The lane
r1-voices-2026-12-25 is merged in at c7cb07c2 and again at its newer heads, ed3dd0b0, 28e3f23a, 5442a76a and 636b019f, for its mark of what a maker chose. The lists are ties.md beside this file and
again-ties.md of round 2 (on lane/r2-after-2026-12-25).

## What stands

- Every line of a tie is laid beside the settlement in one place, src/domain/people/linesThatFit.js, and every want in
  src/domain/people/wantsThatFit.js, which it calls last. A birth ends with them, and every page, the print, the exports, the search and
  "What changes" read a stored settlement through them, so one saved before is said right and its record is not written anew.
- Nothing is drawn. Laid beside the start commit, births differ in words, in the number of the line a tie says, in what a changed want is
  called, and in the kind of one sort of tie (class 5). No person, house, good, power, conflict, share or figure moved.
- Who owes in a tie of debt is one reader, src/data/people/debtorOf.js.

## The classes

1. A want about money: cured (wantsThatFit.js, moneyAsks). Five lines that suppose a house short of money are not said where the place is
   Comfortable or better and its defence page pays for the whole of its planning, nor at a granary with six months of food or more.
   They stand where the page marks the house short or stopped, and where the place is in debt.
2. The only one named of a power that loses: cured (crisisCast.js; a stored one in linesSaidAnew.js).
3 and 7. A vote where nobody votes: cured with one atom, castsVote in linesThatFit.js: the seat is a council or an assembly, and the person
   belongs to the power that sits. The rows of npcData.js say whose vote it is (votes: r, s or both). A row with a second saying says
   that one; one without gives way to the next line of its list. The powers' own line says "side together" (factionDynamics.js; stored ones in
   linesSaidAnew.js). "Outvote" stays in the stored line, since the server's pattern of migration 260 holds the same words, and every page
   prints the new ones. The want to outvote the merchant bloc (npcData.js, NPC_FACTION_GOALS) is printed by no page and stands.
4. A debt read the wrong way round: cured (debtorOf.js), asked by the rumours, the maker's truth, the voices, the wants and the maker's list
   of wants. The stored tie stays. The list called every other kind safe: a second tie of a pair that is written the other way round, and an old debt
   that follows a card's secret, were misread as well, and are read right now.
5. The ruler's borrowed money: cured (ties.js, borrowedByRuler). The kind stands only where the one of the government rules or is the first
   of the power that does. The conflicts are drawn from the people at odds, and an institution's bonds from friends, kin and rivals, so a kind of
   either sort moved a conflict or a figure. The one kind of the ordinary list that moves neither takes its place: mutual leverage, or by a key of
   the two the secret it widens into. In a settlement saved before the kind stays, and its lines say no public money and no council.
6. Cousins on opposite sides: cured (TIE_LINE_ASKS, family_complication 4 and 7: no power and no house in common).
8. "Only" and "nothing else": cured (wary_alliance 1 and 9: no second tie of the two).
9. One event told of two people: cured (tiesThatFit, told): a person who has a line with one neighbour says the next with another, while the
   list has one left that states as much trust. In the largest places a list runs out, and a line that tells no event may stand twice at one person
   (sends people with hard questions to; gives advice now and then).
10. Counsel given by the younger: cured (linesThatFit.js; tieWiden.js, so that a birth and a change of the places agree). Of two of an age the
   better placed gives it. "Stands above" is asked of the places.
11. A tie that swears by a virtue the card denies: cured (keepsWord: how they deal, their flaw, a secret of a lie). Lines the list missed, closed with it:
   elder_counsel 0 and 3 (answers plainly, tells the truth), conscience_counsel 7, old_debt 9 (has kept every term). conscience_counsel 4 (they have not
   spoken since) asks that the two have no second tie, as class 8 does.
12. A house without a till: cured (wantsThatFit.js, NO_TILL): the customs of a small place, its watch and militia, which serve unpaid, its burial
   ground and common land, a druids' circle, and what a maker made on a shelf that takes no money. The want becomes one of the person's own
   nature or of a tie.
13. A crook with honest books: cured (OPEN_BOOKS), with three lines more of the same list.
14. Good times at a house that is short: cured (wantOnPrices.js): short, stopped, or more hands than needed, and five lines go through the one door.
   A house is known by its own name too, where the page calls it by another noun.
15. A want the tie has met: cured (WANTS_DENIED_BY_TIE, eleven lines). The one who speaks for a power in a conflict does not want to speak once.
   A want offered to a maker to choose is one the page would say as it is (wantStandsOn, asked by personAttribute.js).
16. The next blow under a truce: cured (TRUCE_LINES), read from the stored tie.

## Round 2, its one class

The road's own ground and the road's houses, when the road goes: the wants are cured, and they alone are this lane's. A house whose own road or water is gone wants no
good times, no more hands and no growth, of its own or by the house beside it (SUPPLY.expansion and INSTITUTION.takeover, whole).
- The question is one function, ownRouteGone(settlement, name) in src/domain/institutions/ownRoute.js. It asks the catalogue's row (forbiddenTradeRoutes,
  tradeRouteRequired with its terrainAccess) of today's route and land, as the page that adds a house does (institutionFit.js); the test holds the two equal.
- The deal marks such lines refused (goals.js, noGrowth), so whoever asks the deal again at the end of a change gets another want by itself. At a birth no house stands so,
  and no draw moves. A stored want is said over at the print (wantsThatFit.js): the house's own work is to be kept alive, by the lines of the cell rebuilding.
- No mark is laid on the house, and no new sentence is said. The ground and the toll chain are r2-road's.

For r2-after, which asks the wants again at the end of a change:
- goalContextOf and dealGoals read who owes by debtorOf now, so a want of a debt is offered at the end the tie's sentence gives it. A birth's own deal alone reads the end
  its tie was drawn from (`asDrawn`, one call in narrativeGenerator.js), that none of its draws move; its last pass says the want at the right end.
- wantStandsOn(settlement, cards, facts) in wantsThatFit.js answers for one line of a want whether the page would say it as it is.

THE SIXTEEN CLASSES AFTER A CHANGE: the rules of both sweeps are asked of changed settlements too (round2Ties and round2TiesWants), and they hold. One gap was found and closed: a
house that a want calls by its place (the charcoal kilns, the dairy) was not found by its name, so its good times stood beside a mark that denied them. The want is read with the house
of the one who holds it now (wantOnPrices.js), at a birth and after a change.

## The third order: what a maker picked or typed stands word for word

The mark is r1-voices' own, src/domain/people/chosenLines.js; this lane makes no second one. The merges clashed in imports, in one table of ties and in the rumours of a debt, and every clash was settled by
  keeping both sides.

- A want that was picked is passed over by wantsThatFit.js, and one that was picked or typed by npcInteriorityRead.js, so it reads the same on the person's page, on the People
  page and in the print. Words with no want of the forge's beside them (typed before the mark was kept) are passed over by the prices too.
- The page of one person offers no line that wantOnPrices would say otherwise at that person's own house (personAttribute.js, goalCandidates).
- The passes at a step's end ask one file, src/domain/townEdit/wantsThatStand.js, one want at a time and no longer the whole card:
  a picked want is dealt again only where who or what its own words name is gone from the settlement, and it loses its mark (one aimed at the next in line, which names nobody, stands); a typed one is never dealt again, whatever want of the forge's is still
  stored beside it, and the maker is told where it names what is gone. Where one of a person's two wants stands so and the other is stale, the other alone is dealt, of another family.
  Asked by placesAnew.js, crisisCastsAnew.js, goneWords.js, removePerson.js, houseRemove.js, houseKept.js and setQuarrel.js. The last five were not in the order: they dealt both wants
  again where one of them named what was gone, and the removal of a house left the old mark on the new line.
- The mark of a typed want is told from a picked one by its words: a line of the want stored beside it was picked (typedWant in personAttribute.js, isLineOfIntent in wantsThatFit.js).
- FOUND BY THE MERGE, and closed: a rumour of a debt that its maker wrote on, in a settlement saved before this lane, was dealt by the ends the tie is stored with. Since who owes is read from the
  sentence, its number was found no more, and the maker's words were lost with it. r1-voices closed the same at ed3dd0b0 in the same way, and its words stand (townRumors.js); two witnesses of a debt
  are added to tests/domain/coherence/round1VoicesRumours.test.js.
- The sweep of round 2 asks that somebody in it holds a house whose own road or water is gone.
- No draw of a birth moves.

## The fourth order: one question for every step that deals a want again

MAY THIS WANT BE DEALT AGAIN is mayDealAgain in src/domain/townEdit/personAttribute.js. One of the forge's may. One its maker typed may not. One they picked may only where its own words name a
person, a house, a power or a dispute that is no longer here. tests/domain/townEdit/wantWriters.walker.test.js names every file that writes a want, with the words by which it asks; a new one is red there
until it is listed. Each point was seen as a fault first: its case is red without the cure (tests/domain/coherence/round1TiesChosenStand.test.js, but for point 6 and point 9).

1. A chosen want in life stands when a want of now of its family is chosen after it. Two of one family contradict nothing, so nothing is told.
2. A chosen want of a crisis stands when a crisis is lifted, that one or another, and when its person comes back with their house. Where it was the crisis of that want, the maker is told.
3. Words with no want of the forge's beside them are typed words, marked or not, and the person's other want is judged for itself. The forge deals both wants with what they are beside
   them, at a birth and in a crisis, so none of its own is taken for a typed one. A successor that the world's own working makes is the fifth order's first point.
4. A chosen want stands below a change of the person's temperament, flaw, secret or tie, at both ends of a tie. Where it fits no more, the maker is told.
5. What an institution remembers of a want holds the marks of that want, and the two come back together or not at all. The other marks of the card are kept, sealed and given back without
   them, so another line chosen meanwhile costs neither its mark (houseKept.js, marksOf and given).
6. The maker's own words are printed where a line of the forge's that holds the same name is withheld (npcInteriorityRead.js; tests/components/goalNotCrossed.test.jsx).
7. A want in a maker's own words that speaks of a conflict is not said over when the conflict becomes another. One they picked: see the fifth order, point 7.
8. The list of wants on People writes a want as the page of one person does, by one function, writeWant in chosenLines.js: the mark, and no want of the forge's left beside it.
9. The case of the recast picks a want as well as typing one, for the people whom the recast gives a want of the crisis or takes one from, and counts them (round1TiesChosen.test.js).

goal_unfit told the maker nothing before: the page had no words for it. It has a line now where the want is a chosen one (sentence 16), and none, as before, where the forge found no other. A
want that went after all by the step's end is not told as standing, and none is told twice (gonePowers.js, stillLeft).

One finding of the house that leaves counts as naming it: where the record's own check finds that a want speaks of what the settlement no longer has, by another noun than the house's name.

## The fifth order: the edges of the one question

r1-voices' newest head came in first, which had settled the verdict on bad blood, then the joined copy's. Where the two met, both sides are kept: the rite of the dead and the new words of the
wall, the past and the history; the want of the first of a trade is read with its row, but never over a want its maker chose. That reading asks the four whole lines now, no longer three words
of them (cardPlaceShown.js), since a want typed before the mark was kept may speak of the big houses too.

1. A successor whom the world's own working makes has the ousted's want in life with what it speaks of, and an intent for their own first want. One of an older save has none, and an unmarked
   want of theirs is not taken for a typed one, here or where a line is withheld. A step that takes out whoever the want names deals it again (successorNpc.js, typedWant).
2. A picked want that leans on a house without naming it stands when the house goes. The words are asked, for the house's own name and for what the forge calls it (houseFill), unless another
   house that stands is called so. A dealt want goes by its aim, as before.
3. A want in life picked from a crisis's own lines is told when that crisis is lifted, by its own part.
4. Who comes back with their house and holds a picked want of a crisis that ended meanwhile keeps it, and is told under what is left (housePeopleBack hands on what is told; houseAdd.js adds it).
5. Words with no want of the forge's beside them are printed where a line is withheld, marked or not (npcInteriorityRead.js).
6. Where the two of a conflict only change places, nothing is told and nothing moves. The same holds for a typed want.
7. A dispute counts among what can be gone. Once it is fought over another matter, a picked want becomes the same line of the new one; once it has ended in peace, or its maker has taken it out, the
   want is dealt again. Its mark goes. A typed one stands and is told. A dispute that ended while a house was out is asked the same way when its people come back.
   Taking a conflict out moved nobody's want before, not even a dealt one, which went on speaking of it. A dealt want cannot be better kept than a picked one, so both are dealt again now
   (removeEntry.js, by goalsFollow).
And the case that was to be put back stands in round1TiesChosen.test.js, counted: words typed over the crisis's own want, by one whom the recast leaves no part.

FOUND BESIDE IT, NOT TOUCHED: a power that is born with a share of nought is lost by two steps that have nothing to do with it. At the end of the first step it is given one point as a carried
shift, though no institution holds a push; at the end of the second the shift is taken back, and the power leaves the list, with the wants, the places and the conflicts that hang on it. Setting one
person's want twice is enough. It is so on the start commit of this lane and on the joined copy. The place to look: src/domain/townEdit/backsFeed.js (feedBacks) and pushedPowers.js (settlePushed).
For the chair.

Read for the fifth order: every test that names a file it touched, the towns' pages, the walkers and the goldens, laid beside the joined copy at 23da231a name by name. What is red is red there
too, but for the one of townPagesTraits named below, which came with r1-voices, and one count of tests/lint/presumedThings.walker.test.js: goalSecretRefusals.js reads one more than its row. It is
green on this lane before the merges, on r1-voices and on the joined copy, and red from the merge of the first two on, though no line of that file differs. The count is the register's, for the
chair to close. Births before and after this order are the same to the byte. In tests/helpers/round1WantRules.js the debtor's line has the joined copy's new words.

Red on this lane and not of this order, by file. The same test names are red on the joined copy at 23da231a, but for the count of presumedThings above:
- tests/architecture/powerKindNameReads, tests/build/engineTownChange, tests/components/groveCircleSixSurfaces, tests/copy/landingProseGrounding and voiceMechanics
- tests/domain/bar5SafetyLawBand, facts/finalRecordCensus, personRenameReachesSentences, storedTitleHonorific127 and titleKeyDoor127
- tests/generators/harvestHookFamineHere, hookThemeDraws and troubleHooksPools, tests/joins/labelJoins
- tests/lint/domainAnyCastBaseline, factLayers, observedShapeReaders, poolDominance, presumedThings, ruinFilterRoster and sourceCitationIntegrity
- tests/property/editCorpusRatchet, espionageDormancyFence (its driven golden) and generatorGoldenMaster, tests/ui/safetyReaderBytes
Red here and green on the joined copy: tests/ui/townPagesTraits, of r1-voices' mark. Not laid beside the joined copy this time: tests/build/generationWorkerLazy, past its ceiling since before this lane.

## Every new sentence

{r} is the one the line names first, {s} the other.

src/data/npcData.js:
1. The people who listen to {r} take {s}'s side as long as {s} sends what {r} needs.
2. {r} pays old bills with money borrowed from {s}. {r} cannot cross {s}, and {s} makes sure {r} remembers it.
3. {r} owes {s} more than {r} earns in two years. {s} is paid before anyone else.
4. {r} lives on {s}'s credit. Every new loan comes with one more condition.
5. {s} has already written out new terms, since {r} cannot pay the interest due at midsummer.
6. {r} has a roof to mend before winter, but {s} has refused the money for it.
7. {r} and {s} will both ask for the same thing this season, and only one of them can have it.
8. {r} has learned who settled the last question in {s}'s favour.
9. {s} has asked {r} to stand by somebody {r} distrusts. Refusing could cost them the alliance.
10. {s} once told a full room that {r} was right and {s} was wrong. {r} has not forgotten it.
11. {r} and {s} have been asked to settle a quarrel between two neighbours. The first meeting is next week.

src/generators/factionDynamics.js, and src/domain/display/linesSaidAnew.js for stored ones:
12. {merchants} and {craft} side together against {landholders}, then fight over who keeps the profit.
13. {merchants} and {craft} side together whenever trade is at stake, then fight over who keeps the profit.
14. The merchants usually get their way over them on prices and wages, so craft masters now win what they can by adding their own conditions to each deal.

src/domain/crisis/crisisCast.js:
15. the only one named here of their own power, which loses by the crisis

src/copy/townPages.js, in the list of what a change leaves:
16. {person}, with the want you chose

## How to run the proof again

- npx vitest run tests/domain/coherence/round1Ties.test.js tests/domain/coherence/round1TiesWants.test.js tests/domain/people
- npx vitest run tests/domain/coherence/round2Ties.test.js tests/domain/coherence/round2TiesWants.test.js tests/domain/institutions/ownRoute.test.js
- npx vitest run tests/domain/coherence/round1TiesChosenStand.test.js tests/components/goalNotCrossed.test.jsx tests/domain/coherence/round1TiesChosen.test.js tests/domain/coherence/round1VoicesChosen.test.js tests/domain/townEdit
- The sweeps are red on the start commit. The rules stand once, in tests/helpers/round1TieRules.js and round1WantRules.js; the settlements in tests/helpers/round1Ties.js.
- Read on the tree with the joined copy at 5a4a0a8f in: both sweeps of round 1, the named tests of every file touched, tests/lint, tests/architecture, tests/data and tests/copy
  but for the nine closed files. Read again with 666032f1 in, after the class of round 2: the four sweeps, tests/domain/townEdit, tests/domain/coherence and tests/domain/people, the
  named tests of the files that class touched, the spies' fence, both type gates, lint, the build and the boot smoke. With d86fb4d2 in: the four sweeps, tests/domain/people, the
  tests of rumours, voices and wants, the witnesses named below, the spies' fence, both type gates, lint, the build and the boot smoke.
  With 7f91d9aa, ed3dd0b0 and, for the rumours, the chosen wants and the steps of an edit, 28e3f23a in: the same again, and every test that names a file this order touched.
  The fourth order, with 5442a76a in: every test that names a file it touched, tests/domain/townEdit, coherence, people and npc, the pages of a town, the spies' fence, both type gates, the
  build and the boot smoke. What is red there is red without it, name by name; engineTownChange.test.js waits for the bundle of the edge, as before.
  tests/ui/townPagesTraits.test.jsx has one red that is of the mark itself: it compares a card with a typed hook to one without its mark. That is r1-voices' to set to the new truth.

## What is next

Nothing of either list is open. The chair closes the registers and the goldens named below.

## What is red and why

Every red was laid beside the start commit with the joined copy merged in, test name by test name. What is not named here was red there with the same names.

Tests set to the new truth, each with its reason on the line:

- tests/generators/powersReadTheRosterP31.test.js, tests/domain/coherence/slipsPower.test.js: the merchants and the artisans side together.
- tests/domain/tailCrisisBatch6.test.js: the only one named of a power, as it is now said.
- tests/generators/tailTies2Batch1.test.js, bar3PeopleTies.test.js, bar2People2Trade.test.js, blocLineSharedPower.test.js: a line of votes or of the
  council is told of those who sit in it, so its witnesses moved.
- tests/domain/bar4PeopleKinds.test.js: the ruler's debt is told of one who rules; nobody swears by a word that the card says is not kept.
- tests/generators/people/goalSentencesOnceInTown.test.js: a want that the birth's last pass says over is marked so. No want is printed twice, as before.

For the chair to close, the lane has not touched them:

- The goldens hold the words of births: generator-golden-master.json, generator-golden-master-lit.json, dossier-prose-manifest-golden.json and the
  goldenViewModel snapshot, and with them the tests that read them. All were red before. The same births, forged by the start with the joined copy and by this
  lane, were laid side by side field by field. They differ in what a tie and a want say, in the number of a tie's line and what the record
  remembers of it, in what a changed want is called, in the powers' line on siding together, in the prominent tie and the pressure line that repeat a tie,
  in one reason of a crisis, and in the kind and the strength's word of the ties of class 5. No person, house, power, conflict, share, price or figure moved.
- The records of the samples (src/data/samples) hold the words of the forge before this lane, as before.
- tests/lint/tuningRegister.walker.test.js: one named number more, DEEP_STORES in src/domain/people/wantsThatFit.js, the months of food at which a granary is not said to want money.
- tests/lint/sovereigntyLightingContract.walker.test.js: its count of files is older than the estate; the lane adds its own.
- The generation worker's file is past its ceiling, as before; the lane adds less than one part in two hundred. The first page loads no more than it did.
- supabase/functions/_shared/engineBundle.js is older than the source, as before: it is built anew where the lanes meet.

tests/property/espionageRiderDormancyFence.test.js is green and its number stands.

## Lines of other lists that this lane touched

None. src/domain/rumors/townRumors.js, rumourEdits.js and src/domain/voices/personGrounds.js ask debtorOf who owes, and no word of theirs moved.

## For the chair to weigh

- Class 5: the chair asked for the next of the ordinary list by a key made of the two people. Every kind of that list but one moves a conflict or an
  institution's bond to a power, which are figures of the page, so that one kind stands in all such places (or the secret it widens into).
- Class 1: "or the stores are deep" is read of the granaries alone. A full granary says nothing of the smith's purse.

R1 TIES END A FIFTH TIME: 7dc1f75903 holds the code and the cases; the commit after it adds this record alone.
