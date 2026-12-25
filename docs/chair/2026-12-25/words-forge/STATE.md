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
- Nothing of the words is left open here. The joining takes the bundle, the landing fixture and the goldens.

## What is red and why (229: the 233 of the whole run at 1da3ac0ccf, less the four cured since; the touched files were run again)
- 1 is of the pass: tests/simulation/presetLightingWitness.test.js, a recorded bit witness of whole worlds, for the joining.
- Beside the 229, 6 files of tests/build (engineGenerateRefusalLog, BodyRead, CallerBucket, RecordOpsRest, engineTownChange,
  engineTownChangeForced) do not load: engineBundle.js has no applyTownChange. One of them was run at e604dbd5d4 and fails there too.
- 3 of tests/build: landingFixtureFreshness (2) and sitemap (1), red at e604dbd5d4 too.
- 27 stand in OLD_REDS.txt.
- 198 stand in RED_BEFORE_THE_PASS.txt beside this file, red at e604dbd5d4 one by one.

## The two sentences, settled by the chair and laid
- npcStructure.js, economy__stable__dominant: "Turn their hold on the trade into a charter, a monopoly or a say in government."
- titleSecretsPresentations.js, the trafficker: "Will not be seen talking to anyone new." Both tests are green.

## The three that might have been more than an old seed
Read over 6500 forged settlements (r2r: 500 of each size, 400 of the largest; r2s: 40 of each size under each of 15 crises), as they
are now and as they were at e604dbd5d4: the counts are the same in both. No rule and no birth was changed.
1. bar4ScenePresumption. The page says "Years of cinders from the forges are trodden into the lanes outside their doors." It stood in 301
   settlements, in 15 of them while every smith was short of iron or charcoal. It is TRUE there: it tells of years, not of
   today. Since 5645ad2bd6, which put it in the place of the burn-scarred hands; the list of lines judged true still named the old
   line. The list names the new one now, and a case of its own holds every line of that list to the pool. Green.
2. bar8People. The page says that Hou Li, governor of r2s-famine-town-1, sold off the emergency stores. It is TRUE there: the holder is
   the settlement's head. The secret is dealt before the seat is given, and the card then takes the culture's title (Shiling), which
   the test did not know for a head's. 1043 such secrets of command were dealt: 1038 to a holder by the card, 5 to the holder of the
   seat, none to anyone else. The test reads the seat's title now, with a case of its own. The file's other red (the held friend, r2r-city-61) is an
   old seed: 268 such ties stood, none without a prison.
3. faultsWatch: four old seeds, left as they are. "easily outbid" stood 63 times, never where a court sits and a gaol holds; the slow court 4
   times, always with both; the judge 1150 times and the magistrate 137 times, never without a court; "(land, courts, levies)" 269 times, never
   without a court. The shorter "(land, levies)" stood 325 times, 32 of them where a town hall hears cases: it says less, nothing false.

## Found beside them, NOT cured: for the chair
- In 30 of the same 6500 settlements the arrival shows a trade at work while the page marks every house of it short. Older than the pass
  (the same 30 at e604dbd5d4), and in none of the 720 that the test reads. Six are "A smith tests a new blade against a post ...", five the
  hammering or the forges of the war, the rest carts of cloth or hides, casks and malt, horses and harness, herbs. The lines ask for the
  house or the export, not that the trade is at work. A cure needs that condition and, for most, a twin sentence for the slot, so it
  waits for a word. It would change the arrival's text in those places alone if every line had its twin.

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
