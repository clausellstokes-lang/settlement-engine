// npcData.js — NPC table data extracted from npcGenerator.js
// All constants exported for use by npcGenerator.js

import { pickVariant } from '../kernel/proseHash.js';
import { HANDLER_TIE_LINES } from './people/handlerTieLines.js';
import { WIDENED_TIE_LINES } from './people/widenedTieLines.js'; // TIES 2: the new kinds of tie
import { reflexiveOf, secondMentions } from './people/personMention.js';
import { sharesPower } from '../domain/facts/sharedPower.js';
import { pairSharesPlaceOf } from '../domain/facts/pairPlace.js'; // BAR4-CLOSE-SWEEP (the chair's PD1, PD1b): `shared place`'s one reader, for the successor line's twin

export const MANNERISMS = [
  'drums fingers on surfaces when thinking',
  'never makes direct eye contact with inferiors',
  'touches the same piece of jewellery when worried',
  'quotes scripture or proverbs in casual conversation',
  'writes down what was said at every meeting',
  'always stands when others sit, or vice versa',
  "laughs loudest at their own jokes",
  'cleans or fidgets with their hands constantly',
  'calls everyone by their full name',
  'always pauses before answering a question',
  'carries food or sweets and offers them round',
  "sits or stands just as the other person does, without noticing",
  'refuses to sit with their back to a door',
  'hums under their breath when concentrating',
  'keeps a coin or token that they flip when making decisions',
  'answers only what is asked',
  'speaks of themselves in the third person when angry',
  'looks for the way out of any new room before speaking',
  'keeps smiling through an argument',
  'takes written notes during conversations, even casual ones',
  'taps their foot in a complex rhythm when bored',
  'never eats or drinks anything offered by a stranger without watching others first',
  'greets everyone at length and in flowery words',
  'answers a personal question by asking one back',
  'keeps their hands clasped behind their back when displeased',
  'arrives early and remarks on it when others do not',
  'repeats the last word said to them before they answer',
  'traces patterns on flat surfaces absentmindedly',
  'flinches at raised voices',
  'stares people down',
  // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the store doubled.
  'counts things under their breath: steps, coins, people in the room',
  'straightens whatever is crooked on a table before sitting down',
  'cracks their knuckles one at a time before any difficult talk',
  "looks at a speaker's hands, not their face",
  "finishes other people's sentences, usually wrongly",
  'keeps one hand in a pocket, turning something over',
  'nods while disagreeing',
  'tugs an earlobe when weighing an offer',
  'waits for others to enter a room first',
  'bites the inside of their cheek when holding something back',
  'folds any scrap of paper to hand into smaller and smaller squares',
  'winds a loose thread round one finger while listening',
  'rubs the bridge of their nose before giving bad news',
  'always walks on the same side of a companion',
  'clears their throat before telling a lie',
  'sits on the edge of a chair, as if about to leave',
  'wipes their palms on their clothes before shaking hands',
  'glances at the sky whenever they step outdoors',
  'names the day and the hour when recalling anything',
  'picks at a sleeve seam when kept waiting',
  'goes very quiet just before losing their temper',
  'smiles with the mouth only',
  'turns a cup a quarter-turn before each sip',
  'touches the doorframe on the way in and on the way out',
  'scratches the back of their neck when praised',
  'leans in too close when making a point',
  'whistles the same four notes without noticing',
  'studies their own fingernails when someone else is being blamed',
  'stands with arms folded and their weight on one leg',
  'speaks evenly and waves their hands about when angry',
  // HOOKS 1 (the chair's ruling of 2026-12-21: the store to ninety, a metropolis holds up to 85 people); the second sheet, droppable by revert.
  'taps the side of their nose when they think they know something',
  'pulls at a sleeve cuff until it frays',
  'yawns when nervous',
  'chews on a twig, a straw or the end of a cord',
  'shuts their eyes to listen',
  'touches wood, or iron, whenever luck is mentioned',
  'presses two fingers to their brow when the talk turns to money',
  'stands a half-step further off than is comfortable',
  'picks up whatever is nearest and puts it down somewhere else',
  'breathes out through the nose instead of laughing',
  'says nothing until they have sat down',
  "watches people's feet as they leave",
  'rubs thumb and forefinger together when a price is named',
  'goes on nodding after the other person has stopped speaking',
  'tidies their own clothes before giving an order or an opinion',
  'points with the whole hand',
  'keeps the sun, or the lamp, behind them when they can',
  'hides a smile behind a hand',
  'shifts from foot to foot when made to wait',
  'raises one eyebrow and leaves it there until answered',
  'sniffs before disagreeing',
  'looks at the floor when making something up',
  'offers their left hand first and corrects it',
  'stops whatever their hands are doing when spoken to',
  'wets their lips before asking for anything',
  'hooks a thumb in their belt when they feel sure of themselves',
  'laughs a beat late, after checking who else is laughing',
  'turns their back on people while thinking',
  'keeps glancing at the same empty chair',
  'bows their head a fraction to anyone of standing',
];

export const SPEECH_PATTERNS = [
  'Speaks in short, clipped sentences',
  'Takes three sentences where one would do',
  'Uses the words of their trade whatever the talk is about',
  'Speaks so softly that others have to lean in',
  'Makes every point as a question they do not expect answered',
  "Says 'we' for 'I', a habit from an earlier post",
  'Stops in mid-sentence to look for the right word',
  'Turns to philosophy when asked anything personal',
  'Speaks as if dictating a letter',
  'Tells anecdotes that never quite reach the point',
  'Understates everything, and jokes drily when pressed',
  "Says 'three days' where others say 'some days'",
  "Refers to past events as though they're common knowledge",
  'Softens every statement until it sounds like a question',
  'Swears colourfully but apologizes immediately after',
  'Answers in comparisons, even when asked for a plain yes or no',
  'Drops to a near-whisper when saying something important',
  "Repeats key words for emphasis: 'The contract. The contract is clear'",
  'Formal with strangers, and has a pet name for everyone they know',
  'Leaves long silences and does not mind them',
  // CONTENT-GT-FINAL (Charge 3): +10 — the survey's thinnest personality slot (was 20).
  // Single-pick draw site (generateReligionType), draw-count invariant.
  'Never interrupts, then answers only the first point',
  "Answers with a numbered list: 'Three reasons. First.'",
  'Trails off just before saying something they should not',
  'Talks fast when lying, and the local traders know it',
  'Quotes what they said before as if it were law',
  'Talks to everyone in the room except the person the answer is for',
  'Turns very polite before giving bad news',
  'Careful with titles, and leaves one out to make a point',
  "Says 'as you know' before telling people things they do not know",
  'Ends an argument by repeating the other side slightly wrong',
  // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the store doubled.
  'Takes a long breath before every answer',
  'Speaks in lists of three, whether or not there are three things',
  "Opens with 'Well now' and closes with 'and there it is'",
  'Lowers their voice for every name',
  "Puts off saying no: 'not yet', 'we shall see'",
  'Finishes a thought, then says it again in plainer words',
  'Asks the same question twice in different words, to see if the answer holds',
  'Talks through a mouthful whenever there is food to hand',
  'Leaves sentences for others to finish',
  'Gives the particulars of everything: who stood where, which way the door opened',
  'Speaks slowly and loudly to strangers, as if they were hard of hearing',
  'Laughs before the end of their own stories',
  'Uses old sayings, and gets half of them slightly wrong',
  "Says 'to be plain' before every long answer",
  'Talks about the weather first, however urgent the business',
  "Agrees at length, and then comes the 'but'",
  'Counts off points on their fingers as they speak',
  'Keeps to the shortest words that will do the work',
  'Speaks of absent people as if they might be listening',
  "Gently corrects every small mistake",
  'Waits so long before answering that people ask again',
  'Rounds every sum upward and every distance down',
  'Mutters the second half of a sentence to themselves',
  'Thanks people too often',
  'Speaks to children and to the powerful in exactly the same tone',
  'Gives orders as if asking a favour',
  'Remembers what was said, word for word, and quotes it back',
  'Swallows the ends of words when tired',
  "Keeps saying the name of whoever they are talking to",
  'Breaks off to greet whoever passes, then picks up at the same word',
  // HOOKS 1 (the chair's ruling of 2026-12-21: the store to ninety, a metropolis holds up to 85 people); the second sheet, droppable by revert.
  'Begins in the middle, and has to be asked what they are talking about',
  "Talks about themselves as 'one': 'one does what one can'",
  "Never uses a name where 'that one' or 'your friend' will do",
  "Gives every opinion as something 'people say'",
  'Speaks in a flat voice that makes jokes and threats sound the same',
  'Sings the ends of sentences upward when pleased',
  'Has one long word they are proud of and use too often',
  "Says 'mark me' before anything they want remembered",
  'Clips every greeting to a single syllable',
  'Compares everyone to an animal: this one a fox, that one an ox',
  'Drawls, and will not be hurried',
  'Speaks through their teeth when holding their temper',
  "Lets a sentence run on with 'and' until the breath gives out",
  'Says the price, the number or the date first and the reason after',
  "Asks 'do you follow?' and does not wait to find out",
  "Hums agreement all through another person's speech",
  'Uses the old, long forms of place names and titles',
  "Makes promises in the negative: 'I'll not see you short'",
  'Raises their voice only for good news',
  'Reports conversations in full, doing both voices',
  "Ends most statements with 'so there's that'",
  "Calls every object 'she'",
  'Leaves the most important thing till last',
  'Chooses the politest word available and makes it sound like an insult',
  'Whistles between words when thinking',
  'Talks to animals, and to tools',
  'Mumbles their thanks and their apologies',
  'Names the hour when they mean to stop talking, and keeps to it',
  "Says 'truly?' to everything",
  'Speaks in the present tense about things long past',
];

// Personality-trait pools (positive / negative / neutral adjectives). The NPC
// generator draws one dominant trait, one flaw, and one modifier from these.
// (Formerly mis-exported as NPC_RELIGION_DATA — nothing here is about religion.)
export const NPC_PERSONALITY_TRAITS = {
  positive: [
    'honest',
    'brave',
    'compassionate',
    'wise',
    'loyal',
    'generous',
    'patient',
    'humble',
    'diligent',
    'fair-minded',
    'optimistic',
    'charismatic',
    'clever',
    'principled',
    'protective',
    'diplomatic',
    'resourceful',
    'scholarly',
    'pious',
    'merciful',
    'tenacious',
    'methodical',
    'intuitive',
    'perceptive',
    'steadfast',
    'magnanimous',
    'incorruptible',
    'warm-hearted',
    'level-headed',
    'forthright',
    // CONTENT-GT-FINAL (Charge 3): +15. Single-pick draw site (draw-count invariant);
    // no code branches on positive-trait VALUES (corruption checks presence only).
    // LOCKSTEP LAW: domain/npc/npcBank.js NPC_TEMPERAMENTS mirrors this pool EXACTLY
    // (same entries, same order) — append there too; the npcBank counterpart pin
    // (tests/domain/npc/npcBank.test.js) enforces it.
    'prudent',
    'candid',
    'gracious',
    'stalwart',
    'discerning',
    'equitable',
    'temperate',
    'courteous',
    'dependable',
    'astute',
    'conscientious',
    'good-humoured',
    'unflappable',
    'plain-dealing',
    'hospitable',
  ],
  negative: [
    'greedy',
    'arrogant',
    'cruel',
    'cowardly',
    'deceitful',
    'wrathful',
    'lazy',
    'envious',
    'suspicious',
    'stubborn',
    'vain',
    'ruthless',
    'manipulative',
    'vengeful',
    'corrupt',
    'paranoid',
    'callous',
    'hypocritical',
    'petty',
    'domineering',
    'reckless',
    'bitter',
    'vindictive',
    'self-serving',
    'dismissive',
    'volatile',
    'overbearing',
    'mendacious',
    'cold-blooded',
    'imperious',
  ],
  neutral: [
    'pragmatic',
    'ambitious',
    'calculating',
    'secretive',
    'eccentric',
    'melancholic',
    'stoic',
    'cynical',
    'cautious',
    'proud',
    'reserved',
    'methodical',
    'traditionalist',
    'iconoclast',
    'opportunistic',
    'perfectionist',
    'fatalistic',
    'idealistic',
    'zealous',
    'hedonistic',
    'detached',
    'mercurial',
    'inscrutable',
    'superstitious',
    'brooding',
    'theatrical',
    'nostalgic',
    'contrarian',
    'restless',
    'obsessive',
  ],
};

export const NPC_AGE_DATA = {
  young: ['early twenties', 'mid-twenties', 'late twenties'],
  middle: ['early thirties', 'mid-thirties', 'late thirties', 'early forties', 'mid-forties'],
  mature: ['late forties', 'early fifties', 'mid-fifties', 'late fifties'],
  elder: ['early sixties', 'mid-sixties', 'late sixties', 'seventies'],
};

export const NPC_PLOT_HOOKS = {
  government: [
    {
      impression:
        'Efficient, with half their mind on the next thing.',
      disposition: 'transactional',
    },
    {
      impression: 'Warmer than their office suggests. People leave feeling important.',
      disposition: 'welcoming',
    },
    {
      impression: 'Formally polite. Every sentence is measured before it leaves their mouth.',
      disposition: 'cautious',
    },
    {
      impression: 'Tired, with more work than hours to do it in.',
      disposition: 'cautious',
    },
  ],
  military: [
    {
      impression:
        "Direct. One look at you and they have made up their mind.",
      disposition: 'cautious',
    },
    {
      impression:
        'Polite the way people are who deal with strangers all day.',
      disposition: 'transactional',
    },
    {
      impression: 'Relaxed and sure of themselves, and not careless with it.',
      disposition: 'welcoming',
    },
    {
      impression: "Alert the whole time you talk, though not unfriendly.",
      disposition: 'cautious',
    },
  ],
  religious: [
    {
      impression: "Seems truly glad to see you.",
      disposition: 'welcoming',
    },
    {
      impression: 'Calm and very still.',
      disposition: 'cautious',
    },
    {
      impression: 'Asks how you are and what you need, and listens to the answer.',
      disposition: 'welcoming',
    },
    {
      impression: 'Watches you closely, without seeming suspicious.',
      disposition: 'cautious',
    },
  ],
  economy: [
    {
      impression: 'Smiles at once while already doing sums.',
      disposition: 'welcoming',
    },
    {
      impression: "Busy, or wants to look it. Does not waste time.",
      disposition: 'transactional',
    },
    {
      impression: 'Friendly, which is good for business too.',
      disposition: 'welcoming',
    },
    {
      impression: 'Careful with newcomers, as their work requires.',
      disposition: 'cautious',
    },
  ],
  criminal: [
    {
      impression: 'Takes care not to be noticed. You could pass them twice and not know it.',
      disposition: 'transactional',
    },
    {
      impression: 'Very helpful, and has not yet said what they want for it.',
      disposition: 'welcoming',
    },
    {
      impression: "Friendly, easy, slightly too interested in where you're from.",
      disposition: 'welcoming',
    },
    {
      impression: 'Says little and lets other people talk.',
      disposition: 'dismissive',
    },
  ],
  magic: [
    {
      impression:
        'Listens with half an ear. Something else is on their mind.',
      disposition: 'dismissive',
    },
    {
      impression: 'Chooses their words, waits before answering, and seems to be sizing you up.',
      disposition: 'cautious',
    },
    {
      impression: "Easier to talk to than you expected.",
      disposition: 'welcoming',
    },
    {
      impression: 'Polite but distant.',
      disposition: 'dismissive',
    },
  ],
  other: [
    {
      impression: 'Looks much like everybody else here.',
      disposition: 'transactional',
    },
    {
      impression:
        'Open, with nothing much to hide.',
      disposition: 'welcoming',
    },
    {
      impression: 'Tired, but pays attention.',
      disposition: 'transactional',
    },
    {
      impression: 'Reserved about their own affairs.',
      disposition: 'cautious',
    },
  ],
};

export const NPC_BUILDS = [
  'lean and wiry',
  'stocky and broad-shouldered',
  'tall with a slight stoop',
  'of average height and build',
  'heavyset and solid',
  'small and slight',
  'very tall',
  'short and strong',
  'willowy',
  'barrel-chested',
];

export const NPC_FEATURES = [
  'a scar cutting through one eyebrow',
  'ink-stained fingers',
  'very soft hands',
  'eyes that are slightly different colours',
  'a clenched jaw',
  'hair of two colours, parted where they meet',
  'an old injury that makes them limp',
  'a ring on every finger',
  'a branded mark they keep covered',
  'laugh lines that run deep',
  'a voice that carries further than intended',
  'several metal teeth',
  'a false hand, very well made',
  'heavy-lidded eyes',
  'small scars all over their knuckles',
  'a habit of standing very still',
  'a slight accent',
  'skin browned by a life outdoors',
  'a half-smile at almost everything',
  'a cough they try to hold back',
  'unusually long fingers',
  'close-cropped hair',
  'a full beard, very neatly trimmed',
  'a shaved head with old tattoos',
  'tattoos that show at the collar and cuffs',
  'a sealed letter always tucked in their belt',
  'a cloak clasped with an unusual brooch',
  'eyes that never stop moving',
  // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the store doubled.
  'a chipped front tooth',
  'a nose broken once and set badly',
  'a pale burn scar across the back of one hand',
  'freckles thick across the nose and cheeks',
  'a gap between the front teeth',
  'one ear notched at the rim',
  'eyebrows that meet in the middle',
  'a mole high on one cheek',
  'hands that are never quite still',
  'a deep crease between the brows',
  'close-set eyes',
  'a habit of screwing up their eyes',
  'a missing little finger',
  'a rough, smoky voice',
  'a thumbnail gone black from an old blow',
  'a pockmarked face',
  'a crooked smile',
  'bitten fingernails',
  'a faded tattoo on one forearm',
  'ears that stick out',
  'a stiff shoulder that they keep rolling',
  'a white scar under the chin',
  'very pale eyes',
  'a dimple in one cheek only',
  'a slow blink that makes them look half asleep',
  'a small silver ring in one ear',
  'a knotted cord worn at the wrist',
  'a walking stick they lean on heavily',
  // HOOKS 1 (the chair's ruling of 2026-12-21: the store to ninety, a metropolis holds up to 85 people); the second sheet, droppable by revert.
  'a streak of white in otherwise dark hair',
  'a split lip that healed crooked',
  'a tooth they worry with their tongue',
  'one shoulder carried higher than the other',
  'a nose that whistles faintly when they breathe',
  'thick wrists',
  'a neck that cracks when they turn their head',
  'a birthmark the colour of wine at the throat',
  'eyes that look slightly past whoever they face',
  'reddened knuckles',
  'deep-set eyes under a heavy brow',
  'a pale patch on one cheek',
  'a thin white line across the bridge of the nose',
  'one eyelid that droops',
  'hair tied back so tightly it pulls at the brow',
  'a chin they lift when spoken to',
  'a rash of small burns up one forearm',
  'a wide mouth, quick to move',
  'a little finger that will not straighten',
  'a habit of blinking hard',
  'a frown line on one side only',
  'a tongue that shows between the teeth when they concentrate',
  'nails cut very short and very clean',
  'an ear pierced twice with nothing in it',
  'a broad, flat thumb',
  'a hoarse laugh',
  'lips that move slightly when they read or count',
  'a long neck',
  'a smell of woodsmoke',
  'a tuft of hair that will not lie flat',
  'a head held to one side',
  'a thread tied round one finger',
  'a wart beside the nose',
  'a very firm grip',
];

// CONTENT-GT-FINAL (Charge 3): each category 4→8 — the survey's thinnest cells. The
// entries are CLOTHING descriptions consumed as the appearance `clothes` field
// (npcGenerator.js:286); the constant NAME is the recorded mislabel (flagged in the
// shift map, deliberately not renamed — the wiring is correct). Single-pick draw site.
export const NPC_WANTS = {
  government: [
    { text: 'formal robes of office', colour: true },
    { text: 'sober, costly merchant dress', colour: true },
    { text: 'a chain of office they never take off', colour: true },
    { text: 'court dress with a few touches of their own', colour: true },
    { text: 'robes made for a taller predecessor', colour: true },
    { text: 'official dress one rank above their own', colour: true },
    { text: 'official black with a jewelled clasp', colour: true },
    { text: 'formal dress that has clearly never been rained on', colour: true },
  ],
  military: [
    { text: 'plain armour marked with their own sign', colour: true },
    { text: 'a spotless guard uniform', colour: true },
    { text: "a soldier's plain clothes with an officer's badge", colour: true },
    { text: "battered plate armour", colour: true },
    { text: 'a dress uniform worn thin at the elbows', colour: true },
    { text: 'mismatched armour from several campaigns', colour: true },
    { text: 'a field coat with the badge of a disbanded company', colour: true },
    { text: 'ordinary clothes worn as neatly as a uniform', colour: true },
  ],
  religious: [
    { text: 'vestments over travelling clothes', colour: true },
    { text: 'simple robes of their order', colour: true },
    { text: 'ceremonial robes worn every day', colour: true },
    { text: 'plain devotional dress with one costly ornament', colour: true },
    { text: 'vestments too grand for the shrine they serve', needs: ['sacredHouse'] }, // CENSUS-4f: the ledger's declaration, re-read under R-AE (a shrine is a sacred house)
    { text: 'threadbare robes patched with finer cloth', colour: true },
    { text: 'a formal habit with a travel-stained hem', colour: true },
    { text: 'lay clothes with the collar of their order showing', colour: true },
  ],
  economy: [
    { text: 'practical merchant dress in very good cloth', colour: true },
    { text: 'the colours of their guild', needs: ['guild'] }, // CENSUS-4f: the ledger's declaration
    { text: 'once costly clothes, worn by long travel', colour: true },
    { text: 'plain, well-cut trading clothes', colour: true },
    { text: 'sober broadcloth with buttons worth more than the coat', colour: true },
    { text: 'foreign clothes they hope to be asked about', colour: true },
    { text: "a ledger-keeper's plain dress with ink on the cuff", colour: true },
    { text: "last season's fashion, carefully kept up", colour: true },
  ],
  criminal: [
    { text: 'working clothes nobody would remember', colour: true },
    { text: 'fine clothes over rough ones', colour: true },
    { text: 'a guard\'s or a priest\'s dress, as a disguise', colour: true },
    { text: 'whatever is clean, as they move often', colour: true },
    { text: "a dockhand's oilskins, though their hands are clean", needs: ['docks'] }, // CENSUS-4f: the ledger's declaration
    { text: 'respectable dress, like everyone else around them', colour: true },
    { text: 'good boots and cheap everything else', colour: true },
    { text: 'a heavy coat kept on indoors', colour: true },
  ],
  magic: [
    { text: 'scholarly robes with heavy pockets', colour: true },
    { text: "travelling mage's coat covered in small pouches", colour: true },
    { text: 'plain clothes that crackle when touched', colour: true },
    { text: 'formal academic dress, carelessly worn', colour: true },
    { text: 'robes singed at one cuff', colour: true },
    { text: 'practical dress with chalk dust in every seam', colour: true },
    { text: "a scholar's gown from a house they left long ago", colour: true },
    { text: 'ordinary clothes with a lining that clinks faintly', colour: true },
  ],
  other: [
    { text: 'working clothes, with one small thing worn for show', colour: true },
    { text: 'worn travelling gear, well looked after', colour: true },
    { text: "second-hand fine clothes that don't quite fit", colour: true },
    { text: "whatever was nearest to hand", colour: true },
    { text: 'work clothes with many neat patches', colour: true },
    { text: 'a good coat inherited from a larger relative', colour: true },
    { text: 'clothes that say nothing about them', colour: true },
    { text: 'old gear, mended many times over', colour: true },
  ],
};

export const NPC_FACTION_GOALS = {
  Mayor: [
    {
      needs: ['guild'], short: "Navigate a dispute between two powerful guilds without losing either's support", // CENSUS-4b: the ledger's declaration (docs/census/declarations/npcData.NPC_FACTION_GOALS.json)
      long: 'Die in office having kept the peace (legacy matters more than wealth)',
      driven_by: 'protection',
    },
    {
      needs: ['sovereign'], // BAR6-PEOPLE (SV1, sovereign by XA1 from a804fa1b5): a regional lord stands over the town only where the record gives one
      short: 'Cover up a minor corruption scandal before the regional lord hears of it',
      long: 'Transform this settlement into a city-state with real independence',
      driven_by: 'power',
    },
    {
      short: 'Find funding for desperately needed infrastructure repairs',
      long: 'Build a political dynasty (their children will inherit influence, not just money)',
      driven_by: 'power',
      colour: true,
    },
    {
      short: 'Discredit a council rival before the annual election',
      long: 'Write laws that outlast them: real reform, not political theatre',
      driven_by: 'reform',
    },
  ],
  Governor: [
    {
      needs: ['sovereign'], // BAR6-PEOPLE (SV1): the crown the governor serves, where the record gives one
      short: 'Secure enough grain reserves before winter to prevent unrest',
      long: 'Become indispensable to the crown: irreplaceable, never exposed',
      driven_by: 'power',
    },
    {
      short: 'Root out whoever is leaking tax figures to rivals',
      long: 'Retire with a fortune and a clean name (in that order)',
      driven_by: 'wealth',
      colour: true,
    },
  ],
  'Council Member': [
    {
      short: "Block a proposal that would undermine their patron's interests",
      long: 'Build a coalition that can outvote the merchant bloc on anything',
      driven_by: 'power',
    },
    {
      short: "Expose a colleague's corruption without implicating themselves",
      long: 'Champion a reform that future councils will still cite by name',
      driven_by: 'reform',
      colour: true,
    },
  ],
  'Tax Collector': [
    {
      short: "Meet this quarter's collection target without triggering another riot",
      long: 'Accumulate enough to buy out of this hated post (any post but this)',
      driven_by: 'wealth',
    },
    {
      short: "Find a missing merchant whose taxes haven't been filed in six months",
      long: 'Build enough goodwill that the settlement mourns them when they go',
      driven_by: 'protection',
      colour: true,
    },
  ],
  'Chief Magistrate': [
    {
      short: 'Close a murder case that has made the merchants nervous',
      long: 'Establish a legal precedent that constrains what the nobility can do to commoners',
      driven_by: 'justice',
    },
    {
      short: 'Resist pressure from a powerful patron to deliver a specific verdict',
      long: 'Train a successor who will carry on their judicial philosophy',
      driven_by: 'reform',
      colour: true,
    },
  ],
  'Guard Captain': [
    {
      short: 'Find the person responsible for three unsolved dock-side killings',
      long: 'Rebuild guard morale after years of under-funding and low prestige',
      driven_by: 'protection',
    },
    {
      short: "Identify which of their officers is on the thieves' guild payroll", // CENSUS-4b: NOT declared — F4's writer (npcGenerator, crimeSignalOf) rewrites the guild to 'a powerful outside interest' where no crime signal stands, so the printed line presumes nothing (tests/generators/npcCrimeSignalWriters.test.js soak1k-531)
      long: 'Die in their own bed (an unusual ambition for the role)',
      driven_by: 'personal',
    },
  ],
  'Garrison Commander': [
    {
      needs: ['walls'], short: 'Secure emergency funding to repair the east wall before it becomes a crisis', // CENSUS-4b: the ledger's declaration (docs/census/declarations/npcData.NPC_FACTION_GOALS.json)
      long: 'Be remembered as the commander who made this settlement truly defensible',
      driven_by: 'military',
    },
    {
      short: 'Contain a near-mutiny caused by months of unpaid wages',
      long: 'Obtain a noble title through military distinction (the only path left open)',
      driven_by: 'power',
      colour: true,
    },
  ],
  'Mercenary Captain': [
    {
      short: 'Collect a debt from a client who keeps finding reasons to delay payment',
      long: 'Save enough to buy land and retire before this work kills them',
      driven_by: 'wealth',
      colour: true,
    },
    {
      short: 'Evaluate whether the next contract is worth the risk to their crew',
      long: 'Build a company so well-regarded that princes compete to hire them',
      driven_by: 'power',
      colour: true,
    },
  ],
  'High Priest': [
    {
      needs: ['temple'], short: 'Restore a desecrated shrine before the annual festival (quietly, without scandal)', // CENSUS-4b: the ledger's declaration (docs/census/declarations/npcData.NPC_FACTION_GOALS.json)
      long: 'Unite the fractious local clergy under a single doctrinal standard',
      driven_by: 'spiritual',
    },
    {
      short: 'Identify who among their junior clergy is accepting bribes from merchants',
      long: 'Found an institution (a hospital, a school) that will outlast them by centuries',
      driven_by: 'reform',
      colour: true,
    },
  ],
  Priest: [
    {
      short: 'Mediate a land dispute between two families before it turns violent',
      long: 'Simply keep the community together: feed them, marry them, bury them with dignity',
      driven_by: 'protection',
      colour: true,
    },
    {
      needs: ['temple'], short: 'Convince their superior in the faith to fund repairs to the temple roof', // CENSUS-4b: the ledger's declaration (docs/census/declarations/npcData.NPC_FACTION_GOALS.json)
      long: 'Leave a detailed record of the congregation so future priests know who this community was',
      driven_by: 'knowledge',
    },
  ],
  'Abbot/Abbess': [
    {
      short: 'Investigate rumours that a novice has been leaving the grounds at night',
      long: 'Expand the scriptorium into a library open to all who can read',
      driven_by: 'knowledge',
      colour: true,
    },
    {
      needs: ['sovereign'], // BAR6-PEOPLE (SV1): a local lord to negotiate with, where the record gives one
      short: 'Negotiate a tithe reduction with the local lord without compromising principle',
      long: 'Leave the monastery in better condition (spiritually and structurally) than they found it',
      driven_by: 'spiritual',
    },
  ],
  Inquisitor: [
    {
      short: 'Confirm or deny specific heresy accusations against a prominent citizen',
      long: 'Dismantle an actual organized heretical network, not chase rumours',
      driven_by: 'justice',
      colour: true,
    },
    {
      short: 'Navigate political pressure from both the church hierarchy and the civil authorities',
      long: 'Retire before the work corrupts them entirely',
      driven_by: 'personal',
      colour: true,
    },
  ],
  'Wealthiest Merchant': [
    {
      short: 'Corner the market on a specific commodity before a rival does',
      long: 'Fund a trading dynasty that their grandchildren will run',
      driven_by: 'wealth',
      colour: true,
    },
    {
      short: 'Determine who has been bribing their warehouse staff',
      long: 'Convert wealth into political power: a seat on the council, then more',
      driven_by: 'power',
    },
  ],
  'Guild Master': [
    {
      short: "Prevent a rival guild from undercutting their members' prices",
      long: "Codify guild law so strongly that future masters can't easily corrupt it",
      driven_by: 'power',
    },
    {
      short: 'Place a talented apprentice in a role that increases guild influence',
      long: 'Be remembered as the master who expanded the guild into new trades',
      driven_by: 'wealth',
      colour: true,
    },
  ],
  Moneylender: [
    {
      short: 'Collect on a large overdue debt from a borrower who has suddenly disappeared',
      long: 'Accumulate enough leverage over enough people to be untouchable',
      driven_by: 'power',
      colour: true,
    },
    {
      short: 'Identify which of their clients is about to default and act first',
      long: 'Transform the lending business into a proper banking institution: legitimate, respectable',
      driven_by: 'wealth',
      colour: true,
    },
  ],
  'Master Craftsman': [
    {
      needs: ['tier: ≥ city'], short: 'Complete a prestigious commission that will make their reputation in the city', // CENSUS-4b: the ledger's declaration (docs/census/declarations/npcData.NPC_FACTION_GOALS.json)
      long: 'Train an apprentice who surpasses them: the greatest achievement of any craftsman',
      driven_by: 'personal',
    },
    {
      short: "Acquire a rare material to solve a technical problem they've never cracked",
      long: 'Document every technique they know before the knowledge dies with them',
      driven_by: 'knowledge',
      colour: true,
    },
  ],
  "Thieves' Guild Master": [
    {
      short: 'Identify which of their lieutenants is planning to branch out independently',
      long: 'Achieve enough legitimate business to step back from direct criminal exposure',
      driven_by: 'power',
      colour: true,
    },
    {
      short: 'Negotiate a non-aggression pact with a new gang moving into their territory',
      long: 'Ensure no one ever proves the connection between them and their operations',
      driven_by: 'personal',
      colour: true,
    },
  ],
  'Crime Lord': [
    {
      short: 'Suppress a rival operation that has begun cutting into smuggling revenue',
      long: 'Build an empire that survives their death: succession planning for criminals',
      driven_by: 'power',
      colour: true,
    },
    {
      short: 'Identify the guard captain who is no longer co-operative, and why',
      long: 'Launder enough wealth to fund a legitimate legacy',
      driven_by: 'wealth',
    },
  ],
  'Smuggler Chief': [
    {
      short: 'Find a new route after the customs increase made the old one uneconomical',
      long: 'Retire to somewhere no one knows their name with enough to live comfortably',
      driven_by: 'personal',
      colour: true,
    },
    {
      short: 'Determine whether the recent cargo losses are coincidence or betrayal',
      long: 'Expand into a trade that requires less hiding: spice or cloth, not people',
      driven_by: 'wealth',
      colour: true,
    },
  ],
  'Tower Wizard': [
    {
      short: 'Identify the source of unexplained magical disturbances in the northern district',
      long: 'Complete a research project that will earn peer recognition: not power, just acknowledgement',
      driven_by: 'knowledge',
      colour: true,
    },
    {
      short: 'Find an apprentice worth investing time in, so that the craft does not end with them',
      long: 'Solve one genuinely unsolved theoretical question before they die',
      driven_by: 'knowledge',
      colour: true,
    },
  ],
  'Guild Archmage': [
    {
      short: "Resolve a dispute between two camps within the mages' guild without taking sides",
      long: 'Establish a magical institution that outlasts their own life and power',
      driven_by: 'power',
      colour: true,
    },
    {
      short: 'Track down a former student who has been using restricted magic',
      long: 'Complete the great work (whatever that means to them specifically)',
      driven_by: 'knowledge',
      colour: true,
    },
  ],
  'Hedge Wizard': [
    {
      short: 'Find reliable income for the next three months (magical services barely pay)',
      long: 'Be taken seriously by the formal magical establishment, just once',
      driven_by: 'personal',
      colour: true,
    },
    {
      short: 'Identify what is wrong with the crops in the northern fields (it smells magical)',
      long: 'Understand their own unusual ability well enough to pass it on',
      driven_by: 'knowledge',
      colour: true,
    },
  ],
  Alchemist: [
    {
      short: 'Source a specific reagent that has been mysteriously unavailable for six weeks',
      long: "Crack the theoretical basis for a transmutation they've been circling for years",
      driven_by: 'knowledge',
      colour: true,
    },
    {
      short: 'Fulfil a large dangerous commission while minimizing the chance of explosion',
      long: "Publish findings that will outlast the potions they've spent their life brewing",
      driven_by: 'knowledge',
      colour: true,
    },
  ],
  'Tavern Owner': [
    {
      needs: ['hospital'], short: 'Manage the fallout from a brawl last week that left a local merchant hospitalized', // CENSUS-4b: the ledger's declaration (docs/census/declarations/npcData.NPC_FACTION_GOALS.json)
      long: "Pay off the building and own it outright before the work wears them out",
      driven_by: 'wealth',
    },
    {
      short: 'Figure out who has been watering down their barrels before it reaches customers',
      long: 'Build a place where everyone (not just the wealthy) can feel welcome',
      driven_by: 'personal',
      colour: true,
    },
  ],
  'Sage/Scholar': [
    {
      short: 'Verify a specific historical claim before publishing it (one source contradicts all others)',
      long: "Complete the comprehensive work they've spent half a lifetime building towards",
      driven_by: 'knowledge',
      colour: true,
    },
    {
      short: 'Find funding to continue research after their patron cut support without explanation',
      long: 'Mentor someone who will care about truth more than they care about credit',
      driven_by: 'reform',
      colour: true,
    },
  ],
  Healer: [
    {
      needs: ['tier: ≥ town'], short: 'Identify the source of a cluster of unusual illnesses in the western quarter', // CENSUS-4b: the ledger's declaration (docs/census/declarations/npcData.NPC_FACTION_GOALS.json)
      long: 'Train enough local healers that the settlement can cope without them',
      driven_by: 'protection',
    },
    {
      short: 'Obtain a specific medicinal compound that has been unavailable for months',
      long: "Document everything they know so the knowledge survives if they don't",
      driven_by: 'knowledge',
      colour: true,
    },
  ],
};

// CENSUS-4g (R-AX, the chair's ruling of 2026-11-05 08:3x): THE CRIMINAL SECRETS, KEYED BY THEIR
// HOLDER'S ROLE. A religious secret that makes its holder a churchman ("maintains the role", "a
// colleague's heretical activities", "falsifying miracle reports", "their religious order", "a
// relic … declared destroyed" that was theirs to destroy) sits under `clergy`; a military one that
// makes its holder a soldier or an officer (an order given in battle, patrol routes to sell, the
// military supply budget, an atrocity ordered by the organisation they rose in) under `military`;
// every other secret is role-free (`any`). The key is the holder's role class
// (`domain/roles/roleClass.js :: classOfRole`), the fact's own reader (R-AP): no settlement atom
// expresses a holder's role and none is added (no NPC-scoped atom enters the vocabulary).
//
// KEYED (CENSUS-1i unit 3): the draw (`generators/npc/factionLeaderSecret.js`) reads
// `criminalSecretsForHolder(type, holderClass)` — the historic order with only the rows keyed to
// another role left out, so a clergy holder's religious pool and a soldier's military pool are
// unchanged and only a mismatched holder's draw moves — and its type roll re-maps a type the
// holder's key empties (R-AX refined). The flat view `NPC_CRIMINAL_SECRETS` below is no longer what
// the draw reads; it stays the table's census export (`tablePools`) and the unkeyed reading.
//
// @enforced-by tests/data/criminalSecretsByHolder.test.js
export const NPC_CRIMINAL_SECRETS_BY_HOLDER = {
  any: {
    criminal: [
      {
        secret: 'Has embezzled for three years from the place they run',
        stakes: 'The people who trusted them would want them tried',
      },
      {
        secret: 'Runs a trade in stolen goods through someone they trust',
        stakes: 'They would be punished and shut out of every respectable house',
      },
      {
        secret: 'Had someone killed and sleeps well. It was ruled an accident',
        stakes: "The victim's family suspects the truth. The charge would be murder",
      },
      {
        secret: "On the payroll of the thieves' guild, and tells it what they hear",
        stakes: 'Found out, they would lose their post and perhaps their life',
      },
      {
        secret: 'Bribes several officials to be treated better than others',
        stakes: 'If one of those officials talks, the rest will',
      },
      {
        secret: "Takes money for protection from the very merchants they're supposed to serve",
        stakes: 'They could be put on trial, and the merchants have been keeping records',
      },
      {
        secret: 'Falsifies inspection records for a fee',
        stakes: 'When goods they never inspected do harm, it will be traced back to them',
      },
      {
        secret: 'Their business is a front for moving contraband',
        stakes: 'Someone is asking questions, and they have everything to lose',
      },
    ],
    personal: [
      {
        secret: 'Has a second family elsewhere, and neither knows of the other',
        stakes: 'They would lose both families and everybody\'s good opinion',
      },
      {
        secret: 'Ran from a former life, and made up the name they go by',
        stakes: 'They may still be wanted under the old name',
      },
      {
        secret: 'Has an illness they expect to kill them within two years',
        stakes: 'Nobody who depends on them has been told. Rivals would move at once',
      },
      {
        secret: 'Owes a great deal to someone who would rather have the hold than the money',
        stakes: 'The creditor can ask for all of it on any day',
      },
      {
        secret: 'Caused a death that was ruled an accident',
        stakes: 'A trial would finish their good name, whatever the verdict',
      },
      {
        secret: 'Pays for a forbidden love affair with embezzled money',
        stakes: 'If one comes out, so does the other',
      },
      {
        secret: "The thing they are known for was someone else's work",
        stakes: "Whoever did it has the proof and has kept quiet so far",
      },
      {
        secret: 'Is slowly poisoning a rival with something that looks like an illness',
        stakes: 'A good healer would see it at once',
      },
    ],
    political: [
      {
        secret: 'Has been feeding secrets to outsiders who pay for them',
        stakes: 'People are put to death or sent into exile for that',
      },
      {
        secret: 'Got their post with forged papers',
        stakes: "Every decision they have made would be questioned once they were turned out",
      },
      {
        secret: "Knows that the settlement's most important document is forged",
        stakes: 'People would ask why they kept quiet while everything was built on it',
      },
      {
        secret: 'Has been holding back news that those in charge needed',
        stakes: 'When something goes wrong, people will ask when the news first came',
      },
      {
        secret: "Was born out of wedlock with a claim to a title. Its holder has never heard of them",
        stakes: 'They could claim it. The people around the holder would see them as a threat',
      },
      {
        secret: 'Has agreed to hand over authority to an outside power in return for their own safety',
        stakes: "It is treason. Those they sold would not forgive it",
      },
    ],
    magical: [
      {
        secret: "Has a gift for magic that they have always hidden",
        stakes: 'Hiding it may be a crime in itself',
      },
      {
        secret: 'Made a binding pact with something whose name they dare not say',
        stakes: 'It falls due soon, on worse terms than they first thought',
      },
      {
        secret: 'Uses magic to change what people remember',
        stakes: 'It does not always hold. Some people can tell that something is wrong',
      },
      {
        secret: 'Knows where to find a sealed magical site that others are looking for',
        stakes: 'Some of those looking would kill to learn it',
      },
      {
        secret: "Is under a compulsion placed by someone who is now dead, and it's getting harder to resist",
        stakes: 'One day it will make them do something they cannot explain',
      },
      {
        secret: 'Studies forbidden magic and calls it other work',
        stakes: 'It gets harder to hide every week',
      },
    ],
    religious: [
      {
        secret: 'Is terrified by what they believe are divine visions',
        stakes: 'People would call them mad. They are just as afraid of doing nothing',
      },
    ],
    family: [
      {
        secret: 'Has sent money to a disowned relative for years',
        stakes: 'The relative knows enough to ruin them, which is why they pay',
      },
      {
        secret: 'Knows the family history is fabricated, and helped to write it',
        stakes: 'What really happened is much worse',
      },
      {
        secret: 'One of their children is not theirs, and they know it',
        stakes: 'If it got out, the inheritance would be fought over',
      },
      {
        secret: 'Owes their life to someone who works against them',
        stakes: 'The debt has not been called in yet',
      },
      {
        secret: "Has covered up a sibling's serious crime for years",
        stakes: 'They would be guilty too, and the other may decide to talk first',
      },
    ],
    historical: [
      {
        secret: 'Stood by, years ago, while an atrocity was done',
        stakes: 'Some would want them tried for it even now',
      },
      {
        secret: 'Knows that the story people tell of the founding is not true',
        stakes: 'The people in charge take their right to rule from the story as it is told',
      },
      {
        secret: 'Is believed dead under another name',
        stakes: 'There are people who would still come looking for the person they were',
      },
      {
        secret: 'Helps to hide an old failure that cost lives',
        stakes: 'The families were never told the truth',
      },
      {
        secret: 'Gave the report that started a purge of innocent people',
        stakes: 'Part of the report was true, and part of it they twisted on purpose',
      },
      {
        secret: 'Has the original of a document that was declared destroyed',
        stakes: 'It would prove that some powerful people have no right to what they hold',
      },
      {
        secret: 'Was not raised by their own parent, who is someone important',
        stakes: "The truth about their past would upset more than one inheritance",
      },
    ],
    military: [
      {
        secret: 'Was held captive once, far from here, and has never said what they promised for their release',
        stakes: 'They may still owe it, and whoever let them go knows where they live now',
      },
      {
        secret: 'Made their name in a fight far from here that was won by treachery',
        stakes: 'They won their post on the strength of that fight, and someone who was there knows how it was won',
      },
    ],
    economic_betrayal: [
      {
        secret: 'Bets against the ventures they talk their neighbours into, and profits when they fail', // TAIL-TIES-4 (17103, X9 11965): was "shorting investments they publicly recommend", in towns with no house of finance (reworded, for the owner's veto)
        stakes: 'Nobody would trade with them again once the fraud was known',
      },
      {
        secret: 'The goods they sell as made here come from a place where the workers are badly treated',
        stakes: 'Buyers paid extra for the lie and would want their money back',
      },
      {
        secret: 'Pays an official to suppress what was found out about the goods they sell',
        stakes: 'People are being harmed, and the official is getting nervous',
      },
      {
        secret: 'Has something that would ruin a competitor, and got it by breaking the law',
        stakes: 'Using it would show how they came by it',
      },
      {
        secret: "Their business partner did not die a natural death, whatever people were told",
        stakes: 'An inquiry would find enough to ruin them, though perhaps not enough to convict',
      },
    ],
    identity: [
      {
        secret: 'Belongs to a persecuted group and passes for something else',
        stakes: 'Some of the people closest to them would turn on them',
      },
      {
        secret: 'Made up the story of where they come from, to get away from their past',
        stakes: 'People who remember the truth are still alive',
      },
      {
        secret: 'Writes letters to someone they have to call an enemy in public',
        stakes: 'The letters are fond ones, and would be read as treason',
      },
      {
        secret: 'Lives a second life under a different name, somewhere nearby',
        stakes: 'The two lives are getting too close to each other',
      },
      {
        secret: 'Took the identity of someone who died years ago, papers and all',
        stakes: "The dead person's family has moved to the area",
      },
    ],
  },
  clergy: {
    religious: [
      {
        secret: "Lost their faith, and treats the work as a job like any other",
        stakes: "Their flock would feel cheated, and some would call it heresy",
      },
      {
        secret: "Covers up a colleague's heresy out of loyalty",
        stakes: 'Whoever catches the colleague catches them too',
      },
      {
        secret: 'Has falsified reports of miracles for decades',
        stakes: 'Anyone who checked the records would see it within a week',
      },
      {
        secret: 'Knows that their order was founded on a lie',
        stakes: "They have given their life to the order, which might not survive it",
      },
      {
        secret:
          "Has a relic that was declared destroyed. They were to destroy it and could not",
        stakes: 'Keeping it is heresy, and handing it in would mean explaining',
      },
    ],
  },
  military: {
    military: [
      {
        secret: 'Gave an order in battle that killed their own people. The enemy was blamed',
        stakes: 'The families of the dead still believe it',
      },
      {
        secret: 'Has been selling patrol routes and schedules to someone outside the settlement',
        stakes: 'People have died of it, and they have found excuses for every death',
      },
      {
        secret: 'Has been skimming the supply money for years with a subordinate\'s help',
        stakes: 'The subordinate wants a larger share each time and could ruin them',
      },
      {
        secret:
          'Obeyed an order to commit an atrocity, and was promoted',
        stakes: 'The order came from someone high up, who would fall with them',
      },
    ],
  },
};

/** The historic position of every keyed type's rows: the holder key each slot drew from, in order. */
export const CRIMINAL_SECRET_LEGACY_ORDER = {
  religious: ['clergy', 'clergy', 'any', 'clergy', 'clergy', 'clergy'],
  military: ['military', 'any', 'any', 'military', 'military', 'military'],
};

/**
 * One secret type's rows for a holder, in the historic order; a row keyed to another role is left out.
 * `holderClass` null keeps every row (the flat view the unkeyed draw reads).
 * @param {string} type @param {string | null} holderClass
 * @returns {Array<{ secret: string, stakes: string }>}
 */
export function criminalSecretsForHolder(type, holderClass) {
  const order = CRIMINAL_SECRET_LEGACY_ORDER[type];
  const free = NPC_CRIMINAL_SECRETS_BY_HOLDER.any[type];
  if (!order) return free ? [...free] : undefined;
  /** @type {Record<string, number>} */ const at = {};
  const rows = [];
  for (const key of order) {
    const i = at[key] ?? 0; at[key] = i + 1;
    if (holderClass === null || key === 'any' || key === holderClass) rows.push(NPC_CRIMINAL_SECRETS_BY_HOLDER[key][type][i]);
  }
  return rows;
}

/** The flat view the unkeyed draw reads (byte-identical to the table before R-AX). */
export const NPC_CRIMINAL_SECRETS = Object.fromEntries(
  Object.keys(NPC_CRIMINAL_SECRETS_BY_HOLDER.any).map((type) => [type, criminalSecretsForHolder(type, null)]),
);

export const FACTION_CONFLICT_TYPES = {
  government: ['military', 'economy', 'religious'],
  military: ['government', 'criminal'],
  economy: ['government', 'criminal', 'magic'],
  religious: ['government', 'magic'],
  magic: ['economy', 'criminal', 'religious'],
  criminal: ['economy', 'military', 'magic'],
  other: ['economy', 'government'],
};

// SW-10 HOOKS (2026-11-09): the category pools grown to the measured size (other 40; government, economy,
// military 24; religious, criminal, small_settlement 18) so a city's cards stop reprinting one town's hooks in the
// next — the 1,000's hooks figure 0.299 / 0.355 → 0.154 / 0.202; every new line (each pool's tail) is a proposal
// for the owner's veto, listed in docs/chair/2026-11-09/STYLE-2-HOOKS-2026-11-09.md.
export const NPC_FACTION_LOYALTY = {
  government: [
    "They have had a sealed letter for three weeks without opening it.",
    { text: "They are buying up property in a district where building is planned and not yet announced.", needs: ['population: ≥ middling'] }, // R2-CODE-A-2 (cold #6; the chair's ruling (f)): a district is a size error below the middling band
    { text: "One of their staff, already moved to other work twice, keeps asking about records from seven years ago.", needs: ['tier: ≥ village'] }, // R2-CODE-A-2 (cold #6): an office with staff, which no thorp or hamlet keeps
    { text: 'A merchant they spoke against has started praising them in public.', needs: ['market'] }, // R2-CODE-A-6 (the chair's row of 2026-11-14 00:20): a merchant only where the roster holds a market
    { text: "Nobody has seen their closest adviser for four days, and the reason given is never the same.", needs: ['tier: ≥ village'] }, // R2-CODE-A-2 (cold #6): an advisor and an official story, which no thorp or hamlet keeps
    { text: "They have not told the guard that they know who committed the crime it is looking into.", needs: ['guardPresence'] }, // CENSUS-3e: the ledger's declaration
    { text: "The unsigned notes left in their office about a colleague's corruption are all true.", needs: ['tier: ≥ village'] }, // R2-CODE-A-2 (cold #6): an office with staff, which no thorp or hamlet keeps
    { text: "They have been meeting someone from outside the settlement in secret.", excludes: ['crisis: under_siege', 'crisis: plague_onset'] }, // TAIL-TIES-2 (X9 row 28943; the chair's ruling (T3)): an outsider comes in only where the roads are open
    'They have put off the same small meeting four times in three weeks.',
    'They know that one of their loudest supporters is paid by someone who opposes them.',
    'They have been sent a sworn statement, all of it true, that would ruin someone they need.',
    { text: "Letters copied at night by a clerk in their office have turned up in a rival's hands.", needs: ['tier: ≥ village'] }, // R2-CODE-A-2 (cold #6): an office with staff, which no thorp or hamlet keeps
    'A family ruined by an order they signed last month on bad information has learned whose seal is on it.',
    { text: 'Half their street has signed a petition they set aside, and wants an answer this week.', needs: ['tier: ≥ village'] }, // TAIL-TIES, the chair's ruling (T3): a street, which no thorp or hamlet has (registeredWords.js :: streets)
    { text: 'Someone collects fees in their name and gives out receipts that people believe.', needs: ['tier: ≥ village'] }, // R2-CODE-A-6 (the stage read's low 8): a twin carries the condition its office siblings carry
    { text: 'People have begun going to their deputy with questions meant for them.', needs: ['tier: ≥ village'] }, // R2-CODE-A-2 (cold #6): an office with staff, which no thorp or hamlet keeps
    "A mistaken old ruling of theirs is being used to take a widow's house.",
    { text: 'They promised the same post to two people, and both have already told their families.', needs: ['tier: ≥ village'] }, // R2-CODE-A-6 (the stage read's low 8): a twin carries the condition its office siblings carry
    { text: 'An auditor is coming to read a ledger they swore was complete. The pages for one season are missing.', needs: ['tier: ≥ village'] }, // R2-CODE-A-6 (the stage read's low 8): a twin carries the condition its office siblings carry
    'Their sister has been taking gifts from people who need their signature. The one who gave most told them.',
    'They were seen leaving a house they had no business in, on the night its owner disappeared.',
    'A rule they wrote against one abuse is being used for another by friends of theirs.',
    { text: 'Three orders went out under a forged copy of their seal before anyone noticed.', needs: ['tier: ≥ village'] }, // R2-CODE-A-2 (cold #6): an office with staff, which no thorp or hamlet keeps
    // BAR5-THINGS (LAW 4 "the patron"; REVIEW-BAR-5 C30295): a post owed to a patron only where the town keeps posts someone is
    // named to (`appointed post`): never on a household head nobody named
    { text: 'The patron who got them their post has started asking for favours they cannot grant openly.', needs: ['appointed post'] },
    // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the list doubled.
    'Someone is holding them to a decision they once gave in haste.',
    'Both sides of a boundary they are to witness have offered them the same gift.',
    'They have just found out that someone answers letters in their name, and does it well.',
    'They would like to know who got a complaint against them withdrawn.',
    "They hold a paper that proves a neighbour's claim against a friend. Both of them know it.",
    'An old favour they did for a family is being called a bribe by people who were not there.',
    'What is held in common has been found short since they counted it and signed the tally.',
    'Two people each say that they were promised the same strip of ground.',
    'They kept a name off a list because they were asked to. Now someone wants to know who asked.',
    'Someone repeated to them, word for word, a judgement they have not yet given.',
    'Somebody other than the person fined has paid a fine they set.',
    'The person who held their duty before them has begun giving advice to those who dislike their answers.',
    'Someone they turned away last year has done well, and now decides on their own requests.',
    'A dispute they settled by splitting the difference has left both sides certain they were bought.',
    'They were thanked in public for a kindness that was not theirs.',
    'A document they signed was shorter when they signed it.',
    'The person they once looked the other way for is back, asking for it again.',
    'Two parties want them to remember an old agreement differently. Nobody else is left who remembers it.',
    'They gave their word for other people, who have only now been told.',
    'Someone they once punished is well liked now, and tells the story without the reason for it.',
    'They have been offered a higher place, if they say nothing about how the last holder left it.',
    'They saw a child of an important family do something that cannot be overlooked.',
    'A small wrong they let stand to keep the peace has grown into a custom.',
    'Every side in a quarrel wants them as the judge, and they would rather not.',
  ],
  military: [
    { text: 'Three guards went missing on night patrol in the same district, and the report calls them deserters.', needs: ['guardPresence', 'population: ≥ middling'] }, // TAIL-TIES, the chair's ruling (T3): a district, as the government line's (ruling (f))
    { text: 'For months weapons have been leaving the armoury a few at a time, but the inventory matches.', needs: ['guardPresence', 'garrison'] }, // TAIL-TIES, the chair's ruling (T3): an armoury is a garrison's (registeredWords.js :: armoury; no printing town of the 720 had a militia without a garrison)
    "They have not yet carried out an order from above that they think is wrong.",
    { text: 'Somebody wants to silence a prisoner in their custody who knows something valuable.', needs: ['guardPresence'] }, // CENSUS-3e: the ledger's declaration
    "They've noticed the same group of faces wherever there has been trouble.",
    { text: "Their soldiers will not say who is paying them extra.", needs: ['guardPresence'] }, // CENSUS-3e: the ledger's declaration
    'A spy they turned is now reporting to both sides.',
    { text: "Whoever laid the ambush that killed two of their best people knew the patrol route.", needs: ['guardPresence'] }, // CENSUS-3e: the ledger's declaration
    'A recruit they turned away is now paid by another company to spy on them.',
    'So far they have followed orders that they think are wrong.',
    { text: "They have not reported that some of the weapons in their charge are missing.", needs: ['guardPresence'] }, // CENSUS-3e: the ledger's declaration
    'Two of the people under their command have been settling a private quarrel with drawn steel, and the rest are picking sides.',
    'An old comrade has turned up and asked a favour that could cost them their post.',
    'They signed for supplies that never arrived, and the merchant who sold them is already spending the money.',
    { text: 'Someone under their command has been selling duty rosters to people who want to know when the roads are empty.', excludes: ['crisis: under_siege'] },
    'A report they wrote years ago blamed the wrong person for a death, and the right one still lives here.',
    'Orders have started reaching their people through their second.',
    'A deserter they let go has been caught elsewhere, and is talking.',
    'They have a lawful order to clear a family off land it has worked for generations.',
    'The pay chest came up short again this month, and the only other key belongs to someone they trust.',
    'The family that has been feeding their people for nothing now wants a favour.',
    'One of their best people is afraid of something and has asked to be released.',
    { text: 'Tracks they were told to ignore lead from the edge of the fields to a camp nobody has reported.', excludes: ['crisis: under_siege'] },
    'To settle a wager they lost, they are to look away on a certain night.',
    // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the list doubled.
    'Every morning one of their people salutes an officer who is not there.',
    'They were promised relief at their post twice, but nobody has come.',
    'A blade entered in their own book was found where somebody had been killed.',
    'A letter home about what one of their people saw one night has gone to the wrong house.',
    'They gave a password to nine people, and a tenth used it.',
    'An important order reached them a day late. The messenger swears it was handed over on time.',
    'They were promised a promotion if they speak well of an officer they know to be a coward.',
    'Two of their people swear they saw lights where nobody should be, and a third, who was closer, swears there was nothing.',
    'Someone they trained now commands the other side in a quarrel.',
    'The best of their people has just been given written orders but cannot read.',
    'They owe their life to someone they have since been told to arrest.',
    'This year there was no gift from the family whose son died under their command, only a question.',
    'They have counted the people under their command three times this week and reached three different numbers.',
    { text: "Someone has been drilling men in a field at dusk without anyone's leave.", excludes: ['crisis: under_siege'] },
    'They punished one of their own harshly to make an example, and have since learned the charge was false.',
    'A carter was found with a copy of a map they drew for their superiors.',
    'Their people look to their second before they obey.',
    'They were told to stand down on a night when something happened, and have never been told who gave the word.',
    'A veteran under their command refuses one duty and takes the punishment for it each time.',
    'The man who gave them a horse has been named in a matter they must look into.',
    'The rations for their people are better than they should be, and they have decided not to ask.',
    'Someone who has been generous to their people asks about the hours they keep.',
    'A letter offers them a better command. They cannot find the writer in any list.',
    'One of their people came back from leave with money, a new scar and a different story for everyone.',
  ],
  religious: [
    'A parishioner confessed something to them three months ago. It is dangerous to know, and they cannot act on it.',
    'Only they know that the holy relic in their keeping is not what people believe it is.',
    { text: "The shrine has been sealed since someone began leaving offerings there that should not be possible.", needs: ['institution: temple'] }, // CENSUS-3e: the ledger's declaration
    "A novice has the gift. They know what it means for the novice but not what to do.",
    'They are expected to obey an order from above that goes against what they believe.',
    "Twice now they have healed someone and could not say how.",
    "Their predecessor left a sealed letter to be opened at their death; nobody has opened it.",
    'One of their own congregation is working against the faith.',
    'Someone with a hold over them wants them to perform a ceremony they believe is wrong.',
    "The institution took a gift on conditions that were never made public, and now has to meet them.",
    'They know which of the current leadership will be the next to fall from grace. They are waiting for it.',
    'A family is offering a very large gift if they will bury someone the faith forbids burying.',
    'The offerings have doubled this season, and they cannot find out who is giving or why.',
    { text: 'A preacher from outside has been drawing their congregation away, and saying things about them that are partly true.', excludes: ['crisis: under_siege'] },
    "They married a couple in secret for one family. The other family has just found out.",
    'A child in their care who claims to hear the god has been right three times.',
    'They still lead the prayers every week, and nobody knows they have stopped believing.',
    'Someone has been reading the private letters in their care, two confessions among them.',
    // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the list doubled.
    'Someone opened a grave in their keeping and closed it again with great care. Nothing seems to be missing.',
    'Three families ruined by a venture they blessed want an answer.',
    'Someone nobody knows stands at the back of every rite and leaves before the end.',
    'A dying person gave them something to pass on, but nobody of the name they were given lives here.',
    "They have been asked whether a child was lawfully born. The truth would disinherit the child.",
    'Two elders of the congregation disagree about a teaching, and each wants them to rebuke the other.',
    'The alms they hand out have been turning up for sale.',
    'Since they preached against a certain sin last month, four people have come to ask how they knew.',
    'They have just learned that a rite they have performed for years was taught to them wrongly.',
    'The congregation wonders what keeps them here, since they refused a greater charge elsewhere.',
    'A penitent keeps confessing to something that has not happened yet.',
    'Someone has recently cut a page out of the oldest book in their keeping.',
    'Someone keeps leaving names on the grave of a nameless person they buried, a different one each time.',
    'A generous giver will pay for a new roof if they turn a certain family away at the door.',
    'The congregation has started counting their visits to a widow.',
    'Someone has been writing answers to the prayers left with them, and the advice is good.',
    'They are certain a recent death was not natural. The family has asked them to say only the usual words.',
    'A rival teacher of the same faith wants to debate them in public, and they might lose.',
  ],
  economy: [
    { text: "There is a shipment in their warehouse that they never ordered, and they do not know who sent it.", excludes: ['crisis: under_siege', 'route: isolated'] }, // TAIL-TIES, the chair's ruling (T3): goods arrive only by an open route (no siege; not isolated)
    "A business rival has offered them a partnership on terms that are too good, and they cannot find the trap.",
    { text: 'One of their most reliable suppliers has gone dark. The goods still arrive, so somebody else is sending them.', excludes: ['crisis: under_siege', 'route: isolated'] }, // TAIL-TIES, the chair's ruling (T3): goods arrive only by an open route (no siege; not isolated)
    { text: 'They can prove that prices are fixed across the whole market, but saying so would help their rivals too.', needs: ['market'] }, // CENSUS-3e: the ledger's declaration
    "A new trader keeps undercutting them, and nobody can say where the money for it comes from.",
    "Someone is buying up their debts. They do not know who it is, or when the debts will be called in.",
    { text: 'A valuable cargo was reported lost at sea. The manifest has reappeared in a market two settlements away.', excludes: ['crisis: under_siege', 'route: isolated'] }, // TAIL-TIES-4, the chair's ruling (T18): a cargo comes only by an open route (no siege; not isolated); its twin, `NPC_HOOK_SIBLINGS`
    { text: "They have said nothing yet about their master craftsman talking to a rival.", needs: ['tier: ≥ village'] }, // R2-CODE-A-6 (the chair's row of 2026-11-14 00:20): no thorp or hamlet keeps a master craftsman (every village and above that printed it holds a house of craft, 145 of 145)
    "A contract they signed in difficult times has a clause they never read, but someone else has.",
    "A competitor has not noticed that they are buying it up piece by piece through other people.",
    { text: 'A supplier is providing goods of uncertain provenance. The price kept them from asking, but other people have begun to.', excludes: ['crisis: under_siege', 'route: isolated'] }, // TAIL-TIES, the chair's ruling (T3): goods arrive only by an open route (no siege; not isolated)
    'A buyer has paid them in advance for a whole season of goods, at far above the price.',
    'For years their bookkeeper has been taking a little from every sale and hiding it in the books.',
    "The heir of a partner who died owing them money says it was paid, but cannot find the letter that proves it.",
    'A customer who fell sick from a batch they knew was bad is asking who supplied it.',
    'A rival has hired away their two best hands in one week, on wages the rival cannot afford for long.',
    'Two buyers are coming on the same morning to collect the same order.',
    { text: 'A lender has bought the note on their shop and wants it settled by the end of the month.', needs: ['market'] }, // TAIL-TIES-4, the chair's ruling (T18): a shop and its scales stand where a market does
    { text: 'Their scales were found to weigh in their favour. They swear someone changed them overnight.', needs: ['market'] }, // TAIL-TIES-4, the chair's ruling (T18): a shop and its scales stand where a market does
    'A family they put out of business has opened again under a new name, two doors down.',
    'Customers are blaming them for cheap, bad goods that someone else sells under their mark.',
    { text: 'They have quietly stopped paying a supplier who cannot afford to take them to law.', excludes: ['crisis: under_siege'] },
    'A crate came to them by mistake, and people have started asking around for it.',
    'A rival has offered their apprentice a partnership in return for the recipes.',
    // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the list doubled.
    "A customer has brought back a piece of their work, complaining of faults that only someone else's work has.",
    'An old account in their books was paid twice, and the second payer has never asked for the money back.',
    'For a month a rival has matched their prices to the coin.',
    'A buyer who always haggled now pays whatever is asked and keeps looking over one shoulder.',
    'A hand they took on out of pity knows the trade better than they do.',
    'Someone has offered a fair price for their whole business, if they do not ask who is buying.',
    "A partner whose venture they stood bond for has begun selling off the tools.",
    'Instead of payment, an old customer\'s will leaves them a debt to collect from someone dangerous.',
    'Someone they cannot afford to refuse wants them to price a thing they are certain was stolen.',
    'Two of their oldest customers have fallen out, and each will go elsewhere if the other is served.',
    "The child of a rival they ruined last year has just asked them for work.",
    'Money is missing from their strongbox. The person they trust most has the only other key.',
    'They have made something flawed for someone important, and it has not failed yet.',
    'Their best worker has asked for wages in advance three times this season and has begun to flinch at callers.',
    "A neighbour has asked them for a loan. They keep the neighbour's tally and know that the trade is failing.",
    'They were paid in false coin, and had spent half of it before they knew.',
    'They cannot work out why a rival has started praising their goods to everyone.',
    'They hold a pledge worth far more than the loan. The borrower does not seem to know it.',
    'They have had an order that only they could fill, for a thing no honest buyer would want.',
    "Their old master's heir says the business was only ever lent to them, and has a paper.",
    'Someone is paying their workers to say what is made and who it is for.',
    'Half the street bought on credit through a hard season, and nobody wants to be the first to pay.',
    'The family of a customer who left them everything wants to know why.',
    'Both their price lists, one of them for friends, have been left where anyone could read them.',
  ],
  criminal: [
    { text: "They do not know which of their people is talking to the guard.", needs: ['guardPresence'] }, // CENSUS-3e: the ledger's declaration
    'Three different parties have asked about something valuable that passed through their hands lately.',
    "Someone in the government takes their money, and somebody else's too.",
    'A job went wrong because somebody talked, and they suspect three people.',
    "They are protecting someone who does not know it and would not thank them.",
    'They are having someone followed who has turned up at three of their jobs.',
    { text: 'The guard captain has a file on them. They know it from someone who works for both.', needs: ['guardPresence', 'watch'] }, // TAIL-TIES, the chair's ruling (T3): a guard captain stands where a watch does (registeredWords.js :: guardCaptain; no printing town of the 720 had a garrison without a watch)
    'Someone who knew the work picked their lock without a sound and touched nothing but the strongbox.', // TAIL-TIES, the chair's ruling (T3): no front the roster may not hold (reworded; for the owner's veto)
    'Two of their people have started running jobs of their own, and are telling newer hands that the old boss is finished.',
    'A debt they called in was paid by someone they have never met, who now wants to meet.',
    'A load of theirs was taken on the road by people who knew the day, the route and the password.',
    'Somebody else is using their name to frighten shopkeepers into paying.',
    'A child they pay to carry messages has stopped coming, and the last message never arrived.',
    'An honest official they have never managed to buy has started asking about one of their fronts by name.',
    'The goods they are holding for someone who has stopped answering are beginning to draw attention.',
    'A rival crew offered peace on the very day one of their people went missing.',
    'A rival has begun to spend just as much as goes missing inside their own crew.',
    'The son of a family they ruined has been asking where they sleep.',
    // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the list doubled.
    'A lock they have opened a dozen times has been changed. The old one was left on their table.',
    'Someone is paying their informants to keep quiet.',
    'They moved something for a client without asking what it was. Now the client is asking them.',
    'One of their people has started giving things back.',
    'A mark they chose at random turned out to know their name and where the takings are kept.',
    'They have been offered a pardon if they will betray someone they love.',
    'The hiding place only they knew has been emptied. One coin was left on the floor.',
    'After years away an old partner has twice been seen near their door but has not knocked.',
    'They did a small job as a favour, and the person they robbed has not said a word about it.',
    'Somebody else is working their ground and leaving them a share they did not ask for.',
    'A youngster they brought in writes everything down, and says it is only to learn.',
    'They were paid to frighten someone who was not frightened and has sent them a polite invitation.',
    'Someone is running up debts under a false name they gave up years ago.',
    'The person who taught them the trade is dying and wants to confess everything, with names.',
    "The person they have paid for years to keep quiet never knew anything.",
    'They sold something worthless for double the price, and wonder what it really was.',
    'Two of their people have fallen in love and want to leave.',
    'A friend who thinks them honest has just been asked to look into them.',
  ],
  magic: [
    "They have sealed the results of an experiment that failed in a way that should not be possible.",
    "They still cannot answer a question a student asked them three weeks ago.",
    { text: 'Each time they measure, something in their own house is drawing in more magic.', needs: ['magic'] }, // CENSUS-3e: the ledger's declaration
    "They've been approached by someone who knows things about their research that were never made public.",
    'A colleague who was declared dead six years ago has written to ask for a meeting.',
    { text: 'Someone got past the ward on their vaults who must have known how it was made.', needs: ['magic'] }, // CENSUS-3e: the ledger's declaration
    { text: 'Both of their explanations for what is happening to magic in this region alarm them.', needs: ['magic'] }, // CENSUS-3e: the ledger's declaration
    'Someone has been asking about the work they never published.',
    // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the list doubled.
    'A book they lent came back with notes in the margin, in their own hand, that they do not remember writing.',
    'Their assistant finishes their work at night, correctly, by a method they never taught.',
    'A measurement they have taken every day for years has begun to drift, but only inside their own rooms.',
    'Someone has paid in advance for an answer to a question they are afraid to look into.',
    'A rival has published a result they reached first and told no one about.',
    'Someone they have never met is asking about work whose notes they destroyed.',
    'An instrument they built has started answering to a certain person.',
    'They told people that something is harmless but are no longer sure.',
  ],
  other: [
    "They overheard two people they know settle a bribe, and do not know whom to tell.",
    "A regular customer has stopped coming, for a reason that makes no sense.",
    "Someone left something valuable in their care and has not come back for it.",
    'Three people who do not know each other have asked them the same odd question.',
    "They found something hidden where it should not be, and put it back without telling anyone.",
    { text: 'A traveller passed through asking which nights their door is left unbarred, and was gone by morning.', excludes: ['crisis: under_siege', 'crisis: plague_onset'] }, // TAIL-TIES, the chair's ruling (T3): a traveller passes only by open roads (no siege, no quarantine)
    'Something they were told had been burned has turned up for sale.',
    "The same unmarked cart has passed their door three nights running.",
    { text: "Their oldest friend has started paying for drinks in new silver.", needs: ['institution: tavern'] }, // TAIL-TIES, the chair's ruling (T3): drinks are paid for where a tavern stands
    "They have been offered money to stop asking about something they never asked about.",
    'They said nothing about a clause they noticed in a document they were asked to witness.',
    "They have not reported something their predecessor left where it should not have been.",
    'A neighbour who says they moved a fence has brought witnesses who were not there.',
    "They lent their savings to a friend who has left. The friend's family says there was no loan.",
    'Their landlord has doubled the rent and will lower it only if they report on the family next door.',
    'A letter reached them already opened. The sender says there was money in it.',
    'Their son has been seen at night with people who do not work, and comes home with coin.',
    'A customer paid them with a ring that someone else has reported stolen.',
    'The person who arranged an accident knows that they saw it.',
    "They have inherited from a relative they never met, debts included.",
    'Their spouse has been paying someone every month for years.',
    'Two neighbours in dispute both want them as a witness.',
    'They told a lie to protect a friend, who is now repeating it to people who matter.',
    'The family of a child they took in as a favour wants the child back, and wants paying.',
    { text: "Their best customer owes them a year's takings and has started avoiding their street.", needs: ['tier: ≥ village'] }, // TAIL-TIES, the chair's ruling (T3): a street, which no thorp or hamlet has (registeredWords.js :: streets)
    'Someone has been asking the neighbours what time they leave in the morning and when they come home.',
    'A tool they lent out came back broken, and the borrower insists it was broken when it left.',
    'They have been invited to the wedding of someone who once ruined their family.',
    'They found a purse and kept it. The owner has started asking around.',
    'Their partner in a small venture has disappeared with the takings and left the debts in their name.',
    'A family they look after has not opened the door or the shutters for a week.',
    { text: 'Two different people have come to collect a parcel they are holding for a traveller.', crisis: ['any'] }, // BAR5-THINGS (LAW 5): a traveller once, and callers from within: true in any crisis
    'Someone has shown an angry old letter of theirs to the person it was about.',
    'Their apprentice talked to a rival and brought back an offer to buy them out.',
    'Someone keeps paying their small debts before they can.',
    { text: 'A cousin who came to stay without warning spends every day watching one particular house.', excludes: ['crisis: under_siege', 'crisis: plague_onset'] }, // TAIL-TIES, the chair's ruling (T3): a cousin arrives only by open roads (no siege, no quarantine)
    'The name of someone who died last winter was scratched into their door overnight.',
    'Their savings are gone from a place that only one other person knew.',
    "Next week a neighbour's quarrel with them goes before the people who settle disputes.",
    'Someone close to them falls ill whenever one particular visitor has called.',
    // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the list doubled.
    'A key on their ring that they have never seen before fits a door they pass every day.',
    'Someone outside the family leaves fresh flowers every week on a grave they tend.',
    'They forgot a message for a week, and the person it was meant for has been hurt.',
    'Someone sleeps under their roof when they are out and tidies up before leaving.',
    'A debt they paid off years ago has been presented again, with a paper that carries their own mark.',
    "They were named in a dead neighbour's last words, and nobody will tell them what was said.",
    'A friend has asked them to swear to something they did not see.',
    'Everyone they know was asked to a gathering, and they were not.',
    'Something of theirs was returned by someone who should not have known whose it was.',
    "Years ago they buried something for a friend, whose heir has now come asking where.",
    'A rumour about them is going round that can only have come from one person.',
    'Someone who wishes them ill has put their name forward for a duty.',
    "They stood surety for a neighbour's loan, and the neighbour has stopped meeting their eye.",
    'A dog that is not theirs waits at their door each morning, and its owner has not been seen for days.',
    'Two old friends who no longer speak have both invited them for the same day.',
    'Every month someone leaves a small sum on their step. They have come to depend on it.',
    'Someone claims they owe a favour and is collecting it from other people.',
    'They have recognized someone from a bad time in their past, who recognized them too.',
    'A promise of marriage made for them as a child has been remembered by the other family.',
    "People blame them for the sickness among a neighbour's animals.",
    'The same small mark has been chalked on three doors, theirs among them.',
    'A relative they quarrelled with has died and left them a locked box without a key.',
    'They promised to keep a secret before they had heard it.',
    'Each season brings them a gift without a name, finer than the last one.',
    'They were the last to see a neighbour who has not come home, and their story keeps changing.',
    'Something they sold has turned out to be worth a great deal, and the buyer avoids them.',
    'A paper with their mark on it gives away something of theirs. They do not remember signing it.',
    'Two people who hate each other have each started being kind to them in the same week.',
    'Small things go missing from every house they visit, and people have noticed.',
    'A child was left in their doorway with a note that names them and nothing else.',
    'Someone who once saved their life has asked for a great deal in return.',
    'Somebody mends their fence and sweeps their step by night, and they wish it would stop.',
    "The family they once gave evidence against has moved in across the way.",
    'Something they threw away has twice been left at their door, wrapped.',
    'They have learned by accident how much money a neighbour has, and the neighbour knows it.',
    'A friend who seemed to be dying told them where something is hidden, and the friend has since recovered.',
    "They have the only key to the strongbox of a neighbour who has died.",
    'Someone who copies the way they dress and speak has started calling on the people they know.',
    'Someone else took the blame for a thing they did, and has just come to ask why they kept quiet.',
    'They lost a wager they had made as a joke, and the winner wants paying.',
    // HOOKS 1 (the chair's ruling of 2026-12-21: the list to 120); the second sheet, droppable by revert.
    'They promised a dying friend to look after someone who turns out to have enemies.',
    'A neighbour has been wearing something that was buried with a member of their family.',
    'The same person keeps giving them too much change.',
    'Their roof was mended while they were away, and the bill has gone to someone they have never heard of.',
    'People are singing a song about them. They have not caught the words.',
    'People confuse them with someone of the same name who has done something unforgivable.',
    'An old sweetheart, now married, has moved into the same street.',
    'They were given a fine thing in thanks, and have since seen its twin on someone who says theirs was stolen.',
    'The only other person alive who knows what they did years ago has started drinking.',
    'They were chosen to hold the stakes in a wager, and one of the parties has died.',
    'They have been asked to stand sponsor to a child whose father nobody will name.',
    'Someone who did them a good turn asked only for their name in return, and has been using it.',
    "They wrote two letters in one evening and are fairly sure they sealed each in the other's cover.",
    'People are holding them to something they said when they were drunk.',
    'Someone has asked to see the paper that proves their house is theirs, and they cannot find it.',
    "A neighbour's child follows them everywhere and has started repeating what they say at home.",
    'A person they wronged has left them a share in something.',
    'Someone they turned away from their door on a bad night was found dead in the morning.',
    'For years they have paid a small sum every month, nobody remembers why. The collector has stopped coming.',
    'Two people have come to them separately to ask whether the other can be trusted.',
    'A thief they once let go has done well, and has thanked them in public.',
    'They buried a keepsake in the wrong place years ago, and someone is about to dig there.',
    'The friend who always lost to them at dice has started winning.',
    'They have been asked to speak at a burial for someone they could not stand.',
    'A new neighbour knows the inside of their house too well for a first visit.',
    'They overpaid a debt by mistake, and the lender insists the sum was exact.',
    "They have been asked to keep a neighbour's savings safe from the neighbour's own family.",
    'Something they made or mended has been used to hurt someone.',
    "They know who has been stealing from a neighbour: the neighbour's own child.",
    'The other party to a bargain they struck on a handshake remembers it differently.',
    'They have been sent the bill for the funeral of a person they do not know.',
    'Someone sits where they used to sit, and nobody has told them why.',
    'The last person they gave their grandmother\'s remedy to has not woken.',
    'A neighbour they nursed through an illness is speaking ill of their care.',
    'They kept something they had found, hoping for a reward. The owner badly needs it back.',
    'An old enemy who is dying has sent a friend to ask for their forgiveness.',
    'One guest fell ill after a meal they cooked for a gathering, and it was the important one.',
    'They alone saw a good deed done in secret. The one who was helped wants it known.',
    'People have begun asking their advice on a matter they know nothing about, because of something a friend said of them.',
    'Since they once took the blame for something small, they have been blamed for more.',
  ],
  small_settlement: [
    { text: 'Everyone in the settlement is being careful around a visitor from outside.', excludes: ['crisis: under_siege', 'crisis: plague_onset'] }, // TAIL-TIES-2 (the inheritor of (T7)'s walk; the chair's ruling (T3)): an outsider comes only where the roads are open
    'There is a building no one goes into or mentions. Somebody keeps it in repair.',
    'The one who has lived here longest refuses to speak about a certain year.',
    'Something is left at the crossroads at each new moon. By morning it is gone.',
    'Two families with every reason to feud have lately become polite to each other.',
    'A child keeps asking after someone no one has heard of, and insists they lived here not long ago.',
    'The well still gives good water, although the spring above it dried up three years ago.',
    { text: "Someone was buried here last season whom people call only 'the traveller'.", crisis: ['any'] }, // BAR5-THINGS (LAW 5): last season's burial: true in any crisis
    'The family that has always mended the common track has closed it and says it has the right.',
    "A cow belonging to one family was found dead in another family's field, and the two families no longer speak.",
    'Someone moves the boundary stones at night, always in the same direction.',
    'A couple from two families who do not speak have been seen together.',
    { text: 'The person who settled every quarrel here has died, and two neighbours both expect to take their place.', needs: ['crisis: succession'] }, // TAIL-TIES, the chair's ruling (T3): the one who settled every quarrel is dead only where the seat stands open
    'The pedlar who comes every spring did not come this year. Everyone had paid in advance.',
    'Eggs and bread keep disappearing from doorsteps, a little at a time.',
    { text: 'An outsider has offered to buy the best field for twice what it is worth, and the owner is tempted.', excludes: ['crisis: under_siege', 'crisis: plague_onset'] }, // TAIL-TIES-2 (the inheritor of (T7)'s walk; the chair's ruling (T3)): an outsider comes only where the roads are open
    'The oldest family has started keeping its children indoors after dark, and will not say what they saw.',
    'A letter under a strange seal has come for a neighbour who has been dead for years.',
    // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the list doubled.
    'The bell that calls people in was rung last night when everyone was already home.',
    'One family lays an extra place at table and gives a different name each time someone asks who it is for.',
    'Since the last feast every household has been missing one small thing.',
    'Someone digging turned up a stone cut with the name of a person still alive.',
    'Two neighbours have not spoken in half a lifetime, and one has just sent the other a gift.',
    'Somebody mends things here by night: a gate, a roof, a broken step.',
    'The dogs here all bark at one doorway and nowhere else.',
    'Three people have counted the money collected for the common need and reached three totals.',
    'A light was seen this week in the best house, which has stood empty since its family left.',
    'Children here have a counting rhyme about a neighbour, who wants to know where they learned it.',
    'Everyone remembers a fire, but no two people agree on which house it was.',
    'One household no longer comes to gatherings and has hung cloth over its shutters.',
    'The people at one door say they never asked for the share of everything that is left there.',
    'A marriage everyone expected has been called off, and both families are being very polite about it.',
    'The old tree that marked the line between two holdings was felled in the night.',
    'One family is frightened because someone has paid off everything it owed the neighbours.',
    'Someone has moved a grave marker a few paces and dug where it stood.',
    'People here have begun to bar their doors, which they never did before.',
  ],
};

export const NPC_SECRETS = {
  government: [
    {
      short: 'Survive the current political season without a major scandal',
      long: 'Build lasting institutional reform that outlives their tenure',
      driven_by: 'power',
    },
    {
      short: 'Consolidate their position before rivals can organize',
      long: 'Die having made this place meaningfully better',
      driven_by: 'reform',
    },
  ],
  military: [
    {
      short: 'Train the next cohort to a standard that might actually keep people alive',
      long: "Build a force that doesn't need them: sustainable, not dependent",
      driven_by: 'protection',
    },
    {
      short: 'Identify the weak link before the weak link identifies itself in a crisis',
      long: 'Achieve enough distinction to be remembered without being mourned too soon',
      driven_by: 'military',
    },
  ],
  religious: [
    {
      short: 'Settle a theological dispute that has divided the congregation for months',
      long: 'Strengthen the faith: not the institution, the actual living faith',
      driven_by: 'spiritual',
    },
    {
      short: 'Obtain the resources needed for a desperately needed charitable project',
      long: 'Be worthy of the role they hold, which turns out to be the harder task',
      driven_by: 'spiritual',
    },
  ],
  economy: [
    {
      short: "Close the deal that will determine this year's profitability",
      long: "Build something that doesn't need them to keep running",
      driven_by: 'wealth',
    },
    {
      short: 'Identify the leak in their supply chain before it empties the accounts',
      long: "Leverage money into influence: that's where security actually lives",
      driven_by: 'power',
    },
  ],
  criminal: [
    {
      short: 'Eliminate the threat before it becomes a bigger threat',
      long: 'Build insulation between themselves and consequences',
      driven_by: 'power',
    },
    {
      short: 'Find who betrayed them before they do it again',
      long: 'Put enough by that going straight is a choice they can make',
      driven_by: 'wealth',
    },
  ],
  magic: [
    {
      short: 'Solve the magical problem that has been festering for three weeks',
      long: 'Advance understanding of something that was genuinely unknown',
      driven_by: 'knowledge',
    },
    {
      short: 'Find someone capable enough to not endanger others',
      long: 'Leave magic in a better state than they found it',
      driven_by: 'knowledge',
    },
  ],
  other: [
    {
      short: 'Get through this particular difficulty without it becoming a catastrophe',
      long: 'Build enough stability that they have choices',
      driven_by: 'personal',
    },
    {
      short: 'Figure out what is actually going on before it affects them directly',
      long: 'Matter to the people immediately around them: small scale, real',
      driven_by: 'personal',
    },
  ],
};

export const NPC_PLOT_HOOKS_DATA = {
  welcoming: 'Tells you what they know and seems interested in you.',
  transactional: 'Helps within limits, for something in return.',
  cautious: 'Answers your questions and watches who you talk to next.',
  dismissive: 'Polite, but lets you know that they are busy.',
};

/**
 * STYLE-2 SW-7 (STYLE-RULINGS-2 B10(b)): "How they deal" keyed to the card's OWN traits. Three
 * disposition lines covered 371 of 405 cards on the twelve; the line now reads the disposition AND
 * the card's personality (`npcGenerator.js :: generateReligionType` — the flaw first, then the
 * dominant trait, then the modifier), each trait word mapped to the family of dealing it names. Draw-free:
 * no roll is added or moved; a card whose traits name no family keeps its disposition line above.
 * Every line states only what the disposition and the trait word say; nothing else is presumed.
 */
export const DEALING_TRAIT_FAMILY = Object.freeze({
  honest: 'straight', candid: 'straight', forthright: 'straight', 'plain-dealing': 'straight', principled: 'straight', incorruptible: 'straight', 'fair-minded': 'straight', equitable: 'straight',
  compassionate: 'warm', generous: 'warm', 'warm-hearted': 'warm', hospitable: 'warm', merciful: 'warm', magnanimous: 'warm', 'good-humoured': 'warm', gracious: 'warm', courteous: 'warm', charismatic: 'warm', optimistic: 'warm', humble: 'warm',
  patient: 'careful', methodical: 'careful', prudent: 'careful', 'level-headed': 'careful', temperate: 'careful', diligent: 'careful', conscientious: 'careful', dependable: 'careful', steadfast: 'careful', stalwart: 'careful', tenacious: 'careful', unflappable: 'careful', perfectionist: 'careful',
  clever: 'sharp', astute: 'sharp', discerning: 'sharp', perceptive: 'sharp', intuitive: 'sharp', wise: 'sharp', scholarly: 'sharp', resourceful: 'sharp', diplomatic: 'sharp',
  loyal: 'dutiful', protective: 'dutiful', brave: 'dutiful', pious: 'dutiful', traditionalist: 'dutiful', zealous: 'dutiful',
  greedy: 'price', 'self-serving': 'price', corrupt: 'price', hedonistic: 'price',
  arrogant: 'lofty', vain: 'lofty', imperious: 'lofty', domineering: 'lofty', overbearing: 'lofty', dismissive: 'lofty', proud: 'lofty', theatrical: 'lofty',
  suspicious: 'guarded', paranoid: 'guarded', secretive: 'guarded', cautious: 'guarded', reserved: 'guarded', inscrutable: 'guarded', detached: 'guarded',
  deceitful: 'slippery', manipulative: 'slippery', mendacious: 'slippery', hypocritical: 'slippery',
  cruel: 'hard', callous: 'hard', 'cold-blooded': 'hard', ruthless: 'hard', vindictive: 'hard', vengeful: 'hard', wrathful: 'hard', bitter: 'hard',
  lazy: 'shirking', cowardly: 'shirking', reckless: 'shirking', envious: 'shirking', stubborn: 'shirking', petty: 'shirking', volatile: 'shirking',
  pragmatic: 'dealmaker', ambitious: 'dealmaker', calculating: 'dealmaker', opportunistic: 'dealmaker',
});

/** disposition → trait family → the "How they deal" line (FOR THE OWNER'S VETO; SW-7's record §7). */
export const NPC_DEALING_BY_TRAIT = Object.freeze({
  welcoming: Object.freeze({
    straight: "Answers gladly and tells you plainly what they do not know.",
    warm: 'Finds you a seat first, then asks how they can help.',
    careful: 'Friendly, but thinks before answering.',
    sharp: 'Friendly and quick. Little about you gets past them.',
    dutiful: 'Open about everything except the people they answer for.',
    price: 'Does you small favours, and expects them back.',
    lofty: 'Gracious, and expects to be thanked for it.',
    guarded: 'Friendly, but soon asks where you are staying and who sent you.',
    slippery: 'Tells you what you want to hear. Others hear something else.',
    hard: 'Kind to you for as long as you do not cross them.',
    shirking: 'Promises help easily but is hard to find afterwards.',
    dealmaker: 'Friendly to anyone who may be useful one day.',
  }),
  transactional: Object.freeze({
    straight: 'Names a fair price and keeps to it.',
    warm: 'Strikes a bargain, then gives more than was agreed.',
    careful: 'Wants every term written down before anything changes hands.',
    sharp: 'Bargains well and knows a weak offer at once.',
    dutiful: 'Deals fairly with you, but never against the people they serve.',
    price: 'Asks a price for everything, and a higher one if you seem to need it.',
    lofty: 'Talks down to you while setting the terms.',
    guarded: 'Does business with you and talks about nothing else.',
    slippery: 'Agrees quickly but remembers the terms differently afterwards.',
    hard: 'Holds you to every word of a deal, whatever it costs you.',
    shirking: 'Takes the deal, then does as little as the deal allows.',
    dealmaker: 'Helps where there is something in it for them.',
  }),
  cautious: Object.freeze({
    straight: 'Answers truthfully, but only what you ask.',
    warm: 'Kind, once they know who you are and why you came.',
    careful: 'Checks what you say against what they know before answering.',
    sharp: 'Says little, watches closely, and notices what you leave out.',
    dutiful: 'Asks your business first, for the sake of the people they look after.',
    price: 'Says little until it is clear what you can offer.',
    lofty: 'Wants to know why they should talk to you at all.',
    guarded: 'Says no more than they must, and watches who you go to next.',
    slippery: 'Gives careful answers that leave something out.',
    hard: 'Takes every question as a threat and remembers who asked it.',
    shirking: 'Sends you to someone else whenever they can.',
    dealmaker: 'Holds back until they see what knowing you might get them.',
  }),
  dismissive: Object.freeze({
    straight: 'Tells you bluntly what they think of your request and goes back to work.',
    warm: 'Is busy, but tells you kindly who can help.',
    careful: 'Asks you, politely, to come back when they have time.',
    sharp: 'Listens for a moment, then says that you are wasting their time.',
    dutiful: 'Has no time for strangers while their own people need them.',
    price: 'Turns away from anyone who is not buying.',
    lofty: 'Barely looks up when you speak.',
    guarded: 'Cuts the talk short and gives no reason.',
    slippery: 'Agrees with everything you say, to be rid of you sooner.',
    hard: 'Rude to you, and does not care if you mind.',
    shirking: 'Tells you that it is somebody else\'s job.',
    dealmaker: 'Polite but brief, until you mention something they want.',
  }),
});

/**
 * The card's "How they deal" line: the disposition's line for the first of the card's traits (flaw,
 * dominant, modifier; of several words in one of them the first) that names a family, else the disposition's own line. Pure; no draw.
 * @param {string} disposition
 * @param {{ flaw?: string|null, dominant?: string|null, modifier?: string|null } | null | undefined} personality
 * @returns {string}
 */
export function dealingLineFor(disposition, personality) {
  const byFamily = NPC_DEALING_BY_TRAIT[disposition];
  const base = NPC_PLOT_HOOKS_DATA[disposition] || NPC_PLOT_HOOKS_DATA.transactional;
  if (!byFamily || !personality) return base;
  for (const trait of [personality.flaw, personality.dominant, personality.modifier].flatMap(traitWords)) {
    const family = trait ? DEALING_TRAIT_FAMILY[trait] : null;
    if (family && byFamily[family]) return byFamily[family];
  }
  return base;
}

export const NPC_PRESENTATION_MODES = {
  dangerous_presents_safe: [
    {
      impression:
        'Helpful and well informed. Nothing about them raises concern.',
      disposition: 'welcoming',
      behaviour: 'Tells you things before you ask, and wants you to do well here.',
    },
    {
      impression: 'Friendly. The neighbours speak well of them.',
      disposition: 'welcoming',
      behaviour: 'Knows everyone and introduces newcomers to people.',
    },
    {
      impression: "So warm that you feel safe at once.",
      disposition: 'welcoming',
      behaviour: 'Asks about your journey and remembers the answers.',
    },
  ],
  compromised_presents_professional: [
    {
      impression: 'Quick and correct. Does everything by the rules.',
      disposition: 'transactional',
      behaviour: "Deals with your request quickly and asks nothing that is not their business.",
    },
    {
      impression: 'Reserved with strangers, as you would be in their place.',
      disposition: 'cautious',
      behaviour: 'Asks sensible questions and gives sensible answers.',
    },
    {
      impression:
        'Busy, with a great deal to look after, but hears you out.',
      disposition: 'transactional',
      behaviour: 'Helps with what their post covers and sends you to others for the rest.',
    },
  ],
  significant_presents_ordinary: [
    {
      impression: 'Unremarkable, after years of taking care not to be noticed.',
      disposition: 'transactional',
      behaviour: 'Asks you nothing, and remembers more than they show.',
    },
    {
      impression: 'Looks tired and ordinary, and has more to carry than you would think.',
      disposition: 'transactional',
      behaviour: 'Helpful but easy to overlook.',
    },
    {
      impression: 'A quiet neighbour who seems to have few concerns.',
      disposition: 'welcoming',
      behaviour: "Helps with small practical things.",
    },
  ],
};

// ── Original npcData.js constants (preserved from pre-extraction) ──────────────

// [data-tables-6] A role→goal map that was a byte-identical dead duplicate of
// NPC_FACTION_GOALS (above) was removed here — it had zero importers (only stale
// comment mentions in npcGenerator.js). Deletion is behavior-inert: no consumer,
// so goldens are byte-identical. Disposition: docs/DEAD_CODE_DISPOSITION.md. The
// purged symbol is pinned absent by tests/joins/deadCode.test.js (do not re-name
// it here — the ratchet greps this file for the literal name).

// CONTENT-GT-FINAL (Charge 3) + GS-1 (ODQ §934.101): draw-free variety for the relationship
// archetype prose. The generator draws each tie's line WITHOUT REPLACEMENT per settlement
// (people/ties.js :: drawTies) and passes the drawn index as the third argument;
// the tie stores it as `proseVariant`, so a re-render (refreshRelationshipProjections) keeps the
// same line under new names. With no index (a legacy edge, a seedless caller) the closure falls
// back to the pure fnv hash of the DIRECTED pair key, salted per field. ZERO rng draws either
// way, and the archetype OBJECTS are unchanged (consumers compare them with === and
// Object.entries().find: identity is load-bearing). `size` hands the pool length to the draw. GOALS-1 (GR3 for ties, the chair's ruling of 2026-11-20 10:28 UTC: the head frozen, new pairs reached only past it): an optional fifth argument, the RESERVE (default empty), follows the variants in `lines`; `size` counts both and `head` the variants alone, so a stored index reads `lines[i % lines.length]` and one below `head` reads what it read before; the tie draw reaches a reserve index only past the head (`relationshipArchetypes.js :: createTieProseDraw`). An archetype's desc and tension take reserves of ONE length (one index picks both); the no-index fallback hashes over the variants alone. Every reserve is empty today.
// Index 0 of every pool is the pre-existing canonical closure, verbatim.
// CENSUS-4c (R-C, the table-consumer rule): a variant that presumes a record fact is declared IN
// PLACE as `{ line: closure, needs?, excludes?, crisis? }` (the ledger's 30 rows,
// docs/census/declarations/npcData.STRESS_ECONOMIC_EFFECTS.json); a bare closure declares nothing.
// `closureOf` is the consumer's tolerance (byte-identical: the same closure is called), and `lines`
// hands the declared variants, read-only and in index order, to the tie draw's resolution
// (Appendix B site 19, `relationshipArchetypes.js :: createTieProseDraw`: CENSUS-1d's to wire).
// ⚠ ONE index picks the desc AND the tension line: a refusal of either row refuses the pair.
const closureOf = variant => (typeof variant === 'function' ? variant : variant.line);
/**
 * BAR2-PEOPLE-2 (PP3, the chair's rulings PP3a and PP3b of 2026-11-15, vetoable by the owner): TWO CARDS SHARE A TRADE
 * where they stand for houses of one family (`institution.family`), or share a category that is not the catch-all
 * `other` (two cards whose only common category is `other` share no trade). Pure; a card with neither shares nothing.
 * @param {Record<string, any> | null | undefined} a @param {Record<string, any> | null | undefined} b @returns {boolean}
 */
export const pairSharesTrade = (a, b) => {
  const ia = a?.institution, ib = b?.institution;
  if (ia?.kind === 'house' && ib?.kind === 'house' && ia.family && ia.family === ib.family) return true;
  return typeof a?.category === 'string' && a.category !== 'other' && a.category === b?.category;
};
/**
 * Whether two cards both carry the facts a trade is read from (a category): a card without one (the ledger's stand-ins, a
 * legacy edge) keeps the drawn line, as `endsOf` keeps the drawn order. @param {any} a @param {any} b @returns {boolean}
 */
export const pairTradeKnown = (a, b) => typeof a?.category === 'string' && typeof b?.category === 'string';
/**
 * BAR2-PEOPLE-2 (PP3b): A LINE THAT CLAIMS A PRESENT SHARED TRADE declares it (`sharedTrade: true`) with its `twin`, the
 * same rivalry claiming no shared trade; where the pair shares none (`pairSharesTrade`) the twin is written. THE DRAW IS
 * NOT MOVED: the index, its tension line and every other tie are as drawn; only the description's text takes the twin.
 * @param {any} row @param {any} a @param {any} b
 */
/**
 * BAR3-PEOPLE, the chair's direction (P5) of 2026-11-15 (vetoable by the owner): A VOTE IS CAST ONLY FROM A SEAT. A line that
 * gives a vote declares whose (`votes: 'r'`, the first card the line names; `'both'`, a vote the two cast in one body)
 * with its `twin`, the same beat claiming no vote; where the roster gives that card no seat (no membership of a power) or
 * the two no power in common (`sharedPower.js :: sharesPower`, the one home), the twin is written. THE DRAW IS NOT MOVED:
 * the index, its tension line and every other tie are as drawn; only the text takes the twin. A card without memberships
 * (a ledger's stand-in, a legacy edge) keeps the drawn line.
 * @param {any} row @param {any} a @param {any} b @returns {boolean}
 */
const voteUnheld = (row, a, b) => {
  if (!Array.isArray(a?.memberships) || !Array.isArray(b?.memberships)) return false;
  const casts = votersOf(row, a, b); if (casts.some((c) => outOfSight(c) || c.castsVote === false)) return true; // a gang holds no seat a vote is cast from; `castsVote`: domain/people/linesThatFit.js
  return row.votes === 'both' ? !sharesPower(a, b) : !sharesPower(casts[0], casts[0]);
};
const closureFor = (row, a, b) => (row && typeof row === 'object' && typeof row.twin === 'function'
  && (tieAskRefused(row, a, b) || (row.votes && voteUnheld(row, a, b))
    || (row.sharedPlace && pairSharesPlaceOf(null, [a, b]) !== true)) ? row.twin : closureOf(row)); // PD1: no place to pass, the twin
const pairProse = (salt, variants, order = null, debt = false, reserve = []) => ((lines, endsFor) => Object.assign((r, s, variant, force) => {
  // the two in the order the line names them (`pairEnds`, at the file's end): the stored direction (TAIL-TIES-2, T6),
  const ends = endsFor(r, s, variant); // the kind's own order (`endsOf`), the pair's one debt (BAR3-PEOPLE-2, C35097)
  // NAMES-1 (the seventh chair's ruling CN2 of 2026-11-20): a card's later mention in one sentence is a pronoun, its
  // surname, its role or its given name, never its full name twice (data/people/personMention.js :: secondMentions)
  const said = closureFor(isTieIndex(variant) ? lines[tieIndexOf(variant) % lines.length]
    : pickVariant(variants, `${r?.name ?? ''}>${s?.name ?? ''}::${salt}`), ends[0], ends[1])(...ends, force || TIE_FORCE_WORDS);
  return secondMentions(said, ends);
}, { size: lines.length, head: variants.length, lines, ends: endsFor }))(Object.freeze([...variants, ...reserve]), pairEnds(order, debt)); // F1: the force words, garrison's by default (`defenseFacts.js :: forceWordsOf`)
const TIE_FORCE_WORDS = Object.freeze({ body: 'garrison', members: 'soldiers', member: 'soldier' });
/** A drawn tie index is a non-negative integer; anything else takes the pair-hash fallback. */
const isTieIndex = variant => Number.isInteger(variant) && variant >= 0;
/**
 * TAIL-TIES-2, the chair's rulings (T2) and (T6) of 2026-11-14/15 (vetoable by the owner): THE PAIR'S DIRECTION HAS ONE
 * HOME, ITS FIRST TIE. Two cards of one town can each draw a tie to the other of the same kind (A's to B, B's to A: 102
 * such second ties on the 720 census towns, 21 of them a mentor's); every line of a kind gives its two ends a part (the
 * teacher and the student, the lender and the debtor), so the second tie, written in its own drawn order, said the
 * first one backwards ("A learned the work at B's side" beside "B learned the work at A's side"). The second tie is
 * written in the FIRST tie's order (`relationshipArchetypes.js :: createTieProseDraw`), and the order is stored with its
 * index on the tie: a variant of `REVERSED_TIE` or more is the index `variant - REVERSED_TIE` written with the two
 * cards exchanged, so a re-render (`refreshRelationshipProjections`, which hands the cards in the tie's own order)
 * writes the same sentence. The index, the draw and the tie are unchanged; no other tie's prose moves.
 */
export const REVERSED_TIE = 1 << 16;
/** The line index a stored tie variant names (an exchanged tie's index is its variant less `REVERSED_TIE`). @param {number} variant */
export const tieIndexOf = variant => (isReversedTie(variant) ? variant - REVERSED_TIE : variant);
/** @param {unknown} variant @returns {boolean} the stored variant writes the tie with its two cards exchanged */
const isReversedTie = variant => isTieIndex(variant) && /** @type {number} */ (variant) >= REVERSED_TIE;
/**
 * W5 HIS (the chair's ruling of 2026-11-08, a logic cure): the tie is DIRECTED (people/ties.js :: drawTies), so
 * `r` is the `from` card and `s` the `to` card whatever their categories. Every line of a CATEGORY-KEYED kind
 * gives each end a part (the merchant's books, the crew's money, the pulpit, the soldiers) in the kind's own
 * order, so `pairProse` hands its lines the two cards in that order (its third argument), read from the cards'
 * categories; it swaps only when BOTH cards say so, and a card without a category (the ledger's stand-ins, a
 * legacy edge) keeps the drawn order. The draw (the index, the pair-hash fallback) still keys on the drawn pair.
 * The one orientation in the estate: no other site orients a tie of its own.
 */
const endsOf = (r, s, first, second) => (r?.category === second && s?.category === first ? [s, r] : [r, s]);

// TAIL-TIES, the chair's rulings (T1) and (T5) of 2026-11-14 (vetoable by the owner): A LINE ABOUT THE COUNCIL NEEDS A BODY
// OF MORE THAN ONE. Every line below that names the council (its session, its committee, a seat or a camp on it, "the
// council has asked") declares `needs: ['ruling body']` (`domain/facts/rulingBody.js`); a refused index resolves within
// the draw's own pool. TAIL-TIES-2, the chair's ruling (T6) of 2026-11-15: so does every line about A VOTE (a vote cast,
// needed, won or controlled; a majority): one ruler holds no vote; a refused index resolves within the same pool.
export const STRESS_ECONOMIC_EFFECTS = {
  econ_crim_blur: {
    label: 'Commercial Complicity',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${s.name} gets ${r.name}'s goods into markets the law keeps closed, and ${s.name} trades under ${r.name}'s honest name.`, colour: true },
      { line: (r, s) =>
        `${s.name} keeps certain sales out of ${r.name}'s account books, which has made both of them richer.`, colour: true },
      { line: (r, s) =>
        `${s.name} pays ${r.name} for the use of a respectable name, so that no inspector looks at ${s.name}'s goods.`, colour: true },
      { line: (r, s) =>
        `${r.name} signs the import papers. What is really in the crates is up to ${s.name}. The customs house sees only one of the two inventories.`, excludes: ['crisis: under_siege'] }, // BAR3-PEOPLE (P1): nothing moves by road or through customs under a siege (a declared line is no colour line: R-AO)
      { line: (r, s) =>
        `${s.name} buys ${r.name}'s stock at full price and sells it through stalls that pay no market dues. They call it a partnership.`, needs: ["market"] },
      { line: (r, s) =>
        `A third of what ${r.name}'s shop takes belongs to ${s.name}.`, colour: true },
      { line: (r, s) =>
        `${r.name} vouches for ${s.name}'s people at the guild hall. In return, ${s.name}'s people keep ${r.name}'s carts moving on roads where other carts are stopped.`, excludes: ['crisis: under_siege'] }, // BAR3-PEOPLE (P1): nothing moves by road or through customs under a siege (a declared line is no colour line: R-AO)
      { line: (r, s) =>
        `${r.name} holds the licence and ${s.name} supplies the goods. They share the profit on the first of every month.`, colour: true },
    ], ['economy', 'criminal']),
    tension: pairProse('t', [
      { line: (r, s) => `Nobody could look into ${r.name}'s dealings without finding ${s.name}'s.`, colour: true },
      { line: (r, s) => `A clerk has begun checking ${r.name}'s ledgers against each other. ${r.name} and ${s.name} do not know yet what to do about it.`, colour: true },
      { line: (r, s) => `${r.name} keeps saying that the next profitable season will be the last.`, excludes: ['crisis: under_siege'] }, // BAR3-PEOPLE (P1): nothing moves by road or through customs under a siege (a declared line is no colour line: R-AO)
      { line: (r, s) =>
        `${r.name} has not yet answered ${s.name}, who wants to move a larger cargo through ${r.name}'s warehouse next month.`, colour: true },
      (r, s) =>
        `A customs officer who asked ${r.name} for the names of every supplier has noticed that ${s.name}'s is missing.`,
      { line: (r, s) =>
        `${s.name} thinks ${r.name} means to leave, now that the guild debts that tied them together are being paid off.`, colour: true },
      { line: (r, s) =>
        `${s.name} has been seen at ${r.name}'s door in daylight.`, colour: true },
      { line: (r, s) => `${r.name}'s eldest has found the second ledger and asked what ${s.name}'s initials mean.`, colour: true },
    ], ['economy', 'criminal']),
    type: 'patron_client',
  },
  econ_crim_exploitation: {
    label: 'Protection Arrangement',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${s.name}'s people charge ${r.name} for protection. ${r.name} pays because not paying would be worse.`, colour: true },
      { line: (r, s) =>
        `Every month ${r.name} pays ${s.name} for protection against dangers that come from ${s.name}.`, colour: true },
      { line: (r, s) =>
        `${s.name} takes a fee from ${r.name} for keeping ${s.name}'s people away. ${r.name} pays it on the day.`, colour: true },
      { line: (r, s) =>
        `${r.name} pays ${s.name} a tenth of every sale. The one season ${r.name} paid late, a storehouse burned.`, colour: true },
      { line: (r, s) =>
        `${s.name}'s collectors call on ${r.name} on the same day each month and leave with a sealed purse.`, colour: true },
      { line: (r, s) =>
        `${r.name} never asked for protection but owes ${s.name} for it all the same.`, colour: true },
      { line: (r, s) =>
        `${r.name}'s customers do not know that they are paying ${s.name}'s fee.`, colour: true },
      { line: (r, s) =>
        `${r.name} is the only one on the row who has never been robbed. ${s.name} reminds ${r.name} of it when the fee is due.`, colour: true },
    ], ['economy', 'criminal']),
    tension: pairProse('t', [
      { line: (r, s) => `${r.name} has secretly begun to write down every payment.`, colour: true },
      { line: (r, s) => `The fee went up this quarter without a word to ${r.name}.`, colour: true },
      { line: (r, s) => `A rival crew has offered ${r.name} a better rate, which would mean war with ${s.name}.`, colour: true },
      { line: (r, s) => `${r.name} has hired two guards, and ${s.name} has asked politely what they are for.`, colour: true },
      { line: (r, s) =>
        `${s.name} wants a cut of ${r.name}'s new venture before it has even opened.`, colour: true },
      { line: (r, s) =>
        `This month's payment is three days late. ${s.name} has not sent anyone to ${r.name} yet.`, colour: true },
      { line: (r, s) =>
        `${r.name} has written to the magistrate about ${s.name}'s collectors, but ${r.name} has not sent the letter.`, needs: ["court"] }, // BAR6-PEOPLE (LAW 5 widened, office): a magistrate sits only where a court does
      { line: (r, s) =>
        `Nobody has yet told ${s.name} that ${s.name}'s collector was found drunk with ${r.name}'s purse.`, colour: true },
    ], ['economy', 'criminal']),
    type: 'debtor_creditor',
  },
  mil_crim_corruption: {
    label: 'Corrupt Arrangement',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${s.name} pays ${r.name} regularly to be told where ${r.name}'s people will be, and when.`, colour: true },
      { line: (r, s) =>
        `${r.name} lets ${s.name} know where ${r.name}'s people will be, and where they will not. In public the two only nod.`, colour: true },
      { line: (r, s) =>
        `${s.name} pays in silver so that ${r.name}'s people are never where ${s.name}'s crew is working.`, colour: true },
      { line: (r, s) =>
        `${r.name} takes ${s.name}'s silver every quarter day and looks the other way when ${s.name}'s people pass.`, colour: true },
      { line: (r, s) =>
        `For three years nobody who answers to ${r.name} has troubled ${s.name}'s people.`, colour: true },
      { line: (r, s) =>
        `${r.name} warns ${s.name} before ${r.name}'s people are sent out, and sends them after the competitors ${s.name} names. The watch makes a good many arrests that way.`, needs: ["watch"] },
      { line: (r, s) =>
        `Whenever ${r.name} needs results, ${s.name} names someone to arrest. The rest of the time ${r.name} leaves ${s.name}'s crew alone.`, colour: true },
      { line: (r, s) =>
        `${s.name} pays ${r.name} to choose where ${r.name}'s people go. The streets ${s.name} uses are very quiet.`, colour: true },
    ], ['military', 'criminal']),
    tension: pairProse('t', [
      { line: (r, s) =>
        `Someone with a hold over ${r.name} has started asking why ${s.name}'s people never meet any trouble. ${r.name} or ${s.name} will have to do something about it.`, colour: true },
      { line: (r, s) => `An honest newcomer has joined ${r.name}'s people.`, colour: true },
      { line: (r, s) => `${s.name}'s payments to ${r.name} have started arriving late.`, colour: true },
      { line: (r, s) =>
        `${r.name} has risen in standing this year and wants more for keeping quiet. ${s.name} will not pay ${r.name} more.`, colour: true },
      { line: (r, s) =>
        `A runner who knows both ${s.name} and ${r.name} by name was caught by people neither of them commands.`, colour: true },
      { line: (r, s) =>
        `${s.name} has asked ${r.name} to forget something that three other people have already seen.`, colour: true },
      { line: (r, s) =>
        `With the last payment to ${r.name}, ${s.name} sent the name of someone ${s.name} wants dealt with.`, colour: true },
      { line: (r, s) =>
        `Someone is working out whether ${r.name} spends more than ${r.name} earns, and ${s.name} is watching how it goes.`, colour: true },
    ], ['military', 'criminal']),
    type: 'ally',
  },
  mil_crim_suppression: {
    label: 'Active Suppression',
    desc: pairProse('d', [
      { line: (r, s) => `${r.name} and ${s.name} are each set on ruining the other.`, colour: true },
      { line: (r, s) => `${r.name}'s file on ${s.name} grows every week. ${s.name} already knows all there is to know about ${r.name}.`, colour: true },
      { line: (r, s) => `The feud between ${r.name} and ${s.name} is fought with informants, threats and old favours. Neither of them can win it.`, colour: true },
      { line: (r, s) => `${r.name} has driven ${s.name}'s people out of three houses this year. ${s.name} has opened four.`, colour: true },
      { line: (r, s) =>
        `${r.name} wants ${s.name} in a cell and has said so before the council. ${s.name} has answered by paying two of ${r.name}'s informants.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
      { line: (r, s) =>
        `${r.name}'s people know which taverns ${s.name} uses. ${s.name}'s people know the habits of everyone under ${r.name}.`, needs: ["institution: tavern"] },
      { line: (r, s) =>
        `${r.name} and ${s.name} are open enemies. Every move ${r.name} makes against ${s.name} costs ${s.name} money. ${r.name} loses standing every month ${s.name} survives.`, colour: true },
      { line: (r, s) =>
        `For two winters ${r.name} has been driving ${s.name}'s people out street by street, but ${s.name} is always one street ahead.`, colour: true },
    ], ['military', 'criminal']),
    tension: pairProse('t', [
      { line: (r, s) => `${s.name} has a hold over someone close to ${r.name} but has not used it yet.`, colour: true },
      { line: (r, s) => `Nobody knows why ${r.name} does not end it, when one blow would do.`, colour: true },
      { line: (r, s) => `${r.name} knows that someone among ${r.name}'s people reports to ${s.name}, but not who.`, colour: true },
      { line: (r, s) =>
        `${r.name} has a witness willing to name ${s.name} before a magistrate. ${s.name} knows where the witness lives.`, needs: ["court sits"] }, // BAR6-PEOPLE (LAW 5 widened, office): a magistrate sits only where a court does; FAULTS-WATCH FR25 (b): `court sits`, as it reads at the draw
      { line: (r, s) =>
        `${s.name} has offered ${r.name} a truce and a purse. ${r.name} has not answered, which ${s.name} counts as progress.`, colour: true },
      { line: (r, s) =>
        `Nobody has seen ${r.name}'s best informant inside ${s.name}'s crew for nine days.`, colour: true },
      { line: (r, s) =>
        `${s.name} has brought a claim against ${r.name} for what ${r.name}'s people did last month. The case comes before the council this season.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"] }, // BAR5-THINGS (LAW 4 "the notary"): the claim names no advocate, which no legal house may keep; the council hears it
      { line: (r, s) =>
        `${r.name} has been told, by someone ${r.name} cannot refuse, to leave ${s.name} alone.`, colour: true },
    ], ['military', 'criminal']),
    type: 'enemy',
  },
  econ_mil_contract: {
    label: 'Security Contract',
    desc: pairProse('d', [
      (r, s) =>
        `${r.name} has paid ${s.name}'s fighters to guard ${r.name}'s goods, and nobody else's, for so long that nobody asks about it any more.`,
      { line: (r, s) =>
        `${r.name} pays ${s.name}'s people well. In return certain cargoes are never inspected.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} shake hands on their contract once a year. What it covers has never been written down.`, colour: true },
      { line: (r, s) =>
        `${s.name}'s people guard ${r.name}'s goods and wagons for a fixed fee each season. ${r.name} pays on time and asks for nothing in writing.`, colour: true },
      { line: (r, s) =>
        `${s.name} has no larger client than ${r.name}. Without ${s.name}'s people nothing of ${r.name}'s would be safe.`, colour: true },
      { line: (r, s) =>
        `${s.name}'s people wear ${r.name}'s colours and take ${r.name}'s orders without question. No magistrate has a say over them.`, colour: true },
      { line: (r, s) =>
        `${r.name} began paying ${s.name}'s people after the last caravan was lost. No caravan has been lost since, and ${s.name}'s fee has doubled.`, excludes: ['crisis: under_siege'] }, // BAR5-THINGS (LAW 5): caravans that still run are a siege's to deny
      { line: (r, s) =>
        `${s.name} obeys whoever pays, and that is ${r.name}. Everyone in the settlement knows which way ${s.name}'s people would march.`, colour: true },
    ], ['economy', 'military']),
    tension: pairProse('t', [
      { line: (r, s) =>
        `The contract is up for renewal, but a competitor has approached ${s.name} without ${r.name} knowing.`, colour: true },
      { line: (r, s) => `${r.name} would rather ${s.name}'s people stopped asking what exactly they are guarding.`, colour: true },
      { line: (r, s) => `The last shipment was short, and ${r.name} and ${s.name} each blame the other.`, colour: true },
      { line: (r, s) =>
        `Since ${r.name} cut ${s.name}'s fee by a fifth, ${s.name}'s people have grown careless with the wagons.`, colour: true },
      { line: (r, s) => `${s.name} takes silver from someone besides ${r.name}. ${r.name} has found out who.`, colour: true },
      { line: (r, s) =>
        `One of ${s.name}'s people was killed protecting ${r.name}'s cargo. ${s.name} wants compensation the contract does not mention.`, colour: true },
      { line: (r, s) =>
        `The council wants ${s.name}'s people to answer to it alone, which would leave ${r.name}'s contract worthless.`, needs: ["watch","ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
      { line: (r, s) => `${r.name} has asked ${s.name} to escort a cargo with no manifest. ${s.name} has named a price.`, colour: true },
    ], ['economy', 'military']),
    type: 'patron_client',
  },
  rel_mil_crusader: {
    label: 'Sacred Commission',
    desc: pairProse('d', [
      { line: (r, s) =>
        `Whoever speaks against ${r.name}'s sermons has ${s.name} to answer to.`, colour: true },
      { line: (r, s, f) =>
        `What ${r.name} preaches on the holy day, ${s.name}'s ${f.body} enforces in the street that week.`, colour: true },
      { line: (r, s, f) =>
        `${r.name} blesses whatever ${s.name}'s ${f.body} does, and nobody dares ask who gives the orders.`, colour: true },
      { line: (r, s, f) =>
        `${r.name} preaches the cause. The shrine pays for the swords of ${s.name}'s ${f.body}.`, needs: ["institution: temple"] },
      { line: (r, s, f) =>
        `${s.name}'s ${f.members} take their oaths before ${r.name}'s altar. ${r.name}'s faithful obey ${s.name} without question.`, colour: true },
      { line: (r, s) =>
        `${r.name} names the settlement's enemies from the pulpit, and ${s.name} rides against them within the week.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} meet after every service to agree the week's orders.`, colour: true },
      { line: (r, s) =>
        `${s.name} carries ${r.name}'s banner on every patrol. To ${s.name} disobedience is heresy, and ${s.name} has it punished.`, colour: true },
    ], ['religious', 'military']),
    tension: pairProse('t', [
      { line: (r, s) => `${r.name} and ${s.name} disagree about how far to go, and neither will put it in writing.`, colour: true },
      { line: (r, s) => `A penitent has come to ${r.name} because of an order of ${s.name}'s that goes against doctrine.`, colour: true },
      { line: (r, s) => `${s.name} has noticed that the crowd that obeys them both has found its strength.`, colour: true },
      { line: (r, s, f) =>
        `${r.name} has declared a holy day on which no ${f.member} may bear arms. ${s.name} has a patrol that day.`, colour: true },
      { line: (r, s) =>
        `${s.name}'s people have started praying at a different shrine. ${r.name} counts the empty places at every service.`, needs: ["institution: temple"] },
      { line: (r, s) =>
        `${r.name} wants an armed march against a rival sect. ${s.name} has counted the cost in men and wants to wait a year.`, colour: true },
      (r, s, f) =>
        `A ${f.member} under ${s.name} stands accused of sacrilege. ${r.name} demands a trial by the faith, ${s.name} a court-martial.`,
      { line: (r, s) => `${s.name} has started giving orders in the name of the faith without consulting ${r.name}.`, colour: true },
    ], ['religious', 'military']),
    type: 'ally',
  },
  rel_crim_fraud: {
    label: 'Institutional Cover',
    desc: pairProse('d', [
      { line: (r, s) =>
        `Behind ${r.name}'s good name ${s.name}'s crew has a room to meet in and a way to explain its money.`, colour: true },
      { line: (r, s) =>
        `${s.name}'s money goes into ${r.name}'s alms box and comes out clean, since nobody checks ${r.name}'s accounts.`, colour: true },
      { line: (r, s) =>
        `The faithful who give to ${r.name} do not know that ${s.name}'s money is among theirs.`, colour: true },
      { line: (r, s) =>
        `${s.name}'s crew meets in the crypt beneath ${r.name}'s shrine after evening prayers. ${r.name} keeps the only key.`, needs: ["institution: temple"] },
      { line: (r, s) =>
        `${r.name} enters ${s.name}'s payments as gifts from a pious donor whom nobody has ever seen at a service.`, colour: true },
      { line: (r, s) =>
        `${s.name} pays for ${r.name}'s alms, and ${r.name} vouches for ${s.name} to anyone who asks.`, colour: true },
      { line: (r, s) =>
        `${s.name}'s couriers collect their parcels from the back door of the soup kitchen that ${r.name}'s charity runs.`, colour: true },
      { line: (r, s) =>
        `${r.name} hears ${s.name}'s confession each week, and also keeps ${s.name}'s accounts.`, colour: true },
    ], ['religious', 'criminal']),
    tension: pairProse('t', [
      { line: (r, s) => `${s.name} has no patience with ${r.name}'s troubled conscience.`, colour: true },
      { line: (r, s) => `A visiting cleric has asked to audit the shrine's books. ${s.name} has offered to handle it.`, needs: ["institution: temple"] },
      { line: (r, s) => `${r.name} has started keeping a second set of records, with the truth in it.`, colour: true },
      { line: (r, s) =>
        `A member of ${r.name}'s congregation saw ${s.name}'s people carrying crates out of the shrine at night, and has asked ${r.name} about it twice.`, needs: ["institution: temple"] },
      { line: (r, s) =>
        `${s.name} wants to store weapons beneath ${r.name}'s altar. ${r.name} has refused once and been asked again.`, colour: true },
      { line: (r, s) =>
        `${r.name}'s superior is coming to inspect the shrine's accounts. ${s.name}'s gifts make up half the income.`, needs: ["institution: temple"] },
      { line: (r, s) => `${r.name} preached a sermon on theft last week. ${s.name} took it personally.`, colour: true },
      { line: (r, s) =>
        `${s.name} has asked ${r.name} to marry two of the crew under false names. ${r.name} has not set a date.`, colour: true },
    ], ['religious', 'criminal']),
    type: 'ally',
  },
  mag_crim_market: {
    label: 'Arcane Supplier',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${r.name} supplies ${s.name}'s people with reagents, false papers and the odd forgery only a trained hand could make.`, colour: true },
      { line: (r, s) =>
        `${s.name}'s people come to ${r.name} when they need a seal copied or a document aged by thirty years.`, colour: true },
      { line: (r, s) =>
        `${r.name} does small workings for ${s.name} that are in no guild register.`, colour: true },
      { line: (r, s) =>
        `${r.name} brews what ${s.name} sells: sleeping draughts, truth-tinctures, and inks that vanish after a day.`, colour: true },
      { line: (r, s) =>
        `${s.name} brings ${r.name} work and pays for it, and ${r.name} never asks who it is for.`, colour: true },
      { line: (r, s) => `Only ${s.name}'s couriers use the back door of ${r.name}'s workshop.`, colour: true },
      { line: (r, s) =>
        `${r.name} sells ${s.name}'s people wards against detection, for far more than the guild would ask.`, needs: ["guild"] },
      { line: (r, s) =>
        `${s.name} pays ${r.name} a retainer to be ready at any hour. Twice this year, ${r.name} has been called out before dawn.`, colour: true },
    ], ['magic', 'criminal']),
    tension: pairProse('t', [
      { line: (r, s) =>
        `${r.name} is thinking of stopping, because the last commission left traces that someone could find.`, colour: true },
      { line: (r, s) => `${s.name} has begun asking for workings that could not be done without witnesses. ${r.name} has not said no yet.`, colour: true },
      { line: (r, s) => `Another practitioner has recognized ${r.name}'s hand in what was left behind.`, colour: true },
      { line: (r, s) =>
        `${s.name} has heard that ${r.name}'s apprentice is asking where the night commissions go.`, colour: true },
      { line: (r, s) => `${s.name} owes ${r.name} for three months of work and has offered information instead of coin.`, colour: true },
      { line: (r, s) =>
        `A ward ${r.name} made for ${s.name} failed during a robbery. ${s.name} blames ${r.name} for it.`, colour: true },
      { line: (r, s) =>
        `The guild wants ${r.name} to explain where the missing components have gone. They went into ${s.name}'s orders.`, needs: ["guild"] },
      { line: (r, s) =>
        `${r.name} has been offered a guild post that requires a clean record. ${s.name} has a list of everything ${r.name} has made.`, needs: ["guild"] },
    ], ['magic', 'criminal']),
    type: 'patron_client',
  },
  gov_econ_dependence: {
    label: 'Financial Dependence',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${r.name} pays for the common works with money borrowed from ${s.name}. ${r.name} cannot cross ${s.name}, and ${s.name} makes sure ${r.name} remembers it.`, colour: true, asks: 'purse', twin: (r, s) => `${r.name} pays old bills with money borrowed from ${s.name}. ${r.name} cannot cross ${s.name}, and ${s.name} makes sure ${r.name} remembers it.` },
      { line: (r, s) =>
        `${s.name} holds the debts ${r.name} has run up, so ${s.name} decides what ${r.name} can afford to do.`, colour: true },
      { line: (r, s) =>
        `${s.name} works out the cost of every civic project before ${r.name} announces it.`, colour: true, asks: 'purse' },
      { line: (r, s) =>
        `${r.name}'s treasury borrowed from ${s.name} to cover a bad harvest and has never cleared the debt. The interest is paid before the wages.`, colour: true, asks: 'purse' }, // BAR6-PEOPLE (10d-purse, C66113): no YEARLY borrowing, which the economy desk's yearly surplus denies; the old debt stands
      { line: (r, s) =>
        `${s.name} holds the tax rolls as security for the settlement's loans, and ${s.name}'s clerks count every levy ${r.name} raises.`, colour: true, asks: 'purse' },
      { line: (r, s) =>
        `${r.name} owes ${s.name} more than the settlement collects in two years of taxes. ${s.name} is paid first, every quarter.`, colour: true, asks: 'purse', twin: (r, s) => `${r.name} owes ${s.name} more than ${r.name} earns in two years. ${s.name} is paid before anyone else.` },
      { line: (r, s) =>
        `The council meets in ${r.name}'s chamber, but the money is ${s.name}'s. ${r.name} decides nothing that ${s.name} has not agreed to.`, needs: ["institution: bank","ruling body"], excludes: ["ruler: lord","ruler: occupier"], asks: 'purse', votes: 'r' }, // COHERENCE-POWERS-2: no counting-house where the town has no bank
      { line: (r, s) => `${r.name} holds office on ${s.name}'s credit. Every new loan comes with one more condition.`, colour: true, asks: 'purse', twin: (r, s) => `${r.name} lives on ${s.name}'s credit. Every new loan comes with one more condition.` }, // BAR4-PEOPLE (C37293, WEAK): the government's card holds an office, not always the seat (20 of 21 printings on the 720)
    ], ['government', 'economy']),
    tension: pairProse('t', [
      { line: (r, s) => `${s.name} has heard that ${r.name} is talking to another creditor.`, colour: true },
      { line: (r, s) => `${s.name} has already written out new terms, since the treasury cannot pay the interest due at midsummer.`, colour: true, asks: 'purse', twin: (r, s) => `${s.name} has already written out new terms, since ${r.name} cannot pay the interest due at midsummer.` },
      { line: (r, s) => `Some on the council want to refuse to pay the debt at all. ${r.name} no longer argues with them.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], asks: 'purse', votes: 'r' },
      { line: (r, s) =>
        `${s.name} has asked for a seat on the council as a condition of the next loan. ${r.name} has three weeks to answer.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier","seat held"], asks: 'purse', votes: 'r' }, // BAR6-PEOPLE (10d-seat, C66115): never a seat its asker holds
      { line: (r, s) =>
        `${r.name} has proposed a new tax to clear the debt. ${s.name}'s friends on the council will vote against it.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], asks: 'purse', votes: 's' },
      { line: (r, s) =>
        `${s.name} is calling in a third of the debt at once. ${r.name} has until the next quarter day to find it.`, colour: true },
      { line: (r, s) =>
        `${r.name} has started borrowing small sums from ${s.name}'s rivals. ${s.name}'s clerks have seen the receipts.`, colour: true },
      { line: (r, s) =>
        `${r.name} has a granary to fill before winter, but ${s.name} has refused credit for the grain.`, needs: ["institution: granary"], asks: 'purse', twin: (r, s) => `${r.name} has a roof to mend before winter, but ${s.name} has refused the money for it.` },
    ], ['government', 'economy']),
    type: 'debtor_creditor',
  },
  gov_mil_friction: {
    label: 'Jurisdictional Tension',
    desc: pairProse('d', [
      { line: (r, s) =>
        `For years ${r.name} and ${s.name} have argued over where ${r.name}'s authority stops and ${s.name}'s orders begin.`, colour: true },
      { line: (r, s) =>
        `${s.name} takes ${r.name}'s orders as advice, and ${r.name} has called ${s.name} disobedient for it.`, colour: true },
      { line: (r, s) =>
        `The line between ${r.name}'s authority and ${s.name}'s has been redrawn four times, and each of them keeps to the one they like.`, colour: true },
      { line: (r, s, f) =>
        `${r.name} pays the ${f.body}, but ${s.name} gives the orders.`, colour: true },
      { line: (r, s) =>
        `${s.name} is supposed to report to ${r.name} but has left three of ${r.name}'s letters unanswered.`, colour: true },
      { line: (r, s) =>
        `${r.name} wants the watch under civil command, which ${s.name} will not have. The council is not welcome in the barracks.`, needs: ["watch","garrison","ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
      { line: (r, s) =>
        `${r.name} sets a curfew, and ${s.name} enforces it or not. They have not agreed on one in a year.`, colour: true },
      { line: (r, s) =>
        `${s.name} answers ${r.name}'s summons late and leaves early. ${r.name} has begun to put them in writing.`, colour: true },
    ], ['government', 'military']),
    tension: pairProse('t', [
      { line: (r, s) => `${r.name} and ${s.name} are both preparing for the open quarrel that is bound to come.`, colour: true },
      { line: (r, s) => `The same prisoner is claimed by ${r.name} and by ${s.name}, so nobody has signed the papers.`, colour: true },
      (r, s) => `${s.name} has begun drilling in the square without asking, so ${r.name} has written to the capital.`,
      { line: (r, s, f) =>
        `${r.name} has cut the ${f.body}'s pay to fund the market repairs. ${s.name} has told the ${f.members} who signed the order.`, needs: ["market"] },
      { line: (r, s) =>
        `${s.name} arrested a councillor's son without ${r.name}'s warrant. ${r.name} has demanded his release by tomorrow.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
      { line: (r, s) =>
        `${r.name} has asked the capital to replace ${s.name}, and ${s.name} wants it to dissolve ${r.name}'s council.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 'r' },
      { line: (r, s) =>
        `${r.name} and ${s.name} have issued opposite orders for the riot expected on the next market day.`, needs: ["market"] },
      { line: (r, s, f) =>
        `${s.name} has begun collecting a road toll for the ${f.body}. ${r.name} calls it theft from the treasury.`, colour: true },
    ], ['government', 'military']),
    type: 'political',
  },
  peer_rivalry: {
    label: 'Professional Rivalry',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${r.name} and ${s.name} compete hard for the same thing without hating each other.`, colour: true },
      { line: (r, s) =>
        `Only ${r.name} or ${s.name} can come out ahead. They stay polite about it.`, colour: true },
      { line: (r, s) =>
        `Whatever favour ${r.name} wins here, ${s.name} has matched within the season.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} bid for the same contracts, and each keeps count of what the other wins.`, colour: true, sharedTrade: true, asks: 'custom', // BAR2-PEOPLE-2 (PP3b): a present shared trade; its twin where the pair shares none
        twin: (r, s) => `${r.name} and ${s.name} want the same things from the same people. Each keeps count of what the other gets.` },
      { line: (r, s) =>
        `${r.name} and ${s.name} trained together and have competed ever since.`, colour: true, asks: 'training',
        twin: (r, s) => `${r.name} and ${s.name} have each been told that the other is the better of the two.` },
      { line: (r, s) =>
        `${r.name} wants ${s.name}'s position, and ${s.name} would like ${r.name}'s good name.`, colour: true, asks: 'post of the second',
        twin: (r, s) => `${r.name} envies ${s.name}'s friends, and ${s.name} would like ${r.name}'s good name.` },
      { line: (r, s) =>
        `Every client ${r.name} wins is one that ${s.name} has lost. They keep a polite distance.`, colour: true, sharedTrade: true, asks: 'custom', // BAR2-PEOPLE-2 (PP3b)
        twin: (r, s) => `Every friend ${r.name} wins is one that ${s.name} has lost. They keep a polite distance.` },
      { line: (r, s) =>
        `All year ${r.name} and ${s.name} have been after the same patron's favour.`, colour: true },
    ], null, false, [ // GOALS-1 (GR3 for ties): the reserve, reached only past the head
      { line: (r, s) =>
        `Being rivals has made both ${r.name} and ${s.name} better, though neither would tell the other.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} were friends before they were rivals, and sometimes still are.`, colour: true },
    ]),
    tension: pairProse('t', [
      { line: (r, s) => `A decision next season will favour either ${r.name} or ${s.name}.`, colour: true },
      { line: (r, s) => `A patron they share means to keep only one of them, ${r.name} or ${s.name}.`, colour: true },
      { line: (r, s) => `${s.name} is thinking of breaking an unwritten rule between them, as ${r.name} already has.`, colour: true },
      { line: (r, s) => `${r.name} has hired away ${s.name}'s best assistant. ${s.name} has said nothing about it, to anyone.`, colour: true },
      { line: (r, s) => `Only ${r.name} or ${s.name} can fill the post that opens at midsummer.`, colour: true, asks: 'post of either',
        twin: (r, s) => `At midsummer something they both want will go to ${r.name} or to ${s.name}.` },
      { line: (r, s) =>
        `${s.name} has been telling clients that ${r.name}'s work is slipping. Two of the clients have repeated it to ${r.name}.`, colour: true, asks: 'custom of both',
        twin: (r, s) => `${s.name} has been telling people that ${r.name} cannot be relied on. Two of them have repeated it to ${r.name}.` },
      { line: (r, s) =>
        `${r.name} and ${s.name} will both put a plan before the next council session, which can take only one.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 'both', twin: (r, s) => `${r.name} and ${s.name} will both ask for the same thing this season, and only one of them can have it.` },
      { line: (r, s) => `${r.name} has learned who cast the single vote that settled the last question in ${s.name}'s favour.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 's', twin: (r, s) => `${r.name} has learned who settled the last question in ${s.name}'s favour.` },
    ], null, false, [ // GOALS-1 (GR3 for ties): the reserve, reached only past the head
      { line: (r, s) =>
        `${r.name} starts work earlier now that ${s.name} has come out ahead three times running.`, colour: true },
      { line: (r, s) =>
        `${r.name} has not yet found a way to ask for ${s.name}'s help with something that has nothing to do with their rivalry.`, colour: true },
    ]),
    type: 'rival',
  },
  mentor_legacy: {
    label: 'Mentor and Successor',
    desc: pairProse('d', [
      { line: (r, s) => `${r.name} made ${s.name}'s career, and ${s.name} rarely says so.`, colour: true },
      { line: (r, s) =>
        `${s.name} rose with ${r.name}'s help but has kept others from climbing the same way.`, colour: true },
      { line: (r, s) => `${r.name} taught ${s.name} everything, including how to get the better of ${r.name}.`, colour: true, asks: 'work',
        twin: (r, s) => `${r.name} taught ${s.name} most of what ${s.name} knows about people, and how to get the better of ${r.name}.` },
      { line: (r, s) =>
        `As ${r.name}'s apprentice ${s.name} learned the trade and the names worth knowing.`, colour: true, sharedTrade: true, // BAR3-PEOPLE (C22325): a trade taught is a trade shared; its twin where the pair shares none
        twin: (r, s) => `${r.name} taught ${s.name} the customs and the names worth knowing.` },
      { line: (r, s) =>
        `${s.name} worked at ${r.name}'s side for years, and half of ${s.name}'s clients used to go to ${r.name}.`, colour: true, sharedTrade: true, asks: 'custom', // BAR3-PEOPLE (C22325)
        twin: (r, s) => `${s.name} spent years at ${r.name}'s side. Half of the people ${s.name} deals with came to ${r.name} first.` },
      { line: (r, s) => `Nobody else would vouch for ${s.name}. ${r.name} did, and that is how ${s.name} got a first post.`, colour: true },
      { line: (r, s) =>
        `${s.name} still keeps the ledgers ${r.name}'s way, and anyone who knows ${r.name} would see it in ${s.name}'s work.`, colour: true, sharedTrade: true, // BAR3-PEOPLE (C22325)
        twin: (r, s) => `Everyone who deals with ${s.name} is reminded of ${r.name}. ${s.name} still keeps ${r.name}'s hours.` },
      { line: (r, s) => `${r.name} named ${s.name} as successor in front of witnesses but has not handed over yet.`, successor: true, sharedPlace: true, // BAR4-PEOPLE (P1, C41801; the chair's TI1): a successor only where the place can pass (`pairPlace.js :: pairSharesPlaceOf`)
        // BAR4-CLOSE-SWEEP (the chair's PD1, 2026-11-16): ITS TWIN where the pair shares no place (as desc 3, 4, 6 carry theirs), so the
        // pool keeps its eight lines for every pair; the twin names no successor (`successor` is the line's, never the twin's)
        twin: (r, s) => `${r.name} once told a full room that ${s.name} was the best pupil they had taught. ${r.name} has not said it since.` },
      { line: (r, s) =>
        `${r.name} gives ${s.name} advice now and then without being asked, and ${s.name} still listens.`, colour: true },
    ], null, false, [ // GOALS-1 (GR3 for ties): the reserve, reached only past the head
      { line: (r, s) =>
        `${r.name} taught ${s.name} patience, which ${r.name} never managed to learn.`, colour: true },
    ]),
    tension: pairProse('t', [
      { line: (r, s) =>
        `${s.name} now does things ${r.name} would not approve of, and they do not talk about it.`, colour: true },
      { line: (r, s) => `${s.name} is waiting for ${r.name} to call in the one favour that is left.`, colour: true },
      { line: (r, s) => `When somebody asked whether ${s.name} can be trusted, ${r.name} took too long to answer.`, colour: true },
      { line: (r, s) => `${s.name} has agreed to something ${r.name} turned down on principle.`, colour: true },
      { line: (r, s) =>
        `${s.name} has heard that ${r.name}'s new pupil is being taught things ${s.name} never was.`, colour: true },
      { line: (r, s) => `${s.name} corrected ${r.name} in public last month, and was right.`, colour: true },
      { line: (r, s) =>
        `For the first time it is ${r.name} who has asked ${s.name} for a loan.`, colour: true },
      { line: (r, s) => `${s.name} has begun giving out ${r.name}'s advice as ${s.name}'s own.`, colour: true },
      { line: (r, s) =>
        `${s.name} has stopped answering ${r.name}'s advice, though ${s.name} still follows most of it.`, colour: true },
    ], null, false, [ // GOALS-1 (GR3 for ties): the reserve, reached only past the head
      { line: (r, s) =>
        `${s.name} means to take a pupil this year and has not yet asked ${r.name}'s blessing.`, colour: true },
    ]),
    type: 'mentor_student',
  },
  mutual_leverage: {
    label: 'Mutual Leverage',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${r.name} and ${s.name} each have something the other needs. They work well together without trusting each other at all.`, colour: true, trust: 'none' }, // BAR2-PEOPLE (PP4): the pair's trust, declared
      { line: (r, s) =>
        `${r.name} could ruin ${s.name}, and ${s.name} could finish ${r.name}, so the two of them work together very carefully.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} are slow and polite with each other, since one slip could ruin them both.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} trade favours on a strict count. Neither has ever been more than one favour ahead.`, colour: true },
      { line: (r, s) =>
        `${r.name}'s vote goes to ${s.name} as long as ${s.name} sends what ${r.name} needs.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 'r', // BAR3-PEOPLE (P5, mutual_leverage): a vote is cast only from a seat; its twin where the roster gives none
        twin: (r, s) => `The people who listen to ${r.name} take ${s.name}'s side as long as ${s.name} sends what ${r.name} needs.` },
      { line: (r, s) =>
        `${r.name} and ${s.name} bargain hard in private, but they keep their word.`, colour: true },
      { line: (r, s) =>
        `${s.name} needs ${r.name}'s seal on certain papers, and ${r.name} needs ${s.name} to keep quiet about others.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} vote together only when it suits them both.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 'both', // BAR3-PEOPLE (P5, C27108): a vote is cast only from a seat; its twin where the roster gives none
        twin: (r, s) => `${r.name} and ${s.name} stand together only when it suits them both.` },
      { line: (r, s) =>
        `${r.name} cannot finish what they have started without ${s.name}'s help, and ${s.name} cannot finish theirs without ${r.name}'s.`, colour: true },
    ], null, false, [ // GOALS-1 (GR3 for ties): the reserve, reached only past the head
      { line: (r, s) =>
        `${r.name} needs ${s.name}'s goodwill this year. Next year ${s.name} will want something from ${r.name}.`, colour: true },
      { line: (r, s) =>
        `When ${r.name} hears of trouble, or ${s.name} of a good chance, each tells the other a day before anyone else.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} never ask each other for what they know would be refused.`, colour: true },
      { line: (r, s) =>
        `${r.name} can open doors for ${s.name} that ${s.name} could never open alone. In other places ${s.name} does the same for ${r.name}.`, colour: true },
    ]),
    tension: pairProse('t', [
      { line: (r, s) => `The balance between ${r.name} and ${s.name} has shifted lately. ${s.name} has not told ${r.name}.`, colour: true },
      { line: (r, s) => `A document that ${r.name} and ${s.name} each believed only they had has turned up in someone else's hands.`, colour: true },
      { line: (r, s) => `${s.name} is as polite as ever, but has found something that breaks ${r.name}'s hold.`, colour: true },
      // BAR3-PEOPLE (C13310): the strict count of desc[3] is broken by the asking, said so (the tie's one state)
      { line: (r, s) => `${r.name} has asked ${s.name} for a second favour before repaying the first, which would put ${r.name} two favours ahead.`, colour: true },
      { line: (r, s) => `${r.name} does not know that ${s.name} has found someone else to do what ${r.name} does.`, colour: true },
      { line: (r, s) => `${s.name} needs ${r.name}'s vote next week. ${r.name} has named a new price for it.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 'r', // BAR3-PEOPLE (P5, mutual_leverage): a vote is cast only from a seat; its twin where the roster gives none
        twin: (r, s) => `${s.name} needs a favour from ${r.name} next week. ${r.name} has named a new price for it.` },
      { line: (r, s) =>
        `${r.name}'s secret is about to come out anyway, and then ${s.name} will have no hold over ${r.name}.`, colour: true },
      // BAR5-THINGS (LAW 4 "the notary"; REVIEW-BAR-5 C44306: "… left a copy with a notary." in 46 towns of the census's 720 and
      // 22 of the fresh 300 that hold no house of written law): REWORDED to claim no more than every printing town bears. A
      // `needs: ['legal house']` here refuses the tie's whole INDEX (one index picks this tension and its description, "… sit on
      // opposite sides of most questions …", true everywhere), and the pair closure has no town facts to write a twin by: measured,
      // it silenced the description in 49 towns of the fresh 300 and moved the tie. The copy's keeper is no office.
      { line: (r, s) => `${s.name} has written down everything ${r.name} has promised and left a sealed copy with a third party.`, colour: true },
      { line: (r, s) =>
        `${r.name} wants the arrangement with ${s.name} written down and witnessed. ${s.name} would rather keep it a matter of word.`, colour: true },
    ], null, false, [ // GOALS-1 (GR3 for ties): the reserve, reached only past the head
      { line: (r, s) =>
        `${s.name} has not yet decided how generous to be now that ${r.name}'s year of need has come early.`, colour: true },
      { line: (r, s) =>
        `${s.name} knows that ${r.name} waited a day last week before telling ${s.name} some news.`, colour: true },
      { line: (r, s) =>
        `${s.name} needs something this season that ${r.name} has always refused.`, colour: true },
      { line: (r, s) =>
        `${r.name} has asked ${s.name} for an introduction ${s.name} would rather keep to ${reflexiveOf(s)}.`, colour: true }, // E8 (WORDS-1): the reflexive slot binds the asked card
    ]),
    type: 'political',
  },
  wary_alliance: {
    label: 'Pragmatic Alliance',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${r.name} and ${s.name} work together because fighting would cost them both more.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} are allies only because neither wants the other as an enemy.`, colour: true }, // BAR3-PEOPLE (C25432): no publicity claimed
      { line: (r, s) =>
        `${r.name} and ${s.name} joined against a threat that has passed. Each has begun to ask what the alliance is still for.`, excludes: ['crisis: threat', 'crisis: wartime'] },
      // R2-CODE-A-14, the chair's ruling (s1): A LINE ABOUT A BLOC NEEDS THE PAIR TO SHARE A POWER (the word `shared power`)
      { line: (r, s) => `${r.name} and ${s.name} share a council bloc and a list of enemies, but not their plans.`, needs: ["shared power","ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 'both' },
      { line: (r, s) => `${r.name} and ${s.name} back each other in public and check each other's work in private.`, colour: true },
      { line: (r, s) =>
        `${r.name} brings the votes and ${s.name} the money. In three years they have not lost a vote that mattered.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 'r' },
      { line: (r, s) =>
        `${r.name} and ${s.name} signed a pact after their last quarrel cost them both. They keep to its terms exactly.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} are allies who want different things and take care not to be seen together.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} want the same thing for the settlement but have not told each other why.`, colour: true },
    ], null, false, [ // GOALS-1 (GR3 for ties): the reserve, reached only past the head
      { line: (r, s) =>
        `${r.name} and ${s.name} are allies on one matter and nothing else.`, colour: true },
    ]),
    tension: pairProse('t', [
      { line: (r, s) => `Someone else is working to pull ${r.name} and ${s.name} apart.`, colour: true },
      { line: (r, s) => `The threat that brought ${r.name} and ${s.name} together is gone, though nobody says so.`, excludes: ['crisis: threat', 'crisis: wartime'] },
      { line: (r, s) => `${s.name} has found out about a precaution that ${r.name} took and meant to keep quiet. It was against ${s.name}.`, colour: true },
      { line: (r, s) => `${s.name} has been dining with ${r.name}'s rivals. ${r.name} heard about it from a servant.`, colour: true },
      { line: (r, s) =>
        `${r.name} wants to bring a third member into the alliance. ${s.name} thinks the newcomer would take ${s.name}'s place.`, colour: true },
      { line: (r, s) =>
        `${s.name} voted against ${r.name} on a small matter last week, and ${r.name} keeps asking why.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 'both', // BAR3-PEOPLE (P5, C46504): a vote is cast only from a seat; its twin where the roster gives none
        twin: (r, s) => `${s.name} spoke against ${r.name} on a small matter last week, and ${r.name} keeps asking why.` },
      { line: (r, s) =>
        `${r.name} and ${s.name} both want the same office, which the alliance will not survive.`, colour: true },
      { line: (r, s) =>
        `${s.name} has asked ${r.name} to back a candidate ${r.name} distrusts. Refusing would cost the alliance its majority.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 'both', twin: (r, s) => `${s.name} has asked ${r.name} to stand by somebody ${r.name} distrusts. Refusing could cost them the alliance.` },
      { line: (r, s) =>
        `${s.name} has asked ${r.name} why at last, and ${r.name} has not decided how much to say.`, colour: true },
    ], null, false, [ // GOALS-1 (GR3 for ties): the reserve, reached only past the head
      { line: (r, s) =>
        `${s.name} has asked ${r.name} to stretch the alliance to a second matter. ${r.name} has not said yes or no.`, colour: true },
    ]),
    type: 'ally',
  },
  genuine_respect: {
    label: 'Genuine Respect',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${r.name} and ${s.name} argue but trust each other's judgement.`, colour: true, trust: 'full' }, // BAR2-PEOPLE (PP4)
      { line: (r, s) =>
        `${r.name} and ${s.name} often disagree. Each has seen the other be right when it was costly, and they trust each other completely.`, colour: true, trust: 'full' }, // BAR2-PEOPLE (PP4)
      { line: (r, s) =>
        `${r.name} and ${s.name} have never broken their word to each other, which is rare in this settlement.`, colour: true, trust: 'full' }, // BAR2-PEOPLE (PP4)
      { line: (r, s) =>
        `${r.name} sends difficult cases to ${s.name}. ${s.name} sends them back solved, without a fee.`, colour: true, asks: 'work',
        twin: (r, s) => `${r.name} sends people with hard questions to ${s.name}, and ${s.name} never charges them for the answer.` },
      { line: (r, s) =>
        `${r.name} and ${s.name} have stood on opposite sides of three disputes and praised each other after every one.`, colour: true },
      { line: (r, s) =>
        `${s.name} once told the council that ${r.name} was right and ${s.name} was wrong. ${r.name} has not forgotten it.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 's', twin: (r, s) => `${s.name} once told a full room that ${r.name} was right and ${s.name} was wrong. ${r.name} has not forgotten it.` },
      { line: (r, s) =>
        `${r.name} and ${s.name} ask each other's advice before any decision that matters, and take it.`, colour: true, trust: 'full' }, // BAR2-PEOPLE (PP4)
      { line: (r, s) =>
        `${r.name} would sooner have ${s.name}'s word than a written contract. ${s.name} has never broken it.`, colour: true, trust: 'full' }, // BAR2-PEOPLE (PP4)
    ]),
    tension: pairProse('t', [
      { line: (r, s) => `${r.name} and ${s.name} are about to be on opposite sides of an important decision.`, colour: true },
      { line: (r, s) => `${r.name} is being pressed to act against ${s.name}, and has not mentioned it.`, colour: true },
      { line: (r, s) => `${r.name} and ${s.name} still respect each other, but they no longer want the same things.`, colour: true },
      { line: (r, s) => `${r.name} has learned something about ${s.name}'s family that ${s.name} does not know.`, colour: true },
      { line: (r, s) => `${s.name} has been offered ${r.name}'s post by people who want ${r.name} gone.`, colour: true, asks: 'post of the first',
        twin: (r, s) => `People who want ${r.name} gone have asked ${s.name} to help them.` },
      { line: (r, s) => `${r.name} has made a mistake that ${s.name} is bound to report. ${s.name} has not reported it.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} have been asked to audit each other's accounts, and neither likes it.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
      { line: (r, s) =>
        `${s.name} has publicly backed a plan that ${r.name} thinks will fail. ${r.name} has said so once, in private.`, colour: true },
    ]),
    type: 'respect',
  },
  old_debt: {
    label: 'Outstanding Debt',
    desc: pairProse('d', [
      { line: (r, s) => `${r.name} owes ${s.name} a great deal, and they have never spoken of it.`, colour: true },
      { line: (r, s) =>
        `Years ago ${s.name} did ${r.name} a favour too large to repay, and ${r.name} has been paying it back in small ways ever since.`, colour: true },
      { line: (r, s) =>
        `${r.name} still owes ${s.name} for an old kindness.`, colour: true },
      { line: (r, s) =>
        `${s.name} once paid a fine that would have ruined ${r.name}. ${r.name} has told no one.`, colour: true },
      { line: (r, s) =>
        `${r.name} owes ${s.name} a large sum in coin, borrowed in a bad year and repaid in small amounts ever since.`, colour: true },
      { line: (r, s) =>
        `${s.name} kept ${r.name}'s name out of a scandal that ruined two others. ${r.name} has voted with ${s.name} ever since.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 'both', // BAR3-PEOPLE (P5, old_debt): a vote is cast only from a seat; its twin where the roster gives none
        twin: (r, s) => `${s.name} kept ${r.name}'s name out of a scandal that ruined two others. ${r.name} has taken ${s.name}'s side ever since.` },
      { line: (r, s) =>
        `${s.name} nursed ${r.name} through a winter fever when no one else would come, and ${r.name} still feels in debt.`, colour: true },
      { line: (r, s) => `${r.name} borrowed ${s.name}'s good name to win a post. ${s.name} has never asked for it back.`, colour: true },
      { line: (r, s) =>
        `${s.name} once spoke up for ${r.name}, which cost ${s.name} something. ${r.name} was never asked for anything in return until this season.`, colour: true },
    ], null, true, [ // BAR3-PEOPLE-2 (C35097): debtor first; the pair's one debt; GOALS-1 (GR3): the reserve, reached only past the head
      { line: (r, s) =>
        `${s.name} stood surety for ${r.name} once, and ${r.name} has kept every term since so that ${s.name} would never have to pay.`, colour: true },
    ]),
    tension: pairProse('t', [
      { line: (r, s) => `${s.name} is about to call it in.`, colour: true },
      { line: (r, s) => `${r.name} has begun to behave as if the debt were paid, and ${s.name} does not agree.`, colour: true },
      { line: (r, s) => `Someone else has learned what favour ${r.name} owes ${s.name}, and now has a hold on ${r.name} too.`, colour: true },
      { line: (r, s) =>
        `${s.name} has asked ${r.name} for a vote against ${r.name}'s own interests. It is the first payment ${s.name} has asked for.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 'r', // BAR3-PEOPLE (P5, C36622): a vote is cast only from a seat; its twin where the roster gives none
        twin: (r, s) => `${s.name} has asked ${r.name} for a favour against ${r.name}'s own interests. It is the first payment ${s.name} has asked for.` },
      // TAIL-TIES, the chair's ruling (T2): ONE STATE FOR THE PAIR — desc[4] has the coin "repaid in small amounts ever since", so its
      // tension (the one-index draw's twin beat) no longer says the repaying has only "started"
      { line: (r, s) => `${r.name} has offered to clear what is left of the debt in one payment. ${s.name} would rather be repaid in favours.`, colour: true },
      { line: (r, s) => `At a dinner, ${s.name} spoke of the debt in front of ${r.name}'s partners.`, colour: true },
      { line: (r, s) => `${r.name} has refused ${s.name} a small favour for the first time in years.`, colour: true },
      // BAR3-PEOPLE (P1, C31676 C44190): the creditor may hold the seat (a monarch, a governor): no ruin is claimed
      { line: (r, s) => `${s.name} has begun to count the debt ${r.name} owes among ${s.name}'s assets, and has had it written down before witnesses.`, colour: true },
      { line: (r, s) =>
        `${s.name} has now asked ${r.name} to speak up for someone else, as ${s.name} once spoke up for ${r.name}.`, colour: true },
    ], null, true, [ // BAR3-PEOPLE-2 (C35097): debtor first; the pair's one debt; GOALS-1 (GR3): the reserve, reached only past the head
      { line: (r, s) =>
        `${s.name}'s surety for ${r.name} still stands. ${s.name} would like to be released from it.`, colour: true },
    ]),
    type: 'debtor_creditor',
  },
  family_complication: {
    label: 'Family Complication',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${r.name} and ${s.name} are related, which does neither of their careers any good.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} are related by blood but meet only at weddings and funerals.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} are family, but in business they deal with each other as if they were not related.`, colour: true },
      { line: (r, s) =>
        `${r.name} married into ${s.name}'s family. ${s.name} opposed the match and ${readNameParts(r.name).second || /^\{\w+\}$/.test(String(r.name)) ? `still calls ${r.name} by surname` : `has never once called ${r.name} kin`}.`, colour: true }, // NAME FORMS BUILD 2: "by surname" only of a name with a second part (a ledger's slot token, "{A}", reads as the declared line)
      { line: (r, s) =>
        `${r.name} and ${s.name} are cousins on opposite sides of the settlement's politics. The family still seats them together.`, colour: true },
      { line: (r, s) => `${s.name} is ${r.name}'s half-sibling, and the two were left out of the same will.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} are in-laws. They are polite at family dinners and avoid each other everywhere else.`, colour: true },
      { line: (r, s) =>
        `${r.name} is godparent to ${s.name}'s eldest child. The tie was made before their careers set them against each other.`, colour: true },
    ]),
    tension: pairProse('t', [
      { line: (r, s) => `${r.name} and ${s.name} will soon be unable to hide that they are family.`, colour: true },
      { line: (r, s) => `A relative has begun to profit from the tie between ${r.name} and ${s.name}.`, colour: true },
      { line: (r, s) => `The family has taken sides in a quarrel between ${r.name} and ${s.name}, and has pleased neither.`, colour: true },
      { line: (r, s) => `${s.name} has been asked to settle a quarrel in the family, and ${r.name} does not trust the answer ${s.name} will give.`, colour: true },
      { line: (r, s) =>
        `The family expects ${r.name} to keep the peace now that ${s.name} has gone into business against ${r.name}'s partners.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} cannot agree what to do with the money from a family property that must be sold.`, colour: true },
      { line: (r, s) =>
        `${r.name}'s rivals have started asking ${s.name} questions, since the two are family.`, colour: true },
      { line: (r, s) =>
        `The family has asked ${r.name} and ${s.name} to end their quarrel before the next feast. Neither will apologize first.`, crisis: ['any'] }, // BAR5-THINGS (LAW 5): the next feast is a day of the calendar, which no crisis takes away
    ]),
    type: 'family',
  },
  bitter_history: {
    label: 'Unresolved History',
    desc: pairProse('d', [ // BAR4-PEOPLE (TI1): an enemy's line states the pair's trust (none): no later line of the pair trusts completely
      { line: (r, s) =>
        `${r.name} and ${s.name} work together when they must but have not forgiven what happened between them years ago.`, colour: true, trust: 'none' },
      { line: (r, s) =>
        `${r.name} and ${s.name} were close once, and neither will say what came between them.`, colour: true, trust: 'none' },
      { line: (r, s) =>
        `The quarrel between ${r.name} and ${s.name} is so old that nobody else remembers how it began.`, colour: true, trust: 'none' },
      { line: (r, s) => // BAR4-PEOPLE (P1, C18833; the chair's TI1): a silence needs the two to carry no other tie (5 towns of the 720)
        `${r.name} once testified against ${s.name} in a case. ${s.name} lost a fortune and has not spoken to ${r.name} since.`, contact: 'none', needs: ['lone tie'], trust: 'none' },
      { line: (r, s) =>
        `${s.name} took the post ${r.name} had been promised. ${r.name} has treated ${s.name} as an enemy from that day.`, colour: true, trust: 'none', asks: 'post of the second',
        twin: (r, s) => `${s.name} got the house ${r.name} had been promised. ${r.name} has treated ${s.name} as an enemy from that day.` },
      { line: (r, s) =>
        `${r.name} and ${s.name} were partners until one of them emptied the shared account. Each says it was the other.`, colour: true, trust: 'none' },
      { line: (r, s) => `${r.name} blames ${s.name} for a death in ${r.name}'s family. ${s.name} has never denied it.`, colour: true, trust: 'none' },
      { line: (r, s) =>
        `${r.name} and ${s.name} once fought a duel. Both survived, and ${s.name}, who lost, has not forgiven it.`, colour: true, trust: 'none' },
    ]),
    tension: pairProse('t', [
      { line: (r, s) => `What first broke ${r.name} and ${s.name} apart is happening again.`, colour: true },
      { line: (r, s) => `${r.name} and ${s.name} each think the other owes the apology.`, colour: true },
      { line: (r, s) => `A newcomer keeps trying to make peace between ${r.name} and ${s.name}.`, colour: true },
      { line: (r, s) => `${s.name} has been appointed to judge a case in which ${r.name} is a party.`, needs: ["court sits"] }, // BAR6-PEOPLE (LAW 5 widened, office): a case is judged where a court sits; FAULTS-WATCH FR25 (a): the Legal row's court (`court sits`), as it reads at the draw
      { line: (r, s) => `${r.name} has found the document that proves what ${s.name} did, and has kept it locked away.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} have been handed the same dispute to settle together. The first meeting is next week.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 'both', twin: (r, s) => `${r.name} and ${s.name} have been asked to settle a quarrel between two neighbours. The first meeting is next week.` },  // BAR2-PEOPLE (PP7): no council seat claimed for a card that holds none (70 of 95 ties); text only, the same admission
      { line: (r, s) => `Someone of ${s.name}'s household has asked ${r.name} for work. ${r.name} has not refused.`, colour: true },
      { line: (r, s) => `${r.name} has learned that ${s.name} is in debt and could be ruined by one call on a loan.`, colour: true },
    ]),
    type: 'enemy',
  },
  // TIES 2 (the owner's order of 2026-12-21, "Update and expand ties and quarrels"): THE NEW KINDS, joined here so every
  // reader of the store (the draw's key, the re-render, the walkers) reads them as it reads the standing kinds. Their
  // lines are data/people/widenedTieLines.js; a rolled kind widens into one by generators/npc/tieWiden.js, never by the roll.
  ...Object.fromEntries(Object.entries(WIDENED_TIE_LINES).map(([key, row]) => [key, {
    label: row.label,
    desc: pairProse('d', row.desc),
    tension: pairProse('t', row.tension),
    type: row.type,
  }])),
};

// THE HANDLER TIE'S ARCHETYPES (the allegiance train, car 1, ALLEGIANCE-CAR1, 2026-11-08; the design §1.5): an
// agent's one outgoing tie runs to its handler, its kind from the vector on the card (never re-rolled; fear's four
// leverage sub-kinds drawn on the agent's tie fork). WRITE-PEOPLE's lines (data/people/handlerTieLines.js, every
// one for the owner's veto) wrapped in THIS file's own pairProse, so the one-index draw
// (relationshipArchetypes.js :: createTieProseDraw) holds unchanged; each styles as an existing
// RELATIONSHIP_STRENGTHS type. A table BESIDE STRESS_ECONOMIC_EFFECTS, never inside it: the stress table's roll
// (computeRelTension) and its census declarations stay exactly as they were.
export const HANDLER_TIE_ARCHETYPES = Object.freeze(Object.fromEntries(Object.entries(HANDLER_TIE_LINES).map(([key, row]) => [key, Object.freeze({
  label: row.label,
  desc: pairProse('d', row.desc),
  tension: pairProse('t', row.tension),
  type: row.type,
})])));

/**
 * BAR4-PEOPLE (the chair's ruling TI1 of 2026-11-16, vetoable by the owner): A TIE'S TEMPER, read by the tie draw
 * (`people/ties.js :: drawTies`) so a pair's second tie is drawn in the temper of its first, and by the pair's detector
 * (tests/helpers/peopleKinds.js). WARM: a devoted or lifelong teacher, a deep respect (and any line declaring
 * `trust: 'full'`); COLD: an enemy of any strength. A rival's tie is neither (rivals respect one another; a rival was
 * taught), and so is a family's (blood holds whatever the quarrel). By kind, then by strength (`'*'` every strength).
 */
export const TIE_TEMPER = Object.freeze({
  mentor_student: Object.freeze({ devoted: 'warm', lifelong: 'warm' }),
  respect: Object.freeze({ deep: 'warm' }),
  enemy: Object.freeze({ '*': 'cold' }),
  // BAR7-LINES (LAW 10's 10i, C19351; BRIEF-BAR7 item 2, vetoable by the owner): ONE PAIR, ONE SENSE. A rival is against
  // the other and an ally on their side, so neither is "neither" beside the other: the pair's second tie takes the first's
  // sense (`ties.js :: inTemperOf`). A rival's GRUDGING or GENUINE respect, a FORMAL teacher and a kin's tie keep no temper,
  // so respect between rivals and kin who are rivals stay possible.
  rival: Object.freeze({ '*': 'cold' }),
  ally: Object.freeze({ '*': 'warm' }),
});

// TRAIT_AGGRESSION (belligerent↔pacific) and TRAIT_ALIGNMENT (good↔evil) — the two light
// signed-weight maps over the AUTHORED personality vocabulary — now live in the zero-import
// leaf data/npcTraitWeights.js so the EAGER domain/corruption.js consumer (which reads only
// TRAIT_ALIGNMENT) no longer drags this 64 kB module into the first-paint static closure
// (FP-G3 reclaim). Re-exported here VERBATIM so npcData.js stays the single source for its
// lazy consumers (generators, disposition) + the tests. Data is byte-identical to its former
// inline home — only the module home moved. @see data/npcTraitWeights.js
export { TRAIT_AGGRESSION, TRAIT_ALIGNMENT } from './npcTraitWeights.js';

/**
 * TRAIT_PRESENCE_DISTRIBUTION — seeded, tunable weights deciding which of an
 * NPC's two corruption-relevant personality slots survive generation:
 *   • `dominant` (a steady TEMPERAMENT) makes an NPC harder for the world-pulse
 *     sim to turn.
 *   • `flaw` (greed, ambition, a vice) is the weakness organized crime leverages
 *     to turn an NPC. No flaw ⇒ nothing to leverage ⇒ the sim can never turn them.
 *
 * The four buckets are independent presence outcomes (weights sum to 1.0). A
 * solid majority keep a flaw (both + flawOnly = 70%) so the background sim still
 * has people to turn; only 10% have neither slot. The roll is drawn from the
 * seeded PRNG so generation stays reproducible. This governs ONLY trait
 * presence — it does NOT touch the manual "Impose corruption" DM override, which
 * works on any NPC with no flaw check.
 * @type {Readonly<{both:number, flawOnly:number, temperamentOnly:number, neither:number}>}
 */
export const TRAIT_PRESENCE_DISTRIBUTION = Object.freeze({
  both: 0.40,
  flawOnly: 0.30,
  temperamentOnly: 0.20,
  neither: 0.10,
});

/**
 * DECLARED SIBLINGS (CENSUS-1c unit 1; `docs/DESIGN_POOL_CENSUS.md` §3.1, the twin tables
 * dissolved): the inland twins of this file's goal and loyalty-hook lines (F5). Each set is the original line, declaring what it presumes, and beside it its
 * twin with the complementary atom (`twinOf` the original). The original stays where this table's
 * string consumers read it; the draw site resolves a drawn key through
 * `domain/facts/drawDeclared.js :: resolveSibling` (the original if the record admits it, else the
 * twin). Retired from the text-keyed tables `defenceTwinLines.js` / `inlandHookLines.js` (F5, F10),
 * every twin to the byte. VETOABLE wording, as before (the owner's).
 */
export const NPC_HOOK_SIBLINGS = Object.freeze({
  // NPC_FACTION_GOALS — the Guard Captain's goal.
  'Find the person responsible for three unsolved dock-side killings': Object.freeze([
    Object.freeze({ text: 'Find the person responsible for three unsolved dock-side killings', needs: Object.freeze(['navigable']) }),
    Object.freeze({ text: 'Find the person responsible for three unsolved killings', twinOf: 'Find the person responsible for three unsolved dock-side killings', excludes: Object.freeze(['navigable']) }),
  ]),
  // NPC_FACTION_LOYALTY — the economy loyalty hook.
  'A valuable cargo was reported lost at sea. The manifest has reappeared in a market two settlements away.': Object.freeze([
    Object.freeze({ text: 'A valuable cargo was reported lost at sea. The manifest has reappeared in a market two settlements away.', needs: Object.freeze(['coast']) }), // TAIL-TIES, the chair's ruling (T3): the sea is a coast's; a navigable river is not the sea
    Object.freeze({ text: 'A valuable cargo was reported lost on its way here. The manifest has turned up two settlements away.', twinOf: 'A valuable cargo was reported lost at sea. The manifest has reappeared in a market two settlements away.', excludes: Object.freeze(['coast']) }), // TAIL-TIES-4, the chair's ruling (T18): was "lost on the road"; a river town's cargo comes by water (reworded, for the owner's veto)
  ]),
});
/**
 * R2-CODE-A-2 (the cold list REVIEW-W2A-3, MEDIUM #676 #678 #968 #969): THE MILITARY LINES TRUE OF ANY HOLDER. Every
 * other line of `NPC_FACTION_LOYALTY.military` presumes the holder commands a force (their soldiers, their armoury,
 * their patrol route, the people under their command, orders from above), so a holder outside the military pool
 * that the crisis bias pulls into it is refused them (`npcGenerator.js :: generatePlotHook`, resolved draw-free into
 * the holder's own pool). These two are kept for every holder: noticing faces and signing for supplies need no
 * command. Read from the pool itself (both are bare lines), so no text is spelled twice; it stands at the file's end so
 * no cited line moves. A new military line presumes a command until it is named here.
 * @type {ReadonlySet<string>}
 */
export const MILITARY_HOOKS_TRUE_OF_ANY_HOLDER = Object.freeze(new Set(NPC_FACTION_LOYALTY.military.flatMap((l) => (typeof l === 'string' && /^They've noticed the same group of faces |^They signed for supplies that never arrived,/.test(l) ? [l] : []))));

/**
 * R2-CODE-A-3 (round three's cut, lane ra, MEDIUM #518–#524 and #1322–#1334): THE RELIGIOUS POOL'S LINES THAT ARE
 * TRUE OF ANY HOLDER. Under an outbreak or a conversion the crisis bias (`npcGenerator.js :: generatePlotHook`) pulls
 * any person's hook into the religious pool, so a cooper, a tanner or a toll-keeper carried a congregation, a
 * confession, a ceremony or a healing they do not lead. A religious line is refused for a holder outside the pool and
 * resolves draw-free into the holder's own pool, as the soldier's do (above). These two need no office of worship:
 * knowing who will fall from grace, and a predecessor's sealed letter. Bare lines read from the pool itself, at the
 * file's end so no cited line moves. A new religious line presumes the office until it is named here.
 * @type {ReadonlySet<string>}
 */
export const RELIGIOUS_HOOKS_TRUE_OF_ANY_HOLDER = Object.freeze(new Set(NPC_FACTION_LOYALTY.religious.flatMap((l) => (typeof l === 'string' && /^They know which of the current leadership will be the next to fall from grace\.|^Their predecessor left a sealed letter to be opened at their death;/.test(l) ? [l] : []))));

/**
 * BAR3-PEOPLE-2, the chair's grant PG1 and direction P1 of 2026-11-15 (vetoable by the owner; C35097): THE PAIR HAS ONE
 * DEBT. A card's secret that it owes the other card a debt (`npcGenerator.js :: generateCrimeLevel`, the knowledge row
 * "Owes <name> a debt ...") is the record's word on which way the pair's debt runs. The secret is drawn before the ties
 * (`narrativeGenerator.js :: enrichNpcCoherence`, then `drawTies`), so the tie reads it: an old-debt line (debtor first)
 * whose second card's secret says it owes the first is written with the two exchanged. THE DRAW IS NOT MOVED: the index,
 * the tension's index and every other tie are as drawn; only which name stands where in the text.
 * @param {any} x @param {any} y @returns {boolean} x's own secret says x owes y
 */
export { secretOwes }; // its body stands in the leaf that says which end of a tie owes, `people/debtorOf.js`




/**
 * BAR3-PEOPLE-2, the chair's ruling P7a of 2026-11-15 (vetoable by the owner; C7806, C7914): NO CARD HOLDS A FLAW ITS OWN
 * TEMPERAMENT DENIES, AND THE FLAW STANDS (the ties, goals and behaviour are drawn from it): THE TEMPERAMENT YIELDS. Each
 * temperament (`NPC_PERSONALITY_TRAITS.positive`) names the flaws that are its plain contrary ("incorruptible" and
 * "corrupt"; "honest" and "deceitful"); only contraries are listed, never a tension a person can hold ("loyal" and
 * "ruthless" stand). Read by `npcGenerator.js :: generateReligionType`, which keeps every draw.
 * @type {Readonly<Record<string, readonly string[]>>}
 */
export const FLAWS_DENIED_BY_TEMPERAMENT = FLAWS_CONTRARY_TO; // 2026-12-25: ONE TABLE for births and for what the editor offers (`people/contraryTraits.js`); it was a shorter one of its own
const TAKES_MONEY_TO_BETRAY = /\bpaid to (?:lose|keep|look|report)\b|\bbeen paid\b|\bis paid by\b|\bfor a (?:share|fee|price)\b|\bin return for a share\b|\bfor a share of\b|\btakes a (?:monthly )?payment\b|\btakes a bribe\b|\bbribe\b|\bskim(?:s|ming)?\b|\bembezzl|\bpocketed\b|\bon the payroll of\b|\bkeeping the difference\b|\bkeeps the extra\b|\bkeeps back a share\b|\bfor whoever pays\b|\bbecause someone paid\b|\bsomeone paid them\b/i;
const LIES_AND_FORGES = /\blies\b|\blied\b|\bforged\b|\bforging\b|\bfalsif|\bfraudulent|\bmade up\b|\bmaking up\b|\bfabricat/i;
/** @param {...RegExp} kinds @returns {RegExp} */
const anyOf = (...kinds) => new RegExp(kinds.map((k) => k.source).join('|'), 'i');
/** Round 3 of 2026-12-26 (lands.md class 18): the wrongs for gain that the words above missed, read over the whole table of the titles' secrets
 * (`people/titleSecretsPresentations.js`): what is owed to all is sold to those who pay, stolen goods are dealt in, false things are made to order. */
const DEALS_FOR_GAIN = /\bsells? (?:the \w+'s )?places\b|\bstolen\b|\bsteals\b|\bfalse (?:floor|bottoms|seals|notes)\b|\bunder a famous mark\b|\bfor (?:someone|those|a family|the family|people|families|buyers) who (?:pays?|paid)\b|\bunless they pay\b|\bif they bring gifts\b|\bthe better gift\b|\bfor a gift\b|\btook a gift\b|\btakes (?:a )?coin\b|\bfor a purse of gold\b|\bkeeps the pay\b|\bdraws pay\b|\bpockets part\b|\bto people who have no right\b|\bbecause its owner paid\b|\bforbidden goods\b|\bthe hides with the brands\b|\bwith the brands cut\b|\bfrom forbidden land\b/i;
/** And the poor goods sold as sound. */
const SELLS_POOR_FOR_SOUND = /\banimals that died of sickness\b|\bsweetens sour wine\b|\bbricks short\b|\bsawdust and chalk\b|\bpast its true size\b|\bsold flawed\b|\bbutter from a sick cow\b|\bpoor oak\b|\bgreen timber\b/i;
const WRONGS_ALL = anyOf(TAKES_MONEY_TO_BETRAY, SELLS_PEOPLE_OUT, CHEATS_THOSE_WHO_PAY, ROBS_THOSE_IN_CARE, DEALS_FOR_GAIN, SELLS_POOR_FOR_SOUND);
const WRONGS_THOSE_SERVED = anyOf(SELLS_PEOPLE_OUT, CHEATS_THOSE_WHO_PAY, ROBS_THOSE_IN_CARE, SELLS_POOR_FOR_SOUND);
const DECEIVES = anyOf(LIES_AND_FORGES, CHEATS_THOSE_WHO_PAY);
/**
 * BAR6-PEOPLE (LAW 10 rule 10e-temper; BRIEF-BAR6 fact (e); vetoable by the owner): A SECRET NEVER DENIES ITS HOLDER'S
 * TEMPERAMENT, AND THE SECRET STANDS (it is drawn after the temperament, from three pools: the title's lines, the faction
 * leader's, the stress overlay's): THE TEMPERAMENT YIELDS, as it yields to the flaw (P7a above). Each temperament names the
 * secrets that are its plain contrary, by the secret's own words: "incorruptible" against money taken to betray a duty
 * ("has been paid to lose it", "keeping the difference", embezzling); "honest" and "plain-dealing" against a lie or a
 * forgery of the holder's own (a secret the holder only KNOWS of, "Knows the … document was forged", is no lie of theirs).
 * "candid" and "forthright" are words of manner, not of truth, and are not listed (the audit's precision: 0 of 12 stood).
 * The words are the audit's detector's (`tests/helpers/pageLaws/law10.mjs :: law10e`), judged at 15 of 15 and 11 of 11.
 * SEAM-DESKS (2026-11-17, BRIEF-BAR6-SEAM item 8; vetoable by the owner): "candid" and "forthright" JOIN FOR THE SECRETS OF
 * DECEIT ONLY (a thing the holder forged, fabricated, falsified or lied about: the words "honest" yields to), never for the
 * secrets of money: a card that prints "Temperament: forthright" over a forged appointment or a lie about a battle read as a
 * contradiction on the page (runF's 10e-temper-manner, 5 of the 150), though the words are of manner.
 * ROUND 1, PEOPLE 5: a secret is refused by the kind of its deed (`people/deedsOfSecrets.js`), and five more upright tempers refuse it.
 * @type {Readonly<Record<string, RegExp>>}
 */
export const SECRETS_DENIED_BY_TEMPERAMENT = Object.freeze({
  incorruptible: WRONGS_ALL,
  principled: WRONGS_ALL,
  'fair-minded': WRONGS_ALL,
  equitable: WRONGS_ALL,
  conscientious: WRONGS_THOSE_SERVED,
  dependable: WRONGS_THOSE_SERVED,
  honest: DECEIVES,
  'plain-dealing': DECEIVES,
  candid: LIES_AND_FORGES,
  forthright: LIES_AND_FORGES,
});
/** A secret the holder only knows of, not one of their own doing. @param {string} what */
const onlyKnownOf = (what) => /^Knows\b/i.test(what) && !/\bhelped\b|\band has\b/i.test(what);
/** @param {string | null} temperament @param {string | null | undefined} secret @returns {boolean} */
const deniesSecret = (temperament, secret) => {
  const words = temperament ? SECRETS_DENIED_BY_TEMPERAMENT[temperament] : null;
  if (!words || typeof secret !== 'string' || !secret) return false;
  return temperament === 'incorruptible' ? words.test(secret) : !onlyKnownOf(secret) && words.test(secret);
};
/** @param {string | null} temperament @param {string | null} flaw @returns {boolean} */
const deniesFlaw = (temperament, flaw) => !!(temperament && flaw && (FLAWS_DENIED_BY_TEMPERAMENT[temperament] || []).includes(flaw));
/**
 * The temperament a card holds beside its flaw: the drawn one where it admits the flaw, else the next temperament of its
 * own pool (in pool order from the drawn one's index, wrapping) that does not deny the flaw. No draw.
 * @param {string | null} dominant @param {string | null} flaw @returns {string | null}
 */
export function temperamentAdmitting(dominant, flaw) {
  if (!deniesFlaw(dominant, flaw)) return dominant;
  const pool = NPC_PERSONALITY_TRAITS.positive;
  const at = pool.indexOf(/** @type {string} */ (dominant));
  for (let k = 1; k < pool.length; k += 1) { const next = pool[(at + k) % pool.length]; if (!deniesFlaw(next, flaw)) return next; }
  return dominant;
}

/**
 * BAR6-PEOPLE (10e-temper): the temperament a card holds beside its flaw AND its secret: the held one where it denies
 * neither, else the next temperament of its own pool (in pool order from the held one's index, wrapping) that denies
 * neither. No draw. Mutates the card's `personality.dominant`; returns the card.
 * @template {{ personality?: { dominant?: string | null, flaw?: string | null } | null, secret?: { what?: string } | null }} C
 * @param {C} card @returns {C}
 */
export function temperamentYieldsToSecret(card) {
  const p = card?.personality; const what = card?.secret?.what;
  const dominant = typeof p?.dominant === 'string' ? p.dominant : null;
  if (!p || !dominant || !deniesSecret(dominant, what)) return card;
  const pool = NPC_PERSONALITY_TRAITS.positive;
  const at = pool.indexOf(dominant);
  const flaw = typeof p.flaw === 'string' ? p.flaw : null;
  for (let k = 1; k < pool.length; k += 1) {
    const next = pool[(at + k) % pool.length];
    if (!deniesSecret(next, what) && !deniesFlaw(next, flaw)) { p.dominant = next; return card; }
  }
  return card;
}

/**
 * FAULTS-PEOPLE (14e; the brief BRIEF-FAULTS of 2026-11-18, the seat FAULTS-PEOPLE; vetoable by the owner): THE ECONOMY
 * POOL'S LINES THAT ARE TRUE OF ANY HOLDER. Every other line of `NPC_FACTION_LOYALTY.economy` presumes the holder keeps a
 * trade (a shop and its scales, customers, a rival in business, a batch sold, buyers, a warehouse, a mark, hands hired), so
 * a famine, a debt or a migration that pulls a soldier's hook into the pool (`npcGenerator.js :: generatePlotHook`) dealt a
 * garrison commander "price-fixing across the whole market" (bar0-city-under_siege+famine-rand-47, C5296). The reading is
 * the card's own house AND seats, read after the seats land (`people/personHooks.js :: truePersonHooks`): a holder of a
 * standing force's house who sits on no power of trade is refused the rest. These six need no trade: debts bought up, a
 * contract's clause, a supplier gone dark or of doubtful goods or left unpaid, a crate come by mistake. Bare lines read
 * from the pool itself (no text spelled twice): the set holds the pool's own rows (a bare line or a declared row, as
 * authored), at the file's end so no cited line moves. A new economy line presumes a trade until it is named here.
 * @type {ReadonlySet<string | { text: string }>}
 */
export const ECONOMY_HOOKS_TRUE_OF_ANY_HOLDER = Object.freeze(new Set(NPC_FACTION_LOYALTY.economy.filter((l) => /^One of their most reliable suppliers has gone dark\.|^Someone is buying up their debts\.|^A contract they signed in difficult times |^A supplier is providing goods of uncertain provenance\.|^They have quietly stopped paying a supplier |^A crate came to them by mistake,/.test(typeof l === 'string' ? l : l.text))));

/**
 * S9 (PAGE-6, 2026-11-20; docs/chair/2026-11-20/content/page/briefs/S9-POST.md, the tag table of the refused first cut
 * f2957d5be re-read whole; vetoable by the owner, every tag listed with its reason in
 * docs/chair/2026-11-20/content/page/S2-TAGS.md): THE ROLE-FREE ROWS THAT PRESUME AN OFFICE, A DUTY OR A TRADE THE HOLDER
 * MAY NOT HAVE, tagged with the holder classes they fit (`domain/roles/roleClass.js :: ROLE_CLASS` values), keyed by the
 * row's secret text beside the table, never on the row, which is copied onto the card (as
 * `people/titleSecretsPresentations.js :: TITLE_LINE_DECLARATIONS` is). A row that fits every holder is untagged. `other`
 * is in every tag: roleClass.js leaves a role it cannot class unjudged, and most trades and keepers are `other`. Read
 * AFTER every card of the town is dealt (`npc/factionLeaderSecret.js :: settleMisfitSecrets`): the draw is unchanged.
 * At the file's end so no cited line moves (the tag table only).
 * @type {Readonly<Record<string, readonly string[]>>}
 */
export const CRIMINAL_SECRET_HOLDER_TAGS = Object.freeze({
  // the holder is supposed to serve merchants: an office of the market, or the watch that keeps it
  "Takes money for protection from the very merchants they're supposed to serve": Object.freeze(['office', 'military', 'other']),
  // the holder inspects: an office
  'Falsifies inspection records for a fee': Object.freeze(['office', 'other']),
  // the holder keeps a business
  'Their business is a front for moving contraband': Object.freeze(['trade', 'merchant', 'criminal', 'other']),
  // the holder holds an appointment
  'Got their post with forged papers': Object.freeze(['office', 'clergy', 'military', 'other']),
  // the holder holds an authority of the town to hand over
  'Has agreed to hand over authority to an outside power in return for their own safety': Object.freeze(['office', 'noble', 'military', 'clergy', 'other']),
  // the holder talks neighbours into ventures: a dealer in ventures
  'Bets against the ventures they talk their neighbours into, and profits when they fail': Object.freeze(['merchant', 'trade', 'noble', 'other']),
  // the holder sells goods
  'The goods they sell as made here come from a place where the workers are badly treated': Object.freeze(['trade', 'merchant', 'other']),
  // the holder makes or sells a product
  'Pays an official to suppress what was found out about the goods they sell': Object.freeze(['trade', 'merchant', 'other']),
  // the holder has a competitor in a trade or a racket
  'Has something that would ruin a competitor, and got it by breaking the law': Object.freeze(['trade', 'merchant', 'criminal', 'other']),
  // the holder has a business partner
  "Their business partner did not die a natural death, whatever people were told": Object.freeze(['trade', 'merchant', 'criminal', 'other']),
});
import { readNameParts } from './people/nameParts.js'; // NAME FORMS BUILD 2: the tie line's "by surname" reads the name's parts; at the end, so no cited line moves
/**
 * Who a kind's line names first and who second: the stored direction, then the kind's own order (`endsOf`), then the pair's one debt.
 * Handed out as `ends` beside a kind's lines, so that a ready line (domain/editKit/ready/tie.js) gives the two the same parts.
 * @param {ReadonlyArray<string> | null} order @param {boolean} debt @returns {(r: any, s: any, variant: number) => [any, any]}
 */
function pairEnds(order, debt) {
  return (r, s, variant) => {
    const [a, b] = isReversedTie(variant) ? [s, r] : [r, s];
    const [x, y] = order ? endsOf(a, b, order[0], order[1]) : [a, b];
    return debt && secretOwes(y, x) && !secretOwes(x, y) ? [y, x] : [x, y];
  };
}
import { traitWords } from './people/traitWords.js'; // TRAIT CHOICES: a line may hold several words; at the end of the file, so no cited line moves
/**
 * WHAT A TIE'S LINE ASKS OF THE TWO (`asks` on a row, or `sharedTrade` alone for one work): where they do not bear it, the
 * row's twin is said. The index, the draw and every other tie are as drawn. The two are in the line's own order. A pair whose
 * work the cards do not state is not judged. @param {any} row @param {any} a @param {any} b @returns {boolean} the row is refused
 */
function tieAskRefused(row, a, b) {
  const asks = row.asks ?? (row.sharedTrade ? 'work' : null); if (asks === 'purse') return a?.holdsPurse === false; // the one who borrows for the place: `domain/people/linesThatFit.js` says who
  if (!asks || !workKnown(a) || !workKnown(b)) return false;
  if (asks === 'custom of both') return !hasCustomers(a) || !hasCustomers(b);
  if (!sameWork(a, b)) return true;
  if (asks === 'custom') return !hasCustomers(a) || !hasCustomers(b);
  if (asks === 'training') return Math.abs(yearsBetween(a, b) ?? 0) > 12;
  if (asks === 'post of the first') return !holdsPost(a);
  if (asks === 'post of the second') return !holdsPost(b);
  return asks === 'post of either' && !(holdsPost(a) && holdsPost(b));
}
/** One of a gang, which keeps out of sight and has no seat anybody votes from. @param {any} card */
const outOfSight = (card) => card?.category === 'criminal';
import { hasCustomers, holdsPost, sameWork, workKnown, yearsBetween } from './people/workOf.js'; // at the end of the file, so no cited line moves
import { FLAWS_CONTRARY_TO } from './people/contraryTraits.js'; // at the end of the file, so no cited line moves
import { CHEATS_THOSE_WHO_PAY, ROBS_THOSE_IN_CARE, SELLS_PEOPLE_OUT } from './people/deedsOfSecrets.js'; // round 1, people 5; at the end of the file, so no cited line moves
/** Who votes, or speaks as one who does, in a line that says so (`votes`): the first the line names, the second, or both. @param {any} row @param {any} a @param {any} b @returns {any[]} */
export const votersOf = (row, a, b) => (row.votes === 'both' ? [a, b] : [row.votes === 's' ? b : a]);
import { secretOwes } from './people/debtorOf.js'; // at the end of the file, so no cited line moves
