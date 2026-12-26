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
 * (`kindsOfPower`): its category, `governing` for the ruling power, `council` for a power
 * whose name says it sits as one, and `craft` for the power of the workshops.
 *
 * `touches` names the kinds of power an issue reaches that need not be a party (the craft guilds,
 * in a conscription quarrel). `needs` is the pool census's declaration (`drawDeclared`): a thing
 * the town must have for the line to stand.
 *
 * DATA ONLY, apart from the two pure readers at the foot.
 */

import { CRAFT_NAMED } from '../../domain/facts/powerKind.js';
import { bornNameOf } from '../../data/basePowerNames.js';

/** The kinds a cast may name: the power categories, and three read off the row. */
export const CAST_KINDS = Object.freeze([
  'government', 'economy', 'religious', 'military', 'noble', 'magic', 'criminal', 'other',
  'governing', 'council', 'craft',
]);

/** Who rules, or who could: the ruling power, a government power, or a council. */
const RULE = Object.freeze(['governing', 'government', 'council']);
/**
 * WHO CAN HAVE A CLAIM IN A MATTER (R1 CRISIS, 2026-12-25; the chair's round 2). Most matters asked a kind of one party and took anybody for the
 * other, so the thieves quarrelled with the traders over who may take on apprentices. A matter that somebody holds asks both: the
 * second slot is the kinds that could claim it. Whoever trades and buys, whoever rules, and the lord whose market or land it is.
 */
const MARKET = Object.freeze(['economy', ...RULE, 'noble']);
/** Whoever commands armed people, or could: the soldiers, those who rule, the lord. */
const ARMS = Object.freeze(['military', ...RULE, 'noble']);
/** Whoever pays a levy, owes a service or bears a cost of the place: everyone with ground, a trade or a house of their own. */
const PAYERS = Object.freeze(['economy', 'noble', 'religious', 'military', ...RULE]);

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
export const BASE_ISSUES = Object.freeze(/** @type {Array<Omit<ConflictIssue, 'id'> & { id?: string }>} */ ([
  // ── the issues the town has always drawn ──────────────────────────────────────────────
  { id: 'Control of the market licensing process', issue: 'The licensing of market stalls', stakes: 'The right to sell', flag: null, cast: [['economy', ...RULE], [...MARKET]], needs: ['market'], hooks: [
    'A stallholder who lost a licence last month wants to know who was paid to take it.',
    'Two people hold a licence for the same pitch and mean to set up there on market day.',
  ] },
  { id: 'Jurisdiction over a disputed arrest', issue: 'Jurisdiction in a disputed arrest', stakes: 'The right to punish', flag: 'stateCrime', cast: [['military', ...RULE], [...ARMS, 'religious']], hooks: [
    'Nobody has charged the prisoner, and his family is asking where he is held.',
    'There are two written orders for the same man, and they contradict each other.',
  ] },
  { issue: 'Church land claims on guild property', stakes: 'Land', flag: 'theocraticEconomy', cast: [['religious'], ['economy']], needs: ['guild'], hooks: [
    'Somebody has an old deed that would settle the claim, and is selling it to the highest bidder.',
    'Workmen sent by one side to fence the land were turned away by the other at dawn.',
  ] },
  { id: 'Arcane research permit regulations', issue: 'The licensing of magical research', stakes: 'Freedom to practise magic', flag: 'heresySuppression', requires: 'magic', cast: [['magic']], hooks: [
    'A permit was refused, and the work went on anyway in somebody\'s cellar.',
    'Someone wants proof that the inspector who refuses the permits is being paid to refuse them.',
  ] },
  { id: 'Control of the dock taxation authority', issue: 'The dock tax', stakes: 'Port revenue', flag: null, requires: 'water_trade', cast: [['economy', ...RULE], [...MARKET]], needs: ['docks'], hooks: [
    // BAR2-PEOPLE (PP10): under a siege no boat comes to the quay; the twin keeps the quarrel over the duty
    ...bySiege('A boat has been held at the quay for three days because two collectors both demand the duty.',
      'A boat has lain at the quay since the water closed, and two collectors both demand the duty on its cargo.'),
    'The tax books for last season are missing.',
  ] },
  { issue: 'Military conscription of guild apprentices', stakes: "The guild's labour", flag: null, cast: [['military', 'governing'], ['craft', 'military', ...RULE]], touches: ['craft'], touchesFirst: /\bcraft/i, needs: ['guild'], hooks: [
    'A master is being questioned about an apprentice on the list who has gone into hiding.',
    'A master craftsman will pay well to have his best apprentice struck from the list.',
    'The list was drawn up overnight. Some of the boys on it are not apprentices at all.',
  ] },
  { id: "Access to the criminal network's intelligence", issue: 'Access to what the criminal network knows', stakes: 'Inside knowledge', flag: 'merchantCriminalBlur', cast: [], touches: ['criminal'], hooks: [
    'A go-between who carries word from the criminal network has stopped turning up.',
    'Someone is selling the same piece of news to both sides.',
  ] },
  { issue: 'Succession to a council seat', stakes: 'Influence in the council', flag: null, cast: [['council']], hooks: [
    'The vote on the empty seat is in four days. Two of the voters have not been seen since the last meeting.',
    'A will left by the last holder of the seat names an heir that neither side will accept.',
    'Someone has offered to swing the vote, and wants payment before the count.',
  ] },
  { id: 'A mercenary contract being disputed by both parties', issue: 'The mercenary contract', stakes: "The mercenaries' service", flag: 'merchantArmy', cast: [['military', 'economy'], ['economy', ...ARMS]], needs: ['mercenary'], hooks: [
    'The captain of the unpaid company has given both sides a week.',
    'The two copies of the contract have different terms.',
  ] },
  { id: 'Control of a key trade route checkpoint', issue: 'The toll post on the trade route', stakes: 'Control of the road', flag: null, cast: [['economy', ...ARMS], ['economy', ...ARMS]], hooks: [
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
    'The man who signed for the debt has gone away. It is due at the end of the month.',
    'A moneylender has bought the debt and means to collect it from whichever side pays first.',
  ] },
  { issue: 'Ownership of a disputed building', stakes: 'Property', flag: null, cast: [], hooks: [
    'Somebody has been living in the building all winter, although both sides have changed the locks.',
    'The only copy of the deed is held by a clerk who will not say which side he favours.',
  ] },
  { issue: 'Members leaving one power for the other', stakes: 'Loyalty and numbers', flag: null, cast: [], hooks: [
    'One side lost three members to the other in a single week and wants to know what they were offered.',
    'A member who crossed over wants to go back and needs someone to take the message in secret.',
  ] },
  { issue: 'Precedence at public gatherings', stakes: 'Standing', flag: null, cast: [], hooks: [
    'Both sides have said that they will walk first in the next procession.',
    'Someone has been paid to start a scuffle at the next feast.',
  ] },
  { issue: 'A broken promise of support', stakes: 'Trust', flag: null, cast: [], hooks: [
    'The promise was made in writing, and the paper is now in the hands of someone who wants a price for it.',
    'The man who made the promise says that somebody told him to break it.',
  ] },
  { id: 'Who speaks for the place to outsiders', issue: 'What outsiders are told about the place', stakes: 'Outside influence', flag: null, cast: [], hooks: [
    ...bySiege('A visitor from a neighbouring place has been given two different answers, and wants to know which one is true.',
      'A visitor caught here when the roads closed has been given two different answers, and wants to know which one is true.'),
    'The two sides have written opposite things to the same neighbour.',
  ] },
  { issue: 'An informer planted by one power in the other', stakes: 'Secrets', flag: null, cast: [], hooks: [
    'The informer has asked for help getting out before he is found.',
    'Whoever has the missing list of names knows who the informer is.',
  ] },

  // ── the issues of trade ───────────────────────────────────────────────────────────────
  { issue: 'Weights and measures used in trade', stakes: 'Honest dealing', flag: null, cast: [['economy'], [...MARKET]], hooks: [
    'A set of short weights has been found.',
    'Someone wants the common measures tested by a person neither side has paid.',
  ] },
  { issue: 'Prices set on everyday goods', stakes: 'Livelihoods', flag: null, cast: [['economy'], [...MARKET]], hooks: [
    'Bread went up twice this month, and one of the sellers says they were told to raise it.',
    'The sellers have agreed on prices in writing, and a copy of that agreement would ruin them.',
  ] },
  { issue: 'Who may take on apprentices', stakes: "The trades' future", flag: null, cast: [['craft'], ['economy', ...RULE]], hooks: [
    'A boy has been taken on by two masters at once, and his father has signed for both.',
    'A master who took on too many apprentices is being watched by someone who wants to report him.',
  ] },
  { issue: 'A loan called in early', stakes: 'Solvency', flag: null, cast: [['economy']], hooks: [
    'The only person who heard the lender agree to wait has been paid to forget it.',
    'Paying the loan now would close a workshop, and somebody wants it paid.',
  ] },
  { issue: 'Rights to the best market stalls', stakes: 'Custom', flag: null, cast: [['economy'], [...MARKET]], needs: ['market'], hooks: [
    'A good stall was taken over by night. Its holder wants it back before market day.',
    'Someone is moving stall markers after dark, though two men have been set to watch.',
  ] },
  { issue: 'Who buys the raw materials first', stakes: 'Supply', flag: null, cast: [['economy'], ['economy']], hooks: [
    ...bySiege('A whole load of goods was bought on the road before it arrived, and nobody will say who paid for it.',
      'A whole load of goods was bought before the roads closed and never arrived, and nobody will say who paid for it.'),
    'A supplier has promised the same load to both sides and taken money from each.',
  ] },
  { id: 'Rules of the trade, and who has broken them', issue: 'The breaking of trade rules', stakes: 'Trade rights', flag: null, cast: [['economy'], ['economy']], hooks: [
    'Somebody ordered a piece of work made against the rules, and now it has been put on show.',
    'An old book of trade rules has been found, with a rule in it that neither side knew.',
  ] },
  { issue: 'Goods sold below the agreed price', stakes: 'Customers', flag: null, cast: [['economy'], ['economy']], hooks: [
    'Someone is selling at a loss every week and still has money.',
    'A buyer has a written offer of a lower price, made in secret.',
  ] },
  { issue: 'Trading on holy days', stakes: 'Custom and income', flag: null, cast: [['religious'], ['economy']], hooks: [
    'A shop opened on the last holy day and was stoned that night. The owner wants to know who did it.',
    'One of the three traders whom a preacher named from the pulpit has asked for protection.',
  ] },
  { issue: 'Tithes owed on trade', stakes: 'Revenue', flag: null, cast: [['religious'], ['economy']], hooks: [
    'One of the tithe collector\'s two sets of accounts is missing.',
    'A trader who refused to pay the tithe has found his goods spoiled.',
  ] },
  { issue: 'Protection money taken from traders', stakes: 'Safety of trade', flag: null, cast: [['criminal'], ['economy']], hooks: [
    'A trader who stopped paying has had his shutters broken twice.',
    'The man who collects the money will tell what he knows if somebody helps him get out.',
  ] },
  { issue: 'Stolen goods sold openly', stakes: 'Reputation and profit', flag: null, cast: [['criminal'], ['economy', 'military', ...RULE]], needs: ['house: black_market'], hooks: [
    'A merchant has found his own stolen cloth for sale two streets away.',
    'Someone will pay for the name of anyone who has bought the stolen goods.',
  ] },
  { issue: 'Payment for spellwork done and disputed', stakes: 'Payment and pride', flag: null, requires: 'magic', cast: [['magic']], hooks: [
    'The spell was paid for and did not work, or so the buyer says.',
    'A charm sold to one side has started to fail, and the seller has gone away.',
  ] },

  // ── the issues of the other kinds of power ────────────────────────────────────────────
  { issue: 'Who commands when danger comes', stakes: 'Command', flag: null, cast: [['military'], [...ARMS]], hooks: [
    'At the last alarm the men were given two sets of orders and did not know which to obey.',
    'The plan of the defences has been copied.',
  ] },
  { issue: 'The cost of keeping the guard', stakes: 'Who pays for defence', flag: null, cast: [['military'], ['economy', ...RULE]], needs: ['guardPresence'], hooks: [
    'The guard has not been paid this month, and some of them have started taking payment in kind.',
    'The tally of what the guard costs does not add up.',
  ] },
  { issue: 'Punishment of a member who struck a local man', stakes: 'Honour and order', flag: null, cast: [['military']], hooks: [
    'The man who was struck has not been seen since, and his family wants him found.',
    'The member has been hidden by his own side, and the other side is offering a reward.',
  ] },
  { issue: 'A preacher who denounces the other power', stakes: 'Public opinion', flag: null, cast: [['religious']], hooks: [
    'The preacher was told to stop, but says that he will speak again on the next holy day.',
    'Somebody who is not on the preacher\'s side is paying people to come and hear him.',
  ] },
  { issue: 'Rites refused to members of the other power', stakes: 'Good standing', flag: null, cast: [['religious'], ['religious', 'economy', 'military', 'noble', 'magic', 'other', ...RULE]], hooks: [
    'A dead man has lain unburied for two days because the rite was refused.',
    'A wedding has been called off because the priest will not perform it.',
  ] },
  { issue: 'Who keeps the register of births and deaths', stakes: 'Records and fees', flag: null, cast: [['religious'], ['religious', 'noble', ...RULE]], hooks: [
    'The page cut out of the register held the birth of someone with a claim to property.',
    'Two registers now exist, and they do not agree on who is dead.',
  ] },
  { issue: 'Rents and dues owed on land', stakes: 'Land income', flag: null, cast: [['noble'], ['economy', 'religious', 'noble', ...RULE]], hooks: [
    'The tenants have stopped paying until the quarrel is settled. The steward has been told to make an example.',
    'Someone knows where the old boundary stones stood before they were moved.',
  ] },
  { issue: 'A broken betrothal', stakes: 'Family honour', flag: null, cast: [['noble'], ['noble', 'economy', ...RULE]], hooks: [
    'One family says the letter that ended the betrothal was forged.',
    'The jilted family wants back a dowry that the other has already spent.',
  ] },
  { issue: 'Magic used in public without leave', stakes: 'Public safety', flag: null, requires: 'magic', cast: [['magic']], hooks: [
    'Each side blames someone trained by the other for the spell that went wrong in the street last week.',
    'Someone is offering good money for proof of who cast the spell.',
  ] },
  { issue: 'A member held by the other side', stakes: 'Loyalty', flag: null, cast: [['criminal']], hooks: [
    'The captive has got a message out, asking for help.',
    'The price named for the captive\'s release is not only money.',
  ] },
  { issue: 'An account of public money', stakes: 'Trust in office', flag: null, cast: [[...RULE]], hooks: [
    'A clerk has found a sum missing from the accounts and is afraid to say so out loud.',
    'Someone wants the accounts copied before they can be changed.',
  ] },
  { issue: 'The right to raise a new levy', stakes: 'Revenue', flag: null, cast: [[...RULE], [...PAYERS]], hooks: [
    'Notice of the new levy has been torn down every morning this week.',
    'A household that refused the levy has had its door marked.',
  ] },
  // COHERENCE-POWERS-8 (round three #337, HIGH: "A ruling one power refuses to obey" lacked its "that"): the issue reads
  // whole; its id stays the old text, so the draw's ledger and the quarrel's hook hash (conflicts.js) keep their key
  { id: 'A ruling one power refuses to obey', issue: 'A ruling that one power refuses to obey', stakes: 'Authority', flag: null, cast: [[...RULE]], hooks: [
    'The copy of the ruling that was posted is not the one that was signed.',
    'A man who was turned away when he went to enforce the ruling has asked for others to go with him.',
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
    'Three of the people who heard the words now tell three different versions.',
    'The go-between carrying a written apology has been stopped twice on the way.',
  ] },
  { issue: 'A boundary between their holdings', stakes: 'Ground', flag: null, cast: [], hooks: [
    'The only person who saw a marker post being moved in the night wants paying before he talks.',
    'One man remembers where the line ran, and both sides have sent someone to sit with him.',
  ] },
  { issue: 'A marriage between the two camps that one side opposes', stakes: 'Alliance', flag: null, cast: [], hooks: [
    'The couple mean to marry whatever is decided, and want someone to carry letters between them.',
    "One family has hidden the bride's portion, and the other wants it found before the day.",
  ] },
  { issue: 'A death that each side blames on the other', stakes: 'Justice', flag: null, cast: [], hooks: [
    'The body had been moved before anyone in authority saw it.',
    'A witness saw who was in the lane that night and has told nobody.',
  ] },
  { issue: 'The keeping of a fund the two hold in common', stakes: 'Money held in common', flag: null, cast: [], hooks: [
    'The chest was found open, although neither of its two keyholders had used a key.',
    'What is in the chest does not match the tally of what was paid in.',
  ] },
  { issue: 'Who is to host an important visitor', stakes: 'Prestige', flag: null, cast: [], excludes: ['crisis: under_siege', 'crisis: plague_onset'], hooks: [
    "The visitor's servant has been taking gifts from both sides and promising each the same thing.",
    'Two houses have made rooms ready for the visitor, who has not yet chosen between them.',
  ] },
  { issue: 'An old feud between their founders', stakes: 'Inherited honour', flag: null, cast: [], hooks: [
    "A letter from the founders' day has turned up that tells the story differently from either side.",
    'The grave of one founder has been defaced.',
  ] },
  { issue: 'Rumours spread by one about the other', stakes: 'Good name', flag: null, cast: [], hooks: [
    'The rumour has been traced as far as one kitchen door.',
    'The person paid by the week to repeat the rumour has started adding details of their own.',
  ] },
  // trade
  { issue: 'Debased coin passed in trade', stakes: 'Sound money', flag: null, cast: [['economy'], [...MARKET, 'criminal']], hooks: [
    'A purse of light coin has been traced back to a man who will not say who gave it to him.',
    'Someone has a set of honest scales and has been warned not to bring them out.',
  ] },
  { issue: 'Wages held back from hired hands', stakes: 'Labour', flag: null, cast: [['economy'], [...MARKET]], hooks: [
    'The hands have stopped work and are sitting in the yard, and someone has been sent to learn who put them up to it.',
    "A paymaster's book shows wages paid that the hands say they never saw.",
  ] },
  { issue: 'A craft secret carried from one shop to the other', stakes: 'Trade knowledge', flag: null, cast: [['craft'], ['economy']], hooks: [
    "A month after a journeyman changed masters, the new shop was making the old shop's best piece.",
    'Both sides have been offered the missing pattern book.',
  ] },
  { issue: 'Spoiled goods sold as sound', stakes: 'Trust in trade', flag: null, cast: [['economy'], [...MARKET, 'military']], hooks: [
    'A family fell ill after buying, and the seller says the goods were sound when they left the shop.',
    'Somebody sold the spoiled stock that was to be burned.',
  ] },
  { issue: 'Use of a shared yard and cart-way', stakes: 'Access', flag: null, cast: [['economy'], ['economy', 'noble', 'religious']], excludes: NOT_UNDER_SIEGE, hooks: [
    'A cart was left across the way overnight, and by morning its wheels were off.',
    'Each side has a paper giving it the right of way, under the same seal.',
  ] },
  { issue: 'A contract awarded without open bidding', stakes: 'Fair dealing', flag: null, cast: [['economy'], ['economy', ...RULE]], hooks: [
    'The losing bidder has learned the winning price, and it was higher than his own.',
    'The clerk who opened the bids has bought a new house.',
  ] },
  { issue: 'Hoarding against a rise in price', stakes: 'Supply and price', flag: null, cast: [['economy'], [...MARKET]], hooks: [
    'A locked store is said to be full while the shops are empty.',
    'A buyer is going from door to door paying over the price for everything that will keep.',
  ] },
  { issue: 'Strangers trading without paying their dues', stakes: 'Local privilege', flag: null, cast: [['economy'], [...MARKET]], needs: ['market'], excludes: NOT_UNDER_SIEGE, hooks: [
    { text: 'A stall with no token has traded three market days running.', needs: ['market'] },
    "A pedlar whose goods were seized for unpaid dues turns out to have a friend on one side.",
  ] },
  { issue: 'Mooring rights at the quay', stakes: 'Access to the water', flag: null, requires: 'water_trade', cast: [['economy', ...RULE], [...MARKET]], needs: ['docks'], excludes: NOT_UNDER_SIEGE, hooks: [
    { text: 'A boat was cut loose from its mooring in the night and found adrift, unharmed.', needs: ['docks'] },
    { text: 'Two masters have each paid for the best berth.', needs: ['docks'] },
  ] },
  { issue: 'A partnership dissolved in anger', stakes: "The partnership's property", flag: null, cast: [['economy'], ['economy']], hooks: [
    "The partnership's stock was divided on paper, but half of it cannot be found.",
    'A customer who owes the old partnership money has been told by both sides to pay them.',
  ] },
  { issue: "A maker's mark copied", stakes: 'Reputation of the work', flag: null, cast: [['economy'], ['economy']], hooks: [
    "Poor work is turning up under a good maker's mark.",
    'A die-cutter was paid to copy a mark and was told it was for the owner.',
  ] },
  { issue: 'A bequest left to both and worded badly', stakes: 'An inheritance', flag: null, cast: [['religious'], ['economy', 'noble']], hooks: [
    'The will says "my brothers", and both sides say that this means them.',
    "The dead man's servant, who heard what he meant, has gone to stay with relations.",
  ] },
  { issue: 'Goods taken and offered back for a price', stakes: 'Ransom of goods', flag: null, cast: [['criminal'], ['economy']], hooks: [
    'The owner wants to know that the goods are still whole before he pays.',
    'A go-between is carrying offers both ways and keeping a part of each.',
  ] },
  { issue: 'A gaming debt that one side will not honour', stakes: 'Money lost at play', flag: null, cast: [['criminal']], hooks: [
    'The loser says the dice were false, and the dice have since been lost.',
    'The debt has been sold on to someone harder, who means to collect it this week.',
  ] },
  { issue: 'A stolen thing that both sides want returned quietly', stakes: 'Discretion', flag: null, cast: [['criminal']], hooks: [
    'The second person to buy the thing since it was taken does not know what he holds.',
    'One side wants it back, and the other wants nobody to know that it was taken.',
  ] },
  // arms and order
  { issue: 'Billeting of armed men on households', stakes: 'Bed and board', flag: null, cast: [['military']], needs: ['soldiers'], hooks: [
    'A household has barred its door against those sent to lodge there, and the neighbours are bringing it food.',
    "Every house on the billeting list belongs to the other side's friends.",
  ] },
  { issue: 'Arms kept by those with no right to bear them', stakes: 'Who may go armed', flag: null, cast: [['military', ...RULE]], hooks: [
    'A cellar of pikes has been found, and nobody admits to owning the cellar.',
    'Someone has been handing out arms by night and will not say on whose word.',
  ] },
  { issue: 'Who holds the keys to the gate at night', stakes: 'Control of coming and going', flag: null, cast: [['military', ...RULE]], needs: ['gate'], hooks: [
    { text: 'The gate was opened after dark last week, and neither keyholder admits to it.', needs: ['gate'], excludes: NOT_UNDER_SIEGE },
    { text: 'The gate was found unbarred one night last week, and neither keyholder admits to it.', twinOf: 'The gate was opened after dark last week, and neither keyholder admits to it.', needs: ['gate'], crisis: ['under_siege'] },
    'The person who cut a copy of the key is afraid to say who ordered it.',
  ] },
  { issue: 'Rough handling of local people by the watch', stakes: 'Trust in the watch', flag: null, cast: [['military']], needs: ['watch'], hooks: [
    { text: 'A man who was beaten by the watch and let go without charge can name the one who did it.', needs: ['watch'] },
    { text: 'The watch says he fell. Two people saw otherwise, and one has already changed her story.', needs: ['watch'] },
  ] },
  { id: 'Repairs to the walls, and who must pay for them', issue: 'The cost of repairs to the walls', stakes: 'Defence', flag: null, cast: [['military', ...RULE], [...PAYERS]], needs: ['walls'], hooks: [
    { text: 'A stretch of wall has been cracked since spring, and the money set aside to mend it cannot be found.', needs: ['walls'] },
    { text: 'A workman who says the wall could be mended for half the sum has been told to keep quiet.', needs: ['walls'] },
  ] },
  // faith
  { issue: 'A burial ground that is nearly full', stakes: 'The dead and their fees', flag: null, cast: [['religious'], ['religious', 'noble', ...RULE]], hooks: [
    'A grave opened for a new burial was already occupied. Somebody sold the plot twice.',
    'Ground has been offered for a new yard, at a price, by someone who stands to gain from the quarrel.',
  ] },
  { issue: 'The keeping of a holy thing', stakes: 'Sanctity', flag: null, cast: [['religious']], hooks: [
    'The thing has not been seen in its place since one side carried it in procession last year.',
    'A copy has been made, and nobody is now sure which is the copy.',
  ] },
  { issue: 'The teaching of children', stakes: 'The next generation', flag: null, cast: [['religious', ...RULE], ['religious', 'magic', ...RULE]], hooks: [
    "A teacher was dismissed for what was said in a lesson.",
    'One side wants every copy of the other\'s primer gathered in.',
  ] },
  { id: 'Alms, and who decides who receives them', issue: 'The choice of who receives alms', stakes: 'Charity and influence', flag: null, cast: [['religious']], hooks: [
    'A family was struck from the alms list after being seen with the wrong people.',
    'Last month some doors were given alms twice and others got none.',
  ] },
  { issue: 'Sanctuary given to a wanted person', stakes: 'The right of sanctuary', flag: null, cast: [['religious'], ['military', ...RULE]], hooks: [
    'Someone is taking food in by night to the fugitive, who will not come out.',
    'Those waiting outside have been told to do nothing, and one of them does not mean to obey.',
  ] },
  // land
  { issue: 'A right of way across private land', stakes: 'Custom and passage', flag: null, cast: [['noble']], hooks: [
    'A path people have walked for generations was fenced last month, and the fence was down by morning.',
    'An old charter grants the right "for ever", and the page that says to whom has been torn.',
  ] },
  { issue: 'An inheritance with two claimants', stakes: 'Title and land', flag: null, cast: [['noble'], ['noble', 'economy']], hooks: [
    'A claimant has come forward with papers and a likeness to the dead man.',
    'Both sides have learned where to find the nurse who knew which child was the elder.',
  ] },
  { id: 'Service owed by tenants, and how much', issue: 'The amount of service owed by tenants', stakes: 'Labour on the land', flag: null, cast: [['noble'], ['noble', 'religious', ...RULE]], hooks: [
    'The tenants\' spokesman has been offered a better holding.',
    "The tenants are being asked for five days' work a season, though the custom roll says three.",
  ] },
  // rule
  { id: 'A curfew, and who is exempt from it', issue: 'Exemption from the curfew', stakes: 'Freedom after dark', flag: null, cast: [[...RULE, 'military']], hooks: [
    'A man of one side was taken up after the bell while men of the other walked past.',
    'Signed passes for the night hours are for sale.',
  ] },
  { issue: 'The upkeep of the roads', stakes: 'Common works', flag: null, cast: [[...RULE], [...PAYERS]], excludes: NOT_UNDER_SIEGE, hooks: [
    'A cart went through a rotten plank last week, and the carter means to be paid by someone.',
    'The work has not begun, although the money for it was collected a year ago.',
  ] },
  { issue: 'A privilege that one side says has lapsed', stakes: 'Standing rights', flag: null, cast: [[...RULE]], hooks: [
    'The charter should have been renewed, but its keeper was away when the day came.',
    "The only scholar who could settle what the disputed clause means is in one side's pay.",
  ] },
]).map((row) => Object.freeze({ id: row.issue, ...row })));

/** @type {Readonly<Record<string, ReadonlyArray<ConflictIssue>>>} the issues a stress type opens */
export const STRESS_ISSUES = Object.freeze(Object.fromEntries(Object.entries(/** @type {Record<string, Array<Omit<ConflictIssue, 'id'> & { id?: string }>>} */ ({
  wartime: [
    { id: 'Rights to a lucrative war supply contract', issue: 'The contract for war supplies', stakes: 'The profit', flag: null, cast: [['economy'], ['economy', ...ARMS]] },
    { id: 'Authority over military conscription lists', issue: 'The conscription list', stakes: 'The choice of who must go', flag: null, cast: [['military', ...RULE], [...PAYERS]] },
    { id: 'Control of the requisition enforcement apparatus', issue: 'Enforcement of the requisitions', stakes: "The right to take people's goods", flag: null, cast: [['military', ...RULE], [...PAYERS]] },
  ],
  insurgency: [
    { id: 'Legitimacy of the current governing authority', issue: 'The legitimacy of those in charge', stakes: 'The right to govern', flag: null, cast: [], touches: ['governing'] },
    { id: 'Whether to open back-channel negotiations with the insurgency', issue: 'Opening secret talks with the insurgents', stakes: 'Peace', flag: null, cast: [] },
    { id: 'Control of the intelligence on insurgent cells', issue: 'Information about the insurgents', stakes: 'The means to find the insurgents', flag: null, cast: [['military', 'criminal', ...RULE], ['military', 'criminal', ...RULE]] },
  ],
  mass_migration: [
    { id: 'Allocation of housing and resources between established residents and newcomers', issue: 'Housing and supplies for newcomers', stakes: 'Peace with the newcomers', flag: null, cast: [] },
    { id: 'Control of the documentation and registration process for new arrivals', issue: 'The registration of new arrivals', stakes: 'Control of the new arrivals', flag: null, cast: [['religious', ...RULE], ['religious', 'military', ...RULE]] },
  ],
  religious_conversion: [
    { id: "Custody of the settlement's religious records and property", issue: "The settlement's religious records and property", stakes: 'The right to speak for the faith', flag: null, cast: [['religious']] },
    { id: 'Whether the governing authority should formally declare a religious allegiance', issue: 'An official faith for the settlement', stakes: 'The favour of the law', flag: null, cast: [['religious']], touches: ['governing'] },
  ],
  slave_revolt: [
    { id: 'Whether to suppress, contain, or negotiate with the revolt leadership', issue: 'Dealing with the leaders of the revolt', stakes: 'Public order', flag: null, cast: [] },
    { id: 'Accountability for the conditions that produced the revolt', issue: 'Blame for what led to the revolt', stakes: 'Power', flag: null, cast: [] },
    { id: 'Control of the escape routes and networks supporting the revolt', issue: 'Control of the escape routes used in the revolt', stakes: 'The power to let people through', flag: null, cast: [['military', 'criminal', ...RULE], ['military', 'criminal', ...RULE]] },
  ],
  occupied: [
    { id: 'Degree of collaboration with the occupying authority', issue: 'Collaboration with the occupying authority', stakes: 'Survival and dignity', flag: null, cast: [] },
  ],
  famine: [
    { id: 'Control of the remaining grain stores', issue: 'The grain that is left', stakes: 'Survival', flag: null, cast: [] },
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
  if (power?.category === 'economy' && typeof power?.name === 'string' && CRAFT_NAMED.test(bornNameOf(power.name))) kinds.add('craft'); // the workshops: the apprentices and the trade secrets are theirs, not the traders'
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
