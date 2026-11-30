// stressInstitutionEffects.js — NPC institutional-secret narrative content.
//
// FIRST-PAINT LAW (@enforced-by tests/build/vendorPdfLazy.test.js): this table is
// LAZY-ONLY. Its sole consumer is the NPC generator (generators/npcGenerator.js),
// reached only via loadEngine's dynamic import() — never at first paint. It was
// split out of stressTypes.js (whose STRESS_TYPE_MAP IS eagerly reached by the
// generation spine — domain/stressorPicker — which dragged this ~24 KB secret
// table into the first-paint 'data' chunk for nothing) and off helpers.js's
// pass-through re-export (an EAGER seed, which re-dragged it back). Kept here it
// rides 'data-lazy' with the (lazy) npcGenerator that needs it. DO NOT re-export
// this from stressTypes.js or helpers.js — an eager re-export would re-drag it
// into first paint. (resourceChains / npcTraitWeights idiom.) PURE DATA (A+ Track
// H / data-schema.3): no runtime imports — covered by the src/data purity lint +
// tests/domain/dataPurity.test.js. De-minified from original minified identifiers.
//
// The secrets are drawn from the stress type alone, with no roster in reach, so none names a
// garrison, soldiers or walls: a besieged hamlet has defenders, not necessarily a garrison
// (lane DEFENSE-2, 2026-11-03; pinned by tests/domain/defenseRosterLines.test.js). A reworded
// `secret` keeps every keyword npcGenerator.js :: getStressHistory branches on, and no reworded
// secret or stakes gains or loses a word generateNPCs' criminal-secret and criminal-guild tests read
// (they match substrings: 'defence' contains 'fence', so the rewording avoids that word). R2-CODE-A-3 (round three HIGH #651 #327): no secret reads the {commodity} slot, which is the first export's scan label or, failing one, its first word ("the original recovered contract", "the milled operation", "medicinal milled"); the three lines that read it say what is true without it.
// NAMES-3 (the seventh chair's rulings CV1 and CV7 of 2026-11-20, vetoable by the owner): A VERB WHOSE SUBJECT IS {faction}
// TAKES THE POWER'S OWN NUMBER, never one the line carries ("they"/"their" after it stand, CV7 (1)). In a `stakes` line it is
// written in the agreement form, `{power|is|are}` (NAMES-4: named `power`, not the retired word; npcGenerator.js hands the stakes' {faction} power to `data/people/powerSentenceName.js :: fillAgreement` as `power`). A `secret` is also
// read back as a PATTERN by three readers whose slot is `{[a-z]+}` (rareSecrets.js, crisisFactFindings.js, tonightSheet.js),
// so a secret's agreeing verb away from the name is a slot of its own, named by its singular form (`{has}`); npcGenerator.js
// fills it through the one reader (a verb right after the name, "considers", takes NAMES-2's `withPowerVerb` there).

// BAR8 K-PEOPLE (LAW 14 rule 14f; ruling BR14; vetoable by the owner, on the veto list as new vocabulary): A SECRET THAT
// PRESUMES A COMMAND OR AN OFFICE TAKES A HOLDER TEST. The ten rows below whose words presume one (an authorised sortie,
// terms of surrender, the settlement's emergency stores sold, a debt signed alone, an order signed or filed) carry
// `holder`, in the vocabulary of the very rare rows (`rareSecrets.js :: HOLDER_KEYS`; here `roles`: the card's role holds
// one of these whole words; `category`: the card's category is one of these; either answers; `notRoles`: the role holds
// none of these; `keepsHouse`: the card is the face of a house of its own). The deal (`npcGenerator.js :: generateCrimeLevel`) reads it against the card as the record
// keeps it at the deal (role, category, house): a drawn row the person fails is not dealt them, and the pool's other rows
// carry the draw (no roll moves: the draw is the same, the resolution goes on). C6865: "Authorised an illegal sortie" on a
// guild archmage with no seat.
/** The town's own head or council, by the words of the card's role. */
const HEAD_WORDS = Object.freeze(['lord', 'lady', 'mayor', 'governor', 'headman', 'boat-headman', 'monarch', 'elder', 'eldest', 'alderman', 'councillor', 'burgomaster', 'reeve', 'steward', 'castellan', 'regent']);
/** An elder of a faith (the grove elder, the elder priest) is no head of the town. */
const NOT_HEAD = Object.freeze(['grove', 'priest']);
/** A command of the town's fighters: its head, or a military card. */
const COMMAND_HOLDER = Object.freeze({ roles: Object.freeze([...HEAD_WORDS, 'commander', 'marshal']), category: Object.freeze(['military']), notRoles: NOT_HEAD });
/** One who may sign or file for the town: its head, its purse, its law. */
const SIGNS_HOLDER = Object.freeze({ roles: Object.freeze([...HEAD_WORDS, 'treasurer', 'chancellor', 'administrator', 'mint', 'magistrate']), notRoles: NOT_HEAD });

export const STRESS_INSTITUTION_EFFECTS = {
  under_siege: [
    {
      secret: "Secretly negotiating surrender terms with the besieging force, without the council's knowledge",
      stakes: "Treason. The defenders would execute them on the spot if they found out",
      excludes: ["ruler: lord","ruler: occupier"],
      holder: Object.freeze({ ...COMMAND_HOLDER, roles: Object.freeze([...COMMAND_HOLDER.roles, 'envoy']) }), // BAR8 K-PEOPLE (14f): terms of surrender are a command's or an envoy's
    },
    {
      secret: "Has been rationing their own private food stores while publicly enforcing the communal rationing order",
      stakes: "Two of the people enforcing the rationing know about the stores; they've been paid to look the other way",
    },
    {
      // BAR5-THINGS (LAW 4 "the weeks"; REVIEW-BAR-5 C2000): the secret counts no weeks the siege's own age may deny ("The
      // siege has entered its second week", narrativeText.js); it dates the betrayal by the siege itself
      secret: "Passed information about the settlement's water supply to someone in the besieging camp in the first days of the siege",
      stakes: "People have already died because of it; they've been living with that knowledge",
      needs: ["crisis: under_siege"], // BAR5-THINGS: the besieging camp is the siege's: declared
    },
    {
      secret: "Knows the barricade across the main approach is structurally compromised and has told no one",
      stakes: "Telling the council means explaining why they knew and said nothing for two weeks",
      excludes: ["ruler: lord","ruler: occupier"],
    },
    {
      secret: "Has already made personal arrangements to leave before the final assault. Their family is packed and waiting for the first gap in the lines",
      stakes: "{npc} saw them packing the cart. They don't know what {npc} understood",
      needs: ["other npc"],
    },
    {
      secret: "The supplies they declared destroyed in a fire are actually hidden in a location only they know",
      stakes: "People are starving. The supplies could last another month",
      needs: ["starving"],
      holder: Object.freeze({ keepsHouse: true }), // BAR8 K-PEOPLE (14f): the supplies are their own house's (`.supplies`: not a command)
    },
    {
      secret: "Is in contact with the besieging commander (not as a spy, as a former colleague)",
      stakes:
        "The relationship predates the siege. They've been using it to buy time, but the council would not accept the distinction",
      excludes: ["ruler: lord","ruler: occupier"],
    },
    {
      secret: "Authorised an illegal sortie that failed. Five people died and no record was kept",
      stakes: "{npc} survived it. They know, and they've been drinking heavily ever since",
      needs: ["other npc"],
      holder: COMMAND_HOLDER, // BAR8 K-PEOPLE (14f, C6865): a sortie is a command's
    },
    {
      secret: "Has been skimming from the {food} reserves to pay a personal debt that predates the siege",
      stakes:
        "The shortage will be noticed when the final accounting is done. They're hoping they die before that happens",
    },
  ],
  famine: [
    {
      secret: "Controls a hidden cache of {food} reserves that could feed the settlement for two more weeks",
      stakes: "{faction} {power|suspects|suspect} it. They've been watching the property",
    },
    {
      secret:
        "Sold off the settlement's emergency stores three months ago and reported them destroyed in a flood",
      stakes: "The flood was real. The reserves were already gone. The paperwork is missing one date",
      holder: Object.freeze({ roles: Object.freeze([...HEAD_WORDS, 'granary', 'granaries', 'warehouse', 'quartermaster']), notRoles: NOT_HEAD }), // BAR8 K-PEOPLE (14f): the settlement's stores are its head's or their keeper's
    },
    {
      secret:
        "Has been reporting false harvest figures to the regional authority to suppress aid that would undercut their price control",
      stakes: "People have died. The regional inspector arrives in six days",
    },
    {
      secret: "Knows who is hoarding and has made a private arrangement to share the information, for a price",
      stakes: "Both the hoarder and {faction} would move against them if either found out",
    },
    {
      secret:
        "Their family has been eating normally throughout the famine (not from stores, from a private source they will not name)",
      stakes: "{npc} has noticed. They asked once. They were told to forget it",
      needs: ["other npc"],
    },
    {
      secret:
        "Helped cause the original shortfall that triggered the famine, believing it would only last a week",
      stakes: "It has lasted six. They did not anticipate this. They cannot undo it. They cannot admit it",
    },
    {
      secret:
        "Is receiving {food} shipments through a covert route and selling them at triple the official price after dark",
      stakes: "Three people know. One of them is already dead. The other two don't know about each other",
      excludes: ["crisis: under_siege"], text: "Is receiving {food} shipments through a covert route and selling them at triple the official price after dark", // BAR3-PLACES (H1, 2026-11-15): under a siege nothing comes in by any route; the slot takes the twin below
    },
    {
      // BAR3-PLACES (H1): the siege twin of the covert route, reached only by resolution (`twinOf`): no draw moves.
      secret: "Laid in a cellar of {food} before the siege closed the roads, and is selling it at triple the official price after dark",
      stakes: "Three people know. One of them is already dead. The other two don't know about each other",
      twinOf: "Is receiving {food} shipments through a covert route and selling them at triple the official price after dark",
      needs: ["crisis: under_siege"],
    },
    {
      secret:
        "Has documentation proving the famine was made worse by decisions taken by {faction}, and has been paid to lose it", // BAR3-PLACES (H1, 2026-11-15): no export claimed (the failed food may be one the town never sold)
      stakes: "The documentation exists in another form. Somewhere",
    },
  ],
  occupied: [
    {
      secret: "Has been feeding information to the occupation authority since the first week, not under duress",
      stakes: "{npc} is part of the resistance. They trust this person completely",
      needs: ["other npc"],
    },
    {
      secret:
        "Made a private arrangement with the occupation commander that ensures their safety and their family's at the cost of three others' names",
      stakes: "Those three people don't know why they were arrested",
    },
    {
      secret:
        "Was part of the original resistance but surrendered their entire cell's identities to avoid imprisonment",
      stakes:
        "Some of them are still alive in the occupation's custody. They believe they were betrayed by someone else",
    },
    {
      secret:
        "Has been documenting occupation atrocities in secret, but for sale to the highest bidder, not for justice",
      stakes: "{faction} would pay well. So would the occupation authority, to suppress it",
    },
    {
      secret:
        "Their position under the occupation exists because they helped legitimise the takeover (a public statement they made in the first week)",
      stakes: "They were told it was just paperwork. They knew it wasn't",
    },
    {
      secret: "Is smuggling people out, but only those who can pay, and the price has been rising",
      stakes: "{npc} can't pay. They've been waiting for weeks. The next group leaves in two days",
      needs: ["other npc"],
    },
    {
      secret: "Knows the occupation commander's real orders (not the stated ones), and those orders include a date",
      stakes: "The date is soon. Telling anyone means explaining how they know",
    },
  ],
  politically_fractured: [
    {
      secret: "Has been playing both powers simultaneously, feeding each the other's plans",
      stakes: "{faction} just sent someone to verify information that won't check out. The meeting is tomorrow",
    },
    {
      secret: "The vote that split the council was not actually close. They falsified the count",
      stakes: "The original tallies still exist somewhere. {npc} was in the room",
      needs: ["other npc"], excludes: ["ruler: lord","ruler: occupier"],
    },
    {
      secret:
        "Has already agreed to support whichever power wins in exchange for a specific appointment they have not disclosed",
      stakes: "They've made this offer to both sides. Both sides believe they have an exclusive commitment",
    },
    {
      secret:
        "Was responsible for the incident that triggered the fracture: an act of deliberate sabotage they've successfully blamed on the other power",
      stakes: "One member of the power they framed knows the truth and has been building a case",
    },
    {
      secret:
        "Knows where the settlement's founding documents are (documents that would legally invalidate the current governing structure entirely)",
      stakes: "They've been sitting on this information for eighteen months, waiting for the right moment",
    },
    {
      secret:
        "Their public neutrality is a cover. They are actively funding one power's operations through a third party",
      stakes:
        "{npc} traced one payment. They came to ask about it. They accepted the explanation. They didn't believe it",
      needs: ["other npc"],
    },
  ],
  indebted: [
    {
      secret:
        "The debt was not authorised by the council. They signed alone under pressure and have been hiding it for two years",
      stakes: "{faction} {power|is|are} about to discover this in the accounts they requested",
      excludes: ["ruler: lord","ruler: occupier"],
      holder: SIGNS_HOLDER, // BAR8 K-PEOPLE (14f): they signed for the town
    },
    {
      secret:
        "Has been making personal side payments to the creditor's representative in exchange for delay notices that look official",
      stakes: "The representative's records will be audited when the contract matures. In three months",
    },
    {
      secret:
        "Knows the debt contains a clause that transfers significant civic assets to the creditor on default (a clause that was buried in the original document)",
      // BAR5-THINGS (LAW 4 "the notary"): {npc} is any other card, never a notary by the record: the stakes name no office
      stakes: "{npc} was in the room when it was signed. They've been avoiding eye contact for six months",
      needs: ["other npc"],
      holder: Object.freeze({ roles: Object.freeze([...SIGNS_HOLDER.roles, 'exchange', 'banker', 'notary', 'scribe', 'clerk', 'lawyer', 'envoy']), category: Object.freeze(['government']), notRoles: NOT_HEAD }), // BAR8 K-PEOPLE (14f): one who read the town's document
    },
    {
      secret:
        "Has been embezzling from civic funds to make personal debt payments, using the same creditor network for both",
      stakes: "The two debts are about to merge in a way that will be impossible to explain separately",
    },
    {
      secret:
        "Sold privileged commercial information to a foreign merchant house to cover an interest payment (information that {faction} considers proprietary)",
      stakes: "The merchant house used the information publicly. The source will be traced",
    },
    {
      secret:
        "The original contract that created the debt was based on projections they knew were false at the time of signing",
      stakes:
        "The creditor's representative has begun asking questions that suggest they've found the original projection documents",
    },
    {
      secret:
        "Has already transferred personal assets out of the settlement to a safe location, anticipating default and the personal liability that follows",
      stakes:
        "{npc} helped with the transfer. They've said nothing. They're waiting to see what they get for their silence",
      needs: ["other npc"],
    },
  ],
  recently_betrayed: [
    {
      secret: "They were the betrayer, not the person the investigation has been pursuing",
      stakes:
        "The evidence against the other person is circumstantial but strong. Letting it proceed is the easiest thing in the world",
    },
    {
      secret: "Knows who did it and has said nothing. The betrayer is someone they owe a significant debt to",
      stakes:
        "The debt is called in if they speak. The settlement suffers if they don't. For six weeks they have kept quiet to save themselves",
    },
    {
      secret:
        "Participated in the original betrayal in a minor capacity and has been helping frame someone else ever since",
      stakes: "{npc} saw them at a meeting they claimed not to attend. {npc} has not yet understood what they saw",
      needs: ["other npc"],
    },
    {
      secret:
        "Has the actual evidence of who committed the betrayal. They found it accidentally and immediately hid it",
      stakes:
        "The evidence also implicates {faction}, which means the fallout would be much larger than anyone currently expects",
    },
    {
      secret:
        "Was approached before the betrayal and said no, but also said nothing to warn anyone, for reasons they still believe were defensible",
      stakes:
        "If the investigation reaches them, the question of what they knew and when will end their career even if they're not charged",
    },
  ],
  infiltrated: [
    {
      secret:
        "Has been meeting with someone whose affiliation they now suspect. They didn't know at the time, and stopping the meetings would confirm they suspect something",
      stakes: "The information passed was minor. Or seemed minor. They're no longer certain",
    },
    {
      secret:
        "Noticed an inconsistency in {npc}'s behaviour three weeks ago and said nothing, deciding it was probably nothing",
      stakes: "It was not nothing. And now they've waited too long to raise it without explaining why they waited",
      needs: ["other npc"],
    },
    {
      secret:
        "Their correspondence has been read (by whom, they don't know), but the evidence is there for anyone paying attention",
      stakes:
        "The correspondence contains something that would end their career if taken out of context. It will be taken out of context",
    },
    {
      secret:
        "Is the infiltrator, placed by an outside interest before the settlement's current leadership took power",
      stakes:
        "Their handler has not made contact in four months. They don't know if that means the operation is over or if something has changed",
    },
    {
      secret:
        "Was recruited by the infiltrating party a year ago and has been passing low-level information, telling themselves it doesn't matter",
      stakes: "They were recently asked for something that does matter. They said yes",
    },
  ],
  plague_onset: [
    {
      secret: "Knows the disease's origin and has been suppressing that information to protect someone they care about",
      stakes: "The outbreak has spread to three more households since they made that decision",
    },
    {
      secret: "Has already been exposed and is symptomatic, presenting publicly as unaffected",
      stakes: "{npc} stands close to them every day. They've said nothing",
      needs: ["other npc"],
    },
    {
      secret:
        "The quarantine order they're enforcing doesn't apply to shipments from a specific merchant they have a financial relationship with",
      stakes: "That merchant's last shipment arrived four days ago",
      needs: ["market"], // R2-CODE-A-7 (step 1 item 4b): a merchant's shipments only where the roster holds a market
    },
    {
      secret:
        "Has been selling access to unquarantined routes for cash. The price goes up as the desperation increases",
      stakes: "Three of the people who paid are now symptomatic. They know where they got through",
    },
    {
      secret:
        "Falsified the initial case count to prevent panic, and now the actual count is far higher than the official record",
      stakes: "{faction} {power|is|are} about to do their own independent count as part of a resource audit",
    },
    {
      secret:
        "Is hoarding medicines that should have been distributed, rationing them for their own use and close associates",
      stakes: "The official stores are now visibly insufficient. Someone will investigate where the gap is",
    },
  ],
  succession_void: [
    {
      secret:
        "Has already committed to supporting a specific claimant in private, while publicly presenting as neutral",
      stakes: "They made the same commitment to the other claimant last week",
    },
    {
      secret:
        "Knows the deceased's actual wishes regarding succession. They were told privately and have chosen not to share them",
      stakes:
        "The wishes favour neither of the current claimants. Telling the truth would be the just thing, and it would throw the succession open again",
    },
    {
      secret:
        "Has a document that would legally resolve the succession, in a direction that would require them to give up their current position",
      stakes: "They've been sitting on it for three weeks. The longer they wait, the harder the explanation",
    },
    {
      secret:
        "Was promised a specific appointment by one claimant in exchange for a public endorsement they have not yet delivered",
      stakes:
        "The claimant is now asking why the endorsement hasn't come. The answer is that the other claimant offered more",
    },
    {
      secret:
        "Has been quietly removing records that would complicate the succession in ways they prefer not to see complicated",
      stakes: "{npc} keeps the settlement's records and has noticed the gaps. They've raised it with {faction}",
      needs: ["other npc"],
    },
  ],
  monster_pressure: [
    {
      secret:
        "The attacks are not random. They sent a party into that territory three weeks ago and provoked something. No one came back. They filed a false report",
      stakes: "The survivors' families believe their people died in an accident. They've been asking questions",
    },
    {
      secret:
        "Has been negotiating with the creature threat on their own authority, and the terms they've offered include access rights the settlement doesn't know they gave",
      stakes: "{npc} intercepted one communication. They don't fully understand what they read",
      needs: ["other npc"],
    },
    {
      secret:
        "The work they authorised six months ago disturbed a nesting site. The attacks started three weeks later",
      stakes: "The connection shows on the maps. Anyone who reads them closely will make it",
      holder: Object.freeze({ roles: Object.freeze([...HEAD_WORDS, 'mine', 'quarry', 'foreman', 'overseer', 'forester', 'builder']), category: Object.freeze(['military']), notRoles: NOT_HEAD }), // BAR8 K-PEOPLE (14f): the works (a pit, a clearing, a perimeter) were theirs to authorise
    },
    {
      secret:
        "Has been selling information about who travels the roads and when to an outside party who claims to be a monster hunter, and may not be",
      stakes: "The last three attacks fell on people travelling on days they had told almost no one about",
    },
    {
      secret:
        "Their private property (inherited land beyond the last fields) is part of the territory being contested. They've been subtly steering the hunting parties away from it",
      stakes: "Two defenders died in an area they should have been sent to protect",
    },
  ],
  insurgency: [
    {
      secret: "Has been quietly forwarding a share of the taxes they collect to the insurgency (as insurance, not conviction)",
      stakes: "If the authority survives, this is treason. If the insurgency wins, it is not enough. They bet on neither side and owe both",
    },
    {
      secret: "Wrote the anonymous manifesto that gave the insurgency its language, and has since publicly condemned it more than once",
      stakes: "{npc} recognised the phrasing. They have said nothing, but they read the condemnation with a strange expression",
      needs: ["other npc"],
    },
    {
      secret: "Is the insurgency's contact inside the council, and has been feeding it exactly the information that keeps the fighting away from their own district",
      stakes: "Three other districts have suffered. Theirs has not. Someone is beginning to notice the pattern",
      needs: ["tier: ≥ town"], excludes: ["ruler: lord","ruler: occupier"],
    },
    {
      secret: "Named people who had nothing to do with the insurgency as its ringleaders, then falsified the reports to record them as insurgents",
      stakes: "The families know their people were innocent. One of them has kept everything",
    },
    {
      secret: "Has already negotiated their own safe passage with the insurgency's leadership in exchange for opening a gate on a night yet to be named",
      stakes: "The night is close. {faction} still {power|believes|believe} this person is loyal",
      needs: ["gate"],
    },
    {
      secret: "Knows the insurgency is being funded from outside the settlement, by a party the authority itself has been quietly dealing with",
      stakes: "Exposing the funding exposes the deal. They have been sitting on both halves for months",
    },
    {
      // [D6 THE UNDERWAYS] the insurgency uses the tunnels — content integration.
      secret: "Has been moving insurgent fighters and sealed messages through the underways (the dug tunnels beneath the settlement), one cellar-mouth at a time",
      stakes: "The warren has no map, but {npc} has walked it. If the authority ever has one drawn, this person's own route through it will give them away",
      needs: ["other npc"],
    },
  ],
  mass_migration: [
    {
      secret: "Has been selling residency papers and gate-passes to newcomers who cannot legally settle, at a price that rises with their desperation",
      stakes: "The register is falsified in a pattern anyone auditing arrivals would find. An audit has been requested",
      needs: ["gate","migration: influx"],
    },
    {
      secret: "Diverted the relief meant for the newcomer camp into a private arrangement, and the shortfall is being blamed on the newcomers themselves",
      stakes: "People in the camp are dying of the shortfall. The blame is holding, for now",
      needs: ["migration: influx"], text: "Diverted the relief meant for the newcomer camp into a private arrangement, and the shortfall is being blamed on the newcomers themselves", // CENSUS-4b: `text` is the line's identity for its exodus twin (drawDeclared :: lineText)
    },
    {
      // CENSUS-4b, THE CHAIR'S RULING (answer 5; R-G): the exodus twin of the relief pair above, the
      // influx pair mirrored. Reached only by resolution (`twinOf`): out of the draw's domain, so no
      // birth moves where the place fills; it serves a refused draw of its original where it empties.
      secret: "Diverted the coin meant to keep the departing families here into a private arrangement, and the shortfall is being blamed on the families who left",
      stakes: "More households go every week for want of it. The blame is holding, for now",
      twinOf: "Diverted the relief meant for the newcomer camp into a private arrangement, and the shortfall is being blamed on the newcomers themselves",
      needs: ["migration: exodus"],
    },
    {
      secret: "Is themselves a newcomer, arrived a decade ago under a false history that the current upheaval is threatening to expose",
      stakes: "The people they would rule against for lying are lying no more than they once did",
    },
    {
      // MERGE-R2 (the chair's ruling 1): A DIRECTION PAIR. F13 retold this slot as the arrival
      // (ODQ §934.101) and W0 kept the exodus line tagged for a departures record; both are kept,
      // each with its own tag and its own needs, and the writer selects by `stress[].direction`
      // (npcGenerator.js's filter). The arrivals line stands first, so an arrivals record's pool is
      // F13's row for row.
      // RUNG2-F13: this secret told an exodus ("those who fled") under the influx the crisis is
      // (ODQ §934.101); it tells the arrival now. Same slot, so no draw moves.
      direction: "arrivals",
      secret: "Has been quietly buying up the houses the newcomers need, through a third party, and letting them at a price that rises with every arrival",
      stakes: "The tenants have begun comparing what they pay. The first one to ask who the third party really is will find this person behind it",
      needs: ["migration: influx"],
    },
    {
      // WIRING-W0 (2026-11-07, R-W7 e): a DEPARTURES secret; drawn only where the record's
      // `stress[].direction` is 'departures' (npcGenerator.js; domain/migrationDirection.js).
      direction: "departures",
      secret: "Has been quietly buying up the emptied properties of those who fled, through a third party, at a fraction of their worth",
      stakes: "Some of the departed intend to return. When they do, they will want their houses back and will ask who bought them so cheaply",
      needs: ["migration: exodus"],
    },
    {
      secret: "Knows the migration was triggered by something upstream (a failed harvest, a war, a purge) that {faction} helped cause and {has} been concealing",
      stakes: "The newcomers carry the proof in their own stories, if anyone here thinks to listen",
      needs: ["migration: influx"],
    },
    {
      secret: "Signed the order closing the settlement to further arrivals, then made a paid exception for one group now already settled inside",
      stakes: "{npc} was turned away the same week. They saw the paid group admitted. They have not forgotten a face",
      needs: ["migration: influx","other npc"],
      holder: Object.freeze({ ...SIGNS_HOLDER, category: Object.freeze(['military']) }), // BAR8 K-PEOPLE (14f): an order of the town's
    },
  ],
  wartime: [
    {
      secret: "Has been under-declaring the settlement's stores to the requisition officers and selling the concealed {food} to both armies",
      stakes: "The next requisition will physically count what the ledgers claim. The ledgers are wrong by a wagon-train",
    },
    {
      secret: "Falsified the conscription rolls to keep their own household's men home, filling the quota with the names of the poor and the friendless",
      stakes: "Several of those men are dead. Their families were told it was an honour",
    },
    {
      secret: "Took a private share of the war contracts that made the settlement rich, routed through a merchant house that does not exist on paper",
      stakes: "The house's accounts exist somewhere. A rival contractor has been looking for exactly this", needs: ["prosperity: ≥ comfortable"], // R2-CODE-A-2 (cold #723): the war made the place rich
    },
    {
      secret: "Knows the war is going worse than the settlement has been told, and has been quietly moving their family and their wealth ahead of the news",
      stakes: "{npc} helped load the last cart. They asked no questions then. They are asking them now",
      needs: ["other npc"],
    },
    {
      secret: "Authorised the seizure of a rival's property as a 'war measure', on evidence they invented",
      stakes: "The rival's heir survived the war the seizure was meant to fund, and has come home with the original documents",
      holder: Object.freeze({ ...SIGNS_HOLDER, category: Object.freeze(['military']) }), // BAR8 K-PEOPLE (14f): a war measure is a command's or an office's
    },
    {
      secret: "Has been feeding the enemy's quartermasters the same false supply figures they feed their own, playing both requisitions for the skim",
      stakes: "When the war ends, both sides will reconcile their books. The discrepancy points one direction",
    },
  ],
  religious_conversion: [
    {
      secret: "Converted publicly to the ascendant faith while still practising the old one in private, and has been informing on other secret adherents to prove their sincerity",
      stakes: "The people they named trusted them. Some are already ruined. One has not yet been named",
    },
    {
      secret: "Holds the deeds and endowments of the old religious institution, which they were meant to transfer, and has been quietly keeping them in the confusion",
      stakes: "Both faiths claim the properties. Only this person knows the documents never actually moved",
      needs: ["institution: temple"],
    },
    {
      secret: "Engineered the 'miracle' that tipped the settlement toward the new faith, and knows exactly how it was done",
      stakes: "The apparatus still exists, hidden. Anyone who found it could prove the miracle a fake, and every career built on the conversion would fall with it",
    },
    {
      secret: "Was a senior figure in the old faith and surrendered its secrets (its finances, its sanctuary lists, its private sins) to the new one to secure a place",
      stakes: "The sanctuary lists named people now being hunted. {npc} was on a list this person handed over",
      needs: ["other npc"],
    },
    {
      secret: "Has been forging records to erase the old faith's marriages, oaths, and legitimacies, retroactively unmaking inheritances and alliances",
      stakes: "One of the unmade legitimacies belongs to a family with the means to check the originals",
    },
    {
      secret: "Knows the conversion was arranged for reasons that had nothing to do with faith (a debt, a marriage, a foreign hand) and holds the correspondence that proves it",
      stakes: "{faction} would pay to bury it. The other faith would pay more to reveal it",
    },
  ],
  slave_revolt: [
    {
      secret: "Has been in secret contact with the revolt's leadership, brokering terms the governing power has refused to authorise",
      stakes: "If the negotiation is discovered they hang as a traitor; if it fails the settlement burns. They have told no one",
    },
    {
      secret: "Owned a share in the slaves worked here and has been destroying the records of exactly whom they owned before those records can be turned against them",
      stakes: "{npc} kept a copy. They have not yet decided what to do with it",
      needs: ["market","other npc"],
    },
    {
      secret: "Freed and armed a group of the enslaved themselves, quietly, before the revolt began, for reasons they have not disclosed and cannot now defend",
      stakes: "Those they armed are among the revolt's leaders. If it is known who gave them steel, the answer implicates this person entirely",
    },
    {
      secret: "Knows the revolt began because of a specific atrocity the authorities ordered and then denied",
      stakes: "The order exists in writing. This person filed it. They have been trying to make it disappear for six days",
      holder: Object.freeze({ roles: Object.freeze([...HEAD_WORDS, 'scribe', 'clerk']), category: Object.freeze(['government', 'military']), notRoles: NOT_HEAD }), // BAR8 K-PEOPLE (14f): "This person filed it": an office's
    },
    {
      secret: "Has already arranged to flee with their wealth the moment the revolt breaks through, abandoning the defence they are publicly organising",
      stakes: "Those holding out are doing so partly on faith in this person's leadership. That faith is misplaced",
    },
    {
      secret: "Is protecting one specific enslaved person for private reasons, at the cost of intelligence that would help contain the revolt",
      stakes: "The person they are protecting is close to the revolt's leadership. The connection would ruin them if it were traced",
    },
    {
      // [D6 THE UNDERWAYS] the revolt uses the tunnels — content integration.
      secret: "Has been running the enslaved out through the underways for weeks before the revolt broke, using smugglers' tunnels no census ever recorded",
      stakes: "Those they moved are now among the revolt's fighters, and the tunnel-keepers know exactly who paid for the passage",
    },
  ],
};

/** @param {readonly string[]} words @returns {RegExp} whole words, lower case (the very rare rows' own test) */
const crisisHolderWords = (words) => new RegExp(`(?:^|[^a-z'-])(?:${words.map((w) => w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?:$|[^a-z'-])`);
/**
 * BAR8 K-PEOPLE (LAW 14 rule 14f; ruling BR14; vetoable by the owner): A CRISIS ROW'S HOLDER TEST (`data/stressInstitutionEffects.js`,
 * `holder`), read against the card as the record keeps it at the deal: its role, category and house (its seats are not yet
 * landed). The keys are the very rare rows' own (`data/rareSecrets.js :: HOLDER_KEYS`), the ones the crisis rows use:
 * `roles` / `category` (either answers), `notRoles`, `notCategory`, `notHouses`, `keepsHouse`. No holder admits every card.
 * @param {unknown} holder @param {unknown} card @returns {boolean}
 */
export function crisisHolderAdmits(holder, card) {
  if (!holder || typeof holder !== 'object') return true;
  const h = /** @type {{ roles?: string[], category?: string[], notRoles?: string[], notCategory?: string[], notHouses?: string[], keepsHouse?: boolean }} */ (holder);
  const c = /** @type {{ role?: unknown, category?: unknown, institution?: { kind?: unknown, key?: unknown } }} */ (card && typeof card === 'object' ? card : {});
  if (h.keepsHouse && c.institution?.kind !== 'house') return false;
  const role = ` ${String(cultureTrueFaceOfRole(c) ?? '').toLowerCase()} `; // CULTURE-TRUE 127 (U3 (i), the thirteenth chair's 127-3): the FACE KEY, never the face's printed words (a reeve printed "the overseer" still holds the reeve's office)
  const category = String(c.category ?? '').toLowerCase();
  if (h.roles || h.category) {
    const byRole = !!h.roles && crisisHolderWords(h.roles).test(role);
    const byCategory = !!h.category && h.category.includes(category);
    if (!byRole && !byCategory) return false;
  }
  if (h.notRoles && crisisHolderWords(h.notRoles).test(role)) return false;
  if (h.notCategory && h.notCategory.includes(category)) return false;
  if (h.notHouses && crisisHolderWords(h.notHouses).test(` ${String(c.institution?.key ?? '').toLowerCase()} `)) return false;
  return true;
}
import { cultureTrueFaceOfRole } from './holderTitleForms.js'; // CULTURE-TRUE 127 (U3 (i)): 127's face key only (today's answers kept), a zero-import leaf
