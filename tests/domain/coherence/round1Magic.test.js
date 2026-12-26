/**
 * round1Magic.test.js: MAGIC IS TOLD ONE WAY ON EVERY PAGE (docs/chair/2026-12-25/round-1/magic.md). Settlements of every size are born
 * as the Forge button sends them, with magic on, with magic off, with strong magic and in a famine, and the lines about magic are read
 * off the functions their pages read. Drawn lines are read under several picks, as several saves would print them.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { economyDeskRead } from '../../../src/components/new/economyDeskRead.js';
import { magicOf, facetValueOf, facetWordOf, roleLinesOf } from '../../../src/components/new/tabs/magicView.js';
import { deriveSupportingCapabilities } from '../../../src/domain/display/defenseDisplay.js';
import { crimeKindsShown } from '../../../src/domain/display/crimeKindsShown.js';
import { institutionDescShown } from '../../../src/domain/display/institutionDescShown.js';
import { defenseForcesProse, defenseMagicDependencyProse } from '../../../src/domain/display/stateProse/defenseStateProse.js';
import { institutionsPoolKey } from '../../../src/domain/display/stateProse/generalStateProse.js';
import { deriveDailyLife } from '../../../src/domain/dailyLife.js';
import { withHistoryShown } from '../../../src/domain/display/historyShown.js';
import { withPeopleShown } from '../../../src/domain/people/linesThatFit.js';
import { outlookOf } from '../../../src/components/new/tabs/viabilityView.js';
import { foodMagicShare, practisingInstitutions } from '../../../src/domain/magicReliance.js';
import { heresyStanceOf } from '../../../src/domain/facts/heresyStance.js';
import { arrivalSceneShown } from '../../../src/domain/display/arrivalSceneShown.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** What the Forge button sends, with one thing changed. @param {string} settType @param {Record<string, unknown>} [more] */
const button = (settType, more = {}) => ({
  settType, tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded',
  settlementAgeMode: 'auto', settlementAgeYears: 0, priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50,
  priorityCriminal: 50, _randomizePriorities: true, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null,
  nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customInstitutions: [],
  customResources: [], customTradeRoutes: [], ...more,
});
const STRONG = { priorityMagic: 90, _randomizePriorities: false }, NONE = { magicExists: false }, FAMINE = { selectedStresses: ['famine'], selectedStressesRandom: false };
/** @type {Array<[string, string, Record<string, unknown>]>} */
const BIRTHS = SIZES.flatMap((size) => /** @type {Array<[string, string, Record<string, unknown>]>} */ ([
  ...[0, 1, 2, 3, 4, 5].map((k) => [`m1-${size}-on-${k}`, size, {}]), ...[0, 1, 2, 3].map((k) => [`m1-${size}-hi-${k}`, size, STRONG]),
  [`m1-${size}-off-0`, size, NONE], [`m1-${size}-off-1`, size, NONE], [`m1-${size}-fam-0`, size, FAMINE],
]));

const PICKS = ['a', 'b', 'c', 'd'];
/** Every line of a drawn lens. @param {unknown} v @returns {string[]} */
const sentencesOf = (v) => (!v || typeof v !== 'object' ? [] : Object.entries(v).flatMap(([k, x]) => (k === 'sentence' && typeof x === 'string' ? [x] : sentencesOf(x))));
const PLENTY = /^(?:Common|Broad|Pervasive)$/i, LITTLE = /^(?:Rare|Limited)$/i;
const MANY = /mages.? (?:guild|district)|academy of magic|alchemist quarter/i, HEALER = /heal|priest|temple|church|monaster/i;

/** What one settlement prints of magic. @param {any} s */
function pagesOf(s) {
  const m = magicOf(s, { publicDossier: false, playerView: false });
  const word = (/** @type {string} */ key) => String(facetWordOf(key, facetValueOf(s, m.posture, key)).word);
  const works = s.config.magicExists !== false && m.posture.magicExists;
  const houses = practisingInstitutions(s).map((i) => String(i.name));
  const own = (/** @type {string} */ p) => ({ ...s, id: `${s.id}-${p}` });
  const casters = houses.filter((h) => !HEALER.test(h));
  return {
    s, works, houses, casters, word, m,
    roles: works ? Object.fromEntries(roleLinesOf(s, m.posture).map((r) => [r.label, r.value])) : {},
    arcaneRow: deriveSupportingCapabilities(s).find((c) => c.label === 'Arcane Support')?.note ?? '',
    crimes: crimeKindsShown(s, '').map((k) => k.said).join('\n'),
    keepers: s.npcs.filter((/** @type {any} */ n) => houses.includes(n.institution?.key)).map((/** @type {any} */ n) => String(n.name)),
    several: casters.length + s.institutions.filter((/** @type {any} */ i) => /alchemist/i.test(i.name)).length > 1 || [...casters, ...s.institutions.map((/** @type {any} */ i) => i.name)].some((h) => MANY.test(h)),
    forces: PICKS.flatMap((p) => sentencesOf(defenseForcesProse(own(p), { seed: p }))).join('\n'),
    leans: PICKS.flatMap((p) => sentencesOf(defenseMagicDependencyProse(own(p), { seed: p }))).join('\n'),
    trade: PICKS.flatMap((p) => sentencesOf(economyDeskRead(own(p), { tier: s.tier, publicDossier: false }))).join('\n'),
    outsider: PICKS.map((p) => deriveDailyLife(own(p)).slots.outsider_impressions?.text || '').join('\n'),
    history: JSON.stringify(withHistoryShown(s).history?.historicalEvents ?? []),
    outlook: JSON.stringify(outlookOf(s, s.economicViability || {}, false)),
    descs: s.institutions.map((/** @type {any} */ i) => institutionDescShown(i, s, { audience: 'owner' })).join('\n'),
    services: Object.values(s.availableServices || {}).flat().map((/** @type {any} */ r) => `${r?.name} ${r?.desc}`).join('\n'),
  };
}

/** @type {Array<ReturnType<typeof pagesOf>>} */
let PAGES;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  PAGES = BIRTHS.map(([seed, size, more]) => pagesOf(generateSettlementPipeline(birthConfig(button(size, more)), null, { seed, customContent: {} })));
}, 120000);
/** The births on which a rule fails, by seed. @param {(p: any) => unknown} wrong @param {(p: any) => boolean} [of] */
const failing = (wrong, of = () => true) => PAGES.filter(of).filter(wrong).map((p) => String(p.s._seed ?? p.s.config?._seed ?? p.s.tier));
const NOBODY = (/** @type {any} */ p) => p.works && p.arcaneRow.startsWith('Nobody here works arcane magic');

describe('one person at one house is one caster', () => {
  test('the births hold the case: keepers of houses of magic, at more than one size', () => {
    expect(new Set(PAGES.filter((p) => p.keepers.length).map((p) => p.s.tier)).size).toBeGreaterThan(2);
  });
  test('who works magic names a house or its keeper, never both', () => {
    expect(failing((p) => p.keepers.some((/** @type {string} */ k) => `${p.arcaneRow}\n${p.m.supply?.supply ?? ''}`.includes(k)) || /\d+ practitioners/.test(p.m.supply?.supply ?? ''))).toEqual([]);
  });
  test('no golem and no circle keeps the wards where a mage does', () => {
    expect(failing((p) => /^(?:Golem|Undead|Teleportation|Planar)/.test(p.arcaneRow) && p.casters.some((/** @type {string} */ h) => /wizard|mages|enchanter|scribe|academy/i.test(h)))).toEqual([]);
  });
  test('the defence neither hangs on one wizard among several nor counts a few where there is one', () => {
    expect(failing((p) => /if the wizard left|a few practitioners|Practitioners of the arcane/.test(p.forces))).toEqual([]);
  });
  test('a crime of magic speaks of several only where several work it', () => {
    expect(failing((p) => /Practitioners misuse|working outside the law sell/.test(p.crimes) && !p.several)).toEqual([]);
  });
});

describe('who governs magic', () => {
  const mages = (/** @type {any} */ p) => p.works && p.s.powerStructure.factions.some((/** @type {any} */ f) => f.category === 'magic' && f.isGoverning);
  test('where mages hold the seat the law of magic is theirs', () => {
    expect(PAGES.filter(mages).length).toBeGreaterThan(1);
    expect(failing((p) => p.word('institutionalControl') !== 'Guild' || /forbidden|restricted/i.test(p.word('legality')), mages)).toEqual([]);
  });
  test('where nobody works it, below a village, nobody governs it', () => {
    const small = (/** @type {any} */ p) => p.works && ['thorp', 'hamlet'].includes(p.s.tier) && !p.houses.length && NOBODY(p) && p.word('availability') !== 'absent' && heresyStanceOf(p.s) !== 'hunted'; // a hunt for heresy is a rule
    expect(PAGES.filter(small).length).toBeGreaterThan(5);
    expect(failing((p) => p.word('institutionalControl') !== 'None' || /forbidden|restricted|regulated/i.test(p.word('legality')), small)).toEqual([]);
  });
});

describe('the pages beside the Magic page', () => {
  test('nobody practises magic at home where nobody works it', () => {
    expect(failing((p) => /Magic is practised at home/.test(p.outlook), NOBODY)).toEqual([]);
  });
  test('the law of an old quarrel over magic is told as past', () => {
    expect(failing((p) => /Spellcasting now requires a licence/.test(p.history))).toEqual([]);
  });
  test('who lives by magic hides no gift for it', () => {
    expect(failing((p) => withPeopleShown(p.s).npcs.some((/** @type {any} */ n) => /gift for magic that they have always hidden/.test(n.secret?.what ?? '') && (p.houses.includes(n.institution?.key) || /wizard/.test(n.role))))).toEqual([]);
  });
});

describe('one reading of the magic at hand', () => {
  test('a visitor finds it hard to come by only where it is', () => {
    expect(failing((p) => /Magical help is hard to come by/.test(p.outsider) && !LITTLE.test(p.word('availability')), (p) => p.works)).toEqual([]);
    expect(failing((p) => /more asked of them than they can give/.test(p.outsider) && PLENTY.test(p.word('availability')), (p) => p.works)).toEqual([]);
  });
  test('the first sight of a place says much magic only where there is much', () => {
    const MUCH = /air prickles|spells as plainly as about the weather|Magic is a trade in .* like any other/;
    expect(failing((p) => MUCH.test(String(p.s.arrivalScene)) && !PLENTY.test(p.word('availability')), (p) => p.works)).toEqual([]);
  });
  test('a scene speaks of magic worked in its houses only where somebody works it', () => {
    expect(failing((p) => /What magic is worked here is worked inside its own houses/.test(String(p.s.arrivalScene)) && !p.casters.length)).toEqual([]);
  });
  test('magic weighs on the trade of a place where there is much of it', () => {
    expect(failing((p) => /Magic carries real weight|Magic is reckoned with|take magic into account|what magic could add to it/.test(p.trade) && !PLENTY.test(p.word('availability')))).toEqual([]);
  });
  test('healing by magic is a use of magic', () => {
    const heals = (/** @type {any} */ p) => p.works && (/\bpotions?\b|Divine healing|Basic divine/i.test(p.services) || /clergy at .* heal and ward by prayer|priests who heal its wounded/.test(p.forces));
    expect(PAGES.filter(heals).length).toBeGreaterThan(5);
    expect(failing((p) => !p.roles.Healing || p.roles.Healing === 'Absent', heals)).toEqual([]);
  });
  test('the faith is not simply hostile to magic where its own clergy work it', () => {
    expect(failing((p) => /clergy at .* heal and ward by prayer|priests who heal its wounded/.test(p.forces) && /^(?:Hostile|Wary)$/.test(p.word('religiousAcceptance')), (p) => p.works)).toEqual([]);
  });
  test('magic builds and carries only where a house does so by magic', () => {
    expect(failing((p) => /Common|Integral/.test(p.roles.Infrastructure ?? '') && !p.houses.some((/** @type {string} */ h) => /golem|undead|teleport|message|airship/i.test(h))
      && !(p.s.economicState.activeChains || []).some((/** @type {any} */ c) => /stone-shaping/.test(c.magicNote || '')))).toEqual([]);
  });
  test('integral is said by the weight of what leans on magic, and then of the whole place', () => {
    const income = (/** @type {any} */ p) => p.s.economicState.incomeSources.filter((/** @type {any} */ i) => /alchem|magic|arcane|enchant|spell/i.test(i.source)).reduce((/** @type {number} */ n, /** @type {any} */ i) => n + i.percentage, 0);
    const integral = (/** @type {any} */ p) => p.works && p.m.reliance?.word === 'Integral';
    expect(PAGES.filter(integral).length).toBeGreaterThan(0);
    expect(failing((p) => foodMagicShare(p.s) < 0.15 && income(p) < 15, integral)).toEqual([]);
    expect(failing((p) => /would yield less than it does now|part of the town's work/.test(p.leans), integral)).toEqual([]);
  });
});

describe('an arrival scene saved before the one reader', () => {
  const PLENTY = 'Oakford is an ordinary place. People live there and work and argue and sleep. So much spellwork is done here that the air prickles.';
  const saved = (/** @type {string[]} */ houses) => ({ name: 'Oakford', tier: 'village', arrivalScene: PLENTY, institutions: houses.map((name) => ({ name })), config: { magicExists: true } });
  test('says no plenty where little magic is at hand, and still minds the rest of the scene', () => {
    const shown = arrivalSceneShown(PLENTY, saved(['Hedge wizard']));
    expect(shown).toContain('Sigils are scratched into door frames here and there.');
    expect(shown).not.toMatch(/prickles|an ordinary place/);
  });
  test('keeps what a maker wrote, and passes over what is no line', () => {
    expect(arrivalSceneShown(undefined, saved([]))).toBeUndefined();
    const own = { ...saved([]), arrivalScene: 'My own words.' };
    expect(arrivalSceneShown('My own words.', own)).toBe('My own words.');
  });
});

describe('magic that is possible is not magic at hand', () => {
  test('no weapon is warded and no truth compelled where nobody casts a spell', () => {
    expect(failing((p) => /warded weapons|compels? the truth|compelled truth/i.test(p.descs) && !p.casters.length)).toEqual([]);
  });
  test('a lone hedge wizard or an alchemist makes no place of learning', () => {
    const LEARNED = /tower|mages|academy|college|school|universit|librar|scrib/i;
    expect(failing((p) => institutionsPoolKey(p.s.economicState.compound?.inst, p.s) === 'LETTERED' && !p.s.institutions.some((/** @type {any} */ i) => LEARNED.test(i.name)))).toEqual([]);
    expect(institutionsPoolKey({ hasMagicInst: true, hasGranary: true }, { institutions: [{ name: 'Hedge wizard' }] })).toBe('PROVISIONED');
    expect(institutionsPoolKey({ hasMagicInst: true }, { institutions: [{ name: 'Scroll scribe' }] })).toBe('LETTERED');
  });
});

describe('a use of magic is said of somebody who works it', () => {
  test('neither trade nor defence has magic in common use where nobody works it', () => {
    expect(failing((p) => p.roles.Economy === 'Common' && !p.casters.length && !(foodMagicShare(p.s) > 0), NOBODY)).toEqual([]);
    expect(failing((p) => /Common|Occasional|Integral/.test(p.roles.Defence ?? ''), NOBODY)).toEqual([]);
  });
  test('what the record bears is never said to be absent', () => {
    expect(failing((p) => p.casters.length && !p.roles.Economy)).toEqual([]);
  });
  test('where magic does not exist nothing is said of it', () => {
    expect(failing((p) => p.m.posture.magicExists || p.arcaneRow || /wizard|spell/i.test(p.forces), (p) => p.s.config.magicExists === false)).toEqual([]);
  });
});
