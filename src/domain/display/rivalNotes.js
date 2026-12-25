/**
 * domain/display/rivalNotes.js: THE SENTENCES OF A POWER'S DESCRIPTION THAT SPEAK OF ONE SINGLE RIVAL, taken out where each power
 * says something of every other (2026-12-25; `domain/display/powerSays.js`). The forge writes them
 * (`generators/power/factionStanding.js`) and goes on writing them; the record and a reader's page keep them. The sentences that
 * say how near a power stands to the first (that file's `LADDER`) are no notes and stay.
 *
 * Each row is a note's fixed parts, letter for letter as the forge writes them, a name or a word between each two. A description
 * the maker wrote is never handed here (the page's own rule).
 *
 * Pure; no import.
 * @enforced-by tests/domain/display/rivalNotes.test.js (it runs the forge's own writer over every note, both ways)
 */
export const RIVAL_NOTES = Object.freeze(/** @type {ReadonlyArray<ReadonlyArray<string>>} */ ([
  // the merchants and the crafts
  ['The artisans currently carry more weight than they do, and the merchants are working to change that.'],
  ['The artisans are close behind, contesting every pricing and quality-standard decision they try to push through.'],
  ['The artisans are close behind, contesting every pricing and quality-standard decision they try to push through council.'],
  ['The artisans are present but outpaced; merchants set prices, craft masters object, and merchants win more often than not.'],
  ['The merchants consistently outvote them on pricing and labour standards, so craft masters now win what they can by adding their own conditions to each deal.'],
  ['Running close behind the merchants in a sustained dispute over who sets the terms for finished goods.'],
  ['Ahead of the merchants in current influence: an unusual position they intend to hold.'],
  // the criminals and those who carry arms
  ['The ', ' is far stronger. They survive by bribing the lower ranks and making it costly to arrest the wrong people.'],
  ['They have more real pull than the military right now: officers on their payroll, and commanders who know better than to ask questions.'],
  ['They are roughly even with the military: the ', ' can arrest their people, and they can make every investigation costly.'],
  ['The criminals are stronger than they are. They can only make arrests where it is safe to, and everyone knows it.'],
  ['They are stronger than the criminals, enough to keep them down but not to stamp them out.'],
  ['A slow war with the criminals: arrests are made, the gangs rebuild, deals are struck and quietly broken.'],
  // the merchants and the criminals
  ['The criminal network reaches further than the merchants right now. Some merchants are paying for protection; others have become silent partners.'],
  ["They tolerate the criminals' cut because fighting it costs more than paying it, and nobody says so aloud."],
  // the nobles and the merchants
  ['The merchants now have more say: the noble families keep their titles, their land and their precedence, but the money has moved.'],
  ['', ' more say now: the noble families keep their titles, their land and their precedence, but the money has moved.'],
  ['The merchants have drawn ahead, and the noble families are using every law and every social tie they have to slow them down.'],
  ['The merchants have drawn level, and the noble families are using every law and every social tie they have to slow them down.'],
  ['Still ahead of merchant interests in real influence, for now. They know the gap is narrowing and are arranging marriages accordingly.'],
  // the nobles and the steward
  ["The steward rules in the lord's name, and the household is where that right comes from, but who signs what has become a tangle."],
  ['The steward runs things day to day; the household gives the steward the right to. When a petitioner finds one of them more willing than the other, the line between them blurs.'],
  ['They hold more direct influence than the steward appointed to govern in their name, which raises questions about why the steward exists at all.'],
  ['The steward governs in name, but gives way to them more often than was ever intended.'],
  ['They and the steward both claim the same authority, so petitioners go to whichever is likelier to say yes.'],
  ['The steward and the household have worked out who does what, but they bargain it again whenever something important is at stake.'],
  ['Which one actually governs depends on the day and the question; each would say it does.'],
  // the clergy and the mages
  ['', ' more say right now, and the clergy cannot accept it.'],
  ["The arcane orders are present but operate in the clergy's shadow. Questions of what is sanctioned magic and what is heresy remain deliberately unresolved."],
  ['The clergy have more say in public affairs, so the arcane orders work around them and never challenge them openly.'],
  ['Ahead of the religious authorities in current influence, which they hold carefully: too much visible power invites accusations that they prefer to avoid.'],
  // the clergy and the criminals, the clergy and those who carry arms
  ['The criminal network is stronger than they are. The clergy preach against it loudly, and few people listen.'],
  ['They denounce the criminals from the pulpit; the criminals give openly to the poor and make the denunciations look selective.'],
  ['They and the religious authorities both keep people in line. The ', ' deals with bodies and the clergy with minds, and each wishes the other would keep quieter.'],
]));

const escaped = (/** @type {string} */ part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Every note at its place in a text, at a sentence's beginning; a name holds no full stop. */
export const RIVAL_NOTE_PATTERNS = Object.freeze(RIVAL_NOTES.map((parts) => new RegExp(`(^|\\s)${parts.map(escaped).join('[^.]+?')}(?=\\s|$)`, 'g')));

/**
 * A description without its notes on one rival. Anything that is no text comes back as it is.
 * @template T @param {T} text @returns {T}
 */
export function withoutRivalNotes(text) {
  if (typeof text !== 'string') return text;
  return /** @type {T} */ (/** @type {unknown} */ (RIVAL_NOTE_PATTERNS.reduce((left, note) => left.replace(note, ''), /** @type {string} */ (text)).trim()));
}
