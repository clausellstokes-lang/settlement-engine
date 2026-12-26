# R1 PLACE: STATE

Lane `lane/slips-place-2026-12-25`. The lists are `place.md` beside this file (twenty classes) and `../round-2/again-place.md` (eight classes met again, after a change). What this
lane cured before stands in `../slips/STATE-place.md`.

## What stands
Every cure reads the record at the print, save the six lines of the corpus, the motifs of the feasts and the keeper of the steward's house (which a change lays), so a settlement saved before is told right too, nothing stored moves and no draw moves. The sweeps are
`tests/domain/coherence/round1PlaceAtBirth.test.js` (births) and `round1PlaceAfterChange.test.js` (each changed once through the one door); both ask the questions of
`round1PlaceSweep.js`, over the settlements of `round1PlaceBirths.js`. Red on the start commit a5fd273f, green now.

Round 1:
1. A punishment: cured. A hook that names a trial, an execution or evidence asks for the court or the gaol (`src/data/placeLines.js`), and has a twin that any place can bear.
2. How the place is ruled: cured. The tie of the merchants and the crafts no longer says who sets the prices (at the print; the source in `factionDynamics.js` stays). The gang "never
   rooted out" no longer gives fear as the reason, and "free hamlet" lines ask that no steward or reeve stands.
3. An old event's hook: cured. Every hook in the present tense has a later form (`historyBesideItself.js :: HOOKS_TOLD_LATER`) or stands in `HOOKS_OF_ANY_DAY`. What may still come of an
   event while its people live (an officer in disguise, a payer come to collect, a right taken back) keeps its words for two generations, not for ten years: it is true so long.
4. Help from elsewhere: cured by words that hold for both, in the corpus.
5. A trade for the whole place: cured. `moodOfPlace.js :: TRADE_FOR_THE_PLACE` says a line on the whole place only where the trade is one of the first two lines of the income or a tenth of it.
   The crowd of pilgrims also wants a route. "Talk here keeps coming round to {power}" is not said beside a scene in which the talk is of a trade.
6. The feasts: cured by words. The motifs of the charter, the first landing and the stones say what any such place can bear; no weight of `genesis.js` moves, and the names stay.
   Left: the names themselves ("Charter ..."), and the trappings, which are the feast lane's to draw.
7. The founders' own reason: cured at the print (`foundingBesideItself.js :: FOUNDER_ALONE`): the founders stand alone where the founding is of another kind. A test refuses a founder that is in neither table.
8. The road of today: cured as the chair said. A row that claims a beginning stands only where the founding's reason is of its kind; otherwise the row of today.
9. The river by the sea: cured. The ferry and the boatyard, the ferryman's and the barge master's lines, and the printed names of three goods and two chains.
   Left: the streams below a smelter or a dye house; a stream can run anywhere.
10. Another house's words: cured.
11. The tavern: cured, with one new atom, `several taverns` (`facts/institutions.js :: severalTavernsStand`). An inn is no tavern.
12. Such houses in general: cured, line by line (`institutionDescPlain.js`, `placeLines.js`), and wider than the list: what "few cities", "most villages" or "any settlement" have is
   said of none of them any more (the cathedral, the sewers, the teleportation circle, the maps, the stables, the mine, the grove keepers).
13. Two distances: cured. A place cut off from every route has a long walk, not a few miles. The service is printed "Grain milling (elsewhere)"; its stored name stays.
14. Five houses: cured; a third step for the culture's sight, and the newcomer's line.
15. The whole place: cured.
16. No timber: cured for the fire's quarrel and the hunters' game; the frame "beyond that its food is" is gone. In a desert the timber houses are told by their size alone.
17. A generation: cured as the chair said: from 16 to 22 years "some twenty years", from 23 to 39 "a generation".
18 and 20. The monastery: cured as the chair said, in the corpus.
19. The only reader: cured.

Round 2, after a change:
1. The needs of a house's line: the rows are laid (`src/data/institutionDescNeeds.js`), each with one plain twin.
2. The history at the print: a sentence or a lasting effect that declares a condition is asked again (`historySiblingsShown.js`), and what the record refuses takes its twin; a twin stays, for a place
   that grows gains nothing in its past. The occupiers of the past are other ones only while one rules, and the officer in disguise is not said then. The troubles' hooks and the people's constraints are r2-after's.
3. A claim of a hundred people: cured by rows that ask for a village at the most.
4. The house and its keeper: cured (`changeOfRuler.js :: crownedByHand`), for each of the four houses of a lord's agent. The steward who is made ruler is the head of their own power, as a birth
   has it, and the house stands without a named keeper. The sweep lays a crown on settlements that a steward rules. Where the maker takes the crown away again, the person has the house again (`seatKept.js`).
5. The ruler's own line under a steward: cured at the print, with one new atom, `a steward rules` (the seat's way). The two lines of the chair stand letter for letter, and each other kind has one in their manner. Nothing
   of `seatedRoster.js`, `claimStanding.js` or `ownLines.js` moves: the stored line stays the kind's own, so those readers know it as before.
6. A danger foretold: cured with the words of `tensionCauses.js`, by the crisis in force; three lines of speech are shut. The two hooks (a rider's news, a family that packs) stay: they say that
   there is a danger, not that it has yet to come.
7. What the place lives on: cured. The words ask that the first line of the income is of that good.
8. The generator's reason: cured. The rows are chosen by the kind of finding and of house (`defenseDisplay.js`).

## The second reading: four points, cured
Each has a case that was red at the end commit before it (7cf8c9676f).
1. The line under Settlement origin where the roads are shut: cured both ways. A row of today names the ground and no traffic. A row of the forge that tells of traffic loses it while a siege is in force,
   and a road row while a plague is too (`foundingBesideItself.js :: ORIGIN_TRAFFIC`), for the forge asks this at the birth alone and the crisis may be laid later. Asked of births under a siege and a plague,
   and of each laid later (`round1PlaceShutRoads.test.js`).
2. The resident priest's plain line: cured. A plain line of the table of needs now has a place in the culture's step (`plain:<identity>`). Asked on the owner's page, a reader's, the PDF and the Foundry
   export (`plainLinesChurchWords.test.js`). The class: no other plain line says a word of the church in the five cultures; a test walks the whole table.
3. The maker's own words: cured for the danger and the founder, and for every line of the founding and of the tensions of today, the sides of a tension with them: `isMakersWords` is asked first.
4. A house laid today in an old event: cured for every set of `HISTORY_DESC_SIBLINGS`. A stored line gives way to its twin, which claims less, or to a member that a crisis decides, and never to a
   fuller one for the sake of a house.
Types, the strict count, lint, the build and the smoke test are green. Every test that names a touched part was run on this lane (651 files), and each file that is red here on the end commit before
it: what is red here is red there, under the same names. One test was set to a new truth: the table of the culture's lines (`institutionDescChurchTwins.test.js`) now also takes a line of the plain table
as a source, for such a line now goes through that step. The dormancy fence of the riders stands; its number does not move.

## Lines changed in files of other lanes
`institutionDisplayName.js` (one service), `npcInteriorityRead.js` (the words "lives on"), `saidLines.js` (three exclusions), `printedNames.js` (six names), `factVocabulary.js`, `factsOf.js`, `factLayers.js` and `institutions.js` (two atoms: `several taverns`, `a steward rules`),
`changeOfRuler.js`, `seatKept.js`, `defenseDisplay.js`, one plain line of the inn in `institutionDescNeeds.js`.

## Merges
lane/join-7 six times, the last at 7f91d9aa15 (its last step moves tests alone); and lane/r2-road at 2c17471a (it brings lane/r1-wealth), for the question of a house's description. Two conflicts with other lanes' words were settled by
keeping both: `npcData.js` (two imports at the end) and `linesThatFit.js` (the looks in turn of the people's lane, then the wants of r1-ties).

## Red, and why
Every test that names a file this lane touches was run on this lane (875 files), and each file that is red here was run on the joined copy without this lane's work (some of them on the joined copy a
step older). No test is newly red. What is red here is red there, under the same names:
the closed lists and counts that the chair signs (`presumedThings`, `presumptionClasses`, `samenessHideable`, `poolDominance`, `factLayers`, `observedShapeReaders`, `defenceFactReaders`, `proseNumerics`,
`proseComposed`, `proseDrawnAnchors`, `proseWaveGate`, `proseWiringCensus`, `sourceCitationIntegrity`, `priceLines`, `pageClashCensus`), the pinned births of the generators, `generationWorkerLazy` (the size of
the worker), `safetyReaderBytes`, `dossierPhoneFloorAllViews`, and the houses of the mesoamerican towns in `houseNameTwinsOwnHouse`.
Of the closed lists this lane moves these further: `presumedThings` and `presumptionClasses` (the new plain lines, and lines that left), `proseDrawnAnchors` and `proseComposed` (six lines of the corpus).
None was edited. `espionageRiderDormancyFence` stands: its number does not move.
Tests set to a new truth, each with its reason in the file: the food frames (three files), the chains by their printed names, the room to let, the span of twenty-two years, the fire's quarrel, the woodland
that counts, the two houses that leave a search of the Compendium, and the table of plain lines.

## What is next
Nothing is open in the two lists but what is marked left above. For the chair: the two new readings of the record in the vocabulary (`several taverns`, `a steward rules`) are the owner's to veto.

## How to run the proof again
`npx vitest run tests/domain/coherence/round1PlaceAtBirth.test.js tests/domain/coherence/round1PlaceAfterChange.test.js tests/domain/coherence/round1PlaceShutRoads.test.js tests/domain/display/foundingBesideItself.test.js tests/domain/display/historySiblingsShown.test.js tests/domain/display/plainLinesChurchWords.test.js`. To see them red, copy
`tests/domain/coherence/round1Place*` into a worktree of a5fd273f with node_modules linked, and run the first two there.

## New sentences, letter for letter, with where they stand
A number in braces or a word in braces stands for what the record puts there.
242. (houseNameLinesByCulture.js) "The memorial places nearest the wall are spoken for generations ahead, and {...} who holds them."
243. (houseNameLinesByCulture.js) "The seat of government: a palace, the chancery's offices, and audience halls."
244. (houseNameLinesByCulture.js) "The seat of government: a great hall, with its audience halls and the hall's household."
245. (institutionDescNeeds.js) "An inn with rooms, stabling, and a common meal, for the traders and travellers who pass."
246. (institutionDescNeeds.js) "An inn with rooms, stabling, and a common meal. Few travellers come this way."
247. (institutionDescNeeds.js) "An inn with rooms, stabling, and a common meal. Nobody has passed through since the siege began."
248. (institutionDescNeeds.js) "A house of worship built of stone."
249. (institutionDescNeeds.js) "A full tannery with several vats, which makes good leather for shoes, armour, and saddlery."
250. (institutionDescNeeds.js) "Carpenters, joiners, and furniture makers, for building and for fitting out."
251. (institutionDescNeeds.js) "Several alchemical workshops, close together."
252. (institutionDescNeeds.js) "Armourers, swordsmiths, and jewellers, each in workshops of their own."
253. (institutionDescNeeds.js) "The official announcer, who reads out proclamations and news at fixed times."
254. (institutionDescNeeds.js) "Tall, crowded blocks and tenement courts."
255. (institutionDescNeeds.js) "A loft of message birds, kept by people who declare nothing. The word arrives unsigned."
256. (institutionDescNeeds.js) "Bards, jugglers, and acrobats who pass through."
257. (institutionDescNeeds.js) "Says the sacraments and takes the tithe."
258. (institutionDescNeeds.js) "Copies letters, draws up simple contracts, and reads documents for people who cannot."
259. (institutionDescNeeds.js) "Grinds the grain of the people here, for a share of it."
260. (placeLines.js) "They could be driven out, and the merchants have been keeping records"
261. (placeLines.js) "Talks about the river and the people who {...}."
262. (placeLines.js) "Talks about the water and the people who {...}."
263. (placeLines.js) "and told the family it was the sea"
264. (placeLines.js) "Has a story for every landing along the coast."
265. (placeLines.js) "Weathered and loud, with an eye on the water."
266. (placeLines.js) "Cheerful and full of gossip, with a pipe always going."
267. (placeLines.js) "passes on what people are saying"
268. (placeLines.js) "It keeps the place in ale, and"
269. (placeLines.js) "Ale by the barrel, for the households here."
270. (placeLines.js) "Wine by the barrel, supplied by contract."
271. (placeLines.js) "A bed for the night, or some floor to sleep on."
272. (placeLines.js) "A room by the night or the week."
273. (placeLines.js) "Raw salt, for keeping food."
274. (placeLines.js) "Services mean a walk of a few miles to the {...}."
275. (placeLines.js) "Services mean the long walk to the {...}."
276. (placeLines.js) "A walk of a few miles to the {...} for {...}."
277. (placeLines.js) "A long walk to the {...} for {...}."
278. (placeLines.js) "The nearest {...} is the {...}'s, a few miles off."
279. (placeLines.js) "The nearest {...} is the {...}'s, a long walk away."
280. (placeLines.js) "Services mean the walk to the {...}, usually a few miles off."
281. (placeLines.js) "None of its own; the {...}'s lies usually a few miles away."
282. (placeLines.js) "None of its own; the {...}'s is a long walk away."
283. (placeLines.js) "the faithful make the long walk to the nearest village for the rites"
284. (placeLines.js) "argue about how close the houses may stand, who keeps watch at night and who pays for it"
285. (placeLines.js) "Those who want the houses set further apart"
286. (placeLines.js) "Households who cannot afford to rebuild"
287. (placeLines.js) "The people who run the land for its absent lord also hold the seat; land and rents come before other business."
288. (placeLines.js) "The merchants here run the place for a trading company based elsewhere; trade comes before other business."
289. (placeLines.js) "The clergy here run the place for a great temple elsewhere, and the faith decides what is allowed."
290. (placeLines.js) "The people who bear arms here run the place for an army based elsewhere, so its defence comes first."
291. (placeLines.js) "The few here who can work magic run the place for a mages' tower elsewhere, and decide everything else too."
292. (placeLines.js) "Craftspeople run the place for a guild elsewhere; prices, standards and apprenticeships come before other business."
293. (placeLines.js) "The people who run the black market also run the place for an owner who lives elsewhere."
294. (placeLines.js) "Residents trusted to run the place for an owner who lives elsewhere."
295. (placeLines.js) "spoken for generations ahead, and the book says who holds it."
296. (placeLines.js) "Sworn officials run it."
297. (placeLines.js) "Sworn officials run it, and while the siege lasts"
298. (placeLines.js) "The merchants do their trade in its yard."
299. (placeLines.js) "from which the {...} is ruled"
300. (placeLines.js) "The {...} is governed from here:"
301. (placeLines.js) "Covered lanes run between the houses, through shaded gateways"
302. (placeLines.js) "A shaded gateway leads into the yard between the houses"
303. (placeLines.js) "a shaded gateway leads into the yard between the houses"
304. (placeLines.js) "Gates and low walls divide the planted courts from the lane"
305. (placeLines.js) "A low wall and a gate close off the yard before the houses"
306. (placeLines.js) "a low wall and a gate close off the yard before the houses"
307. (placeLines.js) "Tiled houses with closed yards stand close together"
308. (placeLines.js) "A few houses with closed yards stand close together"
309. (placeLines.js) "a few houses with closed yards stand close together"
310. (placeLines.js) "A few whitewashed houses stand close together"
311. (placeLines.js) "stone and plaster houses with whitewashed courts stand close together"
312. (placeLines.js) "a few whitewashed houses stand close together"
313. (placeLines.js) "A straight lane runs between the houses to the oldest courtyard"
314. (placeLines.js) "A straight path runs between the houses to the oldest one"
315. (placeLines.js) "a straight path runs between the houses to the oldest one"
316. (placeLines.js) "The houses are grouped round shared wells and water channels"
317. (placeLines.js) "The few houses stand round a shared well"
318. (placeLines.js) "the few houses stand round a shared well"
319. (placeLines.js) "A raised path and a water channel run between the house compounds"
320. (placeLines.js) "A raised path runs from one house to the next"
321. (placeLines.js) "a raised path runs from one house to the next"
322. (placeLines.js) "Plastered house platforms face one another across a swept open yard"
323. (placeLines.js) "A few houses face one another across a swept yard"
324. (placeLines.js) "a few houses face one another across a swept yard"
325. (placeLines.js) "Latticed windows look out on the lane between the houses"
326. (placeLines.js) "A latticed window looks out on the yard between the houses"
327. (placeLines.js) "a latticed window looks out on the yard between the houses"
328. (placeLines.js) "Painted gables and fenced garden plots face the lane"
329. (placeLines.js) "Fenced garden plots lie between the houses"
330. (placeLines.js) "fenced garden plots lie between the houses"
331. (placeLines.js) "Small houses, each of a room or two."
332. (placeLines.js) "Small houses with low, flat roofs."
333. (placeLines.js) "Low houses with flat roofs and thick walls."
334. (placeLines.js) "Houses of more than one floor, with flat roofs and thick walls."
335. (traditionDescriptionTable.js) "honours the water"
336. (traditionDescriptionTable.js) "gives thanks for the water"
337. (traditionDescriptionTable.js) "is held for those who travel by water"
338. (traditionDescriptionTable.js) "honours the old customs"
339. (traditionDescriptionTable.js) "marks the customs of the place"
340. (traditionDescriptionTable.js) "remembers the old customs"
341. (traditionDescriptionTable.js) "honours the ground the place stands on"
342. (traditionDescriptionTable.js) "blesses the ground the place stands on"
343. (traditionDescriptionTable.js) "is held for the ground the place stands on"
344. (descWordsBritish.js) "Performs the sacraments and collects the tithes. One of the few here who can read."
345. (descWordsBritish.js) "Performs the rites and collects the offerings. One of the few here who can read."
346. (foundingBesideItself.js) "a military command, and the people who followed it"
347. (foundingBesideItself.js) "a dynasty that made this the centre of its realm"
348. (gone at the second reading; 486 stands for it)
349. (gone at the second reading; 487 stands for it)
350. (foundingBesideItself.js) "It stands on a road worn deep by long use."
351. (gone at the second reading; 488 stands for it)
352. (gone at the second reading; 489 stands for it)
353. (foundingBesideItself.js) "A river port, where the water runs deep and steady enough to take a loaded barge."
354. (gone at the second reading; 490 stands for it)
355. (gone at the second reading; 491 stands for it)
356. (gone at the second reading; 492 stands for it)
357. (gone at the second reading; 492 stands for it)
358. (foundingBesideItself.js) "A newcomer is asked by the first evening what work they mean to do."
359. (historyBesideItself.js) "a ledger that set down the wage theft once went round the labourers, and it has never been found"
360. (historyBesideItself.js) "a guild master's records went missing ahead of an audit, and were never found"
361. (historyBesideItself.js) "a journeyman was denied mastership, and had proof that the exam was rigged"
362. (historyBesideItself.js) "someone tested how quickly the place answered an alarm, and nobody had ordered a drill"
363. (historyBesideItself.js) "one of the watch was in the pay of the criminals, and was never named"
364. (historyBesideItself.js) "the loudest enemy of magic here was secretly using it"
365. (historyBesideItself.js) "a young reformer found records that weakened the old guard's claim to power, and they were hidden again"
366. (historyBesideItself.js) "the 'new idea' of those years had been tried once before, and had failed badly"
367. (historyBesideItself.js) "a key witness was never heard, for fear of what would follow"
368. (historyBesideItself.js) "the grandchild of an occupier officer lives here, and has told nobody"
369. (historyBesideItself.js) "the agents' handler was someone people trusted, and was never named"
370. (historyBesideItself.js) "the original charter was held in a private archive, whose owner disappeared"
371. (historyBesideItself.js) "a private archive held proof of which charter was older, and its owner disappeared"
372. (historyBesideItself.js) "the departed leader left a sealed paper naming a successor, and it was never read"
373. (historyBesideItself.js) "a family ruined in the panic blamed a rival for it, and its descendants still want proof"
374. (historyBesideItself.js) "the fire took exactly the houses that one power wanted cleared, and few people believed that it was chance"
375. (historyBesideItself.js) "a healer who profited enormously during the plague was asked how they stayed untouched, and never answered"
376. (historyBesideItself.js) "the evidence that convicted the heretic was fabricated, and a witness left a letter that says so"
377. (historyBesideItself.js) "there was an ordinary explanation for the miracle, and the person who could have given it was kept quiet"
378. (historyBesideItself.js) "somebody outside paid for the uprising, and their heirs have come to collect"
379. (historyBesideItself.js) "something won in the revolt was taken back bit by bit, and people here have not forgotten it"
380. (historyBesideItself.js) "there was a paper that would have settled the question of legitimacy, and both sides preferred it lost"
381. (historyBesideItself.js) "what the newcomers fled from followed them here"
382. (historyBesideItself.js) "Papers left by the earlier occupiers name the people who helped them"
383. (institutionDescChurchTwins.js) "Performs the rites and gathers the offerings. One of the few here who can read."
384. (institutionDescChurchTwins.js) "Says the rites, takes the offerings. One of the few here who can read."
385. (institutionDescChurchTwins.js) "The high priest's seat."
386. (institutionDescChurchTwins.js) "A great house of worship."
387. (institutionDescPlain.js) "Levies duties on goods that come and go by water or by road. Sworn officials run it."
388. (institutionDescPlain.js) "Duties are taken here on goods that come and go by water or by road. Sworn officers run it."
389. (institutionDescPlain.js) "Public baths with heated water. Nowhere in the town is better for rumour and news."
390. (institutionDescPlain.js) "Strikes coin under charter, and gives the region one currency. Whoever grants the charter takes a profit on every coin while precious metal reaches the dies."
391. (institutionDescPlain.js) "A mill with the sole right to grind grain here. Few people like the miller for it."
392. (institutionDescPlain.js) "A council of senior druids who govern how their circle deals with the settlement around it."
393. (institutionDescPlain.js) "The seat of government: a palace, the chancery's offices, and audience halls."
394. (institutionDescPlain.js) "A lasting circle. It costs a great deal to make and to keep, and takes great skill in magic."
395. (institutionDescPlain.js) "Levies duties on goods entering and leaving by the main roads. Sworn officials run it."
396. (institutionDescPlain.js) "Duties are taken here on goods passing along the main roads. Sworn officers run it."
397. (institutionDescPlain.js) "Underground drainage, which keeps the place healthier."
398. (institutionDescPlain.js) "A fixed teleportation circle. Building and upkeep cost enormous sums."
399. (institutionDescPlain.js) "A permanent teleportation circle. Its use is restricted and its upkeep dear."
400. (institutionDescPlain.js) "The bishop's seat."
401. (institutionDescPlain.js) "A sale of local goods every fifth day. A charter from crown or lord is required."
402. (institutionDescPlain.js) "A sale of local goods every fifth day."
403. (institutionDescPlain.js) "Levies duties on goods entering and leaving by road. Sworn officials run it."
404. (institutionDescPlain.js) "Everyone brings their grain to this mill, for nowhere else may grind it. Whoever keeps it is seldom liked."
405. (institutionDescPlain.js) "Milling here is a monopoly, and whoever holds it is resented for it."
406. (institutionDescPlain.js) "No mill of its own. Grain is taken elsewhere to be ground, and milling at home is often forbidden."
407. (institutionDescPlain.js) "Grain goes to a mill elsewhere, and grinding it at home is commonly against the law."
408. (institutionDescPlain.js) "Can read and write. Copies letters, draws up simple contracts, and reads documents for people who cannot."
409. (institutionDescPlain.js) "Administers the sacraments and gathers the tithe. One of the few here who can read."
410. (institutionDescPlain.js) "Says the sacraments, takes the tithe. One of the few here who can read."
411. (institutionDescPlain.js) "A shared bath fed with heated water, where the town's talk collects."
412. (institutionDescPlain.js) "The official announcer, reading proclamations, market prices, and news in the market squares at set hours."
413. (institutionDescPlain.js) "Calls proclamations, prices, and news in the market squares at fixed times."
414. (institutionDescPlain.js) "The seat of a great mage."
415. (institutionDescPlain.js) "A palace with the chancery's offices, audience halls, and clerks' bureaux, from which the metropolis is ruled."
416. (institutionDescPlain.js) "The metropolis is governed from here: a palace, the chancery's offices, and halls of audience."
417. (institutionDescPlain.js) "A criminal syndicate the city has never rooted out."
418. (institutionDescPlain.js) "The criminal syndicate the city has never rooted out."
419. (institutionDescPlain.js) "An underworld power the city has never rooted out."
420. (institutionDescPlain.js) "The elders, agreeing among themselves, settle what the community holds in common."
421. (institutionDescPlain.js) "Shared affairs are decided by the common consent of the elders."
422. (institutionDescPlain.js) "The village elders decide shared affairs together, and the old families settle things among themselves."
423. (institutionDescPlain.js) "Shared business is settled by the elders together. The old families decide among themselves."
424. (institutionDescPlain.js) "The elders of the old families settle the village's affairs between them."
425. (institutionDescPlain.js) "A quarter given to prostitution."
426. (institutionDescPlain.js) "Prostitution, for those who can pay."
427. (institutionDescPlain.js) "Common grazing held by the village as a whole, next to the open fields."
428. (institutionDescPlain.js) "An inn for the traders, pilgrims, and wayfarers who pass. Beds, a stable, and a shared table."
429. (institutionDescPlain.js) "An inn catering to whoever the road brings, merchants and pilgrims among them. There are rooms and stabling, and a common meal."
430. (institutionDescPlain.js) "A lord's steward collects rents and enforces the authority of the manor."
431. (institutionDescPlain.js) "A steward in the lord's service, gathering the rents and pressing the authority of the manor."
432. (institutionDescPlain.js) "Acting for the lord, the steward takes in the rents and holds the writ of the manor."
433. (institutionDescPlain.js) "Speaking Stones, paired and linked into a network, each station priced like a merchant's house and held only by the richest powers."
434. (institutionDescPlain.js) "Speaking Stones, paired and linked into a network, each station priced like a merchant's house and held only by the richest powers."
435. (institutionDescPlain.js) "Coin struck under charter. It sets a single standard of currency across the region and returns a steady revenue through seigniorage."
436. (institutionDescPlain.js) "Makes coin under charter. The coin is the region's standard, and the seigniorage on it is a large and steady revenue."
437. (institutionDescPlain.js) "Turns refined precious metal into standard coin. It runs only under charter, and earns whoever granted it no small revenue."
438. (institutionDescPlain.js) "Under charter, coin of one standard is struck here from refined precious metal. The grant is worth a good deal to whoever holds it."
439. (institutionDescPlain.js) "A council of elder druids who answer for their circle's standing in the town."
440. (institutionDescPlain.js) "An appointed governor rules, and the city operates as a noble fief."
441. (institutionDescPlain.js) "Rule falls to an appointed governor, the city being worked as a noble's fief."
442. (institutionDescPlain.js) "The crown governs the city from here. The city gains standing by it, and is watched closely."
443. (institutionDescPlain.js) "The crown governs here at first hand, and watches closely. The place has standing by it."
444. (institutionDescPlain.js) "The crown's own seat of government. It gives the place standing, and nothing here goes unnoticed."
445. (moodOfPlace.js) "A rack of drying fish stands beside the way in."
446. (moodOfPlace.js) "Someone is gutting fish in a doorway, and the gulls are watching."
447. (moodOfPlace.js) "Some people in {...} work with fish, and now there is almost none."
448. (moodOfPlace.js) "Some people in {...} work with fish, and their clothes smell of it."
449. (moodOfPlace.js) "Someone is mending a net, and says that there are few fish to catch."
450. (moodOfPlace.js) "A gutting knife hangs by a doorway, its blade worn thin with use."
451. (moodOfPlace.js) "A gutting knife hangs by a doorway, and it has not seen much use of late."
452. (moodOfPlace.js) "A dog is asleep on a heap of fishing net."
453. (moodOfPlace.js) "A loom is going behind a shutter somewhere in {...}."
454. (moodOfPlace.js) "A few lengths of cloth hang drying in a yard."
455. (moodOfPlace.js) "A few animals stand in a pen beside the road."
456. (moodOfPlace.js) "Only a few cattle low in the pens of {...}."
457. (moodOfPlace.js) "A stall sells candles and tokens to anyone who has come to pray."
458. (moodOfPlace.js) "A visitor in a travel-stained cloak is waiting to go in and pray."
459. (moodOfPlace.js) "A pilgrim caught here by the siege is buying a candle at a stall."
460. (moodOfPlace.js) "A pilgrim the siege has kept from going home is waiting to go in and pray."
461. (moodOfPlace.js) "One sign in {...} offers enchanting by the hour."
462. (moodOfPlace.js) "One sign in {...} still offers enchanting, but the work is slow for want of what it takes."
463. (moodOfPlace.js) "Someone here works spells, and the air prickles outside the door."
464. (moodOfPlace.js) "There is hammering at a forge in {...}, where a blade is being made."
465. (moodOfPlace.js) "Barrels are stacked by the brewhouse door, and a cart is being loaded with more."
466. (moodOfPlace.js) "Barrels are stacked by the brewhouse door, all of them to be drunk here."
467. (moodOfPlace.js) "Someone is sawing wood in a yard."
468. (moodOfPlace.js) "A few bundles of drying herbs hang by the stalls, and you can smell them from the lane."
469. (npcInteriorityRead.js) "in a place that sells {...}"
470. (printedNames.js) "Boatbuilding and water transport"
471. (printedNames.js) "Care of the poor"
472. (generalStateProse.js) "some twenty years'"
473. (generalStateProse.js) "some twenty years"
474. (generalStateProse.js) "some twenty years on"
475. (generalStateProse.js) "some twenty years old"
476. (foodways.js) "Each holding grows for its own table, and there is {A} besides."
477. (foodways.js) "Its own fields give it grain, and there is {A} besides."
478. (settlementQuickGuide.js) "built in timber compounds beside common land, between river and forest"
479. (epithetShown.js) "older than anything written down here"
480. (the corpus) "{settlement} relies on help beyond ordinary work, so it must keep on good terms with those who give it."
481. (the corpus) "Some of the work done for {settlement} is work that few can do, and the town has come to lean on it without ever deciding to."
482. (the corpus) "{settlement} leans on the people who give it help beyond ordinary work. If that help stopped, the town would soon feel it."
483. (the corpus) "Those in the monastery keep their own hours, and the rest of {settlement} leaves them to it."
484. (the corpus) "Anyone new to {settlement} who needs a meal or a bed is sent to the monastery."
485. (the corpus) "The monastery answers to its own order before it answers to whoever governs {settlement}."
486. (foundingBesideItself.js) "It stands along a road."
487. (foundingBesideItself.js) "The road runs past its doors."
488. (foundingBesideItself.js) "It stands where the roads meet."
489. (foundingBesideItself.js) "It stands at the water's edge, on the bank of the river."
490. (foundingBesideItself.js) "It stands on the coast beside a sheltered anchorage."
491. (foundingBesideItself.js) "A coastal settlement that faces the water."
492. (foundingBesideItself.js) "It stands {...}."
493. (foundingBesideItself.js) "Established along a road route."
494. (foundingBesideItself.js) "It stands beside the road."
495. (foundingBesideItself.js) "Built at a major crossroads."
496. (foundingBesideItself.js) "Built where two roads cross, and laid out around the crossing."
497. (foundingBesideItself.js) "A crossroads settlement."
498. (foundingBesideItself.js) "It stands on the bank of the river."
499. (foundingBesideItself.js) "Built on the river, which gives the place its water."
500. (foundingBesideItself.js) "It stands where the water runs deep enough to unload a boat."
501. (foundingBesideItself.js) "A port on navigable water."
502. (foundingBesideItself.js) "Built around a landing."
503. (foundingBesideItself.js) "A river port on navigable inland water."
504. (foundingBesideItself.js) "An inland river port."
505. (foundingBesideItself.js) "A seaport."
506. (institutionDescChurchTwins.js) "Performs the rites and receives the offerings."
