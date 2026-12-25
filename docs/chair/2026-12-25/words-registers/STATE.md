# WORDS REGISTERS: the registers and the walkers follow the words

Lane `lane/words-registers-2026-12-25`, cut at a923510b5d. The pass over the sentences is e604dbd5d4..a923510b5d.
Order: the tests of tests/lint, tests/docs, tests/copy, tests/architecture, tests/audit, tests/fixtures and the registers
that scripts keep are set to the new sentences. 27 sentences a person reads are changed here, by the chair's word.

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
  - again/CARRIED.tsv holds the one row whose line was reworded once more after the pass (proof `again`).
  - Three strip sites that stood before the pass are banked as `not-a-draw`: two lookups and a list printed whole.
- The chair let these rulings stand: the 91 older lines and the 23 rows reworded before the pass are written down too, under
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

- THE TIES' FOUR WORDS (src/data/people/personMention.js): 'trades' takes the subject; 'among', 'disobedient' and 'some' the
  object. The fifth, 'likes', is not needed: its line now ends "still owes a good deal". No printed word moves.

- THE LAST ROUND, measured: the 101 test files that read what it touched were run before it and after it: no new red, five gone.

## Next
1. (done) The two registers of what a line presumes.
2. (done, but for the reds below) The other registers and walkers of tests/lint; tests/copy, tests/audit, tests/architecture.
3. (done) The chair's list, 120 cases in 52 files (lane/chair-2026-11-08, reds-after-the-wording/REGISTERS.txt). Each file of it
   that is still red was run on both trees, before the pass and now, and the findings were laid side by side: what differs is
   under "RED BECAUSE THE WALKER IS RIGHT" and "LEFT TO THE JOINING"; what is the same on both trees is under "RED BEFORE".
   No case of the list says that a condition was lost in this lane's folders.

## Red, and why
RED BECAUSE THE WALKER IS RIGHT:
- tests/docs/compendiumDataFreshness: point A below, made at the join.
- tests/lint/styleLaw: seven older keys 'Faction information' (src/data/crisisServices.js, src/data/serviceKinds.js); the six
  lines with "a stranger" are gone.
- tests/lint/samenessHideable PHASE 3 RULE 1: 19 older lines; the pass's own is gone.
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

## Ruled by the chair, 2026-12-25
A. FOR THE JOIN, DO NOT FORGET: run `npm run gen:compendium-data` ONCE, after this lane and the lane that puts the Compendium's
   sentences right are both in. Until then src/domain/compendium/generated/compendiumData.generated.js holds ten old names of
   ties ("Commercial complicity" where a settlement says "Crooked trade", and nine more).
B. SETTLEMENTS SAVED BEFORE THE PASS: no table of old sentence to new is built. Nothing has shipped, so no saved settlement binds
   the site; one forged from now on holds the new sentences. src/domain/display/poolSpelling.js stands for the spelling alone and
   stays. tests/copy/houseDescBritish says so (its floor of older lines 60 -> 40). tests/domain/display/poolSpelling.test.js,
   not of this lane's folders, has two arms red by the same truth.
C. TWO MEASURED REGISTERS WAIT FOR THE JOINED TREE: scripts/census/sameness-census.register.json (1,800 births, rendered) still
   quotes 33 old sentences, and the style law's baseline is written lower at the joining, by its own door. Ruled: they wait.
D. THE RECORDS OF tests/fixtures ARE UNTOUCHED (rule 5). Their readers stand in tests/domain, tests/generators, tests/data and
   tests/store; a reader that compares old to new learns the pairs of the pass there.

## Sentences of the pass that looked wrong
All ten are laid as proposed, by the chair's word. None is open.

## New sentences for a reader
By the chair's word of 2026-12-25; old, then new, letter for letter. {n} stands for the settlement's name.
THE TEN
1. src/data/people/widenedTieLines.js:39
   old: "{r} does not know whether to be pleased that {s} has started to do well without {r}'s help."
   new: "{r} does not know whether to be pleased that {s} has started to do well alone."
2. src/data/people/widenedTieLines.js:202
   old: "{r} pays {s} a little every month against an old loan, and still owes more than {r} likes."
   new: "{r} pays {s} a little every month against an old loan, and still owes a good deal."
3. src/data/stressInstitutionEffects.js:390
   old: "Sent out the party that provoked the attacks three weeks ago. No one came back, and they filed a false report"
   new: "Sent out the band that provoked the attacks three weeks ago. No one came back, and they filed a false report"
4. src/data/npcData.js:1486, src/domain/hookThemes.js:258
   old: "A stranger stands at the back of every rite and leaves before the end."
   new: "Someone nobody knows stands at the back of every rite and leaves before the end."
5. src/data/people/titleSecretsPresentations.js:2151
   old: "Will not be seen talking to a stranger."
   new: "Will not be seen talking to strangers."
6. src/data/rareSecrets.js:232
   old: "Is in love with the handwriting of a stranger in a far city, after years of letters"
   new: "Is in love with the handwriting of someone in a far city, after years of letters"
7. src/data/readyLines/publicOrder.js:17
   old: "A stranger is greeted, asked their business and pointed to a bed."
   new: "Strangers are greeted, asked their business and pointed to a bed."
8. src/domain/crisis/crisisSummaryVantage.js:197
   old: "A stranger in {name} might be the creditor's next collector, or somebody who can help with the debt."
   new: "Someone new in {name} might be the creditor's next collector, or somebody who can help with the debt."
9. src/domain/crisis/crisisSummaryVantage.js:421
   old: "A stranger in {name} could be a deserter, a spy or a recruiter."
   new: "Someone new in {name} could be a deserter, a spy or a recruiter."
10. src/data/npcData.js:1723, src/domain/hookThemes.js:486
   old: "They know that the thief a neighbour is looking for is the neighbour's own child."
   new: "They know who has been stealing from a neighbour: the neighbour's own child."
THE ARRIVAL PROSE WITHOUT "YOU" (src/data/arrivalProse.js)
The count had risen by 14, but the pass had turned 17 sentences to "you" while others lost theirs. All 17 are laid here, each with
the conditions its row had; the list of that voice stands at 30 spans where it was 42.
11. line 65
   old: "Only a thread of smoke rises over the roofs, and you hear no hammer."
   new: "Only a thread of smoke rises over the roofs, and there is no sound of a hammer."
12. line 73
   old: "You hear hammering from the forges wherever you are in {n}."
   new: "Hammering from the forges carries all over {n}."
13. line 79
   old: "Down most of the lanes of {n} you can hear a smithy at work."
   new: "A smithy can be heard at work down most of the lanes of {n}."
14. line 100
   old: "You hear the hammering echo throughout {n}, and most of it is blades being made."
   new: "Hammering echoes throughout {n}, and most of it is blades being made."
15. line 115
   old: "An oven is lit somewhere close, but you can barely smell any bread."
   new: "An oven is lit somewhere close, but there is barely a smell of bread."
16. line 116
   old: "Someone has been baking since before dawn. You can still smell it."
   new: "Someone has been baking since before dawn. The smell is still in the air."
17. line 280
   old: "You can hear chisels on stone."
   new: "There is a sound of chisels on stone."
18. line 281
   old: "You hear no chisels from the workings today."
   new: "There is no sound of chisels from the workings today."
19. line 290
   old: "Spoil heaps rise beyond the houses, and you can hear the workings all day."
   new: "Spoil heaps rise beyond the houses, and the workings can be heard all day."
20. line 291
   old: "Spoil heaps rise beyond the houses, but you hear nothing from the workings."
   new: "Spoil heaps rise beyond the houses, but there is no sound from the workings."
21. line 313
   old: "You hear saws in one yard after another all day."
   new: "Saws can be heard in one yard after another all day."
22. line 321
   old: "Kiln smoke rises over the roofs, and you can taste the ash in it."
   new: "Kiln smoke rises over the roofs, and the air tastes of ash."
23. line 335
   old: "The kilns are lit all day, and you can feel the heat in every lane."
   new: "The kilns are lit all day, and their heat is in every lane."
24. line 380
   old: "A few bundles of herbs hang drying by a doorway. You can smell them from down the lane."
   new: "A few bundles of herbs hang drying by a doorway. The smell carries down the lane."
25. line 633
   old: "An old woman points out to you where the fire stopped."
   new: "An old woman points out where the fire stopped."
26. line 658
   old: "A family's house stands empty and shuttered. Ask about it and you get no answer."
   new: "A family's house stands empty and shuttered, and nobody will say why."
27. line 689
   old: "You will be told about the years when the caravans stopped coming."
   new: "People still talk about the years when the caravans stopped coming."

## How to run the proof again
- `node scripts/presumption-classes-door.mjs --check` and `node scripts/presumed-things-door.mjs --check`
- `node scripts/stable-pick-ids-door.mjs`, `node scripts/wiring-census.mjs --check`
- `npx vitest run --maxWorkers=2 tests/lint/presumptionClasses.walker.test.js tests/lint/presumedThings.walker.test.js`
- `npx vitest run --maxWorkers=2 tests/copy tests/docs tests/architecture tests/audit --exclude tests/docs/abuse-model-paths.test.js`
- tests/lint in three parts, one after the other, each with `--exclude tests/lint/negativeAssertionAnchor.walker.test.js`
  (two parts side by side is the most this machine bears).
