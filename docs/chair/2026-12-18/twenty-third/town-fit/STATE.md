# TOWN FIT: STATE (TOWN FIT 1, then TOWN FIT 2, then TOWN FIT 3, then TOWN FIT 4)

Seat now: TOWN FIT 4, seated at about 00:29 UTC on 2026-12-19 from the tip `095f4e3327dee41da7cdf85eedd9781162e16250`
(TOWN FIT 3's close), by START-SUCCESSOR.txt (sha256 `53f5e946...47f2`, matched); TOWN FIT 1's start file binds it.
Seat before it: TOWN FIT 3, seated at about 23:22 UTC on 2026-12-18 from the tip `26ec615c2ef0e71910ff261e00573875a3999fc0`
(TOWN FIT 2's close), by START-SUCCESSOR.txt (sha256 `53f5e946...47f2`, matched); TOWN FIT 1's start file binds it.
Seat before it: TOWN FIT 2, seated at about 21:35 UTC on 2026-12-18 from the tip `a387a07eed32c0cb201cf1f2f6c638045d51a3dd`
(TOWN FIT 1's close), by START-SUCCESSOR.txt (sha256 `53f5e946...47f2`, matched); TOWN FIT 1's start file binds it.
Seat before: TOWN FIT 1, a builder of the twenty-third chair (session of the chair: session_01FE9mEubYxA8vXKc7fexbKy).
Branch: `lane/town-fit-2026-12-18`, made at `6a69553748aaf114db7a1b3745195acfa27b1fc9` (AMEND 1's close, the twelfth
merge with the measure). Start file: `docs/chair/2026-12-18/twenty-third/prompts/START-TOWN-FIT-1.txt` on the chair's
record (sha256 `5f8a4c9d69ffd2adf4e82cc1c7235fd278f1d4f81a6b87ff96db9579d385943a`, matched at seating).

## WHAT IS BUILT

| Unit | State | Push |
|---|---|---|
| (F0) the measure | sent to the chair by message before 19:35 UTC; it does not end the turn | none (message only) |
| (F1) the fit | built, cases green, plants shown | `2af192808fca` |
| (F2) the sizes | built, cases green, plants shown | `2af192808fca` |
| (F3) what it would take in | built, cases green, plants shown | `2af192808fca` |
| (F1) the mark of the forge's own refusal (the chair's ruling of 19:39 UTC) | built, case green, plants shown | `6cfc7a8a1` |
| (F4) the Compendium's size line, people line and filter, and the sentences' file (the chair's ruling of 20:19 UTC) | built, cases green, plants shown, pictures taken | `1372cef3e` |
| (F4) the warning and its hard form, by one allow row of the style law (the chair's ruling of 20:45 UTC) | built, cases green, plants shown | this push |
| (F5) the list a maker picks from | built, cases green, plants shown | `a387a07ee` (with the two retaken pictures) |
| (F6) the crises a maker picks from (TOWN FIT 2) | built, cases green, plants shown, words drafted for the chair | `1ffa66977` |
| (F7) the trade goods: A MEASURE FIRST | MEASURED: `MEASURE-F7.md` beside this file, with `scripts/f7-attr.mjs` and `scripts/f7-rerun.mjs`; RULED by the chair at 22:27 UTC | `8c5617567` |
| (F6) the crisis's warning and one sentence, as ruled at 22:06 UTC | built, cases green, plants shown | `d0df374f9` |
| (F7) (a) `tradeGoodsHeld`, (b) `goodFit` as an export, (c) `goodChoices`, and the words drafted | built, cases green, plants shown | `697540744` |
| (F7) the goods' words as RULED at 22:55 UTC ("exports"), and (d) the fit as an IMPORT with its words drafted | built, cases green, plants shown | `e7a744a24` |
| (F7) (d) RULED at 23:11 UTC as built; the import's words as ruled and the import's warning, with its one key on the allow row | built, cases green, plants shown | this push |
| THE KINDS TO COME: A MEASURE (the chair's point 3 of 23:11 UTC; its four points of 23:21 UTC) | MEASURED (TOWN FIT 3): `MEASURE-KINDS.md` beside this file, with `scripts/kinds-lib.mjs`, `k-crisis.mjs`, `k-steps.mjs`, `k-people.mjs`, `k-readers.mjs`, `k-goods.mjs`; the answers sent to the chair by message; nothing under `src` changed | `148f2aa41` |
| UNIT B, the Compendium's bookmark, then the row goes (the chair's order of 23:41 UTC) | BUILT (TOWN FIT 3) at `095f4e3327dee41da7cdf85eedd9781162e16250`, then TAKEN BACK on the owner's word (unit R below); its pictures stand under `pictures/bookmark/`, marked as taken back | `095f4e332` |
| UNIT R, unit B taken back (the chair's word of 00:28 UTC on 2026-12-19) | BUILT (TOWN FIT 4): the six files under `src/` and `tests/` equal to `f37b2ccad`; cases green; stands by the chair's word of 01:30 UTC | `9da5d5352` |
| UNIT F, the folds' triangle (the chair's order of 23:41 UTC, as its word of 00:28 UTC on 2026-12-19 keeps it) | BUILT (TOWN FIT 4): red first, plants shown, pictures under `pictures/folds/`; the census sent by message; RECEIVED by the chair at 01:30 UTC, both choices standing | `4033023e3` |
| TOWN FIT 4's close | STATE and the RESUME PLAN; nothing owed | this push |

## THE FUNCTIONS, IN PLAIN WORDS (for the pages' builder and the institutions' builder)

All three live in `src/domain/townEdit/`. None draws, none changes the town it is handed. A "town" is a saved town
record as the forge writes it: `tier`, `population`, `config` (the resolved settings: `tradeRouteAccess`,
`terrainType`, `nearbyResources`, `nearbyResourcesNative`, `magicExists`, `priorityMagic`, `contentProfile`,
`contentBoundaries`, `threat` or `monsterThreat`) and `institutions` (each with its `name`).

### `institutionSizes.js` (F2)

- `institutionSizes(name)` gives `{ name, smallest, largest, sizes, population }` for a catalogue name, or `null`.
  `smallest` is the smallest size at which the simulator offers it; `largest` the largest size at which the catalogue
  lists it (the owner's "suggested ceiling"); `sizes` every size whose block lists it, smallest first (the catalogue has
  no gaps: measured, 0 of 282 names); `population` the population the row at the smallest size asks for, or `null`.
- `allInstitutionSizes()` gives every catalogue name's sizes, in catalogue order (282).
- `sizeSteps(name, townSize)` gives how many sizes the institution stands above (positive) or below (negative) a town
  size; `0` where the catalogue lists it at that size; `null` for an unknown name or size.

### `institutionFit.js` (F1)

- `institutionFit(town, name)` gives `{ name, fits, reasons, sizeSteps }`. `fits` is true when the simulator could have
  seated that institution in that town by its rules; `reasons` lists EVERY reason it could not, each `{ code, ...facts }`;
  `sizeSteps` as above (the weight's builder reads it). A chance is never a reason. A third argument (a source of
  chance) is accepted and never asked.
- `FIT_REASON_CODES`, the codes in the order a fit lists them, with their facts:

| Code | Facts | The simulator's rule (file) |
|---|---|---|
| `not-in-catalogue` | | the name is no catalogue row |
| `size-above` | `townSize, smallest, largest, steps` | the town's size block does not list it (`assembleInstitutions.js` 426) |
| `size-below` | the same | the same; waived where the threat's defence repair may seat it from a smaller block (`coherenceRepairPass.js` 95, `threatDefensePolicy.js`) |
| `population` | `population, needs` | the row's population floor (`institutionalCatalog.js :: institutionRowGuardsPass`); waived where a house of the town requires it, as the dependency repair seats it (`spatialData.js :: GATE_FEATURES`) |
| `needs-institution` | `anyOf` | the row's prerequisite (`requiresAny`) |
| `route-needed` | `route, anyOf, terrain, orTerrain` | `tradeRouteRequired` unless `terrainAccess` holds; waived for the docks and the harbour master where the town holds an airship dock (`cascadePass.js`) |
| `route-forbidden` | `route` | `forbiddenTradeRoutes` |
| `terrain-needed` | `terrain, anyOf` | `terrainRequired` |
| `resource-forbidden` | `resources` | `forbiddenResources` against the native nearby resources |
| `excluded-by` | `institutions` | `exclusionConditions` |
| `group-seat-held` | `group, holder` | one seat a group (`exclusiveGroup`), unless the row coexists (`exclusiveGroupCoexists`) |
| `magic-absent` | `forgeRefuses: true` | the world's law: no working magic (`generationContext.js :: allowsInstitution`); THE FORCE DOES NOT STEP OVER IT |
| `sea-needed` | `forgeRefuses: true, route, terrain` | the world's law: a shipyard, a major port or a navy off the sea; THE FORCE DOES NOT STEP OVER IT |
| `theme` | `profile` | the theme profile (the content boundaries); the force steps over it |
| `never-offered` | `cause` (`route`, `magic-level`, `settings`), `route, magic` | the row's chance is nought by the town's settings (`institutionProbability.js` 190 to 217, 342), asked of `getBaseChance` itself |
| `land-withholds` | `terrain, route` | `landWithholding.js :: landWithholdsHouse` |
| `deposit-withholds` | | `supply/depositWithholding.js :: depositWithholdsHouse` |
| `planar-needs-circle` | | planar traders and the planar embassy need a teleportation circle (`isolationGenerator.js :: cullPlanarWithoutCircle`) |
| `absorbed-by` | `larger` | the town holds its larger form (`institutionLadders.js :: institutionLadderEvicts`) |

- `forgeRefuses: true` stands on those two reasons alone (RULED by the chair, 19:39 UTC): nothing is refused in the town
  editor, but the forge's own force does not step over these two, so the page warns hardest there. The forge's
  refusal itself is untouched.
- `townFacts(town)` gives the facts the fit reads, gathered once.

RULES NOT ANSWERED (the institution FITS where only these would refuse it; each needs the forge's state, not the saved
town): the staple's withdrawal of a mill or the Bakers (`assembleInstitutions.js` 1014; the Bakers' half is a chance);
the isolation step's stripping of trade houses in an isolated town that needs magic for its trade; the structural
validator's access and dependency repair (a dependency is added by the repair where it can be); the maker's own toggles
and the category switches of the town's settings; the density factor, which only lowers a chance.

### `institutionAbsorbs.js` (F3)

- `institutionAbsorbs(town, name)` gives `{ name, takesIn, takenInBy }`: `takesIn` the institutions of the town it
  would absorb as the larger form of the same ladder; `takenInBy` the institutions of the town that would absorb it.
  Each entry is `{ name, protected }`; `protected` is true for a house the forge shields from the absorbing step
  (required, forced, a maker's own, locked or pinned: `generationOwnership.js :: isProtectedGenerationEntity`). Read
  from the one ladder question both absorbing steps answer (`institutionLadders.js :: institutionLadderEvicts`: the
  upgrade chains and the subsumption rules).

### `institutionChoices.js` (F5)

- `institutionChoices(town, { size, search })` gives `{ count, groups }`: every catalogue institution the town does not
  hold, NOTHING LEFT OUT FOR NOT FITTING, grouped as the Compendium groups them (`groups[]` of `{ category, rows }`, the
  classes and the rows in the page's order). Each row: `{ name, category, required, desc, facts, sizes, fit, absorbs }`:
  `facts` as the page prints them (`domain/compendium/institutionFacts.js`), `sizes` from `institutionSizes`, `fit` from
  `institutionFit`, `absorbs` from `institutionAbsorbs`. `size` is the page's size filter (absent or null: all sizes);
  `search` the page's search. The words of a row come from `src/copy/townFit.js` (above).
- THE PAGE'S RULE FOLLOWED: what the Compendium's page does not show is not offered: the page shows every distinct
  catalogue name, the first placement winning (`src/components/compendium/CatalogTabs.jsx` lines 440 to 445, the
  `all` memo of `InstitutionsTab`); so does this list, nothing more filtered out.
- THE SEARCH is the page's FIRST match (the name, the printed name, the text, the class, a tag; CatalogTabs.jsx, the
  `filtered` memo). The page then narrows by the card's printed text (`printedCardText`), which lives in the
  component; that second narrowing is not repeated here (CHOICES, below).

## (F6) THE CRISES A MAKER PICKS FROM (TOWN FIT 2), IN PLAIN WORDS

Two new files in `src/domain/townEdit/`, named for the crisis. None draws, none changes the town it is handed, nothing
of the simulator changed (H4: no file under `src/generators/` or `src/data/` changes; no export added). A "town" is a
saved town record: `tier`, `population`, `config` (`tradeRouteAccess`, `contentProfile`, `contentBoundaries`,
`intendedStressTypes`, `selectedStressesRandom`, `selectedStresses`, `stressorEdits`) and `stress` (null, one entry or a
list; each entry `{ type, ... }`, `source: 'forced'` on one the maker chose).

### `crisisFit.js`

- `crisisFit(town, type)` gives `{ type, fits, reasons }` for a crisis's key in `STRESS_TYPE_MAP` (15 keys). `fits` is
  true when the simulator could have given that town that crisis by its rules; `reasons` lists EVERY reason it could
  not, each `{ code, ...facts }`. A third argument (a source of chance) is accepted and never asked.
- `CRISIS_REASON_CODES`, in the order a fit lists them:

| Code | Facts | The simulator's rule (file) |
|---|---|---|
| `not-in-catalogue` | | the key is no row of `STRESS_TYPE_MAP` |
| `already-held` | | the town has it (`resolveStress.js`: one entry a kind) |
| `needs-size` | `townSize, needs` | the one gate of size, `requiresTier` (`stressGenerator.js :: generateStress`, mode 3); one crisis of 15 carries it, at "town" |
| `settings-chose` | `chosen` | crises chosen in the settings: the roll is not made (`generateStress` modes 0 to 2); an isolated thorp's or hamlet's famine still joins |
| `count-full` | `held, most` | the roll gives two at most (mode 3, `slice(0, 2)`); the maker's own are not counted; the isolation's famine joins beyond |
| `theme` | `profile, topics` | the theme profile on a drawn entry (`resolveStress.js`, `generationContentProfile.js :: allowsGeneratedContent`), refused only where every way its summary can fall is refused (the wartime's summary turns on a draw) |

- NO REASON IS `forgeRefuses`: the forge's own force steps over every one of them (a chosen crisis skips the gate of
  size, the count and the theme profile, and the confirm pass never drops it).
- NOT A REASON, BEING A CHANCE: the confirm pass (`stressConfirmPass.js`) keeps a drawn crisis with a chance of at least
  0.4 whatever houses the town holds, so it never refuses a crisis by rule. NO CRISIS'S CHANCE IS NOUGHT for any town
  (`buildStressContext`: every base above nought, every multiplier above nought), so there is no "never offered".
- `crisesHeld(town)` gives, for each crisis the town has, `{ type, inCatalogue, forced, returns }`. `forced` is true for
  one the maker chose (in the settings or by an event). `returns` says what would bring it back if it were removed and
  the town forged again (empty: nothing of the town's own); `CRISIS_RETURN_CODES`:

| Code | Facts | What brings it back (file) |
|---|---|---|
| `chosen-in-settings` | | the settings name it (`intendedStressTypes`, or the chosen list with the random switch off) |
| `authored-event` | | an event added it (`config.stressorEdits.added`, re-applied by `resolveStress.js`) |
| `brought-by-isolation` | `townSize, route, byDraw: true` | a famine of an isolated thorp or hamlet: the isolation step adds one BY A DRAW, 35 in 100 (`isolationGenerator.js :: applySubsistenceMode`); the same seed forged again draws the same |

- `crisisTownFacts(town)` gives the facts both read, gathered once.

### `crisisChoices.js`

- `crisisChoices(town, { search })` gives `{ count, rows }`: every crisis of the catalogue the town does not have,
  NOTHING LEFT OUT FOR NOT FITTING, in the Compendium's order. Each row `{ type, label, note, hook, fit }`: `label`,
  `note` (the `viabilityNote`) and `hook` (the `crisisHook`, which the page prints after "At the table: ") as the page
  prints them; `fit` from `crisisFit`. THE PAGE'S RULE FOLLOWED: the Compendium's crisis page shows every row of the
  map in its order (`src/components/compendium/CatalogTabs.jsx :: StressTab`, `Object.values(STRESS_TYPE_MAP)`), and
  its search keeps a row whose name, note or line at the table holds the typed words; so does this list (the words
  trimmed and case folded).

### WHICH FUNCTION ANSWERS WHICH QUESTION (for the kinds' builders, the door's `left` and `kind_failed` beside them)

| The question | The function |
|---|---|
| Which crises can this town be given, and why not each one? (the adding page's list) | `crisisChoices(town, { search })` |
| Could the simulator have given this town this crisis, and if not, every reason? | `crisisFit(town, type)` |
| Which crises does the town have, which did the maker choose, and what would bring each back after a removal? | `crisesHeld(town)` |
| The sentence a maker reads for a reason, or for what brings a crisis back | `src/copy/townFit.js :: crisisReasonSentence(reason, ctx)`, `crisisReturnSentence(ret, ctx)`, with `ctx = { townName, townSize, population, crisis }` |

What these functions do NOT answer, by the chair's word of 21:38 UTC: what a crisis does to an institution (siege, cut
off from trade, plague, occupation): the weight's function reads those four states on its own lane, and nothing here
reads them a second time.

### (F6)'s cases, each red first, with plants

Red first on the base: `tests/domain/townEdit/crisisFit.test.js` and `tests/copy/townFitCrisis.test.js`, run in a
scratch worktree at `a387a07ee`, fail to load ("Cannot find module '../../../src/domain/townEdit/crisisFit.js'"):
`Test Files 2 failed (2)`. Green now: 48 and 12 cases.

- H2 over the 14 towns of AMEND 1's scripts, one town of each size, and twelve forged towns that hold crises (seeds
  `scan-<i>` of a scratch scan, two of them with two crises, one the isolated thorp's famine, one the gated crisis under
  the grim profile): every crisis not chosen by the maker fits the town without it (at least 14 asked). Also run by a
  scratch script over 300 forged towns: 97 crises held, 0 misfits.
- H1: a deep-frozen forged town; every crisis asked of `crisisFit`, then `crisesHeld` and `crisisChoices`; a source of
  chance that throws and `Math.random` made to throw: nothing asked, the record equal after.
- H3: a village with two crises is offered the other 13, every one a misfit with its reasons; each row's facts equal the
  catalogue's and its fit equals `crisisFit`; the search as the page's.
- Every reason code and every return code on a town built for it; the order of the codes.

| Plant | File | Result | sha256 before = after |
|---|---|---|---|
| the fit asks `Math.random` | crisisFit.js | 1 red (H1) | `2650af4b14ac` equal |
| the held list asks `Math.random` | crisisFit.js | 1 red (H1) | equal |
| a chance made a reason (a low base chance as a reason) | crisisFit.js | 22 red (H2 and more) | equal |
| the count forgets the isolation's famine | crisisFit.js | 1 red | equal |
| the settings forget the isolation's famine | crisisFit.js | 1 red | equal |
| the isolation's return removed | crisisFit.js | 2 red | equal |
| the list asks `Math.random` | crisisChoices.js | 1 red (H1) | `1b807e3d9eed` equal |
| a misfit left out (H3) | crisisChoices.js | 2 red | equal |
| a doubled space in a sentence | copy/townFit.js | 2 red | `c472ba51cda5` equal |

The style law's walker case reds by the one standing case it red before (the dead key of `src/copy/en.js`), no more;
the strict-domain gate holds at its ceiling (1113 of 1113); the linter is clean on the five files.

### (F6) THE WORDS DRAFTED, OLD BESIDE NEW (there is no old; each for the chair, none final)

| Code | Drafted sentence |
|---|---|
| `already-held` | "Eastwick already faces this crisis." |
| `needs-size` | "Needs a town or larger. Eastwick is a village of 640." |
| `settings-chose` | "Eastwick's crises were chosen when it was forged." (RULED by the chair, 22:06 UTC; the draft was "Eastwick was forged with its crises chosen.") |
| `count-full` | "Eastwick already has two crises, the most a settlement is forged with." |
| `theme` | "Outside Eastwick's themes." (the institutions' sentence, as ruled) |
| `not-in-catalogue` | "This crisis is not in the Compendium." |
| `chosen-in-settings` | "Chosen in Eastwick's settings." |
| `authored-event` | "Added by an event." |
| `brought-by-isolation` | "An isolated hamlet can fall into famine." |

THE WORDS STAND AS DRAFTED, for the owner's reading on the built page, with the one change above (the chair, 22:06 UTC).
THE CRISIS'S WARNING, BUILT on the chair's word of 22:06 UTC: "You can add it anyway. The simulator would not bring this
crisis here, so parts of {town} may stop adding up." (`FORCE_WARNING.forceWarningCrisis`, filled by
`crisisForceWarning(townName)` in `src/copy/townFit.js`; no hard form, since the forge's force refuses no crisis). Its key
joins the style law's allow row (`scripts/lib/style-law-scan.mjs`), GRANTED FOR THE MERGER; the baseline is not
re-recorded; the walker's case names three keys. PLANTS: the key off the row reds the ratchet and the row's case (beside
the standing dead-key red), sha256 `297af9c657a7` equal after; the warning's words moved red its case, `202d50a0920c`
equal after.

### (F6) FINDS (the chair, 22:06 UTC: both stand; IN PLAIN WORDS FOR THE BUILDER OF THE CRISES' KINDS)

FOR THAT BUILDER: when a maker removes a famine in the editor, it stays gone; nothing in the town brings it back while the
town is edited. What `crisesHeld(town)` lists under `returns` is what a NEW FORGE of the town would do (the settings, an
event, or the isolation's draw); the page says that, and the kind does not re-add anything. And no crisis is ever taken
away by the town's houses for certain, so a crisis the maker adds is never refused by them.

- A FAMINE IS NOT BROUGHT BY THE TOWN'S FOOD. The food record's band reads "famine" only because the crisis is there
  (`src/data/bandLadders.js :: foodSecurityBandKeyOf`, line 87, `if (stressFamine) return 'famine'`); a food gap alone
  reads "deficit" at worst. The one step of the town's own state that adds a crisis is the isolation step, and BY A DRAW
  (35 in 100, an isolated thorp or hamlet). AMEND 1's famine that "came back" ((M2) point 4) came back because the same
  seed was forged again and drew the same. In the town editor, where nothing is forged again, a removed famine does
  not come back; `returns` says what WOULD bring it back on a new forge.
- THE CONFIRM PASS NEVER REFUSES BY RULE: its keeping chance has a floor of 0.4.

### (F6) CHOICES MADE, FOR STRIKING

6. `count-full` and `settings-chose` are reasons: both are rules of the roll that need no draw. The count does not apply
   where the settings chose (that reason says it).
7. `theme` is refused only where every way the summary can fall is refused (the wartime's two summaries).
8. `crisesHeld` lists what brings a crisis back rather than "removable or not": nothing is excluded, so the page's
   builder decides what to say; `brought-by-isolation` carries `byDraw: true`.
9. The search of the list folds case and trims the typed words, as (F5) does; the page's own filter reads the words as
   the hub hands them.

## (F7) THE TRADE GOODS (TOWN FIT 2), IN PLAIN WORDS (the chair's ruling of 22:27 UTC on 2026-12-18)

The measure is `MEASURE-F7.md` beside this file. RULED: the universe is the 248 labels of the land and the chains,
grouped by the chain's need as the flow cards group them; (a), (b), (c) built; (d), the fit as an IMPORT, is the next
unit. Two new files in `src/domain/townEdit/`; none draws, none changes the town, no file of the simulator changes.

### `goodFit.js`

- `goodsUniverse()` gives the 248 goods, each `{ label, group, groupLabel, chains, resources }`: `chains` the chains that
  make it (`{ chainId, label, need, houses, resource }`, as the flow card prints them), `resources` the land's resources
  that give it. A good is placed in the need of the first chain that makes it; a good of the land alone, in the need of
  the first chain that takes its resource, else with the raw materials. The groups come in `SUPPLY_CHAIN_NEEDS` order.
- `goodFit(town, label)` gives `{ label, fits, reasons, facts }` for a good AS AN EXPORT. It asks the simulator's own
  draw-free writer (`computeActiveChains.js :: deriveExportsFromChains`) again on the saved record, one source at a
  time (each resource of the good alone, each chain alone), so that the cap of twelve never hides the answer; and the
  house demand (`finishedGoodsDemand.js`, draw-free). It reads no state of the town a second time.
- `GOOD_REASON_CODES` (each STOPS the good by the simulator's rule): `not-in-universe`, `already-held`,
  `isolated-small` (`townSize`: an isolated thorp, hamlet or village sends nothing), `under-siege` (off the sea nothing
  leaves), `theme` (the world's law and the theme profile, as the writer asks them), `no-resource` (`resources`),
  `resource-spent` (`resources`), `no-house-digs` (`resource`: the resource sends nothing here and would with every
  house), `no-house-finishes` (`resource` or `chain`: other goods of it go, this one wants a house), `eats-what-it-grows`
  (the food record holds it back), `chain-not-at-work` (`chains`), `chain-sends-two` (`chain`: a chain sends its first
  two outputs).
- `GOOD_FACT_CODES` (NEVER stop the good): `cap` (`count, most`: the simulator already writes twelve here), `folded`
  (`under`: the town already sends out another label of the same catalogue good, under which this one is counted),
  `by-sea-only` (`most: 3`, a siege on a coast), `occupied` (`most: 5`).
- `goodChoices(town, { search, group })` gives `{ count, groups }`: every good of the universe the town does not send
  out, NOTHING LEFT OUT FOR NOT FITTING, each row the universe's entry with its `fit`. `group` one need's key; `search`
  the good, a chain, a house or a resource holding the typed words (trimmed, case folded).
- `exportWriterInputs(town)` gives what the writer read, from the record (`resolveNativeEconomicInputs`,
  `resolveGenerationWorldLaw`, the record's chains and food record).

### `tradeGoodsHeld.js`

- `tradeGoodsHeld(town)` gives `{ exports, imports }`, each the record's own list in its order, each good `{ label,
  sources }`, every source the record shows, the first the one a page names. A source is matched by its words or by
  its catalogue good (the folding read backwards). A good with no source found is returned with `['unknown']`, never
  dropped. `EXPORT_SOURCES`: `maker`, `transit`, `land`, `chain`, `service`, `military`, `house-demand`, `unknown`.
  `IMPORT_SOURCES`: `maker`, `necessity`, `missing-resource`, `feeder-line`, `powers-want`, `house-demand`,
  `house-input` (a house whose material is brought in, `houseKinds.js :: IMPORT_WORD`), `spent-land`, `size-lines`,
  `unknown`. On the fourteen towns: 236 goods, none unknown (exports: land 56, chain 28, service 37, house demand 2;
  imports: missing resource 35, feeder line 23, necessity 14, house demand 13, powers' wants 13, spent land 7, house
  input 7, size lines 1).

### FOR THE BUILDER OF THE GOODS' KINDS, IN PLAIN WORDS (the chair's point 3, binding)

THE CAP AND THE FOLDING ARE FACTS, NOT REFUSALS. THE MAKER'S ADDED GOOD ALWAYS STANDS. The cap of twelve is the
simulator's rule for what IT writes; a good the maker adds through the editor is kept beyond it and marked as the
maker's, as a forced institution is. Where the folding would count the good under another label of the same good the
town already sends out, the page says so; the add still stands. `goodFit` names both as `facts`, never as `reasons`.

### WHICH FUNCTION ANSWERS WHICH QUESTION (goods)

| The question | The function |
|---|---|
| Which goods can this town be given to send out, and why not each one? (the adding page's list) | `goodChoices(town, { search, group })` |
| Could the simulator send this good out from this town, and if not, every reason; what facts stand beside an add? | `goodFit(town, label)` |
| What does the town send out and bring in, and where does each come from? | `tradeGoodsHeld(town)` |
| Could the simulator bring this good in, and if not, why? | `importFit(town, label)` |
| The words | `src/copy/townFit.js :: goodReasonSentence`, `goodFactSentence`, `goodForceWarning`, `importReasonSentence`, `importFactSentence` |

### (F7)'s cases, each red first, with plants

Red first: `tests/domain/townEdit/goodFit.test.js` and `tests/copy/townFitGoods.test.js` run in a scratch worktree at
`d0df374f9` fail to load ("Cannot find module '../../../src/domain/townEdit/goodFit.js'"): `Test Files 2 failed (2)`.
Green now: 13 and 20. The universe pinned against the two sources (248, eleven groups in order); H2 over the fourteen
towns (86 exports from the land or a chain, each fits the town without it); H1 (a deep-frozen town; chance and
`Math.random` made to throw); H3 (every good not held is offered, misfits with reasons); every good the towns hold has a
source; each reason and fact on a town that shows it; the cap and the folding never stop a good.

| Plant | File | Result | sha256 before = after |
|---|---|---|---|
| the fit asks `Math.random` | goodFit.js | 1 red (H1) | `f25aebfbfd81` equal |
| the cap made a reason | goodFit.js | 3 red | equal |
| the folding made a reason | goodFit.js | 2 red | equal |
| a misfit left out (H3) | goodFit.js | 4 red | equal |
| the house demand forgotten | goodFit.js | 1 red (H2) | equal |
| no house digs folded into finishes | goodFit.js | 1 red | equal |
| the held list asks `Math.random` | tradeGoodsHeld.js | 1 red (H1) | `17057e4cc7aa` equal |
| the house input source removed | tradeGoodsHeld.js | 1 red | equal |
| an unknown good given no source | tradeGoodsHeld.js | 1 red | equal |
| the warning's words moved | copy/townFit.js | 1 red | `ac1b4e016cc4` equal |
| the two keys off the allow row | style-law-scan.mjs | 3 red (the ratchet, the row's case, the standing dead-key red) | `e75e81ea8cd1` equal |

The strict-domain gate holds at its ceiling; the linter is clean on every file touched.

### (F7) THE WORDS, RULED BY THE CHAIR AT 22:55 UTC (one rule: the Economics tab says "Exports" and "Imports", so a trade good's sentence says "exports" or "imports")

| Code | Ruled sentence | My draft, struck |
|---|---|---|
| `not-in-universe` | "No trade produces this." | "No trade makes this good." |
| `already-held` | "Eastwick already exports it." | "Eastwick already sends it out." |
| `isolated-small`, `under-siege`, `theme`, `no-resource`, `resource-spent`, `no-house-digs`, `eats-what-it-grows`, `chain-not-at-work` | as drafted | |
| `no-house-finishes` | "No institution in Eastwick makes it." | "... finishes it." |
| `chain-sends-two` | "Its trade in Eastwick exports two goods, and this is not one of them." | "... sends out two goods, ..." |
| fact `folded` | "Counted under Grain surplus, which Eastwick already exports." | "... already sends out." |
| fact `by-sea-only` | "Under siege, Eastwick exports at most three goods, by sea." | "... sends out three goods by sea at most." |
| fact `occupied` | "Under occupation, Eastwick exports at most five goods, taxed." | "... sends out five goods at most, taxed." |
| fact `cap` | "Eastwick already exports twelve goods, the most the simulator writes." | (as built) |
| the warning | "You can add it anyway. The simulator would not export this from here, so parts of Eastwick may stop adding up." | "... send this out ..." (the chair's own form of 22:27) |

### (F7) (d) THE FIT AS AN IMPORT, IN PLAIN WORDS (`importFit.js`)

- READ FOR A DRAW FIRST: the powers' wants (`demandProfile.js :: computeDemandImports`) draw nothing; nor do
  `deriveImportsFromChains`, the spent land's words and a house's demand. ONE IMPORT WRITER TAKES A CHANCE:
  `resourceGenerator.js :: importsBroughtAtBirth`, which, where a ground of a house's material is spent, buys the input or
  not by the seed's pick (`boughtAtBirth`, its branches (1a) and (2)). A CHANCE IS NOT A REASON: a good that writer may
  bring fits, with the fact `by-chance`.
- `importFit(town, label)` gives `{ label, fits, reasons, facts }`. `IMPORT_REASON_CODES`: `already-held` (the same
  words), `no-trade` (`townSize`: an isolated thorp, hamlet or village without magic's trade brings nothing in),
  `theme`, `not-asked` (no draw-free writer of the town asks for it and the chance writer could not). `IMPORT_FACT_CODES`:
  `folded` (`under`: another label of the same catalogue good the town imports), `by-chance`.
- NO CAP IS NAMED FOR IMPORTS: the import list has no firm ceiling (the chain writer cuts its own list at ten, the
  powers' wants cut at ten when they append, but the spent land and a house's demand join after; measured up to fourteen
  on the fourteen towns).
- H2: all 113 imports of the fourteen towns fit the town without them (20 of them by chance). Red first: the case files
  fail to load at `697540744`. PLANTS (each sha256 equal after): `Math.random` asked (1 red, `14f862a5d650`); the chance
  made a reason (2 red); the powers' wants forgotten (1 red); the folding made a reason (1 red); an import sentence's
  stop dropped (2 red, `cc10efc943b6`).

RULED BY THE CHAIR AT 23:11 UTC: (d) stands as built (the chance is not a reason; no cap for imports); the words as
drafted but `no-trade`; and an import's warning, its key `forceWarningImport` the ONE more key on the style law's allow
row, FOR THE MERGER. PLANTS: the key off the row reds the ratchet and the row's case (`643cbca68699` equal after); the
warning's words moved red its case (`f149dd9fbc83` equal after).

| Code | Ruled sentence |
|---|---|
| `already-held` | "Eastwick already imports it." |
| `no-trade` | "Eastwick is an isolated hamlet: it imports nothing." (my draft "... nothing comes in.", struck) |
| `theme` | "Outside Eastwick's themes." |
| `not-asked` | "Nothing in Eastwick needs it." |
| fact `folded` | "Counted under Grain, which Eastwick already imports." |
| fact `by-chance` | "One of Eastwick's institutions may import it." |
| the warning | "You can add it anyway. The simulator would not import this here, so parts of Eastwick may stop adding up." (`importForceWarning`) |

The warning and the cap name "the simulator": their two keys (`forceWarningGood`, `goodCapFull` of `FORCE_WARNING`) join
the style law's allow row, FOR THE MERGER; the baseline is not re-recorded; the walker's case names five keys.

### TO FIX AFTERWARDS: TWO ROWS FOR THE OWNER (the chair's point 5; changed by nobody now; both cures move births)

- (a) A GOOD THE MAKER FORCES AT THE FORGE CAN VANISH. The forge pushes a forced good onto the exports, and the cap of
  twelve (`deriveExportsFromChains`, its last line) or the goods catalogue's folding can then drop it: in AMEND 1's
  measure the force took in 6 towns of 14.
- (b) THE GOODS TABLE IS ASKED WITH A DRAW AND WRITES NO EXPORT. `GOODS_MODIFIERS_BY_TIER` (57 goods) is drawn in
  `tradeGoods.js :: getGoodsModifiers`; its answer feeds the income lines and a list that `economicState.js` line 764
  empties before the chains write the exports. On the fourteen towns 123 of 123 exports come from other writers.

### (F7) CHOICES MADE, FOR STRIKING

10. A siege on a coast and an occupation are FACTS (`by-sea-only`, `occupied`) like the cap: the simulator still sends
    goods out there, only fewer. A siege off the sea is a REASON: nothing leaves.
11. "No house digs it" and "no house finishes it" are told apart by the writer's own answer: where the resource sends
    nothing here but would with every catalogue house, it is the house that digs; where it sends other goods, the
    house that finishes. The writer's gate tables are private to its file, which this lane does not change.
12. The size's structural imports and the military export's opening words are read as the writers write them inline
    (`deriveImportsFromChains` step 4; `economicState.js` Stage 5); no other list is copied.
13. The search of the goods' list reads the good, its chains, their houses and resources, and the land's resources.

## THE CASES, EACH RED FIRST, EACH WITH A PLANT

Red first on the base: both test files run in a scratch worktree at `6a69553748aa` fail to load ("Cannot find module
'../../../src/domain/townEdit/institutionFit.js'" and "institutionSizes.js"): `Test Files 2 failed (2)`.

`tests/domain/townEdit/institutionFit.test.js` (44 cases, green):
- H2: the 14 towns of AMEND 1's scripts and one town of each size (seeds `town-fit-size-0` to `-5`, threat frontier):
  every institution not forced and not the maker's own fits. Also run by a scratch script over 314 towns (sizes,
  terrains, routes, threats and magic varied): 11,650 seated, 0 misfits, after the population waiver for a dependency.
- H1: a deep-frozen forged town, every catalogue name asked, a source of chance that throws and `Math.random` made to
  throw: nothing asked, the record equal after.
- every reason code on a town built for it (18 kinds and the unknown name), the facts of three.

`tests/domain/townEdit/institutionSizesAbsorbs.test.js` (291 cases, green): F2 pinned against the catalogue for every
name (sizes, smallest, largest, population); F3 on a town with each rung of the watch ladder, a subsumption rule and a
protected house.

PLANTS, each taken out with the file's sha256 shown equal (`plant.sh`, scratch):

| Plant | File | Result | sha256 before = after |
|---|---|---|---|
| the fit asks `Math.random` | institutionFit.js | 1 red (H1) | `18c4157f...` equal |
| the fit reverses the town's list | institutionFit.js | 1 red (H1) | equal |
| a chance under 1 made a reason | institutionFit.js | 20 red (H2) | equal |
| the land's reason removed | institutionFit.js | 1 red | equal |
| the ladder's reason removed | institutionFit.js | 2 red | equal |
| the ceiling made the floor | institutionSizes.js | 138 red | `d0ccfa30...` equal |
| the ladder read backwards | institutionAbsorbs.js | 6 red | `0b5db5d3...` equal |
| the mark taken off the sea's reason | institutionFit.js | 1 red | `067554c3...` equal |
| the mark laid on the land's reason | institutionFit.js | 1 red | equal |
| (F4) the size filter ignored | CatalogTabs.jsx | 7 red | `a6fb2a05...` equal |
| (F4) the column back to the smallest size | CatalogTabs.jsx | 1 red | equal |
| (F4) the people line gone | CatalogTabs.jsx | 1 red | equal |
| (F4) a doubled space in the span | copy/townFit.js | 1 red | `1f0fdb37...` equal |
| (F5) a misfit left out (H3) | institutionChoices.js | 4 red | `dcdbb0ef...` equal |
| (F5) the list asks `Math.random` (H1) | institutionChoices.js | 1 red | equal |
| (F5) the size filter ignored | institutionChoices.js | 2 red | equal |

(F5)'s cases: `tests/domain/townEdit/institutionChoices.test.js` (7), red on `1372cef3e` (the module absent): H3 on a
forged village and a forged city; the rows equal to the separate functions; the page's classes and order; the size
filter; the search with the size; H1 on a deep-frozen forged town.

(F4)'s cases: `tests/copy/townFit.test.js` (30, a case for every code, the guarantee over every name and code) and
`tests/ui/compendiumSizeFilter.test.jsx` (10), both red on `6cfc7a8a1` (the modules absent); the page's existing cases
`compendiumInstitutionsPage` and `compendiumGrammar` green by name, with the one re-aim signed below.

The mark's case is red on the first push's `institutionFit.js` (1 failed of 45). THE TWO ROWS the chair named (ids
`slave_market`, `slave_market_district`) are reached in the cases by catalogue id alone (`catalogIdForName`), by the
standing rule; no pushed file of this lane names them otherwise.

H4, forging untouched: no file under `src/generators/` or `src/data/` changes on this lane (`git diff --stat` from the
base shows only new files under `src/domain/townEdit/`, `tests/domain/townEdit/` and this folder). No export was added.

## (F4) WHAT WAS BUILT

- `src/components/compendium/CatalogTabs.jsx :: InstitutionsTab`: the row's "Size" prints the span (`spanOf`, from
  `institutionSizes` worded by `copy/townFit.js :: sizeSpan`); the fold's FIRST fact line "People" on the seven rows
  that ask a population; the filter "All sizes", "Thorpe" to "Metropolis", drawn as the Powers page draws its presses
  (`cx-filters`, primary when chosen, `aria-pressed`), no counts (that set draws none), opening on "All sizes"; a size
  keeps each entry whose catalogue block lists it; the search narrows within the size; the count line reads what is
  shown (282 at rest, 144 under "Metropolis") and the index's counts add to it.
- `src/copy/townFit.js`: `sizeSpan`, `PEOPLE_LABEL`, `peopleValue`, `ALL_SIZES`, `reasonSentence(reason, ctx)` with
  `ctx = { townName, townSize, population, institution, needs }`, `sizeNote(steps, townSize)`, `takesInSentence(names)`,
  `joinWords`, `ADD_ANYWAY`. An institution is printed by `institutionDisplayName` (as the Compendium prints it).
- W4, A LINE MOVED: `printedCardText` reads the span in place of the smallest size, and the "People" line after it.
  A FIND ON W4: the search keeps a row only where its FIRST match (the name, the printed name, the text, the class,
  the tags) holds the typed words, and only then narrows by the printed text; so a search for "and larger" finds no
  row by its span alone (measured: 0 rows). Nothing of the search's first match was changed; told to the chair.

(The chair's word on (F4) was sent at 20:19 UTC; its first line said 20:24, corrected by the chair's message.)

## WORDS DRAFTED, OLD BESIDE NEW (there is no old)

| Words | Mark |
|---|---|
| the span: "Village"; "Town and larger"; "Hamlet to village" | as drawn |
| "People", "10,000 or more" in the fold | new, ruled by the chair, for the owner's striking |
| "All sizes" | as drawn; the six sizes in SIZE_LABEL's words, new |
| size-above: "{Institution} is for a metropolis: 15,000 people or more. {Town} is a town of 3,200." (three forms: "is for a {size}", "is for a {size} or larger", "is for a {smallest} up to a {largest}"; the people the row asks, else the smallest of its size by the Compendium's table) | as drawn |
| size-below: "{Institution} is for a hamlet up to a village. {Town} is a city of 12,000." | new |
| the short note: "Larger than a town." / "Smaller than a city." | as drawn |
| population: "{Institution} needs 10,000 people. {Town} has 9,088." | new |
| needs-institution: "Needs Coaching inn in {Town}." / "Needs Coaching inn or Hostelry in {Town}." | new |
| route-needed: "Needs a port or river route." / "..., or coastal land." | new |
| route-forbidden: "Not found on an isolated route." (an article by the route's word) | new |
| terrain-needed: "Needs forest or mountain land." | new |
| resource-forbidden: "Marshlands nearby rules it out." ("rule" for two or more; the resource's own label) | new |
| excluded-by: "Cannot stand beside Town watch." (its example here is another row, as ruled) | new |
| group-seat-held: "Only one of its kind stands in a settlement, and {Town} has {Holder}." | new |
| magic-absent: "Magic does not work in this world." | new |
| sea-needed: "Needs the sea." | new |
| theme: "Outside {Town}'s themes." | new |
| never-offered: "Not forged on this route." / "Needs stronger magic." / "Not forged with these settings." | new |
| land-withholds / deposit-withholds: "The land here cannot support it." / "Needs a deposit the land lacks." | new |
| planar-needs-circle: "Needs a teleportation circle." | new |
| absorbed-by: "{Town} already has its larger form, {Larger}." | as drawn |
| what it would take in: "Takes in {A and B}." | as drawn |
| not-in-catalogue: "{Institution} is not in the Compendium." | new, of the seat's own (no ruled words for it) |
| "Add anyway" (the pages' builder's press) | as drawn |
| THE WARNING: "You can add it anyway. The simulator would not place it here, so parts of {Town} may stop adding up." | as drawn, built |
| its hard form: "You can add it anyway. The simulator never places it here, even when forced, so parts of {Town} may stop adding up." | as drawn, built |

THE TEN ODDEST AS PRINTED (the longest of every name under every code, the town "Eastwick", a town of 3,200; the
size-above sentence is asked here even of names below the town, as the guarantee asks every code of every name):
1. "Access to a house of worship is for a thorpe up to a hamlet: 5 people or more. Eastwick is a town of 3,200."
2. "Barge and river transport company is for a town or larger: 300 people or more. Eastwick is a town of 3,200."
3. "Dungeon delving supply district is for a city or larger: 2,000 people or more. Eastwick is a town of 3,200."
4. "Massive walls and fortifications is for a metropolis: 15,000 people or more. Eastwick is a town of 3,200."
5. "Informal elder consensus is for a thorpe up to a village: 5 people or more. Eastwick is a town of 3,200."
6. "Multiple adventurers' guilds is for a city or larger: 2,000 people or more. Eastwick is a town of 3,200."
7. "Brothel (red light district) is for a city or larger: 2,000 people or more. Eastwick is a town of 3,200."
8. "Palisade or earthworks is for a hamlet up to a village: 20 people or more. Eastwick is a town of 3,200."
9. "Adventurers' charter hall is for a hamlet up to a town: 20 people or more. Eastwick is a town of 3,200."
10. "Inns and taverns (district) is for a city or larger: 2,000 people or more. Eastwick is a town of 3,200."
Oddities for the owner: a printed name that is a phrase reads awkwardly as a subject (1); "Massive walls and
fortifications is" takes a singular verb (4); the smallest size's floor of 5 people says little (1, 5).

## THE WARNING: BUILT BY AN ALLOW ROW (the chair's ruling of 20:45 UTC)

The drawn warning names the machinery by "The simulator", a phrase the style law strikes in a settlement's prose and
lets through, by its allow list, in strings a visitor reads about the product. RULED: one allow row. THE WAY TAKEN:
the allow list names keys of any file (a key is the dotted path of object properties around the string, read by
`scripts/lib/style-law-scan.mjs :: keyPathOf`), so no change to the walker and nothing moved to `src/copy/en.js`: the
row is `'src/copy/townFit.js': { 'the-engine': ['forceWarningNotPlaced', 'forceWarningNeverPlaced'] }`, and the two
sentences are the two keys of `FORCE_WARNING` in `src/copy/townFit.js`, filled by `forceWarning(townName, forgeRefuses)`.
The baseline (`tests/lint/.style-law-baseline.json`) is NOT re-recorded and no count in it rises. The law's cases gain
one (`tests/lint/styleLaw.walker.test.js`: the row lets the two keys through and still counts a third key of that file).
Red before the row: with the row taken out of `style-law-scan.mjs`, the ratchet and the new case go red (with the
dead-key arm's red that stands on the base for `src/copy/en.js`), sha256 `f2a25742...` equal after. PLANT: a third key
with the phrase in `townFit.js` reds the ratchet (with the same standing red), sha256 `e84d5d52...` equal after.

W4 (the chair's word of 20:45 UTC): a size word typed in the search finds nothing by the span; that is right, and the
search's first match stays as it was.

## CHOICES MADE, FOR STRIKING (COMMON point 16 (b))

1. (F4) widens the Compendium's existing "Size" fact (today the smallest size alone, under the roll's column head
   "Size") into the span, instead of adding a second line. Told to the chair in (F0)'s message.
2. Where a rule cannot be answered from the saved town, the institution fits (listed above): a reason is only ever a
   rule the simulator holds without a draw.
3. Out of the town's size, the other rules are read from the nearest size's row (the smallest above, the largest
   below).
4. `never-offered` asks the simulator's own `getBaseChance` with the town's settings and names its cause by asking it
   again with a port and with full magic, rather than copying its lists.

5. (F5)'s search repeats the page's first match and not its second narrowing by the card's printed text, which lives
   in the component; moving `printedCardText` to a domain file both read would make them one.

## FOR THE MERGER

- `scripts/lib/style-law-scan.mjs` (one row of `ALLOW`, for `src/copy/townFit.js`, six keys since TOWN FIT 2's crisis, goods and import words)
- `src/domain/townEdit/importFit.js` and `tests/domain/townEdit/importFit.test.js` are new (F7 (d)).
- `src/domain/townEdit/goodFit.js`, `tradeGoodsHeld.js`, `tests/domain/townEdit/goodFit.test.js` and `tests/copy/townFitGoods.test.js` are new (F7). and
  `tests/lint/styleLaw.walker.test.js` (one case) are touched by this lane.
- `src/components/compendium/CatalogTabs.jsx` (lines of `InstitutionsTab`, its imports, `printedCardText`,
  `InstitutionFacts`) and `tests/ui/compendiumGrammar.test.jsx` line 144 are touched by this lane. `src/copy/townFit.js`
  is new.
- `src/domain/townEdit/crisisFit.js`, `crisisChoices.js`, `tests/domain/townEdit/crisisFit.test.js` and
  `tests/copy/townFitCrisis.test.js` are new (F6); `src/copy/townFit.js` gains the crisis's sentences at its end.
- `src/domain/townEdit/` IS SHARED with TOWN PEOPLE 1 (`lane/town-people-2026-12-18`) and TOWN WEIGHT 1
  (`lane/town-weight-2026-12-18`); this lane's files there are named for the institution: `institutionFit.js`,
  `institutionSizes.js`, `institutionAbsorbs.js`. Likewise `tests/domain/townEdit/`.

## FINDS

- THE FORCE REFUSES TWO THINGS, NOT ONE: magic where magic does not work, and a shipyard, major port or navy off the
  sea (`generationContext.js` 54 and 278). Sent to the chair in (F0)'s message; RULED at 19:39 UTC: both are reasons
  like the rest, each marked `forgeRefuses`.

## FOR THE OWNER'S SIGNING

Nothing.

## SIGNED BY THE SEAT (N-96)

- `tests/ui/compendiumGrammar.test.jsx` line 144: the list of the fold's fact labels gains "People", re-aimed to the
  label the chair ruled at 20:19 UTC (old `['Size', 'Priority slider', 'Backing', 'Services', 'Flows into']`, new the
  same with "People" first).

## REDS SEEN THAT ARE NOT THIS LANE'S

Red on the base as well (run in a scratch worktree at `6cfc7a8a1`, before (F4)), so not this unit's: 
`tests/ui/aboutManifesto.test.jsx` (an engine count "159") and `tests/ui/dossierWordsHold.test.jsx` (the characters at
the record); in the lint, `errorCopyBaseline`, `oneList.walker`, `sourceCitationIntegrity.walker` and the styleLaw
case "the allow-list holds no dead key". Each with the same count of failures with and without this unit.

## UNIT R, UNIT B TAKEN BACK (TOWN FIT 4; the chair's word of 00:28 UTC on 2026-12-19)

THE OWNER, at about 00:27 UTC on 2026-12-19: the bookmark is for the dossier only; the page that should get one is the
page on which a maker adds an institution to a town, in a town's Edit mode, which a later builder builds. THE
COMPENDIUM HAS NO BOOKMARK AND KEEPS ITS ROW OF CLASSES WITH THEIR COUNTS. The misreading was the chair's (O1 below).

- The six files unit B changed under `src/` and `tests/` are returned to `f37b2ccad` by one new commit on top (no
  history rewritten): `src/components/CompendiumPanel.jsx`, `src/components/compendium/CompendiumRoll.jsx`,
  `src/styles/compendiumPage.css`, `tests/ui/compendiumGrammar.test.jsx`, `tests/ui/compendiumSizeFilter.test.jsx`,
  and `src/components/compendium/CompendiumBookmark.jsx`, which goes.
- THE PROOF: `git diff f37b2ccad HEAD -- src tests` prints nothing. The cases unit B re-pointed stand again letter for
  letter as first written. Run by name after: `compendiumGrammar` 42 of 42, `compendiumSizeFilter` 10 of 10 (STATE's
  figure for (F4)), `compendiumInstitutionsPage` 5 of 5; each green by name as STATE records them before unit B.
- UNIT B'S SOURCE STANDS IN HISTORY at `095f4e3327dee41da7cdf85eedd9781162e16250`, for the builder of the adding page
  to draw from; its description below is kept as history. `pictures/bookmark/` pictures a thing taken back, and its
  README says so in its first line.

## UNIT F, THE FOLDS (TOWN FIT 4), IN PLAIN WORDS

- ONE FILE OF THE PRODUCT CHANGES: `src/styles/compendiumPage.css`, rule C. `.sg .cx-fold > summary` is a flex row
  with `list-style: none`, and `::-webkit-details-marker` is hidden: the browser's marker is drawn no more (the old
  `summary::marker` rule and `display: list-item` are gone). `summary::after` draws the kit's pair
  (`organicDevices.css`, `.lk-secfold__summary::after`): '▴' while folded, '▾' while open (`[open]`), in Nunito and
  `var(--oc-ink-secondary)`, in a slot of one width (`flex: 0 0 1.5rem`, set right) at the right end of the head, after
  the fact where a row has one. `.cx-row` takes the rest (`flex: 1 1 auto`; its old width `calc(100% - 1.2em)` left
  room for the left marker). The roll's head word ("Size", `li.cx-rollhead`) takes `padding-right: 1.5rem`, so the
  facts stand in one column under it. The press stays the whole `summary`, 44 px high, with its pointer; the markup,
  the keyboard and what a screen reader is handed by the markup are unchanged (`CompendiumRoll.jsx` changes by no
  line).
- `cx-body`'S INDENT: it was `1.2em` at the left, to stand under the name beside the left marker; with the marker gone
  the name starts at the row's left edge, so the indent is 0 at every width, and the fold's text stays under the name.
  The phone's rule that set it to 0 went with it.
- EVERY ROLL TAKES IT: every fold of the Compendium is `RollRow`'s `details.cx-fold` (held by a case). The A to Z's
  rows are plain rows with no text and carry no mark, before or after.
- CASES: NEW `tests/design/compendiumFoldMark.test.jsx` (6). RED ON THE BASE: 4 failed of 6 (the marker rules, the
  pair, the slot, the 44 px press under the new selector). Green after, with `siteGrammarSheet` (the sheet's law),
  `compendiumGrammar` 42/42, `compendiumSizeFilter` 10/10, `compendiumInstitutionsPage` 5/5, `compendiumHubPhone`
  and `compendiumPanel.smoke`, all by name. PLANTS, each 1 red, `compendiumPage.css` sha256 `61427cc14ff9` equal
  after: the open mark made '▸'; the head word's room made 1rem; the summary made a list item again. A plant of a
  second writer of `className="cx-fold"` in `CompendiumGlobalSearch.jsx` reds arm (3); sha256 `5076238f9bc2` equal.
- PICTURES: `pictures/folds/`, with a README; before beside after at 1440 and 390.
- STORED PICTURES OR SIZES THAT WOULD MOVE: none known; `e2e/compendium-hash-fold.spec.js` reads `details.cx-fold`
  and `.cx-body p`, both unchanged; no browser spec was run.
- THE CENSUS of every other fold or side-pointing mark in the Compendium's files went to the chair BY MESSAGE; none
  was changed.

## CHOICES MADE, FOR STRIKING (TOWN FIT 4)

1. The triangle is 14 px. The kit's mark takes `var(--lk-t5)` (12.5 px at a desk on this base); the Compendium's
   sheet law (`tests/design/siteGrammarSheet.test.js`) takes a size only in px or rem and none under 14 px at a desk,
   so the sheet names 14 px, as the Gallery's fold mark (`galleryPage.css` 43) names the house's face and ink by
   their own names. The glyphs and the ink are the kit's.
2. `cx-body`'s indent goes to 0 (above), read as "the fold's text stays under the name".

## A MEASURE FOR THE BUILDER OF THE ADDING PAGE (the chair's point (4) of 00:28 UTC; nothing built)

How a caller would draw a section's roll without `SectionIndex`'s row, with its classes handed to a bookmark of the
caller's:
- THE PARTS ARE ALREADY SEPARATE: `RollGroup` (`id`, `heading`, `head`, `children`) draws one class's anchored `h2`
  and its roll, and `RollRow` (`id`, `name`, `core`, `coreTitle`, `open`, `fact`, `children`) draws one row; neither
  draws the row of classes. A caller that draws `RollGroup` and `RollRow` itself, with `id = classAnchor(word)`, has
  no row of classes, and hands its bookmark the entries `{ id, word }` it built for the groups (the items
  `SectionIndex` takes, less `count`). `institutionChoices(town)` already gives the groups (`groups[]` of
  `{ category, rows }`).
- WHAT THE ROLL LACKS FOR IT TODAY: (a) the section tabs (`InstitutionsTab` and the other tabs of `CatalogTabs.jsx`,
  `CatalogHubs.jsx`, `RegistryHubs.jsx`) build their classes inside the component and draw `SectionIndex` inline:
  there is no prop to leave the row out and no export of the classes, so a caller cannot reuse a whole tab, only its
  parts. (b) The class head (`RollGroup`'s `h2`) has no scroll margin of its own; only `li` rows and `.cx-anchor` do,
  so a jump lands the head under the site's header unless the caller's sheet gives one. (c) Nothing marks which class
  is on show; a bookmark that marks it needs its own observer of the heads. (d) The panel's in-place filter keeps the
  row by `data-filter-keep`; a caller's bookmark outside the filter's root is never hidden by it, and must be told of
  each run to drop a class that holds no shown row (unit B did this by the panel's `filterTick`; its source stands at
  `095f4e3327de`).

## UNIT B, THE COMPENDIUM'S BOOKMARK (TOWN FIT 3), IN PLAIN WORDS (TAKEN BACK BY UNIT R; HISTORY)

- NEW FILE `src/components/compendium/CompendiumBookmark.jsx`. The panel wraps a section page's filter root in it
  (`CompendiumPanel.jsx`, the grammar's section frame). It draws, in the sheet, a pin of no size and in it the box:
  the head line "Jump to" (`SectionList.jsx :: JUMP_LABEL`, imported; no new word) over the list
  (`nav.cx-bm__list`, named by the label `SectionIndex` is handed). It also draws the row "Jump to": a select, docked
  under the site's header. From 70rem the box stands and the row is hidden. Narrower, the row stands and the box is
  hidden (`compendiumPage.css`, section D). The entry on show takes `aria-current="location"`, in the names' ink, bold.
  A press is the link's own; the class heads take a scroll margin below the header, and below the row where it shows.
- `SectionIndex` (`CompendiumRoll.jsx`) draws nothing. It hands its items, words and addresses, through the
  bookmark's context (`useBookmarkItems`); no count is printed. Its four call sites are unchanged.
- WHAT IS LISTED: the items in their order, but only a class that holds a row now. Its heading is not hidden. Where
  its class draws a roll (`ul.cx-roll`), one row of that roll is not hidden. A class of words alone, with no roll, stands
  with its heading. The list is read again after each run of the panel's in-place filter (`filterTick`).
- `data-filter-keep` AFTER: no element carries it any more. The panel's check
  (`CompendiumPanel.jsx`, in `narrow`) stays and reads nothing. The bookmark stands outside the filter's root, so the
  filter never hides it.
- THE SHEET DID NOT MOVE (measured on the built site, before and after): left 387 and width 666 at 1440; 0 and 390 at
  390, on Institutions, A to Z and Economy. The box at 1440 spans x 195 to 387, its right side on the sheet's left edge.
- A LOOK POINT FOR THE CHAIR: the box's links are underlined by the site's own rule for links. The dossier's list draws
  them plain. Not changed.
- CASES. New: `tests/ui/compendiumGrammar.test.jsx`, "the row of classes goes; the bookmark lists them (TOWN FIT 3,
  unit B)", covering the nine pages. RED ON THE BASE: "economy: no index row: expected <nav class="sg-index">... to be
  null". PLANT: `SectionIndex` drawing the old row again reds it; `CompendiumRoll.jsx` sha256 `e8113cc951ec` is equal
  after. Both case files are green: 52 of 52.
- RE-POINTED, FOR THE CHAIR'S READING (none deleted, skipped or weakened in what still stands; each marked "was:"
  in the file):
  - `nav.sg-index` read as `nav.cx-bm__list`, by the helper `bmOf`, in 17 places.
  - `countsHold`. Was: each displayed count equals the displayed rows under its class, and the counts add to the
    count line. Now: each listed class holds a displayed row, and the displayed rows under the listed classes add to
    the count line.
  - Every "count beside a class equals the rows under its head" (heads and targets loops, and the per-link loops under
    a search). Now: the class holds a row, or it is a class of words alone with no roll.
  - Economy's ladder counts. Was: the index's counts. Now: the rows under each ladder's heading equal its levels.
  - Operations' class counts. Now: the rows under the class equal the class's operations.
  - The A to Z's "the index stands before #az". Now: no index row stands before #az.
  - The index under a search, "wherever rows show, the index shows". Now: the same for the bookmark, and where no rows
    show, every entry left is a class of words alone (was: the index hidden by the filter).
  - `tests/ui/compendiumSizeFilter.test.jsx :: indexSum`. Was: the sum of the index's counts. Now: the displayed rows
    under the classes the bookmark lists. Its two renders are wrapped in the bookmark.
- STORED PICTURES OR SIZES THAT WOULD MOVE: none known; no browser spec was run.

## RESUME PLAN

NOTHING IS OWED ON THIS LANE. TOWN FIT 4 CLOSED at 01:28 UTC on 2026-12-19 by the chair's word of 01:30 UTC: unit R
and unit F stand as received (both choices of TOWN FIT 4 stand); the measure for the builder of the adding page went to
that builder. THE KINDS (crises, exports, imports) ARE RULED AND ARE NOT BUILT HERE: they are built on the
institutions' lane (`lane/town-house-2026-12-18`) after its present unit, upon a plain merge of this lane at
`4033023e3d42`, from `MEASURE-KINDS.md` and the chair's ruling on it. THIS LANE GOES TO THE MERGER at `4033023e3d42`
(or at the close's tip, if the chair names it) with the fit, the size filter and the folds. A LATER UNIT HERE, if the
chair ever seats one, starts from this lane's tip, reads point 1 below and the FOR THE MERGER list, and builds only what
its own seating names; points 2 to 5 below are history.


TOWN FIT 4 (seated 00:29 UTC on 2026-12-19) BUILT UNIT R (`9da5d5352`, unit B taken back on the owner's word: THE
COMPENDIUM HAS NO BOOKMARK AND KEEPS ITS ROW OF CLASSES WITH THEIR COUNTS; point 2's UNIT B and its line "on a phone
the docked row opened" are overruled) AND UNIT F (this push; see UNIT F above), and wrote THE MEASURE FOR THE BUILDER OF
THE ADDING PAGE above. NOTHING OF POINT 2 IS LEFT. THE NEXT WORK IS POINT 4: WAIT FOR THE CHAIR'S RULING ON THE KINDS.

TOWN FIT 3 MEASURED THE KINDS TO COME (`MEASURE-KINDS.md`, at `148f2aa41`) and sent the chair its answers; THE CHAIR'S
RULING ON THE KINDS COMES LATER, AND NOTHING OF THEM IS BUILT BEFORE IT. TOWN FIT 3 BUILT UNIT B (this push) AND CLOSED
AT ITS LINE; UNIT F IS NOT BEGUN AND IS THE SUCCESSOR'S FIRST UNIT (point 2 below, its UNIT F), and its push's message,
with the pictures' paths of both units and the census, ends the turn. Unit B's pictures stand under
`pictures/bookmark/`; the phone's opened row is not pictured (a browser select). A SUCCESSOR, ON THIS ACCOUNT OR ANOTHER, STARTS HERE:

1. Read COMMON (twentieth, with the twenty-first, twenty-second and twenty-third beside it), START-SUCCESSOR.txt,
   TOWN FIT 1's start file, Z-1 and after on the chair's record (`lane/chair-2026-11-08`,
   `docs/chair/2026-12-18/twenty-third/CHAIR-HANDOFF-TWENTY-THIRD.md`), then this STATE and `MEASURE-KINDS.md`. Check
   out `lane/town-fit-2026-12-18` at its remote tip; `npm ci`. Its figures are yours (COMMON 16 (d)). Look at the
   table WHAT IS BUILT for what of units B and F below already stands.
2. THE CHAIR'S ORDER OF 23:41 UTC ON 2026-12-18, GIVEN HERE IN FULL SINCE A SUCCESSOR HOLDS NONE OF ITS MESSAGES. THE
   OWNER'S ORDERS COME FIRST. The owner, on the pictures of the Compendium's Institutions page, at about 23:30 UTC: (O1)
   "Here you can remove the category institutions with the number next to them... because we have the bookmark that does
   the same thing." (O2) "Here you have the arrows pointing to the side when collapsed. The rest of the site has them
   pointing up." TWO UNITS, EACH ITS OWN PUSH, IN THIS ORDER. NO WORD ON A SCREEN IS NEW OR CHANGED IN EITHER.
   UNIT B, THE BOOKMARK, THEN THE ROW GOES. (1) A section page of the Compendium has no bookmark today; `SectionIndex`
   (`nav.sg-index`, `src/components/compendium/CompendiumRoll.jsx`) is its only list of classes. So the bookmark is
   built, and then the row goes. (2) THE BOOKMARK stands on every section page that hands items to `SectionIndex` (nine:
   Economy, Powers, Magic and religion, Stress and stability, Institutions, Calamity, Operations, Living world, A to Z).
   It is the house's own: beside the sheet where there is room, the box whose head line is "Jump to" over the list, in
   the form of the dossier's (`src/components/organic/DossierRail.jsx` with `SectionList.jsx` and `dossierRail.css`), as
   `src/components/account/AccountNav.jsx` already draws the Account's in that form; where the box cannot stand beside the
   sheet, the one docked row "Jump to" under the site's header, as the dossier's on a phone. (3) ITS ENTRIES: the items
   `SectionIndex` is handed, in their order, the words alone, NO COUNT. The entry whose class is on show is marked as that
   list marks its own. Under a search or the size filter it lists the classes that hold a row now. A press lands the
   class's heading below the site's header, and below the docked row where that row shows. (4) THE SHEET DOES NOT MOVE:
   measure the sheet's left edge and width at 1440 and at 390 before and after, to the pixel; if the sheet must move for
   the box to stand, STOP and send the chair the numbers. (5) THE ROW GOES: `SectionIndex` draws nothing in the sheet any
   more; it hands its items to the page's bookmark. ITS CALL SITES ARE NOT TOUCHED: `CatalogTabs.jsx`, `RegistryHubs.jsx`,
   `CatalogHubs.jsx` and `CompendiumDashboard.jsx` change by no line in this unit (other lanes hold changes in them). The
   count line ("144 institutions") and the size filter stay as they are. (6) FILES: `CompendiumRoll.jsx`,
   `src/components/CompendiumPanel.jsx`, `src/styles/compendiumPage.css`, and a new file where one is needed. NO FILE OF
   THE DOSSIER'S RAIL CHANGES (`DossierRail.jsx`, `SectionList.jsx`, `dossierRail.css`: two other lanes hold changes
   there); use its parts as they are, or draw the Compendium's in its form as the Account's does; if neither can be done,
   STOP and say what the part lacks. (7) The panel's in-place filter reads `data-filter-keep` on the index today: say in
   STATE what reads it after.
   UNIT F, THE FOLDS. (1) THE RULE (`docs/chair/2026-12-15/twenty-first/STYLE-GUIDE.md` section 8 on the record): a
   triangle at the right end of the head, pointing down while open, pointing up while folded. (2) `details.cx-fold >
   summary` draws the browser's own marker today (`compendiumPage.css` 91 to 93), at the left, pointing to the side. It
   is drawn no more. In its place: the kit's fold triangle as the dossier's section fold draws it
   (`src/styles/organicDevices.css` 70 to 71: `.lk-secfold__summary::after` is '▴' folded and '▾' open, in
   `var(--_sans)`, `var(--lk-t5)`, `var(--_ink-secondary)`; its glyphs and its ink, no new shape), at the right end of
   the row's head, after the fact where a row has one. The facts of a roll stay in one column (the triangle stands in a
   slot of one width). The press target stays 44 px, the whole head is the press, and the keyboard and what a screen
   reader hears are unchanged. (3) Every roll of every section takes it, since they share `RollRow`. The fold's text
   stays under the name: say what `cx-body`'s indent does now. (4) A CENSUS BY MESSAGE of every other fold or
   side-pointing mark in the Compendium's files (name, file, line). Change none of them; the chair rules.
   PROOF, both units: red first wherever a case can be written (the index row absent from the sheet; the bookmark's
   entries equal to the classes that hold rows, at rest, under a search and under a size filter; the folded row's mark
   and the open row's mark by their computed content; no marker of the browser's drawn). A case whose object the owner's
   order removes (the count beside a class) is re-pointed to what stands in its place (the count line's figure equal to
   the rows shown; the bookmark's entries) and is named in STATE with its old and its new assertion, for the chair's
   reading. None is deleted, skipped or weakened. A stored picture or stored size that would move is named, not
   re-recorded. THE CASES THAT READ THE ROW TODAY: `tests/ui/compendiumGrammar.test.jsx` (lines 126, 164 to 169, 355 to
   360, 388 to 396, 428 to 433, 479 to 482, 508 to 514, 551 to 553, 578 to 587, 617 to 619, 646 to 651, 677 to 679, 758
   to 765, 788 to 790, 826 to 829, 855 to 857, 900 to 904, 999 to 1014) and `tests/ui/compendiumSizeFilter.test.jsx`
   line 21 (`indexSum`).
   PICTURES, on the lane's build (`vite build --mode e2e`, then `vite preview`; never the dev server), before beside
   after, at 1440 and at 390: Institutions at rest from the top of the page; Institutions with one row open among folded
   rows; A to Z; one more section; on a phone the docked row opened. No picture carries the two rows known by their
   catalogue ids. Send each push's full sha at once. THE SECOND PUSH'S MESSAGE, WITH THE PICTURES' PATHS AND THE CENSUS,
   ENDS THE TURN.
3. WHAT TOWN FIT 3 MEASURED FOR UNIT B: a Compendium section page draws its sheet as `.sg .sg-sheet.sg-sheet--reading`
   (666 px box, centred; `src/styles/siteGrammar.css` 36, 52 to 61; edge to edge under 600 px), so at 1440 the margin
   beside it is about 387 px and holds a box of 12rem; under about 70rem the margin cannot hold one, and the docked row
   stands there. The dossier's `SectionList` reads only the dossier's own heads (`h2.lk-sechead__text[id]`), and the
   Compendium's class heads are `h2[id^="class-"]` (`RollGroup`), so the Compendium's bookmark is drawn in its form as
   the Account's is. `SectionIndex`'s call sites cannot change, so `SectionIndex` hands its items through a context the
   panel provides.
4. THEN WAIT FOR THE CHAIR'S RULING ON THE KINDS (point 3 of its word of 23:21 UTC): the six kinds are built on its word,
   upon a plain merge of `lane/town-house-2026-12-18` at a sha the chair names. TOWN FIT 2's choices 6 to 13 are not yet
   ruled: build nothing on them before that word. The six keys on the style law's allow row and the words in
   `src/copy/townFit.js` stand as ruled.
5. WHAT THE MEASURE LEAVES FOR THE KINDS (each in `MEASURE-KINDS.md`): K-1, a working's `config` is never taken; K-2,
   the maker's goods' channel (`config.customTradeGoods`) is last re-applied before `generateNarratives`, so a removed
   import came back in 2 of 12 towns; a maker's good moves no income, prosperity, dependency or complexity; a working
   that holds the people writes nothing on them; the house's `WORKED_PARTS` leave out eleven parts a crisis moves.
6. The standing rules of this lane: the two institution rows the chair named are reached by catalogue id alone in every
   pushed file and kept out of every picture; the crime chains' two rows and the good they make stay out of every
   fixture and example; the crisis gated at "town" is reached in cases by its gate (`requiresTier`), never by its words.
   Every new sentence a maker reads goes to the chair; none ships as final.
7. A forge in a plain node script runs out of memory past about fifty towns in one process: scan in chunks of fifty.
   The fourteen towns: seeds `amend-m2-0` to `amend-m2-13`, settings in `scripts/kinds-lib.mjs :: AMEND_TOWNS`.
