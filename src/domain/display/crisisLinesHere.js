/**
 * domain/display/crisisLinesHere.js: A CRISIS'S STORED LINES, SAID AS THIS PLACE HAS THEM (R1 CRISIS, 2026-12-25).
 *
 * The forge writes the same sentences for every place in the same crisis. Some suppose what another page of the same settlement denies: a
 * ruler who has ordered the new faith, a gate or a guard that turns people away, a heir to a seat that nobody inherits, a ruler
 * who is obeyed. The sentence is chosen here, where it is printed, by what stands in the record, so a settlement saved before is told right too.
 * The record is not rewritten. A maker's own words never come here (`churchLinesElsewhere.js :: churchLineShown` asks first).
 *
 * WHO ORDERED THE NEW FAITH has one reading, `faithOrderedHere`: a change of faith is one of three stories (`generators/power/stressFactions.js`),
 * and in one alone was the order given and obeyed. The crisis's own summary tells which; where its maker rewrote it, the powers the crisis
 * raised do, for a new or a breakaway faith stands only where no order was given.
 *
 * Pure: no draw, no clock, no write.
 * @enforced-by tests/domain/coherence/round1CrisisLines.test.js
 */
import { atomHolds } from '../facts/factVocabulary.js';
import { factsOf } from '../facts/factsOf.js';
import { activeCrisisTypes } from '../facts/crisisKind.js';
import { bornNameOf } from '../../data/basePowerNames.js';
import { factionArchetype, FACTION_ARCHETYPES } from '../factionArchetypes.js';
import { obeyedHere, seatWayOf, sharesOf } from '../seat/seatState.js';
import { powerNameInSentence } from './powerSentenceName.js';
import { pluralPowerName } from './pluralPowerName.js';

/** The story in which a power from outside ordered the change and the seat obeyed, by the words every telling of it holds. */
const ORDER_TOLD = /\bis requiring .+ to convert\b/;
/** The other two stories. */
const NO_ORDER_TOLD = /\b(?:new faith is gaining ground|religious community of .+ has fractured|faithful of .+ are split)\b/;
/** The powers raised by the two stories without an order. */
const RISEN_WITHOUT_ORDER = Object.freeze(['New Faith Community', 'Reform Congregation']);

/** @param {unknown} v @returns {Array<Record<string, unknown>>} */
const rowsIn = (v) => /** @type {Array<Record<string, unknown>>} */ ([v].flat().filter((e) => !!e && typeof e === 'object'));
/** @param {unknown} s @returns {Array<Record<string, unknown>>} */
const powersIn = (s) => rowsIn(/** @type {{ powerStructure?: { factions?: unknown } | null } | null | undefined} */ (s)?.powerStructure?.factions);
/** @param {Record<string, unknown>} f */
const nameIn = (f) => String(f.faction ?? f.name ?? '');
/** @param {Record<string, unknown>} f */
const roseWithoutOrder = (f) => RISEN_WITHOUT_ORDER.includes(String(bornNameOf(nameIn(f))));

/**
 * Has whoever governs here ordered the new faith? True too where the record cannot say, so that a line stands as it was written.
 * @param {unknown} settlement @returns {boolean}
 */
export function faithOrderedHere(settlement) {
  const told = rowsIn(/** @type {{ stress?: unknown } | null | undefined} */ (settlement)?.stress).filter((e) => e.type === 'religious_conversion').map((e) => String(e.summary ?? '')).join(' ');
  if (ORDER_TOLD.test(told)) return true;
  if (NO_ORDER_TOLD.test(told)) return false;
  return !powersIn(settlement).some(roseWithoutOrder);
}

/** One faith leads clearly where it has at least this many times the other's share. */
const CLEAR_LEAD = 3 / 2;
/**
 * Which faith clearly leads: `risen` the new or the breakaway one, `old` the established one, null where neither does or one is not on the page.
 * @param {unknown} settlement @returns {'risen' | 'old' | null}
 */
export function faithThatLeads(settlement) {
  const share = (/** @type {Record<string, unknown> | undefined} */ f) => Number(f?.power) || 0;
  const risen = powersIn(settlement).find(roseWithoutOrder);
  const old = powersIn(settlement).find((f) => !f.of && factionArchetype(/** @type {never} */ (f)) === FACTION_ARCHETYPES.RELIGIOUS && !roseWithoutOrder(f));
  if (!risen || !old) return null;
  if (share(risen) >= share(old) * CLEAR_LEAD) return 'risen';
  return share(old) >= share(risen) * CLEAR_LEAD ? 'old' : null;
}

/** Is an atom of the vocabulary true here? An unanswered one counts as true: the line stands. @param {string} atom @param {unknown} s */
const holds = (atom, s) => atomHolds(atom, /** @type {Parameters<typeof atomHolds>[1]} */ (/** @type {unknown} */ (factsOf(/** @type {Parameters<typeof factsOf>[0]} */ (s))))) !== false;
/** Does somebody turn people away here? @param {unknown} s */
const doorKept = (s) => holds('gate', s) || holds('guardPresence', s);
/** Is the seat one that is inherited? True too where the record keeps no way of ruling. @param {unknown} s */
export const seatIsACrown = (s) => ['', 'crown'].includes(seatWayOf(s));
/** Is there one queue at one door: an order was obeyed, or a faith leads clearly? @param {unknown} s */
const oneFaithAhead = (s) => faithOrderedHere(s) || faithThatLeads(s) !== null;
/** Has the new faith taken the holy places: by the order, or by a clear lead? @param {unknown} s */
const newFaithAhead = (s) => faithOrderedHere(s) || faithThatLeads(s) === 'risen';

/** Are the works, the gates and the lookout the place's own: is no occupation in force? @param {unknown} s */
const ownWorks = (s) => !activeCrisisTypes(/** @type {never} */ (s)).includes('occupied');

/** The armed power that is stronger than the seat, as a sentence names it; '' for none. @param {unknown} s */
function strongerArms(s) {
  const { seat, others } = sharesOf(s);
  const arms = powersIn(s).filter((f) => factionArchetype(/** @type {never} */ (f)) === FACTION_ARCHETYPES.MILITARY).map(nameIn);
  const above = others.find((o) => arms.includes(o.name) && !!seat && o.share > seat.share);
  return above ? above.name : '';
}

/** @typedef {{ was: RegExp, stands: (settlement: unknown) => boolean, is: string | ((m: string[], settlement: unknown) => string) }} LineHere */
/** @param {string} words @returns {RegExp} the words as they stand, `{name}` for the names they hold */
const words = (words) => new RegExp(words.split('{name}').map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)'));

/** Each sentence that supposes something, where it stands, and what is said elsewhere. VETOABLE wording. @type {ReadonlyArray<LineHere>} */
export const CRISIS_LINES_HERE = Object.freeze(/** @type {LineHere[]} */ ([
  // the crimes a crisis brings (class 3)
  { was: words('Banned or disputed worship goes on in homes, cellars and outbuildings. Others lend the room and what is needed, and warn of searches.'), stands: faithOrderedHere,
    is: 'People of both faiths pray in homes and outbuildings, where the other side cannot see who comes. Others lend the room and what is needed.' },
  { was: words('False declarations of conversion are sold, and so are forged certificates.'), stands: faithOrderedHere, is: 'False papers are sold that say which side a family belongs to.' },
  { was: words('Those in charge pay for word of households that break the new rules.'), stands: faithOrderedHere, is: 'Each side pays for word of who prays with the other.' },
  { was: words('and the new rules are enforced one day and ignored the next.'), stands: faithOrderedHere, is: 'and a quarrel settled one day starts again the next.' },
  { was: words('There is good money in forged papers, hidden lodging and routes for those the authorities turned away.'), stands: doorKept, is: 'A way onward is sold to newcomers who were told to move on.' },
  { was: words('That spreads the sickness, and anyone caught is fined.'), stands: (s) => holds('court', s) || holds('guardPresence', s), is: 'That spreads the sickness, and the neighbours shun anyone they catch.' },
  { was: words('with safe houses, forged papers and a way out of the settlement.'), stands: doorKept, is: 'with safe houses and a way out of the settlement.' },
  { was: words('The authorities and the leaders of the revolt both press people for information.'), stands: (s) => holds('tier: \u2265 town', s), is: 'Those in charge and the leaders of the revolt both press people for information.' },
  { was: words('Inspectors are overworked or bribed. '), stands: (s) => holds('tier: \u2265 town', s) || holds('court', s), is: '' },
  // the change of faith, where nobody ordered it (class 3) and where neither faith is ahead (class 10)
  { was: words('The conversion order in {name} was accepted within the week, faster than anyone expected, and nobody in authority is asking whether the old rites still go on behind closed doors.'), stands: faithOrderedHere,
    is: ([, place]) => `Each faith in ${place} wants the place to declare for it, and nobody in authority will say which one it keeps.` },
  { was: /^.+ in (.+?) backed the winning faith too early and too openly, and now .+ that what began as a matter of belief is all about who owes whom\./, stands: faithOrderedHere,
    is: ([, place]) => `Both faiths in ${place} are pressing those in charge to declare for one, and what began as a matter of belief is now about who owes whom.` },
  { was: words('The theology of the conversion in {name} was settled quickly. The fighting is over property: which endowments, burial rights and festival days go with the congregation.'), stands: faithOrderedHere,
    is: ([, place]) => `Neither faith in ${place} will give way, and now they fight over property too: endowments, burial rights and festival days.` },
  { was: /(Two temples face each other across .+?), and only one has a queue\. The other['\u2019]s doors are open, but hardly anyone walks up its steps\./, stands: oneFaithAhead,
    is: ([, temples]) => `${temples}; each has a queue, and neither queue looks at the other.` },
  { was: /(At the shrine by .+? gate) one symbol has been chiselled away and another set in its place, though the outline of the old one still shows\. Someone has been scratching at the new one\./, stands: newFaithAhead,
    is: ([, shrine]) => `${shrine} two symbols hang side by side, and someone has been scratching at both.` },
  { was: words('are the three workmen paid to take one set of holy symbols down and put another up, and they have stopped joking about it.'), stands: newFaithAhead,
    is: 'are the three workmen paid to put up holy symbols. Both faiths have hired them, and they have stopped joking about it.' },
  { was: words('The faith the settlement was founded under has since lost its place here, and people dispute the oaths and endowments made in its name.'), stands: newFaithAhead,
    is: 'The faith the settlement was founded under is disputed here now, and so are the oaths and endowments made in its name.' },
  { was: words('The first stones were laid with prayers the settlement no longer says, and the land'), stands: newFaithAhead, is: 'The first stones were laid with prayers that only some here still say, and the land' },
  { was: words('The settlement was consecrated in a faith now out of favour, and nobody'), stands: newFaithAhead, is: 'The settlement was consecrated in a faith that is disputed here now, and nobody' },
  // the empty seat, where nobody inherits it (class 5)
  { was: /^.+?['\u2019]s last strong leader died recently with no clear heir, and several people are racing to take the seat first\./, stands: seatIsACrown,
    is: 'The seat stands empty, and nobody has the right to fill it yet. Several people are racing to take it first.' },
  { was: /^(.+?)['\u2019]s last strong leader died (\d+) weeks ago, and /, stands: seatIsACrown, is: ([, place, weeks]) => `The seat of ${place} has stood empty for ${weeks} weeks, and ` },
  { was: /^The old ruler of .+? left no clear heir, and everyone who did well under the old order is/, stands: seatIsACrown,
    is: 'The seat stands empty, and nobody has the right to fill it yet. Everyone who did well under the old order is' },
  { was: words("take the dead leader's seat"), stands: seatIsACrown, is: 'take the empty seat' },
  { was: words('With the old leader dead and no one in their place, people'), stands: seatIsACrown, is: 'With the seat empty, people' },
  // a siege while occupiers hold the place (round 2, force, 4): the walls, the gates and the lookout are theirs
  { was: words('There are people on the walls. They are watching the treeline.'), stands: ownWorks, is: 'The occupiers have people on the walls. They are watching the treeline.' },
  { was: words('The guards challenge anyone who comes near and let nothing through'), stands: ownWorks, is: 'The occupiers\u2019 guards challenge anyone who comes near and let nothing through' },
  { was: words('piled in a hurry and manned around the clock. The faces behind them are'), stands: ownWorks, is: 'piled in a hurry. The faces in the doorways are' },
  { was: words('are penned between the houses, and someone is always watching the treeline.'), stands: ownWorks, is: 'are penned between the houses, and nobody goes out after dark.' },
  { was: /^The siege has entered its second week, and .+? controls? the rationing and the gates, and through them nearly everything else\./, stands: ownWorks,
    is: 'The siege has entered its second week, and whoever holds the rationing and the gates holds nearly everything else.' },
  { was: /(is surrounded and its supply lines are cut\. People are losing heart), and .+? (?:is|are) deciding whether to ask for terms or wait for relief that may not come\./, stands: ownWorks, is: ([, cut]) => `${cut}, and relief may not come.` },
  { was: words('and the people on the walls have stopped trusting each other.'), stands: ownWorks, is: 'and people have stopped trusting each other.' },
  { was: words(' The soldiers enforce the law and have no part in making it.'), stands: ownWorks, is: '' },
  { was: words('Its stores and every able pair of hands now go to the defence, and nothing else is discussed.'), stands: ownWorks, is: 'What is left in its stores is counted every day, and people talk of little else.' },
  // a protest by a government named for its watch or its garrison, whose own name an older forge changed with the force's
  { was: /The (?:watch|guard|militia|neighbours) Command filed a formal protest/, stands: () => false, is: 'The Watch Command filed a formal protest' },
  { was: /The (?:barracks guard|professional guard|mercenary company|able-bodied|garrison) Command filed a formal protest/, stands: () => false, is: 'The Garrison Command filed a formal protest' },
  // who holds the rationing and the gates, where the seat is not obeyed or an armed power is stronger (class 4)
  { was: /^The siege has entered its second week, and .+? controls? the rationing and the gates, and through them nearly everything else\./, stands: (s) => obeyedHere(s) && !strongerArms(s),
    is: (_m, s) => { const arms = strongerArms(s);
      return arms ? `The siege has entered its second week, and ${powerNameInSentence(arms, false)} ${pluralPowerName(arms) ? 'control' : 'controls'} the rationing and the gates, and through them nearly everything else.`
        : 'The siege has entered its second week, and whoever holds the rationing and the gates holds nearly everything else.'; } },
]).map((row) => Object.freeze(row)));

/** The crises these lines are told in: a settlement in none of them has none of the lines. */
const TOLD_IN = Object.freeze(['religious_conversion', 'mass_migration', 'plague_onset', 'slave_revolt', 'wartime', 'succession_void', 'under_siege', 'occupied']);

/** @template T @param {T} line a stored line, or anything else, which comes back as it is @param {unknown} settlement the record it stands in @returns {T} */
export function crisisLineHere(line, settlement) {
  if (typeof line !== 'string' || !line || !settlement || typeof settlement !== 'object') return line;
  if (!activeCrisisTypes(/** @type {never} */ (settlement)).some((type) => TOLD_IN.includes(String(type)))) return line;
  /** @type {string} */ let out = line;
  for (const { was, stands, is } of CRISIS_LINES_HERE) {
    const m = was.exec(out);
    if (m && !stands(settlement)) out = out.slice(0, m.index) + (typeof is === 'string' ? is : is(m, settlement)) + out.slice(m.index + m[0].length);
  }
  return /** @type {T} */ (/** @type {unknown} */ (out));
}
