/**
 * round2Force.js: WHAT THE TWO SWEEPS OF ROUND 2, force, SHARE (docs/chair/2026-12-25/round-2/force.md): settlements as the Forge button
 * sends them, the changes a maker lays on them through the one door, the pages they print, and what may not stand on one of them.
 * Every line is read off the functions its page reads, and every fact off the record itself, never off a reader that the round built.
 */
import { birthConfig } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { rulerChoicesOf } from '../../src/domain/townEdit/rulerChoose.js';
import { governmentChoicesOf } from '../../src/domain/townEdit/governmentChoose.js';
import { defenseDeskRead } from '../../src/components/new/defenseDeskRead.js';
import { deriveCriminalStructure, deriveDefenseReadiness, deriveGuardAssessment, deriveSafetyLine } from '../../src/domain/display/defenseDisplay.js';
import { crimeKindsShown } from '../../src/domain/display/crimeKindsShown.js';
import { foundationRowsShown } from '../../src/domain/display/foundationRowsShown.js';
import { npcGoalShownOf, npcOnImportsOf } from '../../src/domain/display/npcInteriorityRead.js';
import { safetyShownOf } from '../../src/domain/display/safetyShown.js';
import { townPrinted } from '../../src/domain/display/townPrinted.js';
import { liveInstitutions } from '../../src/domain/institutions/institutionRoster.js';
import { defenseSlice } from '../../src/pdf/lib/viewModelBodySlices.js';
import { stabilityPrinted, stabilityShown } from '../../src/domain/display/stabilityWords.js';
import { governsLine } from '../../src/domain/summary/settlementQuickGuide.js';
import { crisesNamed } from '../../src/domain/display/crisesShown.js';
import { powerDeskRead, powerDeskReadings } from '../../src/components/new/powerDeskRead.js';
import { quarrelJudgeOf } from '../../src/domain/display/whoJudges.js';

/** What the Forge button sends, all else left to chance. */
const BUTTON = Object.freeze({ tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto',
  settlementAgeYears: 0, priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true,
  nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customInstitutions: [], customResources: [], customTradeRoutes: [] });
export const SIZES = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
/** @param {string} key "b-<size>-<n>" by chance alone, "x-<crisis>-<size>-<n>" under that crisis @returns {any} */
export function born(key) {
  const [kind, ...rest] = key.split('-');
  const [crisis, settType] = kind === 'x' ? rest : [null, rest[0]];
  return { ...generateSettlementPipeline(birthConfig({ ...BUTTON, settType, ...(crisis ? { selectedStresses: [crisis], selectedStressesRandom: false } : {}) }), null, { seed: `force-${key}`, customContent: {} }), id: `save-${key}` };
}

const POPULATION = Object.freeze({ thorp: 40, hamlet: 120, village: 380, town: 2200, city: 9000, metropolis: 40000 });
const CRISIS = Object.freeze({ siege: 'under_siege', war: 'wartime', occ: 'occupied', beasts: 'monster_pressure', famine: 'famine', fracture: 'politically_fractured', void: 'succession_void' });
const names = (/** @type {any} */ s, /** @type {RegExp} */ re) => (s.institutions || []).map((/** @type {any} */ i) => i.name).filter((/** @type {string} */ n) => re.test(n));
const sized = (/** @type {string} */ size) => [{ kind: 'change-place', size, population: POPULATION[/** @type {keyof typeof POPULATION} */ (size)] }];
const last = (/** @type {any[]} */ rows) => rows.filter((r) => !r.on).at(-1)?.id;
/** The steps of one change, or of several laid one after another ("occ+beasts"). @param {any} s @param {string} kind @returns {any[]} */
function stepsOf(s, kind) {
  if (kind.includes('+')) return kind.split('+').flatMap((one) => stepsOf(s, one));
  if (Object.hasOwn(CRISIS, kind)) return [{ kind: 'add-crisis', type: CRISIS[/** @type {keyof typeof CRISIS} */ (kind)] }];
  const without = (/** @type {RegExp} */ re) => names(s, re).map((/** @type {string} */ name) => ({ kind: 'remove-institution', name }));
  switch (kind) {
    case '': return [];
    case 'lift': return [s.stress].flat().filter(Boolean).slice(0, 1).map((x) => ({ kind: 'remove-crisis', type: x.type }));
    case 'nowatch': return without(/watch|garrison|barracks|militia|levy/i);
    case 'nocourt': return without(/court|town hall|city hall|gaol|prison/i);
    case 'larger': return sized(SIZES[SIZES.indexOf(s.tier) + 1]);
    case 'smaller': return sized(s.tier === 'metropolis' || s.tier === 'city' ? 'village' : SIZES[SIZES.indexOf(s.tier) - 1]);
    case 'walls': return [{ kind: 'add-institution', name: ['thorp', 'hamlet', 'village'].includes(s.tier) ? 'Palisade or earthworks' : 'Town walls' }];
    case 'frontier': return [{ kind: 'change-place', threat: 'frontier' }];
    case 'nowalls': return without(/walls|palisade|citadel|gates/i);
    case 'citadel': return [{ kind: 'add-institution', name: 'Citadel' }];
    case 'hall': return [{ kind: 'add-institution', name: 'Hireling hall' }];
    case 'nohall': return without(/adventurers'|mercenar|hired blades|free company/i);
    case 'garrison': return [{ kind: 'add-institution', name: 'Garrison' }];
    case 'spent': return (s.config?.nearbyResources || []).slice(0, 2).map((/** @type {string} */ key) => ({ kind: 'change-resource', key, state: 'depleted' }));
    case 'gov': return [{ kind: 'choose-government', name: last(governmentChoicesOf(s)) }];
    case 'ruler': return [{ kind: 'choose-ruler', power: last(rulerChoicesOf(s)) }];
    case 'plagued': return [{ kind: 'change-place', threat: 'plagued' }];
    case 'own': return []; // laid by `changed`
    default: throw new Error(`no such change: ${kind}`);
  }
}
/** The settlement after one change of its maker, or null where the door refused every step of it. @param {any} s @param {string} kind @returns {any} */
export function changed(s, kind) {
  let row = /** @type {any} */ ({ id: s.id, settlement: s }); let done = 0;
  const faith = /(?:^|\+)faith:([^+]+)/.exec(kind)?.[1]; // "faith:Temple Stewardship": the clergy take the seat, then that government
  if (faith) for (const step of [() => ({ kind: 'choose-ruler', power: row.settlement.powerStructure.factions.find((/** @type {any} */ x) => x.category === 'religious' && !x.isGoverning)?.faction }), () => ({ kind: 'choose-government', name: faith })]) { const r = /** @type {any} */ (applyTownChange(row, step())); if (r.ok) { row = r.town; done += 1; } }
  for (const step of stepsOf(row.settlement, kind.replace(/(?:^|\+)faith:[^+]+/, ''))) { const r = /** @type {any} */ (applyTownChange(row, step)); if (r.ok) { row = r.town; done += 1; } }
  if (kind.split('+').includes('own')) { row = { settlement: { ...row.settlement, stress: [...[row.settlement.stress].flat().filter(Boolean), { type: 'own_bells', label: 'The bells went silent', summary: 'No bell has rung here since the spring.', isCustom: true }] } }; done += 1; } // a maker's own crisis
  return done ? { ...row.settlement, id: s.id } : null;
}

/** Every line of a drawn lens. @param {any} v @returns {string[]} */
const sentencesOf = (v) => (!v || typeof v !== 'object' ? [] : Object.entries(v).flatMap(([k, x]) => ((k === 'sentence' || k === 'beside') && typeof x === 'string' ? [x] : k === 'field' ? [] : sentencesOf(x))));
/** What one settlement prints, and the facts of its record. @param {any} s */
export function pagesOf(s) {
  const crime = deriveCriminalStructure(s);
  const safety = deriveSafetyLine(s, { audience: 'owner' }) || '';
  const rows = deriveDefenseReadiness(s);
  const threat = (/** @type {string} */ label) => { const r = rows.find((x) => x.label === label); return r ? `${r.status} | ${r.assess}` : ''; };
  const heads = (s.npcs || []).filter((/** @type {any} */ n) => n.category === 'military').map((/** @type {any} */ n) => npcGoalShownOf(s, npcOnImportsOf(s, n)))
    .map((/** @type {any} */ n) => [n.structuralPosition, n.activeConstraint, n.goal?.short].join(' '));
  const kinds = crimeKindsShown(s, safety).map((k) => k.said);
  const services = Object.values(s.availableServices || {}).flat().map((/** @type {any} */ v) => v?.desc).filter(Boolean).join('\n');
  return {
    qualifier: safetyShownOf(s, 'owner').qualifier || '', law: foundationRowsShown(s).find((/** @type {any} */ r) => r.key === 'law_order')?.word ?? '',
    badge: foundationRowsShown(s).find((/** @type {any} */ r) => r.key === 'defense_readiness')?.word ?? '',
    guard: deriveGuardAssessment(s, { audience: 'owner' }) || '', safety, kinds: kinds.join('\n'), beasts: threat('Beasts & Monsters'), invasion: threat('Invasion & War'), internal: threat('Internal Security'),
    heads: heads.join('\n'), services: String(townPrinted(services)), leads: defenseSlice(s).militaryStress?.type ?? null,
    drawn: ['a', 'b', 'c', 'd'].map((p) => sentencesOf(defenseDeskRead({ ...s, id: `${s.id}-${p}` }, { tier: s.tier, crimStructure: crime?.key ?? null })).join('\n')).join('\n'),
    stability: String(stabilityPrinted(stabilityShown(s)) ?? ''), governs: governsLine(s), crisisNames: crisesNamed(s.stress).names,
    judge: quarrelJudgeOf(s)?.who ?? null, power: ['a', 'b', 'c', 'd'].map((p) => { const at = { ...s, id: `${s.id}-${p}` }; return sentencesOf(powerDeskRead(at, { publicDossier: false, playerView: false, readings: powerDeskReadings(at, {}) })).join('\n'); }).join('\n'),
    crime: crime?.key ?? null, houses: liveInstitutions(s).map((i) => String(i?.name ?? '')), crises: [s.stress].flat().filter(Boolean).map((/** @type {any} */ x) => x.type),
  };
}

/** The smallest number of people a work, or a house of soldiers, can be manned by: half the least people of the size it is built for. */
const LEAST = Object.freeze({ 'Town walls': 150, Citadel: 150, Barracks: 150, 'City walls and gates': 1000, Garrison: 1000, 'Massive walls and fortifications': 7500, 'Multiple garrisons': 7500 });
/** @typedef {ReturnType<typeof pagesOf>} Pages */
const has = (/** @type {Pages} */ p, /** @type {RegExp} */ re) => p.houses.some((n) => re.test(n));
const isKept = (/** @type {Pages} */ p) => has(p, /garrison|barracks|militia|household levy|watch|mercenar|hired blades|free company/i);
const unpaid = (/** @type {Pages} */ p) => has(p, /militia|household levy|village watch/i) && !has(p, /garrison|barracks|town watch|city watch|mercenar|hired blades|free company/i);
/** Somebody settles quarrels by the government's own line. @param {any} s */
const judgedBySeat = (s) => { const seat = s.powerStructure?.seat; return !!seat && seat.vacant !== true && !seat.crisis?.government && /^(?:religion\.|nobility\.small\.crown|mages\.small\.office|(?:folk|crime)\.small\.(?:office|council|assembly)|(?:folk|crime)\.(?:town|large)\.assembly)/.test(String(seat.box)); };
const ruleSplit = (/** @type {any} */ s, /** @type {Pages} */ p) => s.powerStructure?.seat?.vacant === true || p.crises.includes('politically_fractured') || p.crises.includes('succession_void');

/** Each class of force.md, and what may not stand in one settlement. @type {ReadonlyArray<readonly [string, (p: Pages, s: any) => boolean]>} */
export const CLASSES = Object.freeze([
  ['1: the law does not stand where nobody enforces it', (p) => /There is no law enforcement to speak of|There is no guard worth the name/.test(p.safety) && (/stretched but standing|the law holds|the law is strong/.test(p.qualifier) || /Strained|Adequate|Strong/.test(p.law))],
  ['1: the law does not hold where nobody holds the rule', (p, s) => ruleSplit(s, p) && (/the law holds|the law is strong/.test(p.qualifier) || /Adequate|Strong/.test(p.law))],
  ['2: no quarrel goes to the strongest where the page says who judges', (p, s) => judgedBySeat(s) && /fists and knives|nowhere to settle a dispute|Whoever is stronger wins|whoever is strongest nearby|nobody in charge of order|settled by whoever is stronger|whoever can hit harder/.test([p.safety, p.guard, p.kinds, p.services].join('\n'))],
  ['3: organized crime is named only where the page has it', (p) => p.crime !== 'organized' && p.crime !== 'semi-organized' && /organized crime are the main danger|tribute paid to whoever|paying whoever is strongest|one more gang/.test(`${p.internal}\n${p.safety}`)],
  ['4: a siege in force is not one that might come', (p) => p.crises.includes('under_siege') && /could not stand a siege|most armies think twice|think twice about|against an army that brings siege gear|do well against raiders|would hold(?:$| them)|turn away a raid|not hold off a raid|would have nothing to hold|see off a raid|professionals with siege gear|stop a professional army|would beat them|as long as it comes one trouble|trouble they are used to|enough for the usual trouble|serious attack|could be held|wherever the attacker chose|does not make them an army|watch would have to hold/.test(`${p.invasion}\n${p.drawn}`)],
  ['4: an occupier already here is not kept out', (p) => p.crises.includes('occupied') && !p.crises.includes('under_siege') && /could not stand a siege|most armies think twice|brings siege gear|do well against raiders|keep an army out|could not be kept out|see off a raid|professionals with siege gear|would have nothing to hold|would beat them|watch would have to hold/.test(`${p.invasion}\n${p.drawn}`)],
  ['4: creatures that press on the place are not enough for the usual dangers', (p) => p.crises.includes('monster_pressure') && /usual dangers|enough against the creatures here|defences kept here are enough|turn most creatures away/.test(p.beasts)],
  ['5: the crisis that leads is the heaviest, wherever it stands in the list', (p) => p.crises.length > 1 && p.crises.includes('under_siege') && p.leads !== 'under_siege'],
  ['6: works too great for the people there are do not make a place strong', (p, s) => p.houses.some((n) => s.population < (LEAST[/** @type {keyof typeof LEAST} */ (n)] ?? 0))
    && (/Fortress|Well-defended|Defensible/i.test(p.badge) || /^(?:STRONG|ADEQUATE)/.test(p.invasion) || /most armies think twice|turn most creatures away|army would pay dearly|think again about the cost|hard to threaten|any attack costly|could be held/.test([p.invasion, p.beasts, p.drawn].join('\n')))],
  ['7: a hall that hires out porters sends out no fighters', (p) => !has(p, /adventurers'/i) && /charter hall|adventurers' guilds/.test([p.guard, p.safety, p.kinds].join('\n'))],
  ['8: nobody is short of pay who is not paid', (p) => unpaid(p) && /less pay than before|pay has been cut|short of pay|the pay going|the roll and the pay|fed and paid|or more pay|to pay them for it|nderpaid|irregular pay/.test(`${p.heads}\n${p.drawn}\n${p.guard}`)],
  ['9: walls, gates and a force are something to see', (p) => (isKept(p) || has(p, /walls|palisade|gates|citadel/i)) && /sees little at/.test(p.drawn)],
  ['9: a walled place is not all but undefended', (p) => has(p, /walls|palisade|citadel/i) && /all but undefended/.test(p.drawn)],
  ['10: nobody is calm about a danger that is at hand', (p) => p.crises.some((c) => ['under_siege', 'wartime', 'occupied', 'monster_pressure'].includes(c)) && /does not have to raise anyone/.test(p.drawn)],
  ['11: several halls take one number through the whole line', (p) => has(p, /^Multiple adventurers' guilds$/) && /adventurers' charter hall|guilds [^.]*\. It /.test(`${p.guard}\n${p.safety}`)],
  ['4: under an occupation no force of the place holds the works', (p) => p.crises.includes('occupied') && /\b(?:garrison|militia|watch|company) (?:is holding|has to|meets them)|people nobody has trained|to man (?:them|it)\b|charter hall sends/.test(`${p.invasion}\n${p.beasts}`)],
  ['4: the row on creatures names no holder of occupied works', (p) => p.crises.includes('occupied') && /garrison|militia|the watch|a watch|company|walls|palisade|citadel|defences kept|organized/i.test(p.beasts.replace(/^\w+ \| /, ''))],
  ['4: the works have one holder', (p) => p.crises.includes('occupied') && /holding [^.]* walls against the siege|(?:is|are) meeting the siege|every stretch of it is watched|spread along a wall|shut itself in against|kept no defenders of its own|whoever leads the defence|leans on whoever owns a weapon|every guard and every store|has a place in the defence|less to hold out with|has someone under arms now|held for the defence|(?:hold|holds) them\./.test(`${p.invasion}\n${p.drawn}\n${p.guard}`)],
  ['5: every crisis is named, a maker\'s own among them', (p, s) => p.crises.length > 0 && p.crisisNames.split(', ').length !== new Set([s.stress].flat().filter(Boolean).map((/** @type {any} */ x) => x.type)).size],
  ['6: nothing is said to threaten no one beside creatures marked as weakly met', (p, s) => s.config?.monsterThreat === 'frontier' && /^(?:WEAK|CRITICAL)/.test(p.beasts) && /nothing threatens it now/.test(p.drawn)],
  ['6: a citadel is no long wall', (p) => has(p, /^Citadel$/) && !has(p, /walls|palisade/i) && /\blength\b|\bwalls\b/.test(`${p.invasion}\n${p.beasts}`)],
  ['6: a citadel too great for the people here is named, whatever stands beside it', (p, s) => has(p, /^Citadel$/) && s.population < 150 && !has(p, /town walls|city walls|massive walls/i) && /\bwalls\b|\bpalisade\b/.test(p.invasion)],
  ['6: no strong armed force beside a badge that says the place lies open', (p) => /strong military presence/i.test(`${p.stability}\n${p.governs}`) && /Undefended|Lightly defended|Vulnerable/i.test(p.badge)],
  ['7: no guard is named where nobody keeps one', (p) => !isKept(p) && !has(p, /adventurers'/i) && /local guard|where the guard sees them|The guard keeps the gates/.test(`${p.guard}\n${p.safety}`)],
  ['2: the Power page sends no quarrel to the priests where another judges', (p) => !!p.judge && !/^the priests?$/.test(p.judge) && /takes its quarrels over land and law/.test(p.power)],
  ['13: a watch that was never meant for war does not keep the walls in one', (p) => /a watch to keep (?:them|it)\./.test(p.invasion)],
]);
