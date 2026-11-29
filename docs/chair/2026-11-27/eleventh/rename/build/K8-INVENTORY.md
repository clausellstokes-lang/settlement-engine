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
