# K8: THE INVENTORY FOR "A POWER's PICK KEY THAT A RENAME KEEPS" (the chair's 01:36 UTC ruling: the first input of the ids point, W-10)

RENAME-BUILD, 2026-11-29. Built: NOTHING. The chair DECIDED that every house and every power gets an id at birth: a plain counter in birth order, served. So this is the inventory that point needs, not a weighing of keys.
- **(i)** is by execution: the K3 page proof re-run after K3-3, 300 + 300 small towns, the governing power renamed (`K3-PROOF.md` § K3-3 (d)).
- **(ii)** is by grep and reading (PLAUSIBLE where not run). For each line, the `path :: symbol` comes first, then what it is.

## (i) The view-time picks whose key holds a power's name

| site | key | pages a governing power's rename moves after K3 (C / V, 300 + 300) | surfaces |
|---|---|---|---|
| A30 `people/cardDoor.js :: cardHonorificOf` -> `data/faceHonorifics.js :: honorificOfTitle` | `${card id}::${inst.name}`, where a power-seat card's `inst.name` is the power's name | **0 / 5** (dp-thorp-2, -20, -68, dp-hamlet-25, -86: "Elder" -> "Head of the Household") | People cards and the Institutions face line, owner's and shared |
| A15 `dossier/hookLines.js :: createConflictHookDraw` (via `plotHooks.js :: collectPlotHooks`) | the conflict's parties' names | **0 / 2** (dp-hamlet-83, dp-village-30) | Summary Plot Hooks, the Tonight sheet, Foundry's Tonight and Plot Hooks (owner's) |
| the voices' power card (VOICES' finding; not on this branch) | the ruling power's name (the voices reader: 639 of 900 C towns move, another card in 263) | not measured here | the voices' cards |

A rename of a power OTHER than the governing one (every power renamed, K3c8-MEASURE) was not page-walked for picks. The page harness can walk it with the same harness, every power renamed.

## (ii) Every other place a power's or a house's NAME serves as its IDENTITY

**Stored references** (`factionRename.js :: FACTION_RENAME_SURFACES`, the rows of kind `key`: the cascade rewrites each at a rename):
- `powerStructure.factions[].faction` / `.name`: the name itself;
- `powerStructure.governingName`, and `powerStructure.government` (the label, equal to it at birth);
- `powerStructure.factions[].contestsNiche`;
- the pairwise relations' `pair[]`;
- `institutions[].factionSource`;
- `interSettlementRelationships[].factionName` / `.partnerFactionName`;
- `history.currentTensions[].factions[]`;
- the crisis cast's `stakes[].factionId` (holds the NAME) and `roles[].name`;
- `npcs[].institution` = `{ kind: 'power', key: <name> }`: the membership of a power's people (`people/cardPowers.js :: cardHouseOf`; `people/membership.js :: membersByRank`). A house's people are `{ kind: 'house', key: <house name> }`.

**Door ids, which mint the name** (A5):
- `lib/entities.js :: factionIdFromName` (`faction.<snake name>`): the Power card's focus id, the crisis PDF's data, and `simulationTrace[].targetId` (STORED, owner-only);
- `dossier/entityLinks.js :: entityIdFor`, which takes `entity.id` FIRST and else the name's slug. A house has no id today, so its door id is its name's slug: AN ID AT BIRTH CURES IT WITH NO READER CHANGE.

**The veil's addresses** (`display/galleryVeil.js :: CARD_KINDS`):
- `faction.idOf` = `factionIdFromName(name)`; `institution.idOf` = `entityIdFor('institution', card)`;
- the share's STORED deltas, `gallery_member_overrides`' `card:faction:faction.<slug>`, `field:…`: K4 carries them at a rename, the old key kept, because a snapshot holds the old names.

**Joins of a copy to its entity, by name** (the K3 walker's IDENTITY rows, `tests/architecture/powerKindNameReads.test.js`):
- `display/defenseDisplay.js`, `display/governanceAccount.js`;
- `display/publicSafe.js` (the share's name shield and its hidden set);
- `dossier/powerSupport.js` 310, 313, 507, 557 (the backing tallies);
- `events/batch.js` (the event namespace);
- `facts/crisisBody.js`, `roles/roleClass.js`, `crisis/crisisCast.js` 699;
- `display/stateProse/magicFlagTruth.js` (a backer's category by name);
- `generators/npcGenerator.js` 922, 955 and `generators/people/castPowers.js` 291 (generation tallies).

**Houses, by name:**
- `facts/causeHouses.js` and `nativeSemanticName` (K7: a `house:` need answered by the catalogue NAME);
- `data/institutionalCatalog.js :: catalogIdForName` (the catalogue id read off a name);
- the stress-power faces table's `house.names` (`data/stressPowerFaces.js`).

**The walker's scope, named:** a name read into a variable and used on another line is not seen. So (ii) is a floor, not a census.

## (iii) Which K3 verdicts an id would make unneeded

**None.** The kind is what a thing IS; the id is WHICH thing.
- ruler, body, families, archetype, office, occupier, craftPower and creditor are each a verdict about nature. An id answers none of them.
- The guild verdicts are owner-only and wait on K3-2 (5).
- ONE CAN TAKE ANOTHER FORM with an id: `face`, a POSITION in a table keyed by power names (K3-2 (7), measured separately). With an id at birth, the stress row a power was born from can be stored at birth as the answer, and the rename stores nothing for it.

## (iv) TIES AMONG POWERS BROKEN BY NAME (READER 124b's stopper 2; the chair's ruling of 05:23 UTC on 2026-11-30), RENAME-BUILD 3

THE STABLE KEY: no power stores an id (a born roster row holds category, desc, faction, isGoverning, modifier, power, powerLabel,
rawPower, and at times contestsNiche and name). Its BORN POSITION in `powerStructure.factions` is kept in relative order by a rename
(in place), a coup (rows mapped in place, a demoted house appended) and the pulse (its writers map in place, replace at an index, or
append). The rename and the coup are proved by execution (tests/domain/powerKindKeepsOnRename.test.js (z2), C dp-city-126); the
pulse by reading (PLAUSIBLE). It is the order W-10's counter will mint. MEASURED before routing (all 1,800 births): at birth the
position and the name never pick differently, so no born page moves; after the world pulse's coup they differ on 10 merchantry and
1 faith pick of powerFor.

| site | what it picks | disposition |
|---|---|---|
| `traditions/traditionDescription.js :: powerFor` | the merchantry or faith power a rite is "in the keeping of" (World/Traditions, owner's and shared) | ROUTED: ties by born position (red 6e94dd19b, cure 419fad84d) |
| `seat/holderOfSeat.js :: holderOf` R3 | the leading open power of the seat's kind | ROUTED: ties by born position (same commits; it runs at birth too, factionDynamics.js:521: births compared) |
| `worldPulse/warPoliticalLoop.js` (the opposition deposits' order) | which powers deposit war opposition first, at PULSE time | NAMED LIMIT for the ids point, BY THE CHAIR's CHOICE (K8-14 (3), 10:49 UTC on 2026-11-30): a stable key DOES exist there (the row index, READER 124b 2's word), so leaving it is not the 05:20 test's "no key"; its tie key is `id \|\| name` |
| `rulingPowerCoup.js :: coupContenders` (`byWeightDescThenName`) | the coup field's first three (view time: the Power desk, derivePowerStrata, EngineSections, the print prose; birth; pulse) | ROUTED (K8-13): born position (red 16550e2f4, cure 15752960f); (v) below |
| `rulingPowerSeat.js :: legitimateRemnantOf` | the power that keeps the seat's legitimacy when a seat falls, PULSE time only | NAMED LIMIT for the ids point (K8-13 (2)): C 83 of 900, V 27 of 900 births hold a name-ordered tie there; (v) below |
| `people/allegiance.js :: criminalPowersOf` | the criminal powers' order | already by position (`x.at - y.at`) |
| `worldPulse/religionLegitimacy.js` (the strongest power, a stable sort by power) | a fallback patron power | already by roster order (a stable sort) |
| `dossier/linkMentions.js`, the components' list sorts (EventComposer, edgeAnnotations, HeraldGazetteer) | which name to link first; the order a list prints | not a pick among powers (the name itself, or a list's order) |


## (v) K8-13: THE COUP FIELD, THE REMNANT, AND THE RE-SCAN (READER 124b 2's stopper on 3095329bd; the chair's ruling K8-13 of 09:38 UTC on 2026-11-30), RENAME-BUILD 4

THE TWO SITES THE CHAIR NAMED:

| site | what it picks | disposition |
|---|---|---|
| `rulingPowerCoup.js :: coupContenders` (`byWeightDescThenName`) | the coup field's first three, by weight, then power, then the NAME; read at view time by the Power desk (`powerStateProse.js`: challengers[0]), `powerStrata.js :: derivePowerStrata`, `EngineSections.jsx`, `printProse.js`; at birth by `factionStanding.js`, `castPowers.js`; at pulse time by the coup | ROUTED: the last key is the born position (red 16550e2f4 (z3), cure 15752960f; the mutant, the name put back, reds both cases). The identifier is kept (pinned by `statBandsOverDigits.test.jsx`). The reader's order probe: the first three hang on the name on C 0 of 900, V 2 of 900 (dp-city-34, dp-metropolis-83) |
| `rulingPowerSeat.js :: legitimateRemnantOf` (`compareCodepoint(name, ...)` after power) | the power that keeps the seat's legitimacy when a seat falls, at PULSE time only | NAMED LIMIT until the ids point (the chair: routing it re-deals a played world on every tie town). Its count by the reader's probe: C 83 of 900, V 27 of 900 births hold a name-ordered tie there |

THE RE-SCAN (every place in `src` that sorts or compares powers, houses or factions by NAME to pick or to truncate; method: the
candidates of a grep for localeCompare, compareCodepoint, identifiers holding ThenName / byName, `nameOf(a)` and `a.name <` comparisons
in the 862 files that read a roster or a name, then every `.sort(` in `src` with its comparator (1,952), every codepoint comparator and
best-keeping reduction, and every name-derived key: `seatKey`, `ladderFactionKey`, `factionCompetitionId` (the key of
`worldState.factionStates`), `factionStateKey`, `houseFactionId`, `factionOwnerKey`. Generated powers carry no `id`, so a codepoint
sort on any of those keys is a sort by name. Read by a sub-agent, its view-time rows checked by me by reading (PLAUSIBLE where not run).
The whole table, one row per site with its readers: `results/K8-13-name-picks-scan.tsv`, 54 rows.)

VIEW TIME (a page or a served read):
- ROUTED: `coupContenders` (above); `traditionDescription.js :: powerFor`, `holderOfSeat.js :: holderOf` R3 (419fad84d; the stale
  head comment of holderOfSeat.js, "then name in codepoint order", corrected with this section).
- ALREADY BY POSITION: `allegiance.js :: criminalPowersOf`.
- NOT A PICK AMONG POWERS: `dossier/linkMentions.js` (which of two overlapping names is linked first: the longer, then codepoint).
- **FOR THE CHAIR (a LIMIT until the ids point, unless ruled otherwise): `worldPulse/brokeragePatronage.js :: eligiblePatrons` ->
  `genesisPatronOf`** (the power a brokerage house serves: the eligible powers sorted by family rank, then by the name-slug
  faction-state key, and a hash picks an INDEX into that list) and `capturedPatronOf` (two powers holding one house: the codepoint-first
  name-slug key wins). Read at view time by `patronExposure.js` -> `components/new/tabs/HousesBlock.jsx` ("Serves {patron}"), owner's
  page only, in a campaign world with `simulationRules.counterIntelEnabled` (opt-in) and beliefs active. A DIFFERENT SHAPE: it is not a
  tie; any rename that changes the eligible powers' name order can move the index pick. Its key is the identity the faction ledger
  itself uses (`factionStates` is keyed by the name slug), so it is the ids point's ground (W-10), not a born-position cure: routing
  the order alone would leave the ledger's key on the name. ACCEPTED AS A NAMED LIMIT for the ids point (the chair's ruling K8-15 of
  10:59 UTC on 2026-11-30). WHERE IT CAN PRINT TODAY: NOWHERE, 0 of 1,800 (C 0, V 0) and 0 of any page: `HousesBlock.jsx` has no
  importer in `src` (grep of `HousesBlock` outside its own file: none, at cd4a07f19), and even mounted it renders only with a campaign
  `worldState` whose beliefs are active and whose `simulationRules.counterIntelEnabled === true` (`worldPulse/suspicion.js ::
  counterIntelActive`); the corpora's births are single towns with no world. So it is an UNWIRED view-time pick as well, beside the three below.
- UNWIRED TODAY (a view-time pick once wired; no production caller; WHOEVER WIRES ONE MEETS THE RULE: a tie among powers breaks on born
  position, never the name, red first): `src/domain/undercity/colonization.js :: syndicateStandingOf` (:336; the order that
  `src/domain/undercity/connectivity.js :: strongestSyndicate` reads: standing, then the name); `src/domain/edit/guardRules.js :: totalityRule` (`named[0]`, the
  codepoint-first power, edit time); `src/domain/ai/personaSlicer.js :: resolveVoice` (the dominant bloc's tie falls to the bloc id built from
  member power-name slugs; no `src` importer, read by the parley edge function and two scripts).

PULSE TIME (written into the record by the simulation; LIMITS beside `warPoliticalLoop.js` and `legitimateRemnantOf`, for the ids
point): `factionDensityKernel.js:639-641` (which house absorbs a folded house: power, then name); `density/densityCadence.js:175-185`
(which house thins: power, then name; :146-162 keys a catalogue constant, not a name); `settlementPolitics.js:769` (the governing view's
fallback), `:931-933` (the best pair that forms a bloc), `:487` (deriveEnd's lead, via the views' name order); `houseLedger.js:363`
(which powers open a merchant house; unwired: `advanceHouses` has no caller); `npcCirculation.js:282-284` (admission, name first;
unwired); `traditions/politics.js:181-185` (the tradition's owner: a seeded index into a name-sorted list); `factionCompetition.js:476`
(the co-governing pairs that get trust, capped at six, by name); `brokerageServicesRules.js:332-335` (the intercepting rival,
`rivals[0]`); `warSeatBooks.js:209-219` (the ruler fallback after a rename walks old ladder keys in name order);
`candidateEvents.js:470-474` (equal-severity candidates under the budget, on a key that embeds the name slug);
`generators/density/successionGrammar.js:306` (unwired); `religionLegitimacy.js:253` (already by position).

PULSE TIME, from the identity re-read (K8-17, the chair's 12:39): `spatial/cultureDistance.js :: cultureDistance` (:184) compares two
towns' `governingName` ("same overlord"), read by the pulse's migration and supply kernels and `spatial/smuggle.js`: a rename moves
ONE side, so a DM's rename in one town parts them. Not routed (no kind is read; the pair is an identity across two records): a NAMED
LIMIT for the ids point, beside the pulse-time rows above (the walker's row relabelled at 4d15c91ef; (vi) below).

BIRTH ONLY (before any rename can exist): `generators/density/densityRoll.js:198-201` (orderedPowers), `applyDensityLaw.js:500-504`
(assignRoster's houses), both reached only through `assembleSettlement.js`.

ORDER ONLY (a whole list's print order; nothing picked or cut): `EventComposer.jsx:222`, `people/cardPowers.js:248` (after roster
place), `guardRules.js:277-278` (the message), `settlementPolitics.js:894/953` (member names), `factions/factionCatalog.js:116`,
`institutions/institutionTable.js:410`, `infoLure.js:502`, `display/cascadeBraid.js:441`, `townMap/ladderRead.js:82`.
NOT A PICK (key formation, dedupe by name, lookups): the table's 16 rows.

NOT IN THIS CENSUS: view-time HASH picks keyed by a power's name (A30, A15: (i) above), a separate class.

## (vi) K8-17: THE DEBT CRISIS's OWN POWER, AND THE WALKER's IDENTITY ROWS RE-READ (the chair's ruling K8-17 of 12:19 UTC on 2026-11-30), RENAME-BUILD 4

ROUTED: `facts/crisisBody.js :: crisisBodyOf` read the debt crisis's own power by its born NAME (`NO_FACE`: "Creditor's Representative")
although `kind.dmCreditor` is stored; the voices ask "crisis body: indebted" at VIEW time. Measured first (all 1,800, every power
renamed, `tools/debt-harness.jsx`): the debt fact flipped on C 5 | V 14 towns; the crisis card's quote moved on C dp-town-60, C
dp-metropolis-0, V dp-city-86. Red c3769f9ab ((z4), C dp-town-60), cure f4f71a655 (ONE clause: `kind.dmCreditor` first, the name only
where no kind is stored), the mutant (the name only) reds. `/creditor/` names one other born power on the corpora, C dp-city-113's "Crown
Creditors (Noble Coalition)", a debt town whose fact is true born and renamed by its face row: the stored verdict and the name rule agree on
every birth.
A LIMIT, named: the other crisis powers with no face row (`NO_FACE`: The Inquiry, Reform Movement / Journeymen's League, Newcomers'
Settlement / Departure Committee, Peace Movement, Revolt Leadership / Abolitionist Network) have no stored key; renamed, their fact
flips (recently_betrayed C 1 | V 7, insurgency C 0 | V 4, mass_migration C 3 | V 2 towns), but nothing asks those facts after birth
(`powerSiblings.js` and `narrativeText.js` at birth; the voices ask only indebted, routed, and religious_conversion, by the face row,
routed by `kind.dmFace`). For the ids point, or a stored verdict if a view-time reader ever asks them.

THE WALKER's IDENTITY ROWS RE-READ (`tests/architecture/powerKindNameReads.test.js`; each flagged line read; one line each):
- `crisis/crisisCast.js:701`: identity: `losers` is the stakes' `factionId`, a stored NAME the cascade rewrites (K8 (ii)), joined to the roster's current names.
- `display/defenseDisplay.js:928`: identity, and not a power: the live and fallen INSTITUTIONS' names, joined to the force entries.
- `display/governanceAccount.js:285`: identity: `already`, the names this account has printed, so a power is not printed twice.
- `display/stateProse/magicFlagTruth.js:36`: identity: the roster's category looked up by a backer's name, both read off the same record.
- `display/publicSafe.js:328, 418`: identity: the share's name shield (every current name) and its hidden set.
- `dossier/powerSupport.js:311, 314, 508, 558`: identity: the rivals set and the backing tallies keyed by the current names.
- `events/batch.js:459, 462-463`: identity: the event namespace, the record's current names.
- `roles/roleClass.js:121`: identity: `contestsNiche` (a stored name the cascade rewrites) joined to the governing set.
- `facts/crisisBody.js:49`: NOT identity, as the row said: CORRECTED (routed, above).
- `spatial/cultureDistance.js:184`: NOT "both sides": two towns' governing names compared ("same overlord"), and a rename moves ONE of them,
  so a DM's rename in one town parts them. No kind is read: a LIMIT for the ids point (the row corrected to say so).
