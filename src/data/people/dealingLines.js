/**
 * dealingLines.js — THE "HOW THEY DEAL" LINES OF EACH PAIR (E13b, WORDS-1; the tenth chair's ruling G39 of 2026-11-25).
 * FOR THE OWNER'S VETO: every sentence after a pair's first is new and the owner's to strike (listed beside its first line in
 * `docs/chair/2026-11-24/tenth/gen/words-1/e13b/SENTENCES.md`).
 *
 * A card's "How they deal" line (`presentation.behaviour`) is drawn, draw-free, by `npcData.js :: dealingLineFor`: the card's
 * disposition and the first of its traits that names a family (NPC_DEALING_BY_TRAIT), else the disposition's own line
 * (NPC_PLOT_HOOKS_DATA). Every person of one pair printed the SAME sentence, up to five on one page. Each pair now holds two
 * lines, and the eighteen pairs that reach three or more cards in one town hold three; the town pass
 * (`generators/people/dealingLinesOfTown.js`) gives the cards of a pair the pair's lines in turn. Each pair's FIRST line is
 * the existing sentence, BY IMPORT (never a copy), so a card ranked first reads as it always has. Every new line says what its
 * pair's first line says (that disposition, that trait family), in the same voice, with no new fact and no reflexive.
 * @enforced-by tests/generators/people/dealingLines.test.js
 */
import { NPC_DEALING_BY_TRAIT, NPC_PLOT_HOOKS_DATA } from '../npcData.js';

const W = NPC_DEALING_BY_TRAIT.welcoming;
const T = NPC_DEALING_BY_TRAIT.transactional;
const C = NPC_DEALING_BY_TRAIT.cautious;
const D = NPC_DEALING_BY_TRAIT.dismissive;
/** @param {string[]} lines @returns {ReadonlyArray<string>} */
const pool = (...lines) => Object.freeze(lines);

/** disposition → family ('own': the disposition's own line) → the pair's lines, its first line the existing sentence */
/** @type {Readonly<Record<string, Readonly<Record<string, ReadonlyArray<string>>>>>} */
export const NPC_DEALING_LINES = Object.freeze({
  welcoming: Object.freeze({
    own: pool(NPC_PLOT_HOOKS_DATA.welcoming,
      'Shares what they know without being asked, and their questions never feel nosy.',
      'Talks openly and is curious about you in a friendly way.'),
    straight: pool(W.straight, 'Likes to help, and will not guess at an answer.'),
    warm: pool(W.warm, 'Greets you like a guest and helps where they can.'),
    careful: pool(W.careful,
      'Warm enough, but in no hurry; lets you finish before they answer.',
      'Listens kindly to everything you ask before giving an answer.'),
    sharp: pool(W.sharp, 'Easy company and quick-witted. By the end you have told them more than they told you.'),
    dutiful: pool(W.dutiful, 'Talks freely enough, but goes quiet the moment you ask about the people in their care.'),
    price: pool(W.price,
      'Keeps count of every small kindness they do you.',
      'Hands out help and chatter freely, and calls in every favour when it suits them.'),
    lofty: pool(W.lofty,
      'Welcomes you as if granting a favour, and waits to be thanked.',
      'Talks down to you while being kind, and wants the kindness noticed.'),
    guarded: pool(W.guarded,
      'Pleasant enough to talk to, but quick to ask who you are with and why you came.',
      'Chats and smiles, and slips in questions about where you have come from and who you know here.'),
    slippery: pool(W.slippery,
      'Agreeable to a fault; what they tell you depends on who is in the room.',
      'Says what will please you, and will say the opposite to please the next person.'),
    hard: pool(W.hard,
      'Warm with you while you stay on their good side, and cold for good once you leave it.',
      'Friendly, but cross them once and that is the end of it.'),
    shirking: pool(W.shirking,
      'Says yes at once, then turns up late.',
      'Offers help freely, and is somewhere else when you come to collect it.'),
    dealmaker: pool(W.dealmaker, 'Helps you while working out what you could do for them.'),
  }),
  transactional: Object.freeze({
    own: pool(NPC_PLOT_HOOKS_DATA.transactional, 'Helps up to a point, but nothing is quite free.'),
    straight: pool(T.straight, 'Asks an honest price and expects the same of you.'),
    warm: pool(T.warm, 'Adds something extra once the deal is done.'),
    careful: pool(T.careful, 'Agrees nothing until every detail is set, and keeps a written record of it.'),
    sharp: pool(T.sharp, 'A shrewd trader, who sees through a poor offer almost as soon as you start it.'),
    dutiful: pool(T.dutiful, 'Trades honestly with you, so long as the deal does not cost the people they answer to.'),
    price: pool(T.price, 'Raises the price when they see how badly you want something.'),
    lofty: pool(T.lofty,
      'Does business as if it were a favour to you. The terms are not up for discussion.',
      'Makes plain that they need not deal with you, and names the terms.'),
    guarded: pool(T.guarded,
      'Asks nothing about your affairs and tells you nothing of theirs.',
      'Takes your coin, hands over the goods and says no more.'),
    slippery: pool(T.slippery,
      'The deal shifts a little each time you go back to it.',
      'Shakes hands at once on a bargain that later turns out a little different.'),
    hard: pool(T.hard,
      'Keeps you to the letter of any bargain and takes all that is owed, however it hurts.',
      'Collects every last coin, and does not care how you come by it.'),
    shirking: pool(T.shirking,
      'Gives you the least that the bargain requires.',
      'Does only what was agreed, and only just.'),
    dealmaker: pool(T.dealmaker, 'Useful to you exactly as long as it profits them.'),
  }),
  cautious: Object.freeze({
    own: pool(NPC_PLOT_HOOKS_DATA.cautious,
      'Answers what is asked and nothing more, and watches where you go after.',
      'Gives answers but offers nothing, and notes who you speak to once you leave.'),
    straight: pool(C.straight, 'Tells you the truth when asked, and stops there.'),
    warm: pool(C.warm, 'Wary at first, and helpful once they understand who you are and what you want.'),
    careful: pool(C.careful, 'Thinks over what you say, and tells you little the first time.'),
    sharp: pool(C.sharp, 'Quiet and watchful, and quick to spot what you do not say.'),
    dutiful: pool(C.dutiful, 'Wants to know first whether your business could harm the people in their care.'),
    price: pool(C.price,
      'Keeps quiet until they know what is in it for them.',
      'Wants to see what you can give before they say much.'),
    lofty: pool(C.lofty,
      'Holds you at arm\'s length until you show you deserve their attention.',
      'Is wary of you and thinks their time has to be earned.'),
    guarded: pool(C.guarded, 'Gives short answers while noticing what company you keep.'),
    slippery: pool(C.slippery, 'What they tell you is true, but it is not the half of it.'),
    hard: pool(C.hard,
      'Does not like questions, or forget who asks them.',
      'Takes each question as a warning, and will know your face again.'),
    shirking: pool(C.shirking,
      'Avoids you, and anything else that could be trouble.',
      'Would rather not be involved, and sends you elsewhere at the first chance.'),
    dealmaker: pool(C.dealmaker, 'Keeps their distance until they can tell what you might be good for.'),
  }),
  dismissive: Object.freeze({
    own: pool(NPC_PLOT_HOOKS_DATA.dismissive, 'Civil but short with you, and cannot spare long.'),
    straight: pool(D.straight, 'Gives you a frank answer in a few words, without stopping work.'),
    warm: pool(D.warm, 'Too busy to help, but kind about it, and sends you to someone who can.'),
    careful: pool(D.careful, 'Courteous, but says to try again when they are less busy.'),
    sharp: pool(D.sharp, 'Decides within a moment that you are not worth the time, and tells you so.'),
    dutiful: pool(D.dutiful, 'Puts their own people first, and has nothing to spare for anyone else.'),
    price: pool(D.price, 'Ignores you until there is money on the table.'),
    lofty: pool(D.lofty, 'Makes it plain that you are not worth their attention.'),
    guarded: pool(D.guarded, 'Ends the conversation quickly, without saying why.'),
    slippery: pool(D.slippery, 'Says yes to whatever you ask, just to send you on your way.'),
    hard: pool(D.hard, 'Short with you to the point of insult.'),
    shirking: pool(D.shirking, 'Brushes you aside, because whatever you need is not their job.'),
    dealmaker: pool(D.dealmaker, 'Has little time for you, until you offer something they can use.'),
  }),
});

/** a pair's first line → the pair's lines (the first lines are distinct across pairs: a test) */
/** @type {ReadonlyMap<string, ReadonlyArray<string>>} */
export const DEALING_POOL_OF_FIRST_LINE = new Map(Object.values(NPC_DEALING_LINES).flatMap((byFamily) => Object.values(byFamily).map((lines) => [lines[0], lines])));
