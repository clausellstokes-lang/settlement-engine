/**
 * domain/search/searchGalleryWords.js: THE WORDS THE GALLERY'S SEARCH SENDS BESIDE THOSE TYPED (SEARCH IDEAS, 2026-12-25). What other people
 * wrote of their settlements stands in the database, which knows no table; so the page hands it, with the words typed, the plain words the
 * site's own table gives for them:
 *   words     another word for the same thing ("pub": tavern, inn, alehouse), and each telling word of a longer question by itself
 *   related   the words people write where an idea lives ("heist": vault, thieves, bank)
 * Together at most twelve, each of at most forty characters, small letters; nothing else of the reader or the page goes with them. The
 * database reads them as plain text (supabase/migrations/269_gallery_search_ideas.sql), and one that does not know them yet ignores them.
 *
 * Pure. Read by the Gallery's own chunk alone, and only once something is typed.
 *
 * @enforced-by tests/domain/search/searchGalleryWords.test.js
 */
import { foldSearchText, singularOf, stemsOf } from '../dossier/dossierSearchMatch.js';
import { SEARCH_HELD_ROWS, SEARCH_WORD_GROUPS } from '../dossier/dossierSearchWords.js';
import { isListAsked, tellingWords, wordsAsked, wordsMeant } from './searchList.js';
import { SEARCH_LIST_GROUPS } from './searchListWords.js';
import { loadThemes, wordsOfIdeas } from './searchIdeas.js';
import { searchQueryTwins } from './searchTable.js';
import { isUnread } from './searchUnread.js';

/** How many go with one search, and how long each may be: the database reads no more. */
export const GALLERY_WORDS_MOST = 12;
export const GALLERY_WORD_LENGTH = 40;
/** How many of the twelve are kept for what only belongs to the words. */
const RELATED_MOST = 6;

/** The sizes, as the database keeps them. */
const SIZES = new Set(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
/** Words every settlement's text holds, or that say nothing alone. */
const EVERYWHERE = new Set('town village city settlement place people person thing house man woman good service trade small big old new the and'.split(' '));
const plain = (/** @type {string} */ w) => foldSearchText(w).replace(/[^\p{L}\p{N}' ]+/gu, ' ').trim();
const fits = (/** @type {string} */ w) => w.length > 2 && w.length <= GALLERY_WORD_LENGTH && w.split(' ').length <= 2 && !EVERYWHERE.has(w);
const HELD = new RegExp(`slave|traffick|${SEARCH_HELD_ROWS.houseNames.map((n) => n.toLowerCase()).join('|')}`);

/**
 * THE PLAIN WORDS PEOPLE WRITE, for what is asked of most: other people’s texts hold these, and seldom the site’s own full names. What is typed, by its
 * singular, then the words; they go before what the two tables give.
 * @type {ReadonlyArray<readonly [string, string]>}
 */
const PLAIN = Object.freeze(/** @type {[string, string][]} */ ([
  ['monastery monk', 'monastery monk abbey priory cloister'],
  ['crossroads crossroad', 'crossroads junction waystation caravan'],
  ['faction power', 'faction rival guild council feud'],
  ['castle fortress fort stronghold citadel', 'castle fortress keep fort garrison'],
  ['wall walled gatehouse', 'wall walled gate rampart fortified'],
  ['graveyard cemetery tomb grave crypt necropolis catacomb', 'graveyard cemetery grave tomb crypt burial'],
  ['sewer drain', 'sewer drain tunnel cistern'],
  ['cliff cliffside clifftop', 'cliff clifftop sea coast'],
  ['toll tariff', 'toll customs tax tariff'],
  ['tax taxation levy', 'tax levy toll collector'],
  ['apothecary herbalist herb remedy', 'apothecary herb healer remedy'],
  ['spice pepper saffron', 'spice saffron pepper silk bazaar'],
  ['witch coven hag', 'witch hag coven curse hedge'],
  ['wizard mage sorcerer archmage magician', 'wizard mage tower arcane spell'],
  ['rebellion revolt uprising insurgency revolution', 'rebellion rebel uprising revolt unrest'],
  ['desert dune sand', 'desert sand dune oasis caravan'],
  ['swamp marsh bog fen wetland', 'swamp marsh bog fen mire'],
  ['fishing fisherman fisher', 'fishing fisher boat nets harbour'],
  ['mine mining miner pit colliery', 'mine miner ore pit shaft'],
  ['festival fair feast carnival celebration', 'festival feast fair carnival celebration'],
  ['ruin ruined', 'ruin ruined crumbling ancient abandoned'],
  ['plague disease sickness epidemic fever', 'plague sick fever quarantine disease'],
  ['famine hunger starvation starving', 'famine hunger starving drought blight'],
  ['smuggler smuggling contraband', 'smuggler contraband cove hidden'],
  ['pirate corsair buccaneer', 'pirate raider ship cove'],
  ['bandit outlaw brigand highwayman robber', 'bandit outlaw robber raid'],
  ['library book archive scholar', 'library book scholar archive tome'],
  ['university college academy school', 'university college scholar student academy'],
  ['arena gladiator', 'arena gladiator pit champion'],
  ['tavern pub alehouse bar', 'tavern inn alehouse ale'],
  ['inn lodging hotel', 'inn tavern lodging traveller coach'],
  ['bridge ford crossing', 'bridge crossing toll river ford'],
  ['river riverside stream', 'river ferry ford mill riverside'],
  ['forest woodland wood jungle', 'forest wood woodland tree grove'],
  ['mountain peak alpine highland', 'mountain peak pass alpine'],
  ['port harbour harbor dock quay seaport', 'port harbour dock quay ship'],
  ['island isle', 'island isle sea coast'],
  ['refugee exile migrant', 'refugee fled camp displaced exile'],
  ['cult sect cultist', 'cult cultist ritual sect secret'],
  ['ghost haunted spirit haunting', 'ghost haunted spirit restless'],
  ['dragon wyrm', 'dragon wyrm hoard scales'],
  ['market bazaar marketplace', 'market trade bazaar stall merchant'],
  ['noble lord nobility aristocrat', 'noble lord house manor'],
  ['king queen crown royal monarch', 'king queen crown throne royal'],
  ['orphan orphanage foundling', 'orphan orphanage foundling child'],
  ['soldier army troop garrison military', 'soldier garrison barracks fort'],
  ['thief burglar pickpocket theft robbery', 'thief thieves guild pickpocket theft'],
  ['baker bakery bread', 'baker bread mill oven flour'],
  ['farm farming farmer', 'farm farming field harvest crop'],
  ['merchant trader', 'merchant trade wealthy guild trader'],
  ['temple church shrine cathedral chapel', 'temple shrine priest holy sacred'],
  ['pilgrim pilgrimage', 'pilgrim shrine holy pilgrimage relic'],
  ['prison jail gaol dungeon', 'prison jail gaol prisoner'],
  ['execution gallows hangman', 'execution gallows hanging gibbet'],
  ['siege besieged', 'siege besieged wall starving'],
  ['war battle', 'war army battle front soldier'],
  ['border frontier outpost', 'border frontier fort watch'],
  ['undead zombie necromancer necromancy', 'undead dead zombie necromancer'],
  ['vampire', 'vampire blood night coffin'],
  ['werewolf wolf', 'werewolf wolf moon beast'],
  ['monster beast creature', 'monster beast creature attack'],
  ['druid shaman', 'druid grove oak circle sacred'],
  ['magic arcane magical enchanted', 'magic arcane spell wizard'],
  ['poor poverty beggar slum', 'poor slum beggar hungry'],
  ['rich wealthy wealth', 'rich wealthy gold merchant'],
  ['corrupt corruption bribe bribery', 'corrupt bribe corruption council'],
  ['murder murderer killing killer', 'murder killer body blood'],
  ['secret', 'secret hidden whisper'],
  ['curse cursed hex', 'curse cursed doomed hex'],
  ['snow winter frozen ice', 'snow winter frozen ice cold'],
  ['lighthouse beacon', 'lighthouse beacon lamp coast ship'],
  ['elf elven elves', 'elf elven forest'],
  ['dwarf dwarven dwarves', 'dwarf dwarven mine mountain'],
  ['goblin orc', 'goblin raid cave orc'],
  ['gambling casino dice', 'gambling dice casino bet'],
  ['theatre theater stage opera', 'theatre stage play actor'],
  ['bard music minstrel song', 'bard music song minstrel'],
  ['smith blacksmith forge', 'smith forge blacksmith hammer'],
  ['spy intrigue espionage', 'spy secret informant intrigue'],
]));

/** The rows of the two tables a word stands in, by what is typed. @type {Map<string, ReadonlyArray<string>[]> | null} */
let rowsBy = null;
/** Another word for the same thing: what else is typed for it, then what the site calls it. @param {string} w @returns {string[]} */
function sameAs(w) {
  if (!rowsBy) {
    rowsBy = new Map();
    for (const [typed, said] of PLAIN) for (const t of typed.split(' ')) rowsBy.set(singularOf(t), [said.split(' ').filter((w) => singularOf(w) !== singularOf(t))]);
    for (const g of [...SEARCH_WORD_GROUPS, ...SEARCH_LIST_GROUPS]) {
      // single words first: other people wrote plain words, not the site's full names
      const one = (/** @type {string} */ w) => (w.includes(' ') ? w : singularOf(w));
      const [own, common] = [g.own.slice(0, 6), g.common].map((ws) => ws.map((w) => one(plain(w))));
      const all = [...own.filter((w) => !w.includes(' ')).slice(0, 2), ...common, ...own];
      const of = [...all.filter((w) => !w.includes(' ')), ...all.filter((w) => w.includes(' '))];
      for (const c of g.common) { const key = singularOf(plain(c)); rowsBy.set(key, [...(rowsBy.get(key) || []), of]); }
    }
  }
  const rows = rowsBy.get(singularOf(w)) || stemsOf(w).map((s) => /** @type {Map<string, ReadonlyArray<string>[]>} */ (rowsBy).get(s)).find(Boolean) || [];
  return rows.slice(0, 2).flat();
}

/**
 * @param {unknown} query what is typed
 * @returns {{ words: string[], related: string[] }} both empty where nothing is asked
 */
export function galleryWordsFor(query) {
  if (!isListAsked(query) || isUnread(query) || HELD.test(plain(String(query)))) return { words: [], related: [] }; // a held row's name leads nowhere
  const written = wordsAsked(query);
  const typed = wordsMeant(written); // a slip of the finger is read as the word it meant
  const one = (/** @type {string} */ w) => singularOf(w.replace(/'s?$/, ''));
  const telling = tellingWords(typed).map((w) => w.replace(/'s?$/, ''));
  const said = plain(written.join(' '));
  const taken = new Set([said]);
  const take = (/** @type {string[]} */ from, /** @type {number} */ most) => from.map(plain).filter((w) => {
    if (taken.has(w) || taken.has(singularOf(w)) || !fits(w) || HELD.test(w)) return false;
    taken.add(w); taken.add(singularOf(w));
    return true;
  }).slice(0, Math.max(0, most));
  const own = telling.length > 1 || typed.join(' ') !== said || typed.length > 1 ? telling : [];
  const twins = telling.flatMap((w) => searchQueryTwins(w).slice(1));
  const same = telling.length > 1 ? telling.map(sameAs) : [sameAs(said), ...telling.map(sameAs)];
  // a word of each telling word in turn, so that a question of two things keeps both
  const inTurn = Array.from({ length: Math.max(0, ...same.map((s) => s.length)) }, (_, i) => same.map((s) => s[i]).filter(Boolean)).flat();
  // the ideas of what is typed, and where it names none, those of another word for it
  let ideas = wordsOfIdeas(typed.map(one), telling.map(one));
  if (ideas.length < RELATED_MOST) ideas = [...ideas, ...inTurn.map(plain).filter((w) => w && !w.includes(' ')).slice(0, 6).flatMap((w) => wordsOfIdeas([one(w)], [one(w)]).slice(0, 4))];
  const words = take([...own, ...twins, ...inTurn], (ideas.length ? GALLERY_WORDS_MOST - RELATED_MOST : GALLERY_WORDS_MOST));
  const related = take(ideas, GALLERY_WORDS_MOST - words.length);
  return { words, related };
}

/** The same, once the table of themes is there. @param {unknown} query */
export async function galleryWordsSoon(query) {
  await loadThemes();
  return galleryWordsFor(query);
}

/** A text as the database reads it beside the words of the table: small plain letters, every sign a space. @param {unknown} text */
const read = (text) => ` ${foldSearchText(String(text ?? '').replace(/<[^>]*>/g, ' ')).replace(/[^\p{L}\p{N}']+/gu, ' ').trim()} `;
/** @param {string} text @param {string} w */
const holds = (text, w) => text.includes(w.length < 4 ? ` ${w} ` : ` ${w}`) || text.includes(` ${w}s `);
/**
 * Whether a listed settlement holds neither the typed words nor another word for them, so that it stands there for an idea alone: the rule of
 * migration 269, read over what its card prints.
 * @param {{ name?: string, description?: string, tags?: ReadonlyArray<string>, tier?: string, terrain?: string }} item @param {string} search @param {ReadonlyArray<string>} [words]
 */
export function onlyRelated(item, search, words = []) {
  const typed = foldSearchText(search);
  const tags = item.tags || [];
  if ([item.name, item.description, ...tags].some((t) => foldSearchText(t || '').includes(typed))) return false;
  const label = read([item.name, ...tags, item.tier, item.terrain].join(' | '));
  const said = read(item.description);
  const asked = words.map((w) => read(w).trim());
  if (asked.some((w) => holds(label, w))) return false;
  // of a longer question one word alone in the text only belongs to it
  const longer = asked.filter((w) => holds(read(search), w)).length > 1;
  return asked.filter((w) => !SIZES.has(w) && holds(said, w)).length < (longer ? 2 : 1);
}
