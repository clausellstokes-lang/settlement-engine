# AMEND 1: the measure of a town editor before canon (M1 to M10)

Measured on `lane/amend-2026-12-18` at `3dec08d4758393696e4a9768750d8d9b81c29c67` (the twelfth merge), from 17:05 UTC
on 2026-12-18. No file of the product changes on this lane. Every count below comes from a run of a script under
`scripts/`, with its command beside it. A sentence marked READ was read and not run. Some reading was done by reading
helpers of this seat; what they reported and this seat did not run is marked READ like any other reading, and the
claims that decide the plan were checked by this seat against the file named.

The words used: a TOWN is one generated settlement record. A CHANGE is one of the eight of (M2): add or remove an
institution, a trade good, a crisis, a person. PATH A is a rebuild from the town's settings: the settings changed,
the whole engine run again with the same seed. PATH B is the pinned re-derivation the edit layer already has
(`src/domain/edit/dmLayer.js :: rederive`): the record's own collections held, the engine run again around them.

## (M1) The editor that is there

All READ, but the two gates (checked by this seat in the files named).

**There are two editors.**

1. THE LIVE ONE, "Edit dossier": a boolean toggled by `src/store/settlementSlice.js :: toggleEditMode`, opened by
   `src/lib/viewerAuthority.js :: viewerCanAuthor` (`AUTHORING_TIERS = ['premium', 'founder']`, or a live elevated
   role), drawn by `src/components/SettlementDetail.jsx` and inline controls in the tabs. This is what a paying maker
   has today.
2. THE NEW ONE, the decree editor (`src/components/edit/EditModeShell.jsx`, `CardEditorDialog.jsx`,
   `DecreeRegistryPage.jsx`, over `src/store/editSlice.js` and `src/domain/edit/`): gated by
   `src/store/authSlice.js :: canEditSettlement`, which reads `TIER_GATE[tier].settlementEditor === true &&
   isStaffRole(role)`. Staff only today; anyone else gets the shell's refusal.

**What a paying maker can change today, place by place (the live editor):**

| Place | What can be changed | How it is applied |
|---|---|---|
| People tab | a person's secret | words laid over the record: `settlementSlice.js :: applyUserEditAction` into `_userEdits` (`src/domain/userEdits.js`); no canon check |
| People tab, lifecycle | a person's alignment, temperament, role kind, goal (closed lists); away and back; ransom, rescue, recall | queued: `queueEdit(...)`, the pending bar, then commit (`src/domain/pendingEdits.js :: COMMITTABLE_EDIT_KINDS`) |
| Institutions tab | which powers a house backs | words laid over: `applyUserEditAction('institution', ...)` |
| Crisis tab | a crisis's cast line | words laid over: `applyUserEditAction('crisis', ...)` |
| Header | the town's name | queued: `queueEdit('rename-settlement')` |
| Edit Names panel | a person's or a power's name, carried to their neighbours | rename writers (`settlementRenameHelpers.js`); locked at canon |
| Make Changes (`src/components/settlement/EventComposer.jsx`) | 32 event verbs, among them add and remove an institution, add and kill a person, add a power, apply and resolve a crisis, add and remove a trade good | an event: `settlementSlice.js :: applyEvent`. In a draft it applies at once; in canon it goes on the timeline; in a canon campaign it waits for the next advance. Verbs from `src/domain/events/affordanceManifest.js :: authorableVerbs` |
| People and History tabs | re-roll the cast; re-roll the history | a section rebuild: `settlementRegenAction.js :: regenSectionAction` (draft only), then `src/domain/regenerationDelta.js :: deriveRegenerationDelta` shows before beside after |
| Edit header | "Apply Saved Configuration & Regenerate" | a whole new generation from the stored settings (path A of (M2)); its own note says the result will differ |

The Make Changes events are the nearest thing to the owner's add and remove today. They are a vocabulary of their
own, apart from the operation catalogue: `src/domain/events/mutateEntities.js :: addInstitution` appends a bare row
with no person, no services and no goods, and `removeInstitution` marks the row removed and weakens the powers tied
to it (READ). Neither works out what the house causes downstream.

**What the town is rebuilt from, and when.** (a) A section re-roll re-runs the cast or the history over the stored
settings. (b) The pinned re-derivation (`src/store/settlementRederiveAction.js :: regenerateWithLayer` into
`dmLayer.js :: rederive`) re-runs the WHOLE engine with the record's own seed and settings, holding the collections
the layer names (path B of (M2)); its one caller is `editSlice.js :: applyRosterDecreesAtTick`, at a campaign advance.
(c) The whole regenerate from the stored settings (path A).

**What `src/domain/edit/` holds, and what a page reaches:**

| File | What it is | Reached by a page today |
|---|---|---|
| `operations.js` (+ `operationsOffStage.js`, `operationsNpcRename.js`) | the catalogue of 22 operation kinds | through `editSlice.js`, in the staff shell only |
| `dmLayer.js` | the layer of the maker's own changes: `applyEdit`, `mintDmId`, `pinsFrom`, `rederive`, `appendMinted` | staff shell; the advance |
| `registry.js` | the registry of decrees (stage, reorder, withdraw, apply at a tick, revert) | staff shell; the advance |
| `guards.js` | the guard engine | staff shell, run with the EMPTY rule set: no guard fires |
| `guardRules.js` | the five guard rules | no page (tests only) |
| `mergeConsequence.js`, `recordMergeTree.js`, `recordInvariants*.js` | one edit's consequence merged three ways into a saved record; the town's consistency checks | no page (tests only) |
| `recordRegister.js`, `tracePartition.js` | which record keys are generated, saved-only, mergeable; the trace split by step | through `dmLayer.js` |
| `pools.js`, `fieldDeclarations.js` | 11 table pools with a dice; 19 editable fields over 6 kinds of card | staff shell |
| `phantoms.js`, `worldConditions.js`, `directives.js` | phantom neighbours; ten world predicates; the director's pins | staff shell and the world pulse |
| `directions.js`, `eventCatalogue.js` | realm directions; the authorable event catalogue | no page (tests only) |

Of the 22 operation kinds, five have a page, all in the staff shell: `set-field` (it writes the record for a
person's fields and notes only; institution, power and world-fact fields are refused), `add-faction`,
`add-institution`, `add-npc` (staged as decrees and minted at the next advance), and `make-peace`. The other
seventeen have none: `remove-faction`, `remove-institution`, `remove-npc`, the state and status sets, the relationship
set, the rename, the power moves, the off-stage war and trade rows and the two phantom rows.

**What this means for the town editor:** the pieces that come nearest are the staff shell's "+" (an add staged and
minted, a bare row, at an advance only), the Make Changes events (immediate in a draft, but bare and outside the
catalogue), and the dormant three-way merge (`mergeConsequence.js`), which was built for exactly "one edit's
consequence into a saved record" and is reached by nothing.

## (M2) The test that decides the cost

### How it was run

`node docs/chair/2026-12-18/twenty-third/amend/scripts/m2-change-diff.mjs <out.json>`, then
`node docs/chair/2026-12-18/twenty-third/amend/scripts/m2-table.mjs <out.json>` (about 30 seconds). The table is
stored in `results/m2-table.md`. Fourteen towns, fixed seeds `amend-m2-0` to `amend-m2-13`: thorp, hamlet, four
villages, four towns, three cities, two metropolises; seven terrains; six routes (road, isolated, river, port,
mountain pass, crossroads). Every town was generated twice and was equal letter for letter both times.

How each change was made (the script's head says the same):

| Change | Path A (settings, whole run again) | Path B (pinned re-derivation) |
|---|---|---|
| Add institution | `_institutionToggles[tier::shelf::name] = {require:true}`, an absent catalogue row of the town's tier | the layer's own `add-institution` mint (`applyEdit`), then `rederive` |
| Remove institution | the same toggle `{allow:false, forceExclude:true}`, the present row with the most people | the pin closure of `pinsFrom`, the row taken out of the held `institutions` |
| Add trade good | `_goodsToggles[tier_good_name] = {force:true}` | none: no layer op names a good |
| Remove trade good | `_goodsToggles[tier_good_name] = false`, a present export | none |
| Add crisis | `selectedStressesRandom:false`, the town's crises plus one | (the layer's world-fact `stressors` enters as settings, so it is path A) |
| Remove crisis | the same, the town's crises less one (4 towns had one) | as above |
| Add person | none: no setting makes a person | the layer's own `add-npc` mint, then `rederive` |
| Remove person | none | the pin closure, the person taken out of the held `npcs` |
| Controls | the crises named as they already are | everything held as it already is |

A person is UNTOUCHED when the change does not name them: not the added or removed person, not a person of the added
or removed institution. A person is REDRAWN when any of these moved: role, temperament, looks, goal, secret,
institution, hooks, memberships, standing.

### The table (results/m2-table.md, run at 17:13 UTC)

| change (path) | towns | applied | parts moved (mean) | gov changed | powers set changed | people ids kept | UNTOUCHED people redrawn | ties kept | conflicts kept | history kept | arrival redrawn |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A add institution | 14 | 14/14 | 14.9 | 10 | 11 | 424/492 | 337/424 | 117/491 | 4/19 | 65/70 | 8 |
| A remove institution | 14 | 14/14 | 14.8 | 10 | 10 | 416/492 | 329/416 | 108/491 | 4/19 | 64/70 | 7 |
| A add trade good | 14 | 6/14 | 2.9 | 0 | 0 | 492/492 | 0/492 | 491/491 | 19/19 | 70/70 | 0 |
| A remove trade good | 9 | 0/9 | 2.2 | 0 | 0 | 433/433 | 0/433 | 433/433 | 15/15 | 54/54 | 0 |
| A add crisis | 14 | 14/14 | 18.4 | 0 | 14 | 486/492 | 476/486 | 133/491 | 1/19 | 38/70 | 13 |
| A remove crisis | 4 | 3/4 | 13.8 | 0 | 3 | 111/112 | 106/111 | 25/111 | 1/5 | 9/14 | 3 |
| A control | 14 | 14/14 | 2.6 | 0 | 0 | 492/492 | 0/492 | 491/491 | 19/19 | 70/70 | 0 |
| B add institution | 14 | 13/14 | 8.7 | 0 | 1 | 491/492 | 270/491 | 243/491 | 7/19 | 69/70 | 3 |
| B remove institution | 14 | 12/14 | 10.2 | 1 | 2 | 479/492 | 271/477 | 263/491 | 7/19 | 61/70 | 3 |
| B add person | 14 | 14/14 | 1.0 | 0 | 0 | 492/492 | 1/492 | 491/491 | 19/19 | 70/70 | 0 |
| B remove person | 14 | 14/14 | 1.6 | 0 | 0 | 478/492 | 1/478 | 465/491 | 17/19 | 70/70 | 0 |
| B control | 14 | 14/14 | 0.1 | 0 | 0 | 492/492 | 1/492 | 491/491 | 19/19 | 70/70 | 0 |

"parts moved" counts top-level parts of the record whose content differs (the trace and the receipt left out); the
controls show the floor (path A's 2.6 are the settings themselves and the crisis's stored copy). No town was renamed
by any change. No person's NAME moved under any change: the names column of the full JSON reads 0 everywhere.

What moved in untouched people, summed over the fourteen towns (the same run):

| change (path) | goal | secret | hooks | memberships | standing | temperament | goal redrawn although every power it names still stands |
|---|---|---|---|---|---|---|---|
| A add institution | 309 | 35 | 35 | 116 | 62 | 34 | 270 |
| A remove institution | 301 | 45 | 33 | 113 | 60 | 35 | 263 |
| A add crisis | 406 | 177 | 422 | 61 | 43 | 0 | 406 |
| B add institution | 233 | 42 | 3 | 33 | 29 | 2 | 233 |
| B remove institution | 225 | 44 | 19 | 40 | 37 | 45 | 224 |

### What it says, in plain words

1. **Path A, the rebuild from settings, breaks rule R1 for institutions and crises.** One added or removed
   institution redraws about four people in five whom the change does not name (337 of 424), redraws three ties in
   four, and replaces almost every conflict (4 of 19 kept). The government changed in 10 of 14 towns and the set of
   powers in 11. One added crisis redraws nearly every person (476 of 486), mostly their goals and hooks. The names
   and the ids hold; the people behind them do not. A goal can follow a crisis honestly, but 270 of the goals redrawn
   by an added institution named only powers that still stand. Temperament, which reads nothing of a house, moved for
   34 people. That is uncaused change, counted.
2. **Why, by the code** (checked by this seat): each step draws from its own stream, forked from the seed by the
   step's name (`src/generators/pipeline.js :: runPipeline`, line 267, `rng.fork(name)`), so a change in one step
   does not shift the start of another's draws. But inside a step the draws run one after another and depend on what
   came before: the institution roster draws once per catalogue row in order, and a forced row takes no draw, so every
   row after it re-rolls (`src/generators/steps/assembleInstitutions.js`, its own comment near line 605 says so);
   and the people's goals, ties and secrets are dealt over a roster-wide list of lines already taken, so one new house
   changes what is left for the others. A changed roster then changes power, which changes goals, conflicts and ties.
3. **Trade goods have no working settings path.** The goods toggle adds a good in 6 of 14 towns and removes it in 0
   of 9: an export comes from several writers (the goods table, the town's resources and chains, the route lists),
   and the toggle reaches only the first. Where it did act, nothing else moved (0 people, 0 ties): a good is read
   late and by little.
4. **A crisis is not always the maker's to remove.** In one of four towns the famine came back: a crisis can be
   brought by the town's own state (its food), not only by a draw. R4 must list it with its reason.
5. **Path B holds people well, and holds nothing else.** Adding or removing a PERSON by path B moves nothing but that
   person and their own ties (26 ties lost over 14 removals, each naming the removed person; two conflicts lost). The
   control moves one field in one town (a person's absent `institution` read back as `null`), so the floor is clean.
   But path B's held set is only the collection named and what the runner demands with it (`npcs` and
   `relationships` for a person). An institution held or dropped in path B still redraws 270 of 491 people, because
   the people are not held with it and are dealt again over the changed roster. In 1 of 14 towns the added
   institution did not stay (a later pass of the engine took it out again); in 2 of 14 the removed one came back.
6. **The person path B adds is a bare row.** `node docs/chair/2026-12-18/twenty-third/amend/scripts/m2-newcomer.mjs`:
   the `add-npc` mint puts on the roster exactly `{id, name, role, status}`, with no temperament, looks, goal, secret,
   hooks, memberships and no tie. The owner's "with full detail and ties" is not there today.
7. **Ids.** A person's id is made from the name of their house (`npc_<house>`, `_2` on a repeat), so it holds across
   a rebuild while the house stands (424 of 492 kept in path A; the rest are the people of a house added or dropped
   and the people a changed power structure brings or takes). Institutions and powers carry no id at all: they are
   known by name (READ, (M7)).

**THE COST IT DECIDES.** A town editor cannot be built on a rebuild from settings, nor on today's pinned path alone,
without breaking R1 for every institution and crisis change. It needs its own SCOPED operations, one per kind of
change, that hold the rest of the record and work out only what the change causes: for a person, path B already does
this (and lacks only the detail and the ties); for an institution, a crisis and a trade good, a scoped operation does
not exist and is the bulk of the work. (M6) and (M10) say what it takes.

## (M3) The catalogues

Counts RUN by a node import of each module (the commands are the module's keys summed; e.g.
`node -e "import('./src/data/stressTypes.js').then(m=>console.log(Object.keys(m.STRESS_TYPE_MAP).length))"`); the
rest READ.

| Catalogue | Where | Entries |
|---|---|---|
| Institutions | `src/data/institutionalCatalog.js :: INSTITUTION_FAMILIES`, built into `institutionalCatalog[tier][shelf][name]` | 180 families, 519 rows by tier, 282 distinct names: thorp 19, hamlet 38, village 73, town 115, city 130, metropolis 144; 10 shelves |
| Crises | `src/data/stressTypes.js :: STRESS_TYPE_MAP` (words in `stressTypesMeta.js`) | 15 |
| Trade goods, exports | `src/data/tradeGoodsData.js :: GOODS_MODIFIERS_BY_TIER` (through `src/data/goods/chains.js`) | 61 rows by tier, 57 distinct; 40 need an institution |
| Trade goods, imports | `IMPORT_GOODS_BY_TIER`; the engine's own copy `UPGRADE_GOODS_BY_TIER` in `src/generators/economy/tradeGoods.js` | 31 |
| Beneath the goods | `src/data/supplyGoods.js` (214), `resourceData.js` (33), `resourceChains.js` (23) | as given |

THE COMPENDIUM shows institutions and crises straight from the engine's data
(`src/components/compendium/CatalogTabs.jsx`, through `src/generators/lookups.js`). IT HAS NO LIST OF TRADE GOODS: the
economy tab shows one card of exports and imports. An adding page for goods has no Compendium page to reuse.

**What decides that an institution fits** (`src/generators/steps/assembleInstitutions.js`, the main walk and
`rowRoll`): the row exists in the tier's block; `minTier`; a population floor and `requiresAny` prerequisites
(`institutionRowGuardsPass`); the route (`tradeRouteRequired`, `forbiddenTradeRoutes`, `terrainAccess`); the terrain
(`terrainRequired`); `forbiddenResources`; `exclusionConditions` and `exclusiveGroup` (one seat a group, 80 rows in
groups); the world's law on magic (`worldLaw.allowsInstitution`); the land (`stapleWithholdsRow`,
`landWithholdsHouse`); the maker's toggles. Five later passes add or drop rows by the same guards (subsumption,
cascade, isolation, faction correlation, coherence repair). THE FIT IS NOT ONE FUNCTION: it is spread through one step
and five passes, and some of it is a chance, not a rule. A "fits / does not fit, and why" answer for R4 needs the
guards gathered into one predicate that does not draw.

**What decides that a crisis fits** (`src/generators/stressGenerator.js :: generateStress`): only slave_revolt has a
gate of size (a town or more); the rest is odds, moved by threat, route, size, the priorities and the houses present.
`src/generators/steps/stressConfirmPass.js` may drop a crisis against the real houses, never add one; a crisis the
maker forced is never dropped. A crisis can also come from the town's state (the famine of (M2) point 4). So nearly
every crisis "fits" every town by rule; R4 for crises is mostly about what the content profile and the world allow.

**What decides that a trade good fits** (`tradeGoods.js :: getGoodsModifiers`): the tier's table, the toggle, and
`requiredInstitution` (by name), then a chance. But an export also comes from the resources, the chains and the route
lists ((M2) point 3), so "the town's trade goods" is not one list with one writer.

**People** (READ): `src/generators/people/representatives.js :: generateRepresentatives` makes ONE FACE PER HOUSE that
bears one, each on its own stream keyed by the card's id (`people-faces::<id>`; the id is `npc_<house>`). Ties,
memberships, goals and rare secrets are dealt later, inside `assembleSettlement`, by
`narrativeGenerator.js :: generateCoherence`, each on a stream keyed by the person's id. ONE ADDED HOUSE'S PERSON
CAN BE MADE ALONE in principle: `generateSingleNPC` on that card's own stream, then
`src/generators/people/ties.js :: drawTies(cards, place, rng, { sources })`, which draws ties for the named people
only, with everyone else as a target. What couples it to the rest: the roster-wide sets of lines already taken
(`hookRegistry`: titles, tells, speech, goals, secrets), which an alone-path must read and not reset; and the powers
and economy the person's goal reads. There is no single call for it today; `regenNPCsPipeline` re-rolls the whole
cast.

**What a removal must clean** (from a scan of generated records, READ by the helper and spot-checked):

| By | Fields |
|---|---|
| a person's id | `relationships[].from/to` (and the names inside their words), `npcs[].allegiance.handler`, `stress[].cast` roles, `simulationTrace` |
| a person's name, in prose | `prominentRelationship`, `pressureSentence`, tie descriptions |
| an institution's name | `npcs[].institution.key`, `availableServices.*[].institution`, `economicState.tradeDependencies` and `activeChains`, `defenseProfile.institutions.*`, `spatialLayout.quarters[].landmarks`, `resourceAnalysis.gaps`, crisis levers |
| a power's name | `npcs[].memberships[].power`, `conflicts[].parties`, `powerStructure.factionRelationships` |

A person's hooks live on the person and go with them. History events carry no person's id in the towns sampled.


### What the simulator may offer a maker to pick, by the site's own rules (added after the chair's message of 17:06 UTC)

The chair sent the owner's standing rules that bind what an adding page or a list of options may offer. Each is
measured here against the code: where it is kept, and whether a catalogue or a pool could break it once a maker can
pick.

| Rule | Where the site keeps it today | Could a pick break it? |
|---|---|---|
| a settlement says nothing of how a person looks, talks or fidgets | the record keeps `physical`, `personality.tell` and `personality.speech` ((M5), attributes 5 to 10), and nothing draws them: no component under `src/components` reads them (RUN: `grep -rn "physical\|\.speech\|personality\.tell" src/components --include=*.jsx`, one hit, a comment), and the printed file says so in its own comment (`src/pdf/lib/viewModel.js` lines 724 to 727) | YES, if a person's page offered those pools. (M10) leaves them out of every form and every list of options; what a maker types is the maker's own |
| no district or tavern NAMES on a text surface before the maps work (X-47, `docs/OWNER_DECISION_QUEUE.md`, the entry of 2026-11-03, line 493) | the catalogue holds 11 rows by tier (8 names) of inns, taverns and alehouses and 29 rows by tier (16 names) named a district or a quarter (RUN: `node docs/chair/2026-12-18/twenty-third/amend/scripts/m3-taverns.mjs`). The simulator forges them as ordinary houses, each with its keeper as a person (seed `amend-m2-4` holds `Taverns (5-20)` and `npc_taverns_5_20`), and the Institutions tab prints them (`src/domain/display/institutionVocabulary.js` lines 196 and 214). RULED by the chair at 18:04 UTC: these rows STAND. A catalogue row is a kind of house, not the name of a place; X-47 binds the names of places, and the soak's count of names printed holds it | No, by the ruling: U3 offers what the simulator may forge for the town's size, these rows with the rest. A name of a place the maker types is the maker's own |
| never a slur in any pool | the one guard is `src/lib/civility.js :: checkCivility` over `src/data/civilityLists.js :: TERMS`, 8 words, applied to text a person writes for the public. RUN: `node docs/chair/2026-12-18/twenty-third/amend/scripts/m3-pool-civility.mjs`: 10,634 strings of the people's data, the names, the catalogue, the crises and the goods; 0 refused | No, by the chair's ruling of 18:04 UTC: a pool's options are the site's own lines, which a forged town may print today, so picking one prints nothing the simulator could not already print, and NO NEW LIST OF WORDS IS NEEDED to open a pool for picking. What a maker types is the maker's own and, where it is public, passes the guard that exists |
| the words on a screen | the code's names (pool, seed, id, generate, reroll, engine) never reach a control's label | the town editor's controls must take the site's words: "forge" for making the town, "regenerate" for making a part again, "the simulator" for what makes it. MEASURE.md uses the code's names; no screen word is drafted here but (M10)'s names for controls, old beside new |

## (M4) What reads what

The order RUN (`getStepOrder()` after `src/generators/steps/index.js` registers the steps); the reads and writes from
each step's declared contract (`src/generators/pipeline.js :: getStepMeta`, RUN), the readers inside a step READ.

| # | Step | Reads (of the four) | Writes |
|---|---|---|---|
| 1 | resolveConfig | settings | tier, population, route, terrain, culture, toggles |
| 2 | buildGenerationContext | culture, route | the world's context |
| 3 | resolveResources | terrain, route | nearby resources |
| 4 | resolveStress | settings (no houses yet) | **crises** |
| 5 | resolveNeighbour | settings | the neighbour's pull |
| 6 | assembleInstitutions | toggles, resources, crises (through settings) | **institutions** |
| 7-10 | subsumption, cascade, isolation, stressConfirm | institutions, crises | institutions; crises (may drop) |
| 11 | generateEconomy | institutions, crises, goods toggles | **trade goods**, chains, safety (first pass) |
| 12 | generatePower | economy, institutions, crises | **powers** |
| 13-15 | neighbourFactions, factionCorrelation, coherenceRepair | powers, institutions | powers; institutions (adds 0 to 2) |
| 16 | economyReconcilePass | economy, institutions | economy (final), services, the town's layout |
| 17 | powerEconomyReconcilePass | economy, powers | powers |
| 18 | structuralValidationPass | institutions | the structural notes |
| 19 | generatePopulation | institutions, powers, economy | **people** (no ties yet) |
| 20 | generateNarratives | institutions, services, economy, powers | history, viability, resource reading |
| 21 | assembleSettlement | everything | defense, crime lines, memberships, **ties**, goals, secrets, conflicts, the pressure line, the arrival scene |
| 22 | resolveCrisisCast | the settlement | the crisis's cast of people and houses |

Who reads each of the four later: INSTITUTIONS: nearly every step after 6 (economy, power, services, people, history,
defense, conflicts, the crisis cast). CRISES: houses (indirectly), economy, power (a crisis brings powers), people
(goals), history, defense, the pressure line, the cast. TRADE GOODS: power, services, people (a goal's trade), the
resource reading; little else, which is why (M2) found a good the quietest change. PEOPLE: only step 21's coherence,
the conflicts, the pressure line and the cast.

Randomness: one seed; each step its own stream (`rng.fork(name)`); inside a step draws in order. (M2) point 2.

## (M5) The pools

READ, with pool sizes RUN by a node import of the data modules.

The dossier's tabs are `src/components/OutputContainer.jsx :: TAB_GROUPS`: four groups, about 25 tabs. A line
reaches the page in one of three ways:

1. PICKED AT FORGING AND STORED: a value drawn from a pool and kept in the record; the pool and the pick's place are
   NOT kept (`presumptionLedger.js` notes them at birth and is not persisted).
2. WORKED OUT AT FORGING AND STORED: no draw; the economy, power, defense and viability figures and status words
   (`powerGenerator.js`, `economicGenerator.js`, `defenseGenerator.js`, `economy/viability.js` hold no draw). By the
   owner's word of 16:47 UTC these are NEVER edited.
3. COMPOSED WHEN THE PAGE DRAWS: not stored. The state prose: 69 blocks, 861 pools, 3,192 variants
   (`src/data/dossierStateProse/*.generated.js`), placed by `src/domain/display/stateProse/dossierMounts.js` at 60
   places (overview 14, economics 11, defense 8, power 7, faith 5, history 4, war 3, viability 3, one each on
   resources, services, daily life, plot hooks, relationships). Picked by
   `stateProseKernel.js :: drawVariant`: the highest hash of `seed::block::pool::v<vid>` among the variants the
   town's state allows. Also daily life, the plot hooks' labels, the traditions' preview, the rumours.

| Tab | Picked and stored (pool, size) | Worked out, stored | Composed when drawn |
|---|---|---|---|
| Overview | the town's name (900 for germanic) | population, size, bands | 14 places of state prose |
| Crisis | the crisis's cast | the crisis | the crisis page |
| Institutions | the roster (one draw per catalogue row); each house's description (a hash over its variants) | state, services | the house line |
| Economics, Services, Resources | resources (8 draws over the compatible list) | the whole economy | 11 + 1 + 1 places |
| Power | the powers' set (13 kinds) | shares, the governing power, conflicts | 7 places |
| Defense, Viability, Magic | none | all | 8 + 3 places; the magic view |
| People | every person's attribute (below) | memberships, standing | the people view |
| Relationships | one tie a person (`drawTies`) | | 1 place |
| History | events (29 kinds, 61 draw places in `historyGenerator.js`) | tensions | 4 places |
| Traditions, Rumours, Daily life | traditions' parts (small pools) | | composed |

**A person, in the order the engine sets them** (`representatives.js` into `npcGenerator.js :: generateSingleNPC`,
each person on their own stream):

| # | Attribute | Pool, size |
|---|---|---|
| 1 | gender | 2 |
| 2 | name | by culture: germanic 119 men's, 103 women's, 96 family names (2,042 given names over 11 cultures) |
| 3 | title | the culture's titles (27 for germanic), then the house's title |
| 4 | temperament, flaw, modifier | 45 good, 30 bad, 30 plain traits; one roll may leave out the temperament or the flaw |
| 5 | tell | 30, never twice in a town |
| 6 | speech | 30, never twice in a town |
| 7-10 | age, build, feature, clothes | 4 bands; 10; 28; 8 a kind |
| 11 | secret | by title (62 rows over 10 kinds), filtered by temperament and the world |
| 12 | standing | a band, one roll |
| 13 | presentation | 4 a kind |
| later | hooks | 174 over the kinds, own stream |
| later | memberships | worked out |
| later | tie | tie kinds, own stream |
| later | goal | 8 families of lines, own stream; reads rank, ties, allegiance, the crisis |

UPSTREAM AND DOWNSTREAM: a secret is filtered by the title and the temperament; a goal reads the ties, the rank and the
crisis; tells and speech read what the people before have taken. So a person's page in R5's order is: gender and name;
title; temperament and flaw; tell and speech; looks; secret; standing; presentation; hooks; tie; goal.

THE EDITOR'S POOL DOOR TODAY (`src/domain/edit/pools.js`, `fieldDeclarations.js`): 11 pools over identity and world
facts (an institution's class 10, a power's kind 13, a person's status 7, terrain 7, culture 11, crises 15, a person's
name 21,312 combinations, ...), each with a dice (`rollFrom`, its own stream, never the town's). NO DECLARED FIELD
COVERS TEMPERAMENT, LOOKS, SECRET, HOOKS, GOAL, PRESENTATION, NOR ANY COMPOSED LINE.

EDIT KIT 1's STATE on `lane/edit-kit-2026-12-18` lists the composed parts tab by tab when it stands; it is not read
here yet (open).

**What a composed line needs to carry a name an edit or a pick can point at.** Half is there: every state-prose line
is known by its block, its pool and its variant's id, and its place by the mount's name. Missing: (1) the address
printed on the page and kept (for example `prose:<mount>`); (2) a store of the maker's choice by that address, a
pinned variant (which falls back to the draw where the town's state no longer allows it, which is R5 itself) or the
maker's own words; (3) the composer reading that store before it draws; (4) a stable id on every variant (some pools
fall back to a position). Lines outside the state prose have no key at all today.

## (M6) Rule R5 against the engine

READ, with (M2) as the run that shows it.

Can one step be run again alone with one pick changed, keeping every later pick that still fits? NOT TODAY, for five
reasons:

1. EVERY STEP RUNS: `runPipeline` has no skip, and the old partial re-run was retired as dead and faulty (its own
   comment).
2. PINS ARE WHOLE COLLECTIONS: `pipeline.js :: chooseOrPin` holds a record path (`npcs`, `institutions`, ...), never
   one person's attribute, and refuses a step pinned in part.
3. PICKS ARE NOT RECORDED: the record keeps the value, not the pool or the line, so "does the old pick still fit"
   cannot be asked of the record.
4. INSIDE A STEP, DRAWS RUN IN ORDER: config, resources, the institution walk and the history (61 draw places) draw
   one after another, so changing one pick moves every pick after it in that step.
5. STEPS ARE NOT PURE: they change shared objects in place, and some readings are taken before later passes change
   their inputs (the economy before the repair passes).

Step by step:

| Step | What stands in the way |
|---|---|
| settings, resources, crises | draws in order; their outputs feed everything |
| the institution walk and its passes | one draw a row in order (the worst case: (M2)); passes add and drop rows |
| economy, power | no draws, but path-dependent; "a pick" here is a held value, and the owner rules them never edited |
| the people | NEAREST TO R5: each person on a stream keyed by their id; coupled only by the town-wide sets of lines taken |
| history | 61 draws in order, events with no key |
| the coherence (ties, goals) | keyed by person, but a goal reads the ties and the rank; no "still fits" test other than drawing again |

WHAT R5 TAKES: every pick keyed by step, thing and slot (as the people and `rollFrom` already are); each pick kept
with its pool and line; a test per pool of whether a kept pick still fits, without drawing (the `needs` and
`excludes` of `drawDeclared` are a start); pins by thing and field. For A PERSON this is near: the person's own
attributes, in the order of (M5), each already on the person's own stream. For a town's roster or its history it is a
rebuild of the steps.

## (M7) The maker's words and hides across a rebuild

READ from the STATE of `lane/edit-mode-2026-12-17` (by `git show`; nothing merged): its section on the stored shapes.

- AN EDIT names its place by a PATH IN THE SAVED RECORD of 1 to 12 keys or positions, and a position may be a number:
  `["institutions", 3, "desc"]` is a legal address. No page builds these paths yet.
- A HIDE names a part by the veil's grammar (`src/domain/display/galleryVeil.js`): `tab:<tab>`, `card:<kind>:<id>`,
  `field:<kind>:<id>:<field>`, `class:<kind>:<field>`, and `block:<position>`. The ids are names or name slugs.

How the engine names things: a person `npc_<house>` (`_2` on a repeat, in roster order), `npc_seat`,
`npc_power_<power>`; old saves `npc_<n>` by count. Institutions and powers have NO stored id: they are known by name.
Ties, conflicts, repairs: no stable key.

| Change | An edit by path with a position | A hide, or an edit by id |
|---|---|---|
| add or remove an institution | BREAKS for every later position in `institutions`, `npcs`, `defenseProfile` lists | holds for other houses and their people; a house of the same name shifts the `_2` ids |
| add or remove a trade good | breaks for positions in the export and import lists | goods have no card kind; services hold |
| add or remove a crisis | breaks widely (a crisis brings roles, powers, tensions) | mostly holds; a renamed power or tension breaks |
| add or remove a person | breaks for `npcs` and `relationships` positions | holds for other people; ties re-keyed by names |
| a rename | holds (the position is unchanged) | BREAKS for houses and powers (their ids are names) |
| a rebuild from settings | breaks generally | holds only where the same name comes back ((M2): 424 of 492 people ids) |

PLAINLY: an edit addressed by position attaches to the wrong part after any change of (M2). R3 needs edits addressed
as hides are (`<kind>:<id>:<field>`), and ids that do not move: an id minted once and kept on institutions and powers
(none exists), and a person's id frozen on the card instead of made again from the house's name. A removed part's
words and hides must be marked as orphaned, not dropped silently and not re-attached by position.

THE EDIT KIT ADDRESSES BY POSITION TOO (READ on `lane/edit-kit-2026-12-18` at `9d16f66f96f9`):
`src/domain/editKit/partFields.js :: partPath(kind, index)` makes a list part's path from its index, as History's
tensions and events use it. Today that is safe, because no page adds or removes a part before canon; the town editor
would make it unsafe.

THE PATH SHAPE IS THE SERVER'S (migration 225, `_dossier_edits_guard`, on EDIT MODE 6's lane): it is not this seat's
to change. NAMED FOR THE CHAIR: before the town editor builds, the shape's positions should be ruled on.

## (M8) Canon

READ.

- CANON IS a save's `phase === 'canon'` or a `canonizedAt` stamp (`src/domain/campaign/canon.js :: isCanonSave`),
  written by `settlementSlice.js :: canonize` and taken back by `uncanonize`. `src/domain/canonStatus.js` is another
  thing: a mark on each part of who made it.
- AFTER CANON the simulation owns the town: the advance refuses a world not canonized
  (`campaignAdvanceSession.js`, `world_not_canonized`); events go on the timeline or wait for the advance; decrees
  apply at a tick and are reverted by tick; re-rolls, renames and the staff shell's edits are refused on the client.
  The words laid over (`applyUserEditAction`) and the Make Changes events are NOT refused at canon today.
- "BEFORE CANON ONLY" IS BEST ENFORCED in three places, in this order of worth: (1) ONE domain predicate
  (`isCanonSave`) that every writer of the town editor calls, at the one choke point its operations pass through;
  (2) the client's refusal, which has its words already (`refusalCanonLocked`); (3) the server, the only place that
  cannot be gone around: today the `settlements` update rule checks the owner and an active account, no canon and no
  tier (canon is checked on the server only for publishing, migrations 105 and 222, and in two command journals).
  A server rule is a migration: the owner's hand.

## (M9) Free and paid

READ, BY FILE AND LINE ONLY. No word changed.

- THE GATE OF TODAY'S EDITOR: `src/lib/viewerAuthority.js :: viewerCanAuthor` (line 75; `AUTHORING_TIERS` line 62),
  read as `canEdit` in `src/components/SettlementDetail.jsx` (line 233). The button: `settlementDetail/
  SettlementDetailActions.jsx` lines 37 to 54 (an unpaid maker sees the paid label, which opens the purchase dialog,
  held by `src/lib/launchGate.js :: purchasesOpen`). The same in `settlement/NextActionRail.jsx` lines 225 to 237 and
  `organic/editModeVerbs.jsx` lines 20 to 25. A lint holds the gate to one source:
  `tests/lint/premiumGateSingleSource.test.js`.
- THE STORE'S WRITERS CARRY NO TIER CHECK (`applyUserEditAction`, `queueEdit`, `applyEvent`): the gate is the page's.
- WHAT ELSE HANGS ON THE SAME GATE: Mark Canon and applying an event (`useNextActionRailHandlers.js` lines 111 and
  112); the cast and history re-rolls and the lifecycle controls (`OutputContainer.jsx` line 509); the Workbench
  (`dossier/SettlementWorkbenchMount.jsx`); a power's rename; Edit Names; the covert secrets
  (`new/tabs/UnaffiliatesSection.jsx` lines 109 and 110). A town editor for free makers must be cut out of this gate
  without opening the rest.
- THE NEW EDITOR'S GATE: `src/store/authSlice.js :: canEditSettlement` (line 938; `TIER_GATE` lines 86 to 88), shown
  by `src/config/tierFacts.js` lines 190 to 231.
- THE PRICING PAGE: no row names the editor (`src/copy/pricingPage.js` lines 143 to 153, from
  `src/config/entitlementLadder.js` lines 98 to 130; tier lines in `src/copy/en.js` lines 557 to 582 and 649 to 669).
- LINES THAT NAME THE EDITOR: `src/copy/en.js` line 1403; `SettlementDetailActions.jsx` lines 51 and 54;
  `NextActionRail.jsx` lines 228 to 232; `editModeVerbs.jsx` lines 23 and 24; `organic/DossierBar.jsx` line 132;
  `HowToUse.jsx` lines 293, 345 and 498; `src/copy/en.js` lines 1537, 1538 and 1751 to 1880 (the shell's words).
  Each is the owner's, as every word about money is.

## (M10) A plan in units

Sizes are builder turns of one seat, by this seat's estimate from the measure; a turn is one seat's sitting of the
size the program's seats have kept (a unit measured, built red first, pushed). Each unit is before canon only and
leaves the town copy untouched until "Save" ((R7)).

**FIRST, FOUR RULINGS, no code** (D1 RULED by the chair at 17:39 UTC: the maker's words are named by the part, never by a number in a list; built on Edit mode's branches, the chair's Z-8. D2 to D4 wait for the owner's order of the town editor; nothing of it is built before that order) (the chair's and the owner's; each a STOP of COMMON point 16 if a builder met it):

- D1, THE ADDRESS OF THE MAKER'S WORDS. Today both the server's shape (migration 225, `_dossier_edits_guard`, a path
  that may hold numbered positions) and the Edit kit's own `src/domain/editKit/partFields.js :: partPath(kind,
  index)` on `lane/edit-kit-2026-12-18` (for example a tension's words at its place in the list) address words by
  POSITION. After any add or remove of (M2), a word addressed so lands on the wrong part. R3 needs words addressed by
  the thing's id, as hides already are (`<kind>:<id>:<field>`). Cheapest while nothing is shipped (COMMON point 10:
  no stored data constrains a cure). A stored shape: the owner's.
- D2, IDS THAT DO NOT MOVE. Institutions and powers have no stored id; a person's id is made again from the house's
  name. An id minted once and kept on each house, power and person is a new stored shape: the owner's.
- D3, WHERE "BEFORE CANON ONLY" HOLDS: the domain predicate and the client's refusal (a seat's), and the server's
  update rule (a migration: the owner's).
- D4, THE FREE DOOR: the town editor cut out of `viewerCanAuthor` without opening the rest of what hangs on it ((M9)),
  and every word about money (the editor's paid label, the pricing page) the owner's.

**THE UNITS, the smallest first:**

| # | Unit | What it needs | What it risks | Turns |
|---|---|---|---|---|
| U1 | ADD AND REMOVE A PERSON, scoped. A short form (name, a role of this town, a house or none; NO field for looks, speech or a habit); the engine fills the rest on the person's own stream (`generateSingleNPC` keyed by the minted id) and draws their tie (`drawTies` with `sources`); a removal cleans the ties, the handler, the crisis cast and the two lines that name people in prose (the pressure line, the prominent tie). Shown before it is applied by the before-and-after view that exists (`regenerationDelta.js`). | path B as it is ((M2): 1 untouched person moved of 492, the floor); D1 for R3 | the town-wide sets of lines taken (a newcomer must read them, not reset them); prose that names a removed person | 3 |
| U2 | A PERSON'S PAGE: another option of the pool for each attribute the site prints, in the engine's order ((M5)), never the looks, the tell or the speech, each option filtered by what is above it, what is below kept where it still fits and dealt again where not, the list shown first ((R5)). | U1; field declarations for temperament, flaw, secret, presentation, hooks, goal, each with its pool and its "still fits" test (`drawDeclared`'s `needs` and `excludes` are a start) | the tests of fit are new code for each pool; a goal reads the ties | 4 |
| U3 | THE FIT OF A HOUSE, gathered: one predicate that draws nothing and answers fits, or does not fit and why ((R4)), from the guards spread through `assembleInstitutions.js` and its five passes; offering what the simulator may forge for the town's size, the inns, taverns and districts among them (X-47 binds names of places, not kinds of house: the chair's ruling of 18:04 UTC). Read-only; ships as the adding page's list. | nothing | a predicate that disagrees with the engine's own passes: held by a case that compares them on the census towns | 2 |
| U4 | ADD AND REMOVE A HOUSE, scoped: the row appended or taken out; its person by U1; the parts worked out from the roster (services, economy, defense, power) worked out again over the held roster with NO draw of the roster or the people; what the power change causes (a membership, a goal that named the power) listed and dealt again, nothing else ((R1)). | U1, U3, D1, D2 | the economy step draws (a good's chance) and its readings were taken before the repair passes ((M6) point 5): a re-derivation over a held roster may move figures the forge never had; the census of births must not move for an unedited town | 8 |
| U5 | ADD AND REMOVE A CRISIS, scoped: the crisis, the powers and roles it brings, its cast, its tensions; what no longer fits listed. A crisis brought by the town's state (a famine from its food) is listed with its reason and is not removable. | U4's re-derivation of power; D1 | a crisis touches goals and hooks of nearly everyone ((M2): 476 of 486 in path A); the line between caused and uncaused must be ruled per part | 6 |
| U6 | ADD AND REMOVE A TRADE GOOD: first one list of the town's goods with one writer and each good's source kept (the table, a resource, a chain, the route), then add and remove on it, the economy's figures following. | U4's re-derivation of the economy | today an export has several writers ((M2) point 3); the Compendium has no list of goods, so the adding page has nothing to reuse | 5 |
| U7 | ANOTHER OPTION FOR A COMPOSED LINE: the state prose's lines given a kept address and a store of the maker's pick, read before the draw ((M5), last part); its pick falls back to the draw where the town no longer allows it. | D1; the Edit kit's list of composed parts (its STATE lists them by tab; part by part is owed with each tab) | 861 pools; some pools carry no stable ids | 5 |
| U8 | THE PAGES: the (+) and the remove mark in Edit mode's column; the adding page as a sibling of the editing page; "Save", "Cancel" and the step undone; the list of what a change adds, changes and removes. | U1 to U6 as each lands; the Edit kit's editing page (`drawings/EDITING-PAGE.md`) | words: every new line drafted old beside new under the words rules and the style guide | 4 |

FIRST TO SHIP ALONE: U1 (a person added with full detail and ties, or removed, before canon), with U3 beside it as a
read-only list. Both stand without D2; U1's R3 waits on D1 only where a removed person carried the maker's words. Then
U2 (the person's page, which is the owner's second wish of 16:45 UTC and the nearest to R5), then U4, U5, U6 in the
order of how much each is read downstream, then U7 and U8 with them. ABOUT 37 TURNS IN ALL, before the four rulings
and before the owner's own hands (migrations, the pricing words).

THE ORDER, ARGUED: people first because the engine already keeps each person on their own stream and path B already
holds the rest of the town ((M2)); houses before crises because a crisis's powers and cast are worked out over the
houses; goods last of the three because they are read by little and need their own list first; composed lines apart,
because they touch no figure ((R6): a picked line that changes no figure is nearer to typed words than to a pick).

**WHAT THE COMPENDIUM AND THE EDIT KIT GIVE.** The Compendium's institution and crisis tabs
(`src/components/compendium/CatalogTabs.jsx`, `CatalogHubs.jsx`, `institutionSearchEntries.js`) read the engine's own
catalogues: an adding page can reuse their entries and search, filtered by U3's fit. There is no goods page to reuse.
The Edit kit gives the state of Edit mode, the marks' column with the eye and the quill, the editing page, the
bookmark's sections and the maker's words' rendering; the (+) and the remove mark belong in its column.

**THE THEME (R9).** Every page above can be drawn from the site's own parts: the adding page as a listing on the
paper divided by hairlines (no cards, by the style guide), the fit's reason as a plain line beside each entry, "Save"
as the one gold blot, "Cancel" sepia, a removal's confirm oxblood, the bookmark listing a person's sections. ONE PART
THE SITE DOES NOT HAVE, named: the list of what a change adds, changes and removes before it is applied ((R2)). The
nearest is the before-and-after card of a re-roll (`primitives/RegenerationDeltaCard.jsx`), which would need drawing
in the new look. The words rules bind its lines (no forecast of a wait, no reassurance, the fewest words).

**WHAT A SETTLEMENT NEVER SAYS** binds what the adding page may offer (Z-5 point 13 (e)); measured under (M3), last
part. In the plan: no form or list offers looks, speech or a habit (U1, U2; X-48 on the record beside X-47); U3
offers every kind of house the simulator may forge for the town's size, the inns, taverns and districts among them,
since X-47 binds the names of places and not the kinds of house (ruled 18:04 UTC); a pool opened for picking needs no
new list of words, since its options are the site's own lines (ruled 18:04 UTC); every control takes the site's
words.

**THE PAGES' SKETCH, under the site's rules.** One gold press a view ("Save"); every field keeps its label in place;
nothing shows only under the pointer (a pick's "what else this changes" is a line on the page, not a hint); no text
under 14 px on a desk or 12 px on a phone; no box with rounded corners and no shadow; every colour one of the house's
named colours. NAMES FOR CONTROLS (c, new words, old beside new for the owner's striking; there is no old):

| Control | New |
|---|---|
| the mark that adds a house, a crisis, a good or a person | (+), spoken "Add" |
| the mark that removes one | spoken "Remove" |
| the press that makes a person's line again | "Regenerate" |
| the main press | "Save" |
| the other | "Cancel" |

## FAULTS FOUND

None of the engine proven by this measure. Observed, and not faults by any rule this seat holds, each for the
builder of the unit that meets it:
- `_goodsToggles[<tier>_good_<name>] = false` does not take a good out of the town's exports when another writer
  (a resource, a chain, a route list) also brings it ((M2) point 3).
- A pinned run over a record whose person has no `institution` key writes `institution: null` (one person of 492,
  the floor of the controls).
- `src/domain/events/mutateEntities.js :: addInstitution` (READ) appends a house with no person, services or goods:
  the Make Changes event "add institution" does not carry the house's consequence.

## (M11) What becomes of a hide when its thing changes today

(M11) measured; its results are with the chair.
