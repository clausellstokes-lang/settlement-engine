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
 * @enforced-by tests/domain/display/historyBesideItself.test.js, tests/domain/display/historyOfToday.test.js
 */
import { isOrAre } from '../facts/shapingEvent.js';
import { EVENTS_RETOLD, FOR_A_GENERATION, RESIDUES, RESIDUE_SENTENCE, STANDING_EFFECTS } from '../../data/historySaidOfToday.js';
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
/** From here on the event is over: what its hook tells as going on is told as past. */
const A_FEW = 3;
/** From here an errand or a quarrel of the event's own day has long been settled one way or the other. */
const A_DECADE = 10;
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

/** The size's own word is written into the line at the birth ("the city archive"); the table holds the writer's. @param {string} line */
const asWritten = (line) => line.replace(/\b(?:thorp|hamlet|village|city|metropolis) (?=archive\b)/g, 'town ');
/** @type {ReadonlyMap<string, import('../../data/historySaidOfToday.js').StandingEffect>} each stored line that claims something standing, and its row */
const STANDING = new Map(STANDING_EFFECTS.flatMap((row) => [...row.said, ...row.before].map((line) => /** @type {const} */ ([line, row]))));

/**
 * A lasting effect, beside its own event and beside the record: what claims an office, a council, a court, an archive, a force, a law or a
 * second congregation of today is said where the record holds it, and a habit of the people stands in its place everywhere else.
 * @param {string} line @param {EventRow} event @param {(asked: import('../../data/historySaidOfToday.js').Standing) => boolean} [holds] what the record holds
 * @returns {string}
 */
export function effectBeside(line, event, holds = () => false) {
  // slip 52: the event says that its outcome decides who holds the iron
  if (line === 'The papers still do not agree on who holds the rights to the iron' || line === 'Iron production rights still legally contested in some records') return 'Some old papers still name the losing side as the owner of the iron';
  const residue = RESIDUES.find(([words]) => words === line);
  if (residue) return residue[1] && holds(residue[1]) ? line : residue[2];
  const standing = STANDING.get(asWritten(line));
  if (standing) {
    const twin = standing.said.indexOf(asWritten(line)) > 0;
    if (!standing.asks || twin || !holds(standing.asks)) return standing.habit;
    return standing.before.includes(line) ? standing.said[0] : line;
  }
  return years(event.yearsAgo) > LAST_CENTURY && Object.hasOwn(NEWCOMERS_LONG_HERE, line) ? NEWCOMERS_LONG_HERE[line] : line;
}

/** Fewer years than this are no generation. */
const GENERATION_YEARS = 23;

/**
 * A past event's sentence, told at the event: its name and its years say when it was, so the sentence says what happened then.
 * @param {string} line @param {EventRow} event @param {Parameters<typeof effectBeside>[2]} [holds] @returns {string}
 */
export function eventAtItsMoment(line, event, holds = () => false) {
  if (RESIDUE_SENTENCE.test(line)) return RESIDUES.reduce((out, [words, asks, said]) => (asks && holds(asks) ? out : out.replace(words, said)), line);
  for (const [re, said] of EVENTS_RETOLD) if (re.test(line)) return line.replace(re, said);
  return years(event.yearsAgo) < GENERATION_YEARS ? line.replace(FOR_A_GENERATION, '') : line;
}

/**
 * The note on what an event left, which holds the event's first lasting effect inside it.
 * @param {string} note @param {EventRow} event @param {Parameters<typeof effectBeside>[2]} [holds] @returns {string}
 */
export function legacyNoteBeside(note, event, holds) {
  return note.replace(/: (?:the institutions founded after it still hold the authority they were given then|the offices raised to answer it never gave the standing back\. That authority is still theirs)\./, ': people here still keep some of the habits of that time.').replace(/( What it left behind \()(.+)(\) is still part of the place\.)$/, (all, open, effect, close) => {
    const stored = [effect[0].toUpperCase() + effect.slice(1), effect].find((line) => STANDING.has(asWritten(line)));
    if (!stored) return all;
    const said = effectBeside(stored, event, holds);
    return `${open}${said[0].toLowerCase()}${said.slice(1)}${close}`;
  });
}

/**
 * The founding's early trial, beside its founders: three settlements that grew together met no local people but themselves (slip 250).
 * @param {string} line @param {{ foundedBy?: unknown } | null | undefined} founding @returns {string}
 */
export function trialBeside(line, founding) {
  return /^three smaller settlements\b/.test(String(founding?.foundedBy ?? '')) && /^(?:local people who did not want them there|rival claimants to the land)$/.test(line)
    ? 'quarrels over which of the three should lead' : line;
}

/** A market that is busy, told by a sentence of character that knows nothing of the market. */
const BUSY_MARKET = /^Outsiders see a busy market here\. The people who live in the place know a good deal more about it(?=\.?$)/;

/** Rules on magic, in a place where no page knows who would keep them. */
const MAGIC_RULES = /^Ask about the rules on magic here(?= and you will get a long answer)/;
/** The sentences of character that claim a divided congregation or a court's precedents of today, and what is said where the record holds neither. @type {ReadonlyArray<readonly [RegExp, 'court' | 'two congregations', string]>} */
const CHARACTER_STANDING = Object.freeze([
  [/^The (.+?) split the faith here; its house of worship survived, but the congregation never came back together(?=\.?$)/, 'two congregations', 'The $1 split the faith here for a time, and its house of worship came through it'],
  [/\bSince the (.+?) two sides have claimed the same ones, and each keeps them as loudly as the other(?=\.?$)/, 'two congregations', 'People will still tell you which of them were quarrelled over in the $1'],
  [/^Records here are kept carefully and disputes settled by precedent, after some bad experience of doing without(?=\.?$)/, 'court', 'People here like to settle a quarrel the way the last one was settled'],
]);

/** The two sentences of character that call an event recent, each with its form for one long past. @type {ReadonlyArray<readonly [RegExp, string]>} */
const NOT_RECENT = Object.freeze([
  [/^(People here are careful not to show off their money\. The (.+?)) is recent enough that flaunting wealth looks like having learned nothing from it/, '$1 is long past, but flaunting wealth still looks like having learned nothing from it'],
  [/^(Money is made quickly here and sometimes lost as quickly\. The (.+?)) is recent enough for everyone to remember it/, '$1 is long past, but nobody has forgotten it'],
]);

/**
 * The sentence of character, beside the years of the event it names and beside what the powers say of new coats and painted doors: a
 * custom is what people think well of, which some do not keep (slips 272 and 273).
 * @param {string} line @param {HistoryRow} history @param {(asked: 'court' | 'two congregations') => boolean} [holds] what the record holds @returns {string}
 */
export function characterBeside(line, history, holds = () => false) {
  let out = line.replace(BUSY_MARKET, 'Outsiders see one side of this place. The people who live here know a good deal more about it')
    .replace(MAGIC_RULES, 'Ask about magic here');
  for (const [re, asks, said] of CHARACTER_STANDING) if (re.test(out) && !holds(asks)) out = out.replace(re, said);
  for (const [re, said] of NOT_RECENT) {
    const m = re.exec(out);
    if (m && eventsOf(history).some((e) => [m[2], `${m[2]} Years`, `${m[2]}s`].includes(String(e.name ?? '').replace(/^The /, '')) && years(e.yearsAgo) >= TWO_GENERATIONS)) out = out.replace(re, said);
  }
  return out.replace(/^People here are careful not to show off their money\./, 'People here think badly of anyone who shows off their money.');
}

/** A past is long from so many years on. */
const LONG = 100;
/**
 * The sentence of character beside today (ROUND 3, crises): no long and steady past in a young place or under a rising (16), and no civic authority
 * beside the clergy where the clergy govern (35). @param {string} line @param {{ age: unknown, rising: boolean, clergyGovern: boolean }} today @returns {string}
 */
export function characterToday(line, { age, rising, clergyGovern }) {
  let out = line;
  if (rising || (typeof age === 'number' && age < LONG)) {
    out = out.replace(/^The (.+?) aside, the history here is long and steady, and travellers remember the place kindly/, (_, name) => `The ${name} ${isOrAre(String(name))} the one great event in its past, and travellers remember the place kindly`);
  }
  return clergyGovern ? out.replace(/\bthe local clergy and the civic authority have been polite to each other and put everything in writing/, 'the local clergy have been careful to put everything in writing') : out;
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
  [A_FEW, /\bsomeone is poisoning the ruler slowly, and someone in the household knows\b/i, 'the ruler was being poisoned slowly, and someone in the household knew'],
  [A_FEW, /\ba forged [d]ocument is about to be introduced as evidence; someone knows it.s fake\b/i, 'a forged document was used as evidence, and someone knew it was forged'],
  [A_FEW, /\ban innocent person has been identified as a spy and is about to be executed\b/i, 'an innocent person was taken for a spy and executed'],
  [A_FEW, /\ba recent magical accident was covered up and the victims silenced\b/i, 'a magical accident was covered up and the victims silenced'],
  [15, /\bthe old property boundaries washed away, and the new map favours whoever drew it\b/i, 'the old property boundaries washed away, and the map made afterwards favours whoever drew it'],
  [BEYOND_MEMORY, /\bthe quarantine was used to settle old scores, and the survivors remember exactly who\b/i, 'the quarantine was used to settle old scores, and some families still know whose'],
  [BEYOND_MEMORY, /\ba confession was extracted from a scapegoat; the real arsonist still lives in town\b/i, 'a confession was extracted from a scapegoat; the real arsonist was never named'],
  [BEYOND_MEMORY, /\ba caravan master swears the collapse was arranged, and kept the correspondence to prove it\b/i, 'a caravan master swore the collapse was arranged, and the letters that prove it still exist'],
  [TWO_GENERATIONS, /\ba list of everyone who informed on the rebels survived, and it names people still in office\b/i, 'a list of everyone who informed on the rebels survived, and it names families still in office'],
  [TWO_GENERATIONS, /\bresistance fighters kept records that would expose people still in power\b/i, 'resistance fighters kept records that would expose families still in power'],
  // the event is over: its hook does not go on with it (the four points)
  [A_FEW, /\ba reformer has been found hanged in their own house, and their papers are missing\b/i, 'a reformer was found hanged in their own house, and their papers have never been found'],
  [A_FEW, /\ba merchant is paying both the reformers and the people trying to stop them\b/i, 'a merchant paid both the reformers and the people trying to stop them'],
  [A_FEW, /\bthe reformist leader is being blackmailed into silence\b/i, 'the reformist leader was blackmailed into silence'],
  [A_FEW, /\bthe miracles on one side are staged, and whoever is paying for them has not been named\b/i, 'the miracles on one side were staged, and whoever paid for them was never named'],
  [A_FEW, /\bsomeone is sabotaging both guilds to destabilize the market for a third party\b/i, 'someone sabotaged both guilds to upset the market for a third party'],
  [A_FEW, /\bthe threat is being exaggerated by someone who profits from wartime contracts\b/i, 'the threat was exaggerated by someone who profited from wartime contracts'],
  [A_FEW, /\bthe war party is hiding a way to talk to the enemy\b/i, 'the war party hid a way to talk to the enemy'],
  [A_FEW, /\bthe threat has an agent already inside the settlement\b/i, 'the enemy had an agent inside the settlement, who was never found'],
  [A_FEW, /\ba store of the scarce goods is being kept off the market on purpose\b/i, 'a store of the scarce goods was kept off the market on purpose'],
  [A_FEW, /\bthe goods can be had elsewhere, and someone is keeping it quiet\b/i, 'the goods could be had elsewhere, and someone kept it quiet'],
  [A_FEW, /\bthe crime wave is coordinated by someone who needs a pretext\b/i, 'the crime wave was coordinated by someone who needed a pretext'],
  [A_FEW, /\bthe vigilantes have begun to punish innocent people on bad information\b/i, 'the vigilantes punished innocent people on bad information'],
  [A_FEW, /\bthe investigator who uncovered the corruption has received a death threat\b/i, 'the investigator who uncovered the corruption received a death threat, and never learned who sent it'],
  [A_FEW, /\bthe corruption goes higher than anyone suspects, and the people trying to expose it are being used\b/i, 'the corruption went higher than anyone suspected, and the people who tried to expose it were used'],
  [A_FEW, /\ba creditor's agent is in town, finding out what there is to seize\b/i, "a creditor's agent once came here to find out what there was to seize"],
  [A_FEW, /\bthe debt could be voided, if someone can prove it was obtained through fraud\b/i, 'the debt was obtained through fraud, and nobody could prove it at the time'],
  [A_FEW, /\bone of the loudest voices warning about infiltration is themselves an agent\b/i, 'one of the loudest voices warning about infiltration was an agent'],
  [A_FEW, /\bsomething of value was found on the disputed land, which is why the claim is suddenly being pressed\b/i, 'something of value was found on the disputed land, which is why the claim was suddenly pressed'],
  [A_FEW, /\bwhatever the newcomers fled from has sent agents after them\b/i, 'whatever the newcomers fled from sent agents after them'],
  [A_FEW, /\bnewcomers keep having accidents, and it is all put down to chance\b/i, 'newcomers kept having accidents, and it was all put down to chance'],
  [A_FEW, /\ban old family is stirring up trouble to drive out a newcomer who knows something\b/i, 'an old family stirred up trouble to drive out a newcomer who knew something'],
  [A_FEW, /\bone claimant has faked proof of a mandate\b/i, 'one claimant faked proof of a mandate'],
  [A_FEW, /\ban outside power does well while nobody is firmly in charge, and is making sure that it stays so\b/i, 'an outside power did well while nobody was firmly in charge, and made sure that it stayed so'],
  [A_FEW, /\bthose in power are paying people to speak for them at the gatherings, because no one will do it for free\b/i, 'those in power paid people to speak for them at the gatherings, because no one would do it for free'],
  [A_FEW, /\ba third party is keeping the question open on purpose, because an unsettled claim is easier to bargain with\b/i, 'a third party kept the question open on purpose, because an unsettled claim is easier to bargain with'],
  [A_FEW, /\bthe relief meant for the newcomers is being skimmed, and the shortfall is being blamed on the newcomers\b/i, 'the relief meant for the newcomers was skimmed, and the shortfall was blamed on the newcomers'],
  [A_FEW, /\ban old family is buying the properties the departed left behind, before anyone can return to claim them\b/i, 'an old family bought the properties the departed left behind, before anyone could return to claim them'],
  [A_FEW, /\bthe dispute is being kept alive by someone who profits from the uncertainty on both sides\b/i, 'the dispute was kept alive by someone who profited from the uncertainty on both sides'],
  [A_FEW, /\ba contract clause that could end the dispute has been deliberately misfiled\b/i, 'a contract clause that could have ended the dispute was deliberately misfiled'],
  [A_FEW, /\bthe partner settlement is applying pressure through a debt no one here wants to acknowledge\b/i, 'the partner settlement applied pressure through a debt no one here wants to acknowledge'],
  // and the rest of them (round 1 of 2026-12-25, place.md class 3): what a hook tells as going on is told as past once the event is old
  [A_DECADE, /\ba hidden ledger documenting wage theft is circulating in the workers. quarter\b/i, 'a ledger that set down the wage theft once went round the labourers, and it has never been found'],
  [A_FEW, /\ba guild master.s records have gone missing ahead of an audit\b/i, "a guild master's records went missing ahead of an audit, and were never found"],
  [A_DECADE, /\ba journeyman denied mastership has proof the exam was rigged\b/i, 'a journeyman was denied mastership, and had proof that the exam was rigged'],
  [A_FEW, /\bsomeone has been testing how quickly the place answers an alarm, and nobody ordered a drill\b/i, 'someone tested how quickly the place answered an alarm, and nobody had ordered a drill'],
  [A_DECADE, /\bone of the watch is on the payroll of the criminal network\b/i, 'one of the watch was in the pay of the criminals, and was never named'],
  [A_DECADE, /\ban anti-magic agitator is secretly using magic themselves\b/i, 'the loudest enemy of magic here was secretly using it'],
  [A_DECADE, /\ba young reformer has found records that weaken the old guard.s claim to power\b/i, "a young reformer found records that weakened the old guard's claim to power, and they were hidden again"],
  [A_FEW, /\bthe .new idea. being promoted was actually tried once before, and failed badly\b/i, "the 'new idea' of those years had been tried once before, and had failed badly"],
  [A_DECADE, /\ba key witness can be found, but won.t speak without protection\b/i, 'a key witness was never heard, for fear of what would follow'],
  [TWO_GENERATIONS, /\ba former occupier officer has returned under a false identity\b/i, 'the grandchild of an occupier officer lives here, and has told nobody'],
  [A_DECADE, /\bthe agents. handler is someone the \w+ trusts\b/i, "the agents' handler was someone people trusted, and was never named"],
  [TWO_GENERATIONS, /\bthe original charter is held in a private archive whose owner has gone missing\b/i, 'the original charter was held in a private archive, whose owner disappeared'],
  [TWO_GENERATIONS, /\ba private archive holds proof of which charter is older, and its owner has gone missing\b/i, 'a private archive held proof of which charter was older, and its owner disappeared'],
  [A_DECADE, /\bthe departed leader left a sealed [d]ocument designating a successor, and someone wants it destroyed before it.s read\b/i, 'the departed leader left a sealed paper naming a successor, and it was never read'],
  [TWO_GENERATIONS, /\ba ruined family blames a rival for engineering the panic, and wants proof\b/i, 'a family ruined in the panic blamed a rival for it, and its descendants still want proof'],
  [BEYOND_MEMORY, /\bthe fire took exactly the houses that one power wanted cleared, and few people believe it was chance\b/i, 'the fire took exactly the houses that one power wanted cleared, and few people believed that it was chance'],
  [A_DECADE, /\ba healer who profited enormously during the plague is being asked how they stayed untouched\b/i, 'a healer who profited enormously during the plague was asked how they stayed untouched, and never answered'],
  [TWO_GENERATIONS, /\bthe evidence that convicted the heretic was fabricated, and a witness is finally willing to say so\b/i, 'the evidence that convicted the heretic was fabricated, and a witness left a letter that says so'],
  [A_DECADE, /\bthere is an ordinary explanation for the miracle, and the person who could give it is being kept quiet\b/i, 'there was an ordinary explanation for the miracle, and the person who could have given it was kept quiet'],
  [TWO_GENERATIONS, /\bsomebody outside paid for the uprising, and has come back to collect\b/i, 'somebody outside paid for the uprising, and their heirs have come to collect'],
  [TWO_GENERATIONS, /\bsomething won in the revolt is being taken back bit by bit, and people are angry again\b/i, 'something won in the revolt was taken back bit by bit, and people here have not forgotten it'],
  [A_DECADE, /\ba [d]ocument that would settle the question of legitimacy exists, and both sides would rather it stayed lost\b/i, 'there was a paper that would have settled the question of legitimacy, and both sides preferred it lost'],
  [A_FEW, /\bwhat the newcomers fled from has followed them here\b/i, 'what the newcomers fled from followed them here'],
]);

/** The hooks of a past event that are true of any day: a thing that was hidden and is found, a debt, a grudge, a custom. A new hook of an event stands here or has a later form. */
export const HOOKS_OF_ANY_DAY = Object.freeze([
  /^A relic claimed by both sides has resurfaced/, /^Something was sealed away using magic years ago/, /^An old custom here covers up/, /^The loan papers hold a clause/,
  /^A collaborator family made its fortune/, /^A ledger names who was warned/, /^An old trade route could be reopened/, /^An old contract still obliges/, /^The plague pit holds a body/,
  /^The flood uncovered an old foundation/, /^The condemned doctrine is still practised/, /^A rival shrine says/, /^A fortune the regime confiscated/, /^Someone is trying to have the tyrant well spoken of/,
  /^A bloodline touched by the surge/, /^The strangeness is spreading slowly/, /^The tyrant's private records survived/, /^The old property boundaries washed away/, /^Resistance fighters kept records/,
]);

/** An officer of the last occupiers comes back in disguise only where no occupier rules (round 2, again-place.md class 2). */
const OFFICER_RETURNED = /\ba former occupier officer has returned under a false identity\b/i;
/** Occupiers of the past are other ones while an occupier rules, and once none does they are the only ones (round 2, again-place.md class 2). @param {string} line @param {boolean} occupied @returns {string} */
export const occupiersBeside = (line, occupied) => line.replace(/^(?:Other occupiers|Occupiers) held the settlement for a time\b/, `${occupied ? 'Other occupiers' : 'Occupiers'} held the settlement for a time`);
/** @param {string} words a hook of an event or of a trouble of today @param {boolean} occupied whether an occupier rules now @returns {string} */
export const officerBeside = (words, occupied) => (occupied ? words.replace(OFFICER_RETURNED, (was) => (/^\p{Lu}/u.test(was) ? 'P' : 'p') + 'apers left by the earlier occupiers name the people who helped them') : words);

/**
 * A past event's hook, beside its years and beside its lasting effects.
 * @param {string} words @param {EventRow} event @param {{ occupied?: boolean }} [today] @returns {string}
 */
export function eventHookBeside(words, event, today = {}) {
  let out = officerBeside(hookWithPapers(words, [event]), today.occupied === true);
  for (const [from, re, said] of HOOKS_TOLD_LATER) {
    if (years(event?.yearsAgo) >= from) out = out.replace(re, (was) => (/^\p{Lu}/u.test(was) ? said[0].toUpperCase() + said.slice(1) : said));
  }
  return out;
}
