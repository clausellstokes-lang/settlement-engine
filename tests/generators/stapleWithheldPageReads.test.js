/**
 * WHAT THE PAGE READS OF A WITHHELD HOUSE, CURED KIND BY KIND (STAPLE BUILD 8, unit 5; N-33 point 2, N-26 point 2 (g)).
 * The births are named by `docs/chair/2026-12-11/eighteenth/staple-build/U7-PAGE-READS-MEASURE.md`.
 *
 * K1 (N-33 point 2 (b)): THE TOWN'S MILL WARNING AND ITS FIX DO NOT COME WHERE THE STAPLE WITHHOLDS THE MILL. Over the
 * 1,245 nine towns printed "No Milling Facility" with "Add Mill (water-powered or windmill) or Mills (2-5)", each a town
 * whose staple withheld its mill row; a town that drew no mill at all still hears it. Red on `36259b3661`.
 *
 * K2 (N-33 point 2 (c)): THE RIVER'S SUGGESTION DOES NOT COME WHERE THE WITHHELD ROW ANSWERED IT. Over the 1,245, 32
 * river places were told "A river settlement should exploit its water access: mills, docks, or fishmongers." with a
 * "Mill" suggested, each where the row the staple withheld had answered it; the suggestion reads the roster as drawn. A
 * river place that drew no mill, no docks and no fishmongers is still told. Red on `d13c07760`.
 *
 * K7 (N-33 point 2 (g)): NO STORED LIST OF A CHAIN'S OR A RESOURCE'S HOUSES NAMES A WITHHELD HOUSE. Over the 1,245 the
 * grain chain listed "Mill" (a sawmill read as its processor) in 13 births and the resource record listed "Mill",
 * "Access to external mill" or "Bakers (5-15)" in 9, each where the staple withheld that house; the chain's line in the
 * trace named it too. A house a live row bears by name stays listed, and a sawmill or a fulling mill is no grain mill.
 * Red on `62d7184e1`.
 *
 * K9 (N-33 point 2 (i)): THE FOOD RECORD'S SOURCES STAY AS DRAWN, AND THE PRINTED FOODWAYS SENTENCE IS COMPOSED FROM THE
 * SOURCES LESS THE WITHHELD ROWS'. One birth of the 1,245, `r2s-wartime-city-3`: its record's sources are the fish and
 * the mill (the withheld mill's own source), and it printed "The table is fish from the local waters, with flour from
 * the mill beside it." Red on `5ce31a4fb`.
 *
 * K3 (N-41 point 3 (b), STAPLE BUILD 9): A PLACE THAT LIVES ON A GRAIN IT WORKS AT HOME KEEPS THE GRAIN'S CHAIN, WORKED
 * AT HOME, where every house the chain names is withheld: houses none, no toll note, exportable as authored, the outputs
 * as drawn. `r2r-hamlet-40` (maize, its external mill withheld) lost the chain. Red on `f3d46d56e`.
 *
 * K4 (N-41 point 3 (b), ruled by N-50 point 2, STAPLE BUILD 10): AN OUTPUT WHOSE WORKING HOUSE IS A WITHHELD ROW LEAVES A
 * CHAIN'S OUTPUTS, where no standing house of the town works it (the guard beside the outputs' filter, handed the rows
 * as K3's gate is). "Baked goods" left the grain and food processing chains in 20 births whose Bakers are withheld; the
 * river mills' chain of `r2s-wartime-city-3` stands by its sawmill and its grain mill's "Flour and meal" leaves (N-41
 * point 3 (c), the same guard). Red on `e4ae3ee05`.
 *
 * K5 (N-41 point 3 (d), STAPLE BUILD 10): IN A PLACE THAT LIVES ON A GRAIN IT WORKS AT HOME, THE GRAIN'S NEED AND THE
 * VIABILITY'S DEPENDENCY STAND where the withheld mill read them (the rows handed as K3's are): the need's reason is the
 * terrain's own line, and the dependency stands as written. In a place that lives on a substitute both stay gone (the
 * cut's own). `r2s-succession_void-town-1` and `r2r-town-41` lost them. Red on `5e71be46a`.
 *
 * K6 (N-41 point 3 (e), STAPLE BUILD 10): A PLACE THAT LIVES ON A SUBSTITUTE READS ITS OWN STAPLE WORKED AS IT READ: the
 * count of a chain's supporters reads the roster as drawn for the chain of the place's own substitute staple, and the
 * roster as it stands for every other (the fish beside herds keeps its move, the truer reading). 29 births (livestock 27,
 * fish 2) read their own staple partly worked. Red on `8ae6e6626`.
 *
 * K8 (N-41 point 3 (f), its reach ruled by N-73 point 5, STAPLE BUILD 11): THE MILLER'S FLOUR SECRET TAKES A TWIN WHERE
 * THE ROSTER HOLDS NO HOUSE OF THE BAKERS' TRADE: the secret keeps its slot and prints the twin's stakes, text only, the
 * draw unmoved. 92 births of the 1,245 printed the bakers where the town holds none: 7 whose staple withheld the Bakers
 * (`r2r-city-42` among them) and 85 that never drew them (`r2r-village-4` among them). Red on `baa8eed3a`.
 */
// RE-KEYED 2026-12-23 (RUN 16; the forge's figures set for the opening): the lowest seed of the same family that shows the case: r2r-hamlet-40 -> 152 (maize, its external mill withheld, the grain chain exports; with K7's cut off its resource record lists the withheld mill), r2s-indebted-city-0 -> 25 (its Bakers withheld beside a food processing chain), r2r-village-4 -> 6 (a miller with the flour secret, no bakers); the plan read at seven times its length, to reach them
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { censusPlan, configOf } from '../components/pageCensusWalk.shared.mjs';
import { deriveFoodBalanceAnalysis } from '../../src/generators/economy/foodBalance.js';
import { checkStructuralValidity } from '../../src/generators/structuralValidator.js';
import * as stapleOf from '../../src/generators/stapleOf.js';
import { worksStapleOf } from '../../src/data/institutionalCatalog.js';
import { computeActiveChains } from '../../src/generators/computeActiveChains.js';
import { foodwaysLineOf, sourcesNamedIn } from '../../src/domain/foodways.js';
import { goldenCorpus, keyOf } from '../helpers/goldenMasterCorpus.js';
import { settleTitleLines } from '../../src/generators/people/poolMap.js';
import { TITLE_SECRETS } from '../../src/data/people/titleSecretsPresentations.js';

const plan = new Map(censusPlan('r2', 18).map((row) => [row.seed, row]));
const birth = (seed) => generateSettlementPipeline(configOf(plan.get(seed), DEFAULT_CONFIG, birthConfig), null, { seed, customContent: {} });
const withheldIds = (s) => (s.simulationTrace || [])
  .filter((t) => t.result === 'withheld' && String(t.causes?.[0]?.source || '').startsWith('staple.'))
  .map((t) => t.targetId);
const MILL_WARNING = 'No Milling Facility';
const MILL_FIX = 'Add Mill (water-powered or windmill) or Mills (2-5)';

beforeAll(async () => { await loadGenerationLawPayloads(); });

describe('K1: the town\'s mill warning does not come where the staple withholds the mill', () => {
  it.each(['r2r-town-36', 'r2r-town-41', 'r2s-succession_void-town-1'])('%s', (seed) => {
    const s = birth(seed);
    expect(withheldIds(s)).toContain('institution.mills_2_5');
    const warnings = s.economicViability?.warnings || [];
    expect(Array.isArray(s.economicViability?.warnings), 'the town stores its warnings').toBe(true);
    expect(warnings.map((w) => w.title)).not.toContain(MILL_WARNING); // anchored: the stored warnings are read just above; the reader's own control prints MILL_WARNING below
    expect(warnings.flatMap((w) => w.suggestedFixes || [])).not.toContain(MILL_FIX); // anchored: the same stored warnings, read just above
  }, 60_000);
  it('a town that drew no mill still hears it; a town whose staple withheld its mill does not (a made roster)', () => {
    const titles = (withheld) => deriveFoodBalanceAnalysis(440, null, [{ name: 'Tavern' }], { tier: 'town' }, null, withheld)
      .warnings.map((w) => w.title);
    expect(titles([])).toContain(MILL_WARNING);
    expect(titles([{ name: 'Mills (2-5)', source: 'required' }])).not.toContain(MILL_WARNING); // anchored: the same reader prints MILL_WARNING on the line above
  });
});

const RIVER_REASON = 'A river settlement should exploit its water access: mills, docks, or fishmongers.';

describe('K2: the river\'s suggestion does not come where the withheld row answered it', () => {
  it.each(['r2r-thorp-0', 'r2r-thorp-3', 'r2r-thorp-22'])('%s', (seed) => {
    const s = birth(seed);
    expect(withheldIds(s).some((id) => id.includes('mill'))).toBe(true);
    expect(Array.isArray(s.structuralSuggestions), 'the town stores its suggestions').toBe(true);
    expect((s.structuralSuggestions || []).map((x) => x.reason)).not.toContain(RIVER_REASON); // anchored: the stored suggestions are read just above; the reader's own control prints RIVER_REASON below
  }, 60_000);
  it('a river place that drew no mill is still told; one whose staple withheld its mill is not (a made roster)', () => {
    const reasons = (withheld) => checkStructuralValidity([{ name: 'Tavern' }], { tier: 'thorp', tradeRouteAccess: 'river' }, withheld)
      .suggestions.map((x) => x.reason);
    expect(reasons([])).toContain(RIVER_REASON);
    expect(reasons([{ name: 'Access to external mill', source: 'required' }])).not.toContain(RIVER_REASON); // anchored: the same reader prints RIVER_REASON on the line above
  });
});

const GRAIN_MILLS = ['Mill', 'Mills (2-5)', 'Access to external mill'];
const storedHouseLists = (s) => [
  ...(s.economicState?.activeChains || []).map((c) => [`chain ${c.chainId}`, c.processingInstitutions || []]),
  ...(s.resourceAnalysis?.resourceChains || []).map((c) => [`resource ${c.chainKey}`, c.processingInstitutions || []]),
  ...['fullyExploited', 'partiallyExploited', 'unexploited'].flatMap((k) => (s.resourceAnalysis?.exploitation?.[k] || [])
    .map((c) => [`${k} ${c.chainKey}`, c.processingInstitutions || []])),
];
const namingWithheld = (s) => {
  const live = new Set(s.institutions.map((i) => i.name)); const ids = withheldIds(s);
  const named = [...(ids.some((id) => id.includes('mill')) ? GRAIN_MILLS : []), ...(ids.includes('institution.bakers_5_15') ? ['Bakers (5-15)'] : [])];
  const lists = storedHouseLists(s).flatMap(([where, names]) => names.filter((n) => named.includes(n) && !live.has(n)).map((n) => `${where}: ${n}`));
  const trace = (s.simulationTrace || []).flatMap((t) => (t.causes || []).map((c) => String(c.source)))
    .filter((src) => src.startsWith('processor.') && named.includes(src.slice('processor.'.length)) && !live.has(src.slice('processor.'.length)));
  return [...lists, ...trace.map((src) => `trace ${src}`)];
};

describe('K7: no stored list of a chain\'s or a resource\'s houses names a withheld house', () => {
  it.each([
    ['r2r-metropolis-6', 'chain grain'],
    ['r2r-hamlet-152', 'resource grain'],
    ['r2r-city-42', 'resource grain'],
  ])('%s (%s)', (seed) => {
    const s = birth(seed);
    expect(withheldIds(s).length).toBeGreaterThan(0);
    expect(namingWithheld(s)).toEqual([]);
  }, 60_000);
  it('a house a live row bears stays listed; a sawmill and a fulling mill are no grain mill (a made list)', () => {
    expect(stapleOf.housesNotWithheld?.(['Mill', 'Mills (2-5)', 'Access to external mill', 'Sawmill', 'Fulling mill', 'Bakers (5-15)'],
      [{ name: 'Mills (2-5)' }], [{ name: 'Mill' }], worksStapleOf)).toEqual(['Mill', 'Sawmill', 'Fulling mill', 'Bakers (5-15)']);
    expect(stapleOf.housesNotWithheld?.(['Mill', 'Bakers (5-15)'], [{ name: 'Bakers (5-15)' }], [], worksStapleOf)).toEqual(['Mill']);
    expect(stapleOf.housesNotWithheld?.(['Mill'], [], [], worksStapleOf)).toEqual(['Mill']);
  });
});

describe('K9: the foodways sentence is composed from the sources less the withheld rows\'', () => {
  it('r2s-wartime-city-3: the sources as drawn, the sentence and the identity\'s line of the fish alone', () => {
    const s = birth('r2s-wartime-city-3');
    expect(withheldIds(s)).toContain('institution.mills_2_5');
    const record = s.economicState.foodSecurity.foodRecord;
    expect(record.foodSources).toEqual(['fish']); // RE-AIMED 2026-12-25: was fish and mill; without grain a withheld mill is no source (197d80e2f6)
    expect(sourcesNamedIn(record.foodwaysLine)).toEqual(['fish']);
    expect(sourcesNamedIn(foodwaysLineOf(s))).toEqual(['fish']);
    expect(sourcesNamedIn(s.culturalIdentity?.foodways || ''), 'the stored foodways names the fish').toContain('fish');
    expect(sourcesNamedIn(s.culturalIdentity?.foodways || '')).not.toContain('mill'); // anchored: the same line names fish on the line above
  }, 60_000);
  it('r2s-wartime-city-68: beside grain the sources stay as drawn, the withheld mill\'s too, and no sentence names it', () => {
    const s = birth('r2s-wartime-city-68');
    expect(withheldIds(s)).toContain('institution.mills_2_5');
    expect(s.economicState.foodSecurity.foodRecord.foodSources).toEqual(['grain', 'fish', 'mill']);
    for (const line of [s.economicState.foodSecurity.foodRecord.foodwaysLine, foodwaysLineOf(s), s.culturalIdentity?.foodways || '']) {
      expect(sourcesNamedIn(line)).toContain('fish');
      expect(sourcesNamedIn(line)).not.toContain('mill'); // anchored: the same line names fish on the line above
    }
  }, 60_000);
});

describe('K3: a place that lives on a grain it works at home keeps the grain\'s chain, worked at home', () => {
  it('r2r-hamlet-152 (maize, its external mill withheld): the chain stands with no house and no toll note', () => {
    const s = birth('r2r-hamlet-152');
    expect(withheldIds(s)).toContain('institution.access_to_external_mill');
    expect(s.economicState.foodSecurity.foodRecord.staple.need).not.toBe('substitute');
    const grain = s.economicState.activeChains.find((c) => c.chainId === 'grain');
    expect(grain).toBeDefined();
    expect(grain.processingInstitutions).toEqual([]);
    expect(grain.externalMillNote).toBeNull();
    expect(grain.exportable).toBe(true);
    expect(grain.outputs).toEqual(['Baked goods', 'Grain surplus', 'Agricultural surplus', 'Bulk food exports']);
    expect(s.economicState.primaryExports).toContain('Grain surplus');
  }, 60_000);
  it('the gate: a grain chain whose houses are all withheld stands only where the rows are handed in (a made roster)', () => {
    const grainOf = (withheld) => computeActiveChains([{ name: 'Subsistence farming' }], ['grain_fields'], 'hamlet', 'road', [], [], 50, withheld)
      .find((c) => c.chainId === 'grain');
    expect(grainOf([])).toBeUndefined();
    expect(grainOf([{ name: 'Access to external mill' }])?.processingInstitutions).toEqual([]);
    expect(grainOf([{ name: 'Bakers (5-15)' }])).toBeUndefined();
  });
});

describe('K4: an output whose working house is a withheld row leaves a chain\'s outputs', () => {
  it.each(['r2r-city-42', 'r2s-indebted-city-25'])('%s: its Bakers withheld, no chain lists "Baked goods"', (seed) => {
    const s = birth(seed);
    expect(withheldIds(s)).toContain('institution.bakers_5_15');
    const listing = s.economicState.activeChains.filter((c) => (c.outputs || []).includes('Baked goods')).map((c) => c.chainId);
    expect(listing).toEqual([]);
    expect(s.economicState.activeChains.find((c) => c.chainId === 'food_processing')?.outputs).toEqual(['Preserved foods']);
  }, 60_000);
  it('r2s-wartime-city-3: the river mills\' chain stands by its sawmill and the grain mill\'s flour leaves it', () => {
    const s = birth('r2s-wartime-city-3');
    expect(withheldIds(s)).toContain('institution.mills_2_5');
    const river = s.economicState.activeChains.find((c) => c.chainId === 'river_milling');
    expect(river?.processingInstitutions).toEqual(['Sawmill']);
    expect(river?.outputs).toEqual(['Milled lumber', 'Fulled cloth']);
  }, 60_000);
  it('the guard: the good goes only where its house is withheld and no standing house works it (a made roster)', () => {
    const outputsOf = (roster, withheld) => computeActiveChains(roster, ['grain_fields'], 'village', 'road', [], [], 50, withheld)
      .find((c) => c.chainId === 'food_processing')?.outputs;
    const butchers = [{ name: 'Butchers (3-8)' }];
    expect(outputsOf(butchers, [])).toEqual(['Baked goods', 'Preserved foods']);
    expect(outputsOf(butchers, [{ name: 'Mills (2-5)' }])).toEqual(['Baked goods', 'Preserved foods']);
    expect(outputsOf(butchers, [{ name: 'Bakers (5-15)' }])).toEqual(['Preserved foods']);
    expect(outputsOf([...butchers, { name: 'Bakers (5-15)' }], [{ name: 'Bakers (5-15)' }])).toEqual(['Baked goods', 'Preserved foods']);
  });
});

describe('K5: the grain\'s need and the viability\'s dependency stand in a place that works its grain at home', () => {
  const depTitles = (s) => (s.economicViability?.dependencies || []).map((d) => d.title);
  it('r2s-succession_void-town-1 (maize, its mill withheld): the need stands with the terrain\'s own line; the dependency stands', () => {
    const s = birth('r2s-succession_void-town-1');
    expect(withheldIds(s)).toContain('institution.mills_2_5');
    expect(s.resourceAnalysis.imports.critical).toContain('grain');
    expect(s.resourceAnalysis.imports.reasons.grain).toBe('Mountain terrain cannot produce this locally');
    expect(depTitles(s)).toContain('Imports Bulk grain and flour');
  }, 60_000);
  it('r2r-town-41 (maize, its mill withheld): "Imports grain" stands as written', () => {
    const s = birth('r2r-town-41');
    expect(withheldIds(s)).toContain('institution.mills_2_5');
    const dep = (s.economicViability?.dependencies || []).find((d) => d.title === 'Imports grain');
    expect(dep?.description).toBe('Settlement must import grain to support local industries.');
  }, 60_000);
  it('r2r-village-2 (it lives on fish, its mill withheld): neither comes back', () => {
    const s = birth('r2r-village-2');
    expect(s.economicState.foodSecurity.foodRecord.staple.need).toBe('substitute');
    expect(withheldIds(s).some((id) => id.includes('mill'))).toBe(true);
    expect(depTitles(s).filter((t) => /grain/i.test(t))).toEqual([]);
    expect(typeof s.resourceAnalysis.imports.reasons, 'the town stores its import reasons').toBe('object');
    expect(String(s.resourceAnalysis.imports.reasons.grain || '')).not.toMatch(/Required by/); // anchored: the stored import reasons are read on the line above
  }, 60_000);
});

describe('K6: a place that lives on a substitute reads its own staple worked as it read', () => {
  const stage = (s, key) => ['fullyExploited', 'partiallyExploited', 'unexploited']
    .find((k) => (s.resourceAnalysis.exploitation[k] || []).some((c) => c.chainKey === key));
  it.each([['r2r-thorp-37', 'livestock'], ['r2r-thorp-24', 'fish']])('%s (it lives on %s): its own staple reads fully worked', (seed, key) => {
    const s = birth(seed);
    expect(s.economicState.foodSecurity.foodRecord.staple).toMatchObject({ need: 'substitute', substitute: key });
    expect(withheldIds(s).length).toBeGreaterThan(0);
    expect(stage(s, key)).toBe('fullyExploited');
  }, 60_000);
  it('a riverside thorp that lives on its herds: the herds read fully worked, the fish beside them keeps its move', () => {
    const { _seed: grain, ...cfg } = goldenCorpus().find((g) => keyOf(g) === 'thorp|germanic|riverside|river|civilized|golden-master-v3');
    const s = generateSettlementPipeline(cfg, null, { seed: grain, customContent: {} });
    expect(s.economicState.foodSecurity.foodRecord.staple.substitute).toBe('livestock');
    expect(stage(s, 'livestock')).toBe('fullyExploited');
    expect(stage(s, 'fish')).toBe('partiallyExploited');
  }, 60_000);
});

describe('K8: the miller\'s flour secret takes its twin where the roster holds no house of the bakers\' trade', () => {
  const FLOUR = 'Mixes ground chalk and bean meal into the flour in the lean months to make it go further';
  const OWN = 'The bakers would turn on the miller, and so would anyone who has eaten the bread';
  const TWIN = 'Every household that buys the flour would turn on the miller';
  const BAKERS = /\bbak(?:er|ers|ery|eries|ehouse)\b/i;
  const millerOf = (s) => (s.npcs || []).filter((n) => n.secret?.what === FLOUR);
  it.each([
    ['r2r-city-42', 'its staple withheld the Bakers', TWIN],
    ['r2r-village-6', 'it never drew Bakers', TWIN],
    ['r2r-town-24', 'its Bakers stand', OWN],
  ])('%s (%s): the secret keeps its slot; the stakes as the roster reads', (seed, _why, stakes) => {
    const s = birth(seed);
    expect((s.institutions || []).some((i) => BAKERS.test(i.name))).toBe(stakes === OWN);
    const faces = millerOf(s);
    expect(faces).toHaveLength(1);
    expect(faces[0].secret).toEqual({ what: FLOUR, stakes });
  }, 60_000);
  it('the settle step on a made card: the twin where no bakery stands, its own where one does; the other secrets untouched', () => {
    const town = (bakery) => ({ facts: /** @type {any} */ ({ hasInstitution: (k) => (k === 'bakery' ? bakery : false) }), boundaries: {}, held: null });
    expect(settleTitleLines({ secret: { what: FLOUR, stakes: OWN } }, 'the miller', town(false)).secret).toEqual({ what: FLOUR, stakes: TWIN });
    expect(settleTitleLines({ secret: { what: FLOUR, stakes: OWN } }, 'the miller', town(true)).secret).toEqual({ what: FLOUR, stakes: OWN });
    for (const row of TITLE_SECRETS['the miller'].filter((r) => r.secret !== FLOUR)) {
      expect(settleTitleLines({ secret: { what: row.secret, stakes: row.stakes } }, 'the miller', town(false)).secret).toEqual({ what: row.secret, stakes: row.stakes });
    }
  });
});
