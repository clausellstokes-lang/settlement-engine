/**
 * Sheet 10, rows 1139 to 1153: the Outlook's stored lines are turned where they are printed, by one reader. Each kind of
 * line from an OLD record (the stored words, letter for letter) and from NEW ones (towns forged now, which store the same
 * words and are read by the same reader).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { choiceShown, fixesShown, outlookItemShown } from '../../src/domain/display/outlookShown.js';
import { outlookOf } from '../../src/components/new/tabs/viabilityView.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const line = (title, description, extra = {}) => outlookItemShown({ title, description, ...extra });

describe('an old record, one case for each kind of line', () => {
  it('names, lines and impacts', () => {
    expect(line('Uncovered Local Food Deficit', 'Settlement cannot cover ~466 lbs of food per day (62% of needs) and has no dependable trade route.', { impact: 'x' }))
      .toMatchObject({ title: 'Food shortfall', description: 'The settlement is short of about 466 lbs of food a day, 62% of its need, and has no dependable trade route.', impact: undefined });
    expect(line('Agricultural Surplus', 'Settlement produces 60% more food than needed.'))
      .toMatchObject({ title: 'Food to spare', description: 'The settlement grows 60% more food than it needs.', impact: 'it could sell the rest.' });
    expect(line('No Grain Storage Facility', 'Settlement of 1,240 lacks a granary. Cannot buffer harvests or maintain strategic food reserves.').description)
      .toBe('1,240 people live here, and there is no granary.');
    expect(line('No Milling Facility', 'Settlement of 1240 people processes grain without a mill.').description).toBe('1,240 people live here, and there is no mill.');
    expect(line('Crisis Cutting the Food Supply', 'As stored.', { priorityNote: 'The crisis is cutting into the food supply now.' }))
      .toMatchObject({ title: 'Crisis cutting the food supply', description: 'As stored.', priorityNote: undefined });
    expect(line('Isolated: Stockpile Dependency', '12 institutions operating on stockpiles only (isolated trade): A, B.').description)
      .toBe('These 12 institutions live on what they have in store: A, B.');
    expect(line('Isolated: Stockpile Dependency', '1 institution supplied only irregularly over a poor road (isolated trade): A.').description)
      .toBe('This institution is supplied only now and then, over a poor road: A.');
    expect(line('Siege: Supply Chain Disruption', '12 institutions critically impaired by siege: A, B.').description)
      .toBe('The siege has cut off these 12 institutions\u2019 supplies: A, B.');
    expect(line('No Trade Infrastructure', 'Population of 3,100 without any markets or trade institutions.'))
      .toMatchObject({ title: 'No market', description: '3,100 people live here, and there is no market.', impact: 'so many cannot live without trade.' });
    expect(line('Insufficient Craft Industries', 'Population of 3,100 with only 0 craft institutions. Stored sentence.', { impact: 'Craft economy depends on trade imports.' }))
      .toMatchObject({ description: '3,100 people live here, and there is no guild or workshop. Stored sentence.', impact: 'its crafts live on what trade brings in.' });
    expect(line('Locally Sustained Isolation', 'Town remains viable through local foodshed, hinterland, reserves, seasonal access.').description)
      .toBe('The town lives on what it grows, the country around it, its stores and the tracks in a good season.');
    expect(line('Set on Arms Without Defences', 'The town is set on arms, but it has no walls, garrison, or barracks.').description)
      .toBe('The town is set on arms, but it has no walls, garrison or barracks.');
    expect(line('Strong Magic: Informal Practice', 'Magic runs strong here, but a village is too small for formal arcane houses. Practice is local, itinerant, or domestic rather than institutional.').description)
      .toBe('A village is too small for an arcane house.'); // round 1, magic: a village's healer lives by healing spells, so nothing is said of who lives by magic; round 3, copies: nor that magic is strong, for the note answers what was wished for
    expect(line('Banking Without Economic Focus', 'As stored.', { impact: 'Its banks find little business to do.' }))
      .toMatchObject({ title: 'Banks without trade', description: 'As stored.', impact: 'its banks find little to do.' });
    expect(line('A Title Nobody Listed', 'As stored.')).toMatchObject({ title: 'A title nobody listed', description: 'As stored.' });
  });

  it('the fixes', () => {
    expect(fixesShown(['Add craft guilds: smiths, weavers, tanners, etc.', 'Add craft guilds', 'Add Traveling hedge wizard', 'Protect the support paths that make isolation viable', "Add Market Square, Merchants' Quarter, or Trade Guild"]))
      .toEqual(['Add craft guilds, such as smiths, weavers and tanners', 'Add craft guilds', 'Add a travelling hedge wizard', 'Add a market']);
  });

  it('the choices', () => {
    const said = (row) => { const r = choiceShown(row); return `${r.institution}: ${r.reason}`; };
    const kept = ' The institution was explicitly authored or required by the player, so the generator preserves this as an intentional premise.';
    expect(said({ type: 'isolation_violation', institution: 'City Settlement', reason: "City has only 58/70 isolation-support capacity. Local food, reserves, seasonal access, patronage, and any functional magical transit do not cover the settlement's needs." }))
      .toBe('Isolated city: It has no dependable trade route, and its food, stores and patrons do not cover what it needs.');
    expect(said({ type: 'out_of_tier', institution: 'Citadel', reason: 'Citadel is a city-tier institution in a village settlement. This is a deliberate override. The settlement has infrastructure beyond its normal scale.' }))
      .toBe('Citadel: Usually found in a city; here it stands in a village.');
    expect(said({ type: 'tier_violation', institution: 'Bank', reason: `Bank is found only in a town or larger; this is a village. Why.${kept}` }))
      .toBe('Bank: Usually found in a town or larger; here it stands in a village.');
    expect(said({ type: 'exclusivity_conflict', institution: 'A + B', reason: 'x' })).toBe('A and B: A settlement usually has only one of the two.');
    expect(said({ type: 'exclusivity_violation', institution: 'Mayor and council / Royal seat', conflicting: ['Mayor and council', 'Royal seat'], reason: 'x' }))
      .toBe('Mayor and council, Royal seat: A settlement usually has only one of these governments. Both stand here by choice.');
    expect(said({ type: 'exclusion_violation', institution: 'Abbey', reason: `Abbey cannot coexist with Thieves' den.${kept}` }))
      .toBe("Abbey: It does not usually stand beside Thieves' den. It stands here by choice.");
    expect(said({ type: 'context_warning', institution: 'Teleportation circle', reason: `No magic is practised here: Teleportation circle has no local craft.${kept}` }))
      .toBe('Teleportation circle: Nobody here practises magic, so it has no one to work it.');
    expect(said({ type: 'anything_else', institution: 'Well', reason: `Stored.${kept}` })).toBe('Well: Stored. It stands here by choice.');
  });
});

describe('new records, forged now', () => {
  const towns = [];
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    for (const tier of ['hamlet', 'village', 'town', 'city']) {
      for (let i = 0; i < 12; i += 1) {
        towns.push(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, tradeRouteAccess: i % 2 ? 'isolated' : 'road', selectedStressesRandom: true, _randomizePriorities: true }), null, { seed: `sheet10-${tier}-${i}`, customContent: {} }));
      }
    }
  }, 600000);

  it('no stored report word reaches the page', () => {
    const printed = towns.flatMap((s) => {
      const o = outlookOf(s, s.economicViability, false);
      return [...o.criticalIssues, ...o.otherIssues, ...o.filteredWarnings, ...o.stressConsequences, ...o.byDesignIssues]
        .map((i) => [i.title, i.institution, i.description, i.reason, i.impact, ...(i.suggestedFixes || [])].filter(Boolean).join(' '));
    });
    expect(printed.length, 'anti-vacuity: lines were read').toBeGreaterThan(20);
    expect(printed.filter((t) => /cannot cover ~|stockpiles only|lacks a granary|without a mill|Economy cannot support|Lacks diversity|remains viable through|Foodshed|foodshed|authored or required|deliberate override/.test(t))).toEqual([]);
  }, 600000);
});
