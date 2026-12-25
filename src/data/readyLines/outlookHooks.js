/**
 * data/readyLines/outlookHooks.js: READY HOOKS FOR THE OUTLOOK OF THE ECONOMICS PAGE (QUILLS 2, the owner's order of 2026-12-22; for
 * the owner's striking). The forge writes one hook for a shortage it finds (generators/economy/foodBalance.js,
 * outlookHookSiblings.js); a maker who wants another picks one of these. Read by domain/editKit/ready/outlookHook.js alone: no
 * birth draws them.
 *
 * THE LAW OF A LINE: about that very shortage, and true beside every hook the forge can print in the category; someone wants
 * something, something stands in the way, and there is a thing to be done now; it gives no answer.
 */

/** Keyed by the hook's category as the settlement stores it. */
export const OUTLOOK_HOOK_LINES = Object.freeze({
  // the route the food came by is cut, and nobody knows why; the food is running out
  'Trade Disruption': Object.freeze([
    'The family of someone who was due in with the last load wants to know what became of it. They can pay a little, and would like to hear before the neighbours do.',
    'One seller still has fresh goods each morning, though nothing has come in for days. Others have noticed, and mean to find out tonight where they come from.',
    'Someone was found beside the route this morning, worn out and too frightened to say what they saw. People are quarrelling over who should be there when they speak.',
    'Whoever counts the food has found that it will run out sooner than people were told, and wants the count checked quietly by someone nobody here will suspect.',
    'There is another way round, long unused, and an old hand offers to guide a small load in along it. The last people who tried it came back without their goods and will not talk about it.',
    'A trader stranded here since the route closed will pay well for an escort out, and will not say what is in the one chest that has to go too.',
    'Goods meant for another place have stood here since the route was cut, and some of them can be eaten. The one who swore to guard them is asking for help before nightfall.',
    'The families who trade along the route blame one another for the silence, and each has offered to pay for proof against the others.',
    { text: 'A load is said to be lying abandoned a day away, close enough to fetch. Several groups are getting ready to go, and none of them has told the others.', excludes: ['crisis: under_siege'] },
  ]),
  // nothing can be bought from outside; what is here has to be shared out
  'Scarce Food': Object.freeze([
    'The food is to be shared out tomorrow, and the list of names has gone missing. Several people have offered to write it again from memory.',
    'A household with many children wants someone to speak for it before the shares are settled, because its last words to those in charge were not polite.',
    'Whoever weighs out the food has been offered a bribe, and wants a witness standing by when it is offered again.',
    'One of those who hold the food would sell cheaply to everyone, if somebody can keep the other holders from hearing of it until it is done.',
    'Marks have been found scratched beside each place where food is kept. Someone must sit up tonight and see who comes to read them.',
    'The food sold this week has been stretched with something, and several children are ill. The seller swears that it came like that, and names somebody well respected.',
    'An old woman, now dead, is said to have buried food against a time like this. Her heirs cannot agree on where, and would take help from someone who wants no share.',
    'The sick are to be given less, by a rule that nobody admits to having proposed. Their families want it undone before the next sharing out.',
    'People are giving up rings, tools and deeds for a few days of food, and one buyer takes only the deeds. A neighbour wants to know what they are wanted for.',
  ]),
  // food can still be bought from outside, and costs more every week
  'Trade Politics': Object.freeze([
    'Those who bring the food in want a paper signed before the next load, and it has a line in it that nobody here can explain. Someone must find out today what it means.',
    'Someone offers to buy food on behalf of everyone and asks for the money in advance. The offer comes well recommended, by people nobody has been able to find.',
    'A load that was paid for in advance has been sold again on the way to a higher bidder. The people who paid want it back, and do not much care how.',
    'Another settlement is bidding for the same food, and always seems to know the highest price that will be offered here. Somebody wants the next offer carried in secret.',
    'Some want to pay for food by selling a thing that belongs to everybody, and need an outsider to say what it is worth. Others will pay the same outsider to say nothing.',
    'A supplier will halve the price if a certain person here apologizes in public for an old insult. That person says that the insult was true.',
    'The accounts show that less food came in than was paid for. The one who signed for it is well liked, and asks for a few days before anyone is told.',
    'Word is going round that the price will double tomorrow, and people are emptying their purses today. A few would like to know who started it, and what they had to sell.',
    'The price is settled each week on a handshake, and this week nobody came to shake hands. Someone has to find out why without letting it be seen that people are worried.',
  ]),
  // there is less food than people need
  'Survival Crisis': Object.freeze([
    'A family has hidden food that was meant to be shared. One of its children has told a friend, and the friend is hungry and cannot keep a secret for long.',
    'Someone has been leaving food on the poorest doorsteps at night. The grateful want to give thanks, and the people whose food has gone missing want a word as well.',
    'The last of the seed for next year is locked away, and people gather outside it every evening. Whoever holds the key wants somebody to stand beside them.',
    'A sick neighbour was given a double share in secret, and others have found out. They are coming this evening to ask for the same, and there is not enough.',
    'Working animals are vanishing one by one, and the smell of cooking has been followed as far as a locked door. The owner of the next beast in line wants company tonight.',
    'Someone claims to know which roots and weeds can be eaten, and people have begun to take the advice. One of them is very ill, and nobody agrees on whether the weeds are to blame.',
    'Anyone caught stealing food is to be made an example of, and the first one caught is a child. A neighbour wants the child out of sight before anything is decided.',
    'Someone who died last week is still being counted when the food is shared. The family begs whoever has noticed to say nothing for a few more days.',
    { text: 'A hunter knows of game in a place where people here do not go, and will lead others to it if somebody first asks leave of those who forbade it.', excludes: ['crisis: under_siege'] },
    'Two old friends each say that the other has been stealing from a store they keep together. Neither will open it until someone they both trust is there to look.',
  ]),
  // nothing comes in by trade; a few hold what is left, at four times the price
  'Hoarded Food': Object.freeze([
    'A servant of one of those who hold the food says that there is far more of it than the owner admits, and will show where in return for a place to hide afterwards.',
    'Some of those who cannot pay mean to take the food tonight. One of them has a brother on the other side of the door, and wants it stopped without giving any names.',
    'One of the holders would sell at the old price, but fears what the others will do. Someone is wanted to stand by while it is done.',
    'Somebody is writing down every bargain made for food, to have them undone when this is over. The list has already been stolen once.',
    'A hoard was found empty this morning, with the lock whole and the owner frantic. If it becomes known, the price will double by noon.',
    'Rats have got into one of the hoards, and the owner would sooner lose all of it than admit it. A neighbour wants it saved while it can still be eaten.',
    'The holders have begun to take promises in place of payment, and two of them have been promised the same house. Both have just found out.',
    'People want to ask the holders for a fairer price, but nobody who owes them money dares to speak. Someone who owes nothing is wanted by this evening.',
    'Somebody inside one of the hoarding households is passing food to children through a window, and will soon be caught. The children have come looking for help.',
  ]),
  // one importer holds all the grain that comes in from outside
  'Trade Monopoly': Object.freeze([
    "Another supplier is willing to sell grain, but will only talk about it out of sight of the importer's friends. Somebody has to go and hear the price.",
    "A clerk who has left the importer's service wants to tell somebody where the last loads of grain went, and is afraid to walk home alone.",
    'The importer will lower the price for anyone who signs a promise to buy grain from nobody else. Many have signed, and none of them can say for how long.',
    "Sacks of grain sold as full are coming up short, and a buyer wants them weighed in front of witnesses. The importer's people have asked who will be holding the scales.",
    'Some people mean to stop the next load of grain before it reaches the importer, and have asked one of the carriers to look the other way. The carrier is frightened of both sides.',
    'The importer says that the grain is nearly gone, and shows an almost empty store to anyone who asks. A porter says that there is another one.',
    'Several households pooled their savings to buy a load of grain for themselves, and the purse has vanished. Only those who paid in knew where it was kept.',
    'The importer has fallen ill, and nobody else knows who sells the grain or what was agreed for the next load. The heirs would like that kept quiet.',
    "Old letters have been found about the importer's last rival, who gave up the grain trade very suddenly. The finder is offering them to more than one buyer.",
  ]),
  // the river is low: someone upstream has dammed or turned it
  'River Control': Object.freeze([
    'Boats loaded with grain lie stranded a short way off, and their crews will not wait much longer. Someone must bring it in overland before others think of it.',
    'The low water has uncovered something on the riverbed, and two families are both very anxious that nobody should look at it closely.',
    'Someone is to go upstream and ask for the river back, and the first person chosen has suddenly fallen ill. Whoever goes will carry a sealed letter and be told not to read it.',
    'Some of the young people have gathered tools and rope and mean to open the river again by night. One of them has begun to wonder who lives below the place.',
    'Fish are dying in the shrinking pools, and people gather them while they last. Some who ate them are ill, and whoever is nursing them wants a jar of water fetched from higher up.',
    'Those upstream say that the river was sold to them, and have sent a copy of the deed. The name at the foot of it belongs to a family that still lives here.',
    'Everyone draws from the last deep pool, and there are fights over it each morning. Someone from outside is wanted to keep the queue, since nobody here would be obeyed.',
    'A boatman says that an old channel could be opened in a few days, across land whose owner will not hear of it. The owner has agreed to talk, though not to anyone from here.',
    'Someone here is sending word upstream of how low the water and the food have fallen. Half of a letter has been found, and people want the other half.',
  ]),
  // ships lie across the harbour mouth, and nothing enters or leaves
  'Naval Blockade': Object.freeze([
    'Lights are shown from the shore after dark, and the ships answer. The first person found with a lantern will not be given time to explain, so someone had better find the right one.',
    'Somebody has offered to row out to the ships by night and ask what they want, for a price. Nobody is sure on whose behalf the offer was made.',
    'The ships have let it be known that a single vessel may leave. Every owner claims to be the one that was meant, and the crews have begun to fight about it.',
    'A captain who cannot leave has something aboard that must not be found there, and will pay to have it brought ashore unseen before the next search.',
    'Sailors with no pay and nowhere to sail are growing restless, and some will serve anyone who feeds them. The people who live by the water want them given something to do by tonight.',
    'Someone swam ashore from one of the ships and claims to know why they are here. The people hiding the swimmer want to know whether it is true.',
    'One pilot knows a channel close under the rocks, where a small boat might slip in with food. The pilot has not been seen since the ships came.',
    'The crews of the ships need fresh water, and someone along the shore is selling it to them. Some want it stopped, and others want to hear what the crews talk about.',
    'Goods that were to be shipped are rotting where they stand. The owners want them guarded, hungry people want them opened, and the first crate is expected to be broken open tonight.',
  ]),
  // bandits take the food caravans; there is a bounty; they looked like families in flight
  'Bandit Raids': Object.freeze([
    'A carter will drive the next load of food only with someone aboard who has not come for the bounty. Those who have, the carter says, are too quick with a blade.',
    'A child was found beside the road with a sack from the last stolen load, and will not say where home is. Some mean to let the child go and follow.',
    "A robbed carter was asked to describe the bandits, and recognized a cousin. The cousin's family would like the description changed before it is read out.",
    'The bandits knew which cart held food and which held straw. Someone wants the next load sent out with a different story told to each person who asks.',
    'Somebody has brought in a cloak and a knife and claims the bounty for a dead bandit. The cloak belongs to a man who was seen alive yesterday.',
    'Food was left at the roadside with a note asking that the carts be let through. It was taken, and an answer was left in a hand that somebody here knows.',
    'The bandits offer to guard the road themselves for a share of every load. Whoever carried the message is afraid to tell those who put up the bounty.',
    'Some carters pay a man they do not know for safe passage, and those who pay are not robbed. One of them has begun to ask what the money buys, and wants a witness at the next payment.',
  ]),
  // timber is short, for whatever reason
  'Resource Conflict': Object.freeze([
    'A half-built roof stands open over a family that has already paid for it. The builder says that the timber was sold to somebody else, and wants to know to whom.',
    'Beams are being stolen out of empty houses at night, and last night one of the houses was not empty. The people who live there want the thieves caught before dark.',
    'Someone is offering seasoned timber with the marks planed off, at a fair price and only after dark. A builder wants to know where it comes from before paying.',
    'An old building is to be pulled down for its timber, and one person insists that it must not be touched, and will not say why. Work is to begin tomorrow.',
    'The last good stack of timber was sold to two buyers, and both hold receipts. Each has hired people to fetch it, and all of them are coming in the morning.',
    'A family needs sound timber for a coffin and has been refused by everyone who has any. They will not say who has died, and they are in a hurry.',
    'A yard hand has been writing down good planks as rotten and passing them to a friend. The owner now wants to see the rotten ones, and the yard hand is looking for some.',
    'With so little timber there is little work for the carpenters. A visitor has been buying them drinks and asking which buildings are the weakest, and one of them has begun to regret the answer.',
    'One dealer has the only long beams left, and will give them to whoever brings back a small box that was taken from him. He knows who has it, and will say so only once the bargain is struck.',
  ]),
  // iron is short, in a war or in peace
  'Strategic Resource': Object.freeze([
    'Someone is buying up broken tools, hinges and nails and having them taken away at night. People who need the iron for repairs want to know where it goes.',
    'A family owns an iron chest that nobody can open, and has been offered more for the metal than for anything likely to be inside. They would like it opened before they decide.',
    'Door bolts and shutter bars are being stolen for the iron, and a house without a bolt is easily robbed. Somebody has noticed which houses were chosen first.',
    'A dealer swears that the new nails are good iron, and a scaffold put up with them has come down. The dealer wants them judged by somebody who owes nobody here a favour.',
    'There is talk of digging up old graves for the iron that was laid in them. A family whose dead lie there wants someone to sit up with them tonight.',
    'The last sound saw in the neighbourhood is shared by several households, and it has not come back from the latest of them. Nobody wants to be the one to ask.',
    { text: 'Someone was sent to find out why iron is so hard to get, and came back with a broken arm and no wish to talk. The people who sent them are looking for somebody else.', excludes: ['crisis: under_siege'] },
    'Iron set aside for mending tools went missing on the night after an order for blades was refused. Those who are waiting for the tools want it back.',
    'A small store of iron stands under guard and is promised to someone else. One of the guards is badly paid, and has begun to ask what it would be worth.',
  ]),
  // more is eaten than is grown, and the rest is brought in
  'Import-Dependent': Object.freeze([
    'Most of the next load of food is already promised to people who paid in advance, and the rest have just found out. They want to see the names before it is unloaded.',
    'The merchant who sells the food wants a young person from here to come and work for a year as surety. One has offered to go, and the parents want to know why.',
    'A field that could feed many lies unsown, because two heirs cannot agree on whose it is. Whoever brings them together will be thanked by everyone except the merchant.',
    'The last food brought in is mouldy under the top layer, and the seller is already on the way home. Someone quick could still catch up.',
    'Another seller has stopped a short way off with a load of food, says that a warning came not to bring it in, and would like to know from whom.',
    'Somebody has been selling food to outsiders at night, while the rest pay to have it brought in. The cart tracks end at a respectable door.',
    'The one who bargains for the food each year is ill and has named nobody to do it instead. The seller comes tomorrow, and has never agreed to deal with anyone else.',
    'The agreement for buying food runs out this month, and the only copy is with a person who has quarrelled with everybody. It must be read before the seller comes.',
    'The seller will take an old heirloom of the place in payment for food, and is oddly exact about which one. Some want to know what it is before it goes.',
  ]),
  // a small gap: nearly enough food
  Pressured: Object.freeze([
    'There is enough food if everyone eats a little less, and one household plainly does not. The neighbours want somebody with good manners to raise the matter.',
    'A buyer from outside has offered a fine price for food that the place can hardly spare. One owner has accepted in secret, and needs carters who do not talk.',
    'Some want to clear new ground for planting, on land that the old people say should be left alone. They will not say why in front of the children.',
    'Snares have been found where nobody is supposed to hunt. The finder knows the knots, and would rather that somebody else said whose they are.',
    'A merchant offers to make up what is missing, and asks only that the oldest person here answer one question. The oldest person here refuses to hear it.',
    'A little food goes missing from several stores, always on the same night of the week. The owners think that it is need, and would like to talk before anyone shouts.',
    'Someone who came asking for food was turned away, which is not the custom here, and has not gone far. People have grown uneasy about who it was, and want somebody else to go and ask.',
    'Someone wants a hidden store of food moved tonight, before the neighbours hear of it. A grandchild has already told most of them.',
    'Two families lay claim to a strip of good ground that nobody has sown, and both mean to dig it over at dawn tomorrow. Each has asked its friends to come.',
  ]),
});
