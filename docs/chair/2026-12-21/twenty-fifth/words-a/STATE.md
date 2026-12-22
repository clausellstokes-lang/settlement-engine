# WORDS 1 (words-a) STATE
Lane lane/words-a-2026-12-21. Base d11b07462b (combined copy, pop-ups joined).

## GROUP 1
BUILT (plain, commit sha in git log "words group 1: plain rows"): Population: {n} (landing.js, one key serves both places); footer press, Support pop-up heading and spoken name, close ("Close"); scroll-control hover notes cut (App.jsx x3); route tabs Realm, Forge a settlement, Admin panel; Compendium and how-to descriptions (seo.js); not-found body and two buttons; Gallery detail button and wait ("Opening the settlement…" at both places); closed Realm door body; vendored map tab, app name, description, wait; stale-deploy dismiss; saving banner; palette example, page hint, result name, close, map commands.
HELD commit (second commit, sha in git log "words group 1: HELD rows"): Narrate note, Realm micro line, Support note (the appVoice register row for it is taken out: the walker said cured), legal tabs (Terms of service, Privacy policy x2 incl. /covenant), purchase tab, gone-link h1 and body, evicted banner, two purchase notices, daily cap rubric and body.

NOT FOUND: none. Refunds is unchanged (already as approved).

FOR STRIKING:
- AboutManifesto.jsx (line 259 then) carries the Narrate note sentence; no row; left (its test tests/ui/aboutManifesto.test.jsx:74 left).
- CompendiumPanel.jsx:156 carries the Compendium description sentence, no row; left.
- The palette's field spoken name ("Go to a page, a settlement or an NPC") has no row; left.

NOT BUILT: none.

PINS MOVED (file: old -> new): feedbackWidget.test.jsx heading Support; staleDeployNotice.test.jsx dismiss Dismiss; doorsWorksRows.test.jsx "Go to Realm", "Turn ... on or off on the map", typed word 'turn'; navFlowArrows.test.jsx 'Support' and the arrow seat loses 'title'; e2e/pinned-footer.spec.js 'Support'; galleryHubPage, galleryHubForm, galleryGoneRoads, galleryNotOpenPage: Go to the Gallery, Opening the settlement…; notFoundPage.test.jsx body, Go to the home page; dialogExit.test.jsx dialog Support, Close; CommandPalette.test.jsx Go to {label}, Turn ... on or off; searchFieldExamples.test.jsx Search this site: Gallery; homeLanding.test.jsx Population: 1,840; wordsBuildC.pins.test.js CS1 and 9058 new lines.

RED ON THE BASE TOO (not mine, checked on d11b07462b): tests/config/viewPages.test.js (/forge missing from table), tests/components/phoneChromeFloor.census.test.js (ROUTE_BASELINE), tests/lint/loadingNarrationRatchet.test.js (37 > 36).
HELD PINS MOVED: landingClaimsParity.test.js aiNote; oneList.register.json micro line; appVoice.register.json row removed; doorsCuresShareLink, underDevelopmentDoors, galleryNotOpenPage: the new unavailable words; sessionEvictedBannerOneSentence and wordsBuildC SE1 and PLAIN-REST-1 7: the new sentences; anonCapWords, dossierRegenerateRefusal, silentRefusalSurfaces: Daily limit reached and the new body; e2e/flow-e-checkout-reconcile.spec.js: Support.
No "Off by default" row in group 1.

## GROUP 2 (the Forge page)
BUILT plain: 21b4b865 (hero spoken name; sample size and land line, button and wait; interrupted-save line; terrain choices; generate-fail line; slider value; custom content count line; search field placeholder and spoken name, with the example after a colon; "No services match" and "No goods match" curled quotes; services group button spoken name; recap lines (leading priorities, constraints, place); loaded-choices and neighbour notes; engine-unsupported rubric; button and line over the picker; picker heading; mode descriptions).
BUILT held (one commit, sha in git log "words group 2: HELD rows"): the note under the hero button; the cap's first line and sentence; the locked size's tail cut; the three visitor size refusals' rubrics; the form refusal's body; "Place in region" note Cartographer (checked: only the premium tier carries the custom-content gate, which unlocks the card; its tier is the one named Cartographer in config/tierFacts.js); the locked card's line.
NOT BUILT: Threat's note in en.js (monsterThreat body): tests/copy/sectionHelp.test.js allows two sentences at most in each help, the approved words are four; building them reds that rule and loosening it is not mine. Sent to the chair.
FOR STRIKING:
- WizardEmptyState.jsx outer section: its spoken name is all the landmark has; kept (54ea5569) and not cut.
- InterruptedSaveNote.jsx: with no size known and no name the line still reads "Your unsaved settlement is still here." (the row gives no word for that gap).
- Loaded-choices and neighbour notes: the size is printed lowercase after the comma (as the row's example reads); it was capitalised before.
- Custom content count: "item" when the count is 1 (the row reads "{n} items").
- Recap's leading priorities: three or more read "a, b and c" (the row gives two).
- ControlsStrip.jsx StripSearch: the example now follows a colon at every caller (the Forge page is its only caller with an example).
PINS MOVED: createBasicCensus.expected.json and createAdvancedCensus.expected.json (terrain choices, field name and placeholder, group button names); sectionSearch.test.jsx, lookPanelsCreateFoldMark.test.jsx, servicesTogglePanelKey.test.jsx, createFormFrame.test.jsx (group head names), e2e create-search-echo, create-search-held, search-temp-text-fits; wizardCloseout, customContentDrawCloseout, customContentDrawConfigSwitch, generateWizardFocus, createModeAsksBeforeDiscard, createFirstScreen.guards, createFirstOneControl; e2e Forge-a-settlement label (flow-a, flow-d, frame-ribbon-shut, notes-tab-column); held: homeHeroAnonGauge (link "sign in", cap sentence), tierFacts.contract (clause), signInUnlocks (spent line; the loop that bars sizes now lets "town" through, the approved word), createFormFrame (Cartographer, locked line).
RED ON THE BASE TOO (same counts before and after): createFirstScreen.guards (4), createFormFrame (7, the phone: Funnel.homepageView), createBasic/AdvancedCensus (curly apostrophe in "Monster hunters' lodge"), createFirstOneControl (2), bar2ServicesRows (1).

## RULED BY THE CHAIR
- The Threat note in en.js (monsterThreat body): NOT BUILT, stopped by tests/copy/sectionHelp.test.js (two sentences at most); the old words stand.
- WizardEmptyState.jsx outer section keeps its spoken name (54ea5569).

## GROUP 3 (the Gallery, the Compendium, the Library) and the census row
BUILT plain: 3b20eb27 (Gallery: search example, sort name, empty line, dismiss word and its hover note cut, loading words, collection wait, entry share press, listing head, fixed refusal sentences (the page's own sentence alone: red first in tests/ui/galleryFixedRefusalLines.test.jsx, then the change), report thrown word, dossier fallback, comment words (Maker, Posting, delete question and answer, civility line), report dialog line cut and wait; Compendium: section field example after a colon, the line for a search that finds nothing (all sections but Institutions); Library: search words, saved-on date in en-GB form, folded line, campaign after the name, neighbour line, glossary spoken name and link, no-campaigns line, campaign-empty apostrophe, sample size and land) and 757fa13e (the Forge crumb's spoken name Forge, back to Forge). Not built: Exit customization (struck).
Met already in group 1 and built once there: "Opening the settlement…" at both gallery waits (GalleryDetail.jsx), Go to the Gallery, This settlement is unavailable, This link is unavailable... (held, group 1).
BUILT held (one commit, sha in git log "words group 3: HELD rows"): the share sheet's title (galleryUtils.js), Sign in to react., Sign in to report. (useGalleryPageState.js).
NOT BUILT: the closed-section tab "SettlementForge Compendium" (the row for /compendium/operations and /compendium/custom): CompendiumPanel.jsx already sets document.title to that very string for a closed section, so the tab still reading "Compendium · SettlementForge" comes from the route pass after it; not found as written, not changed.
FOR STRIKING:
- galleryUtils.js TERRAIN_LABELS: the Gallery's terrain chips read Farmland, Forest, Desert (tests/design/galleryFilterNames.census.test.jsx holds them equal to Create's choices, which group 2 moved).
- DeleteConfirmation.jsx: the quoted question uses curly quotes at every caller.
- GalleryComments.jsx thrown word "Report failed" (comment report) is now "Report could not be sent." and the server's message is kept there (the row keeps the thrown word only).
- SettlementCard.jsx folded line: Canon and Destroyed keep their words; only Saved reads lower case.
- Compendium examples: the section field's example is whatever the section prints first (the Size section's first name is read from its own first term); the rows' sample words are the same derivation.
- tests/lint/presumedThings.walker.test.js (red on the base too, same three tests): the words now add hits for the site's verb: HomeHero.jsx "Forge a settlement", GenerateWizard.jsx "Forge a new settlement", FoundingWorldsCards.jsx "Forge your own ", ChangeModeBar.jsx "Forge, back to Forge" (its old row is now stale), LibraryToolbar.jsx "Search this Library". The door banks no new line; left for the chair.
PINS MOVED: gallery tests (searchFieldExamples G, L; galleryListGuards; galleryPage; galleryPageErrorBoundary; galleryCommentThreads; galleryCommentsTombstone; galleryDetailRestore; galleryImportHidden; galleryVisitorGuarantee; civilityBlockWiring; libraryRowDateAndDelete; libraryShelfCounts; libraryShelfFaces; lookSiteLibraryFinds; settlementCardRealmName; settlementCardSignals; compendiumSearchWords; compendiumSearchExamples; createFormFrame and the two census files for the crumb); e2e search-temp-text-fits.
RED ON THE BASE TOO (not mine): campaignFolderAdvanceInterval, compendiumGrammar (2), galleryCommentsTombstone (kebab), libraryLivingSurface, launchLock.upsells.
