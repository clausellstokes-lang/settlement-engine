# ECONOMICS NAMES ONLY WHAT THE SETTLEMENT REALLY HAS: STATE

Lane: `lane/economics-true-2026-12-25`, from `lane/coherence-2026-12-24` at 70f48e47.
The base is now `lane/coherence-2026-12-24` at e604dbd5d4, merged in. Step 1 (E1 to E6, E7 a to c) is written and wired; step 2 (E7 d, the draw)
is written, see "The draw". Still open: the comparison of the reds with the base, the proof at full size, the breaker agent.

## What stands, and which checks ran
- `npm run typecheck:ratchet` (167, ceiling 167) and `npm run typecheck:domain:strict` (1113, ceiling 1113) passed on the wired
  code. One later edit (`magicMeasuresApart.js`, three lines) was not in that run; the push hook runs both again, and the lint.
- eslint over the changed files: no error (the `.census.jsx` file is not covered by the configuration, like those in `scripts/census`).
- `tests/data/passingTrade.test.js`, `tests/domain/display/outputKinds.test.js`, `tests/domain/display/chainsOnPage.test.js`: new, all pass.
- The wide sweep (the 505 test files that name a touched module) was STOPPED part way. See "Red".

### By rule
- E1: `src/data/townOffers.js`: `OFFER_FAMILIES` grown by about 80 service families, a `WARES` list, `outputKindOf(name)` -> ware, service or null.
- E2: `tradeListDisplay.js :: magicalGoodOfferedHere / withMagicRule / chainOutputsShown` ask the families for every service. A good
  the maker added to the exports is never struck (`addedByMaker`). Service cards: `economicsCrisisMarks.js :: serviceOutputsOnCard`.
  Goods traded with neighbours: `economicsView.js :: neighbourLinksShown`, and the same rule in the PDF's `EconomicsTrade.jsx`.
- E3: `economicsCrisisMarks.js :: chainOutputsOnCard` falls back to `soldByInstitutions` (the Services rows of the card's own houses); empty means no line.
  The old guard "the magic rule never empties a card" is gone.
- E5: new `src/domain/display/chainsOnPage.js :: chainsOnPage(record)`, the one list of chains. It rests on
  `tradeListDisplay.js :: chainStandingOf` (house, own, passes, bought, off). Read by the Economics page (cards, count, filters), the PDF
  (view model, `EconomicsTrade.jsx`), the journal, daily life, the magic notes, the general desk, `magicMeasuresApart.js`.
  A left-out chain's income share is told by `incomeSharesOnPage` on the first staying chain with one of the same houses, else by Income Sources.
- E6: the page's and the PDF's needs line and section conditions ask `neededNamesOf`. The search over whole dossiers is written, not yet run at size.
- E7 a to c: new `src/data/passingTrade.js` (the table: trades, makes, neither, wares, bought, arcane) and
  `src/domain/facts/chainCarrier.js :: passingHousesOf, passingTradeOf`. Passing wares are added to the Exports with "(transit)" at the printing.

### Measured
- Stored records before the work, 504 settlements x calm, famine, siege (1512): entrepot chains read as off: magical_goods 123, furs_north 24,
  wine_spirits 15, smuggling 6. Passing: camel_caravan 143, furs_north 153, luxury_goods 327, magical_goods 159, silk 333, smuggling 262, spices 420, wine 315.
  Every other chain on absent ground works on a substitute.
- A small run of `proof/measure.mjs --each 8` (48 settlements x 3): passing goods with no right house 0, chains standing on nothing 0, left off the page 12
  (all magical_goods). It also gave 31 service names not on Services: those were the judge's own fault (it did not know the rows of `DERIVED_OFFERS`).
  The judge is mended but NOT run again. The new test asserts 0 over 12 settlements for both audiences.
- `friday-game` (`proof/cards.mjs`), before -> after:
  - scroll scribe (Magical Items & Enchanting, Transit): Armour warding, Magical item market, Weapon enchantment -> the card is gone
  - street gang: Contract killing, Guild protection, Information brokerage -> Petty crime
  - taverns: Lodging, Meals and drink, Stabling -> Lodging, Meals and drink
  - caravaneer's post: Escorted caravan, Overland cargo transport, Pack animal hire -> Escorted caravan, Overland cargo transport, Route intelligence;
    storage: Cargo handling, Goods storage -> Goods storage; camels (Transit): Overland freight revenue -> Camel leather, Camel wool, Draft camels
  - temples: Education (basic), Poor relief, Religious services -> Religious services; barracks: Defence services, Weapons training -> Defence services
  - Needed: nothing printed (one unnamed need in the raw list)

## Half done, and in which files
- `docs/chair/2026-12-25/economics-true/proof/`: `measure.mjs` (numbers), `cards.mjs` (one settlement's cards), `labels.mjs` with
  `labels.render.census.jsx` (E6). All three run; the full counts are not taken. `labels.mjs --each 1` found no bare label but that run predates
  the last edit of its "label at the end" rule.
- Not wired to `chainsOnPage`: `src/domain/aiGrounding.js :: groundingChains`, `economyStateProse.js :: weakUpstreamNoun` (no off or passing chain
  has a weak feeder in the 1512, so it prints nothing wrong today), `src/pdf/lib/viewModelBodySlices.js` near line 307 (`activeChains` of the services slice).
- `src/domain/dossier/dossierSearch*.js` (not this lane's) is to be read, to say here whether it lists chains by itself.
- Pinned tests whose ground changed on purpose are not yet set to the new truth. Known by reading: `tests/domain/display/townOffers.test.js`
  ("holds the ten families"). `tests/architecture/printedTradeListsRoute.test.js` (source strings: an audience is passed now) and the tests of the
  old ruling 4 guard (`pdfCureMagicRule`) are to be looked at.

## Red
The sweep was stopped; these files were red in it, on this tree. Checked on the untouched start tree and red there too:
`generatorGoldenMaster` (1), `generalStateProseDesk` (2). NOT YET compared with the start tree:
build/vendorPdfLazy (1), lint/observedShapeReaders.walker (8), components/dossierPhoneFloorAllViews (2), lint/writerReach.walker (10),
lint/samenessHideable.walker (5), lint/proseNumerics (3), lint/sourceCitationIntegrity.walker (2), property/dossierProseManifest (4),
generators/coherenceAgreeCures (3), property/editCorpusRatchet (6), lint/economyReadModelCoverage.walker (1), domain/corpusEcoTailGuards (13),
domain/viabilityTruePage (20). Likely this lane's own: economyReadModelCoverage ("every economy reader is classified": the new reader is not in its list).
The files after these in the sweep did not run.

## Added by the second builder
- `aiGrounding.js` reads the chains a page prints. `viewModelBodySlices.js` near line 307 hands on a list nobody reads: left as it is.
  `economyStateProse.js :: weakUpstreamNoun` gets the page's chains through the desks. `src/domain/dossier/dossierSearch.js` lists no supply chain of
  Economics (it lists the resource chains of the Resources page), so there is nothing to leave out there.
- A service is named on a card as Services names it in this place: "Armed combat" where a culture has no gladiators (`chainOutputsOnCard`).
- The maker's own choice of goods is read in one place, `chainCarrier.js :: makersGoodsOf`: the edits of a settlement and the choices made before the
  forging. What they add is printed whatever the draw or Services says; what they take off does not pass.
- "Brought in" keeps a card only where a maker of the ware stands (a trader with nothing passing makes nothing).

## The draw (E7 d)
- `computeActiveChains.js :: passingTradeDrawn(seed, chainId, houses)`: `createPRNG(seed).fork('passingTrade.<chain id>')`, chance 0, 1/2, 3/4, 9/10 for
  0, 1, 2, 3 or more right institutions (`PASSING_CHANCE`). The roll is fixed for the settlement, so one more right institution can only open a trade.
- Asked only of a ware whose ground the settlement lacks, with no stand-in. The trading institutions now open the trade by themselves (furs pass through a
  river town of merchant guilds with no hunter); before, one of the chain's own institutions had to stand as well.
- Where the ware does not pass, its record says `entrepot: false` and only its makers keep the chain; a page prints it where what they work is brought in.
- The forge's own seed is read from the active stream (a step runs on `<seed>::<step>`), since `economicState.js` is off limits; the two callers in
  `src/domain/worldPulse` hand in the settlement's `_seed`. The new test holds the two to the same answer.
- `tests/property/espionageRiderDormancyFence.test.js`: 9 of 9 on the base and 9 of 9 with the draw; its number did not move.
- Test: `tests/generators/passingTradeDraw.test.js`.

## The breaker's first look: nine faults, and what was done
1. The maker could not take off a ware that passes (the edit asks the record). Now `computeActiveChains.js :: withPassingWares / seatPassingWares` files every
   passing ware in the record's exports by its own name, last and outside the cut of twelve. Seated again after the lists are folded, in
   `src/generators/steps/economyReconcilePass.js` and `generateNarratives.js` (one line each; two files outside the order's list, needed for this rule).
2. Taking off "Preserved foods" took Salt and Wine too: only the ware itself is asked now.
3. A ware made here told as only passing: `passingTrade.js :: from` (metalworkers with precious metals, a vintner with grapes, a furrier with raw furs).
   Where that is brought in the ware is made here, "Trade dependent", and leaves the place unmarked.
4. Export names in neither kind: sorted, and a census over the goods catalogue, the maker's panel and forged exports.
5. Services struck though sold: rows added to their families, and `at`: a row that sells more at one institution than its name says ("Lodging" at a coaching inn).
6. A card at work on used-up ground named nothing: it names what it still yields; "Normally yields" still names nothing on offer.
7. True exports pushed off the list by passing wares: cured by 1.
8. Contraband exported as the place's own: never (`NEVER_MADE_HERE`).
9. "Fine textiles" both made and passing: a ware another chain at work here makes does not pass (`tradeListDisplay.js :: passingWaresShown`).

## Two slips of the second builder
- A list of test files made with a wrong search held `tests/lint/negativeAssertionAnchor.walker.test.js`; that search read the nine closed files, and the one
  test ran for a short time before it was stopped. No line of any of them was read or changed.
- One wrong command started the whole suite and was stopped after 200 seconds; some of the closed files may have run in it.

## Not begun
- E4's list for the chair (what Services lacks) with how often each happens. First candidates, from `friday-game`: a tavern that stables horses,
  temples that teach and give to the poor, a barracks that trains, a caravaneer's post that hires out pack animals. Nothing was added to any menu.
- The list of goldens that move by the draw.
- The breaker agent, its second look, the last gates, the last commit "ECONOMICS ENDS:".

## Decisions taken
1. A hidden chain is left out at the printing only; the record is never written.
2. A chain that is no passing trade never says "Transit": on its own ground or services "Running", on bought goods "Trade dependent".
3. Toll income, letters of credit and storage carry no ware (`NOT_WARES`): they never pass. The toll stands by the settlement's access.
4. The PDF and the journal are the owner's: their lines ask Services with the owner's audience. The page asks with its own.
5. Only the names on the Magic page leave a hidden chain out; the reading of how far the place relies on magic is unchanged (a chain was named
   there and is hidden in 123 of the 1512; another name always stays).
6. Trading houses in the table that the chain's own list in `supplyChainData.js` lacks are read at the printing from the table; that data file is not changed.
   They are still to be listed here one by one (compare `PASSING_TRADE[id].trades` with the chain's `processingInstitutions`).
7. Customs house and money changers are in no row: read as taking a toll and changing coin, not carrying a ware. To be confirmed in the catalogue.
8. A passing ware is withheld where the maker removed it from the exports (`config.customTradeGoods.removed`).

## New sentences for a reader
None. Only names of the catalogue and the existing marks are printed.

## The next three steps, in order
1. Sort the reds. Make a clean tree of 70f48e47 beside this one (`git worktree add <dir> 70f48e47`, link `node_modules`), run the files above in both, compare the
   failing test NAMES, cure or re-key (with one line of reason) only what is this lane's, then run the rest of the sweep: every test file that names
   tradeListDisplay, townOffers, chainCarrier, economicsCrisisMarks, economicsView, EconomicsTab, EconomicsTrade, SupplyChainFlow, viewModel, journalPages,
   dailyLifeLogic, magicView, generalDeskRead, activeChains (leave out the nine files the order forbids).
2. Take the proof: `node docs/chair/2026-12-25/economics-true/proof/measure.mjs` here and again with `--root <the clean tree>`;
   `node docs/chair/2026-12-25/economics-true/proof/labels.mjs --each 34` (204 settlements); cure what it finds at its reader; wire the unwired readers;
   write E4's list and the added trading houses here; push.
3. E7 d. One draw for each passing ware chain in `computeActiveChains.js`, keyed on the settlement's seed and the chain's id (`src/kernel/prng.js :: createPRNG(seed).fork(label)`),
   chance 1/2, 3/4, 9/10 by `passingHousesOf(...).length`. The caller `src/generators/economy/economicState.js` is off limits and passes no seed:
   read the root seed from `src/kernel/rngContext.js :: getActiveRng().seed` (the part before "::", to be verified); the two callers in `src/domain/worldPulse`
   (`institutionLifecycle.js`, `resourceDynamicsKernel.js`) hold the settlement's `_seed`. Services and the toll are not drawn; the maker's own add or remove wins.
   Run `tests/property/espionageRiderDormancyFence.test.js` first and after: if its number moves, stop the step and say so. List the goldens that move, record none.
   Then the breaker agent, the gates and the last commit, as the order says.
