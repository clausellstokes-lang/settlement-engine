# QUILLS 2, STATE: the ready texts

Lane `lane/quills-2-2026-12-22`, cut from server-with-254 dd2bef52bb, removing 1beb496fa6 merged in (7aeece87c8), the one ground d8a1a1d27a merged in (801bb1dd81).

## BUILT

- THE DOOR, `src/domain/editKit/ready/index.js :: readyTexts({ settlement, address, field, turn })`: d102653ca1. What every text passes, whatever its kind, is `ready/six.js`: the size's word, the culture's words, no text printed already, none twice, 4,000 letters, and the record's own battery finds nothing new beside it. A ruined house is not read.
- Pool 1, hooks: an event's, a tension's (d102653ca1), a quarrel's, Defence's (dbf3909270). An NPC's: `personAttributeOptions(settlement, id, 'hook')` lists the lines of the NPC's title first, then its house's; the NPC's page calls what it called before.
- Pool 2, the arrival scene, Settlement Origin line by line: d102653ca1.
- Pool 3, the Founding, a past event, a tension, the line in quotes, the pressure line: d102653ca1.
- Pool 4, a quarrel (issue, stakes and that issue's own hook laid together), a tie (description and tension together), the recent conflict: dbf3909270, 5db66a0dc5.
- Pool 5, Public order, Guard assessment, an income source: dbf3909270.
- Pool 6, the nine kinds of power, `src/data/powerDescriptionLines.js`: dbf3909270, 5db66a0dc5.
- LIFTED for the forge and the ready texts to share: `power/conflicts.js :: issuesOpenTo`, `issueTemplatesOf`, `quarrelPowersOf`, `quarrelFlagsOf`; `economy/guardPaidFromDefence.js`; `src/data/smallPlacePressures.js`; `power/rosterText.js :: standingToday`; five functions exported where they stand.
- MEASURED: fourteen settlements of every size, eight with a crisis, forged before and after: the same letter for letter, whole; then seventy-two more on the base and on the lane, twenty-four of them with their NPCs and their history rolled again: the same.
- CASES: `tests/domain/editKit/readyTexts.test.js` (twelve settlements of every size, every kind), `readyTextsLate.test.js` (no file of the door in the first paint).

- SIX THAT DIFFER, the chair's patch of 10:31 UTC as it was given (`ready/six.js :: unlikeFirst`): the next text is the one that shares the fewest sentences with the five before it. Over fourteen settlements, sentences that stood already in an earlier one of the six: arrival 126 of 390, now 70 of 384; public order 23 of 96, now 2; the guard 84 of 173, now 76 of 168 (its reserve is made of few parts). Case: `readyTexts.test.js`, 'six that differ'.
- THE RUMOUR'S PAGE in the form of the page of a text (`TownRumoursPage.jsx`, `rumourNames.js`), with REMOVING 1's `NameChoice.jsx` for "Heard at" and QUILLS 1's two components, `editKit/ReadyTexts.jsx` and `editKit/NamesToPress.jsx`; the page to add a rumour takes the same names and no drop-down list: the words; "Names" to press (in a line of the pool an NPC takes the place of the one the mark stands in, else the first, and the DM truth follows; elsewhere the name goes in at the mark); "Heard at" as names, the chosen one on the black blot; the truth; "Delete". At the right "Ready texts", up to six, "Use this", "In use", the die "Other texts" where there are more. The question on leaving is asked in place. Cases: `tests/ui/townRumoursPage.test.jsx`, `tests/domain/rumors/rumourNames.test.js`. Picture, looked at: `pictures/rumour-page-1280.jpg`.
- The NPC's page asks the same question in place already, on REMOVING 1's 46135c75c8, taken in here: nothing to change.

## WHAT A PICK LAYS (for QUILLS 1)

- `lay` with words '' empties that place of a list.
- A past event lays its hooks too, where the record holds places for them: another event's hooks under a new event would be false. Your page names three fields; the hooks are my smallest addition.
- An origin that refuses the founder that stands brings a founder of its own, and the column prints both.

## FOR STRIKING: the fifty-four lines

Arcane
 1. People bring them what they cannot explain: a light where none was lit, a child who knows too much, a door that will not stay shut.
 2. Those who work magic here, and those who would like to; they keep their own counsel about what can be done and what has been.
 3. Their word on a strange matter is asked for quickly and believed slowly, and nobody cares to be the first to laugh at it.
 4. They settle magical business among themselves. What the neighbours hear of it is a smell of burning and a promise that all is in hand.
 5. Their work is wanted, and so is a little distance from it; the neighbour who asks for a charm in the morning takes the long way round at dusk.
 6. Learning is what they have to offer. They guard what they know, try the patience of every newcomer, and give away less than they are asked for.

Artisans
 7. The people who make and mend things here; they know good work when they see it, and say so when they see the other kind.
 8. You hear them before you meet them: tools at work from first light, and talk of prices when the tools are laid down.
 9. Skill passes from master to apprentice, and loyalty with it; cross one of them and the rest will find themselves too busy to serve you.
 10. They argue over who may practise a trade and what a day's work is worth, and most people wait to hear how it comes out before they order anything.
 11. A broken tool or a leaking roof puts anyone in their hands sooner or later, so their complaints are listened to.
 12. Plain dealers, by their own account. Others find them quick to agree among themselves and slow to let a stranger set up beside them.

Elders
 13. Long memory is their claim to be heard; they can say who agreed to what, and who was standing there when it was agreed.
 14. The oldest heads in the place, asked about boundaries, marriages and bad blood, and seldom in a hurry to answer.
 15. They meet where everyone can see them and talk until a matter is worn smooth, to the comfort of some and the despair of the young.
 16. Custom speaks through them. A thing done the usual way needs no leave, and a thing done otherwise needs a great deal of explaining.
 17. Neighbours bring them a quarrel before it grows, because an elder's frown costs less than a feud.
 18. Respect is most of what they have: people lower their voices near them, hear them out, and now and then do as they please afterwards.

Merchants
 19. They buy, sell and lend, and they know what most people here owe and to whom.
 20. Prices and news reach them first, and what they choose to pass on tells you what they would like you to do.
 21. Traders with goods to shift and debts to collect; open-handed in company, exact over the accounts.
 22. When something runs short, people look to them first for a supply of it and next for someone to blame.
 23. A handshake binds them in public and a written note binds them in private; those who deal with them learn to ask for both.
 24. Money is their argument, and they seldom raise their voices to make it. A purse left open or kept shut says enough.

Military
 25. Those who carry arms on behalf of the place; people are glad of them in a bad hour and wary of them in a quiet one.
 26. Boots, orders and steel kept clean: their business is plain to see, and they like it to be seen.
 27. They are sent for when shouting turns to blows, and both sides stop to see which way they will look first.
 28. Discipline holds them together and sets them a little apart; they drink with their own and vouch for their own.
 29. Most people know someone who serves with them, so praise of them is loud and complaint of them is careful.
 30. They measure the place by how it could be defended. Ask one of them, and you will hear at length where it could not.

Nobility
 31. Old blood and old claims to land; they expect the better seat, and are still usually given it.
 32. They deal in favours, marriages and long grudges, and a slight to one of them is remembered by all the rest.
 33. People bow to them, work for them and talk about them, and the talk stops when one of them rides by.
 34. Land gives them their living and their manners: they speak of the fields as theirs, and of those who work them as if they came with the ground.
 35. A title opens doors here that an honest reason does not, and those who hold one see nothing strange in that.
 36. They keep up appearances in good years and bad. What it costs them is guessed at below stairs and never mentioned above.

Officials
 37. They keep the records, collect what is due, and decide which paper is the right one.
 38. Nothing is finished here until one of them has written it down, and people have learned to bring patience with them.
 39. Appointed to run the common business, they are thanked for little of it and blamed for the rest.
 40. Rules are their trade; they can find one for most occasions, and a way round it for fewer people than is supposed.
 41. Easy to find and hard to hurry: a small request may wait a long while, and a large one longer.
 42. Whoever gives the orders, the same hands count, seal and file, and know where everything is kept.

Organized Crime
 43. They sell protection from trouble that would not come if they stayed at home.
 44. Everyone knows what they do and nobody saw them do it; ask a direct question and the talk turns to the weather.
 45. A debt to them is paid in coin, in silence or in small services, and it is they who say when it is settled.
 46. Stolen things find their way back through them, for a price, and some people here count that as a kindness.
 47. They keep a rough order among thieves and take a share for the trouble. A thief who works alone is soon spoken to.
 48. A nod from one of them can end a quarrel or begin one, and honest people take care not to be seen receiving it.

Religion
 49. They mark the births, the marriages and the burials, so few people here have never needed them.
 50. The faithful gather at their call, and what is said to them there is still being repeated days later.
 51. People confide in them, and wonder afterwards how much is passed on.
 52. Comfort and correction come from the same mouth: they sit with the sick, and they remember who did not come to prayers.
 53. An oath sworn before them is harder to break than one sworn anywhere else, and disputes are carried to them for that reason.
 54. They speak for what is holy, and hold firm opinions about what is not.

The pick keeps after the line the sentences on the power's place among the powers that are true today.

## FOR STRIKING: which texts have no ready ones

- Always: a tie between two powers, a crime pattern, a hook of the Outlook; the Occupiers and the rebels; an event the game's own time wrote; the four events that hang on a resource.
- Often: the recent conflict (33 of 54 settlements have one to three others); an income source (only where the forge holds a plainer line of the same trade); a tension's own sentence (three wordings a kind, one where the timeline makes only one true); the second line of the Origin (thorp and hamlet alone have others); an origin's reason in a small place.
- Fewer than six by the pools' own size: every line of the Founding, a lasting effect, the guard of a small place.

## SIGNED BY THE SEAT (re-aims, each a commit of its own)

- `tests/lint/heldKeyWriterCensus.walker.test.js`: four rows of readers become one, `withGuardPaidFromDefence`, which moved out of the assembly step whole (e8c96ad5b4).
- `tests/domain/facts/census2dTables.test.js`: the miller's line is read in `src/data/smallPlacePressures.js`, where it moved (ffaa845560).
- `tests/ui/townRumoursPage.test.jsx`: the parts read "Names" for "NPCs"; the case of the die and the drop-down lists reads the ready texts and the names to press (in the page's own commit, which takes them away).

## RED, NOT SORTED

- `tests/build/domainGeneratorsBoundary.test.js`, two cases: the town editor's files were over the list already; the ready texts reach the engine by the order and add fifteen files.
- `tests/lint/entropyRootCensus.walker.test.js`: `createPRNG(` in src/domain, 39 pinned, 42 before me, 43 with `ready/six.js`; and the `rngSeed` lines.
- Naming nothing of mine (the two under `generators` read forged settlements, which are the same as on the base): `heldKeyWriterCensus` A2 and A3 (powerEconomyReconcilePass, seatedRulerOf), `ruinFilterRoster` (two), `powerKindNameReads` (two), `presumptionClasses` (two), `drawDeclaredKeys` (two), `proseCorpusBytes` (two), `proseWiringCensus` (nine), `oneSpelling` (three), `engineChunkLazy` (one), `generators/tieDrawDeclared` (one), `generators/conflictRulingIssue` (one).

## SEEN

- `safetyProfile.js :: COURT_AND_PRISON`, `COURT_NO_PRISON`: "Offenders the garrison and city watch catches", a plural with a singular verb.
- `historyGenerator.js`, `historyTemplate.js`: "legal maneuvering", an American spelling a forged past event prints; the ready texts of an event can hold it too.

- The line "It becomes a link to its card." over the names: the chair's answer of 10:26 UTC: LINKS 2 (88a5fc13a6) prints a rumour's telling through `MentionText`, so it is true once the lanes are joined. `RumorsTab.jsx` is left alone here. A house goes in by its printed name ("Bakers").
- `TownPowersPage.jsx` still asks its question on leaving in a pop-up (`ConfirmDialog`); not in my order.

## MERGED HERE

- REMOVING 1 whole (4f7cecc9e7), with its ea8d57608d, which waits for READER 5. In `TownPersonPage.jsx` UNDO 1's last press now takes back the six that stood (`dealt`).
- QUILLS 1 (0114e05a49), with its 7f85b4ecd2, marked HELD (the founding's eye keeps the age): it lies under the two parts.

## NOT BUILT

- Nothing of the order.

## RESUME PLAN

1. The owner's strikes on the fifty-four lines: `src/data/powerDescriptionLines.js` alone (the case counts six a kind).
