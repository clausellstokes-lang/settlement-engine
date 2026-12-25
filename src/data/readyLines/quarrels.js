/**
 * data/readyLines/quarrels.js: THE KINDS OF CONFLICT A MAKER MAY CHOOSE BETWEEN TWO POWERS (R121; the owner's words of about 18:10 UTC on
 * 2026-12-22, "apply that tie design to active conflicts between powers"), and six ready conflicts of each. For the owner's striking.
 *
 *   label    the kind's name on a conflict's page
 *   issues   every issue of the forge's own table (generators/power/conflictIssues.js) that is of this kind, as it is spelt there: each
 *            issue stands in exactly one kind (tests/domain/townEdit/setQuarrel.test.js)
 *   lines    conflicts of the house's own: the issue, what is at stake, and one hook. No birth draws them
 *
 * THE LAW OF A LINE: true of any two powers in any place, whatever stands or is lacking there; it names nobody and nothing of the
 * settlement, and holds no figure. An issue is a phrase that reads on after "in conflict over"; a hook is someone who wants something, what
 * stands in the way, and a thing to be done now, and gives no answer.
 */

/** @typedef {{ issue: string, stakes: string, hook: string }} QuarrelLine */
/** @typedef {{ label: string, issues: ReadonlyArray<string>, lines: ReadonlyArray<QuarrelLine> }} QuarrelKind */

/** @param {string} label @param {string[]} issues @param {Array<[string, string, string]>} lines @returns {QuarrelKind} */
const kind = (label, issues, lines) => Object.freeze({
  label, issues: Object.freeze(issues), lines: Object.freeze(lines.map(([issue, stakes, hook]) => Object.freeze({ issue, stakes, hook }))),
});

/** @type {Readonly<Record<string, QuarrelKind>>} */
export const QUARREL_KINDS = Object.freeze({
  arms: kind('Arms and defence', [
    'Military conscription of guild apprentices', 'A mercenary contract being disputed by both parties', 'Who commands when danger comes',
    'The cost of keeping the guard', 'Billeting of armed men on households', 'Arms kept by those with no right to bear them',
    'Who holds the keys to the gate at night', 'Repairs to the walls, and who must pay for them', 'Authority over military conscription lists',
    'Control of the requisition enforcement apparatus',
  ], [
    ['Weapons missing from a locked store', 'Trust, and the weapons themselves', 'The lock was not broken, and only two people had a key. One of them has asked for help before the other is asked questions.'],
    ['Who may go armed to a meeting', 'Safety at the table', 'Every blade is to be left at the door next time, and someone has already been paid to see that one of them is not.'],
    ['Armed men hired without a word to the other side', 'Peace between them', 'The hired men have not been told whom they are to fight, and one of them wants to find out before the day comes.'],
    ['A sword taken in an old fight', 'A token of victory', 'The sword has gone from the wall where it hung, and each side offers a reward for it that it cannot pay.'],
    ['Who must stand guard at night, and how often', 'Sleep and safety', 'Nobody stood guard last night, and something was taken. Someone who saw it go will speak only in private.'],
    ['An alarm raised for nothing', 'Being believed next time', 'The one who raised the alarm swears that there was something out there, and will pay for company to go and look.'],
  ]),
  authority: kind('Authority', [
    'Succession to a council seat', 'Who speaks for the place to outsiders', 'A ruling that one power refuses to obey',
    'A privilege that one side says has lapsed', 'The upkeep of the roads', 'Legitimacy of the current governing authority',
    'Whether to open back-channel negotiations with the insurgency', 'Control of the documentation and registration process for new arrivals',
    'Whether to suppress, contain, or negotiate with the revolt leadership', 'Accountability for the conditions that produced the revolt',
    'Degree of collaboration with the occupying authority',
  ], [
    ['Who may call the people together', 'The right to be heard', 'A gathering has been called for tonight, and nobody admits to having called it.'],
    ['A decision taken while one side was away', 'A say in what is decided', 'The decision was written down, and a line has been added since in another hand.'],
    ['Which of the two must be asked first', 'Rank', 'A family has asked one side for leave and been given it. The other has sent word that the leave is worth nothing.'],
    ['An old promise that one side would always give way', 'Rights handed down', 'The only person who heard the promise made is very old, and has agreed to tell it once more, to someone with no stake in it.'],
    ['A seal used without leave', 'The worth of a signed word', 'Something sealed in both names is being shown about, and one of the two had never seen it before.'],
    ['Orders given to people who serve the other', 'The loyalty of those people', 'A man was given two orders that cannot both be obeyed, and has until morning to choose.'],
  ]),
  crime: kind('Crime', [
    'Protection money taken from traders', 'Stolen goods sold openly', 'Goods taken and offered back for a price',
    'A gaming debt that one side will not honour', 'A stolen thing that both sides want returned quietly',
  ], [
    ["A theft that each side lays at the other's door", 'Good name and lost goods', 'What was stolen has been left on a doorstep, whole, with a note asking for silence.'],
    ['Money paid to have someone look away', 'Proof of a bribe', 'The one who took the money wants to give it back, and is afraid of what will happen when the purse returns.'],
    ['A known thief who is always let go', 'Justice, and who bends it', 'The thief has offered to say who protects him, if someone will keep him safe until he has said it.'],
    ['Goods that vanished while one side was minding them', 'The cost of the loss', "One of the missing things has turned up in a child's hands, and the child says that it was a present."],
    ['Threats sent without a name', 'Fear, and who gains by it', 'The letters are all in one hand. Someone has recognized it, and has come to ask what to do.'],
    ['A false witness, and who paid for him', 'The worth of an oath', 'The witness has begun to spend more than he earns, and his wife has asked someone to find out why.'],
  ]),
  faith: kind('Faith', [
    'Trading on holy days', 'Tithes owed on trade', 'A preacher who denounces the other power', 'Rites refused to members of the other power',
    'Who keeps the register of births and deaths', 'A burial ground that is nearly full', 'The keeping of a holy thing', 'The teaching of children',
    'Alms, and who decides who receives them', 'Sanctuary given to a wanted person', "Custody of the settlement's religious records and property",
    'Whether the governing authority should formally declare a religious allegiance',
  ], [
    ['An oath sworn and not kept', 'What is owed to heaven', 'The one who swore has fallen ill, takes it for a judgement, and wants somebody to put the matter right quietly.'],
    ['Whether work may be done on a holy day', 'Custom and conscience', 'Someone worked through the last holy day behind closed shutters, and a neighbour now wants paying for saying nothing.'],
    ['A blessing given to one side and refused to the other', 'The favour of the faithful', 'The one who refused the blessing will not give a reason, and has asked for company on the walk home.'],
    ['A grave that one side wants moved', 'Respect for the dead', 'Flowers are left on the grave every week, and whoever leaves them has begun to leave a knife as well.'],
    ['An omen that each side reads its own way', 'Public belief', 'The child who first saw the sign now says that she was told to see it.'],
    ['A vow of silence that somebody has broken', 'Things told in confidence', 'What was told in confidence is being repeated word for word, and only one person could have heard it.'],
  ]),
  honour: kind('Honour', [
    'Blame for a costly failure last season', 'Precedence at public gatherings', 'A broken betrothal', 'Credit for a success both claim',
    'An insult given in public and not withdrawn', 'Who is to host an important visitor', 'An old feud between their founders',
    'Rumours spread by one about the other',
  ], [
    ['A jest that went too far', 'Dignity', 'The one who made the jest is willing to say sorry, but only where nobody can see.'],
    ['A gift sent back unopened', 'Good manners between them', 'The gift is still wrapped, and whoever carried it back swears that something inside it moved.'],
    ['A challenge that was never answered', 'The name of coward', 'A day for the answer has been named at last, and one side is looking for someone to stand in its place.'],
    ['A name left out when thanks were given', 'Gratitude', 'Someone has offered to read the names again, all of them, and has been told by both sides not to.'],
    ['Who saved whom in an old danger', 'A debt of honour', 'Two people each have half of the same torn token, and each says that it proves their story.'],
    ['A seat of honour given to the wrong person', 'Rank before witnesses', 'The same table is to be laid again in a few days, and the one who lays it has been offered money by both sides.'],
  ]),
  property: kind('Land and property', [
    'Church land claims on guild property', 'Ownership of a disputed building', 'Rents and dues owed on land', 'A boundary between their holdings',
    'Use of a shared yard and cart-way', 'A bequest left to both and worded badly', 'A right of way across private land',
    'An inheritance with two claimants', 'Service owed by tenants, and how much',
    'Allocation of housing and resources between established residents and newcomers',
  ], [
    ['A house that stands empty', 'The use of the house', 'There was a light in the empty house last night, and each side says that it has nobody there.'],
    ['A yard wall that fell, and who must raise it again', 'Stone, labour and pride', 'Something was found in the rubble that neither side will admit to having hidden there.'],
    ["Things left in one side's keeping", 'What was entrusted', 'The box was to stay shut for a year. It has been opened, and closed again with great care.'],
    ['A shared storehouse, and who holds the key', 'Room, and what is kept in it', 'There are more sacks in the storehouse than either side put there, and nobody has dared to open one.'],
    ['A sale that one side says was never agreed', 'The property and its price', 'The buyer has already moved in, and each side wants somebody else to ask him to leave.'],
    ['Ground that both want to build on', 'Room to grow', 'Stakes and cord are laid out on the ground every night and are gone by morning, and both sides want to know who takes the trouble.'],
  ]),
  law: kind('Law and order', [
    'Jurisdiction over a disputed arrest', 'Punishment of a member who struck a local man', 'A death that each side blames on the other',
    'Rough handling of local people by the watch', 'A curfew, and who is exempt from it', 'Control of the escape routes and networks supporting the revolt',
  ], [
    ['A fight after dark, and who began it', 'Fines and blame', 'Somebody lost a ring in the fight, and has offered more for it than it can be worth.'],
    ['A punishment that one side calls too light', 'Justice', 'Someone means to finish the punishment tonight, and a friend of theirs wants it stopped.'],
    ['Somebody who has gone missing', 'The truth of it', 'The missing person has been seen, alive and well, by someone who has been told to say nothing.'],
    ['Who may search a house, and when', 'Privacy behind a door', 'A house is to be searched in the morning. Someone inside has one night to move something heavy.'],
    ['A quarrel between neighbours that each side has taken up', 'Peace among neighbours', 'The neighbours themselves made it up days ago, and neither side will let them say so.'],
    ['A confession that one side says was forced', 'Guilt or innocence', 'The one who confessed cannot have been there, and has begged that nobody ask why.'],
  ]),
  loyalty: kind('Loyalty', [
    'Members leaving one power for the other', 'A broken promise of support', 'A member held by the other side',
    'A marriage between the two camps that one side opposes',
  ], [
    ['Somebody who serves both of them', 'The better claim to a servant', 'Both sides have asked the same person for the same secret, and want it by tomorrow.'],
    ['Old friends told to stop meeting', 'Friendship against duty', 'The two friends have met every week all the same, and last time somebody followed one of them there.'],
    ["A leader's child who prefers the other side", 'Family', 'The child has not been home for two nights, and neither side will say so to the other.'],
    ['A secret meeting that one side was not told of', 'Trust', 'Somebody left a glove behind at the meeting, and it belongs to someone who swears they were not there.'],
    ['Help that came too late', 'Trust in a bad hour', 'The one who was sent for help set out in good time, and will not say what happened on the way.'],
    ["An offer made to one side's most trusted person", 'The loss of a right hand', 'The offer has been accepted in writing and refused aloud, and the paper is worth a great deal to somebody.'],
  ]),
  magic: kind('Magic', [
    'Arcane research permit regulations', 'Payment for spellwork done and disputed', 'Magic used in public without leave',
  ], [
    ['A charm that one side swears is a curse', 'Fear', 'The charm was buried deep, and this morning it was back on its nail.'],
    ['A book that one side wants burned', 'Dangerous learning', 'The book is to be burned at dusk, and someone has offered good money for a copy of one page.'],
    ['Bad luck, and who sent it', 'Blame', 'The bad luck began on the day a wanderer was turned away, and someone wants that wanderer found.'],
    ['Whether a healing was honest', 'Hope, and what it costs', 'The one who was healed is in hiding, and has asked for help to stay there.'],
    ['A sealed box that nobody will open', 'The contents of the box', 'The seal was whole last night. It is whole this morning too, but it is not the same seal.'],
    ['A fortune told to one side about the other', 'Public belief', 'Half of what was foretold has already happened, and someone was seen helping it along.'],
  ]),
  money: kind('Money', [
    'Control of the dock taxation authority', 'An unpaid debt between the two powers', 'A loan called in early', 'An account of public money',
    'The right to raise a new levy', 'The keeping of a fund the two hold in common', 'Debased coin passed in trade', 'Wages held back from hired hands',
  ], [
    ['A purse that came back lighter than it went', 'Honest hands', 'The purse passed through several hands, and one of those who held it has left without saying goodbye.'],
    ['Money promised before witnesses and never paid', 'The worth of a promise', 'One of the witnesses remembers a different sum, and would remember it better for a share.'],
    ['What each must give towards a common need', 'Fair shares', 'One side has paid in full and wants it known. The other wants to know who has been counting.'],
    ['A gift that one side calls a bribe', 'Clean hands', 'The gift was returned at once, and is now with somebody who was only asked to carry it.'],
    ['Coins found in a place that both lay claim to', 'A find and its finder', 'The finder has shown a coin to each side, and has not said how many there are.'],
    ['A wager that nobody will admit to having lost', 'Pride and a purse', 'The stakes were left with a third person, who would very much like to be rid of them.'],
  ]),
  secrets: kind('Secrets', [
    "Access to the criminal network's intelligence", 'An informer planted by one power in the other', 'A craft secret carried from one shop to the other',
    'Control of the intelligence on insurgent cells',
  ], [
    ['A letter read by the wrong person', 'The contents of the letter', 'The letter has been sealed again and sent on, and whoever opens it next will see that it was read.'],
    ['Something overheard through a thin wall', 'Silence', 'The one who overheard it has been offered a better room, a long way from that wall.'],
    ['The truth about a death long ago', 'Old guilt', "Both sides have been sent the same question, and it is signed with the dead man's name."],
    ['A list of names that nobody was meant to see', 'The safety of those on it', 'The list is in two halves, and whoever holds the second half has asked to be rid of it.'],
    ['What was really agreed at a private supper', 'A bargain and its terms', 'The one who served the supper heard everything, and has been promised work by both sides.'],
    ['Somebody who is not who they say they are', 'A name, and what it hides', 'Somebody here knew the real one as a child, and has said nothing yet.'],
  ]),
  trade: kind('Trade', [
    'Control of the market licensing process', 'Control of a key trade route checkpoint', 'Weights and measures used in trade', 'Prices set on everyday goods',
    'Who may take on apprentices', 'Rights to the best market stalls', 'Who buys the raw materials first', 'Rules of the trade, and who has broken them',
    'Goods sold below the agreed price', 'Spoiled goods sold as sound', 'A contract awarded without open bidding', 'Hoarding against a rise in price',
    'Strangers trading without paying their dues', 'Mooring rights at the quay', 'A partnership dissolved in anger', "A maker's mark copied",
    'Rights to a lucrative war supply contract', 'Control of the remaining grain stores',
  ], [
    ['Who is served first when there is not enough', 'Need and favour', 'Somebody has begun to mark the doors of those who were served twice.'],
    ['The price that one pays and the other does not', 'Fair dealing', 'A buyer has asked both sides the price of the same thing, written down both answers, and shown them to a third.'],
    ['Goods that were delivered short', 'The cost of what is missing', 'The missing part was never sent at all, and the one who signed for it has asked for a day before anyone is told.'],
    ['A bargain made with both of them', 'A bargain kept', 'The same thing has been promised to each, and it is to be fetched tomorrow.'],
    ['Work begun and never finished', 'Payment, and to whom', 'The one who was doing the work has locked up the tools, and will talk about it only over a drink.'],
    ['A skilled hand whom both want to hire', 'The best work in the place', 'The skilled hand wants neither of them, and is looking for a polite way to say so.'],
  ]),
});

/** The kind of every issue, the forge's and the house's own. @type {ReadonlyMap<string, string>} */
const KIND_OF = new Map(Object.entries(QUARREL_KINDS).flatMap(([key, { issues, lines }]) => [...issues, ...lines.map((line) => line.issue)].map((issue) => /** @type {[string, string]} */ ([issue, key]))));

/** The kind an issue is of, or null for one neither table holds (an older settlement's). @param {unknown} issue */
export const quarrelKindOf = (issue) => KIND_OF.get(String(issue ?? '')) ?? null;
