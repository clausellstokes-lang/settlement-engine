/**
 * round1Defence.test.js: THE SWEEP OF ROUND 1, defence (docs/chair/2026-12-25/round-1/defence.md, and the points D1 to D3 with it).
 * Settlements of every size, of several peoples and in several crises are born as the Forge button sends them, and the lines are read
 * off the functions their pages read. The drawn lines are read under four picks each. No line may stand beside the fact that denies it.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { defenseDeskRead } from '../../../src/components/new/defenseDeskRead.js';
import { deriveCriminalStructure, deriveDefenseReadiness, deriveGuardAssessment, deriveSafetyLine, deriveSupportingCapabilities } from '../../../src/domain/display/defenseDisplay.js';
import { crimeKindsShown } from '../../../src/domain/display/crimeKindsShown.js';
import { foundationRowsShown } from '../../../src/domain/display/foundationRowsShown.js';
import { institutionDisplayNameShownIn } from '../../../src/domain/display/institutionDisplayNameShown.js';
import { economyDeskRead } from '../../../src/components/new/economyDeskRead.js';
import { defenseFactsOf } from '../../../src/domain/defense/defenseFacts.js';
import { orderForceOf } from '../../../src/domain/facts/orderForce.js';
import { statusCase } from '../../../src/domain/display/labelCase.js';
import { liveInstitutions } from '../../../src/domain/institutions/institutionRoster.js';
import { tradeRouteOf } from '../../../src/domain/facts/terrain.js';

/** What the Forge button sends for a size, all else left to chance. */
const BUTTON = Object.freeze({ tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto',
  settlementAgeYears: 0, priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true,
  nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customInstitutions: [], customResources: [], customTradeRoutes: [] });
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** @type {Array<[string, string, object]>} [seed, size, what the maker chose] */
const BIRTHS = [
  ...SIZES.flatMap((size) => Array.from({ length: 9 }, (_, i) => /** @type {[string, string, object]} */ ([`r1d-${size}-${i}`, size, {}]))),
  ...[['mass_migration', 'village'], ['famine', 'town'], ['under_siege', 'hamlet'], ['occupied', 'town'], ['politically_fractured', 'village'], ['plague_onset', 'city']]
    .map(([crisis, size]) => /** @type {[string, string, object]} */ ([`r1x-${crisis}-${size}`, size, { selectedStresses: [crisis], selectedStressesRandom: false }])),
  ...[['norse', 'hamlet'], ['greek', 'village'], ['west_african', 'village'], ['germanic', 'town'], ['arabic', 'town'], ['celtic', 'metropolis']]
    .map(([culture, size]) => /** @type {[string, string, object]} */ ([`r1c-${culture}-${size}`, size, { culture }])),
  ['r1g-latin-town-45', 'town', { culture: 'latin' }], ['r1g-greek-town-22', 'town', { culture: 'greek' }], ['r1g-east_asian-town-8', 'town', { culture: 'east_asian' }],
];
const PICKS = ['a', 'b', 'c', 'd'];
/** Every line of a drawn lens. @param {unknown} v @returns {string[]} */
const sentencesOf = (v) => (!v || typeof v !== 'object' ? [] : Object.entries(v).flatMap(([k, x]) => ((k === 'sentence' || k === 'beside') && typeof x === 'string' ? [x] : k === 'field' ? [] : sentencesOf(x))));

/** What one settlement prints. @param {any} s */
function pagesOf(s) {
  const safety = deriveSafetyLine(s, { audience: 'owner' }) || '';
  const crime = deriveCriminalStructure(s);
  const caps = deriveSupportingCapabilities(s);
  const fixed = [deriveGuardAssessment(s, { audience: 'owner' }) || '', safety, crime?.note || '', ...deriveDefenseReadiness(s).flatMap((r) => [`${r.label}: ${r.status}`, r.assess]),
    ...crimeKindsShown(s, safety).map((k) => k.said), ...caps.map((c) => `${c.label}: ${c.status}. ${c.note}`)].join('\n');
  const drawn = PICKS.map((p) => sentencesOf(defenseDeskRead({ ...s, id: `${s.id}-${p}` }, { tier: s.tier, crimStructure: crime?.key ?? null })).join('\n'));
  const stored = liveInstitutions(s).map((i) => String(i?.name ?? ''));
  return { record: s, fixed, drawn, stored: stored.join('\n'), printed: stored.map((n) => String(institutionDisplayNameShownIn(n, s) || n)).join('\n'), foundations: foundationRowsShown(s) };
}

const ARMED = /watch|garrison|militia|levy|barracks|mercenar|company|charter|guard/i;
const TOLL = /toll (?:bridge|road|house|gate)|\bferry\b|customs house|harbou?r ?master/i;
const TOLL_ALONE = /toll (?:bridge|road|house|gate)|customs house/i; // a ferry's fare and a harbour master's dues are no toll
/** A toll house, or a wall whose gate takes one. @param {any} p */
const tollHere = (p) => TOLL_ALONE.test(p.stored) || defenseFactsOf(p.record).hasTollGate;
const GUARD = /watch|garrison|barracks/i;
const LOW = ['Subsistence', 'Struggling', 'Poor'];
const RING_KEEPS_PEACE = /random violence is put down|because trouble brings the law|would bring the law|put down any violence|puts down random violence/;
/** @param {any} s */
const byWater = (s, p) => ['port', 'river'].includes(tradeRouteOf(s)) || /\bport\b|harbou?r|\bdocks?\b|quay|wharf|shipyard/i.test(p.stored);
/** @param {any} s @param {string} type */
const tension = (s, type) => (s.history?.currentTensions || []).some((/** @type {any} */ t) => t?.type === type);
/** @param {any} s @param {string} type */
const crisis = (s, type) => [s.stress].flat().some((/** @type {any} */ x) => x?.type === type);
/** @param {any} p @param {string} key @returns {string} */
const word = (p, key) => p.foundations.find((/** @type {any} */ r) => r.key === key)?.word ?? '';

/** Each class, and what may not stand in one settlement. @type {Array<[string, (p: any, all: string, s: any) => boolean]>} */
const CLASSES = [
  ['D1: no court is said beside a house whose printed name says that magistrates sit there', (p, all) => /There is no court|No court sits|no court (?:and|to|or)|[Ww]ithout a court|With no court/.test(all) && /\bmagistrates\b|County office/i.test(p.printed)],
  ['D2: no place is safe by its distance, its smallness or its luck, unless the record holds it', (p, all) => /lives by being far away|relies on distance|its distance, and|Terrain and distance keep|survive by luck/.test(all)],
  ['D2: a prosperous place is no poor prize', (p, all, s) => /worth an army's season|is not a prize|not worth taking|not be interesting to one/.test(all) && ['Prosperous', 'Wealthy'].includes(s.economicState?.prosperity)],
  ['D2: a place whose ground others want, as the Resources page says, is not one that nobody wants', (p, all, s) => !!economyDeskRead(s).strategicValue?.sentence && /worth an army's season|is not a prize|not worth taking|little here worth taking|not be interesting to one/.test(all)],
  ['D3: the defence has one word on the Overview, the Foundations and its own page', (p, all, s) => !!s.defenseProfile?.readiness?.label && word(p, 'defense_readiness') !== statusCase(s.defenseProfile.readiness.label)],
  ['D3: crime is not Contained beside one ring that decides what crime goes on', (p, all, s) => deriveCriminalStructure(s)?.key === 'organized' && word(p, 'criminal_opportunity') === 'Contained'],
  ['D3: no authority is Adequate where no stable one governs', (p, all, s) => /no stable governing authority/i.test(s.powerStructure?.stability ?? '') && /Adequate|Strong/.test(`${word(p, 'ruling_authority')} ${word(p, 'faction_power')}`)],
  ['1: no ring keeps the peace for fear of a law that is absent, or beside common violence', (p, all, s) => RING_KEEPS_PEACE.test(all)
    && (tension(s, 'crime_wave') || /^(?:Unsafe|Dangerous)\b/.test(s.economicState?.safetyProfile?.safetyLabel ?? '') || (!ARMED.test(p.stored) && /There is no court and no gaol/.test(all)))],
  ['1: no court is not an unreliable one', (p, all) => /no reliable court/.test(all)],
  ['2: a dealer or two hold no routes', (p, all, s) => /hold routes|holds routes|takes a cut|works a route/.test(all) && !/gang|smuggl|thieves|criminal factions|underground|syndicate/i.test(p.stored)
    && !(s.powerStructure?.factions || []).some((/** @type {any} */ f) => f?.category === 'criminal' && Number(f?.power) >= 5)],
  ['3: the gates are not the only way in where people come by water', (p, all, s) => byWater(s, p) && /Everyone comes and goes by the gates|Everyone comes in by the gates, where|leave few ways in, so|from outside rarely gets in|has to pass the gates, so|keep most trouble outside|gets past the walls|most of what comes from outside|its day starts when the gates/.test(all)],
  ['3: a place is not strong by its walls alone where any ship can sail in', (p, all) => /any ship can sail in/.test(all) && /much time thinking about being attacked|would be hard to threaten|raiders and rivals look elsewhere|would think again about the cost|most armies think twice(?! about)|raiders keep their distance|believe the \w+ could be held/.test(all)],
  ['4: somebody is met on the way in where a toll is taken', (p, all) => TOLL.test(p.stored) && /pass nobody on the way in|no narrow place to stop|stopped, challenged or counted|no gate to count them|nobody stands at it to count/.test(all)],
  ['4: goods do not come and go easily past a toll, and no toll is asked for where none is taken', (p, all) => (tollHere(p) ? /There are no gates, so goods/ : /only the toll is asked for|slip past the toll|toll book|paid a toll|Tolls are counted/).test(all)],
  ['1: works are not in good order where no wall stands', (p, all) => !defenseFactsOf(p.record).hasWalls && /has built are both in good order|its works are both in good order/.test(all)],
  ['4: nobody is not on the way in beside a watch or a garrison', (p, all) => GUARD.test(p.stored) && /Nobody guards the way into|nobody stands at it to count/.test(all)],
  ['5: works are not manned, and raiders not turned away, by nobody', (p, all) => !ARMED.test(p.stored) && /works are manned|enough here to turn away raiders|would stop a raid/.test(all)],
  ['6: a militia that comes when it is called is not one that thins each season', (p, all) => /militia (?:can be counted on|turns out when|is called out now|is present and)/.test(all) && /Fewer people turn out each season/.test(all)],
  ['6: a militia that is there for a crisis alone is not said to keep the peace every day', (p, all) => /but not for everyday crime|cannot patrol every day/.test(all) && /The militia keeps the peace\./.test(all)],
  ['6: only volunteers turn out by the season', (p, all) => /Fewer people turn out each season/.test(all) && !/militia|levy/i.test(p.stored)],
  ['7: what a poor place lacks is not its choice', (p, all, s) => LOW.includes(s.economicState?.prosperity) && /could keep soldiers and does not|confidence or thrift|goes to other needs/.test(all)],
  ['7: no place is without the money for paid defenders, or without the wish for them, beside some', (p, all, s) => orderForceOf(s).paid && /has no money for paid defenders|could keep soldiers and does not/.test(all)],
  ['5: the country is not quiet, and no wall stands unmanned, while a siege or an army is there', (p, all, s) => ['under_siege', 'occupied', 'wartime', 'monster_pressure'].some((t) => crisis(s, t)) && /The country around is quiet, but/.test(all) || (crisis(s, 'under_siege') && /nobody is set to man them/.test(all))],
  ['8: no thief is known by name where newcomers fill the place', (p, all, s) => crisis(s, 'mass_migration') && /known by name within a day|knows who would make a habit/.test(all)],
  ['8: nobody keeps order where nobody stands to', (p, all) => /Whoever keeps order cannot tell|Those who keep order have trouble/.test(all) && !/watch|garrison|militia|levy|barracks/i.test(p.stored)],
  ['9: a good mark for disasters says that sickness is the weak point where nobody treats the sick', (p) => /Disasters & Famine: (?:Strong|Adequate)\nNobody here treats/i.test(p.fixed) || /Disasters & Famine: Strong\nClergy dress/i.test(p.fixed)],
];

/** @type {Array<{ seed: string, s: any, pages: ReturnType<typeof pagesOf> }>} */
const TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [seed, settType, chosen] of BIRTHS) {
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...BUTTON, settType, ...chosen }), null, { seed, customContent: {} });
    TOWNS.push({ seed, s, pages: pagesOf(s) });
  }
}, 180_000);

describe('round 1, defence: no line stands beside the fact that denies it', () => {
  test('the births print what the classes are read from', () => {
    expect(TOWNS.length).toBeGreaterThan(60);
    const all = TOWNS.map((t) => `${t.pages.fixed}\n${t.pages.drawn.join('\n')}`).join('\n');
    // the toll's own line needs a toll house and nobody on guard, which no birth here has: round1DefenceLines.test.js holds it
    for (const seen of [/There is no court and no gaol/, /The magistrates hear cases here/, /The county magistrate hears cases here/, /by water is another matter/, /keeps no regular patrol/, /too weak to decide what crime/, /it lives on protection money/, /Sickness is the weak point/]) expect(all).toMatch(seen);
  });
  test.each(CLASSES)('%s', (_name, stands) => {
    expect(TOWNS.filter(({ s, pages }) => pages.drawn.some((d) => stands(pages, `${pages.fixed}\n${d}`, s))).map((t) => t.seed)).toEqual([]);
  });
});
