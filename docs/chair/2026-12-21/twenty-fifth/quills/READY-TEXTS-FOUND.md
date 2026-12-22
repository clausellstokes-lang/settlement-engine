# What the readers of the code found on the ready texts

Read on 2026-12-22 in the lane of the second pass; file, line and count as they stood then. For QUILLS 2; the table of the texts is QUILL-PARTS.md.

## Past event

**pools**
- path: src/data/historyData.js:1135; exportName: HISTORICAL_EVENTS_DATA; shape: [{type, description, factions[], lastingEffects[], plotHooks[] (string or {text,needs,excludes}), severity[], byMemory?}]; count: 29 templates; 25 reachable as past events (the other 4 are not in the timeline categories)
- path: src/data/historyDescVariants.js:18; exportName: HISTORY_DESC_VARIANTS; shape: {type: [string, string]}; count: 2 extra per type, so 3 descriptions for each of the 25 timeline types
- path: src/data/historyData.js:1692; exportName: EVENT_TYPE_NAMES; shape: {type: title}; count: one title per type
- path: src/generators/history/historyPolicyData.js:27; exportName: TIMELINE_CATEGORY_TYPES; shape: {category: [templateType]}; count: economic 6, political 10, disaster 4, religious 3, magical 2, occupation_infiltration 1, exile_return 1, demographic 1 (25 distinct)
- path: src/generators/historyGenerator.js:771-858; exportName: not exported (inline literals in generateRelationshipEvent); shape: {name, description, lastingEffects[2], plotHooks[2], severity[], type, yearsAgo, anchored:false}; no templateType; count: 4 (Iron Dispute, Great Harvest Compact, Great Construction, Arcane Incident), each only with its resource
- path: src/generators/historyGenerator.js:1030-1040; exportName: not exported; shape: ancient ruin event, anchored:true, ancientRuin:true, plotHooks []; count: 1 pattern; only when config.ancientRuinsEnabled

**composer**
- src/generators/historyGenerator.js:913 openingOfHistory(tier, config, institutions, economicState, powerStructure, generationContext, past) - EXPORTED; returns {worldLaw, age, context, founding, hookFacts, timeline}
- src/generators/historyGenerator.js:614 generateRelationshipEvent(age, tier, config, context, worldLaw, hookFacts, pastFacts) - not exported; category, template, yearsAgo, anchors, resource events, dedup
- src/generators/historyGenerator.js:214 generateEventNarrative(eventTemplate, yearsAgo, extraTokens, descSeed, hookFacts) - not exported; fills one template
- src/generators/historyGenerator.js:68 buildHistoryContext(config, institutions, economicState, powerStructure, worldLaw) - not exported
- src/generators/history/historyEventStrands.js:85 generateTradeNarrative2(category, context) - exported; the town's tokens
- src/data/historyData.js:1784 historyDescription(eventTemplate, seed) - exported; picks one of the 3 descriptions
- src/generators/historyTemplate.js:22 renderHistoryTemplate(template, tokens) - exported
- src/generators/historyGenerator.js:1043 withSiegeEndings(timeline, config, institutions) (history/siegeEnding.js:33, exported) then speakRecord(e, noun) (:1094, not exported; use speakTierNoun, stateProseKernel.js:777, with tierNounFor, weaveBlock.js:119)

**slots**
- No NPC and no roster power is named in a past event, so there is no person to pick (only current tensions swap in power names, :565-579). Tokens come from two places. From the town: {resource} (trade good), {guild_name} (first guild house), {authority} (government type), {method}/{faction} (strongest power's kind, as a generic phrase such as 'the military garrison'), route and destination words, {quarter}/{location}/{building_type}. From fixed invented lists, drawn at random: {family_name}, {new_family}, {ally_settlement}, {saint_name}, {wizard_name}, {deity}, {order_name}, {bank_name} (historyGenerator.js:216-262, historyEventStrands.js:85 on). None of these invented names is a record entity, and the maker cannot choose them.

**readyCount**
- Measured on 3 towns (seeds txt-1/2/3) with 200 calls of openingOfHistory each: 25 templates admitted; 17, 17 and 24 of them not already on the town's timeline; 62, 60 and 83 distinct name+description texts for event types the town lacks (these include resource events where they apply). Six distinct other types were reached within 4, 4 and 1 calls. All 200 calls took about 0.3-0.4 s in node. The measurement did not apply withSiegeEndings or the tier noun.

**fit**
- The category is weighted by generateSafetyNarrative2(config, institutions) (historyEventStrands.js:33 on: economy, military, criminal, religion and magic priorities, monster threat, crises); the number of events by tier and age (historyGenerator.js:616-631). A template must pass worldLaw.allowsHistoryEvent (generationContext.js:362; magic off and content profile) and trueToRecordAt(tmpl, facts, false) (historyGenerator.js:1203, exported; table HISTORY_TEMPLATE_RECORD_DECLARATIONS :1166, where guild_conflict needs a guild and economic_disparity and market_crash need a market). Each template type and each name appears once (:883-892). Small places get twin wording via sizedHistoryText (:1247) and sizedLastingEffects; resource events need config.nearbyResources and go through admittedResourceEvent. Hooks exist only when yearsAgo <= 80 (:286), and their rows carry needs/excludes.

**smallestWay**
- Call the exported openingOfHistory(s.tier, {...config, _seed: k}, s.institutions, s.economicState, s.powerStructure, generationContext /* null also resolves */, null) inside setActiveRng(createPRNG(k)) ... clearActiveRng(prev) (kernel/rngContext.js:45,57; kernel/prng.js createPRNG). Repeat for k = seed::ready::0,1,2..., keep events whose templateType (or name) is not already on the town, and stop at six distinct ones (1-4 calls on the measured towns). Then apply withSiegeEndings and speakTierNoun on description, lastingEffects and plotHooks as :1043 does. To replace one card without moving stored figures, copy only name, description, lastingEffects, plotHooks and templateType; keep yearsAgo, severity and type, and update the matching eventsTimeline row's name. Offer candidates of the same type (category) if the margin label and timeline legend must not change. Build the config with the record's seat and trouble laws as regenHistoryPipeline does (generateSettlementPipeline.js:715). Nothing is written to the record by these calls, though they can note presumption-ledger lines.

**cautions**
- Changing the name changes the card's address: eventIdFor derives event.<slug(name)> when there is no id (entityLinks.js:341), so eyes, stored edits and links detach. Preserve or set event.id, or re-key them.
- Hooks, effect count and severity are drawn against the candidate's own yearsAgo and severity. Grafting onto an old card can put hooks on an event older than 80 years or give 3 effects to a minor one; trim to the kept figures.
- The tensions' and government's references are by templateType plus years; swapping the type on an event the seat names breaks the why-line.
- openingOfHistory's age must match: it redraws age from the tier and config (:932), so candidate yearsAgo can exceed the stored history.age. Do not copy yearsAgo.
- The edit kit's event fields are name, description and lastingEffects only (editKit/partFields.js:35); plotHooks are not editable there. No whole-card delete was found;
- A reroll of history drops authored event entries; only campaignEra events and seat-named events survive (historyPreservation.js; generateSettlementPipeline.js:696 note). A replaced or deleted event returns on reroll.
- An empty description line is still drawn when all words are deleted (HistoryTab.jsx:146-154), so delete-the-card needs its own removal path.
- The store reaches the generators through a lazy or remote engine (store/settlementRegenAction.js:65-76, lib/engineRemote.js:339). Importing historyGenerator statically into the page's editor would probably pull the engine into the bundle; not verified.

## Two single texts

**pools**
- path: src/data/narrativeData.js:14; exportName: ARRIVAL_SCENES; shape: arrival hook by route key (ROUTE_TO_SCENE, arrivalScene.js:61); rows are (name, tier) templates or declared rows; count: 48 rows in 6 keys
- path: src/data/narrativeData.js:204; exportName: STRESS_DESCS; shape: arrival hook under a crisis, keyed by stress type; count: 106 rows in 15 keys
- path: src/data/arrivalProse.js:54; exportName: ARRIVAL_SENSES; shape: array of {key, institutions, trade, lines, dominant}; count: 198 rows in 16 senses
- path: src/data/arrivalProse.js:413; exportName: ARRIVAL_PEOPLE; shape: by culture profile; count: 100 rows
- path: src/data/arrivalProse.js:566; exportName: ARRIVAL_TENSIONS; shape: closing beat, by safety or prosperity label; count: 29 rows
- path: src/data/arrivalProse.js:619; exportName: ARRIVAL_MEMORIES; shape: closing beat, by recent major event templateType; count: 39 rows
- path: src/generators/narrative/settlementOriginProse.js:95; exportName: ORIGIN_POOLS; shape: {arm: string[]}; tokens {ground}, {channels}, {holds}; arm from originArmKey (:363); row refusals in ORIGIN_ROW_ADMITS (:323); count: 55 rows: 11 arms of 5
- path: src/generators/narrativeGenerator.js:761; exportName: SMALL_PLACE_TIER_LINES; shape: string[]; second origin line for thorp and hamlet; count: 5 (city has 2 fixed variants chosen by facts, metropolis 1 of 2 by siege; village and town have no second line)

**composer**
- src/generators/narrative/arrivalScene.js:257 composeArrivalScene(settlement) -> string|null. Lays in the town name and tier noun. Needs an active RNG (kernel/rngContext.js:45 setActiveRng).
- src/generators/narrativeGenerator.js:920 generateArrivalScene(settlement) is a wrapper of the above.
- src/generators/narrativeGenerator.js:787 generateSettlementReason(tier, route, neighbor, config, foodBalance, {hasDocks, hasTravellerHouse}) -> string[]
- src/generators/narrative/settlementOriginProse.js:425 selectOriginBody(state) -> string. First line only; fills {ground}, {channels}, {holds}.

**slots**
- Neither text has a people or power slot, so there is no person to pick and step (3)'s people choice does not apply. arrivalScene lays in only the town's name and tier noun. settlementReason lays in no names, only terrain words (GROUND_PHRASE, :81), food channels (supportChannelsOf, :259) and holdings (holdingsOf, :278), all read from the record and not chosen by the maker.

**readyCount**
- Measured on four births (town/river, village/road, city/port, thorp/isolated). Arrival: distinct whole paragraphs out of 300 seeded runs were 273, 278, 299 and 71 (thorp). Six calls gave 6, 6, 6 and 5 distinct. Those paragraphs are recombinations: only 15-51 distinct sentences and 6-12 distinct openings per town, so six offers will repeat sentences. No crisis town was measured. Origin line 1: 5, 4 (village with no tavern), 5 and 5 rows, including the current one, so at most 4 others and never six. It can be fewer under a siege (the road arm keeps about 2). Line 2: 5 for the thorp, 1 (fixed) for the city, none for town and village.

**fit**
- Arrival, tested inside composeArrivalScene: route and riverside port pick the scene key, and a crossroads needs a market (arrivalScene.js:272-276). A crisis picks the vignette (resolvePrimaryStress) and drops the sight and closing beats. Named structures must be held (unheldClaims :141, STRUCTURE_CLAIMS :105, defenseWordsFindings). Sense follows institutions and exports or income (chooseSense :157), people follow culture, and the closing follows safety label, memory of 30 years or less, then prosperity (chooseClosing :180). Each row's needs/excludes/crisis are checked against factsOf(settlement) (drawAdmitted :220), plus market and water checks (:295-301). Size enters through tier rows. Origin: route, terrainType, docks, food deficit, imports and siege pick the arm (originArmKey :363). Siege, tier and tavern refuse rows (ORIGIN_ROW_ADMITS :323). Food deficit is a gap of at least 5 of a hundred of need (narrativeGenerator.js:794-796).

**smallestWay**
- Arrival, 6 others: for i = 0.. (cap about 40), const prev = setActiveRng(createPRNG(`${record._seed}:alt:${i}`)); t = composeArrivalScene(record); clearActiveRng(prev) in a finally. Keep distinct t that differ from record.arrivalScene until there are 6, then show each through churchLineShown(t, record). createPRNG is at kernel/prng.js:28. Nothing on the record is written. Origin: c = record.config; hasDocks = Boolean(getInstFlags(c, record.institutions).inst.hasPort) (generators/priorityHelpers.js:306); hasTravellerHouse = hasInstitution({institutions: record.institutions}, 'tavern') (domain/facts/institutions.js:77). Call generateSettlementReason(record.tier, c.tradeRouteAccess, null, {...c, _seed: `${record._seed}:${i}`}, record.economicViability?.metrics?.foodBalance || null, {hasDocks, hasTravellerHouse}) for i up to about 200. Collect distinct values per index j and drop the current one. With _seed = record._seed this reproduced the stored lines on all four towns. To put a pick into the page: EditingPage.jsx already does it for one field with setField plus a setSeeds bump (:191-195, putBack). Set the escaped text as html, and Save goes through kit.savePart (:167).

**cautions**
- record.config holds no _seed. Pass record._seed yourself, or every call returns pool row 0.
- The stored arrival paragraph is not reproducible from a simple seed (it was drawn on a fork of the step's stream mid-assembly), so filter the current one out by string equality.
- composeArrivalScene throws with no active RNG. Always restore the previous one.
- The pools are heavy data and narrativeGenerator is a large module, so load them lazily on the editing page.
- The editing page seeds from the raw stored words, not the churchLineShown form the Overview prints (EditingPage.jsx near :80).
- Both origin lines have no lead, so fieldName (EditingPage.jsx:54) calls each one 'Description'. The picker has to be per line (field ['settlementReason', j]).
- There is no test run or browser check behind this; the counts come from a node script under (a scratch file, not kept)

## THE FOUNDING

**pools**
- path: src/data/narrativeData.js:137; exportName: TERRAIN_NARRATIVE_HOOKS; shape: reason: {crossroads,river,port,road,isolated,mountain,forest,plains: string[]}, each a predicate clause; count: 8 keys x 6 = 48
- path: src/generators/narrativeGenerator.js:265; exportName: not exported (COMMODITY_HOOKS, local inside genArrivalDetail); shape: reason extras: {timber,grain,fish,iron,stone,gems,wool,livestock,salt,alchemy,crafts: string[]}; fish differs by riverside; added to the terrain pool; count: 2 per good (livestock has 3 entries, one a duplicate); about 24 counting both fish sets
- path: src/generators/narrativeGenerator.js:321; exportName: not exported (FOUNDERS_BY_TIER, local); shape: foundedBy: {thorp,hamlet,village,town,city,metropolis: string[]} noun phrases; kinds in domain/facts/founder.js :: FOUNDER_KIND; count: 26 (4,4,5,5,4,4)
- path: src/generators/narrativeGenerator.js:364; exportName: not exported (CHALLENGES_BY_ROUTE, local); shape: initialChallenge: {port,river,crossroads,road,isolated: string[]}; key from deriveHistoryChallengeRoute (generators/history/historyRouteContext.js:73); count: 20 (4 per route)
- path: src/generators/narrativeGenerator.js:399; exportName: not exported (OVERCOMING_BY_PROSPERITY, local); shape: overcoming: {Wealthy,Prosperous,Moderate,Poor: string[]}; any other label takes Moderate; count: 12 (3 each)
- path: src/data/narrativeData.js:464; exportName: STRESS_NOTES; shape: stressNote: {crisisKey: string[]} full sentences; null when the town has no crisis; count: 3 per crisis, 15 keys seen (45)
- path: src/data/narrativeData.js:549; count: 3

**composer**
- src/generators/narrativeGenerator.js:233 genArrivalDetail(config, economicContext = null, generationContext = null); the five picks and return are at :430-452; no town name is laid in
- src/generators/historyGenerator.js:913 openingOfHistory(tier, config, institutions, economicState, powerStructure, generationContext, past): calls genArrivalDetail at :945 and sets founding.age
- src/generators/historyGenerator.js:1046 and :1106 speakFounding(founding, noun): runs each string through speakTierNoun
- src/generators/narrative/foundingRowAdmits.js:304 admittedRow(pool, drawn, admits, state, passOver)
- src/generators/narrative/foundingRowAdmits.js:381 founderForOrigin(founders, founder, reason, state)
- src/generators/narrative/foundingRowAdmits.js:245 oneFounderRow(pool, reason, foundedBy, admits, state)
- src/generators/generateSettlementPipeline.js:704 regenHistoryPipeline(settlement, handedConfig, options = {seed}) returns {history, _regenSeed}

**slots**
- None. No line leaves a person, power, place or town name open. foundedBy is a generic phrase (for example 'merchants recognising economic potential before anyone else did'), not an NPC or an id, so there is nobody to pick for this kind; a picker offers founder lines only. A free NPC choice would be new shape: typed words only. founder.js classifies foundedBy by exact string (FOUNDER_KIND), so a typed or replaced founder reads as 'other'.

**readyCount**
- Measured with 300 regen seeds on 4 forged towns, none in crisis. Distinct lines as origin / founder / trial / survival / note: town river plains 2/5/4/3/0; village road forest 3 (one of them null)/5/4/3/0; city port coastal 4/4/4/3/0; hamlet isolated mountain 5/4/4/3/0. So about 14 to 16 lines in all for an ordinary town, and only 1 to 3 other lines for survival or (on some terrains) origin, not six per field. A crisis adds 3 notes, but regen keys the note on the settlement's _seed, so it returns the same one each time.

**fit**
- Origin: terrain key from resolveTerrain (domain/resolveTerrain.js:40; riverside=river, coastal=port), else route, else isolated; plus goods from context.tradeCommodity (generators/tradeCommodity.js deriveTradeCommodity). Founder: tier. Trial: route. Survival: economicContext.prosperity. Note: resolvePrimaryStress over config.stressTypes/stressType, filtered by licensedNotes (narrativeGenerator.js, above :233; Truth tests, all in generators/narrative/foundingRowAdmits.js: foundingStateOf(config, {_institutions}, worldLaw) :282; FOUNDING_REASON_ADMITS :125 (route, roster, nearbyResources, tier); FOUNDER_ADMITS :263 (market, walls, sacred house, crossroads); pairing between origin and founder by agentAgrees :67, purposeAgrees :358, founderAgrees :367, NAMES_A_FOUNDER :192, FOUNDER_AGREES :231.

**smallestWay**
- With what is exported today, call regenHistoryPipeline(settlement, settlement.config, { seed: 'alt-'+i }) (generators/generateSettlementPipeline.js:704) for i = 0..N and collect the distinct result.history.founding[field] values, dropping null and the current line, until there are six or seeds run out. It returns a new object; my script confirmed the settlement is byte-unchanged, and nothing from it should be written except the chosen words. Save the pick through the kit's door, kit.savePart('part:history.founding', [{field:['reason'], html, font, size, ink}]) (components/editKit/editKitState.js:396), so no stored figure moves. For cheaper, complete lists, move the four local pools out of genArrivalDetail into data/narrativeData.js, then filter with admittedRow tests and founderAgrees, and pass each line through speakTierNoun(line, tierNounFor(tier)).

**cautions**
- Six options per field do not exist: survival has 3 per prosperity band (2 others), and plains origin resolved to only 2 in the measured town
- Picking each field on its own can pair an origin with a founder it contradicts; check founderAgrees (foundingRowAdmits.js:367) or offer whole pairs
- regenHistoryPipeline passes _seed from the settlement, so stressNote never varies; read STRESS_NOTES[key] directly for its other two
- regenHistoryPipeline reapplies the maker's _userEdits history.founding.* (restoreAuthoredHistory), so it returns their own words for those fields; pass a copy without _userEdits
- Store rerolls run server-side for some users (store/settlementRegenAction.js:231, :303); calling the engine directly in the page loads the engine chunk and bypasses that route
- The founding quill exists today with no eye (HistoryTab.jsx:227), and the editing page has no pick list and no delete control that I saw
- Pools are fixed English lines keyed by exact string in FOUNDER_KIND and the admits tables; editing a pool line breaks those keys

## A tie between two people

**pools**
- path: src/data/npcData.js:2136; exportName: STRESS_ECONOMIC_EFFECTS; shape: {key:{label,type,desc(r,s,variant,force),tension(r,s,variant,force)}}. desc.lines and tension.lines are rows (function, or {line,needs,excludes,crisis,trust,colour,...}). One index picks both sentences; .size is the line count, tension.head the frozen first block. Widened kinds are merged in at :2850; count: 27 kinds, 229 indices (8 to 13 per kind)
- path: src/data/npcData.js:2865; exportName: HANDLER_TIE_ARCHETYPES; shape: same shape, for covert handler ties (source lines src/data/people/handlerTieLines.js); count: 7 kinds; lines not counted; not for a free picker
- path: src/data/people/widenedTieLines.js:251; exportName: TIE_WIDENS; shape: {rolledKind:[newKindKey]}; the lines are WIDENED_TIE_LINES at :18 in the same file; count: 6 rolled kinds widen to 9 new kinds (already inside the 27)
- path: src/generators/people/ties.js:58; exportName: RELATIONSHIP_STRENGTHS; shape: {type:[s0,s1,s2]}; count: 10 types, 3 strengths each

**composer**
- src/generators/people/ties.js:125 drawTies(cards, place{config,institutions,tier,government,ruler}, rng{fork}, {sources:Set<fromId>}) returns a new tie array and mutates nothing
- src/generators/power/relationshipArchetypes.js:243 createTieProseDraw(forceWords, facts) -> (archetype, fromCard, toCard) => {archetypeKey, proseVariant, description, tension}
- src/generators/power/relationshipArchetypes.js:12 computeRelTension(fromCard, toCard, stressFlags, instFlags) returns a kind (draws rng)
- src/generators/npc/tieKind.js:27 tieArchetype(archetype, fromCard, toCard) returns the same kind, or a replacement if the two roles refuse it
- src/generators/npc/tieWiden.js:104 widenedTie(rolled, from, to, seed); :50 WIDENED_TIE_FACTS[key].holds(from,to); :117 widenedLeadsLast(key, first, second)
- src/generators/power/relationshipArchetypes.js:108 handlerArchetypeFor(vector, leverage)
- src/generators/generateSettlementPipeline.js:249 refreshRelationshipProjections(relationships, npcs, institutions) (not exported) re-renders description and tension as STRESS_ECONOMIC_EFFECTS[archetypeKey].desc/.tension(first, second, proseVariant, force)
- src/domain/townEdit/personAttribute.js:715-731 apply, attribute 'tie': drawTies(the two cards, ..., key.fork('tie'), {sources:{fromId}})
- src/generators/power/settlementNarrative.js:251 genRelNarrative(settlement) (the lead 'prominent relationship' line that echoes a tie pair)

**slots**
- Two slots only: r = the from card, s = the to card, plus force words (forceWordsOf(defenseFactsOf({institutions})), domain/defense/defenseFacts.js). no power or place is chosen by the caller. The other person can be chosen freely from the roster: tieOptions (personAttribute.js:252) lists everyone but self and the current target. It lists nobody if the card's handler is on the roster, or the card is a power's minted face (institution.kind 'power'). The from end is the card's owner, one outgoing tie per card, so 'change the first person' means a different tie id. To store a picked line, set type, typeName, archetypeKey, proseVariant, strength, description, tension, and npc1Name, npc2Name, npc1Role, npc2Role (roles via tieRoleOf, ties.js:50). proseVariant is the index, or REVERSED_TIE + index (npcData.js:2115) when the two are written exchanged. createTieProseDraw reverses for a mentor tie (elder first) and for widenedLeadsLast. A category-keyed kind also orients its ends inside pairProse (npcData.js:2092-2132).

**readyCount**
- Measured on three towns (village of 7, town of 18, city of 80), per ordered pair with factsOf(record): median 87 / 101 / 88 ready line pairs (range 71 to 125), over 9 to 14 kinds. Those kinds are the 8 free-table kinds that pass tieArchetype plus the widened kinds whose WIDENED_TIE_FACTS hold. The category and crisis kinds computeRelTension gates were left out, so a matched pair can have a few more. Asking drawTies 40 times for one fixed pair gave 9 or 10 distinct texts, mostly one per kind, because the line index is keyed on the pair and kind; different asks therefore never browse all the lines of a kind.

**fit**
- The kind: computeRelTension (relationshipArchetypes.js:12) reads the two categories, power gap (4 or more leans mentor and debt), personalities, stressFlags and instFlags (getStressFlags/getInstFlags, generators/helpers.js). Some pairs force one kind, for example government+economy with economyOutput > 65. widenedTie adds kinds whose pair fact holds. The line: each row's needs, excludes, crisis and trust, tested by filterDeclared/drawDeclared (domain/facts/drawDeclared.js:371) with facts from factsOf(record) (domain/facts/factsOf.js:84) and ctx {pair:[from,to]}; drawTies itself uses birthFactsOf (:299). drawTies with only.sources skips the town's quarter-per-kind cap, the pair temper and the no-repeat rule.

**smallestWay**
- For different ties from drawTies with no stored change: pair = settlement.npcs.filter(p => p === from || p === to), powers = settlement.powerStructure. Call drawTies(pair, {config: settlement.config, institutions: liveInstitutions(settlement), tier: settlement.tier, government: powers.government ?? null, ruler: seatedRulerOf(powers)}, createPRNG(`${settlement._seed}::tie-pick::${from.id}::${n}`).fork('tie'), {sources: new Set([from.id])}) for n = 0, 1, 2 and so on. Dedupe on description+tension until there are six, skipping the current one; 40 tries gave 9 or 10. Imports: generators/people/ties.js, kernel/prng.js, domain/institutions/institutionRoster.js, domain/seat/seatOffice.js. The door cannot do this: it refuses the current target as not_an_option (personAttribute.js:252-258, :571-578). To browse every fitting line instead, loop the kinds (tieArchetype unchanged, plus WIDENED_TIE_FACTS holds), filter indices with filterDeclared, and call desc/tension(from, to, i, force); this needs a new small helper that also applies the two reversal rules. Saving a choice needs a new townEdit kind or a new branch in the tie attribute.

**cautions**
- Words typed into record description/tension are overwritten on a re-render while archetypeKey is kept (generateSettlementPipeline.js:269-274). Delete archetypeKey and proseVariant on a typed tie, or store it as kit edits.
- Clear them when the tie is replaced.
- A tie with no text has its eye but no quill (RelationshipsTab.jsx:154);
- No kind gate exists outside computeRelTension: a picker offering all 27 kinds would put merchant, crime, soldier or priest lines on the wrong people. tieArchetype does not check category pairs.
- A handler tie (covert/handler) and a minted power face's tie have a forced target; a redraw must keep covert:true and handler:true.
- A second tie between the same two people (B to A) is written at birth in the first's temper and direction; a single redraw does not check it.
- record.conflicts and the lead relationship line are not recomputed by the door when a tie's kind changes, only the lead and pressure lines when they name an abandoned pair.
- type, typeName and strength stay the engine's.
- drawTies draws under the kernel rng stream (onStream); call it with its own forked stream as above.

## A quarrel between two powers

**pools**
- path: src/generators/power/conflictIssues.js; exportName: BASE_ISSUES; shape: frozen ConflictIssue[] {id, issue, stakes, flag, requires?('magic'|'water_trade'), cast: kind[][], touches?, touchesFirst?, needs?, hooks?: (string|{text,needs?,excludes?,crisis?,twinOf?})[]}; line 46 on; count: 84 issues with 174 hook lines (measured)
- path: src/generators/power/conflictIssues.js; exportName: STRESS_ISSUES; these rows have no hooks; count: 15 issues (measured)
- path: src/domain/dossier/hookLines.js; exportName: createConflictHookDraw (line 246; its CONFLICT_LINES pool); shape: createConflictHookDraw(facts) returns (conflict) => [hook sentence]; used at view time for Plot Hooks only, in place of the two fixed fallback hooks; count: not counted; this is hook text, not issue or stakes
- path: src/data/dossierStateProse/general.generated.js; exportName: block 'DS-GEN-2' (line 1901), pools 'intensity: low|...'; shape: sentences with {settlement},{faction},{faction2},{issue},{stakes}; count: not counted; NOT printed on screen (mount overview.conflicts is rung 'glance', dossierMounts.js:347), so not a source for the quill

**composer**
- src/generators/power/conflicts.js:184 generateConflicts(powers, relationships, config, institutions, npcs, defenseProfile, seat); picks the issue at lines 210-251 and builds the record with desc at 262-271
- src/generators/power/conflicts.js:44 buildConflictPlotHooks(factionA, factionB, conflict, instFlags, stressFlags, facts, pay) (not exported)
- src/generators/power/conflictIssues.js kindsOfPower({name,category,isGoverning,council}) and castFilled(issue, kindsA, kindsB) (both exported; the fit test)
- src/generators/power/conflicts.js:168 carryBornQuarrels(born, regen) (keeps born quarrels on an NPC regen)
- src/domain/dossier/hookLines.js:246 createConflictHookDraw(facts)

**slots**
- The only open slots are the two parties, and both are powers, not people: parties[2] holds names from powerStructure.factions (read with nameOf, domain/rulingPower.js). No person is named in a quarrel, so there is no NPC picker. issue and stakes are fixed strings with no slots. desc (conflicts.js:269) fills both names through powerNameWithArticle, the lowercased issue and stakes, the intensity, and an optional third power from the row's touches. intensity is 'high' if more than one tie crosses the pair, else 'moderate'. Any two distinct powers can be chosen as far as the generator's shapes go, but the issue's cast must fit them (castFilled), no other quarrel should hold the same unordered pair (quarrelKey, domain/townEdit/houseWorking.js:200) or the same issue (TIES 1 rule), and changing the parties changes the card's address. That is a record change, not a words edit.

**readyCount**
- For one pair of powers, issue+stakes lines that pass the flag, requires, world-law, facts and cast tests: 41 to 54 on the rows of three measured towns (two town tier with quarrels, one city), and 24 to 48 per pair across six more road/plains towns (that sweep left out the council flag). Before the cast test, 74 to 82 issues apply to a town.

**fit**
- The fit is decided inside generateConflicts (conflicts.js:210-233), and there is no exported filter function. (1) row.flag must be up in getStressFlags(config, institutions). (2) requires 'magic' needs worldLaw.magicFunctions(), and 'water_trade' needs supportsMaritime() or supportsRiverTrade() (createGenerationWorldLaw, generators/generationContext.js). (3) worldLaw.allowsGeneratedContent(`${issue} ${stakes}`) must pass. (4) STRESS_ISSUES[type] joins only for the town's own stress types. (5) castFilled(row, kindsOfPower(A), kindsOfPower(B)) must hold, falling back to cast-free rows. (6) row.needs/excludes/crisis are tested by drawDeclared (domain/facts/drawDeclared.js) against factsOf({institutions, config, stress, powerStructure:{factions}, defenseProfile}) (domain/facts/factsOf.js).

**smallestWay**
- Without moving any stored figure or draw, filter the two exported pools yourself; do not call generateConflicts, which draws from the active rng and returns new pairs. Take [...BASE_ISSUES, ...STRESS_ISSUES[each town stress type]]. Apply conditions (1) to (3) from `fit`. Keep rows where castFilled(row, kindsOfPower(rowA), kindsOfPower(rowB)), with rowA = {name, category, isGoverning, council: powerStructure.seat && isGoverning ? seat.way is 'council' or 'assembly' : undefined}. Keep rows where drawDeclared([row], {facts, key, poolId:'conflicts:ISSUES', surface:'power', draw:()=>row, drawKind:'H'}).line === row. Drop issues already held by any quarrel, then take six (for example ordered by fnv1a32(seed+pair+row.id)) and offer {issue, stakes}. The filter is inline in generateConflicts, so lift it into one exported function. A working version is in (a scratch file, not kept) To save as words, add a kind in domain/editKit/kinds/relationships.js: {card:'conflict', lists:[['conflicts']], heading, fields:[['issue',null],['stakes',null]]}. Then pass `quill` to PartMarks in both tabs and wrap issue and stakes in FieldWords.

**cautions**
- Do not list both homes in the new kind's `lists`. Measured on a saved copy: partAt finds 2 matches across conflicts and powerStructure.conflicts and returns null, so no quill would show (domain/editKit/partFields.js:65-80; PartMarks.jsx:44 gates the quill on kit.hasPart).
- A kit edit is an overlay: the record is unchanged and the address stays stable, but FieldWords draws it only on the maker's own page (PartMarks.jsx:102-105).
- The existing comments rule 'a conflict: an eye only' (domain/editKit/kinds/relationships.js:9-10, kinds/overview.js:12, RelationshipsTab.jsx:176-177). The owner's quill-beside-each-eye request supersedes them, so update them.
- A picked ready line changes issue and stakes together; desc and the stored plot hook belong to the old row and are printed elsewhere.
- Overview prints no stakes, so a stakes edit is visible only on Relationships.
- STRESS_ISSUES rows have no hooks.
- Measured with a script outside the repo; no tests were run and nothing in the repository was changed.

## A current tension

**pools**
- path: src/data/historyData.js:1135; exportName: HISTORICAL_EVENTS_DATA; shape: [{type, description, factions[3], lastingEffects[], plotHooks[] (string or {text,needs,excludes}), severity[], byMemory?{unanchored?,dated?:{description?,factions?}}, descriptionByDirection?{arrivals,departures}}]; count: 29 types; 29 canonical descriptions; 24 have byMemory.unanchored, 3 have byMemory.dated; 88 template hooks; 32 lasting effects
- path: src/data/historyDescVariants.js:18; exportName: HISTORY_DESC_VARIANTS (read through historyDescVariantsOf(type), historyData.js:1761); shape: {type: [sentence, sentence]}; count: 2 per type, 58 in all
- path: src/data/troubleHooks.js:31 (composed by generators/history/troubleHooksOf.js:34); exportName: TROUBLE_HOOKS / TROUBLE_HOOK_TEMPLATE_LINES; troubleHookPool(kind); shape: [{text, needs[], excludes?}]; 8 kinds only; 3 kept per tension; count: crime_wave 16, guild_conflict 16, resource_scarcity 9, external_threat 9, succession_crisis 9, outside_debt 9, corruption_scandal 9, legitimacy_crisis 8 (before needs filtering)
- exportName: TENSION_CAUSES; tensionCauseSentenceOf(record, tension); shape: {kind:{causes:[{id,rank,holds,wordings:[{text,needs?}]}], plain, withoutItsHouse?}}: a 'why' sentence, not a description; count: 8 kinds. I found no caller of tensionCauseSentenceOf in src outside its own file, so these are printed nowhere.

**composer**
- src/generators/historyGenerator.js:375 buildHistoricalEvent(institutions, economicViability, tier, economicState, config, factions, context, worldLaw, hookFacts, timeline): private; draws rng; picks types, then words them at :566-596
- src/generators/historyGenerator.js:567 substituteNames(text): a closure, not exported; lays power names over 'Wealthy merchants', 'Legitimate heir', 'Corrupt officials', 'Official guards', 'Criminal organisations', 'Orthodox believers', 'Power behind throne' in description and factions
- src/generators/historyGenerator.js:981 generateHistory(tier, config, institutions, economicViability, economicState, powerStructure, generationContext, past): exported; draws; rebuilds the whole history
- src/generators/history/tensionByMemory.js:27 tensionByMemory(tmpl, timeline)
- src/data/historyData.js:1750 tensionDescription(tension, config)
- src/data/historyData.js:1775 tensionWording(tension, config)
- src/data/historyData.js:1883 placedTensionTokens(tokens, type, timeline)
- src/generators/historyTemplate.js:33 buildCurrentTensionTokens(context); :22 renderHistoryTemplate(template, tokens)
- src/generators/history/troubleHooksOf.js:56 troubleHooksOf(kind, facts, townSeed)
- src/generators/history/sizedLastingEffects.js:21 sizedLastingEffects(effects, facts)
- src/data/historyData.js:2072 legitimacyHeldTensions(tensions, powerStructure): re-run at assembly by generators/power/rosterText.js:147
- src/domain/display/tensionDescriptionShown.js:67 tensionDescriptionShown(settlement, tension): print-time only; names the short good in the two stock scarcity sentences

**slots**
- No slot takes a person. factions[] is three strings: group phrases ('Poor workers') or a power's name put in by substituteNames. The roles are filled by rule, not chosen: governing power, strongest non-governing power, second strongest, and the crime, military and religious powers by name match, with fallbacks ('the criminal network', 'The watch', 'the merchant class'). A free choice would mean choosing powers from powerStructure.factions for factions[]; NPCs are not stored on a tension. Place and thing tokens appear in 7 types' wordings ({resource}, {route_type}, {location}, {building_type}, {duration}, {demands}, {method}, {quarter}) and are filled from the town by buildCurrentTensionTokens. The card's one quote (a named NPC, HistoryTab.jsx:75-95, domain/voices/cardsOf.js:409-431) is chosen separately, keyed by type, and is not part of the tension's text.

**readyCount**
- Measured on a village, a town and a city (seeds a1, txt-1, c3). Same kind as the one clicked: usually 1 to 3 memory-true sentences (3 = canonical + 2 variants; 1 when the memory form or a direction form applies). Including forms that are untrue for that town it is 3 or 4. Other kinds: 25 or 26 of the 29 types passed the record filters (22 to 25 not already held), giving 44 to 46 memory-true sentences in all (97 to 100 counting every authored form). Those filters were approximated in my script; size twins and name substitution were not applied.

**fit**
- Selection is in buildHistoricalEvent (historyGenerator.js:375-564). How many: thorp or hamlet 1, village or town 1-2, city or metropolis 2-3. Forced first picks come from economicViability issues or instability, criminal houses, the neighbour relationship and the crisis (STRESS_TO_TENSION). The rest must pass: worldLaw.allowsHistoryEvent (magic and content law); crimeSignalOf for crime_wave; TENSION_TEMPLATE_DECLARATIONS (:354; trueToRecordAt (:1203, exported; settled power, rich place, missing guild); tensionHeldByTimeline (historyData.js:2105; occupation_legacy needs its past event); no repeated type. Wording then follows the timeline (tensionByMemory), size (sizedHistoryText, historyGenerator.js:1247, private), trade route and exports (tokens), and public legitimacy (legitimacyHeldTensions). Terrain is not tested directly.

**smallestWay**
- For the same kind (no stored figure or type moves): t = the clicked tension, H = record.history. tmpl = HISTORICAL_EVENTS_DATA.find(e => e.type === t.type). Take w = tensionByMemory(tmpl, H.historicalEvents).description. If w differs from tmpl.description, that memory form is the only true one; otherwise the list is [w, ...historyDescVariantsOf(t.type)] (for demographic_pressure use tensionDescription(tmpl, record.config)). Render each with renderHistoryTemplate(line, placedTensionTokens(buildCurrentTensionTokens(context), t.type, H.historicalEvents)), where context is at least {tradeRouteAccess: record.config.tradeRouteAccess, primaryExports, incomeSources as strings, dominantFaction}. Save the chosen line as the maker's words: saveDossierPart(townId, 'card:tension:<id>', [{field:['description'], html, font, size, ink}]) (lib/dossierEdits.js:24). This gives at most 3, not six. Six requires other kinds: run the same calls over HISTORICAL_EVENTS_DATA entries that pass the fit filters. But a words-only edit leaves the old heading, type, factions, hooks and quote, so another kind's sentence would contradict them. Offering another kind means replacing the whole entry, which needs a new pure function (exporting substituteNames and sizedHistoryText, or lifting buildHistoricalEvent's map at :581-595) and a new address.

**cautions**
- Do not call generateHistory or buildHistoricalEvent to fill a list: they draw rng and reroll the whole set.
- The returned record carries the seed as record._seed; in my run record.config._seed was undefined. tensionWording and troubleHooksOf key on config._seed, so pass the seed explicitly.
- Two entries with one address get no quill (partFields.js:64-76).
- The quill edits only description (domain/editKit/partFields.js:37-38). factions[] has no field, and severity, hooks and lastingEffects are not editable there. The History and Overview cards do not print lastingEffects or plotHooks.
- A real delete needs a new record write.
- Some stored descriptions are written for the town (resource_scarcity's shortfall sentence, the small-place crime wave at historyGenerator.js:496-503) and are in no pool, so a picker cannot offer them back once replaced, except by reverting the edit.
- The stock legitimacy sentences have approved-seat twins: pass picks through legitimacyHeldTensions. Its spares have no twin (historyData.js:1771-1780).
- Variant lines are not checked against needs or size the way generation words its canonical line, so read them per tier before offering them.

## faction

**pools**
- path: src/generators/power/seatedRoster.js:49; exportName: HOLDER_LINES; shape: frozen {nobility,merchants,religion,military,mages,artisans,crime,folk,occupiers: string}; the card line of the power that HOLDS the seat; count: 9, exactly 1 per kind of power
- path: src/data/powerSiblings.js:135; exportName: FACTION_DESC_SIBLINGS; shape: {originalLine: [{text,needs,...}, twin]}; resolved by resolveSibling against factsOf (watch, market atoms); count: 4 sets (3 town or city watch, 1 market traders)
- path: src/generators/power/militaryForceLine.js:25,27,63; exportName: NO_PATROL_LINE, NO_FORCE_LINE, MERCHANTS_OF_LITTLE_WEIGHT_LARGE (helpers forceLineOf :46, marketDayLineOf :70); shape: single strings and two fit helpers; count: 3
- path: src/generators/power/rulingStructure.js:448-668 (not exported; military 546-569, religion 590-611, artisans 624-633, crime 635-645, arcane 661-668, nobles 500-541); exportName: none (inline ternaries); shape: string literals chosen by power figure, tier, route, priorities, seat; count: rough regex count of long literals: merchants 7, nobles 17, military 15, religion 14, artisans 4, crime 5, arcane 4. Each tier/power/route state selects exactly 1
- path: src/generators/power/stressFactions.js:70-145; exportName: none (inline); applied by applyStressEventFactions; shape: descriptions of crisis powers (War Council, Occupation, Resistance, blocs, Creditor) and appended sentences; count: about 9 lines, each tied to its crisis
- path: src/generators/power/factionStanding.js:83; exportName: LADDER (writer annotateFactionStanding :108); shape: sentence fragments with slots for other powers' names; appended after the base line; count: 11 keys; 1 sentence set per rank

**composer**
- src/generators/power/rulingStructure.js:41 generatePowerStructure(...): builds every base desc inline, then appends standing (signature not copied; no rng choice among desc lines)
- src/generators/power/factionStanding.js:108 annotateFactionStanding(factions, force = { body: 'garrison' }, seat = null): mutates factions, appending rank sentences that name other powers
- src/generators/power/rosterText.js:30-51 (pattern to copy): copy the roster rows with desc:'' and annotate, giving the standing sentence alone
- src/generators/power/militaryForceLine.js:46 forceLineOf(line, forces) and :70 marketDayLineOf(tier, small)
- src/generators/power/seatedRoster.js:113: row.desc = HOLDER_LINES[holder]
- src/domain/dossier/powerStrata.js:650 powerDescShownOf(settlement, faction, text) and :606 crisisNoteFor(settlement, faction): display composers, not pickers
- No function picks a ready desc from alternatives: not found

**slots**
- Base lines are whole sentences with almost no slots. One military-power noble line lays in the seat's name (${governingFaction}, rulingStructure.js:506), and the forces line lays in the force's word. Standing sentences (LADDER) name other powers by rank, taken from the roster, so no person or power is freely chosen. No desc line names a person. Members and ranks under the card come from npcs memberships (membersByRank, PowerTab.jsx:243-245), separate from desc. So the person picker does not apply to this text. crisisNote is one fixed sentence (factionDynamics.js:881); the rival it prints is computed by deciderOf (powerStrata.js:572) and cannot be chosen.

**readyCount**
- Through an existing function: 0 alternatives. Measured on three forged towns (village, town, occupied city): each power carries one stored string, mostly base line plus 1-2 appended sentences. From exported tables, an ordinary non-governing power has about 0 to 1 other fitting line. HOLDER_LINES gives 1 for the governing power. Lifting the inline literals would give a handful per kind across all tiers and strengths, but only about 1 passes the generator's own conditions for a given town. 'Six other lines for this town' needs newly written lines or loosened fit (an estimate from reading the conditions, not measured).

**fit**
- Tier, the power's computed figure bands (for example merchants >=26, >=18, >=10), trade route (supportsMaritime, crossroads), priorities (military, economy, religion, criminal), the governing seat's name, noble and church houses, hospital, organised crime, watch/garrison/militia atoms (factsOf, defenceOf), market, wartime stress. All are tested inline in generatePowerStructure (rulingStructure.js:41 onward). The only separable testers are resolveSibling (domain/facts/drawDeclared.js), forceLineOf and marketDayLineOf. KIND_CLAIM_LINES with ofClaimedKind (powerStrata.js:688) tests whether a claim line fits the governing power's top three members.

**smallestWay**
- Nothing existing returns six other lines. Write-your-own and delete need no new writer: applyUserEditAction('faction', index in powerStructure.factions, 'desc', text or ''), with revertUserEditAction for undo. Delete must use the direct action, because the queue refuses a blank value (domain/pendingEditIntents.js, edit-prose: prose_value_required). For picking, add one data module that lifts the literals out of rulingStructure.js, keyed by kind of power with a `needs` condition each (FACTION_DESC_SIBLINGS style), and write extra lines to reach six. Until then offer only HOLDER_LINES[kind] for the governing power, plus the row's originalValue. To keep the true standing sentence after a pick, copy the roster with desc:'' and call annotateFactionStanding, as rosterText.js:30-51 does. None of this moves a stored figure.

**cautions**
- The stored string is base line plus appended standing, stress and seat-holder sentences. Replacing it replaces all of them, and they will not follow later changes to ranks
- The top line's words are seat.desc, not the power's desc. A quill there needs its own writer, and 'government' is not an EDITABLE_FIELDS entity type
- withoutShownSentences (powerStrata.js:553) drops any sentence an earlier roster row already printed
- The eye on a power row is the whole card (cardPartAddress('faction', f), PowerTab.jsx:250), not the description alone; PowerTab.jsx:237-240 comment says there is no quill on a power, so it needs updating
- WorkbenchProseEditor already edits faction desc through queueEdit('edit-prose') but is flag-off; 4000 character limit on the queue
- PowerRow shows only f.desc, so an event-added power with only `description` shows no text there and has no eye-visible text to quill

## The other texts and the plot hooks

- Overview, Sheet head: the town's quoted character. Printed at src/components/new/tabs/OverviewTab.jsx:267. Kept at history.historicalCharacter. Pool: src/generators/narrativeText.js POLITICAL_FLAVOR, 5 to 10 per pattern (some name an event)
- Overview, Pressure sentence (last line of the crisis block, or alone). Printed at src/components/new/tabs/OverviewTab.jsx:345 and 385. Kept at pressureSentence. Pool: src/generators/narrativeText.js PRESSURE_SENTENCES per crisis; else tie rumour, succession line, or 7 small-place fallbacks (narrativeGenerator.js:848-900)
- History, Sheet head: quoted character. Printed at src/components/new/tabs/HistoryTab.jsx:218. Kept at history.historicalCharacter. Pool: src/generators/narrativeText.js POLITICAL_FLAVOR, 5 to 10 per pattern
- Defense, Guard assessment. Printed at components/new/tabs/DefenseTab.jsx:386 (deriveGuardAssessment, domain/display/defenseDisplay.js:107). Kept at economicState.safetyProfile.guardEffectivenessDesc. Pool: inline templates, generators/safetyProfile.js:388-436 plus prison/wall tails; about 1-2 fit a town
- Defense, Public order paragraph. Printed at components/new/tabs/DefenseTab.jsx:467 (deriveSafetyLine, defenseDisplay.js:983). Kept at economicState.safetyProfile.safetyDesc. Pool: data/safetyDescLines.js for Moderate/Unsafe (slots of 3-16 rows); inline 1-2 for other bands, generators/safetyProfile.js:261-360
- Defense, Active crime patterns. Printed at components/new/tabs/DefenseTab.jsx:525. Kept at economicState.safetyProfile.crimeTypes[i].desc (heading .type). Pool: inline templates, generators/safetyProfile.js:441-545 and stress additions; 1 per pattern type
- Power, Last sentences of the governance account: the recent conflict. Printed at src/domain/display/governanceAccount.js:530-536 (printed via PowerTab.jsx:487). Kept at powerStructure.recentConflict. Pool: generators/power/governanceNarrative.js deriveBaselineConflict :398 and stress narratives :580, governingStressVignettes.js; a handful fit one town
- Economics, Income Sources: each line's description (under the source name). Printed at components/new/tabs/EconomicsTab.jsx:322-326. Kept at economicState.incomeSources[i].desc. A row is {source, percentage, desc, weight, priorityNote, isCriminal?, institution?}; there is no id and no 'name' key. Pool: generators/economy/economicState.js:75-545 literals plus twins in generators/economy/incomeLineSiblings.js (INCOME_STATE_SIBLINGS, HOUSE_OF_WORK_LINES); criminal: domain/criminalIncome.js criminalIncomeDesc. About 1-6 fit one row, roughly 60 in all
- Plot Hooks, NPCs, then the person's name. Printed at src/components/new/tabs/PlotHooksTab.jsx:72 (one hook) and :127 (several); collected at src/domain/dossier/plotHooks.js:526-541. Kept at npcs[i].plotHooks[0] (one string per person). Pool: src/data/npcData.js:1359 NPC_FACTION_LOYALTY (388 lines in 8 lists: 48/48/36/48/36/16/120/36) and src/data/personHooksByTitle.js:26 PERSON_HOOKS_BY_TITLE (45 titles, 182 lines). The ready list personAttributeOptions(settlement,id,'hook') (personAttribute.js:520) gave 12 to 118 per person in 12 forged towns, but reads the category list only, never the title list. No slot in the lines; 32 of them have a named form with a {name} slot, filled by hookNames.js:113 hookNamesOf
- Plot Hooks, NPCs, then the person's name (a hook that names someone of the town). Printed at src/components/new/tabs/PlotHooksTab.jsx:142-148 (withNames). Kept at Not stored: the name is put in while drawing by src/domain/dossier/hookNames.js:113 hookNamesOf; the un-named line stays in npcs[i].plotHooks[0]. Pool: NAMED_HOOK_FORMS, hookNames.js:50, 32 forms; seen on 0 to 4 people in a forged town. Slot {name}, filled by hookNamesOf with another person of the town
- Plot Hooks, Relationships, then 'A vs B' (a quarrel between two powers). Printed at src/components/new/tabs/PlotHooksTab.jsx:72 and :127; collected at src/domain/dossier/plotHooks.js:543-566. Kept at conflicts[i].plotHooks[0] (string); the same list stands at powerStructure.conflicts[i].plotHooks. Pool: src/generators/power/conflictIssues.js:57 BASE_ISSUES, each issue's own hooks: 84 issues, 2 to 5 each, 174 distinct; about 2 fit the quarrel's own issue, 168 to 171 fit a town over all issues. Three flag hooks can join (conflicts.js:42-59). Drawn by buildConflictPlotHooks. No slot
- Plot Hooks, Relationships, then 'A vs B' (a quarrel whose cause has no hooks of its own). Printed at src/domain/dossier/plotHooks.js:549-554 (printed at PlotHooksTab.jsx:72, :127). Kept at conflicts[i].plotHooks holds a different fixed sentence (conflicts.js:88-93); the printed line is not stored: worked out while drawing by hookLines.js:246 createConflictHookDraw. Pool: src/domain/dossier/hookLines.js:310 HOOK_LINE_POOLS.conflict: 7 families, 5 or 6 lines each, 36 in all; 5 or 6 fit one quarrel. Slots: the two powers and the issue, filled by hookPartyOf (:89) and spoken (:227)
- Plot Hooks, History, then the tension's name (Crime Wave, Resource Scarcity, ...). Printed at src/components/new/tabs/PlotHooksTab.jsx:127; collected at src/domain/dossier/plotHooks.js:568-582. Kept at history.currentTensions[i].plotHooks[j] (strings, usually 3). Pool: Eight kinds: src/data/troubleHooks.js:31 TROUBLE_HOOKS, composed by troubleHooksOf.js:34 troubleHookPool (crime_wave 16, guild_conflict 16, resource_scarcity, external_threat, succession_crisis, outside_debt and corruption_scandal 9, legitimacy_crisis 8), three stored, 7 to 14 fit. Other kinds: the 3 lines of src/data/historyData.js:1135 HISTORICAL_EVENTS_DATA. No slot
- Plot Hooks, History, then the kind of past event ('Religious Event'). Printed at src/components/new/tabs/PlotHooksTab.jsx:72 and :127; collected at src/domain/dossier/plotHooks.js:613-625. Kept at history.historicalEvents[i].plotHooks[j] (0 to 3 strings; none for an event more than 80 years old). Pool: src/data/historyData.js:1135 HISTORICAL_EVENTS_DATA[type].plotHooks: 3 per kind (external_threat 4), 88 in all, 80 to 82 fit a town. An older event's line may take one of 5 openings (historyGenerator.js, ECHO_PREFIXES in generateEventNarrative). No slot
- Plot Hooks, History, 'Economic Event' or 'Magical Event' (the four events born of a local resource). Printed at src/components/new/tabs/PlotHooksTab.jsx:72 and :127; lines written at src/generators/historyGenerator.js:780, :799, :818, :849. Kept at history.historicalEvents[i].plotHooks[j] (2 strings; the event has no templateType). Pool: Four events written in place (The Iron Dispute, The Great Harvest Compact, The Great Construction, The Arcane Incident), 2 hooks each, not in any exported list; the event's own 2 fit. No slot
- Crisis, The crisis page's hook group (CRISIS_PAGE_COPY.hook). Printed at src/components/new/tabs/CrisisTab.jsx:187-188 (from crisisPage.js:281, crisisHooks.js:414 crisisHookFor). Kept at stress[i].crisisHook, the sentence before the name is put in; the same entry also stands under stressors.
- Overview, Active crisis, 'Hook'. Printed at src/components/new/tabs/OverviewTab.jsx:340-341 (only where the Crisis tab is not offered: a reader's or a player's page). Kept at stress[i].crisisHook with names put in by crisisHookFor. Pool: as the Crisis page's hook
- Plot Hooks, Outlook, then the hook's category (Trade Monopoly, Hoarded Food, Resource Conflict, ...). Printed at src/components/new/tabs/PlotHooksTab.jsx:72 and :127; collected at src/domain/dossier/plotHooks.js:588-601. Kept at economicViability.plotHooks[i].hook (an object: category, hook, severity). Pool: Not a list to pick from: branches in src/generators/economy/foodBalance.js:496-530 and :765-835, with twins in outlookHookSiblings.js OUTLOOK_HOOK_SIBLINGS. About 12 to 15 sentences in all; the 0 to 3 the town's food and trade call for are stored, so few or none would be left to pick. No slot for a person or a power; some name the route, a store or a crop
- Plot Hooks, Outlook, then a category (a hook that counts days of food: Trade Disruption, Naval Blockade). Printed at src/components/new/tabs/PlotHooksTab.jsx:72; written at src/generators/economy/foodBalance.js:498 and :787. Kept at economicViability.plotHooks[i].hook; the figure may be put right while drawing by hookTruth.js speakHookTruthfully (plotHooks.js:333). Pool: one sentence each; none to pick from
- Plot Hooks, Defence, 'Safety & Crime'. Printed at src/components/new/tabs/PlotHooksTab.jsx:72 and :127; collected at src/domain/dossier/plotHooks.js:603-611. Kept at economicState.safetyProfile.plotHooks[i] (strings). Pool: src/generators/safetyProfile.js:988 SMUGGLING_HOOKS, 4 lines (not exported) where smuggling stands; else 7 single lines, each on its own condition (:726-767). 0 to 4 fit; 10 of 60 forged settlements held one, always a smuggling line. No slot, except that one line names 'the guild' or 'whoever holds this quarter'
- Guidance (dm_compass), Guidance, 'Adventure hooks', 'Red flags', 'Twist'. Printed at src/components/new/tabs/DMCompassTab.jsx:61-80. Kept at dmCompass.hooks[i], dmCompass.redFlags[i], dmCompass.twist (the narrated record). Pool: none: written by narration
