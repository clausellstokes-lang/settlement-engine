# WORDS PAGES: the tests of the pages follow the words

Lane lane/words-pages-2026-12-25, cut from a923510b5d (the end of the pass over every sentence).
Folders of this lane: tests/domain, components, ui, pdf, security, store, lib, helpers, foundry, design, and e2e.
No sentence a person reads is changed here.

## What stands
1. The exact quotes: a literal in a test that was a whole old text with one new text now holds the new text (114 places, 49 files).

2. The quotes of a part of an old text, by hand, and the quotes that the places tool cannot see because the old text still
   stands in a made bundle or in a sample settlement (about 170 more).
3. tests/helpers and tests/helpers/pageLaws: the readers that find a claim by its words know the new words beside the old ones.
   Without this they would have gone blind and stayed green.
4. docs/census/declarations: the texts of ten tables that tests/domain/facts reads are the new texts (the ledger is held word for
   word). FOR THE OTHER BUILDERS: the other tables of that folder still hold old texts.

5. The chair's list (500 red cases in 240 files, docs/chair/2026-12-25/twenty-seventh/reds-after-the-wording/PAGES.txt): every file of it
   was run here and at e604dbd5d4, the last commit before the pass, and the failing names compared. Every case that the pass made red is
   set right or named below. The others were red before the pass: they stand in OLDER_REDS.txt beside this file.
6. Records that moved by words alone, compared before and after: tests/domain/seat/seatTransfer.test.js (35 digests; over all 143
   results the only leaves that differ are five sentences), tests/components/createAdvancedCensus.expected.json,
   tests/ui/compendiumEntryCensus.test.jsx (seven entries under a new name and address, point 9 below).
7. tests/lint/undeclaredLines.register.json (read by tests/domain/facts/declarationRegisters.test.js) is taken again: twelve pools hold
   fewer undeclared lines, none holds more.
8. tests/helpers/housesReworded.js: the reviewed table of 2026-11-16 (G.exclusions.HOUSES.json) is a record and keeps its words; the test
   learns the 67 pairs, and reds a pair that is no longer needed.

## The second turn, by the chair's word (2026-12-25)
2, 3 and 5 below are said as proposed (3 in its source document too). 6 is left to the join. 9 stands as it is.
7: a settlement saved with an old sentence is put right as before. The old lines stand as plain lists used for the lookup alone, and what is
   printed is always today's: src/data/historyDescBefore.js (76 past sentences and the small place's crime wave, read by ownEventPlace,
   ownEventDuration and the page's reading of a tension of today), EVENT_SAID_BEFORE in historyShown.js, FOUNDER_KIND_SAID_BEFORE in founder.js.
   Not done, since it was not asked: the rules by which the editing page offers an ORIGIN beside a founder (foundingRowAdmits.js,
   editKit/ready/founding.js) still know a saved place's origin and founder by today's lines alone, so an old pair is refused nothing.
8: the four readers know the new words beside the old, with a plant each.
10: the brewery's two varied lines take their neighbours' condition (a tavern, no siege) and the neighbour's own sentence for a siege. The
   neighbours name the siege alone, so an isolated place is not refused; no other atom says that the roads are shut.

Compared before (204a2a7eb) and after, over 635 files (all of tests/lint, docs, copy, data, audit and architecture but the closed ones, and
every test that names a changed module), the failing names and their messages: no name is new, and three go green (defenseWordsFindings,
tabSentencesOnce, and a row of tailCrisisBatch3). Records moved: the expected sentences of crisisHooks, plotHooks and tailDisplayCivic2Batch1, the
count of the houses' late lines (38 to 40, tests/generators/houseDescLateReRead.test.js), and the count of calm claims (13 again).

## Sentences of the pass held to be wrong
1. A LOST CONDITION, cured here (src/generators/power/ownLines.js, RESTS_ON): three lines of the religious power are found by
   their opening words, and the pass changed the openings, so they were said where no church or priest stands. They are "The clergy
   stand at the margins of civic life; ...", "There are clergy here, but the church has little say ..." and "The faith has a
   settled place in public life; ...". The old condition is back on the new openings. Red without it, green with it, by
   tests/generators/power/ownLines.test.js set to the new lines (that file is the other builder's: it needs the new lines).
2. src/domain/display/threatAssessment.js: "Clergy dress wounds here, but they cannot do what a hospital does." The law of
   src/domain/coherence/defenseWordsFindings.js reads it as a claim that a hospital stands (its denial words are no, not, than and
   the like before the word, within the clause; "the cure is plainer words, not a wider excuse"). The old line said "worse than a
   hospital" and passed. Proposed: "Clergy dress wounds here, but can do less than a hospital."
3. src/data/dossierStateProse/defense.generated.js (and its source in docs/content/RECEIPT_POOLS_DOSSIER_STATE.md): "There is
   somewhere at {settlement} to take the problems that soldiers cannot solve, and the town uses it more than it admits." By the
   same law it claims soldiers where none stand (two hamlets of the 64 read). Proposed: "There is somewhere at {settlement} to take
   the problems that are no work for soldiers, and the town uses it more than it admits."
   2 and 3 kept one test red until the second turn: tests/domain/defenseWordsFindings.test.js, "over 64 small places".

Not a sentence, but of the pass:
4. src/domain/display/stateProse/postureLineDisqualifiers.js quoted the old opening of the strong posture's first line. No condition
   was lost (the line is struck by its number); the quote is the new opening now.
5. src/domain/crisis/crisisHooks.js, leverSentence: "The famine turns on the granary, run by Mara Vell. If it gives way, the Town Council
   loses most, because ..." The pass cut the line in two at its colon. In a town with two crises the second half now stands twice, word for
   word, on one page ("If it gives way, the Grand Guild Consortium loses most, because its own people feel the crisis first."). No
   sentence may stand twice on one tab. Proposed: the colon back ("..., run by Mara Vell: if it gives way, ..."). It keeps one test red on
   purpose: tests/components/tabSentencesOnce.test.jsx.
6. src/domain/compendium/generated/compendiumData.generated.js was not made again after ten kinds of tie got their plain names, so the
   Compendium prints "Commercial complicity", "Corrupt arrangement", "Financial dependence" and seven more where a settlement's page prints
   "Crooked trade", "Paid to look away", "Borrowed money". Cure: node scripts/generate-compendium-data.mjs (tried in a second tree: the ten
   names and their order move, nothing else). It keeps one test red on purpose: tests/domain/compendium/compendiumEngineRows.test.js. Left to
   the chair, since it changes what a page prints.
7. A settlement SAVED BEFORE the pass keeps the old sentences, and the tables that put an old record right are keyed by the new ones:
   src/domain/display/historyShown.js no longer tells such a past event as past ("The merchant class prospers while ..."), and
   src/domain/facts/founder.js no longer knows such a founder's kind (it reads "other"), and
   src/data/historyData.js ownEventDuration no longer reads such an event's length. A new settlement is right. For the chair: is
   that wanted, or do the tables learn the old sentences too?
8. Readers in src/domain/coherence that find a claim by its old words and find it no more (they print nothing and are used by the
   audits): crisisBlindFindings.js "condition asks to be remarked on"; crisisFactFindings.js "Numbers here are falling";
   pageCensusFindings.js "dense populations"; readerBattery.js "requires ... access" for the four reasons of
   src/data/spatialData.js that say "needs the sea" and the like.

9. Seven Compendium entries under "When priorities combine" stand at a new address, since an address is made of the name
   (src/domain/compendium/searchIndex.js): turn-crusader-synthesis is turn-faith-and-arms now, and so on (the seven pairs stand in
   tests/ui/compendiumEntryCensus.test.jsx). A link kept to an old address lands no more. For the chair: is that wanted?
10. OLDER THAN THE PASS, seen on the way: two of the brewery's lines say "for sale across the region" or "for regional sale" and have no twin for a
   siege, so a besieged city can be told that its ale is sold across the region (src/data/institutionDescVariants.js, about line 1015).

Checked over the whole pass, and sound: every declared condition (needs, excludes, crisis, marks) of the 170 changed files of src/data,
src/domain and src/generators is what it was (two lines gained a mark); every sentence that keys a table is still a line of some pool; no
doubled word, no lost stop, no slot that the old line had not. The last look over src/domain, src/components, src/pdf and src/lib, at every
place that finds a sentence by its words, found nothing beyond what is named above.

## Red, and why
The last run: 295 files (the chair's list, every test changed here, every test that reads a helper changed here), in four parts over 1a2d77822,
and the two files changed after it by themselves.
RED ON PURPOSE, for the file named above: tests/domain/compendium/compendiumEngineRows.test.js (6), until the join makes that file again.
RED BEFORE THE PASS TOO: OLDER_REDS.txt, 236 cases by name (tests/components/sectionSearch is in OLD_REDS.txt already). Most are towns that no longer hold what their case is about since the forge's figures were
set (2026-12-23). Where such a case also held an old sentence, the sentence is the new one now.
NOT THIS LANE'S: the bundles (tests/edgeFunctions/aiCharterBundle.freshness, aiGroundingBundle.freshness, aiOutputSchemaBundle.freshness,
edgeSharedBundleReproducibility and the cases that read a bundle), the golden page of tests/pdf/goldenViewModel, the samples of tests/design
(organicSamples, organicHousesTowns, organicPeopleTowns), tests/design/legalLinkInk (the account lane), tests/domain/contentSamplePreview and
bar6PowersCards (the forge's lane), tests/property (untouched, not run here).
CURED ON lane/visit-tests-2026-12-25, left alone here: components/{emptyLibraryNoNote, foundingWorldsForkRefusal, freshSaveSharingPage,
lookSiteLibrarySample, refusalSaysItOnce, sampleCardSignIn, sampleSignInFirst, settlementsPanelLibraryLoad, silentRefusalSurfaces},
store/{curatedForgeOwnChoices, generateStrayConfigSeed, sampleForkPriorities}, ui/{aboutManifesto, homeLanding, libraryLivingSurface}, and
e2e/engine-remote-flagged.spec.js (c).

## In the browser (e2e)
Read, not run here. No file of e2e holds an old sentence of the pass. Of the seven that are not the wording's: bookmarks-one-spot,
library-lines and paper-edge-straightness are changed on lane/last-checks-2026-12-25, dossier-bookmarks on lane/account-2026-12-25.
blot-grey, box-action-lines and frame-floating-panel are changed on none of these lanes: they are open.

## For the join
Tried without a commit (git merge-tree) against the seven lanes of the day (words-forge, words-registers, chair-cures, visit-tests, account,
last-checks, chair-tests): no file of this lane conflicts. ownLines.js is, byte for byte, the file of the forge's lane. The one conflict is the
pass's own, against chair-cures, last-checks and chair-tests: src/domain/compendium/generated/compendiumData.generated.js. Make that file
again at the join (node scripts/generate-compendium-data.mjs) and point 6 is cured with it.
Twice, by a slip in a helper script, the test runner was started here without a file name and stopped after 110 seconds. The brief forbids the whole
suite. The kept output of the second start names none of the nine closed files; the output of the first was not kept. The tree was not changed by it.

## How to prove it again
npx vitest run --maxWorkers=2 <the test files of git diff --name-only a923510b5d HEAD -- tests>
