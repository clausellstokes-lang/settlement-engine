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
/** A row may ask one work of the two (`asks: 'work'`, `npcData.js :: tieAskRefused`): its `twin` is said where they share a kind of work only. */

export const WIDENED_TIE_LINES = Object.freeze({
  // K1 ({r} the patron, {s} the client)
  patron_favour: Object.freeze({
    label: 'Patron and Client',
    type: 'patron_client',
    desc: Object.freeze([
      (r, s) => `${r.name} speaks for ${s.name} where ${s.name} would not be heard, and ${s.name} is at ${r.name}'s door whenever ${r.name} sends word.`,
      (r, s) => `${s.name} got started on ${r.name}'s good word and still works under it. ${r.name} says there is nothing to pay back.`,
      (r, s) => `${r.name} looks after ${s.name}'s interests and expects ${s.name}'s loyalty in return. It suits them both.`,
      (r, s) => `${r.name} opens doors for ${s.name}, and ${s.name} does the jobs ${r.name} does not want talked about.`,
      (r, s) => `${s.name} is known here as one of ${r.name}'s people, and is treated a little better for it than ${s.name}'s own standing would earn.`,
      (r, s) => `${r.name} has stood by ${s.name} through two bad seasons. ${s.name} pays it back in errands and news.`,
      (r, s) => `${s.name} brings ${r.name} the first word of anything worth knowing, and ${r.name} sees that ${s.name} never goes short of work.`,
      (r, s) => `${r.name} could have anyone for the work ${s.name} does, but it is always ${s.name}.`,
    ]),
    tension: Object.freeze([
      (r, s) => `${s.name} has been offered better terms by someone ${r.name} dislikes, and has not yet said no.`,
      (r, s) => `${s.name} used ${r.name}'s name last month without asking. ${r.name} heard of it from somebody else.`,
      (r, s) => `${r.name} wants something from ${s.name} that would cost ${s.name} friends, and ${s.name} has asked for a few days to think.`,
      (r, s) => `${r.name} wants ${s.name} to do something that everyone would get to hear of, so ${s.name} is putting off the answer.`,
      (r, s) => `${r.name}'s standing has slipped this year, and ${s.name} is working out how much of it ${s.name} still needs.`,
      (r, s) => `${r.name} does not know whether to be pleased that ${s.name} has started to do well alone.`,
      (r, s) => `${s.name} has asked ${r.name} to speak for a friend as well. ${r.name} thinks one is enough.`,
      (r, s) => `${r.name} has taken up a second client who does the same work as ${s.name}.`,
    ]),
  }),
  // K2 ({r} the better placed; the stored key stays, so a stored tie prints as before)
  elder_counsel: Object.freeze({
    label: 'Trusted Counsel',
    type: 'respect',
    desc: Object.freeze([
      (r, s) => `${s.name} takes hard questions to ${r.name} before taking them to anyone else. ${r.name} answers plainly and charges nothing.`,
      (r, s) => `${r.name} has seen most of ${s.name}'s troubles before, in other people, and says how they ended. ${s.name} listens more often than not.`,
      (r, s) => `${s.name} calls on ${r.name} most weeks. It is always for advice, though neither of them says so.`,
      (r, s) => `${r.name} tells ${s.name} the truth and has nothing to gain by it. ${s.name} values that above most friendships.`,
      (r, s) => `${r.name} knows why things are done here the way they are, and ${s.name} is one of the few who ask.`,
      (r, s) => `${s.name} disagrees with ${r.name} about half the time and goes back to ask again all the same.`,
      (r, s) => `${r.name} never gives ${s.name} an opinion unasked, so ${s.name} asks.`,
      (r, s) => `${r.name} stands above ${s.name} here, but the two of them talk as equals.`,
    ]),
    tension: Object.freeze([
      (r, s) => `${r.name} has advised ${s.name} against a plan, and ${s.name} means to go ahead with it.`,
      (r, s) => `${s.name} followed ${r.name}'s advice last season and it went badly. Neither of them has raised it.`,
      (r, s) => `It is three weeks since ${s.name} last called, and ${r.name} has not sent to ask why.`,
      (r, s) => `${r.name} told ${s.name} something last week that ${s.name} did not want to hear. ${s.name} has not been back.`,
      (r, s) => `Someone has told ${s.name} that ${r.name}'s advice is out of date, and ${s.name} cannot tell whether it is true.`,
      (r, s) => `${s.name} has asked ${r.name} to say in public what ${r.name} has only said in private. ${r.name} would rather not.`,
      (r, s) => `${r.name} has offered ${s.name} an opinion unasked, for the first time. ${s.name} is trying to work out what has changed.`,
      (r, s) => `${s.name} has found out that ${r.name} gave ${s.name}'s rival the same advice, word for word.`,
    ]),
  }),
  // K3 (as drawn)
  shared_calling: Object.freeze({
    label: 'Shared Calling',
    type: 'ally',
    desc: Object.freeze([
      { line: (r, s) => `${r.name} and ${s.name} do the same work and have never undercut each other. Each sends the other what they cannot take on themselves.`, colour: true, asks: 'work', twin: (r, s) => `${r.name} and ${s.name} know enough of each other's work to speak up for it.` },
      { line: (r, s) => `There is enough work here for both ${r.name} and ${s.name}, and each speaks well of the other to anyone who asks.`, colour: true, asks: 'work', twin: (r, s) => `${r.name} and ${s.name} have never stood in each other's way, and each speaks well of the other to anyone who asks.` },
      { line: (r, s) => `When ${s.name} is ill, ${r.name} covers for ${s.name}, and ${s.name} does the same for ${r.name}.`, colour: true, asks: 'work', twin: (r, s) => `${r.name} and ${s.name} meet the same kind of trouble in their work, and each asks the other how it was settled last time.` },
      (r, s) => `${r.name} and ${s.name} talk over the day's work most evenings. Each is the only one who understands what the other is complaining about.`,
      { line: (r, s) => `Few people in this work agree on how it ought to be done. ${r.name} and ${s.name} do, and they back each other when it comes up.`, colour: true, asks: 'work', twin: (r, s) => `${r.name} and ${s.name} know enough of each other's work to speak up for it.` },
      { line: (r, s) => `If a job is beyond ${r.name}'s skill, ${r.name} names ${s.name}, and ${s.name} names ${r.name} in turn.`, colour: true, asks: 'work', twin: (r, s) => `${r.name} and ${s.name} meet the same kind of trouble in their work, and each asks the other how it was settled last time.` },
      (r, s) => `${r.name} and ${s.name} tell each other who pays late and who cuts corners.`,
      { line: (r, s) => `People who want ${r.name} usually get ${s.name} as well. The two do the same work and take the same side in most arguments about it.`, colour: true, asks: 'work', twin: (r, s) => `${r.name} and ${s.name} have never stood in each other's way, and each speaks well of the other to anyone who asks.` },
    ]),
    tension: Object.freeze([
      { line: (r, s) => `${r.name} has sent ${s.name} no work for a month, and ${s.name} has started to wonder.`, colour: true, asks: 'work', twin: (r, s) => `${s.name} was asked about ${r.name}'s work last week and gave an answer that has got back to ${r.name}.` },
      (r, s) => `There is less work this season than there was, and both of them know it.`,
      { line: (r, s) => `${s.name} has been away twice this month. ${r.name} has covered both times and is getting tired of it.`, colour: true, asks: 'work', twin: (r, s) => `${r.name} took ${s.name}'s advice this month and has been sorry since.` },
      { line: (r, s) => `${r.name} has been offered a place above ${s.name} in the same work, and has not yet told ${s.name}.`, colour: true, asks: 'work', twin: (r, s) => `Someone has asked ${r.name} to speak against ${s.name}, and ${r.name} has not refused.` },
      (r, s) => `${r.name} has seen the result of a shortcut ${s.name} took, the kind ${r.name} has always spoken against.`,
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
      (r, s) => `${r.name} and ${s.name} speak for the same people, and by now they use the same words.`,
      (r, s) => `Wherever their side gathers, ${r.name} and ${s.name} are there together.`,
      (r, s) => `${r.name} and ${s.name} are on the same side and work together. They do not have to like each other.`,
      (r, s) => `Anything ${r.name} hears about their side goes to ${s.name} first, and the other way round.`,
      (r, s) => `${r.name} and ${s.name} have backed the same people for years and shared in what that backing won.`,
      (r, s) => `${r.name} and ${s.name} sit on the same side and split its work between them: ${r.name} does the talking and ${s.name} keeps the count.`,
      (r, s) => `${r.name} and ${s.name} owe their standing to the same friends, and both would defend them.`,
      (r, s) => `In every quarrel this place has, ${r.name} and ${s.name} are on the same side, and they seldom need to ask.`,
    ]),
    tension: Object.freeze([
      (r, s) => `Last week ${r.name} said one thing and ${s.name} another. The people they speak for have asked which is right.`,
      (r, s) => `${s.name} was missing from the last gathering of their camp. ${r.name} made the excuses and does not know if they were true.`,
      (r, s) => `${r.name} has been offered something that would be good for ${r.name} and bad for their side. ${s.name} knows about the offer.`,
      (r, s) => `${r.name} learned something yesterday and, for the first time, has not told ${s.name}.`,
      (r, s) => `The people ${r.name} and ${s.name} back are losing ground, and each is watching to see whether the other will stay.`,
      (r, s) => `${s.name} wants to do the talking for once. ${r.name} thinks ${s.name} is better at keeping count.`,
      (r, s) => `One of the friends they both depend on has fallen out with ${r.name}, and expects ${s.name} to choose.`,
      (r, s) => `A quarrel is coming and their side has no clear line on it. ${r.name} and ${s.name} have guessed differently.`,
    ]),
  }),
  // K5 ({r} the higher rank)
  precedence_rivals: Object.freeze({
    label: 'Rivals for Precedence',
    type: 'rival',
    desc: Object.freeze([
      (r, s) => `${s.name} has never agreed that ${r.name} should stand one place above ${s.name} among their own people.`,
      (r, s) => `${s.name} is next after ${r.name} and acts as if the two were level. ${r.name} is quick to put that right.`,
      (r, s) => `${r.name} speaks first and ${s.name} speaks second at every gathering of their side. ${s.name} uses the turn to improve on what ${r.name} said.`,
      (r, s) => `${r.name} and ${s.name} serve the same side, and each believes they serve it better. Only ${r.name} has the rank to show for it.`,
      (r, s) => `${s.name} does much of the work that ${r.name} is thanked for. Both of them know it, and only ${s.name} says so.`,
      (r, s) => `${r.name} outranks ${s.name} by a single step and likes to use it, so ${s.name} does exactly as told and not a thing more.`,
      (r, s) => `${r.name} got the place that ${s.name} expected. They work side by side, and their own people have learned not to seat them together.`,
      (r, s) => `${r.name} and ${s.name} agree about nearly everything, except which of them should come first.`,
    ]),
    tension: Object.freeze([
      (r, s) => `Who comes first is to be looked at again this season, and ${s.name} has been calling on the people who decide.`,
      (r, s) => `${r.name} has been ill twice this year, and ${s.name} asked after ${r.name}'s health a little too soon.`,
      (r, s) => `At the last gathering ${s.name} spoke first. ${r.name} let it pass but still minds it.`,
      (r, s) => `${s.name} has done something this month that their side cannot ignore. ${r.name} must now praise it in public.`,
      (r, s) => `${s.name} has stopped doing the work, to see how long ${r.name} takes to be found out.`,
      (r, s) => `${r.name} has given ${s.name} an order that cannot be obeyed to the letter. ${s.name} is deciding which way to fail.`,
      (r, s) => `A place above them both has come open. Their side would rather not choose between ${r.name} and ${s.name}, and may have to.`,
      (r, s) => `Someone outside their side has offered to help ${s.name} get past ${r.name}, and ${s.name} is thinking about it.`,
    ]),
  }),
  // K6 (as drawn)
  long_acquaintance: Object.freeze({
    label: 'Long Acquaintance',
    type: 'respect',
    desc: Object.freeze([
      (r, s) => `${r.name} and ${s.name} have known each other longer than either has known most people here.`,
      (r, s) => `${r.name} and ${s.name} started out at the same time and have watched each other's fortunes ever since, mostly without envy.`,
      (r, s) => `${r.name} and ${s.name} can sit together for an hour without a word.`,
      (r, s) => `${r.name} knows what ${s.name} was like before ${s.name} had anything to lose, and ${s.name} knows the same of ${r.name}.`,
      (r, s) => `It is an old friendship. ${r.name} and ${s.name} have quarrelled and made it up more than once.`,
      (r, s) => `${r.name} and ${s.name} drink together when the week is done and talk about anything but work.`,
      (r, s) => `${r.name} would lend ${s.name} money without asking why, and ${s.name} would do the same for ${r.name}.`,
      (r, s) => `${r.name} and ${s.name} have little in common now except the years they have known each other.`,
    ]),
    tension: Object.freeze([
      (r, s) => `Only ${s.name} has known ${r.name} long enough to see how ${r.name} has changed of late.`,
      (r, s) => `${s.name}'s fortunes have lately run ahead of ${r.name}'s, and now there is some envy.`,
      (r, s) => `${s.name} keeps putting off something hard that has to be said to ${r.name}.`,
      (r, s) => `${r.name} told a story about the old days in company last week. ${s.name} did not laugh.`,
      (r, s) => `${r.name} and ${s.name} have quarrelled again, and this time neither has gone round to mend it.`,
      (r, s) => `${r.name} and ${s.name} have less to say to each other this month, because work has come between them.`,
      (r, s) => `${s.name} has asked ${r.name} for a loan, and for the first time ${r.name} wants to ask why.`,
      (r, s) => `${r.name} has been keeping new company that ${s.name} does not care for, and ${s.name} has said so once.`,
    ]),
  }),
  // K7 ({r} the religious one)
  conscience_counsel: Object.freeze({
    label: 'Counsel of Conscience',
    type: 'respect',
    desc: Object.freeze([
      (r, s) => `${s.name} brings ${r.name} the troubles that cannot be told to anyone else. ${r.name} listens, and tells no one.`,
      (r, s) => `${r.name} is ${s.name}'s conscience, more or less, and ${s.name} seldom acts on a large matter without asking first.`,
      (r, s) => `${s.name} goes to ${r.name} for plain advice from someone who wants nothing from ${s.name}.`,
      (r, s) => `${r.name} once talked ${s.name} out of a great mistake. ${s.name} has listened to ${r.name} ever since.`,
      (r, s) => `${r.name} says the hard thing to ${s.name} when nobody else dares, and ${s.name} takes it from ${r.name} alone.`,
      (r, s) => `${s.name} gives to ${r.name}'s charities with an open hand, and asks only for ${r.name}'s honest opinion in return.`,
      (r, s) => `${r.name} has been welcome at ${s.name}'s table since blessing the household in a hard year.`,
      (r, s) => `${s.name} trusts ${r.name} to say what is right, and ${r.name} trusts ${s.name} to try to do it.`,
    ]),
    tension: Object.freeze([
      (r, s) => `${s.name} has told ${r.name} something that ${r.name} wishes had been kept back, and ${r.name} must now decide whether to repeat it.`,
      (r, s) => `${s.name} has acted on a large matter without a word to ${r.name}, who heard of it from someone else.`,
      (r, s) => `${r.name} has asked ${s.name}, gently, for a favour for the faithful, and ${s.name} is slow to answer.`,
      (r, s) => `${r.name} is trying to talk ${s.name} out of a mistake, and this time ${s.name} is not listening.`,
      (r, s) => `Last week ${r.name} told ${s.name} a hard truth in front of others. They have not spoken since.`,
      (r, s) => `${r.name} thinks poorly of ${s.name}'s latest venture, and the next gift to charity is due.`,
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
      (r, s) => `${r.name} pays ${s.name} a little every month against an old loan, and still owes a good deal.`,
      (r, s) => `${s.name} holds ${r.name}'s pledge for a loan: a thing ${r.name} values and would not like to see sold.`,
      (r, s) => `${r.name} borrowed from ${s.name} because ${s.name} asks no questions, only high interest.`,
      (r, s) => `${s.name} carries ${r.name}'s debt on the books and has never pressed for it. ${r.name} is careful to stay on ${s.name}'s good side.`,
      (r, s) => `${r.name} owes ${s.name} for goods long since used up. ${s.name} is patient about it, and ${r.name} knows it will not last.`,
    ]),
    tension: Object.freeze([
      (r, s) => `${s.name} has sent ${r.name} the account, written out fair, for the first time.`,
      (r, s) => `The note falls due again this season, and ${s.name} has said this renewal will be the last.`,
      (r, s) => `${s.name} has stopped asking after the venture and started asking after the money.`,
      (r, s) => `${r.name} has missed a month. ${s.name} has said nothing, and has written it down.`,
      (r, s) => `${s.name} has had an offer for the pledge. ${r.name} has until the end of the month to redeem it.`,
      (r, s) => `${s.name} has asked ${r.name} what the money was for, and has had no answer.`,
      (r, s) => `${s.name} needs coin this season, and ${r.name}'s is the largest debt on the books.`,
      (r, s) => `${r.name} has come into some money. ${s.name} has heard, and is waiting to see where it goes first.`,
    ]),
  }),
  // K9, HIDDEN by default ({r} the one who knows, {s} the one held; the sheet's sixth pair stands first)
  secret_between: Object.freeze({
    label: 'A Secret Between Them',
    type: 'political',
    desc: Object.freeze([
      (r, s) => `${r.name} knows a piece of ${s.name}'s past and has told nobody. ${s.name} is not sure that is meant kindly.`,
      (r, s) => `${s.name} is careful never to cross ${r.name}, because ${r.name} knows something ${s.name} is hiding and has never said a word of it.`,
      (r, s) => `${r.name} found out ${s.name}'s secret by chance and has kept it since. ${s.name} would like to know why.`,
      (r, s) => `Only the two of them know why ${s.name} is more polite to ${r.name} than ${r.name}'s standing calls for.`,
      (r, s) => `${r.name} once saw something that ${s.name} did not want seen. Neither of them has mentioned it.`,
      (r, s) => `${s.name} told ${r.name} a secret in a weak hour and has regretted it since, though ${r.name} has kept it.`,
      (r, s) => `${r.name} knows the one thing about ${s.name} that would change how this place sees ${s.name}. So far ${r.name} has only watched.`,
      (r, s) => `${s.name} always gives way to ${r.name} in small things, as a kind of payment.`,
    ]),
    tension: Object.freeze([
      (r, s) => `${r.name} is in difficulties this season, and a secret is the one thing of value ${r.name} has left to sell.`,
      (r, s) => `${r.name} has asked ${s.name} for a small favour, the first, and did not need to say why it would be granted.`,
      (r, s) => `${s.name} has asked ${r.name} outright what the silence will cost.`,
      (r, s) => `Someone has noticed how polite ${s.name} is to ${r.name}. They asked why, as a joke.`,
      (r, s) => `${s.name} has begun looking for something to hold over ${r.name} in turn, and ${r.name} has heard about it.`,
      (r, s) => `${r.name} and ${s.name} have fallen out over another matter, and ${s.name} lies awake over what ${r.name} still knows.`,
      (r, s) => `A third person has started asking ${r.name} about ${s.name}, and has offered to make the answers worth ${r.name}'s while.`,
      (r, s) => `${s.name} is working out what it would cost to refuse ${r.name}, who now wants ${s.name} to give way in a large thing.`,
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
