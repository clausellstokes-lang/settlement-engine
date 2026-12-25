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
      secret: "Has been negotiating surrender terms with the besieging force without telling the council",
      stakes: "It is treason, and the defenders would kill them on the spot if they knew",
      excludes: ["ruler: lord","ruler: occupier"],
      holder: Object.freeze({ ...COMMAND_HOLDER, roles: Object.freeze([...COMMAND_HOLDER.roles, 'envoy']) }), // BAR8 K-PEOPLE (14f): terms of surrender are a command's or an envoy's
    },
    {
      secret: "Eats from private food stores while enforcing the rationing order on everyone else",
      stakes: "Two of the people enforcing the rationing know about the stores; they've been paid to look the other way",
    },
    {
      // BAR5-THINGS (LAW 4 "the weeks"; REVIEW-BAR-5 C2000): the secret counts no weeks the siege's own age may deny ("The
      // siege has entered its second week", narrativeText.js); it dates the betrayal by the siege itself
      secret: "Passed information about the settlement's water supply to someone in the besieging camp in the first days of the siege",
      stakes: "People have died because of it",
      needs: ["crisis: under_siege"], // BAR5-THINGS: the besieging camp is the siege's: declared
    },
    {
      secret: "Knows the barricade across the main approach is weak and has told no one",
      stakes: "If they tell the council, they must say why they kept quiet for two weeks",
      excludes: ["ruler: lord","ruler: occupier"],
    },
    {
      secret: "Has already made personal arrangements to leave before the final assault. Their family is packed and waiting for the first gap in the lines",
      stakes: "{npc} saw them packing the cart. They don't know what {npc} understood",
      needs: ["other npc"],
    },
    {
      secret: "The supplies they declared destroyed in a fire are hidden, and only they know where",
      stakes: "People are starving. The supplies could last another month",
      needs: ["starving"],
      holder: Object.freeze({ keepsHouse: true }), // BAR8 K-PEOPLE (14f): the supplies are their own house's (`.supplies`: not a command)
    },
    {
      secret: "Is in contact with the besieging commander, a former colleague",
      stakes:
        "They are using it to buy time, but the council would call it spying",
      excludes: ["ruler: lord","ruler: occupier"],
    },
    {
      secret: "Authorized an illegal sortie that failed. Five people died and no record was kept",
      stakes: "{npc} survived it and has been drinking heavily ever since",
      needs: ["other npc"],
      holder: COMMAND_HOLDER, // BAR8 K-PEOPLE (14f, C6865): a sortie is a command's
    },
    {
      secret: "Has been skimming from the {food} reserves to pay a personal debt that predates the siege",
      stakes:
        "The shortage will show when the stores are counted. They hope to be dead by then",
    },
  ],
  famine: [
    {
      secret: "Has a hidden cache of {food} that could feed the settlement for two more weeks",
      stakes: "{faction} {power|suspects|suspect} it. They've been watching the property",
    },
    {
      secret:
        "Sold off the settlement's emergency stores three months ago and reported them destroyed in a flood",
      stakes: "The flood was real, but the reserves were already gone. One date is missing from the paperwork",
      holder: Object.freeze({ roles: Object.freeze([...HEAD_WORDS, 'granary', 'granaries', 'warehouse', 'quartermaster']), notRoles: NOT_HEAD }), // BAR8 K-PEOPLE (14f): the settlement's stores are its head's or their keeper's
    },
    {
      secret:
        "Has been sending false harvest figures to the regional authority, so that no aid comes to bring prices down",
      stakes: "People have died. The regional inspector arrives in six days",
    },
    {
      secret: "Knows who is hoarding and has agreed to give the name, for a price",
      stakes: "Both the hoarder and {faction} would move against them if either found out",
    },
    {
      secret:
        "Their family has eaten normally all through the famine, from a private source they will not name",
      stakes: "{npc} asked about it once and was told to forget it",
      needs: ["other npc"],
    },
    {
      secret:
        "Helped cause the original shortfall that triggered the famine, believing it would only last a week",
      stakes: "It has lasted six, and they can neither undo it nor admit it",
    },
    {
      secret:
        "Is receiving {food} shipments through a covert route and selling them at triple the official price after dark",
      stakes: "Three people knew. One of them is dead, and the other two don't know about each other",
      excludes: ["crisis: under_siege"], text: "Is receiving {food} shipments through a covert route and selling them at triple the official price after dark", // BAR3-PLACES (H1, 2026-11-15): under a siege the slot takes the twin below
    },
    {
      // BAR3-PLACES (H1): the siege twin of the covert route, reached only by resolution (`twinOf`): no draw moves. SIEGE 1: it comes in by night.
      secret: "Is having {food} brought in past the besiegers by night, and is selling it at triple the official price after dark",
      stakes: "Three people knew. One of them is dead, and the other two don't know about each other",
      twinOf: "Is receiving {food} shipments through a covert route and selling them at triple the official price after dark",
      needs: ["crisis: under_siege"],
    },
    {
      secret:
        "Has documentation proving the famine was made worse by decisions taken by {faction}, and has been paid to lose it", // BAR3-PLACES (H1, 2026-11-15): no export claimed (the failed food may be one the town never sold)
      stakes: "The same proof is also written down elsewhere",
    },
  ],
  occupied: [
    {
      secret: "Has been feeding information to the occupation authority since the first week, of their own free will",
      stakes: "{npc} is part of the resistance and trusts them completely",
      needs: ["other npc"],
    },
    {
      secret:
        "Gave the occupation commander three names in a private arrangement that keeps them and their family safe",
      stakes: "Those three people don't know why they were arrested",
    },
    {
      secret:
        "Was in the original resistance, and surrendered the names of their whole cell to escape imprisonment",
      stakes:
        "Some of them are still alive in the occupation's custody. They believe they were betrayed by someone else",
    },
    {
      secret:
        "Keeps a secret record of occupation atrocities, to sell to the highest bidder",
      stakes: "{faction} would pay well. So would the occupation authority, to suppress it",
    },
    {
      secret:
        "Owes their position under the occupation to a public statement in the first week that helped legitimize the takeover",
      stakes: "They were told it was just paperwork. They knew it wasn't",
    },
    {
      secret: "Is smuggling people out, but only those who can pay, and the price has been rising",
      stakes: "{npc} has been waiting for weeks and cannot pay. The next group leaves in two days",
      needs: ["other npc"],
    },
    {
      secret: "Knows the occupation commander's real orders, which include a date",
      stakes: "The date is soon, and whoever they warned would ask how they know",
    },
  ],
  politically_fractured: [
    {
      secret: "Has been feeding each of the two powers the other's plans",
      stakes: "{faction} sent someone to check one of these reports, and it is false. The meeting is tomorrow",
    },
    {
      secret: "The vote that split the council was not actually close. They falsified the count",
      stakes: "The original tallies still exist somewhere. {npc} was in the room",
      needs: ["other npc"], excludes: ["ruler: lord","ruler: occupier"],
    },
    {
      secret:
        "Has agreed to support whichever power wins, in exchange for an appointment they have told nobody about",
      stakes: "Each side thinks it is the only one they promised",
    },
    {
      secret:
        "Caused the fracture by an act of sabotage, and got the other power blamed for it",
      stakes: "One member of the power they framed knows the truth and has been building a case",
    },
    {
      secret:
        "Knows where the settlement's founding documents are, and that by them the present government has no right to rule",
      stakes: "They have said nothing for eighteen months, waiting for the right moment",
    },
    {
      secret:
        "Claims to be neutral, but funds one of the powers through a third party",
      stakes:
        "{npc} traced one payment and came to ask. They accepted the explanation without believing it",
      needs: ["other npc"],
    },
  ],
  indebted: [
    {
      secret:
        "The debt was not authorized by the council. They signed alone under pressure and have been hiding it for two years",
      stakes: "{faction} {power|is|are} about to discover this in the accounts they requested",
      excludes: ["ruler: lord","ruler: occupier"],
      holder: SIGNS_HOLDER, // BAR8 K-PEOPLE (14f): they signed for the town
    },
    {
      secret:
        "Makes side payments to the creditor's representative, who sends official-looking notices of delay in return",
      stakes: "The representative's records will be audited in three months, when the contract matures",
    },
    {
      secret:
        "Knows of a clause, buried in the original document, that gives the creditor much of the settlement's property on default",
      // BAR5-THINGS (LAW 4 "the notary"): {npc} is any other card, never a notary by the record: the stakes name no office
      stakes: "{npc} was in the room when it was signed, and has not met their eye for six months",
      needs: ["other npc"],
      holder: Object.freeze({ roles: Object.freeze([...SIGNS_HOLDER.roles, 'exchange', 'banker', 'notary', 'scribe', 'clerk', 'lawyer', 'envoy']), category: Object.freeze(['government']), notRoles: NOT_HEAD }), // BAR8 K-PEOPLE (14f): one who read the town's document
    },
    {
      secret:
        "Has been embezzling civic funds to pay a debt of their own, owed to the same creditors",
      stakes: "The two debts are about to be made into one, which they could never explain",
    },
    {
      secret:
        "Sold commercial information that {faction} considers confidential to a foreign merchant house, to cover an interest payment",
      stakes: "The merchant house used the information publicly. The source will be traced",
    },
    {
      secret:
        "Knew, at the signing, that the original contract for the debt rested on false figures",
      stakes:
        "The creditor's representative has begun asking questions, as if they had found the papers behind the figures",
    },
    {
      secret:
        "Has moved their own wealth to safety outside the settlement, expecting a default they will have to answer for",
      stakes:
        "{npc} helped with the move, and is waiting to see what they get for their silence",
      needs: ["other npc"],
    },
  ],
  recently_betrayed: [
    {
      secret: "Is the betrayer, while the investigation goes after someone else",
      stakes:
        "The evidence against that person is circumstantial but strong. All they have to do is keep quiet",
    },
    {
      secret: "Knows who the betrayer is and has said nothing, being deep in that person's debt",
      stakes:
        "The debt will be called in if they speak. They have kept quiet for six weeks, and the settlement has suffered for it",
    },
    {
      secret:
        "Had a small part in the original betrayal, and has helped to frame someone else ever since",
      stakes: "{npc} saw them at a meeting they claimed not to attend. {npc} has not yet understood what they saw",
      needs: ["other npc"],
    },
    {
      secret:
        "Stumbled on evidence of who committed the betrayal, and hid it at once",
      stakes:
        "It also implicates {faction}, so the scandal would be far bigger than anyone expects",
    },
    {
      secret:
        "Was approached before the betrayal, said no, and warned nobody. They still think they had good reason",
      stakes:
        "If the investigation reaches them, their career is over, even if they are never charged",
    },
  ],
  infiltrated: [
    {
      secret:
        "Has been meeting someone whose loyalties they now suspect, and cannot stop without showing it",
      stakes: "What they passed on seemed minor at the time. They are no longer certain",
    },
    {
      secret:
        "Saw {npc} behaving oddly three weeks ago, decided it was probably nothing, and told nobody",
      stakes: "They were wrong, and if they raise it now they must explain why they waited",
      needs: ["other npc"],
    },
    {
      secret:
        "Someone has been reading their letters, and left evidence of it. They do not know who",
      stakes:
        "A line in one of the letters, taken out of context, would end their career",
    },
    {
      secret:
        "Is the infiltrator, placed here by outsiders before the settlement's present leaders took power",
      stakes:
        "Their handler has not been in touch for four months. They do not know whether the work is over",
    },
    {
      secret:
        "Was recruited by the infiltrating party a year ago and has been passing low-level information, telling themselves it doesn't matter",
      stakes: "They were recently asked for something that does matter, and they agreed",
    },
  ],
  plague_onset: [
    {
      secret: "Knows the disease's origin and has been suppressing that information to protect someone they care about",
      stakes: "The outbreak has spread to three more households since they made that decision",
    },
    {
      secret: "Has caught the disease and is hiding the signs",
      stakes: "They stand close to {npc} every day and have said nothing",
      needs: ["other npc"],
    },
    {
      secret:
        "Enforces the quarantine order, but lets through the shipments of a merchant they do business with",
      stakes: "That merchant's last shipment arrived four days ago",
      needs: ["market"], // R2-CODE-A-7 (step 1 item 4b): a merchant's shipments only where the roster holds a market
    },
    {
      secret:
        "Has been selling ways round the quarantine for cash, and puts the price up as people grow desperate",
      stakes: "Three of the people who paid are now sick. They know where they got through",
    },
    {
      secret:
        "Falsified the first count of the sick to prevent a panic. The real number is now far higher",
      stakes: "{faction} {power|is|are} about to make their own count of the sick, along with the stores",
    },
    {
      secret:
        "Is hoarding medicines that should have been given out, and keeps them for their own circle",
      stakes: "The official stores are plainly too low, and someone will ask where the rest went",
    },
  ],
  succession_void: [
    {
      secret:
        "Has promised one claimant their support in private, and tells everyone else they are neutral",
      stakes: "They promised the other claimant the same last week",
    },
    {
      secret:
        "Was told privately what the deceased wanted for the succession, and has kept it quiet",
      stakes:
        "It favours neither claimant, and telling it would throw the succession open again",
    },
    {
      secret:
        "Has a document that would settle the succession in law, but would cost them their own position",
      stakes: "They have had it for three weeks. It will be hard to explain now",
    },
    {
      secret:
        "Was promised an appointment by one claimant for speaking up for them in public, and has not yet done so",
      stakes:
        "The claimant has begun to ask why. The other claimant offered more",
    },
    {
      secret:
        "Has been removing records that would complicate the succession they want",
      stakes: "{npc} keeps the settlement's records and has noticed the gaps. They've raised it with {faction}",
      needs: ["other npc"],
    },
  ],
  monster_pressure: [
    {
      secret:
        "Sent out the party that provoked the attacks three weeks ago. No one came back, and they filed a false report",
      stakes: "The families believe it was an accident, but they have been asking questions",
    },
    {
      secret:
        "Has been negotiating with the creatures on their own authority, and has offered them rights of way the settlement knows nothing about",
      stakes: "{npc} intercepted one of the messages and has not fully understood it",
      needs: ["other npc"],
    },
    {
      secret:
        "The work they authorized six months ago disturbed a nesting site. The attacks started three weeks later",
      stakes: "The connection shows on the maps. Anyone who reads them closely will make it",
      holder: Object.freeze({ roles: Object.freeze([...HEAD_WORDS, 'mine', 'quarry', 'foreman', 'overseer', 'forester', 'builder']), category: Object.freeze(['military']), notRoles: NOT_HEAD }), // BAR8 K-PEOPLE (14f): the works (a pit, a clearing, a perimeter) were theirs to authorise
    },
    {
      secret:
        "Has been selling information about who travels the roads and when, to someone who claims to be a monster hunter",
      stakes: "The last three attacks fell on people travelling on days they had told almost no one about",
    },
    {
      secret:
        "Has inherited land beyond the last fields, inside the contested territory, and steers the hunting parties away from it",
      stakes: "Two defenders have died where a hunting party should have been sent",
    },
  ],
  insurgency: [
    {
      secret: "Has been passing a share of the taxes they collect to the insurgency, in case it wins",
      stakes: "If the authority survives, this is treason. If the insurgency wins, it may still not be enough",
    },
    {
      secret: "Wrote the anonymous manifesto that gave the insurgency its language, and has since publicly condemned it more than once",
      stakes: "{npc} recognized the phrasing, and has said nothing about it",
      needs: ["other npc"],
    },
    {
      secret: "Is the insurgency's contact inside the council, and has been feeding it exactly the information that keeps the fighting away from their own district",
      stakes: "Three other districts have suffered and theirs has not. Someone has begun to notice",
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
      secret: "Knows the insurgency's money comes from outside the settlement, from someone the authority also deals with",
      stakes: "They cannot report it without exposing the authority too, and have kept quiet for months",
    },
    {
      // [D6 THE UNDERWAYS] the insurgency uses the tunnels — content integration.
      secret: "Has been moving fighters and sealed messages for the insurgency through the underways, the tunnels dug beneath the settlement, from cellar to cellar",
      stakes: "There is no map of the tunnels, but {npc} has walked them. If the authority ever has one drawn, this person's route will give them away",
      needs: ["other npc"],
    },
  ],
  mass_migration: [
    {
      secret: "Has been selling residency papers and gate-passes to newcomers who cannot legally settle, and charges the desperate more",
      stakes: "Set against the arrivals, the register is plainly false. An audit has been asked for",
      needs: ["gate","migration: influx"],
    },
    {
      secret: "Diverted the relief meant for the newcomer camp into a private arrangement, and the shortfall is being blamed on the newcomers themselves",
      stakes: "People in the camp are dying for want of it, and so far the lie is believed",
      needs: ["migration: influx"], text: "Diverted the relief meant for the newcomer camp into a private arrangement, and the shortfall is being blamed on the newcomers themselves", // CENSUS-4b: `text` is the line's identity for its exodus twin (drawDeclared :: lineText)
    },
    {
      // CENSUS-4b, THE CHAIR'S RULING (answer 5; R-G): the exodus twin of the relief pair above, the
      // influx pair mirrored. Reached only by resolution (`twinOf`): out of the draw's domain, so no
      // birth moves where the place fills; it serves a refused draw of its original where it empties.
      secret: "Diverted the coin meant to keep the departing families here into a private arrangement, and the shortfall is being blamed on the families who left",
      stakes: "More households go every week for want of it, and so far the lie is believed",
      twinOf: "Diverted the relief meant for the newcomer camp into a private arrangement, and the shortfall is being blamed on the newcomers themselves",
      needs: ["migration: exodus"],
    },
    {
      secret: "Is themselves a newcomer, arrived a decade ago under a false history that the current upheaval is threatening to expose",
      stakes: "They would turn others away for the same kind of lie",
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
      secret: "Has been buying up the houses the newcomers need, through a third party, and raises the rent with every arrival",
      stakes: "The tenants have begun comparing what they pay, and one of them will ask who the landlord is",
      needs: ["migration: influx"],
    },
    {
      // WIRING-W0 (2026-11-07, R-W7 e): a DEPARTURES secret; drawn only where the record's
      // `stress[].direction` is 'departures' (npcGenerator.js; domain/migrationDirection.js).
      direction: "departures",
      secret: "Has been buying up the houses of those who fled, through a third party, at a fraction of their worth",
      stakes: "Some of those who left mean to return, and will ask who bought their houses so cheaply",
      needs: ["migration: exodus"],
    },
    {
      secret: "Knows that {faction} helped cause the trouble the newcomers are fleeing, and {has} been concealing it",
      stakes: "The newcomers could prove it, but nobody here has asked them",
      needs: ["migration: influx"],
    },
    {
      secret: "Signed the order that closed the settlement to new arrivals, then let one group in for money",
      stakes: "{npc} was turned away the same week, saw the others let in, and remembers their faces",
      needs: ["migration: influx","other npc"],
      holder: Object.freeze({ ...SIGNS_HOLDER, category: Object.freeze(['military']) }), // BAR8 K-PEOPLE (14f): an order of the town's
    },
  ],
  wartime: [
    {
      secret: "Has been under-declaring the settlement's stores to the requisition officers and selling the concealed {food} to both armies",
      stakes: "At the next requisition the stores will be counted by hand. The ledgers are wrong by a wagon-train",
    },
    {
      secret: "Falsified the conscription rolls to keep the men of their household at home, and sent poor and friendless men instead",
      stakes: "Several of those men are dead. Their families were told it was an honour",
    },
    {
      secret: "Took a private share of the war contracts that made the settlement rich, through a merchant house that exists only on paper",
      stakes: "The house's accounts are kept somewhere, and a rival contractor is looking for them", needs: ["prosperity: ≥ comfortable"], // R2-CODE-A-2 (cold #723): the war made the place rich
    },
    {
      secret: "Knows the war is going worse than people here have been told, and has been moving their family and their wealth out ahead of the news",
      stakes: "{npc} helped load the last cart without asking why, and has now begun to ask",
      needs: ["other npc"],
    },
    {
      secret: "Authorized the seizure of a rival's property as a 'war measure', on evidence they invented",
      stakes: "The rival's heir has come home from the war with the original documents",
      holder: Object.freeze({ ...SIGNS_HOLDER, category: Object.freeze(['military']) }), // BAR8 K-PEOPLE (14f): a war measure is a command's or an office's
    },
    {
      secret: "Has been feeding the enemy's quartermasters and their own the same false figures, and skimming from both requisitions",
      stakes: "After the war both sides will compare books, and the difference will lead to this person",
    },
  ],
  religious_conversion: [
    {
      secret: "Converted to the new faith in public, still keeps the old one in private, and informs on others like them to look sincere",
      stakes: "They named people who trusted them, and some are already ruined. One more is still to be named",
    },
    {
      secret: "Was meant to hand over the deeds and endowments of the old religious institution, and has kept them in the confusion",
      stakes: "Both faiths claim the property, and nobody else knows the deeds never changed hands",
      needs: ["institution: temple"],
    },
    {
      secret: "Staged the 'miracle' that turned the settlement towards the new faith, and has hidden the evidence",
      stakes: "The apparatus still exists. Anyone who found it could prove the miracle a fake and end every career built on the conversion",
    },
    {
      secret: "Was a senior figure in the old faith, and surrendered its accounts, its sanctuary lists and its private sins to the new one for a place in it",
      stakes: "The sanctuary lists named people now being hunted. {npc} was on a list this person handed over",
      needs: ["other npc"],
    },
    {
      secret: "Has been forging records to strike out the old faith's marriages, oaths and births, with their inheritances and alliances",
      stakes: "One of the families struck out has the means to check the originals",
    },
    {
      secret: "Knows the conversion was arranged over a debt and a marriage, with a foreign hand in it, and holds the letters that prove it",
      stakes: "{faction} would pay to bury it. The other faith would pay more to reveal it",
    },
  ],
  slave_revolt: [
    {
      secret: "Has been in secret contact with the revolt's leadership, brokering terms the governing power has refused to authorize",
      stakes: "They have told no one. If it comes out, they will hang as a traitor",
    },
    {
      secret: "Owned a share in the slaves worked here, and has been destroying the records of whom they owned",
      stakes: "{npc} kept a copy. They have not yet decided what to do with it",
      needs: ["market","other npc"],
    },
    {
      secret: "Freed and armed a group of the enslaved before the revolt began, and will not say why",
      stakes: "Some of that group now lead the revolt, and could say who armed them",
    },
    {
      secret: "Knows the revolt began with an atrocity the authorities ordered and then denied",
      stakes: "This person filed the written order, and has been trying for six days to make it disappear",
      holder: Object.freeze({ roles: Object.freeze([...HEAD_WORDS, 'scribe', 'clerk']), category: Object.freeze(['government', 'military']), notRoles: NOT_HEAD }), // BAR8 K-PEOPLE (14f): "This person filed it": an office's
    },
    {
      secret: "Has arranged to flee with their wealth as soon as the revolt breaks through, and to abandon the defence they organize in public",
      stakes: "Those holding out do so partly because they trust this person to lead them",
    },
    {
      secret: "Is protecting one of the enslaved for private reasons, and holds back news that would help to contain the revolt",
      stakes: "The person they are protecting is close to the revolt's leadership. The connection would ruin them if it were traced",
    },
    {
      // [D6 THE UNDERWAYS] the revolt uses the tunnels — content integration.
      secret: "Was taking the enslaved out through the underways for weeks before the revolt broke, by smugglers' tunnels that are on no record",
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
