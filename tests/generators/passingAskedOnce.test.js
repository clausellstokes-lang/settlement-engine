/**
 * passingAskedOnce.test.js: WHAT PASSES THROUGH IS ASKED ONCE (the second order of the economics-true lane, 2026-12-25).
 *
 * An edit or a turn of the world finds the same passing wares, also in a copy that holds no seed; a settlement is called a place of passing goods only
 * where a ware passes; weighing the income again moves no share; a passing ware is no craft's own sale; taking off a passing ware leaves the import of
 * the same good; and a ware that began to pass after the lists were written can be taken off.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { weightSeam } from '../../src/domain/townEdit/weightSeam.js';
import { chainsOnPage } from '../../src/domain/display/chainsOnPage.js';
import { exportsAsPrinted, tradeListsAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { deriveLifecycleChains } from '../../src/domain/worldPulse/institutionLifecycle.js';
import { reconcileProductionAfterResourceChange } from '../../src/domain/worldPulse/resourceDynamicsKernel.js';
import { layIncomeShares } from '../../src/generators/weightPass.js';
import { chainGrade } from '../../src/generators/economy/incomeShares.js';
import { applyCustomTradeGoodsConfig } from '../../src/generators/steps/generateEconomy.js';
import { generalDeskLines } from '../../src/components/new/generalDeskRead.js';
import { economyDeskRead } from '../../src/components/new/economyDeskRead.js';
import { marketPoolKey } from '../../src/domain/display/stateProse/generalStateProse.js';
import { entrepotUnderNoImport } from '../../src/domain/display/stateProse/economyStateProse.js';
import { heldEntries } from '../../src/components/townPages/heldNames.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { PASSING_TRADE } from '../../src/data/passingTrade.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const forge = (size, i) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size, tradeRouteAccess: 'crossroads' }), null, { seed: `held-${size}-${i}`, customContent: {} });
/** The settlement as a copy from the Gallery or from a file holds it: a new id, and no seed. */
const copyOf = (town, id) => { const copy = structuredClone(town); delete copy._seed; copy.id = id; return copy; };
const passing = (town) => chainsOnPage(town).filter((c) => c.passes).map((c) => c.chainId).sort();
const wares = (town) => exportsAsPrinted(town).filter((x) => /\(transit\)/.test(x)).sort();
/** The trades of the passing table a list of chains holds as open. */
const open = (chains) => chains.filter((c) => c.entrepot && Object.hasOwn(PASSING_TRADE, c.chainId)).map((c) => c.chainId).sort();
const shares = (town) => town.economicState.incomeSources.map((r) => [r.source, r.percentage]);
const change = (settlement, asked) => { const r = applyTownChange({ settlement }, asked); expect(r.ok, `${asked.kind}: ${r.code}`).toBe(true); return r.town.settlement; };

let traders = [], quiet = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  traders = [forge('town', 1), forge('town', 3), forge('city', 2)];
  quiet = [1, 2, 3, 4].map((i) => forge('village', i));
}, 120000);

describe('an edit and a turn of the world', () => {
  it('an unrelated edit finds the same passing wares, with the seed and in a copy without one', () => {
    for (const town of traders) {
      expect(passing(town).length, 'wares pass here').toBeGreaterThan(0);
      for (const n of [0, 1, 2]) {
        const settlement = n ? copyOf(town, `copy-${n}`) : town, after = change(settlement, { kind: 'add-institution', name: 'Public bathhouse' });
        expect(passing(after), `${town._seed} ${settlement.id}`).toEqual(passing(town));
        expect(wares(after), `${town._seed} ${settlement.id}`).toEqual(wares(town));
      }
    }
  }, 120000);

  it('a trading institution added to a copy without a seed opens no trade it did not hold', () => {
    const town = forge('town', 2), warehouses = { kind: 'add-institution', name: 'Merchant warehouses' };
    expect(passing(town)).toEqual([]);
    expect(passing(change(town, warehouses)).length, 'its own draw opens one').toBeGreaterThan(0);
    for (const id of ['copy-1', 'copy-2']) expect(passing(change(copyOf(town, id), warehouses)), id).toEqual([]);
  }, 60000);

  it('the life of the institutions and the turn of the land hold the same trades open', () => {
    for (const town of traders) for (const settlement of [town, copyOf(town, 'copy-1')]) {
      const held = open(town.economicState.activeChains);
      expect(open(deriveLifecycleChains(settlement)), town._seed).toEqual(held);
      const land = settlement.config.nearbyResources, spent = settlement.config.nearbyResourcesDepleted ?? [];
      const turned = reconcileProductionAfterResourceChange(settlement.economicState, { settlement, oldResources: land, newResources: land.slice(1), oldDepleted: spent, newDepleted: spent });
      expect(open(turned.activeChains).filter((id) => !held.includes(id)), `${town._seed}: nothing begins to pass`).toEqual([]);
      expect(passing({ ...settlement, economicState: turned }), town._seed).toEqual(passing(town));
    }
  });
});

describe('a place of passing goods', () => {
  const SAID = /come and go through|only passing through/i;
  const said = (town) => JSON.stringify([generalDeskLines(town, { tier: town.tier }), economyDeskRead(town, { tier: town.tier })]);

  it('a crossroads village through which no ware passes says none of it, and files no such income', () => {
    for (const town of quiet) {
      expect(passing(town), 'no ware passes (the ground of the test)').toEqual([]);
      expect(town.economicState.isEntrepot, town._seed).toBe(false);
      expect(shares(town).map(([source]) => source), town._seed).not.toContain('Entrepôt Trade');
      expect(shares(town).reduce((sum, [, share]) => sum + share, 0), town._seed).toBe(100);
      expect(said(town), town._seed).not.toMatch(SAID);
      // and a record saved with the route's own answer is read by what passes
      const older = structuredClone(town);
      older.economicState.isEntrepot = true;
      older.economicState.incomeSources.push({ source: 'Entrepôt Trade', percentage: 9, desc: '' });
      expect(said(older), town._seed).not.toMatch(SAID);
      expect(entrepotUnderNoImport('POSTURE: entrepot', older, {}), town._seed).not.toBe('POSTURE: entrepot');
    }
  });

  it('a crossroads settlement through which wares pass says so, on the record and on the page', () => {
    for (const town of traders) {
      expect(town.economicState.isEntrepot, town._seed).toBe(true);
      expect(shares(town).map(([source]) => source), town._seed).toContain('Entrepôt Trade');
      expect(entrepotUnderNoImport('POSTURE: entrepot', town, {}), town._seed).toBe('POSTURE: entrepot');
      expect(marketPoolKey({ institutions: town.institutions, tradeRouteAccess: 'crossroads', isEntrepot: true }), town._seed).toBe('ENTREPOT');
    }
  });
});

describe('the players\' page', () => {
  it('does not tell of a trade that only institutions it hides carry', () => {
    const town = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'village' }), null, { seed: 'look-twins-village-8', customContent: {} });
    const served = projectShareVeil(toPublicSafe(town), writeShareVeil({}, []));
    expect(passing(town), 'contraband passes (the ground of the test)').toEqual(['smuggling']);
    expect(passing(served), 'and the page the players open holds none of its institutions').toEqual([]);
    const told = /come and go through|only passing through|what leaves the \w+ entered it/i;
    expect(JSON.stringify([generalDeskLines(town, { tier: town.tier }), economyDeskRead(town, { tier: town.tier })]), 'its owner reads of it').toMatch(told);
    expect(JSON.stringify(composePublicProse(town))).not.toMatch(told);
  });
});

describe('the income weighed again', () => {
  it('moves no share where nothing of the settlement moved', () => {
    for (const town of [...traders, ...quiet]) {
      const again = structuredClone(town);
      layIncomeShares(again);
      expect(shares(again), town._seed).toEqual(shares(town));
      expect(shares(weightSeam({ ok: true, settlement: structuredClone(town), delta: [], left: [] }).settlement), town._seed).toEqual(shares(town));
    }
  }, 60000);

  it('an edit that touches no trade moves no share', () => {
    expectNoSeedFailures(collectSeedFailures([traders[1], traders[2]], (town) => { expect(shares(change(town, { kind: 'add-institution', name: 'Public bathhouse' })), town._seed).toEqual(shares(town)); }), 'an edit that touches no trade moves no share');
  }, 60000);

  it('a ware that only passes through is no sale of the weavers', () => {
    const town = (sold) => ({ tier: 'town', institutions: [{ name: "Weaver's workshop" }], economicState: { primaryExports: sold, activeChains: [{ chainId: 'textiles', processingInstitutions: ["Weaver's workshop"], resourceActive: true, exportable: true }] } });
    expect(chainGrade('Wool & Textile Trade', town(['Bolts of cloth'])).grade).toBe('sold');
    expect(chainGrade('Wool & Textile Trade', town(['Fine textiles (transit)', 'Fine textiles (transit) (taxed by occupation)'])).grade).toBe('whole');
  });
});

describe('a ware taken off', () => {
  it('as it passes through: only that line goes, and the import of the same good stays', () => {
    const town = traders[1], bought = tradeListsAsPrinted(town).arriving;
    expect(wares(town)).toContain('Salt (transit)');
    expect(bought).toContain('Salt');
    const after = change(town, { kind: 'remove-export', label: 'Salt (transit)' });
    expect(wares(after)).toEqual(wares(town).filter((x) => x !== 'Salt (transit)'));
    expect(tradeListsAsPrinted(after).arriving).toEqual(bought);
    expect(after.economicState.primaryImports).toEqual(town.economicState.primaryImports);
    // and it stays so through the next edit
    const later = change(after, { kind: 'add-institution', name: 'Public bathhouse' });
    expect(wares(later)).toEqual(wares(after));
    expect(tradeListsAsPrinted(later).arriving).toContain('Salt');
  }, 60000);

  it('and what is bought in after it moves with the next change as if the passing ware stood', () => {
    const town = traders[2], famine = { kind: 'add-crisis', type: 'famine' };
    expect(wares(town)).toContain('Salt (transit)');
    const after = change(change(town, { kind: 'remove-export', label: 'Salt (transit)' }), famine);
    expect(after.economicState.primaryImports).toEqual(change(town, famine).economicState.primaryImports);
  }, 60000);

  it('as it is bought in: it goes on passing through', () => {
    const town = traders[1], after = change(town, { kind: 'remove-import', label: 'Salt' });
    expect(after.economicState.primaryImports).not.toContain('Salt');
    expect(wares(after)).toEqual(wares(town));
  }, 60000);

  it('the settings strike each label from the list it left, and from both where they do not say', () => {
    const lists = () => ({ primaryExports: ['Wine', 'Salt (transit)', 'Silk (transit)'], primaryImports: ['Salt', 'Wine', 'Silk'], transit: ['Salt', 'Silk'] });
    const struck = (goods) => { const eco = lists(); applyCustomTradeGoodsConfig(eco, goods); return eco; };
    expect(struck({ removed: ['Salt (transit)'], removedExports: ['Salt (transit)'] })).toEqual({ primaryExports: ['Wine', 'Silk (transit)'], primaryImports: ['Salt', 'Wine', 'Silk'], transit: ['Silk'] });
    expect(struck({ removed: ['Salt'], removedImports: ['Salt'] })).toEqual({ ...lists(), primaryImports: ['Wine', 'Silk'] });
    expect(struck({ removed: ['Wine'], removedExports: ['Wine'] })).toEqual({ ...lists(), primaryExports: ['Salt (transit)', 'Silk (transit)'] });
    expect(struck({ removed: ['Salt'] })).toEqual({ primaryExports: ['Wine', 'Silk (transit)'], primaryImports: ['Wine', 'Silk'], transit: ['Silk'] });
  });

  it('that began to pass after the lists were written: the page offers its printed label, and it goes', () => {
    const town = structuredClone(traders[2]);
    town.economicState.primaryExports = town.economicState.primaryExports.filter((x) => !/^Silk/.test(x));
    const label = exportsAsPrinted(town, { audience: 'owner' }).find((x) => /^Silk/.test(x));
    expect(label, 'printed, though no list of the record names it').toBe('Silk (transit)');
    const held = heldEntries('good', town).filter((e) => e.side === 'export');
    expect(held.find((e) => e.label === label)?.change).toEqual({ kind: 'remove-export', label });
    expect(new Set(held.map((e) => e.key)).size, 'each once').toBe(held.length);
    const after = change(town, held.find((e) => e.label === label).change);
    expect(exportsAsPrinted(after, { audience: 'owner' })).toEqual(exportsAsPrinted(town, { audience: 'owner' }).filter((x) => x !== label));
    expect(applyTownChange({ settlement: town }, { kind: 'remove-export', label: 'Camel wool (transit)' }).code).toBe('good_not_held');
  }, 60000);
});
