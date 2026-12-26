# The tests: what each one guards, and what the new look does to it

Read from the code, before anything was built; nothing was run. Line numbers are those of the draft's first commit on this lane.
KEEP: the test guards content and stays as it is. FOLLOW: it pins the old layout and is set to the new truth, the reason in one line. RECORD: a recorded figure or picture, taken again by its own door.

"HOOK" = red only because of fact A below; green once A is cured, unless a line says more.
"After the cure" = after A is cured.

## 0. FACTS THAT DECIDE MOST OF THE LIST

**A. The React hook.**
- `src/pdf/primitives/PageChrome.jsx:115` and `src/pdf/primitives/Dense.jsx:58` (ChapterBand) call `React.useContext(PartContext)`. The context is created at PageChrome.jsx:12. There is no other hook under src/pdf.
- Most print tests walk the element tree by hand (`node.type(node.props)`), outside React. There `useContext` THROWS (checked with a node one-liner).
- So every hand-walker of a chapter or of SettlementPDF is red, whatever the content. Cover has no hook.
- Cure: hand title, tab, tabs and sheet size down as ordinary props.
- Walkers with try/catch lose text silently instead: customContentGlyphReach, notableNpcsByteRender, proseLigatureDefuse.

**B. Hand-walkers read `children` only.** Text drawn by `render=` is invisible to them:
- the settlement's name in the running head;
- the group name in the margin (Institutions, Relationships);
- "continued" heads and page numbers.

**C. Leaf boundaries.** Many tests pin "one Text = one leaf". The draft moves these:
- `FactsInOne` (SupplyChainFlow.jsx:83) joins From, Via and Outputs in one Text.
- `Ledger` and `FactColumns` (Dense.jsx) print labels with a colon. `FactGrid` prints them without.
- `bandOf` (PowerStructure.jsx:115) joins band and modifier in one string.
- `Person` (NotableNPCs.jsx) prints ` (middle dot) house` as one leaf.
- Services prints the name, then `  mark`.

**D. The layer rule.** `src/pdf/sections/EconomicsTrade.jsx:444` imports `../../components/new/tabs/economicsView.js`. HEAD has no such import.

**E. Pictures are read by a path that only node can open** at SettlementPDF.jsx:230, 235, 244, 254, PageChrome.jsx:31 and Cover.jsx:208. The real export must not ship them.

**F. Module-level maps:** `STOOD` (PageChrome.jsx) and `PERSON_PAGE` (NotableNPCs) live as long as the process. A second document in the same worker or test starts with the first one's page numbers. Key them to the document.

**G. NotableNPCs builds its people from `settlement.npcs`,** not from the view model alone.

**H. tests/pdf/zz-draw.test.js and zz-real.test.js are drafting tools,** red in an ordinary run. Remove them.

## 1. KEEP (guards content; the new look must satisfy it as it stands)

### 1a. tests/pdf, green by source
- **View model, journal, words only:** campaignBooksSayThePage, campaignPdfLivingWorld, cardVoicePdfSample, countersealStructuredPath, exportSource, faithWarGate, goodNamesPrintedJournal, headlines, headlinesTrueToSection, journalChainNames, journalForceNoProvenance, journalMemberOfPower, legitimacyChips, legitimacyPlaceLabel, ligatureSafety, liveWorldBTrack.parity, parityContractExemptions, pdfParityFixes, proseText, realmExportFaithSeam, resourcesPdfNeedsLikeTheTab, screenParitySource, supplyChainObjectExports, tailDisplayCivic3V2, viewModelDocReference, viewModelParity, worldBook.
- **headlinesStanding.walker:** headlines stand in the tree. It never calls child components.
- **overviewEnforcementGuardPresence:** the export `enforcementWords` in Overview.jsx.
- **tailDisplayCivic4V11, whoRunsThisTownDm:** source regexes, still matched.
- **fontCmap, fontRegistrationParity:** the eight faces and their registration.
- **fontGlyphCoverage:** every string literal under src/pdf must be drawable by all eight faces, over at least 45 files. The marks (dagger) and (double dagger) ARE in all eight ttf files (cmap read). U+25CF is in none.
- **sectionGlyphTofu:** seven forbidden glyphs in sections/*.jsx.
- **cardGridFoot, pageChromeFixedLeading:** card grid; the foot is the last child and fixed.
- **dailyLifeChapterLines, crisisLeversPrint, houseNamesPrintBatchA, pdfCureChainVenture, supplyChainFlowCollation (props needLabel, chains), supplyChainFlowStatusParity:** parts that never reach the hook.
- **exoticUnicodeRender, renderedFontEmbedding** (over 10 pages, over 500 runs, every font embedded).
- **fullDocByteRender:** `%PDF-`, at least 2 pages, over 5000 bytes, creation date, producer, stable `/ID`. Risks: time with many images, E, F.
- **fullPdf.smoke:** the options that reach the worker. Forward sheet size and plain paper.
- **missingValuePlaceholders:** the primitives half.
- **printPaletteContract case 2:** luminance of the palette.

### 1b. tests/pdf, HOOK (content pins stand)
- **abundantUnderSiegeEverySurface, foodWordEverySurface, foodMagicChannelPrint:** the food words.
- **foodFiguresEverySurface:** the order of leaves 'Food security' ... 'Production', 'Need', 'Short', 'Imported', 'By ... provision', up to 'Supply chains'.
- **cardVoicePdf:** one quote per card.
- **crimeSaidInPrint, defenseCriminalNoteOnce, defenseForceNamesLabelled, defenseReadinessWord, defenceNoEmptyLine:** Defence words.
- **cultureBlockTwoSurfaces:** a value leaf STARTS with the raw field.
- **customRitesPdfChapter, traditionsSection (text cases).**
- **faithWarRecordFaults, liveWorld (Faith and war cases), pdfLiveWorldParity (treaty case).**
- **generationContractsViewModel:** '| Culture |'.
- **goodNamesPrintedPdf, houseNamesEntityRefBatch, houseNamesPrintBatchB, houseNamesPrintLibBatch, printOneSpelling.**
- **leftPdfReadsTheTabs:** its 'Outputs' FactLine search becomes empty and proves nothing. Re-aim it at ChainRow.
- **listsPrintOrder:** A to Z.
- **npcNoLookVoiceTell, notableNpcsByteRender** (the throw is swallowed).
- **pdfChainHouseLabels:** `\bVia: ` more than 20 times; still matches.
- **pdfCureCraftWorkshopLine, pdfCureFailingMark, pdfCureFoodBalanceImports, pdfCureGoalResourceKeys.**
- **pdfCureDefenseWatchRatio:** component name `StatStrip`.
- **pdfCureShortChainsShown, pdfCureSnapshotThreatLabel:** anchor 'What is holding, what is strained'.
- **powerSaysPdf, recordBatteryReceiptOnly, seamPdfReadsTheTabs, statePrintParity, townOffersPdf.**
- **resourceChainsLikeTheTab:** component types `EntryBlock`, `FactLine`.
- **threatAssessmentTwoSurfaces:** elements keyed `rd-...`, first leaf = the threat. I did not confirm the draft kept those keys.
- **timelineLigatureDefuse, timelineTimestampTimezone.**
- **headingsKeepTheirRow, the rule itself:** a head keeps its first row.
- **fullPdf.render floors:** 12/12/2/3 pages, sections over 800 bytes.
- **goldenViewModel render cases:** the snapshot itself is unmoved. One count of 'institutions' in the Overview needs a look.
- **missingValuePlaceholders sweep.**
- **pageAccountsInPrint:** all cases but the last (see 2a).
- **KEEP halves of files listed under FOLLOW:** restoredSubsections, printedCardLinesAndRumors (rumours), printedDossierCures.

### 1c. Outside tests/pdf, RED for content or rule. Bend the draft, not the test
- **tests/architecture/layerBoundaries.test.js:340** 'src/pdf imports NOTHING from src/components or src/store'. Red by D. Move isTransit, isNecessity, isTerrainCritical and terrainCriticalsOf down to src/domain/display.
- **tests/ui/prosperityInCrisisSurfaces.test.jsx:118** and the before/after case at 163: Cover, Overview AND Economics each print the crisis sentence, led by its word, as a leaf of its own. The draft's Cover dropped it.
- **tests/ui/safetyOwnerGuard.test.jsx** 'print: the DM's own PDF carries the line on its Cover, Overview and Defense chapters'. The draft's Cover dropped the safety line.
- **tests/lint/rawColorLiteral** 'match the committed budget exactly'. BUDGET 723 is exact and says "never raise". The draft adds 2: PageChrome.jsx:94 `'#8F7B54'` and Overview.jsx:292 `'#6B4E12'`. Take both from the palette. theme.js is level with HEAD, 35 to 35.

### 1d. Outside tests/pdf, HOOK
**tests/components**
- undergroundEconomyLine (name and words as exact leaves).
- npcCardStanding cases 4-5 (`first of <power>, <weight>`).
- historyTab, the print cases at about 246, 269 and 430. 'Still relevant today' is an exact leaf (kept) and 'Tolls halved' anchors lasting effects (the draft prints them).
- pdfCureRoutes3 (killswitch cells; source regex still matches).
- pdfCureTradeListRoutes: in the killswitch branch the very next leaf after the last chain is 'SettlementForge'. Nothing may be printed between the last chain and the foot.
- tonightPressesWhole (tensions, sides, people, facts, hooks in order).
- tonightSheetOnce: the title 'Tonight...' is a leaf exactly ONCE in the chapter, and the crisis is within the two leaves after it. Do not print the page's title again as plain children in the head.
- groveCircleSixSurfaces: a chapter opens at a heading with fontWeight at least  700 and fontSize at least  14; keys 'Print/Institutions', 'Print/NPCs'.
- houseLabelEverySurface (exact counts of machine names, three variants).
- tensionSeverityOneWord, andWrittenOut, magicNeverOfTheWorld (print over 5000 characters), officeOneWord127, receiptPrintsNoSeed.
- doorsCuresThreatCaption (the caption is one whole line).

**tests/ui**
- conflictPointPeople.
- supplySaidOnce: component name `InstitutionCard` with prop `raw` being the record's own object. Keep both.

**tests/generators:** tollNamePrintedEverywhere, foodwaysOneLine (the line exactly once).

**tests/domain:** imposedRitePrintsItsOverlord, foodEnduranceLine (print half), display/criminalHouseNameShown, display/houseNamesStoredSentences (Outlook, History), display/outputInWords (`StatStrip` found once by name, stats exactly ['Prosperity', 'Trade route'], first sublabel = the breadth), voices/powerCardKeyStable (component `CardVoicePdf` on every power).

**tests/copy/serviceNamesBritish** ARM 3.

### 1e. Outside tests/pdf, green by source
- **tests/components:** g5FirstSurveyCopy, frozenTenseDefenseCopy.
- **tests/ui:** alsoEarnedOrder; supplyShownSurfaces and supplyWordsLeft (the leaf ` (middle dot) <state>` in SupplyChainFlow is kept; do not merge it with the name).
- **tests/domain:** systemStateThreatLabelShown, systemStateExportLinesShown, tonightPersonTag, customContentCharset, customContentConsumerEvidence, realmName, display/goodNamesPrinted, display/houseNameCallers.scan.
- **tests/architecture/printedTradeListsRoute:** the comment at ResourcesProduction.jsx:82 must stay.
- **tests/lint:** economyReadModelCoverage, houseDescReader, resourceLabelSeam.census, chainPrintSites, governmentNeverAPower, sizeBaseline (no src/pdf file over 800 lines), relationshipEdgeCriminalNetwork, institutionLabelSeam.census.
- **tests/lib/entityRefProducerConsumer.contract, tests/copy/siteLabelsBritish, tests/copy/sectionHelp, tests/generators/coherenceAgreeCures.**
- **tests/build/vendorPdfLazy:**
  - Pins: dynamic import of generateSettlementPDF; `new Worker(new URL('./pdfRender.worker.js', import.meta.url)`; the shim first; the worker imports '../pdf/SettlementPDF.jsx'; NO dynamic import() in the worker; vendor-pdf and worker outside first paint.
  - I found no byte ceiling on the PDF worker.
  - Its line 2191 lets only src/pdf/lib/fontCoverage.js into first paint. The page must not statically import sheet choices or pictures from src/pdf.
- **tests/build:** fontsAndMeta (at least 8 ttf), pdfVendorGlobals (Buffer shim before the renderer), generationWorkerLazy (another worker's ceiling), foundryLazy, engineChunkLazy, voicesLinesLazy, voicesLinesChunk.
- **tests/build/pdfWorkerNoVoices, powerSaysLazy:** the worker's whole import closure holds no voices and no power lines. Re-check while D stands.

### 1f. Export called with a mocked renderer
Classified by imports; the exact option assertions were not read. The new choices must be plain serialisable values.
- tests/components: exportDraftButton, exportLaunchTeaser, frozenExportReadsItsRow, lookPanelsEditFace, launchControlsHidden.library, doorsCuresShownTraditions, doorsCuresExportPicker (variant words).
- tests/ui: onePdfOpensThePdf, frozenExportNoLiveRites, frozenExportRightsFloor, settlementDetailPdfThreading (nothing function-valued crosses, about line 243), sampleWordsShown, narratedLinesThroughThePrintStep.
- tests/config/entitlementLadder.enforcement; tests/lib/analytics (229, regex on the export call); e2e/flow-d-export.spec.js.

### 1g. View model, headlines or untouched parts only
Classified by imports; expected green.
- **tests/components:** resourceGradeReadsChainLeaf, servicesExcludeHolds, kindClaimNotFlat, traitLinesPrinted, npcCardStandingServed, tailCrisisK26, templeTithesWhereRowStands127, handlerNotCrossed, peopleRowsApart, readerValidationOnPage, tonightSeatSecret, cultureTrueGrid.owner, printedLinkNote, goalNotCrossed, bar3ServicesRows, CardVoice, defenseForceCardDesc, customSupplyChainActivationPresentation, freeFieldGlyphs.
- **tests/ui:** defenceMeanAsShown, oneWordEverywhere.
- **tests/generators:** foundryExportsFishTrade, goodsExcludeHolds, resolveCrisisCast.
- **tests/domain:** facts/finalRecordCensus, dossier/storedHookShown, supplyStoryLaw, tonightSheetCast, display/{institutionDescShown, dealingShown, visibilityAudit}, plotHooks, renameKeepsThePage, pageFramesRanked, nameHoldsItsRole, coherence/slips*, crisis/crisisSummaryVantage, treatySuccessionDossier, powerProseNameInSentences, defenseStateProseDesk, people/nobodysAge, deityTemperConsumerCensus.walker.
- **tests/data/basePowerNamesWords; tests/lib/searchLetters.**
- **tests/security:** dmEditDefenseCopies, dmEditDefenseCopyByName, crisisHookPrintGate, houseChosenClausesOnPlayersPage, hookNamesMakerOnly, playerFilesAtRest, veilMarksOnPlayersPage, houseDescReadCensus.
- **tests/foundry:** the journal and module tests.

### 1h. Whole-source walkers that read src/pdf
The rules are KEEP. I did not compute a verdict; the builder must run them.
- **tests/lint/presumedThings.walker** with presumedThings.register.json `strips` (no stale row, no new strip). Most likely stale: HistoryFounding `ev.lastingEffects` (now one line, was two). Also rewritten: EconomicsTrade, TonightAtTheTable, PowerSays, Dense, PowerStructure. RECORD if a strip has gone.
- **tests/lint/oneSpelling.walker:** SettlementPDF.jsx has one more `'defense'` literal than HEAD, 4 against 3.
- **tests/lint/sourceCitationIntegrity:** a citation past a file's end is red. A search of src, tests/pdf, tests/components, tests/ui and scripts for `<Name>.jsx:<line>` found none past the end in the draft. docs/ and other forms were not searched.
- **Other tests/lint:** styleLaw.walker, styleShorthandLonghand, noGreenWords, swatchResolves, deadCodeDisposition (see the leftovers in section 5), dossierReports.walker, goalPrintSites, seedNeverRendered, tradeListWriters, defenceDerived, finalLinesPrintGate, localeCompareGuard, localeFormatGuard, pdfEntropyGuard and determinismBanCoverage (no Math.random or Date in src/pdf: a vellum choice must be keyed), writerReach, worldGenerationClockSeam, institutionTable, refusalNoticeCoverage, legacyFactionReaders, fullTypecheckRatchet, contractTestAntiVacuity, seedLoopTotality, goldenFreeze (names tests/pdf/__snapshots__).
- **tests/copy:** voiceMechanics tier 3 (no em dash in the JSX text of src/pdf, 0 against 0), proseLeak, tierWord.census.
- **tests/design/organicLogo.**
- **If pictures ship from public/:** tests/lint/shippedAssetLicence and tests/build/aiMediaProvenance want rows. Not opened.

## 2. FOLLOW (pins the old look; new pin given)

### 2a. tests/pdf
- **printPaletteContract case 1:** ink===L.INK, card===L.CARD, cool===L.BLUE. New: `#1B1408`, `#F5EBD3`, `#2C2210`.
- **coverFootApart (2 cases):** foot rows. New: rows 'Printed:' + date, 'Campaign:', then the seal and motto.
- **exportDateSeam, wall-clock case:** `Printed ${date}` in one leaf. New: 'Printed:' then the date.
- **headingsKeepTheirRow** OPENS_A_GROUP (line 41) and "heads > 60": the list of old heads. New: the draft's heads, and count again.
- **fullPdf.render, contents case:** prop `entries`. New: `parts`; count the title sheets.
- **restoredSubsections:**
  - 'Anna Weber and Karl Brandt' as one leaf. New: two leaves.
  - 'Each tension is described in chapter 16, History.' New: 'Described in History'.
  - 'Free preview' and 'Founder edition' are not in the draft. This is content: it is printed again (ORDER.md).
- **sections.smoke:** food cases anchored on the settlement's name as text, and the defence band's own leaf. New: anchor on the page title.
- **printedCardLinesAndRumors:** components `FullCard`, `CompactCard`. New: `Person`; roots and bond joined.
- **chainStateThreeSurfaces (106, 175-176):** FactLine 'Outputs' or 'Normally yields'. New: the 'Outputs: ' run in ChainRow.
- **pdf2ReadsTheTabs `tokens()`:** `^(From|Via|Outputs|Normally yields): ` at the start of a leaf. New: split the joined line on three spaces.
- **tradeListsThreeSurfaces, tradePillWordEverySurface:** `ThreeCol` props a/b/c. New: words under 'Exports', 'Imports', 'Produced locally', less the marks * (dagger) (double dagger).
- **pdfCureServicesVenture:** `label (mark)`. New: name leaf, then `  mark`.
- **pdfCureInstitutionsStrip:** the sum of the `(n)` heads = the houses. New: count `InstitutionCard` elements.
- **governmentInPrint:** 'Government' with the value two leaves on; `Merchants (middle dot) Holds the seat`; cover 'Governed by'. New: 'Government:', `   Holds the seat (middle dot) 47 percent (middle dot) Strong`, 'Governed by:'.
- **foundationsChapter:** `rowsOf` keys. New: the `FactColumns` rows.
- **printNarratedAndScene:**
  - 'numbered without a hole'. New: no number is printed; pin the order instead.
  - The 'first' case. New: the drop capital splits the first letter off.
- **printedDossierCures:** rows 1540, 1542, 1556, 1563 and people by place. New: the new entry shapes. The rest KEEP.
- **printedPeopleHeld:** 1532, 1543. New: Field label and value are two Texts, relationships joined by ' (middle dot) '.
- **quartersNotPrinted, last case:** the settlement's name as text. New: another anchor.
- **defenceChapterOnTheBarePage:** 89 (italic size 10.5, now 10), 125 (fills), 128 (textTransform). New sizes; no fills.
- **labelLadderParity:** status words 341-416 and 505-524, service heads 391-396, 'Food' 751-780, Institutions tags 844-900. New: uppercase by style; no tags.
- **proseLigatureDefuse, NPC cases:** pass `settlement: {}` with people only in the view model; the draft prints nobody (G). Fall back to `vm.npcs`, or re-aim the fixture.
- **pageAccountsInPrint, last case (row 1469):** the exports paragraph stands directly after /^Exports$/. The draft prints it after both lists. Move it back, or re-pin to 'Trade profile'.
- **tailExportsPdf2Batch2:**
  - `^From: ...\nVia: ...\nOutputs: ...` in separate lines. New: the joined line.
  - Institutions `^: ...` and Services `(stopped)`. New: name leaf, then the mark.
  - Cover `^Top export: Furs and pelts$`. New: ' (middle dot) Top export: ...'.
- **tailExportsPdf3Batch3:** `^: Charcoal for smithing`, `Charcoal supply (short)` and `^Settlement origin: $` FOLLOW. ` (middle dot) Running`, ` (middle dot) Transit` and the chapter title as its own leaf KEEP.
- **tailExportsPdfBatch1, Overview cases:** 'Food security: Deficit', 'Defence: [A-Z]'. New: a label leaf without colon, then the value. Economics and Defence anchors KEEP.

### 2b. Outside tests/pdf
- **tests/components/g5FirstSurveyPdfTwins** 'Structural violations and Reliance on magic headers': source `/Reliance on magic\s*<\/Text>/`. New: `</Heading>` (ViabilityAssessment.jsx:73).
- **tests/components/freeFieldGlyphNotice N8 (line 385):**
  - It reads theme.js by regex. label_em, label_plain, caption, pill, sub, cover_meta must be Nunito, and `label` must be spelled out.
  - The draft has `label: LABEL`, `label_em: LABEL`, and `sub` and `caption` in Lora. New: move sub and caption to the body roles, and spell label and label_em literally.
  - N9 and src/pdf/lib/fontCoverage.js (ROLE_FAMILIES, FIELD_GROUP_ROLES) must be read against the new faces.
- **tests/build/brandDerivatives** 'the dossier cover mounts that seal beside the title' (765-787): exactly 2 images, each the seal, widths [44, 14]. New: count seal images apart from ground and art; new widths. Its neighbour case, 'a data URI, not a URL the worker cannot fetch', is the model for the vellum.
- **tests/components/pdfCureLeadingExportRoutes** 'THE HOMES AGREE': leaf `^Top export: `. New: ` (middle dot) Top export: `. The 'EXPORT MARK' cases KEEP, but the joined line hides its first output from a split on ', '.
- **tests/components/pdfCureMagicRule:** the 'LEADING EXPORT' case reads the same Cover leaf. The chain-flow case wants 'Herbal remedies' as an exact item after split(', '). New: strip 'Outputs: ' first.
- **tests/components/legitimacyPlainWords case 2:** `Public legitimacy: <Word>` in joined text. New: label leaf 'Public legitimacy:', then the value.
- **tests/components/governingModifierSurfaces:** the modifier's words an exact leaf in Power. The draft joins ` (dominant) (middle dot) mage counsel` (PowerStructure.jsx:115). Split the leaf, or pin the end of it.
- **tests/components/bar7CardsMarkOnce case 2:** the house line an exact leaf with the mark as the next leaf, more than 10 times. The draft prints ` (middle dot) <house line>`. New: strip the ` (middle dot) `. The rule itself KEEPs.
- **tests/ui/pricesOnPages:** 'the PDF: a price follows the name ...' and 'one reason for one price' pin 'Fresh bread (double, short of grain)' and 'Fresh bread (stopped)'. New: 'Fresh bread' then '  double, short of grain'. The earlier-law case and the 'usual unless given' line KEEP.
- **tests/ui/supplyInk** 'the print: the same words in the same two inks': 'Trade dependent' in palette.muted, 'Short of iron' in palette.bad. Institutions' pill is now `   Trade dependent` in palette.FAINT. New: trim the leaf, and draw the pill in muted.
- **tests/ui/tieFaceServed** 'hidden stays hidden': `<A> and <B> (middle dot) <kind>`. New: `A, title  (middle dot)  B, title`; the kind stands in the margin by `render`, so a walker cannot see it.
- **tests/copy/sectionLabelsBritish** 'the PDF: "Defence" ...': at least one leaf `^Defence: ` on the Cover. The draft has ` (middle dot) Defence: ...`. 'Defence' at least twice, and 'Rumours in <town>' at least twice, KEEP.
- **tests/data/w2FixData12Rows** (75-118): exact leaf 'Buildings', the next leaf the detail. The draft's Ledger prints 'Buildings:'.
- **tests/lint/chartProportionCensus.walker, ARMs 1, 2, 4:**
  - Rows `pdf-defense-threat-row` and `pdf-history-timeline-dot` are no longer drawn. Take them out.
  - Overview.jsx:316 `flex: k === row.length - 1 ? 1 : undefined` reads as a chart. Write it as a literal, or census it as layout.
  - The derived floor (at least 2) has one row left.

## 3. RECORD (a golden or ceiling to record again)

- **tests/pdf/pdfFieldManifest.walker** against scripts/.pdf-field-manifest.json: the draft drops the form fields cover.campaign, tonight.scratch, history.founding.*, history.event.*.lasting.*. Record again, or keep the fields. A reader loses fields he can type in.
- **tests/ui/safetyReaderBytes** (safetyReaderBytes.base.json, 300 hashes): `pdf.cover`, `pdf.overview` and `pdf.defense` of every town move. `pdf.vm`, `foundry` and the screens must NOT move. Record those three only.
- **tests/lint/proseNumerics.test.js:998** against tests/lint/.prose-numerics-baseline.json:
  - gone: NPCQuickRef.jsx:78, NotableNPCs.jsx:177 and :345;
  - moved: PowerStructure.jsx:202 (two rows), now 186.
  - Regenerate with its own scanner; ceilings only go down.
- **tests/domain/npc/characterDrift.test.js:1039:** Overview.jsx has 3 reads of `.character`; the draft has 4 (189, 190, 196 twice). Record 4, or drop one read.
- **tests/pdf/customContentGlyphReach:** DECLARED_NOT_REACHED, 11 rows exact, tree over 10000. Record only if a custom field starts or stops printing.
- **Not to be recorded:** tests/pdf/goldenViewModel's snapshot (the view model is unmoved), and rawColorLiteral's BUDGET (see 1c).

## 4. LIKELY RED WITH THE DRAFT AS IT IS

1. **By the hook alone:** every file in 1b and 1d. In the FOLLOW files, also every case that walks a chapter.
2. **Red WITHOUT the hook, so red today and after its cure:**
   - layerBoundaries:340.
   - rawColorLiteral budget (725 against 723).
   - chartProportionCensus ARMs 1, 2, 4.
   - proseNumerics:998.
   - characterDrift:1039.
   - g5FirstSurveyPdfTwins header case.
   - freeFieldGlyphNotice N8.
   - brandDerivatives cover case.
   - pdfCureLeadingExportRoutes 'THE HOMES AGREE'; pdfCureMagicRule 'LEADING EXPORT'.
   - printPaletteContract case 1.
   - coverFootApart, both cases.
   - exportDateSeam wall-clock case.
   - pdfFieldManifest.walker.
   - safetyReaderBytes (cover hashes).
   - prosperityInCrisisSurfaces and safetyOwnerGuard (Cover).
   - Cover cases of restoredSubsections, governmentInPrint, tailExportsPdf2Batch2.
   - fullPdf.render contents case (`entries`).
   - zz-draw, zz-real.
3. **Red still after the hook's cure:**
   - All of 2a not named above, among them pageAccountsInPrint's last case and proseLigatureDefuse's NPC cases.
   - legitimacyPlainWords 2, governingModifierSurfaces (towns with a modifier), bar7CardsMarkOnce 2, pricesOnPages (2 cases), tieFaceServed, sectionLabelsBritish (PDF case), w2FixData12Rows, safetyReaderBytes (overview and defence hashes).
   - supplyInk is likely green by accident: the pill's leading spaces hide it from the check.
4. **Uncertain, run first:** presumedThings.walker, oneSpelling.walker, deadCodeDisposition, styleLaw.walker, fullDocByteRender (time, E, F), threatAssessmentTwoSurfaces (`rd-` keys), pdfWorkerNoVoices and powerSaysLazy while D stands.

## 5. NOTES FOR THE BUILDER

- Cheapest order: hook out (A), helpers down (D), pictures as assets or data URIs (E), Cover's two sentences back, two colours to the palette, then re-pin.
- **Leftover old parts to check for use before deadCodeDisposition runs:** NotableNPCs `FullCard`, Institutions `CategoryHeader` and `CategoryGrid`, Overview `severityTone`. I saw the definitions; I did not check whether anything still calls them.
- Text at 7.4 pt (RunningHead, RegisterHead, the History axis) is under the 8-pt floor that theme.js names. I found no test that catches it.
