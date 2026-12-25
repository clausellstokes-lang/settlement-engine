# REPORTS: when a settlement breaks, its owner is told which, where and why

Lane `lane/reports-2026-12-25`, cut from `lane/join-7-2026-12-25` at 8bc7919b; join-7 is merged in again at 0bde0185, 14e1cbe8, a8a84699b1 and 5a4a0a8f. No pull request, by the order.
All nine steps and the three faults A, B and C stand. Nothing of them reaches a visitor before the release, and the staff page's table fills only
once the function `admin-actions` is deployed with the site. No database change is needed.

## The second reading: eight cures, each with a test that is red without it
1. On a shared settlement a signed-in reader's Like and phrases rest until their own have come; a press on a guess took an old like away. Where the
   read failed they are free to press, as before. tests/lib/gallerySideFacts, tests/hooks/useGalleryPageState, tests/ui/readersSay, tests/ui/galleryVisitTruths.
2. A typed seed of a minted shape ("greenhill-2024", fourteen letters) leaves no more: a minted seed is held to what it is made of, its moment between
   2026-03-27 and now, its count, and a digit; a sample's own by the list of the four. The page and the function hold the same: tests/functions/plainSeed.
   What is left: fourteen signs that begin like a moment of this year and hold a digit ("mountaincity99") cannot be told from the oldest minted seeds.
3. A failed press of the share settings names its own settlement, never the one the store holds. tests/components/lockedShareStopTold.
4. A new name that throws after the record landed: the change is kept for Undo, the page stays with the line of a failed save, and Save pressed again
   writes the name alone. tests/store/editThrowTold, tests/store/changeLogWriter.
5. A regeneration whose new part stands is not called failed, nor a removed rumour whose record is saved. tests/store/editThrowTold, tests/ui/townRumoursPage.
6. An open that waited too long is no fault of the site, and nothing is told of an open the reader has left. tests/hooks/useGalleryPageState.
7. One lasting fault no longer fills the fifty: 500 reports are read and the newest of each fault stands. tests/functions/brokenSettlements.
8. "A change was not worked" reads "A change was not made".

Owed before the Realm's door opens again: src/store/instantWorldBody.js :: runInstantWorld tells a refused save as a failed forge, without its seed.

## For the owner: what was silent, what is told now

Everything is read on the staff page, "What's wrong", in the first table, "Broken settlements". Press a line for its seed and settings and a button that
copies both. The line above the tabs is red when one settlement or more broke in the last hour.

| What breaks | Before | Now told, with |
|---|---|---|
| Anything at all, on the live site | nothing was sent, unless an address had been set when the site was built | every report goes to the site's own database |
| A page of a settlement | told as "a page", with the seed of the last settlement forged, not the one on the screen | which page, and the seed of the one on the screen |
| The whole of a saved settlement | nobody was told | that, and its seed |
| A page of an earlier state, a page that changes a settlement, the search in it | told without the page, or not at all | which page, and the seed |
| A forge | a bare count, one reason for all, the wrong step | where it broke (before, in or after the run, at the server), the last step that finished, the seed, the settings as codes |
| A server that never answers | the visitor waited for ever | after 60 seconds the visitor gets the line that stood there for a failed forge, and it is told (the longest of 254 real forges took 0.41 seconds) |
| A settlement forged without one of its parts | nobody was told | which part, and the seed |
| A settlement whose own check says it does not hold together | nobody was told | which check, and the seed |
| An edit, saving it, regenerating a part, hiding a part, a version, Undo | nobody was told; some pages stayed "working" for good | which of them, what kind of change, the seed; the page is free again |
| A save, the first or a later one, also the one in the background | nobody was told | that, the error's code, the seed |
| A settlement turned away while the Library is read: it was missing without a word | nobody was told | how many, by which rule, the seed of the first |
| Opening a saved settlement, or the Library's list | nobody was told | that, the error's code |
| A shared settlement that does not open, or comes without its record | nobody was told | that, without a seed: it may be another maker's |
| Sharing, and updating the shared page | nobody was told | that, the seed |
| The PDF, Foundry, the picture | the PDF gave its text alone, the others nothing | which one, the error's class and where in the code, the seed |

Never told, for they are no fault of the site: a limit, a refusal, an ended sign-in, a lost or a slow connection, a file gone after a new release. They stay counts.

## Still silent, and why
- The Realm, custom content and narration: outside "a settlement that breaks". Working out how a settlement stands inside a Realm's step is told.
- The sliders' own numbers: the staff page shows which settings were chosen by hand and the lean of the priorities, not each number. No sentence of the
  Privacy page names them.
- A forge by a visitor who has switched usage events off: the report comes with its seed, without settings, for the event that holds them is not sent.
- Seeds: a seed somebody typed is a word of theirs and is not sent; the report comes without one. An older settlement may have none.
- The place in the code where the SERVER's forge broke: it answers with a code alone. The seed and the settings forge it again.
- The PDF made on the page after its helper failed: the visitor has the file, so nothing broke for them.
- A report whose own file does not come (lib/tellLate.js) is lost: then the connection is gone or a new release is out, and neither is told anyway.
- One in twenty to fifty real settlements has two lines that disagree by the forge's own judgement (battery.defense-words), while its status says it is
  sound. The event of the forge says it (`check_found`); no report does, for they would push the broken ones out of the fifty. This is the forge's to
  cure: src/generators was not touched. Seeds that show it, with every setting left alone: town `doubt-town-3`, `-69`, `-75`, `-77`, `-149`, `-163`, `-207`, `-271`;
  village `doubt-village-16`, `-44`, `-46`, `-156`, `-158`, `-226` (14 of 289 villages and towns).
- What may catch without a word stands in a short list with its reason: tests/lint/dossierReports.walker.test.js, MAY_BE_SILENT.

## Every field that is sent, and the sentence that allows it

A CRASH REPORT. The Privacy page: "When the site fails, it sends the error, the page's address, your browser and system with their versions, and the
settlement's seed. While "Product analytics" is on, it also sends the ID of your visit."

| Field | Allowed by |
|---|---|
| kind, message, stack, componentStack | "the error" (kind: what broke, of a closed list; message: its class, its code, its known words, then codes of closed lists: the last step, the rule, the part) |
| url, page | "the page's address" (a maker's page by its pattern, for its address is a name) |
| ua, browser | "your browser and system with their versions" |
| forensics.seed | "the settlement's seed" (only a minted one or a sample's, each held to what it is made of) |
| sessionId | "the ID of your visit", only while usage events are on |
| release | nothing of a visitor's: the site's own version |

No longer sent, for no sentence names them (the sink never stored them): the clock of a Realm, the names of the flags that are on, the visitor's clock.

A USAGE EVENT. No new event and no new name.

| Event and field | Allowed by |
|---|---|
| generation_failed: tier, culture, terrainType, tradeRouteAccess, monsterThreat, magicLevel, crises, content, neighbour, resources, chosen | "an event also says which settings you chose yourself and which you left to the forge"; a setting left to chance is left out |
| generation_failed: error_kind, last_step, duration_ms | nothing of a visitor's: how the site's own forge went (before, the reason was always 'exception' and the finished step stood as the one that failed) |
| generation_completed: check_status, check_found, check_repairs | "a summary of it": what the forge's own check says, codes and a count; a finding's text and path are never read |
| generation_completed: service_count, has_neighbours, config_archetype, is_regeneration | sent before, and false; true now |

## The leads of the census, looked up in the code
All of step 9 were true, each proven on a settlement that was really forged:
- service_count was 0 for every one: it counted a field no record has. It counts `availableServices`.
- has_neighbours missed the neighbour the forge itself gives (`neighborRelationship`).
- a rolled priority was told as a profile; now none is told.
- a page that crashed was timed as drawn; now it is not timed.
- is_regeneration was true for a promoted, a saved and a sample settlement; now only for a draft that is forged again.
So were the silent boundary, the loaders that kept a rejection for the whole visit, the dead "working", and the shared page's one wait for all.
Wrong or incomplete:
- "the stack repeats the message in its first line": in Chromium alone, and over as many lines as the message has; so only true frames leave.
- the flags and the clock were sent, but the sink never stored them.
- the research fingerprint has a service_count of its own; its page says the owner decides on it, so it is left as it is.

## The three faults, as classes
A. `src/lib/lazyAgain.js` stands where React.lazy stood, `src/lib/loadOnce.js` where a loader was kept by hand. Walker: tests/lint/lateLoads.walker.test.js.
B. Every page that says "working" is free again whatever threw. Walker: tests/lint/busyPages.walker.test.js.
C. A shared settlement opens with its record; votes, reactions and more by the same maker come when they come. tests/lib/gallerySideFacts.test.js.

## The gates, on the merged tree
Types 167, strict types 1113, lint without an error, the build, and boot-smoke over the built site: all stand.
The files the first page carries, raw bytes: 1,145,408 on the join's head 5a4a0a8f, 1,146,210 here: 802 more (608 zipped).
The forge's worker is byte for byte the join's. tests/property/espionageRiderDormancyFence.test.js passes, its number unmoved.
In the browser, on the merged tree: four of four pass (one page, one forge, one edit, one settlement missing from the Library).

## Red, and older than this lane (the same names on the join's head, run side by side)
About 800 neighbouring tests were run by name at 0bde0185, what this lane changed again at 14e1cbe8, and after the eight cures the 335 test files that
name what they touch, with 15 that ask the served copy of a real database, at 5a4a0a8f. Red on both trees:
usageCodes.walker (1), savesColumnParity (1), dossierPhoneFloorAllViews (2), phoneChromeFloor.census (2), proseNumerics (3), powerKindNameReads (2),
institutionsInverted (1), presumptionClasses.walker (2), homeLanding (2), observedShapeReaders.walker (8), writerReach.walker (10), createAdvancedCensus (2),
settlementsPanelLibraryLoad (2), pageCensus.walker (2), veilMarksPerProducer (2), wizardBackOrigin (1), organicHousesTowns (2), organicPeopleTowns (2),
groveCircleSixSurfaces (1), magicAudience (1), cultureTrueGrid owner and players (1 each), generateWizardFocus (4), changeLogMakerAlone (1),
dossierWordsHold (1), safetyReaderBytes (1), generationWorkerLazy (1: the worker's ceiling), contractTestAntiVacuity.walker (1: tests/security/voicesSharedWhole), servedStaleAddresses (1),
servedVeilAddresses (1), and for the old server bundle
engineServiceStoreParity (4), engineGenerateRecordOpsRest and enginePostedLists (neither loads).

`supabase/functions/_shared/engineBundle.js` as committed is older than the function that imports it, so the browser tests' engine server does not start.
For the proof below it was built by `node scripts/build-edge-shared.mjs` and put back after: the building is the join's.

Not run: supabase/functions/log-client-error/index.test.ts, which follows cure 2, for it needs Deno; tests/functions/plainSeed holds the same rule here.
A slip of this lane: some searches by content had a wrong filter and went over the nine files that are not to be opened, searched or run, too. One of
them, tests/lint/negativeAssertionAnchor.walker.test.js, came into a list by it and was run once. None was changed, the answer was thrown away, and
nothing here rests on it.

## How to run the proof again
`GATE_MUTEX_TIER=shared npx vitest run --maxWorkers=3` with
- tests/lib/errorReporter.test.js tests/lib/crashForensics.test.js tests/lib/crashForensicsBootTiming.test.js tests/lint/entropyRootCensus.walker.test.js
- tests/lint/dossierReports.walker.test.js tests/lint/lateLoads.walker.test.js tests/lint/busyPages.walker.test.js
- tests/store/forgeFailureTold.test.js tests/store/editThrowTold.test.js tests/lib/forgeFailure.test.js tests/lib/generationTelemetryNeighbour.test.js
- tests/functions/plainSeed.test.js tests/components/lockedShareStopTold.test.jsx tests/lib/saveServiceTold.test.js tests/lib/gallerySideFacts.test.js tests/components/brokenPageTold.test.jsx tests/functions/brokenSettlements.test.js

In the browser: `node scripts/build-edge-shared.mjs`, then `npx playwright test e2e/broken-settlement-told.spec.js --project chromium --trace off`, then
`git checkout -- supabase/functions/_shared`. One page, one forge, one edit and one opening are broken on purpose; each report is caught and read whole.
