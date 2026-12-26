/**
 * domain/compendium/bandLadders.js — THE BANDED-CONCEPT LADDERS (generator input).
 *
 * THE COMPLAINT. The Compendium described banded concepts in general terms but
 * never ENUMERATED their bands: the Economy tab said prosperity runs "Subsistence
 * to Affluent" ('Affluent' was never a real rung; the prose had drifted from the
 * typed truth) and left the reader to guess what a settlement AT each rung is like.
 * A banded object's entry must render its full ladder — every level named, each
 * with a one-line reading of how to interpret a settlement sitting there.
 *
 * WHAT THIS IS. A pure assembly of the four banded concepts the Compendium shows
 * as ladders, projected from the engine's TYPED tables. It is a GENERATOR INPUT,
 * not a runtime import: generate-compendium-data.mjs bakes buildBandLadders() into
 * the frozen COMPENDIUM_DATA artifact (CD.bandLadders), and the tabs render from
 * that artifact — so the ladders obey the REGISTRY-RENDER LAW (every enumerable the
 * Compendium shows renders from CD, byte-identity + parity pinned) and add ZERO
 * engine weight to the lazy Compendium chunk (CD is pure data).
 *
 * SOURCES — names are READ from the canonical table, never hand-duplicated:
 *   - Prosperity ... PROSPERITY_TIERS (src/data/constants.js). The enum carries no
 *                    interpretation, so the per-rung READING is authored below
 *                    (PROSPERITY_READINGS), both-directions coverage-pinned.
 *   - Stability .... glossary 'stability-band' (state/bands.js BAND_HINT).
 *   - Strain ....... glossary 'strain-band'    (capacityModel CAPACITY_BANDS).
 *   - Capture ...... glossary 'capture-rung'   (corruption CAPTURE_LADDER).
 *   The last three READ both name and reading from the glossary derivation — zero
 *   authoring, zero drift (their readings live in glossary.js, freshness-pinned,
 *   and the tab/anchor routing mirrors the glossary's own LINK map).
 *
 * THE PIN (tests/ui/compendiumBandLadders.test.jsx): a totality walker — every
 * ladder carries every canonical rung with a non-empty reading, and the tab DOM
 * renders each rung. A new band added to any canonical table without a reading
 * REDS. That makes the "describes but never enumerates" complaint unrepeatable.
 *
 * PURE + deterministic: frozen sources, stable source order, no store, no wall-clock.
 */

import { PROSPERITY_TIERS } from '../../data/constants.js';
import { glossaryByCategory } from '../display/glossary.js';
import { PRIORITY_BANDS } from '../priorityBands.js';
import { powerLabelOf } from '../factions/powerBands.js';
import { magicAvailabilityBands, magicRiskBands, magicRoleBands } from '../magicProfile.js'; import { MAGIC_WEIGHS_FROM } from '../magicReliance.js';

/**
 * Authored one-line readings for the prosperity rungs. PROSPERITY_TIERS carries
 * only names, so the interpretation is authored HERE (the glossary *_DEFS idiom)
 * with a both-directions coverage pin: a new rung without a reading REDS (but the one
 * no settlement is ever marked with, NEVER_PRINTED below), an
 * orphan reading REDS. Never invents a fact — each line states what a settlement
 * at that rung is like economically, anchored to the causalState PROSPERITY_BASE
 * 0-100 scale (Subsistence 28 ... Moderate 50 ... Wealthy 86). House voice: terse,
 * present tense, no em-dash, no exclamation, no engine tokens.
 * @type {Readonly<Record<string, string>>}
 */
export const PROSPERITY_READINGS = Object.freeze({
  Struggling:  'Not everyone has what they need. A siege or a famine brings any settlement down to this.',
  Poor:        'Getting by. Little is left to build with.',
  Moderate:    'An ordinary settlement that supports itself on a thin margin.',
  Comfortable: 'Trade and craft bring in well over what it needs to live, and it has reserves.',
  Prosperous:  'Visibly well off. It trades widely, and the surplus pays for its institutions and defences.',
  Wealthy:     'Its trade reaches far, and it has coin to spare.',
});

/** The base only an isolated thorp or hamlet is reckoned from: the label it prints is Struggling or Poor (`prosperity.js :: labelFromBase`). */
export const NEVER_PRINTED = 'Subsistence';

/**
 * Priority bands — the five-rung ladder the engine reads every priority slider
 * through (priorityBand, src/domain/priorityBands.js). The slider
 * values run 5 to 95 (default 50); these bands decide how strongly a domain shapes
 * the settlement. Names + cut-points stated in each reading; authored, coverage-pinned.
 * @type {Readonly<Record<string, string>>}
 */
const PRIORITY_READING_BY_KEY = Object.freeze({
  very_low: 'Up to 15. Its institutions are unlikely, and it counts for little.',
  low: 'Up to 35. A few of its institutions may stand, but it does not steer the settlement.',
  medium: 'Up to 65. An ordinary part, and where every priority starts.',
  high: 'Up to 85. A strong part: its institutions are expected.',
  very_high: 'Above 85. The leading part: its institutions stand in force, and the settlement can be known for them.',
});
/** @type {ReadonlyArray<BandLevel>} */
const PRIORITY_LEVELS = Object.freeze(PRIORITY_BANDS.map((band) => Object.freeze({
  name: band.label,
  reading: PRIORITY_READING_BY_KEY[band.key],
})));

/**
 * The states a supply chain can print (`domain/display/supplyShown.js :: chainLineShown`), all of them and no other; a good stands for
 * the one a chain names ("Short of iron"). Held to that file by tests/domain/display/supplyShown.test.js.
 * @type {ReadonlyArray<BandLevel>}
 */
const CHAIN_STATUS_LEVELS = Object.freeze([
  { name: 'Magically sustained', reading: 'Magic makes up for what the chain lacks.' },
  { name: 'Running',             reading: 'The chain has enough of what it needs.' },
  { name: 'Short of a good',     reading: 'The chain has some of the good it needs, but too little.' },
  { name: 'Stopped for lack of a good', reading: 'The chain has next to none of the good it needs, so no work is done.' },
  { name: 'Trade dependent',     reading: 'It works on a good that comes mostly from outside.' },
  { name: 'Transit',             reading: 'The goods pass through the settlement and are sold on. Some may be made here too.' },
]);

/**
 * The Outlook page's two words (display/viabilityVerdict.js :: viabilityVerdict; its verdict, `viability.js`: viable where no
 * issue is critical). Authored, pinned to that function by tests/ui/compendiumSecondPass.test.jsx.
 * @type {ReadonlyArray<BandLevel>}
 */
const OUTLOOK_LEVELS = Object.freeze([
  { name: 'Viable',     reading: 'It has no critical issue.' },
  { name: 'Not viable', reading: 'At least one critical issue threatens its survival.' },
]);

/**
 * Pantheon rank — the living-world tier a deity holds, which rises and falls with
 * its seats (a seat is a settlement whose patron is this god). Rank is EARNED through
 * spread, not authored. Seat/tick numbers stated here are pinned to PANTHEON_TUNING by
 * tests/ui/compendiumFaith.test.jsx, so a tuning change reds the copy. Authored.
 * @type {ReadonlyArray<BandLevel>}
 */
const PANTHEON_RANK_LEVELS = Object.freeze([
  { name: 'Cult',  reading: 'One settlement or none. It has little authority.' },
  { name: 'Minor', reading: 'Two or three settlements. It gives religion some authority.' },
  { name: 'Major', reading: 'Four or more settlements. It gives religion great authority, and can make the law on magic stricter.' },
]);

/**
 * Magic level — the band the generator emits from the Magic priority slider
 * (getMagicLevel, src/data/constants.js: 0 none, <=25 low, <=65 medium, else high).
 * The thresholds stated here are pinned to getMagicLevel by tests/ui/compendiumFaith.test.jsx.
 * @type {ReadonlyArray<BandLevel>}
 */
const MAGIC_LEVEL_LEVELS = Object.freeze([
  { name: 'None',   reading: 'There is no magic.' },
  { name: 'Low',    reading: 'Magic priority up to 25. Magic is rare and limited.' },
  { name: 'Medium', reading: 'Magic priority up to 65. Most cities have somebody who works magic, and most smaller places have nobody.' },
  { name: 'High',   reading: 'Magic priority above 65. Almost every town and city has somebody who works magic, and some smaller places do too.' },
]);

/**
 * Magic legality — the legality facet the magic profile bands (magicLegalityBands,
 * src/domain/magicProfile.js). The dead-magic floor 'absent' is noted in the blurb
 * rather than laddered. Readings state the plain meaning of each legal standing.
 * @type {ReadonlyArray<BandLevel>}
 */
const MAGIC_LEGALITY_LEVELS = Object.freeze([
  { name: 'Forbidden',  reading: 'Practising magic is a crime.' },
  { name: 'Restricted', reading: 'Only a few kinds of magic are allowed, and only under licence.' },
  { name: 'Regulated',  reading: 'Magic is legal but overseen, with rules on who may practise and how.' },
  { name: 'Tolerated',  reading: 'Magic is allowed, and no law stands in its way.' },
  { name: 'Celebrated', reading: 'People honour magic openly.' },
]);

/**
 * Food security — the label the food generator stamps from local production, imports,
 * and any magical supplement against demand (src/generators/foodGenerator.js: surplus
 * >40%, deficit >5% / >15% / >40%, plus the famine floor). Thresholds stated in each
 * reading; pinned to the foodGenerator labels by tests/ui/compendiumFoodSecurity.test.jsx.
 * @type {ReadonlyArray<BandLevel>}
 */
const FOOD_SECURITY_LEVELS = Object.freeze([
  { name: 'Surplus',          reading: 'It grows over 40% more than it eats, which softens a bad season.' },
  { name: 'Secure',           reading: 'It has the food it needs, grown here or brought in.' },
  { name: 'Pressured',        reading: 'Up to 15% of its food is missing, even with what is brought in.' },
  { name: 'Import-dependent', reading: 'Up to 40% of its food is missing. It needs more from outside than it gets.' },
  { name: 'Deficit',          reading: 'More than 40% of its food is missing, or more than 15% where nothing can be brought in. It cannot feed its people.' },
  { name: 'Active famine',    reading: 'Its largest source of food has failed.' },
]);

/**
 * Public legitimacy — how far the populace accepts the ruling power (factionDynamics.js:
 * Endorsed >=75, Approved >=60, Tolerated >=45, Contested >=30, else Legitimacy Crisis).
 * Thresholds stated in each reading; pinned to the factionDynamics labels by
 * tests/ui/compendiumPower.test.jsx. Authored.
 * @type {ReadonlyArray<BandLevel>}
 */
const LEGITIMACY_LEVELS = Object.freeze([
  { name: 'Endorsed', reading: '75 or more. The people stand behind whoever rules, and that keeps crime down.' },
  { name: 'Approved', reading: '60 to 74. The rulers are accepted, and a little stronger for it.' },
  { name: 'Tolerated', reading: '45 to 59. People put up with the rulers, and no more.' },
  { name: 'Contested', reading: '30 to 44. Many no longer accept the rulers, who weaken while crime grows.' },
  { name: 'Legitimacy crisis', reading: 'Below 30. The people no longer follow the rulers. The government can break apart, and crime moves in.' },
]);

/**
 * Safety — how safe daily life is, from enforcement against criminal presence
 * (safetyProfile.js: Very Safe >=3.5x, Safe >=2.0x, Moderate >=1.2x, Unsafe >=0.6x,
 * else Dangerous). Pinned to the safetyProfile labels. Authored.
 * @type {ReadonlyArray<BandLevel>}
 */
const SAFETY_LEVELS = Object.freeze([
  { name: 'Very safe', reading: 'There is little crime, and people can walk anywhere at any hour.' },
  { name: 'Safe',      reading: 'Crime is kept down, by the law or by the neighbours.' },
  { name: 'Moderate',  reading: 'There is crime, but it is held in check.' },
  { name: 'Unsafe',    reading: 'Crime outruns the law, or hunger drives people to steal.' },
  { name: 'Dangerous', reading: 'Crime or a crisis has overwhelmed the law.' },
]);

/**
 * The words that stand in place of the five while a crisis lasts, and "Controlled", which a garrison that takes its own cut brings
 * too (safetyProfile.js). Held to every word that file can print by tests/domain/compendium/compendiumTrueLists.test.js.
 * @type {ReadonlyArray<BandLevel>}
 */
const SAFETY_IN_CRISIS = Object.freeze([
  { name: 'Tense',       reading: 'A crisis keeps people on edge.' },
  { name: 'Strained',    reading: 'A crisis wears at the law, which still holds.' },
  { name: 'Suspicious',  reading: 'After a betrayal or in a quarrel over the creed, neighbours no longer trust one another.' },
  { name: 'Volatile',    reading: 'Nobody agrees on who rules, and the law is too weak to keep order.' },
  { name: 'Desperate',   reading: 'The settlement is under siege, and order is failing.' },
  { name: 'Restricted',  reading: 'There is disease, and the law can only just keep people apart.' },
  { name: 'Quarantined', reading: 'There is disease, and the law keeps people apart.' },
  { name: 'Critical',    reading: 'A slave revolt that the law cannot contain.' },
  { name: 'Controlled',  reading: 'Occupiers keep order by force, or a garrison does and takes its own cut.' },
]);

/**
 * Criminal structure — how the criminals here are organized (display/defenseDisplay.js :: deriveCriminalStructure). Its three words
 * are held to that file by the same test.
 * @type {ReadonlyArray<BandLevel>}
 */
const CRIMINAL_STRUCTURE_LEVELS = Object.freeze([
  { name: 'Organized',         reading: 'One ring decides what crime is allowed, and can be bargained with.' },
  { name: 'Loosely organized', reading: 'The criminals hold streets and routes, but nobody rules them all.' },
  { name: 'Scattered',         reading: 'Thieves and fences each work for themselves.' },
]);

/**
 * Defense readiness — the badge each of the five defense arms carries
 * (display/defenseScoreBands.js scoreBand: Strong >=65, Adequate >=40, Weak >=20,
 * else Critical). Pinned to the scoreBand thresholds. Authored.
 * @type {ReadonlyArray<BandLevel>}
 */
const DEFENSE_READINESS_LEVELS = Object.freeze([
  { name: 'Strong',    reading: 'Well covered.' },
  { name: 'Adequate',  reading: 'Covered, with little to spare.' },
  { name: 'Weak',      reading: 'Thinly covered.' },
  { name: 'Very weak', reading: 'As good as uncovered.' },
]);

/**
 * The words a Power page puts on the powers that might take the seat (domain/rulingPowerCoup.js, dossier/powerStrata.js).
 * @type {ReadonlyArray<BandLevel>}
 */
const CONTENDER_LEVELS = Object.freeze([
  { name: 'Contender',     reading: 'It might take the seat, and nothing binds it to the power that rules.' },
  { name: 'Could contend', reading: 'It might take the seat too, but it is bound to the power that rules, works with it or stands under it.' },
]);

/**
 * How far a resource is worked, as the Resources page marks it (generators/resourceGenerator.js, display/validationOnPage.js).
 * @type {ReadonlyArray<BandLevel>}
 */
const RESOURCE_EXPLOITATION_LEVELS = Object.freeze([
  { name: 'Unexploited',         reading: 'Nobody here works the resource.' },
  { name: 'Partially exploited', reading: 'The resource is worked, but more could be made of it.' },
  { name: 'Fully exploited',     reading: 'The institutions here make all they can of the resource.' },
  { name: 'Failed this year',    reading: 'The source of food that failed in the famine.' },
]);

/** The words of a scale of magic that a settlement can print beside a row. @param {ReadonlyArray<string>} bands @returns {string} */
const scaleWords = (bands) => bands.filter((b) => b !== 'absent' && b !== 'extreme').map((b) => b.charAt(0).toUpperCase() + b.slice(1)).join(', ');
/**
 * The rows of a settlement's Magic page (domain/magicProfile.js); the words of a scale are read from its bands, "Absent" only where a
 * settlement prints it, and "Extreme", which no forged settlement reaches, never.
 * @type {ReadonlyArray<BandLevel>}
 */
const MAGIC_ROW_LEVELS = Object.freeze([
  { name: 'Availability', reading: `How easy magic is to come by. From hardest to easiest: ${scaleWords(magicAvailabilityBands())}.` },
  { name: 'Control',      reading: 'Who oversees magic. “Guild” is a great power of mages, “Divided” each institution of magic by itself, “The government” whoever rules here, and “None” nobody.' },
  { name: 'Religion',     reading: 'How the faith here looks on magic. “Outside the faith’s own houses” means that its own houses work magic, and it mistrusts the rest.' },
  { name: 'Risk',         reading: `How dangerous magic is. From least to most: ${scaleWords(magicRiskBands())}.` },
  { name: 'Uses of magic', reading: `How much magic is used in the economy, defence, healing and infrastructure. From least to most: Absent, ${scaleWords(magicRoleBands())}.` },
]);

/**
 * Reliance on magic, as the Overview, Foundations and Magic pages print it (domain/magicReliance.js).
 * @type {ReadonlyArray<BandLevel>}
 */
const MAGIC_RELIANCE_LEVELS = Object.freeze([
  { name: 'None',        reading: 'No mage works here, and nothing depends on magic.' },
  { name: 'Present',     reading: 'Somebody works magic, but nothing depends on it.' },
  { name: 'Relied upon', reading: 'Something depends on magic, such as the magical services or part of the food.' },
  { name: 'Integral',    reading: `Somebody works magic, and it makes ${Math.round(MAGIC_WEIGHS_FROM * 100)}% or more of the food or of the income.` },
]);

/** The least share, in whole points, that carries a word: read from the one ladder of the engine (factions/powerBands.js). @param {string} word */
const leastShareOf = (word) => Array.from({ length: 101 }, (_, share) => share).find((share) => powerLabelOf(share) === word);
/**
 * How strong a power is: the words the Power page prints beside each (powerBands.js :: powerLabelOf, keepOneDominant). The shares are read.
 * @type {ReadonlyArray<BandLevel>}
 */
const POWER_STRENGTH_LEVELS = Object.freeze([
  { name: 'Dominant', reading: `${leastShareOf('Dominant')}% or more. Only one power can be Dominant: a second one that large is called Strong, and so are two that tie.` },
  { name: 'Strong', reading: `${leastShareOf('Strong')}% or more.` },
  { name: 'Significant', reading: `${leastShareOf('Significant')}% or more.` },
  { name: 'Minor', reading: `${leastShareOf('Minor')}% or more.` },
  { name: 'Suppressed', reading: `Less than ${leastShareOf('Minor')}%.` },
]);

/**
 * Authored per-ladder framing: the concept name, the tab it renders in (mirrors the
 * glossary LINK map), and a one-line blurb of what the concept IS (kept em-dash-free
 * and free of engine tokens). A `levels` field carries an authored rung list; a
 * `category` field reads rungs from the glossary; prosperity is special-cased.
 * `after`: rows that stand behind the steps and are none of them, under `afterHead` where it is given.
 * Order here is the Compendium render order.
 * @type {ReadonlyArray<{id:string, concept:string, blurb:string, tab:string, anchor:string, category?:string, levels?:ReadonlyArray<BandLevel>, afterHead?:string, after?:ReadonlyArray<BandLevel>}>}
 */
const LADDER_META = Object.freeze([
  { id: 'prosperity', concept: 'Prosperity', tab: 'economy', anchor: 'economy',
    blurb: 'How well off a settlement is. It follows from the trade route, the regional threat, what the settlement sells and what it lacks, food, crime, and most crises. The Economy, Magic and Military priorities count too.' },
  { id: 'priority', concept: 'Priorities', tab: 'power', anchor: 'class-priorities', levels: PRIORITY_LEVELS,
    blurb: 'The five priorities (economy, military, magic, religion, and crime) run from 5 to 95. Each says how much that side of life shapes a settlement. Magic also sets how much magic there is.' },
  { id: 'chain-status', concept: 'Supply chains', tab: 'economy', anchor: 'economy', levels: CHAIN_STATUS_LEVELS,
    after: [{ name: 'In a crisis', reading: 'In a crisis the page may say Stopped, Curtailed or Scarce instead. What is stopped can’t be had; of the rest there is less than usual.' }],
    blurb: 'Most supply chains on a settlement’s Economics page carry one of these words. An institution or a good can carry Trade dependent or Short of a good too.' },
  { id: 'coherence', concept: 'Outlook', tab: 'economy', anchor: 'economy', levels: OUTLOOK_LEVELS,
    blurb: 'Whether a settlement can survive as it stands. Its Outlook page gives the reasons.' },
  { id: 'food-security', concept: 'Food security', tab: 'economy', anchor: 'economy', levels: FOOD_SECURITY_LEVELS,
    after: [{ name: 'Food endurance', reading: 'How long the stores would feed the settlement under siege, with nothing coming in from outside, at full rations and at half. A small part of the harvest could still be brought in, which would make them last longer.' }],
    blurb: 'How well a settlement is fed: what it grows, what it brings in and what magic adds, against what it needs. A famine or a severe shortage holds prosperity down, however strong the trade.' },
  { id: 'resource-exploitation', concept: 'Resource exploitation', tab: 'economy', anchor: 'economy', levels: RESOURCE_EXPLOITATION_LEVELS,
    after: [{ name: 'Medium, High and Very high value', reading: 'How much the goods made from the resource are worth in trade. It is the same in every settlement.' }],
    blurb: 'How far a settlement works each of its resources.' },
  { id: 'stability', concept: 'Health', tab: 'stress', anchor: 'stress', category: 'stability-band',
    blurb: 'In the Library every settlement has one word for its health. It weighs five things: crime, prosperity, the ruler’s legitimacy, defence against the dangers of the region, and food. The weakest counts most. A crisis lowers it, and no settlement in a crisis is Stable.' },
  { id: 'strain', concept: 'Foundations', tab: 'stress', anchor: 'stress', category: 'strain-band',
    blurb: 'The things a settlement stands on, as its Foundations page shows them. Most carry one of these five marks; food security, public legitimacy and criminal opportunity have marks of their own.' },
  { id: 'severity', concept: 'Severity', tab: 'stress', anchor: 'stress', category: 'severity',
    blurb: 'How hard a crisis strikes when you bring it on a settlement.' },
  { id: 'magnitude', concept: 'Grain relief', tab: 'stress', anchor: 'stress', category: 'magnitude',
    blurb: 'How much of its spare grain a settlement sends when you have it help a neighbour.' },
  { id: 'safety', concept: 'Safety', tab: 'stress', anchor: 'stress', levels: SAFETY_LEVELS,
    afterHead: 'In a crisis', after: SAFETY_IN_CRISIS,
    blurb: 'How safe daily life is: how well the law, the courts and the neighbours hold crime down.' },
  { id: 'criminal-structure', concept: 'Criminal structure', tab: 'stress', anchor: 'class-criminal-structure', levels: CRIMINAL_STRUCTURE_LEVELS,
    blurb: 'How the criminals of a settlement are organized. Its Defence page says so where there are any.' },
  { id: 'defense-readiness', concept: 'Defence', tab: 'stress', anchor: 'stress', levels: DEFENSE_READINESS_LEVELS,
    blurb: 'How ready a settlement is for each of five threats: beasts and monsters, invasion and war, internal security, economic survival, and disasters and famine.' },
  { id: 'legitimacy', concept: 'Public legitimacy', tab: 'power', anchor: 'power', levels: LEGITIMACY_LEVELS,
    blurb: 'How far the people accept whoever rules, out of 100. It is built from prosperity, safety, defence and food, and it falls when other powers outrank the one that rules.' },
  { id: 'capture', concept: 'Crime and the hall', tab: 'power', anchor: 'power', category: 'capture-rung',
    blurb: 'How far criminals have a hold on whoever rules.' },
  { id: 'power-strength', concept: 'How strong a power is', tab: 'power', anchor: 'class-how-strong-a-power-is', levels: POWER_STRENGTH_LEVELS,
    blurb: 'On a settlement’s Power page the power in the seat and its contenders carry one of these words. It follows from the power’s share, which stands there as a percentage.' },
  { id: 'contenders', concept: 'The seat and its contenders', tab: 'power', anchor: 'class-the-seat-and-its-contenders', levels: CONTENDER_LEVELS,
    blurb: 'The power that rules a settlement and up to three others that might take its place, as its Power page shows them. Organized Crime is never among the three.' },
  { id: 'pantheon-rank', concept: 'A god’s rank', tab: 'arcane', anchor: 'faith', levels: PANTHEON_RANK_LEVELS,
    blurb: 'It rises and falls with the number of settlements that have the god as their patron.' },
  { id: 'magic-level', concept: 'Magic level', tab: 'arcane', anchor: 'magic', levels: MAGIC_LEVEL_LEVELS,
    blurb: 'How much magic there is. It follows from the Magic priority, and shapes how easy magic is to come by, what the law says of it, and its risk.' },
  { id: 'magic-rows', concept: 'Magic in a settlement', tab: 'arcane', anchor: 'magic', levels: MAGIC_ROW_LEVELS,
    blurb: 'Five parts of a settlement’s Magic page.' },
  { id: 'magic-legality', concept: 'Magic legality', tab: 'arcane', anchor: 'magic', levels: MAGIC_LEGALITY_LEVELS,
    blurb: 'How the law treats magic. Strong magic and strong mages loosen the law, and a strong temple tightens it. In a thorp or hamlet where nobody works magic, it reads Tolerated unless a faith rules on it.' },
  { id: 'magic-reliance', concept: 'Reliance on magic', tab: 'arcane', anchor: 'magic', levels: MAGIC_RELIANCE_LEVELS,
    blurb: 'How much in a settlement would fail without magic.' },
]);

/**
 * @typedef {Object} BandLevel
 * @property {string} name    — the display name of the rung (already humanized).
 * @property {string} reading — one sentence on how to read a settlement at this rung.
 */

/**
 * Build the levels for one ladder. Prosperity reads names from PROSPERITY_TIERS and
 * pairs each with its authored reading; the glossary-backed ladders read name +
 * reading straight from the glossary derivation.
 * @param {{id:string, category?:string, levels?:ReadonlyArray<BandLevel>}} meta
 * @returns {BandLevel[]}
 */
function levelsFor(meta) {
  if (meta.id === 'prosperity') {
    return PROSPERITY_TIERS.filter((name) => name !== NEVER_PRINTED).map((name) => ({
      name,
      reading: /** @type {Record<string, string>} */ (PROSPERITY_READINGS)[name],
    }));
  }
  // An authored rung list (priority / chain-status / outlook) rides on the meta.
  if (meta.levels) return meta.levels.map((l) => ({ name: l.name, reading: l.reading }));
  const entries = glossaryByCategory()[/** @type {string} */ (meta.category)] || [];
  // The Foundations page's marks: its top one is printed "Strong", and it never prints "Absent".
  if (meta.id === 'strain') return entries.filter((e) => e.term !== 'Absent').map((e) => ({ name: e.term === 'Surplus' ? 'Strong' : e.term, reading: e.definition }));
  return entries.map((e) => ({ name: e.term, reading: e.definition }));
}

/**
 * THE ASSEMBLY — build every banded-concept ladder the Compendium renders, from the
 * live typed tables. Pure, deterministic. Returns plain JSON-serialisable objects so
 * the generator can bake the result into COMPENDIUM_DATA verbatim.
 * @returns {Array<{id:string, concept:string, blurb:string, tab:string, anchor:string, levels:BandLevel[], afterHead?:string, after?:BandLevel[]}>}
 */
export function buildBandLadders() {
  return LADDER_META.map((meta) => ({
    id: meta.id,
    concept: meta.concept,
    blurb: meta.blurb,
    tab: meta.tab,
    anchor: meta.anchor,
    levels: levelsFor(meta),
    ...(meta.afterHead ? { afterHead: meta.afterHead } : {}),
    ...(meta.after ? { after: meta.after.map((row) => ({ ...row })) } : {}),
  }));
}
