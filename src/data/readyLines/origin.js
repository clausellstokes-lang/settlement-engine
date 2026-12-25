/**
 * data/readyLines/origin.js: READY LINES FOR "SETTLEMENT ORIGIN", LINE BY LINE (QUILLS 2, pool 2; the owner's order of 2026-12-22; for
 * the owner's striking). Read by domain/editKit/ready/origin.js alone: no birth draws them.
 *
 * THE FIRST LINE SAYS WHERE THE PLACE STANDS AND WHAT THAT IS LIKE, never why it was founded (that is the History's to tell):
 * `ORIGIN_PLACE_LINES`, by the arm the forge chooses (generators/narrative/settlementOriginProse.js :: ORIGIN_POOLS, which carries the
 * supply too: an isolated place that feeds itself, or falls short), with `isolated` for what all four of the isolated share; and
 * `ORIGIN_LAND_LINES`, by the terrain, on any route. `{ground}` is that module's GROUND_TOKEN.
 * THE SECOND LINE IS THE SIZE'S OWN: `ORIGIN_SIZE_LINES`, of the smallest two, of a city (any, short of food, fed) and of a metropolis.
 * A line of present traffic excludes a siege.
 */
const SIEGE = Object.freeze(['crisis: under_siege']);

export const ORIGIN_PLACE_LINES = Object.freeze({
  road: Object.freeze([
    { text: 'Nearly every house faces the road and keeps its washing and its rubbish at the back.', excludes: ['tier: >= city'] },
    'Anyone who asks for a house here is told how far it stands from the road.',
    'It stands on a road that is looked after by nobody in particular, so each stretch is as good as the people who live beside it.',
    'It lies on the road, and talk of a better way round is not welcome here.',
    'The road comes indoors here, as dust in dry weather and as mud in wet.',
    { text: 'The road leads somewhere more important in both directions, and people here have stopped minding.', excludes: ['tier: >= town'] },
    { text: 'It stands by the road, and children here earn a little by holding animals and carrying messages.', excludes: SIEGE },
    { text: 'Most who pass could just as well keep walking, and people here know a number of ways of persuading them to stop.', excludes: SIEGE },
    { text: 'The people in the last house see who is coming along the road before anyone else does.', excludes: SIEGE },
  ]),
  crossroads: Object.freeze([
    'It stands at a meeting of roads, and anyone who has to leave in a hurry has a choice of directions.',
    'Each road out of it has its own reputation, and people will say which one to avoid before they are asked.',
    'The crossing itself is nobody\'s ground, which is why agreements are made there.',
    'It lies where roads cross, and nobody uses the old one after dark.',
    { text: 'The households on one road hardly know those on the other, and each thinks that the crossing belongs to them.', needs: ['tier: >= village'] },
    { text: 'Where the roads meet there is always somebody asking the way.', excludes: SIEGE },
    { text: 'News comes in by more than one road here, and the versions seldom agree.', excludes: SIEGE },
    { text: 'Loads change hands where the roads meet, and a good many things here belonged to somebody else last week.', excludes: SIEGE },
    { text: 'A traveller who comes in by one road is asked what the others are like.', excludes: SIEGE },
  ]),
  river: Object.freeze([
    'Nobody here says left or right, only upstream and down.',
    'Most houses have a mark somewhere to show how high the water once came.',
    'It lies along the bank, and people keep whatever comes floating down.',
    'The best ground is nearest the river, and in a wet year it is under water.',
    'People here can tell what is happening upriver by the colour of the water.',
    'It stands by the river, and the far bank, though near enough to shout across, is spoken of as another country.',
    'Voices carry over the water here, so private talk is held on the landward side of the house.',
    { text: 'Boats come down easily and have to be hauled back up, so people here would sooner buy from upstream and sell down.', excludes: SIEGE },
  ]),
  'port.generic': Object.freeze([
    'The wharves are better built than any of the houses behind them.',
    'People here speak of those who went out by boat as still away, however long ago it was.',
    'Half the timber in the houses behind the wharves was once part of a boat.',
    'It lives beside its wharves, and anyone who stands looking at the water is taken to be waiting for somebody.',
    'A port settlement, where nobody throws away rope or a sound barrel.',
    { text: 'It is a port, and nearly everything that is sold here has been wet at least once.', excludes: SIEGE },
    { text: 'Crews ashore are noisy at night, and people in the houses nearest the wharves sleep as best they can.', excludes: SIEGE },
    { text: 'Goods cross the wharves quickly here, and nobody asks many questions about them.', excludes: SIEGE },
    { text: 'A port settlement, where a cargo is known to be late before its owner will admit it.', excludes: SIEGE },
  ]),
  'port.riverside': Object.freeze([
    'A river port, where people still talk about the last season of low water.',
    'Planks, rope and doors from broken barges have gone into half the houses of this river port.',
    'At this river port a marked post by the wharves shows how deep the water is, and people look at it before anything else.',
    'Anyone who can steer a loaded barge is respected here.',
    { text: 'Between one barge and the next there is little to do at this river port, and most of its quarrels start then.', excludes: SIEGE },
    { text: 'Nobody likes to send a barge away empty from this river port.', excludes: SIEGE },
    { text: 'The barges tie up nose to tail along the wharves, and whoever comes last waits longest to be unloaded.', excludes: SIEGE },
    { text: 'An inland river port, where the barge crews are blamed for whatever goes missing.', excludes: SIEGE },
    { text: 'The barges carry talk along with the cargo, so this river port has no secrets from the next one down.', excludes: SIEGE },
  ]),
  'port.coastal': Object.freeze([
    'A seaport, where people come early or late according to the tide.',
    'A coastal settlement, where the houses are built with their backs to the sea.',
    'The wind is the first thing people here talk about in the morning.',
    'People here know which ships pay their debts.',
    'Salt gets into everything here, so doors stick and iron rusts.',
    'It faces the sea, and a household with somebody out on it leaves a lamp in the window.',
    'What the sea throws up belongs to whoever reaches it first, and people here keep their boots by the door for it.',
    { text: 'Those who work the wharves know what is in most cargoes, and will say so for a small consideration.', excludes: SIEGE },
    { text: 'Strangers come to this seaport by the boatload and are hardly looked at; it is the one who arrives on foot who is remarked on.', excludes: SIEGE },
  ]),
  ground: Object.freeze([
    'Built {ground}, with a path down to the water that every household uses and nobody mends.',
    'It lies {ground}, and people here think twice about owning anything too heavy for a boat.',
    'It stands {ground}, and people listen to anyone who owns a share in a boat.',
    'Built {ground}, it has always had more to do with places across the water than with the ones next to it by land.',
    'Set {ground}, it has dealt by water with places that few people here have ever seen.',
    { text: 'It was built {ground}. Its trade goes by water, and people here look at the weather before they answer a question about prices.', excludes: SIEGE },
    { text: 'It stands {ground} and sends its goods off by water, so somebody has to wait for the boat in all weathers.', excludes: SIEGE },
    { text: 'It lies {ground}, and what it buys and sells goes by water, so everyone hopes for calm weeks.', excludes: SIEGE },
  ]),
  isolated: Object.freeze([
    'No trade road comes near it, and a caller nobody knows is taken to be lost.',
    'It lies well off the trade roads, so what breaks here is mended or kept for parts.',
    'The nearest trade road is a long way off, and many people here have never seen it.',
    'News reaches it late and in pieces.',
    'Set apart from the trade roads, it has words, measures and remedies that are used nowhere else.',
    'It is on the way to nowhere. Whoever comes here meant to, and will be asked about it.',
    'Isolated from the trade roads, it settles its own quarrels, since anyone else who might judge them is too far off to care.',
    'Far from any trade road. Those who leave seldom come back.',
  ]),
  'isolated.sustained': Object.freeze([
    'Off the trade roads and fed by its own ground: what is on the table here was alive or growing within a day\'s walk.',
    'It lies apart from the trade roads and has enough to eat, so pedlars find it hard to persuade anyone here that they lack something.',
    'It feeds itself, and it sees few strangers from one year to the next.',
    'Far from the trade roads, it lives on what it raises for itself; a thing from outside is kept on a shelf and shown to guests.',
  ]),
  'isolated.deficit': Object.freeze([
    'Set apart from the trade roads and short of food, it pays in advance for supplies and then waits.',
    'It lies off the trade routes and cannot quite feed itself, so whoever brings food in is given the best seat and asked no awkward questions.',
    'Isolated, and never quite fed by its own land: people here know to a sack what is coming and when it is due.',
    'Far from the trade roads and short of what it eats, it gives up something it would sooner keep each time supplies come in.',
  ]),
  'isolated.unsupplied': Object.freeze([
    'Far from the trade roads and short of what it eats, with nobody bringing more. No one here gets a second helping.',
    'It lies off the trade routes on ground that gives too little. Nothing comes in to make up the difference, and people are careful whom they ask to supper.',
    'Isolated and under-fed by its own land, it wastes nothing: what other places feed to animals is cooked here.',
    'No trade road reaches it and no food is brought in, and most of the talk here is about the next meal.',
  ]),
  'isolated.besieged': Object.freeze([
    'It always lay a long way from the trade roads. With the siege on, nobody can get past the last house.',
    'Isolated in the best of years and short of what it eats, it is now besieged, and nobody outside may know it yet.',
    'Far from any trade road, under siege and under-fed: help would be a long time coming even if it had been sent for.',
    'It lay off the trade routes and could not quite feed itself before the siege began. Now the food is counted every evening.',
  ]),
});

export const ORIGIN_LAND_LINES = Object.freeze({
  plains: Object.freeze([
    { text: 'The land is flat all round it, so a visitor is seen long before arriving.', excludes: SIEGE },
    'There is nothing on the plain to stop the wind, and people here build low and tie down whatever they value.',
    'It stands on open ground, and smoke on the horizon brings everybody out to look.',
    'On ground this level a small rise counts as a hill.',
  ]),
  hills: Object.freeze([
    'It lies among hills, and nothing here is on a level: a near neighbour by sight can be a long climb away.',
    'The hills hide it, and people who do not know the way often miss it.',
    'Rain leaves the hillsides quickly, and arrives in the lower houses all at once.',
    'Every path here goes up or down, so heavy things stay where they were last put.',
  ]),
  forest: Object.freeze([
    'The trees stand close around it, and the clearing has to be won back a little every year.',
    'It lies in the forest, where a person can be within call of home and thoroughly lost.',
    'Most things here are made of wood, and a fire left unwatched is not forgiven.',
    'It gets dark early under the trees, and people here go to bed early too.',
  ]),
  riverside: Object.freeze([
    'The ground by the river is soft, and the older houses lean a little towards the water.',
    'Mist off the river hides the lower houses until the middle of the morning, and some business is done before it lifts.',
    'River mud is good for the gardens, and gets carried into every house.',
    'A dry year uncovers stones in the river bed that people here would sooner not see.',
  ]),
  coastal: Object.freeze([
    'The shore moves a little every winter, and the path along it has been several different paths.',
    'The gulls know when people here eat, and nobody leaves food outside.',
    'Little will grow within reach of the spray, so gardens here are small and well fenced.',
    'On a clear day people here look out to sea; on a thick one they stop talking and listen.',
  ]),
  mountain: Object.freeze([
    'It stands on the mountainside, where the sun reaches some houses hours before others.',
    'Loose stone comes down most years, and people here can tell by the sound whether to look up or run.',
    'Whatever is not made here has been carried uphill, and people look after it accordingly.',
    { text: 'The climb is long and the air is thin, so visitors have to sit down before they can talk.', excludes: SIEGE },
  ]),
  desert: Object.freeze([
    'It stands in the desert, and a guest is offered water before being asked for a name.',
    'Work is done early and late here, and at noon nobody is out of doors.',
    'Sand has to be swept from the doors every morning.',
    'Water is never poured away here until it has been used several times over.',
  ]),
});

export const ORIGIN_SIZE_LINES = Object.freeze({
  small: Object.freeze([
    'There is one of most things here, and it is usually on loan to somebody.',
    'When two households quarrel, everyone else has to decide whether to be seen talking to both.',
    'No one here is out of earshot for long.',
    'A birth, a death or a new roof is a day\'s work for everybody.',
    'People here call out instead of knocking, because everyone knows the voice.',
    'A question asked at one end of the place has been answered at the other before the asker gets there.',
    'There are too few people here for anyone to do only one thing: whoever mends the tools may also sit up with the sick and settle an argument.',
    'Everybody here has seen everybody else at their worst.',
    'When one person here is laid up, somebody else has to do the work of two.',
  ]),
  city: Object.freeze([
    'Two people here can share a name and a trade and never meet.',
    'News from one part of it reaches the next as gossip.',
    'A newcomer can go unnoticed here for a year, and some of them come for that.',
    'There are people here who have never walked from one side of it to the other, and see no reason to.',
    'A person can start again here by moving to the far side of the place, and a good many have.',
    'Somebody always eats well here, whatever the year, and other people resent it.',
    'Nobody here could say exactly how many people live in it, though several are paid to know.',
    { text: 'Large enough for any trade to find customers, and for most swindles too.', excludes: SIEGE },
  ]),
  'city.short': Object.freeze([
    'It eats more than its own land gives, and a late delivery is noticed by the poor first and by everyone else within days.',
    'There are more mouths here than the land around can feed, so people start hoarding at the first rumour of a shortage.',
    'New households are welcome here for their labour, though it is hard to feed them all.',
    'Most people here have never met whoever grows their food, and only ask when the price goes up.',
  ]),
  'city.fed': Object.freeze([
    { text: 'It feeds itself, which is rare at this size.', excludes: ['crisis: hunger'] },
    { text: 'It is well enough fed for one end of it to keep up old grudges against the other.', excludes: ['crisis: hunger'] },
    { text: 'It raises enough to feed itself, and the farmers who bring the food in never let anyone here forget it.', excludes: ['crisis: hunger'] },
  ]),
  metropolis: Object.freeze([
    'Most people here have never seen the whole of it, and those who draw maps of it disagree.',
    'What is decided here is felt a long way off within the month.',
    'There is a part of it for every trade and every language, and each thinks that it is the middle.',
    'Many people come here so that nobody will notice them.',
    'Whole quarrels begin and end here without the next street hearing of them.',
    'Nobody runs all of it. Those in charge run the parts they can see.',
    'What has gone out of fashion here is still arriving in the rest of the region.',
    'Everyone here knows somebody who can arrange things, for a fee.',
    { text: 'Places a week\'s travel away set their prices by what was paid here, and grumble about it.', excludes: SIEGE },
  ]),
});
