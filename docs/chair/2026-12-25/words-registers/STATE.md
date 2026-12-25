# WORDS REGISTERS: the registers and the walkers follow the words

Lane `lane/words-registers-2026-12-25`, cut at a923510b5d. The pass over the sentences is e604dbd5d4..a923510b5d.
Order: the tests of tests/lint, tests/docs, tests/copy, tests/architecture, tests/audit, tests/fixtures and the registers
that scripts keep are set to the new sentences. One sentence a person reads is changed here, by the chair's word.

## What stands
- Read: the head notes of both doors, both rule books, both walkers.
- Measured, before any change:

| door | at e604dbd5d4 (before the pass) | at a923510b5d (after it) |
|---|---|---|
| scripts/presumption-classes-door.mjs --check | 2183 hits, 2165 banked, 28 fresh, 10 stale | 2123 hits, 2165 banked, 471 fresh, 513 stale |
| scripts/presumed-things-door.mjs --check | 91 fresh, 58 stale, 1 first-register stale | 1033 fresh, 941 stale, 209 first-register stale |

So 28 and 91 fresh lines stood before the pass; they are old, not the pass's.

- PIECE 1, the two registers of what a line presumes. Both doors now say: nothing fresh, nothing stale.

| register | rows before | carried to new words | named one by one | gone | rows now |
|---|---|---|---|---|---|
| presumptionClasses | 2165 | 432 | 39 (17 of the pass, 22 older) | 81 | 2123 (the ceiling) |
| presumedThings, arm 1, both registers | 6013 | 939 | 94 (25 of the pass, 69 older) | 211 | 5896 |

  - Both doors have a new step, `--follow <folder>` (scripts/lib/registerFollow.mjs). It reads CARRIED.tsv and NAMED.tsv,
    proves every row over the sources (the old words stood before, the new words stand at a923510b5d, one old row to one
    new row) and writes nothing if one row fails or if the count would grow.
  - CARRIED.tsv: 1276 rows by the pairs (the same slot of the diff), 72 read in the diff by hand, 23 reworded by an
    earlier lane before the pass (the commit is named). The 44 pairs least like each other were read by eye; the rest
    stand on their slot alone.
  - NAMED.tsv: 133 lines without a banked old form, each with why it may stand. None needed a new condition: each is bound to
    its house, title, crisis or key, or the walker's word is a false alarm. 91 of them stood before the pass.
  - Of the lines to look at first: the siege tension prints only in its `besieged` form; the siege goals only under
    SIEGE_GOALS.under_siege; the three wartime lines only under ke('wartime'), the soldiers who pray only where soldiers
    stand; the market quarters only with the city's market squares; the song is a false alarm.
  - Arm 2 (what 360 births print): two war rows carried, four rows gone with their words.
  - Three strip sites that stood before the pass are banked as `not-a-draw`: two lookups and a list printed whole.
- Rulings I took, open to a veto: the 91 older lines and the 23 rows reworded before the pass are written down too, under
  names of their own (`before`, `earlier`), so that both walkers guard again.

- PIECE 2, the other registers and walkers. Set to the new words, each through its own door where it has one:
  siegeLines (21 rows follow, 18 leave, 1 joins), claimExclusions, priceLines, partyPlacingLines, stable pick ids (its door:
  1253 re-worded, 11 older ids added, none retired; no line moved to another id), samenessHideable (bank and readings carried
  slot by slot over both trees), factLayers, oneSpelling, personMentionCase (the they-table), the byte ledger of the state
  prose (18 KB less), the wiring census (its own script), proseMoveGrammar, proseEntryContradiction, institutionLabelSeam,
  and planted quotes in four more. The soak's crime check (tests/audit) is
  proved on the words of today beside its old pages. tests/copy: the landing, the culture lines, the Compendium, the legal pins (one sentence
  each on Terms and Privacy), four ruled rows, the voice ledger (shrunk).
- THE CONDITIONS OF THE LINES: 34,134 rows of the exported tables of 720 modules read before and after the pass, row by row (needs, excludes,
  crisis, marks, twins, tags). No such line lost a
  condition (a table inside a function is not seen by this reading). The only two that moved are the two famine marks added at a923510b5d.

## Next
1. (done) The two registers of what a line presumes.
2. (done, but for the reds below) The other registers and walkers of tests/lint; tests/copy, tests/audit, tests/architecture.
3. (done) The chair's list, 120 cases in 52 files (lane/chair-2026-11-08, reds-after-the-wording/REGISTERS.txt). Each file of it
   that is still red was run on both trees, before the pass and now, and the findings were laid side by side: what differs is
   under "RED BECAUSE THE WALKER IS RIGHT" and "LEFT TO THE JOINING"; what is the same on both trees is under "RED BEFORE".
   No case of the list says that a condition was lost in this lane's folders.

## Red, and why
RED BECAUSE THE WALKER IS RIGHT (each waits for a word of the chair; the numbers are those of the next section):
- tests/docs/compendiumDataFreshness: point A below.
- tests/copy/houseDescBritish ARM 1: point B below.
- tests/lint/partyPlacingLines (3): sentences 2 and 3.
- tests/lint/personMentionCase "CLASSED + PRINTED: the ties": five new words after a person's second mention are not classed.
  What prints is right today. The cure is in src/data/people/personMention.js: 'trades' and 'likes' into SUBJECT_FOLLOWERS,
  'among', 'disobedient' and 'some' into OBJECT_FOLLOWERS. It moves no printed word; it is source, so it was not done here.
- tests/lint/styleLaw: sentences 4 to 9 ("a stranger" is a struck phrase); beside them seven older keys 'Faction information'.
- tests/lint/samenessHideable PHASE 3 RULE 1: sentence 10, beside 19 older lines.
LEFT TO THE JOINING, or to another lane:
- tests/copy/legalTextPin, the Terms alone: cured on lane/account-2026-12-25, so its pin stands here as it stood. That lane also
  moves the Privacy page, whose three pins were set here to the words of a923510b5d: at the joining, that lane's pins hold.
- tests/lint/proseDrawnAnchors (2): ten quotes in tests/domain, tests/generators and tests/joins are lines of the state prose
  now that the prose was reworded. Their own lanes compute them (tests/helpers/drawnProse.js). Two spent rows left the list.
- tests/lint/proseComposed: 2363 where the ceiling is 2326; 2348 stood before the pass, 15 are the pass's (a line that no
  longer names a fact its pool reads). The ceiling is not raised.
- writerReach, sourceCitationIntegrity: the same findings on both trees (one digest differs, and differed before).
- sovereigntyLightingContract, tuningRegister and negativeAssertionAnchor.walker (closed): not touched, by the chair's word.
RED BEFORE THE PASS TOO, the same finding on both trees, untouched: architecture/powerKindNameReads (2),
printedTradeListsRoute (2), copy/landingClaimsParity, copy/wordsBuildC RULED-7 V7, lint: domainAnyCastBaseline (5),
generationForkRegistry, institutionLabelSeam (the CatalogTabs row), oneSpelling (17 stored service names),
proseEntryContradiction (2: 13 lines of earlier lanes), proseWiringCensus (4), wiringCensusDeclared (1),
serviceCategoryRegistration, siteCoherenceRatchet, factLayers (3), samenessHideable RULE 2 and TOTALITY, defenceFactReaders
(2), newsHeadlineContract, newsVoiceContract, proseFamilyContract, ledgerCitationIntegrity (it wants a branch this checkout has
not), pageClashCensus, poolDominance (3), and the rest of OLD_REDS.txt for these folders.

## For the chair to decide
A. THE COMPENDIUM STILL PRINTS TEN OLD NAMES OF TIES. src/domain/compendium/generated/compendiumData.generated.js was not made
   again after the ties were renamed (2c4ef51c): it says "Commercial complicity", "Corrupt arrangement", "Pragmatic alliance",
   "Financial dependence" and others where a settlement's page says "Crooked trade", "Paid to look away", "Allies out of need",
   "Borrowed money". Cure: `npm run gen:compendium-data` (11 lines move). Not done here, because it moves what a reader sees.
B. A SETTLEMENT SAVED BEFORE THE PASS HOLDS THE OLD SENTENCES, AND MANY READERS FIND A LINE BY ITS WORDS. When only the spelling
   changed, a step was built for this (src/domain/display/poolSpelling.js, read by 16 files). The pass has no such step.
   Measured: of 1778 house lines of e604dbd5d4 the tables know 1053 today; of 388 authored hook lines 85 still have their theme.
   So a saved settlement's old line is not answered again for a siege, a culture or the British spelling, and its hooks lose
   their theme. Proposed: one table of old sentence to new, made from the diff of the pass, read by that same step.
   (tests/domain/display/poolSpelling.test.js, not of this lane's folders, holds the same promise and is red in two arms.)
C. TWO MEASURED REGISTERS WAIT FOR THE JOINED TREE: scripts/census/sameness-census.register.json (1,800 births, rendered) still
   quotes 33 old sentences, and the style law's baseline is written lower at the joining, by its own door.
D. THE RECORDS OF tests/fixtures ARE UNTOUCHED (rule 5). Their readers stand in tests/domain, tests/generators, tests/data and
   tests/store; a reader that compares old to new learns the pairs of the pass there.

## Sentences of the pass that look wrong
One was changed, by the chair's word (1).
1. LAID, by the chair's word of 2026-12-25: src/data/people/widenedTieLines.js:39 ended "... has started to do well without
   {r}'s help." and printed a person's title as if it were a third person.
   STILL OPEN, the same fault: "{r} pays {s} a little every month against an old loan, and still owes more than {r} likes." prints
   "still owes more than the watch captain likes" when both are of one gender. Proposed: "... and still owes a good deal."
2. src/data/stressInstitutionEffects.js:390, "Sent out the party that provoked the attacks three weeks ago. No one came back,
   and they filed a false report" At a table "the party" is the players. Proposed: "Sent out the band that provoked ..."
3. src/data/arrivalProse.js: 14 more spans now speak to the reader as "you" (41 before the pass, 55 now), such as "You hear
   hammering from the forges wherever you are in {name}." and "Only a thread of smoke rises over the roofs, and you hear no
   hammer." The walker's list of that voice may only shrink ("the voice is the owner's to choose"). Either the owner's yes
   raises that row to 55, or the 14 are said without "you". (The two other lists of that voice fell by nine each.)
4. src/data/npcData.js:1486, "A stranger stands at the back of every rite and leaves before the end." ("a stranger" is struck by
   the style law.) Proposed: "Someone nobody knows stands at the back of every rite and leaves before the end."
5. src/data/people/titleSecretsPresentations.js:2151, "Will not be seen talking to a stranger." Proposed: "Will not be seen
   talking to strangers."
6. src/data/rareSecrets.js:232, "Is in love with the handwriting of a stranger in a far city, after years of letters" Proposed:
   "Is in love with the handwriting of someone in a far city, after years of letters"
7. src/data/readyLines/publicOrder.js:17, "A stranger is greeted, asked their business and pointed to a bed." Proposed:
   "Strangers are greeted, asked their business and pointed to a bed."
8. src/domain/crisis/crisisSummaryVantage.js:197, "A stranger in {name} might be the creditor's next collector, or somebody who
   can help with the debt." Proposed: "Someone new in {name} might be ..."
9. src/domain/crisis/crisisSummaryVantage.js:421, "A stranger in {name} could be a deserter, a spy or a recruiter." Proposed:
   "Someone new in {name} could be ..."
10. src/data/npcData.js (the loyalty lines, `other`), "They know that the thief a neighbour is looking for is the neighbour's own
   child." The word "thief" makes the sameness walker read a crime of the settlement. Proposed: "They know who has been
   stealing from a neighbour: the neighbour's own child."

## New sentences for a reader
1. src/data/people/widenedTieLines.js:39: "{r} does not know whether to be pleased that {s} has started to do well alone."

## How to run the proof again
- `node scripts/presumption-classes-door.mjs --check` and `node scripts/presumed-things-door.mjs --check`
- `node scripts/stable-pick-ids-door.mjs`, `node scripts/wiring-census.mjs --check`
- `npx vitest run --maxWorkers=2 tests/lint/presumptionClasses.walker.test.js tests/lint/presumedThings.walker.test.js`
- `npx vitest run --maxWorkers=2 tests/copy tests/docs tests/architecture tests/audit --exclude tests/docs/abuse-model-paths.test.js`
- tests/lint in three parts, one after the other, each with `--exclude tests/lint/negativeAssertionAnchor.walker.test.js`
  (two parts side by side is the most this machine bears).
