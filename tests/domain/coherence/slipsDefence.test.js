/**
 * slipsDefence.test.js: THE SWEEP OF THE DEFENCE LIST (docs/chair/2026-12-25/slips/defence.md). Thirty settlements of every size,
 * calm and in a crisis, are born on the button's road, and the lines of Defence, Magic, Economics, Services, History, NPCs and Daily
 * life are read off the functions their pages read. The drawn lines are read under four picks each, as four saves would print them.
 * No pair of lines that this lane cured may stand in one settlement.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { defenseDeskRead } from '../../../src/components/new/defenseDeskRead.js';
import { facetValueOf, facetWordOf, magicOf, roleLinesOf } from '../../../src/components/new/tabs/magicView.js';
import { deriveCriminalStructure, deriveDefenseReadiness, deriveGuardAssessment, deriveSafetyLine, deriveSupportingCapabilities } from '../../../src/domain/display/defenseDisplay.js';
import { crimeKindsShown } from '../../../src/domain/display/crimeKindsShown.js';
import { chainNeedLine } from '../../../src/domain/display/chainNeedShown.js';
import { chainOutputsShown } from '../../../src/domain/display/tradeListDisplay.js';
import { withHistoryShown } from '../../../src/domain/display/historyShown.js';
import { servicesShownOf } from '../../../src/domain/display/townOffers.js';
import { powerDescShownOf } from '../../../src/domain/dossier/powerStrata.js';
import { deriveDailyLife } from '../../../src/domain/dailyLife.js';
import { orderForceOf } from '../../../src/domain/facts/orderForce.js';
import { storesMonthsOf } from '../../../src/domain/facts/storesMonths.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** [seed, size, crisis] : four calm births and one in a crisis for each size */
const BIRTHS = SIZES.flatMap((size, i) => [0, 1, 2, 3].map((k) => [`sld-${size}-${k}`, size, null])
  .concat([[`sld-${size}-c`, size, ['wartime', 'indebted', 'famine', 'recently_betrayed', 'indebted', 'under_siege'][i]]]));
const PICKS = ['a', 'b', 'c', 'd'];

/** Every line of a drawn lens. @param {unknown} v @returns {string[]} */
const sentencesOf = (v) => (!v || typeof v !== 'object' ? [] : Object.entries(v).flatMap(([k, x]) => ((k === 'sentence' || k === 'beside') && typeof x === 'string' ? [x] : k === 'field' ? [] : sentencesOf(x))));

/** What one settlement prints, by page. @param {any} s */
function pagesOf(s) {
  const guard = deriveGuardAssessment(s, { audience: 'owner' }) || '';
  const safety = deriveSafetyLine(s, { audience: 'owner' }) || '';
  const crime = deriveCriminalStructure(s);
  const rows = deriveDefenseReadiness(s);
  const caps = deriveSupportingCapabilities(s);
  const fixed = [guard, safety, crime?.note || '', ...rows.flatMap((r) => [`${r.label}: ${r.status}`, r.assess, r.fundingNote || '']),
    ...crimeKindsShown(s, safety).map((k) => k.said), ...caps.map((c) => `${c.label}: ${c.status}. ${c.note}`)];
  const drawn = PICKS.map((p) => sentencesOf(defenseDeskRead({ ...s, id: `${s.id}-${p}` }, { tier: s.tier, crimStructure: crime?.key ?? null })).join('\n'));
  const m = magicOf(s, { publicDossier: false, playerView: false });
  const word = (/** @type {string} */ key) => String(facetWordOf(key, facetValueOf(s, m.posture, key)).word);
  const magic = m.posture.magicExists ? { availability: word('availability'), control: word('institutionalControl'), legality: word('legality'),
    religion: word('religiousAcceptance'), roles: roleLinesOf(s, m.posture).map((r) => `${r.label}: ${r.value}`).join('\n'), line: m.magicLine || '' } : null;
  const chains = s.economicState?.activeChains || [];
  const services = Object.values(servicesShownOf(s, { audience: 'owner' }) || {}).flat().map((/** @type {any} */ r) => `${r?.name}: ${r?.desc}`).join('\n');
  return {
    fixed: fixed.join('\n'), drawn, magic, services,
    economics: chains.map((/** @type {any} */ c) => `${chainNeedLine(c, s)}\n${chainOutputsShown(c, s).join(', ')}`).join('\n'),
    history: JSON.stringify(withHistoryShown(s).history || {}),
    people: (s.npcs || []).map((/** @type {any} */ n) => `${n.structuralPosition}\n${n.activeConstraint}`).join('\n'),
    powers: (s.powerStructure?.factions || []).map((/** @type {any} */ f) => powerDescShownOf(s, f, f.desc)).join('\n'),
    daily: deriveDailyLife(s).slots.outsider_impressions?.text || '',
  };
}

const RAID_MET = /turn raiders away|deal with raiders|do well against raiders|turn away raiders|stop a raid|raiders keep their distance|make raiders|Invasion & War: (?:STRONG|ADEQUATE)/;
const RAID_LOST = /could not hold off a raid|struggle to hold against anything more than a handful|If anyone came for/;
const NOTHING_LAID_BY = /nothing laid by|Nothing is laid by|have to borrow the money first|could not find the wages/;
const PATROLS = /standard patrol coverage|usual rounds|regular round|on the rounds most hours/;
/** Each cured pair: its number in the list, and what may not stand in one settlement. @type {Array<[string, (p: any, d: string, s: any) => boolean]>} */
const PAIRS = [
  ['17 32 121: a raid is lost, and beaten', (p, d) => RAID_LOST.test(d) && RAID_MET.test(p.fixed)],
  ['179 207 238 284: no food for a long siege, and half a year of it', (p, d, s) => /full stores|long siege/.test(`${p.fixed}\n${d}`) && Number(storesMonthsOf(s)) >= 6],
  ['the money: nothing laid by, and reserves to empty', (p, d) => NOTHING_LAID_BY.test(`${p.fixed}\n${d}`) && /empty the reserves/.test(p.fixed)],
  ['100 125: the money runs out, and only begins to go', (p) => /start eating the reserves/.test(p.fixed)],
  ['178: money for a crisis, and money short', (p) => /Money enough|There is money for a long crisis/.test(p.fixed) && /Money is short/.test(p.fixed)],
  ['285: a debt to be met first, and money for a long crisis', (p, d) => /owed elsewhere|cannot pay off what it owes|The debt takes much/.test(d) && /Money enough to ride out/.test(p.fixed)],
  ['9: a defence short of money, where nobody defends', (p, d, s) => /defence has been short of money/.test(d) && !Object.values(orderForceOf(s).count).some(Boolean)],
  ['volunteers paid late', (p, d, s) => /paid late|the defenders kept paid/.test(p.fixed) && !orderForceOf(s).paid],
  ['order by force alone, and by the neighbours', (p, d) => /Only force keeps order|whoever is armed/.test(`${p.fixed}\n${d}`)],
  ['124 277: nowhere to hold anyone, and almost nowhere', (p) => /almost nowhere to hold|little room to hold/.test(p.fixed)],
  ['101: no court, and its work for sale', (p) => /Legal Infrastructure: None/.test(p.fixed) && /Legal services|Civil disputes|Criminal trials/i.test(p.economics)],
  ['214 237: the law all works, and crime outruns it', (p, d, s) => (s.history?.currentTensions || []).some((/** @type {any} */ t) => t?.type === 'crime_wave') && /gaol all work here\.(?! Even so)/.test(p.fixed)],
  ['122: only the organized thief gets through, and there is none', (p) => /Chance thieves are deterred/.test(p.fixed)],
  ['20 276: one head, and a taker that changes', (p, d) => /answers to one head, but it/.test(p.fixed) && /who it is changes|No one boss/.test(d)],
  ['295: crime stays small, and gangs hold districts', (p, d) => /it stays small, because everyone/.test(d) && /Gangs hold some|A street gang holds/.test(p.fixed)],
  ['21: little use for a gaol, in a crime wave', (p, d, s) => /little use for one/.test(d) && (s.history?.currentTensions || []).some((/** @type {any} */ t) => t?.type === 'crime_wave')],
  ['186 208: a crew never caught', (p) => /never caught/.test(p.people)],
  ['164: nothing threatens', (p) => /nothing threatens|while the place is quiet/.test(p.people)],
  ['123 274: a full round, and next to nothing to keep order', (p) => PATROLS.test(p.fixed) && /stretched thin|how little there is|means of keeping order|more by goodwill|among themselves|hardly enough|Not much here/.test(p.daily)],
  ['an armed patrol that cannot patrol', (p) => /Armed patrol/.test(p.powers)],
  ['195 299: a round that needs fuel or iron', (p) => /(?:Law enforcement|[Pp]atrol|[Ii]nvestigation)[^.\n]* here (?:depend|run)/.test(p.economics)],
  ['145: a ward where nobody can ward', (p) => /closed off and warded/.test(p.history)],
  ['188 289: conjured light where nobody conjures', (p) => /conjured light/.test(p.services)],
  ['246: landings in a place without water', (p) => /hidden landings/.test(JSON.stringify(p))],
  ['15 30 42 93 143 189: magic under rules that nobody keeps', (p) => !!p.magic && p.magic.control === 'None' && /regulated|restricted|forbidden/i.test(p.magic.legality)],
  ['144: magic to be had, where nobody works it', (p) => !!p.magic && /Nobody here works arcane magic/.test(p.fixed) && !/: (?:Occasional|Common|Integral)/.test(p.magic.roles) && !/rare|absent/i.test(p.magic.availability)],
  ['47 69: a faith against the magic it heals by', (p) => !!p.magic && /^(?:hostile|wary)$/i.test(p.magic.religion) && /Divine healing magic/.test(p.services)],
  ['68: magic common in trades that need none', (p) => !!p.magic && /None of .* trades needs magic/.test(p.magic.line) && /(?:Economy|Infrastructure): (?:Common|Integral)/.test(p.magic.roles)],
];

/** @type {Array<{ seed: string, s: any, pages: ReturnType<typeof pagesOf> }>} */
const TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [seed, settType, crisis] of BIRTHS) {
    const config = { ...DEFAULT_CONFIG, settType, ...(crisis ? { selectedStresses: [crisis], selectedStressesRandom: false } : {}) };
    const s = generateSettlementPipeline(birthConfig(config), null, { seed: String(seed), customContent: {} });
    TOWNS.push({ seed: String(seed), s, pages: pagesOf(s) });
  }
}, 120_000);

describe('the defence list: no cured pair stands in one settlement', () => {
  test('the thirty births print what the pairs are read from', () => {
    expect(TOWNS).toHaveLength(30);
    for (const { seed, pages } of TOWNS) expect(pages.fixed.length + pages.drawn.join('').length, seed).toBeGreaterThan(400);
    const all = TOWNS.map((t) => `${t.pages.fixed}\n${t.pages.drawn.join('\n')}\n${t.pages.economics}\n${t.pages.daily}`).join('\n');
    for (const seen of [RAID_MET, NOTHING_LAID_BY, PATROLS, /Money enough/, /There is no court and no gaol/, /answers to one head/, /The arms and gear of the/]) expect(all).toMatch(seen);
  });
  test.each(PAIRS)('%s', (_name, stands) => {
    expect(TOWNS.filter(({ s, pages }) => pages.drawn.some((d) => stands(pages, d, s))).map((t) => t.seed)).toEqual([]);
  });
});
