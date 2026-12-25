# WORDS FORGE: the forge's and the data's tests follow the words

Lane `lane/words-forge-2026-12-25`, cut from `lane/words-6-2026-12-25` at a923510b5d. Folders: tests/generators,
tests/data, tests/joins, tests/build (texts only), tests/simulation. The list: reds-after-the-wording/FORGE.txt of the chair's lane.

## What stands
- Step 1: 165 places in 61 files that quoted a WHOLE old text with one new text quote the new one.
- Step 2: about 450 quoted PARTS in about 110 files, by hand; then a third part of about 40 files (edc1215808).
- docs/census/declarations: 21 tables of the forge (people, houses, services, ties) hold the texts of today; the check of the
  ledgers (scripts/census/census4-validate-ledger.mjs) finds the same 2661 old differences as before the pass, and no new one.
- tests/helpers as WORDS PAGES had them at f02bb3136b, and one file more here: oneEventOneTelling.js did not know three of the new lines on
  the event that shaped a place (it would have gone blind); they are added to its list.
- The war's roster (the chair's one piece more): src/generators/power/economyReconciliation.js, assertStableGeneratedRoster: the
  Peace Movement may come or go with the economy. Its own case: tests/generators/power/rosterFollowsTheWarsPay.test.js (red
  without it). tests/domain/contentSamplePreview.test.js and tests/domain/bar6PowersCards.test.js are green.
- Step 4: each red of the list was run over e604dbd5d4 too, and what the words moved quotes the new words. About twenty towns that had
  moved before the pass are found again by their files' own rule, each with its reason.
- The whole of the five folders at 1da3ac0ccf: 7429 tests, 233 red (356 at the second push), sorted below.

## What is next
- Nothing of the words is left open here but the two sentences below. The joining takes the bundle, the landing fixture and the goldens.

## What is red and why (233)
- 3 are of the pass: the two sentences below (their tests stay red till the sentences are settled), and
  tests/simulation/presetLightingWitness.test.js, a recorded bit witness of whole worlds, whose record belongs to the joining.
- Beside the 233, 6 files of tests/build (engineGenerateRefusalLog, BodyRead, CallerBucket, RecordOpsRest, engineTownChange, engineTownChangeForced) do
  not load: engineBundle.js has no applyTownChange. Of the 233: landingFixtureFreshness (2) and sitemap (1). One of the six files and
  these three cases were run at e604dbd5d4 and are red there; the other five fail by the same missing export.
- 27 stand in OLD_REDS.txt.
- 200 stand in RED_BEFORE_THE_PASS.txt beside this file. The list of the chair calls them new, but they are red at e604dbd5d4 as
  well, one by one: the towns had moved before the pass, or a count, a golden or a hash. They were left as they are. Three things in
  them may be more than an old seed: bar4ScenePresumption (cinders "from the forges" in three towns whose smiths stand idle),
  bar8People (the crisis secret of command), faultsWatch (the lawless row and the court's ties).

## Sentences of the pass held to be wrong (no sentence was changed)
1. src/generators/npcStructure.js, economy__stable__dominant: "Turn their hold on the trade into a charter, a monopoly or a say in how
   the place is run." It has 20 words, and a goal that is said aloud (tonightSheet.js, WANT_MAX_WORDS 18) may not: the evening
   sheet and the quick guide pass over it and print the person's secret instead. Proposed: "Turn their hold on the trade into a
   charter, a monopoly or a say in the rule." Keeps red on purpose: tests/generators/npcStructureWantsVoiceable.test.js.
2. src/data/people/titleSecretsPresentations.js, the trafficker, first row: "Will not be seen talking to a stranger." "a stranger" is on
   the struck list of that table's own test. Proposed: "Will not be seen talking to anyone new." Keeps red on purpose:
   tests/data/titleSecretsPresentations.test.js.

## Conditions that the pass lost
- src/generators/power/ownLines.js, RESTS_ON: a power's line is known there by the words it opens with, and three lines were
  said anew: "The clergy stand at the margins of civic life; ...", "There are clergy here, but the church has little say ..."
  and "The faith has a settled place in public life; ...". The old condition is back on the new words. Proof:
  tests/generators/power/ownLines.test.js.
- src/domain/display/stateProse/rulerPronouns.js, RULER_SEAMS: one seam's line no longer says "it" of the seat ("for fear that people
  will turn on the hall"), so the seam is taken out; the other 31 stand in their lines.
- scripts/audit/soak-review/defenceReach.mjs (a reader of the audits): it knows the traders' line on soldiers in its new words.
- Looked at and sound: every needs, excludes, crisis and marks of the data; FOUNDING_REASON_ADMITS; the hooks of houses; LITTLE_SAY.

## For the chair and the other builders
- The draw of a person's hook, a trouble's hook and a few lines of the arrival ranks the lines by their own words. New words, new draw: the
  same town may print another line of the same pool. So a case that says "this town does NOT print the line" can be green because the
  draw went elsewhere (tailTiesBatch2, the rows of NOT). They were not probed again one by one.
- npcGenerator.js, getStressHistory, chooses a presentation by words in the secret; 55 secrets change their class by the new words. No
  false line was found from it.
- scripts/gen-voices-lines.mjs writes the voices from the old survey files: run again, it would bring the old words back.
- The other tables of docs/census/declarations (arrival, foodways, the DS- tables, incomes) still hold old texts; no test of mine is
  red from them.
- Old reds of the data: docs/content/prose-shift-register.json pins 3192 lines and there are 3205 (owner-gated by its own words);
  tests/data/sampleSettlements.test.js looks for src/hooks/useSampleFork.js, which calls the fork no more since e604dbd5d4.

## How to run the proof again
- `npx vitest run --maxWorkers=2 --shard=1/2 tests/generators tests/data tests/joins tests/build tests/simulation`, and 2/2.
- Compare the failing names with those over e604dbd5d4 (before the pass) and a923510b5d (after it, tests untouched).
