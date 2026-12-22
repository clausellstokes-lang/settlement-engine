/**
 * data/readyLines/recentConflicts.js: READY LINES FOR THE RECENT CONFLICT (QUILLS 2; the owner's order of 2026-12-22, "each field its own
 * five ready texts"; for the owner's striking): one dispute people here are talking of, in one to three sentences, as the forge tells it
 * (generators/power/governanceNarrative.js :: buildGovernanceLabels). Read by domain/editKit/ready/recentConflict.js alone: no birth
 * draws them.
 *
 * RECENT_CONFLICT_LINES
 *   any        true wherever people live together under someone's rule, in a quiet year and beside every crisis
 *   <crisis>   offered only while that crisis stands (facts/factVocabulary.js :: CRISIS_KIND_WORDS, all fifteen); true beside each
 *              thing the forge itself says of it
 * RECENT_CONFLICT_LINES_BY_POWER   offered where a power of that kind stands (editKit/ready/power.js :: kindOfPower). Organized Crime has
 *              none: a line that rests on it would tell a reader that it stands.
 *
 * THE LAW OF A LINE: who fell out with whom, over what, and what people do because of it; no office, house, person or figure named.
 */
export const RECENT_CONFLICT_LINES = Object.freeze({
  any: Object.freeze([
    'A boundary between neighbours has been moved in the night, and moved back, and moved again. Both households sleep badly and say they heard nothing.',
    'Those in charge gave a ruling and then gave a second that undid it. The people who had already obeyed the first want to know who will make it good.',
    'A marriage that had been agreed has been called off, and each family gives a different reason. Their friends are being asked which one they believe.',
    'Someone was accused in front of everyone and later found to have done nothing. No one has apologized, and the one who made the charge still expects to be greeted.',
    'A debt was paid, and the lender says that it was not. The one witness has a good memory for everything except that day.',
    'Work that everyone was to share has fallen to the same few again. They have begun to say so aloud, and to name whose hands are clean.',
    'An old man died having promised the same thing to two of his children. Both were at the bedside, and they remember different words.',
    'Someone who was never asked before wants a say in what is decided, and has not been told no. Those who were always asked are finding reasons to meet without them.',
    'A borrowed tool came back broken, and the borrower swears it was cracked when it was lent. It was worth little. What has been said since cannot be mended so cheaply.',
    'A family has taken in a stranger and will not say where the guest came from. The neighbours have stopped calling, and watch the door instead.',
    'A punishment was handed out that some think too light and others too heavy. The one who was punished has become a cause for both.',
    'Two people were each promised the same piece of ground, and both have the promise from someone in charge. Neither will be the first to step off it.',
    'Some have been asked to give more than others towards what everyone uses, and they have found it out. They want to see how the shares were reckoned.',
    'Two children fought, and by evening their parents had. The children have made it up; the parents have not.',
    'An old quarrel that everyone thought dead was brought up at a burial, loudly. It has been alive ever since, and people who were not born when it began are taking sides.',
    'An animal was found dead, and its owner has named the neighbour responsible. The neighbour wants the charge proved or taken back, in front of everyone.',
    'Whoever keeps count of what each household owes has been caught in an error. It favoured a friend, and nobody calls it an error any longer.',
    'Someone has been listening at doors. Things said in private have come back in other mouths, word for word, and old friends now talk about the weather.',
    'Those in charge want an old custom ended, and some of the older people have gone on with it in plain sight. Both sides are waiting to see whether anybody will be punished.',
    'A gift was given, and is now being called a loan. The one who received it has already given it to someone else.',
  ]),
  under_siege: Object.freeze([
    'Someone has spoken aloud of asking those outside for terms. Half the listeners walked away, and the other half stayed to hear the rest.',
    'A household has been found with more food put by than it had owned to. Its neighbours want it shared out; the family says that it was saved, not stolen.',
    'A light was shown in the night where no light should be, and people are asking who was meant to see it. Each day a different name is given.',
    'Those who stand guard by night say that it is always the same ones. Whoever chooses them says that it is fair, and grows short when asked to explain.',
    'Small things have been getting in after dark, at a price few can pay. Those in charge know of it, and cannot decide whether to stop it or to buy.',
    'A family asked to bury its dead beyond the defences, where the rest of the family lies, and was refused. They have asked again, and this time their friends came with them.',
    'Good timber was pulled out of one house to strengthen the defence, and the house beside it was left whole. Its owner has been asked which friend he has to thank.',
  ]),
  famine: Object.freeze([
    'Food put by for the worst days has been eaten, and no one will say by whom. Those who still have a little have begun to sleep beside it.',
    'A thief caught with stolen food was let go by the people who caught him. The owner of the food wants to know whose side everyone is on.',
    'Some want the last of the animals killed now, while there is meat on them, and their owners want to wait. The argument begins again each morning.',
    'A household went on asking for food on behalf of someone already buried. The neighbour who gave it away had known for some time, and is now blamed for that as well.',
    'Someone is trading food for land, and the land is changing hands fast. Those who sold are already saying that it was not a fair sale.',
    'A hungry child was fed at one door, and the neighbours complained that the rest would come. The woman of the house has asked them to say it again in front of the child.',
  ]),
  occupied: Object.freeze([
    'Someone here has been giving names to the occupiers. People have settled among themselves who it is, and they may have the wrong person.',
    'A young man struck one of the occupiers and has been hidden since. Each day that he is not given up, something is taken away from everyone else.',
    'Those who have work from the occupiers eat better than those who refused it. The two kinds of household no longer sit together.',
    'An order was read out that hardly anyone understood, and people were punished for breaking it. Those who could explain it are afraid of being thought helpful.',
    'Weapons were to be handed in, and what was handed in was old and broken. The occupiers have noticed, and have given people a little longer to remember where the rest is.',
    'A song has been forbidden, and now every child knows it. The occupiers want to be told who is teaching them.',
  ]),
  politically_fractured: Object.freeze([
    'More than one set of people now gives orders here, and each sends someone round to see that it was obeyed. Most households have learned to say yes twice.',
    'Doors have been marked to show who is with whom. Some carry more than one mark, and some were marked by night without a word to the owner.',
    'A dispute was judged by one side and then by the other, and each found for a different man. Both men now have a ruling, and friends to back it.',
    'What was held in common has been divided, in that each side took what it could reach. Neither will say how much that was.',
    'Someone brought the two sides together under one roof, and they came. They have not forgiven each other for what was said, or their host for asking them.',
    'Families with kin on both sides are being told that they must choose. One has answered by shutting its door to everybody.',
  ]),
  indebted: Object.freeze([
    'The lenders have asked what there is here that could be sold. People have begun to argue about what should be left out of the answer.',
    'Nobody will own to having agreed to the loan. Each of those who were there says that somebody else did the talking.',
    'A payment was made to the lenders with what had been put aside for something else. The people who were promised that something were not told until they asked.',
    'Some would pay the debt down to the last coin, and some would refuse it and take what comes. They have stopped greeting each other.',
    'One household has been very hospitable to someone who speaks for the lenders, and has since been asked to pay less than it was. The others have drawn their own conclusion.',
    'Things have begun to disappear before they can be counted against the debt. Those in charge are looking for them, without much heart.',
  ]),
  recently_betrayed: Object.freeze([
    'The one most people blame for the betrayal is still living here, and says every day that it was someone else. A few have begun to wonder.',
    'Everyone who knew the secret has been asked to say where they were and whom they saw. One of them has given two answers.',
    'A family with cousins among those who gained by the betrayal has had its door broken in. Its neighbours say that they saw nobody, all in the same words.',
    'Those in charge now tell people as little as they can, and the little they tell is often wrong. Some of it is wrong on purpose, to see where it turns up.',
    'Some want the matter let lie before it ruins anyone else, and they are being asked what they are afraid of.',
    'A reward was offered for the name of the betrayer. So many names were brought in that the offer has been taken back, and people would like to know whose they were.',
  ]),
  infiltrated: Object.freeze([
    'Those in charge have changed their minds on a matter they had settled, and cannot explain it well. People have begun to ask whom they had been talking to.',
    'A trusted helper gave up a good place without a reason, and a number of small things have since been found where they should not be.',
    'Someone knew of a decision before it was made, and let it slip. Asked how, they laughed; asked again, they went home.',
    'The same argument has been heard in several mouths of late, in the same words. None of those who made it can say where they had it from.',
    'Someone well liked, and not long here, has mended a quarrel, lent a little money and found a place near those in charge. An old woman who asked where they came from is thought very rude.',
    'Messages have been opened on their way and closed again with great care. Everyone who could have done it has been asked, and every one of them was shocked.',
  ]),
  plague_onset: Object.freeze([
    'A family has hidden its sick rather than give them up to the quarantine. The neighbours know, and have not yet decided whom to be afraid of.',
    'Someone is selling a cure, and some who took it are better and some are not. The ones who are better will not hear a word against it.',
    'People cannot agree on who brought the sickness. The one most often named has stopped going out, and that is taken as proof.',
    'Those who carry food to the sick say that they should be paid for the danger. Others say that it is a duty, and say it from a good way off.',
    'Bedding was ordered to be burned, and a poor household asked what it was to sleep on. Nobody in charge had thought of that, and the household is still waiting.',
    'Someone shut away with the sick has walked out, and says they were never ill at all. Nobody will stand near enough to argue.',
  ]),
  succession_void: Object.freeze([
    'The one who held the place is gone, and so is something that was always kept close by. Each of those who might come next says that another has it.',
    'The helpers of whoever ruled last still tell people what would have been wanted. It turns out, each time, to be what the helpers want.',
    'Nobody can say who may settle a quarrel until the empty place is filled, so quarrels are being settled by whoever has the most brothers.',
    'Several people remember a promise about who should come next, each a little differently. The differences are not small to those they concern.',
    'Favours are being done for people who may matter soon. One household has had so much help with its roof that it has asked to be told why.',
    'Some want to wait, and some want the place filled before anyone outside takes an interest in it. Those who want to wait have been asked what they are waiting for.',
  ]),
  monster_pressure: Object.freeze([
    'Some want to go out and meet the creatures, and others want to keep still and hope. Someone who went alone has not come back to say which was right.',
    'Bait was put out to draw the creatures off, and it drew them onto someone else\'s land. That someone has come to talk about it, with friends.',
    'An old hunter says that the trouble began when young were taken from a nest, and that somebody here has them. Nobody has owned to it.',
    'Those who live furthest out want to be taken in, and those in the middle say that there is no room. There is some room.',
    'A dead beast was dragged in and praised as the end of the trouble. The next night showed that it was not, and the one who brought it is being asked where he found it.',
    'An animal has been left out at dusk by agreement, so that the rest would be spared. Now there is a quarrel over whose turn it is to give one.',
  ]),
  insurgency: Object.freeze([
    'Someone puts the rebels\' mark on doors at night, and in the morning people scrub it off or they do not. Both are noticed.',
    'A young man was taken up for carrying messages and will not say whose. His mother sits outside, and each day more people stop to sit with her.',
    'Those in charge have asked people to say what they have heard. One neighbour was paid for it, and the payment was seen.',
    'Money is being gathered from house to house for a cause that nobody names. Those who give are asked for more, and those who refuse are remembered.',
    'Talks were proposed, and neither side will admit that it was the one to propose them. The go-between would like to be told whether he is still wanted.',
    'Those who want the rulers gone have fallen out over how it is to be done. Some of them still talk of patience, and the others have stopped talking.',
  ]),
  wartime: Object.freeze([
    'The sons of one household were all called up, and those of another were all passed over. The choice is said to have been fair, and nobody will say who made it.',
    'A man has come home from the fighting without leave. Some feed him and one would turn him in, and all of them are his cousins.',
    'Goods were taken for the war against a promise of payment. The promise has been shown to everyone who might make it good, and nobody will.',
    'Someone has grown richer since the war began, and was asked how. The answer was that anyone could have done the same.',
    'Word came that a man had died in the fighting, and then a message said to be from him. His wife and his brother do not agree on which to believe.',
    'Some want the war won and some want it over, and each thinks the other disloyal. They have stopped saying it quietly.',
  ]),
  religious_conversion: Object.freeze([
    'A couple want to be married by the old rite, and one of the families will not come unless it is done by the new.',
    'Someone changed faith and then changed back, and now neither side will have them near its prayers. They have begun to say prayers of their own.',
    'A holy thing belonging to the old faith is no longer in its place. Both sides say that the other has it, and both have been seen searching.',
    'Children have been heard telling other children where their grandparents will go when they die. The grandparents would like a word with whoever taught them that.',
    'A burial was stopped halfway while two sets of mourners argued over the words to be said. It was finished after dark, by the family, with none.',
    'People are being asked which faith they hold, by those who have no right to ask and a good memory for the answer. Most say that they are thinking about it.',
  ]),
  mass_migration: Object.freeze([
    'So many households have changed that no one is sure who is owed what. Old debts are being denied, and some are being claimed that never were.',
    'People are quarrelling over who counts as belonging here, because it decides who is asked for help and who is given any.',
    'A house stood empty one night and was lived in by the next. The people in it say that they asked, and cannot say whom.',
    { text: 'Newcomers have begun to do work for less than it was always paid. Those who used to do it have gone to talk to them, all together.', needs: Object.freeze(['migration: influx']) },
    { text: 'The newcomers settle their quarrels among themselves by a custom of their own. Now someone born here has asked to be judged that way too.', needs: Object.freeze(['migration: influx']) },
    { text: 'Something was stolen, and the newcomers\' things were searched for it. It was found afterwards where its owner had left it, and nobody has gone to tell them so.', needs: Object.freeze(['migration: influx']) },
    { text: 'Someone was seen packing, and was asked how long they would be gone. They said a week, and took the cooking pots.', needs: Object.freeze(['migration: exodus']) },
    { text: 'Those who are leaving want to sell what they cannot carry, and those who are staying have agreed among themselves not to offer much.', needs: Object.freeze(['migration: exodus']) },
    { text: 'A family that meant to go was begged to stay, since nobody else can do its work. It has named its terms, and they are not small.', needs: Object.freeze(['migration: exodus']) },
  ]),
  slave_revolt: Object.freeze([
    'Some of the rebels have asked for one thing, their freedom sworn to before everyone. Those in charge have said that they are thinking about it, which is what they said before the revolt.',
    'Someone has been leaving food where the rebels will find it. It is better food than the poor here eat, so people have stopped looking among the poor.',
    'A household has freed its own bonded labourers, openly, and been told by others of its kind that it should have waited. It was told again by night, less politely.',
    'A bonded cook who did not join the rebels is trusted by neither side. Both have asked her for the same key.',
    'The rebels hold something that the rest need, and have offered to share it. Those in charge would sooner go without than be seen to accept.',
    'Nobody can now prove who was bonded, to whom, or for how long. Several people have since remembered it in their own favour.',
  ]),
});

export const RECENT_CONFLICT_LINES_BY_POWER = Object.freeze({
  Arcane: Object.freeze([
    'A spell was worked that should have been asked about first. Nobody was hurt, and those who worked it say that this proves their point; the neighbours say that it proves theirs.',
    'Someone who paid for a charm wants the money back. The charm worked, and it is what came of it that they complain about.',
  ]),
  Artisans: Object.freeze([
    'A piece of work was refused by the one who ordered it, and the maker has put it where everyone can see it. People disagree about the workmanship, and more about the manners.',
    'Those who make and mend things have agreed not to work for a certain household until it pays. It has found someone who will, and they know who.',
  ]),
  Elders: Object.freeze([
    'The young want to be heard before a matter is settled. The elders say that they were heard, and that this is what was settled.',
    'Two of the elders remember the same old agreement in opposite ways, and nobody else living was there. People are choosing the memory that suits them.',
  ]),
  Merchants: Object.freeze([
    'A trader who gave long credit has called it all in at once. Those who owe say they were told there was no hurry, and some were told so in front of others.',
    'Goods were sold as one thing and turned out to be another. The buyer wants his money back, and the seller wants an apology for what he was called.',
  ]),
  Military: Object.freeze([
    'An armed man would not pay for what he drank and said that he was owed it. He was answered with a stool, and now both sides want someone punished.',
    'Those who carry arms have been asked who gave a certain order. They say that it was given, and will go no further than that.',
  ]),
  Nobility: Object.freeze([
    'A path that people have always used crosses ground that someone well-born now calls private. People still use it, with more noise than before.',
    'A well-born guest was not given the best seat, and has not been seen in company since. The matter has been taken up with the host, and with the host\'s cousins.',
  ]),
  Officials: Object.freeze([
    'A paper that should have been sealed was not, and a family has lost by it. The family has been told to ask again from the beginning.',
    'An official sent back one man\'s gift and kept his rival\'s. Those who heard of it are not much interested in the gift that was sent back.',
  ]),
  Religion: Object.freeze([
    'Someone was turned away from a rite in front of everyone, and will not say why. Those who did it will not say either, and people have been left to guess.',
    'A man made a rich gift to the faith while his own family was in want. The family has asked for it back, and been told to think again about what it is asking.',
  ]),
});
