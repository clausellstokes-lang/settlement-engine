/**
 * W2-FIX-DATA-HISTORY (2026-11-13) — the history, culture and arrival lines of the data lane's seventh seat, each item a
 * describe of its own, each with its GUARD: a fixed town, born in the app's own shape (the configuration panel: Random
 * off, the ticked list), in which the cured line must not print, beside the town in which it still does.
 *
 * ITEM A (ROUND-3-CUT-INCREMENT ww-543, ww-572, ww-1524; CENSUS-2's `historyDescVariants.js :: economic_disparity`,
 * 46 towns): the Economic Divide is merchants against labourers, and the trade dispute "touched every merchant and every
 * purse in town"; each printed in hamlets the market home reads none in. Each needs a market
 * (`historyGenerator.js :: HISTORY_TEMPLATE_RECORD_DECLARATIONS`), the divide and the crash its pool falls to as past
 * events too.
 *
 * ITEM C (the review of the data lane, L4; ROUND-3-CUT-INCREMENT ww-254, ww-724, ww-752, ww-754, ww-755, ww-756): the
 * occupation's legacy (collaborators and resisters, a former occupier officer) printed in towns whose timeline holds no
 * occupation; it is set aside there (`historyData.js :: tensionHeldByTimeline`), and the former officer is not said
 * under an occupation in force.
 *
 * ITEM L (the first cut's #267, round two's #368; ROUND-3-CUT-INCREMENT ww-1489): the shortage's lead said a town "runs
 * mostly" on its first export's trade where that trade is a sliver of its income; it reads the income shares now
 * (`historyData.js :: livelihoodLead`).
 *
 * ITEM D (the review of the data lane, L4: "... successive stages of expansion", "The main street ends at the administrative
 * precinct", "... organized neighborhoods"; CENSUS-2 kind c): thirteen architectural details that name a larger place's
 * wards, quarters, squares, market streets, civic centre or agora declare their size, each with a small-place twin
 * (`cultureProfiles.js :: CULTURE_LINE_SIBLINGS`), resolved at the materializer (which answers the tier).
 *
 * ITEM B (ROUND-3-CUT-INCREMENT ww-10, ww-345; CENSUS-2 kinds a and c on `cultureProfiles.js :: foodways`): the foodways
 * reader (`domain/foodways.js :: composeFoodwaysLine`) keeps a culture sentence only where it names no food source the
 * place lacks and no market where none stands; three sentences said what it could not see (herding and farming, the
 * neighbourhood vendors, an urban supply from shared waterworks). They now speak in its own words, or name nothing false.
 *
 * ITEM E (CENSUS-2's `historyGenerator.js :: generateRelationshipEvent` writer; ROUND-3-CUT-INCREMENT ww-26, ww-90): the
 * resource events named what the town lacks (civic buildings or a cathedral in a village of 89, a quarrymen's guild, the
 * merchant guilds of a hamlet, a district of a thorp, extraction and a mining contract with no mine); their texts resolve
 * through `historyData.js :: HISTORY_DESC_SIBLINGS` where the event is written (`sizedResourceEvent`). And two timeline
 * hooks declare: the plague's healer (`healer`) and the wild magic's district (`tier: ≥ town`).
 *
 * ITEM F (ROUND-3-CUT-INCREMENT ww-541; CENSUS-2 kinds a and b on `arrivalProse.js` and `inlandDescriptions.js`): lanes of
 * trades in a hamlet, a merchant bargaining where no market stands, planks waiting for carts on a road a siege has cut,
 * and an inland fish stall's fish "brought in by cart" at a steady price under a siege.
 *
 * ITEM G (ROUND-3-CUT-INCREMENT pf-160, ww-1230, ww-1261; CENSUS-2 historyData.js factions): the ailing ruler naming a
 * successor under an elders' council; a warehouse the roster lacks; an open hunt for agents while the infiltration goes
 * unseen; the temple's beneficiaries where no temple stands.
 *
 * THIS FILE REDS WHEN: a cured line prints again in its guard town, or a declaration is dropped or turned.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { HISTORY_TEMPLATE_RECORD_DECLARATIONS, trueToRecordAt } from '../../src/generators/historyGenerator.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { CULTURE_LINE_SIBLINGS } from '../../src/data/cultureProfiles.js';
import { HISTORICAL_EVENTS_DATA, TENSIONS_THAT_NEED_THEIR_OWN_EVENT, tensionHeldByTimeline, livelihoodLead, sizedResourceEvent } from '../../src/data/historyData.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { ARRIVAL_PEOPLE as PEOPLE_POOLS, ARRIVAL_SENSES as SENSE_POOLS } from '../../src/data/arrivalProse.js';
import { textOf } from '../../src/domain/facts/textOf.js';

/**
 * RE-KEYED BY IDENTITY 2026-11-20 (L2, the chair's word of 15:35; the arrival pools APPENDED): an arrival liveness anchor
 * COMPUTED from the pools' own export, never quoted: the first line of the given pools that this town's arrival prints
 * (null where none prints, which reds the arm). The readers' towns stay the guard towns.
 * @param {any} s @param {ReadonlyArray<any>} lines @returns {string | null}
 */
const arrivalLineIn = (s, lines) => {
  const a = String(s.arrivalScene || '');
  for (const l of lines) {
    const t = textOf(l);
    const said = String(typeof t === 'function' ? t(s.name) : t);
    if (a.includes(said)) return said;
  }
  return null;
};
const PEOPLE_LINES = Object.values(PEOPLE_POOLS).flat();
const SENSE_LINES = SENSE_POOLS.flatMap((/** @type {any} */ x) => [...(x.lines || []), ...(x.dominant || [])]);

/*
 * RE-KEYED 2026-12-23 (RUN 17; the forge's figures were set for the opening: 3f08e515fe the past, 3d544685b9 how a place is ruled, d4c98b156a the cultures): the lowest seed of the
 * same family that draws the line this file refuses and has it refused, read in a scratch forge that lists the refusals: item C rww-city-calm-1 -> 23; item D
 * rpf-thorp-occupied-13 -> 0, rr2s-village-calm-port-1 -> 22; item E rww-village-religious_conversion-1 -> 19, rpf-village-occupied-13 -> 59; item G
 * rww-village-under_siege-1 -> 4, rpf-hamlet-occupied-13 -> rww-hamlet-calm-6 (an occupied hamlet is ruled by its occupiers now, never by a council: the next
 * family of this file). rww-metropolis-infiltrated-1 still refuses the hunt; its anchor is the tension it carries today.
 */
/** A reader's town re-born in the app's own shape (the seed's tier and ticked crises). */
const born = (/** @type {string} */ seed) => {
  const [, settType, crises, route] = /** @type {RegExpMatchArray} */ (seed.match(/^r[a-z0-9]+-(\w+?)-([a-z_+]+)(?:-([a-z_]+))?-\d+$/));
  const selectedStresses = crises === 'calm' ? [] : crises.split('+');
  const routed = route && route !== 'rand' ? { tradeRouteAccess: route } : {}; // REVIEW-R2-STAGES' rr2s-<size>-<crises>-<rand|route>-1
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...routed, settType, selectedStressesRandom: false, selectedStresses, _randomizePriorities: true }), null, { seed, customContent: {} });
};
/** Every history sentence of a record (the timeline's and the tensions'). */
const historyText = (/** @type {any} */ s) => JSON.stringify([s.history.historicalEvents, s.history.currentTensions]);
const townWith = (/** @type {string[]} */ houses) => factsOf({ tier: 'village', institutions: houses.map((name) => ({ name, tags: name === 'Weekly market' ? ['market'] : [] })), config: {} });

describe('W2-FIX-DATA-HISTORY item A: merchants only where a market stands', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  it('the divide, the dispute and the crash declare the market they presume', () => {
    expect(HISTORY_TEMPLATE_RECORD_DECLARATIONS.economic_disparity).toEqual({ needs: ['market'], timeline: true });
    expect(HISTORY_TEMPLATE_RECORD_DECLARATIONS.trade_dispute).toEqual({ needs: ['market'], timeline: false });
    expect(HISTORY_TEMPLATE_RECORD_DECLARATIONS.market_crash).toEqual({ needs: ['market'], timeline: true });
  });

  it('refused where the market home reads none, admitted where it reads one', () => {
    const none = townWith([]); const market = townWith(['Weekly market']);
    expect(market.market, 'the fixture holds a market').toBe(true);
    for (const type of ['economic_disparity', 'trade_dispute', 'market_crash']) {
      expect(trueToRecordAt({ type }, none, true), `${type}: no market`).toBe(false);
      expect(trueToRecordAt({ type }, market, true), `${type}: a market`).toBe(true);
    }
    expect(trueToRecordAt({ type: 'economic_disparity' }, none, false), 'the divide as a past event').toBe(false);
    expect(trueToRecordAt({ type: 'trade_dispute' }, none, false), 'the dispute is judged as a tension only').toBe(true);
  });

  // GUARDS: the readers' own towns (ww-543 and ww-572; ww-1524), each a hamlet with no market
  for (const [seed, words] of /** @type {const} */ ([
    ['rww-hamlet-succession_void-1', ['The merchants are getting richer', 'A merchant is paying both', 'the merchants prosper while they fall behind', 'The Economic Divide']],
    ['rww-hamlet-calm-1', ['a partner settlement over the terms of trade', 'Merchants tied to the old partner']],
  ])) {
    it(`${seed}: no merchant of the divide or the dispute where no market stands, and the town keeps its history`, () => {
      const s = born(seed);
      expect(factsOf(s).market, `${seed} has no market`).toBe(false);
      const text = historyText(s);
      expect(words.filter((w) => text.includes(w))).toEqual([]);
      expect(s.history.currentTensions.length, 'the town still carries a current tension').toBeGreaterThan(0);
    }, 60_000);
  }
});

describe('W2-FIX-DATA-HISTORY item C: the occupation\'s legacy only where the timeline holds the occupation', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  const OCCUPATION_WORDS = /collaborat|resistance fighters|resistance famil|occupier/i;

  it('the legacy needs its own past; every other tension stands as before', () => {
    expect(TENSIONS_THAT_NEED_THEIR_OWN_EVENT).toEqual(['occupation_legacy']);
    expect(tensionHeldByTimeline({ type: 'occupation_legacy' }, [{ templateType: 'religious_tension' }])).toBe(false);
    expect(tensionHeldByTimeline({ type: 'occupation_legacy' }, [{ templateType: 'occupation_legacy', yearsAgo: 120 }])).toBe(true);
    expect(tensionHeldByTimeline({ type: 'great_fire' }, [])).toBe(true);
    const officer = HISTORICAL_EVENTS_DATA.find((e) => e.type === 'occupation_legacy')?.plotHooks?.find((h) => typeof h === 'object');
    expect(officer).toEqual({ text: 'A former occupier officer has returned under a false identity', excludes: ['crisis: occupied'] });
  });

  // GUARDS: the readers' own towns with no occupation on the timeline (a thorp under a siege, ww-254; a calm city, ww-752..756)
  /** a phrase each guard town's own current tensions print (the liveness anchor of the JSON the negative reads) */
  const TENSION_ANCHOR = /** @type {Record<string, string>} */ ({
    'rww-thorp-under_siege-1': 'has no dependable trade route', 'rww-city-calm-23': 'There is proof that officials took bribes',
    'rww-hamlet-under_siege-1': 'has no dependable trade route',
  });
  for (const seed of ['rww-thorp-under_siege-1', 'rww-city-calm-23', 'rww-hamlet-under_siege-1']) {
    it(`${seed}: no tension speaks of collaborators or an occupier, and the town keeps a tension`, () => {
      const s = born(seed);
      expect(s.history.historicalEvents.some((/** @type {any} */ e) => e.templateType === 'occupation_legacy'), 'no occupation on the timeline').toBe(false);
      expect(JSON.stringify(s.history.currentTensions)).toContain(TENSION_ANCHOR[seed]);
      // anchored: the positive above (the town's own tension phrase) holds on the same JSON; the i flag keeps the regex
      expect(JSON.stringify(s.history.currentTensions)).not.toMatch(OCCUPATION_WORDS);
      expect(s.history.currentTensions.length).toBeGreaterThan(0);
    }, 60_000);
  }
  it('rpf-thorp-occupied-13: under an occupation in force no "former occupier officer" is told, and its Occupation keeps its account', () => {
    const s = born('rpf-thorp-occupied-13');
    expect(factsOf(s).crisis.kinds).toContain('occupied');
    const own = s.history.historicalEvents.find((/** @type {any} */ e) => e.templateType === 'occupation_legacy');
    expect(own, 'the past Occupation on the timeline').toBeTruthy();
    expectAbsentWithAnchor(historyText(s), 'former occupier officer', 'The Occupation'); // the past Occupation, whose hooks would carry the officer
  }, 60_000);
});

describe('W2-FIX-DATA-HISTORY item L: the lead says what the town lives on by its income shares', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  const inc = (/** @type {[string, number][]} */ rows) => rows.map(([source, percentage]) => ({ source, percentage }));

  it('"mostly" only where the trade is the largest source and more than half; the largest, among the trades, or nothing', () => {
    expect(livelihoodLead('timber', inc([['Timber Trade', 61], ['Market Taxes', 39]]))).toBe('Life here runs mostly on the timber trade, and that trade is under strain.');
    expect(livelihoodLead('timber', inc([['Timber Trade', 40], ['Market Taxes', 35], ['Guild Fees', 25]]))).toBe('The timber trade is the largest the place lives by, and it is under strain.');
    expect(livelihoodLead('timber', inc([['Agricultural Rents', 92], ['Timber Trade', 8]]))).toBe('Among the trades the place lives by, the timber trade is under strain.');
    expect(livelihoodLead('wool', inc([['Agricultural Rents', 92], ['Timber Trade', 8]])), 'no wool income: no lead').toBe('');
    expect(livelihoodLead('salt', inc([['Agricultural Rents', 100]])), 'no income source of that trade').toBe('');
    expect(livelihoodLead(null, inc([['Timber Trade', 100]]))).toBe('');
  });

  it('rr2s-village-famine-rand-1 (#267): timber is a sliver of the income, so the town does not "run mostly" on it', () => {
    const s = born('rr2s-village-famine-rand-1');
    const timber = (s.economicState.incomeSources || []).find((/** @type {any} */ r) => r.source === 'Timber Trade');
    expect(timber && timber.percentage, 'timber is a lesser source here').toBeLessThan(50);
    const text = historyText(s);
    expectAbsentWithAnchor(text, 'runs mostly on the timber trade', 'the timber trade is under strain');
    expect(text).toContain('Among the trades the place lives by, the timber trade is under strain.');
  }, 60_000);
});

describe('W2-FIX-DATA-HISTORY item D: a culture detail of a larger place does not print in a small one', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  const LARGE = /older wards|principal square|fountains at the centre|market streets|merchant quarter|where the edge used to be|ward gates|administrative precinct|divide one neighbourhood from the next|among the workshop lanes|each trade has its quarter|along the edge of the market, where it is busiest|approaches to the agora/;

  it('each of the thirteen declares its size and has a twin for the smaller places', () => {
    const mine = Object.entries(CULTURE_LINE_SIBLINGS).filter(([k]) => LARGE.test(k));
    expect(mine.length).toBe(13);
    for (const [, [own, twin]] of mine) {
      expect(own.needs.some((a) => /^tier: ≥ (village|town)$/.test(a)), own.text).toBe(true);
      expect(twin.twinOf).toBe(own.text);
      expect(twin.needs.length === 1 && /^tier: ≤ (hamlet|village)$/.test(twin.needs[0]), twin.text).toBe(true);
      expect(LARGE.test(twin.text), twin.text).toBe(false);
    }
  });

  /** LARGE's literals, one by one (a plain-literal alternation: exactly equivalent) */
  const LARGE_WORDS = LARGE.source.split('|');
  /** seed -> [a phrase its own detail prints, a phrase its own arrival prints, or null: COMPUTED, `arrivalLineIn`] (the liveness anchors) */
  const PRINTS = /** @type {Record<string, [string, string | null]>} */ ({
    'rww-thorp-under_siege-1': ['fenced garden plots', 'Nets hang drying on poles'],
    // RE-KEYED BY IDENTITY 2026-11-20 (L2): was 'Barrels of salt fish stand stacked by the water'; the sense draw moved to an appended line
    'rww-hamlet-succession_void-1': ['planted courts', null],
    'rpf-thorp-occupied-0': ['deep eaves shade the open ground', 'notices are posted in two languages'],
    // RE-KEYED BY IDENTITY 2026-11-20 (L2): was 'Porters bent under loaded frames'; the people draw moved to an appended line
    'rw3-thorp-famine-1': ['a raised path and a water channel', null],
    'rr2s-village-calm-port-22': ['planted courts', 'planted courts'],
  });
  // GUARDS: the readers' small towns that printed a larger place's detail at the base
  for (const seed of ['rww-thorp-under_siege-1', 'rww-hamlet-succession_void-1', 'rpf-thorp-occupied-0', 'rw3-thorp-famine-1', 'rr2s-village-calm-port-22']) {
    it(`${seed}: its detail (record, PDF, arrival) names no larger place's ground, and it keeps one`, () => {
      const s = born(seed);
      expect(['thorp', 'hamlet', 'village']).toContain(s.tier);
      if (/-(?:0|22)$/.test(seed)) expect(Object.values(CULTURE_LINE_SIBLINGS).some(([, twin]) => twin?.text === s.culturalIdentity.architecturalDetail), `premise: ${seed}: a small place's twin stands for a larger place's detail`).toBe(true);
      for (const w of LARGE_WORDS) expectAbsentWithAnchor(String(s.culturalIdentity.architecturalDetail), w, PRINTS[seed][0], `${seed} detail`);
      const arrivalAnchor = PRINTS[seed][1] ?? arrivalLineIn(s, [...PEOPLE_LINES, ...SENSE_LINES]);
      expect(arrivalAnchor, `${seed}: a line of the arrival's own pools prints`).toBeTruthy();
      for (const w of LARGE_WORDS) expectAbsentWithAnchor(String(s.arrivalScene), w, String(arrivalAnchor), `${seed} arrival`);
      expect(String(s.culturalIdentity.architecturalDetail).length).toBeGreaterThan(0);
    }, 60_000);
  }
});

describe('W2-FIX-DATA-HISTORY item B: the culture\'s foodways sentence only where the place\'s own table makes it true', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  const foodways = (/** @type {any} */ s) => String(s.economicState?.foodSecurity?.foodRecord?.foodwaysLine || '');
  for (const [seed, words, why, anchor] of /** @type {const} */ ([
    // [seed, the sentences' words (each was a plain-literal alternation), why, a phrase its own foodways line prints]
    ['rww-thorp-calm-1', ['Herding and mixed farming', 'The herds and the field grain'], 'a thorp that eats game (ww-10)', 'Meals follow the season'],
    ['rww-thorp-monster_pressure-1', ['neighborhood vendors', 'Public ovens'], 'a thorp with no market and no neighbourhoods', 'cheese and smoked meat'],
    ['rww-hamlet-succession_void-1', ['urban food supply', 'waterworks'], 'a hamlet of 31', "The table is the day's catch"],
  ])) {
    it(`${seed}: ${why} reads no such sentence, and keeps a foodways line`, () => {
      const s = born(seed);
      for (const w of words) expectAbsentWithAnchor(foodways(s), w, anchor, seed);
      expect(foodways(s).length).toBeGreaterThan(0);
    }, 60_000);
  }
  it('the herds and the grain are named in the reader\'s own source words', async () => {
    const { sourcesNamedIn } = await import('../../src/domain/foodways.js');
    expect(sourcesNamedIn('The herds and the field grain decide what is eaten in each season.').sort()).toEqual(['grain', 'livestock']);
  });
});

describe('W2-FIX-DATA-HISTORY item E: the resource events and two timeline hooks say only what the town holds', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  const village = (/** @type {string[]} */ houses, tier = 'village') => factsOf({ tier, institutions: houses.map((name) => ({ name })), config: {} });

  it('each text resolves to its twin, or is dropped, where the town makes it false', () => {
    const construction = { description: "For some years the settlement built in local quarry stone on a scale it had never tried: civic buildings and a temple. The quarry workers became a political force.", lastingEffects: ["The quarrymen's guild still has an unusual say in local affairs"], plotHooks: [] };
    const small = sizedResourceEvent(construction, village([]));
    expect(small.description).toContain('built in local quarry stone, and put up');
    // anchored: the positive above (the twin's own words) holds on the same description; the i flag keeps the regex
    expect(small.description).not.toMatch(/civic buildings|cathedral/i);
    expect(small.lastingEffects).toEqual(["The quarrymen's families still have an unusual say in local affairs"]);
    expect(sizedResourceEvent(construction, village(['Craft guilds (5-15)', 'Parish church'], 'town'))).toEqual(construction);
    expect(sizedResourceEvent(construction, village(['Craft guilds (5-15)'], 'town')).description, 'a town with no house of worship: no cathedral').toBe("For some years the settlement built in local quarry stone on a scale it had never tried, and put up its civic buildings. The quarry workers became a political force.");
    const arcane = { description: 'Magic from the ley lines that meet here changed one district of the settlement for good, and the lives of the people in it.', lastingEffects: ['The district it struck still shows the effects of the magic', 'An office to regulate magic was set up, with unusual powers here'], plotHooks: [] };
    expect(sizedResourceEvent(arcane, village([], 'thorp')).lastingEffects).toEqual(['The ground it struck still shows the effects of the magic']);
    const iron = { description: 'The settlement and a rival lord were in dispute for years over the rights to the iron here. The outcome still decides who may dig for it.', lastingEffects: ['Some of the workings were fortified during the dispute'], plotHooks: ['A rival family claims their ancestor was cheated out of the original mining contract'] };
    const noMine = sizedResourceEvent(iron, village([]));
    expect(noMine.description).toMatch(/The outcome still decides who holds them/);
    expect(noMine.lastingEffects).toEqual([]);
    expect(noMine.plotHooks).toEqual(['A rival family claims their ancestor was cheated out of the original rights to the deposits']);
    // RE-KEYED BY IDENTITY (BAR7-LINES, 2026-11-17; the culture seat's rows 137 and 138, LAW 6e, the chair's SV2): neither
    // form of the iron dispute names a lord now, so no town keeps the drawn description whole; the same claim (a town with a
    // mine keeps the mine's own words: "controls extraction", the fortified sites, the mining contract) is held on the
    // event as every town now prints it, the assertion's form kept.
    expect(sizedResourceEvent(iron, village(['Mine (shaft)']))).toEqual({ ...iron, description: 'The settlement and a rival claimant were in dispute for years over the rights to the iron here. The outcome still decides who may dig for it.' });
    expectAbsentWithAnchor(noMine.description, 'lord', 'a rival claimant', 'BAR7-LINES: no form names a lord');
  });

  it('the plague\'s healer and the wild magic\'s district declare what they presume', () => {
    const hooks = HISTORICAL_EVENTS_DATA.flatMap((e) => e.plotHooks || []).filter((h) => typeof h === 'object');
    expect(hooks).toContainEqual({ text: 'A healer who profited enormously during the plague is being asked how they stayed untouched', needs: ['healer'] });
    expect(hooks).toContainEqual({ text: 'The strangeness is spreading slowly from the district it struck, and the authorities say that it is not', needs: ['tier: ≥ town'] });
  });

  // GUARDS: the readers' towns that printed them at the base
  for (const [seed, words, anchor] of /** @type {const} */ ([
    // [seed, the words (each was a plain-literal alternation), a phrase its own history prints]
    ['rww-village-religious_conversion-19', ['Civic buildings or a cathedral', "quarrymen's guild"], 'built in local quarry stone, and put up'], // ww-90, a village of 89
    ['rw3-thorp-famine-1', ['the guilds negotiated'], 'the big farming families agreed'],
    ['rww-hamlet-succession_void-1', ['who may dig for it', 'original mining contract', 'workings were fortified', 'district it struck'], 'The outcome still decides who holds them'],
    ['rpf-village-occupied-59', ['A healer who profited'], 'The Plague Years'], // the past plague, whose hooks would carry the healer
  ])) {
    it(`${seed}: no history line names what the town lacks`, () => {
      const s = born(seed);
      for (const w of words) expectAbsentWithAnchor(historyText(s), w, anchor, seed);
      expect(s.history.historicalEvents.length).toBeGreaterThan(0);
    }, 60_000);
  }
});

describe('W2-FIX-DATA-HISTORY item F: the arrival and the inland fish stall say only what the town holds', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  it('the four arrival lines declare, and the inland stall names no cart and no steady price', async () => {
    const { ARRIVAL_PEOPLE, ARRIVAL_SENSES } = await import('../../src/data/arrivalProse.js');
    const { INLAND_DESCRIPTIONS } = await import('../../src/data/inlandDescriptions.js');
    const decl = (/** @type {any} */ row) => ({ needs: row.needs || [], excludes: row.excludes || [] });
    const said = (/** @type {any[]} */ pool, /** @type {string} */ start) => pool.find((r) => typeof r === 'object' && String(r.text('X')).startsWith(start));
    expect(decl(said(ARRIVAL_PEOPLE.east_asian, 'Each lane seems'))).toEqual({ needs: ['tier: ≥ town'], excludes: [] });
    expect(decl(said(ARRIVAL_PEOPLE.east_asian, 'A merchant is given tea first'))).toEqual({ needs: ['market'], excludes: [] });
    expect(decl(said(ARRIVAL_PEOPLE.arabic, 'A merchant swears'))).toEqual({ needs: ['market'], excludes: [] });
    const timber = ARRIVAL_SENSES.find((/** @type {any} */ s) => s.key === 'timber');
    // BAR4-SCENES-2 (2026-11-16, re-keyed by identity): BAR4-SCENES 187c46f61 (kind A1, REVIEW-BAR-4 C45961) adds a timber need (no
    // stacks of planks without wood; its twin prints where none reaches the sawmill), spelled `timber reaches the saws` since the
    // namesake's one home (the chair's ruling of 12:16 UTC); this item's own arm, no cart under a siege, is unchanged.
    expect(decl(said(timber.dominant, 'Stacks of seasoning planks'))).toEqual({ needs: ['timber reaches the saws'], excludes: ['crisis: under_siege'] });
    for (const w of ['brought in by cart', 'price holds']) expectAbsentWithAnchor(INLAND_DESCRIPTIONS['village|Economy|Fish market'], w, 'salted and smoked fish');
  });
  it('rww-hamlet-succession_void-1 (ww-541): a hamlet of 31 is told of no lanes of trades', () => {
    const s = born('rww-hamlet-succession_void-1');
    // RE-KEYED BY IDENTITY 2026-11-20 (L2): the anchor was 'A clerk records every cartload that passes', the people line drawn in its
    // place; L2 APPENDED to the people pools and the draw moved, so the anchor is the people line drawn there, COMPUTED from the pools
    const drawn = arrivalLineIn(s, PEOPLE_LINES);
    expect(drawn, 'a people line is drawn in its place').toBeTruthy();
    expectAbsentWithAnchor(String(s.arrivalScene), 'Each lane seems to keep to its own trade', String(drawn)); // the people line drawn in its place
    expect(String(s.arrivalScene)).toMatch(/\S/);
  }, 60_000);
});

describe('W2-FIX-DATA-HISTORY item G: the succession, the shortage, the purge and the pilgrimage say what the town holds', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  it('the declarations', () => {
    const rows = HISTORICAL_EVENTS_DATA.find((e) => e.type === 'succession_crisis')?.plotHooks?.filter((h) => typeof h === 'object') || [];
    // set to the new truth 2026-12-25 (it stood so before the pass over every sentence): the ailing ruler is no occupier's officer either
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) expect(r.excludes).toEqual(['ruler: council', 'ruler: elder', 'ruler: occupier', 'crisis: succession_void']);
    expect(HISTORY_TEMPLATE_RECORD_DECLARATIONS.infiltration_fear).toEqual({ excludes: ['crisis: infiltrated'], timeline: false });
    expect(HISTORY_TEMPLATE_RECORD_DECLARATIONS.pilgrimage_surge).toEqual({ needs: ['institution: temple'], timeline: false });
    expectAbsentWithAnchor(JSON.stringify(HISTORICAL_EVENTS_DATA), 'A warehouse full of the scarce goods', 'A store of the scarce goods is being kept off the market on purpose');
  });
  for (const [seed, words, anchor] of /** @type {const} */ ([
    // [seed, the words (each was a plain-literal alternation), a phrase its own current tensions print]
    // RE-KEYED 2026-12-25 (the towns had moved before the pass over every sentence): rww-hamlet-calm-6 -> -125, the lowest ruled by an Elder Council that holds the succession quarrel
    ['rww-hamlet-calm-125', ['The ailing ruler wants a final errand', 'Someone who hopes to lead next wants an errand'], 'People are arguing about who will lead next'], // pf-160's case: an Elder Council, and the succession quarrel whose hooks would carry it
    ['rww-village-under_siege-4', ['A warehouse full of the scarce goods'], 'A store of the scarce goods is being kept off the market on purpose'], // ww-1230: no warehouse
    ['rww-metropolis-infiltrated-1', ['of enemy agents in the settlement', 'enemy agents within the settlement'], 'A dispute with a partner settlement over the terms of trade'], // ww-1261: nobody there knows
  ])) {
    it(`${seed}: no such line, and the town keeps a tension`, () => {
      const s = born(seed);
      if (seed === 'rww-hamlet-calm-125') expect(s.powerStructure.government, 'premise: rww-hamlet-calm-125: ruled by a council').toBe('Elder Council');
      // the current tensions (the infiltration's past Purge may stand on the timeline: a town may have hunted agents before)
      for (const w of words) expectAbsentWithAnchor(JSON.stringify(s.history.currentTensions), w, anchor, seed);
      expect(s.history.currentTensions.length).toBeGreaterThan(0);
    }, 60_000);
  }
});
