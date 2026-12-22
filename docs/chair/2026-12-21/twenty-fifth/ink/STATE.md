# INK 1: STATE (lane `lane/ink-2026-12-21`)

Cut from `lane/words-base-2026-12-21` at `7d322e6ac9b0323df414b41bdc564c7ddb589a20`. Order: `seats/SEAT-INK-1.txt`
("No green words").

## THE CENSUS

- BY WALKING: `green-walk.mjs` here (the look census's pages and walks, with the town's second row under its new name
  "Dossier pages", and four towns more: hamlet, town, city, metropolis). Floor: hue 66 to 170 (the page's 80, and the
  olives down to 66), chroma 16 of 255 for a word, 6 for a ground, 10 for a frame. 530 states at 390 and 1280.
- BEFORE (`walk-before.json`): 9 green words in three places (the landing's "NPC"; the Roadmap's "Available"; the
  account's count of saved settlements), 2 pale green grounds (Roadmap's "Available"), 158 states with a green frame,
  all one thing: the slip round the signed-in name on the arrow, whose word is ink.
- AFTER (`walk-after.json`): 0 green words, 0 grounds, on the same 530 states; the slip's frame stands (RULED, 1).
- THE PRINT, a city exported by the site's own export, read from its content streams: 174 runs of green text before, 0
  after, 54 pages both times; what is still drawn green is bars, chart segments and card rules.
- A settlement's pages print NO green word on the base, on any tab of the five towns: the look's earlier passes took
  them. The greens there were in code no page draws now, in tables whose colour no word reads, and in the PRINT.
- BY READING: 312 lines of `src/` held a green by value or by name. The words among them are cured below; what is left
  is the guard's list, each with its reason.
- THE MAILS (`supabase/functions`, read only): no green anywhere. The one page a function draws (unsubscribe) has
  ink, paper and red.
- NOT REACHED by the walk: the preview as a reader (no server here), the pages behind closed doors (Realm, map, custom
  content), the staff's panels, the palette, the feedback, one phone form of Forge: read in the source instead.

## BUILT, by sha

- HELD `0b2df33b53` the sign-in: the words of its notice of success take ink (`authUI.jsx`, one value). The rule
  at the notice's left is drawn in the same value and follows its words.
- `b622efdab1` account and purchase; `4bcd267542` notices; `ab47721e28` Gallery and sharing; `9570f933e0` home,
  Roadmap, Guide, Compendium, status page; `7cfe460022` Realm, closed pages, staff's panels; `b219e21490` print and
  exports; `7270b36d6f` a settlement's pages and the Library's signals; `dea164d80a` the guard
  (`tests/lint/noGreenWords.test.js`).

## WHAT STAYED, AND WHY (the whole list is LEAVE in the guard)

- Drawing: the map's trees, towns, territories, lines, rings, dots; bars, dots and chart lines, on the page, in the
  print (`palette.goodBar`) and in the campaign's export; a relation's line and stripe; the sign-in's other-company mark.
- The green blot under pale words. IT IS WORN BY MORE THAN "Save to Library": the vote when given, the moderators'
  "Mark resolved", the supply chain's confirm, the forge wizard's press, the event page's apply and its cart. Not changed.
- The slip's green rule round the signed-in name (every page): the name is ink. See RULED, 1.
- Frames and washes round words that were ink already: two import lists, a custom content notice, one recovery note;
  and the map's own notice (pale words on a green ground, the closed Realm).
- Stored colours: the legitimacy, readiness and food ladders (`bandLadders.js`, `rulingPower.js`,
  `timeProgression.js`), a crisis's colour and a chain's: the towns carry them and the stored reference towns hold
  them, so the values cannot move on a lane. No word on a page or in the print reads them.
- `SettlementCard.jsx`: MEND 1 has it. Its one row of LEAVE covers two lines. See AT THE JOIN.

## RULED BY THE CHAIR (the list accepted at `d9706a627d`)

Both greens STAY: the owner's words are about words, and a rule and a blot are not words. The owner is told, and may
strike either. Lines as they stand at `d9706a627d`, so that one later commit can take them out:

1. THE RULE OF THE SLIP round the signed-in name, on every page: `src/components/AccountMenu.jsx:293` (`GREEN` for a
   member). With it go its pins, `tests/design/contrast.test.js:589` and `:596`, and its row of LEAVE.
2. THE GREEN BLOT. Its value: `src/styles/organicVars.css:43` and `src/design/organic/instruments.js:41` (pinned at
   `tests/design/contrast.test.js:530`); worn through `src/components/primitives/Button.jsx:129` (`success`). Drawn at:
   - `src/components/generate/SaveToLibraryButton.jsx:184` "Save to Library"
   - `src/components/gallery/VoteButton.jsx:15` the vote, once given
   - `src/components/gallery/GalleryModerationPanel.jsx:146` "Mark resolved"
   - `src/components/compendium/SupplyChainsManager.jsx` (line 181 then) a supply chain's confirm
   - `src/components/GenerateWizard.jsx:632` the forge wizard's press
   - `src/components/settlement/eventComposer/ApplyControls.jsx:54` the event page's apply
   - `src/components/settlement/eventComposer/BatchCart.jsx:69` the event page's cart

HELD `0b2df33b53` (`src/components/auth/authUI.jsx`, one value) is with READER 5.

## AT THE JOIN

MEND 1's `SettlementCard.jsx` holds no `swatch.success` any more. When it meets this lane, the guard's second case ("every
row of the list still leaves something") reds: take out the one row of LEAVE that names it,
`tests/lint/noGreenWords.test.js:88`, and nothing else.

## FOR STRIKING

- The olives (hue 66 to 80) are read by the walk as green; the page said 80. No olive word was found.
- In the print a good mark's pill keeps its place and size and loses its ground (old: pale green under green).
- The status page's "Operational" is ink with no ground (old: green on pale green); its round dot stays.

## RE-AIMED TESTS

- `tests/copy/wordsBuildC.pins.test.js`: the one line "Your first narration is free.", twice: its colour left it.
- `tests/design/contrast.test.js` (`5b64fe4d5b`): the notice's pair, green on pale green, now ink on the card; the home
  card's pair, green on pale green, now its ink on its paper.
- `tests/design/deepCraftKillList.test.js`: tintedCallouts 125 to 116 (nine lines, mine); rgbaLiterals 110 to 105 (one
  line mine; four had fallen on the base).
- `tests/lint/rawColorLiteral.test.js`: 846 to 822 (22 mine; two had fallen on the base). These are exact counts: a
  later merge measures them again.
- THE PLANT: the Roadmap's "Available" set back to the old green reds the guard by file and line; taken out.

## RED ON THE BASE, not mine (each run on a clean copy of the base beside this lane: the same cases red on both)

vendorPdfLazy, sovereigntyLightingContract, phoneChromeFloor.census, homeLanding (2), rawColorLiteral,
economyReadModelCoverage, seatChainHolder (9), deepCraftKillList (boxShadow, rgbaLiterals), worldPulseFateTotality,
dossierLabelCase, crisisTripleSync, restoredSubsections, lucideTotality, institutionLabelSeam, faultsWatch (3),
powerKindNameReads, factLayers, titleKeyDoor127, layerBoundaries, chainPrintSites; and in the second batch 27 files, 53 cases:
defenseForceCardNoProvenance, displayEconCrisisMarks, displayEconRelianceFoodWords, displayEconShortWords, engineAbsentContentSample, goalNotCrossed, kindClaimNotFlat, launchLock.upsells, npcAuthoringScope, npcCardAllegianceHandler, officeOneWord127, pdfCureIncomeMixServed, pdfCureTradeListRoutes, tailDisplayCivicBatch2, defencePrinted, terrainReaderRouting, finalLinesPrintGate.walker, terrainReadSingleSource, campaignRuntimeCallerCoverage, dossierWordsHold, libraryLivingSurface, neighbourMirrorLine, partyLinkView, relationshipsLookMount, relationshipsTab.determinism, safetyReaderBytes, townBacksProjection.

In the third batch (domain, print, generators) 17 files, 23 cases: bar3Defecon2Lines, bar4SafetyKinds,
bar7OrderUnderTheLaw, crimeDeniedBesideBackgroundCrime, crimeDeniedBesidePatterns, criminalStructureFact,
dailyLifeMagicPractitioner, dailyLifeSickCareClergy, storedHookShown, tailDefeconDisplayLines,
threatRowsTrueUnderBand, chainStateThreeSurfaces, goldenViewModel, pdfCureChainVenture, tailExportsPdf2Batch2,
tailExportsPdf3Batch3, tradeListsThreeSurfaces.

UNDER `tests/security`: 22 files name a changed file; 21 pass whole; `playerFilesAtRest.test.js`, case (f) (the census
of the feeds, its count pin), is red on the base and here alike: THE BASE'S OWN,
not this lane's.

## PICTURES (`pictures/`, old beside new; looked at)

1 the landing's hooks (1280 alone: a phone's landing does not print them); 2 the Roadmap; 3 the account's count; 4 the
status page (each 390 and 1280); 5 the print's Services; 6 the print's supply chains (paper has one width). Made by
`pictures.mjs`. The sign-in's own dialog prints its notice in ink already; `0b2df33b53` is for the pages beside it.

## RESUME PLAN

Closed by the chair. Nothing is left to build; the join does AT THE JOIN, above.
