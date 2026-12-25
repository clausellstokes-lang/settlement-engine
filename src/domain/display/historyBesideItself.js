/**
 * domain/display/historyBesideItself.js: THE HISTORY'S STORED LINES READ BESIDE THE REST OF THE HISTORY (the slips of 2026-12-25,
 * docs/chair/2026-12-25/slips/place.md). The timeline, the tensions of today, the founding and the sentence of character are drawn each
 * by itself, so one line could deny another: an "old population" in a place eleven years old, living witnesses of a hundred years ago, a
 * war both recent and two generations old. Each line below keeps its words where the years bear them, and takes the words beside it where
 * they do not. Read by `historyShown.js` (the page, the documents) and `dossier/plotHooks.js` (the hooks), after the maker's own words
 * have been set aside: what a maker wrote never comes here.
 *
 * Pure: no randomness, no clock, no write. Nothing stored moves.
 *
 * @enforced-by tests/domain/display/historyBesideItself.test.js
 */
/** @typedef {{ name?: unknown, type?: unknown, templateType?: unknown, yearsAgo?: unknown, lastingEffects?: unknown }} EventRow */
/** @typedef {{ age?: unknown, historicalEvents?: unknown, founding?: unknown }} HistoryRow */

/** @param {unknown} v @returns {number} */
const years = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
/** @param {HistoryRow | null | undefined} h @returns {EventRow[]} */
const eventsOf = (h) => (Array.isArray(h?.historicalEvents) ? h.historicalEvents.filter((e) => e && typeof e === 'object') : []);

/** A place this many years old has nobody grown who was born there: its people are the first families, not an old population. */
const FIRST_FAMILIES_YEARS = 40;
/** Past this an event of one's own lifetime is a story: the hook writer's own line (historyGenerator.js, "last century"). */
export const LAST_CENTURY = 30;
/** Past this nobody lived through it grown (narrativeText.js, the hook writer's fourth telling). */
const BEYOND_MEMORY = 60;
/** From here the page says "two generations" (generalStateProse.js :: yearBand). */
const TWO_GENERATIONS = 40;

/** The writer's five sentences, each matched whole: a maker's own sentence of newcomers is no line of this table. @type {ReadonlyArray<readonly [RegExp, string]>} */
const FIRST_FAMILIES = Object.freeze([
  [/^Newcomers and the old population (fell into small quarrels that went on for years|are always quarrelling over small things)(?=\.?$)/, 'Newcomers and the first families $1'],
  [/^Newcomers and long-settled residents (disliked each other for years without coming to blows|dislike each other, though it has not come to blows)(?=\.?$)/, 'Newcomers and the first families $1'],
  [/^There was steady friction between the newcomers and the old population, though it was rarely violent(?=\.?$)/, 'There was steady friction between the newcomers and the first families, though it was rarely violent'],
]);

/**
 * An event's sentence, beside the founding: who the newcomers met, and whose trade failed (the founding says what built the place).
 * @param {string} line @param {EventRow} event @param {HistoryRow} history @returns {string}
 */
export function eventLineBeside(line, event, history) {
  let out = line.replace(/\btrade that had built the settlement failed, and within a few hard years the money was gone(?=\.?$)/, 'trade that the settlement lived by failed, and within a few hard years the money was gone');
  const then = years(history.age) - years(event.yearsAgo); // a tension of today has no years: the place as old as it is
  if (years(history.age) > 0 && then <= FIRST_FAMILIES_YEARS) for (const [re, said] of FIRST_FAMILIES) out = out.replace(re, said);
  return out;
}

/** @type {Readonly<Record<string, string>>} what is said of the newcomers once a generation has passed */
const NEWCOMERS_LONG_HERE = Object.freeze({
  'Newcomers and old families still live in different districts': 'The families that came then and the older families still live in different districts',
  'Newcomers and the old families still keep apart': 'The families that came then and the older families still keep apart',
});

/**
 * A lasting effect, beside its own event.
 * @param {string} line @param {EventRow} event @returns {string}
 */
export function effectBeside(line, event) {
  // slip 52: the event says that its outcome decides who holds the iron
  if (line === 'The papers still do not agree on who holds the rights to the iron') return 'Some old papers still name the losing side as the owner of the iron';
  // round 1, magic: the law on magic of today is said by the Magic page, by who works it and who governs; this tells of the one the quarrel left
  if (line === 'Spellcasting now requires a licence from the local authority') return 'After it, nobody could cast spells here without a licence';
  return years(event.yearsAgo) > LAST_CENTURY && Object.hasOwn(NEWCOMERS_LONG_HERE, line) ? NEWCOMERS_LONG_HERE[line] : line;
}

/**
 * The founding's early trial, beside its founders: three settlements that grew together met no local people but themselves (slip 250).
 * @param {string} line @param {{ foundedBy?: unknown } | null | undefined} founding @returns {string}
 */
export function trialBeside(line, founding) {
  return /^three smaller settlements\b/.test(String(founding?.foundedBy ?? '')) && /^(?:local people who did not want them there|rival claimants to the land)$/.test(line)
    ? 'quarrels over which of the three should lead' : line;
}

/** The two sentences of character that call an event recent, each with its form for one long past. @type {ReadonlyArray<readonly [RegExp, string]>} */
const NOT_RECENT = Object.freeze([
  [/^(People here are careful not to show off their money\. The (.+?)) is recent enough that flaunting wealth looks like having learned nothing from it/, '$1 is long past, but flaunting wealth still looks like having learned nothing from it'],
  [/^(Money is made quickly here and sometimes lost as quickly\. The (.+?)) is recent enough for everyone to remember it/, '$1 is long past, but nobody has forgotten it'],
]);

/**
 * The sentence of character, beside the years of the event it names and beside what the powers say of new coats and painted doors: a
 * custom is what people think well of, which some do not keep (slips 272 and 273).
 * @param {string} line @param {HistoryRow} history @returns {string}
 */
export function characterBeside(line, history) {
  let out = line;
  for (const [re, said] of NOT_RECENT) {
    const m = re.exec(out);
    if (m && eventsOf(history).some((e) => [m[2], `${m[2]} Years`, `${m[2]}s`].includes(String(e.name ?? '').replace(/^The /, '')) && years(e.yearsAgo) >= TWO_GENERATIONS)) out = out.replace(re, said);
  }
  return out.replace(/^People here are careful not to show off their money\./, 'People here think badly of anyone who shows off their money.');
}

/** Slip 216: the hook's charter lies in an archive, the lasting effect's two charters lie with the court. @param {string} words @param {EventRow[]} events @returns {string} */
export function hookWithPapers(words, events) {
  const atCourt = events.some((e) => Array.isArray(e.lastingEffects) && e.lastingEffects.includes('Rival charters over the land are both still lodged with the court'));
  return atCourt ? words.replace(/\b(t)he original charter is held in a private archive whose owner has gone missing/i, (_, t) => `${t === 'T' ? 'A' : 'a'} private archive holds proof of which charter is older, and its owner has gone missing`) : words;
}

/**
 * The hooks of a past event whose words are of its own day, each with its words for later: from how many years on, what the writer wrote, what
 * is said. The telling a hook is set in ("An old story from that time: ...") stands before it as it stood.
 * @type {ReadonlyArray<readonly [number, RegExp, string]>}
 */
export const HOOKS_TOLD_LATER = Object.freeze([
  [1, /\ba would-be heir approaches outsiders to investigate a rival's past\b/i, 'a family passed over in the succession wants outsiders to find out how it was decided'],
  [10, /\bthe ailing ruler wants a final errand completed before naming a successor\b/i, 'the last errand of a dying ruler was never finished, and someone here still wants it done'],
  [10, /\bsomeone who hopes to lead next wants an errand done quietly before people choose\b/i, 'someone who hoped to lead wanted an errand done quietly, and it was never finished'],
  [LAST_CENTURY, /\bsomeone is poisoning the ruler slowly, and someone in the household knows\b/i, 'the ruler was being poisoned slowly, and someone in the household knew'],
  [LAST_CENTURY, /\ba forged document is about to be introduced as evidence; someone knows it's fake\b/i, 'a forged document was used as evidence, and someone knew it was forged'],
  [LAST_CENTURY, /\ban innocent person has been identified as a spy and is about to be executed\b/i, 'an innocent person was taken for a spy and executed'],
  [15, /\ba recent magical accident was covered up and the victims silenced\b/i, 'a magical accident was covered up and the victims silenced'],
  [15, /\bthe old property boundaries washed away, and the new map favours whoever drew it\b/i, 'the old property boundaries washed away, and the map made afterwards favours whoever drew it'],
  [BEYOND_MEMORY, /\bthe quarantine was used to settle old scores, and the survivors remember exactly who\b/i, 'the quarantine was used to settle old scores, and some families still know whose'],
  [BEYOND_MEMORY, /\ba confession was extracted from a scapegoat; the real arsonist still lives in town\b/i, 'a confession was extracted from a scapegoat; the real arsonist was never named'],
  [BEYOND_MEMORY, /\ba caravan master swears the collapse was arranged, and kept the correspondence to prove it\b/i, 'a caravan master swore the collapse was arranged, and the letters that prove it still exist'],
  [TWO_GENERATIONS, /\ba list of everyone who informed on the rebels survived, and it names people still in office\b/i, 'a list of everyone who informed on the rebels survived, and it names families still in office'],
  [TWO_GENERATIONS, /\bresistance fighters kept records that would expose people still in power\b/i, 'resistance fighters kept records that would expose families still in power'],
]);

/**
 * A past event's hook, beside its years and beside its lasting effects.
 * @param {string} words @param {EventRow} event @returns {string}
 */
export function eventHookBeside(words, event) {
  let out = hookWithPapers(words, [event]);
  for (const [from, re, said] of HOOKS_TOLD_LATER) {
    if (years(event?.yearsAgo) >= from) out = out.replace(re, (was) => (/^\p{Lu}/u.test(was) ? said[0].toUpperCase() + said.slice(1) : said));
  }
  return out;
}
