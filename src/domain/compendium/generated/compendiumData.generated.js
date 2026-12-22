// GENERATED FILE — DO NOT EDIT BY HAND.
// Source of truth: the engine registries (causalState, signalRegistry,
// constants, operationRegistry, calamity, simulationRules) + the authored
// catalogData taxonomy.
// Regenerate: npm run gen:compendium-data
// Pinned by tests/docs/compendiumDataFreshness.test.js (byte-identity + parity).
//
// THE REGISTRY-RENDER LAW: every enumerable and every count the public
// Compendium shows renders from this artifact, so a divergent constant fails CI.

export const COMPENDIUM_DATA = Object.freeze({
  "meta": {
    "demoWorld": {
      "seed": "lf-033",
      "name": "Cnocby",
      "population": 82
    }
  },
  "causal": {
    "variables": ["food_security","labor_capacity","public_legitimacy","ruling_authority","faction_power","trade_connectivity","healing_capacity","defense_readiness","criminal_opportunity","religious_authority","housing_pressure","infrastructure_condition","magical_stability","social_trust","economic_capacity","law_order"],
    "variableCount": 16,
    "variableEntries": [
      {"id":"food_security","label":"Food security","description":"How reliably the settlement can feed its population, weighing food production and stores against demand. It falls toward famine when granaries and trade cannot cover the mouths to feed."},
      {"id":"labor_capacity","label":"Labour capacity","description":"The workforce available for production, services, and building. It reflects population, health, and how much labor is already committed elsewhere."},
      {"id":"public_legitimacy","label":"Public legitimacy","description":"How far the populace accepts the ruling power as rightful. Low legitimacy invites unrest, defiance, and challenges from rival powers."},
      {"id":"ruling_authority","label":"Ruling authority","description":"The reach and grip of the governing power over the settlement. It measures how effectively decisions are enforced, not whether they are welcomed."},
      {"id":"faction_power","label":"Strength of the powers","description":"The combined strength of organized powers competing for influence. When it is high, rival blocs rather than the ruler increasingly set the agenda."},
      {"id":"trade_connectivity","label":"Trade connectivity","description":"How well the settlement is tied into trade routes and partners. It governs the flow of goods in and out, and the wealth that flow brings."},
      {"id":"healing_capacity","label":"Healing capacity","description":"The settlement's ability to treat injury and disease through its healers, temples, and institutions. When it is low, plague and wounds run unchecked."},
      {"id":"defense_readiness","label":"Defence readiness","description":"How prepared the settlement is to withstand attack, from walls and garrison to trained militia. It rises with fortification and falls under siege or neglect."},
      {"id":"criminal_opportunity","label":"Criminal opportunity","description":"How much room the settlement leaves for crime to operate. Higher is worse here: it tracks the gaps in law, wealth, and oversight that let criminal networks thrive."},
      {"id":"religious_authority","label":"Religious authority","description":"The reach of religious institutions over settlement life. It reflects how strongly faith shapes governance, custom, and public order."},
      {"id":"housing_pressure","label":"Housing pressure","description":"Whether the settlement has enough sound housing for its people. It is scored so higher is better, so a low score means crowding, sprawl, and strained shelter."},
      {"id":"infrastructure_condition","label":"Infrastructure condition","description":"The state of the settlement's built fabric: roads, bridges, walls, and public works. It decays without upkeep and limits everything built on top of it."},
      {"id":"magical_stability","label":"Magical stability","description":"How stable and well-governed the settlement's magical forces are. Low stability signals unchecked arcane hazard, leakage, or contested magical authority."},
      {"id":"social_trust","label":"Social trust","description":"The cohesion binding the populace together, the everyday confidence that neighbors and institutions will hold. It frays under stress, division, and betrayal."},
      {"id":"economic_capacity","label":"Economic capacity","description":"The overall productive and financial strength of the settlement's economy. It underwrites what the settlement can afford to build, field, and endure."},
      {"id":"law_order","label":"Law & order","description":"How firmly the rule of law holds day to day, from courts and watch to the plain absence of disorder. It falls as crime, fighting between powers, and unrest rise."}
    ],
    "bands": ["surplus","adequate","strained","critical","collapsed"],
    "bandCount": 5
  },
  "pressures": {
    "kinds": ["food","disease","conflict","hostility","trade","economy","legitimacy","defense","crime"],
    "count": 9,
    "entries": [
      {"id":"food","label":"Food","description":"Strain from the settlement failing to feed itself, rising as production and stores fall short of demand. It is the pressure behind famine and food riots."},
      {"id":"disease","label":"Disease","description":"Strain from sickness and poor sanitation outpacing the settlement's ability to treat it. It is the pressure behind plague and its social fallout."},
      {"id":"conflict","label":"Conflict","description":"Internal strain from powers, classes, or rivals pulling against each other. It is the pressure behind feuds, unrest, and political fracture."},
      {"id":"hostility","label":"Hostility","description":"External strain from hostile neighbors and threats pressing on the settlement. It is the pressure behind raids, a war footing, and closed gates."},
      {"id":"trade","label":"Trade","description":"Strain from the settlement's trade being disrupted or unable to meet its needs. It rises when routes, partners, or exports falter."},
      {"id":"economy","label":"Economy","description":"Strain from economic weakness, scarcity, or collapse of livelihoods. It is the pressure behind hardship, debt, and decline."},
      {"id":"legitimacy","label":"Legitimacy","description":"Strain from the ruling power losing the populace's acceptance. It is the pressure behind defiance, succession disputes, and revolt."},
      {"id":"defense","label":"Defense","description":"Strain from the settlement being unready to defend itself against the threats it faces. It rises as garrison, walls, and readiness fall behind the danger."},
      {"id":"crime","label":"Crime","description":"Strain from criminal activity the settlement cannot contain. It is the pressure behind smuggling, extortion, and the erosion of order."}
    ]
  },
  "tiers": [
    {"id":"thorp","label":"Thorp","min":5,"max":30},
    {"id":"hamlet","label":"Hamlet","min":20,"max":100},
    {"id":"village","label":"Village","min":75,"max":400},
    {"id":"town","label":"Town","min":300,"max":2500},
    {"id":"city","label":"City","min":2000,"max":15000},
    {"id":"metropolis","label":"Metropolis","min":15000,"max":50000}
  ],
  "prosperity": {
    "tiers": ["Subsistence","Struggling","Poor","Moderate","Comfortable","Prosperous","Wealthy"],
    "count": 7
  },
  "bandLadders": [
    {"id":"prosperity","concept":"Prosperity","blurb":"Derived from export volume, income sources, supply chains, trade route, and safety. Not a dial you set. An output you read.","tab":"economy","anchor":"economy","levels":[{"name":"Subsistence","reading":"Bare survival. The settlement feeds itself and little more, with no cushion for a bad season."},{"name":"Struggling","reading":"Chronically short. Basic needs are met unevenly and any shock is felt at once."},{"name":"Poor","reading":"Getting by. Essentials are covered but there is no surplus to build with or trade on."},{"name":"Moderate","reading":"Steady and ordinary. The settlement supports itself with a thin margin to spare."},{"name":"Comfortable","reading":"Reliable surplus. Trade and craft carry it well past subsistence, and reserves exist."},{"name":"Prosperous","reading":"Visibly well off. Surplus funds its institutions and defenses across a broad web of trade."},{"name":"Wealthy","reading":"Abundant. The settlement commands wide trade and reserves deep enough to outlast most crises."}]},
    {"id":"priority","concept":"Priorities","blurb":"The five priority sliders (economy, military, magic, religion, and criminal) run from 5 to 95 and default to 50. Each slider's band sets how strongly that domain shapes the settlement. The magic slider also sets the world's magic level (see Magic and religion).","tab":"power","anchor":"class-priorities","levels":[{"name":"Very Low","reading":"At or below 15. Almost nothing is expected of this domain; its institutions are unlikely and its mark on the settlement is faint."},{"name":"Low","reading":"Up to 35. A minor emphasis. A few of this domain's institutions may appear, but it does not steer the settlement."},{"name":"Medium","reading":"Up to 65. The default weight. This domain carries ordinary influence, neither driving the settlement nor absent from it."},{"name":"High","reading":"Up to 85. A strong emphasis. This domain's institutions are expected to be present and to leave a mark."},{"name":"Very High","reading":"Above 85. A dominant priority. This domain's institutions are expected in force and can define the settlement's character."}]},
    {"id":"chain-status","concept":"Chain Status","blurb":"Every supply chain the settlement runs carries a status shown as a chip on the dossier. These are the states you will see. A scarce or blocked chain under heavy regional pressure can also collapse: a collapse counts against the settlement but has no chip of its own.","tab":"economy","anchor":"economy","levels":[{"name":"Running","reading":"The chain runs normally with all of its inputs available."},{"name":"Feeder disrupted","reading":"The chain still runs, but the chain that feeds it is disrupted."},{"name":"Feeder missing","reading":"The chain wants a good that nothing here makes and nothing brings in."},{"name":"On a substitute","reading":"The chain runs on a stand-in for the source it wants. It holds while the stand-in does."},{"name":"Strained","reading":"The chain still runs, under strain."},{"name":"Trade dependent","reading":"The chain runs on a good that is brought in. A closed road, a siege or a blockade would disrupt its supply."},{"name":"Supply disrupted","reading":"The chain is producing below its normal output."},{"name":"Broken","reading":"The chain is offline after a hard failure somewhere upstream."},{"name":"Entrepot","reading":"A healthy re-export hub: goods pass through the settlement rather than being made here."},{"name":"Magically Sustained","reading":"The chain runs on a magical supplement, not on its own health."}]},
    {"id":"coherence","concept":"Coherence Check","blurb":"Not a score. One of three verdicts on whether the settlement makes sense. The findings behind a verdict are graded critical (survival-blocking), implausible (breaks historical believability), dependency (relies on open trade), or inefficiency (waste the settlement can survive).","tab":"economy","anchor":"economy","levels":[{"name":"Coherent","reading":"The pieces fit. The settlement holds together with no survival-blocking problem."},{"name":"Marginal Coherence","reading":"Survivable but strained. It works, yet real weaknesses show."},{"name":"Not Coherent","reading":"A critical issue prevents the settlement from surviving as described."}]},
    {"id":"food-security","concept":"Food Security","blurb":"How well the settlement feeds itself, read from local production, imports, and any magical supplement against demand. A famine or a severe deficit caps prosperity no matter how strong the trade.","tab":"economy","anchor":"economy","levels":[{"name":"Surplus","reading":"A food surplus above 40 percent. Reserves cushion a bad season and can lift prosperity."},{"name":"Secure","reading":"The settlement feeds itself with a small margin."},{"name":"Pressured","reading":"A food deficit above 5 percent. The margin is thin and a shock would bite."},{"name":"Import-Dependent","reading":"A food deficit above 15 percent, covered by imports. A cut trade route turns it into a crisis."},{"name":"Deficit","reading":"A food deficit above 40 percent. The settlement cannot feed itself."},{"name":"Active Famine","reading":"Famine. Food has failed outright, and it caps prosperity no matter how strong the trade."}]},
    {"id":"stability","concept":"Settlement Stability","blurb":"How a settlement’s overall health reads at a glance, on a 0 to 100 scale.","tab":"stress","anchor":"stress","levels":[{"name":"Stable","reading":"Healthy. Shocks are absorbed without crisis."},{"name":"Strained","reading":"Functional but stretched. A bad season would hurt."},{"name":"Vulnerable","reading":"One real shock away from failure."},{"name":"Critical","reading":"Already failing. This is plot fuel."}]},
    {"id":"strain","concept":"Capacity Strain","blurb":"How a single capacity such as food, defense, or healing reads against the demand on it.","tab":"stress","anchor":"stress","levels":[{"name":"Surplus","reading":"More capacity than the settlement needs. A cushion against a bad season."},{"name":"Adequate","reading":"Supply meets demand. The settlement is not straining here."},{"name":"Strained","reading":"Demand is outrunning supply; the margin is thin and a shock would bite."},{"name":"Critical","reading":"Supply is far short of demand. This capacity is close to failing."},{"name":"Collapsed","reading":"Demand dwarfs supply; the function has effectively broken down."},{"name":"Absent","reading":"Neither supplied nor demanded. The capacity does not exist here at all."}]},
    {"id":"severity","concept":"Stressor Severity","blurb":"How hard a stressor hits when the DM applies one.","tab":"stress","anchor":"stress","levels":[{"name":"Minor","reading":"A light touch. The stressor nudges the settlement without upending it."},{"name":"Moderate","reading":"A real strain the settlement must reckon with, short of a crisis."},{"name":"Severe","reading":"A heavy blow. The stressor forces the settlement toward crisis."}]},
    {"id":"magnitude","concept":"Relief Magnitude","blurb":"How much an ally gives when it sends relief.","tab":"stress","anchor":"stress","levels":[{"name":"Token","reading":"A gesture: a small share of the giver’s surplus above its own floor."},{"name":"Measured","reading":"A considered gift: a meaningful share of the surplus, kept sustainable."},{"name":"Generous","reading":"An open hand: most of the giver’s surplus above its floor goes out."}]},
    {"id":"safety","concept":"Safety","blurb":"How safe daily life is, read from enforcement against criminal presence. A crisis stress can override the label with a compound form, such as Tense under an active siege.","tab":"stress","anchor":"stress","levels":[{"name":"Very safe","reading":"Enforcement is at least 3.5 times the criminal presence. Fortress towns and occupations sit here."},{"name":"Safe","reading":"Enforcement is clearly dominant and criminal elements are suppressed."},{"name":"Moderate","reading":"A functional equilibrium; law is present but crime exists."},{"name":"Unsafe","reading":"Criminal activity measurably outpaces enforcement."},{"name":"Dangerous","reading":"Organized crime or a crisis has overwhelmed the watch."}]},
    {"id":"defense-readiness","concept":"Defence Readiness","blurb":"Each of the five defence arms (beasts and monsters, invasion and war, internal security, economic survival, disasters and famine) carries a readiness badge on this scale. The settlement's overall defence reads from well defended down to undefended.","tab":"stress","anchor":"stress","levels":[{"name":"Strong","reading":"Readiness at or above 65. This pressure is well covered."},{"name":"Adequate","reading":"At or above 40. Covered, but with little margin."},{"name":"Weak","reading":"At or above 20. Thinly covered; a real threat would strain it."},{"name":"Critical","reading":"Below 20. Effectively uncovered against this pressure."}]},
    {"id":"legitimacy","concept":"Public legitimacy","blurb":"How far the people accept whoever rules, out of 100. It is built from prosperity, safety, defence and food, and it falls when other powers outrank the one that rules.","tab":"power","anchor":"power","levels":[{"name":"Endorsed","reading":"75 or more. The people stand behind whoever rules, and crime finds little room."},{"name":"Approved","reading":"60 to 74. The rulers are accepted, and a little stronger for it."},{"name":"Tolerated","reading":"45 to 59. People put up with the rulers, and no more."},{"name":"Contested","reading":"30 to 44. Acceptance is fraying: the rulers weaken, and crime gains ground."},{"name":"Legitimacy crisis","reading":"Below 30. The people no longer follow the rulers. The government can break apart, and crime moves in."}]},
    {"id":"capture","concept":"Crime and the hall","blurb":"How far criminals have a hold on whoever rules.","tab":"power","anchor":"power","levels":[{"name":"Not in criminal hands","reading":"Nobody who rules works for the criminals."},{"name":"Fighting the criminals","reading":"The criminals work against the rulers, and the rulers are ahead."},{"name":"Living with the criminals","reading":"The rulers let most of the crime go, and one of the lesser among them may serve the criminals."},{"name":"Partly in criminal hands","reading":"The head of those who rule, or the two next in rank, work for the criminals, or the rulers are criminals themselves."},{"name":"Run by the criminals","reading":"The head of those who rule and the second in rank work for the criminals, who give the orders."}]},
    {"id":"pantheon-rank","concept":"Pantheon Rank","blurb":"A seat is a settlement whose patron is this god. Rank rises with seats (cult to minor at two, minor to major at four) and falls back below them, but a change must hold for two ticks, and at most two ranks change across the whole realm each tick. Rank is earned through spread, so a single custom deity can rise on its own.","tab":"arcane","anchor":"faith","levels":[{"name":"Cult","reading":"A fringe following, with fewer than two settlement seats."},{"name":"Minor","reading":"Two or three settlement seats."},{"name":"Major","reading":"Four or more settlement seats, and only a major god can shift a realm's magic legality."}]},
    {"id":"magic-level","concept":"Magic level","blurb":"The Magic priority slider resolves to one of these levels. None means magic is disabled in the world, not a slider position. The level sets how available magic is and feeds its legality, risk, and role.","tab":"arcane","anchor":"magic","levels":[{"name":"None","reading":"Magic is disabled in this world. There is no magical economy."},{"name":"Low","reading":"A magic priority at or below 25. Magic is rare and limited."},{"name":"Medium","reading":"A magic priority up to 65. A moderate, everyday presence."},{"name":"High","reading":"A magic priority above 65. Magic is broad and pervasive."}]},
    {"id":"magic-legality","concept":"Magic legality","blurb":"Where magic exists, its standing in law runs from forbidden to celebrated. Only a major god can shift a realm's legality (see the deity axes above). A world with no magic reads as absent.","tab":"arcane","anchor":"magic","levels":[{"name":"Forbidden","reading":"Magic is outlawed; practising it is a crime."},{"name":"Restricted","reading":"Magic is tightly controlled, permitted only in narrow licensed forms."},{"name":"Regulated","reading":"Magic is legal but overseen, with rules on who may practice and how."},{"name":"Tolerated","reading":"Magic is accepted as an ordinary part of life."},{"name":"Celebrated","reading":"Magic is embraced and openly honoured."}]}
  ],
  "operations": {
    "count": 159,
    "exemptCount": 69,
    "byKlass": {
      "canon": 6,
      "macro": 46,
      "mechanical": 107
    },
    "scopes": ["campaign","global","save"],
    "entries": [
      {"opType":"applyEvent","label":"Apply an event","description":"Applies a chosen event to the active save, writing the change into canon and recording it in the event log. It can be undone with Undo last event.","klass":"canon","slice":"settlementSlice","targetScope":"save","receiptRef":"eventLog-entry","undoToken":"undoLastEvent"},
      {"opType":"undoLastEvent","label":"Undo last event","description":"Reverses the most recent applied event on the active save, rolling canon back to the state before it.","klass":"canon","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"charterUserRoute","label":"Charter a road","description":"Charters a route between the active settlement and another settlement of the same realm. The path and its cost are read from the realm map, and the road is recorded on both settlements in one step.","klass":"canon","slice":"neighbourSlice","targetScope":"save","receiptRef":"eventLog-entry(CREATE_ROUTE)","undoToken":null},
      {"opType":"recordSnapshot","label":"Record a snapshot","description":"Saves a full point-in-time snapshot of the current settlement into its version history, so the state can be returned to later.","klass":"canon","slice":"settlementSlice","targetScope":"save","receiptRef":"versionHistory-snapshot","undoToken":"revertToSnapshot"},
      {"opType":"revertToSnapshot","label":"Revert to a snapshot","description":"Restores the settlement to a previously recorded snapshot from its version history, discarding changes made since.","klass":"canon","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"destroySavedSettlement","label":"Destroy a saved settlement","description":"Marks a saved settlement as destroyed, recording a destroy entry in canon. This is a one-way canon act; it asks for the settlement's exact name before it proceeds.","klass":"canon","slice":"settlementSlice","targetScope":"save","receiptRef":"eventLog-entry(DESTROY_SETTLEMENT)","undoToken":null},
      {"opType":"generateSettlement","label":"Forge a settlement","description":"Forges a new settlement from the current settings.","klass":"macro","slice":"settlementSlice","targetScope":"save","receiptRef":"pipelineHistory","undoToken":null},
      {"opType":"regenSection","label":"Regenerate a section","description":"Regenerates one section of the settlement (for example its power structure or economy) and records the change.","klass":"macro","slice":"settlementSlice","targetScope":"save","receiptRef":"regenerationDelta","undoToken":null},
      {"opType":"canonize","label":"Canonize the settlement","description":"Locks the current settlement as canon so later regeneration will not overwrite it. Uncanonize the settlement reverses the lock; an event log it cleared is restored in-session for the same world, gone across reload.","klass":"macro","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":"uncanonize"},
      {"opType":"uncanonize","label":"Uncanonize the settlement","description":"Removes the canon lock from the settlement, allowing it to be regenerated again. The canon event log is cleared; canonizing again restores it in-session for the same world, gone across reload.","klass":"macro","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":"canonize"},
      {"opType":"applyEventBatch","label":"Apply a batch of events","description":"Applies several events to the active save in one pass, recording each in the event log. The last event can be undone.","klass":"macro","slice":"settlementSlice","targetScope":"save","receiptRef":"eventLog-entry(per-event)","undoToken":"undoLastEvent"},
      {"opType":"canonizeSavedSettlement","label":"Canonize a saved settlement","description":"Marks a specific saved settlement as canon in the saved-settlements list.","klass":"macro","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"commitPendingEdits","label":"Commit pending edits","description":"Writes the settlement's queued edits into canon as a committed change and records a version-history snapshot.","klass":"macro","slice":"settlementSlice","targetScope":"save","receiptRef":"versionHistory-snapshot","undoToken":"revertToSnapshot"},
      {"opType":"refreshPendingEdits","label":"Review pending edits again","description":"Checks the pending edits against the settlement as it now stands, without applying them.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"importGalleryMapWithCampaign","label":"Import a gallery map with its campaign","description":"Imports a shared gallery map together with a new campaign built around it, recording a gallery-imported entry.","klass":"macro","slice":"campaignSlice","targetScope":"campaign","receiptRef":"GALLERY_IMPORTED","undoToken":null},
      {"opType":"instantWorld","label":"Build an instant world","description":"Creates a campaign and its canon members in one step, standing up a ready-to-play region without the step-by-step wizard.","klass":"macro","slice":"instantWorldSlice","targetScope":"campaign","receiptRef":"campaign+canon-members","undoToken":null},
      {"opType":"importGallerySettlement","label":"Import a Gallery settlement","description":"Imports a settlement shared in the Gallery into a campaign as a new save, recording the import.","klass":"macro","slice":"campaignSlice","targetScope":"campaign","receiptRef":"gallery-import-id","undoToken":null},
      {"opType":"rebuildCampaignRegionalGraph","label":"Rebuild the regional graph","description":"Recomputes the campaign's regional relationship graph from its current settlements and links.","klass":"macro","slice":"campaignRegionalSlice","targetScope":"campaign","receiptRef":"regionalGraph","undoToken":null},
      {"opType":"injectCampaignStressor","label":"Inject a regional stressor","description":"Adds a normalized stressor, such as a famine or a raid, into the campaign's region to be resolved later. The change can be undone.","klass":"macro","slice":"campaignRegionalSlice","targetScope":"campaign","receiptRef":"normalized-stressor","undoToken":"undoCampaignStressorBridge"},
      {"opType":"resolveCampaignStressor","label":"Resolve a regional stressor","description":"Resolves an active regional stressor, producing residual proposals for its aftermath. The change can be undone.","klass":"macro","slice":"campaignRegionalSlice","targetScope":"campaign","receiptRef":"residual-proposals","undoToken":"undoCampaignStressorBridge"},
      {"opType":"undoCampaignStressorBridge","label":"Undo a stressor change","description":"Reverses the most recent regional stressor injection or resolution on the campaign.","klass":"macro","slice":"campaignRegionalSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"applyQueuedRegionalImpact","label":"Apply a queued regional impact","description":"Applies one queued regional impact to its target settlement and records the result.","klass":"macro","slice":"campaignRegionalSlice","targetScope":"campaign","receiptRef":"impact-result","undoToken":null},
      {"opType":"resolveRegionalImpact","label":"Resolve a regional impact","description":"Marks a regional impact as resolved and records its outcome.","klass":"macro","slice":"campaignRegionalSlice","targetScope":"campaign","receiptRef":"impact-result","undoToken":null},
      {"opType":"requestNarrative","label":"Request narrative refinement","description":"Sends the settlement for AI narrative refinement and records the result to the chronicle. It can be reverted to the original text.","klass":"macro","slice":"aiSlice","targetScope":"save","receiptRef":"AI_GENERATION_COMPLETED+chronicle","undoToken":"revertCurrentToRaw"},
      {"opType":"requestProgression","label":"Request a progression account","description":"Requests an AI account of how the settlement has progressed and records it to the chronicle. It can be reverted to the raw text.","klass":"macro","slice":"aiSlice","targetScope":"save","receiptRef":"AI_GENERATION_COMPLETED+chronicle","undoToken":"revertCurrentToRaw"},
      {"opType":"applyCosmeticRename","label":"Apply a cosmetic rename","description":"Applies a purely cosmetic rename returned by narrative refinement, without changing any underlying canon.","klass":"macro","slice":"aiSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"revertCurrentToRaw","label":"Revert to the raw text","description":"Discards the AI-refined narrative for the current settlement and restores the original text, recording a chronicle entry.","klass":"macro","slice":"aiSlice","targetScope":"save","receiptRef":"chronicle-entry","undoToken":null},
      {"opType":"applyCustomContentCommand","label":"Apply a custom-content command","description":"Makes one checked change to a piece of custom content: a new version, an archive or a restore. Earlier versions are kept.","klass":"macro","slice":"customContentSlice","targetScope":"global","receiptRef":"application-command-receipt","undoToken":null},
      {"opType":"applyReviewedSupplyChainCommand","label":"Apply a reviewed supply-chain command","description":"Confirms, revises, restores, or removes one reviewed supply chain. Its earlier versions are kept, and the result counts only once the save is confirmed.","klass":"macro","slice":"customContentSlice","targetScope":"global","receiptRef":"reviewed-supply-chain-receipt","undoToken":null},
      {"opType":"importCustomContentArchive","label":"Import a custom-content archive","description":"Imports a whole custom-content archive, with its versions, in one step. Once the save is confirmed, the active, archived and environment lists reload.","klass":"macro","slice":"customContentSlice","targetScope":"global","receiptRef":"custom-content-archive-receipt","undoToken":null},
      {"opType":"loadCustomContentFromCloud","label":"Load custom content from the cloud","description":"Loads the account's saved custom content from the cloud.","klass":"macro","slice":"customContentSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"migrateLocalCustomContentToCloud","label":"Migrate local custom content to the cloud","description":"Moves the custom content saved in this browser, made signed out or signed in, to the account in one step. The browser's copy is cleared only once the account confirms the move.","klass":"macro","slice":"customContentSlice","targetScope":"global","receiptRef":"custom-content-archive-receipt","undoToken":null},
      {"opType":"importAccountData","label":"Import account data","description":"Imports a full account export of campaigns, saves, and custom content, recording a gallery-imported entry.","klass":"macro","slice":"accountImportSlice","targetScope":"global","receiptRef":"GALLERY_IMPORTED","undoToken":null},
      {"opType":"canonizeCampaignWorld","label":"Canonize the campaign world","description":"Commits the campaign's living-world state as canon, recording a world-canonized entry.","klass":"macro","slice":"campaignWorldPulseSlice","targetScope":"campaign","receiptRef":"world_canonized","undoToken":null},
      {"opType":"canonizeCampaignWorldSpatial","label":"Canonize the spatial world","description":"Commits the campaign's spatial map world state as canon and records a spatial digest.","klass":"macro","slice":"campaignWorldPulseSlice","targetScope":"campaign","receiptRef":"spatialDigest","undoToken":null},
      {"opType":"updateCampaignSimulationRules","label":"Update the living world's rules","description":"Changes which living-world systems are enabled for the campaign and records the change in the ruleset log.","klass":"macro","slice":"campaignWorldPulseSlice","targetScope":"campaign","receiptRef":"rulesetLog","undoToken":null},
      {"opType":"advanceCampaignWorld","label":"Advance the world","description":"Runs the world pulse forward, advancing the campaign's region by the chosen span and recording a pulse record. It can be undone with Undo last pulse.","klass":"macro","slice":"campaignWorldPulseSlice","targetScope":"campaign","receiptRef":"pulse-record","undoToken":"undoLastPulse"},
      {"opType":"catchUpCampaignWorld","label":"Catch the world up","description":"Advances the campaign's world through any elapsed time it had fallen behind, without a manual pulse. The whole caught-up span is one step, writes one pulse record, and can be undone with Undo last pulse.","klass":"macro","slice":"campaignWorldPulseSlice","targetScope":"campaign","receiptRef":"pulse-record","undoToken":"undoLastPulse"},
      {"opType":"applyCampaignContentBindingMigration","label":"Apply a campaign content migration","description":"Applies one previewed change, or its rollback, to the custom content a campaign uses. It saves only if that content has not changed since the preview, and keeps what the campaign used before in its history.","klass":"macro","slice":"campaignSlice","targetScope":"campaign","receiptRef":"campaign-content-binding-receipt","undoToken":null},
      {"opType":"resolveIntervalMajors","label":"Resolve interval majors","description":"Resolves the major events queued for a world-pulse interval and records them in the pulse record. It can be undone with Undo last pulse.","klass":"macro","slice":"campaignWorldPulseSlice","targetScope":"campaign","receiptRef":"pulse-record","undoToken":"undoLastPulse"},
      {"opType":"applyWorldPulseProposal","label":"Apply a world-pulse proposal","description":"Applies a proposed world-pulse change to campaign canon and records it in the pulse record. It can be undone with Undo a proposal apply for the current session.","klass":"macro","slice":"campaignWorldPulseSlice","targetScope":"campaign","receiptRef":"pulse-record","undoToken":"undoLastProposalApply"},
      {"opType":"recordPartyImpact","label":"Record a party impact","description":"Records the party's effect on the region as a world-pulse entry, so player action becomes part of the living world.","klass":"macro","slice":"campaignWorldPulseSlice","targetScope":"campaign","receiptRef":"pulse-record","undoToken":null},
      {"opType":"recordCanonRelationshipRipple","label":"Record a relationship ripple","description":"Records a ripple change to the canon relationships between settlements. It can be reversed.","klass":"macro","slice":"campaignWorldPulseSlice","targetScope":"campaign","receiptRef":null,"undoToken":"reverseCanonRelationshipRipple"},
      {"opType":"reverseCanonRelationshipRipple","label":"Reverse a relationship ripple","description":"Undoes a previously recorded canon relationship ripple.","klass":"macro","slice":"campaignWorldPulseSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"dismissWorldPulseProposal","label":"Dismiss a world-pulse proposal","description":"Rejects a pending world-pulse proposal, recording its dismissed status without applying it.","klass":"macro","slice":"campaignWorldPulseSlice","targetScope":"campaign","receiptRef":"proposal-status","undoToken":null},
      {"opType":"stageRealmVerb","label":"Stage a realm action","description":"Mints a realm-level action as a pending world-pulse proposal for review. Applying or dismissing it uses the pulse-proposal verbs.","klass":"macro","slice":"campaignWorldPulseSlice","targetScope":"campaign","receiptRef":"realm-proposal","undoToken":null},
      {"opType":"undoLastPulse","label":"Undo last pulse","description":"Reverses the most recent world pulse on the campaign, rolling the living world back.","klass":"macro","slice":"campaignWorldPulseSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"undoLastProposalApply","label":"Undo a proposal apply","description":"Reverses the most recent applied world-pulse proposal on the campaign, restoring the world and its settlements to just before the apply. The proposal returns to pending review.","klass":"macro","slice":"campaignWorldPulseSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"assignNpc","label":"Settle a wanderer","description":"Settles a wandering named figure into one of the realm's settlements. The realm's rulers can overrule a standing banishment when the DM says so explicitly, and the receipt names the order it set aside. It can be undone with Undo the last ruling.","klass":"macro","slice":"npcVerbsSlice","targetScope":"campaign","receiptRef":"npcRulings-entry(npc_assignment)","undoToken":"undoLastNpcVerb"},
      {"opType":"killNpc","label":"Record a death","description":"Records that a named figure in the realm's register of wanderers has died, striking them from it and ending any order standing against them. This is the only death the system ever writes, and it can be undone with Undo the last ruling.","klass":"macro","slice":"npcVerbsSlice","targetScope":"campaign","receiptRef":"npcRulings-entry(npc_death)","undoToken":"undoLastNpcVerb"},
      {"opType":"pardonNpc","label":"Pardon a wanderer","description":"Lifts the banishment orders shut against a named figure, at one settlement or at every settlement, and releases them from a sentence their host settlement was holding them under. It can be undone with Undo the last ruling.","klass":"macro","slice":"npcVerbsSlice","targetScope":"campaign","receiptRef":"npcRulings-entry(npc_pardon)","undoToken":"undoLastNpcVerb"},
      {"opType":"undoLastNpcVerb","label":"Undo the last ruling","description":"Reverses the most recent ruling the DM handed down over the realm's wanderers, restoring the world register and withdrawing the notice from the Herald.","klass":"macro","slice":"npcVerbsSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"setRealmMagicChoice","label":"Remember the realm magic answer","description":"Remembers which answer the Instant World's magic question starts on for this browser: a world of magic, or a mundane one. The question is still asked before every realm, and the realm follows the answer given then.","klass":"mechanical","slice":"displayPrefsSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"setInstantKnobPin","label":"Pin a realm knob against Surprise me","description":"Keeps one of the Instant World's three knobs (size, tone, map kind) held while Surprise me rerolls the rest. A preference about this browser, not about any realm.","klass":"mechanical","slice":"displayPrefsSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"setBookmarksSide","label":"Choose the side of the dossier bookmarks","description":"Puts the list of sections, and your actions, at the left or the right of a settlement's page on this browser.","klass":"mechanical","slice":"displayPrefsSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"setAdvanceAutoResolve","label":"Set the auto-resolve mode","description":"Chooses whether the world resolves major events on its own while time advances. When it is on, advancing time never stops to ask, and every major decision the world raises is settled on its own and recorded as a ruling. When it is off, time stops at the first major decision and those decisions wait for you. The choice is remembered for this browser.","klass":"mechanical","slice":"campaignWorldPulseSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"queueEdit","label":"Queue an edit","description":"Adds a single pending edit to the settlement, to be committed later. The edit can be reverted on its own.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":"revertSingleEdit"},
      {"opType":"revertSingleEdit","label":"Revert a single edit","description":"Removes one queued pending edit from the settlement.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"revertPendingEdits","label":"Revert all pending edits","description":"Discards every queued pending edit on the settlement without committing them.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"setSettlement","label":"Set the settlement","description":"Replaces the active settlement with a given settlement.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"clearSettlement","label":"Clear the settlement","description":"Clears the currently loaded settlement.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"setSavedSettlements","label":"Set the saved settlements","description":"Replaces the full list of saved settlements.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"setActiveSaveId","label":"Set the active save","description":"Selects which saved settlement is the active one.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"clearSavedSettlements","label":"Clear saved settlements","description":"Clears the loaded list of saved settlements.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"removeSavedSettlement","label":"Remove a saved settlement","description":"Deletes one settlement from the saved-settlements list.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"updateSavedSettlement","label":"Update a saved settlement","description":"Writes changed fields onto one saved settlement in the list.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"renameNPC","label":"Rename an NPC","description":"Renames a named NPC within the settlement and carries the new name through its references.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"renameFaction","label":"Rename a power","description":"Renames a power and carries the new name through the settlement: its place in the power structure, the governing seat, every member, the institutions it founded, and any neighbouring settlement that names it.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"applyUserEditAction","label":"Apply a manual edit","description":"Applies a manual user edit to the settlement. It can be reversed with Revert a manual edit.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":"revertUserEditAction"},
      {"opType":"revertUserEditAction","label":"Revert a manual edit","description":"Reverses a previously applied manual user edit.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":"applyUserEditAction"},
      {"opType":"persistActiveSaveEdit","label":"Save an edit to the open settlement","description":"Writes an edit to the active save so the change survives a reload.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"markExported","label":"Mark as exported","description":"Flags the settlement as having been exported, for example to a PDF dossier.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"hydrateFromSave","label":"Load state from a save","description":"Loads a saved settlement to work on.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"renameSettlement","label":"Rename the settlement","description":"Changes the settlement's name.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"retryOutbox","label":"Retry campaign changes that failed to sync","description":"Retries any campaign changes that failed to sync to the cloud.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"loadCampaigns","label":"Load campaigns","description":"Loads the account's campaigns.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"clearCampaigns","label":"Clear campaigns","description":"Clears the loaded list of campaigns.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"invalidateCampaignSession","label":"Invalidate the campaign session","description":"Stops campaign work in progress when the signed-in account changes, so work begun before the change is never saved after it.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"createCampaign","label":"Create a campaign","description":"Creates a new, empty campaign.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"createImportedCampaign","label":"Create an imported campaign","description":"Saves one imported campaign whole, and adds it to the library only after the save is confirmed.","klass":"macro","slice":"campaignSlice","targetScope":"campaign","receiptRef":"imported-campaign-persistence-receipt","undoToken":null},
      {"opType":"renameCampaign","label":"Rename a campaign","description":"Changes a campaign's name.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"deleteCampaign","label":"Delete a campaign","description":"Deletes a campaign and its membership.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"toggleCampaignCollapsed","label":"Collapse or expand a campaign","description":"Folds or unfolds a campaign.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"addToCampaign","label":"Add a settlement to a campaign","description":"Adds a saved settlement to a campaign's membership.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"removeFromCampaign","label":"Remove a settlement from a campaign","description":"Removes a settlement from a campaign's membership.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"withSettlementDeletionLock","label":"Guard a settlement deletion","description":"Keeps a settlement's deletion from running at the same time as a campaign's advance or a change of its members.","klass":"mechanical","slice":"campaignSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"executeImportReconciliationDraft","label":"Apply an import reconciliation command","description":"Carries out one reviewed import step that creates a settlement or attaches it to an existing one.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":"application-command-receipt","undoToken":null},
      {"opType":"saveCampaignMap","label":"Save the campaign map","description":"Stores the campaign's map state.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"clearCampaignMap","label":"Clear the campaign map","description":"Removes the stored map from a campaign.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"updateSavedCampaign","label":"Update a campaign","description":"Writes changed fields onto a saved campaign.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"appendCampaignChronicle","label":"Append to the campaign chronicle","description":"Adds an entry to the campaign's chronicle history.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"markCampaignLettersRead","label":"Mark campaign letters read","description":"Marks a campaign's pending letters as read.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"importTableEvents","label":"Import table events","description":"Commits confirmed tabletop events into a campaign's news history at the chosen ticks.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"setActiveCampaign","label":"Set the active campaign","description":"Selects which campaign is the active one.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"queueSettlementEvent","label":"Queue a settlement event","description":"Adds an event to a settlement's queue to be applied at a future tick.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"cancelQueuedEvent","label":"Cancel a queued event","description":"Removes a queued settlement event before it is applied.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"updateQueuedEvent","label":"Update a queued event","description":"Edits a queued settlement event in place before it is applied.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"stageComposerIntent","label":"Stage a composer intent","description":"Chooses the target the event composer opens on; nothing else changes.","klass":"mechanical","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"setRegionalChannelStatus","label":"Set a regional channel status","description":"Sets the status of a channel, such as a trade route or a war front, between two settlements in the region.","klass":"mechanical","slice":"campaignRegionalSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"setCampaignRegionalGraph","label":"Set the regional graph","description":"Replaces the campaign's regional graph with a given graph.","klass":"mechanical","slice":"campaignRegionalSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"setRegionalImpactStatus","label":"Set a regional impact's status","description":"Changes the status of a queued regional impact.","klass":"mechanical","slice":"campaignRegionalSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"setAiSettlement","label":"Set the AI settlement","description":"Stores an AI-refined version of the settlement. It can be reverted to the raw text.","klass":"mechanical","slice":"aiSlice","targetScope":"save","receiptRef":null,"undoToken":"revertCurrentToRaw"},
      {"opType":"clearAiSettlement","label":"Clear the AI settlement","description":"Removes the stored AI-refined settlement.","klass":"mechanical","slice":"aiSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"hydrateAiFromSave","label":"Load AI content from a save","description":"Restores stored AI content from a saved settlement.","klass":"mechanical","slice":"aiSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"setAuth","label":"Set the auth session","description":"Stores the current sign-in session. It can be cleared with Clear the auth session.","klass":"mechanical","slice":"authSlice","targetScope":"global","receiptRef":null,"undoToken":"clearAuth"},
      {"opType":"clearAuth","label":"Clear the auth session","description":"Signs the user out locally by clearing the sign-in session.","klass":"mechanical","slice":"authSlice","targetScope":"global","receiptRef":null,"undoToken":"setAuth"},
      {"opType":"setAvatarUrl","label":"Set the profile image","description":"Points the account at a newly uploaded profile image, or clears it back to the letter circle.","klass":"mechanical","slice":"authSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"clearDossierEntitlements","label":"Clear dossier entitlements","description":"Removes all stored dossier entitlements.","klass":"mechanical","slice":"authSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"refreshDossierEntitlement","label":"Refresh a dossier entitlement","description":"Re-reads a dossier entitlement's current state.","klass":"mechanical","slice":"authSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"initAuth","label":"Initialize sign-in","description":"Sets up the sign-in session on startup from any stored session.","klass":"mechanical","slice":"authSlice","targetScope":"global","receiptRef":null,"undoToken":"clearAuth"},
      {"opType":"authSignUp","label":"Sign up","description":"Creates a new account and stores the resulting session.","klass":"mechanical","slice":"authSlice","targetScope":"global","receiptRef":null,"undoToken":"clearAuth"},
      {"opType":"authSignIn","label":"Sign in","description":"Signs the user in and stores the resulting session.","klass":"mechanical","slice":"authSlice","targetScope":"global","receiptRef":null,"undoToken":"clearAuth"},
      {"opType":"listCustomContentRevisions","label":"Load custom-content revision history","description":"Loads the earlier versions of one piece of custom content to look at, without changing the version in use.","klass":"mechanical","slice":"customContentSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"loadArchivedCustomContent","label":"Load archived custom content","description":"Loads archived custom content to look at, without putting it back in use when settlements are forged.","klass":"mechanical","slice":"customContentSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"loadCustomContentEnvironments","label":"Load custom-content environments","description":"Loads every version of the custom-content environments and which one is in use.","klass":"mechanical","slice":"customContentSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"rollbackCustomContentEnvironment","label":"Roll back a custom-content environment","description":"Puts an earlier version of a custom-content environment back in use. No version is changed or lost.","klass":"mechanical","slice":"customContentSlice","targetScope":"global","receiptRef":"application-command-receipt","undoToken":null},
      {"opType":"pinLegacyCampaignContentBindings","label":"Keep an older campaign's custom content","description":"Saves into an older campaign the custom content its owner had, so later edits to the library do not change how its world runs.","klass":"mechanical","slice":"campaignSlice","targetScope":"campaign","receiptRef":"campaign-content-binding","undoToken":null},
      {"opType":"clearCloudCustomContent","label":"Clear cloud custom content","description":"Clears the account's cloud custom content. It can be reloaded from the cloud.","klass":"mechanical","slice":"customContentSlice","targetScope":"global","receiptRef":null,"undoToken":"loadCustomContentFromCloud"},
      {"opType":"stageCorpusCandidates","label":"Stage corpus candidates","description":"Adds candidate entries to the custom-content corpus staging catalogue for review. A candidate can be removed.","klass":"mechanical","slice":"corpusFactorySlice","targetScope":"global","receiptRef":null,"undoToken":"removeCorpusCandidate"},
      {"opType":"reviewCorpusCandidate","label":"Review a corpus candidate","description":"Records a review decision on a staged corpus candidate.","klass":"mechanical","slice":"corpusFactorySlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"removeCorpusCandidate","label":"Remove a corpus candidate","description":"Removes a candidate from the corpus staging catalogue.","klass":"mechanical","slice":"corpusFactorySlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"addPlacement","label":"Add a map placement","description":"Places a marker or feature on the campaign map. It can be undone with the map undo.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":"mapUndo"},
      {"opType":"removePlacementLocal","label":"Remove a map placement","description":"Removes a placement from the campaign map. It can be undone with the map undo.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":"mapUndo"},
      {"opType":"updatePlacement","label":"Update a map placement","description":"Changes a placement on the campaign map.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"clearAllPlacementsLocal","label":"Clear all map placements","description":"Removes every placement from the campaign map. It can be undone with the map undo.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":"mapUndo"},
      {"opType":"applyAutoplacement","label":"Place every settlement at once","description":"Moves the campaign's settlements to the best-fitting ground on the realm map, after the consent popup itemizes each move. It can be undone with the map undo.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":"wizardNews","undoToken":"mapUndo"},
      {"opType":"addLabel","label":"Add a map label","description":"Adds a text label to the campaign map. It can be undone with the map undo.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":"mapUndo"},
      {"opType":"updateLabel","label":"Update a map label","description":"Changes a label on the campaign map.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"deleteLabel","label":"Delete a map label","description":"Removes a label from the campaign map. It can be undone with the map undo.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":"mapUndo"},
      {"opType":"addMarker","label":"Add a map marker","description":"Adds a marker to the campaign map. It can be undone with the map undo.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":"mapUndo"},
      {"opType":"updateMarker","label":"Update a map marker","description":"Changes a marker on the campaign map.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"deleteMarker","label":"Delete a map marker","description":"Removes a marker from the campaign map. It can be undone with the map undo.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":"mapUndo"},
      {"opType":"addForest","label":"Add a map forest","description":"Adds a forest area to the campaign map. It can be undone with the map undo.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":"mapUndo"},
      {"opType":"updateForest","label":"Update a map forest","description":"Changes a forest area on the campaign map.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"deleteForest","label":"Delete a map forest","description":"Removes a forest area from the campaign map. It can be undone with the map undo.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":"mapUndo"},
      {"opType":"setMapSnapshot","label":"Set the map snapshot","description":"Stores a snapshot of the campaign map's current state.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"setMapBackdrop","label":"Set the map backdrop","description":"Sets the backdrop image for the campaign map.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"clearMapBackdrop","label":"Clear the map backdrop","description":"Removes the campaign map's backdrop image.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"bumpGeometryVersion","label":"Bump the map geometry version","description":"Advances the map geometry version so dependent layers know to recompute.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"replaceMapState","label":"Replace the map state","description":"Replaces the campaign's entire map state with a given state.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"resetMapState","label":"Reset the map state","description":"Clears the campaign map back to an empty state.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":null},
      {"opType":"pushMapUndo","label":"Push a map undo step","description":"Records the current map state as an undo step. It can be undone with the map undo.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":"mapUndo"},
      {"opType":"mapUndo","label":"Undo a map change","description":"Reverses the most recent campaign-map change. It can be redone.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":"mapRedo"},
      {"opType":"mapRedo","label":"Redo a map change","description":"Re-applies a campaign-map change that was undone. It can be undone again.","klass":"mechanical","slice":"mapSlice","targetScope":"campaign","receiptRef":null,"undoToken":"mapUndo"},
      {"opType":"clearNeighbour","label":"Clear a neighbour","description":"Removes a settlement's link to its neighbour.","klass":"mechanical","slice":"neighbourSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"setCreditBalance","label":"Set the credit balance","description":"Sets the account's narrative-credit balance to a given amount.","klass":"mechanical","slice":"creditsSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"updateConfig","label":"Update the forge's settings","description":"Changes the forge's settings, such as size, sliders, and options.","klass":"mechanical","slice":"configSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"toggleInstitution","label":"Toggle an institution","description":"Turns one institution on or off in the forge's settings.","klass":"mechanical","slice":"toggleSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"setInstitutionToggles","label":"Set institution choices","description":"Replaces the full set of institution on-or-off choices.","klass":"mechanical","slice":"toggleSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"toggleCategory","label":"Toggle a category","description":"Turns a whole institution category on or off in the forge's settings.","klass":"mechanical","slice":"toggleSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"setCategoryToggles","label":"Set category choices","description":"Replaces the full set of category on-or-off choices.","klass":"mechanical","slice":"toggleSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"toggleGood","label":"Toggle a trade good","description":"Turns one trade good on or off in the forge's settings.","klass":"mechanical","slice":"toggleSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"setGoodsToggles","label":"Set trade-good choices","description":"Replaces the full set of trade-good on-or-off choices.","klass":"mechanical","slice":"toggleSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"toggleService","label":"Toggle a service","description":"Turns one service on or off in the forge's settings.","klass":"mechanical","slice":"toggleSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"setServiceToggles","label":"Set service choices","description":"Replaces the full set of service on-or-off choices.","klass":"mechanical","slice":"toggleSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"resetAllToggles","label":"Reset every toggle","description":"Restores all of the forge's choices to their defaults.","klass":"mechanical","slice":"toggleSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"bulkSetInstitutions","label":"Bulk-set institutions","description":"Sets many institution choices at once.","klass":"mechanical","slice":"toggleSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"bulkSetServices","label":"Bulk-set services","description":"Sets many service choices at once.","klass":"mechanical","slice":"toggleSlice","targetScope":"global","receiptRef":null,"undoToken":null},
      {"opType":"bulkSetGoods","label":"Bulk-set trade goods","description":"Sets many trade-good choices at once.","klass":"mechanical","slice":"toggleSlice","targetScope":"global","receiptRef":null,"undoToken":null}
    ]
  },
  "faith": {
    "authorship": "Deities enter a world only through custom-content authoring; there is no premade roster. You author a god on the four axes below, and the living pantheon does the rest as the faith spreads.",
    "temperNote": "Temperament is not a dial you set. It follows from the alignment and law axes: evil and chaos push a god warlike, good and law push it peacelike.",
    "axes": [
      {"id":"alignment","label":"Alignment","lines":["Good-aligned worship exposes corruption and favors incorruptible successors","Evil-aligned worship lets corruption take root even without organized crime"]},
      {"id":"law","label":"Law","lines":["A lawful creed strengthens law and order","A chaotic creed erodes order and tolerates corruption"]},
      {"id":"rank","label":"Rank","lines":["A major orthodoxy anchors religious authority (a lift of 18)","Minor worship lends modest religious authority (a lift of 10)","A cult remains a fringe following with little authority (a lift of 5)"]},
      {"id":"temperament","label":"Temperament","derived":true,"lines":["A warlike creed raises the realm's aggression","A peacelike creed tempers the realm's aggression"]}
    ]
  },
  "terrain": [
    {"id":"riverside","reading":"On a river. Mills, ferries, and cheap bulk trade, and floods are its calamity."},
    {"id":"coastal","reading":"On the sea. Fishing, ports, and maritime trade, and storms are its calamity."},
    {"id":"mountain","reading":"High and rugged. Ore and strong defense, though low agriculture leans on imports, and quakes are its calamity."},
    {"id":"hills","reading":"Rolling high ground. Stone and defensible sites, though low agriculture leans on imports, and quakes are its calamity."},
    {"id":"forest","reading":"Wooded country. Timber and game, and fire is its calamity."},
    {"id":"plains","reading":"Open, arable land. Strong agriculture, and fire is its calamity."},
    {"id":"desert","reading":"Arid land. Sparse agriculture and hard travel, and storms are its calamity."}
  ],
  "cultures": {
    "values": [
      {"id":"mixed","label":"Mixed"},
      {"id":"germanic","label":"Germanic"},
      {"id":"latin","label":"Latin"},
      {"id":"celtic","label":"Celtic"},
      {"id":"arabic","label":"Arabic"},
      {"id":"norse","label":"Norse"},
      {"id":"slavic","label":"Slavic"},
      {"id":"east_asian","label":"East Asian"},
      {"id":"mesoamerican","label":"Mesoamerican"},
      {"id":"south_asian","label":"South Asian"},
      {"id":"steppe","label":"Steppe"},
      {"id":"greek","label":"Greek"}
    ],
    "note": "Culture shapes flavor more than math: the names of settlements and NPCs, the adjectives on traditions, the demand profile, and which gods a world tends to start with. Mixed is the default, with no single culture. This is distinct from the living world's measure of how alike two settlements behave."
  },
  "powers": {
    "rows": [
      {"label":"Artisans","reading":"The workshops and their guilds."},
      {"label":"Elders, or Officials from a town up","reading":"The heads of the old households; in a town or a city, those who keep its books, laws and streets. They hold the seat where no other power does."},
      {"label":"Mages","reading":"The settlement’s wizards and their towers."},
      {"label":"Merchants","reading":"Those who own the trade."},
      {"label":"Military","reading":"The garrison, the guard, or another armed force."},
      {"label":"Nobility","reading":"The families who own the land: the Manor in a village, the Gentry in a town."},
      {"label":"Occupiers","reading":"A force from outside that holds the settlement, for as long as it does."},
      {"label":"Organized Crime","reading":"The gangs and the criminal houses."},
      {"label":"Religion","reading":"The temples and their clergy."}
    ],
    "note": "Nine powers can hold the seat. Strength and legitimacy decide which one does, and each has its own ways to govern."
  },
  "governance": {
    "labels": [
      {"label":"Anxious","reading":"People fear the sickness more than they heed orders."},
      {"label":"Critical","reading":"Under siege."},
      {"label":"Desperate","reading":"Famine wears order away."},
      {"label":"Enforced order","reading":"The garrison keeps it by force."},
      {"label":"Fractured","reading":"No power holds a settled authority."},
      {"label":"Fragile","reading":"Held by private security more than by the public law."},
      {"label":"Ordered","reading":"Stable under a strong military presence."},
      {"label":"Rigid","reading":"A militant theocracy."},
      {"label":"Shaken","reading":"After a betrayal, nobody trusts those in charge."},
      {"label":"Stable","reading":"Settled, with nothing pressing on it."},
      {"label":"Strained","reading":"In debt, or with many people arriving or leaving."},
      {"label":"Suppressed","reading":"Under occupation."},
      {"label":"Tense","reading":"It holds, but something presses on it, such as a hostile neighbour, monsters, a war, or a quarrel over the creed."},
      {"label":"Unstable","reading":"Crime is everywhere or in power, or an uprising is under way."},
      {"label":"Volatile","reading":"The succession is open, and power goes to whoever moves first."},
      {"label":"Vulnerable","reading":"Rich and poorly defended, or with its decisions shaped from outside."}
    ],
    "note": "How firmly a settlement is governed. A crisis sets its own word."
  },
  "lifecycle": {
    "remnants": [
      {"label":"Relic ruin","reading":"A settlement that peaked at city or larger; a privileged resettlement site."},
      {"label":"Abandoned site","reading":"A settlement that died before it ever reached city."}
    ],
    "satellites": "A satellite thorp grows into a hamlet and can charter at village scale; a starving satellite returns its people to the parent, and adjacent steadings converge into one. Every step moves population in conserved amounts."
  },
  "npcGoals": {
    "entries": [
      {"id":"secure_office","label":"Secure office","reading":"Win or hold a seat of power."},
      {"id":"protect_followers","label":"Protect followers","reading":"Shield the NPC's people from harm."},
      {"id":"expand_influence","label":"Expand influence","reading":"Grow reach and standing."},
      {"id":"settle_rivalry","label":"Settle a rivalry","reading":"Resolve a feud, by force or otherwise."},
      {"id":"restore_order","label":"Restore order","reading":"Put down disorder and reassert control."},
      {"id":"profit_from_change","label":"Profit from change","reading":"Turn upheaval to advantage."},
      {"id":"control_institution","label":"Control an institution","reading":"Capture a key body."},
      {"id":"win_public_legitimacy","label":"Win public legitimacy","reading":"Earn the populace's acceptance."},
      {"id":"bind_external_patron","label":"Bind an external patron","reading":"Secure a foreign backer."},
      {"id":"survive_crisis","label":"Survive a crisis","reading":"Get through an immediate threat."}
    ],
    "note": "An NPC acts toward a short-term and a long-term goal; a goal culminates once it reaches high progress."
  },
  "powerStructure": {
    "transferCauses": [
      {"id":"coup","label":"Coup","reading":"Seized by force."},
      {"id":"election","label":"Election","reading":"Chosen by a vote."},
      {"id":"succession","label":"Succession","reading":"Inherited or handed down."},
      {"id":"conquest","label":"Conquest","reading":"Imposed by an outside conqueror."},
      {"id":"appointment","label":"Appointment","reading":"Installed by a higher authority."}
    ],
    "note": "The seat can pass from one power to another in one of these ways."
  },
  "governments": {
    "rows": [
      {"id":"nobility","label":"Nobility","ways":[{"way":"Crown","names":[{"name":"Lord of the Manor or Lady of the Manor","smallest":"hamlet","largest":"village"},{"name":"Ruling Lord or Ruling Lady","smallest":"town","largest":"town"},{"name":"Royal Authority","smallest":"city","largest":"metropolis"}]},{"way":"Office","names":[{"name":"Noble Governorship","smallest":"town","largest":"metropolis"}]},{"way":"Council","names":[{"name":"Noble Council","smallest":"town","largest":"metropolis"}]},{"way":"Assembly","names":[{"name":"Nobles' Assembly","smallest":"city","largest":"metropolis"}]},{"way":"Steward","names":[{"name":"Feudal Stewardship","smallest":"hamlet","largest":"town"},{"name":"Royal Stewardship","smallest":"city","largest":"metropolis"}]}]},
      {"id":"merchants","label":"Merchants","ways":[{"way":"Crown","names":[{"name":"Merchant Lord or Merchant Lady","smallest":"village","largest":"town"},{"name":"Merchant King or Merchant Queen","smallest":"city","largest":"metropolis"}]},{"way":"Office","names":[{"name":"Merchant Warden","smallest":"hamlet","largest":"village"},{"name":"Merchant Governor","smallest":"town","largest":"metropolis"}]},{"way":"Council","names":[{"name":"Merchant Council","smallest":"hamlet","largest":"city"},{"name":"Grand Merchant Senate","smallest":"metropolis","largest":"metropolis"}]},{"way":"Assembly","names":[{"name":"Merchants' Assembly","smallest":"town","largest":"metropolis"}]},{"way":"Steward","names":[{"name":"Company Stewardship","smallest":"hamlet","largest":"metropolis"}]}]},
      {"id":"religion","label":"Religion","ways":[{"way":"Crown","names":[{"name":"Priest Lord or Priest Lady","smallest":"village","largest":"town"},{"name":"Priest King or Priest Queen","smallest":"city","largest":"metropolis"}]},{"way":"Office","names":[{"name":"Priestly Guidance","smallest":"hamlet","largest":"village"},{"name":"High Priest or High Priestess","smallest":"town","largest":"metropolis"}]},{"way":"Council","names":[{"name":"Temple Council","smallest":"hamlet","largest":"town"},{"name":"High Temple Council","smallest":"city","largest":"metropolis"}]},{"way":"Assembly","names":[{"name":"Assembly of the Faithful","smallest":"hamlet","largest":"metropolis"}]},{"way":"Steward","names":[{"name":"Temple Stewardship","smallest":"hamlet","largest":"metropolis"}]}]},
      {"id":"military","label":"Military","ways":[{"way":"Crown","names":[{"name":"Warrior Lord or Warrior Lady","smallest":"village","largest":"town"},{"name":"Warrior King or Warrior Queen","smallest":"city","largest":"metropolis"}]},{"way":"Office","names":[{"name":"Militia Command","smallest":"hamlet","largest":"village"},{"name":"Watch Command","smallest":"hamlet","largest":"town"},{"name":"Garrison Command","smallest":"town","largest":"town"},{"name":"High Commander","smallest":"city","largest":"metropolis"}]},{"way":"Council","names":[{"name":"Military Council","smallest":"hamlet","largest":"city"},{"name":"Grand Military Council","smallest":"metropolis","largest":"metropolis"}]},{"way":"Assembly","names":[{"name":"Soldiers' Assembly","smallest":"town","largest":"metropolis"}]},{"way":"Steward","names":[{"name":"Army Stewardship","smallest":"hamlet","largest":"metropolis"}]}]},
      {"id":"mages","label":"Arcane","ways":[{"way":"Crown","names":[{"name":"Wizard Lord or Wizard Lady","smallest":"village","largest":"town"},{"name":"Wizard King or Wizard Queen","smallest":"city","largest":"metropolis"}]},{"way":"Office","names":[{"name":"Mage Warden","smallest":"village","largest":"village"},{"name":"Archmage","smallest":"town","largest":"metropolis"}]},{"way":"Council","names":[{"name":"Arcane Council","smallest":"village","largest":"city"},{"name":"Arcane Senate","smallest":"metropolis","largest":"metropolis"}]},{"way":"Assembly","names":[{"name":"Conclave of Mages","smallest":"town","largest":"metropolis"}]},{"way":"Steward","names":[{"name":"Tower Stewardship","smallest":"village","largest":"metropolis"}]}]},
      {"id":"artisans","label":"Artisans","ways":[{"way":"Crown","names":[{"name":"Artisan Lord or Artisan Lady","smallest":"town","largest":"town"},{"name":"Artisan King or Artisan Queen","smallest":"city","largest":"metropolis"}]},{"way":"Office","names":[{"name":"Guild Warden","smallest":"village","largest":"village"},{"name":"High Guildmaster","smallest":"town","largest":"metropolis"}]},{"way":"Council","names":[{"name":"Guild Council","smallest":"village","largest":"city"},{"name":"Grand Guild Council","smallest":"metropolis","largest":"metropolis"}]},{"way":"Assembly","names":[{"name":"Guild Assembly","smallest":"town","largest":"metropolis"}]},{"way":"Steward","names":[{"name":"Guild Stewardship","smallest":"village","largest":"metropolis"}]}]},
      {"id":"folk","label":"Elders and Officials","ways":[{"way":"Crown","names":[{"name":"Chieftain","smallest":"thorp","largest":"village"}]},{"way":"Office","names":[{"name":"Headman's Authority or Headwoman's Authority","smallest":"thorp","largest":"village"},{"name":"Elected Overseer","smallest":"village","largest":"village"},{"name":"Town Mayor","smallest":"town","largest":"town"},{"name":"City Mayor","smallest":"city","largest":"metropolis"}]},{"way":"Council","names":[{"name":"Elder Council","smallest":"thorp","largest":"village"},{"name":"Town Council","smallest":"town","largest":"town"},{"name":"Council of Notables","smallest":"town","largest":"town"},{"name":"City Council","smallest":"city","largest":"city"},{"name":"Grand Council","smallest":"metropolis","largest":"metropolis"},{"name":"Senate","smallest":"metropolis","largest":"metropolis"},{"name":"City-State Council","smallest":"city","largest":"metropolis"}]},{"way":"Assembly","names":[{"name":"Household Council","smallest":"thorp","largest":"village"},{"name":"Commons Assembly","smallest":"village","largest":"village"},{"name":"Town Assembly","smallest":"town","largest":"town"},{"name":"City Assembly","smallest":"city","largest":"metropolis"}]},{"way":"Steward","names":[{"name":"Elder Stewardship","smallest":"thorp","largest":"village"},{"name":"Civic Stewardship","smallest":"town","largest":"metropolis"}]}]},
      {"id":"occupiers","label":"The Occupiers","ways":[{"way":"Office","names":[{"name":"Occupation Authority","smallest":"thorp","largest":"metropolis"}]}]}
    ],
    "note": "The strongest power often holds the seat, but not always. Whoever held it before keeps it while the people trust them, even when another power has grown stronger; that costs the ruler legitimacy."
  },
  "corruption": {
    "vectors": [
      {"label":"Greed","reading":"Bought with wealth."},
      {"label":"Hunger for status","reading":"Lured with rank and honour."},
      {"label":"Fear","reading":"Coerced by threat."},
      {"label":"Forbidden patron","reading":"Owes their rise to a patron who is never named."}
    ],
    "note": "It takes a criminal institution and a person with a flaw it can use. The flaw decides how that person is won."
  },
  "calamity": {
    "flavors": [
      {"key":"flood","title":"Great Flood"},
      {"key":"fire","title":"Great Fire"},
      {"key":"quake","title":"Great Quake"},
      {"key":"storm","title":"Great Storm"}
    ],
    "severityBands": [
      {"key":"minor","scale":0.7,"kFactor":0.5},
      {"key":"moderate","scale":1,"kFactor":1},
      {"key":"severe","scale":1.3,"kFactor":1}
    ],
    "terrainMap": [
      {"terrain":"riverside","type":"flood"},
      {"terrain":"coastal","type":"storm"},
      {"terrain":"mountain","type":"quake"},
      {"terrain":"hills","type":"quake"},
      {"terrain":"forest","type":"fire"},
      {"terrain":"plains","type":"fire"},
      {"terrain":"desert","type":"storm"}
    ]
  },
  "systems": [
    {"id":"doctrine","label":"Doctrine — supply-web warfare","flag":"supplyWebWarfareEnabled","blurb":"Lets a warring power fight indirectly by striking the enemy's supply villages, through raids, occupation, embargo, tolls, and interdiction, instead of meeting its army head on. The strangled supply can force an early peace, and preying on innocents drifts the aggressor's reputation.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"momentum","label":"Momentum","flag":"momentumEnabled","blurb":"Tracks each power's public commitment to a course of action, built up by visible acts like sieges and mobilizations. Once commitment runs high it resists the rational exit, modeling sunk cost and the cost of losing face.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"upswing","label":"Upswing arcs","flag":"upswingArcsEnabled","blurb":"Drives recovery and growth: rebuilding after calamity or siege, boom and bust from sustained trade, and bounded golden ages. Every gain is paid for from a real source, never conjured.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"resources","label":"Resource dynamics","flag":"resourceDynamicsEnabled","blurb":"Lets a settlement's resource nodes change over time, with rare discovery of a new terrain-appropriate resource and the loss of a nonrenewable one that has stayed depleted too long.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"generosity","label":"Constructive flows — generosity","flag":"constructiveFlowsEnabled","blurb":"Models whether an ally gives or withholds relief to a settlement in need, weighing bond and conscience against its own margin and risks. Aid is a conserved transfer with a granary floor it never crosses, and every choice is remembered as an obligation.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"peace","label":"The peace engine","flag":"peaceEngineEnabled","blurb":"When a war ends in a suit for peace, the victor imposes treaty terms, from tribute and forced alliance to demilitarization and a puppet seat. Terms run on believed strength, can be cheated under fog, and a broken treaty becomes the cause of the next war.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"navy","label":"The naval layer","flag":"navalEnabled","blurb":"Adds sea power to a mapped realm: convoys carry armies to reachable ports, hostile fleets fight where they share a sea lane, and a blockade can put a port under siege. It stays inert until a realm is placed on the map.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"convergence","label":"Foreign intervention","flag":"interventionEnabled","blurb":"Lets a foreign power throw its weight into another settlement's internal struggle, currently a coup, to tip the outcome toward the side it favors. Feasibility and motive decide whether the gamble pays off.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"lifecycle","label":"Settlement lifecycle","flag":"settlementLifecycleEnabled","blurb":"Lets settlements be born and die on their own: crowded, prosperous towns spawn satellite thorps that grow, starve, or merge, and a failing settlement can reach a terminal death, leaving a resettlable ruin only if it once grew large. Population and food move in conserved amounts at every step.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"corruption","label":"The corruption web","flag":"corruptionWebEnabled","blurb":"Lets a foreign patron covertly turn a corruptible official inside a rival settlement, buying sight into it and a measure of hidden influence. It is off in every default preset today and wakes only under a custom ruleset.","presetGated":false,"dormant":true,"presets":[]},
    {"id":"infoStatecraft","label":"Information statecraft","flag":"infoStatecraftEnabled","blurb":"Gives each power a credibility standing and the ability to plant a lie, which can spread, be contradicted, and finally be exposed for a reputational cost. It is off in every default preset today and wakes only under a custom ruleset.","presetGated":false,"dormant":true,"presets":[]},
    {"id":"distancePricedNews","label":"News pays for distance","flag":"distancePricedNewsEnabled","blurb":"Makes reports from farther settlements arrive effectively older, with additional delay when a route is embattled. It stays inert without a canonized realm map or when the campaign uses omniscient information.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"reframe","label":"Gifts and debts remembered","flag":"reframeEnabled","blurb":"Lets a settlement reinterpret an old gift, tribute, or dependence as relationships change, while leaving the underlying receipt untouched. Meaning can sour or reconcile; recorded facts are never rewritten.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"spatialConsequence","label":"Spatial consequence","flag":"spatialConsequenceEnabled","blurb":"On a mapped realm, it decides where a calamity's toll, a siege's breach, and corruption's creep actually fall across districts, without changing any totals.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"provenance","label":"The provenance ledger","flag":"provenanceLedgerEnabled","blurb":"Records the true parent cause of each durable outcome into a ledger, so the chronicle can mark a link as genuinely recorded rather than merely inferred from time and place.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"urbanFabric","label":"Urban fabric","flag":"urbanFabricEnabled","blurb":"Gives each district a slowly decaying sense of prominence, so old power and wealth linger after a regime or economy shifts instead of flipping at once. It also tracks a gradual alignment grain and fading scars from past disasters.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"npcGrowth","label":"NPC growth","flag":"npcGrowthEnabled","blurb":"Lets NPCs slowly change: lived events like calamity, betrayal, or a golden age build pressure that can, rarely, add an acquired trait over an NPC's authored core, never overwriting it.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"npcLadder","label":"The contested court","flag":"npcLadderEnabled","blurb":"Gives each power a persistent rank ladder. NPCs rise by displacing a named rival and fall when displaced, so advancement changes the court without creating titles or resolving anyone's fate.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"traditions","label":"Living traditions","flag":"traditionsEnabled","blurb":"Gives every settlement recurring observances with a durable origin, an accountable keeper, and outcomes shaped by the local economy. Traditions can flourish, fail, migrate, or be imposed without losing their history.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"roads","label":"Named travelers on the roads","flag":"roadsEnabled","blurb":"Lets named NPCs travel for diplomacy, trade, dominion, and observance across a canonized realm. Journeys take time and can lead to capture, ransom, rescue, or return, but the roads alone never end a traveler's life.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"calamity","label":"The Great Calamity","flag":"disastersEnabled","blurb":"A rare disaster can strike a settlement, knocking out a few of its non-essential institutions and killing a bounded share of its people. The aftermath, from severed supply chains to exodus and unrest, emerges from the other systems rather than being scripted.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","full_simulation"]}
  ],
  "presets": [
    {"id":"quiet_local","label":"Quiet Local","isDefault":false,"summary":"A quiet local game. Time passes, but the wider region stays still.","intensity":"conservative","autonomy":"routine","autonomyLabel":"routine acts run, big moves come to you","lights":[]},
    {"id":"realistic_regional","label":"Realistic Regional","isDefault":true,"summary":"The default. The region evolves at a measured, realistic pace.","intensity":"conservative","autonomy":"routine","autonomyLabel":"routine acts run, big moves come to you","lights":["supplyWebWarfareEnabled","momentumEnabled","upswingArcsEnabled","resourceDynamicsEnabled","constructiveFlowsEnabled","peaceEngineEnabled","navalEnabled","interventionEnabled","settlementLifecycleEnabled","distancePricedNewsEnabled","reframeEnabled","spatialConsequenceEnabled","provenanceLedgerEnabled","urbanFabricEnabled","npcGrowthEnabled","npcLadderEnabled","traditionsEnabled","roadsEnabled","disastersEnabled"]},
    {"id":"dramatic_campaign","label":"Dramatic Campaign","isDefault":false,"summary":"A high-drama campaign. Events land hard and the world runs itself.","intensity":"dramatic","autonomy":"full","autonomyLabel":"fully autonomous","lights":["supplyWebWarfareEnabled","momentumEnabled","upswingArcsEnabled","resourceDynamicsEnabled","constructiveFlowsEnabled","peaceEngineEnabled","navalEnabled","interventionEnabled","settlementLifecycleEnabled","distancePricedNewsEnabled","reframeEnabled","spatialConsequenceEnabled","provenanceLedgerEnabled","urbanFabricEnabled","npcGrowthEnabled","npcLadderEnabled","traditionsEnabled","roadsEnabled","disastersEnabled"]},
    {"id":"static_campaign","label":"Static Campaign","isDefault":false,"summary":"Nothing moves without you. The world waits on your every decision.","intensity":"conservative","autonomy":"dm_only","autonomyLabel":"you decide everything","lights":[]},
    {"id":"narrative_campaign","label":"Narrative Campaign","isDefault":false,"summary":"A quiet stage that proposes changes but waits for your approval.","intensity":"conservative","autonomy":"recommendations","autonomyLabel":"it proposes, you approve","lights":[]},
    {"id":"living_realm","label":"Living Realm","isDefault":false,"summary":"A fully alive realm that runs the region on its own.","intensity":"conservative","autonomy":"routine","autonomyLabel":"routine acts run, big moves come to you","lights":["supplyWebWarfareEnabled","momentumEnabled","upswingArcsEnabled","resourceDynamicsEnabled","constructiveFlowsEnabled","peaceEngineEnabled","navalEnabled","interventionEnabled","settlementLifecycleEnabled","distancePricedNewsEnabled","reframeEnabled","spatialConsequenceEnabled","provenanceLedgerEnabled","urbanFabricEnabled","npcGrowthEnabled","npcLadderEnabled","traditionsEnabled","roadsEnabled"]},
    {"id":"full_simulation","label":"Full Simulation","isDefault":false,"summary":"Everything on. The most demanding preset.","intensity":"normal","autonomy":"full","autonomyLabel":"fully autonomous","lights":["supplyWebWarfareEnabled","momentumEnabled","upswingArcsEnabled","resourceDynamicsEnabled","constructiveFlowsEnabled","peaceEngineEnabled","navalEnabled","interventionEnabled","settlementLifecycleEnabled","distancePricedNewsEnabled","reframeEnabled","spatialConsequenceEnabled","provenanceLedgerEnabled","urbanFabricEnabled","npcGrowthEnabled","npcLadderEnabled","traditionsEnabled","roadsEnabled","disastersEnabled"]}
  ],
  "archetypes": {
    "count": 17,
    "authored": true,
    "note": "Each sets the five priorities and the regional threat. The Forge offers them all.",
    "entries": [
      {"name":"Arcane academy","desc":"Magic first by a wide margin."},
      {"name":"Balanced","desc":"All five priorities even."},
      {"name":"Beset by creatures","desc":"Faith first, arms close behind, in an embattled region."},
      {"name":"Besieged holdout","desc":"Arms first, faith second, in an embattled region."},
      {"name":"Criminal haven","desc":"Crime first, trade close behind."},
      {"name":"Crusader chapter","desc":"Arms and faith first together, on the frontier."},
      {"name":"Devout community","desc":"Faith first, above trade and arms."},
      {"name":"Frontier outpost","desc":"Arms first, on the frontier."},
      {"name":"Holy sanctuary","desc":"Faith first; little crime and few arms."},
      {"name":"Lawless frontier","desc":"Crime first, arms second, on the frontier."},
      {"name":"Mage city","desc":"Magic first, trade second."},
      {"name":"Merchants’ haven","desc":"Trade first, above arms and faith."},
      {"name":"Military fortress","desc":"Arms first by a wide margin."},
      {"name":"Mining colony","desc":"Arms first, trade close behind, on the frontier."},
      {"name":"Monster hunters’ lodge","desc":"Arms first, magic close behind, in an embattled region."},
      {"name":"Safe province capital","desc":"Trade first, in the settled heartland."},
      {"name":"Trade crossroads","desc":"Trade first by a wide margin."}
    ]
  },
  "priorityTurns": {
    "note": "Where two priorities are strong, or one is strong and another weak, a settlement can take one or more of these turns. The right institutions must stand there, and none is certain.",
    "entries": [
      {"name":"Arcane black market","desc":"Strong magic and strong crime. Charms and stolen scrolls are sold under the counter."},
      {"name":"Crime fills the vacuum","desc":"Strong crime and weak arms, with no garrison and no walls. The gang bosses’ word is the only law."},
      {"name":"Crusader synthesis","desc":"Arms and faith both strong. The temple has the garrison at its side."},
      {"name":"Heresy suppression","desc":"Strong faith and weak magic. The temple preaches that magic is heresy, and can hunt those who work it."},
      {"name":"Mage theocracy","desc":"Magic and faith both strong. Priests and mages share the authority."},
      {"name":"Magic fills the void","desc":"Strong magic, little faith and little trade. With no temple, people take their troubles to the mages."},
      {"name":"Magic militarized","desc":"Strong arms and strong magic. Soldiers command the mages."},
      {"name":"Merchant army","desc":"Strong trade and weak arms. The trading houses’ private army keeps order."},
      {"name":"Merchant-criminal blur","desc":"Strong trade and strong crime. The richest merchants and the criminal bosses are often the same people."},
      {"name":"Religious fraud","desc":"Strong faith and strong crime. Some of the clergy work with thieves, and relics are sold twice."},
      {"name":"Secular brutalism","desc":"Strong arms and hardly any faith. Soldiers rule by force, and no priest stands between the people and punishment."},
      {"name":"State crime","desc":"Strong arms and weak trade. The garrison keeps the place quiet, and takes its own cut for doing it."},
      {"name":"Theocratic economy","desc":"Strong faith and weak trade. The clergy have the last word on trade."}
    ]
  },
  "relationships": {
    "count": 8,
    "authored": true,
    "entries": [
      {"id":"trade_partner","label":"Trade Partner","color":"#1a5a28","effect":"Exports shift toward what the neighbor imports. Supply chains partially share. Complements rather than competes."},
      {"id":"allied","label":"Allied","color":"#1a3a7a","effect":"Military and economic cooperation. Elevated garrison institutions and shared defense logic on both sides."},
      {"id":"patron","label":"Patron","color":"#4a1a6a","effect":"The settlement being forged is client-dependent. Economy shaped by patron demands. Fewer autonomous institutions."},
      {"id":"client","label":"Client","color":"#6a3a1a","effect":"Production biased toward what the patron needs. Trade dependency embedded in exports."},
      {"id":"rival","label":"Rival","color":"#8a5010","effect":"Competing for the same markets. Exports tend to mirror the rival and stay contested. Criminal presence elevated."},
      {"id":"cold_war","label":"Cold War","color":"#8a3010","effect":"Covert conflict. Intelligence infrastructure elevated. Criminal and military institutions higher on both sides."},
      {"id":"hostile","label":"Hostile","color":"#8b1a1a","effect":"Open conflict. Military dominates. Exports embargoed. Safety degraded. Criminal infiltration likely."},
      {"id":"neutral","label":"Neutral","color":"#6b5340","effect":"Leaves the settlement's scores, defense, and market as they are; a power echoing or opposing the neighbor's may rarely appear. Minor economic contact only."}
    ]
  },
  "corpus": {
    "count": 0,
    "authored": true,
    "kinds": ["institutionDesc","npcVoice","traditionMotif"],
    "byKind": {
      "institutionDesc": 0,
      "npcVoice": 0,
      "traditionMotif": 0
    },
    "entries": []
  },
  "institutions": {
    "tierCount": 6,
    "entryCount": 519,
    "distinctNames": 282
  }
});
