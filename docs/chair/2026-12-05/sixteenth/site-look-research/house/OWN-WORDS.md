# Our generator's own words, measured by TELLS version 2

Measured 2026-12-06 by the TELLS-V2 pass, on the read-only checkout `/home/user/wt/third-join` (commit 149fd6dd72). Nothing in the product was changed. The lists are version 2's (`TELLS-V2.md`), read from the counter itself (`tools/tells.cjs`, `PATTERNS`), so the page counter and these figures use one text.

The lists used:

| list | v2 id | pattern names in the counter |
|---|---|---|
| stock names | A14 | fantasyStock: Elara, Eldoria, Elias, Thorne, Whispering Woods, Pines, Hollow, Glade |
| stock words | W3 | stockModel and stockSales, plus "bustling", which R4 part 7 names for generator output |
| sentence shapes | W1, W2, W4, W5, W6, W7, W9, W12, A11, A12, A13 | notJust, triadWords, triadSentences, signpost, closers, whether, vague, benefit, noNo, significance, residue, roundClaim; xNotY is shown for the eye in the output part |

## Part a. The source

Method. `house/scripts/own-words-source.mjs` walks every `.js`, `.jsx`, `.mjs` and `.json` file under `src`, parses each with acorn and its JSX plugin, and keeps only the words the code carries: string literals, template text, JSX text and JSON string values. Comments are left out; this codebase holds long comments that no visitor sees. Each list is matched against each string. Run: `node house/scripts/own-words-source.mjs > house/own-words-source.json`.

Files read: 2718, all parsed (2718). Strings with a letter in them: 250,647. Words in them: 929,826. Files with at least one hit: 238.

| list | hits in the source |
|---|---|
| stock names (A14) | 4 |
| stock words, model (W3) | 3 |
| stock words, sales (W3) | 62 |
| bustling | 2 |
| shape triadWords | 1110 |
| shape roundClaim | 37 |
| shape benefit | 10 |
| shape notJust | 4 |
| shape triadSentences | 0 |
| shape signpost | 0 |
| shape closers | 0 |
| shape whether | 0 |
| shape vague | 0 |
| shape noNo | 0 |
| shape significance | 0 |
| shape residue | 0 |

By area of `src` (first folder):

| area | files | words | names | stock words | shapes |
|---|---|---|---|---|---|
| data | 121 | 337,070 | 2 | 13 | 625 |
| domain | 1360 | 381,255 | 0 | 25 | 317 |
| generators | 154 | 68,100 | 2 | 24 | 108 |
| components | 606 | 87,635 | 0 | 3 | 69 |
| copy | 9 | 10,017 | 0 | 0 | 22 |
| lib | 199 | 19,099 | 0 | 1 | 13 |
| store | 93 | 9,997 | 0 | 0 | 5 |
| pdf | 60 | 9,002 | 0 | 1 | 2 |

### The fifty files with the most hits

Count is names plus stock words plus shapes. Up to five sample hits per file, first names, then stock words, then shapes, each with the text around it.

| # | file | names | stock | shapes | by pattern | samples |
|---|---|---|---|---|---|---|
| 1 | src/data/institutionDescVariants.js | 0 | 0 | 137 | triadWords 136, roundClaim 1 | triadWords: A shared cellar for grain, roots, and preserved food. It is what stands between the tho / triadWords: alarm is raised. Their arms are hunting bows, spears, and sharpened tools; no one has a soldier's  / triadWords: A dairy for milk, butter, and cheese, from a herd of cattle or goats, whenev / triadWords: s on the poorest hands, and the work is dangerous, filthy, and indispensable. / triadWords: labour falls to the poorest, and it is perilous, grimy, and needed all the same. |
| 2 | src/data/institutionServices.js | 0 | 1 | 114 | triadWords 113, stockSales 1, roundClaim 1 | stockSales: Cutting-edge or dangerous work. May require advance / triadWords: Judges disputes over land, livestock, and debt / triadWords: Remembers precedent, boundaries, and communal rights / triadWords: Keeps the charter, rolls, and civic archive / triadWords: Runs the offices, wards, and officers of the city |
| 3 | src/data/cultureProfiles.js | 0 | 0 | 86 | triadWords 86 | triadWords: craft yards form compact wards around a hall, church, or fortified manor. / triadWords: Estate dues, pedlars, and merchant associations connect farms to specialis / triadWords: ndar is public and institutional, while wells, groves, and family memorials retain local weight. / triadWords: Household, guild, parish, and estate obligations overlap; authority is visib / triadWords: Dense street blocks open into arcades, fountains, markets, and reused monumental precincts. |
| 4 | src/data/institutionDescColour.js | 0 | 0 | 65 | triadWords 65 | triadWords: A shared cellar for grain, roots, and preserved food. It is what stands between the tho / triadWords: alarm is raised. Their arms are hunting bows, spears, and sharpened tools; no one has a soldier's  / triadWords: s on the poorest hands, and the work is dangerous, filthy, and indispensable. / triadWords: labour falls to the poorest, and it is perilous, grimy, and needed all the same. / triadWords: e, and deal in furs, keeping account of trails, seasons, and which animals mean harm. |
| 5 | src/domain/display/institutionVocabulary.js | 0 | 0 | 57 | triadWords 55, roundClaim 2 | triadWords: ting house for paid help: torchbearers, porters, guides, and other non-combatants hired by the day / triadWords: A quiet district of scholars, researchers, and keepers of obscure knowledge who sell answers t / triadWords: A gathering place where hunters pool game, pelts, and knowledge of the surrounding wild. Keeps the / triadWords: A dealer in mules, donkeys, and draft beasts who also hires out load-carriers / triadWords: A holder of cattle or goats kept for milk, butter, and cheese. A steady source of fat and protein  |
| 6 | src/data/institutionalCatalog.js | 0 | 0 | 50 | triadWords 42, roundClaim 8 | triadWords: A shared underground store for grain, roots, and preserved food. Vital buffer against a bad harves / triadWords: A dairy for milk, butter, and cheese from cattle or goats, whenever livestoc / triadWords: A dairy for milk, butter, and soft cheese, from cattle or goats, whenever / triadWords: Dairying is rural; towns buy milk, butter, and cheese at market. / triadWords: Catches waterfowl and game birds using nets, traps, and trained birds. Sells ducks, geese, and pig |
| 7 | src/domain/compendium/generated/compendiumData.generated.js | 0 | 0 | 33 | triadWords 33 | triadWords: The workforce available for production, services, and building. It reflects population, health, an / triadWords: wer as rightful. Low legitimacy invites unrest, defiance, and challenges from rival powers. / triadWords: to treat injury and disease through its healers, temples, and institutions. When it is low, plague / triadWords: . It reflects how strongly faith shapes governance, custom, and public order. / triadWords: higher is better, so a low score means crowding, sprawl, and strained shelter. |
| 8 | src/domain/certification/subsystemRowsWar.js | 0 | 0 | 32 | triadWords 32 | triadWords: egeVerdict. Nothing about the relief is minted, stamped or stored, so a besieged town that was rel / triadWords: Y CLAIMED AS A STRICT CHILD GATE. Fresh martial, mercantile and insular learning is gathered from  / triadWords: ispositionStats entry, while the legacy wins, losses and score fields remain its compatibility fac / triadWords: Stats entries contain only their legacy wins, losses and score fields and every non-disposition ou / triadWords: mponents receipt carries roads, stores, hands, institutions and markets as qualitative band plus s |
| 9 | src/data/people/titleSecretsPresentations.js | 0 | 0 | 26 | triadWords 26 | triadWords: Sells yesterday's fish as this morning's, washed and packed in fresh ice, and has made people sick / triadWords: Wet to the elbows, loud, and quick with a knife. Calls the prices over eve / triadWords: Smells of malt and hops, round and good-humoured. Offers you a taste before anything els / triadWords: Ink-stained, short-sighted and precise. The walls are covered with charts weig / triadWords: A retired adventurer, loud and friendly, with stories ready for anyone who will |
| 10 | src/data/dossierStateProse/defense.generated.js | 0 | 0 | 22 | triadWords 22 | triadWords: he centre of {settlement} without being stopped, challenged or counted by anybody at all. / triadWords: sisted here; what preserves the town is distance, diplomacy, or being beneath notice. / triadWords: The town settles things itself, quickly, and does not always settle them well. / triadWords: is a hierarchy rather than a nuisance: predictable, rule-bound, and extracting steadily from the s / triadWords: ment} is opportunistic and unorganized: fences, bandits and small operators working for themselves |
| 11 | src/copy/en.js | 0 | 0 | 17 | triadWords 10, benefit 7 | benefit: e place hasn’t collapsed yet. Simulated in seconds, exported in a click. / triadWords: Sign in (free) to reach thorpe, hamlet, village, city, and metropolis and save your drafts. Keep a / triadWords: ator fills in everything else. To shape institutions, services, and trade yourself, switch to Adva / triadWords: une and the deep constraints to control institutions, services, and trade. Generate when ready. / benefit: Generate a town in seconds. Then run the region for years. |
| 12 | src/generators/power/rulingStructure.js | 0 | 9 | 7 | stockSales 9, triadWords 7 | stockSales: ences and import flows; their political leverage is structural, not merely financial. / stockSales: s; their capital and networks give them leverage even formal institutions must respect. / stockSales: retain hereditary title but little real leverage. A dangerous combination of pride and d / stockSales: ed by merchant capital in raw financial leverage / stockSales: networks, and moral authority give them leverage across multiple civic domains. |
| 13 | src/data/npcData.js | 0 | 9 | 4 | stockSales 8, triadWords 3, stockModel 1, notJust 1 | stockModel: keeps meticulous written records of every meeting / stockSales: Accumulate enough leverage over enough people to be untouchable / stockSales: debt to a creditor who owns the debt as leverage, not income / stockSales: n at the worst possible moment, and has leverage to do so / stockSales: s enough to burn them; the payments are leverage |
| 14 | src/domain/certification/subsystemRowsWaves.js | 0 | 0 | 13 | triadWords 13 | triadWords: ever asked, and only across an allied, trade-partner, vassal or patron edge or a live obligation,  / triadWords: e-standing hum. An actor with no siege, mobilization, campaign or blockade deposits nothing, so th / triadWords: the lane RARE PER SETTLEMENT (a few per campaign-decade, accumulator and cooldown gated); at realm / triadWords: band. A need below the garrison rung is derived, reported and never persisted, and a need that LAP / triadWords: ves both ways on one fixture by varying grade, distance or listeners alone. WHAT J4 STILL DOES NOT |
| 15 | src/generators/aiLayer.js | 0 | 2 | 11 | triadWords 10, stockSales 2, notJust 1 | stockSales: , while missing imports explain who has leverage. / stockSales: has visible leverage in civic life. / notJust: he viability picture means as a whole — not just the score, but the pattern of what works, w / triadWords: treet, the rhythm of the week. Weave in terrain, culture, and trade access as physical and social  / triadWords: rence that ties together the settlement identity, economics, and safety profile.", "economics": "3 |
| 16 | src/data/dossierStateProse/general.generated.js | 0 | 0 | 12 | triadWords 12 | triadWords: Many hundreds have gone. The same walls, wells and bridges now fall to far fewer hands to keep up. / triadWords: s swelled fast in recent years, and its houses, wells and order have not kept up. / triadWords: ng spare in {settlement}: everything is used, mended, and used again. / triadWords: The Art at {settlement} is available, occasional, and priced accordingly. / triadWords: {settlement} is so large that the roads, farms and villages around it all point toward it. |
| 17 | src/data/resourceData.js | 0 | 1 | 11 | triadWords 11, stockSales 1 | stockSales: etermines settlement survival and trade leverage. Controls caravan routes. / triadWords: Dense forest with abundant deer, boar, and smaller game; furs and meat available / triadWords: Wide open farmland producing wheat, barley, and oats well beyond local needs / triadWords: Extensive pasture for cattle, sheep, and horses; wool, leather, and dairy production / triadWords: pasture for cattle, sheep, and horses; wool, leather, and dairy production |
| 18 | src/generators/structuralValidator.js | 0 | 0 | 11 | roundClaim 6, triadWords 5 | roundClaim: Cathedral (10,000+ only) / roundClaim: Cathedral (10,000+ only) / roundClaim: Cathedral (10,000+ only) / roundClaim: Cathedral (10,000+ only) / roundClaim: Cathedral (10,000+ only) |
| 19 | src/data/arrivalProse.js | 0 | 0 | 10 | triadWords 10 | triadWords: A smith tests a new blade against a post, frowns, and sends it back to the fire. / triadWords: team of the mash tuns drifts across the roofs, sweet and heavy. / triadWords: seems to be gutting, salting or selling fish. / triadWords: Half of {name} seems to be gutting, salting or selling fish. / triadWords: and holding pens crowd the edge of the settlement, full and noisy. |
| 20 | src/domain/certification/subsystemRowsVirtual.js | 0 | 0 | 9 | triadWords 9 | triadWords: nses DROPS each record the moment it is consumed, extinguished, or ages past its generational band / triadWords: behind the world back: the mint keys on razer, victim and tick, and returns the world UNCHANGED wh / triadWords: and destination witnesses with standard lineage, fidelity and decay). The magnitude is BANDED — a  / triadWords: is rumor physics; the event key encodes origin, destination and depart tick so the D-1 demographic / triadWords: War circulation (the layer gate: people, columns and contributions move as one conserved populatio |
| 21 | src/generators/safetyProfile.js | 0 | 0 | 9 | triadWords 9 | triadWords: Hunger-driven theft of food, livestock, and stored goods. Enforcement struggles to disting / triadWords: prison, enforcement relies entirely on fines, exile, or summary violence. / triadWords: guild is rich and well run: protection rackets, smuggling, and jobs done for whoever pays. / triadWords: commands real money. Both sides pay for names, plans, and movements. / triadWords: eligious practice continuing in private homes, cellars, and outbuildings. Informal networks provid |
| 22 | src/domain/display/institutionDescChurchTwins.js | 0 | 0 | 8 | triadWords 5, roundClaim 3 | roundClaim: catalog:city/Religious/Cathedral (10,000+ only) / roundClaim: variant:city¦Religious¦Cathedral (10,000+ only)#0 / roundClaim: variant:city¦Religious¦Cathedral (10,000+ only)#1 / triadWords: Charitable house for the destitute poor, aged, and disabled who cannot work. Funded by temple endo / triadWords: Charitable house for the destitute poor, aged, and disabled who cannot work. Funded by endowment a |
| 23 | src/domain/events/registryProse.js | 0 | 0 | 8 | triadWords 8 | triadWords: A resource node is exhausted, contaminated, or otherwise lost. / triadWords: A trade route is closed, blockaded, or rendered unsafe. Imports/exports stall. / triadWords: The settlement is destroyed, abandoned, or rendered uninhabitable. Kept as campaign history / triadWords: Place an NPC into an institution role, partially or fully restoring vacated capacity. / triadWords: A power loses leadership, legitimacy, wealth, or another dimension. |
| 24 | src/domain/worldPulse/habitForkRegistry.js | 0 | 1 | 7 | triadWords 7, stockSales 1 | stockSales: a compromised payer against whether the leverage it minted ever produced anything for th / triadWords: hich this module's own comment types as reform, recause or historicize. ⚠ Those three are INLINE L / triadWords: vert asset this tick, behind a stack of channel, scarcity and affordability guards that each produ / triadWords: oll against chances scored from corrupt rank, security and prosperity. It feeds the guild strength / triadWords: te across seed, propagate, corroborate, contradict, expose and blowback. ⚠ HOT FILE: the survey me |
| 25 | src/generators/power/claimStanding.js | 0 | 6 | 2 | stockSales 6, triadWords 2 | stockSales: l authority is real but their political leverage is limited. / stockSales: itioners are consulted but not formally empowered. Their influence is advisory, transacti / stockSales: interest is consulted but not formally empowered. Its influence is advisory, transaction / stockSales: ed by merchant capital in raw financial leverage / stockSales: s; their capital and networks give them leverage even formal institutions must respect. |
| 26 | src/data/dossierStateProse/stressors.generated.js | 0 | 0 | 7 | triadWords 7 | triadWords: Every licence, levy and permission in {settlement} passes a hand that is n / triadWords: DS-STR-2: Stressor lifecycle, counterforce, synergy and origin · `worldState.stressors[] {type, se / triadWords: What moves against the government is armed, disciplined, and already inside the walls by right. / triadWords: What moves against the government is armed, disciplined, and already inside the town by right. / triadWords: eople who were never asked. Manumission papers, real and forged, change hands at night. |
| 27 | src/domain/factionRelationshipUpdate.js | 0 | 5 | 2 | stockSales 5, triadWords 2 | stockSales: educed cash means reduced patronage and leverage. / stockSales: Coin buys less leverage when the sword sets the agenda. / stockSales: A guild that cannot deliver loses its leverage. / stockSales: Export leverage evaporates when there is no one to sell / stockSales: itors to a strapped treasury gain quiet leverage over it. |
| 28 | src/generators/generationReceiptJudgments.js | 0 | 0 | 7 | triadWords 7 | triadWords: No explicit institution, stress, route, or content-profile override required adjudication. / triadWords: Canonical relationships, factions, conflicts, and member references were inspected directly. / triadWords: World law, content policy, resources, food, isolation, and conserved shares were compared across f / triadWords: Template resolution, grammar, chronology, and pressure realization were inspected. / triadWords: Canonical world, resource, food, and conserved-share projections must agree. |
| 29 | src/generators/power/stressFactions.js | 0 | 1 | 6 | triadWords 6, stockSales 1 | stockSales: nsformed latent noble power into active leverage. Every claimant needs their backing. / triadWords: Emergency committee with authority over rationing, conscription, and defence spending; not account / triadWords: institutional change through strategic non-cooperation, coalition-building, and selective pressure / triadWords: n-appointed emergency body coordinating supply, conscription, and military contracting. While the  / triadWords: pointed emergency body with powers over requisition, conscription, and price controls. Unpopular.  |
| 30 | src/generators/spatialGenerator.js | 0 | 1 | 6 | triadWords 6, bustling 1 | bustling: Bustling center with merchant stalls, hawkers, a / triadWords: Bustling center with merchant stalls, hawkers, and crowds / triadWords: Smelly, dirty area with tanneries, butchers, and dyers / triadWords: Warehouses, docks, sailors, longshoremen, salt, and fish / triadWords: Warehouses, wharves, barges, dockworkers, and river traffic |
| 31 | src/components/HowToUse.jsx | 0 | 0 | 6 | triadWords 6 | triadWords: zard with priority sliders, institution toggles, services, and trade dynamics. / triadWords: Exports, imports, prosperity, and supply chains. / triadWords: Arcane institutions, deities, and faith systems. / triadWords: oup into campaigns, link as neighbours, edit, rename, and export without limit. / triadWords: All named characters with personality, goals, secrets, and plot hooks. |
| 32 | src/data/dossierCausalProse.generated.js | 0 | 0 | 6 | triadWords 5, roundClaim 1 | triadWords: unaccounted for; the register has them taken, fled, or entered in the dead, all of it from the sea / triadWords: carts run to {counterpart} again and no envoy, term or ceremony brought them back: the house {sett / triadWords: ook from {temple} is back in {temple}'s hands, complete and entered, and the hall still describes  / triadWords: nder its agreement, and the hall counts arrivals, departures and those turned back as closely as i / roundClaim: {settlement} is less trusted by both courts than its size would suggest |
| 33 | src/data/supplyChainData.js | 0 | 0 | 6 | triadWords 6 | triadWords: What the earth, forest, and water provide for construction and industry / triadWords: rough for redistribution: the wealth of crossroads, ports, and river hubs / triadWords: s and crossroads profit by charging for storage, loading, and onward transport, not by producing a / triadWords: What the settlement knows, records, teaches, and sells as intelligence / triadWords: hat the settlement can offer in magical services, goods, and infrastructure |
| 34 | src/domain/certification/subsystemRowsGrowth.js | 0 | 0 | 6 | triadWords 6 | triadWords: veness. (1) THE PUSH SCORE: five banded drivers, food and crowding and prosperity and defense and  / triadWords: (1) THE COMPETING RESPONSES: six banded options, emigration and imports and infrastructure and pro / triadWords: y LABEL, exports, chains, safety, local production, stockpiles and complexity, and not one of them / triadWords: ing; the realm total moves only through births, deaths and world edges. The homeostat carries ZERO / triadWords: o hunger and war make people flee while crowding, poverty and thieves make people CHOOSE to leave. |
| 35 | src/domain/compendium/bandLadders.js | 0 | 0 | 6 | triadWords 6 | triadWords: ve priority sliders (economy, military, magic, religion, and criminal) run from 5 to 95 and defaul / triadWords: states you will see. Two further engine states, captured and collapsing, are defined but not yet p / triadWords: How a single capacity such as food, defense, or healing reads against the demand on it. / triadWords: on and war, internal security, economic survival, disasters and famine) carries a readiness badge  / triadWords: a 0 to 100 scale built from prosperity, safety, defense, and food. It scales how well the ruling p |
| 36 | src/domain/worldPulse/relationshipRulesAdversarial.js | 0 | 1 | 5 | triadWords 5, stockSales 1 | stockSales: A critical-supplier dependency is leverage: the supplier presses for concessions o / triadWords: A rival with a stronger economy, military, or tier position grows confident enough to pres / triadWords: Cold-war relationships generate espionage, infiltration, and information shocks. / triadWords: Hostile neighbors create raid, blockade, or intimidation pressure. / triadWords: A hostile imbalance can create occupation, tribute, or forced vassalage pressure. |
| 37 | src/generators/steps/stepMetadata.js | 0 | 0 | 6 | triadWords 6 | triadWords: resolved world rules every institution, service, person, and history producer must obey. / triadWords: Correct generator-owned access, dependency, and survival contradictions before downstream system / triadWords: Re-derive chains, services, and spatial placement so power-pulled institutions / triadWords: Check the FINAL roster for tier, dependency, and access contradictions: the coherence receipt. / triadWords: Write the prose layer: history, defense, daily-life, and per-power asides. |
| 38 | src/data/people/goalFamilies.js | 0 | 1 | 4 | triadWords 3, stockSales 1, roundClaim 1 | stockSales: ype is the sub-kind; its label ("Mutual Leverage", "Outstanding Debt") is a card label, / triadWords: Get more households growing, hunting or gathering their own food this season. / triadWords: Keep the people working at {front} busy, paid and incurious. / triadWords: Find bone, salt and silver in the amounts the pact demands. / roundClaim: Be trusted by every side inside {power}, so that a qu |
| 39 | src/data/rareSecrets.js | 0 | 0 | 5 | triadWords 5 | triadWords: Raised something from a grave, once, and could not put it back / triadWords: Killed the thing that used to take the sheep, alone, and told no one / triadWords: Cannot leave a thing uneven: counts, straightens and checks again, and conceals how much of the da / triadWords: Feels no pain, heat or cold, and has never told anyone / triadWords: Walks out into every storm, bare-headed, and comes back calmer |
| 40 | src/data/spatialData.js | 0 | 0 | 5 | roundClaim 4, triadWords 1 | roundClaim: Cathedral (10,000+ only) / triadWords: shmonger requires access to fresh fish: coastal, river, or trade route supply. / roundClaim: A bishop's seat requires 10,000+ population and an established congregat / roundClaim: Contract killing organizations require 50,000+ population or regional operations. / roundClaim: services require metropolis population (25,000+) and powerful casters. |
| 41 | src/domain/certification/subsystemRowsPeople.js | 0 | 0 | 5 | triadWords 5 | triadWords: stressors. A realm that carries severe famines, sieges or occupations for years and never moves a  / triadWords: tity, the world NPC ledger, the verdict table, circulation and replacement) / triadWords: , nor which verdict put them there. The disjointness, never-reminted and relinquishment invariants / triadWords: rom_disgrace cause tag for the existing succession, ladder-contest and faction-competition machine / triadWords: the verdict, circulation, replacement, residency, transit or belief lanes names the removal symbol |
| 42 | src/domain/certification/subsystemRowsSeat.js | 0 | 0 | 5 | triadWords 5 | triadWords: act - a record naming the seat, regime, rung, band and decision class - and the routing is one of  / triadWords: nistic direct-site majors (mobilization posture, levy and garrison) which have no policy key and n / triadWords: a measured hole: interventionLegitimacy computes, rounds and documents a legitimacyCost whose ONLY / triadWords: which is a CHOICE. A closed posture of exploit, administer or cultivate now rides the occupations  / triadWords: ER MECHANISM, quoted from the volume: a coup, rebellion or insurgency that crosses its attempt gat |
| 43 | src/domain/crisis/crisisSummaryVantage.js | 0 | 0 | 5 | triadWords 4, roundClaim 1 | triadWords: Newcomers to {name} are asked, sooner or later, whose side they are on. / triadWords: Whatever is attacking around {name}, wolves, raiders or worse, is getting bolder, and people count / triadWords: Travellers in {name} are pressed, sooner or later, to say which side they are on, and bot / triadWords: Newcomers to {name} are asked, sooner or later, which faith they keep, and the answer / roundClaim: by quarrels between the faiths, and are trusted by neither. |
| 44 | src/generators/factionDynamics.js | 0 | 0 | 5 | triadWords 5 | triadWords: knows the streets and the people better, hides, and comes back. / triadWords: itical actor. Their cooperation must be maintained, purchased, or circumvented. / triadWords: People take their marriages, inheritances and hard times to / triadWords: e same households' money: tithes on one side, debts and contracts on the other. Church land exempt / triadWords: cannot take away; nothing about land, inheritance or levies gets done without |
| 45 | src/generators/power/conflictIssues.js | 0 | 4 | 1 | stockSales 4, triadWords 1 | stockSales: Economic leverage / stockSales: Political leverage / stockSales: Legal and financial leverage / stockSales: Security and leverage / triadWords: Whether to suppress, contain, or negotiate with the revolt leadership |
| 46 | src/components/legal/PrivacyPage.jsx | 0 | 0 | 4 | triadWords 4 | triadWords: ptures settlement structure only, never names, prose, or secrets. Generation seeds and private con / triadWords: worldbuilding market: never your names, prose, seeds, or campaign content, and never anything tied / triadWords: ge. Service messages, such as security, policy, account, or moderation notices, appear there and m / triadWords: If a paid plan lapses, settlements and maps created under it enter a three-month re |
| 47 | src/components/legal/TermsPage.jsx | 0 | 0 | 4 | triadWords 4 | triadWords: Attempt to scrape, overload, reverse-engineer, or bypass the service’s access controls or rate l / triadWords: h content to the shared gallery that is illegal, hateful, or that you do not have the right to sha / triadWords: The settlements, campaigns, and dossiers you create are yours to use at your tab / triadWords: It cannot be bought, traded, inherited, or transferred. It is held by one person, permanently, |
| 48 | src/data/economicData.js | 0 | 0 | 4 | triadWords 3, roundClaim 1 | triadWords: iron, grain, and fuel for garrison operations / triadWords: iron, grain, and fuel for multiple garrisons / triadWords: stone, iron, and grain for citadel operations / roundClaim: Cathedral (10,000+ only) |
| 49 | src/data/narrativeData.js | 0 | 0 | 4 | triadWords 4 | triadWords: descends toward a forest of masts. Tar, salt, fish, and woodsmoke mark the boundary between the co / triadWords: 's gate is polite, thorough, and writes down more than guards usually write dow / triadWords: ot cookfires but something being burned deliberately, bedding or clothes, in a yard behind the hea / triadWords: id enough to borrow against, and it has been, again and again; the lenders now own much of it. |
| 50 | src/data/powerSiblings.js | 0 | 0 | 4 | triadWords 4 | triadWords: ts, two congregations, two registers of births, deaths and marriages. / triadWords: ts, two congregations, two registers of births, deaths and marriages. / triadWords: the converts keep their own register of births, deaths and marriages. / triadWords: ts, two congregations, two registers of births, deaths and marriages. |

What the eye makes of part a (read on the samples above and on the four name hits, opened in the source):

1. The stock names. Two are real: `src/generators/history/historyEventStrands.js` line 202 and `src/generators/historyGenerator.js` line 248 both offer the history wizard name "Elara Moonwhisper", beside "Morgana Shadowweaver" and "Theron Stormcaller", in one fixed list of four. That is the A14 sign in the generator itself. The sample dossier `src/data/sampleDossier.json` line 53 names an NPC "Mira Thorne". "Elias" in `src/data/namingData.js` line 3837 sits in a list of Greek names (Christos, Demetrios, Georgios II); it is a real name in a culture table, an honest use.
2. The sales words are almost all one word, "leverage", used as a noun about power ("their political leverage is limited"). In a simulation of factions that is the plain word for the thing. R4's pattern counts it because it does not tell the noun from the verb. "Cutting-edge" appears once, in `src/data/institutionServices.js`.
3. The model words are three: "meticulous" in one NPC trait ("keeps meticulous written records of every meeting", `src/data/npcData.js`) and "bolsters" twice in engine prose (`src/domain/capacityModel.js`, `src/domain/worldPulse/factionCompetition.js`). "Bustling" appears twice: "Bustling center with merchant stalls" in `src/generators/spatialGenerator.js` and "without the frantic bustle" in `src/domain/display/newsVoice.js`.
4. The triad shape dominates the count and is mostly real lists of goods, trades and duties in data tables. R4 rates triads eye only on fiction and rules text. It is a sign here only where the same three-part rhythm recurs in sentences across towns (see part b).
5. The roundClaim hits are mostly population gates such as "Cathedral (10,000+ only)", "requires 50,000+ population"; they are thresholds, no claim. Three read "trusted by" in fiction (`src/data/dossierCausalProse.generated.js`, `src/data/people/goalFamilies.js`, `src/domain/crisis/crisisSummaryVantage.js`), and one is a chance match inside the base64 of `src/pdf/assets/brandSeal.js`.
6. The benefit and not-just hits fall in site copy (`src/copy/en.js`, "Generate a town in seconds", "exported in a click"), not in generated text. They belong to the page census.

## Part b. The output

Method. `house/scripts/own-words-output.mjs`, run with the working directory set to the checkout:

```
cd /home/user/wt/third-join && node /home/user/wt/site-look/house/scripts/own-words-output.mjs
```

It loads the product's own modules through Vite's SSR loader (the `.jsx` files need the transform; no config file, cache kept outside the checkout; `git status` in the checkout was clean after every run). It then does what the tests do (`tests/components/governmentNameTwinPage127.test.jsx`, `tests/components/legitimacyPlainWords.test.jsx`): `loadGenerationLawPayloads()`, then for each seed `generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed })` and `withPublicProse(s, composePublicProse(s))`. The public record is then built as the save builds it for a link share (`src/components/new/publicProseCompose.js` line 174): `projectShareVeil(toPublicSafe(record), writeShareVeil({}, []))`. Every string in that record is read.

Seeds: sixty, ten of each size, named `own-words-<size>-<n>` for size in thorp, hamlet, village, town, city, metropolis and n from 1 to 10. Every seed generated (60 towns, 0 failures).

| size | towns, with population |
|---|---|
| thorp | Al-istan (24), Varapeta (10), Evangeagio (9), Ribatmahal (17), Tianjin (8), Lundey (28), Khanköl (19), Sahlnagar (19), Eldvik (22), Nahrabad (9) |
| hamlet | Svetodvor (26), Mayanek (29), Lagosaltus (100), Polaki (51), Qaryatqila (74), Kaltenwalde (85), Darhanbuurt (96), Xidao (72), Großgrund (66), Xiji (82) |
| village | Xinguan (321), Hákontun (157), Straththorpe (338), Copantitlan (155), Saltourbs (255), Sübeteibash (365), Maloka (318), Aristoambelos (347), Cathmere (152), Llanthorpe (130) |
| town | Bellaripa (834), Tihopol (1861), Starotsy (928), Temürkhand (2144), Schwarzstadt (1390), Shribari (1533), Pengill (1592), Unterhafen (2280), Maghglen (650), Tarkhangol (573) |
| city | Mintarmela (6269), Mintarmela (6494), Cnocbridge (9711), Aristoagio (12015), Cnocfell (7525), Stormaker (11424), Sundsund (7839), Ásvik (8375), Neuburg (3305), Warmbach (11575) |
| metropolis | Sundthorpe (16912), Erdenbash (233841), Saraibuurt (24804), Milomir (47629), Kabahpan (40491), Waldbrücke (18878), Becanco (39670), Jintang (36025), Tihoka (67122), Qingba (30610) |

Strings with a letter: 144,574. Words in them: 614,188. Rates below are per 1,000 words of PROSE, meaning strings of three words or more with a space (43,709 strings, 447,722 words), so ids and enum keys do not dilute them. Sentences in the prose: 52,841.

| list | count | per 1,000 words |
|---|---|---|
| stock names (A14) | 0 | 0.0 |
| stockModel | 55 | 0.12 |
| stockSales | 43 | 0.1 |
| bustling | 10 | 0.02 |
| stockAll | 108 | 0.24 |
| notJust | 0 | 0 |
| xNotY | 156 | 0.35 |
| noNo | 0 | 0 |
| triadWords | 1118 | 2.5 |
| triadSentences | 0 | 0 |
| signpost | 0 | 0 |
| closers | 0 | 0 |
| whether | 0 | 0 |
| vague | 0 | 0 |
| benefit | 0 | 0 |
| significance | 0 | 0 |
| residue | 0 | 0 |
| roundClaim | 0 | 0 |

Samples, up to five per list that has hits:

- triadWords: "Organized aggression cannot be resisted here; what preserves the thorp is distance, diplomacy, or being beneath notice." / "The thorp settles things itself, quickly, and does not always settle them well." / "Conflict is reshaping defenses, trade, and public expectations." / "no military, garrison or watch stands" / "no military, garrison or watch stands"
- xNotY: "The quarrel at Al-istan belongs to the place's present, not to its history, and people speak of it that way." / "In lean seasons the affected goods are still shared out by agreement, not sold to whoever pays most" / "A lord's steward administers the settlement; authority flows downward from the noble, not upward from residents." / "The quarrel at Ribatmahal belongs to the place's present, not to its history, and people speak of it that way." / "The oldest heads of the community decide things together; people follow them out of respect and custom, not law."
- stockModel: "meticulous ¦ keeps meticulous written records of every meeting" / "meticulous ¦ keeps meticulous written records of every meeting" / "meticulous ¦ keeps meticulous written records of every meeting" / "meticulous ¦ keeps meticulous written records of every meeting" / "meticulous ¦ keeps meticulous written records of every meeting"
- stockSales: "leverage ¦ is has transformed latent noble power into active leverage. Every claimant needs their backing. They operate " / "leverage ¦ their moral authority is real but their political leverage is limited. The institution's charitable work amon" / "leverage ¦ their moral authority is real but their political leverage is limited. The institution's charitable work amon" / "leverage ¦ their moral authority is real but their political leverage is limited." / "leverage ¦ their moral authority is real but their political leverage is limited. They are always at the table, but cann"

### The twenty most repeated sentence openings

The first three words of each sentence, over all sixty towns. "Towns" is how many towns use the opening; the path is one field where it was found.

| opening | sentences | towns | a field |
|---|---|---|---|
| Dependent on trade | 618 | 34 | economicState.tradeDependencies[].impact |
| Siege road closure | 618 | 34 | economicState.tradeDependencies[].impact |
| Mentor and Successor | 288 | 45 | prominentRelationship.type |
| tall with a | 202 | 42 | npcs[].physical.build |
| slight smaller than | 199 | 37 | npcs[].physical.build |
| compact and powerful | 197 | 39 | npcs[].physical.build |
| lean and wiry | 184 | 43 | npcs[].physical.build |
| heavyset and solid | 179 | 37 | npcs[].physical.build |
| average height unremarkable | 170 | 41 | npcs[].physical.build |
| Inns and taverns | 164 | 34 | npcs[].institution.family |
| the senior craft-guild | 161 | 30 | npcs[].title |
| stocky and broad-shouldered | 156 | 38 | npcs[].physical.build |
| Luxury goods quarter | 155 | 19 | availableServices.equipment[].institution |
| Bowyers fletchers guild | 146 | 29 | npcs[].institution.family |
| Professional city watch | 142 | 20 | availableServices.legal[].institution |
| Weavers Textile workers | 130 | 24 | availableServices.equipment[].institution |
| the master weaver | 130 | 24 | npcs[].role |
| There is no | 125 | 48 | economicState.safetyProfile.guardEffectivenessDesc |
| weathered gear maintained | 125 | 41 | npcs[].physical.clothes |
| the master of | 125 | 24 | npcs[].role |

### The twenty sentences repeated word for word across the most towns

Distinct sentences of five words or more: 11,702. Of those, 2,888 appear in two towns or more and 84 in thirty towns or more (half the sample). A sentence is counted once per town.

| towns | a field | sentence |
|---|---|---|
| 59 | spatialLayout.quarters[].desc | Houses of worship, cloisters, quiet streets with priests and pilgrims |
| 50 | economicState.situationDesc | Trade proceeds at an ordinary pace for a settlement of this size. |
| 42 | npcs[].physical.build | tall with a slight stoop |
| 41 | npcs[].physical.clothes | weathered gear maintained past the point of economy |
| 39 | npcs[].personality.speech | Peppers speech with trade or craft jargon even in unrelated contexts |
| 37 | npcs[].personality.tell | never eats or drinks anything offered by a stranger without watching others first |
| 37 | npcs[].personality.speech | Rank omitted is rank denied |
| 37 | npcs[].physical.build | slight: smaller than expected for the role |
| 37 | npcs[].physical.clothes | whatever was available (they don't care about dress) |
| 37 | npcs[].personality.speech | Wields professional titles with surgical precision. |
| 36 | npcs[].physical.clothes | a good coat inherited from a larger relative |
| 36 | npcs[].physical.clothes | dress entirely without signal (deliberately so) |
| 36 | npcs[].personality.tell | never makes direct eye contact with inferiors |
| 36 | npcs[].personality.speech | Speaks as if dictating a letter, formal even in crisis |
| 36 | npcs[].personality.speech | Uses understatement and dry humour as a defence mechanism |
| 35 | npcs[].personality.tell | maintains an unnervingly fixed smile during conflict |
| 35 | npcs[].personality.speech | Makes every point as a question they do not expect answered |
| 35 | npcs[].personality.speech | Refers to past events as though they're common knowledge |
| 35 | npcs[].personality.tell | refuses to sit with their back to a door |
| 35 | npcs[].personality.tell | repeats the last word of a sentence spoken to them before responding |

Many of those are short trait lines from small tables (build, clothes, speech, a tell). Limited to full sentences of eight words or more that end in a stop:

| towns | a field | sentence |
|---|---|---|
| 50 | economicState.situationDesc | Trade proceeds at an ordinary pace for a settlement of this size. |
| 34 | economicState.tradeDependencies[].impact | Siege, road closure, or blockade would impair operations. |
| 31 | relationships[].description | Neither mentions it, and both know exactly how much is still owed. |
| 31 | relationships[].description | They are civil in public and unforgiving in private. |
| 30 | availableServices.lodging[].desc | A room let in a private house, by the night or the week. |
| 30 | availableServices.food[].desc | Grind grain into flour for bread and other foods. |
| 28 | availableServices.lodging[].desc | A bed by the hearth and a place at a shared table, for a traveller who asks. |
| 28 | prominentRelationship.full | Neither has asked for more than the other could pay. |
| 28 | economicViability.warnings[].description | Standard for this trade route: vulnerability if supply is disrupted. |
| 27 | economicState.incomeSources[].desc | Ground rents on civic-owned buildings, stalls, and residential plots within the walls. |
| 26 | availableServices.equipment[].desc | Contract supply of bows and arrows to the local guard. |
| 26 | relationships[].tension | It is the first time a debt between teacher and student has run that way. |
| 26 | relationships[].description | The settlement keeps score, and so do they. |
| 26 | relationships[].description | They cooperate efficiently and neither trusts the other at all. |
| 25 | economicState.incomeSources[].desc | Filing fees, fines levied on offenders, and fees for notarial and legal certification services. |
| 25 | availableServices.equipment[].desc | Tables, chairs, chests, beds, and cabinetry for household and commercial use. |
| 25 | availableServices.equipment[].desc | Watertight barrels for ale, wine, salted meat, and fish. |
| 24 | relationships[].description | Each counts the other's wins more carefully than their own. |
| 24 | relationships[].description | Neither has ever been more than one favour ahead. |
| 24 | availableServices.equipment[].desc | Weave wool, linen, and other fibres into cloth for clothing and trade. |

## What the figures say

1. The output shows no stock name in sixty towns (0 hits). The one stock name the generator holds, Elara Moonwhisper, sits in the history templates; none of these sixty towns drew it into the public record.
2. Stock words are rare: 108 in 447,722 words of prose, 0.24 per 1,000. By form: "meticulous" 55, "leverage" 25, "empowered" 18, "bustling" 10. "Meticulous" is one NPC trait line; "leverage" and "empowered" are plain words about power in this simulation ("consulted but not formally empowered"); "bustling", which R4 part 7 names for generator output, has one source line that can make it ("Bustling center with merchant stalls", `src/generators/spatialGenerator.js`).
3. The repeated sentence is the generator's real sign. The same district line, "Houses of worship, cloisters, quiet streets with priests and pilgrims", is in 59 of 60 towns, and "Trade proceeds at an ordinary pace for a settlement of this size." in 50. Relationship lines such as "They are civil in public and unforgiving in private." recur in about half the towns. A reader who opens three towns meets them three times.
4. The phrasing "x, not y" (the version 1 W1 short form) recurs in the output 156 times, 0.35 per 1,000 words; one example from the samples above, "belongs to the place's present, not to its history", came from two different towns. R4 keeps the form for the eye only.
5. Changing any of these lines changes stored reference figures that belong to the owner. This file proposes no change; it measures.
