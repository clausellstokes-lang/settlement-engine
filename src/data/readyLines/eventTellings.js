/**
 * data/readyLines/eventTellings.js: READY SENTENCES FOR A PAST EVENT THE GOVERNMENT NAMES (R114; the owner's order of 2026-12-22, "their
 * own corresponding selection of 5 ready texts"; for the owner's striking). Where a place is ruled as it is because of a siege that held,
 * a tyranny or a disaster of magic (domain/seat/pastReasons.js), that event keeps its name and its kind, so its page offers the same
 * event told another way. Keys: the four templates those reasons read. Read by domain/editKit/ready/event.js alone: no birth draws them.
 *
 * THE LAW OF A LINE: it tells the event of its kind whichever the years since, and never how many; it names no person, no house and no
 * wall; `external_threat` tells a siege that held, the only one a government names.
 */
export const EVENT_TELLING_LINES = Object.freeze({
  external_threat: [
    'An enemy camped within sight of the houses and waited for hunger to do the work. Hunger was kept waiting longer than the enemy was.',
    'The siege was broken by patience. Everything was shared out by hand, and nobody was let off the watch.',
    'An enemy closed every way in and out, and in the end went home with nothing. The children still play at it, and nobody wants to be the enemy.',
    'For as long as the siege lasted, neighbours who had not spoken for years cooked over one fire. Some of them have spoken ever since.',
    'The enemy offered terms, and the answer was a loaf of bread thrown from the rooftops. It was the last loaf, and the enemy never knew.',
    "The siege ended in a night. The fires burned on in the enemy's camp, and in the morning there was nobody beside them. People here still argue about why.",
  ],
  tyranny: [
    'One person came to decide everything here, from the price of bread to who might marry. It ended, and people still read a paper twice before they sign it.',
    'It began with one good decision made alone. By the end every decision was made alone, and people had learned to lower their voices at their own tables.',
    'The tyrant was cheered on the first day and barred the doors on the last. Both crowds were made up of much the same people.',
    'For a time one voice was the law here. What it said is mostly forgotten. Who repeated it is not.',
    'A single ruler took every key in the place, and gave them back only when nobody was left to guard them.',
    'Nobody opposed the tyrant at first, because each person thought they were alone in wanting to. The day they found out otherwise, it was over by evening.',
  ],
  wild_magic: [
    'Magic broke loose here for one night and did as it pleased. What it touched was never quite the same, and neither were the people who were out of doors.',
    'Something burned in the air for days without heat, and things grow strangely where it burned.',
    'Every spell ever cast here seemed to come home at once. People who remember it do not whistle after dark.',
    'Doors opened onto the wrong rooms, and a few onto no room at all. Most of them were put right.',
    'The magic came up like water, and nobody has ever found where it came in. The water here is still tasted first by someone who volunteers.',
    'When the wild magic had passed, everyone here had lost something they could not name. A few have found theirs since, and will not say what it was.',
  ],
  magical_controversy: [
    'A spell that was meant to help went wrong in front of everyone. Half the people here wanted magic forbidden by nightfall, and the other half wanted it done again, properly.',
    'Nobody agrees on what happened, only on where people were standing. Those who stood closest have never wanted to talk about it.',
    'Something was called, and something answered. The quarrel ever since has been about whether it was the right thing, and whether it ever left.',
    'It lasted less time than it takes to tell. The rules that came of it would fill a shelf, and people still break them without knowing.',
    'One person cast the spell and somebody else paid for it. The place divided over magic that day, and a few families have sat apart from each other ever since.',
    'It was to be a small demonstration, with the children at the front. Anyone who means to cast a spell in public has been asked to say so first ever since.',
  ],
});
