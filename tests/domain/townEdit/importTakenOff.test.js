/**
 * tests/domain/townEdit/importTakenOff.test.js: AN IMPORT TAKEN OFF IS FELT. The maker takes a good off the imports and its ware no longer comes: whoever
 * works it is short of it or stopped, what was made of it costs three times as much or is sold no more, as in a siege; no line joins anywhere; and the good
 * put back gives the settlement as it was, letter for letter. An export taken off stays in the place, where what is over makes it cheaper.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { GOODS_TABLE } from '../../../src/data/goodsTable.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { goodsAccountOf, goodsBalanceOf, workGoods } from '../../../src/domain/supply/goodsAccount.js';
import { goodsPlanOf, goodsTownOf, namesOnly, struckLines, WARES, waresOfLabel } from '../../../src/domain/supply/goodsTownInputs.js';
import { PRICE_STEPS } from '../../../src/domain/display/priceWords.js';
import { supplyOfHouse } from '../../../src/domain/display/supplyShown.js';
import { chainOutputsShown, tradeListsAsPrinted } from '../../../src/domain/display/tradeListDisplay.js';
import { waresPassHere, chainsOnPage } from '../../../src/domain/display/chainsOnPage.js';
import { projectShareVeil, writeShareVeil } from '../../../src/domain/display/galleryVeil.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { drawnTowns, smallWorld } from '../../helpers/goodsTowns.js';
import { differences, unlistedDifferences } from '../../helpers/townEditProof.js';

/** One line taken off a trade list, by the wares it names. */
const off = (side, ...wares) => ({ side, wares });
const wire = (v) => JSON.parse(JSON.stringify(v));
/** A settlement as the Create page forges one with nothing chosen but its size and its crises. */
const forged = (settType, seed, crises = []) => wire(generateSettlementPipeline({
  ...birthConfig({ ...DEFAULT_CONFIG, settType, selectedStresses: crises, selectedStressesRandom: false }), _seatLawVersion: 3,
}, null, { seed, customContent: {} }));
const change = (settlement, c) => {
  const r = applyTownChange({ id: 'save-1', settlement }, c);
  if (!r.ok) throw new Error(`${c.kind} ${c.label}: ${r.code}`);
  expect(unlistedDifferences(settlement, r.town.settlement, r.delta), `${c.kind} ${c.label}`).toEqual([]);
  return { ...r, now: wire(r.town.settlement) };
};
const labelOf = (s, words) => s.economicState.primaryImports.find((l) => l.startsWith(words));
const cut = (s, words) => change(s, { kind: 'remove-import', label: labelOf(s, words) }).now;
const back = (s, label) => change(s, { kind: 'add-import', label }).now;
const priceOf = (s, ware) => s.economicState.priceSteps.find((r) => r.ware === ware)?.step ?? 'usual';
const markOf = (s, house) => s.economicState.supplyMarks.find((m) => m.house === house) ?? null;
const servicesOf = (s) => Object.values(s.availableServices).flatMap((rows) => (Array.isArray(rows) ? rows : [])).filter((r) => r?.name);
/** Every row the pages list, by the list it stands in. */
const rowsOf = (s) => {
  const printed = tradeListsAsPrinted(s, { audience: 'owner' });
  return {
    exports: s.economicState.primaryExports, imports: s.economicState.primaryImports, printedExports: printed.exports, printedImports: printed.imports,
    needed: printed.needed, local: printed.local, services: servicesOf(s).map((r) => `${r.institution}: ${r.name}`), institutions: s.institutions.map((i) => i.name),
    lines: s.economicState.activeChains.map((c) => c.chainId), dependencies: s.economicState.tradeDependencies.map((d) => JSON.stringify([d.institution, d.good ?? d.resource])),
    gaps: s.resourceAnalysis.gaps.map((g) => `${g.institution}: ${g.chain}`),
  };
};
// ROUND 2, wealth (the chair's word of 2026-12-25): what an institution's own mark says it lacks stands among the needs, so the good taken off may join there;
// and a ware that is made here keeps one name, the exports' own while it is sold and the record's when it is not. Neither is a new line.
const saidAnew = (before, after, list, row) => (list === 'needed' && tradeListsAsPrinted(after, { audience: 'owner' }).wanted.includes(row))
  || (list === 'local' && rowsOf(before).local.some((was) => !rowsOf(after).local.includes(was) && waresOfLabel(was).some((ware) => waresOfLabel(row).includes(ware))));
const newRows = (before, after) => Object.entries(rowsOf(after)).flatMap(([list, rows]) => rows.filter((row) => !rowsOf(before)[list].includes(row) && !saidAnew(before, after, list, row)).map((row) => `${list}: ${row}`));

let village; let town; let city; let herding; let besieged;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  village = forged('village', 'salt-23');
  town = forged('town', 'pr-3');
  city = forged('city', 'pr-4');
  herding = forged('city', 'pr-16');
  besieged = forged('city', 'pr-10', ['under_siege']);
}, 600_000);

describe('a village whose salt no longer comes', () => {
  it('salt and salted fish cost three times as much, and the fishmonger is stopped for want of salt', () => {
    expect([priceOf(village, 'salt'), priceOf(village, 'salted_fish')]).not.toContain('triple');
    expect(markOf(village, 'Fishmonger')?.state).not.toBe('stopped');
    const s = cut(village, 'Salt');
    expect([priceOf(s, 'salt'), priceOf(s, 'salted_fish')]).toEqual(['triple', 'triple']);
    expect(markOf(s, 'Fishmonger')).toEqual({ house: 'Fishmonger', state: 'stopped', wares: ['salt'] });
    // nobody who doesn't need salt is marked for it
    const others = (v) => v.economicState.supplyMarks.filter((m) => m.house !== 'Fishmonger');
    expect(others(s)).toEqual(others(village));
  });
  it('what was sold of it leaves the exports, and nothing else moves in the two lists', () => {
    const s = cut(village, 'Salt');
    expect(village.economicState.primaryExports.filter((l) => !s.economicState.primaryExports.includes(l))).toEqual(['Salted fish', 'Smoked seafood']);
    expect(s.economicState.primaryImports).toEqual(village.economicState.primaryImports.filter((l) => l !== 'Salt'));
    expect(s.institutions.map((i) => i.name)).toEqual(village.institutions.map((i) => i.name));
  });
  it('is marked as in a siege, whichever of the two came first', () => {
    const marks = (s) => [markOf(s, 'Fishmonger'), priceOf(s, 'salt'), priceOf(s, 'salted_fish')];
    const siege = { kind: 'add-crisis', type: 'under_siege' };
    const both = marks(change(cut(village, 'Salt'), siege).now);
    expect(both).toEqual(marks(change(village, siege).now));
    expect(both).toEqual(marks(cut(change(village, siege).now, 'Salt')));
  });
  it('salt put back, the village is as it was, letter for letter', () => {
    const s = back(cut(village, 'Salt'), 'Salt');
    expect(differences(village, s)).toEqual([]);
    expect(s).toEqual(village);
  });
  it('salt put back after another change: what had left comes back with it', () => {
    const between = change(cut(village, 'Salt'), { kind: 'remove-import', label: village.economicState.primaryImports.find((l) => l !== 'Salt') }).now;
    const s = back(between, 'Salt');
    expect(s.economicState.primaryExports).toEqual(expect.arrayContaining(['Salted fish', 'Smoked seafood']));
    expect([priceOf(s, 'salt'), priceOf(s, 'salted_fish'), markOf(s, 'Fishmonger')]).toEqual([priceOf(village, 'salt'), priceOf(village, 'salted_fish'), markOf(village, 'Fishmonger')]);
  });
  it('salt put back when the fishmonger is gone: what only it made is not sold again', () => {
    const between = change(cut(village, 'Salt'), { kind: 'remove-institution', name: 'Fishmonger' }).now;
    const s = back(between, 'Salt');
    expect(s.economicState.primaryImports).toContain('Salt');
    expect(s.economicState.primaryExports).not.toContain('Salted fish');
  });
});

describe('down the whole line', () => {
  it('no finished goods come in place of what is no longer made: a smithy without iron, and its tools', () => {
    const s = cut(town, 'Iron');
    for (const ware of ['bar_iron', 'tools']) expect([ware, priceOf(s, ware)]).toEqual([ware, 'triple']);
    expect(markOf(s, 'Blacksmiths (3-10)')?.state).toBe('stopped');
  });
  it('a service that can\'t do without it costs three times as much with the road open', () => {
    const triple = (s) => servicesOf(s).filter((r) => r.price === 'triple').map((r) => r.name);
    expect(triple(town)).not.toContain('Repairs');
    expect(triple(cut(town, 'Iron'))).toEqual(expect.arrayContaining(['Repairs', 'Wagon and cart work']));
  });
  it('butchers without livestock have no hides and no tallow either, and the tanner is stopped with them', () => {
    const wares = ['meat', 'raw_hides', 'tallow', 'leather'];
    for (const ware of wares) expect([ware, priceOf(herding, ware)]).not.toEqual([ware, 'triple']);
    const s = cut(herding, 'Livestock');
    for (const ware of wares) expect([ware, priceOf(s, ware)]).toEqual([ware, 'triple']);
    expect([markOf(s, 'Butchers (3-8)'), markOf(s, 'Tanner (established)')]).toEqual([
      { house: 'Butchers (3-8)', state: 'stopped', wares: ['livestock'] }, { house: 'Tanner (established)', state: 'stopped', wares: ['raw_hides'] },
    ]);
    expect([newRows(herding, s), differences(herding, back(s, 'Livestock'))]).toEqual([[], []]);
  });
  it('what came in finished before still comes as far as it did, and no further', () => {
    const world = (more) => smallWorld({ people: { tools: 100 }, can: { tools: 60 }, open: 1, ...more });
    const before = workGoods(world());
    const after = workGoods({ ...world(), barred: new Set(['bar_iron']) }, { before });
    expect(after.goods.tools.made).toBeCloseTo(0, 6);
    expect(after.goods.tools.brought).toBeCloseTo(before.goods.tools.brought, 6);
    expect(after.goods.tools.price).toBeGreaterThan(before.goods.tools.price);
  });
  it('nothing begins to pass at a removal: what a maker here worked it into stays made here, for the maker and for the players', () => {
    const served = (s) => projectShareVeil(toPublicSafe(s), writeShareVeil({}, []));
    const told = (s, audience) => { const lists = tradeListsAsPrinted(s, { audience }); return { ...lists, passes: chainsOnPage(s).filter((c) => c.passes).map((c) => c.chainId), any: waresPassHere(s) }; };
    for (const [label, ware] of [['Grapes and must', 'Wine'], ['Precious metals', 'Fine metalwork and jewelry']]) {
      expect(told(city, 'owner').exports, `${ware} is made here of what is brought in: the ground of the test`).toContain(ware);
      const without = cut(city, label);
      expect(without.economicState.primaryImports).not.toContain(label); // anchored: `cut` found the label on that same list
      // and a ware whose only maker stands still leaves the exports and the card's yields, whoever else works beside him; one that is made with less stays
      const stands = ware === 'Wine' && supplyOfHouse(without, 'Vintner')?.state === 'stopped';
      expect([ware, stands], 'the vintner is the one maker of wine here, and has nothing to press').toEqual([ware, ware === 'Wine']);
      expect(told(without, 'owner').exports.includes(ware)).toBe(!stands);
      expect(chainsOnPage(without).flatMap((c) => chainOutputsShown(c, without, { audience: 'owner' })).includes(ware)).toBe(!stands);
      for (const [was, now, audience] of [[city, without, 'owner'], [served(city), served(without), 'player']]) {
        const [before, after] = [told(was, audience), told(now, audience)];
        for (const list of ['exports', 'imports', 'needed', 'local', 'passes']) expect(after[list].filter((row) => !before[list].includes(row) && !(list === 'needed' && after.wanted.includes(row))), `${label}, ${audience}, ${list}`).toEqual([]);
        expect(after.any).toBe(before.any);
      }
    }
  });
  it('whatever is taken off, no line joins anywhere, and put back it gives the settlement as it was', () => {
    for (const s of [village, town, city, besieged]) {
      for (const label of s.economicState.primaryImports) {
        const without = change(s, { kind: 'remove-import', label }).now;
        expect([label, newRows(s, without), differences(s, back(without, label))]).toEqual([label, [], []]);
      }
    }
  }, 600_000);
});

describe('the ware and its line', () => {
  const need = { people: { tools: 100 }, can: { tools: 100 }, open: 1 };
  it('another ware of the line serves: nobody is short', () => {
    const any = GOODS_TABLE.tools.of.find((line) => line.any.length > 1).any;
    const before = workGoods(smallWorld(need));
    const one = workGoods({ ...smallWorld(need), barred: new Set([any[0]]) }, { before });
    const all = workGoods({ ...smallWorld(need), barred: new Set(any) }, { before });
    expect(one.goods.tools.made).toBeCloseTo(before.goods.tools.made, 6);
    expect(one.goods.tools.step).toBe(before.goods.tools.step);
    expect([all.goods.tools.made, all.goods.tools.step]).toEqual([0, 'triple']);
  });
  it('by road, by river, by sea, by magic and past the guards nothing of it comes, in calm times and in crises', () => {
    for (const crises of [[], ['under_siege'], ['wartime']]) for (const drawn of drawnTowns(30, { crises })) {
      for (const calm of [true, false]) {
        const plan = { ...goodsPlanOf(drawn, { calm }), barred: new Set(['salt', 'bar_iron']) };
        const { goods } = workGoods(plan);
        const land = (w) => (plan.land[w] || 0) + plan.home[w] + (plan.makes[w] || 0);
        for (const w of ['salt', 'bar_iron']) expect(plan.store > 0 || (goods[w].brought === 0 && goods[w].bought === 0 && (land(w) > 0 || goods[w].there <= 1)), `${w} ${drawn.road} ${crises}`).toBe(true);
      }
    }
  });
  it('a ware nobody here needs moves no price but its own, and no mark: whoever comes to ask for it finds none', () => {
    const quiet = drawnTowns(60).find((t) => goodsAccountOf(t).goods.ships.unknown);
    const before = goodsAccountOf(quiet);
    const after = goodsAccountOf({ ...quiet, struck: [off('imports', 'ships')] });
    for (const w of WARES) expect([w, after.goods[w].step]).toEqual([w, w === 'ships' ? 'triple' : before.goods[w].step]);
    expect([before.goods.ships.unknown, after.goods.ships.unknown]).toEqual([true, false]);
  });
  it('a place is never richer for it: what is counted in calm times for its prosperity', () => {
    for (const drawn of drawnTowns(60, { road: 'open' })) {
      const bare = { ...drawn, struck: ['salt', 'bar_iron', 'timber', 'cloth'].map((w) => off('imports', w)) };
      expect(goodsBalanceOf(bare).lacking).toBeGreaterThanOrEqual(goodsBalanceOf(drawn).lacking - 1e-9);
    }
  });
  it('no bar at all is the account as it always was', () => {
    for (const drawn of drawnTowns(30)) expect(goodsAccountOf({ ...drawn, struck: [] }).goods).toEqual(goodsAccountOf(drawn).goods);
  });
});

describe('an export taken off is no longer carried away', () => {
  const sold = (t) => { const { goods } = goodsAccountOf(t); return WARES.filter((w) => w !== 'grain' && goods[w].sold > 0); };
  it('what is over stays here and makes it no dearer, often cheaper; none of it is sold, and nobody goes short for it', () => {
    let cheaper = 0;
    for (const drawn of drawnTowns(40, { road: 'open' })) {
      const before = goodsAccountOf(drawn);
      for (const w of sold(drawn).slice(0, 4)) {
        const after = goodsAccountOf({ ...drawn, struck: [off('exports', w)] });
        expect(after.goods[w].sold).toBe(0);
        for (const v of WARES) expect(after.goods[v].price, `${w}: ${v}`).toBeLessThanOrEqual(before.goods[v].price + 1e-9);
        for (const v of WARES) expect(after.goods[v].there, `${w}: ${v}`).toBeCloseTo(before.goods[v].there, 9);
        if (after.goods[w].price < before.goods[w].price - 1e-9) cheaper += 1;
      }
    }
    expect(cheaper).toBeGreaterThan(20);
  });
  it('one line that names what the place sells and what it buys: taken off the imports, neither of them comes', () => {
    const drawn = drawnTowns(60, { road: 'open' }).find((t) => sold(t).length && goodsAccountOf(t).goods.salt.bought > 0);
    const after = goodsAccountOf({ ...drawn, struck: [off('imports', sold(drawn)[0], 'salt')] });
    expect([after.goods.salt.bought, after.goods.salt.cut]).toEqual([0, true]);
    expect(after.goods[sold(drawn)[0]].sold).toBeGreaterThan(0);
  });
  it('what else its line names and the place buys comes on', () => {
    const drawn = drawnTowns(60, { road: 'open' }).find((t) => sold(t).length && goodsAccountOf(t).goods.salt.bought > 0);
    const after = goodsAccountOf({ ...drawn, struck: [off('exports', sold(drawn)[0], 'salt')] });
    expect([after.goods.salt.bought > 0, after.goods.salt.cut]).toEqual([true, false]);
  });
  it('two names of one ware leave together; nobody is marked for it, no other price moves, and nothing else leaves', () => {
    const s = change(village, { kind: 'remove-export', label: 'Salted fish' }).now;
    expect(village.economicState.primaryExports.filter((l) => !s.economicState.primaryExports.includes(l))).toEqual(['Salted fish', 'Smoked seafood']);
    expect(s.economicState.primaryImports).toEqual(village.economicState.primaryImports);
    expect(s.economicState.supplyMarks).toEqual(village.economicState.supplyMarks);
    const others = (v) => v.economicState.priceSteps.filter((r) => r.ware !== 'salted_fish');
    expect(others(s)).toEqual(others(village));
  });
  it('in a settlement: nothing of it costs more, no line joins, and put back it is as it was', () => {
    for (const s of [village, town]) for (const label of s.economicState.primaryExports) {
      const without = change(s, { kind: 'remove-export', label }).now;
      for (const w of struckLines(without.config).flatMap((line) => line.wares)) expect(PRICE_STEPS.indexOf(priceOf(without, w)), `${label}: ${w}`).toBeLessThanOrEqual(PRICE_STEPS.indexOf(priceOf(s, w)));
      expect([label, newRows(s, without), differences(s, change(without, { kind: 'add-export', label }).now)]).toEqual([label, [], []]);
    }
  }, 600_000);
});

describe('what a label names', () => {
  it('the wares of what was struck, less those the maker put on the imports; words that name none, and luxuries, bar nothing', () => {
    const lines = (goods) => struckLines({ customTradeGoods: goods });
    expect(lines({ removed: ['Salt'], removedImports: ['Salt'] })).toEqual([off('imports', 'salt')]);
    expect(lines({ removed: ['Salt'], removedExports: ['salt'] })).toEqual([off('exports', 'salt')]);
    expect(lines({ removed: ['Salt'] })).toEqual([off(null, 'salt')]);
    expect(lines({ removed: ['Salt'], removedImports: ['Salt'], imports: ['Salt'] })).toEqual([]);
    expect(lines({ removed: ['Religious services', 'Luxury textiles and exotic goods'] })).toEqual([]);
    expect(struckLines({})).toEqual([]);
    expect(goodsTownOf(village).struck).toEqual([]);
  });
  it('a line names only barred wares where each of its wares is one', () => {
    expect(namesOnly('Salt', new Set(['salt']))).toBe(true);
    expect(namesOnly('Salt', undefined)).toBe(false);
    expect(namesOnly('Religious services', new Set(['salt']))).toBe(false);
  });
});
