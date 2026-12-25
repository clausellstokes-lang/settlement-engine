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
  'touches a specific piece of jewellery when stressed',
  'quotes scripture or proverbs in casual conversation',
  'keeps meticulous written records of every meeting',
  'always stands when others sit, or vice versa',
  "laughs loudly at their own jokes, silently at others'",
  'cleans or fidgets with their hands constantly',
  'addresses everyone by full name, never shortened',
  'pauses for exactly three seconds before answering any question',
  'carries food or sweets, offers them as social lubricant',
  "unconsciously mimics the posture of whoever they're speaking to",
  'refuses to sit with their back to a door',
  'hums under their breath when concentrating',
  'keeps a coin or token that they flip when making decisions',
  'never volunteers information, only answers what is asked',
  'speaks of themselves in the third person when angry',
  'checks exits in every new room before speaking',
  'maintains an unnervingly fixed smile during conflict',
  'takes written notes during conversations, even casual ones',
  'taps their foot in a complex rhythm when bored',
  'never eats or drinks anything offered by a stranger without watching others first',
  'uses elaborate, florid greetings regardless of context',
  'deflects personal questions with a counter-question',
  'keeps their hands clasped behind their back when displeased',
  'always arrives fifteen minutes early, and comments when others do not',
  'repeats the last word of a sentence spoken to them before responding',
  'traces patterns on flat surfaces absentmindedly',
  'flinches slightly at raised voices even when calm',
  'makes deliberate, theatrical eye contact to assert dominance',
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
  'clears their throat before every lie, and before a good many truths',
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
  'keeps their voice level and lets their hands do the shouting',
  // HOOKS 1 (the chair's ruling of 2026-12-21: the store to ninety, a metropolis holds up to 85 people); the second sheet, droppable by revert.
  'taps the side of their nose when they think they know something',
  'pulls at a sleeve cuff until it frays',
  'yawns when nervous, not when tired',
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
  'goes on nodding a little after the other person has stopped speaking',
  'tidies their own clothes before giving an order or an opinion',
  'points with the whole hand, never one finger',
  'keeps the sun, or the lamp, behind them when they can',
  'hides a smile behind a hand',
  'shifts from foot to foot when made to wait',
  'raises one eyebrow and leaves it there until answered',
  'sniffs before disagreeing',
  'looks at the ceiling when remembering and at the floor when inventing',
  'offers their left hand first and corrects it',
  'stops whatever their hands are doing when a certain name is spoken',
  'wets their lips before asking for anything',
  'hooks a thumb in their belt when they feel sure of themselves',
  'laughs a beat late, after checking who else is laughing',
  'turns their back to think and turns round again with the answer',
  'keeps glancing at the same empty chair',
  'bows their head a fraction to anyone of standing',
];

export const SPEECH_PATTERNS = [
  'Speaks in short, clipped sentences: every word intentional',
  'Verbose and elaborate; takes three sentences where one would do',
  'Peppers speech with trade or craft jargon even in unrelated contexts',
  'Speaks softly, forcing others to lean in',
  'Makes every point as a question they do not expect answered',
  "Uses the formal royal 'we' (old habit from a previous station)",
  'Pauses mid-sentence to choose words with visible care',
  'Deflects personal questions with philosophical tangents',
  'Speaks as if dictating a letter, formal even in crisis',
  'Tells anecdotes that never quite reach the point',
  'Uses understatement and dry humour as a defence mechanism',
  "Defaults to numbers and specifics: 'three days', never 'some days'",
  "Refers to past events as though they're common knowledge",
  'Uses softening phrases that make every statement sound like a question',
  'Swears colourfully but apologizes immediately after',
  'Speaks in analogies and metaphors, even when clarity would serve better',
  'Drops to a near-whisper when saying something important',
  "Repeats key words for emphasis: 'The contract. The contract is clear'",
  'Addresses strangers formally and familiars by diminutives',
  'Uses long pauses as punctuation, sits comfortably in silence',
  // CONTENT-GT-FINAL (Charge 3): +10 — the survey's thinnest personality slot (was 20).
  // Single-pick draw site (generateReligionType), draw-count invariant.
  'Never interrupts, waits out even the longest speaker, then answers the first point only',
  "Answers questions with inventories: 'Three reasons. First.'",
  'Trails off mid-sentence when approaching something they regret knowing',
  'Speaks quickly when lying, slowly when bargaining. The local traders know the tell',
  'Quotes their own past pronouncements as though citing law',
  'Talks to everyone in the room except the person the answer is for',
  'Prefaces bad news with elaborate courtesy, good news with none',
  'Wields professional titles with surgical precision. Rank omitted is rank denied',
  "Says 'as you know' before telling people things they do not know",
  'Ends disagreements by restating the other position, slightly wrong',
  // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the store doubled.
  'Starts every answer with a long breath, as if the question were heavy',
  'Speaks in lists of three, whether or not there are three things',
  "Opens with 'Well now' and closes with 'and there it is'",
  'Lowers their voice for names, any names',
  "Never says 'no': says 'not yet' or 'we shall see'",
  'Finishes a thought, then says it again in plainer words',
  'Asks the same question twice, a little differently, to see if the answer holds',
  'Talks through a mouthful whenever there is food to hand',
  'Leaves sentences for others to finish',
  'Gives the particulars of everything: who stood where, which way the door opened',
  'Speaks slowly and loudly to strangers, as if they were hard of hearing',
  'Laughs before the end of their own stories',
  'Uses old sayings, and gets half of them slightly wrong',
  "Says 'to be plain' before being anything but",
  'Speaks of the weather first, always, however urgent the business',
  "Agrees at length before adding the one word that undoes it: 'but'",
  'Counts off points on their fingers as they speak',
  'Keeps to the shortest words that will do the work',
  'Speaks of absent people as if they might be listening',
  "Corrects others' small errors of fact, gently and without fail",
  'Answers after a silence long enough to make the asker doubt the question',
  'Rounds every sum upward and every distance down',
  'Mutters the second half of a sentence to themselves',
  'Thanks people a little too often',
  'Speaks to children and to the powerful in exactly the same tone',
  'Turns orders into requests and requests into favours',
  'Remembers what was said, word for word, and quotes it back',
  'Swallows the ends of words when tired',
  "Says a person's name often when speaking to them, like a hand on the arm",
  'Breaks off to greet whoever passes, then picks up at the same word',
  // HOOKS 1 (the chair's ruling of 2026-12-21: the store to ninety, a metropolis holds up to 85 people); the second sheet, droppable by revert.
  'Begins in the middle of a thought, as if the listener had been there for the start',
  "Talks about themselves as 'one': 'one does what one can'",
  "Never uses a name where 'that one' or 'your friend' will do",
  "Gives every opinion as something 'people say'",
  'Speaks in a flat voice that makes jokes and threats sound the same',
  'Sings the ends of sentences upward when pleased',
  'Has one long word they are proud of and use too often',
  "Says 'mark me' before anything they want remembered",
  'Clips every greeting to a single syllable',
  'Explains by comparison to animals: this one a fox, that one an ox',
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
  'Puts the most important thing last, almost as an afterthought',
  'Chooses the politest word available and makes it sound like an insult',
  'Whistles between words when thinking',
  'Talks to animals and tools in the same tone as to people',
  'Gives thanks and apologies in a mutter, complaints clearly',
  'Names the hour when they mean to stop talking, and keeps to it',
  "Says 'truly?' to everything, as if nothing had ever been true before",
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
        'Efficient, slightly distracted: someone with too many things in their head and a practised way of not showing it.',
      disposition: 'transactional',
    },
    {
      impression: 'Warmer than their office suggests. They have the gift of making people feel briefly important.',
      disposition: 'welcoming',
    },
    {
      impression: 'Formally polite. Every sentence is measured before it leaves their mouth.',
      disposition: 'cautious',
    },
    {
      impression: 'Tired. Not rudely, but visibly. This is a person who has been doing a hard job for a long time.',
      disposition: 'cautious',
    },
  ],
  military: [
    {
      impression:
        "Direct. They assess you in the first three seconds and their expression tells you they've reached a provisional conclusion.",
      disposition: 'cautious',
    },
    {
      impression:
        'Professionally cordial: the manner of someone who deals with strangers all day and has a system for it.',
      disposition: 'transactional',
    },
    {
      impression: 'Relaxed and sure of themselves, and not careless with it.',
      disposition: 'welcoming',
    },
    {
      impression: "Alert. Not hostile, but attentive in a way that doesn't quite switch off.",
      disposition: 'cautious',
    },
  ],
  religious: [
    {
      impression: "Genuinely glad to see you, or performs it so well the difference doesn't matter at first.",
      disposition: 'welcoming',
    },
    {
      impression: 'Composed. The particular stillness of someone who has practised being still.',
      disposition: 'cautious',
    },
    {
      impression: 'Interested in you as a person, or at least in what you might need. The attention feels real.',
      disposition: 'welcoming',
    },
    {
      impression: 'Watchful, in a religious way: not suspicious, but as though taking a reading.',
      disposition: 'cautious',
    },
  ],
  economy: [
    {
      impression: 'Quick to smile, quick to calculate. Both things are happening simultaneously.',
      disposition: 'welcoming',
    },
    {
      impression: "Busy, or presenting as busy. The first impression is of someone who doesn't waste time.",
      disposition: 'transactional',
    },
    {
      impression: 'Affable. The manner of someone for whom friendliness is both genuine and useful.',
      disposition: 'welcoming',
    },
    {
      impression: 'Cautious with newcomers, because the work requires it; it is nothing personal.',
      disposition: 'cautious',
    },
  ],
  criminal: [
    {
      impression: 'Unremarkable, deliberately. The kind of person you would walk past twice.',
      disposition: 'transactional',
    },
    {
      impression: 'Helpful in a way that asks for nothing obvious in return. Yet.',
      disposition: 'welcoming',
    },
    {
      impression: "Friendly, easy, slightly too interested in where you're from.",
      disposition: 'welcoming',
    },
    {
      impression: 'Quiet. They let other people fill the silence.',
      disposition: 'dismissive',
    },
  ],
  magic: [
    {
      impression:
        'Elsewhere, mentally. The conversation is happening in the foreground while something else has most of their attention.',
      disposition: 'dismissive',
    },
    {
      impression: 'Precise: words chosen carefully, pauses before answering, a slight sense of being assessed.',
      disposition: 'cautious',
    },
    {
      impression: "Unexpectedly approachable. Whatever you expected, this isn't it.",
      disposition: 'welcoming',
    },
    {
      impression: 'Polite but removed. Not unfriendly, just operating at a different register.',
      disposition: 'dismissive',
    },
  ],
  other: [
    {
      impression: 'Ordinary in a way that is itself a kind of presence.',
      disposition: 'transactional',
    },
    {
      impression:
        'Open. The impression of someone with nothing in particular to hide, or who has decided not to hide it.',
      disposition: 'welcoming',
    },
    {
      impression: 'Tired, but alert. The combination of someone who works hard and pays attention.',
      disposition: 'transactional',
    },
    {
      impression: 'Reserved. Not hostile, just private.',
      disposition: 'cautious',
    },
  ],
};

export const NPC_BUILDS = [
  'lean and wiry',
  'stocky and broad-shouldered',
  'tall with a slight stoop',
  'average height, unremarkable frame',
  'heavyset and solid',
  'slight: smaller than expected for the role',
  'imposingly tall',
  'compact and powerful',
  'willowy',
  'barrel-chested',
];

export const NPC_FEATURES = [
  'a scar cutting through one eyebrow',
  'ink-stained fingers',
  'surprisingly soft hands',
  'eyes that are slightly different colours',
  'a jaw set permanently as if biting back words',
  'hair of two colours, parted where they meet',
  'an old injury that affects their gait',
  'a ring on every finger',
  'a branded mark they keep covered',
  'laugh lines that run deep',
  'a voice that carries further than intended',
  'teeth that have been replaced with metal',
  'a prosthetic hand, finely crafted',
  'heavy-lidded eyes that suggest either wisdom or exhaustion',
  'a network of small scars on their knuckles',
  'a habit of standing very still',
  'a slight accent',
  'sun-darkened skin that suggests a life outdoors',
  'a perpetual half-smile',
  'a cough they suppress with visible effort',
  'unusually long fingers',
  'close-cropped hair',
  'a full beard maintained with military precision',
  'a shaved head with old tattoos',
  'ink-work visible at the collar and cuffs',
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
  'eyes set a little too close together',
  'a squint, as if always facing the sun',
  'a missing little finger',
  'a voice roughened as if by old smoke',
  'a thumbnail gone black from an old blow',
  'a pockmarked face',
  'a crooked smile that favours one side',
  'bitten fingernails',
  'a faded tattoo on one forearm',
  'ears that stick out',
  'a stiff shoulder they roll when they think no one is looking',
  'a white scar under the chin',
  'very pale eyes',
  'a dimple in one cheek only',
  'a slow blink that makes them look half asleep',
  'a small silver ring in one ear',
  'a knotted cord worn at the wrist',
  'a walking stick they lean on more than they admit',
  // HOOKS 1 (the chair's ruling of 2026-12-21: the store to ninety, a metropolis holds up to 85 people); the second sheet, droppable by revert.
  'a streak of white in otherwise dark hair',
  'a split lip long since healed crooked',
  'a tooth they worry with their tongue',
  'one shoulder carried higher than the other',
  'a nose that whistles faintly when they breathe',
  'thick wrists',
  'a neck that cracks when they turn their head',
  'a birthmark the colour of wine at the throat',
  'a gaze that settles a little to one side of whoever they face',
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
  'a habit of blinking hard, as if clearing dust',
  'a frown line on one side only',
  'a tongue that shows between the teeth when they concentrate',
  'nails cut very short and very clean',
  'an ear pierced twice with nothing in it',
  'a broad, flat thumb',
  'a hoarse laugh',
  'lips that move slightly when they read or count',
  'a long neck',
  'a smell of woodsmoke that follows them',
  'a tuft of hair that will not lie flat',
  'a head held a little to one side, as if listening',
  'a thread tied round one finger',
  'a wart beside the nose',
  'a grip that is firmer than it needs to be',
];

// CONTENT-GT-FINAL (Charge 3): each category 4→8 — the survey's thinnest cells. The
// entries are CLOTHING descriptions consumed as the appearance `clothes` field
// (npcGenerator.js:286); the constant NAME is the recorded mislabel (flagged in the
// shift map, deliberately not renamed — the wiring is correct). Single-pick draw site.
export const NPC_WANTS = {
  government: [
    { text: 'formal robes of office', colour: true },
    { text: 'expensive but conservative merchant dress', colour: true },
    { text: 'a chain of office worn even off-duty', colour: true },
    { text: 'court attire with discreet personal touches', colour: true },
    { text: 'robes cut for a taller predecessor, never altered', colour: true },
    { text: 'official dress one grade above their actual station', colour: true },
    { text: 'sombre official black with a jewelled clasp nobody asks about', colour: true },
    { text: 'immaculate formal wear that has clearly never seen weather', colour: true },
  ],
  military: [
    { text: 'functional armour with personal sigils', colour: true },
    { text: 'guard uniform kept immaculate', colour: true },
    { text: "soldier's practical dress with officer's insignia", colour: true },
    { text: "battle-worn plate they haven't replaced", colour: true },
    { text: 'a dress uniform kept for funerals, worn thin at the elbows', colour: true },
    { text: 'mismatched armour pieces, each from a different campaign', colour: true },
    { text: 'a field coat carrying the insignia of a disbanded company', colour: true },
    { text: 'civilian dress worn like a uniform: pressed, squared, joyless', colour: true },
  ],
  religious: [
    { text: 'religious vestments layered over travelling clothes', colour: true },
    { text: 'simple robes of their order', colour: true },
    { text: 'ceremonial attire worn at all times', colour: true },
    { text: 'plain devotional dress with one opulent accessory', colour: true },
    { text: 'vestments a size too grand for the shrine they serve', needs: ['sacredHouse'] }, // CENSUS-4f: the ledger's declaration, re-read under R-AE (a shrine is a sacred house)
    { text: 'threadbare robes patched with fabric from finer ones', colour: true },
    { text: 'a formal habit with a travel-stained hem never cleaned', colour: true },
    { text: 'lay clothes with the collar of the order left visible', colour: true },
  ],
  economy: [
    { text: 'merchant dress: practical but signalling wealth through material', colour: true },
    { text: 'guild colours worn with pride', needs: ['guild'] }, // CENSUS-4f: the ledger's declaration
    { text: 'clothes that once cost a fortune and now show the miles', colour: true },
    { text: 'well-cut but understated trading clothes', colour: true },
    { text: 'sober broadcloth with buttons worth more than the coat', colour: true },
    { text: 'foreign-cut clothes from a market they want to be asked about', colour: true },
    { text: "a ledger-keeper's plain dress with ink at the right cuff", colour: true },
    { text: "last season's fashion maintained with visible determination", colour: true },
  ],
  criminal: [
    { text: 'nondescript working clothes chosen specifically to be forgettable', colour: true },
    { text: 'fine clothes worn ironically over rougher garments', colour: true },
    { text: 'guard or clergy disguise worn as a habit', colour: true },
    { text: 'whatever is clean (they move frequently)', colour: true },
    { text: "a dockhand's oilskins over hands too clean for the work", needs: ['docks'] }, // CENSUS-4f: the ledger's declaration
    { text: 'respectable dress exactly average for the street they work', colour: true },
    { text: 'good boots and cheap everything else', colour: true },
    { text: 'a heavy coat worn indoors, contents unexamined', colour: true },
  ],
  magic: [
    { text: 'scholarly robes with heavy pockets', colour: true },
    { text: "travelling mage's coat covered in small pouches", colour: true },
    { text: 'deceptively plain clothes that crackle faintly with residual energy', colour: true },
    { text: 'formal academic dress worn with absent-minded disregard', colour: true },
    { text: 'robes singed at one cuff and never mended', colour: true },
    { text: 'practical dress with chalk dust in every seam', colour: true },
    { text: "a scholar's gown two institutions out of date", colour: true },
    { text: 'ordinary clothes with a lining that clinks faintly', colour: true },
  ],
  other: [
    { text: 'clothes practical for their work with one personal flourish', colour: true },
    { text: 'travel-worn but well-maintained gear', colour: true },
    { text: "second-hand fine clothes that don't quite fit", colour: true },
    { text: "whatever was available (they don't care about dress)", colour: true },
    { text: 'work clothes patched by someone who loved them', colour: true },
    { text: 'a good coat inherited from a larger relative', colour: true },
    { text: 'dress entirely without signal (deliberately so)', colour: true },
    { text: 'weathered gear maintained past the point of economy', colour: true },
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
        secret: 'Has been embezzling from the organization they oversee for three years',
        stakes: 'Exposure means disgrace, legal prosecution, and enemies who feel personally betrayed',
      },
      {
        secret: 'Secretly directs a fencing operation through a trusted intermediary',
        stakes: 'Criminal liability and the end of any political or social standing',
      },
      {
        secret: 'Ordered what was officially ruled an accident, and sleeps fine about it',
        stakes: "Murder charge, loss of everything, and the victim's family who suspects the truth",
      },
      {
        secret: "On the payroll of the thieves' guild as a silent informant",
        stakes: 'Exposure would cost them their post and likely their safety',
      },
      {
        secret: 'Has been systematically bribing multiple officials for preferential treatment',
        stakes: 'A cascade of confessions from any single one of the bribed parties',
      },
      {
        secret: "Runs a protection scheme targeting the very merchants they're supposed to serve",
        stakes: 'Civil and criminal liability; the merchants have been keeping records',
      },
      {
        secret: 'Has been falsifying inspection records for a fee',
        stakes: 'The next disaster caused by the uninspected goods will be traced back to them',
      },
      {
        secret: 'Their legitimate business is a front for moving contraband',
        stakes: 'Seizure of everything; the legitimacy is thin and investigators are circling',
      },
    ],
    personal: [
      {
        secret: 'Has a second family elsewhere that neither family knows about',
        stakes: 'Both relationships collapse, along with any claim to moral authority',
      },
      {
        secret: 'Their identity is fabricated. They fled a different life entirely',
        stakes: 'The person they became would be destroyed; the person they were might be wanted',
      },
      {
        secret: 'Suffering from an illness they expect to kill them within two years',
        stakes: 'Rivals would move against them immediately if they knew; dependants would panic',
      },
      {
        secret: 'Deeply in debt to a creditor who owns the debt as leverage, not income',
        stakes: 'The creditor will call it in at the worst possible moment, and has leverage to do so',
      },
      {
        secret: 'Was directly responsible for a death that was ruled an accident',
        stakes: 'Criminal liability and the complete destruction of their reputation',
      },
      {
        secret: 'Has been funding a forbidden relationship with embezzled money',
        stakes: 'Both the relationship and the embezzlement would become public simultaneously',
      },
      {
        secret: "Their celebrated achievement was stolen. They took credit for another's work",
        stakes: "The real author has evidence; they've been sitting on it for years",
      },
      {
        secret: 'Has been slowly poisoning a rival with something that looks like natural illness',
        stakes: 'A competent healer or investigator would find the evidence almost immediately',
      },
    ],
    political: [
      {
        secret: 'Has been feeding strategic intelligence to outsiders who pay for it',
        stakes: 'Treason charges; execution or exile in most jurisdictions',
      },
      {
        secret: 'Their appointment was secured through forged credentials',
        stakes: "Discovery ends their career and discredits every decision they've made",
      },
      {
        secret: "Knows the settlement's most important legal document was fraudulently created",
        stakes: 'Revealing it destabilizes everything; not revealing it makes them complicit',
      },
      {
        secret: 'Has been delaying vital information from reaching the decision-makers',
        stakes: 'When the consequences emerge, the delay will be investigated and traced',
      },
      {
        secret: "Is the illegitimate heir to a title currently held by someone who doesn't know they exist",
        stakes: 'Could claim it, or could be seen as a threat by those who benefit from the status quo',
      },
      {
        secret: 'Has agreed to hand over authority to an external power in exchange for personal safety',
        stakes: "Treason. Those they've sold out would not be forgiving",
      },
    ],
    magical: [
      {
        secret: "Possesses a magical ability they've hidden for their entire career",
        stakes: 'In some jurisdictions, concealment is itself a crime; in all of them, it changes everything',
      },
      {
        secret: 'Made a binding pact with an entity they now cannot name without consequence',
        stakes: 'The pact will come due (soon), and the terms are worse than they appeared at signing',
      },
      {
        secret: 'Has been using magic to alter memories of specific events',
        stakes: 'The alterations are imperfect; some victims already sense something is wrong',
      },
      {
        secret: 'Knows the location of a sealed magical site that others have been searching for',
        stakes: 'Everyone who wants it would kill for the information; none of them should have it',
      },
      {
        secret: "Is under a compulsion placed by someone who is now dead, and it's getting harder to resist",
        stakes: 'The compulsion will eventually force an action that exposes everything',
      },
      {
        secret: 'Has been studying a forbidden school of magic under a false research pretext',
        stakes: 'The research has progressed to the point where hiding it grows harder each week',
      },
    ],
    religious: [
      {
        secret: 'Secretly receives what they believe are genuine divine visions, which terrifies them',
        stakes: 'Acting on the visions would be seen as madness; ignoring them may be worse',
      },
    ],
    family: [
      {
        secret: 'Has been sending money to a disowned family member in secret for years',
        stakes: 'The family member knows enough to burn them; the payments are leverage',
      },
      {
        secret: 'Knows their celebrated family history is fabricated, and helped fabricate it',
        stakes: 'The real history is much worse; discovery would shame all who share the name',
      },
      {
        secret: 'One of their children is not theirs biologically, and they know it',
        stakes: 'Every inheritance, every decision, made differently if this becomes known',
      },
      {
        secret: 'Owes a life-debt to someone whose interests directly conflict with their current role',
        stakes: 'The debt will eventually be called in at the worst possible moment',
      },
      {
        secret: "Has been protecting a sibling's crime for years (a serious one)",
        stakes: 'Discovery makes them an accessory; the sibling has reason to pre-empt exposure',
      },
    ],
    historical: [
      {
        secret: 'Was present at (and did nothing to prevent) an atrocity that is now history',
        stakes: 'Complicity charges; the moral weight has been crushing them for years',
      },
      {
        secret: 'Knows the actual truth behind a founding event that the settlement reveres',
        stakes: 'The truth would delegitimize current power structures; powerful people prefer the myth',
      },
      {
        secret: 'Survived something everyone believes killed them, under a different name',
        stakes: 'The original identity, if revealed, carries baggage that would end the current one',
      },
      {
        secret: 'Has been maintaining a cover-up of a past institutional failure that cost lives',
        stakes: 'Exposure means accountability for something that happened a long time ago, to real people',
      },
      {
        secret: 'Was the informant whose report triggered a purge that destroyed innocent lives',
        stakes: 'The report was accurate in some ways but deliberately misleading in others',
      },
      {
        secret: 'Possesses an original copy of a document that was officially declared destroyed',
        stakes: 'The document changes the legitimacy of something very important to very powerful people',
      },
      {
        secret: 'The person who raised them was not their parent, and that parent is someone significant',
        stakes: "The revelation would disrupt inheritance, property, and several people's sense of identity",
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
        secret: 'Has been quietly betting against the ventures they talk their neighbours into, and profiting when they fail', // TAIL-TIES-4 (17103, X9 11965): was "shorting investments they publicly recommend", in towns with no house of finance (reworded, for the owner's veto)
        stakes: 'Civil fraud liability and the permanent destruction of a reputation built over decades',
      },
      {
        secret: 'The goods they sell as locally produced are sourced from somewhere with exploitative labour practices',
        stakes: 'The premium they charge depends entirely on the lie holding',
      },
      {
        secret: 'Has been paying a health official to suppress a finding about their product',
        stakes: 'People are being harmed; the official is growing nervous; the finding is documented',
      },
      {
        secret: 'Has information about a competitor that would ruin them, obtained through clearly illegal means',
        stakes: 'Using the information exposes how it was obtained; not using it means watching an advantage expire',
      },
      {
        secret: "Their business partner died of natural causes that weren't entirely natural",
        stakes: 'An investigation would find ambiguous evidence: enough to ruin, maybe enough to prosecute',
      },
    ],
    identity: [
      {
        secret: 'Is a member of a group that faces serious persecution, and passes for something else entirely',
        stakes: 'Discovery ends everything they have built; some of the people closest to them would turn on them',
      },
      {
        secret: 'Their celebrated origin story is a fabrication they created to escape an intolerable past',
        stakes: 'The real past includes people who are still alive and who remember',
      },
      {
        secret: 'Has been corresponding with someone they are publicly required to treat as an enemy',
        stakes: 'The correspondence is genuine and affectionate; it would be read as treason',
      },
      {
        secret: 'Lives a second life under a different name in another part of the settlement or a nearby town',
        stakes: 'The two lives have begun to approach each other geographically',
      },
      {
        secret: 'Is not who their documents say they are. The real person died years ago and they took the identity',
        stakes: "The real person's family recently moved to the area",
      },
    ],
  },
  clergy: {
    religious: [
      {
        secret: "Lost their faith completely but maintains the role. It's just a job now",
        stakes: "Discovery destroys their flock's trust and their own standing; some would call it heresy",
      },
      {
        secret: "Has been covering for a colleague's heretical activities out of personal loyalty",
        stakes: 'When the colleague is exposed (and they will be), this secret comes with them',
      },
      {
        secret: 'Has been systematically falsifying miracle reports for decades',
        stakes: 'A sceptical investigator with the right access could unravel it all in a week',
      },
      {
        secret: 'Knows their religious order was founded on a historical lie',
        stakes: "The truth would shatter the institution they've dedicated their life to",
      },
      {
        secret:
          "Possesses a relic that was officially declared destroyed, and kept it because they couldn't face destroying something real",
        stakes: 'Possession is heresy; surrender means explaining how they had it',
      },
    ],
  },
  military: {
    military: [
      {
        secret: 'Gave an order during a battle that caused friendly casualties. It was covered up as enemy action',
        stakes: 'The families of the dead believe a lie that this person actively maintains',
      },
      {
        secret: 'Has been selling patrol routes and schedules to someone outside the settlement',
        stakes: 'People have already died as a result; they are rationalizing this as survivable',
      },
      {
        secret: 'Has been skimming from military supply budgets for years through a trusted subordinate',
        stakes: 'The subordinate now knows enough to destroy them, and is becoming expensive',
      },
      {
        secret:
          'Was ordered to commit an atrocity and complied, and has since risen in the organization that ordered it',
        stakes: 'The order came from someone senior; exposure implicates both of them',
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
    "A sealed letter arrived for them three weeks ago. They haven't opened it. They won't say why.",
    { text: "They've been quietly buying up property in a district that hasn't been announced as a development site. Yet.", needs: ['population: ≥ middling'] }, // R2-CODE-A-2 (cold #6; the chair's ruling (f)): a district is a size error below the middling band
    { text: "One of their staff has started asking questions about records from seven years ago. They've been reassigned twice already.", needs: ['tier: ≥ village'] }, // R2-CODE-A-2 (cold #6): an office with staff, which no thorp or hamlet keeps
    { text: 'A merchant they spoke against has started praising them in public, and will not say why.', needs: ['market'] }, // R2-CODE-A-6 (the chair's row of 2026-11-14 00:20): a merchant only where the roster holds a market
    { text: "Their most trusted advisor hasn't been seen in four days. The official story changes each time it's told.", needs: ['tier: ≥ village'] }, // R2-CODE-A-2 (cold #6): an advisor and an official story, which no thorp or hamlet keeps
    { text: "They know who committed a crime the guard is currently investigating. They're not telling the guard.", needs: ['guardPresence'] }, // CENSUS-3e: the ledger's declaration
    { text: "Someone has been leaving anonymous notes in their office pointing to a colleague's corruption. The notes are accurate.", needs: ['tier: ≥ village'] }, // R2-CODE-A-2 (cold #6): an office with staff, which no thorp or hamlet keeps
    { text: "They've been meeting privately with someone from outside the settlement whose identity they won't disclose.", excludes: ['crisis: under_siege', 'crisis: plague_onset'] }, // TAIL-TIES-2 (X9 row 28943; the chair's ruling (T3)): an outsider comes in only where the roads are open
    'A routine appointment they made three weeks ago has been rescheduled four times. Each time they initiated the change.',
    'Someone who publicly supports them is being paid by someone who opposes them. They know this.',
    'They received a deposition in a civil case that, if acted on, would be correct, and would ruin someone they need.',
    { text: "A clerk in their office has been copying letters at night, and the copies have turned up in a rival's hands.", needs: ['tier: ≥ village'] }, // R2-CODE-A-2 (cold #6): an office with staff, which no thorp or hamlet keeps
    'They signed an order last month on bad information, and the family it ruined has learned whose seal is on it.',
    { text: 'A petition they set aside has gathered names from half their street, and the people who signed it want an answer this week.', needs: ['tier: ≥ village'] }, // TAIL-TIES, the chair's ruling (T3): a street, which no thorp or hamlet has (registeredWords.js :: streets)
    { text: 'Someone is collecting fees in their name, and the people paying think the receipts are honest.', needs: ['tier: ≥ village'] }, // R2-CODE-A-6 (the stage read's low 8): a twin carries the condition its office siblings carry
    { text: 'Their deputy has started answering questions meant for them, and people have begun going to the deputy first.', needs: ['tier: ≥ village'] }, // R2-CODE-A-2 (cold #6): an office with staff, which no thorp or hamlet keeps
    "An old ruling of theirs is being used to take a widow's house, and they cannot undo it without admitting the mistake.",
    { text: 'They promised the same post to two people, and both have already told their families.', needs: ['tier: ≥ village'] }, // R2-CODE-A-6 (the stage read's low 8): a twin carries the condition its office siblings carry
    { text: 'A ledger they swore was complete is missing the pages for one season, and an auditor is coming to read it.', needs: ['tier: ≥ village'] }, // R2-CODE-A-6 (the stage read's low 8): a twin carries the condition its office siblings carry
    'Their sister has been taking gifts from people who need their signature, and they found out from the person who paid most.',
    'They were seen leaving a house they had no business in, on the night its owner disappeared.',
    'A rule they wrote to stop one abuse has opened the door to another, and the people using it are their friends.',
    { text: 'Someone has forged their seal well enough to fool their own staff, and three orders went out under it before anyone noticed.', needs: ['tier: ≥ village'] }, // R2-CODE-A-2 (cold #6): an office with staff, which no thorp or hamlet keeps
    // BAR5-THINGS (LAW 4 "the patron"; REVIEW-BAR-5 C30295): a post owed to a patron only where the town keeps posts someone is
    // named to (`appointed post`): never on a household head nobody named
    { text: 'They owe their post to a patron who has started asking for repayment in favours they cannot grant openly.', needs: ['appointed post'] },
    // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the list doubled.
    'A decision they gave in haste has been quoted back to them as precedent, by someone they would never have given it to.',
    'They have been asked to witness a boundary, and both sides have offered them the same gift.',
    'Someone has been answering letters in their name, politely and well, and they have only just found out.',
    'A complaint against them has been withdrawn without a word, and they do not know who persuaded the complainant.',
    "They hold a paper that proves a neighbour's claim and ruins a friend's, and both know it is in their keeping.",
    'An old favour they did for a family is being called a bribe by people who were not there.',
    'They counted what was held in common and signed the tally, and it has since been found short.',
    'Two people have each been told, by someone, that they were promised the same strip of ground.',
    'They were asked to keep a name off a list, did so, and have now been asked who told them to.',
    'Someone repeated to them, word for word, a judgement they have not yet given.',
    'They have learned that a fine they levied was paid by someone other than the person fined, and nobody will say why.',
    'The person who held their duty before them has begun giving advice to those who dislike their answers.',
    'They turned away a petitioner last year who has since prospered, and their own requests must now go through that person.',
    'A dispute they settled by splitting the difference has left both sides certain they were bought.',
    'They have been thanked, warmly and in public, for a kindness they did not do and would not have done.',
    'Their name was added to a document after they signed beneath a shorter one.',
    'They agreed to look the other way once, for a good reason, and the same person is back with a worse one.',
    'They are the only one left who remembers how an old agreement was really made, and two parties now need them to remember it differently.',
    'They gave their word on behalf of others without asking them, and the others have just found out what was promised.',
    'Someone they punished fairly has become well liked, and the story of the punishment is being retold without the reason.',
    'They have been offered a higher place by people who would need them to stay silent about how the last holder left it.',
    'A child of an important family did something that cannot be overlooked, and they are the one who saw it.',
    'They let a small wrong stand to keep the peace, and it has grown into a custom.',
    'Every side in a quarrel has named them as the one person it would trust to judge, which they do not take as praise.',
  ],
  military: [
    { text: 'Three guards have gone missing in the same district on night patrol. The report filed says they deserted.', needs: ['guardPresence', 'population: ≥ middling'] }, // TAIL-TIES, the chair's ruling (T3): a district, as the government line's (ruling (f))
    { text: 'Weapons from the armoury have been disappearing in small quantities for months. The inventory matches, somehow.', needs: ['guardPresence', 'garrison'] }, // TAIL-TIES, the chair's ruling (T3): an armoury is a garrison's (registeredWords.js :: armoury; no printing town of the 720 had a militia without a garrison)
    "They received orders from above that contradict what they know to be right. They haven't acted on either yet.",
    { text: 'A prisoner in their custody knows something valuable. So does someone with reason to ensure they never speak.', needs: ['guardPresence'] }, // CENSUS-3e: the ledger's declaration
    "They've noticed the same group of faces at multiple locations where incidents occurred. No one else has.",
    { text: "Someone is paying their soldiers more than their salary. The soldiers aren't saying who.", needs: ['guardPresence'] }, // CENSUS-3e: the ledger's declaration
    'A spy they turned is now being turned back, and feeding information in both directions.',
    { text: "The ambush that killed two of their best people wasn't random. Someone knew the patrol route.", needs: ['guardPresence'] }, // CENSUS-3e: the ledger's declaration
    'A recruit they turned away has since joined a different outfit. The different outfit is now paying them to monitor this one.',
    'They are carrying out orders they believe are wrong. They have not yet decided at what point they stop carrying them out.',
    { text: "A weapons cache they were responsible for is smaller than it should be. They haven't reported it yet.", needs: ['guardPresence'] }, // CENSUS-3e: the ledger's declaration
    'Two of the people under their command have been settling a private quarrel with drawn steel, and the rest are picking sides.',
    'An old comrade has turned up asking for a favour that could cost them their post if anyone learns of it.',
    'They signed for supplies that never arrived, and the merchant who sold them is already spending the money.',
    { text: 'Someone under their command has been selling duty rosters to people who want to know when the roads are empty.', excludes: ['crisis: under_siege'] },
    'A report they wrote years ago blamed the wrong person for a death, and the right one still lives here.',
    'Their second has been meeting with the people they answer to, and orders have started arriving without passing through them.',
    'A deserter they let go quietly has been caught elsewhere and is telling everyone who let them walk.',
    'They have been ordered to clear a family off land the family has worked for generations, and the order is lawful.',
    'The pay chest came up short again this month, and the only other key belongs to someone they trust.',
    'A local family has been feeding the people under their command for free, and now expects a favour in return.',
    'One of their best people has asked to be released, and will not say what they are afraid of.',
    { text: 'Tracks they were told to ignore lead from the edge of the fields to a camp nobody has reported.', excludes: ['crisis: under_siege'] },
    'They lost a wager to someone who now wants payment as a closed eye on one particular night.',
    // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the list doubled.
    'One of the people under their command salutes an officer who is not there, every morning, and the others have stopped laughing.',
    'They were promised relief at their post by a date that has passed twice, and the messages have stopped explaining.',
    'A blade issued under their hand was found where a killing was done, and its mark is in their own book.',
    'Someone under their command wrote home about what they saw on a certain night, and the letter has been read aloud in the wrong house.',
    'They gave a password to nine people, and a tenth used it.',
    'An order reached them a day late, and the day mattered; the messenger insists it was handed over on time.',
    'They have been asked to speak well of an officer they know to be a coward, and the asking came with a promotion.',
    'Two of their people swear they saw lights where nobody should be, and a third, who was closer, swears there was nothing.',
    'They trained someone who now commands people on the other side of a quarrel, and who knows exactly how they think.',
    'The best of the people under their command cannot read, has hidden it for years, and has just been handed written orders.',
    'They owe their life to someone they have since been told to arrest.',
    'A family whose son died under their command sends them a gift on the same day every year, and this year sent a question instead.',
    'They have counted the people under their command three times this week and reached three different numbers.',
    { text: "Someone has been drilling men in a field at dusk, and drilling them well, without anyone's leave.", excludes: ['crisis: under_siege'] },
    'They punished one of their own harshly to make an example, and have since learned the charge was false.',
    'A map they drew from memory for their superiors has turned up, copied, in the hands of a carter.',
    'Their people have started obeying their second a breath faster than they obey them.',
    'They were told to stand down on a night when something happened, and have never been told who gave the word.',
    'A veteran under their command has begun to refuse one particular duty, calmly, and will take any punishment before explaining.',
    'They accepted a horse as a gift from a man who has since been named in a matter they must look into.',
    'The rations for their people are a little better than they should be, and they have decided not to ask why.',
    'Someone has been generous to the people under their command and asks them only about the weather and the hours they keep.',
    'They have been offered a better command by letter, from a name they cannot find in any list.',
    'One of their people came back from leave with money, a new scar, and a story that changes with the listener.',
  ],
  religious: [
    'A parishioner confessed something to them three months ago. The information is dangerous. They cannot act on it.',
    'The holy relic in their keeping is not what everyone believes it is. Only they know this.',
    { text: "Someone has been leaving offerings at the shrine that shouldn't be possible. The site has been sealed.", needs: ['institution: temple'] }, // CENSUS-3e: the ledger's declaration
    "A novice has the gift. They know what that means for the novice. They're not sure what to do.",
    'They received a directive from the hierarchy that contradicts their own theology. Compliance is expected.',
    "A healing they performed was successful in a way they cannot explain. It's happened twice now.",
    "Their predecessor left a sealed letter to be opened at their death; it never was, and it is still where it was left.",
    'A member of their congregation is systematically working against the faith. From inside it.',
    'They have been asked to perform a ceremony they have theological objections to. The person asking has leverage.',
    "A donation was made to the institution under conditions the donor didn't disclose publicly. The conditions are becoming relevant.",
    'They know which of the current leadership will be the next to fall from grace. They are waiting.',
    'A family has asked them to bury someone the faith forbids burying, and has offered a gift too large to refuse quietly.',
    'The offerings have doubled this season, and they cannot find out who is giving or why.',
    { text: 'A preacher from outside has been drawing their congregation away, and saying things about them that are partly true.', excludes: ['crisis: under_siege'] },
    "They married a couple in secret at one family's request, and the other family has just found out.",
    'A child in their care claims to hear the god speak, and the child has been right three times.',
    'They have stopped believing, have told no one, and still lead the prayers every week.',
    'Someone has been reading the private letters kept in their care, and two of those letters were confessions.',
    // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the list doubled.
    'A grave in their keeping has been opened and closed again with great care, and nothing they can find is missing.',
    'They gave a blessing over a venture that has since ruined three families, and the families have asked what it was worth.',
    'Someone attends every rite, stands at the back, and leaves before the end; nobody in the congregation knows the face.',
    'A dying person gave them a thing to pass on and a name to pass it to, and the name belongs to no one living here.',
    "They have been asked to say whether a child's birth was lawful, and the true answer disinherits the child.",
    'Two elders of the congregation read the same teaching in opposite ways, and each has asked them to rebuke the other.',
    'The alms they hand out have been turning up for sale.',
    'They preached against a sin last month, in general terms, and four people have since come to ask how they knew.',
    'A rite they have performed for years was taught to them wrongly, and they have just learned what that means for everyone it was said over.',
    'They were offered a greater charge elsewhere and refused it, and the congregation wants to know what keeps them here.',
    'A penitent keeps confessing to something that has not happened yet.',
    'The oldest book in their keeping has a page cut out, cleanly, and the cut is new.',
    'They buried someone nameless with full rites, and a name, a different one each time, keeps being left on the grave.',
    'A generous giver wants one thing in return for a new roof: that a certain family be turned away at the door.',
    'They comforted a widow more warmly than was wise, and the congregation has started counting their visits.',
    'Someone has been answering the prayers left with them in writing, in a hand that is not theirs, and the answers have been good advice.',
    'They are certain a recent death was not natural, and the family has asked them, kindly, to say the usual words and no more.',
    'A rival teacher of the same faith has offered to debate them in public, and they are not sure they would win.',
  ],
  economy: [
    { text: "A shipment they weren't expecting arrived and is now in their warehouse. They don't know who sent it or what to do.", excludes: ['crisis: under_siege', 'route: isolated'] }, // TAIL-TIES, the chair's ruling (T3): goods arrive only by an open route (no siege; not isolated)
    "A business rival has offered them a partnership with terms so good it must be a trap. They can't find the trap.",
    { text: 'One of their most reliable suppliers has gone dark. The goods are still arriving. Someone else is sending them.', excludes: ['crisis: under_siege', 'route: isolated'] }, // TAIL-TIES, the chair's ruling (T3): goods arrive only by an open route (no siege; not isolated)
    { text: 'They have evidence of price-fixing across the whole market. Publishing it helps their competition as much as their customers.', needs: ['market'] }, // CENSUS-3e: the ledger's declaration
    "A new trader keeps undercutting them, and nobody can say where the money for it comes from.",
    "Someone is buying up their debts. Quietly. They don't know who, or why, or when they plan to call them in.",
    { text: 'A valuable cargo was reported lost at sea. The manifest has reappeared in a market two settlements away.', excludes: ['crisis: under_siege', 'route: isolated'] }, // TAIL-TIES-4, the chair's ruling (T18): a cargo comes only by an open route (no siege; not isolated); its twin, `NPC_HOOK_SIBLINGS`
    { text: "Their master craftsman is talking to a rival. They haven't confronted them. They're not sure what they'd do.", needs: ['tier: ≥ village'] }, // R2-CODE-A-6 (the chair's row of 2026-11-14 00:20): no thorp or hamlet keeps a master craftsman (every village and above that printed it holds a house of craft, 145 of 145)
    "A contract they signed in difficult times has a clause they didn't fully read. Someone has read it.",
    "They have been slowly acquiring a controlling interest in a competitor through intermediaries. The competitor hasn't noticed yet.",
    { text: 'A supplier is providing goods of uncertain provenance. The price is too good to ask questions. People have started asking questions.', excludes: ['crisis: under_siege', 'route: isolated'] }, // TAIL-TIES, the chair's ruling (T3): goods arrive only by an open route (no siege; not isolated)
    'A buyer has paid them in advance for a whole season of goods, far above the price, and will not say what the goods are for.',
    'Their bookkeeper has been taking a little from every sale for years, and the books balance only because the bookkeeper wrote them.',
    "A partner died owing them money, and the partner's heir says the debt was paid in a letter nobody can find.",
    'They sold a batch they knew was bad, and the customer it sickened is now asking who supplied it.',
    'A rival has hired away their two best hands in one week, on wages the rival cannot afford for long.',
    'They have promised the same order to two buyers, and both are due to collect on the same morning.',
    { text: 'A lender has bought the note on their shop and wants it settled by the end of the month.', needs: ['market'] }, // TAIL-TIES-4, the chair's ruling (T18): a shop and its scales stand where a market does
    { text: 'Their scales were tested and found heavy in their favour, and they swear someone changed them overnight.', needs: ['market'] }, // TAIL-TIES-4, the chair's ruling (T18): a shop and its scales stand where a market does
    'A family they put out of business has opened again under a new name, two doors down.',
    'Someone has been selling cheaper and worse goods under their mark, and customers are blaming them.',
    { text: 'They have quietly stopped paying a supplier who cannot afford to take them to law.', excludes: ['crisis: under_siege'] },
    'A crate came to them by mistake, and the people who meant to receive it have started asking around for it.',
    'Their apprentice has been offered a partnership by a rival, on condition that the apprentice brings the recipes.',
    // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the list doubled.
    "A customer has returned a piece of their work with a complaint that describes someone else's faults exactly.",
    'They have found that an old account in their books was settled twice, and the second payer has never asked for it back.',
    'Their prices have been matched to the coin by a rival for a month, as if someone were reading their slate each night.',
    'A buyer who always haggled has begun paying whatever is asked, and looking over one shoulder while doing it.',
    'They took on a hand out of pity, and the hand knows the trade better than they do and will not say where it was learned.',
    'Someone has offered to buy their whole business at a fair price, on condition that they never ask who the buyer is.',
    "Their name stands on a bond for a partner's venture, and the partner has begun selling off the tools.",
    'An old customer has left them a debt in a will instead of a payment, and the heirs expect them to collect it from someone dangerous.',
    'They have been asked to price a thing they are certain was stolen, by someone they cannot afford to refuse.',
    'Two of their oldest customers have fallen out, and each has said they will take their custom elsewhere if the other is served.',
    "They undersold a rival to ruin last year, and the rival's child has just asked them for work.",
    'A sum is missing from their strongbox, and the only other key is held by the person they trust most.',
    'They have made something flawed for someone important, and it has not failed yet.',
    'Their best worker has asked for wages in advance three times this season and has begun to flinch at callers.',
    "A tally they keep for a neighbour's trade shows the neighbour is failing, and the neighbour has just asked them for a loan.",
    'They were paid in coin that turned out false, and they have already spent half of it.',
    'A rival has started praising their goods to everyone, loudly, and they cannot work out what it is costing them.',
    'They hold a pledge against a loan, and the pledge is worth far more than the borrower seems to know.',
    'An order has come to them that only they could fill, for a thing no honest buyer would want made.',
    "Their old master's heir says the business was only ever lent to them, and has a paper.",
    'Someone has been paying their workers a little extra to say what is made, for whom, and when.',
    'They gave credit to half the street through a hard season, and the street has quietly agreed that nobody will be the first to pay.',
    'A customer died owing nothing and left them everything, and the family wants to know what they did to earn it.',
    'They have been keeping two lists of prices, one for friends, and both have been left where anyone could read them.',
  ],
  criminal: [
    { text: "One of their people is talking to the guard. They don't know which one yet. They're watching.", needs: ['guardPresence'] }, // CENSUS-3e: the ledger's declaration
    'A valuable item came through their network recently. Three different parties have asked about it quietly.',
    "Someone in the government takes their money and someone else's, and they do not know which side will be sold first.",
    'A job went wrong in a way that suggests information was leaked. They have three suspects.',
    "They're protecting someone from something worse. The someone doesn't know and wouldn't thank them.",
    'The same new face has turned up at three of their jobs, and they have put someone on to follow the newcomer.',
    { text: 'The guard captain has a file. They know because someone who works for the guard captain also works for them.', needs: ['guardPresence', 'watch'] }, // TAIL-TIES, the chair's ruling (T3): a guard captain stands where a watch does (registeredWords.js :: guardCaptain; no printing town of the 720 had a garrison without a watch)
    'Someone tried to rob them, and did it like a professional: no noise, the lock picked, nothing touched but the strongbox.', // TAIL-TIES, the chair's ruling (T3): no front the roster may not hold (reworded; for the owner's veto)
    'Two of their people have started running jobs of their own, and are telling newer hands that the old boss is finished.',
    'A debt they called in was paid by someone they have never met, and that person now wants to meet.',
    'A load of theirs was taken on the road by people who knew the day, the route and the password.',
    'Someone has been using their name to frighten shopkeepers, and the shopkeepers have begun paying the wrong people.',
    'A child they pay to carry messages has stopped coming, and the last message never arrived.',
    'An honest official they have never managed to buy has started asking about one of their fronts by name.',
    'They are holding goods for someone who has stopped answering, and the goods are beginning to draw attention.',
    'A rival crew has offered peace, and the offer arrived on the same day one of their people went missing.',
    'Someone in their own crew has been skimming, and the sum matches exactly what a rival is now spending.',
    'A family they once ruined has a son who has started asking where they sleep.',
    // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the list doubled.
    'A lock they have opened a dozen times has been changed, and the old one has been left on their own table.',
    'Someone has been paying their informants more for silence than they pay for talk.',
    'They moved a thing for a client without asking what it was, and the client has since come back to ask them what it was.',
    'One of their people has found a conscience, or says so, and has started giving things back.',
    'A mark they chose at random turned out to know their name and where the takings are kept.',
    'They have been offered a pardon in exchange for one name, and the name is someone they love.',
    'The hiding place only they knew has been emptied and swept, and a single coin left in the middle of the floor.',
    'An old partner is about again after years away, has made no contact, and has been seen twice near where they sleep.',
    'They took a small job as a favour, and the person robbed has not reported it, which frightens them more than a hue and cry.',
    'Someone is doing their kind of work on their ground, better, and leaving them a share they did not ask for.',
    'A youngster they brought in has started keeping a tally of everything, in writing, and says it is only to learn.',
    'They were paid to frighten someone who did not frighten, and who has since sent them a polite invitation.',
    'A false name they retired years ago has started running up debts again.',
    'The person who taught them the trade is dying and wants to confess everything, with names.',
    "They have been buying a certain person's silence for years, and have just learned that the person never knew anything.",
    'A buyer has paid them double for a thing that is worthless, and they cannot work out what they have really sold.',
    'Two of their people have fallen in love, and each has separately asked to be let go.',
    'They keep a second set of friends who think them honest, and one of those friends has just been asked to look into them.',
  ],
  magic: [
    "An experiment failed in a way that shouldn't be possible. The results have been sealed. They're still thinking.",
    "A student asked them a question three weeks ago that they still cannot answer, and the student has not asked again.",
    { text: 'Something in the settlement is absorbing ambient magical energy. The readings are increasing.', needs: ['magic'] }, // CENSUS-3e: the ledger's declaration
    "They've been approached by someone who knows things about their research that were never made public.",
    'An old colleague has sent a message asking for a meeting. The colleague was declared dead six years ago.',
    { text: 'The ward on their vaults was not broken but bypassed, which only someone who knew how it was made could do.', needs: ['magic'] }, // CENSUS-3e: the ledger's declaration
    { text: 'They have two competing theories about what is happening to magic in this region. Both are alarming.', needs: ['magic'] }, // CENSUS-3e: the ledger's declaration
    'Someone has been making inquiries about their past research. Not the published work, the unpublished work.',
    // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the list doubled.
    'A book they lent came back with notes in the margin, in their own hand, that they do not remember writing.',
    'Their assistant has started finishing their work at night, correctly, and by a method they never taught.',
    'A measurement they have taken every day for years has begun to drift, and only inside their own rooms.',
    'Someone has paid in advance for an answer to a question they are afraid to look into.',
    'A rival has published a result they reached first and told no one about.',
    'They destroyed their notes on one line of inquiry, and someone they have never met has written to ask how it is going.',
    'An instrument they built to answer to one thing has started answering to a person instead.',
    'They were asked to confirm that something is harmless, said so, and are no longer sure.',
  ],
  other: [
    "They overheard two people they know settle a bribe, and do not know whom to tell.",
    "A regular customer has stopped coming. The reason they've been given doesn't make sense.",
    "Someone left an item in their care and hasn't returned. The item is valuable. The absence is now suspicious.",
    'Three different people have asked them the same unusual question. None of them knew each other.',
    "They found something hidden in a place it shouldn't be. They put it back. They haven't told anyone.",
    { text: 'A traveller passed through asking which nights their door is left unbarred, and was gone by morning.', excludes: ['crisis: under_siege', 'crisis: plague_onset'] }, // TAIL-TIES, the chair's ruling (T3): a traveller passes only by open roads (no siege, no quarantine)
    'Something they were told had been burned has turned up for sale.',
    "They have seen the same unmarked cart pass their door three nights running, and have not wondered why.",
    { text: "Their oldest friend has started paying for drinks with new silver and will not say where it came from.", needs: ['institution: tavern'] }, // TAIL-TIES, the chair's ruling (T3): drinks are paid for where a tavern stands
    "They've been offered money to not ask questions about something they hadn't even started asking about.",
    'A document they were asked to witness contained a clause they noticed at the time and said nothing about.',
    "Their predecessor left something behind (in a place where it shouldn't have been), and they haven't reported finding it.",
    'A neighbour has accused them of moving a fence, and the neighbour has witnesses who were not there.',
    "They lent their savings to a friend who has since left, and the friend's family says there was no loan.",
    'Their landlord has doubled the rent and will lower it only if they report on the family next door.',
    'A letter addressed to them was opened before it arrived, and the sender says it carried money.',
    'Their son has been seen at night with people who do not work, and comes home with coin.',
    'A customer paid them with a ring that someone else has reported stolen.',
    'They saw an accident that was no accident, and the person responsible knows they saw it.',
    "An inheritance they did not expect has arrived from a relative they never met, along with that relative's debts.",
    'Their spouse has been making payments to someone every month for years, and will not say who.',
    'Two neighbours have each asked them to stand witness in the same dispute, on opposite sides.',
    'They told a lie to protect a friend, and the friend is now repeating it to people who matter.',
    'A child they took in as a favour has family who want the child back, and want paying for the years.',
    { text: "Their best customer owes them a year's takings and has started avoiding their street.", needs: ['tier: ≥ village'] }, // TAIL-TIES, the chair's ruling (T3): a street, which no thorp or hamlet has (registeredWords.js :: streets)
    'Someone has been asking the neighbours what time they leave in the morning and when they come home.',
    'A tool they lent out came back broken, and the borrower insists it was broken when it left.',
    'They have been invited to the wedding of someone who once ruined their family, and refusing would be noticed.',
    'A purse they found and kept has a rightful owner, and that owner has started asking around.',
    'Their partner in a small venture has disappeared with the takings and left the debts in their name.',
    'A family they look after has stopped answering the door, and the shutters have stayed closed for a week.',
    { text: 'They agreed to hold a parcel for a traveller, and two different people have since come to collect it.', crisis: ['any'] }, // BAR5-THINGS (LAW 5): a traveller once, and callers from within: true in any crisis
    'An old letter of theirs, written in anger years ago, has been shown to the person it was about.',
    'Their apprentice has been talking to a rival, and came back with an offer to buy them out.',
    'Someone keeps paying off their small debts around the place before they can, and has left no name.',
    { text: 'A cousin has arrived to stay without warning, and spends every day watching one particular house.', excludes: ['crisis: under_siege', 'crisis: plague_onset'] }, // TAIL-TIES, the chair's ruling (T3): a cousin arrives only by open roads (no siege, no quarantine)
    'They found a name scratched into their door overnight, and it belongs to someone who died last winter.',
    'Their savings were hidden in a place only one other person knew, and the savings are gone.',
    "A neighbour's quarrel with them has gone before the people who settle disputes, and the hearing is next week.",
    'Someone close to them has been ill in a way nobody can name, and recovers whenever one particular visitor stays away.',
    // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the list doubled.
    'A key they have never seen before has appeared on their own ring, and it fits a door they pass every day.',
    'A grave they tend for the family has fresh flowers on it every week, and nobody in the family is leaving them.',
    'They were paid to carry a message and forgot it for a week, and the person it was meant for has since been hurt.',
    'Someone has been sleeping under their roof when they are out, and leaves the place cleaner than they found it.',
    'A debt they paid off years ago has been presented again, with a paper that carries their own mark.',
    "They were named in a dead neighbour's last words, and nobody will tell them what was said.",
    'A friend has asked them to swear to something they did not see, and has offered nothing for it, which worries them more.',
    'They have been left out of a gathering everyone they know was asked to, and no one will say whose doing it was.',
    'Something of theirs was returned by someone who should not have known whose it was.',
    "They buried something for a friend years ago, and the friend's heir has come asking where.",
    'A rumour about them is going round, and the detail in it is one only they and one other person knew.',
    'Their name has been put forward for a duty they never asked for, by someone who wishes them ill.',
    "They stood surety for a neighbour's loan, and the neighbour has stopped meeting their eye.",
    'A dog that is not theirs waits at their door each morning, and its owner has not been seen for days.',
    'They have been asked to choose between two old friends who no longer speak, and both have set the same day.',
    'A small sum is left on their step every month, and they have started to depend on it without knowing whose it is.',
    'Someone has been telling people that they owe a favour, and is collecting on it around the place.',
    'They recognized a face from a bad time in their past, and the face recognized them.',
    'A promise of marriage made for them as a child has been remembered by the other family.',
    "A neighbour's animals have sickened, and theirs is the only name anyone is saying.",
    'They have found the same small mark chalked on three doors, and their own is one of them.',
    'A relative they quarrelled with has died and left them one thing: a locked box and no key.',
    'They agreed to keep a secret before they heard it, and now wish they had asked first.',
    'A gift arrives for them at every turn of the season, each finer than the last, and never a name with it.',
    'They were the last to see a neighbour who has not come home, and they have told the story three slightly different ways.',
    'A thing they sold in good faith has turned out to be worth a great deal, and the buyer has stopped greeting them.',
    'Their mark is on a paper they do not remember signing, and the paper gives away something that is theirs.',
    'Two people who hate each other have each started being kind to them in the same week.',
    'They have noticed that every house they visit loses something small soon after, and others have noticed too.',
    'A child was left in their doorway with a note that names them and nothing else.',
    'They owe their life to someone who has now asked for one thing in return, and it is not a small thing.',
    'Somebody has been mending their fence and sweeping their step by night, and they do not find it kind.',
    "They gave evidence in a quarrel years ago, and the loser's family has moved in across the way.",
    'A thing they threw away has been brought back to them twice, wrapped, by someone who does not knock.',
    'They have learned by accident what a neighbour is truly worth, and the neighbour has learned that they know.',
    'A friend who seemed to be dying told them where something is hidden, and the friend has since recovered.',
    "They hold the only key to a neighbour's strongbox, and the neighbour has died without saying who should have it.",
    'Someone has been copying the way they dress and speak, and has started calling on the people they know.',
    'They kept quiet when someone else took the blame for a thing they did, and that person has just come to ask them why.',
    'A wager they made as a joke has been won by the other party, who is not treating it as a joke.',
    // HOOKS 1 (the chair's ruling of 2026-12-21: the list to 120); the second sheet, droppable by revert.
    'They promised a dying friend to look after someone, and that someone has turned out to have enemies.',
    'A neighbour has been wearing something that was buried with a member of their family.',
    'They have been given the wrong change, in their favour, by the same person three times running.',
    'Their roof was mended while they were away, and the bill has gone to someone they have never heard of.',
    'A song about them is being sung where they cannot quite hear the words.',
    'They share a name with someone who has done something unforgivable, and people have stopped asking which one they are.',
    'An old sweetheart has moved into the same street, married, and nods to them as if they had never met.',
    'They were given a fine thing in thanks, and have since seen its twin on someone who says theirs was stolen.',
    'Only one other person still alive knows what they did years ago, and that person has started drinking.',
    'They were chosen to hold the stakes in a wager, and one of the parties has died.',
    'They have been asked to stand sponsor to a child whose father nobody will name.',
    'Someone who did them a good turn asked only for their name in return, and has been using it.',
    "They wrote two letters in one evening and are fairly sure they sealed each in the other's cover.",
    'A thing they said in drink has become a promise in the mouths of those who heard it.',
    'They cannot find the paper that proves the roof over their head is theirs, and someone has politely asked to see it.',
    "A neighbour's child follows them everywhere and has started repeating what they say at home.",
    'They have been left a share in something by a person they wronged, and cannot tell whether it is forgiveness.',
    'Someone they turned away from their door on a bad night was found dead in the morning.',
    'They have paid a small sum every month for years for a reason nobody remembers, and the collector has just stopped coming.',
    'Two people have come to them separately to ask whether the other can be trusted.',
    'A thief they once caught and let go has done well since and come to thank them, a little too publicly.',
    'They buried a keepsake in the wrong place years ago, and someone is about to dig there.',
    'The friend who always loses to them at dice has started winning, and smiling.',
    'They have been asked to speak at a burial for someone they could not stand.',
    'A new neighbour knows the inside of their house too well for a first visit.',
    'They overpaid a debt by mistake, and the lender insists the sum was exact.',
    "They have been asked to keep a neighbour's savings safe from the neighbour's own family.",
    'Something they made or mended has been used to hurt someone.',
    "They know who has been stealing from a neighbour, and it is the neighbour's own child.",
    'A bargain they struck on a handshake is remembered differently by the other hand.',
    'They have been sent the bill for a funeral they did not order, for a person they do not know.',
    'Someone sits where they used to sit, and nobody has told them why.',
    'They were taught a remedy by their grandmother, and the last person they gave it to has not woken.',
    'A neighbour they nursed through an illness has left without thanks and has been speaking ill of the care.',
    'They kept a lost thing in hope of a reward, and now no reward is offered and the owner is in real need.',
    'An old enemy has asked, through a friend, to be forgiven before dying, and wants an answer today.',
    'A meal they cooked for a gathering made no one ill but one, and that one is important.',
    'They are the only witness to a kindness that the doer wants kept secret and the receiver wants known.',
    'People have begun asking their advice on a matter they know nothing about, because of something a friend said of them.',
    'They took the blame for something small long ago, and it is now being counted as the first of several.',
  ],
  small_settlement: [
    { text: 'Everyone in the settlement is behaving slightly differently towards a visitor from outside. Not unfriendly, careful.', excludes: ['crisis: under_siege', 'crisis: plague_onset'] }, // TAIL-TIES-2 (the inheritor of (T7)'s walk; the chair's ruling (T3)): an outsider comes only where the roads are open
    'There is a building no one talks about, goes into, or mentions. It is clearly maintained. No one will say by whom.',
    'The one who has lived here longest refuses to speak about a certain year, and nobody else remembers what happened in it.',
    'Something is left at the crossroads each new moon. No one admits to leaving it. It is always gone by morning.',
    'Two families who should be feuding are recently, unexpectedly civil. Neither will explain why.',
    'A child has been asking questions about a person no one has heard of, insisting this person lived here recently.',
    'The well gives good water. The spring above it dried up three years ago. No one mentions this.',
    { text: "They buried someone last season that they refer to only as 'the traveller'. They will not say more.", crisis: ['any'] }, // BAR5-THINGS (LAW 5): last season's burial: true in any crisis
    'The family that has always mended the common track says it is theirs to close, and has closed it.',
    "A cow belonging to one family was found dead in another family's field, and the two families no longer speak.",
    'Someone has been moving the boundary stones at night, a little each time, always in the same direction.',
    'A couple from two families who do not speak have been seen together, and both families have noticed.',
    { text: 'The person who settled every quarrel here has died, and two neighbours both expect to take their place.', needs: ['crisis: succession'] }, // TAIL-TIES, the chair's ruling (T3): the one who settled every quarrel is dead only where the seat stands open
    'A pedlar who comes every spring did not come this year, and the goods everyone ordered were paid for in advance.',
    'Someone has been taking eggs and bread from doorsteps, a little at a time, and nobody has caught them.',
    { text: 'An outsider has offered to buy the best field for twice what it is worth, and the owner is tempted.', excludes: ['crisis: under_siege', 'crisis: plague_onset'] }, // TAIL-TIES-2 (the inheritor of (T7)'s walk; the chair's ruling (T3)): an outsider comes only where the roads are open
    'The oldest family has started keeping its children indoors after dark, and will not say what they saw.',
    'A letter came for a neighbour who has been dead for years, and the seal on it is one nobody here knows.',
    // HOOKS 1 (the owner's order of 2026-12-21: larger stores): the list doubled.
    'The bell that calls people in was rung last night, and everyone was already home.',
    'One house keeps a place laid at table for someone, and the family gives a different name each time they are asked.',
    'Every household has been missing one small thing since the last feast, and nobody wants to be the first to accuse.',
    'A stone with a name cut in it was turned up in digging, and the name is that of someone still alive.',
    'Two neighbours have not spoken in half a lifetime, and one has just sent the other a gift.',
    'Somebody has been mending things by night, a gate, a roof, a broken step, and nobody will own to it.',
    'The dogs here all bark at one doorway and nowhere else.',
    'A sum collected for the common need has been counted by three people, who reached three totals.',
    'The best house has stood empty since its family left, and a light was seen in it this week.',
    'Children here have a counting rhyme that names a neighbour, and the neighbour wants to know who taught it to them.',
    'Everyone agrees there was a fire once, and no two people agree on which house it was.',
    'One household has stopped coming to gatherings, sends its share on time, and has hung its shutters with cloth.',
    'Someone has been leaving a share of everything at one door, and the people behind that door say they never asked.',
    'A marriage everyone expected has been called off, and both families are being very polite about it.',
    'The oldest tree on the boundary was felled in the night, and it stood on the line between two holdings.',
    'Someone has paid what one family owed to every neighbour at once, and the family is more frightened than pleased.',
    'A grave marker has been moved a few paces, neatly, and the ground under its old place has been dug.',
    'People here have begun barring their doors, which they never did, and nobody will say what started it.',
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
  welcoming: 'Offers information freely, and asks questions that sound like interest, not prying.',
  transactional: 'Cooperative within clear limits; every exchange has an implicit value.',
  cautious: 'Answers questions without volunteering; watches who you talk to next.',
  dismissive: 'Polite but brief; makes clear their time is limited.',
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
    straight: "Glad to talk, and says plainly what they know and what they don't.",
    warm: 'Makes you welcome, finds you a seat, and helps without counting the cost.',
    careful: 'Friendly, but takes their time; hears the whole question before answering it.',
    sharp: 'Friendly and quick; by the end of the talk they know more about you than you do about them.',
    dutiful: 'Open with you until your business touches the people they answer for; then they close up.',
    price: 'Free with talk and small favours, and remembers every one when they want something back.',
    lofty: 'Gracious in the way of someone doing you a kindness, and expects to be thanked for it.',
    guarded: 'Friendly on the surface, but soon asks where you are staying and who sent you.',
    slippery: 'Tells you what you want to hear, and the story changes with who else is listening.',
    hard: 'Pleasant until crossed; then the warmth goes at once and does not come back.',
    shirking: 'Promises help easily, and is hard to find when the time comes to give it.',
    dealmaker: 'Friendly and useful, and already working out what you might be worth to them.',
  }),
  transactional: Object.freeze({
    straight: 'Names a fair price, keeps to it, and expects you to keep to yours.',
    warm: 'Strikes a bargain, then gives a little more than was agreed.',
    careful: 'Wants every term settled before anything changes hands, and writes it down.',
    sharp: 'Bargains well, and spots a weak offer before you finish making it.',
    dutiful: 'Deals fairly with you, but never against the people they serve.',
    price: 'Everything has a price, and the price rises the more you seem to need it.',
    lofty: 'Deals with you as a favour, and lets you know the terms are theirs to set.',
    guarded: 'Trades in coin, not talk; asks nothing about you and says nothing of their own business.',
    slippery: 'Agrees quickly, and the terms are never quite what you remember agreeing to.',
    hard: 'Holds you to every word of a deal and collects in full, whatever it costs you.',
    shirking: 'Takes the deal, then does as little as the deal allows.',
    dealmaker: 'Helps you as far as it pays them to, and no further.',
  }),
  cautious: Object.freeze({
    straight: 'Answers what you ask truthfully, and offers nothing beyond it.',
    warm: 'Kind but careful; helps once they know who you are and why you came.',
    careful: 'Answers slowly, checks what you say against what they know, and gives little at a first meeting.',
    sharp: 'Says little, watches closely, and notices what you leave out.',
    dutiful: 'Asks your business first, and weighs it against the people they look after.',
    price: 'Says little until it is clear what you can offer.',
    lofty: 'Keeps you at a distance, and makes you prove you are worth their time.',
    guarded: 'Answers questions without volunteering anything, and watches who you talk to next.',
    slippery: 'Gives careful answers that are true as far as they go, and they never go far.',
    hard: 'Treats every question as a possible threat, and remembers who asked it.',
    shirking: 'Keeps out of trouble by keeping away from you, and sends you to someone else when they can.',
    dealmaker: 'Holds back until they see what knowing you might get them.',
  }),
  dismissive: Object.freeze({
    straight: 'Brief and blunt; tells you what they think of your request and goes back to work.',
    warm: 'Busy, but not unkind; points you to someone who can help.',
    careful: 'Polite, brief and busy; asks you to come back when they have time.',
    sharp: 'Hears you out for a moment, decides you are not worth more, and says so.',
    dutiful: 'Has no time for strangers while their own people need them.',
    price: 'Has no time for you unless you are buying.',
    lofty: 'Barely looks up; you are plainly beneath their notice.',
    guarded: 'Cuts the talk short and gives no reason.',
    slippery: 'Agrees with everything you say, to be rid of you sooner.',
    hard: 'Curt to the point of rudeness, and does not care how it lands.',
    shirking: 'Waves you off; whatever you need is somebody else\'s job.',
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
        'Genuinely helpful, or indistinguishable from it. Knowledgeable, generous with information, nothing that raises concern.',
      disposition: 'welcoming',
      behaviour: 'Volunteers information before you ask. Seems invested in your success here.',
    },
    {
      impression: 'Friendly and community-minded. The kind of person other residents speak well of.',
      disposition: 'welcoming',
      behaviour: 'Knows everyone, introduces you to people, seems like the natural first contact for newcomers.',
    },
    {
      impression: "Warm, a little effusive. The first person to make you feel you've arrived somewhere safe.",
      disposition: 'welcoming',
      behaviour: 'Asks good questions about your journey. Remembers the answers.',
    },
  ],
  compromised_presents_professional: [
    {
      impression: 'Efficient and correct in every interaction. The manner of someone following procedure.',
      disposition: 'transactional',
      behaviour: "Processes requests quickly. Doesn't ask about things that aren't their business.",
    },
    {
      impression: 'Reserved. Appropriately cautious with strangers. You would be too, in their position.',
      disposition: 'cautious',
      behaviour: 'Asks reasonable questions. Gives reasonable answers. Nothing out of the ordinary.',
    },
    {
      impression:
        'Busy. The impression of someone with real responsibilities who is giving you an appropriate portion of their attention.',
      disposition: 'transactional',
      behaviour: 'Helpful within the limits of their role. Refers you to others for anything outside it.',
    },
  ],
  significant_presents_ordinary: [
    {
      impression: 'Unremarkable. The particular invisible quality of someone who has spent years not being noticed.',
      disposition: 'transactional',
      behaviour: 'Answers questions. Asks nothing. Remembers more than they show.',
    },
    {
      impression: 'Tired and ordinary. The manner of someone who is carrying less than they are.',
      disposition: 'transactional',
      behaviour: 'Cooperative. Unassuming. Easy to overlook.',
    },
    {
      impression: 'Quiet, neighbourly. The impression of someone with a small life and modest concerns.',
      disposition: 'welcoming',
      behaviour: "Helpful in the small practical ways that don't invite scrutiny.",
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
  return row.votes === 'both' ? !sharesPower(a, b) : !sharesPower(a, a);
};
const closureFor = (row, a, b) => (row && typeof row === 'object' && typeof row.twin === 'function'
  && ((row.sharedTrade && pairTradeKnown(a, b) && !pairSharesTrade(a, b)) || (row.votes && voteUnheld(row, a, b))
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
        `${r.name} lends ${s.name}'s business an honest name, and ${s.name} gets ${r.name}'s goods into markets the law keeps closed.`, colour: true },
      { line: (r, s) =>
        `${r.name}'s account books look clean because ${s.name} keeps certain sales out of them. Both of them grow richer for it.`, colour: true },
      { line: (r, s) =>
        `${s.name} pays ${r.name} for a respectable name, and ${s.name}'s goods travel under it, past inspectors who never look inside.`, colour: true },
      { line: (r, s) =>
        `${r.name} signs the import papers and ${s.name} decides what is actually in the crates. The warehouse keeps two inventories, and only one is shown to the customs house.`, excludes: ['crisis: under_siege'] }, // BAR3-PEOPLE (P1): nothing moves by road or through customs under a siege (a declared line is no colour line: R-AO)
      { line: (r, s) =>
        `${s.name}'s money buys ${r.name}'s stock at full price and sells it back through stalls that pay no market dues. Both of them call it a partnership.`, needs: ["market"] },
      { line: (r, s) =>
        `${r.name}'s shop front is real, the trade is real, and a third of the coin that passes through it belongs to ${s.name}.`, colour: true },
      { line: (r, s) =>
        `${r.name} vouches for ${s.name}'s people at the guild hall. In return, ${s.name}'s people keep ${r.name}'s carts moving on roads where other carts are stopped.`, excludes: ['crisis: under_siege'] }, // BAR3-PEOPLE (P1): nothing moves by road or through customs under a siege (a declared line is no colour line: R-AO)
      { line: (r, s) =>
        `${r.name} holds the licence, ${s.name} supplies the goods, and the profit is split in a back room on the first of every month.`, colour: true },
    ], ['economy', 'criminal']),
    tension: pairProse('t', [
      { line: (r, s) => `If ${r.name} is investigated, ${s.name} is implicated, and the other way round. Both know it, and neither mentions it.`, colour: true },
      { line: (r, s) => `A clerk has begun checking ${r.name}'s ledgers against each other. Neither ${r.name} nor ${s.name} has decided what to do about it.`, colour: true },
      { line: (r, s) => `One profitable season more, ${r.name} keeps saying. The seasons keep being profitable.`, excludes: ['crisis: under_siege'] }, // BAR3-PEOPLE (P1): nothing moves by road or through customs under a siege (a declared line is no colour line: R-AO)
      { line: (r, s) =>
        `${s.name} wants to move a larger cargo through ${r.name}'s warehouse next month. ${r.name} has not agreed and has not refused.`, colour: true },
      (r, s) =>
        `A customs officer has asked ${r.name} for the names of every supplier. ${s.name}'s name is missing from the list, and the officer has noticed the gap.`,
      { line: (r, s) =>
        `${r.name} has started paying off the guild debts that tied the two of them together. ${s.name} reads it as a plan to leave.`, colour: true },
      { line: (r, s) =>
        `${s.name} has been seen at ${r.name}'s door in daylight. That was never part of the arrangement.`, colour: true },
      { line: (r, s) => `${r.name}'s eldest has found the second ledger and asked what ${s.name}'s initials mean.`, colour: true },
    ], ['economy', 'criminal']),
    type: 'patron_client',
  },
  econ_crim_exploitation: {
    label: 'Protection Arrangement',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${s.name}'s operation charges ${r.name} a "security fee" that is, in practice, a protection racket. ${r.name} pays without complaint because the alternative is worse.`, colour: true },
      { line: (r, s) =>
        `Every month ${r.name} pays ${s.name} for protection against dangers that would, on inspection, trace back to ${s.name}. Both sides account for it as a cost of doing business.`, colour: true },
      { line: (r, s) =>
        `${s.name} collects a "security fee" from ${r.name}, and what it buys is that ${s.name}'s people stay away. ${r.name} pays on the day it falls due.`, colour: true },
      { line: (r, s) =>
        `${r.name} pays ${s.name} a tenth of every sale. The one season ${r.name} paid late, a storehouse burned.`, colour: true },
      { line: (r, s) =>
        `${s.name}'s collectors visit ${r.name} on the same day each month and leave with a sealed purse. Nobody in the street watches them go.`, colour: true },
      { line: (r, s) =>
        `${r.name} owes ${s.name} for protection that was never asked for and cannot be cancelled. The debt is renewed in person, at the door.`, colour: true },
      { line: (r, s) =>
        `${s.name} sets the fee, ${r.name} pays it, and the price goes on every customer's bill without a line of its own.`, colour: true },
      { line: (r, s) =>
        `${r.name}'s premises are the only ones on the row that have never been robbed. ${s.name} reminds ${r.name} of this when the fee is due.`, colour: true },
    ], ['economy', 'criminal']),
    tension: pairProse('t', [
      { line: (r, s) => `${r.name} is quietly documenting every payment. Someone is being prepared for a fall.`, colour: true },
      { line: (r, s) => `The fee went up this quarter without explanation. ${r.name}'s patience is a finite ledger.`, colour: true },
      { line: (r, s) => `A rival crew has offered ${r.name} a better rate. Accepting would be a declaration of war on ${s.name}.`, colour: true },
      { line: (r, s) => `${r.name} has hired two guards of their own. ${s.name} has asked, politely, what they are for.`, colour: true },
      { line: (r, s) =>
        `${s.name} wants a cut of ${r.name}'s new venture before it opens. The fee was never meant to grow with the business.`, colour: true },
      { line: (r, s) =>
        `${r.name} missed this month's payment by three days. ${s.name} has not sent anyone yet, and that is worse.`, colour: true },
      { line: (r, s) =>
        `${r.name} has written to the magistrate about ${s.name}'s collectors. The letter sits unsent in ${r.name}'s desk.`, needs: ["court"] }, // BAR6-PEOPLE (LAW 5 widened, office): a magistrate sits only where a court does
      { line: (r, s) =>
        `${s.name}'s collector was found drunk with ${r.name}'s purse still sealed. Someone will have to explain the delay to ${s.name}.`, colour: true },
    ], ['economy', 'criminal']),
    type: 'debtor_creditor',
  },
  mil_crim_corruption: {
    label: 'Corrupt Arrangement',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${r.name} receives regular payments from ${s.name}'s organization in exchange for knowing where ${r.name}'s people will be, and when. Both maintain professional courtesy in public.`, colour: true },
      { line: (r, s) =>
        `${s.name}'s operation runs on a schedule ${r.name} provides: where ${r.name}'s people will be, and where they will not. In public the two exchange formal nods.`, colour: true },
      { line: (r, s) =>
        `${r.name}'s people are never where ${s.name}'s crew is working, and ${s.name}'s silver pays for the favour.`, colour: true },
      { line: (r, s) =>
        `${r.name} takes ${s.name}'s silver every quarter day and looks the other way when ${s.name}'s people pass. Each treats the other as a reliable colleague.`, colour: true },
      { line: (r, s) =>
        `${s.name}'s people are never troubled by anyone who answers to ${r.name}. The arrangement is three years old and has never been put in writing.`, colour: true },
      { line: (r, s) =>
        `${r.name} warns ${s.name} before ${r.name}'s people are sent out, and sends them after the competitors ${s.name} names. The watch reports show a fine record of arrests.`, needs: ["watch"] },
      { line: (r, s) =>
        `When ${s.name}'s crew needs a blind eye, ${r.name} turns one. When ${r.name} needs to show results, ${s.name} supplies someone to blame.`, colour: true },
      { line: (r, s) =>
        `${r.name} chooses where ${r.name}'s people go, and ${s.name} pays for their routes. The streets ${s.name} uses are the quietest in the settlement.`, colour: true },
    ], ['military', 'criminal']),
    tension: pairProse('t', [
      { line: (r, s) =>
        `Someone with a hold over ${r.name} has started asking why ${s.name}'s people never meet any trouble. ${r.name} or ${s.name} will have to act before the other does.`, colour: true },
      { line: (r, s) => `An honest newcomer has joined ${r.name}'s people. Both parties consider this a problem.`, colour: true },
      { line: (r, s) => `${s.name}'s payments to ${r.name} have started arriving late. In this trade, late is a message.`, colour: true },
      { line: (r, s) =>
        `${r.name} has risen in standing this year, and ${s.name} expects the price of silence to stay the same. ${r.name} does not.`, colour: true },
      { line: (r, s) =>
        `One of ${s.name}'s runners was caught by people ${r.name} does not command. The runner knows both their names.`, colour: true },
      { line: (r, s) =>
        `${s.name} has asked ${r.name} to forget something that three other people have already seen.`, colour: true },
      { line: (r, s) =>
        `${r.name}'s quarter-day payment from ${s.name} arrived with a name attached: someone ${s.name} wants dealt with.`, colour: true },
      { line: (r, s) =>
        `Someone has started counting the coin in ${r.name}'s house against what ${r.name} is known to earn. ${s.name} is watching the count.`, colour: true },
    ], ['military', 'criminal']),
    type: 'ally',
  },
  mil_crim_suppression: {
    label: 'Active Suppression',
    desc: pairProse('d', [
      { line: (r, s) => `${r.name} has made dismantling ${s.name}'s operation a personal priority. The feeling is mutual.`, colour: true },
      { line: (r, s) => `${r.name} keeps a file on ${s.name}'s operation that grows by the week; ${s.name} keeps one on ${r.name} that is already complete.`, colour: true },
      { line: (r, s) => `The feud between ${r.name} and ${s.name} is fought with informants, threats and favours called in. Neither side counts it as winnable; neither will stop.`, colour: true },
      { line: (r, s) => `${r.name} has driven ${s.name}'s people out of three houses this year. ${s.name} has opened four.`, colour: true },
      { line: (r, s) =>
        `${r.name} wants ${s.name} in a cell and has said so before the council. ${s.name} has answered by paying two of ${r.name}'s informants.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
      { line: (r, s) =>
        `${s.name}'s people know the habits of ${r.name}'s people by heart, and ${r.name}'s people know which taverns ${s.name} uses. Neither side has made the move that counts.`, needs: ["institution: tavern"] },
      { line: (r, s) =>
        `${r.name} and ${s.name} are open enemies. Every move ${r.name} makes against ${s.name} costs ${s.name} money, and every month ${s.name} survives costs ${r.name} standing.`, colour: true },
      { line: (r, s) =>
        `${r.name} pushes ${s.name}'s operation out street by street, and ${s.name} moves it one street ahead. The chase has lasted two winters.`, colour: true },
    ], ['military', 'criminal']),
    tension: pairProse('t', [
      { line: (r, s) => `${s.name} has leverage on someone close to ${r.name}. It hasn't been used yet.`, colour: true },
      { line: (r, s) => `${r.name} could end it with one blow, and keeps holding back. Nobody knows why.`, colour: true },
      { line: (r, s) => `Someone among ${r.name}'s people reports to ${s.name}. ${r.name} knows it, and does not know who.`, colour: true },
      { line: (r, s) =>
        `${r.name} has a witness willing to name ${s.name} before a magistrate. ${s.name} knows where the witness lives.`, needs: ["court sits"] }, // BAR6-PEOPLE (LAW 5 widened, office): a magistrate sits only where a court does; FAULTS-WATCH FR25 (b): `court sits`, as it reads at the draw
      { line: (r, s) =>
        `${s.name} has offered ${r.name} a truce and a purse. ${r.name} has not answered, which ${s.name} counts as progress.`, colour: true },
      { line: (r, s) =>
        `${r.name}'s best informant inside ${s.name}'s crew has stopped reporting. Nobody has seen the informant for nine days.`, colour: true },
      { line: (r, s) =>
        `${s.name} has brought a claim against ${r.name} for what ${r.name}'s people did last month. The case comes before the council this season.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"] }, // BAR5-THINGS (LAW 4 "the notary"): the claim names no advocate, which no legal house may keep; the council hears it
      { line: (r, s) =>
        `${r.name} has been told to leave ${s.name} alone by someone ${r.name} cannot refuse. Nobody has said why.`, colour: true },
    ], ['military', 'criminal']),
    type: 'enemy',
  },
  econ_mil_contract: {
    label: 'Security Contract',
    desc: pairProse('d', [
      (r, s) =>
        `${r.name} pays ${s.name}'s fighters to guard ${r.name}'s goods and nobody else's. It has gone on so long that no one in authority asks about it any more.`,
      { line: (r, s) =>
        `${r.name} pays ${s.name}'s people well and exclusively, and in return certain cargoes move unescorted and uninspected. The arrangement predates every official who might question it.`, colour: true },
      { line: (r, s) =>
        `The contract between ${r.name} and ${s.name} is renewed annually with a handshake; what it actually covers has never been written down anywhere.`, colour: true },
      { line: (r, s) =>
        `${s.name}'s people guard ${r.name}'s goods and wagons for a fixed fee each season. ${r.name} pays on time and asks for nothing in writing.`, colour: true },
      { line: (r, s) =>
        `${r.name} is ${s.name}'s largest client and ${s.name} is ${r.name}'s only protection. Each would be badly hurt by losing the other.`, colour: true },
      { line: (r, s) =>
        `${s.name}'s people wear ${r.name}'s colours and take ${r.name}'s orders without question. No magistrate has a say over them.`, colour: true },
      { line: (r, s) =>
        `${r.name} began paying ${s.name}'s people after the last caravan was lost. No caravan has been lost since, and ${s.name}'s fee has doubled.`, excludes: ['crisis: under_siege'] }, // BAR5-THINGS (LAW 5): caravans that still run are a siege's to deny
      { line: (r, s) =>
        `${s.name} answers to ${r.name}'s purse before any other authority. Everyone in the settlement knows which way ${s.name}'s people would march.`, colour: true },
    ], ['economy', 'military']),
    tension: pairProse('t', [
      { line: (r, s) =>
        `The contract is up for renewal. ${s.name} has been approached by a competitor. ${r.name} doesn't know yet.`, colour: true },
      { line: (r, s) => `${s.name}'s people have started asking what exactly they are guarding. ${r.name} prefers them incurious.`, colour: true },
      { line: (r, s) => `The last shipment was short, and ${r.name} and ${s.name} each privately blame the other. The next one will settle the question.`, colour: true },
      { line: (r, s) =>
        `${r.name} has cut ${s.name}'s fee by a fifth. ${s.name}'s people still guard the wagons, but more slowly.`, colour: true },
      { line: (r, s) => `${s.name} has taken silver from someone besides ${r.name}, and ${r.name} has learned who.`, colour: true },
      { line: (r, s) =>
        `One of ${s.name}'s people was killed protecting ${r.name}'s cargo. ${s.name} wants compensation the contract does not mention.`, colour: true },
      { line: (r, s) =>
        `The council wants ${s.name}'s people answerable to the council alone. ${r.name} loses the contract's whole value if it agrees.`, needs: ["watch","ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
      { line: (r, s) => `${r.name} has asked ${s.name} to escort a cargo with no manifest. ${s.name} has named a price.`, colour: true },
    ], ['economy', 'military']),
    type: 'patron_client',
  },
  rel_mil_crusader: {
    label: 'Sacred Commission',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${r.name} preaches and ${s.name} enforces, so whoever crosses one of them answers to both.`, colour: true },
      { line: (r, s, f) =>
        `What ${r.name} preaches from the pulpit on the holy day, ${s.name}'s ${f.body} enforces in the street that week.`, colour: true },
      { line: (r, s, f) =>
        `${r.name} blesses whatever ${s.name}'s ${f.body} enforces, and nobody dares ask which of the two has the final word.`, colour: true },
      { line: (r, s, f) =>
        `${r.name} preaches the cause and ${s.name} raises the fighters. The shrine's coffers pay for the ${f.body}'s swords.`, needs: ["institution: temple"] },
      { line: (r, s, f) =>
        `${s.name}'s ${f.members} take their oaths before ${r.name}'s altar. To ${r.name}'s faithful, ${s.name}'s orders carry the weight of scripture.`, colour: true },
      { line: (r, s) =>
        `${r.name} names the settlement's enemies from the pulpit, and ${s.name} rides against them within the week.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} hold the settlement between faith and force. The two of them meet after every service to agree the week's orders.`, colour: true },
      { line: (r, s) =>
        `${s.name} carries ${r.name}'s banner on every patrol. Crossing ${s.name} is treated as heresy, and heresy is punished by ${s.name}.`, colour: true },
    ], ['religious', 'military']),
    tension: pairProse('t', [
      { line: (r, s) => `${r.name} and ${s.name} disagree on a question of method that neither will put into writing.`, colour: true },
      { line: (r, s) => `A penitent has brought ${r.name} a case that pits doctrine against ${s.name}'s order. It has not been resolved, and it will not stay private.`, colour: true },
      { line: (r, s) => `The crowd that obeys them both has begun to notice it is one crowd. So has ${s.name}.`, colour: true },
      { line: (r, s, f) =>
        `${r.name} has declared a holy day on which no ${f.member} may bear arms. ${s.name} has a patrol scheduled for it.`, colour: true },
      { line: (r, s) =>
        `${s.name}'s people have started praying at a different shrine. ${r.name} counts the empty places at every service.`, needs: ["institution: temple"] },
      { line: (r, s) =>
        `${r.name} wants an armed march against a rival sect. ${s.name} has counted the cost in men and wants to wait a year.`, colour: true },
      (r, s, f) =>
        `A ${f.member} under ${s.name} stands accused of sacrilege. ${r.name} demands a church trial; ${s.name} wants a court-martial.`,
      { line: (r, s) => `${s.name} has started giving orders in the name of the faith without consulting ${r.name}.`, colour: true },
    ], ['religious', 'military']),
    type: 'ally',
  },
  rel_crim_fraud: {
    label: 'Institutional Cover',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${r.name}'s good name gives ${s.name}'s crew a respectable face, a room to meet in, and a reason for money nobody could otherwise explain.`, colour: true },
      { line: (r, s) =>
        `${s.name}'s money goes into ${r.name}'s alms box and comes out clean, and nobody checks ${r.name}'s accounts.`, colour: true },
      { line: (r, s) =>
        `${r.name} lends the holiness and ${s.name} brings the money, and the faithful, knowing nothing, provide the cover.`, colour: true },
      { line: (r, s) =>
        `${s.name}'s crew meets in the crypt beneath ${r.name}'s shrine after evening prayers. ${r.name} keeps the only key.`, needs: ["institution: temple"] },
      { line: (r, s) =>
        `${r.name} records ${s.name}'s payments as gifts from a pious donor. The donor has never attended a service.`, colour: true },
      { line: (r, s) =>
        `${s.name} funds ${r.name}'s alms, and ${r.name} vouches for ${s.name}'s good character to anyone who asks. Both are paid in the same coin.`, colour: true },
      { line: (r, s) =>
        `${r.name}'s charity runs the soup kitchen, and ${s.name}'s couriers collect their parcels from the kitchen's back door.`, colour: true },
      { line: (r, s) =>
        `${r.name} hears ${s.name}'s confession each week and keeps ${s.name}'s accounts each month. Neither duty is written down.`, colour: true },
    ], ['religious', 'criminal']),
    tension: pairProse('t', [
      { line: (r, s) => `${r.name} has a genuine crisis of conscience that ${s.name} is not prepared to accommodate.`, colour: true },
      { line: (r, s) => `A visiting cleric has asked to audit the shrine's books. ${s.name} has offered to handle it.`, needs: ["institution: temple"] },
      { line: (r, s) => `${r.name} has started keeping a second set of records. Confession, of a kind.`, colour: true },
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
        `When ${s.name}'s network needs a seal copied, a face forgotten, or a document aged thirty years, the work arrives through ${r.name} and is never signed.`, colour: true },
      { line: (r, s) =>
        `${r.name} takes commissions from ${s.name} that no guild register records: small workings, expertly done, each one deniable and none of them innocent.`, colour: true },
      { line: (r, s) =>
        `${r.name} brews what ${s.name} sells: sleeping draughts, truth-tinctures, and inks that vanish after a day.`, colour: true },
      { line: (r, s) =>
        `${s.name} brings ${r.name} the jobs and the payment, and ${r.name} asks no questions about who the work is for.`, colour: true },
      { line: (r, s) => `${r.name}'s workshop has a back door, and ${s.name}'s couriers are the only ones who use it.`, colour: true },
      { line: (r, s) =>
        `${r.name} supplies ${s.name}'s network with wards against detection. Each ward is sold at triple the guild price.`, needs: ["guild"] },
      { line: (r, s) =>
        `${s.name} pays ${r.name} a retainer to be ready at any hour. Twice this year, ${r.name} has been called out before dawn.`, colour: true },
    ], ['magic', 'criminal']),
    tension: pairProse('t', [
      { line: (r, s) =>
        `The last commission left traces that a determined investigator might find. ${r.name} is reconsidering the relationship.`, colour: true },
      { line: (r, s) => `${s.name} has begun asking for workings of a different order: the kind with witnesses. ${r.name} has not yet said no.`, colour: true },
      { line: (r, s) => `Another practitioner has noticed ${r.name}'s signature in the residue. Professional courtesy has limits.`, colour: true },
      { line: (r, s) =>
        `${r.name}'s apprentice has started asking where the night commissions go. ${s.name} has noticed the apprentice.`, colour: true },
      { line: (r, s) => `${s.name} owes ${r.name} for three months of work and has offered information instead of coin.`, colour: true },
      { line: (r, s) =>
        `A ward ${r.name} made for ${s.name} failed during a robbery. ${s.name} blames the ward; ${r.name} blames the thief.`, colour: true },
      { line: (r, s) =>
        `The guild has summoned ${r.name} to explain a shortfall in licensed components. ${s.name}'s orders account for the missing stock.`, needs: ["guild"] },
      { line: (r, s) =>
        `${r.name} has been offered a guild post that requires a clean record. ${s.name} has a list of everything ${r.name} has made.`, needs: ["guild"] },
    ], ['magic', 'criminal']),
    type: 'patron_client',
  },
  gov_econ_dependence: {
    label: 'Financial Dependence',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${r.name} pays for the common works with money borrowed from ${s.name}. ${r.name} cannot cross ${s.name}, and ${s.name} makes sure ${r.name} remembers it.`, colour: true },
      { line: (r, s) =>
        `${s.name} holds the debts ${r.name} has run up, and so ${s.name} decides what ${r.name} can afford to do.`, colour: true },
      { line: (r, s) =>
        `Every civic project ${r.name} announces has first been costed, quietly, in ${s.name}'s counting-room. The public believes the order is the other way around.`, colour: true },
      { line: (r, s) =>
        `${r.name}'s treasury borrowed from ${s.name} to cover a bad harvest and has never cleared the debt. The interest is paid before the wages.`, colour: true }, // BAR6-PEOPLE (10d-purse, C66113): no YEARLY borrowing, which the economy desk's yearly surplus denies; the old debt stands
      { line: (r, s) =>
        `${s.name} holds the settlement's tax rolls as security for its loans. ${r.name} cannot raise a levy without ${s.name}'s clerks counting it first.`, colour: true },
      { line: (r, s) =>
        `${r.name} owes ${s.name} more than the settlement collects in two years of taxes. ${s.name} is paid first, every quarter.`, colour: true },
      { line: (r, s) =>
        `${s.name} lends and ${r.name} spends. The council's decisions are made in ${r.name}'s chamber and approved in ${s.name}'s counting-house.`, needs: ["institution: bank","ruling body"], excludes: ["ruler: lord","ruler: occupier"] }, // COHERENCE-POWERS-2: no counting-house where the town has no bank
      { line: (r, s) => `${r.name} holds office on ${s.name}'s credit. Every loan renewed adds one more condition to the next.`, colour: true }, // BAR4-PEOPLE (C37293, WEAK): the government's card holds an office, not always the seat (20 of 21 printings on the 720)
    ], ['government', 'economy']),
    tension: pairProse('t', [
      { line: (r, s) => `${r.name} has identified an alternative creditor. ${s.name} has heard the same rumour.`, colour: true },
      { line: (r, s) => `The interest falls due at midsummer and the treasury will not cover it. ${s.name} has already drafted the terms of the extension.`, colour: true },
      { line: (r, s) => `One camp on the council wants the debt repudiated outright. ${r.name} has stopped disagreeing in public.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
      { line: (r, s) =>
        `${s.name} has asked for a seat on the council as a condition of the next loan. ${r.name} has three weeks to answer.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier","seat held"] }, // BAR6-PEOPLE (10d-seat, C66115): never a seat its asker holds
      { line: (r, s) =>
        `${r.name} has proposed a new tax to clear the debt. ${s.name}'s friends on the council will vote against it.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
      { line: (r, s) =>
        `${s.name} is calling in a third of the debt at once. ${r.name} has until the next quarter day to find it.`, colour: true },
      { line: (r, s) =>
        `${r.name} has started borrowing small sums from ${s.name}'s rivals. ${s.name}'s clerks have seen the receipts.`, colour: true },
      { line: (r, s) =>
        `${s.name} has refused credit for the winter grain stores. ${r.name} must choose between the creditor and the granary.`, needs: ["institution: granary"] },
    ], ['government', 'economy']),
    type: 'debtor_creditor',
  },
  gov_mil_friction: {
    label: 'Jurisdictional Tension',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${r.name} and ${s.name} have argued for years over where ${r.name}'s authority ends and ${s.name}'s begins, and neither has given ground.`, colour: true },
      { line: (r, s) =>
        `${r.name} gives orders that ${s.name} treats as advice, and ${s.name} acts in ways ${r.name} calls disobedience.`, colour: true },
      { line: (r, s) =>
        `The line between ${r.name}'s authority and ${s.name}'s has been redrawn four times, and each of them still follows whichever version suits them.`, colour: true },
      { line: (r, s, f) =>
        `${r.name} controls the ${f.body}'s pay and ${s.name} controls its swords. Each uses their half to bargain for the other's.`, colour: true },
      { line: (r, s) =>
        `${s.name} reports to ${r.name} on paper and to no one in practice. ${r.name} has three letters of complaint unanswered.`, colour: true },
      { line: (r, s) =>
        `${r.name} wants the watch under civil command; ${s.name} wants the council out of the barracks. They meet monthly and settle nothing.`, needs: ["watch","garrison","ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
      { line: (r, s) =>
        `${r.name} sets the curfew and ${s.name} decides whether to enforce it. The two have not agreed on a curfew in a year.`, colour: true },
      { line: (r, s) =>
        `${s.name} answers ${r.name}'s summons late and leaves early. ${r.name} now issues them in writing so the delays are on record.`, colour: true },
    ], ['government', 'military']),
    tension: pairProse('t', [
      { line: (r, s) => `An incident is coming that will force the issue between ${r.name} and ${s.name}, and both are positioning for it.`, colour: true },
      { line: (r, s) => `A prisoner is held under ${r.name}'s authority and ${s.name}'s at once, and neither will release the paperwork first.`, colour: true },
      (r, s) => `${s.name} has begun drilling in the square without asking. ${r.name} has begun writing letters to the capital.`,
      { line: (r, s, f) =>
        `${r.name} has cut the ${f.body}'s pay to fund the market repairs. ${s.name} has told the ${f.members} who signed the order.`, needs: ["market"] },
      { line: (r, s) =>
        `${s.name} arrested a councillor's son without ${r.name}'s warrant. ${r.name} has demanded his release by tomorrow.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
      { line: (r, s) =>
        `${r.name} has asked the capital to replace ${s.name}. ${s.name} has asked the capital to dissolve ${r.name}'s council.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
      { line: (r, s) =>
        `A riot is expected on the next market day, and ${r.name} and ${s.name} have issued opposite orders for it.`, needs: ["market"] },
      { line: (r, s, f) =>
        `${s.name} has begun collecting a road toll for the ${f.body}. ${r.name} calls it theft from the treasury.`, colour: true },
    ], ['government', 'military']),
    type: 'political',
  },
  peer_rivalry: {
    label: 'Professional Rivalry',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${r.name} and ${s.name} want the same thing and compete hard for it, but neither has let it turn into hatred.`, colour: true },
      { line: (r, s) =>
        `Only one of ${r.name} and ${s.name} can come out ahead, and both know it. They stay polite and give no ground.`, colour: true },
      { line: (r, s) =>
        `Every gain ${r.name} makes, ${s.name} answers within the season, and people here have learned to expect it.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} bid for the same contracts and sit at the same tables. Each counts the other's wins more carefully than their own.`, colour: true, sharedTrade: true, // BAR2-PEOPLE-2 (PP3b): a present shared trade; its twin where the pair shares none
        twin: (r, s) => `${r.name} and ${s.name} sit at the same tables and want the same things from them. Each counts the other's wins more carefully than their own.` },
      { line: (r, s) =>
        `${r.name} and ${s.name} trained together and have competed ever since. The settlement keeps score, and so do they.`, colour: true },
      { line: (r, s) =>
        `${r.name} wants ${s.name}'s position, and ${s.name} wants ${r.name}'s reputation. They are civil in public and unforgiving in private.`, colour: true },
      { line: (r, s) =>
        `Every client ${r.name} wins is one ${s.name} lost, and the reverse. The two keep a polite distance and an exact tally.`, colour: true, sharedTrade: true, // BAR2-PEOPLE-2 (PP3b)
        twin: (r, s) => `Every friend ${r.name} wins is one ${s.name} lost, and the reverse. The two keep a polite distance and an exact tally.` },
      { line: (r, s) =>
        `${r.name} and ${s.name} are rivals for the same patron's favour. Each has spent the year trying to be first through the patron's door.`, colour: true },
    ], null, false, [ // GOALS-1 (GR3 for ties): the reserve, reached only past the head
      { line: (r, s) =>
        `${r.name} and ${s.name} have made each other better by the contest, and each would admit it, though never to the other.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} were friends before they were rivals, and still are on the days the contest rests.`, colour: true },
    ]),
    tension: pairProse('t', [
      { line: (r, s) => `A decision coming next season will favour ${r.name} or ${s.name} heavily, and both of them know it.`, colour: true },
      { line: (r, s) => `A patron they share has let it be known there is room for only ${r.name} or ${s.name} at the next table.`, colour: true },
      { line: (r, s) => `${r.name} has recently broken an unwritten rule of the contest. ${s.name} is deciding what that permits.`, colour: true },
      { line: (r, s) => `${r.name} has hired away ${s.name}'s best assistant. ${s.name} has said nothing about it, to anyone.`, colour: true },
      { line: (r, s) => `A post opens at midsummer, and only ${r.name} or ${s.name} can fill it.`, colour: true },
      { line: (r, s) =>
        `${s.name} has been telling clients that ${r.name}'s work is slipping. Two of the clients have repeated it to ${r.name}.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} will both present proposals at the next council session. Only one will be accepted.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
      { line: (r, s) => `${r.name} lost the last contract to ${s.name} by a single vote, and has learned who cast it.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
    ], null, false, [ // GOALS-1 (GR3 for ties): the reserve, reached only past the head
      { line: (r, s) =>
        `${s.name} has come out ahead three times running. ${r.name} has said nothing and started earlier each morning.`, colour: true },
      { line: (r, s) =>
        `${r.name} needs ${s.name}'s help with something outside the contest, and has not yet found a way to ask.`, colour: true },
    ]),
    type: 'rival',
  },
  mentor_legacy: {
    label: 'Mentor and Successor',
    desc: pairProse('d', [
      { line: (r, s) => `${r.name} made ${s.name}'s career, and ${s.name} rarely says so.`, colour: true },
      { line: (r, s) =>
        `${s.name} owes their place to ${r.name} and has kept others from climbing the same way. The two of them remember it differently.`, colour: true },
      { line: (r, s) => `${r.name} taught ${s.name} everything, including how to get the better of ${r.name}.`, colour: true },
      { line: (r, s) =>
        `${r.name} took ${s.name} in as an apprentice and taught them the trade, the clients, and the names worth knowing.`, colour: true, sharedTrade: true, // BAR3-PEOPLE (C22325): a trade taught is a trade shared; its twin where the pair shares none
        twin: (r, s) => `${r.name} took ${s.name} under their wing early and taught them the customs, the clients, and the names worth knowing.` },
      { line: (r, s) =>
        `${s.name} learned the work at ${r.name}'s side for years. Half of ${s.name}'s clients first came through ${r.name}'s door.`, colour: true, sharedTrade: true, // BAR3-PEOPLE (C22325)
        twin: (r, s) => `${s.name} spent years at ${r.name}'s side. Half of the people ${s.name} deals with first came through ${r.name}'s door.` },
      { line: (r, s) => `${r.name} vouched for ${s.name} when nobody else would. ${s.name}'s first post came from that word.`, colour: true },
      { line: (r, s) =>
        `${s.name} still uses ${r.name}'s methods and ${r.name}'s ledger format. Everyone who sees ${s.name}'s work recognizes the teacher.`, colour: true, sharedTrade: true, // BAR3-PEOPLE (C22325)
        twin: (r, s) => `${s.name} still keeps ${r.name}'s hours and ${r.name}'s ledger format. Everyone who deals with ${s.name} recognizes the teacher.` },
      { line: (r, s) => `${r.name} named ${s.name} as successor in front of witnesses. The formal handover has not happened.`, successor: true, sharedPlace: true, // BAR4-PEOPLE (P1, C41801; the chair's TI1): a successor only where the place can pass (`pairPlace.js :: pairSharesPlaceOf`)
        // BAR4-CLOSE-SWEEP (the chair's PD1, 2026-11-16): ITS TWIN where the pair shares no place (as desc 3, 4, 6 carry theirs), so the
        // pool keeps its eight lines for every pair; the twin names no successor (`successor` is the line's, never the twin's)
        twin: (r, s) => `${r.name} once told a full room that ${s.name} was the best pupil they had taught. ${r.name} has not said it since.` },
      { line: (r, s) =>
        `${r.name} still gives ${s.name} advice now and then, unasked, and ${s.name} still hears out every word of it.`, colour: true },
    ], null, false, [ // GOALS-1 (GR3 for ties): the reserve, reached only past the head
      { line: (r, s) =>
        `${r.name} taught ${s.name} patience, which ${r.name} never managed to learn.`, colour: true },
    ]),
    tension: pairProse('t', [
      { line: (r, s) =>
        `${s.name} now operates in ways ${r.name} would not approve of. Neither discusses the divergence directly.`, colour: true },
      { line: (r, s) => `${r.name} has one favour left to call in, and is saving it. ${s.name} knows, and is watching for it.`, colour: true },
      { line: (r, s) => `A third party has asked ${r.name}, quietly, whether ${s.name} can be trusted. The answer took too long.`, colour: true },
      { line: (r, s) => `${s.name} has taken on a client ${r.name} turned away on principle.`, colour: true },
      { line: (r, s) =>
        `${r.name} has taken a new apprentice, and ${s.name} has heard the apprentice is being taught things ${s.name} never was.`, colour: true },
      { line: (r, s) => `${s.name} corrected ${r.name} in public last month, and was right.`, colour: true },
      { line: (r, s) =>
        `${r.name} has asked ${s.name} for a loan. It is the first time a debt between teacher and student has run that way.`, colour: true },
      { line: (r, s) => `${s.name} has begun teaching ${r.name}'s methods as ${s.name}'s own.`, colour: true },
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
        `${r.name} and ${s.name} each hold information or resources the other needs. They cooperate efficiently and neither trusts the other at all.`, colour: true, trust: 'none' }, // BAR2-PEOPLE (PP4): the pair's trust, declared
      { line: (r, s) =>
        `${r.name} knows enough to ruin ${s.name}, and ${s.name} holds enough to finish ${r.name}, so the two of them work together very carefully.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} deal with each other slowly and politely, each knowing one slip could ruin them both.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} trade favours on a strict count. Neither has ever been more than one favour ahead.`, colour: true },
      { line: (r, s) =>
        `${r.name} controls a vote ${s.name} needs, and ${s.name} controls a supply ${r.name} needs. Their meetings are short and their bargains hold.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 'r', // BAR3-PEOPLE (P5, mutual_leverage): a vote is cast only from a seat; its twin where the roster gives none
        twin: (r, s) => `${r.name} has the ear of people whose votes ${s.name} needs, and ${s.name} controls a supply ${r.name} needs. Their meetings are short and their bargains hold.` },
      { line: (r, s) =>
        `${r.name} and ${s.name} each have something to trade and nothing to give away. They meet in private, bargain hard, and keep every bargain.`, colour: true },
      { line: (r, s) =>
        `${s.name} needs ${r.name}'s seal on certain papers; ${r.name} needs ${s.name}'s silence about certain others. Neither has asked for more than the other could pay.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} sit on opposite sides of most questions and vote together on the few that touch their shared interests.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 'both', // BAR3-PEOPLE (P5, C27108): a vote is cast only from a seat; its twin where the roster gives none
        twin: (r, s) => `${r.name} and ${s.name} take opposite sides of most questions and stand together on the few that touch their shared interests.` },
      { line: (r, s) =>
        `${r.name} cannot finish what they have started without ${s.name}'s help, and ${s.name} cannot finish theirs without ${r.name}'s. Neither lets the other forget it.`, colour: true },
    ], null, false, [ // GOALS-1 (GR3 for ties): the reserve, reached only past the head
      { line: (r, s) =>
        `${r.name} needs ${s.name}'s goodwill this year, and ${s.name} will need ${r.name}'s the next. Both of them have counted the years.`, colour: true },
      { line: (r, s) =>
        `${r.name} hears of trouble early and ${s.name} hears of opportunity early, and each passes the word to the other a day before anyone else.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} know exactly what each would refuse the other, and so neither ever asks for it.`, colour: true },
      { line: (r, s) =>
        `${r.name} can open doors for ${s.name} that ${s.name} could never open alone, and ${s.name} does the same for ${r.name} in other places. Each uses the other sparingly.`, colour: true },
    ]),
    tension: pairProse('t', [
      { line: (r, s) => `The balance between ${r.name} and ${s.name} has recently shifted. ${s.name} has noticed; ${r.name} has not, yet.`, colour: true },
      { line: (r, s) => `A document ${r.name} and ${s.name} each believed only they possessed has turned up in someone else's hands.`, colour: true },
      { line: (r, s) => `${s.name} has recently secured something that makes ${r.name}'s hold obsolete. The politeness continues, for now.`, colour: true },
      // BAR3-PEOPLE (C13310): the strict count of desc[3] is broken by the asking, said so (the tie's one state)
      { line: (r, s) => `${r.name} has asked ${s.name} for a second favour before repaying the first, which would put ${r.name} two favours ahead.`, colour: true },
      { line: (r, s) => `${s.name} has found a new source for what ${r.name} supplies. ${r.name} has not been told.`, colour: true },
      { line: (r, s) => `The vote ${s.name} needs from ${r.name} comes up next week, and ${r.name} has named a new price.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 'r', // BAR3-PEOPLE (P5, mutual_leverage): a vote is cast only from a seat; its twin where the roster gives none
        twin: (r, s) => `The favour ${s.name} needs from ${r.name} comes due next week, and ${r.name} has named a new price.` },
      { line: (r, s) =>
        `${r.name}'s secret is about to come out by other means. Once it does, ${s.name} holds nothing over ${r.name}.`, colour: true },
      // BAR5-THINGS (LAW 4 "the notary"; REVIEW-BAR-5 C44306: "… left a copy with a notary." in 46 towns of the census's 720 and
      // 22 of the fresh 300 that hold no house of written law): REWORDED to claim no more than every printing town bears. A
      // `needs: ['legal house']` here refuses the tie's whole INDEX (one index picks this tension and its description, "… sit on
      // opposite sides of most questions …", true everywhere), and the pair closure has no town facts to write a twin by: measured,
      // it silenced the description in 49 towns of the fresh 300 and moved the tie. The copy's keeper is no office.
      { line: (r, s) => `${s.name} has written down what ${r.name} owes and left a sealed copy with a third party.`, colour: true },
      { line: (r, s) =>
        `${r.name} wants the arrangement with ${s.name} written down and witnessed. ${s.name} would rather keep it a matter of word.`, colour: true },
    ], null, false, [ // GOALS-1 (GR3 for ties): the reserve, reached only past the head
      { line: (r, s) =>
        `${r.name}'s year of need has come early, and ${s.name} has not yet decided how generous to be.`, colour: true },
      { line: (r, s) =>
        `${r.name} learned of something last week and told ${s.name} a day late. ${s.name} has noticed the day.`, colour: true },
      { line: (r, s) =>
        `${s.name} needs something this season that lies just past what ${r.name} has always refused.`, colour: true },
      { line: (r, s) =>
        `${r.name} has asked ${s.name} for an introduction ${s.name} would rather keep to ${reflexiveOf(s)}.`, colour: true }, // E8 (WORDS-1): the reflexive slot binds the asked card
    ]),
    type: 'political',
  },
  wary_alliance: {
    label: 'Pragmatic Alliance',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${r.name} and ${s.name} work together because fighting each other would cost them both more, and both of them know it.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} are allies because each has reckoned what the other would cost as an enemy. The friendship is courteous, and it lasts only while that reckoning holds.`, colour: true }, // BAR3-PEOPLE (C25432): no publicity claimed
      { line: (r, s) =>
        `${r.name} and ${s.name} joined against a threat that has since passed, and each is now asking what the alliance is still for.`, excludes: ['crisis: threat', 'crisis: wartime'] },
      // R2-CODE-A-14, the chair's ruling (s1): A LINE ABOUT A BLOC NEEDS THE PAIR TO SHARE A POWER (the word `shared power`)
      { line: (r, s) => `${r.name} and ${s.name} share a council bloc and a list of enemies. They do not share their plans.`, needs: ["shared power","ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
      { line: (r, s) => `${r.name} and ${s.name} back each other in public and check each other's work in private.`, colour: true },
      { line: (r, s) =>
        `${r.name} brings the votes and ${s.name} brings the money. The alliance is three years old and has won every vote it needed.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
      { line: (r, s) =>
        `${r.name} and ${s.name} signed a pact after their last quarrel cost them both. They keep to its terms exactly.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} are allies with separate interests. They meet to coordinate and leave by different doors.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} want the same thing for the settlement, for different reasons, and keep their reasons to themselves.`, colour: true },
    ], null, false, [ // GOALS-1 (GR3 for ties): the reserve, reached only past the head
      { line: (r, s) =>
        `${r.name} and ${s.name} are allies on one matter only, agreed in plain terms, and never stretch it to anything else.`, colour: true },
    ]),
    tension: pairProse('t', [
      { line: (r, s) => `Someone else is working to pull ${r.name} and ${s.name} apart.`, colour: true },
      { line: (r, s) => `The threat that brought ${r.name} and ${s.name} together is gone. Neither has said so aloud.`, excludes: ['crisis: threat', 'crisis: wartime'] },
      { line: (r, s) => `${r.name} has taken a precaution against ${s.name} that ${s.name} was not meant to discover. ${s.name} has discovered it.`, colour: true },
      { line: (r, s) => `${s.name} has been dining with ${r.name}'s rivals. ${r.name} heard about it from a servant.`, colour: true },
      { line: (r, s) =>
        `${r.name} wants to bring a third member into the alliance. ${s.name} thinks the newcomer would take ${s.name}'s place.`, colour: true },
      { line: (r, s) =>
        `${s.name} voted against ${r.name} on a small matter last week. ${r.name} is waiting to see whether it was small.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 'both', // BAR3-PEOPLE (P5, C46504): a vote is cast only from a seat; its twin where the roster gives none
        twin: (r, s) => `${s.name} spoke against ${r.name} on a small matter last week. ${r.name} is waiting to see whether it was small.` },
      { line: (r, s) =>
        `${r.name} and ${s.name} both want the same office, and the alliance cannot survive one of them winning it.`, colour: true },
      { line: (r, s) =>
        `${s.name} has asked ${r.name} to back a candidate ${r.name} distrusts. Refusing would cost the alliance its majority.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
      { line: (r, s) =>
        `${s.name} has asked ${r.name} for those reasons at last, and ${r.name} has not decided how much to say.`, colour: true },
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
        `${r.name} and ${s.name} have each watched the other do good work. They argue, but each trusts the other's judgement in their own field.`, colour: true, trust: 'full' }, // BAR2-PEOPLE (PP4)
      { line: (r, s) =>
        `${r.name} and ${s.name} disagree often and trust completely. Each has watched the other be right at cost, and neither forgets it.`, colour: true, trust: 'full' }, // BAR2-PEOPLE (PP4)
      { line: (r, s) =>
        `There is no arrangement between ${r.name} and ${s.name}, only a long record of kept words; in this settlement that makes them remarkable.`, colour: true, trust: 'full' }, // BAR2-PEOPLE (PP4)
      { line: (r, s) =>
        `${r.name} sends difficult cases to ${s.name}, and ${s.name} sends them back solved. Neither has ever charged the other a fee.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} have stood on opposite sides of three disputes and praised each other after every one.`, colour: true },
      { line: (r, s) =>
        `${s.name} once told the council that ${r.name} was right and ${s.name} was wrong. ${r.name} has not forgotten it.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
      { line: (r, s) =>
        `${r.name} and ${s.name} consult each other before any decision that matters. The advice is honest and is always taken seriously.`, colour: true, trust: 'full' }, // BAR2-PEOPLE (PP4)
      { line: (r, s) =>
        `${r.name} trusts ${s.name}'s word over any written contract. ${s.name} has never given a reason to regret it.`, colour: true, trust: 'full' }, // BAR2-PEOPLE (PP4)
    ]),
    tension: pairProse('t', [
      { line: (r, s) => `${r.name} and ${s.name} are about to be on opposite sides of an important decision.`, colour: true },
      { line: (r, s) => `${r.name} is being pressed to act against ${s.name}, and has not mentioned it.`, colour: true },
      { line: (r, s) => `${r.name} and ${s.name} still respect each other, but what each of them wants is pulling apart, and both can see it.`, colour: true },
      { line: (r, s) => `${r.name} has learned something about ${s.name}'s family that ${s.name} does not know.`, colour: true },
      { line: (r, s) => `${s.name} has been offered ${r.name}'s post by people who want ${r.name} gone.`, colour: true },
      { line: (r, s) => `${r.name} has made a mistake that ${s.name} is bound to report. ${s.name} has not reported it.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} have been asked to audit each other's accounts. Both agreed, and neither is comfortable.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"] },
      { line: (r, s) =>
        `${s.name} has publicly backed a plan that ${r.name} thinks will fail. ${r.name} has said so once, in private.`, colour: true },
    ]),
    type: 'respect',
  },
  old_debt: {
    label: 'Outstanding Debt',
    desc: pairProse('d', [
      { line: (r, s) => `${r.name} owes ${s.name} a great deal, and neither has ever said so aloud.`, colour: true },
      { line: (r, s) =>
        `Years ago ${s.name} did ${r.name} a favour too large to repay, and ${r.name} has been paying it back in small ways ever since.`, colour: true },
      { line: (r, s) =>
        `${r.name} owes ${s.name} for an old kindness. Neither mentions it, and both know exactly how much is still owed.`, colour: true },
      { line: (r, s) =>
        `${s.name} once paid a fine that would have ruined ${r.name} and has never mentioned it. ${r.name} mentions it to no one.`, colour: true },
      { line: (r, s) =>
        `${r.name} owes ${s.name} a large sum in coin, borrowed in a bad year and repaid in small amounts ever since.`, colour: true },
      { line: (r, s) =>
        `${s.name} kept ${r.name}'s name out of a scandal that ruined two others. ${r.name} has voted with ${s.name} ever since.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 'both', // BAR3-PEOPLE (P5, old_debt): a vote is cast only from a seat; its twin where the roster gives none
        twin: (r, s) => `${s.name} kept ${r.name}'s name out of a scandal that ruined two others. ${r.name} has taken ${s.name}'s side ever since.` },
      { line: (r, s) =>
        `${s.name} nursed ${r.name} through a winter fever when no one else would come. ${r.name} still owes the debt and still knows it.`, colour: true },
      { line: (r, s) => `${r.name} borrowed ${s.name}'s good name to win a post. ${s.name} has never asked for it back.`, colour: true },
      { line: (r, s) =>
        `${s.name} once spoke up for ${r.name} when it cost ${s.name} something to do it. ${r.name} has never been asked for anything in return.`, colour: true },
    ], null, true, [ // BAR3-PEOPLE-2 (C35097): debtor first; the pair's one debt; GOALS-1 (GR3): the reserve, reached only past the head
      { line: (r, s) =>
        `${s.name} stood surety for ${r.name} once, and ${r.name} has kept every term since so that ${s.name} would never have to pay.`, colour: true },
    ]),
    tension: pairProse('t', [
      { line: (r, s) => `${s.name} is about to call it in.`, colour: true },
      { line: (r, s) => `${r.name} has begun to act like someone who considers the debt paid. ${s.name} does not.`, colour: true },
      { line: (r, s) => `Someone else has learned what favour ${r.name} owes ${s.name}, and now has a hold on ${r.name} too.`, colour: true },
      { line: (r, s) =>
        `${s.name} has asked ${r.name} for a vote against ${r.name}'s own interests. It is the first payment ${s.name} has asked for.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"], votes: 'r', // BAR3-PEOPLE (P5, C36622): a vote is cast only from a seat; its twin where the roster gives none
        twin: (r, s) => `${s.name} has asked ${r.name} for a favour against ${r.name}'s own interests. It is the first payment ${s.name} has asked for.` },
      // TAIL-TIES, the chair's ruling (T2): ONE STATE FOR THE PAIR — desc[4] has the coin "repaid in small amounts ever since", so its
      // tension (the one-index draw's twin beat) no longer says the repaying has only "started"
      { line: (r, s) => `${r.name} has offered to clear what is left of the debt in one payment. ${s.name} would rather be repaid in favours.`, colour: true },
      { line: (r, s) => `${s.name} has mentioned the debt aloud, at a dinner, in front of ${r.name}'s partners.`, colour: true },
      { line: (r, s) => `${r.name} has refused ${s.name} a small favour for the first time in years.`, colour: true },
      // BAR3-PEOPLE (P1, C31676 C44190): the creditor may hold the seat (a monarch, a governor): no ruin is claimed
      { line: (r, s) => `${s.name} has begun to count the debt ${r.name} owes among ${s.name}'s assets, and has had it written down before witnesses.`, colour: true },
      { line: (r, s) =>
        `${s.name} has asked ${r.name} to speak up for someone else, as ${s.name} once spoke up for ${r.name}.`, colour: true },
    ], null, true, [ // BAR3-PEOPLE-2 (C35097): debtor first; the pair's one debt; GOALS-1 (GR3): the reserve, reached only past the head
      { line: (r, s) =>
        `${s.name}'s surety for ${r.name} still stands, and ${s.name} would like to be released from it.`, colour: true },
    ]),
    type: 'debtor_creditor',
  },
  family_complication: {
    label: 'Family Complication',
    desc: pairProse('d', [
      { line: (r, s) =>
        `${r.name} and ${s.name} are family, which suits neither of their careers. Everyone knows it, and nobody mentions it.`, colour: true },
      { line: (r, s) =>
        `Blood ties ${r.name} to ${s.name} in a way that neither career can afford; they meet at funerals and weddings and pretend the rest of the year does not exist.`, colour: true },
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
      { line: (r, s) => `An inheritance, a title or a secret is about to make the tie between ${r.name} and ${s.name} impossible to ignore.`, colour: true },
      { line: (r, s) => `A relative has begun trading on the connection ${r.name} and ${s.name} both refuse to use.`, colour: true },
      { line: (r, s) => `The family has taken a side in a quarrel between ${r.name} and ${s.name}, and both of them think it is the wrong side.`, colour: true },
      { line: (r, s) => `${r.name}'s child wants to marry into ${s.name}'s household. Neither parent has given an answer.`, colour: true },
      { line: (r, s) =>
        `${s.name} has gone into business against ${r.name}'s partners, and the family expects ${r.name} to keep the peace.`, colour: true },
      { line: (r, s) =>
        `A family property must be sold, and ${r.name} and ${s.name} each want the money for a different purpose.`, colour: true },
      { line: (r, s) =>
        `${r.name}'s rivals have learned that ${s.name} is family, and have started asking ${s.name} questions.`, colour: true },
      { line: (r, s) =>
        `The family has asked ${r.name} and ${s.name} to end their quarrel before the next feast. Neither will apologize first.`, crisis: ['any'] }, // BAR5-THINGS (LAW 5): the next feast is a day of the calendar, which no crisis takes away
    ]),
    type: 'family',
  },
  bitter_history: {
    label: 'Unresolved History',
    desc: pairProse('d', [ // BAR4-PEOPLE (TI1): an enemy's line states the pair's trust (none): no later line of the pair trusts completely
      { line: (r, s) =>
        `Something happened between ${r.name} and ${s.name} years ago that neither has forgotten. They function professionally. They do not forgive.`, colour: true, trust: 'none' },
      { line: (r, s) =>
        `${r.name} and ${s.name} were close once, and whatever broke between them is the one subject neither will discuss.`, colour: true, trust: 'none' },
      { line: (r, s) =>
        `The quarrel between ${r.name} and ${s.name} is old enough that no one else remembers the cause. They remember. They have simply stopped explaining.`, colour: true, trust: 'none' },
      { line: (r, s) => // BAR4-PEOPLE (P1, C18833; the chair's TI1): a silence needs the two to carry no other tie (5 towns of the 720)
        `${r.name} once testified against ${s.name} in a case. ${s.name} lost a fortune and has not spoken to ${r.name} since.`, contact: 'none', needs: ['lone tie'], trust: 'none' },
      { line: (r, s) =>
        `${s.name} took the post ${r.name} had been promised. ${r.name} has treated ${s.name} as an enemy from that day.`, colour: true, trust: 'none' },
      { line: (r, s) =>
        `${r.name} and ${s.name} were partners until one of them emptied the shared account. Each says it was the other.`, colour: true, trust: 'none' },
      { line: (r, s) => `${r.name} blames ${s.name} for a death in ${r.name}'s family. ${s.name} has never denied it.`, colour: true, trust: 'none' },
      { line: (r, s) =>
        `${r.name} and ${s.name} once fought a duel. Both survived, and ${s.name}, who lost, has not forgiven it.`, colour: true, trust: 'none' },
    ]),
    tension: pairProse('t', [
      { line: (r, s) => `What first broke ${r.name} and ${s.name} apart is happening again, and both of them know it.`, colour: true },
      { line: (r, s) => `${r.name} and ${s.name} each think the other owes the apology.`, colour: true },
      { line: (r, s) => `A newcomer keeps trying to reconcile ${r.name} and ${s.name}, and is about to learn why nobody else does.`, colour: true },
      { line: (r, s) => `${s.name} has been appointed to judge a case in which ${r.name} is a party.`, needs: ["court sits"] }, // BAR6-PEOPLE (LAW 5 widened, office): a case is judged where a court sits; FAULTS-WATCH FR25 (a): the Legal row's court (`court sits`), as it reads at the draw
      { line: (r, s) => `${r.name} has found the document that proves what ${s.name} did, and has kept it locked away.`, colour: true },
      { line: (r, s) =>
        `${r.name} and ${s.name} have been handed the same dispute to settle together. The first meeting is next week.`, needs: ["ruling body"], excludes: ["ruler: lord","ruler: occupier"] },  // BAR2-PEOPLE (PP7): no council seat claimed for a card that holds none (70 of 95 ties); text only, the same admission
      { line: (r, s) => `${s.name}'s child has asked to apprentice with ${r.name}. ${r.name} has not refused.`, colour: true },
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
export function secretOwes(x, y) {
  const what = typeof x?.secret?.what === 'string' ? x.secret.what : '';
  return typeof y?.name === 'string' && y.name !== '' && what.startsWith(`Owes ${y.name} a debt`);
}

/**
 * BAR3-PEOPLE-2, the chair's ruling P7a of 2026-11-15 (vetoable by the owner; C7806, C7914): NO CARD HOLDS A FLAW ITS OWN
 * TEMPERAMENT DENIES, AND THE FLAW STANDS (the ties, goals and behaviour are drawn from it): THE TEMPERAMENT YIELDS. Each
 * temperament (`NPC_PERSONALITY_TRAITS.positive`) names the flaws that are its plain contrary ("incorruptible" and
 * "corrupt"; "honest" and "deceitful"); only contraries are listed, never a tension a person can hold ("loyal" and
 * "ruthless" stand). Read by `npcGenerator.js :: generateReligionType`, which keeps every draw. TRAIT CHOICES (the chair, 2026-12-25;
 * vetoable by the owner): births read the longer list a page's suggestions read (`people/contraryTraits.js`), in which every pair of
 * this one stands (tests/data/contraryTraits.test.js), so that nobody is born with "compassionate" beside "ruthless".
 * @type {Readonly<Record<string, readonly string[]>>}
 */
export const FLAWS_DENIED_BY_TEMPERAMENT = Object.freeze({
  honest: Object.freeze(['deceitful', 'mendacious', 'corrupt', 'hypocritical']),
  incorruptible: Object.freeze(['corrupt']),
  principled: Object.freeze(['corrupt', 'hypocritical']),
  'fair-minded': Object.freeze(['corrupt']),
  equitable: Object.freeze(['corrupt']),
  'plain-dealing': Object.freeze(['deceitful', 'mendacious']),
  candid: Object.freeze(['deceitful', 'mendacious']),
  forthright: Object.freeze(['deceitful', 'mendacious']),
  brave: Object.freeze(['cowardly']),
  stalwart: Object.freeze(['cowardly']),
  compassionate: Object.freeze(['cruel', 'callous', 'cold-blooded']),
  merciful: Object.freeze(['cruel', 'vengeful', 'vindictive']),
  'warm-hearted': Object.freeze(['cruel', 'callous', 'cold-blooded']),
  magnanimous: Object.freeze(['petty', 'vindictive']),
  generous: Object.freeze(['greedy']),
  patient: Object.freeze(['wrathful', 'volatile']),
  humble: Object.freeze(['arrogant', 'vain', 'imperious']),
  diligent: Object.freeze(['lazy']),
  conscientious: Object.freeze(['lazy']),
  temperate: Object.freeze(['volatile', 'wrathful']),
  'level-headed': Object.freeze(['volatile', 'reckless']),
  unflappable: Object.freeze(['volatile']),
  prudent: Object.freeze(['reckless']),
  courteous: Object.freeze(['dismissive']),
});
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
 * @type {Readonly<Record<string, RegExp>>}
 */
export const SECRETS_DENIED_BY_TEMPERAMENT = Object.freeze({
  incorruptible: /\bpaid to (?:lose|keep|look|report)\b|\bbeen paid\b|\bis paid by\b|\bfor a (?:share|fee|price)\b|\bin return for a share\b|\bfor a share of\b|\btakes a (?:monthly )?payment\b|\btakes a bribe\b|\bbribe\b|\bskim(?:s|ming)?\b|\bembezzl|\bpocketed\b|\bon the payroll of\b|\bkeeping the difference\b|\bkeeps the extra\b|\bkeeps back a share\b|\bfor whoever pays\b|\bbecause someone paid\b|\bsomeone paid them\b/i,
  honest: /\blies\b|\blied\b|\bforged\b|\bforging\b|\bfalsif|\bfraudulent|\bmade up\b|\bmaking up\b|\bfabricat/i,
  'plain-dealing': /\blies\b|\blied\b|\bforged\b|\bforging\b|\bfalsif|\bfraudulent|\bmade up\b|\bmaking up\b|\bfabricat/i,
  candid: /\blies\b|\blied\b|\bforged\b|\bforging\b|\bfalsif|\bfraudulent|\bmade up\b|\bmaking up\b|\bfabricat/i,
  forthright: /\blies\b|\blied\b|\bforged\b|\bforging\b|\bfalsif|\bfraudulent|\bmade up\b|\bmaking up\b|\bfabricat/i,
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
const deniesFlaw = (temperament, flaw) => !!(temperament && flaw && contraryToAny(temperament, [flaw])); // TRAIT CHOICES: a birth reads the one list a page's suggestions read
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
  "Runs a protection scheme targeting the very merchants they're supposed to serve": Object.freeze(['office', 'military', 'other']),
  // the holder inspects: an office
  'Has been falsifying inspection records for a fee': Object.freeze(['office', 'other']),
  // the holder keeps a business
  'Their legitimate business is a front for moving contraband': Object.freeze(['trade', 'merchant', 'criminal', 'other']),
  // the holder holds an appointment
  'Their appointment was secured through forged credentials': Object.freeze(['office', 'clergy', 'military', 'other']),
  // the holder holds an authority of the town to hand over
  'Has agreed to hand over authority to an external power in exchange for personal safety': Object.freeze(['office', 'noble', 'military', 'clergy', 'other']),
  // the holder talks neighbours into ventures: a dealer in ventures
  'Has been quietly betting against the ventures they talk their neighbours into, and profiting when they fail': Object.freeze(['merchant', 'trade', 'noble', 'other']),
  // the holder sells goods
  'The goods they sell as locally produced are sourced from somewhere with exploitative labour practices': Object.freeze(['trade', 'merchant', 'other']),
  // the holder makes or sells a product
  'Has been paying a health official to suppress a finding about their product': Object.freeze(['trade', 'merchant', 'other']),
  // the holder has a competitor in a trade or a racket
  'Has information about a competitor that would ruin them, obtained through clearly illegal means': Object.freeze(['trade', 'merchant', 'criminal', 'other']),
  // the holder has a business partner
  "Their business partner died of natural causes that weren't entirely natural": Object.freeze(['trade', 'merchant', 'criminal', 'other']),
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
import { traitWords } from './people/traitWords.js'; import { contraryToAny } from './people/contraryTraits.js'; // TRAIT CHOICES: a line may hold several words; at the end of the file, so no cited line moves
