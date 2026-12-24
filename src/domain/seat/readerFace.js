/**
 * domain/seat/readerFace.js: THE READER'S FACE of the power in the seat (the plan of the governments, ONE 4).
 *
 * WHAT IS GUARANTEED: every record a reader is given of a seat is the reader's face of it, whole. The maker's own record and
 * the whole share (the maker's opening of everything) never pass here.
 *
 * It runs over the WHOLE settlement, before a hidden row is dropped, before the mask, and before every list, search and
 * picture. It adds no figure and no rule of figures: `display/printedFigures.js` ends every players' record as before.
 *
 * TWO SHAPES OF RECORD: one with `powerStructure.seat` (born under the seat's third law, or opened since), and one that nobody
 * has opened since, which keeps the shape it has.
 *
 * The SQL twin is migration 254 (`_reader_face`), the same steps in the same order; `tests/security/readersFace.pglite`
 * compares the two word for word. Pure: no roll, no clock, never mutates what it is handed.
 */
import { basePowerWordsOf, oldNamesOf } from '../../data/basePowerNames.js';
import { CIVIC_OFFICE_BY_SIZE } from '../../data/officeTitles.js';
import { capitalGovernmentName } from '../../data/governmentNameAliases.js';
import { crownFaceWordOf } from '../../data/people/crownFaceWords.js';
import { pluralPowerName } from '../../data/people/powerSentenceName.js';
import { membershipsOf } from '../people/membership.js';
import { factionDisplayNameOf } from '../factionRefs.js';
import { stablePart } from '../worldPulse/stablePart.js';
import { foldCase } from '../display/caseFold.js'; import { longestFirst } from '../display/hiddenPowerNames.js';
import { CARD_KINDS } from '../display/cardKinds.js';
import { veiledCardIdFor } from '../people/cardVeil.js';
import { veilCardId, veilCardsOf } from '../display/unseenCaptureIds.js';
import { deepClone } from '../clone.js';
import { slugify } from '../../kernel/slugify.js';
import { governmentNameOf } from './governmentRecord.js';
import { ruledByTheGrid } from './seatLaw.js'; import { pricedHousesHere } from './pricedHousesHere.js'; import { FAITH_SIDE, closedMovesCut, eventsFaced, faithFaced, isTrade, movesUnsaid, shownPowers, tradeNotesBorne } from './crisisMovesUnsaid.js';

/** @typedef {Record<string, unknown>} Rec */
/** @typedef {{ way: string|null, box: string|null, name: string, title: string|null, first: string|null, desc: string|null, modifier: string|null, modifiers: string[], verdicts: unknown }} Folk */
/** @typedef {{ needle: string, exact: boolean, many: boolean, turn: boolean, said?: boolean }} Form `said`: an ordinary word read in any casing, after its "the" alone */
/**
 * @typedef {{ row: Rec, born: boolean, seat: Rec|null, crime: boolean, own: string[], names: string[], forms: Form[], folk: Folk,
 *   crisis: Rec|null, titles: Array<[string, string]>, power: string, office: string, one: string, many: string, grid?: boolean }} Holder `grid`: the cards are written as the grid's law writes them
 */

/** The sizes whose folk are the Elders. */
const SMALL = Object.freeze(['thorp', 'hamlet', 'village']);
/** The plain council of a size: the only governments this leaf names. Any other comes with the record (`seat.folk`). */
export const PLAIN_COUNCIL = Object.freeze({ small: 'Elder Council', town: 'Town Council', city: 'City Council', metropolis: 'Grand Council' });
/** The word on the ruler's own card where no ONE person rules (a council, an assembly): its first member's. */
const FIRST_MEMBER = Object.freeze({ small: 'First Elder', other: 'First Councillor' });

/** The keys a reader may have of the seat, in this order: whatever else is written there is not served (the twin's list alike). */
export const READER_SEAT_KEYS = Object.freeze([
  'v', 'from', 'kind', 'sex', 'way', 'box', 'name', 'title', 'first', 'desc', 'modifier', 'modifiers', 'verdicts', 'officePart', 'crisis', 'why', 'vacant',
]);
/** The keys a reader may have of a government that stands inside the seat (a crisis's). */
export const READER_GOVERNMENT_KEYS = Object.freeze(['way', 'name', 'title', 'desc', 'modifier', 'modifiers', 'verdicts']);
/** What stays of the seat where its card is closed: the government by its name and title, and nothing that describes it. */
export const CLOSED_SEAT_KEYS = Object.freeze(['v', 'sex', 'way', 'name', 'title', 'verdicts', 'crisis', 'vacant']);
const CLOSED_GOVERNMENT_KEYS = Object.freeze(['way', 'name', 'title', 'verdicts']);

/** A value under one of these keys is a word of a closed list, never a name. */
const LISTED_WORD_KEYS = new Set(['category', 'priorityCategory', 'kind', 'type', 'tier', 'templateType', 'archetypeKey', 'status', 'needLabel']);
/** The names of old halls that no line reads to a player, in any record. */
const OLD_HALL = /\b([Tt]he )?(?:Corrupt|Shadow(?:ed)?) (?:City )?(?:Council|Senate|Oligarchy)\b/g;
/** The folk's own line on their row, at a birth under the governments' law (generators/power/seatedRoster.js). */
const FOLK_LINE = 'Ordinary residents trusted with the common business; they rule for no lord, guild or temple.';
/** Where the seat stands on the list, in the one sentence its own row may have of it (generators/power/factionStanding.js :: LADDER). */
const OWN_STANDING = /[A-Z][a-z]+ powers stand almost level here, and no one leads; every [a-z ]+ has to be bargained for\.|They are always at the table, but cannot set their own terms\.|Close enough to the two above that their support is worth buying; they play [^.;]+ against each other when they can\.|They have a say on only a few matters; on everything else they side with whoever will deal with them that week\./;
/** What a power's row says of the trade beside it (generators/power/factionStanding.js), whole sentences. */
const TRADE_NOTES = Object.freeze([
  'The guild is stronger than they are. They can only make arrests where it is safe to, and everyone knows it.',
  'They are stronger than the guild, enough to keep it down but not to stamp it out.',
  'A slow war with the guild: arrests are made, the gangs rebuild, deals are struck and quietly broken.',
  'The criminal network reaches further than the merchant guilds right now. Some merchants are paying for protection; others have become silent partners.',
  "They tolerate the guild's cut because fighting it costs more than paying it, and nobody says so aloud.",
  'The criminal network is stronger than they are. The clergy preach against it loudly, and few people listen.',
  'They denounce the guild from the pulpit; the guild gives openly to the poor and makes the denunciations look selective.',
]);
/** The side a tension of crime has where no such power is on the page (generators/historyGenerator.js), and the chain's own label. */
const TRADE_SIDE = 'the criminal network';
const TRADE_CHAIN = 'Organized Crime';
/** The verbs the estate's sentences lay after a power's name, for one and for many. */
const VERBS = Object.freeze({ is: 'are', was: 'were', has: 'have', wants: 'want', holds: 'hold', gives: 'give', gains: 'gain', needs: 'need', leaves: 'leave', keeps: 'keep', carries: 'carry',
  sets: 'set', decides: 'decide', rules: 'rule', sits: 'sit', stands: 'stand', says: 'say', speaks: 'speak', makes: 'make', means: 'mean', looks: 'look', believes: 'believe',
  suspects: 'suspect', counts: 'count', answers: 'answer', knows: 'know', works: 'work', pays: 'pay', collects: 'collect', tells: 'tell', lives: 'live' });
const VERB_NEXT = new RegExp(`^(\\u27e7?)( (?:now |still |already |also |no longer )?)(${Object.keys(VERBS).join('|')})\\b`);
/** The words of the trade. */
const TRADE_WORDS = /\b(?:crim\w*|thie\w*|smuggl\w*|racket\w*|extort\w*|brib\w*|underworld|contraband|protection money|stolen|fencing|gangs?|payroll|ransom)\b/i;

/** Where a record speaks for any town, and an ordinary word in small letters is no power's name: the services, what an old event left, and the prose composed from the face itself. The houses' own words are read so too (`house`). */
const ANY_TOWNS_WORDS = Object.freeze(['availableServices', 'legacyAnnotations', 'publicProse']);
/** After "the" and the name in any casing: what makes it another's word (a house of the trade, a compound, people it only describes, a noun it only qualifies). */
const NOT_THE_NAME = /^(?:-|['\u2019]s? (?:guild|district|quarter|hall)\b| (?:who|command|commanders?|decisions?|garrison|campaigns?)\b)/i;
/** After a power's name: the word of a house that bears it. Such a house keeps its name, and its id, where the power is none of the trade ("Mages' guild"). */
const A_HOUSES_WORD = /^['\u2019]s? (?:guild|district|quarter|hall)\b/i;
const A_HOUSES_PART = /(?!_(?:guild|district|quarter|hall)(?:$|[._:]))/.source;
/** The line an old event leaves of a strong merchant power, and the one it leaves where none is strong (generators/legacyGenerator.js). */
const LEGACY_LINE = Object.freeze(['the merchants have mattered here ever since, and their power today was built up slowly over the years.', 'the merchants lost the place they held then, and have never won it back.']);
/** Two of the birth's stored lines. */
const STABILITY = Object.freeze(['Unstable \u2014 criminal governance', 'Unstable (pervasive organized crime)']);
const SAFETY_LABEL = Object.freeze(['Dangerous \u2014 Criminal Governance', 'Dangerous']);
const SAFETY_LEAD = 'The criminals are the government here.';
const SAFETY_DESC = Object.freeze({
  small: 'Violence and theft are routine. Residents protect themselves through their neighbours, or by paying whoever is strongest.',
  other: 'Violence and theft are routine. Residents protect themselves through community networks or tribute paid to whoever controls their street.',
});
const SAFETY_TYPE = 'Criminal governance';
const SERVICE_MARK = '(criminal governance)';
/** The arrival's closing lines, each to one of the next rung (data/arrivalProse.js :: ARRIVAL_TENSIONS). */
const ARRIVAL_LINES = Object.freeze([
  ['A shopkeeper hands a fat purse to a man who is plainly not a tax collector, and does not argue.', 'Doors are barred early here, and nobody lingers outside after dark.'],
  ['Certain doorways have someone standing in them who does not seem to be waiting for anyone.', 'People keep their purses close and watch anyone they do not know.'],
  ['People step aside for a well-dressed group in the street, and nobody meets their eyes.', 'Doors are barred early here, and nobody lingers outside after dark.'],
  ['A posted notice of new duties carries a seal nobody here seems willing to name.', 'People keep their purses close and watch anyone they do not know.'],
]);

/** Two pieces of the patterns below, as patterns and not as words: the words of one sentence, and what ends it. */
const ANY_WORDS = /[^.!?]*/.source, SENTENCE_END = /[.!?]/.source;
/** Each a pattern both sides read alike: one power's row speaks of another in it, by the kind of the power it speaks of (generators/power/factionStanding.js); the server's twin is `_reader_rival_notes`. */
export const RIVAL_NOTES = Object.freeze({
  merchant: Object.freeze([
    'The merchants consistently outvote them on pricing and labour standards, so craft masters now win what they can by adding their own conditions to each deal\\.',
    'Running close behind the merchant guilds in a sustained dispute over who sets the terms for finished goods\\.',
    'Ahead of the merchant guilds in current influence: an unusual position they intend to hold\\.',
    '[^.:]+ ha(?:s|ve) more say(?: now)?: the noble families keep their titles, their land and their precedence, but the money has moved\\.',
    ...['have drawn ahead', 'have drawn level', 'are closing the gap'].map((how) => `The merchants ${how}, and the noble families are using every law and every social tie they have to slow them down\\.`), // each a pattern of its own: a pattern is read back as ONE sentence
    'Still ahead of merchant interests in real influence, for now\\. They know the gap is narrowing and are arranging marriages accordingly\\.',
    `${ANY_WORDS}[Mm]erchant [Gg]uilds${ANY_WORDS}${SENTENCE_END}`,
  ]),
  craft: Object.freeze([
    'The craft guilds currently carry more weight than they do, and the merchants are working to change that\\.',
    'The craft guilds are close behind, contesting every pricing and quality-standard decision they try to push through council\\.',
    'The craft guilds are present but outpaced; merchants set prices, craft masters object, and merchants win more often than not\\.',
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
    'They are stronger than the guild, enough to keep it down but not to stamp it out\\.',
    'A slow war with the guild: arrests are made, the gangs rebuild, deals are struck and quietly broken\\.',
    'The criminal network reaches further than the merchant guilds right now\\. Some merchants are paying for protection; others have become silent partners\\.',
    "They tolerate the guild's cut because fighting it costs more than paying it, and nobody says so aloud\\.",
    'The criminal network is stronger than they are\\. The clergy preach against it loudly, and few people listen\\.',
    'They denounce the guild from the pulpit; the guild gives openly to the poor and makes the denunciations look selective\\.',
  ]),
  nobility: Object.freeze([
    `${ANY_WORDS}[Nn]oble [Hh]ouses${ANY_WORDS}${SENTENCE_END}`,
    `${ANY_WORDS}[Nn]oble [Ff]amilies${ANY_WORDS}${SENTENCE_END}`,
    `${ANY_WORDS}[Ll]anded [Gg]entry${ANY_WORDS}${SENTENCE_END}`,
    `${ANY_WORDS}[Mm]anor [Hh]ousehold${ANY_WORDS}${SENTENCE_END}`,
  ]),
});
/** The houses a power's own kind of government sits in (data/governmentGrid.js :: GOVERNMENT_HOUSES), which would tell the holder; the server's twin is `_reader_holder_houses`. @type {Readonly<Record<string, ReadonlyArray<string>>>} */
export const HOLDERS_HOUSES = Object.freeze({
  merchant: Object.freeze(['Merchant oligarchy']),
  craft: Object.freeze(['Guild governance', 'Guild consortium']),
  nobility: Object.freeze(["Lord's steward", "Lord's appointee", 'Noble governor', 'Royal seat']),
  steward: Object.freeze(["Lord's steward", "Lord's appointee", 'Noble governor', 'Royal seat']),
});
const CRAFT_NAMES = /craft|artisan|artific|maker|journeym/i;
const TRADE_NAMES = /merchant|trad|commerc|market|factor|ledger|credit|supplier|revenue|tribute|grain/i;
const STEWARD_NAMES = /steward|appointee/i;
/** Each kind's base power by its exact names, the new one and the old ones (data/basePowerNames.js), folded; the server's twin is `_reader_base_kind`. */
export const BASE_NAMES = Object.freeze(Object.fromEntries(Object.entries({ merchant: ['Merchants'], craft: ['Artisans'], religion: ['Religion'], arcane: ['Arcane', 'Mages'], military: ['Military'],
  crime: ['Organized Crime'], nobility: ['Nobility', 'Gentry', 'Manor'] }).map(([kind, now]) => [kind, now.flatMap(oldNamesOf).map((n) => n.toLowerCase())])));
/** Two blocs (data/blocNames.js) are called as a base power is, but for their article. */
const BLOCS_ALIKE = Object.freeze(['the noble houses', 'the landed gentry']);
/** @type {Readonly<Record<string, ReadonlyArray<string>>>} */
const KIND_OF_CATEGORY = Object.freeze({ religious: ['religion'], military: ['military'], magic: ['arcane'], criminal: ['crime'] });

/** The key a card's number is carried under while its record's face is laid (cardsFaced): no record uses it, and none a reader is given has it. */
const CARD_NUMBER = '$card';

/** @param {unknown} v @returns {v is Rec} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** @param {unknown} v @returns {unknown[]} */
const listOf = (v) => (Array.isArray(v) ? v : []);
/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v : '');
/** @param {unknown} v @returns {string|null} */
const textOr = (v) => (typeof v === 'string' && v.trim() !== '' ? v : null);
/** @param {Rec} rec @param {ReadonlyArray<string>} keys @returns {Rec} the listed keys the record has, in the list's order */
const picked = (rec, keys) => Object.fromEntries(keys.filter((k) => Object.hasOwn(rec, k)).map((k) => [k, rec[k]]));

/** @param {Rec} s @returns {string} */
const tierOf = (s) => str(s.tier) || str(isRec(s.config) ? s.config.tier : '');
/** @param {string} tier */
const isSmall = (tier) => SMALL.includes(tier);

/** The plain council of a size, as a government. @param {string} tier @returns {Folk} */
function plainCouncil(tier) {
  const name = isSmall(tier) ? PLAIN_COUNCIL.small : tier === 'city' ? PLAIN_COUNCIL.city : tier === 'metropolis' ? PLAIN_COUNCIL.metropolis : PLAIN_COUNCIL.town;
  return { way: 'council', box: null, name, title: null, first: null, desc: null, modifier: null, modifiers: [], verdicts: null };
}

/** The folk's government the record carries; a record without one, or one whose way nobody knows, has the plain council. @param {Rec|null} seat @param {string} tier @returns {Folk} */
function folkOf(seat, tier) {
  const f = seat && isRec(seat.folk) ? seat.folk : null;
  if (!f || !textOr(f.name) || !textOr(f.way)) return plainCouncil(tier);
  return { way: str(f.way), box: textOr(f.box), name: str(f.name), title: textOr(f.title), first: textOr(f.first), desc: textOr(f.desc), modifier: textOr(f.modifier),
    modifiers: listOf(f.modifiers).filter((m) => typeof m === 'string'), verdicts: f.verdicts ?? null };
}

/** @param {unknown} name @returns {string} a name as the estate's one reader reads it */
const nameOf = (name) => factionDisplayNameOf({ faction: name });
/** The name a structure gives the power in its seat, read here once: also where no row bears the mark (`seatPowerOf` reads the mark alone). @param {Rec} ps @returns {string} */
const seatedNameOf = (ps) => nameOf(ps.governingName);
/** One power by two names: a stored place keeps the one it was born with (data/basePowerNames.js holds the one a birth writes). @type {Readonly<Record<string, string>>} */
const OTHER_NAME = Object.freeze({ Mages: 'Arcane', Arcane: 'Mages' });
/** The words of a base power, by either of its names. @param {string} name */
const powerWordsOf = (name) => basePowerWordsOf(name) ?? basePowerWordsOf(OTHER_NAME[name.trim().replace(/^the\s+/i, '')]);
/** The base power the rows' words of the trade are written about, by either of its names: the server asks the same words. */
const TRADES_OWN_POWER = /^(?:the )?(?:organi[sz]ed crime|thieves['\u2019] guild)$/i;
/** A name that is also an ordinary word of a town's prose (the simpler base names): read by its exact capitals. @param {string} name */
const isOrdinaryWord = (name) => powerWordsOf(name) !== null || /^(?:the )?(?:organi[sz]ed crime|thieves['\u2019] guild|arcane|elders|officials|occupiers)$/i.test(name);

/** A crown whose heir is not agreed: a regent governs, by a title of their own and with the standing government's verdicts (data/governmentGrid.js :: CRISIS_GOVERNMENTS). */
const REGENCY = 'succession_void';
/**
 * The crisis whose government the face keeps: one the folk's own government could have. A regent stands over a crown, whoever wears it; a crisis's
 * council is one power's own, and no folk's. @param {Rec|null} seat @param {Folk} folk @returns {Rec|null}
 */
const crisisKept = (seat, folk) => (seat && isRec(seat.crisis) && seat.crisis.kind === REGENCY && folk.way === 'crown' ? seat.crisis : null);

/**
 * What a sentence calls the one in the seat, beside what it calls the folk's: the seat's title, or the title of its first; and the regent of a crown, where
 * the folk's own government is none. @param {Rec|null} seat @param {Folk} folk @param {string} tier @returns {Array<[string, string]>}
 */
function titlesOf(seat, folk, tier) {
  const was = textOr(seat?.title) ?? textOr(seat?.first);
  const now = folk.title ?? folk.first ?? (isSmall(tier) ? FIRST_MEMBER.small : FIRST_MEMBER.other);
  /** @type {Array<[string, string]>} */
  const titles = was === null || was === now ? [] : [[was, now]];
  if (seat?.way === 'crown' && folk.way !== 'crown') titles.push(['Regent', `Acting ${now}`]);
  return titles;
}

/**
 * What the reader's face is made from; null where the seat may be read as it stands. `held` is the stored town beside an older
 * copy of it (a narrated copy).
 * @param {unknown} settlement @param {unknown} [held] @returns {Holder|null}
 */
export function veiledHolderOf(settlement, held = null) {
  if (!isRec(settlement) || !isRec(settlement.powerStructure)) return null;
  const ps = settlement.powerStructure;
  const seat = isRec(ps.seat) ? ps.seat : null;
  const rows = listOf(ps.factions).filter(isRec);
  const seated = seatedNameOf(ps);
  const row = rows.find((f) => f.isGoverning === true) ?? rows.find((f) => nameOf(f.faction ?? f.name) && factionDisplayNameOf(f) === seated);
  if (!row) return null;
  const crimeHere = str(row.category).trim().toLowerCase() === 'criminal' || str(seat?.kind).trim().toLowerCase() === 'criminal';
  const beside = held && held !== settlement ? veiledHolderOf(held) : null;
  const shared = beside !== null && beside.names.includes(factionDisplayNameOf(row));
  if (!crimeHere && row.hidden !== true && !shared) return null;
  const tier = tierOf(settlement);
  const folk = seat ? folkOf(seat, tier) : plainCouncil(tier);
  const born = seat !== null && seat.from !== 'folded';
  const power = !seat ? folk.name : isSmall(tier) ? 'Elders' : 'Officials';
  const own = factionDisplayNameOf(row);
  const crime = crimeHere || (shared && beside !== null && beside.crime);
  const byHand = row.hidden === true || (shared && beside !== null && beside.row.hidden === true);
  const crisis = crisisKept(seat, folk);
  const crisisName = isRec(crisis?.government) ? nameOf(crisis.government.name) : '';
  const governments = seat ? [nameOf(seat.name), nameOf(ps.government)].filter((n) => n && n !== crisisName) : [];
  const former = listOf(row.formerNames).map(nameOf).filter((n) => !rows.some((f) => f !== row && factionDisplayNameOf(f) === n)); // a name another row bears is that row's
  const besideNames = shared && beside ? beside.names : [];
  const names = [...new Set([own, seated, ...former, ...governments, ...besideNames])].filter((n) => n && n !== power && n !== folk.name);
  /** @type {Map<string, Form>} */
  const forms = new Map();
  for (const n of names) {
    const housed = governments.includes(n) && listOf(settlement.institutions).some((i) => isRec(i) && i.name !== n && foldCase(str(i.name)) === foldCase(n)), exact = housed || isOrdinaryWord(n); // a house of the town has the government's name in letters of its own: the house keeps it
    // a government is one; a power of a place born under the law is the folk, who are many, whatever the holder's own name is
    const plural = !governments.includes(n) && pluralPowerName(n);
    const many = plural || (born && !governments.includes(n));
    const door = n.replaceAll('_', ' ');
    const label = /** @type {string} */ (n.split('.').pop()).replace(/^[a-z]/, (c) => c.toUpperCase()).replaceAll('_', ' ');
    // an ordinary word is read as it is written and in full capitals; its other casings are any town's prose. Where the maker hides the power
    // by their own hand, "the" and the name in any casing is the name too (faceText)
    for (const needle of exact ? [n, n.toUpperCase()] : [n, door, label]) if (needle.trim() !== '' && !forms.has(needle)) forms.set(needle, { needle, exact, many, turn: many && !plural });
    const low = foldCase(n).replace(/^the /, '').replace(/^arcane$/, 'mages'); // the people of that power are the mages
    if (exact && !housed && (!crime || byHand) && !forms.has(low)) forms.set(low, { needle: low, exact: false, many, turn: many && !plural, said: true });
  }
  return { row, seat, crisis, titles: titlesOf(seat, folk, tier), born, crime, own: [own], names, folk, power, office: born ? /** @type {Record<string, string>} */ (CIVIC_OFFICE_BY_SIZE)[tier] ?? CIVIC_OFFICE_BY_SIZE.town : folk.title ?? (isSmall(tier) ? FIRST_MEMBER.small : FIRST_MEMBER.other),
    forms: [...forms.values()].sort((a, b) => longestFirst(a.needle, b.needle)),
    one: `the ${folk.name}`, many: `the ${isSmall(tier) ? 'Elders' : 'Officials'}` };
}

/** A link inside a stored text (lib/entityRefTokenizer.js): its kind, the id it names, the words it shows. */
const LINK = /\u27e6(entity|pronoun):([^|\u27e7]+)\|/g;
const LINK_OPENS = /\u27e6(?:entity|pronoun):[^|\u27e7]+\|$/;
const LINK_CLOSE = '\u27e7';

/** One occurrence written over: the article, the capital and the possessive follow the words that stand there. @param {string} before @param {string} after @param {string} phrase @param {boolean} many @returns {[string, string]} */
function written(before, after, phrase, many) {
  // a name inside a link: the article stands before the link, and what follows the name follows the link
  const link = LINK_OPENS.exec(before);
  if (link) {
    const closed = after.startsWith(LINK_CLOSE);
    const [head, tail] = written(before.slice(0, link.index), closed ? after.slice(1) : after, phrase, many);
    const words = head.length - (phrase.length - 4);
    return [head.slice(0, words) + link[0] + head.slice(words), (closed ? LINK_CLOSE : '') + tail];
  }
  const article = /(?:^|[^A-Za-z])([Tt])he $/.exec(before);
  const capital = article ? article[1] === 'T' : /(?:^|[.!?]["\u201d\u2019')]?\s+|[\u201c"])$/.test(before);
  const head = article ? before.slice(0, -4) : before;
  let tail = after;
  if (/^['\u2019]/.test(after)) {
    const s = /^['\u2019]s(?![A-Za-z])/.test(after);
    if (many && s) tail = after[0] + after.slice(2);
    else if (!many && !s) tail = `${after[0]}s${after.slice(1)}`;
  }
  return [head + (capital ? 'T' : 't') + phrase.slice(1), tail];
}

/** The words that make a name no subject of what follows it: the verb there is another's. */
const GOVERNED_NAME = /(?:[^,] and|\b(?:or|of|with|to|by|from|under|over|for|against|between|than|on|in|above|below|beside))\s$/i;
/** What follows a name that was one and is now many: its verb, and the second verb of the one sentence that has two. @param {string} tail @returns {string} */
const agreed = (tail) => tail.replace(VERB_NEXT, (_whole, close, between, verb) => `${close}${between}${VERBS[/** @type {keyof typeof VERBS} */ (verb)]}`)
  .replace(/^(\u27e7? hold the seat and )collects\b/, '$1collect');

/** A stored text on the face. @param {string} text @param {Holder} h @param {boolean} [anyCase] an ordinary word is read in any casing after its "the" @returns {string} */
function faceText(text, h, anyCase = false) {
  let out = text;
  for (const { needle, exact, many, turn, said } of h.forms) {
    if (said && !anyCase) continue;
    const want = exact ? needle : foldCase(needle);
    let done = '';
    let rest = out;
    for (;;) {
      const at = (exact ? rest : foldCase(rest)).indexOf(want);
      if (at < 0) break;
      const before = done + rest.slice(0, at);
      const after = rest.slice(at + needle.length);
      const letter = /[A-Za-z0-9]/;
      const partOfAWord = (exact || said) && (letter.test(before.slice(-1)) || letter.test(after.slice(0, 1)))
        || !exact && !said && /^(?:er|ess)s?(?![a-z])/i.test(after) // "the garrison commander" is no Garrison Command
        || exact && !anyCase && after.startsWith('-'); // "Military-grade", in any town's words
      const partOfAName = (exact || said) && /^(?:['\u2019]s?)? [A-Z]/.test(after);
      const ordinary = said ? !/(?:^|[^A-Za-z])[Tt]he $/.test(before) || NOT_THE_NAME.test(after)
        : exact && !h.crime && A_HOUSES_WORD.test(after)
        || exact && powerWordsOf(needle)?.article === true && /(?:^|[.!?]["\u201d\u2019')]?\s+)$/.test(before) && /^ [a-z]/.test(after);
      if (partOfAWord || partOfAName || ordinary) { done = before + rest.slice(at, at + needle.length); rest = after; continue; }
      const [head, tail] = written(before, after, many ? h.many : h.one, many);
      done = head;
      rest = turn && !GOVERNED_NAME.test(before.replace(LINK_OPENS, '').replace(/\b[Tt]he $/, '')) ? agreed(tail) : tail;
    }
    out = done + rest;
  }
  return out;
}

/** A text as a pattern reads it, letter for letter. @param {string} text */
const literal = (text) => text.replace(/[\\.*+?^${}()|[\]]/g, '\\$&');
/**
 * A sentence's title of the one in the seat, told as the folk's: after "the" or a place's name, as it is written, and after its "the" in small letters. A longer
 * name it stands in is another's; and where the government has the same name, the title is the one that stands beside the person's own.
 * @param {string} text @param {Holder} h @param {string} who the person's name @returns {string}
 */
const titleTold = (text, h, who) => h.titles.reduce((t, [was, now]) => {
  const before = h.names.includes(was) ? `${literal(who)}, the ` : /(?:(?<![A-Za-z])[Tt]he|['\u2019]s) /.source;
  return t.replace(new RegExp(`(${before}(?:Acting )?)${literal(was)}(?![A-Za-z0-9]|(?:['\u2019]s?)? [A-Z])`, 'g'), (_whole, head) => head + now)
    .replace(new RegExp(`((?<![A-Za-z])[Tt]he (?:acting )?)${literal(was.toLowerCase())}(?![A-Za-z0-9])`, 'g'), (_whole, head) => head + now.toLowerCase());
}, text);

/** Whether a whole text is one of the names read here. @param {string} text @param {Holder} h */
function isHoldersName(text, h) {
  const t = text.trim();
  return t !== '' && h.forms.some((f) => !f.said && (f.exact ? t === f.needle : foldCase(t) === foldCase(f.needle)));
}

/** A house's line of backing names, part by part, each a name with or without its signed points. @param {string} line @param {Holder} h */
const backsFaced = (line, h) => line.split(/([\u00b7\n])/).map((part) => {
  const m = /^(\s*)(.*?)((?:\s[+-]\d{1,3})?\s*)$/s.exec(part);
  return m && isHoldersName(m[2], h) ? `${m[1]}${h.power}${m[3]}` : part;
}).join('');

/**
 * Every string of a value on the face: a name standing alone is a key, a name inside a sentence is words, an id is told by the
 * map of ids and is no text; no object's key is touched.
 * @param {unknown} v @param {Holder} h @param {Map<string, string>} ids @param {{ key?: string, house?: boolean, root?: boolean, anyCase?: boolean }} [at] `root`: the value is the record itself @returns {unknown}
 */
function faced(v, h, ids, { key = '', house = false, root = false, anyCase = root } = {}) {
  if (typeof v === 'string') {
    if (ids.has(v)) return ids.get(v);
    if (LISTED_WORD_KEYS.has(key) || (key === 'label' && v === TRADE_CHAIN)) return v;
    if (key === 'backs') return backsFaced(v, h);
    if (isHoldersName(v, h)) {
      if (key === 'factionSource') return h.power;
      if (house || key === 'institution') return isOrdinaryWord(v.trim()) ? v : h.folk.name;
      return h.power;
    }
    if (key === 'id' || key === 'campaignEventId') return v.includes('faction_capture') ? idTold(v, h) : v; // a capture's id the record does not hold (the log's) is told by its parts
    return faceText(linksFaced(v, h, ids), h, anyCase && !house);
  }
  if (Array.isArray(v)) return v.map((x) => faced(x, h, ids, { key, house, anyCase }));
  if (!isRec(v)) return v;
  const inHouse = house || v.kind === 'house';
  /** @type {Rec} */
  const out = {};
  for (const [k, x] of Object.entries(v)) {
    const kept = (root && k === 'name') || (k === 'v' && key === 'publicProse');
    out[k] = kept ? x : faced(x, h, ids, { key: k, house: inHouse || k === 'institutions' || k === 'goneInstitutions' || k === 'previousGovernments', anyCase: anyCase && !ANY_TOWNS_WORDS.includes(k) });
  }
  return out;
}

/** The slug a name is written with in an id. @param {string} name */
const slugOf = (name) => stablePart(name);

/** An id's parts told anew, part by part. A house's id is told where its name is: a house of an ordinary word keeps both. @param {string} id @param {Holder} h @returns {string} */
function idTold(id, h) {
  const house = id.startsWith('institution.');
  const to = slugOf(h.power);
  const parts = [...new Set((house ? h.names.filter((n) => !isOrdinaryWord(n)) : h.names).map(slugOf))].filter((p) => p.length >= 3 && p !== 'unknown' && p !== to).sort(longestFirst);
  return parts.reduce((t, p) => t.replace(new RegExp(`(^|[._:])${p}(?=$|[._:])${h.crime || house ? '' : A_HOUSES_PART}`, 'g'), `$1${to}`), id);
}

/** The ids a text's links name, told as the record's are. @param {string} text @param {Holder} h @param {Map<string, string>} ids @returns {string} */
const linksFaced = (text, h, ids) => (text.includes('\u27e6') ? text.replace(LINK, (_whole, kind, id) => `\u27e6${kind}:${ids.get(id) ?? (/^(?:npc|faction\.)/.test(id) ? idTold(id, h) : id)}|`) : text);

/**
 * The ids the face tells anew. No two ids become one, but those of two captures of one season (no card's id: what closes the one takes both lines). @param {Rec} s @param {Holder} h @param {Rec|null} ruler @returns {Map<string, string>}
 */
function idsFaced(s, h, ruler) {
  /** @type {Set<string>} */
  const all = new Set();
  const visit = (/** @type {unknown} */ v) => {
    if (Array.isArray(v)) { v.forEach(visit); return; }
    if (!isRec(v)) return;
    for (const [k, x] of Object.entries(v)) {
      if ((k === 'id' || k === 'campaignEventId') && typeof x === 'string' && x !== '') all.add(x);
      visit(x);
    }
  };
  visit(s);
  const to = slugOf(h.power);
  /** @type {Map<string, string>} */
  const ids = new Map();
  const taken = new Set(all);
  const rulerId = ruler ? str(ruler.id) : '';
  const kept = keptIds(s);
  const wanted = [...all].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)).map((id) => {
    if (id === rulerId && ruler && !keepsHouse(ruler, h)) return [id, h.grid ? SEAT_CARD : `npc_power_${to}`];
    if (kept.has(id)) return [id, /** @type {string} */ (kept.get(id))];
    if (!/^(?:npc|faction\.|institution\.)|faction_capture/.test(id)) return [id, id];
    return [id, idTold(id, h)];
  });
  // the ruler's first, so that no other id takes the name it needs
  for (const [id, next] of wanted.sort((a, b) => Number(b[0] === rulerId) - Number(a[0] === rulerId))) {
    if (next === id) continue;
    let free = next;
    for (let n = 2; taken.has(free) && !next.includes('faction_capture'); n += 1) free = `${next}_${n}`;
    taken.add(free);
    ids.set(id, free);
  }
  for (const id of all) if (id.startsWith('tie_') && ids.has(id.slice(4))) ids.set(id, `tie_${ids.get(id.slice(4))}`); // a person's own tie is named by the person
  return ids;
}

/** The person who holds the seat: the first of the power's roll. @param {Rec} s @param {Holder} h @returns {Rec|null} */
function rulerOf(s, h) {
  for (const card of listOf(s.npcs)) {
    if (isRec(card) && membershipsOf(card).some((m) => m.rank === 1 && isHoldersName(str(m.power), h))) return card;
  }
  return null;
}

const TRADE_TITLE = /\bguildmaster\b|\bkingpin\b|\bcrime\b|\bthie(?:f|ves)\b/i;
/** The card of a ruler who comes from no house of the town, as a birth under the grid's law mints it (generators/people/representatives.js :: SEAT_CARD_ID). */
const SEAT_CARD = 'npc_seat';
/** The work a ruler of the folk's comes from (a card's `category`), and the government houses that are another power's (their `family`; data/governmentGrid.js :: GOVERNMENT_HOUSES). */
const FOLKS_WORK = Object.freeze(['economy', 'other', 'government']);
export const OTHERS_HOUSES = Object.freeze(['Royal seat', "Lord's steward", 'Merchant oligarchy', 'Guild consortium']);
/** How such a ruler is met, by a word that has lines of its own (data/people/titleSecretsPresentations.js): one of them. @type {Readonly<Record<string, Readonly<Rec>>>} */
const MET_AS = Object.freeze({
  'the eldest': Object.freeze({ impression: 'Tired and set in their ways. Strangers are a bother.', disposition: 'dismissive', behaviour: 'Says little and sends you to someone younger.' }),
  'the headman': Object.freeze({ impression: 'Busy and short. There is work to be done.', disposition: 'dismissive', behaviour: 'Answers briefly and sends you on your way.' }),
  'the steward': Object.freeze({ impression: 'Busy and short with anyone who is not a tenant or a master.', disposition: 'dismissive', behaviour: 'Sends you on your way.' }),
});
/** How any other ruler of the folk's may be met, and dressed (data/npcData.js): what one who is told from a house, or from another work, is told with. */
const SEATS_MANNER = Object.freeze({ impression: 'Formally polite. Every sentence is measured before it leaves their mouth.', disposition: 'cautious', behaviour: 'Says little, watches closely, and notices what you leave out.' });
const SEATS_DRESS = 'formal robes of office';
/** The one government of the folk's with two forms, by which the seat of a born place says the ruler's sex (a folded one says none: foldSeat.js). @type {Readonly<Record<string, 'male'|'female'>>} */
const FOLKS_SEX = Object.freeze({ "Headman's Authority": 'male', "Headwoman's Authority": 'female' });
/** Whether the ruler of a born place stands on the page in the house they live by, as an honest place's does. @param {Rec} card @param {Holder} h @returns {boolean} */
function keepsHouse(card, h) {
  const house = card.institution;
  if (!h.born || !isRec(house) || house.kind !== 'house' || house.veiled === true) return false;
  if (h.grid) return FOLKS_WORK.includes(str(card.category)) && !OTHERS_HOUSES.includes(str(house.family)) && ![card.title, card.role, house.title].some((v) => TRADE_TITLE.test(str(v)));
  const bare = (/** @type {unknown} */ v) => foldCase(str(v)).replace(/^the /, '');
  return str(card.category) === 'government' || bare(card.title) !== bare(card.role);
}

/** The title of the regent who stands for the record's crown, or null. @param {Holder} h @returns {string|null} */
const regentOf = (h) => (isRec(h.seat?.crisis) && isRec(h.seat.crisis.government) ? textOr(h.seat.crisis.government.title) : null);
/** The title the folk's seat gives the one person who rules: their regent's where the crown is empty; null under a council or an assembly. @param {Holder} h @returns {string|null} */
const titleGiven = (h) => (h.folk.way === 'crown' ? regentOf(h) : null) ?? h.folk.title;
/** The word on the card of a ruler who comes from no house of the town (generators/people/mintTitles.js :: seatMintTitleFor): the title given, or the first's; one born to the folk's crown is what they are among them. @param {Holder} h @returns {string} */
const seatWord = (h) => (h.folk.way === 'crown' && regentOf(h) === null ? crownFaceWordOf(h.power) : null)
  ?? `the ${(titleGiven(h) ?? textOr(isRec(h.seat?.folk) ? h.seat.folk.first : null) ?? h.office).toLowerCase()}`; // told, so its letters keep their marks: the fold is for comparing

/** The ruler's role on the face: under the grid's law the title an office gave is the folk's title, and a person's own work stands (generators/people/castPowers.js). @param {Rec} card @param {Holder} h @returns {unknown} */
function roleFaced(card, h) {
  if (!h.grid) return h.office;
  if (!keepsHouse(card, h)) return seatWord(h);
  return textOr(card.role) !== null && (card.role === h.seat?.title || card.role === regentOf(h)) ? titleGiven(h) ?? card.title ?? null : card.role ?? null;
}

/** A person's card on the face, before its words are faced. @param {unknown} card @param {Holder} h @param {Rec|null} ruler */
function cardFaced(card, h, ruler) {
  if (!isRec(card)) return card;
  const mine = (/** @type {unknown} */ m) => isRec(m) && isHoldersName(str(m.power), h);
  if (card === ruler) {
    /** @type {Rec} */
    const out = { ...card, role: roleFaced(card, h) };
    const at = listOf(card.memberships).findIndex(mine);
    out.memberships = listOf(card.memberships).filter((m, i) => i === at || !mine(m)).map((m) => (mine(m) ? { .../** @type {Rec} */ (m), power: h.power, rank: 1, veiled: false } : m));
    if (keepsHouse(card, h)) {
      const said = `the ${h.office.toLowerCase()}`;
      if (TRADE_TITLE.test(str(card.title))) out.title = said;
      const house = /** @type {Rec} */ (card.institution);
      if (TRADE_TITLE.test(str(house.title))) out.institution = { ...house, title: said };
      return out;
    }
    Object.assign(out, { category: 'government', title: out.role, institution: { kind: 'power', key: h.power, ...(h.grid ? { family: null } : {}), title: out.role, veiled: false } });
    const fromHouse = isRec(card.institution) && card.institution.kind === 'house';
    if (h.grid && isRec(card.presentation) && out.role !== card.title && (fromHouse || Object.hasOwn(MET_AS, str(out.role)))) out.presentation = MET_AS[str(out.role)] ?? SEATS_MANNER;
    if (h.grid && card.category !== 'government' && isRec(card.physical)) out.physical = { ...card.physical, clothes: SEATS_DRESS };
    for (const k of ['linkedInstitutionIds', 'factionLink', 'factionId', '_userEdits', '_authored']) delete out[k];
    return out;
  }
  if (!listOf(card.memberships).some(mine) && !(isRec(card.institution) && card.institution.kind === 'power' && isHoldersName(str(card.institution.key), h))) return card;
  const out = { ...card };
  if (Array.isArray(card.memberships)) out.memberships = card.memberships.map((m) => (mine(m) ? { .../** @type {Rec} */ (m), veiled: true } : m));
  if (isRec(card.institution) && card.institution.kind === 'power' && isHoldersName(str(card.institution.key), h)) out.institution = { ...card.institution, veiled: true };
  return out;
}

/** Whether a line is not told on the face. @param {Rec} row @param {Holder} h @param {ReadonlyArray<string>} said the row's sentences */
function saysTheHolder(row, h, said) {
  if (Object.hasOwn(row, 'captureState') || row.type === 'corrupted') return true;
  if (h.crime && said.some((t) => TRADE_WORDS.test(t.replaceAll(h.own[0], '')))) return true;
  // an opened old record keeps the lines that name its government
  return h.seat !== null && h.seat.from === 'folded' && said.some((t) => t.includes(h.own[0]));
}

/**
 * Why the seat is held, as an honest place with these rows would have stored it: `alone`, `strongest`, `old_order` (another's
 * figure is equal), `good_name` or `old_order_over` (another's is higher). A key gives way only where the rows deny it; two of
 * the keys are never the folk's.
 * @param {string|null} key @param {{ stand: boolean, over: boolean, level: boolean }} rows @param {boolean} face @returns {string|null}
 */
function seatKeyFor(key, { stand, over, level }, face) {
  if (key === null || key === 'occupied') return key;
  if (!stand) return 'alone';
  const notTheirs = face && (key === 'bad_name' || key === 'none_stronger');
  const rests = notTheirs || key === 'good_name' || key === 'old_order_over';
  if (over) return notTheirs ? 'old_order_over' : key;
  if (level) return rests ? 'old_order' : key;
  return rests || key === 'none_stronger' || key === 'old_order' ? 'strongest' : key;
}

/**
 * The reasons a reader is told, worked out from the rows of the reader's own page (no hidden power; a movement leans on a
 * power and is not counted): a reason that rests on a stronger or an equal power stands only where such a row bears it out.
 * `face`: the reader's face.
 * @param {unknown} why @param {unknown} list @param {string} power @param {boolean} face @returns {unknown}
 */
function whyFor(why, list, power, face) {
  if (!isRec(why)) return why ?? null;
  const rows = listOf(list).filter(isRec);
  const figure = (/** @type {Rec} */ f) => (typeof f.power === 'number' && Number.isFinite(f.power) ? f.power : 0);
  const seat = rows.filter((f) => factionDisplayNameOf(f) === power).reduce((n, f) => Math.max(n, figure(f)), 0);
  const others = rows.filter((f) => factionDisplayNameOf(f) !== power && f.hidden !== true && !f.of && typeof f.power === 'number' && Number.isFinite(f.power)).map(figure);
  const next = Math.max(0, ...others);
  const stand = others.length > 0;
  const farAhead = stand && next * 100 <= seat * 40;
  const manySmall = !farAhead && others.length >= 4 && Math.max(seat, next) * 10 <= 255;
  const nearEqual = stand && !farAhead && !manySmall && next * 100 >= seat * 75;
  /** @type {Record<string, boolean>} */
  const holds = { far_ahead: farAhead, many_small: manySmall, near_equal: nearEqual, ...(face ? { academy: false, lone_tower: false, magic_disaster: false } : {}) };
  return { seat: seatKeyFor(typeof why.seat === 'string' ? why.seat : null, { stand, over: next > seat, level: next === seat }, face),
    way: listOf(why.way).filter((r) => isRec(r) && holds[str(r.key)] !== false) };
}

/** A crisis's government as a reader has it. @param {unknown} crisis @param {ReadonlyArray<string>} keys @param {Folk} [folk] on the face: a standing ruler's title is the folk's, and so are a regency's verdicts @returns {Rec|null} */
function crisisFor(crisis, keys, folk) {
  if (!isRec(crisis)) return null;
  /** @type {Rec} */
  const out = picked(crisis, keys === READER_GOVERNMENT_KEYS ? ['kind', 'part'] : ['kind']);
  if (isRec(crisis.government)) {
    const g = picked(crisis.government, keys);
    if (folk && crisis.kind === REGENCY) g.verdicts = folk.verdicts;
    else if (folk && typeof g.title === 'string') g.title = folk.title;
    out.government = g;
  }
  return out;
}

/**
 * The seat as a reader has it: BUILT from the closed list, so a key it does not name is not served, whatever wrote it, on
 * every record alike; its reasons are those the reader's own rows bear out. @param {unknown} seat
 * @param {unknown} rows the record's powers, the hidden ones still among them @param {unknown} governing the power in the seat @returns {unknown}
 */
export function readerSeat(seat, rows, governing) {
  if (!isRec(seat)) return seat;
  const out = picked(seat, READER_SEAT_KEYS);
  if (isRec(out.why)) out.why = whyFor(out.why, rows, nameOf(governing), false);
  if (Object.hasOwn(out, 'crisis')) out.crisis = crisisFor(out.crisis, READER_GOVERNMENT_KEYS);
  return out;
}

/** The seat of a record whose maker closed the seat's card, or the government's own. @param {unknown} seat @returns {unknown} */
export function closedSeat(seat) {
  if (!isRec(seat)) return seat;
  const out = picked(seat, CLOSED_SEAT_KEYS);
  if (Object.hasOwn(out, 'crisis')) out.crisis = crisisFor(out.crisis, CLOSED_GOVERNMENT_KEYS);
  return out;
}

const WEIGHING = Object.freeze(['far_ahead', 'many_small', 'near_equal']);
/**
 * The seat of a record on which some other power's card is closed: no reason that weighs the powers is told (the twin's
 * `_reader_seat_cut`). @param {unknown} seat @returns {unknown}
 */
export function seatBesideClosed(seat) {
  if (!isRec(seat) || !isRec(seat.why)) return seat;
  return { ...seat, why: { seat: seat.why.seat === 'occupied' ? 'occupied' : null, way: listOf(seat.why.way).filter((r) => isRec(r) && !WEIGHING.includes(str(r.key))) } };
}

/** A power's row without its notes on the trade; the same row where it has none. @param {Rec} row @returns {Rec} */
function withoutTradeNotes(row) {
  const was = str(row.desc);
  const desc = TRADE_NOTES.reduce((d, note) => (d.startsWith(`${note} `) ? d.slice(note.length + 1) : d.replace(` ${note}`, '')), was);
  return desc === was ? row : { ...row, desc };
}

/** What an old event left, as the face has it: a strong power of trade is told only where the page shows one. @param {unknown} list @param {Holder} h @param {ReadonlyArray<unknown>} rows @returns {unknown} */
const legacyFaced = (list, h, rows) => (Array.isArray(list) && !h.crime && /merchant/i.test(h.own[0])
  && !rows.some((f) => isRec(f) && f !== h.row && f.hidden !== true && ['Dominant', 'Strong'].includes(str(f.powerLabel)) && (str(f.category).toLowerCase() === 'economy' || /merchant/i.test(factionDisplayNameOf(f))))
  ? list.map((a) => (isRec(a) && typeof a.annotation === 'string' ? { ...a, annotation: a.annotation.replace(LEGACY_LINE[0], LEGACY_LINE[1]) } : a)) : list);

/** The tensions as the face has them. @param {unknown} list @param {Holder} h @returns {unknown} */
const tensionsFaced = (list, h) => (Array.isArray(list) && h.born ? list.map((t) => (isRec(t) && t.type === (h.crime ? 'crime_wave' : 'religious_tension') && Array.isArray(t.factions)
  ? { ...t, factions: t.factions.map((f) => (isHoldersName(str(f), h) ? (h.crime ? TRADE_SIDE : FAITH_SIDE) : f)) } : t)) : list);

/** The power structure on the face, its names not yet faced. @param {Rec} ps @param {Holder} h @returns {Rec} */
function structureFaced(ps, h) {
  const { row, folk, power, seat } = h;
  const rows = listOf(ps.factions);
  const twins = rows.filter((f) => isRec(f) && f !== row && factionDisplayNameOf(f) === power);
  /** @type {Rec} */
  const wears = { ...(Object.hasOwn(row, 'faction') || !Object.hasOwn(row, 'name') ? { faction: power } : {}), ...(Object.hasOwn(row, 'name') ? { name: power } : {}) };
  for (const k of ['power', 'rawPower']) {
    if (typeof row[k] === 'number') wears[k] = [row, ...twins].map((f) => (isRec(f) ? f[k] : 0)).reduce((/** @type {number} */ n, x) => n + (typeof x === 'number' ? x : 0), 0);
    else if (typeof row[k] === 'string') wears[k] = row[k]; // an old save's standing is a word (powerBands.js :: isOldPowerShape): it stays
  }
  for (const k of ['powerLabel', CARD_NUMBER]) if (Object.hasOwn(row, k)) wears[k] = row[k];
  if (h.born) wears.desc = [FOLK_LINE, OWN_STANDING.exec(str(row.desc))?.[0]].filter(Boolean).join(' ');
  else if (seat) wears.desc = ''; // a folded place's row of the folk has no words of its own (foldSeat.js); the government's stand on the government
  if (folk.modifier !== null) wears.modifier = folk.modifier;
  // the seat's own standing words stay with the mark: an empty seat, a crisis of legitimacy
  const modifiers = [...folk.modifiers, ...listOf(row.modifiers).filter((m) => m === 'vacant' && !folk.modifiers.includes('vacant'))];
  if (modifiers.length) wears.modifiers = modifiers;
  for (const k of ['legitimacyCrisis', 'crisisNote']) if (Object.hasOwn(row, k)) wears[k] = row[k];
  wears.isGoverning = true;
  wears.category = 'government';
  // what a row says of the trade is said of the base power of that trade alone
  const saidOfHolder = h.crime && !rows.some((f) => isRec(f) && f !== row && !twins.includes(f) && f.hidden !== true && TRADES_OWN_POWER.test(factionDisplayNameOf(f)));
  const factions = rows.filter((f) => !twins.includes(f)).map((each) => {
    if (each === row) return wears;
    // no other row carries the holder's names among its own earlier ones (a copy whose rows were marked from the settlement: _gallery_unseen_powers)
    const own = isRec(each) && Array.isArray(each.formerNames) ? { ...each, formerNames: each.formerNames.filter((n) => !isHoldersName(str(n), h)) } : each;
    const f = saidOfHolder && isRec(own) && typeof own.desc === 'string' ? withoutTradeNotes(own) : own;
    if (!isRec(f) || !(typeof f.contestsNiche === 'string' && isHoldersName(f.contestsNiche, h))) return f;
    const { contestsNiche: _gone, ...rest } = f;
    return rest;
  });
  const crisisStands = isRec(h.crisis?.government) && textOr(h.crisis.government.name) !== null;
  /** @type {Rec} */
  const out = { ...ps, factions, governingName: power, government: crisisStands ? /** @type {any} */ (h.crisis).government.name : folk.name };
  delete out.criminalCaptureState;
  if (seat) {
    out.seat = { ...picked(seat, ['v', 'from']), kind: 'government', sex: seat.from === 'folded' ? null : FOLKS_SEX[folk.name] ?? null, way: folk.way, box: folk.box, name: folk.name, title: seat.from === 'folded' ? null : folk.title, ...(folk.first === null ? {} : { first: folk.first }), desc: folk.desc,
      modifier: folk.modifier, modifiers: folk.modifiers, verdicts: folk.verdicts, officePart: seat.from === 'folded' ? 1 : 0, crisis: crisisFor(h.crisis, READER_GOVERNMENT_KEYS, folk),
      why: whyFor(seat.why, factions, power, true), vacant: seat.vacant === true };
  }
  if (h.crime && out.stability === STABILITY[0]) out.stability = STABILITY[1];
  if (Array.isArray(ps.factionRelationships)) {
    out.factionRelationships = ps.factionRelationships.filter((r) => !(isRec(r) && listOf(r.pair).some((n) => isHoldersName(str(n), h)) && saysTheHolder(r, h, [str(r.narrative), str(r.dmNote)])));
  }
  return out;
}

/** The quarrels the face can tell. @param {unknown} list @param {Holder} h @returns {unknown} */
const conflictsFaced = (list, h) => (Array.isArray(list)
  ? list.filter((c) => !(isRec(c) && listOf(c.parties).some((p) => isHoldersName(str(p), h)) && saysTheHolder(c, h, [str(c.issue), str(c.stakes), str(c.desc)]))) : list);

/** A crisis's stakes the face can tell. @param {unknown} entry @param {Holder} h @returns {unknown} */
function stakesFaced(entry, h) {
  if (Array.isArray(entry)) return entry.map((e) => stakesFaced(e, h));
  if (!isRec(entry) || !isRec(entry.cast) || !Array.isArray(entry.cast.stakes)) return entry;
  return { ...entry, cast: { ...entry.cast, stakes: entry.cast.stakes.filter((st) => !(isRec(st) && isHoldersName(str(st.factionId), h) && TRADE_WORDS.test(str(st.reason)))) } };
}

/** The economy as the face has it. @param {unknown} es @param {Holder} h @param {string} tier @returns {unknown} */
function economyFaced(es, h, tier) {
  if (!isRec(es) || !isRec(es.safetyProfile)) return es;
  /** @type {Rec} */
  const sp = { ...es.safetyProfile };
  if (Array.isArray(sp.criminalInstitutions)) sp.criminalInstitutions = sp.criminalInstitutions.filter((n) => !isHoldersName(str(n), h));
  if (h.crime) {
    if (typeof sp.safetyLabel === 'string') sp.safetyLabel = sp.safetyLabel.replace(SAFETY_LABEL[0], SAFETY_LABEL[1]);
    if (typeof sp.safetyDesc === 'string' && sp.safetyDesc.startsWith(SAFETY_LEAD)) sp.safetyDesc = isSmall(tier) ? SAFETY_DESC.small : SAFETY_DESC.other;
    if (Array.isArray(sp.crimeTypes)) sp.crimeTypes = sp.crimeTypes.filter((c) => !(isRec(c) && c.type === SAFETY_TYPE));
  }
  return { ...es, safetyProfile: sp };
}

/** The services as the face has them. @param {unknown} av @returns {unknown} */
const servicesFaced = (av) => (isRec(av)
  ? Object.fromEntries(Object.entries(av).map(([k, rows]) => [k, Array.isArray(rows) ? rows.filter((r) => !(isRec(r) && r.institution === SERVICE_MARK)) : rows])) : av);

/** The ruler's ties as the face has them. @param {unknown} ties @param {Holder} h @param {Rec|null} ruler @returns {unknown} */
function tiesFaced(ties, h, ruler) {
  const rulerId = ruler ? str(ruler.id) : '';
  if (!Array.isArray(ties) || !ruler || !rulerId) return ties;
  const role = roleFaced(ruler, h);
  const told = !h.grid || role !== (ruler.role ?? null);
  return ties.filter((t) => !(isRec(t) && (t.from === rulerId || t.to === rulerId)
    && TRADE_WORDS.test([t.type, t.typeName, t.archetypeKey, t.description, t.tension].map(str).join(' ').replaceAll('_', ' ')))).map((t) => {
    if (!isRec(t)) return t;
    const out = { ...t };
    if (told && t.from === rulerId && Object.hasOwn(t, 'npc1Role')) out.npc1Role = role;
    if (told && t.to === rulerId && Object.hasOwn(t, 'npc2Role')) out.npc2Role = role;
    return out;
  });
}

/**
 * The sentences of a birth that name the ruler, told by the folk's title. @param {Rec} s @param {Holder} h @param {string} name the ruler's own name
 * @param {boolean} first the ruler is the first of the place's people, of whom the line of its pressure speaks @returns {Rec}
 */
function titlesFaced(s, h, name, first) {
  if (!name || !h.titles.length) return s;
  /** @param {Rec} v @param {ReadonlyArray<string>} keys @param {boolean} [theirs] @returns {Rec} */
  const told = (v, keys, theirs = false) => {
    const out = { ...v };
    for (const k of keys) { const t = v[k]; if (typeof t === 'string' && (theirs || t.includes(name))) out[k] = titleTold(t, h, name); }
    return out;
  };
  const out = told(s, ['pressureSentence'], first);
  if (isRec(s.prominentRelationship)) out.prominentRelationship = told(s.prominentRelationship, ['phrasing', 'full', 'tension']);
  if (Array.isArray(s.relationships)) out.relationships = s.relationships.map((t) => (isRec(t) ? told(t, ['description', 'tension']) : t));
  if (Array.isArray(s.npcs)) out.npcs = s.npcs.map((c) => (isRec(c) && isRec(c.goal) ? { ...c, goal: told(c.goal, ['short', 'long']) } : c));
  return out;
}

/** Lists that hold a power twice, or a power against itself, once its names are one. @param {Rec} s @returns {Rec} */
function withoutSelf(s) {
  const out = { ...s };
  const parted = (/** @type {unknown} */ list) => (Array.isArray(list) ? list.filter((c) => !(isRec(c) && Array.isArray(c.parties) && c.parties.length > 1 && new Set(c.parties).size === 1)) : list);
  if (Object.hasOwn(out, 'conflicts')) out.conflicts = parted(out.conflicts);
  if (isRec(out.powerStructure)) {
    const ps = { ...out.powerStructure };
    if (Object.hasOwn(ps, 'conflicts')) ps.conflicts = parted(ps.conflicts);
    if (Array.isArray(ps.factionRelationships)) {
      /** @type {Set<string>} */
      const seen = new Set();
      ps.factionRelationships = ps.factionRelationships.filter((r) => {
        if (!isRec(r) || !Array.isArray(r.pair) || r.pair.length !== 2) return true;
        if (r.pair[0] === r.pair[1]) return false;
        const key = JSON.stringify([...r.pair].map(String).sort());
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }
    out.powerStructure = ps;
  }
  if (isRec(out.history) && Array.isArray(out.history.currentTensions)) {
    out.history = { ...out.history, currentTensions: out.history.currentTensions.map((t) => (isRec(t) && Array.isArray(t.factions) ? { ...t, factions: [...new Set(t.factions)] } : t)) };
  }
  return out;
}

/** An old hall's name, wherever a record still holds one, told as a plain government. @param {unknown} v @param {string} plain @param {string} [key] @returns {unknown} */
function withoutOldHalls(v, plain, key = '') {
  if (typeof v === 'string') {
    if (key === 'id') return v;
    OLD_HALL.lastIndex = 0;
    if (!OLD_HALL.test(v)) return v;
    if (v.trim().replace(OLD_HALL, '') === '') return plain;
    return v.replace(OLD_HALL, (_m, article, at) => ((article ? article[0] === 'T' : /(?:^|[.!?]\s+)$/.test(v.slice(0, at))) ? 'The government' : 'the government'));
  }
  if (Array.isArray(v)) return v.map((x) => withoutOldHalls(x, plain, key));
  return isRec(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, withoutOldHalls(x, plain, k)])) : v;
}

/** @param {Rec} s @returns {Rec} the record with no old hall's name; the same object where it holds none */
function hallsPlain(s) {
  OLD_HALL.lastIndex = 0;
  return OLD_HALL.test(JSON.stringify(s)) ? { .../** @type {Rec} */ (withoutOldHalls(s, plainCouncil(tierOf(s)).name)), name: s.name } : s;
}

/**
 * The face and what it was made from; null where the seat may be read as it stands.
 * @param {unknown} settlement @param {unknown} [held] the stored town beside an older copy of it
 * @returns {{ record: Rec, ids: Map<string, string>, holder: Holder }|null}
 */
export function faceOf(settlement, held = null) {
  const h = veiledHolderOf(settlement, held);
  if (!h) return null;
  const s = peopleKept(/** @type {Rec} */ (settlement));
  h.grid = h.born && ruledByTheGrid(s);
  const ruler = rulerOf(s, h);
  const ids = idsFaced(s, h, ruler);
  /** @type {Rec} */
  const out = { ...s, powerStructure: structureFaced(/** @type {Rec} */ (s.powerStructure), h) };
  if (Array.isArray(s.npcs)) out.npcs = s.npcs.map((c) => cardFaced(c, h, ruler));
  if (Object.hasOwn(s, 'conflicts')) out.conflicts = conflictsFaced(s.conflicts, h);
  const ps = /** @type {Rec} */ (out.powerStructure);
  if (Object.hasOwn(ps, 'conflicts')) ps.conflicts = conflictsFaced(ps.conflicts, h);
  for (const k of ['stress', 'stressors']) if (Object.hasOwn(s, k)) out[k] = stakesFaced(s[k], h);
  if (Object.hasOwn(s, 'economicState')) out.economicState = economyFaced(s.economicState, h, tierOf(s));
  if (h.crime && Object.hasOwn(s, 'availableServices')) out.availableServices = servicesFaced(s.availableServices);
  if (h.crime && typeof s.arrivalScene === 'string') out.arrivalScene = ARRIVAL_LINES.reduce((t, [was, now]) => t.replace(was, now), s.arrivalScene);
  if (isRec(s.history)) {
    const history = { ...s.history };
    if (Object.hasOwn(history, 'currentTensions')) history.currentTensions = tensionsFaced(history.currentTensions, h);
    const shown = shownPowers(out, held, h.power); for (const k of ['historicalEvents', 'currentTensions']) if (Object.hasOwn(history, k)) history[k] = eventsFaced(history[k], h, shown); if (Object.hasOwn(history, 'legacyAnnotations')) history.legacyAnnotations = faithFaced(legacyFaced(history.legacyAnnotations, h, listOf(/** @type {Rec} */ (s.powerStructure).factions)), h, shown);
    out.history = history;
  }
  if (Array.isArray(s.relationships)) out.relationships = tiesFaced(s.relationships, h, ruler); if (h.crime && Object.hasOwn(s, 'coherenceNotes')) out.coherenceNotes = tradeNotesBorne(out, held, h.power);
  const told = withoutSelf(/** @type {Rec} */ (faced(titlesFaced(out, h, str(ruler?.name), listOf(s.npcs)[0] === ruler), h, ids, { root: true })));
  return { record: hallsPlain(told), ids, holder: h };
}

/** The kinds a power's row may be of: one, or, for a power of trade whose names say neither, both. @param {Rec} f @returns {ReadonlyArray<string>} */
function rowKinds(f) {
  const category = str(f.category).trim().toLowerCase();
  const names = [f.faction, f.name, ...listOf(f.formerNames)].filter((n) => typeof n === 'string').join(' | ');
  if (Object.hasOwn(KIND_OF_CATEGORY, category)) return KIND_OF_CATEGORY[category];
  if (category === 'economy') return CRAFT_NAMES.test(names) ? ['craft'] : TRADE_NAMES.test(names) ? ['merchant'] : ['craft', 'merchant'];
  return STEWARD_NAMES.test(names) ? ['steward'] : category === 'noble' ? ['nobility'] : [];
}

/** The kind a row is the base power of, by its whole name, any casing, with or without "the"; else ''. @param {Rec} f @returns {string} */
function baseKind(f) {
  const name = foldCase(factionDisplayNameOf(f));
  return BLOCS_ALIKE.includes(name) ? '' : Object.entries(BASE_NAMES).find(([, names]) => names.includes(name.replace(/^the +/, '')))?.[0] ?? '';
}

/**
 * A power its maker hides is spoken of by no other power's line: where the base power of its kind is not itself shown, each sentence that
 * weighs a row against it leaves the row (a bloc, or a power under a name of its maker's, does not count). The same object where nothing leaves. The server's twin is `_reader_rivals_unsaid`.
 * @param {Rec} s @param {unknown} held the settlement an older copy was told from @returns {Rec}
 */
function rivalsUnsaid(s, held) {
  const rowsOf = (/** @type {unknown} */ r) => (isRec(r) && isRec(r.powerStructure) ? listOf(r.powerStructure.factions).filter(isRec) : []);
  const rows = rowsOf(s);
  const names = new Set([...rows, ...rowsOf(held)].filter((f) => f.hidden === true).map((f) => factionDisplayNameOf(f)));
  if (!names.size) return s;
  const hidden = (/** @type {Rec} */ f) => f.hidden === true || names.has(factionDisplayNameOf(f)); s = movesUnsaid(s, rows.filter(hidden), rows.filter((f) => !hidden(f)), [], false, { rowKinds, baseKind }); // nor by a house's move in a crisis
  if (Object.hasOwn(s, 'coherenceNotes') && rows.some((f) => hidden(f) && isTrade(f))) s = { ...s, coherenceNotes: tradeNotesBorne(s, held, seatedNameOf(/** @type {Rec} */ (s.powerStructure))) }; const shown = rows.filter((f) => !hidden(f)).map(baseKind); // nor by a note on what the trade holds
  const notes = [...new Set(rows.filter(hidden).flatMap((f) => [...rowKinds(f), baseKind(f)]))].filter((k) => k && !shown.includes(k)).flatMap((k) => /** @type {Record<string, ReadonlyArray<string>>} */ (RIVAL_NOTES)[k]);
  if (!notes.length) return s;
  let moved = false;
  const told = (/** @type {string} */ was) => notes.reduce((t, note) => t.replace(new RegExp(`^${note}(?: |$)`), '').replace(new RegExp(` ${note}(?= |$)`, 'g'), ''), was);
  const ps = /** @type {Rec} */ (s.powerStructure);
  const factions = listOf(ps.factions).map((f) => {
    if (!isRec(f)) return f;
    const next = { ...f };
    for (const k of ['desc', 'description']) { const was = f[k]; if (typeof was === 'string') next[k] = told(was); }
    if (next.desc === f.desc && next.description === f.description) return f;
    moved = true;
    return next;
  });
  return moved ? { ...s, powerStructure: { ...ps, factions } } : s;
}

/**
 * The names, folded, of the houses that would tell who holds the seat: the holder's own kind of government's (HOLDERS_HOUSES), and one its
 * maker renamed, known by its catalogue's word. The server's twin is `_reader_holder_house_names`. @param {Rec} s @returns {Set<string>}
 */
function holdersHouses(s) {
  const ps = isRec(s.powerStructure) ? s.powerStructure : {};
  const rows = listOf(ps.factions).filter(isRec);
  const row = rows.find((f) => f.isGoverning === true) ?? rows.find((f) => nameOf(f.faction ?? f.name) && factionDisplayNameOf(f) === seatedNameOf(ps));
  const houses = (row ? rowKinds(row) : []).flatMap((k) => (Object.hasOwn(HOLDERS_HOUSES, k) ? HOLDERS_HOUSES[k] : []));
  if (!houses.length) return new Set();
  const slugs = houses.map(slugOf);
  return new Set([...houses, ...listOf(s.institutions).flatMap((i) => (isRec(i) && typeof i.name === 'string' && slugs.some((id) => id === str(i.catalogId)) ? [i.name] : []))].map((n) => foldCase(n)));
}

/** Whether a person's card says they live by one of the houses. @param {unknown} card @param {Set<string>} names @returns {card is Rec & { institution: Rec }} */
const livesBy = (card, names) => isRec(card) && isRec(card.institution) && card.institution.kind === 'house' && [card.institution.key, card.institution.name].some((n) => names.has(foldCase(str(n))));

/**
 * A veiled holder's record in which the people of those houses are told as a house kept back's are: so its ruler is told for the power, and
 * no other of them by the house. Laid before the face. The server's twin is `_reader_people_kept`. @param {Rec} s @returns {Rec}
 */
function peopleKept(s) {
  const names = holdersHouses(s);
  if (!names.size || !listOf(s.npcs).some((c) => livesBy(c, names))) return s;
  return { ...s, npcs: listOf(s.npcs).map((c) => (livesBy(c, names) ? { ...c, institution: { ...c.institution, veiled: true } } : c)) };
}

/** The id of each person of those houses that names the house, beside the id a person kept back has (people/cardVeil.js). @param {Rec} s @returns {Map<string, string>} */
function keptIds(s) {
  const names = holdersHouses(s);
  return new Map(listOf(s.npcs).flatMap((c) => {
    if (!livesBy(c, names)) return [];
    const [id, slug] = [str(c.id), slugOf(str(c.institution.key) || str(c.institution.name))];
    return id.startsWith('npc_') && id.includes(slug) ? [/** @type {[string, string]} */ ([id, typeof s._seed === 'string' && s._seed ? veiledCardIdFor(s._seed, slug) : 'npc_veiled_0000000000000000'])] : [];
  }));
}

/**
 * A faced record without those houses: the lists of houses, the services they offer, the lists of names, a quarter's landmarks. The server's
 * twin is `_reader_houses_unsaid`. @param {Rec} s @param {Set<string>} names holdersHouses, of the record before its face @returns {Rec}
 */
function housesUnsaid(s, names) {
  if (!names.size) return pricedHousesHere(s);
  const without = (/** @type {unknown} */ list, key = 'name') => (Array.isArray(list) ? list.filter((i) => !names.has(foldCase(str(isRec(i) ? i[key] : i)))) : list);
  const each = (/** @type {unknown} */ rec, /** @type {(v: unknown) => unknown} */ fn) => (isRec(rec) ? Object.fromEntries(Object.entries(rec).map(([k, v]) => [k, fn(v)])) : rec);
  /** @type {(rec: unknown, path: string[], fn: (v: unknown) => unknown) => unknown} */
  const at = (rec, [key, ...rest], fn) => (isRec(rec) && Object.hasOwn(rec, key) ? { ...rec, [key]: rest.length ? at(rec[key], rest, fn) : fn(rec[key]) } : rec);
  /** @type {Array<[string[], (v: unknown) => unknown]>} */
  const cuts = [[['institutions'], (v) => without(v)], [['goneInstitutions'], (v) => without(v)], [['defenseProfile', 'institutions'], (v) => each(v, (l) => without(l))],
    [['availableServices'], (v) => each(v, (l) => without(l, 'institution'))], [['powerStructure', 'crisisMoves'], (v) => { const l = without(v, 'house'); return Array.isArray(l) && !l.length ? undefined : l; }], [['economicState', 'compound', 'inst', 'names'], (v) => without(v)],
    [['economicState', 'safetyProfile', 'compound', 'inst', 'names'], (v) => without(v)],
    [['spatialLayout', 'quarters'], (v) => (Array.isArray(v) ? v.map((q) => (isRec(q) && Array.isArray(q.landmarks) ? { ...q, landmarks: without(q.landmarks) } : q)) : v)]];
  return pricedHousesHere(/** @type {Rec} */ (cuts.reduce((/** @type {unknown} */ r, [path, fn]) => at(r, path, fn), s)));
}

/**
 * THE READER'S FACE of a whole settlement; the same object where its seat may be read as it stands.
 * @template T @param {T} settlement @param {unknown} [held] the stored town beside an older copy of it (a narrated copy) @returns {T}
 */
export function readerFaceOf(settlement, held = null) {
  if (!isRec(settlement)) return settlement;
  const said = rivalsUnsaid(settlement, held);
  const face = faceOf(said, held);
  return /** @type {T} */ (face ? housesUnsaid(face.record, holdersHouses(said)) : hallsPlain(said));
}

/**
 * The government a reader is told of a settlement, as a page prints its name ('' where it holds none): what a listing, a tag
 * and a shared picture read. Never the power in the seat; an old save's own shapes are read as before.
 * @param {unknown} settlement @returns {string}
 */
export function readerGovernmentOf(settlement) {
  const s = readerFaceOf(settlement);
  if (!isRec(s)) return '';
  const ps = isRec(s.powerStructure) ? s.powerStructure : {};
  const typed = (/** @type {unknown} */ v) => (isRec(v) ? str(v.type) : '');
  return str(capitalGovernmentName(str(ps.governmentType) || typed(ps.government)
    || (isRec(ps.government) ? str(ps.governingName) : governmentNameOf(/** @type {Parameters<typeof governmentNameOf>[0]} */ (s)))
    || typed(s.government) || str(s.governmentType)));
}

/**
 * A log or any other value kept beside the settlement, told by the settlement's face (`faceOf`, read once by the caller).
 * @template T @param {T} value @param {ReturnType<typeof faceOf>} face @returns {T}
 */
export function facedBeside(value, face) {
  return face ? /** @type {T} */ (faced(value, face.holder, face.ids, { anyCase: true })) : value;
}

/** What a closed card takes from the houses' moves in a crisis (`crisisMovesUnsaid.js :: closedMovesCut`). @template T @param {T} record @param {unknown} was @param {ReadonlyArray<{ address: string, hidden: boolean }>} deltas @returns {T} */
export const movesCut = (record, was, deltas) => closedMovesCut(record, was, deltas, { rowKinds, baseKind });

/**
 * WHAT A POWER'S CLOSED CARD TAKES FROM THE GOVERNMENT (254 :: `_reader_seat_cut`): the seat's own card closed, the government
 * keeps its name and its title alone; another power's closed, no reason that weighs the powers is told.
 * @template T @param {T} record a reader's record @param {ReadonlyArray<{ address: string, hidden: boolean }>} deltas @returns {T}
 */
export function seatCut(record, deltas) {
  const ps = isRec(record) && isRec(record.powerStructure) ? record.powerStructure : null;
  if (!ps || !isRec(ps.seat)) return record;
  /** @type {Map<string, boolean>} */
  const last = new Map();
  for (const d of deltas) if (d && str(d.address).startsWith('card:faction:')) last.set(d.address, d.hidden === true);
  const closed = [...last].filter(([, hidden]) => hidden).map(([address]) => address); if (!closed.length) return record;
  const own = closed.includes(`card:faction:${cardIdOf(seatedNameOf(ps))}`);
  return { ...record, powerStructure: { ...ps, seat: own ? closedSeat(ps.seat) : seatBesideClosed(ps.seat) } };
}

/** What may be left in a line of the name of a power its maker keeps back by hand, by the name it has and by those it had: masked, as every hidden power's is. @param {Holder} h @returns {string[]} */
export const leftOfNames = (h) => (h.row.hidden === true ? [...h.own, ...listOf(h.row.formerNames).map(str).filter((n) => h.names.includes(n))] : []);

/** The id a power's card is addressed by (lib/entities.js :: factionIdFromName). @param {string} name */
const cardIdOf = (name) => `faction.${slugify(name, { sep: '_', asciiLower: true })}`;

/**
 * WHERE THE CARDS OF THE RECORD STAND ON THE FACE: each card's true address ('<kind>:<id>') to every address its cards are told at. A card
 * is known on the face by the number it carries while the face is laid, so no step of the face is named here; a card the face does not
 * tell is not in the map. Beside it, the power's older names. Null where the record may be read as it stands (the twin's `_reader_face_stands`).
 * @param {unknown} settlement @param {unknown} held
 * @returns {{ stands: Map<string, string[]>, older: Map<string, string>, ids: Map<string, string> }|null}
 */
function cardsFaced(settlement, held) {
  if (!isRec(settlement) || (!veiledHolderOf(settlement, held) && hallsPlain(settlement) === settlement)) return null;
  const at = (/** @type {string} */ kind, /** @type {Rec} */ card) => { const id = veilCardId(kind, card); return id === null ? null : `${kind}:${id}`; };
  const kinds = Object.keys(CARD_KINDS);
  const copy = /** @type {Rec} */ (deepClone(settlement));
  const cards = kinds.flatMap((kind) => veilCardsOf(copy, kind).map((card) => ({ card, from: at(kind, card) })));
  cards.forEach(({ card }, n) => { card[CARD_NUMBER] = n; });
  const face = faceOf(copy, held);
  /** @type {Map<string, string[]>} */
  const stands = new Map();
  for (const kind of kinds) {
    for (const { [CARD_NUMBER]: n, ...card } of veilCardsOf(face ? face.record : hallsPlain(copy), kind)) {
      const from = cards[n]?.from;
      const to = at(kind, card);
      if (from && to) stands.set(from, [...new Set([...(stands.get(from) ?? []), to])].sort());
    }
  }
  /** @type {Map<string, string>} */
  const older = new Map();
  const h = face?.holder;
  if (h) for (const name of [...h.names, ...h.forms.map((f) => f.needle)]) older.set(`faction:${cardIdOf(name)}`, `faction:${cardIdOf(h.power)}`);
  return { stands, older, ids: face?.ids ?? new Map() };
}

/**
 * WHERE EACH CARD OF THE RECORD STANDS ON THE FACE: a card's true address in the record as stored ('card:<kind>:<id>', the id by that kind's own idOf) to its address on the face.
 * Only the cards whose address moves. Empty where the seat may be read as it stands.
 * @param {unknown} settlement @param {unknown} [held] the stored town beside an older copy of it (a narrated copy) @returns {Map<string, string>}
 */
export function faceAddressesOf(settlement, held = null) {
  /** @type {Map<string, string>} */
  const moved = new Map();
  for (const [from, at] of cardsFaced(settlement, held)?.stands ?? []) {
    const to = at.find((a) => a !== from);
    if (to !== undefined) moved.set(`card:${from}`, `card:${to}`);
  }
  return moved;
}

/** What a person's entry says of their card: `false` closes, any other word opens. */
const ENTRY_EYES = Object.freeze(['revealDm', 'allowImport']);
/** Two entries that come to one key: what either closes stays closed. @param {unknown} a @param {unknown} b @returns {unknown} */
const entriesAsOne = (a, b) => (isRec(a) && isRec(b)
  ? { ...a, ...b, ...Object.fromEntries(ENTRY_EYES.filter((k) => a[k] === false || b[k] === false).map((k) => [k, false])) } : isRec(b) || a === undefined ? b : a);

/** A hide's address in its parts: its word, its card ('<kind>:<id>') and its field (':<field>'; '' for the card itself); null for an address of no card. @param {string} address */
function addressParts(address) {
  const m = /^(card|field):([a-z]+:)(.+)$/s.exec(address);
  if (!m) return null;
  const cut = m[1] === 'field' ? m[3].lastIndexOf(':') : -1;
  return { word: m[1], card: m[2] + (cut > 0 ? m[3].slice(0, cut) : m[3]), field: cut > 0 ? m[3].slice(cut) : '' };
}

/**
 * THE MAKER'S HIDES AT THE ADDRESSES THE FACE IS READ BY: every hide of a card or of its field, of every kind, and every person's entry,
 * goes where its card stands on the face. A closing always stands: where several addresses become one, no opening among them lifts a
 * closing, and an opening opens no other card. The same object where nothing moves.
 * @template T @param {T} overrides the share's gallery_member_overrides @param {unknown} settlement the maker's own record @returns {T}
 */
export function readerFaceOverridesOf(overrides, settlement) {
  const cards = isRec(overrides) ? cardsFaced(settlement, null) : null;
  if (!cards || !isRec(overrides)) return overrides;
  const { stands, older, ids } = cards;
  /** Where a card's hide is read; one that names no card of the record, by the power's older names or by the id told anew. @param {string} card @returns {string[]} */
  const readAt = (card) => {
    const cut = card.indexOf(':') + 1;
    return stands.get(card) ?? [older.get(card) ?? card.slice(0, cut) + (ids.get(card.slice(cut)) ?? card.slice(cut))];
  };
  /** Whether another card is told at the address too. @param {string} card @param {string} to */
  const anothers = (card, to) => [...stands].some(([from, at]) => from !== card && at.includes(to));
  /** @type {Rec} */
  const out = {};
  for (const [k, entry] of Object.entries(overrides)) {
    if (k === '$veil') continue;
    for (const to of readAt(`npc:${k}`)) {
      const said = isRec(entry) && anothers(`npc:${k}`, to) ? Object.fromEntries(Object.entries(entry).filter(([eye, v]) => !ENTRY_EYES.includes(eye) || v === false)) : entry;
      const key = to.slice('npc:'.length);
      out[key] = entriesAsOne(out[key], said);
    }
  }
  const veil = overrides.$veil;
  if (veil === undefined) return /** @type {T} */ (out);
  if (!isRec(veil) || !Array.isArray(veil.deltas)) return /** @type {T} */ ({ ...out, $veil: veil });
  const isDelta = (/** @type {unknown} */ d) => isRec(d) && typeof d.address === 'string' && typeof d.hidden === 'boolean';
  /** @type {Map<string, { hidden: boolean, card: string, at: Array<{ card: string, address: string }> }>} each address's own last word, and where it is read */
  const said = new Map();
  for (const d of veil.deltas) {
    if (!isDelta(d)) continue;
    const p = addressParts(d.address);
    said.set(d.address, { hidden: d.hidden, card: p?.card ?? '', at: p ? readAt(p.card).map((card) => ({ card, address: `${p.word}:${card}${p.field}` })) : [{ card: '', address: d.address }] });
  }
  /** @type {Set<string>} */
  const closed = new Set();
  for (const [a, { hidden, at }] of said) {
    for (const { address } of hidden ? at : []) if (address !== a || [...said].some(([other, o]) => other !== a && o.at.some((x) => x.address === address))) closed.add(address);
  }
  const lifts = (/** @type {string} */ card, /** @type {string} */ address) => closed.has(address) || closed.has(`card:${card}`)
    || (address === `card:${card}` && [...closed].some((c) => c.startsWith(`field:${card}:`)));
  const deltas = veil.deltas.flatMap((d) => {
    const word = isDelta(d) ? said.get(d.address) : undefined;
    return word ? word.at.filter((x) => d.hidden || !(lifts(x.card, x.address) || anothers(word.card, x.card))).map((x) => ({ ...d, address: x.address })) : [d];
  });
  return /** @type {T} */ ({ ...out, $veil: { ...veil, deltas } });
}
