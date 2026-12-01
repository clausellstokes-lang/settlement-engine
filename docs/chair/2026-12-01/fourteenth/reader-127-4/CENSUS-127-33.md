# READER 127-4: THE CENSUS FOR 127-33 (the chair's message of 22:51 UTC; written 23:45 to 00:05 UTC, `date -u`)

Read at 61c58ed56 (the tip judged; the tree 127-33's builder starts from), `src` and the edge functions.
Sources: my syntax-tree census of every `role` / `*Role` read in `src` (`tools/rolecensus2.mjs`, 567 reads, each with its enclosing
symbol and the object it reads; `results/census/role-classified.tsv`), the callers of the four office accessors (`cardOfficeOf`,
`cardHatsOf`, `keeperFormOf`, `connectionOf`), every copy of a role into another field followed to its printer, and the titles
compared as strings (358 reads). **AT HAND** says what the code holds where the printed string is COMPOSED: **CARD** (the person's
card, with her stored `title`: the door can be called there), **ID** (only the string at the print, but the row carries the card's
id or name and the town is at hand), **STRING** (only the string; no card reachable: THE HARD CASE). A static census cannot prove
it is whole: the render arm 127-33 orders (every woman holder, every surface, no line beside her name with the base word) closes
it; my harnesses for that arm are in `tools/` (surfaces3/harness3 as instruments, `cmp4.mjs` counts the lines beside her name).

## TABLE A: THE PRINTERS (a person's office or role printed to any surface) — 65 sites, 7 hard

| # | path :: symbol | surface | at hand | note |
|---|---|---|---|---|
| A1 | domain/people/cardPowers.js :: cardHatsOf | the seat phrase ("…, the priestess and Elder Priest, holds its seat"); Power tab seat row; governance account | CARD | decides too (B14): call the door at its printing callers |
| A2 | domain/people/cardPowers.js :: cardOfficeOf | every office printer below that calls it | CARD | DECIDES the dual hat (B13): must keep returning the stored word; the door goes at the callers |
| A3 | domain/people/seatKeeperDisplay.js :: connectionOf | the Connection line ("Connection: Elder Priest(ess) X, the priestess"), Institutions tab, both pages | CARD | |
| A4 | domain/people/seatKeeperDisplay.js :: (honorific row, :33) | the card's honorific beside the office | CARD | |
| A5 | domain/people/seatKeeper.js :: keeperFormOf | the acting keeper ("Acting Elder Priest(ess) …"): Summary, Crisis, Power, Tonight, PDF, Foundry, session | CARD | 127-31 F2's case |
| A6 | domain/people/seatKeeper.js :: (keeper lines :67, :98-:117) | "… keeps the seat meanwhile" | CARD | |
| A7 | components/new/tabs/InstitutionsTab.jsx :: (Connection, :264-:266) | Institutions tab | CARD | through A3 |
| A8 | domain/dossier/powerStrata.js :: rulingChainOf (:427, :444) | composes `{name, role: cardHatsOf(card)}` | CARD | the row is printed by A9, A10 |
| A9 | components/new/tabs/PowerTab.jsx :: RulingChainBlock | the ruling chain line | STRING ← A8 | fed by A8 (apply there) |
| A10 | domain/display/governanceAccount.js :: governanceAccountOf | the governance paragraph, both pages | STRING ← A8 | fed by A8 |
| A11 | components/new/npcComponents.jsx :: NPCInlineCard | the people card's role line, both pages | CARD | |
| A12 | components/new/npcComponents.jsx :: NPCRelCard2 (`roleShown`) | tie rows ("Elder Priest(ess) · lifelong · the miller") | ID (`rel.from`/`to`) | the stored copies `npc1Role`/`npc2Role` (A43) |
| A13 | components/session/SessionMode.jsx :: SessionMode | the session sheet | CARD | |
| A14 | components/new/SummaryTab.jsx :: SummaryTab, copyText | Summary key people; the copy text | CARD | title first |
| A15 | domain/summary/tonightSheet.js :: peopleOf > roleOf | Tonight (owner, players), Foundry's Tonight page, the PDF's | CARD | rows printed by A16 |
| A16 | components/TonightSheet.jsx; foundry/journalPages.js :: tonightPage; pdf/sections/TonightAtTheTable.jsx | Tonight rows | STRING ← A15 | fed by A15 |
| A17 | domain/summary/tonightAtTheTable.js :: tonightAtTheTable | Tonight at the table | CARD (npc) / ID (hook.source) | |
| A18 | domain/voices/voicePlan.js :: speakerOf | People to voice | CARD | title first |
| A19 | domain/voices/voicePlan.js :: printedQuotesOf; components/primitives/CardVoice.jsx; pdf/primitives/CardVoice.jsx | the voices' speaker line | STRING ← A18 | fed by A18 |
| A20 | domain/display/publicSafe.js :: publicNpc, toPublicSafe | the players' card (keeps `title`) | CARD | |
| A21 | domain/dossier/faithReading.js :: seniorClericOf | composes the senior cleric `{name, role}` | CARD | printed by A22, A23 |
| A22 | domain/dossier/faithReading.js :: clericLead, faithLinesOf | the Faith tab's cleric lines | STRING ← A21 | fed by A21 |
| A23 | domain/display/stateProse/warFaithStateProse.js | the war-and-faith prose | STRING ← A21 | fed by A21 |
| A24 | domain/dossier/plotHooks.js :: collectPlotHooks | hook rows (Hooks tab, Tonight, search) | CARD | |
| A25 | domain/dossier/dossierSearch.js :: enumerateDossierObjects | search (people, tie rows, hooks) | CARD / ID / STRING ← A24 | must index the PRINTED form (B29) |
| A26 | components/new/npcComponents.jsx (roster search, :94) | the people list's search | CARD | must match the printed form (B29) |
| A27 | domain/institutions/institutionTable.js :: officesOf | the offices column | CARD | |
| A28 | domain/npcProfile.js :: deriveNpcProfile | the profile ("Known locally as …") | CARD | |
| A29 | domain/npc/npcBank.js :: inferNpcFacet (role facet) | the AI grounding's person facets | CARD | |
| A30 | domain/ai/personaSlicer.js :: personFacets | the AI persona | CARD (entity) / **STRING (npcState)** | hard in its fallback: H7 |
| A31 | generators/aiLayer.js :: extractFullContext | the AI context ("X (role)") | CARD | |
| A32 | utils/generateWorldBook.js :: buildDossierEntry, buildDossiers | the World Book (DM, player) | CARD | |
| A33 | utils/generateCampaignPDF.js :: buildDigest | the campaign PDF | CARD | |
| A34 | utils/generateCampaignPDF.js :: buildNPCConnections | the campaign PDF's connections | **STRING** | H3 |
| A35 | pdf/lib/viewModel.js :: npcsSlice | the PDF's people | CARD | title first |
| A36 | domain/summary/settlementQuickGuide.js :: selectImportantPeople | the quick guide | CARD | |
| A37 | domain/display/warResolve.js :: readLeadership | the War tab's leadership | CARD | |
| A38 | components/ChroniclePanel.jsx :: FullEntryModal | the chronicle entry (the AI copy's NPC records keep `title`) | CARD | |
| A39 | components/GalleryMemberVisibility.jsx | the share curate screen | CARD | |
| A40 | components/dossier/SettlementWorkbench.jsx :: entitySummary | the workbench | CARD | |
| A41 | components/settlementDetail/SettlementDetailEditNames.jsx | the names editor | CARD | |
| A42 | components/organic/samples/DossierSample.jsx | the landing's sample dossier | CARD | static sample data |
| A43 | generators/people/ties.js :: drawTies; generators/generateSettlementPipeline.js :: refreshRelationshipProjections | the stored tie copies `npc1Role`/`npc2Role` | CARD | 127-33: stored BASE; printed by A12 |
| A44 | generators/narrativeGenerator.js :: genPressureDetail (`topNPCRole`) | the stored pressure sentence and the crisis narratives | CARD | printed by A45 |
| A45 | generators/narrativeText.js (8 crisis templates); generators/power/settlementNarrative.js :: genSuccessionNarr | the narratives | STRING ← A44 | fed by A44 |
| A46 | generators/narrativeGenerator.js :: genSettSummary (`npcNames`) | the summary narrative | CARD | |
| A47 | generators/npcDisplayNames.js :: disambiguateNPCDisplayNames | a display name's role qualifier | CARD | |
| A48 | data/people/personMention.js :: secondMentions; generators/people/goals.js :: personCardsOf | a second mention by its role word (only roles opening "the ") | CARD | never an office |
| A49 | domain/people/patronage.js :: faceOf | patronage faces | CARD | title first |
| A50 | domain/worldPulse/envoyCasting.js :: rosterIdentity | envoys | CARD | |
| A51 | domain/facts/magicSource.js; domain/magicReliance.js :: magicPractitioners | the magic source label | CARD | |
| A52 | generators/npcStructure.js (:564) | "Still <title> as well." (by `cardOfficeOf`) | CARD | prints the title |
| A53 | store/settlementSliceHelpers.js :: computePendingSuccession | `pending.outgoingRole` | CARD | ALSO the prompt's payload (B18): keep the stored word there |
| A54 | components/settlement/SuccessorPrompt.jsx :: SuccessorPrompt, pickNew | the successor prompt (" – <role>", "New <role>") | ID (`pending.outgoingNpcId`) / CARD | |
| A55 | domain/entities/npcs.js :: killNpc | the stored wound "Lost key staff member: X (<role>)" | CARD | **A RULE READS IT (B2): keep it BASE** |
| A56 | domain/entities/npcs.js :: assignNpcToRole | "Popular new <role> X is widely accepted." | the event's role | the payload's word, not a stored minted one |
| A57 | domain/events/registry.js :: narrate; domain/events/factionResponses.js :: respondAsWatch | the event log ("… as <role>", "The new <role> …") | the event's role | as A56 |
| A58 | domain/relationships/neighbourBackLink.js, components/SettlementDetail.jsx :: buildInterSettlementNPCs | stored `npcRole`/`partnerRole` and the stored contact sentence | CARD (both towns) | printed by A60 |
| A59 | generators/crossSettlementConflicts.js :: buildConflictDesc, generateCrossSettlementConflicts | stored conflict text and roles | CARD (both towns) | |
| A60 | components/new/tabs/RelationshipsTab.jsx :: RelationshipsTab | the inter-settlement rows | ID (own) / **STRING (partner)** | H1 |
| A61 | components/new/neighbourComponents.jsx :: NeighbourLinkCard | `primaryNPCRole`, `neighbourNPCRole` | **STRING** | H2 (no writer in `src`: stored) |
| A62 | components/map/heraldWanderers.js :: rowOf | the herald's wanderers ("former <role>") | **STRING** | H4 |
| A63 | domain/worldPulse/npcLedgerProjection.js :: projectRecord (and npcLedger, npcCirculation, livedExperienceFunnel, npcVerdictApply copies) | a ledger person on a town's page | **STRING** | H5: the ledger keeps `{name, role}`, no title |
| A64 | domain/worldPulse/eventProse.js :: NPC_ROLE_REASON | the pulse's news ("the kind of move <role> makes") | **STRING** | H6 |
| A65 | supabase/functions/generate-narrative/prompts.ts (6 reads: :260, :750, :881, :916, :989, :1071) | the AI narration's prompt, so the narrated copy's prose | CARD (`n` with its title) | OUTSIDE `src`: the edge bundle must carry the door (rebuilt at the close), or the AI writes "Elder Priest" for her |

**THE HARD CASES (7):** H1 the partner's role in the inter-settlement rows (A60; the partner's card is in another town);
H2 `primaryNPCRole` / `neighbourNPCRole` (A61; no writer in `src`); H3 the campaign PDF's connections (A34); H4 the herald's
wanderers (A62); H5 a ledger person projected into a town (A63); H6 the pulse's news actors (A64); H7 the AI persona's `npcState`
fallback (A30). Each prints the base word under 127-33 unless its record gains the title (H5's ledger, H1/H3's stored rows).

## TABLE B: THE DECIDING READS (a person's role, or a title compared as a string, that decides) — 40 sites

| # | path :: symbol | decides | under 127-33 | fed by a PRINTED string? |
|---|---|---|---|---|
| B1 | domain/regenerationPreservation.js :: chooseSlot | which fresh slot a kept person takes | the stored word: the line's | no (keep it so) |
| B2 | domain/events/mutateEntities.js :: assignNpcMutation (the heal, :621) | which staffing wound a fill heals | the payload's word against the KILL's STAMP | **YES: the stamp is printed by A55; if the door reaches it, F2 returns** |
| B3 | domain/entities/npcs.js :: createNpc (the id hash) | an added person's id | the payload's word | no |
| B4 | data/holderTitleForms.js :: faceOfRole, cultureTrueFaceOfRole (+ officeKeyOf) | the face key every 127 matcher reads | the stored word | no |
| B5 | data/stressInstitutionEffects.js :: crisisHolderAdmits | a crisis holder | through B4 | no |
| B6 | generators/people/rareSecrets.js :: holderAdmits, isElder, BLOOD_TITLE | a rare secret's holder | through B4 / cultureTrueFaceOfTitle | no |
| B7 | domain/crisis/crisisCast.js :: bruntCandidates, defenderCandidates, treaterCandidates | crisis casting | through B4 | no |
| B8 | domain/crisis/crisisHooks.js :: slotCrisisHook > rosterRoleOf | a crisis hook's slot | through titleWordKey | no |
| B9 | generators/factionRoles.js (:351); generators/npcStructure.js (:514); generators/npc/tieKind.js (:32); generators/power/relationshipArchetypes.js (:371) | power roles, relevance, tie kinds, the tie key | through B4 | no |
| B10 | generators/npcGenerator.js (:897) | crime level | through titleWordKey | no |
| B11 | domain/hookEscalation.js :: deriveHookOrigin | a hook's origin | PRINTED hook text through titleWordKey | **yes: safe while titleWordKey maps the woman's form to the office** |
| B12 | domain/worldPulse/npcAgency.js :: inferRoleArchetype | campaign archetype | name/role/title/description text through titleWordKey | **yes (description): same condition** |
| B13 | domain/people/cardPowers.js :: cardOfficeOf | is this card a dual-hat holder | role against title and face | no, if the door stays out of it (A2) |
| B14 | domain/people/cardPowers.js :: cardHatsOf | "the same office" (the seat phrase drops a doubled word) | by key (`officeKeyOf`) | no |
| B15 | domain/facts/registeredWords.js (:630) | a registered word's house standing | role/title through titleWordKey | the same condition as B11 |
| B16 | domain/rulingPower.js :: transferRulingPower | the kept seat's heir and office | the stored word | no |
| B17 | domain/worldPulse/successorNpc.js :: successorNpc | the successor's role | the stored word | no |
| B18 | components/settlement/SuccessorPrompt.jsx (the payload) | the appointee's role | `pending.outgoingRole` (A53) | **must stay the stored word, not the printed one** |
| B19 | domain/people/seatKeeper.js (:67, :99); domain/people/seatKeeperDisplay.js (:33, :53) | keeper and connection branches | `cardOfficeOf` | no (A2) |
| B20 | data/people/personMention.js :: mentionOf | pronoun or role word | `/^the\s/`, role against role | no |
| B21 | domain/roles/roleClass.js :: classOfRole, holdsOffice, SEAT_ROLE, factionRoleFits; domain/coherence/readerBattery.js | role class, office, fit | exact words | no |
| B22 | domain/dossier/seatHolder.js :: seatTitleRankOf, isOfficeStandIn | the seat's holder | `\bElder\b`, "the " + role | no |
| B23 | domain/facts/sovereign.js :: sovereignOf | a sovereign above the town | SOVEREIGN_WORDS | no |
| B24 | domain/entities/npcs.js :: inferImportance | importance | `/priest/` substring | no |
| B25 | domain/display/defenseDisplay.js (:877); domain/defense/defenseFacts.js :: defenceRoleGate | the healer slot; defence roles | word lists | no |
| B26 | domain/worldPulse/envoyCasting.js (:224); domain/events/factionResponses.js (:427) | envoys; a watch response | word lists | no |
| B27 | domain/facts/magic.js :: recordNamesAMage; domain/magicReliance.js :: isPractisingNpc; domain/worldPulse/magicFormsPractitioner.js | a mage | MAGE words | no |
| B28 | generators/generationContext.js :: allowsRole, generatedCandidateText | culture law; maritime text | generation | no |
| B29 | components/new/npcComponents.jsx (:94); domain/dossier/dossierSearch.js | a search hit | the DM's query against the role | **reverse: must read the PRINTED form, or "priestess" finds no one** |
| B30 | components/new/npcComponents.jsx (:316); domain/npc/npcOps.js (:228) | an archetype facet | NPC_ROLE_ARCHETYPES | no |
| B31 | domain/roles/roleCatalog.js :: importanceForRole; components/settlement/eventComposer/buildEvent.js | an added person's importance | the composer's word | no |
| B32 | generators/npcDisplayNames.js :: normalizedRole | a display ordinal | the stored word | no |
| B33 | generators/people/representatives.js (:571) | role is the title (M-1b) | stored | no |
| B34 | generators/people/castPowers.js :: lineMemberOf (title) | a claimant's member of the line | `ofTheLine` titles | no |
| B35 | generators/npcStructure.js (:693) (title) | the claimant face | `institution.title` first | no |
| B36 | domain/people/cardDoor.js, seatKeeper.js, patronage.js :: honorificSexOf (title) | the honorific's sex | the STORED title | no |
| B37 | lib/structuralFingerprint.js :: fallback_title_count (title) | a telemetry count | the printed title (127's every-holder forms do not count) | the title, not the office |
| B38 | generators/generateSettlementPipeline.js :: carryLockedRosterThroughGenerate | the lock carry | dormant (`lockedNpcIdSet` empty) | no |
| B39 | generators/npcGenerator.js (:1139, :1158, :1227, :1258) | pool roles | before any office is written | no |
| B40 | data/holderTitleForms.js :: officeForHolder (the mint, at castPowers.js:436) | her office from her STORED title (`c.title === female`) | **removed from birth by 127-33**: its test becomes the print door | — |

**Rules fed by a printed string (the answer to "which, if any"):** B2 (the heal reads the kill's stamp: the one that WILL part if the
door is called in `killNpc`); B11, B12, B15 (they read printed text through `titleWordKey`, safe only while its table keeps
"Elder Priestess" -> "Elder Priest"); B18 (the prompt's payload must take `pending.outgoingRole` as stored, not as printed); B29
in reverse (a search must see the printed form). Every other deciding read takes the stored word: the line's, by construction.

## (C) THE REROLL, RED FIRST (the builder's proof that 127-33 equals the line; tools: twin4.jsx edit arm + compare4.mjs; titleroll5.jsx)

**The OFFICE** (the edited holder, `applyUserEdit` then `regenNPCsPipeline`, seeds r4-edit-0..99, each tree its own code, office word folded), at 61c58ed56 against the mint off (= the line's word):
- women holders: **392 of 7,700** rerolls differ, 8 of 77 towns: V/dp-village-126 49, H/r4h-village-greek-famine 49, H/r4h-village-greek-mass_migration 49, H/r4h-village-mesoamerican-plague_onset 49, H/r4h-village-mesoamerican-under_siege 49, H/r4h-village-slavic-succession_void 49, H/r4h-village-south_asian-under_siege 49, H/r4h-village-steppe-monster_pressure 49; two holders of the office at the tip on 400.
- men holders: **408 of 8,100**, 8 of 81 towns: H/r4h-village-celtic-infiltrated 51, H/r4h-village-greek-recently_betrayed 51, H/r4h-village-greek-under_siege 51, H/r4h-village-mesoamerican-succession_void 51, H/r4h-village-norse-politically_fractured 51, H/r4h-village-norse-recently_betrayed 51, H/r4h-village-south_asian-indebted 51, H/r4h-village-south_asian-wartime 51; two holders at the tip on 416.
- 127-33's bar: 0 of 7,700 and 0 of 8,100 against the line's word.

**The TITLE-ROLES (M-1b: a face's `role` IS its title, and 127 mints its forms into both): NOT cured by removing the office mint.** A DM-edited woman face of the dean, the bishop or the priest, rerolled seeds r4-title-0..19, the line's code and births against the tip's, 60 towns (every 11th of the 693 C+V towns holding one): a DUPLICATE face of her house after the reroll (she missed the fresh face's slot, "the senior priestess" against "the senior priest"): **tip 278 of 1,200, line 8 of 1,200**; 36 towns worse at the tip, 0 better; the dean 217 against 8 (45 towns), the bishop 61 against 0 (7), the priest 0 against 0 (8). E.g. C dp-city-10 Lakin Tzuc ("the senior priestess") 8 of 20 at the tip, 1 of 20 at the line. CONFIRMED.
- So 127-33's "every stored role leaf equals the line's" needs the FACE word in `role` for every face 127 mints (the line's "the dean", "the bishop", "the priest", "the reeve" …; line to tip, 1,930 `npcs[].role` leaves of C+V differ: 8 the office, the rest 127's other role words, its title forms and renamed names), her title kept minted; the bar then: tip = line on this probe (8 of 1,200).
