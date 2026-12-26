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
    'Military conscription of guild apprentices', 'The mercenary contract', 'Who commands when danger comes',
    'The cost of keeping the guard', 'Billeting of armed men on households', 'Arms kept by those with no right to bear them',
    'Who holds the keys to the gate at night', 'The cost of repairs to the walls', 'The conscription list',
    'Enforcement of the requisitions',
  ], [
    ['Weapons missing from a locked store', 'Trust, and the weapons themselves', 'The lock was not broken, and only two people had a key. One of them wants help before anybody starts asking questions.'],
    ['Who may go armed to a meeting', 'Safety at the table', 'Every blade is to be left at the door next time, and someone has been paid to miss one.'],
    ['Armed men hired without a word to the other side', 'Peace between them', 'Nobody has told the hired men whom they are to fight. One of them wants to find out.'],
    ['A sword taken in an old fight', 'A token of victory', 'The sword has gone from the wall where it hung. Both sides are offering a reward for it, and neither can pay.'],
    ['Who must stand guard at night', 'Sleep and safety', 'Nobody stood guard last night, and something was taken. Someone who saw it go will speak only in private.'],
    ['An alarm raised for nothing', 'Being believed next time', 'The alarm was raised by someone who swears that there was something out there, and will pay for company to go and look.'],
  ]),
  authority: kind('Authority', [
    'Succession to a council seat', 'What outsiders are told about the place', 'A ruling that one power refuses to obey',
    'A privilege that one side says has lapsed', 'The upkeep of the roads', 'The legitimacy of those in charge',
    'Opening secret talks with the insurgents', 'The registration of new arrivals',
    'Dealing with the leaders of the revolt', 'Blame for what led to the revolt',
    'Collaboration with the occupying authority',
  ], [
    ['Who may call the people together', 'The right to be heard', 'Nobody admits to having called the gathering that is to be held tonight.'],
    ['A decision taken while one side was away', 'A say in what is decided', 'A line in another hand has been added to the written decision.'],
    ['Which of the two must be asked first', 'Rank', 'A family has asked one side for leave and been given it. The other has sent word that the leave is worth nothing.'],
    ['An old promise that one side would always give way', 'Rights handed down', 'The only person who heard the promise made has agreed to tell it once more, to someone with no stake in it.'],
    ['A seal used without leave', 'The worth of a signed word', 'Something sealed in both names is being shown about. One of the two has never seen it.'],
    ['Orders given to people who serve the other', 'The loyalty of those people', 'A man was given two orders that cannot both be obeyed, and has until morning to choose.'],
  ]),
  crime: kind('Crime', [
    'Protection money taken from traders', 'Stolen goods sold openly', 'Goods taken and offered back for a price',
    'A gaming debt that one side will not honour', 'A stolen thing that both sides want returned quietly',
  ], [
    ["A theft that each side lays at the other's door", 'Good name and lost goods', 'What was stolen has been left on a doorstep, whole, with a note asking for silence.'],
    ['Money paid to have someone look away', 'Proof of a bribe', 'The person who was paid wants to give the money back but is afraid to.'],
    ['A known thief who is always let go', 'Justice', 'The thief has offered to say who protects him, if someone will keep him safe until he has said it.'],
    ['Goods that vanished while one side was minding them', 'The cost of the loss', "One of the missing things has turned up in a child's hands, and the child says that it was a present."],
    ['Threats sent without a name', 'Who gains by the fear', 'Someone has recognized the hand that wrote the letters and has come to ask what to do.'],
    ['Who paid a false witness', 'The worth of an oath', 'The wife of the witness has asked someone to find out how he comes to spend more than he earns.'],
  ]),
  faith: kind('Faith', [
    'Trading on holy days', 'Tithes owed on trade', 'A preacher who denounces the other power', 'Rites refused to members of the other power',
    'Who keeps the register of births and deaths', 'A burial ground that is nearly full', 'The keeping of a holy thing', 'The teaching of children',
    'The choice of who receives alms', 'Sanctuary given to a wanted person', "The settlement's religious records and property",
    'An official faith for the settlement',
  ], [
    ['An oath sworn and not kept', 'What is owed to heaven', 'Whoever swore it has fallen ill, thinks that it is a judgement, and wants the matter put right.'],
    ['Whether work may be done on a holy day', 'Custom and conscience', 'A neighbour wants paying for saying nothing about someone who worked through the last holy day behind closed shutters.'],
    ['A blessing given to one side and refused to the other', 'The favour of the faithful', 'No reason has been given for the refusal. Whoever refused wants company on the walk home.'],
    ['A grave that one side wants moved', 'Respect for the dead', 'Flowers are left on the grave every week, and whoever leaves them has begun to leave a knife as well.'],
    ['An omen that each side reads its own way', 'Public belief', 'The child who first saw the sign now says that she was told to see it.'],
    ['A vow of silence that somebody has broken', 'Things told in confidence', 'What was told in confidence is being repeated word for word. Only one person could have heard it.'],
  ]),
  honour: kind('Honour', [
    'Blame for a costly failure last season', 'Precedence at public gatherings', 'A broken betrothal', 'Credit for a success both claim',
    'An insult given in public and not withdrawn', 'Who is to host an important visitor', 'An old feud between their founders',
    'Rumours spread by one about the other',
  ], [
    ['A jest that went too far', 'Dignity', 'Whoever made the jest will say sorry, but only where nobody can see.'],
    ['A gift sent back unopened', 'Good manners between them', 'The gift is still wrapped, and whoever carried it back swears that something inside it moved.'],
    ['A challenge that was never answered', 'The name of coward', 'Now that a day for the answer has been named, one side is looking for someone to stand in its place.'],
    ['A name left out when thanks were given', 'Gratitude', 'Someone offered to read all the names again, and both sides said no.'],
    ['Who saved whom in an old danger', 'A debt of honour', 'Two people each have half of the same torn token, and each says that it proves their story.'],
    ['A seat of honour given to the wrong person', 'Rank before witnesses', 'Both sides have offered money to the person who is to lay the same table again in a few days.'],
  ]),
  property: kind('Land and property', [
    'Church land claims on guild property', 'Ownership of a disputed building', 'Rents and dues owed on land', 'A boundary between their holdings',
    'Use of a shared yard and cart-way', 'A bequest left to both and worded badly', 'A right of way across private land',
    'An inheritance with two claimants', 'The amount of service owed by tenants',
    'Housing and supplies for newcomers',
  ], [
    ['A house that stands empty', 'The use of the house', 'There was a light in the empty house last night, and each side says that it has nobody there.'],
    ['The rebuilding of a fallen yard wall', 'Stone and labour', 'Something was found in the rubble that neither side will admit to having hidden there.'],
    ["Things left in one side's keeping", 'What was entrusted', 'The box was to stay shut for a year. It has been opened, and closed again with great care.'],
    ['The key to a shared storehouse', 'Room to store things', 'There are more sacks in the storehouse than either side put there, and nobody has dared to open one.'],
    ['A sale that one side says was never agreed', 'The property and its price', 'The buyer has already moved in, and each side wants somebody else to ask him to leave.'],
    ['Ground that both want to build on', 'Room to grow', 'Stakes and cord are laid out on the ground every night and are gone by morning. Nobody knows who does it.'],
  ]),
  law: kind('Law and order', [
    'Jurisdiction in a disputed arrest', 'Punishment of a member who struck a local man', 'A death that each side blames on the other',
    'Rough handling of local people by the watch', 'Exemption from the curfew', 'Control of the escape routes used in the revolt',
  ], [
    ['Who began a fight after dark', 'Fines and blame', 'Somebody who lost a ring in the fight has offered more for it than it can be worth.'],
    ['A punishment that one side calls too light', 'Justice', 'Someone means to finish the punishment tonight, and a friend of theirs wants it stopped.'],
    ['Somebody who has gone missing', 'The truth of it', 'The missing person has been seen, alive and well, by someone who has been told to say nothing.'],
    ['Who may search a house', 'Privacy behind a door', 'A house is to be searched in the morning. Someone inside has one night to move something heavy.'],
    ['A quarrel between neighbours that each side has taken up', 'Peace among neighbours', 'The neighbours themselves made it up days ago, and neither side will let them say so.'],
    ['A confession that one side says was forced', 'Guilt or innocence', 'Whoever confessed cannot have been there, and does not want that looked into.'],
  ]),
  loyalty: kind('Loyalty', [
    'Members leaving one power for the other', 'A broken promise of support', 'A member held by the other side',
    'A marriage between the two camps that one side opposes',
  ], [
    ['Somebody who serves both of them', 'The better claim to a servant', 'Both sides want the same secret from the same person by tomorrow.'],
    ['Old friends told to stop meeting', 'Friendship against duty', 'Somebody followed one of the two friends to the place where they still meet every week.'],
    ["A leader's child who prefers the other side", 'Family', 'The child has not been home for two nights.'],
    ['A secret meeting that one side was not told of', 'Trust', 'A glove left behind at the meeting belongs to someone who swears they were not there.'],
    ['Help that came too late', 'Trust in a bad hour', 'The messenger who was sent for help in good time will not say what happened on the way.'],
    ["An offer made to one side's most trusted person", 'The loss of a right hand', 'The offer was refused aloud and accepted in writing, and somebody wants that paper.'],
  ]),
  magic: kind('Magic', [
    'The licensing of magical research', 'Payment for spellwork done and disputed', 'Magic used in public without leave',
  ], [
    ['A charm that one side swears is a curse', 'Fear', 'The charm was buried deep, and this morning it was back on its nail.'],
    ['A book that one side wants burned', 'Dangerous learning', 'Someone has offered good money for a copy of one page before the book is burned at dusk.'],
    ['Who sent the bad luck', 'Blame', 'Someone wants to find the wanderer who was turned away on the day the bad luck began.'],
    ['Whether a healing was honest', 'Hope', 'The person who was healed is in hiding, and wants help to stay there.'],
    ['A sealed box that nobody will open', 'The contents of the box', 'There is a different seal on the box this morning.'],
    ['A fortune told to one side about the other', 'Public belief', 'Half of what was foretold has already happened, and someone was seen helping it along.'],
  ]),
  money: kind('Money', [
    'The dock tax', 'An unpaid debt between the two powers', 'A loan called in early', 'An account of public money',
    'The right to raise a new levy', 'The keeping of a fund the two hold in common', 'Debased coin passed in trade', 'Wages held back from hired hands',
  ], [
    ['A purse that came back lighter than it went', 'Honest hands', 'Somebody who held the purse along the way has left without saying goodbye.'],
    ['Money promised before witnesses and never paid', 'The worth of a promise', 'One of the witnesses remembers a different sum, and wants a share for saying so.'],
    ['What each must give towards a common need', 'Fair shares', 'One side has paid in full and wants it known. The other does not trust the count.'],
    ['A gift that one side calls a bribe', 'Clean hands', 'The gift was sent back at once, but whoever was asked to carry it still has it.'],
    ['Coins found in a place that both lay claim to', 'A find and its finder', 'The finder has shown a coin to each side but has not said how many there are.'],
    ['A wager that nobody will admit to having lost', 'Pride and a purse', 'The stakes were left with a third person, who would very much like to be rid of them.'],
  ]),
  secrets: kind('Secrets', [
    'Access to what the criminal network knows', 'An informer planted by one power in the other', 'A craft secret carried from one shop to the other',
    'Information about the insurgents',
  ], [
    ['A letter read by the wrong person', 'The contents of the letter', 'Whoever opens the letter next will see that it has already been read and sealed again.'],
    ['Something overheard through a thin wall', 'Silence', 'Whoever was listening has been offered a better room, a long way from that wall.'],
    ['The truth about a death long ago', 'Old guilt', "Both sides have been sent the same question, signed with the dead man's name."],
    ['A list of names that nobody was meant to see', 'The safety of those on it', 'Somebody has half of the list and wants to be rid of it.'],
    ['What was really agreed at a private supper', 'A bargain and its terms', 'Both sides have promised work to the person who served that supper and heard everything.'],
    ['Somebody who is not who they say they are', 'Who this person really is', 'Somebody here knew the real one as a child, and has said nothing yet.'],
  ]),
  trade: kind('Trade', [
    'The licensing of market stalls', 'The toll post on the trade route', 'Weights and measures used in trade', 'Prices set on everyday goods',
    'Who may take on apprentices', 'Rights to the best market stalls', 'Who buys the raw materials first', 'The breaking of trade rules',
    'Goods sold below the agreed price', 'Spoiled goods sold as sound', 'A contract awarded without open bidding', 'Hoarding against a rise in price',
    'Strangers trading without paying their dues', 'Mooring rights at the quay', 'A partnership dissolved in anger', "A maker's mark copied",
    'The contract for war supplies', 'The grain that is left',
  ], [
    ['Who is served first when there is not enough', 'Need and favour', 'Somebody has begun to mark the doors of those who were served twice.'],
    ['The price that one pays and the other does not', 'Fair dealing', 'A buyer has written down what each side asked for the same thing and shown it to a third.'],
    ['Goods that were delivered short', 'The cost of what is missing', 'The missing part was never sent. Whoever signed for it wants a day before anyone is told.'],
    ['A bargain made with both of them', 'A bargain kept', 'The same thing has been promised to each and is to be fetched tomorrow.'],
    ['Work begun and never finished', 'Payment', 'The person who was doing the work has locked up the tools and will talk about it only over a drink.'],
    ['A skilled hand whom both want to hire', 'The best work in the place', 'The skilled hand wants neither of them, and is looking for a polite way to say so.'],
  ]),
});

/** The kind of every issue, the forge's and the house's own. @type {ReadonlyMap<string, string>} */
const KIND_OF = new Map(Object.entries(QUARREL_KINDS).flatMap(([key, { issues, lines }]) => [...issues, ...lines.map((line) => line.issue)].map((issue) => /** @type {[string, string]} */ ([issue, key]))));

/** The text an issue was first written with, and the text the forge's table gives it now (`id` and `issue` in generators/power/conflictIssues.js). @type {ReadonlyArray<readonly [string, string]>} */
export const ISSUE_TEXTS_BEFORE = Object.freeze([
  ['Control of the market licensing process', 'The licensing of market stalls'],
  ['Jurisdiction over a disputed arrest', 'Jurisdiction in a disputed arrest'],
  ['Arcane research permit regulations', 'The licensing of magical research'],
  ['Control of the dock taxation authority', 'The dock tax'],
  ["Access to the criminal network's intelligence", 'Access to what the criminal network knows'],
  ['A mercenary contract being disputed by both parties', 'The mercenary contract'],
  ['Control of a key trade route checkpoint', 'The toll post on the trade route'],
  ['Who speaks for the place to outsiders', 'What outsiders are told about the place'],
  ['Rules of the trade, and who has broken them', 'The breaking of trade rules'],
  ['A ruling one power refuses to obey', 'A ruling that one power refuses to obey'],
  ['Repairs to the walls, and who must pay for them', 'The cost of repairs to the walls'],
  ['Alms, and who decides who receives them', 'The choice of who receives alms'],
  ['Service owed by tenants, and how much', 'The amount of service owed by tenants'],
  ['A curfew, and who is exempt from it', 'Exemption from the curfew'],
  ['Rights to a lucrative war supply contract', 'The contract for war supplies'],
  ['Authority over military conscription lists', 'The conscription list'],
  ['Control of the requisition enforcement apparatus', 'Enforcement of the requisitions'],
  ['Legitimacy of the current governing authority', 'The legitimacy of those in charge'],
  ['Whether to open back-channel negotiations with the insurgency', 'Opening secret talks with the insurgents'],
  ['Control of the intelligence on insurgent cells', 'Information about the insurgents'],
  ['Allocation of housing and resources between established residents and newcomers', 'Housing and supplies for newcomers'],
  ['Control of the documentation and registration process for new arrivals', 'The registration of new arrivals'],
  ["Custody of the settlement's religious records and property", "The settlement's religious records and property"],
  ['Whether the governing authority should formally declare a religious allegiance', 'An official faith for the settlement'],
  ['Whether to suppress, contain, or negotiate with the revolt leadership', 'Dealing with the leaders of the revolt'],
  ['Accountability for the conditions that produced the revolt', 'Blame for what led to the revolt'],
  ['Control of the escape routes and networks supporting the revolt', 'Control of the escape routes used in the revolt'],
  ['Degree of collaboration with the occupying authority', 'Collaboration with the occupying authority'],
  ['Control of the remaining grain stores', 'The grain that is left'],
].map(([was, is]) => Object.freeze(/** @type {const} */ ([was, is]))));
const NOW_OF = new Map(ISSUE_TEXTS_BEFORE);
/**
 * ONE ISSUE UNDER TWO TEXTS: a conflict of a settlement saved before keeps the text its issue was first written with. Whoever asks which issue it is
 * (its kind, its row, whether the settlement holds it already) asks by the text it has now; the stored text is not written over.
 * @param {unknown} issue @returns {string}
 */
export const issueAsNow = (issue) => NOW_OF.get(String(issue ?? '')) ?? String(issue ?? '');

/** The kind an issue is of, or null for one neither table holds (an older settlement's). @param {unknown} issue */
export const quarrelKindOf = (issue) => KIND_OF.get(issueAsNow(issue)) ?? null;
