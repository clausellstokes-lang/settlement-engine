/**
 * src/data/people/widenedTieLines.js: the new kinds of tie, as DATA (TIES 2; the owner's order of 2026-12-21,
 * "Update and expand ties and quarrels"; the sheet docs/chair/2026-12-21/twenty-fifth/ties/NEW-LINES.md, part B, for
 * the owner to strike: a struck kind leaves by the revert of its own commit).
 *
 * In every line `r` is the card the kind's row of the sheet names first and `s` the other (the tie draw writes
 * the two in that order: `generators/npc/tieWiden.js :: WIDENED_TIE_FACTS`). desc[i] and tension[i] are written as a
 * pair: one index picks both (`relationshipArchetypes.js :: createTieProseDraw`). Every line is marked
 * `colour: true`: none names a house, an office, a faith or a count of years, so none presumes a fact of the
 * record. `npcData.js` wraps these arrays in its own `pairProse` and joins the kinds into
 * STRESS_ECONOMIC_EFFECTS; each rides one of the ten standing type words, so every reader of a tie's type
 * (the hiding among them) reads a new kind as it reads the standing ones.
 */

/** @typedef {{ name?: string }} TieCard */
/** @typedef {Readonly<{ line: (r: TieCard, s: TieCard) => string, colour: boolean }>} TieRow */

export const WIDENED_TIE_LINES = Object.freeze({
  // K1 ({r} the patron, {s} the client)
  patron_favour: Object.freeze({
    label: 'Patron and Client',
    type: 'patron_client',
    desc: Object.freeze([
      (r, s) => `${r.name} speaks for ${s.name} where ${s.name} would not be heard, and ${s.name} is at ${r.name}'s door whenever ${r.name} sends word.`,
      (r, s) => `${s.name} got a start on ${r.name}'s good word and still works under it. ${r.name} has never let the favour be called a debt.`,
      (r, s) => `${r.name} looks after ${s.name}'s interests and expects ${s.name}'s loyalty in return. Both of them find the price fair.`,
      (r, s) => `When ${s.name} needs a door opened, ${r.name} opens it. When ${r.name} needs a thing done quietly, ${s.name} does it.`,
      (r, s) => `${s.name} is known here as one of ${r.name}'s people, and is treated a little better for it than ${s.name}'s own standing would earn.`,
      (r, s) => `${r.name} has stood behind ${s.name} through two bad seasons. ${s.name} repays it in errands, news and a steady show of respect.`,
      (r, s) => `${s.name} brings ${r.name} the first word of anything worth knowing, and ${r.name} sees that ${s.name} never goes short of work.`,
      (r, s) => `${r.name} could have anyone for the work ${s.name} does, and keeps ${s.name}. Neither of them has ever said why.`,
    ]),
    tension: Object.freeze([
      (r, s) => `${s.name} has been offered better terms by someone ${r.name} dislikes, and has not yet said no.`,
      (r, s) => `${s.name} used ${r.name}'s name last month without asking. ${r.name} heard of it from somebody else.`,
      (r, s) => `${r.name} has asked ${s.name} for something that would cost ${s.name} friends. ${s.name} has asked for a few days.`,
      (r, s) => `${r.name} has asked ${s.name} to do a thing that cannot be done quietly. ${s.name} has not yet answered.`,
      (r, s) => `${r.name}'s standing has slipped this year, and ${s.name} is working out how much of it ${s.name} still needs.`,
      (r, s) => `${s.name} has started to do well without ${r.name}'s help. ${r.name} has noticed, and is deciding whether to be pleased.`,
      (r, s) => `${s.name} has asked ${r.name} to speak for a friend as well. ${r.name} thinks one client's worth of favours is enough.`,
      (r, s) => `${r.name} has taken up a second client who does the same work as ${s.name}, and has not explained it.`,
    ]),
  }),
  // K2 ({r} the better placed; the stored key stays, so a stored tie prints as before)
  elder_counsel: Object.freeze({
    label: 'Trusted Counsel',
    type: 'respect',
    desc: Object.freeze([
      (r, s) => `${s.name} takes hard questions to ${r.name} before taking them to anyone else. ${r.name} answers plainly and charges nothing.`,
      (r, s) => `${r.name} has seen most of ${s.name}'s troubles before, in other people, and says how they ended. ${s.name} listens more often than not.`,
      (r, s) => `${s.name} calls on ${r.name} most weeks for no stated reason. Both of them know the reason is advice.`,
      (r, s) => `${r.name} tells ${s.name} the truth and has nothing to gain by it. ${s.name} values that above most friendships.`,
      (r, s) => `${r.name} knows why things are done here the way they are, and ${s.name} is one of the few who asks.`,
      (r, s) => `${s.name} disagrees with ${r.name} about half the time and goes back to ask again all the same.`,
      (r, s) => `${r.name} never offers ${s.name} an opinion unasked. ${s.name} has learned to ask.`,
      (r, s) => `${r.name} stands above ${s.name} here, and the two still speak as equals. Neither of them does that with many people.`,
    ]),
    tension: Object.freeze([
      (r, s) => `${r.name} has advised ${s.name} against a plan, and ${s.name} means to go ahead with it.`,
      (r, s) => `${s.name} followed ${r.name}'s advice last season and it went badly. Neither of them has raised it.`,
      (r, s) => `${s.name} has missed three weeks running. ${r.name} has not sent to ask why.`,
      (r, s) => `${r.name} told ${s.name} a truth last week that ${s.name} was not ready for. ${s.name} has not been back.`,
      (r, s) => `Someone has told ${s.name} that ${r.name}'s advice is out of date. ${s.name} has not decided whether it is true.`,
      (r, s) => `${s.name} has asked ${r.name} to say in public what ${r.name} has only said in private. ${r.name} would rather not.`,
      (r, s) => `${r.name} has offered ${s.name} an opinion unasked, for the first time. ${s.name} is trying to work out what has changed.`,
      (r, s) => `${r.name} gave ${s.name}'s rival the same advice, word for word. ${s.name} has found out.`,
    ]),
  }),
  // K3 (as drawn)
  shared_calling: Object.freeze({
    label: 'Shared Calling',
    type: 'ally',
    desc: Object.freeze([
      (r, s) => `${r.name} and ${s.name} do the same work and have never undercut each other. Each sends the other what they cannot take on themselves.`,
      (r, s) => `${r.name} and ${s.name} learned long ago that there is enough work here for both of them, and each speaks well of the other to anyone who asks.`,
      (r, s) => `${r.name} covers for ${s.name} when ${s.name} is ill, and ${s.name} does the same for ${r.name}. Neither keeps a count.`,
      (r, s) => `${r.name} and ${s.name} talk over the day's work most evenings. Each is the only one who understands what the other is complaining about.`,
      (r, s) => `${r.name} and ${s.name} agree on how the work ought to be done, which few others in it do, and they back each other when the question comes up.`,
      (r, s) => `When ${r.name} is asked for something outside ${r.name}'s skill, ${r.name} names ${s.name}. ${s.name} returns the courtesy.`,
      (r, s) => `${r.name} and ${s.name} share what they hear about the work: who pays late, who cuts corners, who is not to be trusted.`,
      (r, s) => `${r.name} and ${s.name} are in the same line of work and on the same side of most arguments in it. People who want one of them usually get both.`,
    ]),
    tension: Object.freeze([
      (r, s) => `${r.name} has sent ${s.name} nothing for a month, and ${s.name} has started to count.`,
      (r, s) => `There is less work this season than there was, and each of them has noticed the other noticing.`,
      (r, s) => `${s.name} has been away twice this month, and ${r.name} has begun, against habit, to keep a count.`,
      (r, s) => `${r.name} has been offered a place above ${s.name} in the same work, and has not yet told ${s.name}.`,
      (r, s) => `${s.name} has taken a shortcut that ${r.name} has always spoken against. ${r.name} has seen the result and said nothing yet.`,
      (r, s) => `Someone ${r.name} sent to ${s.name} has come back with a complaint, and ${r.name} does not know which of them to believe.`,
      (r, s) => `${s.name} kept one piece of news back last week and did well by it. ${r.name} has worked out why the news came late.`,
      (r, s) => `A newcomer to the work has asked ${r.name} to stand against ${s.name} on a small matter. ${r.name} has not refused.`,
    ]),
  }),
  // K4 (as drawn)
  shared_allegiance: Object.freeze({
    label: 'Shared Allegiance',
    type: 'ally',
    desc: Object.freeze([
      (r, s) => `${r.name} and ${s.name} speak for the same people and have learned to speak in the same words.`,
      (r, s) => `${r.name} and ${s.name} stand in the same camp and are seen together at everything that matters to it.`,
      (r, s) => `What is good for ${r.name}'s side is good for ${s.name}'s, because it is one side. They work together without needing to like each other.`,
      (r, s) => `${r.name} and ${s.name} carry the same loyalties and trade news of them daily. Each is the first person the other tells.`,
      (r, s) => `${r.name} and ${s.name} have backed the same people for years and shared in what that backing won.`,
      (r, s) => `${r.name} and ${s.name} sit on the same side and split its work between them: ${r.name} does the talking and ${s.name} keeps the count.`,
      (r, s) => `${r.name} and ${s.name} owe their standing to the same friends, and defend those friends in the same breath.`,
      (r, s) => `${r.name} and ${s.name} are on the same side in every quarrel this place has, and seldom need to ask each other how to act.`,
    ]),
    tension: Object.freeze([
      (r, s) => `${r.name} said one thing and ${s.name} another last week, and the people they speak for have asked which is right.`,
      (r, s) => `${s.name} was missing from the last gathering of their camp. ${r.name} made the excuses and does not know if they were true.`,
      (r, s) => `${r.name} has been offered something that would be good for ${r.name} and bad for their side. ${s.name} knows about the offer.`,
      (r, s) => `${r.name} learned something yesterday and has not told ${s.name}. It is the first time.`,
      (r, s) => `The people ${r.name} and ${s.name} back are losing ground, and each is watching to see whether the other will stay.`,
      (r, s) => `${s.name} wants to do the talking for once. ${r.name} has said the count matters more, and ${s.name} did not take it as praise.`,
      (r, s) => `One of those friends has fallen out with ${r.name}, and expects ${s.name} to choose.`,
      (r, s) => `A quarrel is coming in which their side has no clear line, and ${r.name} and ${s.name} have guessed differently.`,
    ]),
  }),
  // K5 ({r} the higher rank)
  precedence_rivals: Object.freeze({
    label: 'Rivals for Precedence',
    type: 'rival',
    desc: Object.freeze([
      (r, s) => `${r.name} stands one place above ${s.name} among their own people, and ${s.name} has never agreed that the order is right.`,
      (r, s) => `${s.name} is next after ${r.name} and behaves as if the gap were an oversight. ${r.name} behaves as if it were a wall.`,
      (r, s) => `${r.name} speaks first and ${s.name} speaks second at every gathering of their side. ${s.name} uses the turn to improve on what ${r.name} said.`,
      (r, s) => `${r.name} and ${s.name} serve the same side, and each believes they serve it better. Only ${r.name} has the rank to show for it.`,
      (r, s) => `${s.name} does much of the work that ${r.name} is thanked for. Both of them know it, and only ${s.name} says so.`,
      (r, s) => `${r.name} outranks ${s.name} by a single step and is careful to use it. ${s.name} is careful to obey to the letter and no further.`,
      (r, s) => `${r.name} got the place that ${s.name} expected. They work side by side, and their own people have learned not to seat them together.`,
      (r, s) => `${r.name} and ${s.name} agree about nearly everything except which of them should stand ahead of the other.`,
    ]),
    tension: Object.freeze([
      (r, s) => `The order is to be looked at again this season. ${s.name} has been calling on the people who decide it.`,
      (r, s) => `${r.name} has been ill twice this year, and ${s.name} asked after ${r.name}'s health a little too soon.`,
      (r, s) => `At the last gathering ${s.name} spoke first. ${r.name} let it pass, and has not forgotten it.`,
      (r, s) => `${s.name} has done something this month that their side cannot ignore. ${r.name} must now praise it in public.`,
      (r, s) => `${s.name} has stopped doing the work, to see how long ${r.name} takes to be found out.`,
      (r, s) => `${r.name} has given ${s.name} an order that cannot be obeyed to the letter. ${s.name} is deciding which way to fail.`,
      (r, s) => `A place above them both has come open. Their side would rather not choose between ${r.name} and ${s.name}, and may have to.`,
      (r, s) => `Someone outside their side has offered ${s.name} help in getting past ${r.name}. ${s.name} has not said no.`,
    ]),
  }),
  // K6 (as drawn)
  long_acquaintance: Object.freeze({
    label: 'Long Acquaintance',
    type: 'respect',
    desc: Object.freeze([
      (r, s) => `${r.name} and ${s.name} have known each other longer than either has known most people here.`,
      (r, s) => `${r.name} and ${s.name} started out at the same time and have watched each other's fortunes ever since, without envy on most days.`,
      (r, s) => `${r.name} and ${s.name} can sit an hour together without speaking. Few others would be let off so lightly by either.`,
      (r, s) => `${r.name} knows what ${s.name} was like before ${s.name} had anything to lose, and ${s.name} knows the same of ${r.name}.`,
      (r, s) => `${r.name} and ${s.name} have been friends long enough to have quarrelled and mended it more than once.`,
      (r, s) => `${r.name} and ${s.name} drink together when the week is done and talk about anything but work.`,
      (r, s) => `${r.name} would lend ${s.name} money without asking why, and ${s.name} would do the same for ${r.name}.`,
      (r, s) => `${r.name} and ${s.name} have little in common now except the years, and that has been enough.`,
    ]),
    tension: Object.freeze([
      (r, s) => `${r.name} has changed of late, and ${s.name} is the only one who has known ${r.name} long enough to see it.`,
      (r, s) => `${s.name}'s fortunes have lately run ahead of ${r.name}'s, and this is not one of those days.`,
      (r, s) => `${s.name} has something to say to ${r.name} that will end the easy silences, and keeps putting it off.`,
      (r, s) => `${r.name} told a story about the old days in company last week. ${s.name} did not laugh.`,
      (r, s) => `${r.name} and ${s.name} have quarrelled again, and this time neither has gone round to mend it.`,
      (r, s) => `Work has come between ${r.name} and ${s.name} this month, and the talk has got shorter.`,
      (r, s) => `${s.name} has asked ${r.name} for a loan, and for the first time ${r.name} wants to ask why.`,
      (r, s) => `${r.name} has been keeping new company that ${s.name} does not care for, and ${s.name} has said so once.`,
    ]),
  }),
  // K7 ({r} the religious one)
  conscience_counsel: Object.freeze({
    label: 'Counsel of Conscience',
    type: 'respect',
    desc: Object.freeze([
      (r, s) => `${s.name} brings ${r.name} the troubles that cannot be told to anyone else. ${r.name} listens and keeps them.`,
      (r, s) => `${r.name} has ${s.name}'s conscience in keeping, and ${s.name} seldom acts on a large matter without asking first.`,
      (r, s) => `${s.name} goes to ${r.name} for plain advice from someone who wants nothing from ${s.name}, and has never come away without it.`,
      (r, s) => `${r.name} once talked ${s.name} out of a great mistake. ${s.name} has listened to ${r.name} ever since.`,
      (r, s) => `${r.name} says the hard thing to ${s.name} when nobody else dares, and ${s.name} takes it from ${r.name} alone.`,
      (r, s) => `${s.name} gives to ${r.name}'s charities with an open hand, and asks only for ${r.name}'s honest opinion in return.`,
      (r, s) => `${r.name} blessed ${s.name}'s household in a hard year, and has been welcome at its table ever since.`,
      (r, s) => `${s.name} trusts ${r.name} to say what is right, and ${r.name} trusts ${s.name} to try to do it.`,
    ]),
    tension: Object.freeze([
      (r, s) => `${s.name} has told ${r.name} something that ${r.name} wishes had been kept back, and ${r.name} must now decide what a kept word is worth.`,
      (r, s) => `${s.name} has acted on a large matter without asking. ${r.name} heard of it from someone else.`,
      (r, s) => `${r.name} now wants something from ${s.name}: a favour for the faithful, asked gently. ${s.name} has not answered.`,
      (r, s) => `${r.name} is trying to talk ${s.name} out of another, and this time ${s.name} is not listening.`,
      (r, s) => `${r.name} said the hard thing in front of others last week. ${s.name} has not called since.`,
      (r, s) => `${r.name}'s honest opinion of ${s.name}'s latest venture is a poor one, and the next gift is due.`,
      (r, s) => `Something ${r.name} saw at ${s.name}'s table last month has troubled ${r.name}, and ${s.name} has noticed the change.`,
      (r, s) => `${s.name} has asked ${r.name} whether a wrong done for a good reason is still a wrong. ${r.name} suspects the question is not idle.`,
    ]),
  }),
  // K8, HIDDEN by default ({r} the debtor, {s} the creditor)
  money_on_account: Object.freeze({
    label: 'Money on Account',
    type: 'debtor_creditor',
    desc: Object.freeze([
      (r, s) => `${r.name} buys from ${s.name} on account and has not cleared the account in a long while. ${s.name} goes on serving ${r.name} and goes on writing it down.`,
      (r, s) => `${r.name} owes ${s.name} money on a note that ${s.name} has renewed more than once. Each renewal has cost ${r.name} a little more.`,
      (r, s) => `${s.name} lent ${r.name} the money for a venture that has not yet paid. ${s.name} asks after the venture whenever they meet.`,
      (r, s) => `${r.name} pays ${s.name} a little every month against an old loan. The sum owed is smaller than it was, and still larger than ${r.name} likes.`,
      (r, s) => `${s.name} holds ${r.name}'s pledge for a loan: a thing ${r.name} values and would not like to see sold.`,
      (r, s) => `${r.name} borrowed from ${s.name} because ${s.name} asks no questions. The price of no questions is in the interest.`,
      (r, s) => `${s.name} carries ${r.name}'s debt on the books and has never pressed for it. ${r.name} is careful to stay on ${s.name}'s good side.`,
      (r, s) => `${r.name} owes ${s.name} for goods long since used up. ${s.name} is patient, and ${r.name} knows that patience is being counted too.`,
    ]),
    tension: Object.freeze([
      (r, s) => `${s.name} has sent ${r.name} the account, written out fair, for the first time.`,
      (r, s) => `The note falls due again this season, and ${s.name} has said this renewal will be the last.`,
      (r, s) => `${s.name} has stopped asking after the venture and started asking after the money.`,
      (r, s) => `${r.name} has missed a month. ${s.name} has said nothing, and has written it down.`,
      (r, s) => `${s.name} has had an offer for the pledge. ${r.name} has until the end of the month to redeem it.`,
      (r, s) => `${s.name} has asked a question after all: what the money was for. ${r.name} has not answered.`,
      (r, s) => `${s.name} needs coin this season, and ${r.name}'s is the largest debt on the books.`,
      (r, s) => `${r.name} has come into some money. ${s.name} has heard, and is waiting to see where it goes first.`,
    ]),
  }),
  // K9, HIDDEN by default ({r} the one who knows, {s} the one held; the sheet's sixth pair stands first)
  secret_between: Object.freeze({
    label: 'A Secret Between Them',
    type: 'political',
    desc: Object.freeze([
      (r, s) => `${r.name} holds a piece of ${s.name}'s past and treats it as a thing left in trust. ${s.name} is not sure the trust is meant kindly.`,
      (r, s) => `${r.name} knows what ${s.name} would rather nobody knew, and has never said a word of it. ${s.name} is careful to give ${r.name} no reason to.`,
      (r, s) => `${r.name} found out ${s.name}'s secret by chance and has kept it since. ${s.name} does not know whether that is kindness or patience.`,
      (r, s) => `${s.name} is polite to ${r.name} beyond what ${r.name}'s standing calls for. Only the two of them know the reason.`,
      (r, s) => `${r.name} saw something once that ${s.name} needed unseen. Nothing has been said between them, and nothing has been the same.`,
      (r, s) => `${s.name} told ${r.name} a secret in a weak hour and has regretted it since. ${r.name} has kept it, and has not forgotten it.`,
      (r, s) => `${r.name} knows the one thing about ${s.name} that would change how this place sees ${s.name}. So far ${r.name} has only watched.`,
      (r, s) => `${s.name} gives way to ${r.name} in small things, always, and both of them understand it as a kind of payment.`,
    ]),
    tension: Object.freeze([
      (r, s) => `${r.name} is in difficulties this season, and a secret is the one thing of value ${r.name} has left to sell.`,
      (r, s) => `${r.name} has asked ${s.name} for a small favour, the first, and did not need to say why it would be granted.`,
      (r, s) => `${s.name} has decided to find out which, and has asked ${r.name} outright what the silence will cost.`,
      (r, s) => `Someone has noticed the politeness and asked ${s.name}, as a joke, what ${r.name} knows.`,
      (r, s) => `${s.name} has begun looking for something to hold over ${r.name} in turn, and ${r.name} has heard of the looking.`,
      (r, s) => `${r.name} and ${s.name} have fallen out over another matter, and ${s.name} lies awake over what ${r.name} still knows.`,
      (r, s) => `A third person has started asking ${r.name} about ${s.name}, and has offered to make the answers worth ${r.name}'s while.`,
      (r, s) => `${r.name} has asked ${s.name} to give way in a large thing. ${s.name} is reckoning what refusal would cost.`,
    ]),
  }),
});

/**
 * THE WIDENING (the sheet, part A): the new kinds that may stand in a rolled kind's place, where their fact holds
 * of the two people. A rolled kind not listed here does not widen.
 * @type {Readonly<Record<string, ReadonlyArray<string>>>}
 */
export const TIE_WIDENS = Object.freeze({
  mentor_legacy: Object.freeze(['patron_favour', 'elder_counsel', 'conscience_counsel']),
  old_debt: Object.freeze(['money_on_account', 'patron_favour', 'secret_between']),
  mutual_leverage: Object.freeze(['secret_between', 'shared_allegiance']),
  wary_alliance: Object.freeze(['shared_calling', 'shared_allegiance', 'long_acquaintance']),
  genuine_respect: Object.freeze(['elder_counsel', 'long_acquaintance', 'conscience_counsel', 'shared_calling']),
  peer_rivalry: Object.freeze(['precedence_rivals']),
});
