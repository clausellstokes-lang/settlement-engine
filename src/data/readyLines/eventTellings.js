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
    'An enemy camped within sight of the houses and waited for hunger to do the work. People here went hungry and held out until the enemy gave up.',
    'Everything was shared out by hand and nobody was let off keeping watch, and in the end the siege was broken.',
    'An enemy closed every way in and out, and in the end went home with nothing. The children still play at it, and nobody wants to be the enemy.',
    'During the siege, neighbours who had not spoken for years cooked over one fire, and some of those families have been friends since.',
    'The enemy offered terms, and somebody threw them the last loaf from the rooftops, to make them think that there were more.',
    "The siege ended in a night. The fires burned on in the enemy's camp, and in the morning there was nobody beside them. People here still argue about why.",
  ],
  tyranny: [
    'One person came to decide everything here, from the price of bread to who might marry. It ended, and people still read a paper twice before they sign it.',
    'It began with a good decision that one person made alone. After that nobody else was asked, and by the end people lowered their voices at their own tables.',
    'The people who cheered the tyrant on the first day were mostly the same ones who stood outside the barred doors on the last.',
    'For a time one person\'s word was law here. People have forgotten most of the rules, but not who passed them on.',
    'A single ruler took every key in the place, and gave them back only when nobody was left to guard them.',
    'Nobody opposed the tyrant at first, because each person thought they were alone in wanting to. When they found out otherwise, it was over in a day.',
  ],
  wild_magic: [
    'Magic broke loose here for one night. The things it touched were odd ever after, and so were some of the people who were out of doors.',
    'Something burned in the air for days without heat, and things grow strangely where it burned.',
    'Every spell ever cast here seemed to come home at once. People here still do not whistle after dark.',
    'Doors opened onto the wrong rooms, and a few onto no room at all. Most of them were put right.',
    'The magic came up like water, and nobody has ever found where it came in. The water here is still tasted first by someone who volunteers.',
    'When the wild magic had passed, everyone here had lost something. A few found theirs again, and would not say what it was.',
  ],
  magical_controversy: [
    'A spell that was meant to help went wrong in front of everyone. Half the people here wanted magic forbidden by nightfall, and the other half wanted it done again, properly.',
    'Nobody agrees on what happened. Those who stood closest never wanted to talk about it.',
    'Somebody called something up, and people have argued ever since about whether it was the right thing and whether it ever left.',
    'It was over very quickly, but the rules made because of it would fill a shelf, and people still break them without knowing.',
    'One person cast the spell and somebody else paid for it. The place divided over magic that day, and a few families have sat apart from each other ever since.',
    'It was to be a small demonstration, with the children at the front. Anyone who means to cast a spell in public has been asked to say so first ever since.',
  ],
});
