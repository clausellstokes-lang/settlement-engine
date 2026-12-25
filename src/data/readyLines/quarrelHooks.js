/**
 * data/readyLines/quarrelHooks.js: READY HOOKS FOR A QUARREL BETWEEN TWO POWERS (QUILLS 2; the owner's order of 2026-12-22, "each field
 * its own five ready texts"; for the owner's striking). Read by domain/editKit/ready/quarrel.js alone, beside the hooks an issue has of its
 * own (generators/power/conflictIssues.js): no birth draws them.
 *
 * QUARREL_HOOK_LINES
 *   any        true of any quarrel between two powers, over anything
 *   <family>   true of every issue that ready/quarrel.js :: QUARREL_HOOK_FAMILIES files under that word
 *
 * THE SLOTS are those of data/readyLines/powerTies.js: {a} and {b}, the two powers, and {a|asks|ask}, a word in the power's number.
 *
 * THE LAW OF A HOOK: someone wants something, something stands in the way, and there is a thing to be done now; it gives no answer.
 */
export const QUARREL_HOOK_LINES = Object.freeze({
  any: Object.freeze([
    'A go-between trusted by both {a} and {b} has lost the good opinion of both, and wants help winning back either one.',
    'Someone swore to each side to keep a secret, and has just understood that the two secrets are halves of the same one.',
    'Both {a} and {b} asked the same person to speak for them, that person said yes twice, and the speaking is tomorrow.',
    'A servant who overheard both sides wants a safe place to sleep before repeating any of it.',
    '{a} {a|has|have} offered terms, and the one sent to carry them to {b} has opened the message and lost his nerve.',
    'Two young people, one from {a} and one from {b}, have made a foolish plan to end the quarrel, and it begins tonight.',
    'Someone has been paying small sums to keep the two at odds, and the last purse was left at the wrong door.',
    'The two are to meet at last, and each has quietly asked for someone who takes no side to look the place over first and say nothing to the other.',
    'The one person who saw how the quarrel really began has fallen ill, and will speak to an outsider but to neither side.',
    'Someone from {a} and someone from {b} were seen sharing a quiet supper, and the one who saw it wonders what the news is worth.',
    'Both sides have stopped dealing with a family that would not take sides, and the family needs someone to run its errands until this is over.',
    'A threat was sent to {b} in the name of {a}. {a} {a|denies|deny} writing it, and {b} {b|has|have} given until nightfall for that to be proved.',
    'Something of value was handed over by {b} as a pledge, and the one holding it for {a} no longer has it.',
    'A hothead has set out to finish the quarrel alone, and his own friends want him stopped before he arrives.',
    'An old friend of both sides has called in every favour she is owed to get them to one table, and nobody dares tell her that {b} will not come.',
    '{b} would settle tomorrow but for one small point in what {a} {a|asks|ask}, and would like someone to find out why it matters so much.',
    'The quarrel has been very good for one person\'s business, and that person has suddenly asked for protection.',
    'A boy who carries messages for {a} was robbed of one, and is too frightened to say which.',
    'A wager has been laid on which of the two will give way first, and the one with the most money on it has begun to help matters along.',
    'Someone who belongs to neither side has been hurt by the quarrel, and wants to know which of the two to ask for amends.',
    'The person who was to speak for {b} at the next meeting has not been seen since yesterday, and {b} would like it kept quiet.',
  ]),
  money: Object.freeze([
    'Someone with no part in the quarrel has offered to pay the whole sum, and will not say why.',
    'The sums have been added up three times by three people, and only one of the answers has been shown to anybody.',
    'A purse meant to close the matter was handed over last night, and the one who was to receive it says that nothing came.',
    'A small household will be ruined whichever way the money goes, and has asked someone bolder to speak for it.',
  ]),
  place: Object.freeze([
    'Something was found buried at the place in dispute, and it was covered over again before anyone in charge could be fetched.',
    'A man has been measuring the place in dispute with a knotted cord, and neither side sent him.',
    'Each side has set someone to watch the place by night, and the two watchers have become friends and are worried about it.',
    'An offer has been made for the place in dispute by someone who has never set eyes on it.',
  ]),
  trade: Object.freeze([
    'A buyer has been told to choose between the two sides, and needs one thing from each of them before the week is out.',
    'A hired hand is ready to tell how the trade is really run, and wants to be paid and out of sight before saying a word.',
    'A sworn account of what was bought and sold was opened in the night, and sealed again with the wrong wax.',
    'An old trader remembers who settled this the last time, and says that the matter was bought; he will name the buyer to anyone who can protect him.',
  ]),
  person: Object.freeze([
    'The mother of the one at the heart of the quarrel has been from door to door, and has found nobody willing to be seen helping her.',
    'Someone says that the wrong person is being talked about, and will say who the right one is only once, and only out of doors.',
    'A thing that belonged to the one at the heart of the quarrel has turned up for sale, and the seller had it from someone who serves {a}.',
    'Friends of the one at the heart of the quarrel are planning something for tomorrow night, and have been asking to borrow a ladder.',
  ]),
  paper: Object.freeze([
    'Someone has at last read to its end the paper the quarrel turns on, and is asking very carefully whom it would be safe to tell.',
    'The clerk who wrote the thing out in the first place has been given other work, and would like to tell someone why.',
    'A corner has been torn from the paper that matters most, and the scrap is with someone who cannot read it but knows that it is worth money.',
    'Someone wants a certain paper borrowed for one hour, by night, and put back exactly as it was.',
  ]),
  honour: Object.freeze([
    'An apology has been promised for tomorrow, and neither side knows that the other is expecting to receive it.',
    'Someone has made a song about the quarrel, both sides come out of it badly, and the singer needs a place to hide.',
    'The friends of one proud man want the quarrel ended without his ever learning that he lost it.',
    'All that is left to settle is which side will come into the room last, and someone must arrange it before tempers go.',
  ]),
  arms: Object.freeze([
    'People from both sides are going about by night on the same errand, and sooner or later they will meet.',
    'A weapon that should have been locked away was found where children play, and each side says that it belongs to the other.',
    'One of those who must carry out the orders has been given two different ones, and wants someone to tell him which to lose.',
  ]),
  faith: Object.freeze([
    'Someone has dreamed a dream that settles the matter for one side, and has asked not to be left alone with the other.',
    'A vow was sworn over this quarrel that cannot now be kept, and the one who swore it wants an honest way out of it.',
    'Offerings were left by both sides at the same spot, and this morning one side\'s had been trampled.',
  ]),
});
