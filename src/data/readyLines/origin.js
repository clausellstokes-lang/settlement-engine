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
    { text: 'Nearly every house turns its best side to the road, and keeps its washing, its quarrels and its rubbish at the back.', excludes: ['tier: >= city'] },
    'Distances here are told from the road: hard by it, set back from it, or out of sight of it.',
    'It stands on a road that is looked after by nobody in particular, so each stretch is as good as the people who live beside it.',
    'It lies on a road that other places also want, and news of a better way round is never welcome here.',
    'Dust or mud, according to the weather, the road comes indoors here whether it is asked to or not.',
    { text: 'The road leads somewhere more important in both directions, and people here have stopped minding.', excludes: ['tier: >= town'] },
    { text: 'It stands by the road, and children here learn early to hold an animal, carry a message and ask for the money first.', excludes: SIEGE },
    { text: 'Most who pass could just as well keep walking, and people here know a number of ways of persuading them to stop.', excludes: SIEGE },
    { text: 'Somebody here is always the first to see who is coming along the road, and makes use of the time before the rest find out.', excludes: SIEGE },
  ]),
  crossroads: Object.freeze([
    'It stands at a meeting of roads, and anyone who has to leave in a hurry has a choice of directions.',
    'Each road out of it has its own reputation, and people will say which one to avoid before they are asked.',
    'The crossing itself is nobody\'s ground, which is why agreements are made there.',
    'It lies where roads cross, and people give directions by them: the good road, the old road, and the one that nobody uses after dark.',
    { text: 'The households on one road hardly know those on the other, and each thinks that the crossing belongs to them.', needs: ['tier: >= village'] },
    { text: 'Where the roads meet there is always somebody asking the way, and a wrong answer can cost a traveller a day.', excludes: SIEGE },
    { text: 'It hears the same news from more than one direction, and has learned to wait for the second version.', excludes: SIEGE },
    { text: 'Loads change hands where the roads meet, and a good many things here belonged to somebody else last week.', excludes: SIEGE },
    { text: 'A traveller who comes in by one road is asked about the others, and one with nothing to tell is thought to be hiding something.', excludes: SIEGE },
  ]),
  river: Object.freeze([
    'The river is the measure of everything here: nobody says left or right, only upstream and down.',
    'Every household has a mark somewhere for how high the water came, and no two of the marks agree.',
    'It lies along the bank, and whatever comes floating down is looked at, argued over and usually kept.',
    'The ground nearest the river is the best there is, and in a wet year it is worth nothing at all.',
    'People here can tell what is happening upriver by the colour of the water.',
    'It stands by the river, and the far bank, though near enough to shout across, is spoken of as another country.',
    'Voices carry over the water here, so private talk is held on the landward side of the house.',
    { text: 'Boats come down easily and have to be hauled back up, so people here would sooner buy from upstream and sell down.', excludes: SIEGE },
  ]),
  'port.generic': Object.freeze([
    'The wharves are the best-built thing in the place, and the houses behind them show where the money ran out.',
    'People here speak of those who went out by boat as still away, however long ago it was.',
    'Half the timber in the houses behind the wharves was once part of a boat.',
    'It lives beside its wharves, and anyone who stands looking at the water is taken to be waiting for somebody.',
    'A port settlement, where rope is never thrown away and a sound barrel is as good as money.',
    { text: 'It is a port, and nearly everything that is sold here has been wet at least once.', excludes: SIEGE },
    { text: 'Crews ashore keep their own hours, and the houses nearest the wharves have learned to sleep through them.', excludes: SIEGE },
    { text: 'Goods cross the wharves faster than the questions about them, and nobody is paid to hurry the questions.', excludes: SIEGE },
    { text: 'A port settlement, where a cargo is known to be late before its owner will admit it.', excludes: SIEGE },
  ]),
  'port.riverside': Object.freeze([
    'A river port, where a season of low water is talked of like a death in the family.',
    'Planks, rope and doors from broken barges have gone into half the houses of this river port.',
    'A river port lives by the depth of its water: there is a marked post by the wharves, and people look at it before they look at the sky.',
    'A river port, where a person\'s worth is reckoned by what they can lift, steer or talk down in price.',
    { text: 'Between one barge and the next there is little to do at this river port, and most of its quarrels start then.', excludes: SIEGE },
    { text: 'A river port: the barges come in heavy and go out light, or the other way about, and every bargain here allows for it.', excludes: SIEGE },
    { text: 'The barges tie up nose to tail along the wharves, and whoever ties up last is the last to be unloaded and the first to complain.', excludes: SIEGE },
    { text: 'An inland river port, where the barge crews are blamed for whatever goes missing, including things they never came near.', excludes: SIEGE },
    { text: 'This river port keeps no secrets from the next one down: the barges carry the talk along with the cargo.', excludes: SIEGE },
  ]),
  'port.coastal': Object.freeze([
    'A seaport: people here are early or late by the tide, and nobody thinks to apologise for it.',
    'A coastal settlement, where the houses turn their backs to the sea and the people do not.',
    'The wind is the first thing spoken of here in the morning, and half the day\'s plans are undone by it.',
    'Ships are known here by their debts as much as by their names.',
    'Salt gets into everything: the doors stick, the iron rusts, and a new coat is old within the year.',
    'It faces the sea, and a household with somebody out on it leaves a lamp in the window without being asked why.',
    'What the sea throws up belongs to whoever reaches it first, and people here keep their boots by the door for it.',
    { text: 'Those who work the wharves know what is in most cargoes, and will say so for a small consideration.', excludes: SIEGE },
    { text: 'Strangers come to this seaport by the boatload and are hardly looked at; it is the one who arrives on foot who is remarked on.', excludes: SIEGE },
  ]),
  ground: Object.freeze([
    'Built {ground}, with a path down to the water that every household uses and nobody mends.',
    'It lies {ground}, and anything too heavy for a boat is reckoned here to be too heavy to own.',
    'It stands {ground}, and a person who owns a share in a boat is listened to a little longer than one who does not.',
    'Built {ground}, it has always had more to do with places across the water than with the ones next to it by land.',
    'Set {ground}, it has dealt by water with places that few people here have ever seen, and everyone has a firm opinion of them.',
    { text: 'It was built {ground}. Its trade goes by water, and people here look at the weather before they answer a question about prices.', excludes: SIEGE },
    { text: 'It stands {ground} and sends its goods off by water, so somebody has to wait for the boat in all weathers.', excludes: SIEGE },
    { text: 'It lies {ground}, and what it buys and sells goes by water: a calm week is talked of here as money in the hand.', excludes: SIEGE },
  ]),
  isolated: Object.freeze([
    'No trade road comes near it, and a stranger at the door is taken to be lost, hiding or selling something.',
    'It lies well off the trade roads, so what breaks here is mended, and what cannot be mended is put by in case one day it can.',
    'The nearest trade road is far enough away that people describe it differently, and few of them have checked.',
    'News reaches it late and in pieces, and is argued into shape by people who were not there.',
    'Set apart from the trade roads, it has words, measures and remedies that are used nowhere else.',
    'It is on the way to nowhere. Whoever comes here meant to, and will be asked about it.',
    'Isolated from the trade roads, it settles its own quarrels, since anyone else who might judge them is too far off to care.',
    'Far from any trade road. People here speak of leaving as a thing that is done once.',
  ]),
  'isolated.sustained': Object.freeze([
    'Off the trade roads and fed by its own ground: what is on the table here was alive or growing within a day\'s walk.',
    'It lies apart from the trade roads and has enough to eat, so pedlars find it hard to persuade anyone here that they lack something.',
    'It feeds itself and sees few strangers, and the two facts are thought here to be connected.',
    'Far from the trade roads, it lives on what it raises for itself; a thing from outside is kept on a shelf and shown to guests.',
  ]),
  'isolated.deficit': Object.freeze([
    'Set apart from the trade roads and short of food, it pays in advance for supplies and then waits.',
    'It lies off the trade routes and cannot quite feed itself, so whoever brings food in is given the best seat and asked no awkward questions.',
    'Isolated, and never quite fed by its own land: people here know to a sack what is coming, when it is due and who is late with it.',
    'Far from the trade roads and short of what it eats, it gives up something it would sooner keep each time supplies come in.',
  ]),
  'isolated.unsupplied': Object.freeze([
    'Far from the trade roads and short of what it eats, with nobody bringing more: a second helping is something old people describe.',
    'It lies off the trade routes on ground that gives too little. Nothing comes in to make up the difference, and people are careful whom they ask to supper.',
    'Isolated and under-fed by its own land, it wastes nothing: what other places feed to animals is cooked here.',
    'No trade road reaches it and no food is brought in, so tomorrow\'s meal is a subject of conversation today.',
  ]),
  'isolated.besieged': Object.freeze([
    'It always lay a long way from the trade roads. With the siege, the distance has come right up to the last house.',
    'Isolated in the best of years and short of what it eats, it is now besieged, and nobody outside may know it yet.',
    'Far from any trade road, under siege and under-fed: help would be a long time coming even if it had been sent for.',
    'It lay off the trade routes and could not quite feed itself before the siege began. Now the food is counted every evening.',
  ]),
});

export const ORIGIN_LAND_LINES = Object.freeze({
  plains: Object.freeze([
    { text: 'The land is flat all round it, so a visitor is seen long before arriving and talked about for most of that time.', excludes: SIEGE },
    'There is nothing on the plain to stop the wind, and people here build low and tie down whatever they value.',
    'It stands on open ground, where a column of smoke on the horizon is everybody\'s business.',
    'On ground this level a small rise counts as a hill, and the households on it are thought to look down on the rest.',
  ]),
  hills: Object.freeze([
    'It lies among hills, and nothing here is on a level: a near neighbour by sight can be a long climb away.',
    'The hills hide it from most directions, which is a comfort until somebody has to be looked for.',
    'Rain leaves the hillsides quickly, and arrives in the lower houses all at once.',
    'Every path here goes up or down, so heavy things stay where they were last put.',
  ]),
  forest: Object.freeze([
    'The trees stand close around it, and the clearing has to be won back a little every year.',
    'It lies in the forest, where a person can be within call of home and thoroughly lost.',
    'Most things here are made of wood, and a fire left unwatched is not forgiven.',
    'The light goes early under the trees, and so do most of the people.',
  ]),
  riverside: Object.freeze([
    'The ground by the river is soft, and the older houses lean a little towards the water.',
    'Mist off the river hides the lower houses until the middle of the morning, and some business is done before it lifts.',
    'River mud is good for the gardens and bad for everything else, and is carried into both.',
    'A dry year uncovers stones in the river bed that people here would sooner not see.',
  ]),
  coastal: Object.freeze([
    'The shore moves a little every winter, and the path along it has been several different paths.',
    'The gulls know the hours of the place better than its children do, and are quicker to a meal.',
    'Little will grow within reach of the spray, so gardens here are small, fenced with whatever was to hand, and jealously kept.',
    'On a clear day people here look out to sea; on a thick one they stop talking and listen.',
  ]),
  mountain: Object.freeze([
    'It stands on the mountainside, where the sun reaches some houses hours before others, and this is held against them.',
    'Loose stone comes down most years, and people here can tell by the sound whether to look up or run.',
    'Whatever is not made here has been carried uphill, and people look after it accordingly.',
    { text: 'The climb is long and the air is thin, so visitors arrive with less breath for bargaining.', excludes: SIEGE },
  ]),
  desert: Object.freeze([
    'It stands in the desert, and a guest is offered water before being asked for a name.',
    'Work is done early and late here, and anyone abroad at noon is either a stranger or in trouble.',
    'Sand has to be swept from the same doors every morning, and nobody remembers a day when it was finished.',
    'Water is never poured away here. It is used several times over, and a household is judged by the last of them.',
  ]),
});

export const ORIGIN_SIZE_LINES = Object.freeze({
  small: Object.freeze([
    'There is one of most things here, and it is usually on loan to somebody.',
    'When two households quarrel, everyone else has to decide whether to be seen talking to both.',
    'No one here is out of earshot for long, and most people have learned to pretend that they are.',
    'A birth, a death or a new roof is a day\'s work for everybody.',
    'People here call out instead of knocking, because everyone knows the voice.',
    'A question asked at one end of the place has been answered at the other before the asker gets there.',
    'There are too few people here for anyone to do only one thing: whoever mends the tools may also sit up with the sick and settle an argument.',
    'Everybody here has seen everybody else at their worst, and is too polite to say when.',
    'When one person here is laid up, somebody else does the work of two and remembers it.',
  ]),
  city: Object.freeze([
    'Large enough that two people can share a name, a trade and a street and never meet.',
    'Large enough that news from one part of it reaches the next as gossip.',
    'Large enough that a newcomer can go unnoticed for a year, which is why some of them come.',
    'There are people here who have never walked from one side of it to the other, and see no reason to.',
    'A person can start again here by moving to the far side of the place, and a good many have.',
    'Large enough that somebody always eats well here, whatever the year, and large enough for that to be resented.',
    'Nobody here could say exactly how many people live in it, though several are paid to know.',
    { text: 'Large enough for any trade to find customers, and for any swindle to find them twice.', excludes: SIEGE },
  ]),
  'city.short': Object.freeze([
    'It eats more than its own land gives, and a late delivery is noticed by the poor first and by everyone else within days.',
    'There are more mouths here than the land around can feed, so a rumour of short supply does as much harm as the thing itself.',
    'Large enough that every new household is welcome for its labour and regretted for its appetite.',
    'Most people here have never met whoever grows their food, and only ask when the price goes up.',
  ]),
  'city.fed': Object.freeze([
    { text: 'It feeds itself, which at this size is rarer than people here suppose.', excludes: ['crisis: hunger'] },
    { text: 'Large enough to hold grudges between one end and the other, and well enough fed to have the time for them.', excludes: ['crisis: hunger'] },
    { text: 'It raises enough to feed itself, and the farmers who bring the food in never let anyone here forget it.', excludes: ['crisis: hunger'] },
  ]),
  metropolis: Object.freeze([
    'Most people here have never seen the whole of it, and those who draw maps of it disagree.',
    'A decision made here in the morning is a hardship somewhere else by the end of the month.',
    'There is a part of it for every trade, every language and every kind of trouble, and each thinks that it is the middle.',
    'People come here to be noticed or to stop being noticed, and it serves both without comment.',
    'It is large enough that whole quarrels begin, run their course and end without the next street hearing of them.',
    'Nobody runs all of it. Those in charge run the parts they can see.',
    'What has gone out of fashion here is still arriving in the rest of the region.',
    'Everyone here knows somebody who knows somebody, and charges for the introduction.',
    { text: 'Places a week\'s travel away set their prices by what was paid here, and grumble about it.', excludes: SIEGE },
  ]),
});
