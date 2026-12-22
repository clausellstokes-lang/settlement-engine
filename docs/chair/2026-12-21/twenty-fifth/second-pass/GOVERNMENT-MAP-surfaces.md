# surfaces: every place that reads the governing row (filed by the chair, 2026-12-22, for the builders of the governments; read at cb1d721e76)

Letters: N wants the government's name, P the power, S the share, I its id or address, X must be rewritten, x small or Realm only. A row whose last column is empty is told by GOVERNMENT-PLAN.md.


## 0. How to read this map


## 1. The Power page

| File and line | What it does | Letter | What must change |
|---|---|---|---|
| `tabs/PowerTab.jsx:86-109` RulingChain | The head of the page: "Who runs this settlement?" with rows "The power", "Seat held by", "The seat" | N P X | Three rows: Government (`government`), The seat (the power), Ruler (person, title). Drop "rule is carried by" and "Seat held by". Add the why-line under them |
| tabs/PowerTab.js |  | P X |  |
| `tabs/PowerTab.jsx:95` | Prints the seat row's standing "(dominant)" | S | The standing of the summed share, beside The seat |
| `tabs/PowerTab.jsx:112-154` ThePowers | The seat and its contenders, one card each | P S X | One card for the power in the seat; the summed standing |
| `tabs/PowerTab.jsx:126` | The word "Ruler" on the seat's card, a power | X | "In the seat" (the Ruler is now a person). Theirs to word |
| `tabs/PowerTab.jsx:132` | "Holds the seat of Military Council." | N X | Goes: the head of the page says it. If kept: "Rules by Military Council." |
| `tabs/PowerTab.jsx:117,137` factionSupport | "Institutions behind this power (N)" by the power's name | P X | The houses that backed the government's row join the power's list, each once |
| `tabs/PowerTab.jsx:168-180` TheFactions | "The Powers (N)" | P S X | Count falls by one where a pair folds |
| `tabs/PowerTab.jsx:208-256` PowerRow | One row a power: share, members, first three, description, quote, eye | P S X | Members of both names, each person once; one first, one second, one third; the summed share |
| `tabs/PowerTab.jsx:229-230` | "Holds power" / "Contests the seat" jump | P | Sits on the one row |
| `tabs/PowerTab.jsx:259-288` TheWeb | Ties by pair, and quarrels | P X | No tie of a power with its own government; two ties with a third power become one |
| `tabs/PowerTab.jsx:305-364` WhoRunsThisTown | The DM's panel | P N X | "The ruling three of the Military"; see section 3 |
| `tabs/PowerTab.jsx:367-390` TheLadder | One ladder line per row | P X | The government's own line goes |
| `tabs/PowerTab.jsx:396-409` focus | A link brings its row into view, by the id made from the name | X | A link to "Military Council" finds no row: send it to the seat's power or to the head of the page |
| tabs/PowerTab.jsx:426 |  | P |  |
| tabs/PowerTab.jsx:193 noShareOf |  | S |  |
| tabs/powerView.js:26-29 |  | P |  |
| `tabs/powerView.js:36` | Chip word "Government" for the archetype | X | A power's chip may no longer read Government; Elders and Officials need a chip word of their own |
| `tabs/powerView.js:49-55` seatListTitle | "The Seat and Its Contenders (N)", "The Seat", "Contenders for the Seat (N)" | P | Words stand |
| `tabs/powerView.js:80-81` seatShownOf | The seat's power first, the rest A to Z | P | None |
| `tabs/power/PowerStrata.jsx:92` rulerRiskOf | Coup risk of the seat | P S X | Challengers must not include the seat's own power; the threshold meets a larger number |
| `tabs/power/PowerStrata.jsx:139-263, 274-317, 320-388, 418, 483, 499` | The old twin of the page, no longer mounted as a page | P X | Same words as the live page if it stays; best deleted |
| `tabs/power/PowerStrata.jsx:403` highQuarrelPairsOf | Quarrels for the web | P X | Drop a self-pair |
| tabs/power/PowerStrata.js |  | P X |  |
| `tabs/WhoRunsThisTownPanel.jsx:59-109` | Older twin of the DM's panel | P N | Same change as the live one |
| `src/components/new/powerDeskRead.js:36` | hands `governingName` to the desk | N X | Hand `government` for the words, the power for the weights |
| `src/components/new/powerDeskRead.js:167` powerLadderRowsOf | A ladder line per roster row | P | One fewer |
| `src/components/new/powerDeskRead.js` powerDeskReadings | Coup contenders and the seat's lens | P S | Reads the one row |
| src/domain/dossier/powerStrata.js:68 rulingHouseApartOf |  | I X |  |
| `src/domain/dossier/powerStrata.js:167-241` derivePowerStrata | The page's powers and roster; `seatOf` at 201, roster with the government in it at 225 | P S X | One row; `seatOf` becomes the government's name or goes |
| `src/domain/dossier/powerStrata.js:394-480` rulingChainOf | Power, holder, person, absence | N P X | Answers government, seat, ruler |
| `src/domain/dossier/powerStrata.js:502-531` outranking | Who outweighs the seat | S X | Today it can name the seat's own power (11 of 240); cannot after the sum |
| `src/domain/dossier/powerStrata.js:561-595` deciderOf, crisisNoteFor | "Holds the title; the decisions that matter are made by " | P X | Must never set a government against its own power |
| `src/domain/dossier/powerStrata.js:639-664` powerDescShownOf | The seat row's description, which describes the government | N P X | Two texts: the government's by the head of the page, the power's on its row |
| `src/domain/display/stateProse/powerStateProse.js:1000-1184` | Fills {seat} and {faction}, both from the one name | N P X | {seat} = government; {faction} = the power. In DS-POW-2 {seat} is left empty and can now be filled |
| `src/domain/display/stateProse/powerStateProse.js:382` governingSharePoolKey | Which pool by the seat's share ("outweighs every other power put together") | S X | Fires far more often after the sum: measure the bands again |
| `src/domain/display/stateProse/powerStateProse.js:414` stabilityLensPoolKey | Lens by the powers | P S | Reads the one row |
| `src/domain/display/stateProse/powerStateProse.js:564` seatVacantOf | `vacant` on the governing row | I | New home for `vacant` |
| `src/domain/display/stateProse/powerStateProse.js:835-846` advised pair | A tie of the seat with another power | P X | By the power's name; no self-pair |
| src/domain/display/stateProse/powerStateProse.js:1207 flagsBorne |  | P |  |
| `src/domain/display/governanceAccount.js:169` standingSentence | "Few in X still accept the Military Council's right to rule." | N | From `government` |
| `src/domain/display/governanceAccount.js:215` estrangedPowersOf | Powers at odds with the seat, by pair | P X | By the power's name; otherwise it finds none, silently |
| `src/domain/display/governanceAccount.js:279` fractureBlocsOf | The other powers in a fracture | P | None |
| `src/domain/display/governanceAccount.js:317` governanceAccountOf | The governance paragraph | N P | Government in the words, power in the ties |
| `src/domain/display/governingModifierWords.js` | "mage counsel", "armed sway" and the rest, from the seat row's modifier | N P | Belongs to the government; its home must move with it |

### 1b. Blocs, movements and stand-in governments on the same lists

| What | Names met (times) | To be tied to |
|---|---|---|
| Blocs of trade | The Merchant Bloc 13, The Trade Compact 12, The Guild Alliance 11, The Commercial Circle 7 | Merchants or Artisans |
| Blocs of birth | The Highborn Circle 10, The Peerage 6, The Old Houses 2, The Landed Bloc 1 | Nobility or Gentry |
| Blocs of arms | The Shield Compact 7, The Order of the Watch 5, The Garrison Bloc 4 | Military |
| Blocs of magic | The Mages' Compact 6, The Enlightened 4, The Tower Alliance 2, The Arcane Circle 1 | Mages |
| Blocs of faith | The Devout Circle 5, The Clergy Alliance 5, The Faithful Assembly 3, The Holy Compact 3 | Religion |
| Of no kind | The Independent Bloc 6, The Common Interest 1, Third Bloc (Neutrals) 1 | Nobody named: a ruling is needed |
| A crisis's powers | Grain Holders 13, Revolt Leadership 6, Creditor's Representative 2, Reform Movement 1, New Faith Community 1, Occupation Authority 1, Resistance Network 1, The Inquiry 1, Monster Hunters / Adventurers 1 | Ruling needed one by one: some are true outsiders |
| Governments standing as powers | Quarantine Council 6, War Council 2, People's Council 1, Reform Stewards' Coalition 1 | A government can be no power: its power is Officials, Military, the people, Officials |

## 2. The sliders, the renaming page, Edit mode

| File and line | What it does | Letter | What must change |
|---|---|---|---|
| src/domain/dossier/powerSupport.js:270 listedPowersOf |  | P X |  |
| `src/domain/dossier/powerSupport.js:293-319` | A house's points and stored pushes, by name | P X | A push stored on the government's name is ADDED to the power's on opening, the whole kept at 100 |
| `src/domain/dossier/powerSupport.js:280` basePointsFrom | A house with no backer goes to the seat at 100 | P | The power in the seat |
| `src/domain/dossier/powerSupport.js:168-183` powerIndex | Government houses to the seat; the seat left out among its own kind's leaders | P X | The exception goes: the power leads its kind and holds the seat |
| `src/domain/dossier/powerSupport.js:587` dealDoubledNiches | Shares houses between a government and the power of the same kind | I X | Exists only because of the doubled rows |
| `src/domain/dossier/powerSupport.js:496` houseBacksShownOf | "Backs" lines | P X | One name |
| `src/domain/dossier/powerSupport.js:702` backingLedger | Compares houses and shares | S | Totals change |
| `src/domain/dossier/powerSupport.js:748` deriveFactionSupport | Houses behind each power | P | Joined |
| `src/domain/dossier/powerSupport.js:787` institutionBackers | The print's Backs | P | Joined |
| src/domain/dossier/powerSupport.js:445-469 |  | P X |  |
| `src/components/townPages/TownBacksPage.jsx:158` | The sliders' page | P X | One slider fewer |
| `src/components/townPages/backsProjection.js:21-76` | What the change would do: influence, contends, outranks | P S X | "Most influence" and "outranks the ruler" can name the seat's own power today |
| `src/domain/townEdit/backsFeed.js:121-256` | Feeds pushes into the shares | P S | The seat is the one marked row; the carried figure (`backsShift`) of two rows is added |
| `src/domain/townEdit/houseBacks.js:53` | Saves a line of names | P X | Refuses the government's name; an old line holding it is read as the power |
| `src/domain/townEdit/townWeight.js:104-128, 190-199` | A government house weighs on the seat | P | The power |
| `src/domain/townEdit/weightSeam.js:44-131` | Lays the weighed shares | S | One row |
| `src/domain/townEdit/houseAdd.js:331`, `houseRemove.js:322`, `houseCrisis.js:259, 397`, `removePerson.js:149, 317-320` | Name the seat's power in the receipt | P N | `seat_passed` and `seat_empty` lines speak of the government; the key is the power |
| `src/domain/townEdit/addPerson.js:195-196`, `personAttribute.js:725`, `removePerson.js:206` | Hand the government's name to the makers of people | N | Already `.government` |
| src/domain/townEdit/crimeRule.js:45-57 |  | P X |  |
| `src/domain/townEdit/powerRename.js:72` | Which powers can be renamed | P X | The government is no longer one of them |
| `src/components/townPages/TownPowersPage.jsx:78-82, 247-256` | "The Powers": one field per row | P N X | The maker loses the only way to rename the government: a field "Government" of its own |
| src/components/townPages/renameHides.js:157 |  | X |  |
| `src/components/settlementDetail/SettlementDetailEditNames.jsx:37-42` | The Library's Edit Names, group "Powers" | P N X | As above: a field of its own |
| `src/components/dossier/WorkbenchFactionRename.jsx:45, 71, 115` | The workbench's renaming of a power, by its place in the list | P X | No government among them; "carries through the governing seat" stands |
| `src/components/dossier/WorkbenchProseEditor.jsx:54, 202` | Edits a power's description by its place | P N X | The government's description needs its own door |
| `src/domain/factionRename.js:364-365, 1136-1196` | Renames `governingName` and `government` together where they match | N P X | Renaming a power must not touch `government`, and the other way about; sentences naming either follow their own |
| `src/domain/factionRename.js:1143-1161` | Stores what kind a renamed seat was, from `government` | N P X | Split: kind of the power, form of the government |
| src/domain/powerNameHeld.js:69, 191-195, src/domain/powerNameHidden.js:31 |  | P N |  |
| `src/domain/edit/fieldDeclarations.js:117-122` | The field "Governing seat", written at `governingName`, chosen from the powers | P | Choices are true powers; add a Government field |
| `src/domain/edit/recordInvariants.js:304-306, 377` | `governingName` must be the marked row's name | P I | Holds if `governingName` is the power's; fails at once if someone puts the government there |
| `src/domain/edit/recordRegister.js:246-307` | The registry of parts, shares sum to 100 | S I | Sum still 100 after adding |
| `src/domain/edit/operations.js:298`, `guardRules.js:138, 423-426`, `pools.js:229`, `mergeConsequence.js:171` | Move the mark; guard; pool of powers | P I | Read the one row |
| `src/store/settlementRenameHelpers.js:392-446`, `settlementPendingEdits.js:210-388`, `settlementPendingEditWriters.js:121`, `settlementSlice.js:714` | A pending rename holds the row's PLACE in the list | P X | A rename saved before the fold points at the wrong power after it: hold the name |
| `src/store/settlementSliceHelpers.js:163` | Where an edited description is written, by place | I X | As above |
| `src/store/settlementSlice.js:1378-1380` | Clears an event's marks from rows | I | None |
| `src/store/operationRegistry.js:299` | "Renames a power and carries the new name through  the governing seat " | P | Words stand; add one for the government |
| `src/components/dossier/CascadePreviewPanel.jsx:263` | "N powers" in the count of what an edit touches | S | Count only |

## 3. People, Institutions, the other tabs

| File and line | What it does | Letter | What must change |
|---|---|---|---|
| `tabs/peopleView.js:100` groupsOf | People under their first power: a group "Military Council" beside a group "Military" | P X | One group |
| `tabs/peopleView.js:110-119, 144, 172` powerTailOf | "Mayor, first of Military Council  member of Military" | N P X | "Mayor, first of the Military". The office may keep the government: "Mayor of the Military Council" |
| `src/components/new/npcComponents.jsx:92, 301` | The same line; search by power | P X | As above; a search for the government's name must still find its people |
| `src/domain/people/cardPowers.js:45` governingNameOf | The seat's name | P N X | Split in two: some callers join by it, some print it |
| `src/domain/people/cardPowers.js:78-104` cardPowerLine, caretakerFormOf | The ranks line; the caretaker's word from "Household Council" | P N | Ranks from the power, caretaker from the government |
| `src/domain/people/membership.js:93-97` powerOrderOf | The seat first, then the roster | P | None |
| src/domain/people/cardVeil.js:105-109, 118-122 |  | X |  |
| `src/domain/people/seatKeeper.js:30-48, 95` | Empty seat; "<form> <name> keeps the seat meanwhile." | N P X | `governmentOf` reads the row's name: must read `government`; the keeper is the power's first |
| `src/domain/people/patronage.js:82-103, 161` | The ruling three, and each patron's strength from the shares | P S X | The three are first, second and third of ONE power; its strength is the sum, which moves who can be whose patron |
| `src/domain/people/patronage.js:208-237` hallOf, dmPowerViewOf | The hall's state | P N | The hall is the government; its people are the power's |
| `src/data/people/dmPowerLines.js:104-170` | "The ruling three of X", "The head of X answers to " | P N X | "The ruling three" are of the power; the hall lines keep the government's name |
| src/domain/people/allegiance.js:166-226 |  | P X |  |
| src/domain/people/hallCapture.js:94-173 |  | P X |  |
| `src/domain/people/stressPowerFaces.js:40, 77-89` | "No one leads this yet" for a crisis's power | P | None |
| `tabs/institutionsHelpers.js:87` | The Backs line; can print "The Military Council, The Military" | P X | One |
| `tabs/institutionsHelpers.js:131-133` seatHouseFaceOf | The person who faces the seat's house | P | The Ruler |
| `tabs/institutionsHelpers.js:173` rosterPowerNames | The powers the inline Backs editor offers | P X | No government |
| `tabs/InstitutionsTab.jsx:116-126, 163-171, 275-291` | The Backs editor and line | P X | As above |
| `src/components/new/overviewIdentity.js:22`, `tabs/OverviewTab.jsx:257-266` | "Governed by: Military Council  Stable" | N X | "Government: Military Council"  the stability. Reads `governingName` first: turn the order round |
| `src/domain/summary/settlementQuickGuide.js:579-589` governsLine | Composes it, `governingName` first | N X | `government` first, or the row will read "Military" |
| `src/domain/summary/settlementQuickGuide.js:553` governmentSeatName | The HOUSE where decisions are made ("the City hall") | N | None: a house |
| `src/domain/summary/settlementQuickGuide.js:965-993` | "<governing> governs; the balance of power is <stability>." No surface prints it (composed by nobody) | N X | As governsLine if ever used |
| `tabs/OverviewTab.jsx:228-231` | The pressure line, stored: "The Guild Council is playing the outbreak down" | N | Stored text with the government's name: stands, and must not be folded into the power |
| tabs/OverviewTab.jsx:371, tabs/HistoryTab.jsx:113 |  | P X |  |
| `src/components/new/SummaryTab.jsx:37, 45, 49-110, 127, 255` | "Power rests with ", the bar. No page mounts it | P S X | Delete, or read the government |
| `src/components/new/dailyLifeLogic.js:36-39, 140-142` | Hands the seat's row on; no page prints it | I | `government` and the power |
| `src/domain/dailyLife.js:569` withGovernment | Fills {gov}: "Many here feel that the Military Council no longer listens" | N | Already `.government`: right as it is |
| src/domain/dailyLife.js:744-757 |  | S X |  |
| `src/data/dailyLife/commonerResentments.js:59-95`, `outsiderImpressions.js:178-181` | The {gov} lines | N | None |
| `src/components/new/generalDeskRead.js:268, 290`, `src/domain/display/stateProse/generalStateProse.js:2207` | "{governing} rules {settlement}, but the market grumbles about it openly." | N X | Hand `government` |
| src/domain/hookEscalation.js:554-564 |  | N X |  |
| `src/domain/hookEscalation.js:572-590` | The two strongest close together: a split. Can pair a government with its own power | S X | Cannot after the sum; the clock appears less often |
| tabs/DefenseTab.jsx:301, 507-513 |  | P X |  |
| `src/domain/display/stateProse/defenseStateProse.js:1141` | {seat} from `government` | N | Already right |
| src/domain/display/defenseDisplay.js:865, 900, src/domain/facts/criminalStructureKey.js:38-60, 136 |  | P X |  |
| `src/domain/display/guardLineUnderTheLaw.js:222-234` | Renamed powers in the guard's sentence | P | None |
| src/domain/facts/beneathTheWalls.js:77, src/generators/safetyProfile.js:286, 452, 492, 738 |  | P |  |
| `tabs/SubstrateTab.jsx:51, 120, 164`, `src/domain/display/rulingAuthorityShown.js` | "Ruling authority" band | S | A band; none |
| `tabs/CrisisTab.jsx` through `src/domain/crisis/crisisCast.js:614-660` | Who gains and who loses, one line a power | P X | "Military gains" beside "Military Council: the seat bears the blame" was two rows; one power now needs one line, "gains and loses by it at once" |
| `src/domain/crisis/crisisCast.js:687-703, 798-820, 866` | Who bears the brunt, the rival, the seat's house | P X | The rival can be the seat's own power today |
| `src/domain/crisis/crisisPage.js:64-68, 236-243, 262` | "it governs here" for the government | P | On the power's row it is still true |
| `src/domain/dossier/faithReading.js:285-307` | A faith's power that outweighs the governor: "the real political weight" | P S X | Where Religion holds the seat, today a "contender" of its own council; the sum cures it |
| `src/domain/traditions/politics.js:145-158` | Which power owns a festival; "seat" is one kind of owner | P X | Owner stored by name ("Military Council"): fold to the power |
| `src/domain/traditions/traditionDescription.js:194, 405, 415, 433` | Names the owner only where the record has a row of that name | P N X | An old festival owned by the government falls silent unless folded |
| `src/domain/rumors/townRumors.js:159, 215-223, 262-376` | Which powers rumours name; the seat's names are kept out | P X | The seat's names = government and power both, or a rumour names one the rule excluded. Stored rumour ids that name it must still resolve |
| `src/domain/voices/cardsOf.js:205-216, 350, 432`, `src/domain/voices/personGrounds.js:160-170`, `src/data/voices/saidLines.js` (136 lines with a name slot) | Quotes; {seat} = the government's name; both rows "of the seat" | N P X | {seat} from `government`; the set of two names becomes one power |
| `src/domain/voices/cardIds.js:34`, `src/domain/voices/roots.js:146` | The quote's card by the power's name | P X | The government's card and its quote go; the power's quote may be redealt |
| `src/domain/dossier/plotHooks.js:462` | Camps in a hook | P | New names on opening |
| `src/domain/display/institutionBackingFaction.js:41-44` | A power behind a house | P | One row |
| `src/domain/display/tensionCauseHolds.js:50-60` | "Governed by trade": the seat's row of the kind economy | P | Now by the power: Merchants or Artisans in the seat |
| `src/domain/display/stateProse/magicFlagTruth.js:31`, `src/domain/facts/magic.js:74` | Magic holds the seat | P | By the power |
| `src/domain/facts/rulerKind.js:29`, `src/domain/facts/rulingBody.js:45-48` | The kind of ruler; whether a body rules | N | Already read `government`. The stored verdict of a renamed seat sits on the row and must move to the government's record |
| `src/domain/facts/officeForms.js:70-76` | Which offices stand (a mayor, a steward), from the governing ROW's name | N X | Must read `government`: from "Military" it finds no office at all |
| `src/domain/facts/seatHeld.js:26-49` | Does either person belong to the seat: joins memberships by `government` | P X | The reverse trap: must join by the POWER's name, or it answers "no" for everyone |
| `src/domain/facts/sovereign.js:90` | A sovereign's words, from both names and every row | N | None |
| `src/domain/facts/seatMembers.js:46`, `seatOutranked.js:38-40`, `rivalPower.js:37`, `officialsInPay.js:34, 58`, `crisisBody.js:49` | Members, weight and rivals of the seat | P S X | By the power; seatOutranked no longer set off by the seat's own power |
| `src/components/dossier/EngineSections.jsx:229-300` | "Ruler: Military Council", "Coup risk", "Contenders", "Lineage". Exported, imported by nobody | N X | A government called a Ruler: delete, or "Government:" |
| `src/components/PipelineRail.jsx:134` through `src/domain/simulationSpine.js:480-495` | "It is ruled by an arcane council." | N P | `government`. Its two-name branch wakes tomorrow and prints "a military council, currently Military": reword "a military council, for the Military" |
| `src/domain/simulationSpine.js:499-525` | "Its real power lies with " | S X | The top power against the seat: today can name the seat's own power |
| `src/domain/causalViews.js:58` | Reads the same spine | N | Follows |
| `src/domain/display/npcInteriorityRead.js:200` | "Took the governing seat <power> (coup)." | P | None |
| `src/domain/display/tracePresentation.js:23` | Label "Governing power" in the working's trace | P | "The seat" |
| src/domain/coherence/seatHolderFindings.js:106, crisisFactFindings.js:193, pageCensusFindings.js:292 |  | P I |  |
| `src/data/tensionSidePower.js:33-38` | Names the seat in a trouble's sentence ("the Merchant Guilds rule"), and a kind's ONE power | N P X | Where both a council and its power were of one kind the sentence was refused; after the fold it speaks |
| src/domain/corruption.js:699-701, src/domain/facts/rivalRings.js:33-35 |  | P S X |  |
| `src/domain/roles/roleClass.js:117-122` | Which powers count as one office, by the governing names and `contestsNiche` | P X | Takes both names, so a government's name in `governingName` would do no harm; `contestsNiche` holding a government's name must be folded |
| `src/domain/institutions/institutionTable.js:404-408` | The offices of the town, the seat's name among them | N X | Reads the row's name: must read `government` |
| `src/domain/institutions/backingBase.js:59-66` | The form of rule and the leading power of each kind, the seat left out | N P X | The form from `government`; the seat's power is now also its kind's leader |
| `src/domain/causalState.js:683-694, 900-902` | The ruling authority's figure, by the name; order and disorder by the government | P N X | By the power for the first; the second already reads `government` |
| `src/domain/factions/rulerPlace.js:48-60` | How many open powers outweigh the seat, which costs it legitimacy | S X | The seat is heavier, so fewer do: legitimacy rises across the board. Measure |
| `src/domain/factions/clergyLines.js:21-31` | The clergy's line "at the margins" against the seat's share | S X | Where Religion holds the seat the line must not stand on its card |
| `src/domain/seat/seatCircumstances.js:95-104` | The open powers that are not in the seat, the strongest of a kind | P X | Must not count the seat's own power among its challengers |
| `src/domain/dossier/seatHolder.js:111-122` | The people who may be the ruler, by the governing row's members | P X | Members of the power; titles by the government |
| `src/domain/timeProgression.js:294-302` | A change of standing reaches the town's legitimacy through the governing name | P | Right if `governingName` is the power's |
| `src/domain/institutionRename.js:247-251` | The registry says the government's name moves with the power's | N X | The reason given is no longer true |
| `src/domain/summary/tonightSheet.js:29, 586-595` | Tonight at the table: the person who holds the seat | P | The Ruler |

## 4. Search, links, Library, Gallery, shared pages, the site's cards

| File and line | What it does | Letter | What must change |
|---|---|---|---|
| `src/domain/dossier/entityLinks.js:408-425` | A link target per row, id made from the name | P X | "Military Council" loses its target: give the seat's power an alias id for the government's name (`aliasIds` is there already) |
| `src/domain/dossier/linkMentions.js:57` | Links names in sentences | P N X | A government's name in a sentence links to the head of the Power page |
| `src/domain/dossier/dossierSearch.js:326-336` | A result per power, by share | P S X | One result fewer; typing the government's name must still find something |
| `src/components/dossier/DossierSearchResults.jsx:76-86, 159-166` | Draws a power's row in the results | P S | As the Power page's row |
| `src/components/library/LibraryToolbar.jsx:123-124` | Library search over the first twenty powers' names | P N X | Add `government`, or a search for "council" finds nothing |
| `src/components/ChroniclePanel.jsx:258-261` | "Powers" and "Conflicts" of a compared version | P N X | Add Government; an old version still holds both rows |
| src/lib/gallery.js:742-749, 789 |  | N |  |
| src/lib/galleryListingFacts.js:33, src/components/ShareToGallery.jsx:86 |  | N |  |
| src/components/gallery/GalleryCard.jsx:49, GalleryListCard.jsx:153 |  | N |  |
| `src/lib/shareImage.js:70-96` | The picture's chip "Rule" | N | Safe; the label "Government" |
| `supabase/functions/og-image/index.ts:146, 234` | The same chip in a link's preview | N | Label "Government" |
| supabase/migrations/147_sql:122-124 (and 063, 071 before it) |  | N |  |
| src/components/new/publicProseCompose.js:79-111, 211 |  | N P X |  |
| src/domain/display/publicSafe.js:370, 517-524 |  | P X |  |
| src/domain/display/publicSafe.js:547-570 |  | P X |  |
| src/domain/display/publicSafe.js:1155-1175 |  | P X |  |
| src/domain/display/publicSafe.js:1187-1192 |  | P X |  |
| src/domain/display/galleryVeil.js:204-210 |  | P S X |  |
| src/domain/display/galleryVeil.js:357-366 |  | P |  |
| `src/domain/display/unseenCaptureIds.js:285-291, 439-452, 517, 616-621` | Which cards are open, by id | P X | Ids of the folded row |
| `src/domain/display/nameOnlyCard.js:69`, `keptEntityRefs.js:41-46` | Name-only cards; which links are kept | P X | A link in AI text to the government's id is unwrapped to plain words: acceptable |
| src/domain/display/playersFeedAtRest.js:59, veilWithheld.js:237 |  | P |  |
| `src/domain/display/visibilityAudit.js:44` | A sample record for the check | I | New shape |
| `src/domain/display/printedFigures.js:100`, `powersStrongestFirst.js:18` | Shares as printed, one "Dominant" | S X | Bands dealt again after the sum |
| supabase/migrations/217_sql:515-534, 698, 1661, 2144, 2216, 225_sql:702, 766-804, 1227-1279, 226_sql:68, 227_sql:252, 324-397 |  | P X |  |
| `src/lib/structuralFingerprint.js:216, 226-261`, `generationTelemetry.js:127-145`, `src/store/settlementGenerateAction.js:896` | Counts for the site's own figures | S I | `faction_count` falls by one: a break in the series |
| `src/lib/entities.js:146` | Makes the id from the name | P I | None |
| `src/lib/narrativeMutations.js:52` | Class of the change `changeGovernment` | I | None |
| `src/components with `src/data/sampleDossier.json` | "3 powers" of the home page's sample: The Garrison, Salt Merchants' Guild, Sanctuary of the Lantern | P | Hand-written, no government at all; names are not the site's powers |
| `src/components 162-163` | "Elder Council and Religious Authorities are fighting for the same supporters." | P X | A government as a power, and an old name: "The Elders and Religion " |
| src/data/foundingSeeds.js:94-107 |  | P N X |  |
| src/components/organic/samples/look/LookOverview.jsx:24, 90, src/components/organic/samples/towns/{city,thorp}.*.json |  | N P S X |  |

## 5. The print, Foundry, the exports

| File and line | What it does | Letter | What must change |
|---|---|---|---|
| `src/pdf/lib/viewModel.js:206-208, 221, 288` | The governing row | P | The power |
| `src/pdf/lib/viewModel.js:249, 299, 549` | `governmentType`: a field no maker writes; null in all five places printed | N X | Read `government`. Then every "Government" row below wakes |
| `src/pdf/lib/viewModel.js:250, 310` | `governingName` = the row's name | N P X | Two fields: government and seat |
| `src/pdf/lib/viewModel.js:261-264, 478-508` | Powers and the bar, by share | S X | One bar |
| `src/pdf/lib/viewModel.js:419` | Count of powers | S | One fewer |
| `src/pdf/lib/viewModel.js:554-561` | Earlier governments | N | None: names of governments. Stored rows use `label`, which this does not read |
| `src/pdf/lib/viewModel.js:721, 798` | Each person's line | P X | As peopleView |
| `src/pdf/lib/viewModel.js:822, 911` | Powers in the web | P | One fewer |
| `src/pdf/lib/headlines.js:200-235` powerHeadline | "Ducal Governorship governs, with 6 other powers "; "Guild Council holds the seat, but more weight lies with Religion." | N P S X | Can say a government is outweighed by its own power (7 of 240 where that power leads). "The Merchants govern through a Guild Council, but more weight lies with Religion." |
| `src/pdf/lib/headlines.js:486-507` npcsHeadline | ", the governor, first of the Ducal Governorship, carries the most weight." | P X | "first of the Nobility" |
| `src/pdf/sections/PowerStructure.jsx:79` box | "GOVERNING" with the row's name, kind, modifier | N P | "GOVERNMENT" and "THE SEAT" and "RULER" |
| src/pdf/sections/PowerStructure.jsx:97 |  | P |  |
| `src/pdf/sections/PowerStructure.jsx:112-128` | The "GOVERNANCE" paragraph | N | Follows governanceAccount |
| `src/pdf/sections/PowerStructure.jsx:137-143` | "POWER DISTRIBUTION" bar; a row with no kind is coloured as government | S X | One bar segment |
| `src/pdf/sections/PowerStructure.jsx:153-240` | "POWERS" cards, tag "Governing", pill "Power 38" | P S X | Tag "In the seat", the summed figure |
| `src/pdf/sections/PowerStructure.jsx:188` | "Held under <occupier> by right of conquest" | P | The occupier's name, see warStatus |
| `src/pdf/sections/Cover.jsx:169-172, 295-317` | "GOVERNED BY Military Council" | N X | "GOVERNMENT Military Council". With both fields filled it would print the name twice |
| `src/pdf/sections/IdentityDailyLife.jsx:56` | "Government" row, never printed today | N X | Wakes, and repeats the Power chapter: decide once |
| `src/pdf/sections/IdentityDailyLife.jsx:83` | Opens the facts box when a governing name stands | I | None |
| `src/pdf/sections/WhoRunsThisTown.jsx:44` | "THE RULING THREE OF " | P | The power |
| `src/pdf/sections/Institutions.jsx:59` | Backs | P X | One |
| src/pdf/lib/viewModelBodySlices.js:189, src/pdf/sections/DefenseSecurity.jsx:297-303 |  | P X |  |
| `src/pdf/sections/NPCQuickRef.jsx:66, 128`, `NotableNPCs.jsx:183, 405` | Column "POWER" for each person | P X | The power, never the government |
| `src/pdf/sections/CrisisSections.jsx` | The crisis's stakes | P X | As the Crisis tab |
| `src/pdf/sections/FaithWar.jsx:214, 239` | "Held under <occupier>" | P | None |
| `src/pdf/primitives/StateProse.jsx:86` | Label "The shape of authority" | N | None |
| `src/utils/generateSettlementPDF.js:389` | Stress types for the account | I | None |
| `src/foundry/journalPages.js:120, 270` | "Government", from the empty field: never printed today | N X | Wakes with `government` |
| `src/foundry/journalPages.js:274-276` | "## Powers", "**Ducal Governorship** *(governing)*: " | P S X | "**Nobility** *(in the seat)*" |
| `src/foundry/journalPages.js:291` | "Governing power: Ducal Governorship" | N P X | "Government: Ducal Governorship" and "The seat: Nobility" |
| `src/foundry/journalPages.js:243` | Hooks' group "Powers" | P | None |
| `foundry-module/scripts/build-journals.js:171-180` | "## Factions": every row of the raw record | P X | The raw record must already be folded; add Government; "Powers", not "Factions" |
| src/lib/worldExport.js |  | P X |  |
| `src/utils/generateCampaignPDF.js:766-795`, `src/utils/generateWorldBook.js` | The Realm's books | P | Follow the view model and the feed |
| `mcp-server/src/tools.js` | Tools for other programs; no read of the powers found | I | None |

## 6. What the AI is told

| File and line | What it does | Letter | What must change |
|---|---|---|---|
| `supabase/functions/generate-narrative/prompts.ts:216-241` | `government: { type, governingFaction }`: today the same name twice | N P | `type` = government; `governingFaction` = the power. Tell the model which is which |
| `supabase/functions/generate-narrative/prompts.ts:242-247` | The first six rows, with `isGoverning` and power | P S X | The government no longer takes a place; a sixth true power comes in |
| `supabase/functions/generate-narrative/prompts.ts:569-597` | Rewrites each power's description, matched BY PLACE in the list; "Keep name, governing status, and power level EXACT" | P X | A rewrite in flight over the fold lands on the wrong power. The government's description loses its rewrite |
| `supabase/functions/generate-narrative/prompts.ts:600-629` | Conflicts and the recent-conflict line, "Keep faction names EXACT" | P N X | Parties are powers; the stored line may hold the government's name |
| `supabase/functions/generate-narrative/prompts.ts:881-891, 916-925, 984-995, 1067-1106` | The first 3, 4 or 6 powers for the smaller tasks | P S X | As the first six |
| `supabase/functions/generate-narrative/prompts.ts:958-960` | Ties between named people, houses and powers, "ONLY use names that appear" | P X | The government is not in the list, so the model may not name it: allow it |
| supabase/functions/generate-narrative/prompts.ts:1429-1437 |  | P X |  |
| `supabase/functions/generate-narrative/entityRefWrapper.ts:106-111, 190-195` | Link tokens for every row | P N X | The government's name is no longer wrapped, or wrapped to the seat |
| `src/generators/aiLayer.js:92-93, 167-171, 253-255` | "Governing: Arcane Council (27 in 100)" and "Factions (5): Arcane Council (27 in 100); " | N P S X | "Government: Arcane Council. In the seat: Mages (27 in 100)." and the powers alone |
| `src/generators/aiLayer.js:275` | "Government: <houses>", the houses of that kind | N X | Clashes with the new word: "Government houses:" |
| `src/generators/aiLayer.js:349, 373, 415` | The text without AI: "Power gathers around Arcane Council (27 in 100)", "Governed by " | N S X | Government in the words, no figure |
| `src/domain/aiGrounding.js:270, 394, 433-448, 545` | The grounding: every power's profile, the spine, "Factions: 5." | P N S | Follows; add the government |
| `src/domain/factionProfile.js:259-272` | Legitimacy goes to the governing row | P X | To the power in the seat; `governingName` must be the power's |
| `src/domain/ai/personaSlicer.js:160-162` | A person's power, and the first eight | P X | As above |
| `src/domain/ai/suggestedQuestions.js:40` | Whether there are powers | I | None |
| `src/domain/aiOverlayVerifier.js:118, 386, 504-518` | Checks the AI's copy against the record, by name | P X | An old copy with two rows fails against a folded record: fold both, or neither |
| `src/store/aiSlice.js:856-857`, `aiOverlayLifecycle.js` | Renames inside the AI's copy | P N | Government and power apart |
| `src/store/aiRequestLifecycle.js:13-16` | "Reweaving faction blurbs" | P | "powers" (words only) |
| `supabase/functions/parley/parleyCore.ts:228` | "speaking as its governing seat" | P | None |
| supabase/functions/_shared/aiGroundingBundle.js, aiCharterBundle.js, aiOutputSchemaBundle.js, engineBundle.js |  | I |  |

## 8. The Realm, events, the Compendium, About and Guide

| File and line | What it does | Letter | What must change |
|---|---|---|---|
| `src/components/map/WarResolveSection.jsx:119-121`, `src/domain/display/warResolve.js:214-237` | "Guild Council  Guild Council  names" | N P X | Prints the name twice today; the fold makes it right |
| `src/domain/display/warStatus.js:333` | The occupier's name from `governingName` | P X | Printed by SessionMode, the map's tooltip and the print: a power, "Held under the Military" |
| `src/domain/dossier/realmEntityWeb.js:162-187, 220` | Person, power, seat, settlement as a chain; the seat's step dropped when it is the same power | P N X | The seat's step collapses for every member of the ruling power |
| `src/components/map/WorldPulseData.js:125-131` | A change of government, in three chips | N | Government words |
| `src/components/map/NpcTrailSection.jsx:44-47` | Ladders by the power's key | P X | Keys of the folded row |
| `src/domain/events/affordanceManifest.js:228-233, 456-467` | Who may take the seat: every row but the marked one | P X | Today the maker is offered "Military" as a rival to "Military Council" |
| `src/domain/events/registry.js:573`, `registryProse.js:137-140` | "Change ruling power": "The governing body persists; who commands it changes, and the government type reshapes to the new power's preference." | P N | Already the owner's idea; only the code behind it contradicted it |
| `src/domain/events/mutateWorld.js:754` | "X took power by coup; the government now sits as a Y." | P N | Right as it is |
| src/components/settlement/EventComposer.jsx:178, 186-222, src/components/settlement/eventComposer/EventComposerTargetField.jsx:90 |  | P X |  |
| src/components/settlement/eventComposer/EventComposerCorruptionFields.jsx:66 |  | P |  |
| `src/domain/worldPulse/coup.js:151-211`, `deploymentReturn.js:574-589` | Herald lines: "Guild Council fell. Military now commands the government" | P N X | "The Merchants fell. The Military now rules." |
| `src/domain/worldPulse/treasuryNews.js:54-58` | "Guild Council of X" as the court in news of the vault | N X | `government`; else "Merchants of X" |
| `src/domain/worldPulse/lineageNews.js:53-57`, `src/domain/worldPulse/dispositionNews.js:125-134` | The governing "house" in news | P | The power, "the Merchants" |
| `src/domain/spatial/cultureDistance.js:183-184` | Two towns answer to one sovereign if `governingName` is the same string | P X | With plain names every two towns ruled by "Military" would share a sovereign. Already loose today with "Town Council" |
| `src/components/settlements/LivingWorldGates.jsx:67` | "conquests change rulers" | P | None |
| `src/domain/compendium/generated/compendiumData.generated.js` powerStructure.note, drawn at `src/components/compendium/CatalogTabs.jsx:128` | "A settlement's government type is the name of the power that governs it." | N X | The one sentence that states the old idea. "A power holds the seat; the government is the way it rules." |
| The same file, factionArchetypes[0], drawn at `CatalogTabs.jsx:125` | "Government: The ruling administration and its offices." under "Kinds of power" | N X | Government is not a kind of power: Elders and Officials |
| The same file, bandLadders[11], [12], causal.variableEntries[2], [3] | "The ruling power is broadly accepted", "The seat is captured" | P | Stand |
| The same file, archetypes entries 0, 9, 19, 21 | "Church is the government", "de facto governance" | N | Stand; two are worth a new look with the grid |
| `src/components/compendium/CatalogTabs.jsx:39, 162, 308, 317` | "Politics between the powers", "whoever rules" | P | Stand |
| `src/components/compendium/CatalogTabs.jsx:227` | "produces Mage Theocracy" | N | A government name: match the grid |
| src/components/compendium/FactionEventBanner.jsx:33-40, customContentEditorCopy.js:27 |  | P |  |
| `src/components/HowToUse.jsx:314, 355, 366` | "Kinds of government, the powers in a settlement, and legitimacy."; "The government, the leading power, " | N P | Already right; "leading power" to "the power in the seat" |
| `src/components/HowToUse.jsx:435` | "Search finds settlements, NPCs and powers by name." | P N | True only of powers unless the Library's search gains the government |
| `src/components/howto/AboutManifesto.jsx:111, 164, 213, 241` | "who holds power" | P | Stand |
| src/components/howto/AboutManifesto.jsx:223-228 |  | N P |  |
| `src/copy/townPages.js:37, 112-113, 145-161` | The sliders' words | P S | Stand; "outranks the ruler" to "outweighs the power in the seat" |
| `src/copy/townPages.js:188` | "The seat of government in <town> stays empty." | N | Stands |
| `src/copy/landing.js:67, 113`, `src/copy/en.js:1520, 1757, 1801, 1899-1900` | "who holds power", "Naming the powers", "Power seat" | P | Stand; add a step or label for the government |

## 9. The words today, and the words tomorrow

| Surface | Prints today | Should read |
|---|---|---|
| Power page, head | "Who runs this settlement?" / "The power: Military Council (strong) armed sway" / "Seat held by: Military holds the governing seat." / "The seat: Hild Bodmodsdottir, the watch captain" | "Government: Military Council" / "The seat: Military" / "Ruler: Hild Bodmodsdottir, the watch captain" / the why-line |
| The same, no person | "The seat: Stands empty; the succession is unsettled." | "Ruler: none. The succession is unsettled." |
| Power page, contenders | "The Seat and Its Contenders (3)"; card "Military. Ruler. Holds the seat of the Military Council." | The same head; card "Military. In the seat." |
| Power page, roster | "The Powers (5)": "Military 41", "Military Council 38" | "The Powers (4)": "Military 79" |
| Power page, web | "Military Council and Religion"; "Military and Religion"; a tie of Military and Military Council | "Military and Religion", once |
| Power page, DM's panel | "The ruling three of Military Council" | "The ruling three of the Military" |
| Power page, sentences | "What the Military Council says at X gets done, and nobody asks why."; "Few in X still accept the Military Council's right to rule." | The same: these speak of the government. Lines with {faction} ("{faction} holds the hall") take the Military |
| Sliders' page | A slider "Military", a slider "Military Council" | One, "Military" |
| Sliders' findings | "Most influence: Military"; "Military now outranks the ruler" (its own council) | "Most influence: Military"; the second only of another power |
| Renaming page, Edit Names | "The Powers": fields for Military and for Military Council | "The Powers" without it, and "Government: Military Council" with a field of its own |
| Overview | "Governed by: Military Council  Stable" | "Government: Military Council  Stable" |
| People | Group "Military Council"; "Mayor, first of Military Council  member of Military" | Group "Military"; "Mayor, first of Military" |
| Institutions | Backs, with two names: "The Military Council", "The Military" | Backs, with one: "The Military" |
| Daily life | "Many here feel that the Military Council no longer listens to people like them." | The same |
| Defence |  |  |
| Crisis | "Military gains"; "Military Council: it governs here" | "Military: gains and loses by it at once" or one of the two |
| Hooks' clocks |  |  |
| The working (spine) | "It is ruled by an arcane council." "Its real power lies with the same hands that hold the seat" | "It is ruled by an arcane council, for the Mages." The second stands |
| Search | Power results "Military" and "Military Council" | "Military"; "Military Council" leads to the head of the Power page |
| Share picture, link preview | "Rule: Military Council" | "Government: Military Council" |
| Print, cover | "GOVERNED BY Military Council" | "GOVERNMENT Military Council" |
| Print, Power chapter | Box "GOVERNING Military Council"; cards "Military Council [Governing] Power 38", "Military Power 41"; no Government row | "GOVERNMENT Military Council", "THE SEAT Military", "RULER Hild "; one card "Military [In the seat] Power 79" |
| Print, headline | "Guild Council holds the seat, but more weight lies with Religion." | "The Merchants hold the seat, but more weight lies with Religion." |
| Print, people | Column POWER: "Ducal Governorship" | "Nobility" |
| Foundry | "Governing power: Ducal Governorship"; "**Ducal Governorship** *(governing)*" | "Government: Ducal Governorship", "The seat: Nobility", "**Nobility** *(in the seat)*" |
| Foundry module's own builder | "## Factions" with both rows | "Government: " and "## Powers" |
| The AI's brief | `type: "Guild Council", governingFaction: "Guild Council"`; "Governing: Guild Council (24 in 100)" | `type: "Guild Council", governingFaction: "Merchants"`; "Government: Guild Council. In the seat: Merchants (37 in 100)." |
| Realm, war | "Guild Council  Guild Council  Tokuko Kim" | "Guild Council  Merchants  Tokuko Kim" |
| Compendium | "A settlement's government type is the name of the power that governs it." | "A power holds the seat. The government is the way it rules." |
| Home page | "Elder Council and Religious Authorities are fighting for the same supporters." | "The Elders and Religion are fighting for the same supporters." |

## 10. Every place that prints "Thieves' Guild" as a POWER

