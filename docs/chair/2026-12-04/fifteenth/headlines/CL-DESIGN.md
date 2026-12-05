# CL DESIGN · CL-1 (the guild's name by culture) and the CL-3 remainder

The HEADLINES seat, for the chair, 2026-12-05. **Design and measure only: nothing built.** CL-1 is built after the third join,
cut from the joined line. The measures are over M1's harness at CL-2 (550 births, 50 per culture). Words are
`CL-WORDINGS.md`'s.

## CL-1 (i): the five names, for the owner's veto

Arabic **Futuwwa lodges** · East Asian **Rōnin halls** · Mesoamerican **Tequihua lodges** · South Asian **Shikari lodges** ·
Steppe **Qazaq companies**, each with a plain fallback (`CL-WORDINGS.md`). The six European cultures keep "Multiple
adventurers' guilds" byte-equal.

## CL-1 (ii): every printing reader of the guild's name, and how it learns the town's culture

Where the name printed in the 250 non-European births:
- the Institutions tab, the house row: 72 towns;
- the Services tab: 72;
- the NPCs tab, an NPC's house line: 72;
- the Economics tab, the chain houses: 45;
- the Crisis / Tonight defence line: 22;
- the Power tab, a member's house: 4.

The page and the PDF reach the name through `domain/display/institutionDisplayName.js :: institutionDisplayName` /
`institutionHouseLabel`, about 85 calls in 45 files.

| reader (path :: what prints) | holds the town? | how it learns the culture |
|---|---|---|
| `components/new/tabs/InstitutionsTab.jsx`, `DefenseTab.jsx`, `EconomicsTab.jsx`, `ViabilityTab.jsx`, `ResourcesTab.jsx`, `WhoRunsThisTownPanel.jsx`, `components/new/SummaryTab.jsx`, `SupplyChainsPanel.jsx`, `serviceComponents.jsx` (via `ServicesTab.jsx`), `npcComponents.jsx`, `interior/InteriorView.jsx` | yes (the record, by prop or the store's settlement) | `resolveSettlementCulture(record)`, passed as the seam's new argument |
| `domain/display/chainHouses.js`, `impairedListShown.js`, `validationOnPage.js`, `defenseDisplay.js`, `dossierViewModel.js`, `institutionSentenceNoun.js`, `institutionProfile.js`; `domain/summary/tonightSheet.js` (:729, the "Defence:" line), `settlementQuickGuide.js`; `domain/crisis/crisisHooks.js`; `domain/traditions/traditionDescription.js` | yes (a record argument), except `institutionSentenceNoun` and `institutionProfile` (a house only: their callers hold the town and pass it) | the same argument, threaded from the caller |
| `pdf/sections/Institutions.jsx`, `Services.jsx`, `SupplyChainFlow.jsx`, `EconomicsTrade.jsx`, `NotableNPCs.jsx`, `CrisisSections.jsx`, `WhoRunsThisTown.jsx`, `DefenseSecurity.jsx`, `ViabilityAssessment.jsx`, `HistoryFounding.jsx`; `pdf/lib/viewModelBodySlices.js`, `headlines.js` | the view model | the view model's culture (note: `viewModel.js:719` reads `config.dominantCulture`/`dominantCulture`/`culture`, not the dial's `config.culture`, so the PDF must take `resolveSettlementCulture` of the print record) |
| **`components/primitives/InstitutionLink.jsx`, `EntityLink.jsx`; `pdf/primitives/EntityRef.jsx`** | **NO: a house only** | **a town-culture context**: provided once by `OutputContainer` and `PartyLinkView` (both hold the town; the players' page's store holds no settlement) and by the PDF document |
| `foundry/journalPages.js` (the Foundry export) | yes | the argument |
| NOT printing: `domain/dossier/dossierSearch.js`, `entityLinks.js` (matching), `components/compendium/*` (the catalogue, no town), `domain/coherence/pageCensusFindings.js` (an instrument) | n/a | unchanged |

## CL-1 (iii): is one argument enough?

**One argument plus one context.** `institutionDisplayName(instOrName, culture = null)` and `institutionHouseLabel(…,
culture = null)` would print the culture's word for this one house where the culture is one of the five. With no argument
they print as today (byte-equal for every caller not yet threaded).

Three primitives lack the town (`InstitutionLink`, `EntityLink`, `EntityRef`), so a context carries it to them. Nothing else
lacks the town.

**THE STANDING SOURCE TEST:** a walker over the printing files above that reds on any call of the two seam functions
without a second argument. A shrink-only exemption list would name the non-printing callers, and a planted bare call would
redden it. Pair it with M1's census pinned at 0 for the guild's name in the five cultures.

## CL-1 (iv): residue the seam cannot reach

- **NPC goals that quote "the adventurers' guilds"**, written at birth through the seam (`generators/people/goals.js`,
  `data/people/goalFamilies.js`): **19 of 250** non-European towns, **8** line shapes (e.g. "… better terms from one of
  those who supply the adventurers' guilds, before the season is out."). Only a birth change, or a stored-line seam, reaches
  them.
- The other generators that read the seam into stored sentences (`generators/economy/viability.js`,
  `generators/resourceGenerator.js`) carried no guild line in the 550.

Estimate when built after the join: 45 files with one argument each, the context, the walker and the census, about 1.5 to
2 days. Overlaps none, if cut from the joined line.

## THE CL-3 REMAINDER (measured, not built): the worship lines outside a house's description

After CL-3a: **147 of 250** non-European towns still print a church word. By reader:

| stored or printed at | towns of 250 | distinct lines | written by | printed by |
|---|---|---|---|---|
| the income line (`economicState.incomeSources[].desc`) | 65 | 1 ("Temple Tithes … burial and sacramental services …") | `generators/economy/economicState.js`, at birth | Economics tab income rows; PDF EconomicsTrade |
| the healing services (`availableServices.healing`) | 60 | 2 ("Every parish served. …", "… said by the parish priest …") | `data/institutionServices.js`, at birth | Services tab (`serviceComponents.jsx`); PDF Services |
| the information service (sexton) | 17 | 1 | `data/institutionServices.js` | the same |
| faction descriptions (`powerStructure.factions[].desc`) | 59 | about 30 (a few templates with names) | `generators/power/rulingStructure.js`, `power/claimStanding.js` | Power tab (`WhoRunsThisTownPanel`, `PowerStrata`); PDF WhoRunsThisTown |
| the public prose blocks (`publicProse.blocks`) | 30 | 30 (composed paragraphs) | `components/new/publicProseCompose.js`, stamped at accept | Overview and Power desks |
| the arrival scene (`arrivalScene`) | 21 | 21 (composed paragraphs) | `data/arrivalProse.js`, at birth | Overview |
| crisis stakes (`stress.cast.stakes[].reason`) | 20 | 1 | `domain/crisis/crisisCast.js` | Crisis / Tonight |
| NPC constraint and plot hooks | 13 / 12 | 1 / 2 | `data/npcStructureVariants.js`, a hook template | NPCs tab |
| the power's recent conflict and relationships | 12 / 11 | 14 / 3 | `generators/power/*` | Power tab |
| lines composed at print on the Power tab | 12 | 9 | the Power desk | Power tab |
| history events | 10 | 3 | `data/historyData.js` | History tab |
| the safety profile, relationships, criminal services | 5 / 3 / 4 | 2 / 3 / 1 | various | various |

- **Single-key lines** (the income line, the services, crisis stakes, NPC constraint and hooks): about 10 lines, through a
  stored-line seam in about 5 readers. Overlap: buy-hire (services), MS-1 (EconomicsTab) and FAITH (npcComponents) until the
  join.
- **The composed paragraphs** (public prose, arrival scene, faction templates with names): about 80 shapes. They are not
  single keys, so they need a sentence-level rewrite at print or the birth pass (M2).
