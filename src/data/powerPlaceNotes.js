/**
 * data/powerPlaceNotes.js: WHAT ONE POWER'S CARD SAYS OF ANOTHER, as patterns, by the kind of the power it speaks of
 * (generators/power/factionStanding.js writes the sentences). Read by the reader's face, which leaves out what speaks of a power it hides
 * (domain/seat/readerFace.js, word for word with `_reader_rival_notes` of supabase/migrations/260_hidden_powers_unsaid.sql), and by the
 * laying of a card, which takes the old sentences off before it writes today's (generators/power/cardsToday.js). A leaf without imports.
 * @enforced-by tests/security/hiddenPowersUnsaid.pglite.test.js
 */
/** Two pieces of the patterns below, as patterns and not as words: the words of one sentence, and what ends it. */
export const ANY_WORDS = /[^.!?]*/.source;
const SENTENCE_END = /[.!?]/.source;
/** Each a pattern both sides read alike: one power's row speaks of another in it, by the kind of the power it speaks of (generators/power/factionStanding.js); the server's twin is `_reader_rival_notes`. */
export const RIVAL_NOTES = Object.freeze({
  merchant: Object.freeze([
    'The merchants consistently outvote them on pricing and labour standards, so craft masters now win what they can by adding their own conditions to each deal\\.',
    'Running close behind the merchant guilds in a sustained dispute over who sets the terms for finished goods\\.',
    'Running close behind the merchants in a sustained dispute over who sets the terms for finished goods\\.',
    'Ahead of the merchant guilds in current influence: an unusual position they intend to hold\\.',
    'Ahead of the merchants in current influence: an unusual position they intend to hold\\.',
    '[^.:]+ ha(?:s|ve) more say(?: now)?: the noble families keep their titles, their land and their precedence, but the money has moved\\.',
    ...['have drawn ahead', 'have drawn level', 'are closing the gap'].map((how) => `The merchants ${how}, and the noble families are using every law and every social tie they have to slow them down\\.`), // each a pattern of its own: a pattern is read back as ONE sentence
    'Still ahead of merchant interests in real influence, for now\\. They know the gap is narrowing and are arranging marriages accordingly\\.',
    `${ANY_WORDS}[Mm]erchant [Gg]uilds${ANY_WORDS}${SENTENCE_END}`,
  ]),
  craft: Object.freeze([
    'The craft guilds currently carry more weight than they do, and the merchants are working to change that\\.',
    'The artisans currently carry more weight than they do, and the merchants are working to change that\\.',
    'The craft guilds are close behind, contesting every pricing and quality-standard decision they try to push through council\\.',
    'The artisans are close behind, contesting every pricing and quality-standard decision they try to push through council\\.',
    'The artisans are close behind, contesting every pricing and quality-standard decision they try to push through\\.', // where no council governs
    'The craft guilds are present but outpaced; merchants set prices, craft masters object, and merchants win more often than not\\.',
    'The artisans are present but outpaced; merchants set prices, craft masters object, and merchants win more often than not\\.',
    `${ANY_WORDS}[Cc]raft [Gg]uilds${ANY_WORDS}${SENTENCE_END}`,
  ]),
  religion: Object.freeze([
    'The clergy have more say in public affairs, so the arcane orders work around them and never challenge them openly\\.',
    'Ahead of the religious authorities in current influence, which they hold carefully: too much visible power invites accusations that they prefer to avoid\\.',
    'They and the religious authorities both keep people in line\\. The [^.]+ deals with bodies and the clergy with minds, and each wishes the other would keep quieter\\.',
    `${ANY_WORDS}[Rr]eligious [Aa]uthorities${ANY_WORDS}${SENTENCE_END}`,
  ]),
  arcane: Object.freeze([
    '[^.]+ ha(?:s|ve) more say right now, and the clergy cannot accept it\\.',
    "The arcane orders are present but operate in the clergy's shadow\\. Questions of what is sanctioned magic and what is heresy remain deliberately unresolved\\.",
    `${ANY_WORDS}[Aa]rcane [Oo]rders${ANY_WORDS}${SENTENCE_END}`,
  ]),
  military: Object.freeze([
    'The [^.]+ is far stronger\\. They survive by bribing the lower ranks and making it costly to arrest the wrong people\\.',
    'They have more real pull than the military right now: officers on their payroll, and commanders who know better than to ask questions\\.',
    'They are roughly even with the military: the [^.]+ can arrest their people, and the guild can make every investigation costly\\.',
    'They are roughly even with the military: the [^.]+ can arrest their people, and they can make every investigation costly\\.',
    `${ANY_WORDS}[Mm]ilitary/[Gg]uard${ANY_WORDS}${SENTENCE_END}`,
    `${ANY_WORDS}[Mm]ilitary [Pp]arty${ANY_WORDS}${SENTENCE_END}`,
  ]),
  steward: Object.freeze([
    "The steward rules in the lord's name, and the household is where that right comes from, but who signs what has become a tangle\\.",
    'The steward runs things day to day; the household gives the steward the right to\\. When a petitioner finds one of them more willing than the other, the line between them blurs\\.',
    'They hold more direct influence than the steward appointed to govern in their name, which raises questions about why the steward exists at all\\.',
    'The steward governs in name, but gives way to them more often than was ever intended\\.',
    'They and the steward both claim the same authority, so petitioners go to whichever is likelier to say yes\\.',
    'The steward and the household have worked out who does what, but they bargain it again whenever something important is at stake\\.',
    'Which one actually governs depends on the day and the question; each would say it does\\.',
  ]),
  crime: Object.freeze([
    'The guild is stronger than they are\\. They can only make arrests where it is safe to, and everyone knows it\\.',
    'The criminals are stronger than they are\\. They can only make arrests where it is safe to, and everyone knows it\\.',
    'They are stronger than the guild, enough to keep it down but not to stamp it out\\.',
    'They are stronger than the criminals, enough to keep them down but not to stamp them out\\.',
    'A slow war with the guild: arrests are made, the gangs rebuild, deals are struck and quietly broken\\.',
    'A slow war with the criminals: arrests are made, the gangs rebuild, deals are struck and quietly broken\\.',
    'The criminal network reaches further than the merchant guilds right now\\. Some merchants are paying for protection; others have become silent partners\\.',
    'The criminal network reaches further than the merchants right now\\. Some merchants are paying for protection; others have become silent partners\\.',
    "They tolerate the guild's cut because fighting it costs more than paying it, and nobody says so aloud\\.",
    "They tolerate the criminals' cut because fighting it costs more than paying it, and nobody says so aloud\\.",
    'The criminal network is stronger than they are\\. The clergy preach against it loudly, and few people listen\\.',
    'They denounce the guild from the pulpit; the guild gives openly to the poor and makes the denunciations look selective\\.',
    'They denounce the criminals from the pulpit; the criminals give openly to the poor and make the denunciations look selective\\.',
  ]),
  nobility: Object.freeze([
    `${ANY_WORDS}[Nn]oble [Hh]ouses${ANY_WORDS}${SENTENCE_END}`,
    `${ANY_WORDS}[Nn]oble [Ff]amilies${ANY_WORDS}${SENTENCE_END}`,
    `${ANY_WORDS}[Ll]anded [Gg]entry${ANY_WORDS}${SENTENCE_END}`,
    `${ANY_WORDS}[Mm]anor [Hh]ousehold${ANY_WORDS}${SENTENCE_END}`,
  ]),
});
