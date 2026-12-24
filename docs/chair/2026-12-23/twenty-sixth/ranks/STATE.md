STATE: seat RANKS, 2026-12-24, lane/ranks-2026-12-24 (cut from lane/coherence-2026-12-24 at e04c00436d)

REPORT
- All five parts are done and pushed. The story of the spies (espionageRiderDormancyFence) was run once at the end: its number has not moved, nine of nine green.
- Nobody's age is shown or said anywhere: pages, book, Foundry files, shared copies and downloads. The age stays in the record.
- A person's place in a power is what their institution gives, times its loyalty, competing interests and ties. Above it stand only whoever holds the seat, a power's speaker, a noble house's lord and a place given by hand. Nobody leads two powers.
- A tie that leans on a place is asked again after the final places. One the maker made or worded is never touched.
- A power's own people move its figure by a tenth at most, and never the seat.
- One function does all of it, at a birth and at the end of every change; the older ways of moving people at the end of a change are gone.
- One case is red by this order and waits for the chair: readersFaceCases.test.js asks the served card for an age (FOR THE CHAIR, first line).
- Gates green: typecheck:ratchet, typecheck:domain:strict, lint. The other reds stand at the base too and are named below.

WHERE EACH THING STANDS
- A, nobody's age: f3781a4c5, 4f27fbc52. The age stays in the record; no page, book, Foundry file, shared copy or download holds it.
- B, the sum: src/generators/people/standing.js (STANDING_TUNING, TIE_SIGNS), settleStanding.js (the one function).
- B, at a birth: narrativeGenerator.js ranks by what the institutions give, makes the ties, then the conflicts, then calls the one function; crisisPeople.js calls it again with the people a crisis brings, before their goals; the regeneration of the people calls the same.
- B, after a change: src/domain/townEdit/placesAnew.js, asked once by door.js at the end of every step, whatever the step was. The ways of removePerson.js, houseCrisis.js, addPerson.js, crownHeir.js and rulerChoose.js of moving people at the end are gone.
- B, a place the maker gave by hand: npcs[].handPlaces, stamped by the two hands that write a membership (npcOps.js, settlementPendingEditWriters.js).
- B, a power with members and nobody first prints the line it printed with no member (stressPowerFaces.js, PowerTab.jsx, PowerStrata.jsx).
- C, the ties: src/generators/people/tiesFollow.js; what a tie was made as stands in townPlaces.ties, the maker's own in townPlaces.made.
- D, the unity: src/generators/people/unity.js, laid by weightPass.js at a birth and by placesAnew.js after a change; what it moved stands in townPlaces.unity, so a step works without it.
- E, the cases: tests/generators/people/{standing,tiesFollow,unity}.test.js, tests/domain/townEdit/placesAnew.test.js, tests/domain/people/nobodysAge.test.js, tests/data/noAgeInThePeoplesPools.test.js, tests/helpers/placesHold.js.
- E, the counts for the chair: ranks/scripts/count-ranks.mjs (its head says how to run it).

RE-AIMED
Each has its dated line in the file. No test is deleted, skipped or weakened; no floor or ceiling is moved.
- By the rule "nobody leads two powers": tests/generators/people/castPowers.test.js (ranks of a power without a first start at the second; the second floor of a power left the oracle with the rule, 480 births where there were 240), nobleFaces.test.js, seatKeeperContender.test.js (its alone list is empty now), tests/domain/seat/rulerOfOnePower.test.js.
- By the final places, other towns of the same family: tests/domain/seat/seatChainHolder.test.js, tests/domain/bar4PeopleKinds.test.js, tests/domain/bar7OrderUnderTheLaw.test.js, powerProseNameInSentences.test.js, powerRenameWritesOnce.test.js, tests/domain/people/hallDecidesUnderOccupation.test.js, tests/generators/bar2People2Trade.test.js, bar3PeopleTies.test.js, tailTies2Batch1.test.js, tests/generators/people/boundCardLines.test.js (sample extended), tests/lint/governmentNeverAPower.walker.test.js.
- tests/domain/seat/seatOffice.test.js, "the DM's view": the search of the family found no city that shows it, so the case gives the second of Merchants a Military place itself.
- The editor's own: tests/domain/townEdit/{addPerson,bookOfWorkings,houseAdd,personAttributeName,personAttributeTemperament,personAttributeTie,removeEntry,removePerson}.test.js: a change lays everybody's place again, so the lists of what changed and the comparisons of the rest of the record name townPlaces, places and ties too.
- tests/domain/townEdit/weightSeamOtherKinds.test.js: the rule of weight is read on the figures under the unity, on both sides.
- tests/domain/factionRename.test.js: its fixture holds the two new places of a power's name.
- Declared lists: tests/lint/{entropyRootCensus,heldKeyWriterCensus,proseWiringCensus,ruinFilterRoster}.walker.test.js, tests/generators/weightPass.test.js (its imports), tests/lib/exportCarriesNoSeed.test.js (a comment), tests/lint/.tuning-register.json (STANDING_TUNING, UNITY_TUNING in, unsigned drafts; CAST_POWERS_TUNING and two rows of rulerOfOnePower.js out), scripts/mutation-coverage-manifest.json, src/domain/edit/recordRegister.js, docs (M-INC-READERS.md, one citation).
- In A: tests/domain/voices/voicesRoots.test.js, tests/generators/pdfCureMentorElderFirst.test.js, tests/generators/people/{nameMaker,namesOwnLanguage,tieKindWiden}.test.js, tests/pdf/printedDossierCures.test.jsx, tests/lint/stablePickIds.baseline.json.

FOR THE CHAIR
- STAYS RED, a case under tests/security, so not touched: tests/security/readersFaceCases.test.js, "the ruler's card holds only the work, the houses, the dress and the manner a ruler of the folk's may have", lines 107-108. It asks the served card for physical.age 'forty', which the order's part A takes out. Output: "the priest: expected [ undefined, ArrayContaining ] to deeply equal [ 'forty', ArrayContaining ]". Its cure is the case's own line: no age on the served card.
- RED BEFORE THIS LANE AND STILL (each run at e04c00436d too, the same case red there): tests/security/readersFace.pglite.test.js ("places born with another power in the seat"), readersFaceHides.pglite.test.js ("the towns born with a hidden power"), readersFaceWhole2.test.js ("the reader's face has the honest twin's keys"); tests/domain/editWorldFactResources.test.js (A2, A6), tests/domain/editKit/readyTexts.test.js ("the pressure line"); tests/generators/weightPass.test.js (i) and (ii); three of tailTies2Batch1.test.js; rows of bar2People2Trade.test.js and bar3PeopleTies.test.js whose names the names lanes moved; two of powerProseNameInSentences.test.js; seatKeeperContender.test.js ("the contender keeps its people"); three of hallDecidesUnderOccupation.test.js; faultsTools, mutationCoverageManifest (crisisWants), hookTablesDeclared, tieProseDeclared; among the lint walkers: heldKeyWriterCensus A3, entropyRootCensus (the whole count: one over its record at the base, two now; the second is the site in placesAnew.js, declared in the same case), domainAnyCastBaseline, negativeAssertionAnchor, writerReach, observedShapeReaders, poolDominance, sovereigntyLighting.
- tests/lint/domainGeneratorsBoundary: red at the base too. Its frozen list is a ceiling, so I added nothing. The new edges to rule on: addPerson.js to settleStanding.js and standing.js; removePerson.js to settleStanding.js and tiesFollow.js; houseCrisis.js to settleStanding.js; houseWorking.js and importFit.js to unity.js; placesAnew.js to narrativeGenerator.js, castPowers.js, mintTitles.js, settleStanding.js, standing.js and unity.js; placesMade.js to tiesFollow.js. All follow from the one function standing among the generators and being asked by the editor.
- The tuning inventory needs its refreeze, red at the base too: STANDING_TUNING and UNITY_TUNING came in as unsigned drafts, CAST_POWERS_TUNING went.
- Any count the chair has of who stands first, of quarrels by power or of ties by kind was taken on other places: to be run again. The counting script: docs/chair/2026-12-23/twenty-sixth/ranks/scripts/count-ranks.mjs.
- New keys of the record, none of them given to a reader: npcs[].handPlaces, npcs[].allegiance.guildPush and townPlaces {ties, unity, made}.
- A record of an older law, which stores no seat: the row that rules is the office alone, and the power behind it is read from the first place of whoever holds it. So the holder leads both there (standing.js, isOfficeApart), but never a power the crisis itself brought, which finds its own speaker. The new law's settlements never have it.
- A small place where the keeper of an empty seat is the only member of another power: that power has no first and prints its line, where the keeper led it before.
- Not recorded by me, for the chair to record: src/components/organic/samples/towns/city.houses.json, city.people.json, tests/fixtures/crimeOldTown.probe-city-0.json, tests/fixtures/legacy-saves/people-car-v1-2026-11-07.json, tests/fixtures/poolLinesBeforeOneSpelling.json.
- Copies the server stored before this are not rewritten.
- The sign of each kind of tie (standing.js, TIE_SIGNS), whole:
- econ_crim_blur (Commercial Complicity): 0 neither
- econ_crim_exploitation (Protection Arrangement): -1 distrust
- mil_crim_corruption (Corrupt Arrangement): +1 trust
- mil_crim_suppression (Active Suppression): -1 distrust
- econ_mil_contract (Security Contract): 0 neither
- rel_mil_crusader (Sacred Commission): +1 trust
- rel_crim_fraud (Institutional Cover): +1 trust
- mag_crim_market (Arcane Supplier): 0 neither
- gov_econ_dependence (Financial Dependence): 0 neither
- gov_mil_friction (Jurisdictional Tension): -1 distrust
- peer_rivalry (Professional Rivalry): -1 distrust
- mentor_legacy (Mentor and Successor): +1 trust
- mutual_leverage (Mutual Leverage): 0 neither
- wary_alliance (Pragmatic Alliance): +1 trust
- genuine_respect (Genuine Respect): +1 trust
- old_debt (Outstanding Debt): 0 neither
- family_complication (Family Complication): 0 neither
- bitter_history (Unresolved History): -1 distrust
- patron_favour (Patron and Client): +1 trust
- elder_counsel (Trusted Counsel): +1 trust
- shared_calling (Shared Calling): +1 trust
- shared_allegiance (Shared Allegiance): +1 trust
- precedence_rivals (Rivals for Precedence): -1 distrust
- long_acquaintance (Long Acquaintance): +1 trust
- conscience_counsel (Counsel of Conscience): +1 trust
- money_on_account (Money on Account): 0 neither
- secret_between (A Secret Between Them): 0 neither
- The kinds that lean on a place (tiesFollow.js, LEANS), whole, each with what must hold:
- patron_favour (Patron and Client): the one who does the favours stands no lower than the one who owes them (tieWiden.js)
- elder_counsel (Trusted Counsel): the two do not hold the same best place; the one whose counsel is asked has the better (tieWiden.js)
- precedence_rivals (Rivals for Precedence): the two stand one place apart in one power (tieWiden.js)
- econ_mil_contract (Security Contract): the one who pays the guards stands no lower than the one paid
- econ_crim_exploitation (Protection Arrangement): the one paid for protection stands no lower than the one who pays

GAPS CLOSED, EACH WITH THE SMALLEST THING
- seatTheClaimedKind stays last, after the final ranks: its line is dealt before them.
- The unity is held to a tenth for each figure in whole points, and the hundred is kept: what the rounding would add past it goes to the next power.
- A hidden power keeps its figure.
- A person who joins a power, or whose power comes back, takes the shares their institution gives now, as at a birth; whoever was made to speak for a power that went speaks for it again where it comes back.
- One seated for a power alone, with no share in it, gives way where that power's own people are back.
- Records without allegiance.guildPush count no push of the criminals.
- A settlement saved before this moves at its first edit that touches what the sum reads, not before.
- importFit.js reads the powers without the unity, as the birth's own writer did when it wrote the imports.

LEFT, AND WHY
- Not dealt again after a change: the texts of position and constraint, the influence a birth raised, handlers still standing, what a crisis's people want, the Notable connection, hooks. Each is a line its writer deals once; the places they name are read where they are printed.
- The conflicts of a birth are drawn from the first ties, as the order has it.
- An allegiance whose holder becomes first is not withdrawn.
- Put back, but older than this order: a crisis the birth itself had gives other figures when taken out and put back; the goals of the people touched are dealt again; an institution that goes takes its people with it, so only one nobody speaks for returns whole.
- "Says little and sends you to someone younger.": named by readerFace.js and migration 254, which are not mine.
- Lines that count a few years, or call a thing or a body weathered: they tell no age.
- A shared copy gives no grounds of family, roots or memory where they were read from the age; a file read back in has no ages.

THE LINES REWORDED IN A, OLD AND NEW
src/data/npcData.js
- old: bows their head a fraction to anyone older
  new: bows their head a fraction to anyone of standing
- old: hair prematurely grey for their apparent age
  new: hair of two colours, parted where they meet
- old: sun-darkened skin that suggests years outdoors
  new: sun-darkened skin that suggests a life outdoors
- old: Die old, in their own bed (an unusual ambition for the role)
  new: Die in their own bed (an unusual ambition for the role)
- old: Find an apprentice worth investing time in before they become too old to train anyone
  new: Find an apprentice worth investing time in, so that the craft does not end with them
- old: Pay off the building and own it outright before they're too old to work it
  new: Pay off the building and own it outright before the work wears them out
- old: Complete the comprehensive work they've spent thirty years building towards
  new: Complete the comprehensive work they've spent half a lifetime building towards
- old: Someone has been drilling young men in a field at dusk, well, and without anyone's leave.
  new: Someone has been drilling men in a field at dusk, well, and without anyone's leave.
- old: A young trader has been undercutting them in ways that shouldn't be possible on their claimed capital.
  new: A new trader has been undercutting them in ways that shouldn't be possible on their claimed capital.
- old: A family they once ruined has a son who has just come of age, and he has started asking where they sleep.
  new: A family they once ruined has a son who has just come home, and he has started asking where they sleep.
- old: A youth they once caught stealing and let go has grown up and come to thank them, a little too publicly.
  new: A thief they once caught and let go has done well since and come to thank them, a little too publicly.
- old: The oldest resident refuses to speak about a specific year. Others confirm the year exists. No one remembers what happened.
  new: The one who has lived here longest refuses to speak about a specific year. Others confirm the year exists. No one remembers what happened.
- old: A young couple from two families who do not speak have been seen together, and both families have noticed.
  new: A couple from two families who do not speak have been seen together, and both families have noticed.
- old: The two oldest neighbours have not spoken in forty years, and one has just sent the other a gift.
  new: Two neighbours have not spoken in half a lifetime, and one has just sent the other a gift.
- old: ${s.name} learned the work at ${r.name}'s side for seven years.
  new: ${s.name} learned the work at ${r.name}'s side for years.
- old: ${s.name} spent seven years at ${r.name}'s side.
  new: ${s.name} spent years at ${r.name}'s side.
- old: A younger relative has begun trading on the connection
  new: A relative has begun trading on the connection
- old: ${r.name} and ${s.name} fought a duel in their youth. Both survived
  new: ${r.name} and ${s.name} once fought a duel. Both survived

src/data/people/titleSecretsPresentations.js
- old: Told a young man his death was near, and he did something desperate because of it
  new: Told a man his death was near, and he did something desperate because of it
- old: Grey, broad and scarred, with a soldier's handshake
  new: Broad and scarred, with a soldier's handshake
- old: Grey, thin and watchful, with ink on the fingers
  new: Thin and watchful, with ink on the fingers
- old: Old, slow-moving and kind. Everyone stops to greet them, and they know every name.
  new: Patient and kind. Everyone stops to greet them, and they know every name.
- old: Watchful under the wrinkles. Takes a long look before saying anything.
  new: Watchful, and never the first to speak. Takes a long look before saying anything.
- old: Says little and sends you to someone younger.
  new: Says little and sends you to someone else.
- old: Grey-haired, steady and kind. Everyone in the household defers to them.
  new: Steady and kind. Everyone in the household defers to them.
- old: Old, steady and kind, with the respect of every household nearby.
  new: Steady and kind, with the respect of every household nearby.
- old: Old, slow and short with anyone who interrupts the work.
  new: Slow, and short with anyone who interrupts the work.
- old: Old, calm and weathered, with earth on the hands
  new: Calm and weathered, with earth on the hands
- old: Is far older and weaker than anyone believes, and could not
  new: Is far weaker than anyone believes, and could not
- old: Its eyes follow you with patient, ancient interest.
  new: Its eyes follow you with patient interest.

src/data/rareSecrets.js
- old: The two are of an age now to be told, or to find out
  new: Both are grown now, and could be told, or could find out
- old: Has kept a thumb on the scale for twenty years, a grain at a time
  new: Has kept a thumb on the scale for years, a grain at a time
- old: Was sent here to kill someone, and has stayed eleven years without doing it
  new: Was sent here to kill someone, and has stayed for years without doing it
- old: Was born old and grows younger each year, and no one here has known them long enough to notice
  new: Lives their years backwards, and no one here has known them long enough to notice
- old: Has not aged a day in forty years, and moves on before people count
  new: Does not age at all, and moves on before people count
- old: Has not been angry in twenty years, and is saving all of it for one person
  new: Has not been angry in years, and is saving all of it for one person
- old: Anyone with that face would be of an age to ask questions now
  new: Anyone with that face could come asking questions now
- old: Has loved the same person for forty years and never once said so
  new: Has loved the same person for half a lifetime and never once said so
- old: Was raised by wolves until the age of seven, and has told everyone it was an aunt
  new: Was raised by wolves as a child, and has told everyone it was an aunt
- old: Comes of a family in which no one has ever grown old, and has begun to put things in order
  new: Comes of a family in which everyone dies early, and has begun to put things in order
- old: Will inherit a fortune the day a certain old woman dies, and has started visiting her with soup
  new: Will inherit a fortune the day a certain widow dies, and has started visiting her with soup
- old: The old woman is no fool
  new: The widow is no fool
- old: Carried a great house's letters for twenty years, and drives a cart here
  new: Carried a great house's letters for years, and drives a cart here
- old: Belongs to an age three centuries gone, and is still learning
  new: Belongs to an age long gone, and is still learning

src/data/people/goalFamilies.js
- old: Grow old without ever having to look over their shoulder.
  new: Live without ever having to look over their shoulder.
- old: Grow old in peace, with their secrets still their own.
  new: Live out their days in peace, with their secrets still their own.
- old: Grow old with what {handler} knows still kept quiet.
  new: Live out their days with what {handler} knows still kept quiet.

src/data/people/handlerTieLines.js
- old: When ${r.name} was young and had no friends, ${s.name} paid the fees
  new: When ${r.name} was starting out and had no friends, ${s.name} paid the fees

src/data/voices/liarLines.js
- old: People here mostly live to a good old age.
  new: People here mostly die in their own beds.
- old: People die of old age here.
  new: People die in their beds here.

src/data/troubleHooks.js
- old: An old woman's savings have gone from under her floor
  new: A widow's savings have gone from under her floor

src/generators/power/conflictIssues.js
- old: An old man remembers where the line ran, and both sides have sent someone to sit with him.
  new: One man remembers where the line ran, and both sides have sent someone to sit with him.

src/data/voices/saidLines.js
- old: I came here young enough to learn the work from local hands.
  new: I came here as a child, and learned the work from local hands.
- old: Came here young. Stayed.
  new: Came here as a child. Stayed.
- old: Coming young meant I learned the place before I learned to bargain.
  new: Coming as a child meant I learned the place before I learned to bargain.
- old: Arriving young, I owe the place more than it owes me.
  new: Arriving as a child, I owe the place more than it owes me.
- old: I was too young to see {event}, but I\'ve heard it told a hundred times.
  new: {event} was before my time, but I\'ve heard it told a hundred times.
- old: Too young for {event}.
  new: {event}? Before my time.
- old: The older folk love telling me about {event}.
  new: Those who saw it love telling me about {event}.
- old: I like hearing the old ones talk about {event}.
  new: I like hearing those who saw it talk about {event}.
- old: I\'d like to pass on what I know to someone younger.
  new: I\'d like to pass on what I know to someone new to it.
- old: Wild meat is tough on old teeth.
  new: Wild meat is tough on the teeth.
- old: There\'s comfort in growing old among people you\'ve known all your life.
  new: There\'s comfort in living among people you\'ve known all your life.
- old: It doesn\'t feel as close as it did when I was young.
  new: It doesn\'t feel as close as it once did.
