# STATE: round 1, voices (rumours, the clerk's answers, voices, the quote on a card, what every power says)

## STOPPED 2026-12-26 07:22 UTC

By the owner's order, given through the chair. Nothing is half written: the code of this lane is whole and committed, no merge is open, no patch was needed. The one thing not finished is a comparison.

Finished and proved:
- The first end is de99fefb, the second end (round 2's four classes, the second reading) is 446c528f. Both were read; the points of the reader are cured.
- The third reading, points 1 to 6, is cured in 8bbaccb9; the record of it is a77e9f98. Point 7 names what stays left. See "The third reading" below: each point with its file.
- lane/join-7-2026-12-25 at 9211ccf979 is merged in (192302ef).
- On 8bbaccb9: the sweeps round1Voices*.test.js (the new one is round1VoicesNarrated.test.js), tests/domain/rumors, tests/domain/display/powerSays*.test.js, tests/property/powerSaysForge.test.js and
  tests/ui/narratedRumoursToday.test.jsx are green; the new cases are red on the code before; types, strict types and lint are clean; the build is made and the built site starts; births are the same as
  on the joined copy, field by field.

Not finished:
- The last comparison with the joined copy. The rule was: run a test file here; where it is red, run it on 9211ccf979 too; a red that is not there is this lane's. About half is done and shows none of this lane's.
  The files not compared yet are listed in docs/chair/2026-12-26/stopped/r1-voices-not-compared.txt. The nine closed test files are not on that list and are never to be opened.
- The end line of the third end was not committed. The next session may take a77e9f98 as that end.

What was to come next, in this order:
1. Compare the listed files, those that name a file of the third reading first (publicProseCompose, OutputContainer, SettlementDetail, SettlementCard, rumorWords, townRumors, powerSays, printRecord, townEditProof).
2. Cure what is this lane's, if anything; then a commit whose first line begins "R1 VOICES END A THIRD TIME:".
3. The lane is then read by the second chair: docs/chair/2026-12-26/reads/BOARD.md and voices.md on lane/reads-2026-12-26, where its row stood at WAITING. Points sent back are cured as classes, and the lane ends again.

What is red and why: "What is red and why" below. tests/lint/stablePickIds.walker.test.js is red by this lane alone, until its door banks eleven new lines; seven more registers were red before and hold rows of
this lane, each named there for the chair to close.

Open questions, with advice:
- May the lane be joined before the comparison is complete? Advice: yes, if the listed files that name a file of the third reading are compared first; the rest can be read on the joined copy.
- A share served live by the server says a tie as it is stored, where the maker's page says it anew. Advice: a migration, the owner's hand; until then it stays left.
- A rookery's telling chosen by its number (G 29). Advice: leave it; the record does not say under which frame the number was chosen.
- Nobody has looked at the pages in a browser or at a printed file. Advice: look at Rumours with the narrated text on, at Power after a crisis is ended from the session ledger, and at the PDF's page of rumours.

Words of the chair that stand on no other page of this lane:
- lane/slips-people-2026-12-25 waits for this lane's commit and takes it in next. In src/domain/people/linesThatFit.js this lane's reading wins (hooksThatFit, secretSaidAnew, dealingThatFits, looksInTurn and
  wordsSaidAnew ask isChosen, never isEdited on the whole); on constraintShown, dealingShown, npcGoalShownOf and npcOnImportsOf the side of slips-people wins.
- While the lane's row on the board says READING nothing is pushed here; the second chair may lay small cures on the lane itself, so fetch first.
- The rules stay: words, no figures; no draw moves; no new row, heading or feature; a maker's own words are never changed; a reader who is not the owner never sees more than before; no test is weakened.

Lane lane/r1-voices-2026-12-25, cut from 686072c3; lane/join-7-2026-12-25 is merged in, last at 9211ccf979. The list is voices.md beside this file.
No birth moves: thirty-eight births laid side by side with the start commit are the same to the letter. Everything here is said where a page reads the record.

## The classes

- 1, 10, 11, cured. A half right verdict speaks of the tale and clears nobody (src/data/rumors/rumorLines.js, made from its table). A verdict the maker
  took from the ready ones before is said anew where it is read, its record unchanged; one word changed and it is the maker's own
  (see The second reading: this was taken back). The two that a half right tale of bad blood names are never at odds by the record; the draw passes
  on to the next (src/domain/rumors/townRumors.js). By the chair's word a half right secret may still be told of one who has a secret of their own.
- 2, cured. The two tellings that name one alone are said only where exactly one power gains, in the set and among the ready ones
  (src/domain/rumors/rumorWords.js, fitsTheStakes). A line the maker chose stands.
- 3, cured. The rookery stands for the trade in secrets (src/domain/voices/houseFamily.js); its rumours keep their ids and the maker's words on them.
- 4, cured. A house in a sentence has no bracket: beside a rumour, in a crisis hook, in "held by" of the book and the export, in the house that tends the
  sick (src/domain/display/houseNamedPlainly.js). A maker's own name stands. For the lists see R2 4 below.
- 5, cured. A power's card quotes its own people only; on a seat's card those of the seat (src/domain/voices/cardsOf.js). A doubted and a captured seat had no line
  its own could say and have three each now. The outsiders' lines stay in their pools, unsaid.
- 6, cured. A power that a crisis raised is spoken of as that, by all ten speakers (the cell `raised`, src/domain/display/powerSays.js). Ten lines of
  strangers are passed over where somebody openly sits in both powers. Boots, pots, carving, chairs and hammers ask a house
  of that craft (src/domain/display/powerSaysNeeds.js).
- 7, cured. The house's name on the page decides (burnsItsDead, src/domain/display/churchLinesElsewhere.js). What speaks of graves is said for the pyre there:
  the houses' lines, hooks, secrets, wants, the way in, the crisis's hook, public order, quotes, who tells a rumour (src/data/riteLines.js), and what
  every power says (`burned` in its file). The export named such a house by its other name and names it as the pages do (src/foundry/journalPages.js).
  A metropolis or a city that has both kinds of ground keeps every line. The wells and tanks tell of no fountain.
- 8, cured. The graves behind the enemy are told of only where the burying ground lies outside, or where the record has none (powerSaysNeeds.js).
- 9, 12, cured. A small tale is passed over where the card, the hook or a tie of the one it names bears it out, and where their trade has no scales or no back
  door (src/domain/rumors/heldByTheCard.js; who has scales and who takes goods in: src/data/people/workOf.js). Debts and bad blood are held against more of the card too. The ready ones and the maker's choice of people read
  the same. A rumour its maker wrote on stays the one it was, with its id.
- 13, cured. A teller is met only at a house that has one; where none is left, anybody tells it (src/data/rumors/rumorLineDeclarations.js, TELLER_HOUSES).
- 14, cured another way than proposed. The hall's lines speak of complaints, fines and papers, not of members, so the guilds, banks, mints and great
  trading houses have a few lines of their own; the customs house takes the hall's (LINES_OF_ANOTHER in cardsOf.js). The family itself stands, since
  the places of rumours are drawn by it.
- 15, cured. Nobody whom a crisis casts as voice, face, instigator, target, exploiter, profiteer or collaborator speaks as one who watches it, on the crisis card or
  their own; nor anybody of a power the crisis raised; nor, in a war, those under arms of "the soldiers" (cardsOf.js). The debt and the new faith are held to
  the same rule as the five the list names.
- 16, cured. The quote about the second, or about the head, is left out where the card's want, secret or hook names them, or the two have a cold tie or trouble
  in the family; another ground speaks (src/domain/voices/personGrounds.js).

## Met again after a change (docs/chair/2026-12-25/round-2/again-voices.md on lane/r2-after-2026-12-25)

The sixteen classes above hold after each kind of change as well: the watch, the church, a mill or an import taken out, a siege or a famine laid, a crisis over, another
ruler or government, a person gone, a size made larger or smaller, the road cut (tests/helpers/round1Changes.js, through the one door). One member came to light so: a town made a
city said of its burning ground who lies there (src/data/riteLines.js, two rows).

- R2 1, cured. Where no garrison, watch, militia or hired company stands, what the Military says and what is said of it passes over every line of rounds, nights,
  pay, posts, searches and arrests, and the next line of the cell or the next cell speaks (speaksOfKeptForce in src/domain/display/powerSaysNeeds.js). The words decide, so a
  line written later is held too; two lists name the lines that say it in other words and those where the night or the pay is somebody else's. No line is rewritten.
  A test reads every line of the pools against it. Every power keeps all its rows.
- R2 2, cured. Two powers are cleared of bad blood only where they have no cold tie, no quarrel on the list, and, for the faith and those who work magic, where the page
  Magic does not say Hostile (src/domain/rumors/powersAtOdds.js). The quarrels were asked already. "{trouble} does not profit {power}" stays: the stakes are what the
  crisis page itself prints, and nothing else on a page says who gains.
- R2 3, cured. The half right tale of a debt passes over one who is owed and owes somebody too, by a tie or by their card (src/domain/rumors/townRumors.js).
- R2 2 and 3, what a maker wrote. A rumour its maker changed or deleted keeps its id and its place, whatever the deal round it is now: the places they wrote on are taken
  from the deal as it stood before the other pages were asked (dealtOf). This takes the place of the narrower rule of the first round, under which a rumour beside a
  cured one could lose its maker's words.
- R2 4, cured. The bracket of the established apothecary and tanner, the official mint, the resident priest and the bowyers' guild is printed only beside another house of that name, in
  the singular or the plural, and in a list of what may be added (withoutItsGrade in src/domain/display/churchLinesElsewhere.js, the one door of a house's name). The
  stored name stays the key. "(part-time)", "(open cast)", "(district)" and the quarter of a brothel tell the reader something and stay; so does a name its maker wrote.
  One step in a file of lane slips-place, the door alone.

## The second reading (the chair's word on the first end of this lane)

- A, what the maker chose or typed stands. The page of one person offers no hook and no secret that a page would say otherwise on that card (linesOffered in
  src/domain/people/linesThatFit.js, read by src/domain/townEdit/personAttribute.js). What it writes is marked in the card's own ledger of edits at the line's own path
  (src/domain/people/chosenLines.js: secret.what, secret.stakes, goal.short, goal.long, the three of presentation, plotHooks.0, activeConstraint), and the passes that say a
  line anew ask the mark: hooks, secrets, ties the maker chose (townPlaces.made), the want, the dealings, the look, the post's limit, the rite, the page of hooks and the
  print. A line dealt again below another choice loses its mark. A secret and its stakes go back together at a revert. The page Rumours prints a verdict as it is stored.
  A place's new name is not written into a line so marked, as the site's rule for a maker's own words has it; a person's and a power's new name is.
- A 3. Every row of src/data/riteLines.js is a phrase of a list, letter for letter; no row is a word alone, and a short line is a row from its first letter to its last.
- B. The set of rumours is drawn from the record as it is stored, whatever copy a page is handed (src/domain/display/storedRecord.js): the tab, the page of a rumour, the share's eyes,
  the print, the export, the narrated copy and its stamp. A tale written on, taken off or shown to readers keeps its id and its place, half right ones too (src/domain/rumors/rumoursKept.js
  for the lifted ones, whose ids stand beside the record). "True." is said of a small tale only of one who is courting; the word lists pass a tale over and prove none.
- C. The reader's face says the same tie (withTiesLaid). Two powers are no strangers where somebody openly sits in both; a marriage of their heads is not asked any more, so a line
  of strangers can stand beside one again on the maker's page.
- D. A made card with two tiers of speakers holds the temper link (tests/domain/voices/voicePlan.test.js); a line for the pyre is accepted only where the dead are burned
  (tests/property/powerSaysForge.test.js).
- E. The Old Faith is never spoken of as new; nor the noble rebels by the nobility, the Journeymen's League by the artisans, or The Creditors by the officials (KNOWN_TO in
  src/domain/display/powerSays.js).
- F, G. The words stand as given, below. The population line, the great house's line and the conflicts' lines of the general desk pass the rite's door; so do the issue, the stakes, the account and
  the hooks of the active conflicts, on Power, Overview, Plot hooks, in the search, the print and the export; the record keeps the issue, which is its key. A ready line that
  still speaks of a grave after the door is not offered where the dead are burned (src/domain/editKit/ready/handful.js); the sweep reads all twenty lists.
- G 29, left. A telling chosen by its number for a rookery's rumour was chosen from the lines of a house of thieves; the record does not say under which frame a number was chosen, so
  no rule could tell an old one from a new one. Its other words, its id and its place stand.

## Taken up with the joined copy (lane/join-7-2026-12-25, last at 9211ccf979)

- Both sides' words are kept. Who owes is read as the tie's sentence says it (src/data/people/debtorOf.js), in the half right tale of a debt too; that tale is passed over where the one
  it names owes somebody by a tie or by their own card. The deal in which a maker's changed rumour is looked for reads the tie as it is stored, as it did when they wrote.
- A rumour the maker took off could come back: the page Rumours wrote the removal, and at the next change of another rumour, while the first was still shown to readers, the removal was gone
  from the record. It was this lane's own fault: the door remembered a copy of the record it was still writing on. It reads a copy of its own now (src/domain/townEdit/rumourEdit.js).
- A rumour first met beside a kept one lost its maker's words when both were held, or when the kept one was let go. It is looked for in the set dealt round the kept ones, then beside
  each of the earlier ones (composeRumors in src/domain/rumors/townRumors.js).
- The ties of a file for players are laid by whoever makes the file (src/domain/display/dmScreen.js, src/lib/worldExport.js, src/domain/briefs/composers.js; the world book is handed
  records already laid by the print's door), so the workers that print carry no table of the ties.

- A verdict on bad blood reads the kind of what lies between the two, as the joined copy had it. Its six lines for a half right tale named who has no part in it; they speak of the tale and
  clear nobody, by the chair's word under class 1 (243 to 248 below). The joined copy's other want of the dragon's tribute gave way to the sentence the chair gave this lane (242).
- The joined copy's new passes over a card (a hook, a secret, a want or a look said anew, the looks in turn, the dealing beside a trade at a stand) ask the mark of a chosen line too.

## The third reading (the chair's word on the second end of this lane)

- 1. A power is spoken of as one that a crisis raised only while that crisis stands (cameWithACrisis in src/domain/display/powerSays.js); after it, as any other. The case ends the crisis
  by the event of the session ledger, for each crisis that raises a power, at a birth and after a change.
- 2, 3. The maker's choices on rumours are read where they are stored, whatever copy is asked: the narrated page, its search, the print, the narrated share (editsHeldOf in
  src/domain/rumors/rumorWords.js). What is remembered of a copy stands beside the stored record it was read with, and is read again when that changes. Two things more were met by the
  sweep. A share is made from the reader's face, a copy of its own, which had lost its stored record (src/components/new/publicProseCompose.js). And an open narrated page stayed the same
  page when the record behind it changed, so the tab kept its old words (src/components/OutputContainer.jsx).
  A person who came or was named anew since the narration is known to the copy's rumours by the stored record too. What a share lifts must be allowed on both, the copy and the stored
  record, and all it names must stand on the page of both, so that a reader is told no more than before.
- 4. The maker's PDF and the Foundry module are handed the record with the shown rumours kept (src/components/settlements/recordForExport.js).
- 5. The proof of a change lets a mark pass only with its own line; the lines one choice lays together go together (marksComeWithTheirLines in tests/helpers/townEditProof.js).
- 6. Sentence 153 below.
- 7. G 29 stays left, and so does the share that is served live: both under Left.
- The five passes over a card ask for a chosen line still. constraintShown, dealingShown, npcGoalShownOf and npcOnImportsOf are left as they are, for the lane on people's lines.

## Left, and why

- A telling chosen by its number for a rookery's rumour (G 29 above): the record does not say under which frame a number was chosen.
- A share that is served live, and the players' link, are cut by the server from the stored row: a tie that the maker's page says anew stands there as it is stored. The frozen
  copy of a share, the files for players and the players' record are cut after the ties are laid. The server's side is a migration, which is the owner's hand.
- Two powers of one kind can still say the same line of a third, as they could before: they draw from one pool, and to pass a line over because the other said it would move a draw.
- What stays buried where the dead are burned is no funeral: a keepsake, a box, an affair, and a body hidden from everybody.

## What is red and why

Every test file that names a file of this lane, and the scans of tests/lint, tests/architecture and tests/build, were laid beside the joined copy without this lane, test name by
test name and message by message. What names a file changed since is being laid beside 9211ccf979 once more; how far that came stands under STOPPED at the head of this file. Red there and not on the joined copy: the one of
stablePickIds below. Every other red is red on the joined copy too. The number of tests/property/espionageRiderDormancyFence.test.js stands. Types, strict types and lint are clean.

Tests set to the new truth, each with its reason on the line:

- tests/domain/voices/voicePlan.test.js: a power's card quotes its own (four cases), nobody in a crisis watches it (two), a bath-keeper's witness moved to
  another village, a chain of moved speakers is held by a mouth and the tab's cap, the groups of families are two more, and a made card with two tiers holds the temper link.
- tests/domain/voices/voicesLiarKind.test.js: the rookery is a house of secrets. tests/data/voicesLines.test.js: eleven lines and one pool more.
- tests/domain/rumors/rumourEdits.test.js: its witness is a rumour of a tie, no dead wrong one.
- tests/domain/display/powerSays.test.js, tests/property/powerSaysForge.test.js, tests/helpers/powerSaysStandIn.js: the cell `raised`, asked under the crisis that raises the power, and a line said for the pyre only where the dead are burned.
- tests/domain/townEdit/personAttributeConstraint.test.js, tests/helpers/townEditProof.js: a line the maker chose brings its mark in the card's ledger, and no other.

For the chair to close, the lane has not touched them:

- tests/lint/stablePickIds.walker.test.js: the eleven new lines of saidLines.js are to be banked by its door (seat-doubted 6 to 8, seat-captured 6 to 8,
  guild-ordinary 1 to 5).
- tests/lint/observedShapeReaders.walker.test.js: `dmNotes` in src/domain/rumors/townRumors.js and in rumoursKept.js (whether the maker wrote on a rumour), and `made`
  in src/domain/people/linesThatFit.js (the ties the maker chose).
- tests/lint/presumptionClasses.walker.test.js: three rows of src/data/riteLines.js that repeat a list's own line with a funeral in it, and three lines of the lists named one by one in
  src/domain/display/powerSaysNeeds.js.
- tests/lint/factLayers.walker.test.js: one line of src/domain/rumors/powersAtOdds.js, where `magic` is the category of a power and no reading of the place's magic.
- tests/lint/tuningRegister.walker.test.js: the files that read src/domain/voices/personGrounds.js are one more; no number moved.
- tests/lint/domainAnyCastBaseline.test.js: src/domain/people/linesThatFit.js, which the joined copy has without a row, holds two casts more.
- tests/lint/sovereigntyLightingContract.walker.test.js: the count of the files moves by the new ones.
- supabase/functions/_shared/engineBundle.js is older than the source, as on the join lane.
- Two files are pinned in vite.config.js (houseNamedPlainly.js, riteOfTheDead.js), without which the built site did not start; it starts (scripts/boot-smoke.mjs).
- No golden is moved by this lane: the births are the same. A recorded page model may hold the old words of a quote or of what a power says; words only.

Not looked at: the pages in a browser and a printed file. Both were read through what they are made from.

## How to run the proof again

- npx vitest run tests/domain/coherence/round1VoicesRumours.test.js tests/domain/coherence/round1VoicesRite.test.js tests/domain/coherence/round1VoicesQuotes.test.js
  tests/domain/coherence/round1VoicesChanged.test.js tests/domain/coherence/round1VoicesChosen.test.js tests/domain/coherence/round1VoicesSurfaces.test.js
  tests/domain/coherence/round1VoicesNarrated.test.js tests/ui/narratedRumoursToday.test.jsx (each about a minute when it runs alone; births and changed settlements both)
- npx vitest run tests/domain/display/powerSaysNeeds.test.js (every line of the pools against what the need looks for)
- npx vitest run tests/domain/rumors tests/domain/voices tests/data/voicesLines.test.js tests/domain/display/powerSays.test.js

## Every new sentence

src/data/rumors/rumorLines.js (from R1-rumor-lines.tsv), what is so of a half right tale, for the maker alone:
1. The secret in this tale is {person}'s.
2. The crime in this tale belongs to {house}.
3. The bad blood in this tale is between {person} and {other}.
4. The bad blood in this tale is between {power} and {rightPower}.

src/data/voices/saidLines.js, a doubted seat, said by its own people (power.seat-doubted 6 to 8; four tempers a line):
5. People used to stop and talk to us. We miss that.
6. We can give orders. Getting them done is another matter.
7. They go quiet when one of us comes in.
8. They can grumble. We're still here.
9. We've let some people down, and we'd like to put it right.
10. It'll cost us a good deal to win them round.
11. I don't know how many would stand up for us now.
12. Somebody has to run things.
13. A few still say good morning, and we're glad of it.
14. We have to ask twice for everything now.
15. We keep the door shut when we talk these days.
16. We've heard it all before.

the same file, a captured seat, said by its own people (power.seat-captured 6 to 8):
17. I wanted to help people here. I still try.
18. Some things are decided before we sit down.
19. I don't ask who came to see us last night.
20. I sign what I'm given.
21. Ask me for something small and I can still do it.
22. There are people we can't say no to. It costs less.
23. It's better not to be the one who objects.
24. Don't ask me who decided it.
25. Some of us would like to do this work honestly.
26. We're paid to agree, so we agree.
27. I'd say more if I knew who was listening.
28. It's settled. Leave it.

the same file, those who keep a guild, a bank, a mint or a great trading house (institution.guild-ordinary, five lines):
29. People come in to ask, and most of them go away with an answer.
30. Everything that comes through here gets written down.
31. I check the figures myself, and then I check them again.
32. It's all in the book.
33. I know who's waited longest, and I see them first.
34. Everybody wants to be seen first, and nobody wants to pay for it.
35. They lower their voices when I walk past. I notice.
36. They can wait their turn.
37. The young ones learn the work by sitting next to the old ones.
38. Half my day goes on other people's quarrels about money.
39. There are two keys, and I know who has the other one.
40. More papers.
41. If you don't follow it, ask. Everyone has to at first.
42. We can talk all morning and still not agree.
43. I'd want to see that in writing first.
44. No. Read the terms.
45. I like it best early, before the shouting starts.
46. They all want it done by tonight.
47. I count it all again at night. I sleep better.
48. We close at dark.

src/data/powerSays/merchants.js, of a power that a crisis raised (raised):
49. Before all this we'd never had to ask what they wanted. We ask now.
50. We've given them a page in the accounts, a small one, till we see how long this lasts.
51. Nobody can tell us if they'll still be here when the trouble's over, so we don't promise anything long.

src/data/powerSays/artisans.js, of a power that a crisis raised (raised):
52. Nobody in here talked about them before this started. Now it's all you hear at the bench.
53. They turned up when the trouble did, and we can't see them leaving before it.
54. We'd like to know what they'll want when this is over. Somebody'll have to make it.

src/data/powerSays/religion.js, of a power that a crisis raised (raised):
55. People ask us if it's right to sit down with them. We say somebody had better.
56. They've people listening to them who never listened to anybody. We've noticed who.
57. We pray about the trouble, and we pray for them, and we try to keep the two apart.

src/data/powerSays/military.js, of a power that a crisis raised (raised):
58. We used to know who to watch. Then all this started, and now it's them as well.
59. We get asked about them every morning now, and we say what we've seen.
60. They weren't on any list of ours before this.

src/data/powerSays/nobility.js, of a power that a crisis raised (raised):
61. We've had to find out how one addresses them. Nobody could tell us.
62. We never gave them a thought before. Now someone brings them up before the soup's cold.
63. Grandmother says they'll be forgotten by the time her roses are out. She's been wrong about roses.

src/data/powerSays/mages.js, of a power that a crisis raised (raised):
64. We looked them up and there was nothing. They only start where the trouble does.
65. It's all happened faster than we can write it down, and they're most of it.
66. They ask us how it'll end, and we ask them. Nobody writes anything down.

src/data/powerSays/crime.js, of a power that a crisis raised (raised):
67. We thought we knew everybody who had a say here. Then this started.
68. People lower their voices about them now. It used to be us.
69. We've been left in peace lately. With them about, nobody's looking at us.

src/data/powerSays/elders.js, of a power that a crisis raised (raised):
70. We don't remember anybody like them having a say before. We've asked each other.
71. They get asked things we used to get asked. They don't look any better for it.
72. They came up in a hard time. We'll see who's sitting where when it's over.

src/data/powerSays/officials.js, of a power that a crisis raised (raised):
73. There isn't a line on any of our forms for what they are.
74. They had their say before we'd finished writing down that they were here.
75. We've written to ask what they'd like to be called. No answer so far.

src/data/powerSays/general.js, of a power that a crisis raised (raised):
76. Nobody had heard much of them before this trouble, and nobody talks of anything else now.
77. They've enough to do without us getting in the way, so we don't.
78. We nod to them now. We weren't sure if we should.

src/data/powerSays/artisans.js, where the dead are burned (burned):
79. We put the tools down for a funeral. Nobody's told us to.
80. The funerals are left to them, and they do it right.

src/data/powerSays/crime.js, where the dead are burned (burned):
81. They're in charge, as we tell everybody. We see that nobody troubles them, and they burn our dead without asking how they died.
82. We get the same last words from them as anybody.

src/data/powerSays/elders.js, where the dead are burned (burned):
83. They'd run a road over our parents' stones to save half a day, if anybody let them.
84. They see to the births and the funerals and leave us everything with a fence round it.
85. They come to us when they need more ground for the pyres.
86. There's old boundaries we'd never have settled if they didn't know whose stone is whose.
87. We see them at funerals, mostly. They've good voices for it.
88. The same coat's been to every funeral this year, on different people.

src/data/powerSays/mages.js, where the dead are burned (burned):
89. It's them who'll say the last words over you, so people are polite.
90. When the funeral's over the family comes round and asks us what it was.

src/data/powerSays/merchants.js, where the dead are burned (burned):
91. They see to the funerals and we see to everything else, and we don't get under each other's feet.
92. When there's a funeral they send word what they need, and we leave off everything else.
93. You can't go to a funeral without hearing from them about our prices.

src/data/powerSays/military.js, where the dead are burned (burned):
94. They do right by our dead, so when they give an order, we go.
95. At funerals we stand at the back and try not to clank.
96. There's few of them, so when there's a pyre to build we carry the wood.
97. We have to keep the two sides apart at funerals now. What sort of job is that?

src/data/powerSays/nobility.js, where the dead are burned (burned):
98. When they come about the pyre ground we say yes before they've finished.
99. They've said the words for all our dead and never got a name wrong.
100. There's a few of us, and a great many stones with our name on.

src/data/powerSays/officials.js, where the dead are burned (burned):
101. They read our orders out in between the births and the funerals, and nobody argues.
102. Nothing gets built in this {place} till one of us has signed for it.

src/data/powerSays/religion.js, where the dead are burned (burned):
103. They run things, so they like to know what a funeral costs.
104. They charged a widow double for the cloth to wrap him in. We bring it up every year.
105. They stop selling when a funeral goes by.
106. Everybody stops work for a funeral because they say so. They come themselves, with clean hands.
107. They decide how much ground the pyres get, and pace it out themselves.
108. They never send a bill for a bier. If we mention it they find something to sweep.
109. When we say the words for one of theirs they stand very close, so we'll mind what we say.
110. They're not paid much, and they still carry for us at every funeral, all in step.
111. We run the {place}, and they still walk home with us from funerals nobody else came to.
112. They want space kept round their stones. We've explained that people keep dying.
113. They think we're not good enough to say the last words for them, and there's nobody else to do it.
114. They tell us who their grandfather was. We know, his stone's out there with everybody else's.
115. Lovely manners at a funeral. You'd think people would ask them to other things.
116. We've told them to leave the dead alone. We still go and check the ashes.
117. At a funeral they stand a long way off, and stay longer than anyone.
118. At every funeral one or two of them stand at the back, and people leave a good gap.
119. They ask years ahead if their stone can stand among respectable people's.
120. There's always one of them at the back of a funeral, crying, and the family's never met him.
121. They've decided where we can build the pyres, and it's the field that floods.
122. We keep the stones and they know whose is whose. They've told us twice we've got one wrong.
123. We can't light a pyre till they've written it down.
124. We're good at funerals. Now this whole {place} waits for us to decide about roads.
125. This {place} listens to us about its dead and argues about everything else.
126. It's funerals, mostly. Somebody did ask us about a pig once.
127. If we packed up tonight, nobody'd know till somebody died.
128. There's so much food at a funeral these days that people forget to cry.
129. A funeral and somebody's fence. That's been our week.
130. We've weeded round the old stones, and had a look at who some of them were.
131. They come to a funeral hoping there'll be something to eat.
132. We say the last words for their dead as well as ours, and some of our own won't speak to us for it.
133. We can't always get them back. We've said the words over a coat.
134. Which words do we say for her, they ask, the old ones or the new?
135. They tell families our funerals don't count, and the families still send for us.

src/data/riteLines.js, lines that speak of graves, where the dead are burned ($1 is what the line held there):
136. if they will give the last rites to someone the faith refuses them
137. Someone lifted a memorial stone in their keeping and set it back with great care. Nothing seems to be missing.
138. Someone keeps leaving names at the stone of a nameless person whose funeral they held, a different one each time.
139. every week at a memorial stone they tend
140. something that was laid on the pyre with a member of their family
141. There was a funeral here last season for someone people call only 'the traveller'.
142. Someone has moved a memorial stone a few paces and dug where it stood.
143. wants to burn their dead in the grove
144. feed them, marry them, give their dead a decent funeral
145. Robs the dead of what was to be burned with them
146. The last one had more kin than they thought
147. Raised something from its ashes, once, and could not put it back
148. Raises the dead before they reach the pyre, without asking the families
149. The father visits the stone every week
150. Sold a man's family green wood for his pyre at the price of dry, and told no one
151. The man's family has begun to ask why the pyre was so slow to catch
152. The memorial stone of one founder has been defaced
153. Two families came to set a stone in the same place. Somebody sold the place twice.
154. dead were burned, and people walk around it
155. Fresh ash marks a row of pyres at the edge of $1, all built in the same week. The people who built them still glance at the treeline while they work.
156. New memorial stones stand along the road to $1 in neat rows. They have no names on them, but somebody tends them.
157. The dead of $1 are burned on two grounds now, the old faith's and the new. Whoever builds the pyres builds both, and is careful not to say which they prefer.
158. The pyres at $1 burned day after day in the hungry months
159. More died here in $1 than were born
160. more people have been born here than have died
161. more children are born here than people die
162. more cradles than pyres
163. $1ore die here than are born
164. more of its people die than are born
165. medicine and firewood for the pyres cost
166. the town will lose many (the word is the place's own size: a hamlet's line says the hamlet)
167. in whose stone stands where
168. is counted in pyres a season later
169. I stand at the pyre myself
170. has her stone here
171. a keeper of the ground
172. A keeper of the ground
173. Each congregation keeps its own burning ground, and one that has outgrown its ground burns beyond
174. The keeper of the grounds holds the register of who was burned and when
175. and pyres out beyond the houses where a ground has filled. The grounds keeper's register of who was burned and when
176. Each congregation burns its own dead, and the keeper of the grounds keeps the roll.
177. Each congregation burns its own dead, and the keeper of the grounds keeps
178. Guilds buy memorial places together so their members are remembered among their trade.
179. Hallowed burning ground at the edge of the houses.
180. Consecrated earth about the pyre-place.
181. register of the dead
182. burning ground$1
183. Burning ground$1
184. funerals
185. Funerals
186. funeral 
187. funeral

src/data/houseNameLinesByCulture.js, the wells and tanks:
188. Wells, tanks, or piped water.
189. Water from wells, tanks, or pipe.
190. Wells and tanks, or water carried in by pipe.

src/data/riteLines.js, where the dead are burned and the place has another size than the line was written for:
191. The keeper of the ground holds the register of who was burned and when
192. and pyres out beyond the houses where a ground has filled. The keeper's register of who was burned and when

src/data/riteLines.js, the rows that took the place of the single words:
193. Go on holding weddings and funerals, and comforting their flock, seat or no seat.
194. See to every naming, wedding and funeral, and stay out of the seat's quarrels.
195. dead were burned, and people walk around it
196. one bad sickness and the $1 will lose many
197. My grandmother's grandmother has her stone here.
198. A lot of families can't pay for a funeral.
199. Another funeral this week.
200. I've been to enough funerals.
201. I went to work the day after the funeral.
202. the register of the dead gives
203. the funerals rise each season the grain
204. The register of the dead at
205. irths and funerals run about even
206. irths and funerals run level here
207. the feasts, the funerals and the hours of work
208. the oath and the funeral rite
209. Funerals do not wait for a priest
210. the funeral itself does not wait for one
211. who work the burning ground
212. They have been asked to speak at a funeral for someone
213. the feast days and the funerals
214. weddings, feast days and funerals
215. the births, the marriages and the funerals
216. Few people keep the rites beyond weddings and funerals
217. seldom, beyond weddings and funerals
218. those awaiting rites and funerals
219. fees for funerals and sacraments
220. which endowments, funeral rights and festival days
221. medicine and funerals cost whatever
222. medicines, protective herbs and funerals
223. whose word settles a funeral, an oath
224. demands extra hands for care and funerals
225. blessings have prices now, funerals come cheap
226. paid for a wedding or a funeral while the tithe box
227. Funerals are held in secret, so that the dead
228. Trouble is likeliest at the funerals
229. The burning ground will have to be made larger
230. pay for singing at a funeral do it themselves
231. Births, weddings and funerals each have their price
232. begun to hold weddings and funerals, though nobody
233. was brought up at a funeral, loudly
234. A funeral was stopped halfway while two sets of mourners
235. whose words are to be said at a funeral, and try
236. paid for a funeral when
237. who may use the burning ground
238. Even a funeral needs a truce here now, and the last truce was broken before the pyre had burned down.
239. Who may use the burning ground
240. $1$2burning ground$3

src/data/powerSays/artisans.js, a sickness, said for the pyre:
241. People want biers made. We've stopped asking how many.

src/data/people/goalFamilies.js, a want:
242. Collect the tribute a distant dragon demands before the dragon comes to fetch it.

src/data/rumors/rumorLines.js (from R1-rumor-lines.tsv), what is so of a half right tale by the kind of what lies between the two:
243. The two rivals in this tale are {person} and {other}.
244. The two at odds over who gives the orders are {person} and {other}.
245. The two with a hold on each other are {person} and {other}.
246. The secret in this tale is between {person} and {other}.
247. The trouble in this tale is between {power} and {rightPower}.
248. The rivalry in this tale is between {power} and {rightPower}.
