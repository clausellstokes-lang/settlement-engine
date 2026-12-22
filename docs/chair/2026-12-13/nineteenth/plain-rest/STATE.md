# PLAIN REST 3: STATE (kept current at every push; PLAIN REST 2's and PLAIN REST 1's STATE below are left as they were)

> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

The seat: PLAIN REST 3, a builder of the nineteenth chair (session_01FbPLbd8Yzbwhf42pzargjB), the second successor on
this lane. The brief: `docs/chair/2026-12-13/nineteenth/prompts/START-PLAIN-REST-3.txt` on the record at
`493b3662f340` (sha256 `1d58166f...cce24d`, matched), and through it START-PLAIN-REST-2's parts it names; N-119 point 4
seats it. Seated on 2026-12-14 (the lane read by `date -u` at 06:46 UTC) at `f71b4ea1281345f3cc7d3cbffaf51cd8b9c22149`, equal to the lane read by
name. NO HELPERS: no agent is started inside this session.

## UNITS

| unit | what | state |
|---|---|---|
| 1 | the base | DONE 06:50 UTC: deepened; `npm ci` exit 0; ratchet 167 / 167, strict exit 0, lint 0 errors and 40 warnings |
| 2 | the pricing page's one clause (N-119: the words lose "or deleted"), and the same promise wherever else a person reads it | DONE `5dda4f209` |
| 3 | the four rows of N-112 point 3 (b) (iii) | DONE `0c7e3394b` |
| 4 | the Compendium's operations | DONE `bdb9065f8` |
| 5 | the close | DONE `a776e52e8` (`PLAIN REST 3 BUILT a776e52e8`) |
| 6 | after the close, the chair's message of 07:14 UTC: (1) the lane's own `proseNumerics` row; (2) the heading "We couldn't verify this dossier" | DONE (this commit); the close stands again at this commit |

## UNIT 2: A FROZEN SAVE IS EXPORTED, NOT DELETED (N-119 point 4 (c))

- MEASURED FIRST, every place in the app's own files that tells a person what becomes of a save when a plan ends: the
  pricing page's answer ("exported or deleted": CURED); the Privacy page's sentence PLAIN REST 1 made true ("Export or
  delete them during that window": CURED, the same cure, a cure of truth on a legal page, for the owner's lawyer); the
  frozen card in the Library ("Frozen until {date}. Reactivate or export.": TRUE, untouched); a frozen campaign's row
  ("Frozen until {date}": a state, untouched); the account's count ("{n} inactive retained": a state, untouched); the
  Guide's answer on cancelling (says nothing of a frozen save: untouched); the reactivation errors (true, untouched).
  UNDER `supabase`, read and not moved: the retention warning mail says "Reactivate or export a retained settlement"
  (true; its client twin in `src/lib/emailTemplates.js` the same). No hosted line says a frozen save can be deleted:
  NO STOP.
- NAMED, NOT BUILT (a legal page beyond the ruled clause, N-112 point 3 (b) (i)): the Privacy page's "Deleting your
  data" opens "You can delete settlements ... from your account at any time; that removes them immediately." A frozen
  save has no Delete, so for a frozen save that sentence reads further than the code goes. For the owner's lawyer's
  reading; sent to the chair in the push line.
- NO CODE GIVES A FROZEN SAVE A DELETE (N-119): NAMED to the owner as an optional follow-up, NOT BUILT.
- TESTS BY NAME after the change (17 files: `sellingDoors`, `legalTextPin`, `privacyPolicyParity`,
  `sellingDoorsPricingPage`, `pricingPageBands`, `pricingPageVariant`, `pricingPageHydrationGate`,
  `launchLock.pricing`, `copyRawKeyRender`, `voiceMechanics`, `landingClaimsParity`, `certificationClaimsParity`,
  `legalLinkInk`, `livingWorldClaim`, `founderPurchasePathAbsent`, `entitlementLadder.enforcement`,
  `copyKeyResolution.walker`): 15 green; `voiceMechanics` 2 red, THE SAME ALONE AT THE BASE `f71b4ea12` in a scratch
  worktree (the JSX debt 6 over its budget 0: the base's); `legalLinkInk` 1 red, ALSO RED AT THE BASE: its sha256 of
  the Privacy page's text was taken before PLAIN REST 1's ruled sentence and never moved. The only text that moved
  since it was taken (by `git log` on the page and its pin) is PLAIN REST 1's ruled sentence and this unit's ruled
  clause, so it is re-aimed (SIGNED BY THE SEAT below); after: `legalLinkInk`, `legalTextPin`, `sellingDoors` 29 of 29.
- Words: red first released (N-96 (c)); the sentence and its pins move in one commit.

## UNIT 3: THE FOUR ROWS OF N-112 POINT 3 (b) (iii) (words; red first released, N-96 (c))

- THE OLD VERB (N-105 point 6 (b): making one is to FORGE): the free card's tagline and first line, in both of the
  page's wordings (the flag `pricingSimulationCopy` picks one; both print): "Generate any size" to "Forge any size".
  The comparison's head over every size and the saves: "World generation" to "Settlements" (a label: the thing made,
  N-105 point 6 (a); chosen over "Forging" as the plainer of two honest readings, N-96 (b)).
- "FLAT" (one word for one thing, the menu's word): the Surveyor's card "Every task has a flat price." to "Every task
  has a set price.", the task menu's own "a set price in credits". True of the Surveyor's tasks (one typed price each).
- THE PAGE AFTER A PAYMENT (`SingleDossierSuccessPage.jsx`), by COMMON point 15 and PLAIN REST 1's ruling (a): the
  support card keeps its remedy and loses "so the purchase can be recovered safely" (a reassurance); the still
  confirming card loses "Your dossier is safe. This usually clears in a few seconds." (a reassurance and a forecast;
  `FOR-THE-OWNER-HOSTED.md` named it) and its default cause "We hit a temporary snag confirming the payment." (the
  app's "we" and a forecast) becomes "The payment could not be confirmed yet."; Try again stands below it as the
  remedy. No pin held any of these sentences. NAMED, NOT BUILT (not among the four rows): the support card's heading
  "We couldn't verify this dossier" (the app's "we", also the tab's title by `stateTitle`); "Checking the paid Stripe
  session before preparing the PDF."; "Thanks for backing the work."
- DEAD COPY LEFT (not a row of this unit; PLAIN BUILD 4's RESUME PLAN): `authBlurb.freeBody` "Generate any size ..."
  prints nowhere.
- en.js is read in its pricing blocks (the tiers, the variant, the comparison), not whole: the file is the whole app's
  copy and only those blocks move.
- TESTS BY NAME after (19 files: the success page's four, the pricing page's seven, `tierFacts.contract`,
  `entitlementLadder.enforcement`, `copyKeyResolution.walker`, `styleLaw.walker`, `localeParity`, `wordsBuildC.pins`,
  `pricingP9`, `presumedThings.walker`, `worldGenerationClockSeam.walker`, `voiceMechanics`): 17 green;
  `presumedThings.walker` 2 red (ARM 2's twelve "mill" lines of a town's content), THE SAME ALONE AT THE BASE
  `f71b4ea12` (2 of 44, the same twelve); `voiceMechanics` 2 red, the base's (unit 2).

## UNIT 4: THE COMPENDIUM'S OPERATIONS (N-106 point 4 (a); one sitting, N-96 (e))

- WHERE THEY PRINT, FOUND FIRST: every operation's name and description prints on the Compendium's Operations tab
  (`RegistryHubs.jsx` `OperationsHub`, from the generated `compendiumData.generated.js`), open to every visitor; the
  name also in the Compendium's A to Z. So all 158 are a person's (PLAIN REST 1 counted 152 at its tree), none an
  operator's only.
- THE COUNT, 158: BUILT 27 operations (27 descriptions and one name); STAND 51 (a rule of what an operation does, none of the
  faults); NOT BUILT, BEHIND A CLOSED DOOR, 80 (the Realm, its map, the world pulse and the living world; custom
  content; shared maps). Ruling (c) of START-PLAIN-REST-1: they print on a reachable page and name closed things with
  no mark; LISTED TO THE CHAIR in the push line, not built.
- THE RULE, SAID ONCE (old beside new for every row in OLD-NEW): the machinery's names go ("the store" nine times,
  "the pipeline", "the command plane", "the session boundary", a field's name, a parameter's name `confirmName`); the
  seed no person is shown goes; the old verb goes (N-105 point 6: making one is to FORGE, a part made again is
  REGENERATED, so "Generate a settlement" is "Forge a settlement" and "the generation settings" are "the forge's
  settings"); a sentence about the screen goes ("shown collapsed in the list" is "Folds or unfolds a campaign").
  TEN EXAMPLES: "Runs the full generation pipeline to build a new settlement from the current configuration and seed,
  and records it in the pipeline history." to "Forges a new settlement from the current settings."; "... from the
  seed, recording the change as a regeneration delta." to "Regenerates one section ... and records the change.";
  "Removes all saved settlements from the store." to "Clears the loaded list of saved settlements."; "Removes a
  campaign and its membership from the store." to "Deletes a campaign and its membership." (read against
  `campaignSlice.deleteCampaign`: it deletes); "... it requires the settlement's exact name as confirmName to
  proceed." to "... it asks for the settlement's exact name before it proceeds."; "Executes one reviewed settlement
  create-or-attach draft through the durable application command plane." to "Carries out one reviewed import step
  that creates a settlement or attaches it to an existing one."; "Stages a target-first intent for the event composer,
  writing only the transient composer-intent field." to "Chooses the target the event composer opens on; nothing else
  changes."; "Advances the campaign session boundary ..." to "Stops campaign work in progress when the signed-in
  account changes, so work begun before the change is never saved after it."; "... the raw generated text" to "...
  the original text"; "Turns one institution on or off in the generation settings." to "... in the forge's settings."
- THE TEN ONE-WORD WORDS PLAIN REST 1 named inside them: "pipeline" (built); "generation" of a settlement (built,
  six); "engine" and "rerolls" stand only in the Realm's closed operations (not built); "figure" there is a person
  (another sense); "generate" of a narrative stands (another sense).
- THE GENERATED FILE made again by `npm run gen:compendium-data` (the registry-render law): its diff is the 27
  operations' lines and nothing else. The label's move needed NO new row in the presumed-things register (PLAIN REST
  1's worry was for its own wording); the two register rows on operation lines (a famine stressor, the legacy content
  binding) sit on closed operations, untouched.
- TESTS BY NAME after (17 files: `operationRegistry.walker`, `compendiumDataFreshness`, `deadOperationRatchet`,
  `operations`, `advertisedUndoArming.walker`, `pulseUndoAdvertising`, `toggleSlice.scope`, `covenantClaimsParity`,
  `compendiumHubs`, `aboutManifesto`, `presumedThings.walker`, `styleLaw.walker`, `copyKeyResolution.walker`,
  `voiceMechanics`, `sessionEvictionLifecycle.pin`, `lifecycleRoundTrip`, `safetySurvivalLineListed`): 15 green;
  `presumedThings.walker` 2 of 44 and `voiceMechanics` 2, the base's, THE SAME FAILURE BODIES as alone at `f71b4ea12`.
- THE CLOSED DOORS' OPERATIONS, NOT BUILT (80): `charterUserRoute`, `importGalleryMapWithCampaign`, `instantWorld`, `rebuildCampaignRegionalGraph`, `injectCampaignStressor`, `resolveCampaignStressor`, `undoCampaignStressorBridge`, `applyQueuedRegionalImpact`, `resolveRegionalImpact`, `applyCustomContentCommand`, `applyReviewedSupplyChainCommand`, `importCustomContentArchive`, `loadCustomContentFromCloud`, `migrateLocalCustomContentToCloud`, `canonizeCampaignWorld`, `canonizeCampaignWorldSpatial`, `updateCampaignSimulationRules`, `advanceCampaignWorld`, `catchUpCampaignWorld`, `applyCampaignContentBindingMigration`, `resolveIntervalMajors`, `applyWorldPulseProposal`, `recordPartyImpact`, `recordCanonRelationshipRipple`, `reverseCanonRelationshipRipple`, `dismissWorldPulseProposal`, `stageRealmVerb`, `undoLastPulse`, `assignNpc`, `killNpc`, `pardonNpc`, `undoLastNpcVerb`, `setRealmMagicChoice`, `setInstantKnobPin`, `setAdvanceAutoResolve`, `saveCampaignMap`, `clearCampaignMap`, `appendCampaignChronicle`, `markCampaignLettersRead`, `importTableEvents`, `queueSettlementEvent`, `cancelQueuedEvent`, `updateQueuedEvent`, `setRegionalChannelStatus`, `setCampaignRegionalGraph`, `setRegionalImpactStatus`, `listCustomContentRevisions`, `loadArchivedCustomContent`, `loadCustomContentEnvironments`, `rollbackCustomContentEnvironment`, `pinLegacyCampaignContentBindings`, `clearCloudCustomContent`, `stageCorpusCandidates`, `reviewCorpusCandidate`, `removeCorpusCandidate`, `addPlacement`, `removePlacementLocal`, `updatePlacement`, `clearAllPlacementsLocal`, `applyAutoplacement`, `addLabel`, `updateLabel`, `deleteLabel`, `addMarker`, `updateMarker`, `deleteMarker`, `addForest`, `updateForest`, `deleteForest`, `setMapSnapshot`, `setMapBackdrop`, `clearMapBackdrop`, `bumpGeometryVersion`, `replaceMapState`, `resetMapState`, `pushMapUndo`, `mapUndo`, `mapRedo`, `clearNeighbour`, `undoLastProposalApply`.

## THE CLOSE (unit 5)

- OLD-NEW.md holds this seat's rows whole under its own head (units 2, 3 and 4), in plain words, without a file's name.
- SIGNED BY THE SEAT: the table above (three re-aimed pins, unit 2). Units 3 and 4 moved no pin.
- STORED PICTURES THAT RED: none known; no picture run was made, none taken. Any stored picture of the pricing page
  (the free card, the Surveyor's card, the comparison's head, the Questions), of the Privacy page, of the page after a
  payment, or of the Compendium's Operations tab prints old lines: the joiner's whole runs name them.
- WHAT WAS NOT BUILT, WITH WHY:
  - a Delete on a frozen save: N-119 named it to the owner as an optional follow-up;
  - the Privacy page's "You can delete settlements ... at any time": a legal page beyond the ruled clause (N-112
    point 3 (b) (i)), for the owner's lawyer;
  - the page after a payment: "Checking the paid Stripe session before preparing the PDF.", "Thanks for backing the
    work.": not among the four rows (its heading was built after the close, by the chair's word);
  - the 80 closed doors' operations in the Compendium: ruling (c), listed to the chair;
  - the dead `authBlurb.freeBody` ("Generate any size ..."): dead copy, PLAIN BUILD 4's RESUME PLAN;
  - THE SEVEN SENTENCES ON WHAT A SHARE SHOWS, HIDES OR COPIES: the chair's word did not reach this seat.
- THE BASE REDS THIS LANE CARRIES, each the same alone at `f71b4ea12`: `voiceMechanics` (the JSX debt, 6 over 0);
  `presumedThings.walker` ARM 2 (twelve "mill" lines of a town's content) and its second case. `legalLinkInk`'s red at
  the base is cured on this lane (unit 2).
- THE EDGE GUARD (N-120 point 2 (b)): no import under `src` moved in any unit (`git diff f71b4ea12` holds no import
  line). Run once by name all the same: `engineCoreLazyEdge` 2 of 3 red, THE SAME BODIES ALONE AT `f71b4ea12`; this
  lane adds no edge.
- READ ON THE RECORD at the close (07:20 UTC, `a91ad4864`): N-121 point 6 reads unit 2: IT STANDS; the Privacy page's
  "delete at any time" goes to the owner with his lawyer's list.

## AFTER THE CLOSE: THE CHAIR'S MESSAGES OF 07:05 AND 07:14 UTC (read at 07:23 UTC, after the close), BUILT

- 07:05 UTC: unit 2 STANDS (the Privacy sentence and the hash's re-aim); the Privacy page's "delete at any time" goes
  to the owner with his lawyer's list: nothing more of that page is touched. The edge guard is a rule (N-120 point 2
  (b)). Asked nothing.
- 07:14 UTC point 1, THE LANE'S OWN `proseNumerics` ROW, CLASSED FIRST: `StructuredCampaignReconciliation.jsx` line
  402 printed the import's limit as `{Math.round(MAX_IMPORT_BYTES / (1024 * 1024))}` (PLAIN REST 1's unit 5,
  `48f75e3439`): the guard classes a rounding call as a float interpolation (`proseNumericsWalk.js`,
  `isNumericFormattingCall`). THE GUARD'S OWN FORM ADMITS a bare named constant: the figure is now a module constant
  of the same file, `MAX_IMPORT_MEGABYTES`, drawn from `MAX_IMPORT_BYTES`, and the line prints
  `{MAX_IMPORT_MEGABYTES}`. No import moved; no register row moved; the printed line is the same ("up to 32 MB").
  RED FIRST: the row present at `a776e52e8` (live 188, floatInterpolation 129); after, the row gone (187, 128). The
  rest of `proseNumerics`' red (the rows of `Devices.jsx` and `LookPeople.jsx`, the shifted lines, and the committed
  baseline's 184 against its ceiling 181) is the join's, not this lane's. `campaignImportPanel`, `wordsBuildC.pins`,
  `proseMoveGrammar.walker` green; the edge guard the base's 2 of 3, no edge added.
- 07:14 UTC point 2, THE HEADING: "We couldn’t verify this dossier" (the app's "we") to "This dossier could not be
  verified", in the heading and the tab's title alike (each state's heading is its title); the support card below
  keeps the remedy. Its pin in `tests/ui/checkoutTitleContract.test.jsx` re-aimed (SIGNED BY THE SEAT). The success
  page's holders by name: 31 of 31 after the re-aim, `styleLaw.walker` among them.

## SIGNED BY THE SEAT (N-96), PLAIN REST 3

| file | old | new | cause |
|---|---|---|---|
| `tests/components/sellingDoors.test.jsx` | TODAY: "... The rest can be exported or deleted for {retentionMonths} months ..." | "... The rest can be exported for {retentionMonths} months ..." | unit 2: the sentence the chair ruled (N-119 point 4 (c)) |
| `tests/copy/pins/legal-privacy.txt` | line 28: "... Export or delete them during that window ..." | "... Export them during that window ..." | unit 2: the same cure, the same promise |
| `tests/ui/checkoutTitleContract.test.jsx` | the heading 'We couldn’t verify this dossier' | 'This dossier could not be verified' | the chair's message of 07:14 UTC point 2 |
| `src/components/settlements/StructuredCampaignReconciliation.jsx` | the limit printed by `Math.round(...)` (a `proseNumerics` row) | a named constant of the file, the same figure | the chair's message of 07:14 UTC point 1: the guard's own form |
| `tests/design/legalLinkInk.test.jsx` | Privacy's text hash `bafdeb5d...cc45` (red at the base) | `e341d1c2...ad69`, with a note naming both ruled sentences | a pin of the legal text re-aimed to the two sentences the chair ruled (PLAIN REST 1's of 04:05 UTC; N-119's); no other character moved since the hash was taken |

## FOR THE JOINER, BY FILE (every file outside docs this seat changed)

| file | this lane's hunk |
|---|---|
| `src/copy/pricingPage.js` | band5's first answer: "or deleted" out |
| `src/components/legal/PrivacyPage.jsx` | "Export or delete them" to "Export them" |
| `tests/components/sellingDoors.test.jsx`, `tests/copy/pins/legal-privacy.txt`, `tests/design/legalLinkInk.test.jsx` | re-aimed (SIGNED BY THE SEAT) |
| `src/copy/en.js` | the free card's tagline and first line (both wordings): "Forge any size" |
| `src/copy/pricingPage.js` (again) | the Surveyor's card "a set price"; the comparison's head "Settlements" |
| `src/components/SingleDossierSuccessPage.jsx` | the support card's remedy; the still confirming card's sentence |
| `src/store/operationRegistry.js` | 27 operations' words (27 descriptions, one name) |
| `src/domain/compendium/generated/compendiumData.generated.js` | made again from the registry: the same 27 lines |
| `src/components/settlements/StructuredCampaignReconciliation.jsx` | the import's limit read from a named constant of the file |
| `src/components/SingleDossierSuccessPage.jsx` (again), `tests/ui/checkoutTitleContract.test.jsx` | the heading and its pin |

## RESUME PLAN (PLAIN REST 3; kept current; for a successor on another account, from this file alone)

1. A full clone; `npm ci`; read COMMON (`docs/chair/2026-12-13/nineteenth/COMMON-NINETEENTH.md` on the record,
   `lane/chair-2026-11-08`), `prompts/START-PLAIN-REST-3.txt` there and the parts of START-PLAIN-REST-2 it names, the
   chair's entries from N-119 on that name this seat or lane, and this file. This lane's tip is the base: the gates'
   figures above stand for it (COMMON point 16 (d)).
2. Units 1 to 5 are built and the seat is CLOSED; nothing of its brief is left but what waits on the chair's word.
3. WAITING ON THE CHAIR'S WORD, each built only when it comes: THE SEVEN SENTENCES ON WHAT A SHARE SHOWS, HIDES OR
   COPIES (PLAIN REST 1's STATE lists them, untouched; propose each old beside new BY MESSAGE first, each keeping its
   meaning, build only what the chair signs); the 80 closed doors' operations in the Compendium (wait for their doors);
   a Delete on a frozen save (the owner's optional follow-up, N-119 point 4; with it the Privacy page's "delete at any
   time" is true).
4. The base reds above are the base's; none is this lane's to cure.

---

# PLAIN REST 2: STATE (kept current at every push; PLAIN REST 1's STATE below is left as it was)

The seat: PLAIN REST 2, a builder of the nineteenth chair (session_01FbPLbd8Yzbwhf42pzargjB), the successor on this
lane. The brief: `docs/chair/2026-12-13/nineteenth/prompts/START-PLAIN-REST-2.txt` on the record at `f361addf0556`
(sha256 `8da8dc47...eead9`, matched). Seated at 05:47 UTC on 2026-12-14 at `96023924bf3d`, equal to the lane read by
name. N-115 point 7 (b) briefs it; NO HELPERS: no agent is started inside this session.

## UNITS

| unit | what | state |
|---|---|---|
| 1 | the base | DONE 05:51 UTC: `npm ci` exit 0; ratchet 167 / 167, strict exit 0, lint 0 errors and 40 warnings |
| 2 | one merge of `lane/fifth-join-2026-12-13` at `728f4b5e7c1866c2048bc5ca046e8668b268dc40` | DONE `11a304a2780e` |
| 3 | the hosted leftovers: (a) "not on record"; (b) the narrative's error; (c) the reset mail's line put back; (d) DEPLOY.md | DONE: (a) `8be903d86`; (b) to (d) `c3f6b1606` |
| 4 | the recovery after a credit error | DONE `088dff958` |
| 5 | the pricing page's answer on a plan that ends | DONE (this commit): every clause read; one STOP ("or deleted"), its row held; nothing else to build |
| 6 | the four rows of N-112 point 3 (b) (iii) | NOT BEGUN: at the line (RESUME PLAN) |
| 7 | the Compendium's operations | NOT BEGUN: at the line (RESUME PLAN) |
| 8 | the close | DONE AT THE LINE (this commit) |

## UNIT 2: ONE MERGE (`728f4b5e7c18`, FIFTH JOIN 5's close, merge 23)

- TWO CONFLICTS, each resolved so that both sides stand; no sentence was changed by both sides.
  - `src/copy/en.js`, the errors block: this lane removed the dead `networkOff` and shortened `aiUnavailable`; the join
    (the first plain lane) reworded `generateFail`. Merged: `networkOff` gone, the join's `generateFail`, this lane's
    `aiUnavailable`.
  - `src/copy/en.js`, the save block: this lane removed three dead hints (`afterAuthHint`, `successTpl`,
    `limitReached`; no reader on either side, searched at both parents); the join reworded `signupButton`. Merged: the
    join's `signupButton`, the three hints gone.
  - `e2e/support/pageProof.js`, the stale-deploy wait: this lane waits for the notice's new line ("SettlementForge was
    updated. Save anything ..."); the join waits for the reworded `errors.forgeUpdated` ("SettlementForge has been
    updated"). Both sentences stand in the merged source, so the wait takes either:
    `/SettlementForge (was|has been) updated/`. Not run (no e2e here).
- Auto-merged by git, both sides standing: `HowToUse.jsx`, `SettlementsPanel.jsx`, `wordsBuildC.pins.test.js`,
  `presumedThings.widened.register.json`, `accountRecoveryQuestionsSection.test.jsx`.
- ON THE MERGED TREE, 20 files by name (the copy pins, the tests PLAIN REST 1's STATE names for the files where the two
  meet, the refusal and the regenerate refusal that read the moved keys, and the two walkers that read every test file):
  17 green, 3 red (438 of 443). THE THREE RED (`negativeAssertionAnchor.walker` 2, `mutationCoverageManifest` TOTALITY
  1, `presumedThings.walker` ARM 1 and ARM 2) WERE RUN ALONE AT `728f4b5e7c18` in a scratch worktree: THE SAME FAILURE
  BODIES, line for line. They are the joiner's base (its RESUME PLAN point 3), none this lane's.
- The lock file is unchanged by the merge.
- THE HOOK REFUSED THE FIRST COMMIT (STOP sent 05:59 UTC): the join's change of `docs/implementation/PACKET_MANIFEST.json`
  stages it, and the pre-commit hook's packet validator reddened on DOM-4's row for the onboarding coach's sentence,
  which PLAIN BUILD 1 took out (`84757e85e`, joined at merge 19). The join's own red:
  `tests/scripts/implementationPackets.test.js` 1 of 21 red alone at `728f4b5e7c18`, the same text. RULED BY THE CHAIR
  (its message of 06:06 UTC): way A, the row annotated `retiredBy` in this merge commit, SIGNED BY THE CHAIR below.
  PROVED on the merged tree: the validator exits 0 (257 packets); `implementationPackets` 21 of 21. ONE PLANT: the
  member taken out, the validator reddens on DOM-4's row by name; put back, the manifest's sha256 equal. No further row
  named.

## UNIT 3: THE HOSTED LEFTOVERS (N-114 point 4; nothing deployed, the `supabase` command not run, no hosted database touched, no bundle rebuilt)

- (a) MEASURED FIRST, every form of the old sentence in the tree: the constants `ai-analyst/analystCore.ts`
  `ENGINE_DOES_NOT_RECORD`, `interview/interviewCore.ts` `NO_RECEIPTS`, `src/domain/briefs/citations.js`
  `ENGINE_DOES_NOT_RECORD`; the prompt lines that quote it (the analyst's house rule and its empty-slices line, the
  interview's empty-slices line); the client labels in `AiAnalystPanel.jsx` and `src/lib/aiAnalyst.js` ("not in the
  record", PLAIN REST 1's) AND A THIRD, NOT NAMED IN THE BRIEF, `InterviewPanel.jsx`'s "Conjecture · not in the record"
  (the interview's label beside a claim: moved with them, N-96 point 1 (b)); `parley/parleyCore.ts` re-exports the
  analyst's constant (it moves with it). MATCHERS: `tests/components/aiAnalystPanelMusings.test.jsx` (a fixture's
  three strings) and two rows of `tests/copy/wordsBuildC.pins.test.js`, moved in the same commit; `tests/domain/
  aiAnalyst.test.js` and `tests/domain/interview.test.js` read the constants by name and needed no move. No client
  reads a reply for the sentence. LEFT AS THEY ARE, comments no person reads: the head notes of `citations.js`,
  `analystCore.ts`, `ai-analyst/index.ts`, and `src/domain/ai/stateSlicers.js`.
- (a) THE ONE TEST, `tests/copy/notOnRecordOneSentence.test.js`: red 9 of 9 on `11a304a2780e`; green 9 of 9 after;
  ONE PLANT (the interview's label put back to "not in the record"): red 2 of 9, restored, sha256 equal
  (`be31f2371b83...c011`). Its manifest row in `scripts/mutation-coverage-manifest.json`.
- (b) `generate-narrative/index.ts`: "Thesis generation failed." to "The narrative could not be written. Try again.";
  its Deno test's four matchers re-aimed. (c) `auth-recovery/index.ts`: the reset mail's line put back letter for
  letter, "Open this link to choose a new password. It expires shortly:"; the hosted words' other two changes to that
  mail stand. (d) `hosted-words/DEPLOY.md` gains a section, names only.
- TESTS, by name, before and after: `aiAnalyst`, `interview`, `interviewCampaignScope`,
  `interviewHistoryAudienceGate`, `aiParley`, `aiAnalystPanelMusings`, `wordsBuildC.pins`, `promptCompactionParity`,
  `aiSurfaceSourceScan`, `aiFallbackTotality`, `personaSlicer` green both times; THE SHARED BUNDLES' FIVE FILES red 11
  both times with the same bodies (`edgeSharedBundleReproducibility` 5, `aiCharterBundle` 1, `aiGroundingBundle` 2,
  `aiOutputSchemaBundle` 1, `intentAtlasBundle` 2): the base's, none moved by this change, none rebuilt. The two walkers
  that read every test file: the same bodies as the base, the new file anchored and in the manifest. DENO (the hosted
  words' RESUME PLAN point 3, deno 2.5.6 in scratch): `generate-narrative/index.test.ts` 21 of 21;
  `auth-recovery/index.test.ts` 12 of 12. The vitest readers of those two files (`pricing`, `modelRegistryAgreement`,
  `entityRefProducerConsumer.contract`, `aiGroundingContract`, `powerRenameWalkBar`, `errorCopyBaseline`) 182 of 182.

## UNIT 4: THE RECOVERY AFTER A CREDIT ERROR (behaviour: red first, one plant)

- THE GUARANTEE: THE RECOVERY AFTER A CREDIT ERROR OPENS NO CARD THAT PROMISES A FREE NARRATIVE. `OutputContainer.jsx`'s
  recovery ("View plans" on the credit error's notice) fired the welcome_credit pricing moment ("Your first Narrative
  is on us."); it now opens the purchase dialog itself, where that card's own button led a signed-in person. The
  welcome's words stand where its own card shows them (`WelcomeCreditCard.jsx`, untouched; the moment's copy
  untouched). The pricing-moment import and selector the recovery alone used left with it.
- WHILE PURCHASES ARE CLOSED: the closed door prints a disabled "View plans" with the Available at launch pill and opens
  nothing (`DossierSessionNotices.jsx`, untouched; held by `launchLock.dossier`, green). Kept as it prints.
- THE TEST, `tests/components/creditsRecoveryOpensNoFreeNarrative.test.jsx` (renders the dossier with a credit error and
  the door open, presses "View plans"): RED on `c3f6b1606` (the purchase dialog not opened); GREEN after; ONE PLANT (the
  recovery opens the dialog and the welcome card as well): red on the free-Narrative arm; restored, sha256 equal
  (`2404571e9fe3...f741`).
- NEIGHBOURS, after: `launchLock.dossier`, `pricingMoments`, `doorsCuresPricingMoments`, `dossierRegenerateRefusal`,
  `settlementDossierHeroLiveState`, `createWorkflowRail` green; the two walkers that read every test file: the base's
  bodies, the new file named by neither. `copy/firstDossierNoTeachingCard` 1 red ("the copy file holds Overview", its
  anchor; the coach's "Start with Overview" left with the first plain lane's cut): RED THE SAME ALONE AT
  `728f4b5e7c18`, the join's own, named by no table: FOR THE JOIN'S CURES.
- NO SENTENCE MOVED.

## UNIT 5: THE PRICING PAGE'S ANSWER ON A PLAN THAT ENDS (every clause read against the code)

The answer on the merged tree is already PLAIN BUILD 4's (joined at merge 19): "When a subscription ends, every save is
frozen, and you can reactivate up to {freeSaves} of them. The rest can be exported or deleted for {retentionMonths}
months and are then removed. A settlement whose PDF you bought is kept." Its pin (`sellingDoors`) 23 of 23 green. Read
clause by clause (code paths named, no line cited):

| clause | kept by | verdict |
|---|---|---|
| every save is frozen | the webhook calls `handle_premium_downgrade` at a subscription's end (migration 024's body): every active save to `inactive_plan` (a founder's plan does not end) | KEPT |
| you can reactivate up to {freeSaves} of them | `reactivate_free_settlement` (023, not redefined): a free account refuses at 3 active; `FREE_SAVE_LIMIT` 3 | KEPT |
| the rest can be exported | a frozen card keeps Export PDF (`SettlementCard.jsx`, the read-only extraction; behind the launch gate before launch, when no plan can end) | KEPT |
| the rest can be ... deleted | NO PATH: a frozen card shows Reactivate and Export PDF alone; its Delete is in the active branch only and is disabled when not active; the select checkbox and the row's select click refuse a save that is not active, so the bulk delete never takes one | NOT KEPT: THE STOP, its row held alone (N-107 point 5 (d)), sent to the chair |
| for {retentionMonths} months and are then removed | 3 months at the downgrade; `RETENTION_MONTHS` 3; the daily `purge-expired-plan-assets` job deletes on expiry | KEPT |
| a settlement whose PDF you bought is kept | the purge spares a save with an active dossier entitlement (migration 165); a refunded one does not spare | KEPT |

NOTHING BUILT: the rest of the answer already reads true. The two ways for the one clause, for the chair: the words
lose "or deleted" ("The rest can be exported for {retentionMonths} months and are then removed."), or the code gives a
frozen save its Delete. Not chosen by the seat.

## AT THE LINE (the close, 06:25 UTC; units 6 and 7 not begun)

- OLD-NEW.md holds this seat's rows under its own head (units 3 and 4).
- STORED PICTURES THAT RED: none known; no picture run was made, none taken.
- NOT BUILT, with why: unit 6 and unit 7, the line (300,000 by the seat's own estimate) before they could be begun; the
  seven sentences on what a share shows (the chair's word did not reach this seat); unit 5's one clause (the STOP).
- FOR THE JOIN'S CURES, named by no table, each red the same alone at `728f4b5e7c18`: `implementationPackets` (cured on
  this lane by the chair's signed row, unit 2); `copy/firstDossierNoTeachingCard` 1 (its anchor "Overview").

### FOR THE JOINER, BY FILE (every file outside docs changed since unit 2's merge `11a304a2780e`)

| file | this lane's hunk |
|---|---|
| `supabase/functions/ai-analyst/analystCore.ts` | the constant and two prompt lines: "not on record" |
| `supabase/functions/interview/interviewCore.ts` | the constant "Nothing on record answers this." and one prompt line |
| `src/domain/briefs/citations.js` | the constant "not on record" |
| `src/components/AiAnalystPanel.jsx`, `src/lib/aiAnalyst.js`, `src/components/InterviewPanel.jsx` | the labels "not on record" |
| `supabase/functions/generate-narrative/index.ts`, its `index.test.ts` | the error and its four matchers |
| `supabase/functions/auth-recovery/index.ts` | the reset mail's line put back |
| `src/components/OutputContainer.jsx` | the credit recovery opens the purchase dialog; the pricing-moment import and selector out |
| `tests/copy/notOnRecordOneSentence.test.js`, `tests/components/creditsRecoveryOpensNoFreeNarrative.test.jsx` | new |
| `tests/components/aiAnalystPanelMusings.test.jsx`, `tests/copy/wordsBuildC.pins.test.js` | re-aimed (SIGNED BY THE SEAT) |
| `scripts/mutation-coverage-manifest.json` | one row, the new test of unit 3 |

## SIGNED BY THE CHAIR (its message of 06:06 UTC), PLAIN REST 2

| file | old | new | rule |
|---|---|---|---|
| `docs/implementation/PACKET_MANIFEST.json`, DOM-4, the `requiredSymbols` row for `src/copy/en.js` "The rail on the right shows the steps the engine took." | path and symbol alone | the same, with `retiredBy`: "§934.105 (rule 39 addendum, judgment 269; §731.3's idiom): the owner's word of 2026-12-13 on the plain surface, recorded by the nineteenth chair at N-90 and N-91 (...), took the onboarding coach's sentences out of the app: PLAIN BUILD 1 (84757e85e), joined at merge 19" | rule 39 addendum (judgment 269); nothing else of the packet moved |

## SIGNED BY THE SEAT (N-96), PLAIN REST 2

| file | old | new | cause |
|---|---|---|---|
| `tests/components/aiAnalystPanelMusings.test.jsx` | a fixture's "the engine does not record this" (three strings) | "Nothing on record answers this. (not on record)", "Nothing on record answers this.", "not on record" | unit 3 (a): the sentence the chair ruled |
| `tests/copy/wordsBuildC.pins.test.js` | PLAIN-REST-1 rows 45132, 45132b, new "'not in the record'" and "◇ not in the record" | "'not on record'" and "◇ not on record" | unit 3 (a) |
| `supabase/functions/generate-narrative/index.test.ts` | four matchers on 'Thesis generation failed' | 'The narrative could not be written' | unit 3 (b) |
| `scripts/mutation-coverage-manifest.json` | (none) | one row for `tests/copy/notOnRecordOneSentence.test.js`, kind rationale | the unit's new test file |
| `e2e/support/pageProof.js` | two sides: 'SettlementForge was updated. Save anything you want to keep' / 'SettlementForge has been updated' | `/SettlementForge (was\|has been) updated/` | the merge: both lines stand in the merged source |

## RESUME PLAN (PLAIN REST 2; kept current; for a successor on another account, from this file alone)

1. A full clone; `npm ci`; read COMMON (`docs/chair/2026-12-13/nineteenth/COMMON-NINETEENTH.md` on the record,
   `lane/chair-2026-11-08`), `prompts/START-PLAIN-REST-2.txt` there, the chair's entries from N-115 on that name this
   seat or lane, and this file. This lane's tip is the base: the gates' figures above stand for it (COMMON point 16
   (d)). Units 1 to 5 and the merge are not made again.
2. THE CHAIR'S WORD OWED: unit 5's one clause ("or deleted"): words or code, as the chair rules; then built.
3. UNIT 6, NOT BEGUN: the four rows of N-112 point 3 (b) (iii), particulars in `docs/chair/2026-12-13/nineteenth/
   plain-build/STATE.md` (its last seat's parts): the old verb on the free card and in the comparison's head; "flat" on
   the Surveyor's card beside the menu's "set" (the menu's word); two sentences of `SingleDossierSuccessPage.jsx` (the
   page after a payment). By N-106 point 4 (d) the one name is "the simulator", a settlement "simulated".
4. UNIT 7, NOT BEGUN: the Compendium's operations (152 descriptions by PLAIN REST 1's count, the label "Generate a
   settlement", ten one-word words). Find where each prints first; an operator's or a developer's is counted, not
   built; the rule of N-106 point 4 (a); one sitting, old beside new, the rule said once with ten examples. Note the
   label's line has a row in `tests/lint/presumedThings.widened.register.json` (PLAIN REST 1's unit 5): moving it
   re-keys that row (a row re-keyed, not added).
5. Then the close as the start file's unit 8. The seven sentences on what a share shows stay the chair's.
6. Deno for the functions' tests: `npm install deno@2.5.6` in a scratch folder outside the repository; from
   `supabase/functions`, `deno test --allow-env --allow-net --no-check --frozen <files>`.

---

# PLAIN REST 1: STATE

The seat: PLAIN REST 1, a builder of the nineteenth chair (session_01FbPLbd8Yzbwhf42pzargjB). The brief:
`docs/chair/2026-12-13/nineteenth/prompts/START-PLAIN-REST-1.txt` on the record at `b3af9b4ab870` (sha256
`8956761979e6...988a1`, matched). The lane: `lane/plain-rest-2026-12-14`, its one writer. Words only: THE APP DOES NOT
SPEAK OF ITSELF (COMMON point 15; N-90, N-91, N-96), carried to the rest of the app's own surfaces.

## STEP 1, THE BASE (01:06 UTC on 2026-12-14)

- The lane made at `d3cb5a1407603f488195bd2908a7e1f22bbc6d9b`, the fifth join's tip, read by name at seating: equal.
- The checkout unshallowed whole; `npm ci` exit 0.
- The three push gates on the base, each through `scripts/gate-tail.sh`, each exit 0: the type ratchet 167 / 167;
  the strict domain check; lint 0 errors and 40 warnings. Equal to the joiner's figures.
- The joined tree's reds: as the joiner's STATE (`docs/chair/2026-12-13/nineteenth/fifth-join/STATE.md`) classes them,
  taken as this lane's base (COMMON point 16 (d)). Before a unit changes a test file, that file is run alone at the
  base.
- THE COUNT read: `census.tsv`, `RENDERED.md`, `unsure-marks.tsv` on `lane/plain-surface-2026-12-13` at
  `4d0afed95d46`. This seat's rows: MACHINERY, and UNSURE marked APP, on the surfaces the brief names.

## UNITS

| unit | surfaces | state |
|---|---|---|
| 1 | the base | DONE `d72455cdc787` |
| 2 | LIBRARY, ERRORS+NOTFOUND | DONE `c1df73832314`; one STOP sent (row 7929) |
| 3 | GALLERY+SHARE, and the one-word rows of units 2 and 3 | DONE `097be56c0545` |
| 4 | ACCOUNT | DONE `90cce8e108` |
| 5 | STATE-LAYER, DM-SCREEN, SCREENS | DONE `261d33e864` |
| 6 | one merge of the fifth join's tip at `b595eb48f196` (the chair's message of 01:47 UTC) | DONE `e15abc98e3` |
| 7 | SHELL+NAV | DONE `6b423fdfcc` |
| 8 | ABOUT, FOOTER, FOUNDERS, ROADMAP, OUTSIDE-SITE, LIB+CONFIG rows a person reads | DONE `30ffe21c7b` |
| 9 | EMAILS, SERVER-REPLIES: listed in `FOR-THE-OWNER-HOSTED.md`, not built | DONE (this commit), out of order: a list alone, made beside unit 4 |
| 10 | the close; the privacy page's one sentence (the chair's message of 04:05 UTC) | DONE (this commit) |

## UNIT 2: THE LIBRARY AND THE ERRORS (69 rows of the count)

Each row was read where it prints and decided by COMMON point 15 and the start file's rulings. The sentences moved are
in `OLD-NEW.md`. The decisions: STAYS 7, SHORTENED 8, CUT 14, GOES 15. Not built: 14 behind a closed door, 2 reported
under ruling (c). Untouched: 3 under ruling (d), 3 under ruling (e), 2 exports under ruling (k). One STOP.

- NOT BUILT, CLOSED DOOR (14): the ten sentences of the living world's switches (mounted only inside the map, which the
  Realm's door withholds); the At war and Has deity filters' tooltips (withheld while those doors are closed); the save
  meter's pitch and its "the living world is unlocked" clause (withheld).
- REPORTED UNDER RULING (c), NOT BUILT: a campaign's strip (mounted with no door; shown only for a campaign canonized
  before the Realm closed) says "{n} settlements will change on the next Advance", with its tooltip; and the library's
  delete refusal "Resume or undo the campaign's paused advance before deleting this settlement." names the Advance. The
  Advance is behind the closed Realm door, and neither sentence carries a mark.
- UNTOUCHED, (d): what an import does with a person's words (three sentences of Bring your campaign). (e): the
  signed-out banner's "Your work on this page is kept" (held by `tests/store/sessionEvictionWorkKept.test.js`, run
  green); the samples' line; the recovery record "saved on this device" (read against the recovery store: kept).
  (k): the World Book and Player Book lines.
- READ AGAINST THE CODE (ruling (m)): the free plan's three saves (the save limit, the tier gate and the pricing page's
  Wanderer card all say 3: kept); "Nothing is written until you say so" (only confirmed records are written, on the Add
  press: kept); "reviewed locally first" (admission writes nothing and calls no network: kept).
- STOP (ruling (m)), RULED BY THE CHAIR (N-107 point 5) AND BUILT AFTER UNIT 4: the export comparison's file step said
  "up to 5 MB" while the code admits 32 MB. THE FIGURE FOLLOWS THE CODE: the sentence reads its number from
  `MAX_IMPORT_BYTES`. Its second sentence is a promise, read against the admission: no prose becomes an event, and a
  campaign's chronicle is not imported at all ("remains in the source"), so "kept as written" would say too much; it
  reads "Campaign prose is never turned into events or facts." The two rows listed under (c): NAMED, NOT BUILT, by the
  same ruling (no person at launch holds a campaign made before the Realm closed).
- THE GUIDE (ruling (n)): three rows added under "In the Library" (Search and filters, Canonize, Import); nothing added
  where the Guide's Campaigns row already said it.
- TESTS, each run alone before and after: `wordsBuildC.pins` 169 to 177 green; `libraryNoAdvanceCopy` 1;
  `campaignImportPanel` 6; `librarySettlementDestroy` 9; `launchLock.libraryHeaderLanding` 13; `frozenExportNoLiveRites`
  4; `presumedThings.walker` 44 and 44. About sixty neighbouring files run after, unchanged and green. Red before and
  after, the base's: `phoneChromeFloor.census`, the guidance registry's title census, `sourceCitationIntegrity`,
  `deepCraftKillList`, `voiceMechanics`. No snapshot or golden touched.

## UNIT 3: THE GALLERY AND THE SHARE SHEETS (73 rows), AND THE ONE-WORD ROWS OF UNITS 2 AND 3 (12 rows)

The chair's message of 01:25 UTC (N-105 point 6) widened ruling (i) to the one-word count (`one-word.tsv` at
`dec089fbe2a4`). Unit 2 was pushed before the message was read, so its six one-word rows ride with unit 3: the cheaper
order (N-96 point 1 (b)).

- THE ROWS: STAYS 11, SHORTENED 3, CUT 4, GOES 6. NOT BUILT: 31 behind a closed door (the Maps tab, the Campaigns tab,
  a campaign's party link and the map's share editor, each mount shown withheld by `doorClosed`); 1 an operator's (the
  admin's report queue). UNTOUCHED (d): 16. NOT MINE: 1, the gallery's search line the doors' lane ruled.
- A SETTLEMENT'S UNLISTED LINK IS REACHABLE: its page is not behind the campaign's door, so its row is this seat's, and
  it stands under (d).
- ONE-WORD, 12: built 1 (the forge refusal); UNTOUCHED (d) 5; closed door 3; HELD under the STOP 1; already gone in unit
  2 1; LEFT 1: "Create a new settlement and add it" (an export's record is copied; no settlement is forged, so "Forge"
  would say a false thing).
- FOR THE CHAIR AFTER THE VEIL, UNTOUCHED (d) THAT CARRY A ONE-WORD OR MACHINERY WORD: the party link's "the town is not
  listed"; the party bar's "the houses the town hides"; curate's "a criminal or clandestine house"; the narrated
  version's "the raw simulation" (two); the import box's "as the server sends it"; the live box's "within a few seconds"
  (the poll is 5 s, kept); "above" and "below" in two share sentences.
- REPORTED UNDER (c), NOT BUILT: the share dialog's "Live: the gallery page follows every save and every advance." names
  the Advance with no mark.
- READ AGAINST THE CODE, KEPT: the cover's four types and 8 MB; Cartographer's import; who reads a report (staff only);
  the live poll; a shared dossier's own page.
- THE GUIDE (ruling (n)): two rows added under "In the Library" (Gallery listing, Reports).
- TESTS, each alone before and after: `refusalNotice` 23 and 23; `partyLinkShareDialog` 4 and 4; `presumedThings.walker`
  44 and 44. About fifty neighbours run after, green. Red before and after, the base's: `phoneChromeFloor.census`,
  the guidance registry's title census, `sourceCitationIntegrity`, `deepCraftKillList`, `voiceMechanics`, `doorSites`.

## UNIT 4: THE ACCOUNT PAGES (102 rows; 3 one-word rows)

- THE ROWS: STAYS 44, SHORTENED 12, CUT 11, GOES 13 (9 of them dead copy, each key searched with its prefix and template
  forms: no reader). UNTOUCHED (e): 17 (one also (d)). NOT BUILT: 3 behind a closed door (the doors' lane's two forms of
  the import lead, and its marked pair on the free plan's card); 1 an operator's (the support console's row). NOT MINE
  (k): 1, the registration's deferred-security sentence (no reader; left for the sign-in's seat).
- ONE-WORD: the unavailable narration's "generates" went with its cut; "generator" in the research consent and its
  switch's title, "Generator research", stand under (e).
- READ AGAINST THE CODE (ruling (e), (m)), ALL KEPT, NO STOP: the research, market, Do Not Track and AI-prose consents;
  the consent saved on this device first; the stored provider key; automatic credit reload; import adds and never
  overwrites, and the free slots' cut; the export's contents and its second file; campaign deletion; the deletion
  request then sign-out; the mails outside the preferences; the ticket's browser record and its reply mail; one active
  session; the profile image cropped on the device; the free first narration; the founder seat's 72-hour review and the
  nominee's invitation; the recovery question asked at random; Cartographer's unlimited saves; campaigns' import needs
  Cartographer.
- REPORTED, NOT BUILT: the export's sentence names "private custom content", whose page is behind the closed door, with
  no mark; it is a true data promise and stands under (e). The free plan's card's marked pair begins with a sentence of
  selling that ruling (b) would take; it is the doors' lane's and is left whole.
- THE GUIDE (ruling (n)): a new group "On the Account page", six rows.
- TESTS, each alone before and after: `wordsBuildC.pins` 177 to 187; `accountW4d` 7; `accountEmailPreferences` 3;
  `accountRecoveryQuestionsSection` 3; `accountRuled8Reads` 5; `accountTickets` 6; `accountPage.smoke` 9;
  `presumedThings.walker` 44. About forty neighbours green after. Red before and after, the base's, as in unit 3, and
  `negativeAssertionAnchor.walker` (seven rows, none in a file of this unit).

## UNIT 9: THE HOSTED WORDS, LISTED AND NOT BUILT (227 rows; 33 one-word rows; every e-mail's subject and first sentence)

`FOR-THE-OWNER-HOSTED.md` beside this file: the owner's to apply. Nothing under `supabase` changed. Made beside unit 4
because it changes no source (the cheaper order, N-96 point 1 (b)).

- COUNTS: 227 rows listed; 49 proposed to change (46 read by a person; 3 instructions to the AI model that must move in
  step with them); 16 stay; 5 replaced by the app's own client, nothing proposed; UNTOUCHED (d) 2, (e) 39; an
  operator's 116 (102 instructions to the AI model, 14 logs, admin pages or a header). One-word: 10 moved, 23 left.
- NINETEEN E-MAILS listed; eight kinds are sent today, beside the hosted sign-in's own mails (set outside the
  repository, so not listed).
- PROMISES THE CODE DOES NOT KEEP, SENT TO THE CHAIR AS A STOP (ruling (e), (m)), NOT BUILT. RULED (N-110 point 5 (d)):
  NOT A STOP OF THIS WORK. THE OWED PIECE, BUILT after unit 6: the file's end now holds (1) a table, for each hosted
  promise the code does not keep, of where it is made, where the code breaks it and the smallest change, and whose;
  (2) a table of the app's own sentences that make the same promises. NONE IS MADE FALSE BY THE APP'S OWN CODE, so no
  source moved: the account's two deletion sentences ("you can ask Customer Support to stop it before then"; "Write to
  Customer Support if this was a mistake") and the founder seat panel's figures STAND, their truth hanging on the
  hosted side; the library's "Frozen until {date}" is true today; the pricing page's Discord bullet and its e-mailed
  PDF key are PLAIN BUILD 4's. The particulars of how the mail function admits a request went to the chair by message
  alone (COMMON point 7).

## THE RULED ROWS AFTER UNIT 4 (`48f75e3439`)

Row 7929 built as N-107 point 5 ruled (above, unit 2). The About page's "Forge this exact town" became "Forge this
exact settlement" (the chair's message of 02:41 UTC). THAT COMMIT REDDENED `presumedThings.walker` (two arms: the moved
line undeclared, its old row stale), found in unit 5 and cured in unit 5's commit by re-keying the line's own row
(file, thing and class unchanged; text and hash moved): SIGNED BY THE SEAT below.

## UNIT 5: THE TOASTS AND THE STATE LAYER, THE SCREEN AT THE TABLE, THE OTHER SCREENS (318 rows; 20 one-word rows)

- THE ROWS: STAYS 32 (25 of them operation labels), SHORTENED 2, CUT 3, GOES 1. UNTOUCHED (d) 5, (e) 2. NOT BUILT: 57
  behind a closed door (the Realm and its map, custom content); 63 an operator's (39 exempt operations' reasons that
  nothing prints; JSDoc, console lines, command specs); 152 THE OPERATIONS' DESCRIPTIONS, which print only on the
  Compendium's public Operations section: the Compendium's reference entries are a pass of their own (WORDS-RULES
  section 6), so NAMED, NOT BUILT, for the chair (nearly all would go under the rule: a decision about the Compendium).
  ONE ROW NOT BUILT BECAUSE A TEST HOLDS IT: the store's destroy refusal ("... pass its exact name as confirmName to
  confirm. Nothing was changed.", printed in the Library when the store refuses); `tests/store/destroyConfirmGate.test.js`
  pins /confirmName/, a parameter's name a caller may need; moving it would delete that assertion. Named for the chair.
- ONE-WORD, 20: none built. The operation label "Generate a settlement" was moved by the helper and PUT BACK by the
  seat: its new line would need a new row in the presumed-things register (a row that lets a file off a guard, a kept
  stop), and the label sits among the 152 descriptions. Left with them: ten more one-word words inside those
  descriptions ("figure", "rerolls", "engine", "pipeline"). Left as another sense: "generate" of a narrative (four);
  "Simulation rules", a dialog's name. Closed door: three.
- REPORTED, NOT BUILT: the paused advance's sentence can print in a settlement's event composer for a campaign saved
  before the Realm closed (named, not built, by N-107 point 5 (c)); the Faith refusal's "Deities come from your custom
  Compendium." in the event manifest names the closed custom content with no mark (not a row of this unit).
- READ AGAINST THE CODE, KEPT: the import's provenance and roster removals; the rows left behind on an account switch;
  "Sign in" alone where only a signed-out person cannot save.
- THE GUIDE (ruling (n)): one row, Session Mode.
- TESTS, each alone before and after: `dmScreenEmptyLibraryLink` 2; `wordsBuildC.pins` 187 to 193; `galleryPage` 6;
  `accountImportSlice` 27; `presumedThings.walker` red at this unit's base by the About's row, green after;
  `operationRegistry.walker`, `compendiumDataFreshness` green. Red as at unit 4: the censuses and walkers named there.

## UNIT 6: ONE MERGE (`lane/fifth-join-2026-12-13` at `b595eb48f196594e7da9848bd68eec07cd4ecbe8`)

- NO CONFLICT. The merge commit's tree equals git's own merge of the two parents (`git merge-tree`: `9f9df0cae55f`);
  the lock file unchanged. Three files both sides touched (`src/App.jsx`, `src/components/SettlementsPanel.jsx`,
  `src/copy/en.js`), each merged by git with both sides standing.
- ON THE MERGED TREE, each alone: the 21 test files this lane changed, and `copy`, `localeParity`: all green. The
  anchors' walker red: one row of this lane's (`refusalNotice.test.jsx` line 277, unit 3's absence pin without its
  anchor marker), CURED in the commit after the merge by the marker on its line; seven rows not this lane's (the tabs'
  lane's six `tests/security/*ReadsThePage` files, as the joiner classed them, and the merged sign-in's
  `tests/ui/authModalAskedForm.test.jsx` lines 72 to 74): named, not this seat's.

## UNIT 7: THE SHELL (79 rows; 22 one-word rows)

- Decisions, 79 rows: STAYS 6; STAYS with one word moved (i) 2; SHORTENED 3; CUT 4; GOES 1; UNTOUCHED consent or money (e) 3; ALREADY GONE 1 (row 16, the lane's own earlier change); NOT BUILT closed door 13; NOT BUILT prints nowhere 15; NOT MINE (k) 29; STOP 2.
- One-word rows, 22: 1 moved (8637, "the generator"); the palette's "figure" moved to NPC in rows 9057, 9058, 9062; the rest left, each with its reason (closed door 3, others' surfaces (k) 8, prints nowhere 5, not a row in that sense 4, STOP 1).
- Closed door (13): 391 (the custom content editor, behind CompendiumPanel.jsx:365 doorClosed(DOOR.CUSTOM_CONTENT)); 11 Realm moments (map_clicked App.jsx:584, regen_burst settlementRegenAction.js:180, FaithSection.jsx:341, and every WorldMap mount behind AppViews.jsx:189 doorClosed(DOOR.REALM)); 9153 third_save, the door's own marked form (REALM_CLAUSE, pricingMoments.js).
- Prints nowhere (15): first_canonize and first_canon_export (their openers drop the words and open the purchase dialog); anon_cap_hit, weekly_user, founder_eligible (no trigger anywhere); "Welcome aboard, Founder." (founder_lifetime abolished, create-checkout ABOLISHED_PRODUCTS); DesktopOnlyGate's defaults (every mount passes its own); pricing.faqLink and account.purchaseErrorTitle (no reader); the palette's empty prompt (unreachable: an empty query lists the pages). Left in place, not removed.
- Not mine (k), 29: the dossier's (AiOverlayViolations, EditableText, RegenerationDeltaCard, StateBadge, 14), the Create page's generate.* (10, all with no reader), the sign-in's auth.* and refusals.authRequired (5).
- STOP, 2: 9168/9169, the welcome_credit card ("Your first Narrative is on us."), fired at OutputContainer.jsx:786-789 only after a credit error, when the free Narrative is normally spent; the card's button opens the purchase dialog. Not built.
- Promises read against the code, kept: 2 (the PDF right ends with the save: 108_dossier_entitlements.sql:74 on delete cascade); 407 and 408 (the insert carries generation_ref, user_id and email, FeedbackWidget.jsx:91-98); 6909 (exports closed touch no save); 9147 (FREE_SAVE_LIMIT 3, tierFacts.js:237); 7's "Payment received" kept as written (Stripe's success return; reading in the report).
- Guide rows (n): one, Reference, Navigation: "Feedback & support" (for row 402).
- Tests changed, alone before and after: feedbackWidget 5/5 to 5/5; wordsBuildC.pins 193/193 to 203/203; CommandPalette 13/13 to 13/13; refusalNotice 23/23 to 23/23.
- Run before and after, unchanged, green: staffOnlyRoute 8, aboutCurrent 8, guideGrammar 4, howToInversion 2, doorsGuideHowToUse 4, handbookClaimsParity 6, doorsCuresPricingMoments 5, pricingMoments 14, copy 26, localeParity 10, presumedThings.walker 44, guidanceRegistry.walker 23, proseLeak 19, errorCopyBaseline 2, refusalNoticeCoverage.walker 13, signInUnlocks 8.
- Reds before and after, the same, not mine: voiceMechanics 2 (LookRailMount.jsx, LookSectionList.jsx), deepCraftKillList 2 (borderRadius 78, boxShadow 60), sourceCitationIntegrity.walker 1 (past-EOF citations in src/domain). No snapshot touched. eslint 0 errors.
- THE STOP, by N-107 point 5 (d) holding its own row alone: sent to the chair by message; the row is not built.

## UNIT 8: THE ABOUT PAGES, THE FOOTER, THE FOUNDERS' PAGES, THE ROADMAP, OUTSIDE THE SITE, THE SETTINGS A PERSON READS (318 rows; 80 one-word rows)

- Decisions, 318 rows: STAYS 85; STAYS with one word moved (i) 10; STAYS with the one name (g) 5; SHORTENED 5 (one with a word moved); CUT 11; GOES 10 (the roadmap's same-seed entry whole, two rows). UNTOUCHED (d) 14, (e) 4. NOT MINE: the doors' lane's ruled lines 5, (k) 10. REPORTED under (c), not built, 6. NOT BUILT: closed door 28, operator 92, not words 33.
- One-word rows, 80: 25 moved, 1 gone with its sentence, 54 left (outside the site under (h) 16; an operator's 25; closed door or reported 3; (d) 2; (k) 2; 6 another sense, another tool's act, a part's own name or the one name: "Town" the size, "the town map", "a cathedral town" the DM imagined, Worldographer's city, Kanka's "generate", About's "simulator").
- Not built, operator (92): the 32 flags' descriptions, 25 spatial-usage notes, 5 composer rules, 3 ladder notes, the AI narration's local mock (8), the engine service's 14 messages (said by their codes' refusal copy, never printed), the worker's failure, the comparison's 3 diagnostics, the table clerk's "resting" (a build with no backend).
- Not built, closed door (28): custom content (packs, archive, export errors only an account holding custom content meets: CompendiumPanel.jsx:365, accountImportBody.js:250), the map (supply chain descriptions, terrain config, road scene: AppViews.jsx:189), the absent-engine sentences, the custom content section's search title, the Surveyor's content draft; and About's marked causal-variables paragraph (2 rows), left letter for letter.
- Reported under (c), not built (6): About's "The simulation moves world-level state" and its why-trace pair (the advance, no mark); the Compendium Living World section's search title and description; the gallery hub "The Most Alive Worlds". Also listed: the Compare section's "does not move time forward" implies the closed advance.
- Promises read against the code, all kept: the covenant's three clauses (30 chairs, no SKU, founder = Cartographer's features with no renewal, names by consent); the First Hundred's place (no mechanics, opted-in names, capped); the letter's "may not be answered with a chair"; the export limits (1000, 1000, 32 MB); the landing settlement's rebuild test. No STOP.
- Guide rows (n): one, On the Account page: "AI provider and keys".
- Tests changed, each alone before and after: aboutManifesto 6/6 to 6/6; roadmapGrammar 4/4 to 4/4; firstHundredGrammar 10/10 to 10/10; foundersHallGrammar 17/17 to 17/17; hallWordsPin 1/1 to 1/1; copy 26/26 to 26/26; landingFooterMigration 9/9 to 9/9; pinnedFooter 25/25 to 25/25; wordsBuildC.pins 203/203 to 242/242; presumedThings.walker 44/44 to 44/44. e2e/pinned-footer.spec.js re-aimed, not run (no browser here).
- Run before and after, unchanged, green: aboutGrammar 5, aboutSplit 37, doorsCuresAboutCausal 2, doorsGuideAboutManifesto 2, roadmapLedger 7, foundersHallPage 24, foundersHall 39, covenantNames 2, accountAiKeysSection 10, aiAnalystPanelMusings 6, founderPurchasePathAbsent 7, howToUseLivingWorld 7, informationKindPools 8, proseEntryContradiction 29. After only, green: guideGrammar, handbookClaimsParity, doorsGuideHowToUse, howToInversion, guidanceRegistry.walker, presumptionClasses.walker, partyPlacingLines.walker, localeParity, proseLeak, copyKeyResolution.walker, errorCopyBaseline, doorSites.walker, aboutCurrent, navFlowArrows, homeLanding, testRatchet, founderChairBio, bottomAnchoredChrome, siteGrammarSheet, landingClaimsParity, engineRefusal. The type ratchet 167/167; eslint 0 errors.
- Reds before and after, the same, not mine: negativeAssertionAnchor.walker 1 (seven files under tests/security and tests/ui, none of this unit); voiceMechanics 2 (LookRailMount.jsx, LookSectionList.jsx). No snapshot touched; hall-words.txt (a words pin) edited by hand, two lines.
- THE FOOTER'S MARK "Simulated from constraints." STANDS: the helper took it out by COMMON point 15; the seat PUT IT
  BACK, with its key and its four pins, since the mark is RULED-1 row F's and the words' rule book keeps the footer's
  mark the owner's to decide (section 2, point 6). Listed for the chair at the close.

## THE CLOSE (unit 10, 04:44 UTC on 2026-12-14)

- THE PRIVACY PAGE'S ONE SENTENCE (the chair's message of 04:05 UTC), BUILT: "If a paid plan lapses, every save is
  frozen and you can reactivate up to {FREE_SAVE_LIMIT} of them; the rest enter a three-month retention window." Read
  first against the code: at a lapse `supabase/migrations/023_explicit_models_and_plan_retention.sql` lines 86 to 93
  freeze every active save (`inactive_plan`) with a retention date three months on (line 63); a free account's
  reactivation refuses at 3 active saves (lines 137 to 143). The rest of the paragraph stands letter for letter. Its pin
  `tests/copy/pins/legal-privacy.txt` line 28 follows it; `tests/copy/legalTextPin.test.jsx` green before and after.
  THE SAME FALSE PROMISE ON THE PRICING PAGE ("When a subscription ends, the free tier's {freeSaves} saves stay
  active.", `src/copy/pricingPage.js` line 171, pinned in `tests/components/sellingDoors.test.jsx` line 131): PLAIN
  BUILD 4's, named.
- THE STORE'S DESTROY REFUSAL ("... pass its exact name as confirmName ..."): STANDS, NO ROW (the chair's message of
  04:05 UTC point 2 (a)). No surface prints it: the Library's control keeps its button disabled until the typed name
  equals the very name the store checks (`DestroySettlementControl.jsx` lines 63 to 65, 78, 127), so the store's
  refusal never reaches a person.
- THE HELPERS (the chair's message of 04:05 UTC point 3): each unit's reading and editing was done by an agent this
  session started inside itself (the Agent tool), one at a time, one per unit, beside one for the hosted list and one
  for the owed piece: eight in all. By N-100 point 1 they are part of the count of ten; each finished its work before
  the message reached the seat, and none was started after it. The seat read every diff, built the rulings' rows by
  hand, and put back what went too far (the operation label, the footer's mark).

### NAMED, NOT BUILT

| what | why | for |
|---|---|---|
| The recovery after a credit error opens the welcome card that promises a free narrative (`src/components/OutputContainer.jsx` lines 782 to 789) | the chair's ruling of 04:10 UTC: the welcome's words stand where its own card shows them; the fault is the trigger | the plain surface's last seat, red first, one plant |
| The Compendium's 152 operation descriptions, with the label "Generate a settlement" and ten one-word words among them | the chair's message of 04:05 UTC point 2 (b) | the plain surface's last seat |
| The footer's mark "Simulated from constraints." | of none of the five kinds by COMMON point 15, but RULED-1 row F's, and the words' rule book keeps the footer's mark the owner's to decide | the chair and the owner |
| The two library rows under (c) (the campaign strip's "next Advance"; the paused advance's delete refusal) and the paused advance's line in a settlement's event composer | N-107 point 5 (c): no person at launch holds a campaign made before the Realm closed | none |
| Rows reported under (c), each naming a closed thing with no mark: the share dialog's "Live: the gallery page follows every save and every advance."; About's "The simulation moves world-level state" with its why-trace pair; the Compendium's Living World search title and description; the gallery hub's "The Most Alive Worlds"; the Faith refusal's "Deities come from your custom Compendium."; the export's "private custom content" | not built under (c) | the doors' lane |

### FOR THE CHAIR'S RULING, UNTOUCHED (ruling (d), the chair's message of 02:41 UTC point 4)

| where | the sentence, in part | what it carries |
|---|---|---|
| a settlement's unlisted link's page | This link is private; the town is not listed in the gallery through it. | "town" |
| the party link's bar | ... do not see the houses the town hides by default, such as criminal houses. | "houses", "town" |
| curate for visitors | A criminal or clandestine house is the exception: it can be hidden whole. | "house" |
| share, the narrated version (two) | ... the raw simulation ... | "simulation"; "below" |
| share, the import box | An import copies the public dossier as the server sends it ... | "the server" |
| the party link's live box | ... see your changes within a few seconds. | a forecast (the poll is 5 s) |
| THE SHARE DIALOG'S ONE LINE | Live: the gallery page follows every save and every advance. | the closed Advance, no mark |

### WHAT WAS NOT BUILT, BY SURFACE AND COUNT

| surface | not built | why |
|---|---|---|
| LIBRARY, ERRORS | 14 closed door; 2 under (c); 3 (d), 3 (e), 2 (k) untouched | rulings (c), (d), (e), (k) |
| GALLERY, SHARE | 31 closed door; 1 operator's; 16 (d); 1 the doors' lane's | the Maps and Campaigns tabs, a campaign's party link, the map's share editor |
| ACCOUNT | 3 closed door; 1 operator's; 17 (e); 1 (k) | the doors' lane's forms; consents and money stand |
| STATE LAYER, SCREENS | 57 closed door; 63 operator's; 152 the Compendium's descriptions; 1 no surface | as above |
| SHELL | 13 closed door; 15 print nowhere (left in place); 29 (k); 1 the welcome's trigger | as above |
| ABOUT, FOOTER, FOUNDERS, ROADMAP, OUTSIDE, SETTINGS | 28 closed door; 92 operator's; 33 not words; 14 (d), 4 (e); 5 the doors' lane's; 10 (k); 6 under (c); 1 the footer's mark | as above; outside the site nothing was false or named the closed |
| EMAILS, SERVER REPLIES | 227 rows listed in `FOR-THE-OWNER-HOSTED.md`, none built | under `supabase`: the owner's and HOSTED 1's |

THE SURFACES ONLY A CLOSED DOOR REACHES, NOT BUILT (ruling (c)): the Realm and its map, the custom content page,
shared maps, a shared campaign: 146 rows across the units (14, 31, 3, 57, 13, 28).

STORED PICTURES THAT RED: none known; no picture run was made (none was run in this container), and none was taken.

### FOR THE JOINER, BY FILE

Every hunk of this lane is a sentence, a Guide row, a pin's row or a register row re-keyed. Where a file meets another
lane's, both sides stand; a register row of one line re-keyed by two lanes takes the line as it stands in the merged
source, its hash the first 16 hex of the sha256 of that text.

| file | this lane's hunks | also changed by |
|---|---|---|
| `src/copy/en.js` | the refusals' not-found body and the forge refusal's head and body; the gallery's empty body and load error; the account's seat code, referral, redeem hint, recovery nudge and narration lines; dead keys removed (the AI narration's two descriptions and its progress button, the offline line, the save's four hints); unit 7's palette and feedback keys | `lane/plain-build-2026-12-13`, `lane/plain-dossier-2026-12-14`, the join |
| `src/components/HowToUse.jsx` | Reference rows: "In the Library" (Search and filters, Canonize, Import, Gallery listing, Reports, Session Mode); a group "On the Account page" (seven rows); Navigation's "Feedback & support" | the same three |
| `tests/copy/wordsBuildC.pins.test.js` | PLAIN-REST-1 rows and the re-aimed rows listed above | plain-build, the join |
| `tests/lint/presumedThings.widened.register.json` | rows removed (stale) and re-keyed, listed above; none added | the same three |
| `e2e/support/pageProof.js` | the stale-deploy wait's text | plain-build, the join |
| `tests/ui/accountRecoveryQuestionsSection.test.jsx` | the nudge held absent | plain-build, the join |
| `src/components/SettlementsPanel.jsx` | the Library's subtitle, the campaign line, the empty search line | the join |
| `src/components/AiAnalystPanel.jsx` | "not in the record" | plain-dossier |

## RESUME PLAN

THE LANE IS CLOSED WHOLE: units 1 to 10 are built and pushed. A successor has nothing of this brief left; what is left is
NAMED above for other seats (the welcome's trigger and the Compendium's descriptions to the plain surface's last seat;
the pricing page's twins to PLAIN BUILD 4; the hosted words to HOSTED 1 and the owner; the untouched share sentences and
the footer's mark to the chair). A successor woken by a new unit reads COMMON, the start file, the chair's entries from
N-113 on, and this file, and starts from this lane's tip.

## SIGNED BY THE SEAT (N-96)

| file | old | new | cause |
|---|---|---|---|
| `tests/copy/wordsBuildC.pins.test.js` | rows RB2, FE1, B8, C6 pin the old lines | pin the new lines | the sentence moved (unit 2) |
| `tests/copy/wordsBuildC.pins.test.js` | rows FE2, H1, C8, N6 pin the old lines | NEW is null; eight rows hold each replaced line absent | the sentence went (unit 2) |
| `tests/components/libraryNoAdvanceCopy.test.jsx` | two anchors on the cut sentences | anchors on the Library heading and the New campaign button; the cut sentences asserted absent | the sentences went |
| `tests/components/campaignImportPanel.test.jsx` | /command adapter is not installed/ | /Applying a reconciliation is not available/ | machinery cut |
| `tests/components/librarySettlementDestroy.test.jsx` | /nothing about this settlement changed/ | exact "The destruction was not recorded." | reassurance cut |
| `tests/components/launchLock.libraryHeaderLanding.test.jsx` | 'Free a slot or upgrade' | 'Upgrade' | ruling (b) |
| `tests/ui/frozenExportNoLiveRites.test.jsx` | the Export PDF tooltip's text | the tooltip absent | it repeated the label |
| `tests/lint/presumedThings.widened.register.json` | two arm-1 rows (granary, famine) for the import placeholder | removed | their sentence is gone; the walker 44 of 44 |
| `e2e/support/pageProof.js` | waits for 'was updated while this page was open' | waits for the new line | the sentence moved |
| `tests/components/refusalNotice.test.jsx` | three verbatim "This build's forge cannot make a settlement ..." | the three new verbatim sentences; "so no settlement was made" held absent | rulings (a), (i) (unit 3) |
| `tests/components/partyLinkShareDialog.test.jsx` | the Unlisted link's tooltip /private link for your players/ | the tooltip absent; the visible line still asserted | the tooltip instructed (unit 3) |
| `tests/copy/wordsBuildC.pins.test.js` | rows EP3, SE10, SB4, SU2, TK7, AU2 pin the old lines; SE5, SE13, RD2, N5 likewise | the new lines; NEW null for the four cut; ten rows hold each replaced line absent | the sentences moved or went (unit 4) |
| `tests/ui/accountW4d.test.jsx` | /Sign in or upgrade to import/ | 'Sign in to import settlements.' | the line moved (unit 4) |
| `tests/ui/accountEmailPreferences.test.jsx` | the error with "Nothing was changed" | 'Email preferences did not load. Press Retry.' | reassurance cut (unit 4) |
| `tests/ui/accountRecoveryQuestionsSection.test.jsx` | the nudge present | the nudge absent | the nudge went (unit 4) |
| `tests/components/accountRuled8Reads.test.jsx` | two toContain of the narration's selling | absent, anchored on 'Narrative credits' | selling cut (unit 4) |
| `tests/ui/accountTickets.test.jsx`, `tests/ui/accountPage.smoke.test.jsx` | /This ticket is linked to it/ | the new sentence, exact | the line moved (unit 4) |
| `tests/ui/aboutManifesto.test.jsx` | the button 'Forge this exact town' | 'Forge this exact settlement' | the chair's message of 02:41 UTC; 6 of 6 before and after |
| `tests/lint/presumedThings.widened.register.json` | ForgeExactDemo's row: "Forge this exact town", `cf55a2f111ede667` | "Forge this exact settlement", `38a9451135e612ee` (thing `smith`, class `family` unchanged) | the same line's sentence moved; no row added (unit 5) |
| `tests/lint/presumedThings.widened.register.json` and `wordsBuildC.pins` HAND_BANKED | DmScreen's row: "Open a settlement from the Library to show it here.", `6b4073c49958532e` | "Open a settlement from the Library.", `07912b09d91c0faf` | the same line's sentence moved (unit 5) |
| `tests/copy/dmScreenEmptyLibraryLink.test.jsx` | 'Open a settlement from the Library to show it here.' | 'Open a settlement from the Library.' | the line was cut (unit 5) |
| `tests/copy/wordsBuildC.pins.test.js` | RULED-7 D6 | the new line; five PLAIN-REST-1 rows hold the old lines absent | unit 5 |
| `tests/components/galleryPage.test.jsx` | 'Report sent to the moderation queue.' | 'Report sent.' | unit 5 |
| `tests/store/accountImportSlice.test.js` | /sign in or upgrade/i | 'Sign in to import settlements.' | unit 5 |
| `tests/lint/presumedThings.widened.register.json` | the row for "Sign in or upgrade to import settlements into your library." | removed | its sentence moved (unit 4) |
| `tests/lint/presumedThings.widened.register.json` | two rows for GalleryDetail's two cut tooltips | removed | their sentences are gone (unit 3) |
| tests/components/feedbackWidget.test.jsx | getByText('Tell us what you found, or ask a question.') | getByLabelText(/your feedback/i) present; queryByText('Tell us what you found, or ask a question.') null | 402, the lead line went (unit 7) |
| tests/components/feedbackWidget.test.jsx | findByText('Thank you. Your note was sent.') | findByText('Your note was sent.') | 400 cut (unit 7) |
| tests/components/feedbackWidget.test.jsx | queryByText('Thank you. Your note was sent.') null | queryByText('Your note was sent.') null | 400 cut (unit 7) |
| tests/ui/CommandPalette.test.jsx | /Nothing by that name in this realm/ | /No page, settlement or NPC by that name/ | 9062 (unit 7) |
| tests/components/refusalNotice.test.jsx | 'The generator on the server has moved on from this page; reload to continue.' | 'This page is out of date. Reload the page.' | 8637 (unit 7) |
| tests/copy/wordsBuildC.pins.test.js | RULED-9 FW2 new 'Tell us what you found, or ask a question.' | null | 402 (unit 7) |
| tests/copy/wordsBuildC.pins.test.js | RULED-9 FW3 new 'Thank you. Your note was sent.' | 'Your note was sent.' | 400 (unit 7) |
| tests/copy/wordsBuildC.pins.test.js | (none) | PLAIN-REST-1 rows 400, 402, 7, 8637, 8648, 9057, 9058, 9062, 9146, 9147 | the unit's lines held at their new state (unit 7) |
| tests/ui/aboutManifesto.test.jsx | 'operations the engine can perform, ...' | 'operations the simulator can perform, ...' | 3570, the one name (unit 8) |
| tests/ui/aboutManifesto.test.jsx | 'tell us what you were looking at' | 'send what you were looking at through Feedback & support' | 3601, the "us" went (unit 8) |
| tests/design/roadmapGrammar.test.jsx | .sg-deck 'What is here now, what we are building, ...' | .sg-deck toBeNull | 3646 went (unit 8) |
| tests/design/firstHundredGrammar.test.jsx | .sg-deck 'The earliest people to make a home here, ...' | .sg-deck toBeNull | 2809 went (unit 8) |
| tests/design/foundersHallGrammar.test.jsx | .sg-deck 'Thirty chairs, given to the people who carried ...' | .sg-deck toBeNull | 2822 went (unit 8) |
| tests/copy/pins/hall-words.txt | line 'Thirty chairs, given to the people who carried SettlementForge before it could carry itself.' | (line removed) | 2822 went (unit 8) |
| tests/copy/pins/hall-words.txt | 'The First Hundred is a different roll, and an open one: ... Read the roll.' | 'The First Hundred is a separate, unpriced roll. Read the roll.' | 2827 shortened (unit 8) |
| tests/copy/wordsBuildC.pins.test.js | (none) | PLAIN-REST-1 rows 3552, 3553, 3564, 3565, 3566, 3570, 3574, 3595, 3596, 3601, 3603, 3560, 3561, 3650, 1010, 1011, 3646, 3647, 3649, 32318, 32319, 32329, 32330, 2800, 2809, 2810, 2811, 2812, 2817, 2822, 2827, 2835, 2842, 45561, 45132, 45132b, 46073 | the unit's lines held at their new state (unit 8) |
| tests/lint/presumedThings.widened.register.json | AboutManifesto granary, garrison, mill db7ef10eaedf3974 | 9014c8c9849cc31a | re-keyed: "town" to "settlement" in the granary paragraph (unit 8) |
| tests/lint/presumedThings.widened.register.json | AboutManifesto watch, mill, temple, smith d364bb226304c7a7 ("... working houses, ...") | 0e30b95f37b5c937 ("... working institutions, ...") | re-keyed: 3561 (unit 8) |
| tests/lint/presumedThings.widened.register.json | AboutManifesto house: tannery 169ced54dd79f279 | c8f7f95d39251cf7 | re-keyed: 3576's "town" (unit 8) |
| tests/lint/presumedThings.widened.register.json | AboutManifesto famine ea5aa72ba93b3a35 | ac2a0333ed2d2c2d | re-keyed: 3582 (unit 8) |
| tests/lint/presumedThings.widened.register.json | AboutManifesto smith 0e26e6f7ddeae69f (", is forged ... You can forge it yourself ...") | (row removed) | stale: 3566's "forge it yourself" went (unit 8) |
| tests/lint/presumedThings.widened.register.json | RoadmapPage smith ec04efc5b5599505 ("The best way to see where this is going is to forge one.") | (row removed) | stale: 3649 went (unit 8) |
| `tests/copy/pins/legal-privacy.txt` | line 28: "If a paid plan lapses, the free tier's 3 saves stay active and ..." | "If a paid plan lapses, every save is frozen and you can reactivate up to 3 of them; ..." | the chair's sentence of 04:05 UTC (the close) |

## FOR THE OWNER'S SIGNING

HELD, NOT SIGNED, not taken again (figures that went down, for the join's one signing): `phoneChromeFloor.census`, one
drift row (`/settlements`) cleared, since the Library dropped its last small-type call; the guidance registry's title
census 503 to 493 against its baseline 486, still red. Unit 3: `phoneChromeFloor.census` one drift row more cleared
(`/gallery`, 22 rows to 21); the title census 493 to 490, still red. Unit 4: `/account` floored 107 to 103 at the base, to
100 after (three small-type calls left with their elements); the title census 490 to 489. Unit 5: `/settlements`
869 to 868 and judged 1937 to 1936 (Session Mode's foot).

