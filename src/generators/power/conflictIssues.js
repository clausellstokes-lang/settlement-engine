/**
 * power/conflictIssues.js — THE QUARRELS' ISSUES, EACH WITH ITS CAST (COHERENCE-QUARREL,
 * 2026-11-11; the chair's charter `docs/chair/2026-11-11/CHARTERS-COHERENCE-2026-11-11.md` §3).
 *
 * THE DEFECT (class III). An issue was drawn without regard to who the two powers are: on 360
 * settlements, "Military conscription of guild apprentices" stood between a Town Council and the
 * Landed Gentry, with no guild and no soldier among the parties, in 90 of its 102 uses.
 *
 * THE CAST. Every issue declares the kinds of power it needs among its two parties. `cast` is a
 * list of SLOTS; each slot is the kinds that may fill it, and each slot is filled by a different
 * party. An empty cast is any two powers. A power's kinds are read off its own row
 * (`kindsOfPower`): its category, `governing` for the ruling power, and `council` for a power
 * whose name says it sits as one.
 *
 * `touches` names the kinds of power an issue reaches that need not be a party (the craft guilds,
 * in a conscription quarrel). `needs` is the pool census's declaration (`drawDeclared`): a thing
 * the town must have for the line to stand.
 *
 * DATA ONLY, apart from the two pure readers at the foot.
 */

/** The kinds a cast may name: the power categories, and two read off the row. */
export const CAST_KINDS = Object.freeze([
  'government', 'economy', 'religious', 'military', 'noble', 'magic', 'criminal', 'other',
  'governing', 'council',
]);

/** Who rules, or who could: the ruling power, a government power, or a council. */
const RULE = Object.freeze(['governing', 'government', 'council']);

/**
 * @typedef {object} ConflictIssue
 * @property {string} id the issue's stable id in the draw's ledger (its text, or the text it was first written with)
 * @property {string} issue the issue, as the record stores it
 * @property {string} stakes what is at stake, as the record stores it
 * @property {string | null} flag a stress flag the issue waits on, or none
 * @property {'magic' | 'water_trade'} [requires] a world law the issue waits on
 * @property {ReadonlyArray<ReadonlyArray<string>>} cast the slots its two parties must fill
 * @property {ReadonlyArray<string>} [touches] kinds of power it reaches that need not be a party
 * @property {RegExp} [touchesFirst] among the touched powers, the names it reaches first (apprentices are the crafts')
 * @property {ReadonlyArray<string>} [needs] things the town must have (the pool census's atoms)
 * @property {ReadonlyArray<string>} [excludes] what the town must not be in (the same atoms): a quarrel over what comes and goes is not drawn where nothing does
 * @property {ReadonlyArray<string | ConflictHook>} [hooks] the issue's own plot hooks (one is drawn per quarrel)
 */

/**
 * A declared hook (BAR2-PEOPLE, PP10): a line that moves something by road or water `excludes` the siege, and its twin
 * (`twinOf` its text, `crisis` the siege) says the same quarrel with nothing moving; the twin is reached only by
 * resolution, so no draw moves (drawDeclared.js).
 * @typedef {{ text: string, needs?: ReadonlyArray<string>, excludes?: ReadonlyArray<string>, crisis?: ReadonlyArray<string>, twinOf?: string }} ConflictHook
 */
/** UNDER A SIEGE nothing comes in or goes out by road, gate or water (the chair's law), but what is smuggled by night (SIEGE 1). */
const NOT_UNDER_SIEGE = Object.freeze(['crisis: under_siege']);
/** @param {string} text @param {string} twin @returns {ConflictHook[]} the line refused under a siege, and its siege twin */
const bySiege = (text, twin) => [Object.freeze({ text, excludes: NOT_UNDER_SIEGE }), Object.freeze({ text: twin, twinOf: text, crisis: Object.freeze(['under_siege']) })];

/** @type {ReadonlyArray<ConflictIssue>} the issues every town may draw */
export const BASE_ISSUES = Object.freeze(/** @type {Array<Omit<ConflictIssue, 'id'>>} */ ([
  // ── the issues the town has always drawn ──────────────────────────────────────────────
  { issue: 'Control of the market licensing process', stakes: 'Commercial supremacy', flag: null, cast: [['economy', ...RULE]], needs: ['market'], hooks: [
    'A stallholder who lost a licence last month wants to know who was paid to take it.',
    'Two licences have been granted for the same pitch, and both holders mean to set up on market day.',
  ] },
  { issue: 'Jurisdiction over a disputed arrest', stakes: 'Institutional authority', flag: 'stateCrime', cast: [['military', ...RULE]], hooks: [
    'The prisoner has not been charged by either side, and the family wants someone to find out where he is held.',
    'Each side has a written order for the same man, and the orders contradict each other.',
  ] },
  { issue: 'Church land claims on guild property', stakes: 'Institutional power', flag: 'theocraticEconomy', cast: [['religious'], ['economy']], needs: ['guild'], hooks: [
    'An old deed has turned up that would settle the claim, and someone is offering to sell it to the highest bidder.',
    'Workmen sent by one side to fence the land were turned away by the other at dawn.',
  ] },
  { issue: 'Arcane research permit regulations', stakes: 'Magical autonomy', flag: 'heresySuppression', requires: 'magic', cast: [['magic']], hooks: [
    'A permit was refused, and the work went on anyway in a cellar nobody admits to owning.',
    'Someone wants proof that the inspector who refuses the permits is being paid to refuse them.',
  ] },
  { issue: 'Control of the dock taxation authority', stakes: 'Port revenue', flag: null, requires: 'water_trade', cast: [['economy', ...RULE]], needs: ['docks'], hooks: [
    // BAR2-PEOPLE (PP10): under a siege no boat comes to the quay; the twin keeps the quarrel over the duty
    ...bySiege('A boat has been held at the quay for three days because two collectors both demand the duty.',
      'A boat has lain at the quay since the water closed, and two collectors both demand the duty on its cargo.'),
    'The tax books for last season are missing, and each side says the other took them.',
  ] },
  { issue: 'Military conscription of guild apprentices', stakes: 'Labour control', flag: null, cast: [['military', 'governing']], touches: ['economy'], touchesFirst: /\bcraft/i, needs: ['guild'], hooks: [
    'An apprentice named on the list has gone into hiding, and his master is being questioned.',
    'A master craftsman will pay well to have his best apprentice struck from the list.',
    'The list was drawn up overnight, and some of the names on it belong to boys who are not apprentices at all.',
  ] },
  { issue: "Access to the criminal network's intelligence", stakes: 'Operational advantage', flag: 'merchantCriminalBlur', cast: [], touches: ['criminal'], hooks: [
    'A go-between who carries word from the criminal network has stopped turning up, and both sides think the other has him.',
    'Someone is selling the same piece of news to both sides, and it cannot be true for both.',
  ] },
  { issue: 'Succession to a council seat', stakes: 'Political influence', flag: null, cast: [['council']], hooks: [
    'The vote on the empty seat is in four days, and two of the voters have not been seen since the last meeting.',
    'A will left by the last holder of the seat names an heir that neither side will accept.',
    'Someone has offered to swing the vote, and wants payment before the count.',
  ] },
  { issue: 'A mercenary contract being disputed by both parties', stakes: 'Military contract rights', flag: 'merchantArmy', cast: [['military', 'economy']], needs: ['mercenary'], hooks: [
    'The company has not been paid, and its captain has given both sides a week.',
    'Two copies of the contract exist, and the terms on them are not the same.',
  ] },
  { issue: 'Control of a key trade route checkpoint', stakes: 'Economic leverage', flag: null, cast: [['economy', 'military', 'noble', ...RULE]], hooks: [
    // BAR2-PEOPLE (PP10, the chair's ruling of 2026-11-15): under a siege nothing moves by road; the twins keep the quarrel
    ...bySiege('Carters are waiting at the post because two sets of men each claim the right to collect the toll.',
      'The toll post has stood idle since the road closed, and two sets of men each claim the right to collect when it opens.'),
    ...bySiege('A wagon was waved through without paying, and each side says the other let it go.',
      'A wagon was waved through without paying in the last days before the road closed, and each side says the other let it go.'),
    'The post burned down last week, and both sides want it rebuilt by their own people.',
  ] },

  // ── the issues any two powers can quarrel over ────────────────────────────────────────
  { issue: 'Blame for a costly failure last season', stakes: 'Reputation', flag: null, cast: [], hooks: [
    'A witness to what went wrong is willing to talk, but only to someone neither side can lean on.',
    'A letter that would settle who was to blame is in a strongbox, and the key has gone missing.',
  ] },
  { issue: 'An unpaid debt between the two powers', stakes: 'Money and face', flag: null, cast: [], hooks: [
    'The debt is due at the end of the month, and the man who signed for it has gone away.',
    'A moneylender has bought the debt and means to collect it from whichever side pays first.',
  ] },
  { issue: 'Ownership of a disputed building', stakes: 'Property', flag: null, cast: [], hooks: [
    'Both sides have changed the locks on the building, and a third party has been living in it all winter.',
    'The only copy of the deed is held by an old clerk who will not say which side he favours.',
  ] },
  { issue: 'Members leaving one power for the other', stakes: 'Loyalty and numbers', flag: null, cast: [], hooks: [
    'Three members crossed over in a single week, and the side they left wants to know what they were offered.',
    'A member who crossed over wants to go back, and needs someone to carry the message quietly.',
  ] },
  { issue: 'Precedence at public gatherings', stakes: 'Standing', flag: null, cast: [], hooks: [
    'The order of the next procession has not been settled, and both sides have said they will walk first.',
    'Someone has been paid to start a scuffle at the next feast, and nobody knows which side paid.',
  ] },
  { issue: 'A broken promise of support', stakes: 'Trust', flag: null, cast: [], hooks: [
    'The promise was made in writing, and the paper is now in the hands of someone who wants a price for it.',
    'The man who made the promise says he was told to break it, and will not say by whom.',
  ] },
  { issue: 'Who speaks for the place to outsiders', stakes: 'Outside influence', flag: null, cast: [], hooks: [
    ...bySiege('A visitor from a neighbouring place has been given two different answers, and wants to know which one is true.',
      'A visitor caught here when the roads closed has been given two different answers, and wants to know which one is true.'),
    'Both sides have written to the same neighbour, and the letters say opposite things.',
  ] },
  { issue: 'An informer planted by one power in the other', stakes: 'Secrets', flag: null, cast: [], hooks: [
    'The informer has asked for help getting out before he is found.',
    'A list of names has gone missing, and whoever has it knows who the informer is.',
  ] },

  // ── the issues of trade ───────────────────────────────────────────────────────────────
  { issue: 'Weights and measures used in trade', stakes: 'Honest dealing', flag: null, cast: [['economy']], hooks: [
    'A set of short weights has been found, and each side says the other made them.',
    'Someone wants the common measures tested by a person neither side has paid.',
  ] },
  { issue: 'Prices set on everyday goods', stakes: 'Livelihoods', flag: null, cast: [['economy']], hooks: [
    'Bread went up twice this month, and one of the sellers says they were told to raise it.',
    'A sellers\' agreement on prices has been written down, and a copy of it would ruin whoever signed it.',
  ] },
  { issue: 'Who may take on apprentices', stakes: "The trades' future", flag: null, cast: [['economy']], hooks: [
    'A boy has been taken on by two masters at once, and his father has signed for both.',
    'A master who took on too many apprentices is being watched by someone who wants to report him.',
  ] },
  { issue: 'A loan called in early', stakes: 'Solvency', flag: null, cast: [['economy']], hooks: [
    'The borrower says the lender agreed to wait, and the only witness has been paid to forget it.',
    'If the loan is paid, a workshop closes; someone wants it paid by any means.',
  ] },
  { issue: 'Rights to the best market stalls', stakes: 'Custom', flag: null, cast: [['economy']], needs: ['market'], hooks: [
    'A good stall has been taken over by night, and its holder wants it back before market day.',
    'Someone is moving stall markers after dark, and both sides have set a man to watch.',
  ] },
  { issue: 'Who buys the raw materials first', stakes: 'Supply', flag: null, cast: [['economy']], hooks: [
    ...bySiege('A whole load of goods was bought on the road before it arrived, and nobody will say who paid for it.',
      'A whole load of goods was bought before the roads closed and never arrived, and nobody will say who paid for it.'),
    'A supplier has promised the same load to both sides and taken money from each.',
  ] },
  { issue: 'Rules of the trade, and who has broken them', stakes: 'Trade rights', flag: null, cast: [['economy'], ['economy']], hooks: [
    'A piece of work made against the rules has been put on show, and the maker will not say who ordered it.',
    'An old book of trade rules has been found, and it says something neither side expected.',
  ] },
  { issue: 'Goods sold below the agreed price', stakes: 'Market share', flag: null, cast: [['economy'], ['economy']], hooks: [
    'Someone is selling at a loss every week, and the money to cover it is coming from somewhere.',
    'A buyer has been offered a lower price in secret, and the offer was written down.',
  ] },
  { issue: 'Trading on holy days', stakes: 'Custom and income', flag: null, cast: [['religious'], ['economy']], hooks: [
    'A shop opened on the last holy day and was stoned that night; the owner wants to know who threw the first one.',
    'A preacher has named three traders from the pulpit, and one of them has asked for protection.',
  ] },
  { issue: 'Tithes owed on trade', stakes: 'Revenue', flag: null, cast: [['religious'], ['economy']], hooks: [
    'The tithe collector has been keeping two sets of accounts, and one of them is missing.',
    'A trader who refused to pay the tithe has found his goods spoiled.',
  ] },
  { issue: 'Protection money taken from traders', stakes: 'Safety of trade', flag: null, cast: [['criminal'], ['economy']], hooks: [
    'A trader who stopped paying has had his shutters broken twice, and wants to know who gave the order.',
    'The man who collects the money wants out, and is offering what he knows in return for help.',
  ] },
  { issue: 'Stolen goods sold openly', stakes: 'Reputation and profit', flag: null, cast: [['criminal']], hooks: [
    'A merchant has found his own stolen cloth for sale two streets away.',
    'Someone wants a list of who has been buying the stolen goods, and will pay for each name.',
  ] },
  { issue: 'Payment for spellwork done and disputed', stakes: 'Payment and pride', flag: null, requires: 'magic', cast: [['magic']], hooks: [
    'The spell was paid for and did not work, or it worked and someone wants it to look as though it did not.',
    'A charm sold to one side has started to fail, and the seller has gone away.',
  ] },

  // ── the issues of the other kinds of power ────────────────────────────────────────────
  { issue: 'Who commands when danger comes', stakes: 'Command', flag: null, cast: [['military']], hooks: [
    'At the last alarm two sets of orders were given, and the men did not know whom to obey.',
    'A plan of the defences has been copied, and someone wants to know who has the copy.',
  ] },
  { issue: 'The cost of keeping the guard', stakes: 'Who pays for defence', flag: null, cast: [['military'], ['economy', ...RULE]], needs: ['guardPresence'], hooks: [
    'The guard has not been paid this month, and some of them have started taking payment in kind.',
    'A tally of what the guard costs has been drawn up, and the numbers on it do not add up.',
  ] },
  { issue: 'Punishment of a member who struck a local man', stakes: 'Honour and order', flag: null, cast: [['military']], hooks: [
    'The man who was struck has not been seen since, and his family wants him found.',
    'The member has been hidden by his own side, and the other side is offering a reward.',
  ] },
  { issue: 'A preacher who denounces the other power', stakes: 'Public opinion', flag: null, cast: [['religious']], hooks: [
    'The preacher has been told to stop, and says he will speak again on the next holy day.',
    'Someone is paying the crowd that gathers to hear the preacher, and it is not his own side.',
  ] },
  { issue: 'Rites refused to members of the other power', stakes: 'Good standing', flag: null, cast: [['religious']], hooks: [
    'A dead man has lain unburied for two days because the rite was refused, and his family is angry.',
    'A wedding has been called off because the priest will not perform it.',
  ] },
  { issue: 'Who keeps the register of births and deaths', stakes: 'Records and fees', flag: null, cast: [['religious']], hooks: [
    'A page of the register has been cut out, and it held the birth of someone with a claim to property.',
    'Two registers now exist, and they do not agree on who is dead.',
  ] },
  { issue: 'Rents and dues owed on land', stakes: 'Land income', flag: null, cast: [['noble']], hooks: [
    'Tenants have stopped paying until the quarrel is settled, and the steward has been told to make an example.',
    'The old boundary stones have been moved, and someone knows where they used to stand.',
  ] },
  { issue: 'A broken betrothal', stakes: 'Family honour', flag: null, cast: [['noble']], hooks: [
    'The betrothal was ended by letter, and one family says the letter is forged.',
    'The jilted family wants the dowry back, and the other has already spent it.',
  ] },
  { issue: 'Magic used in public without leave', stakes: 'Public safety', flag: null, requires: 'magic', cast: [['magic']], hooks: [
    'A spell went wrong in the street last week, and both sides blame someone the other trained.',
    'Someone wants proof of who cast it, and is offering good money for it.',
  ] },
  { issue: 'A member held by the other side', stakes: 'Loyalty', flag: null, cast: [['criminal']], hooks: [
    'The captive has sent out a message asking for help, and it is not clear which side let it out.',
    'A price for the captive\'s release has been named, and it is more than money.',
  ] },
  { issue: 'An account of public money', stakes: 'Trust in office', flag: null, cast: [[...RULE]], hooks: [
    'A clerk has found a sum missing from the accounts and is afraid to say so out loud.',
    'Someone wants the accounts copied before they can be changed.',
  ] },
  { issue: 'The right to raise a new levy', stakes: 'Revenue', flag: null, cast: [[...RULE]], hooks: [
    'Notice of the new levy has been torn down every morning this week.',
    'A household that refused the levy has had its door marked, and wants to know who marked it.',
  ] },
  // COHERENCE-POWERS-8 (round three #337, HIGH: "A ruling one power refuses to obey" lacked its "that"): the issue reads
  // whole; its id stays the old text, so the draw's ledger and the quarrel's hook hash (conflicts.js) keep their key
  { id: 'A ruling one power refuses to obey', issue: 'A ruling that one power refuses to obey', stakes: 'Authority', flag: null, cast: [[...RULE]], hooks: [
    'The ruling was given in writing, and the copy that was posted is not the one that was signed.',
    'A man sent to enforce the ruling was turned away, and has asked for others to go with him.',
  ] },
  // ── TIES 1 (the owner's order of 2026-12-21, "Update and expand ties and quarrels"): forty more causes ──────────
  // The sheet: docs/chair/2026-12-21/twenty-fifth/ties/NEW-LINES.md part C (C1 to C40), for the owner to strike. Each
  // declares its cast and what the town must have; a hook that names a thing of the town declares it too.
  // any two powers
  { issue: 'Credit for a success both claim', stakes: 'Credit', flag: null, cast: [], hooks: [
    'Both sides have paid for a stone to mark the deed, and the carver has been told to cut two different names.',
    'A clerk who wrote down who did what has been offered money by each side to remember it their way.',
  ] },
  { issue: 'An insult given in public and not withdrawn', stakes: 'Honour', flag: null, cast: [], hooks: [
    'The words were said before a full room, and three of the people who heard them now tell three different versions.',
    'An apology has been written out, and the go-between carrying it has been stopped twice on the way.',
  ] },
  { issue: 'A boundary between their holdings', stakes: 'Ground', flag: null, cast: [], hooks: [
    'A marker post was moved in the night, and the only person who saw it done wants paying before he talks.',
    'An old man remembers where the line ran, and both sides have sent someone to sit with him.',
  ] },
  { issue: 'A marriage between the two camps that one side opposes', stakes: 'Alliance', flag: null, cast: [], hooks: [
    'The couple mean to marry whatever is decided, and want someone to carry letters between them.',
    "One family has hidden the bride's portion, and the other wants it found before the day.",
  ] },
  { issue: 'A death that each side blames on the other', stakes: 'Justice', flag: null, cast: [], hooks: [
    'The body was moved before anyone in authority saw it, and someone knows where it first lay.',
    'A witness saw who was in the lane that night and has told nobody, because both sides would want the answer changed.',
  ] },
  { issue: 'The keeping of a fund the two hold in common', stakes: 'Money held in common', flag: null, cast: [], hooks: [
    'The chest has two locks and two keyholders, and it was found open with neither key used.',
    'The tally of what was paid in does not match what is there, and each side has its own copy of the tally.',
  ] },
  { issue: 'Who is to host an important visitor', stakes: 'Prestige', flag: null, cast: [], excludes: ['crisis: under_siege', 'crisis: plague_onset'], hooks: [
    "The visitor's servant has been taking gifts from both sides and promising each the same thing.",
    'Rooms have been made ready in two houses, and the visitor has not yet said which.',
  ] },
  { issue: 'An old feud between their founders', stakes: 'Inherited honour', flag: null, cast: [], hooks: [
    "A letter from the founders' day has turned up, and it tells the story differently from either side.",
    'The grave of one founder has been defaced, and the other side swears it had no hand in it.',
  ] },
  { issue: 'Rumours spread by one about the other', stakes: 'Good name', flag: null, cast: [], hooks: [
    'The rumour has been traced as far as one kitchen door, and nobody will say who stood at it.',
    'Someone is being paid by the week to repeat it, and has started to add details of their own.',
  ] },
  // trade
  { issue: 'Debased coin passed in trade', stakes: 'Sound money', flag: null, cast: [['economy']], hooks: [
    'A purse of light coin has been traced back two hands, and the third hand will not be named.',
    'Someone has a set of honest scales and has been warned not to bring them out.',
  ] },
  { issue: 'Wages held back from hired hands', stakes: 'Labour', flag: null, cast: [['economy']], hooks: [
    'The hands have stopped work and are sitting in the yard, and someone has been sent to learn who put them up to it.',
    "A paymaster's book shows wages paid that the hands say they never saw.",
  ] },
  { issue: 'A craft secret carried from one shop to the other', stakes: 'Trade knowledge', flag: null, cast: [['economy']], hooks: [
    "A journeyman changed masters, and a month later the new shop was making the old shop's best piece.",
    'The pattern book is missing, and whoever has it has offered it to both sides.',
  ] },
  { issue: 'Spoiled goods sold as sound', stakes: 'Trust in trade', flag: null, cast: [['economy']], hooks: [
    'A family fell ill after buying, and the seller says the goods were sound when they left the shop.',
    'The spoiled stock was to be burned, and somebody sold it instead.',
  ] },
  { issue: 'Use of a shared yard and cart-way', stakes: 'Access', flag: null, cast: [['economy']], excludes: NOT_UNDER_SIEGE, hooks: [
    'A cart was left across the way overnight, and by morning its wheels were off.',
    'Each side has a paper giving it the right of way, and the two papers bear the same seal.',
  ] },
  { issue: 'A contract awarded without open bidding', stakes: 'Fair dealing', flag: null, cast: [['economy', ...RULE]], hooks: [
    'The losing bidder has learned the winning price, and it was higher than his own.',
    'The clerk who opened the bids has bought a new house.',
  ] },
  { issue: 'Hoarding against a rise in price', stakes: 'Supply and price', flag: null, cast: [['economy']], hooks: [
    'A locked store is said to be full while the shops are empty, and someone wants it opened before witnesses.',
    'A buyer is going from door to door paying over the price for everything that will keep.',
  ] },
  { issue: 'Strangers trading without paying their dues', stakes: 'Local privilege', flag: null, cast: [['economy']], needs: ['market'], excludes: NOT_UNDER_SIEGE, hooks: [
    { text: 'A stall with no token has traded three market days running, and nobody will say who lets it stand.', needs: ['market'] },
    "A pedlar's goods were seized for unpaid dues, and the pedlar turns out to have a friend on one side.",
  ] },
  { issue: 'Mooring rights at the quay', stakes: 'Access to the water', flag: null, requires: 'water_trade', cast: [['economy', ...RULE]], needs: ['docks'], excludes: NOT_UNDER_SIEGE, hooks: [
    { text: 'A boat was cut loose from its mooring in the night and found adrift, unharmed.', needs: ['docks'] },
    { text: 'The best berth has been promised to two masters, and both have paid for it.', needs: ['docks'] },
  ] },
  { issue: 'A partnership dissolved in anger', stakes: 'Shared assets', flag: null, cast: [['economy'], ['economy']], hooks: [
    "The partnership's stock was divided on paper, and half of it cannot be found.",
    'A customer owes the old partnership money, and both sides have told him to pay them.',
  ] },
  { issue: "A maker's mark copied", stakes: 'Reputation of the work', flag: null, cast: [['economy'], ['economy']], hooks: [
    "Poor work is turning up under a good maker's mark, and the maker wants to know whose punch struck it.",
    'A die-cutter was paid to copy a mark and was told it was for the owner.',
  ] },
  { issue: 'A bequest left to both and worded badly', stakes: 'An inheritance', flag: null, cast: [['religious'], ['economy', 'noble']], hooks: [
    'The will names "my brothers", and both sides claim the word.',
    "The dead man's servant heard what he meant, and has gone to stay with relations.",
  ] },
  { issue: 'Goods taken and offered back for a price', stakes: 'Ransom of goods', flag: null, cast: [['criminal'], ['economy']], hooks: [
    'The price has been named, and the owner wants to know whether the goods are still whole before he pays it.',
    'A go-between is carrying offers both ways and keeping a part of each.',
  ] },
  { issue: 'A gaming debt that one side will not honour', stakes: 'Debts of the table', flag: null, cast: [['criminal']], hooks: [
    'The loser says the dice were false, and the dice have since been lost.',
    'The debt has been sold on to someone harder, who means to collect it this week.',
  ] },
  { issue: 'A stolen thing that both sides want returned quietly', stakes: 'Discretion', flag: null, cast: [['criminal']], hooks: [
    'The thing has changed hands twice since it was taken, and the second buyer does not know what he holds.',
    'One side wants it back; the other wants it never to have been taken at all.',
  ] },
  // arms and order
  { issue: 'Billeting of armed men on households', stakes: 'Hearth and purse', flag: null, cast: [['military']], needs: ['soldiers'], hooks: [
    'A household has barred its door against those sent to lodge there, and the neighbours are bringing it food.',
    "A billeting list was drawn up, and every house on it belongs to the other side's friends.",
  ] },
  { issue: 'Arms kept by those with no right to bear them', stakes: 'Who may go armed', flag: null, cast: [['military', ...RULE]], hooks: [
    'A cellar of pikes has been found, and nobody admits to owning the cellar.',
    'Someone has been handing out arms by night and will not say on whose word.',
  ] },
  { issue: 'Who holds the keys to the gate at night', stakes: 'Control of coming and going', flag: null, cast: [['military', ...RULE]], needs: ['gate'], hooks: [
    { text: 'The gate was opened after dark last week, and neither keyholder admits to it.', needs: ['gate'], excludes: NOT_UNDER_SIEGE },
    { text: 'The gate was found unbarred one night last week, and neither keyholder admits to it.', twinOf: 'The gate was opened after dark last week, and neither keyholder admits to it.', needs: ['gate'], crisis: ['under_siege'] },
    'A copy of the key has been cut, and the one who cut it remembers who ordered it but is afraid to say.',
  ] },
  { issue: 'Rough handling of local people by the watch', stakes: 'Trust in the watch', flag: null, cast: [['military']], needs: ['watch'], hooks: [
    { text: 'A man was beaten by the watch and let go without charge, and he can name the one who did it.', needs: ['watch'] },
    { text: 'The watch says he fell. Two people saw otherwise, and one has already changed her story.', needs: ['watch'] },
  ] },
  { issue: 'Repairs to the walls, and who must pay for them', stakes: 'Defence and its cost', flag: null, cast: [['military', ...RULE]], needs: ['walls'], hooks: [
    { text: 'A stretch of wall has been cracked since spring, and the money set aside to mend it cannot be found.', needs: ['walls'] },
    { text: 'A workman says the wall could be mended for half the sum, and has been told to keep quiet.', needs: ['walls'] },
  ] },
  // faith
  { issue: 'A burial ground that is nearly full', stakes: 'The dead and their fees', flag: null, cast: [['religious']], hooks: [
    'A grave was opened for a new burial and found occupied, and the family of the first wants to know who sold the plot twice.',
    'Ground has been offered for a new yard, at a price, by someone who stands to gain from the quarrel.',
  ] },
  { issue: 'The keeping of a holy thing', stakes: 'Sanctity', flag: null, cast: [['religious']], hooks: [
    'The thing was carried in procession last year by one side, and has not been seen in its place since.',
    'A copy has been made, and nobody is now sure which is the copy.',
  ] },
  { issue: 'The teaching of children', stakes: 'The next generation', flag: null, cast: [['religious', ...RULE]], hooks: [
    "A teacher was dismissed for what was said in a lesson, and the pupils' parents are divided over it.",
    'A primer has been written by one side, and the other wants every copy gathered in.',
  ] },
  { issue: 'Alms, and who decides who receives them', stakes: 'Charity and influence', flag: null, cast: [['religious']], hooks: [
    'A family was struck from the alms list after being seen with the wrong people.',
    'The alms were given out twice last month to the same doors, and not at all to others.',
  ] },
  { issue: 'Sanctuary given to a wanted person', stakes: 'Law against mercy', flag: null, cast: [['religious'], ['military', ...RULE]], hooks: [
    'The fugitive is inside and will not come out, and someone is taking in food by night.',
    'Those waiting outside have been told to do nothing, and one of them does not mean to obey.',
  ] },
  // land
  { issue: 'A right of way across private land', stakes: 'Custom and passage', flag: null, cast: [['noble']], hooks: [
    'A path people have walked for generations was fenced last month, and the fence was down by morning.',
    'An old charter grants the right "for ever", and the page that says to whom has been torn.',
  ] },
  { issue: 'An inheritance with two claimants', stakes: 'Title and land', flag: null, cast: [['noble']], hooks: [
    'A claimant has come forward with papers and a likeness to the dead man, and one side would like both examined closely.',
    'The nurse who knew which child was the elder is still alive, and both sides have learned where.',
  ] },
  { issue: 'Service owed by tenants, and how much', stakes: 'Labour on the land', flag: null, cast: [['noble']], hooks: [
    'The tenants have sent a spokesman, and the spokesman has since been offered a better holding.',
    "A custom roll says three days' work a season, and the tenants are being asked for five.",
  ] },
  // rule
  { issue: 'A curfew, and who is exempt from it', stakes: 'Freedom after dark', flag: null, cast: [[...RULE, 'military']], hooks: [
    'A man of one side was taken up after the bell while men of the other walked past.',
    'Passes for the night hours are being sold, and nobody admits to signing them.',
  ] },
  { issue: 'The upkeep of the roads', stakes: 'Common works', flag: null, cast: [[...RULE]], excludes: NOT_UNDER_SIEGE, hooks: [
    'A cart went through a rotten plank last week, and the carter means to be paid by someone.',
    'The money for the work was collected a year ago, and the work has not begun.',
  ] },
  { issue: 'A privilege that one side says has lapsed', stakes: 'Standing rights', flag: null, cast: [[...RULE]], hooks: [
    'The charter was to be renewed on a certain day, and the day passed while its keeper was away.',
    "Two readings of one clause are in dispute, and the only scholar who could settle it is in one side's pay.",
  ] },
]).map((row) => Object.freeze({ id: row.issue, ...row })));

/** @type {Readonly<Record<string, ReadonlyArray<ConflictIssue>>>} the issues a stress type opens */
export const STRESS_ISSUES = Object.freeze(Object.fromEntries(Object.entries(/** @type {Record<string, Array<Omit<ConflictIssue, 'id'>>>} */ ({
  wartime: [
    { issue: 'Rights to a lucrative war supply contract', stakes: 'Economic windfall', flag: null, cast: [['economy']] },
    { issue: 'Authority over military conscription lists', stakes: 'Labour and loyalty control', flag: null, cast: [['military', ...RULE]] },
    { issue: 'Control of the requisition enforcement apparatus', stakes: 'Political leverage', flag: null, cast: [['military', ...RULE]] },
  ],
  insurgency: [
    { issue: 'Legitimacy of the current governing authority', stakes: 'Political survival', flag: null, cast: [], touches: ['governing'] },
    { issue: 'Whether to open back-channel negotiations with the insurgency', stakes: 'Settlement stability', flag: null, cast: [] },
    { issue: 'Control of the intelligence on insurgent cells', stakes: 'Operational advantage', flag: null, cast: [['military', 'criminal', ...RULE]] },
  ],
  mass_migration: [
    { issue: 'Allocation of housing and resources between established residents and newcomers', stakes: 'Social cohesion', flag: null, cast: [] },
    { issue: 'Control of the documentation and registration process for new arrivals', stakes: 'Legal and financial leverage', flag: null, cast: [['religious', ...RULE]] },
  ],
  religious_conversion: [
    { issue: "Custody of the settlement's religious records and property", stakes: 'Institutional legitimacy', flag: null, cast: [['religious']] },
    { issue: 'Whether the governing authority should formally declare a religious allegiance', stakes: 'Political and legal authority', flag: null, cast: [['religious']], touches: ['governing'] },
  ],
  slave_revolt: [
    { issue: 'Whether to suppress, contain, or negotiate with the revolt leadership', stakes: 'Settlement order and precedent', flag: null, cast: [] },
    { issue: 'Accountability for the conditions that produced the revolt', stakes: 'Political survival', flag: null, cast: [] },
    { issue: 'Control of the escape routes and networks supporting the revolt', stakes: 'Security and leverage', flag: null, cast: [['military', 'criminal', ...RULE]] },
  ],
  occupied: [
    { issue: 'Degree of collaboration with the occupying authority', stakes: 'Survival vs dignity', flag: null, cast: [] },
  ],
  famine: [
    { issue: 'Control of the remaining grain stores', stakes: 'Survival', flag: null, cast: [] },
  ],
})).map(([type, rows]) => [type, Object.freeze(rows.map((row) => Object.freeze({ id: row.issue, ...row })))])));

/** A name that says its power sits as a council. */
const COUNCIL_NAME = /\b(?:council|senate|assembly)\b/i;

/**
 * The kinds of power one power row answers for. Pure.
 * @param {{ name?: unknown, category?: unknown, isGoverning?: unknown, council?: unknown } | null | undefined} power
 * @returns {Set<string>}
 */
export function kindsOfPower(power) {
  const kinds = new Set();
  if (typeof power?.category === 'string' && power.category) kinds.add(power.category);
  if (power?.isGoverning === true) kinds.add('governing');
  if (power?.council === true || (typeof power?.name === 'string' && COUNCIL_NAME.test(power.name))) kinds.add('council'); // `council`: the grid's law, read off the way
  return kinds;
}

/**
 * Do two powers fill an issue's cast? Each slot is filled by a different party. Pure.
 * @param {{ cast?: ReadonlyArray<ReadonlyArray<string>> }} issue
 * @param {Set<string>} kindsA @param {Set<string>} kindsB
 * @returns {boolean}
 */
export function castFilled(issue, kindsA, kindsB) {
  const slots = Array.isArray(issue?.cast) ? issue.cast : [];
  const fills = (/** @type {Set<string>} */ kinds, /** @type {ReadonlyArray<string>} */ slot) => slot.some((k) => kinds.has(k));
  if (slots.length === 0) return true;
  if (slots.length === 1) return fills(kindsA, slots[0]) || fills(kindsB, slots[0]);
  return (fills(kindsA, slots[0]) && fills(kindsB, slots[1])) || (fills(kindsB, slots[0]) && fills(kindsA, slots[1]));
}
