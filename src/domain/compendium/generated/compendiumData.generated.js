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
      {"id":"food_security","label":"Food security","description":"How reliably the settlement can feed its people: by what it grows and brings in, and by the months of food it has in store."},
      {"id":"labor_capacity","label":"Labour capacity","description":"Whether there are hands enough for the work. War, sickness or flight can take them away."},
      {"id":"public_legitimacy","label":"Public legitimacy","description":"How far the people accept whoever rules as rightful. When it is low, they defy the rulers, and rival powers challenge them."},
      {"id":"ruling_authority","label":"Ruling authority","description":"How well the governing power can enforce its decisions, welcome or not."},
      {"id":"faction_power","label":"Order among the powers","description":"Whether one power clearly leads. The mark is low where they are so evenly matched that none of them does."},
      {"id":"trade_connectivity","label":"Trade connectivity","description":"How well the settlement is tied to trade routes, and how freely goods come and go."},
      {"id":"healing_capacity","label":"Healing capacity","description":"How well its healers and temples can treat wounds and sickness."},
      {"id":"defense_readiness","label":"Defence readiness","description":"How well the settlement could withstand an attack, with the walls, garrison and militia it has."},
      {"id":"criminal_opportunity","label":"Criminal opportunity","description":"How much room the settlement leaves for crime. Its marks, from least to most, are negligible, contained, elevated, acute and rampant."},
      {"id":"religious_authority","label":"Religious authority","description":"How much say religion has in how the settlement is ruled and how its people live."},
      {"id":"housing_pressure","label":"Housing","description":"Whether there are homes enough for its people. Many newcomers at once crowd them."},
      {"id":"infrastructure_condition","label":"Infrastructure condition","description":"The state of its roads, bridges, walls and public works."},
      {"id":"magical_stability","label":"Magical stability","description":"How steady its magic is. Much practice, and a power that oversees it, keep it so. In a world without magic, a settlement’s page leaves this one out."},
      {"id":"social_trust","label":"Social trust","description":"How far people trust one another and those who lead them. It falls with hardship, quarrels and betrayal."},
      {"id":"economic_capacity","label":"Economic capacity","description":"How strong its economy is, and on how many trades it rests."},
      {"id":"law_order","label":"Law & order","description":"How firmly the law holds from day to day. A court and a watch raise it, and crime lowers it."}
    ],
    "bands": ["surplus","adequate","strained","critical","collapsed"],
    "bandCount": 5
  },
  "pressures": {
    "kinds": ["food","disease","conflict","hostility","trade","economy","legitimacy","defense","crime"],
    "count": 9,
    "entries": [
      {"id":"food","label":"Food","description":"Too little is grown, stored or brought in for the people here. Famine and debt follow, and people leave."},
      {"id":"disease","label":"Disease","description":"Sickness outruns the healers, the more so where homes are crowded. It leads to outbreaks."},
      {"id":"conflict","label":"Conflict","description":"War or raiders are near, and the settlement is too weakly held. It can be raided, besieged or occupied."},
      {"id":"hostility","label":"Hostility","description":"Fear and anger grow between the settlement and a rival or an enemy. It feeds conflict."},
      {"id":"trade","label":"Trade","description":"A route, a partner or an export has failed. It leads to debt and to shocks in the market."},
      {"id":"economy","label":"Economy","description":"Trade, work, roads and food fall short together, and institutions close."},
      {"id":"legitimacy","label":"Legitimacy","description":"The people stop accepting whoever rules. The government divides, and there may be a coup or a revolt."},
      {"id":"defense","label":"Defence","description":"The walls, the garrison and the hands to man them fall short of what is needed."},
      {"id":"crime","label":"Crime","description":"There is more crime than the settlement can contain. It leads to smuggling, infiltration and betrayal."}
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
    {"id":"prosperity","concept":"Prosperity","blurb":"How well off a settlement is. It follows from the trade route, the regional threat, what the settlement sells and what it lacks, food, crime, and most crises. The Economy, Magic and Military priorities count too.","tab":"economy","anchor":"economy","levels":[{"name":"Struggling","reading":"Not everyone has what they need. A siege or a famine brings any settlement down to this."},{"name":"Poor","reading":"Getting by. Little is left to build with."},{"name":"Moderate","reading":"An ordinary settlement that supports itself on a thin margin."},{"name":"Comfortable","reading":"Trade and craft bring in well over what it needs to live, and it has reserves."},{"name":"Prosperous","reading":"Visibly well off. It trades widely, and the surplus pays for its institutions and defences."},{"name":"Wealthy","reading":"Its trade reaches far, and it has coin to spare."}]},
    {"id":"priority","concept":"Priorities","blurb":"The five priorities (economy, military, magic, religion, and crime) run from 5 to 95. Each says how much that side of life shapes a settlement. Magic also sets how much magic there is in the world.","tab":"power","anchor":"class-priorities","levels":[{"name":"Very low","reading":"Up to 15. Its institutions are unlikely, and it counts for little."},{"name":"Low","reading":"Up to 35. A few of its institutions may stand, but it does not steer the settlement."},{"name":"Medium","reading":"Up to 65. An ordinary part, and where every priority starts."},{"name":"High","reading":"Up to 85. A strong part: its institutions are expected."},{"name":"Very high","reading":"Above 85. The leading part: its institutions stand in force, and the settlement can be known for them."}]},
    {"id":"chain-status","concept":"Supply chains","blurb":"Most supply chains on a settlement’s Economics page carry one of these words. An institution or a good can carry Trade dependent or Short of a good too.","tab":"economy","anchor":"economy","levels":[{"name":"Magically sustained","reading":"Magic makes up for what the chain lacks."},{"name":"Running","reading":"The chain has enough of what it needs."},{"name":"Short of a good","reading":"The chain has some of the good it needs, but too little."},{"name":"Stopped for lack of a good","reading":"The chain has next to none of the good it needs, so no work is done."},{"name":"Trade dependent","reading":"It works on a good that comes mostly from outside."},{"name":"Transit","reading":"The goods pass through the settlement and are sold on. Some may be made here too."}],"after":[{"name":"In a crisis","reading":"In a crisis the page may say Stopped, Curtailed or Scarce instead. What is stopped can’t be had; of the rest there is less than usual."}]},
    {"id":"coherence","concept":"Outlook","blurb":"Whether a settlement can survive as it stands. Its Outlook page gives the reasons.","tab":"economy","anchor":"economy","levels":[{"name":"Viable","reading":"It has no critical issue."},{"name":"Not viable","reading":"At least one critical issue threatens its survival."}]},
    {"id":"food-security","concept":"Food security","blurb":"How well a settlement is fed: what it grows, what it brings in and what magic adds, against what it needs. A famine or a severe shortage holds prosperity down, however strong the trade.","tab":"economy","anchor":"economy","levels":[{"name":"Surplus","reading":"It grows over 40% more than it eats, which softens a bad season."},{"name":"Secure","reading":"It has the food it needs, grown here or brought in."},{"name":"Pressured","reading":"Up to 15% of its food is missing, even with what is brought in."},{"name":"Import-dependent","reading":"Up to 40% of its food is missing. It needs more from outside than it gets."},{"name":"Deficit","reading":"More than 40% of its food is missing, or more than 15% where nothing can be brought in. It cannot feed its people."},{"name":"Active famine","reading":"Its largest source of food has failed."}],"after":[{"name":"Food endurance","reading":"How long the stores would feed the settlement under siege, with nothing coming in from outside, at full rations and at half. A small part of the harvest could still be brought in, which would make them last longer."}]},
    {"id":"resource-exploitation","concept":"Resource exploitation","blurb":"How far a settlement works each of its resources.","tab":"economy","anchor":"economy","levels":[{"name":"Unexploited","reading":"Nobody here works the resource."},{"name":"Partially exploited","reading":"The resource is worked, but more could be made of it."},{"name":"Fully exploited","reading":"The institutions here make all they can of the resource."},{"name":"Failed this year","reading":"The source of food that failed in the famine."}],"after":[{"name":"Medium, High and Very high value","reading":"How much the goods made from the resource are worth in trade. It is the same in every settlement."}]},
    {"id":"stability","concept":"Health","blurb":"In the Library every settlement has one word for its health. It weighs five things: crime, prosperity, the ruler’s legitimacy, defence against the dangers of the region, and food. The weakest counts most. A crisis lowers it, and no settlement in a crisis is Stable.","tab":"stress","anchor":"stress","levels":[{"name":"Stable","reading":"It takes a blow without falling into crisis."},{"name":"Strained","reading":"It holds, but it is stretched. A bad season would hurt."},{"name":"Vulnerable","reading":"A serious blow would bring it down."},{"name":"Critical","reading":"Already failing."}]},
    {"id":"strain","concept":"Foundations","blurb":"The things a settlement stands on, as its Foundations page shows them. Most carry one of these five marks; food security, public legitimacy and criminal opportunity have marks of their own.","tab":"stress","anchor":"stress","levels":[{"name":"Strong","reading":"It has something to spare."},{"name":"Adequate","reading":"It is enough, with little to spare."},{"name":"Strained","reading":"It falls short, but it still holds."},{"name":"Critical","reading":"It is close to failing."},{"name":"Collapsed","reading":"It has failed."}]},
    {"id":"severity","concept":"Severity","blurb":"How hard a crisis strikes when you bring it on a settlement.","tab":"stress","anchor":"stress","levels":[{"name":"Minor","reading":"A strain the settlement can carry."},{"name":"Moderate","reading":"A serious crisis."},{"name":"Severe","reading":"A crisis that touches every part of life."}]},
    {"id":"magnitude","concept":"Grain relief","blurb":"How much of its spare grain a settlement sends when you have it help a neighbour.","tab":"stress","anchor":"stress","levels":[{"name":"Token","reading":"A quarter."},{"name":"Measured","reading":"Half."},{"name":"Generous","reading":"Most of it."}]},
    {"id":"safety","concept":"Safety","blurb":"How safe daily life is: how well the law, the courts and the neighbours hold crime down.","tab":"stress","anchor":"stress","levels":[{"name":"Very safe","reading":"There is little crime, and people can walk anywhere at any hour."},{"name":"Safe","reading":"Crime is kept down, by the law or by the neighbours."},{"name":"Moderate","reading":"There is crime, but it is held in check."},{"name":"Unsafe","reading":"Crime outruns the law, or hunger drives people to steal."},{"name":"Dangerous","reading":"Crime or a crisis has overwhelmed the law."}],"afterHead":"In a crisis","after":[{"name":"Tense","reading":"A crisis keeps people on edge."},{"name":"Strained","reading":"A crisis wears at the law, which still holds."},{"name":"Suspicious","reading":"After a betrayal or in a quarrel over the creed, neighbours no longer trust one another."},{"name":"Volatile","reading":"Nobody agrees on who rules, and the law is too weak to keep order."},{"name":"Desperate","reading":"The settlement is under siege, and order is failing."},{"name":"Restricted","reading":"There is disease, and the law can only just keep people apart."},{"name":"Quarantined","reading":"There is disease, and the law keeps people apart."},{"name":"Critical","reading":"A slave revolt that the law cannot contain."},{"name":"Controlled","reading":"Occupiers keep order by force, or a garrison does and takes its own cut."}]},
    {"id":"criminal-structure","concept":"Criminal structure","blurb":"How the criminals of a settlement are organized. Its Defence page says so where there are any.","tab":"stress","anchor":"class-criminal-structure","levels":[{"name":"Organized","reading":"One ring decides what crime is allowed, and can be bargained with."},{"name":"Loosely organized","reading":"The criminals hold streets and routes, but nobody rules them all."},{"name":"Scattered","reading":"Thieves and fences each work for themselves."}]},
    {"id":"defense-readiness","concept":"Defence","blurb":"How ready a settlement is for each of five threats: beasts and monsters, invasion and war, internal security, economic survival, and disasters and famine.","tab":"stress","anchor":"stress","levels":[{"name":"Strong","reading":"Well covered."},{"name":"Adequate","reading":"Covered, with little to spare."},{"name":"Weak","reading":"Thinly covered."},{"name":"Very weak","reading":"As good as uncovered."}]},
    {"id":"legitimacy","concept":"Public legitimacy","blurb":"How far the people accept whoever rules, out of 100. It is built from prosperity, safety, defence and food, and it falls when other powers outrank the one that rules.","tab":"power","anchor":"power","levels":[{"name":"Endorsed","reading":"75 or more. The people stand behind whoever rules, and that keeps crime down."},{"name":"Approved","reading":"60 to 74. The rulers are accepted, and a little stronger for it."},{"name":"Tolerated","reading":"45 to 59. People put up with the rulers, and no more."},{"name":"Contested","reading":"30 to 44. Many no longer accept the rulers, who weaken while crime grows."},{"name":"Legitimacy crisis","reading":"Below 30. The people no longer follow the rulers. The government can break apart, and crime moves in."}]},
    {"id":"capture","concept":"Crime and the hall","blurb":"How far criminals have a hold on whoever rules.","tab":"power","anchor":"power","levels":[{"name":"Not in criminal hands","reading":"Nobody who rules works for the criminals."},{"name":"Fighting the criminals","reading":"The criminals work against the rulers, and the rulers are ahead."},{"name":"Living with the criminals","reading":"The rulers let most of the crime go, and one of the lesser among them may serve the criminals."},{"name":"Partly in criminal hands","reading":"The head of those who rule, or the two next in rank, work for the criminals, or the rulers are criminals themselves."},{"name":"Run by the criminals","reading":"The head of those who rule and the second in rank work for the criminals, who give the orders."}]},
    {"id":"power-strength","concept":"How strong a power is","blurb":"On a settlement’s Power page the power in the seat and its contenders carry one of these words. It follows from the power’s share, which stands there as a percentage.","tab":"power","anchor":"class-how-strong-a-power-is","levels":[{"name":"Dominant","reading":"35% or more. Only one power can be Dominant: a second one that large is called Strong, and so are two that tie."},{"name":"Strong","reading":"25% or more."},{"name":"Significant","reading":"18% or more."},{"name":"Minor","reading":"10% or more."},{"name":"Suppressed","reading":"Less than 10%."}]},
    {"id":"contenders","concept":"The seat and its contenders","blurb":"The power that rules a settlement and up to three others that might take its place, as its Power page shows them. Organized Crime is never among the three.","tab":"power","anchor":"class-the-seat-and-its-contenders","levels":[{"name":"Contender","reading":"It might take the seat, and nothing binds it to the power that rules."},{"name":"Could contend","reading":"It might take the seat too, but it is bound to the power that rules, works with it or stands under it."}]},
    {"id":"pantheon-rank","concept":"A god’s rank","blurb":"It rises and falls with the number of settlements that have the god as their patron.","tab":"arcane","anchor":"faith","levels":[{"name":"Cult","reading":"One settlement or none. It has little authority."},{"name":"Minor","reading":"Two or three settlements. It gives religion some authority."},{"name":"Major","reading":"Four or more settlements. It gives religion great authority, and can make the law on magic stricter."}]},
    {"id":"magic-level","concept":"Magic level","blurb":"How much magic there is in the world. It follows from the Magic priority, and shapes how easy magic is to come by, what the law says of it, and its risk.","tab":"arcane","anchor":"magic","levels":[{"name":"None","reading":"There is no magic in the world."},{"name":"Low","reading":"Magic priority up to 25. Magic is rare and limited."},{"name":"Medium","reading":"Magic priority up to 65. Most cities have somebody who works magic, and most smaller places have nobody."},{"name":"High","reading":"Magic priority above 65. Almost every town and city has somebody who works magic, and some smaller places do too."}]},
    {"id":"magic-rows","concept":"Magic in a settlement","blurb":"Five parts of a settlement’s Magic page.","tab":"arcane","anchor":"magic","levels":[{"name":"Availability","reading":"How easy magic is to come by. From hardest to easiest: Rare, Limited, Moderate, Common, Broad, Pervasive."},{"name":"Control","reading":"Who oversees magic. “Guild” is a great power of mages, “Divided” each institution of magic by itself, and “None” nobody."},{"name":"Religion","reading":"How the faith here looks on magic. “Outside the faith’s own houses” means that its own houses work magic, and it mistrusts the rest."},{"name":"Risk","reading":"How dangerous magic is. From least to most: Low, Moderate, Elevated, High."},{"name":"Uses of magic","reading":"How much magic is used in the economy, defence, healing and infrastructure. From least to most: Absent, Occasional, Common, Integral."}]},
    {"id":"magic-legality","concept":"Magic legality","blurb":"How the law treats magic. The more magic there is, the looser the law; a strong temple makes it stricter, and strong mages looser.","tab":"arcane","anchor":"magic","levels":[{"name":"Forbidden","reading":"Practising magic is a crime."},{"name":"Restricted","reading":"Only a few kinds of magic are allowed, and only under licence."},{"name":"Regulated","reading":"Magic is legal but overseen, with rules on who may practise and how."},{"name":"Tolerated","reading":"Magic is accepted as an ordinary part of life."},{"name":"Celebrated","reading":"People honour magic openly."}]},
    {"id":"magic-reliance","concept":"Reliance on magic","blurb":"How much in a settlement would fail without magic.","tab":"arcane","anchor":"magic","levels":[{"name":"None","reading":"No mage works here, and nothing depends on magic."},{"name":"Present","reading":"Somebody works magic, but nothing depends on it."},{"name":"Relied upon","reading":"Something depends on magic, such as the magical services or part of the food."},{"name":"Integral","reading":"Somebody works magic, and more depends on it than their own services. Where the magic level is High, any one thing is enough."}]}
  ],
  "operations": {
    "count": 158,
    "exemptCount": 69,
    "byKlass": {
      "canon": 4,
      "macro": 46,
      "mechanical": 108
    },
    "scopes": ["campaign","global","save"],
    "entries": [
      {"opType":"applyEvent","label":"Apply an event","description":"Applies a chosen event to the active save, writing the change into canon and recording it in the event log. It can be undone with Undo last event.","klass":"canon","slice":"settlementSlice","targetScope":"save","receiptRef":"eventLog-entry","undoToken":"undoLastEvent"},
      {"opType":"undoLastEvent","label":"Undo last event","description":"Reverses the most recent applied event on the active save, rolling canon back to the state before it.","klass":"canon","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"charterUserRoute","label":"Charter a road","description":"Charters a route between the active settlement and another settlement of the same realm. The path and its cost are read from the realm map, and the road is recorded on both settlements in one step.","klass":"canon","slice":"neighbourSlice","targetScope":"save","receiptRef":"eventLog-entry(CREATE_ROUTE)","undoToken":null},
      {"opType":"destroySavedSettlement","label":"Destroy a saved settlement","description":"Marks a saved settlement as destroyed, recording a destroy entry in canon. This is a one-way canon act; it asks for the settlement's exact name before it proceeds.","klass":"canon","slice":"settlementSlice","targetScope":"save","receiptRef":"eventLog-entry(DESTROY_SETTLEMENT)","undoToken":null},
      {"opType":"generateSettlement","label":"Forge a settlement","description":"Forges a new settlement from the current settings.","klass":"macro","slice":"settlementSlice","targetScope":"save","receiptRef":"pipelineHistory","undoToken":null},
      {"opType":"regenSection","label":"Regenerate a section","description":"Regenerates one section of the settlement (for example its power structure or economy) and records the change.","klass":"macro","slice":"settlementSlice","targetScope":"save","receiptRef":"regenerationDelta","undoToken":null},
      {"opType":"canonize","label":"Canonize the settlement","description":"Locks the current settlement as canon so later regeneration will not overwrite it. Uncanonize the settlement reverses the lock; an event log it cleared is restored in-session for the same world, gone across reload.","klass":"macro","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":"uncanonize"},
      {"opType":"uncanonize","label":"Uncanonize the settlement","description":"Removes the canon lock from the settlement, allowing it to be regenerated again. The canon event log is cleared; canonizing again restores it in-session for the same world, gone across reload.","klass":"macro","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":"canonize"},
      {"opType":"applyEventBatch","label":"Apply a batch of events","description":"Applies several events to the active save in one pass, recording each in the event log. The last event can be undone.","klass":"macro","slice":"settlementSlice","targetScope":"save","receiptRef":"eventLog-entry(per-event)","undoToken":"undoLastEvent"},
      {"opType":"canonizeSavedSettlement","label":"Canonize a saved settlement","description":"Marks a specific saved settlement as canon in the saved-settlements list.","klass":"macro","slice":"settlementSlice","targetScope":"save","receiptRef":null,"undoToken":null},
      {"opType":"commitPendingEdits","label":"Commit pending edits","description":"Writes the settlement's queued edits into canon as a committed change.","klass":"macro","slice":"settlementSlice","targetScope":"save","receiptRef":"pendingEditReceipts","undoToken":null},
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
      {"opType":"setDossierMarks","label":"Show or hide the marks","description":"Shows or hides the eyes and quills on your own settlements' pages on this browser. What readers see does not change.","klass":"mechanical","slice":"displayPrefsSlice","targetScope":"global","receiptRef":null,"undoToken":null},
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
    "authorship": "There are no ready-made gods: each is your own, made in Custom content. Its nature changes the settlements that worship it.",
    "axes": [
      {"id":"alignment","label":"Alignment","lines":["Under a good god, institutions expose corruption and choose honest successors.","Under an evil god, corruption can take root even without organized crime."]},
      {"id":"law","label":"Law","lines":["A lawful god strengthens order.","A chaotic god weakens it, and people put up with more corruption."]},
      {"id":"temperament","label":"Temperament","lines":["It follows from alignment and law: evil and chaos make a god warlike, good and law make it peaceful.","A warlike god makes war likelier.","A peaceful god makes it less likely."]}
    ]
  },
  "terrain": [
    {"id":"riverside","reading":"Mills, ferries, and cheap transport of heavy goods."},
    {"id":"coastal","reading":"Fishing, ports, and trade by ship."},
    {"id":"mountain","reading":"Timber, high pasture, and sites easy to defend. Farmland is short, so food is brought in."},
    {"id":"hills","reading":"Sites easy to defend, with less land to farm."},
    {"id":"forest","reading":"Timber, and little open land to farm."},
    {"id":"plains","reading":"Open, fertile land, the best for farming."},
    {"id":"desert","reading":"Dry land, with little farming and hard travel."}
  ],
  "cultures": {
    "values": [
      {"id":"germanic","label":"Germanic-inspired"},
      {"id":"latin","label":"Latin-inspired"},
      {"id":"celtic","label":"Celtic-inspired"},
      {"id":"arabic","label":"Arabic-inspired"},
      {"id":"norse","label":"Norse-inspired"},
      {"id":"slavic","label":"Slavic-inspired"},
      {"id":"east_asian","label":"East-Asian-inspired"},
      {"id":"mesoamerican","label":"Mesoamerican-inspired"},
      {"id":"south_asian","label":"South-Asian-inspired"},
      {"id":"steppe","label":"Steppe-inspired"},
      {"id":"greek","label":"Greek-inspired"},
      {"id":"west_african","label":"West-African-inspired"},
      {"id":"east_african","label":"East-African-inspired"},
      {"id":"mixed","label":"Mixed"}
    ],
    "note": "It gives a settlement its names and titles, its food and customs, and the goods it wants, and makes some institutions likelier. Mixed joins two of them, and makes no institution likelier."
  },
  "powers": {
    "rows": [
      {"label":"Arcane","reading":"The settlement’s wizards and their towers."},
      {"label":"Artisans","reading":"The workshops and their guilds."},
      {"label":"Elders and Officials","reading":"Elders, in a village or smaller: the heads of the old households. Officials, in a town or larger: those who keep its books, laws and streets. Either holds the seat where no other power does."},
      {"label":"Merchants","reading":"Those who own the trade."},
      {"label":"Military","reading":"The garrison, the guard, or another armed force."},
      {"label":"Nobility","reading":"The families who own the land: the Manor in a village or smaller, the Gentry in a town."},
      {"label":"The Occupiers","reading":"A force from outside that holds the settlement, for as long as it does."},
      {"label":"Organized Crime","reading":"The gangs and the criminal houses."},
      {"label":"Religion","reading":"The temples and their clergy."}
    ],
    "note": "Nine powers can hold the seat. The strongest often does, but not always. Whoever held it before may keep it even when another has grown stronger, because people are used to them or still trust them. A crisis can raise a power of its own while it lasts, such as the Grain Holders in a famine. Such a power can press for the seat but never holds it, unless it is the Occupiers. If it wins, the power it leans on takes the seat, such as the Merchants for the Grain Holders."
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
      {"label":"Tense","reading":"It holds, but something presses on it, such as monsters, a war, a hostile neighbour, a quarrel over the creed, or doubt about who has the right to rule."},
      {"label":"Unstable","reading":"Crime is everywhere or in power, or an uprising is under way."},
      {"label":"Volatile","reading":"The succession is open."},
      {"label":"Vulnerable","reading":"Rich and poorly defended, or with its decisions shaped from outside."}
    ],
    "note": "How firmly a settlement is governed. A crisis sets its own word."
  },
  "lifecycle": {
    "remnants": [
      {"label":"Relic ruin","reading":"What is left of a settlement that was once a city or larger."},
      {"label":"Abandoned site","reading":"What is left of a settlement that never reached the size of a city."}
    ],
    "satellites": "A steading begins as a thorpe and can grow into a hamlet. One that starves sends its people back to the settlement that founded it, and two near each other can become one. When a settlement dies it leaves a ruin, which can be settled again after a year."
  },
  "npcGoals": {
    "entries": [
      {"id":"secure_office","label":"Secure office","reading":"Win a seat of power, or keep one."},
      {"id":"protect_followers","label":"Protect followers","reading":"Keep their own people from harm."},
      {"id":"expand_influence","label":"Expand influence","reading":"Widen their reach and standing."},
      {"id":"settle_rivalry","label":"Settle a rivalry","reading":"End a feud, by force or otherwise."},
      {"id":"restore_order","label":"Restore order","reading":"Put down disorder."},
      {"id":"profit_from_change","label":"Profit from change","reading":"Gain from the upheaval."},
      {"id":"control_institution","label":"Control an institution","reading":"Have the say in how it is run."},
      {"id":"win_public_legitimacy","label":"Win public legitimacy","reading":"Earn the people’s acceptance."},
      {"id":"bind_external_patron","label":"Find a foreign patron","reading":"Win the backing of a power from outside."},
      {"id":"survive_crisis","label":"Survive a crisis","reading":"Come through the danger of the moment."}
    ],
    "note": "Each NPC works towards two goals, one near and one distant. Reaching the distant one raises their standing."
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
      {"id":"religion","label":"Religion","crisis":[{"name":"Quarantine Council","when":"During a disease outbreak, unless it rules by a crown"}],"ways":[{"way":"Crown","names":[{"name":"Priest Lord or Priest Lady","smallest":"village","largest":"town"},{"name":"Priest King or Priest Queen","smallest":"city","largest":"metropolis"}]},{"way":"Office","names":[{"name":"Priestly Guidance","smallest":"hamlet","largest":"village"},{"name":"High Priest or High Priestess","smallest":"town","largest":"metropolis"}]},{"way":"Council","names":[{"name":"Temple Council","smallest":"hamlet","largest":"town"},{"name":"High Temple Council","smallest":"city","largest":"metropolis"}]},{"way":"Assembly","names":[{"name":"Assembly of the Faithful","smallest":"hamlet","largest":"metropolis"}]},{"way":"Steward","names":[{"name":"Temple Stewardship","smallest":"hamlet","largest":"metropolis"}]}]},
      {"id":"military","label":"Military","crisis":[{"name":"War Council","when":"During a siege or a war, unless it rules by a crown"}],"ways":[{"way":"Crown","names":[{"name":"Warrior Lord or Warrior Lady","smallest":"village","largest":"town"},{"name":"Warrior King or Warrior Queen","smallest":"city","largest":"metropolis"}]},{"way":"Office","names":[{"name":"Militia Command","smallest":"hamlet","largest":"village"},{"name":"Watch Command","smallest":"hamlet","largest":"town"},{"name":"Garrison Command","smallest":"town","largest":"town"},{"name":"High Commander","smallest":"city","largest":"metropolis"}]},{"way":"Council","names":[{"name":"Military Council","smallest":"hamlet","largest":"city"},{"name":"Grand Military Council","smallest":"metropolis","largest":"metropolis"}]},{"way":"Assembly","names":[{"name":"Soldiers' Assembly","smallest":"town","largest":"metropolis"}]},{"way":"Steward","names":[{"name":"Army Stewardship","smallest":"hamlet","largest":"metropolis"}]}]},
      {"id":"mages","label":"Arcane","ways":[{"way":"Crown","names":[{"name":"Wizard Lord or Wizard Lady","smallest":"village","largest":"town"},{"name":"Wizard King or Wizard Queen","smallest":"city","largest":"metropolis"}]},{"way":"Office","names":[{"name":"Mage Warden","smallest":"village","largest":"village"},{"name":"Archmage","smallest":"town","largest":"metropolis"}]},{"way":"Council","names":[{"name":"Arcane Council","smallest":"village","largest":"city"},{"name":"Arcane Senate","smallest":"metropolis","largest":"metropolis"}]},{"way":"Assembly","names":[{"name":"Conclave of Mages","smallest":"town","largest":"metropolis"}]},{"way":"Steward","names":[{"name":"Tower Stewardship","smallest":"village","largest":"metropolis"}]}]},
      {"id":"artisans","label":"Artisans","ways":[{"way":"Crown","names":[{"name":"Artisan Lord or Artisan Lady","smallest":"town","largest":"town"},{"name":"Artisan King or Artisan Queen","smallest":"city","largest":"metropolis"}]},{"way":"Office","names":[{"name":"Guild Warden","smallest":"village","largest":"village"},{"name":"High Guildmaster","smallest":"town","largest":"metropolis"}]},{"way":"Council","names":[{"name":"Guild Council","smallest":"village","largest":"city"},{"name":"Grand Guild Council","smallest":"metropolis","largest":"metropolis"}]},{"way":"Assembly","names":[{"name":"Guild Assembly","smallest":"town","largest":"metropolis"}]},{"way":"Steward","names":[{"name":"Guild Stewardship","smallest":"village","largest":"metropolis"}]}]},
      {"id":"folk","label":"Elders and Officials","ways":[{"way":"Crown","names":[{"name":"Chieftain","smallest":"thorp","largest":"village"}]},{"way":"Office","names":[{"name":"Headman's Authority or Headwoman's Authority","smallest":"thorp","largest":"village"},{"name":"Elected Overseer","smallest":"village","largest":"village"},{"name":"Town Mayor","smallest":"town","largest":"town"},{"name":"City Mayor","smallest":"city","largest":"metropolis"}]},{"way":"Council","names":[{"name":"Elder Council","smallest":"thorp","largest":"village"},{"name":"Town Council","smallest":"town","largest":"town"},{"name":"Council of Notables","smallest":"town","largest":"town"},{"name":"City Council","smallest":"city","largest":"city"},{"name":"Grand Council","smallest":"metropolis","largest":"metropolis"},{"name":"Senate","smallest":"metropolis","largest":"metropolis"},{"name":"City-State Council","smallest":"city","largest":"metropolis"}]},{"way":"Assembly","names":[{"name":"Household Council","smallest":"thorp","largest":"village"},{"name":"Commons Assembly","smallest":"village","largest":"village"},{"name":"Town Assembly","smallest":"town","largest":"town"},{"name":"City Assembly","smallest":"city","largest":"metropolis"}]},{"way":"Steward","names":[{"name":"Elder Stewardship","smallest":"thorp","largest":"village"},{"name":"Civic Stewardship","smallest":"town","largest":"metropolis"}]}]},
      {"id":"occupiers","label":"The Occupiers","ways":[{"way":"Office","names":[{"name":"Occupation Authority","smallest":"thorp","largest":"metropolis"}]}]}
    ],
    "note": "How a power rules from the seat. A crown passes down in one family. An office is one person’s, chosen or appointed. A council rules together, an assembly by open vote, and a steward for an owner elsewhere. Organized Crime rules under the names the Elders and Officials use. While no heir is agreed, a Regency governs in the crown’s place."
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
    {"id":"doctrine","label":"Supply-line war","flag":"supplyWebWarfareEnabled","blurb":"A settlement at war can strike at the villages that feed its enemy, by raid, occupation, embargo or toll, and never meet its army. Hunger can force an early peace. Harm done to innocents costs the attacker its good name.","presetGated":true,"dormant":false,"presets":["dramatic_campaign","full_simulation"]},
    {"id":"momentum","label":"Momentum","flag":"momentumEnabled","blurb":"The more openly a settlement commits to a course, by a siege or a blockade, the harder it is to turn back without losing face. It needs the realm’s geography mapped.","presetGated":true,"dormant":false,"presets":["dramatic_campaign","living_realm","full_simulation"]},
    {"id":"upswing","label":"Recovery and boom","flag":"upswingArcsEnabled","blurb":"A settlement can rebuild after a siege or a calamity, boom and bust with its trade, and pass through a golden age that ends.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"resources","label":"Resource discovery","flag":"resourceDynamicsEnabled","blurb":"Now and then a settlement finds a new resource that its land can hold, or loses for good one that was worked out long ago.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"generosity","label":"Aid and generosity","flag":"constructiveFlowsEnabled","blurb":"When a settlement goes hungry, its allies, trade partners and patrons may send grain, lend it, or take its people in. Each weighs the bond against its own stores, and never gives what it needs to live on. Help, or a refusal, is remembered on both sides.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"peace","label":"Causes of war and peace","flag":"peaceEngineEnabled","blurb":"Wars begin and end for stated reasons. When a war ends in a suit for peace, the victor sets the terms, such as tribute, a forced alliance or a limit on the loser’s army. Terms can be broken in secret, and a broken treaty can cause the next war.","presetGated":true,"dormant":false,"presets":["dramatic_campaign","full_simulation"]},
    {"id":"navy","label":"Sea lanes","flag":"navalEnabled","blurb":"Ships carry armies between ports, hostile fleets fight where they share a sea lane, and a blockade can put a port under siege. It needs the realm’s geography mapped.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"convergence","label":"Intervention","flag":"interventionEnabled","blurb":"When a coup is brewing, a settlement with a reason and an army to spare may march in and tip it either way.","presetGated":true,"dormant":false,"presets":["dramatic_campaign","full_simulation"]},
    {"id":"lifecycle","label":"New & lost steadings","flag":"settlementLifecycleEnabled","blurb":"A crowded, prosperous town, city or metropolis can found a steading, a small settlement of its own. A settlement that fails for long enough dies, and leaves a ruin that can be settled again.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"distancePricedNews","label":"News and distance","flag":"distancePricedNewsEnabled","blurb":"News from far away arrives late, and later still from a place under siege. It needs the realm’s geography mapped.","presetGated":true,"dormant":false,"presets":["dramatic_campaign","living_realm","full_simulation"]},
    {"id":"reframe","label":"Gifts and debts remembered","flag":"reframeEnabled","blurb":"As two settlements grow closer or fall out, an old gift, a tribute or a dependence comes to mean something else to them, though the record of it stays the same.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"spatialConsequence","label":"Where harm falls","flag":"spatialConsequenceEnabled","blurb":"Decides which quarters of a settlement bear a calamity, a breach in the walls or creeping corruption. The harm as a whole stays the same. It needs the realm’s geography mapped.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"provenance","label":"Causes on record","flag":"provenanceLedgerEnabled","blurb":"Every lasting event keeps what caused it, so the chronicle can say what led to it.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"urbanFabric","label":"Quarters with a past","flag":"urbanFabricEnabled","blurb":"A quarter that was rich or powerful stays so for years after its fortunes change, and the scars of a siege or a fire fade slowly.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"npcGrowth","label":"People who change","flag":"npcGrowthEnabled","blurb":"What a person lives through, such as a calamity or a betrayal, can now and then leave a new trait. It may fade, and the character they began with never changes.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"npcLadder","label":"Rivals for rank","flag":"npcLadderEnabled","blurb":"The people of a power stand in an order of rank. Each rises by pushing a named rival aside, and falls the same way.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"traditions","label":"Feasts and customs","flag":"traditionsEnabled","blurb":"Every settlement keeps its feasts and customs, each with an origin and a keeper. They flourish or fail with the local economy, travel with people, or are forced on them, and their history goes with them.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"roads","label":"Travellers on the roads","flag":"roadsEnabled","blurb":"People of note travel the realm for diplomacy, trade, rule or worship. A journey takes time, and can end in capture, ransom, rescue or a safe return. The road alone never kills them. It needs the realm’s geography mapped.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","living_realm","full_simulation"]},
    {"id":"calamity","label":"The Great Calamity","flag":"disastersEnabled","blurb":"A rare disaster strikes a settlement. It ruins a few of its lesser institutions and kills some of its people. Broken supply chains, flight and unrest can follow.","presetGated":true,"dormant":false,"presets":["realistic_regional","dramatic_campaign","full_simulation"]}
  ],
  "presets": [
    {"id":"quiet_local","label":"Quiet local","isDefault":false,"summary":"Time passes, but the wider region stays still.","intensity":"conservative","intensityLabel":"Quiet","autonomy":"routine","autonomyLabel":"Routine autonomy","lights":[]},
    {"id":"realistic_regional","label":"Realistic regional","isDefault":true,"summary":"The region changes at a measured pace.","intensity":"conservative","intensityLabel":"Quiet","autonomy":"routine","autonomyLabel":"Routine autonomy","lights":["upswingArcsEnabled","resourceDynamicsEnabled","constructiveFlowsEnabled","navalEnabled","settlementLifecycleEnabled","reframeEnabled","spatialConsequenceEnabled","provenanceLedgerEnabled","urbanFabricEnabled","npcGrowthEnabled","npcLadderEnabled","traditionsEnabled","roadsEnabled","disastersEnabled"]},
    {"id":"dramatic_campaign","label":"Dramatic campaign","isDefault":false,"summary":"Events land hard, wars break out, and the realm acts on its own.","intensity":"dramatic","intensityLabel":"Dramatic","autonomy":"full","autonomyLabel":"Full autonomy","lights":["supplyWebWarfareEnabled","momentumEnabled","upswingArcsEnabled","resourceDynamicsEnabled","constructiveFlowsEnabled","peaceEngineEnabled","navalEnabled","interventionEnabled","settlementLifecycleEnabled","distancePricedNewsEnabled","reframeEnabled","spatialConsequenceEnabled","provenanceLedgerEnabled","urbanFabricEnabled","npcGrowthEnabled","npcLadderEnabled","traditionsEnabled","roadsEnabled","disastersEnabled"]},
    {"id":"static_campaign","label":"Static campaign","isDefault":false,"summary":"Nothing moves unless you move it.","intensity":"conservative","intensityLabel":"Quiet","autonomy":"dm_only","autonomyLabel":"Your word only","lights":[]},
    {"id":"narrative_campaign","label":"Narrative campaign","isDefault":false,"summary":"The realm reacts and proposes, and you decide.","intensity":"conservative","intensityLabel":"Quiet","autonomy":"recommendations","autonomyLabel":"Proposes to you","lights":[]},
    {"id":"living_realm","label":"Living realm","isDefault":false,"summary":"Routine life runs itself. The major changes still ask you first.","intensity":"conservative","intensityLabel":"Quiet","autonomy":"routine","autonomyLabel":"Routine autonomy","lights":["momentumEnabled","upswingArcsEnabled","resourceDynamicsEnabled","constructiveFlowsEnabled","navalEnabled","settlementLifecycleEnabled","distancePricedNewsEnabled","reframeEnabled","spatialConsequenceEnabled","provenanceLedgerEnabled","urbanFabricEnabled","npcGrowthEnabled","npcLadderEnabled","traditionsEnabled","roadsEnabled"]},
    {"id":"full_simulation","label":"Full simulation","isDefault":false,"summary":"War, faith, trade and politics all act on their own.","intensity":"normal","intensityLabel":"Normal","autonomy":"full","autonomyLabel":"Full autonomy","lights":["supplyWebWarfareEnabled","momentumEnabled","upswingArcsEnabled","resourceDynamicsEnabled","constructiveFlowsEnabled","peaceEngineEnabled","navalEnabled","interventionEnabled","settlementLifecycleEnabled","distancePricedNewsEnabled","reframeEnabled","spatialConsequenceEnabled","provenanceLedgerEnabled","urbanFabricEnabled","npcGrowthEnabled","npcLadderEnabled","traditionsEnabled","roadsEnabled","disastersEnabled"]}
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
      {"name":"Crime in charge","desc":"Strong crime and weak arms, with no garrison and no walls. The gang bosses run the place.","address":"crime-fills-the-vacuum"},
      {"name":"Faith and arms","desc":"Arms and faith both strong. The temple has the garrison at its side.","address":"crusader-synthesis"},
      {"name":"Heresy suppression","desc":"Strong faith and weak magic. The temple preaches that magic is heresy, and can hunt those who work it."},
      {"name":"Mage theocracy","desc":"Magic and faith both strong. Priests and mages share the authority."},
      {"name":"Mages in place of priests","desc":"Strong magic, little faith and little trade. With no temple, people take their troubles to the mages.","address":"magic-fills-the-void"},
      {"name":"Mages under orders","desc":"Strong arms and strong magic. Soldiers command the mages.","address":"magic-militarized"},
      {"name":"Merchant army","desc":"Strong trade and weak arms. The trading houses’ private army keeps order."},
      {"name":"Merchant crime","desc":"Strong trade and strong crime. The richest merchants and the criminal bosses are often the same people.","address":"merchant-criminal-blur"},
      {"name":"Religious fraud","desc":"Strong faith and strong crime. Some of the clergy work with thieves, and relics are sold twice."},
      {"name":"Rule by force","desc":"Strong arms and hardly any faith. The soldiers rule, with no priest to plead for mercy.","address":"secular-brutalism"},
      {"name":"State crime","desc":"Strong arms and weak trade. The garrison keeps the place quiet, and takes its own cut for doing it."},
      {"name":"Temple economy","desc":"Strong faith and weak trade. The clergy have the last word on trade.","address":"theocratic-economy"}
    ]
  },
  "relationships": {
    "count": 10,
    "authored": true,
    "entries": [
      {"id":"trade_partner","label":"Trade partner","color":"#1a5a28","effect":"They buy from each other and sell to each other, and news travels with the goods."},
      {"id":"allied","label":"Allied","color":"#1a3a7a","effect":"Each is bound to defend the other. Trade and news pass between them."},
      {"id":"patron","label":"Patron","color":"#4a1a6a","effect":"The stronger of the two. It has a say in how its client is run, and may protect it or press it."},
      {"id":"client","label":"Client","color":"#6a3a1a","effect":"It answers to a stronger settlement, its patron, and may owe it taxes or favours."},
      {"id":"rival","label":"Rival","color":"#8a5010","effect":"They want the same markets and resources, and watch each other."},
      {"id":"cold_war","label":"Cold war","color":"#8a3010","effect":"No open fighting. They want the same resources, and spy on each other."},
      {"id":"hostile","label":"Hostile","color":"#8b1a1a","effect":"Enemies. They fight, and they do not trade."},
      {"id":"neutral","label":"Neutral","color":"#6b5340","effect":"No tie between them, for good or ill."},
      {"id":"vassal","label":"Vassal","color":"#5a2a5a","effect":"It is ruled by an overlord, which protects it and takes tribute."},
      {"id":"criminal_network","label":"Criminal network","color":"#4a4a4a","effect":"Smugglers run goods between them, out of the law’s sight."}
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
  "crisisPrices": {
    "famine": [
      ["Costs more","Animal feed, bread, cheese, fish, flour, grain, meat, loans and others"],
      ["Costs less","Baths, goods made to order, labourers, shows, builders, companionship, games, rooms"]
    ],
    "indebted": [
      ["Costs more","Loans, auctions, forged papers, mending, notaries, pawnbrokers, safe houses, smugglers"],
      ["Costs less","Builders, goods made to order, labourers, meals, shows, specialists, teachers"]
    ],
    "infiltrated": [],
    "insurgency": [
      ["Costs more","Forged papers, guards, mercenaries, safe houses, secret messages, secrets, assassins, escorts and others"],
      ["Costs less","Builders, rooms, shows"]
    ],
    "mass_migration": [
      ["When people arrive","Costs more: bread, cheese, firewood, fish, flour, grain, meat, builders and others. Costs less: labourers."],
      ["When people leave","Costs more: animals for hire, auctions, escorts, freight, guards, labourers, notaries, passage and others. Costs less: builders, rooms."]
    ],
    "monster_pressure": [
      ["Costs more","Arms, escorts, guards, insurance, mercenaries, monster hunters, animals for hire, enchanting and others"],
      ["Costs less","Pilgrimage, rooms, shows"]
    ],
    "occupied": [
      ["Costs more","Ale, bread, flour, grain, meat, forged papers, interpreters, permits and others"],
      ["Costs less","Shows"],
      ["Stops","Mercenaries, weapons training"]
    ],
    "plague_onset": [
      ["Costs more","Herbal remedies, herbs, linen, burials, healers, child care, guards, labourers and others"],
      ["Costs less","Baths, companionship, games, pilgrimage, rooms, shows, passage, stabling and others"]
    ],
    "politically_fractured": [
      ["Costs more","Mediators, secrets, guards, loans, mercenaries, messengers, notaries, permits and others"],
      ["Costs less","Builders"]
    ],
    "recently_betrayed": [
      ["Costs more","Notaries, secret messages, secrets, dream magic, guards, loans, mediators, safekeeping and others"],
      ["Costs less","Rooms"]
    ],
    "religious_conversion": [
      ["Costs more","Builders, forged papers, mediators, notaries, printing, safe houses, scribes, secrets and others"],
      ["Costs less","Pilgrimage"]
    ],
    "slave_revolt": [
      ["Costs more","Forged papers, guards, labourers, mercenaries, safe houses, burials, escorts, healers and others"],
      ["Costs less","Pilgrimage, rooms, shows"],
      ["Stops","Slavers"]
    ],
    "succession_void": [
      ["Costs more","Guards, mercenaries, secrets, assassins, loans, mediators, messengers, notaries and others"],
      ["Costs less","Builders, letters of credit"]
    ],
    "under_siege": [
      ["Costs more","Bread, charcoal, coal, firewood, fish, flour, grain, meat and others"],
      ["Costs less","Brokers, rooms, stabling"],
      ["Stops","Animals for hire, escorts, freight, insurance, letters of credit, messengers, passage, pilgrimage"]
    ],
    "wartime": [
      ["Costs more","Arms, herbs, iron, iron ore, linen, tools, animals for hire, escorts and others"],
      ["Costs less","Pilgrimage, shows"]
    ]
  },
  "landText": "What the land around a settlement gives. An abundant resource gives more than an available one. A depleted one gives less, and little of it is sold.",
  "ties": [
    {"id":"mil_crim_suppression","label":"Active suppression","address":"active-suppression","reading":"One is out to break the other’s criminal business, and the other fights back."},
    {"id":"wary_alliance","label":"Allies out of need","address":"pragmatic-alliance","reading":"They work together because fighting would cost both more."},
    {"id":"mag_crim_market","label":"Arcane supplier","address":"arcane-supplier","reading":"One makes magical goods and false papers in secret, for a criminal business."},
    {"id":"gov_econ_dependence","label":"Borrowed money","address":"financial-dependence","reading":"One governs on money borrowed from the other, and can’t cross them."},
    {"id":"conscience_counsel","label":"Counsel of conscience","address":"counsel-of-conscience","reading":"One asks the other what is right."},
    {"id":"econ_crim_blur","label":"Crooked trade","address":"commercial-complicity","reading":"An honest trader lends a criminal a good name, and both profit."},
    {"id":"family_complication","label":"Family trouble","address":"family-complication","reading":"They are family, and it suits neither of them."},
    {"id":"genuine_respect","label":"Genuine respect","address":"genuine-respect","reading":"They argue, and trust each other’s judgement."},
    {"id":"rel_crim_fraud","label":"Hidden money","address":"institutional-cover","reading":"A place of worship hides a criminal’s money."},
    {"id":"mutual_leverage","label":"A hold on each other","address":"mutual-leverage","reading":"Each holds something over the other."},
    {"id":"long_acquaintance","label":"Long acquaintance","address":"long-acquaintance","reading":"They have known each other for years, and get on."},
    {"id":"mentor_legacy","label":"Mentor and successor","address":"mentor-and-successor","reading":"One taught the other, or made their career."},
    {"id":"money_on_account","label":"Money on account","address":"money-on-account","reading":"One owes the other money, for goods or a loan."},
    {"id":"bitter_history","label":"Old quarrel","address":"unresolved-history","reading":"They fell out long ago, and neither has forgiven it."},
    {"id":"old_debt","label":"Outstanding debt","address":"outstanding-debt","reading":"One owes the other a great deal, in favours or in coin."},
    {"id":"mil_crim_corruption","label":"Paid to look away","address":"corrupt-arrangement","reading":"One takes a criminal’s money to leave the business alone."},
    {"id":"patron_favour","label":"Patron and client","address":"patron-and-client","reading":"One does the favours, and the other owes loyalty for them."},
    {"id":"peer_rivalry","label":"Professional rivalry","address":"professional-rivalry","reading":"They compete for the same thing."},
    {"id":"econ_crim_exploitation","label":"Protection money","address":"protection-arrangement","reading":"One pays the other to be left alone."},
    {"id":"gov_mil_friction","label":"Quarrel over orders","address":"jurisdictional-tension","reading":"Both claim the right to give the orders."},
    {"id":"precedence_rivals","label":"Rivals for precedence","address":"rivals-for-precedence","reading":"Both want the higher place in the same power."},
    {"id":"rel_mil_crusader","label":"Sacred commission","address":"sacred-commission","reading":"One preaches, and the other enforces it."},
    {"id":"secret_between","label":"A secret between them","address":"a-secret-between-them","reading":"One knows what the other keeps hidden, and has told nobody."},
    {"id":"econ_mil_contract","label":"Security contract","address":"security-contract","reading":"One pays the other’s armed people to keep their goods safe."},
    {"id":"shared_allegiance","label":"Shared allegiance","address":"shared-allegiance","reading":"They stand for the same power."},
    {"id":"shared_calling","label":"Shared calling","address":"shared-calling","reading":"They do the same kind of work."},
    {"id":"elder_counsel","label":"Trusted counsel","address":"trusted-counsel","reading":"One comes to the other for advice."}
  ],
  "institutions": {
    "tierCount": 6,
    "entryCount": 519,
    "distinctNames": 282
  }
});
