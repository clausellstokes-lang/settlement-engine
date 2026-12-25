/**
 * personHooksByTitle.js — THE PERSON HOOK POOL BY TITLE (W7 HOOKS, 2026-11-07; WAVE-RULINGS item 15).
 *
 * WHY. The people car (PEOPLE-3 HOOKS) gave every card exactly one hook, drawn from the seven
 * category lists of npcData.js :: NPC_FACTION_LOYALTY through the pool map (poolMap.js ::
 * hookPoolFor). A city or metropolis holds more faces of one kind than a category list has lines,
 * so the roster ran dry and repeated (measured by W7 on the town / city / metropolis cells of the
 * soak's first 300: 367 repeated lines on 8,085 cards; the fortune teller 29, the house boss 17,
 * the madam 13 …). These pools are the cure the car's record asked for (PEOPLE_3_HOOKS §6): lines
 * keyed by the card's TITLE, walked FIRST when the card's category line is already held on the
 * roster (people/representatives.js :: drawCardHooks, people/personHooks.js :: truePersonHooks).
 * The stream draw is untouched: a card whose drawn line is unheld keeps it.
 *
 * THE LAW EVERY LINE OBEYS (WIRING-RULINGS §5; DESIGN_POOL_CENSUS §1): plain statement of what is
 * happening to this person and what it costs them; the card's own house is the only fact presumed
 * (the card exists because the house stands); no walls, watch, garrison, soldiers, hospital, famine
 * or magic word (the hook-truth vocabulary, domain/coherence/hookTruth.js), so no line can be
 * refused for a fact another house would have to supply; the person is "they". The magic titles
 * are not keyed here (their category walk is the magic pool, gated by the world law).
 *
 * FOR THE OWNER'S VETO: every line (docs/WIRING_W7_2026-11-07.md §2e). SW-10 HOOKS (2026-11-09) added each
 * title's fourth line (the four-vantage floor, WIRING-RULINGS §8), listed in
 * docs/chair/2026-11-09/STYLE-2-HOOKS-2026-11-09.md.
 * @type {Readonly<Record<string, ReadonlyArray<string | Readonly<{ text: string, needs?: ReadonlyArray<string>, excludes?: ReadonlyArray<string> }>>>>}
 */
export const PERSON_HOOKS_BY_TITLE = Object.freeze({
  'the fortune teller': [
    'A widow has paid them every week for a year to hear that her son is alive, and they have just learned he is not.',
    'They read for two rival families on the same night and told each that the other would fall.',
    'People are frightened of them since a reading they made up came true to the day.',
    'Before each reading, someone sends them the customer\'s secrets unasked.',
    'One of their regulars has died on the road that the last reading warned against.',
    'One merchant pays them to steer customers away from another, who has found out.',
  ],
  'the house boss': [
    'A gambler owes the house more than the house is worth, and the debt has been sold to someone they do not know.',
    'The dice at one table have been weighted by someone they do not pay.',
    'People are asking them what became of the winner who walked out with a fortune last month.',
    'The dealers want to know who is teaching a regular who always lost and now wins every night.',
  ],
  'the madam': [
    'One of their workers has gone missing with a client\'s papers, and the client wants both back without any fuss.',
    'A regular has started bringing a powerful friend who talks in his sleep.',
    'Their workers are being paid by someone else to repeat what customers say.',
    'A client has paid a year ahead for one worker\'s evenings. The worker has asked them for help leaving.',
  ],
  'the district madam': [
    'Two houses in their district are fighting over the same workers and want them to settle it.',
    'A new house has opened on their street without asking them, and its door is never closed.',
    'Their book of who visits whom has been copied, page by page, by someone in their own house.',
    'A family has come asking for a daughter. She works on their street and wants them to say she is not there.',
  ],
  'the arena master': [
    'The crowd\'s favourite has been told to lose the next bout, and has refused.',
    'The family of a fighter who died in the ring last month says the blade was not blunted.',
    'Someone is betting heavily on every fight the arena master arranges, and winning.',
    "A fighter's family has offered them their savings to keep the fighter out of the next bout.",
  ],
  "the guild's master": [
    'Two members want to succeed them. Each has asked for a promise in private.',
    'The guild\'s strongbox balances, but the count of members paying dues has fallen by a third.',
    'Three of their best journeymen have already gone to a rival guild that offers better wages.',
    'An old member has stopped paying dues, saying the guild still owes for work done before the master took office.',
  ],
  'the college master': [
    'A student\'s thesis proves the college\'s founding charter was forged.',
    'The other students know that a wealthy family is paying for a place their son did not earn.',
    'Pages have been cut neatly out of the oldest book in the college library with a blade.',
    'A teacher they hired turns out to have no learning at all, and the students have loved every lesson.',
  ],
  'the whisper broker': [
    'They have been paid twice for the same secret, by the two people it would ruin.',
    'Better information than theirs is being sold for less.',
    'A secret they sold last season has got someone killed, and the family wants a name.',
    'A client sold them a secret and now wants it back at any price.',
  ],
  'the theatre manager': [
    'The new play mocks someone powerful by another name, and every performance sells out.', // TAIL-TIES: no nightly house under a curfew (reworded; for the owner's veto)
    'Their lead player has a debt and will not explain it. Another company has made the player an offer.',
    'Something has been stolen from behind the stage on three opening nights running.',
    'The owner of the theatre has sold it to someone who will not give a name, and the lease ends at midsummer.',
  ],
  'the miller': [
    'Farmers are saying the miller keeps back more flour than the toll allows, and they are half right.',
    'The millstone has cracked, and a new one will cost a year of takings.',
    'Someone uses their millstones at night and sweeps up afterwards.',
    'A farmer mixed stones into the grain to make the weight and wants flour for all of it.',
  ],
  'the pit boss': [
    'The night before a bout, a visitor was seen feeding the fighting dog that never loses.',
    'The takings are short by the same sum every week, and only two people handle the money.',
    'A bout they fixed went the wrong way, and the man who lost on it wants his money back from them.',
    'A new fighter wants a match after beating their champion in the yard behind the pit in front of twenty witnesses.',
  ],
  'the beast master': [
    'One of their animals got loose last week because someone left the latch open on purpose.',
    'A buyer is offering three times its worth for an animal they swore never to sell.',
    'Their animals have been off their feed since a new keeper started.',
    'An animal they sold last month has hurt its new owner, who is telling everyone it was sold wild.',
  ],
  'the front man': [
    'The business they front for has been asked questions by someone who already knows the answers.',
    'They have started keeping a copy of every paper they sign for the people behind them.',
    'The people they front for want a new face and have told them to train their replacement.',
    'A customer who takes them for the real owner has offered a deal the real owners would never take.',
  ],
  'the postmaster': [
    'Letters for one house are being opened and resealed under their roof.',
    'A sealed packet has sat unclaimed for a year. Someone has just offered to buy it.',
    'One of their riders is paid to carry private letters on the side.',
    'A letter has arrived for someone who died here ten years ago, in a hand the family recognizes.',
  ],
  'the collier': [
    'The charcoal they sold was cut with damp wood, so the smiths are refusing to pay.',
    'A burn in the woods got out of hand last month. There is talk that it was set.',
    'The landowner wants a bigger share of the wood they cut, or the stand closed to them.',
    'A family is living in the woods near their stand, and cut wood keeps going missing.',
  ],
  'the quarry master': [
    'A worker was crushed at the face last month because, the crew says, the shoring was skimped to save money.',
    'The best stone in the quarry has been promised to two buyers.',
    'Blasting has opened a cavity in the rock face that nobody has gone into yet.',
    'The landowner wants work stopped because the crew has found very old cut stones under the quarry floor.',
  ],
  'the warehouse factor': [
    'The stock in one bay counts right on paper and short on the floor.',
    'A merchant will pay them a fee to store goods without writing them down.',
    'Someone has been sleeping in the loft above the stores. All they ever find is a warm spot.',
    'Three heirs each lay claim to the goods of a merchant who died owing a year of storage.',
  ],
  'the pawnbroker': [
    'A ring pawned last week belongs to a family that says it was never sold.',
    'Someone keeps redeeming the same cheap pledge, each time with a different name.',
    'Three people have now asked about an item in their shop that nobody has come back for.',
    'A mother has come asking what her son got for a family heirloom he pledged.',
  ],
  'the cartographer': [
    'A patron has paid them to leave a valley off the new map and has given no reason.',
    'Land is being sold along a road that is on their best survey but was never built.',
    'Two of their old maps disagree about where a boundary runs, and both neighbours have a copy.',
    'A surveyor they trained has sold copies of their maps to the people the maps were meant to be kept from.',
  ],
  'the master fishmonger': [
    'Fish is being sold in the market cheaper than they can buy it, and nobody knows where it comes from.',
    'A buyer has been taking the whole catch every morning before the stalls open, and pays in strange coin.',
    'The customers are blaming them for scales that someone else has tampered with.',
    'Spoiled fish keeps being left at their stall overnight. The customers think it is their stock.',
  ],
  'the innkeeper': [
    'A guest has paid a month ahead and never leaves the room. The maid says the bed is never slept in.',
    'Two travellers who arrived separately were seen talking like old friends in the yard.',
    'They have found the gap in the floor of their best room where someone has been listening.',
    'A guest who never paid has left behind a list of names of people in this place.',
  ],
  "the network's spider": [
    'One of their informants is feeding them lies, and they do not yet know which.',
    'A message meant for them reached someone else first.',
    'Someone has started paying their people more for the same work.',
    'An informant they trusted wants out and is offering to tell every secret in return.',
  ],
  'the ropemaker': [
    'A rope of theirs parted under load last month and hurt someone. They say it was cut.',
    'A buyer has ordered more rope than any honest trade needs.',
    'Their hemp has come in short and poor two seasons running, from the same supplier.',
    'A customer wants an unmarked rope of a length that only makes sense for a climb.',
  ],
  'the lodge master': [
    'A member wants to resign and will not say why. Nobody has done that before.',
    'What is said inside the lodge is being repeated outside it.',
    'The lodge\'s oldest rule would bar its richest new member, and the member does not know.',
    "A founding member's grandchild has asked to see the lodge's first records, which name a crime.",
  ],
  'the toll-keeper': [
    { text: 'A carter keeps getting through without paying. They swear the paper the carter shows was forged.', excludes: ['crisis: under_siege'] },
    { text: 'The takings at the toll have risen, but less than the traffic has.', excludes: ['crisis: under_siege'] },
    'They have been offered a share to look the other way on one night each month.',
    { text: 'The carters blame them for the higher toll. The people who own the road raised it without telling the carters.', excludes: ['crisis: under_siege'] },
  ],
  'the undercity boss': [
    'A tunnel they did not dig has opened into one of theirs.',
    'Their lieutenants have started meeting without them.',
    'Someone above ground is paying for maps of their passages.',
    'A family has moved into one of their empty passages, and refuses to leave.',
  ],
  'the black marketeer': [
    'A buyer has asked for something they can get but should not sell.',
    { text: 'The goods keep arriving although their supplier has gone quiet.', excludes: ['crisis: under_siege'] },
    'Copies of their goods are being sold under their name.',
    'A customer paid them in coins that someone is now tracing back to them.',
  ],
  'the glassmaker': [
    'A batch of their glass came out in a colour they cannot make again. A buyer wants more of it.',
    'Their furnace was found cold one morning with the door barred from inside.',
    'An apprentice has run off with the recipe for their clearest glass.',
    'A buyer has ordered a great many panes in one exact size, for a building that does not seem to exist.',
  ],
  'the coaching-inn keeper': [
    'A coach came in with one passenger fewer than it left with, and the driver will not talk.',
    'Their best horses have been swapped for poorer ones overnight.',
    'A traveller left a locked case in their care a year ago and has written to say someone else will collect it.',
    { text: 'A driver carries a sealed box on every coach and hands it to a different rider at each stop.', excludes: ['crisis: under_siege'] },
  ],
  'the master smith': [
    'A customer has ordered and paid for a large number of blades without hilts.',
    'Their apprentice has been working the forge at night and will not show them what on.',
    'A tool of theirs was found where a theft took place.',
    'A lock they made for a rich house has been opened without a mark. The owner is asking who else has the pattern.',
  ],
  'the cobbler': [
    'A pair of boots left for mending had something sewn into the sole.',
    'A customer paid with a coin from a mint that closed before they were born.',
    'The footprints found at break-ins were left by boots they made.',
    'They have been paid in advance to make a child\'s boots with a hidden pocket in the heel.',
  ],
  'the lanista': [
    'Their best fighter has bought freedom with more money than a fighter could have saved.',
    'A patron has offered a fortune to have a fighter killed in the ring.',
    'Two of their fighters have sworn to kill each other outside the arena.',
    'A fighter they sold years ago has come back free and wealthy, and wants to buy the rest of their stable.',
  ],
  'the guildmaster of thieves': [
    'A job went wrong because someone inside the guild talked.',
    'A crew has started working their streets without paying the guild its share.',
    'They have been offered amnesty if they give up a certain name.',
    'A thief has handed back everything taken from one house. The guild has not been told why.',
  ],
  'the banker': [
    'A large loan they made and later sold on has been called in by its buyer.',
    'Two depositors have asked for all their money on the same morning.',
    'The security for a dead borrower\'s loan turns out to belong to someone else.',
    "A clerk has been lending depositors' money on the side at a higher rate, and the borrowers think the bank knows.",
  ],
  'the master furrier': [
    'Pelts are coming to market with marks of a trap nobody here sets.',
    'A buyer has asked for a coat of a fur that is meant to be forbidden.',
    'Their trappers no longer go to the north woods. None of them will talk about it.',
    'A trapper has brought in a pelt from an animal nobody here has seen for fifty years.',
  ],
  'the auctioneer': [
    'An item sold last month has been claimed by its true owner, who says it was stolen.',
    'Someone keeps bidding against the same buyer, and never wins.',
    'The heirs to an estate they are selling have not all agreed to the sale.',
    'People have started coming just to look at a lot that was paid for and never collected.',
  ],
  "the hospital's master": [
    'Medicines keep going missing from the stores, always the same number.',
    'A patient brought in last week is not who they said they were.',
    'A rich patron wants a bed kept free for someone who has not arrived yet.',
    'Two of the patients a nurse has been sending home early have died there.',
  ],
  'the dyer': [
    'The river below their vats has turned the wrong colour, and the fishers are blaming them.',
    'A buyer wants cloth dyed in a colour only one family is allowed to wear.',
    'Their mordant has been cut with something that fades in a month.',
    "The family whose land grows the plant for their best colour has stopped selling it.",
  ],
  'the stable master': [
    'A horse in their care died in the night, and its owner wants to know why.',
    'Someone hires a fast horse every new moon and brings it back lathered before dawn.',
    'A horse left with them has a brand that was burned over another.',
    'A rider has paid a year\'s keep for a horse that was reported stolen.',
  ],
  'the chandler': [
    'Grit in the wax has been making their candles sputter and spit.',
    'Every week a customer who lives alone buys enough lamp oil to light a hall.',
    'A rival is selling candles at a price that cannot cover the wax.',
    'A customer has ordered black candles in a number that matches the households on one street.',
  ],
  'the impresario': [
    'A letter has frightened their star performer, who will not talk about it.',
    'A show they staged last season is being copied, word for word, by another company.',
    'A patron has paid for a performance in a private house, and asked them to forget the address.',
    'Their company has been invited to perform for a family that ruined the last company to accept.',
  ],
  'the bath-keeper': [
    'Two men meet in the steam room every week and speak in a language nobody here knows.',
    'Bathers\' clothes go missing and come back searched.',
    'The water has started running foul because of something upstream.',
    'A bather\'s family says someone held the door shut when the bather collapsed in the hot room last week.',
  ],
  'the fuller': [
    'Cloth came back from their works shorter than it went in, and the weaver says it was cut.',
    'Their fulling earth has run out, and the only seller wants double.',
    'An apprentice has been taking cloth out at night and bringing it back by morning.',
    'A weaver they work for wants them to swear that cloth the weaver sold was lost in the vats.',
  ],
  'the skydock master': [
    'A vessel came in with its manifest torn out.',
    'A berth has been paid for a year ahead by a vessel nobody has ever seen.',
    'Two crews, both with papers, are fighting over the same berth.',
    'A crew has asked to dock without being written down, and has offered a year of fees in coin.',
  ],
  'the grove elder': [
    'An old tree in the grove has been neatly felled in the night and the wood taken away.',
    'A family wants to bury their dead in the grove, against its custom.',
    'Some of the offerings left in the grove were not made here.',
    'A child who goes to the grove alone at night has started speaking of things only the elders were told.',
  ],
});

/** The titles keyed here, for the pinned coverage arm. */
export const PERSON_HOOK_TITLES = Object.freeze(Object.keys(PERSON_HOOKS_BY_TITLE));
