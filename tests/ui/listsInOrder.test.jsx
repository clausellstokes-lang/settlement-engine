/** @vitest-environment jsdom */
/**
 * listsInOrder.test.jsx: THE LISTS OF A SETTLEMENT'S PAGE IN THE ORDER THEY PRINT (LISTS 2; the owner, 02:25 UTC on
 * 2026-12-22: "make sure where appropriate all default lists are grouped where appropriate, those groups are alphabetically
 * sorted where appropriate, and the objects in those groups, where appropriate are also alphabetically sorted"). One case a
 * part: a record whose lists stand in another order is drawn, and the printed names are read in the order printed. The
 * record handed in is frozen, so a sort of the record itself throws.
 */
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import React from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { useStore } from '../../src/store/index.js';
import { compareNames } from '../../src/design/organic/lookOrder.js';
import NPCsTab from '../../src/components/new/tabs/NPCsTab.jsx';
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { ServicesTab } from '../../src/components/new/tabs/ServicesTab.jsx';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { ResourcesTab } from '../../src/components/new/tabs/ResourcesTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import MagicTab from '../../src/components/new/tabs/MagicTab.jsx';
import { CrisisSection, castRosterOf } from '../../src/components/new/tabs/CrisisTab.jsx';
import { flowFiltersOf } from '../../src/components/new/tabs/economicsView.js';
import { chipDirection } from '../../src/components/new/tabs/powerView.js';
import { outlookOf } from '../../src/components/new/tabs/viabilityView.js';
import { anchorFactsOf } from '../../src/components/new/tabs/dailyLifeView.js';
import { conditionsSentence } from '../../src/domain/display/conditionWords.js';
import { traditionsInOrder } from '../../src/components/new/tabs/traditionsView.js';
import { timelineOf } from '../../src/components/new/tabs/historyView.js';
import HistoryTab from '../../src/components/new/tabs/HistoryTab.jsx';
import DMCompassTab from '../../src/components/new/tabs/DMCompassTab.jsx';
import { groupPlotHooksBySourcePage } from '../../src/domain/dossier/plotHooks.js';
import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import { RELATIONSHIP_CHOICES, RELATIONSHIP_SELECTIONS } from '../../src/domain/relationships/canonicalRelationship.js';
import RelationshipsTab from '../../src/components/new/tabs/RelationshipsTab.jsx';
import PowerConflicts from '../../src/components/new/tabs/power/PowerConflicts.jsx';

const EMPTY = { campaigns: [], savedSettlements: [] };
beforeEach(() => { act(() => { useStore.setState(EMPTY); }); });
afterEach(() => { cleanup(); });

/** The record, frozen through and through. */
const frozen = (v) => { if (v && typeof v === 'object' && !Object.isFrozen(v)) { Object.freeze(v); Object.values(v).forEach(frozen); } return v; };
const draw = (el) => render(<React.Suspense fallback={null}>{el}</React.Suspense>).container;
const words = (root, sel) => [...root.querySelectorAll(sel)].map((n) => n.textContent.replace(/\s+/g, ' ').trim());
/** The places the names stand at in the text, each found, as a list that must only rise. */
const inOrder = (text, names) => {
  const at = names.map((n) => text.indexOf(n));
  expect(names.length).toBeGreaterThan(0);
  expect(at, `${names.join(' / ')} in "${text.slice(0, 400)}"`).not.toContain(-1); // anchored: one place per name, the names found non-empty on the line above
  expect(names.map((n, i) => [at[i], n]).sort((a, b) => a[0] - b[0]).map(([, n]) => n)).toEqual(names);
};

describe('Part 6: NPCs', () => {
  test("a card's own ties, then the ties held to them, each run by kind and then by name; the people served by name alone A to Z", () => {
    const own = (kind, name, i) => ({ type: 'ally', typeName: kind, from: 'npc_a', to: `o${i}`, npc1Name: 'Ada', npc2Name: name });
    const held = (kind, name, i) => ({ type: 'ally', typeName: kind, from: `h${i}`, to: 'npc_a', npc1Name: name, npc2Name: 'Ada' });
    const town = frozen({ id: 's', name: 'Mirefield', tier: 'town',
      relationships: [own('Rival', 'Bo', 1), own('Friend', 'Zoe', 2), own('Friend', 'Cy', 3), held('Mentor', 'Tam', 1), held('Debtor', 'Uma', 2), held('Debtor', 'Lea', 3)],
      npcs: [{ id: 'npc_a', name: 'Ada', role: 'Smith', category: 'economy', goal: { short: 'To prosper' } }, { name: 'Wren' }, { name: 'Hob' }] });
    const ties = words(draw(<NPCsTab npcs={town.npcs} settlement={town} />), '[data-testid="npc-card-ties"] [data-tie-direction]');
    expect(ties.map((t) => ['Cy', 'Zoe', 'Bo', 'Lea', 'Uma', 'Tam'].find((n) => t.includes(n)))).toEqual(['Cy', 'Zoe', 'Bo', 'Lea', 'Uma', 'Tam']);
    cleanup();
    expect(words(draw(<NPCsTab npcs={town.npcs} settlement={town} publicDossier />), '.lk-people-person .lk-entry__name').filter((n) => n === 'Hob' || n === 'Wren')).toEqual(['Hob', 'Wren']);
  });
});

describe('Part 8: Institutions and Services', () => {
  const row = (name) => ({ name, institution: 'Blacksmith', desc: '' });
  const NAMES = ['Wizard work', 'Arms repair', 'Tool sharpening', 'Farm tool repair', 'Dream parlors (high magic)'];
  const town = frozen({ id: 's', name: 'Mirefield', tier: 'town', npcs: [], institutions: [{ name: 'Blacksmith', category: 'Crafts' }],
    availableServices: { equipment: NAMES.map(row) } });
  test('the services of a house, and of a category, A to Z by the name printed', () => {
    const house = words(draw(<InstitutionsTab settlement={town} />), '[data-testid="institution-services"] .lk-houses-name').map((w) => w.replace(/,$/, ''));
    expect(house).toHaveLength(NAMES.length);
    expect(house).toEqual([...house].sort(compareNames));
    cleanup();
    const bill = words(draw(<ServicesTab services={town.availableServices} settlement={town} narrativeNote={null} />), '.lk-services-entry .lk-entry__name');
    expect(bill).toHaveLength(NAMES.length);
    expect(bill).toEqual([...bill].sort(compareNames));
  });
});

describe('Part 7: Relationships', () => {
  const tie = (typeName, a, b, type = 'ally') => ({ type, typeName, npc1Name: a, npc2Name: b });
  const town = frozen({
    id: 's', name: 'Mirefield', tier: 'town', npcs: [],
    neighbourNetwork: [
      { id: 'n1', neighbourName: 'Wick', relationshipType: 'rival' }, { id: 'n2', neighbourName: 'Dulwich', relationshipType: 'rival' },
      { id: 'n3', neighbourName: 'Yarrow', relationshipType: 'allied', tradeGoods: ['Wool', 'Amber', 'Salt'],
        npcConnections: [{ primaryNPCName: 'Oren Vask', neighbourNPCName: 'Bo' }, { primaryNPCName: 'Ada Pell', neighbourNPCName: 'Cy' }] },
    ],
    interSettlementRelationships: [
      { npcName: 'Tam', partnerName: 'P1', partnerSettlement: 'Wick', relType: 'rival' }, { npcName: 'Nell', partnerName: 'P2', partnerSettlement: 'Wick', relType: 'rival' },
      { npcName: 'Zed', partnerName: 'P3', partnerSettlement: 'Yarrow', relType: 'ally' },
    ],
    relationships: [tie('Old grudge', 'Una', 'Bea', 'rival'), tie('Friendship', 'Pim', 'Zoe'), tie('Friendship', 'Pim', 'Ann'), tie('Friendship', 'Ivo', 'Lea')],
    conflicts: [
      { intensity: 'low', parties: ['Bakers', 'Smiths'] }, { intensity: 'moderate', parties: ['Weavers', 'Dyers'] },
      { intensity: 'high', parties: ['Temple', 'Watch'] }, { intensity: 'moderate', parties: ['Carters', 'Dyers'] }, { intensity: 'high', parties: ['Council', 'Watch'] },
    ],
  });
  test('each list by the kind it prints, then by name; the conflicts (on the Power page) worst first; the filters A to Z after the choice that takes all', () => {
    const c = draw(<RelationshipsTab settlement={town} />);
    const text = (sel) => words(c, sel).join(' | ');
    inOrder(text('.lk-relationships-neighbour'), ['Yarrow', 'Dulwich', 'Wick']);
    inOrder(text('.lk-relationships-neighbour'), ['Ada Pell', 'Oren Vask', 'Amber', 'Salt', 'Wool']);
    inOrder(text('.lk-relationships-contact'), ['Zed', 'Nell', 'Tam']);
    expect(words(c, '.lk-relationships-tie').map((t) => ['Ivo', 'Ann', 'Zoe', 'Una'].find((n) => t.includes(n)))).toEqual(['Ivo', 'Ann', 'Zoe', 'Una']);
    expect(words(draw(<PowerConflicts settlement={town} reader={false} />), '.lk-power-conflict').map((t) => t.match(/Council|Temple|Carters|Weavers|Bakers/)?.[0])).toEqual(['Council', 'Temple', 'Carters', 'Weavers', 'Bakers']);
    const [types, from] = [...c.querySelectorAll('.lk-relationships-filters')].map((p) => words(p, 'button, [role="button"]'));
    expect(types).toEqual(['All (4)', 'Allies (3)', 'Rivals (1)']);
    expect(from).toEqual(['All settlements', 'Dulwich', 'Mirefield', 'Wick', 'Yarrow']);
  });
});

describe('Part 9: Economics', () => {
  test('the flows: the filter words A to Z after All; the houses of a chain, its first three outputs, and the houses of a service A to Z', () => {
    const chain = { needKey: 'food_security', needLabel: 'Food', chainId: 'x', label: 'Grain', resource: null, status: 'running',
      processingInstitutions: ['Mill', 'Blacksmith', 'Granary'], outputs: ['Wool', 'Amber', 'Salt', 'Ale'] };
    const town = frozen({ id: 's', name: 'Mirefield', tier: 'town', npcs: [], institutions: ['Mill', 'Blacksmith', 'Granary'].map((name) => ({ name })),
      economicState: { activeChains: [chain, { ...chain, chainId: 'y', label: 'Passing goods', status: 'vulnerable', entrepot: true }], incomeSources: [], prosperity: 'Modest',
        institutionalServices: [{ label: 'Lodging', institutions: ['Tavern', 'Inn'], output: 'Beds' }] } });
    const c = draw(<EconomicsTab settlement={town} />);
    const filters = words(c, '.lk-ledger-filter').map((w) => w.replace(/ \(\d+\)$/, ''));
    expect(filters[0]).toBe('All');
    expect(filters.slice(1)).toEqual([...filters.slice(1)].sort(compareNames));
    expect(filters.length).toBeGreaterThan(3);
    const flows = words(c, '.lk-ledger-flow');
    const grain = flows.find((t) => t.includes('Mill'));
    inOrder(grain, ['Blacksmith', 'Granary', 'Mill']);
    inOrder(flows.find((t) => t.startsWith('Lodging')), ['Inn', 'Tavern']);
  });
  test('the filter "Transit" draws the cards that say Transit, and no other', () => {
    const chain = { needKey: 'food_security', needLabel: 'Food', resource: null, processingInstitutions: [], outputs: ['Salt'], entrepot: true };
    const chains = [{ ...chain, chainId: 'x', label: 'Goods passing through', status: 'entrepot' }, { ...chain, chainId: 'y', label: 'Salt', status: 'running' }];
    const town = { id: 's', name: 'Mirefield', tier: 'town', npcs: [], institutions: [], economicState: { activeChains: chains } };
    const shown = flowFiltersOf({ chains, town, flowFilter: 'entrepot' });
    expect(shown.filters.map((f) => f.label)).toContain('Transit (1)');
    expect(shown.filtered.map((c) => [c.label, shown.lineOf.get(c).word])).toEqual([['Goods passing through', 'Transit']]);
  });
  test('a forged town: every card prints its outputs, three at most, A to Z', () => {
    const city = frozen(generateSettlementPipeline({ settType: 'city', terrain: 'riverside', tradeRouteAccess: 'road' }, null, { seed: 'lists-2-economics', customContent: {} }));
    const lines = [...draw(<EconomicsTab settlement={city} />).querySelectorAll('.lk-ledger-flow .lk-comma')].map((l) => words(l, '.lk-comma__item'));
    expect(lines.filter((l) => l.length > 1).length, 'NOT VACUOUS').toBeGreaterThan(1);
    for (const l of lines) { expect(l.length).toBeLessThanOrEqual(3); expect(l).toEqual([...l].sort(compareNames)); }
  });
});

describe('Part 10: Resources', () => {
  test('what a resource needs and draws on, and the rolls of the ground, A to Z', () => {
    const chain = { rawResource: 'iron_deposits', exportValue: 'high', intermediateGoods: [], finalProducts: [], processingInstitutions: ['Smelter', 'Blacksmith', "Goldsmiths' guild"], dependsOn: ['sand deposits', 'fuel'] };
    const town = frozen({ id: 's', name: 'Mirefield', tier: 'town', npcs: [], institutions: [],
      config: { nearbyResources: ['iron_deposits', 'managed_forest', 'grain_fields'], nearbyResourcesState: { iron_deposits: 'depleted', managed_forest: 'abundant' }, nearbyResourcesDepleted: ['iron_deposits'] },
      resourceAnalysis: { terrain: 'Hills', availableResources: ['Wool', 'Ale'], exploitation: { unexploited: [chain], partiallyExploited: [], fullyExploited: [] } } });
    const c = draw(<ResourcesTab settlement={town} />);
    const card = words(c, '.lk-entry').find((t) => t.includes('Unexploited'));
    inOrder(card.slice(card.indexOf('Needs')), ['Blacksmith', 'Smelter']);
    inOrder(card, ['Fuel', 'sand deposits']); // RE-AIMED (merge B): the line opens with a capital
    inOrder(c.textContent.slice(c.textContent.indexOf('Nearby')), ['Abundant', 'Available', 'Depleted', 'Raw commodities']);
  });
});

describe('Part 11: Defence', () => {
  test('the threats, the groups of arms and the names in them A to Z; the notes given out after the sort', () => {
    const row = (name) => ({ name, category: 'Defense' });
    const town = frozen({ id: 's', name: 'Mirefield', tier: 'city', npcs: [], config: { magicExists: true, priorityMagic: 80 },
      institutions: ['City walls and gates', 'Mercenary company', 'Citizen militia', 'Barracks', "Adventurers' charter hall", 'Garrison'].map(row),
      defenseProfile: { scores: { military: 50, internal: 40, economic: 30, monster: 20 }, readiness: { label: 'Adequate' },
        institutions: { walls: [row('Town walls'), row('Citadel')], garrison: [row('Garrison'), row('Barracks')], militia: [], watch: [], mercenary: [row('Mercenary company')], charter: [row("Adventurers' charter hall")] } },
      economicState: { safetyProfile: { safetyLabel: 'Moderate', criminalInstitutions: ['Smuggling ring', 'Black market', 'Zealous band', 'Ashen hand'], crimeTypes: [{ type: 'Theft' }, { type: 'Extortion' }] } } });
    const c = draw(<DefenseTab settlement={town} />);
    expect(words(c, '.lk-defense-at .lk-entry__name')).toEqual(['Beasts and monsters', 'Disasters and famine', 'Economic survival', 'Internal security', 'Invasion and war']);
    inOrder(c.textContent, ['Black market', 'Smuggling ring']);
    const ops = [...c.querySelectorAll('.lk-defense-op')];
    expect(ops.map((o) => o.querySelector('.lk-entry__name').textContent)).toEqual(['Ashen hand', 'Black market', 'Smuggling ring', 'Zealous band']);
    expect(ops[0].querySelector('p'), 'the note two share prints under the first of them').not.toBeNull();
    inOrder(c.textContent, ['Extortion', 'Theft']);
    const groups = [...c.querySelectorAll('#defense-forces, [id="defense-forces"]')].length;
    expect(groups).toBeGreaterThan(0);
    const heads = ['Contracted forces', 'Fortifications', 'Local forces', 'Monster response']; // SLIPS (2026-12-25): a part-time muster is no standing force
    inOrder(c.textContent, heads);
    const forces = words(c, '.lk-defense-force .lk-entry__name');
    inOrder(forces.join(' | '), ['Citadel', 'Town walls']);
    inOrder(forces.join(' | '), ['Barracks', 'Garrison']);
  });
});

describe('Part 12: Magic', () => {
  test('the six facets by their labels, and the role lines, each role keeping its own word', () => {
    const city = frozen(generateSettlementPipeline({ settType: 'city', terrain: 'riverside', tradeRouteAccess: 'road', magicExists: true, priorityMagic: 80 }, null, { seed: 'lists-2-magic', customContent: {} }));
    const c = draw(<MagicTab settlement={city} />);
    // RE-AIMED (merge B; sheet 10): the six by their new labels; the uses of magic are drawn in the same form, so the six are read by their own mark
    expect(words(c, '[data-facet] .lk-fields__label').map((w) => w.replace(/:$/, ''))).toEqual(['Availability', 'Control', 'Legality', 'Price', 'Religion', 'Risk']);
    const roles = words(c, '[data-role-line]');
    expect(roles.length).toBeGreaterThan(1);
    expect(roles).toEqual([...roles].sort(compareNames));
  });
});

describe('Part 13: Crisis', () => {
  const cast = (role, roleLabel, name) => ({ role, roleLabel, kind: 'npc', id: name, doorId: name, name, reason: 'here' });
  const section = frozen({ id: 'crisis.famine', type: 'famine', label: 'Famine', line: 'Famine', index: 0, edited: false,
    cast: [cast('b', 'profits from it', 'Una'), cast('a', 'bears the brunt', 'Zoe'), cast('a', 'bears the brunt', 'Ada')], absent: [],
    stakes: [{ factionId: 'Watch', doorId: 'w', stake: 'gain', reason: 'x' }, { factionId: 'Bakers', doorId: 'b', stake: 'lose', reason: 'y' }],
    levers: [{ institution: 'Mill', doorId: 'm' }, { institution: 'Blacksmith', doorId: 'k' }], seeFirst: [], ifNothingIsDone: '' });
  test('the cast by role and name, the stakes and the levers A to Z, the roster A to Z', () => {
    const c = draw(<CrisisSection section={section} />);
    expect(words(c, '[data-testid="crisis-cast-row"]').map((t) => t.match(/Ada|Zoe|Una/)[0])).toEqual(['Ada', 'Zoe', 'Una']);
    expect(words(c, '[data-testid="crisis-stake"]').map((t) => t.match(/Watch|Bakers/)[0])).toEqual(['Bakers', 'Watch']);
    expect(words(c, '[data-testid="crisis-lever"]')).toEqual(['Blacksmith', 'Mill']);
    expect(castRosterOf({ npcs: [{ id: '1', name: 'Tam' }, { id: '2', name: 'Bo' }] }).map((n) => n.name)).toEqual(['Bo', 'Tam']);
  });
});

describe('Part 14 and Part 15: Outlook, Foundations and Daily life', () => {
  test('the issues of the Outlook by title', () => {
    const issue = (title) => ({ title, description: title, severity: 'high', category: 'viability' });
    const { otherIssues } = outlookOf(frozen({ name: 'M' }), frozen({ issues: ['Thin harvest', 'A long road', 'Bare walls'].map(issue), warnings: [] }), false);
    expect(otherIssues.map((i) => i.title)).toEqual(['Bare walls', 'A long road', 'Thin harvest']);
  });
  test('the conditions of the reading, the facts of the day and the crises in them', () => {
    // RE-AIMED (merge B; row 505): a crisis is called one, in its own sentence, and each sentence's words stand A to Z
    expect(conditionsSentence(frozen(['plague', 'famine']))).toBe('This reading includes the current crisis: famine. This reading includes the current condition: plague.');
    expect(conditionsSentence(frozen(['plague', 'flood damage']))).toBe('This reading includes the current conditions: flood damage, plague.');
    const facts = anchorFactsOf(frozen({ tradeRoute: 'road', culture: 'norse', stressTypes: ['under_siege', 'famine'] }), 'Secure');
    expect(facts.map((x) => x.label)).toEqual([...facts.map((x) => x.label)].sort(compareNames));
    const crises = facts.map((x) => x.value).find((v) => v.includes(', ')).split(', ');
    expect(crises).toEqual([...crises].sort(compareNames));
  });
});

describe('Part 16: Traditions', () => {
  test('the first weeks first, the same weeks A to Z, one of no week last', () => {
    const rec = (name, startWeekOfYear, weeks = 1) => ({ id: name, name, window: startWeekOfYear ? { startWeekOfYear, weeks } : null });
    expect(traditionsInOrder(frozen([rec('Own rite', 0), rec('Wool fair', 30), rec('Ash night', 30), rec('First furrow', 9)])).map((r) => r.name))
      .toEqual(['First furrow', 'Ash night', 'Wool fair', 'Own rite']);
  });
});

describe('Part 17: History', () => {
  test('the tensions and the camps in each A to Z; the legend of the years A to Z', () => {
    const t = (type, factions) => ({ type, description: `${type} here.`, factions });
    const history = { age: 100, currentTensions: [t('water_rights', ['Weavers', 'Bakers']), t('guild_rivalry', ['Smiths', 'Dyers'])],
      historicalEvents: [{ type: 'religious', name: 'A', yearsAgo: 50, description: 'x' }, { type: 'disaster', name: 'B', yearsAgo: 20, description: 'y' }, { type: 'economic', name: 'C', yearsAgo: 5, description: 'z' }] };
    const c = draw(<HistoryTab history={history} settlement={frozen({ id: 's', name: 'M', tier: 'town', npcs: [], history })} />);
    const heads = words(c, '.lk-history-tension .lk-entry__name');
    expect(heads).toHaveLength(2);
    expect(heads).toEqual([...heads].sort(compareNames));
    for (const l of c.querySelectorAll('.lk-history-tension .lk-comma')) { const w = words(l, '.lk-comma__item'); expect(w).toEqual([...w].sort(compareNames)); }
    const line = timelineOf({ ...history, eventsTimeline: history.historicalEvents });
    // RE-AIMED (merge B; rows 665 to 709): the line of years carries no legend, so there is no list of kinds to order
    expect(line.points).toHaveLength(3);
    expect(line).not.toHaveProperty('legend'); // anchored: the same line is found to hold its three points on the line above
  });
});

describe('Part 18: Plot hooks and Guidance', () => {
  test('the hooks by the page they come from; the groups of the Guidance, the grievances and the connections', () => {
    const hooks = frozen([{ category: 'npc', text: '1' }, { category: 'faction', text: '2' }, { category: 'tension', source: 'Traditions', text: '3' }, { category: 'safety', text: '4' }, { category: 'economics', text: '5' }, { category: 'no such', text: '6' }]);
    expect(groupPlotHooksBySourcePage(hooks).map((g) => [g.page.label, g.hooks[0].text])).toEqual([['Defence', '4'], ['History', '6'], ['NPCs', '1'], ['Outlook', '5'], ['Power', '2'], ['Traditions', '3']]);
    const aiSettlement = frozen({ name: 'M', dmCompass: { hooks: ['h'], redFlags: ['r'], twist: 't' }, frictionPoints: [{ who: 'Smiths', what: 'a' }, { who: 'Bakers', what: 'b' }],
      connectionsMap: [{ from: 'Tam', nature: 'n', to: 'X' }, { from: 'Bo', nature: 'n', to: 'Z' }, { from: 'Bo', nature: 'n', to: 'Y' }] });
    const c = draw(<DMCompassTab settlement={aiSettlement} />);
    inOrder(c.textContent, ['Adventure hooks', 'If the session is dragging', 'Red flags']);
    inOrder(c.textContent, ['Bakers', 'Smiths']);
    expect(words(c, '.lk-guidance-edge').map((e) => e.replace(/[^A-Za-z]+/g, ' ').split('n')).length).toBe(3);
    inOrder(words(c, '.lk-guidance-edge').join(' | '), ['Y', 'Z', 'Tam']);
  });
});

describe('Part 4: Overview', () => {
  test('the health of the place, its words and then its bars, each run A to Z; the conflicts worst first', () => {
    const forged = generateSettlementPipeline({ settType: 'city', terrain: 'riverside', tradeRouteAccess: 'road' }, null, { seed: 'lists-2-overview', customContent: {} });
    const conflicts = [{ intensity: 'low', parties: ['Bakers', 'Watch'] }, { intensity: 'high', parties: ['Temple', 'Watch'] }, { intensity: 'moderate', parties: ['Artisans', 'Watch'] }, { intensity: 'high', parties: ['Council', 'Watch'] }];
    const c = draw(<OverviewTab settlement={frozen({ ...forged, conflicts })} />);
    const rows = [...c.querySelectorAll('tr')].map((tr) => ({ label: tr.querySelector('th')?.textContent.replace(/:$/, ''), bar: !!tr.querySelector('[data-look-bar]') })).filter((r) => r.label);
    const run = (bar) => rows.filter((r) => r.bar === bar).map((r) => r.label);
    for (const bar of [false, true]) { expect(run(bar).length).toBeGreaterThan(2); expect(run(bar)).toEqual([...run(bar)].sort(compareNames)); }
    inOrder(c.textContent, ['Council against', 'Temple against', 'Artisans against', 'Bakers against']);
  });
});

describe("Part 19: the maker's own pages", () => {
  test('the kinds of a tie between neighbours: Neutral, then A to Z, and none lost', () => {
    const labels = RELATIONSHIP_CHOICES.map((o) => o.label);
    expect(labels[0]).toBe('Neutral');
    expect(labels.slice(1)).toEqual([...labels.slice(1)].sort(compareNames));
    expect(new Set(RELATIONSHIP_CHOICES)).toEqual(new Set(RELATIONSHIP_SELECTIONS));
  });
});

test('the ties between the powers: a power that loses ground is no tension that eases, so its tie says nothing', () => {
  expect(['escalating', 'declining', 'stable'].map((direction) => chipDirection({ pair: ['Gentry', 'Merchants'], direction }))).toEqual(['escalating', '', '']);
});

test('History, "Origin": the forge\u2019s clause without its "was"', () => {
  const history = { age: 90, founding: { reason: 'was founded as a coastal trading port' }, historicalEvents: [], currentTensions: [], eventsTimeline: [] };
  const c = draw(<HistoryTab history={history} settlement={frozen({ id: 's', name: 'M', tier: 'town', npcs: [], history })} />);
  expect(c.textContent).toContain('Origin:founded as a coastal trading port');
});
